-- Aforo máximo por servicio (room_capacity) y refuerzo de concurrencia.
-- Añade la columna, bloquea la configuración para serializar reservas y devuelve start_at/end_at.

alter table public.restaurant_settings
  add column if not exists room_capacity integer not null default 56
  check (room_capacity between 1 and 300);

update public.restaurant_settings s
set room_capacity = greatest(
  coalesce((select sum(t.capacity) from public.restaurant_tables t where t.is_active), 0),
  s.max_party_size
)
where s.id = 1 and s.room_capacity = 56;

create or replace function public.get_booking_slots(p_date date, p_party_size integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_settings public.restaurant_settings%rowtype;
  v_today date;
  v_dow integer;
  v_period record;
  v_slot time without time zone;
  v_duration interval;
  v_start_at timestamptz;
  v_end_at timestamptz;
  v_count integer;
  v_used_guests integer;
  v_slots jsonb := '[]'::jsonb;
  v_has_periods boolean := false;
  v_has_available boolean := false;
  v_reason text := null;
  v_is_open boolean := false;
begin
  select * into v_settings from public.restaurant_settings where id = 1;

  if not found then
    return jsonb_build_object(
      'date', p_date, 'party_size', p_party_size, 'timezone', 'Europe/Madrid',
      'duration_minutes', 90, 'max_party_size', 10, 'is_open', false,
      'closed_reason', 'not_configured', 'slots', '[]'::jsonb
    );
  end if;

  v_today := (now() at time zone v_settings.timezone)::date;
  v_duration := make_interval(mins => v_settings.reservation_duration_minutes);

  if p_date is null then
    v_reason := 'invalid_date';
  elsif p_party_size is null or p_party_size < 1 or p_party_size > v_settings.max_party_size then
    v_reason := 'invalid_party';
  elsif p_date < v_today then
    v_reason := 'past_date';
  elsif p_date > v_today + v_settings.advance_booking_days then
    v_reason := 'too_far';
  end if;

  if v_reason is null then
    v_dow := extract(dow from p_date)::integer;

    for v_period in
      select * from public.opening_periods op
      where op.day_of_week = v_dow and op.is_active
      order by op.sort_order, op.open_time
    loop
      v_has_periods := true;
      v_slot := v_period.open_time;

      while (extract(epoch from v_slot) + extract(epoch from v_duration)) <= extract(epoch from v_period.close_time) loop
        v_start_at := public._local_ts(p_date, v_slot, v_settings.timezone);
        v_end_at := v_start_at + v_duration;

        select count(*)::integer into v_count
        from public.restaurant_tables t
        where t.is_active
          and not t.is_blocked
          and t.capacity >= p_party_size
          and not exists (
            select 1 from public.reservations r
            where r.table_id = t.id
              and r.status in ('confirmed', 'seated')
              and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)')
          )
          and not exists (
            select 1 from public.table_blocks b
            where b.table_id = t.id
              and tstzrange(
                public._local_ts(b.block_date, b.start_time, v_settings.timezone),
                public._local_ts(b.block_date, b.end_time, v_settings.timezone),
                '[)'
              ) && tstzrange(v_start_at, v_end_at, '[)')
          );

        if v_count > 0 then
          select coalesce(sum(r.party_size), 0)::integer into v_used_guests
          from public.reservations r
          where r.status in ('confirmed', 'seated')
            and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)');

          if v_used_guests + p_party_size > v_settings.room_capacity then
            v_count := 0;
          end if;
        end if;

        if v_start_at <= now() + make_interval(mins => v_settings.min_advance_minutes) then
          v_count := 0;
        end if;

        if v_count > 0 then
          v_has_available := true;
        end if;

        v_slots := v_slots || jsonb_build_array(jsonb_build_object(
          'time', to_char(v_slot, 'HH24:MI'),
          'end_time', to_char((v_slot + v_duration)::time, 'HH24:MI'),
          'period', v_period.label,
          'available_tables', v_count,
          'is_available', v_count > 0
        ));

        v_slot := (v_slot + make_interval(mins => v_settings.booking_interval_minutes))::time;
      end loop;
    end loop;

    if not v_has_periods then
      v_reason := 'closed_day';
    else
      v_is_open := true;
      if not v_has_available then
        v_reason := 'fully_booked';
      end if;
    end if;
  end if;

  return jsonb_build_object(
    'date', p_date,
    'party_size', p_party_size,
    'timezone', v_settings.timezone,
    'duration_minutes', v_settings.reservation_duration_minutes,
    'max_party_size', v_settings.max_party_size,
    'is_open', v_is_open,
    'closed_reason', v_reason,
    'slots', v_slots
  );
end;
$$;

create or replace function public.get_floor_availability(
  p_date date,
  p_time time without time zone,
  p_party_size integer
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_settings public.restaurant_settings%rowtype;
  v_today date;
  v_dow integer;
  v_duration interval;
  v_start_at timestamptz;
  v_end_at timestamptz;
  v_period record;
  v_tables jsonb := '[]'::jsonb;
  v_areas jsonb := '[]'::jsonb;
  v_table record;
  v_status text;
  v_reason text := null;
  v_available_count integer := 0;
  v_used_guests integer;
begin
  select * into v_settings from public.restaurant_settings where id = 1;
  v_today := (now() at time zone v_settings.timezone)::date;
  v_duration := make_interval(mins => v_settings.reservation_duration_minutes);

  if p_date is null or p_time is null then
    v_reason := 'invalid_slot';
  elsif p_party_size is null or p_party_size < 1 or p_party_size > v_settings.max_party_size then
    v_reason := 'invalid_party';
  elsif p_date < v_today then
    v_reason := 'past_date';
  elsif p_date > v_today + v_settings.advance_booking_days then
    v_reason := 'too_far';
  end if;

  if v_reason is null then
    v_dow := extract(dow from p_date)::integer;
    select * into v_period
    from public.opening_periods op
    where op.day_of_week = v_dow
      and op.is_active
      and p_time >= op.open_time
      and (extract(epoch from p_time) + extract(epoch from v_duration)) <= extract(epoch from op.close_time)
    order by op.sort_order, op.open_time
    limit 1;

    if not found then
      v_reason := 'invalid_slot';
    else
      v_start_at := public._local_ts(p_date, p_time, v_settings.timezone);
      v_end_at := v_start_at + v_duration;
      if v_start_at <= now() + make_interval(mins => v_settings.min_advance_minutes) then
        v_reason := 'slot_too_soon';
      end if;
    end if;
  end if;

  if v_reason is not null then
    return jsonb_build_object(
      'valid', false, 'reason', v_reason, 'date', p_date, 'time', to_char(p_time, 'HH24:MI'),
      'party_size', p_party_size, 'tables', '[]'::jsonb, 'areas', '[]'::jsonb
    );
  end if;

  select coalesce(sum(r.party_size), 0)::integer into v_used_guests
  from public.reservations r
  where r.status in ('confirmed', 'seated')
    and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)');

  if v_used_guests + p_party_size > v_settings.room_capacity then
    return jsonb_build_object(
      'valid', false, 'reason', 'capacity_reached', 'date', p_date, 'time', to_char(p_time, 'HH24:MI'),
      'party_size', p_party_size, 'tables', '[]'::jsonb, 'areas', '[]'::jsonb
    );
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id, 'code', a.code, 'name', a.name, 'description', a.description,
    'features', a.features, 'x', a.x, 'y', a.y, 'width', a.width, 'height', a.height,
    'sort_order', a.sort_order
  ) order by a.sort_order, a.name), '[]'::jsonb)
  into v_areas
  from public.restaurant_areas a
  where a.is_active;

  for v_table in
    select t.*, a.name as area_name
    from public.restaurant_tables t
    join public.restaurant_areas a on a.id = t.area_id
    where t.is_active
    order by t.number
  loop
    if v_table.capacity < p_party_size then
      v_status := 'too_small';
    elsif v_table.is_blocked then
      v_status := 'blocked';
    elsif exists (
      select 1 from public.table_blocks b
      where b.table_id = v_table.id
        and tstzrange(
          public._local_ts(b.block_date, b.start_time, v_settings.timezone),
          public._local_ts(b.block_date, b.end_time, v_settings.timezone),
          '[)'
        ) && tstzrange(v_start_at, v_end_at, '[)')
    ) then
      v_status := 'blocked';
    elsif exists (
      select 1 from public.reservations r
      where r.table_id = v_table.id
        and r.status in ('confirmed', 'seated')
        and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)')
    ) then
      v_status := 'occupied';
    else
      v_status := 'available';
      v_available_count := v_available_count + 1;
    end if;

    v_tables := v_tables || jsonb_build_array(jsonb_build_object(
      'id', v_table.id, 'code', v_table.code, 'number', v_table.number, 'shape', v_table.shape,
      'capacity', v_table.capacity, 'area_id', v_table.area_id, 'area_name', v_table.area_name,
      'location_label', v_table.location_label, 'features', v_table.features,
      'x', v_table.x, 'y', v_table.y, 'width', v_table.width, 'height', v_table.height,
      'rotation', v_table.rotation, 'status', v_status
    ));
  end loop;

  return jsonb_build_object(
    'valid', true,
    'date', p_date,
    'time', to_char(p_time, 'HH24:MI'),
    'end_time', to_char((p_time + v_duration)::time, 'HH24:MI'),
    'period', v_period.label,
    'party_size', p_party_size,
    'duration_minutes', v_settings.reservation_duration_minutes,
    'available_count', v_available_count,
    'tables', v_tables,
    'areas', v_areas
  );
end;
$$;

create or replace function public._create_reservation_internal(
  p_date date,
  p_time time without time zone,
  p_table_id uuid,
  p_party_size integer,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_phone text,
  p_special_requests text default null,
  p_occasion text default null,
  p_source text default 'online',
  p_created_by uuid default null,
  p_internal_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_settings public.restaurant_settings%rowtype;
  v_table public.restaurant_tables%rowtype;
  v_customer_id uuid;
  v_reservation public.reservations%rowtype;
  v_notification_id uuid;
  v_area_name text;
  v_today date;
  v_duration interval;
  v_period record;
  v_start_at timestamptz;
  v_end_at timestamptz;
  v_first text := btrim(coalesce(p_first_name, ''));
  v_last text := btrim(coalesce(p_last_name, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_phone text := btrim(coalesce(p_phone, ''));
  v_requests text := nullif(btrim(coalesce(p_special_requests, '')), '');
  v_occasion text := nullif(btrim(coalesce(p_occasion, '')), '');
  v_notes text := nullif(btrim(coalesce(p_internal_notes, '')), '');
  v_reference text;
  v_attempt integer := 0;
  v_used_guests integer;
begin
  -- Bloquea la configuración: serializa reservas concurrentes para proteger aforo y mesa.
  select * into v_settings from public.restaurant_settings where id = 1 for update;
  if not found then
    raise exception 'RESTAURANT_NOT_CONFIGURED' using errcode = 'P0001';
  end if;

  if char_length(v_first) not between 1 and 80 then
    raise exception 'INVALID_FIRST_NAME' using errcode = 'P0001';
  end if;
  if char_length(v_last) not between 1 and 80 then
    raise exception 'INVALID_LAST_NAME' using errcode = 'P0001';
  end if;
  if v_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(v_email) > 254 then
    raise exception 'INVALID_EMAIL' using errcode = 'P0001';
  end if;
  if v_phone !~ '^[+0-9().[:space:]-]{6,24}$' then
    raise exception 'INVALID_PHONE' using errcode = 'P0001';
  end if;
  if v_requests is not null and char_length(v_requests) > 600 then
    raise exception 'SPECIAL_REQUESTS_TOO_LONG' using errcode = 'P0001';
  end if;
  if v_occasion is not null and char_length(v_occasion) > 80 then
    raise exception 'OCCASION_TOO_LONG' using errcode = 'P0001';
  end if;
  if v_notes is not null and char_length(v_notes) > 1000 then
    raise exception 'INTERNAL_NOTES_TOO_LONG' using errcode = 'P0001';
  end if;
  if p_party_size is null or p_party_size < 1 or p_party_size > v_settings.max_party_size then
    raise exception 'INVALID_PARTY_SIZE' using errcode = 'P0001';
  end if;
  if p_source not in ('online', 'admin', 'phone') then
    raise exception 'INVALID_SOURCE' using errcode = 'P0001';
  end if;

  v_today := (now() at time zone v_settings.timezone)::date;
  if p_date is null or p_date < v_today then
    raise exception 'PAST_DATE' using errcode = 'P0001';
  end if;
  if p_date > v_today + v_settings.advance_booking_days then
    raise exception 'TOO_FAR_IN_ADVANCE' using errcode = 'P0001';
  end if;
  if p_time is null or p_table_id is null then
    raise exception 'INVALID_SLOT' using errcode = 'P0001';
  end if;

  v_duration := make_interval(mins => v_settings.reservation_duration_minutes);

  select * into v_period
  from public.opening_periods op
  where op.day_of_week = extract(dow from p_date)::integer
    and op.is_active
    and p_time >= op.open_time
    and (extract(epoch from p_time) + extract(epoch from v_duration)) <= extract(epoch from op.close_time)
  order by op.sort_order, op.open_time
  limit 1;

  if not found then
    raise exception 'INVALID_SLOT' using errcode = 'P0001';
  end if;

  v_start_at := public._local_ts(p_date, p_time, v_settings.timezone);
  v_end_at := v_start_at + v_duration;

  if v_start_at <= now() + make_interval(mins => v_settings.min_advance_minutes) then
    raise exception 'SLOT_TOO_SOON' using errcode = 'P0001';
  end if;

  -- Bloquea la fila de la mesa: serializa intentos concurrentes sobre la misma mesa.
  select * into v_table
  from public.restaurant_tables t
  where t.id = p_table_id
  for update;

  if not found then
    raise exception 'TABLE_NOT_FOUND' using errcode = 'P0001';
  end if;
  if not v_table.is_active then
    raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
  end if;
  if v_table.capacity < p_party_size then
    raise exception 'TABLE_TOO_SMALL' using errcode = 'P0001';
  end if;
  if v_table.is_blocked then
    raise exception 'TABLE_BLOCKED' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from public.table_blocks b
    where b.table_id = v_table.id
      and tstzrange(
        public._local_ts(b.block_date, b.start_time, v_settings.timezone),
        public._local_ts(b.block_date, b.end_time, v_settings.timezone),
        '[)'
      ) && tstzrange(v_start_at, v_end_at, '[)')
  ) then
    raise exception 'TABLE_BLOCKED' using errcode = 'P0001';
  end if;
  if exists (
    select 1 from public.reservations r
    where r.table_id = v_table.id
      and r.status in ('confirmed', 'seated')
      and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)')
  ) then
    raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
  end if;

  select coalesce(sum(r.party_size), 0)::integer into v_used_guests
  from public.reservations r
  where r.status in ('confirmed', 'seated')
    and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)');

  if v_used_guests + p_party_size > v_settings.room_capacity then
    raise exception 'CAPACITY_REACHED' using errcode = 'P0001';
  end if;

  insert into public.customers (first_name, last_name, email, phone)
  values (v_first, v_last, v_email, v_phone)
  on conflict (lower(email)) do update
    set first_name = excluded.first_name,
        last_name = excluded.last_name,
        phone = excluded.phone,
        updated_at = now()
  returning id into v_customer_id;

  loop
    v_attempt := v_attempt + 1;
    v_reference := 'UMB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when not exists (select 1 from public.reservations r where r.reference = v_reference);
    if v_attempt >= 8 then
      raise exception 'REFERENCE_GENERATION_FAILED' using errcode = 'P0001';
    end if;
  end loop;

  begin
    insert into public.reservations (
      reference, table_id, customer_id, party_size, reservation_date,
      start_time, end_time, start_at, end_at, status, source,
      occasion, special_requests, internal_notes, created_by
    ) values (
      v_reference, v_table.id, v_customer_id, p_party_size, p_date,
      p_time, (p_time + v_duration)::time, v_start_at, v_end_at, 'confirmed', p_source,
      v_occasion, v_requests, v_notes, p_created_by
    )
    returning * into v_reservation;
  exception
    when exclusion_violation then
      raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
  end;

  insert into public.notification_outbox (reservation_id, recipient, subject, template, status)
  values (
    v_reservation.id,
    v_email,
    'Reserva confirmada · ' || v_settings.name || ' · ' || v_reference,
    'reservation_confirmation',
    'pending'
  )
  returning id into v_notification_id;

  select a.name into v_area_name from public.restaurant_areas a where a.id = v_table.area_id;

  return jsonb_build_object(
    'reservation_id', v_reservation.id,
    'reference', v_reservation.reference,
    'status', v_reservation.status,
    'source', v_reservation.source,
    'date', to_char(v_reservation.reservation_date, 'YYYY-MM-DD'),
    'start_time', to_char(v_reservation.start_time, 'HH24:MI'),
    'end_time', to_char(v_reservation.end_time, 'HH24:MI'),
    'party_size', v_reservation.party_size,
    'special_requests', v_reservation.special_requests,
    'occasion', v_reservation.occasion,
    'created_at', v_reservation.created_at,
    'start_at', v_reservation.start_at,
    'end_at', v_reservation.end_at,
    'table', jsonb_build_object(
      'id', v_table.id, 'code', v_table.code, 'number', v_table.number,
      'shape', v_table.shape, 'capacity', v_table.capacity,
      'location_label', v_table.location_label, 'area_name', coalesce(v_area_name, '')
    ),
    'customer', jsonb_build_object(
      'first_name', v_first, 'last_name', v_last, 'email', v_email, 'phone', v_phone
    ),
    'restaurant', jsonb_build_object(
      'name', v_settings.name, 'phone', v_settings.phone, 'email', v_settings.email,
      'address_line', v_settings.address_line, 'city', v_settings.city,
      'postal_code', v_settings.postal_code, 'cancellation_policy', v_settings.cancellation_policy
    ),
    'notification_id', v_notification_id
  );
end;
$$;

create or replace function public.admin_update_reservation(
  p_id uuid,
  p_date date,
  p_time time without time zone,
  p_table_id uuid,
  p_party_size integer,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_phone text,
  p_special_requests text default null,
  p_occasion text default null,
  p_internal_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_res public.reservations%rowtype;
  v_settings public.restaurant_settings%rowtype;
  v_table public.restaurant_tables%rowtype;
  v_duration interval;
  v_start_at timestamptz;
  v_end_at timestamptz;
  v_today date;
  v_changed_schedule boolean;
  v_first text := btrim(coalesce(p_first_name, ''));
  v_last text := btrim(coalesce(p_last_name, ''));
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_phone text := btrim(coalesce(p_phone, ''));
  v_requests text := nullif(btrim(coalesce(p_special_requests, '')), '');
  v_occasion text := nullif(btrim(coalesce(p_occasion, '')), '');
  v_notes text := nullif(btrim(coalesce(p_internal_notes, '')), '');
  v_used_guests integer;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select * into v_settings from public.restaurant_settings where id = 1 for update;
  select * into v_res from public.reservations r where r.id = p_id for update;
  if not found then
    raise exception 'RESERVATION_NOT_FOUND' using errcode = 'P0001';
  end if;

  if char_length(v_first) not between 1 and 80 then
    raise exception 'INVALID_FIRST_NAME' using errcode = 'P0001';
  end if;
  if char_length(v_last) not between 1 and 80 then
    raise exception 'INVALID_LAST_NAME' using errcode = 'P0001';
  end if;
  if v_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(v_email) > 254 then
    raise exception 'INVALID_EMAIL' using errcode = 'P0001';
  end if;
  if v_phone !~ '^[+0-9().[:space:]-]{6,24}$' then
    raise exception 'INVALID_PHONE' using errcode = 'P0001';
  end if;
  if v_requests is not null and char_length(v_requests) > 600 then
    raise exception 'SPECIAL_REQUESTS_TOO_LONG' using errcode = 'P0001';
  end if;
  if v_occasion is not null and char_length(v_occasion) > 80 then
    raise exception 'OCCASION_TOO_LONG' using errcode = 'P0001';
  end if;
  if v_notes is not null and char_length(v_notes) > 1000 then
    raise exception 'INTERNAL_NOTES_TOO_LONG' using errcode = 'P0001';
  end if;
  if p_party_size is null or p_party_size < 1 or p_party_size > v_settings.max_party_size then
    raise exception 'INVALID_PARTY_SIZE' using errcode = 'P0001';
  end if;

  select * into v_table from public.restaurant_tables t where t.id = p_table_id;
  if not found then
    raise exception 'TABLE_NOT_FOUND' using errcode = 'P0001';
  end if;
  if not v_table.is_active then
    raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
  end if;
  if v_table.capacity < p_party_size then
    raise exception 'TABLE_TOO_SMALL' using errcode = 'P0001';
  end if;

  v_duration := make_interval(mins => v_settings.reservation_duration_minutes);
  v_start_at := public._local_ts(p_date, p_time, v_settings.timezone);
  v_end_at := v_start_at + v_duration;
  v_today := (now() at time zone v_settings.timezone)::date;
  v_changed_schedule := (
    p_date is distinct from v_res.reservation_date
    or p_time is distinct from v_res.start_time
    or p_table_id is distinct from v_res.table_id
    or p_party_size is distinct from v_res.party_size
  );

  if v_res.status in ('confirmed', 'seated') then
    if p_date is null or p_time is null then
      raise exception 'INVALID_SLOT' using errcode = 'P0001';
    end if;
    if v_changed_schedule and (p_date < v_today or p_date > v_today + v_settings.advance_booking_days) then
      raise exception 'DATE_OUT_OF_RANGE' using errcode = 'P0001';
    end if;
    if not exists (
      select 1 from public.opening_periods op
      where op.day_of_week = extract(dow from p_date)::integer
        and op.is_active
        and p_time >= op.open_time
        and (extract(epoch from p_time) + extract(epoch from v_duration)) <= extract(epoch from op.close_time)
    ) then
      raise exception 'INVALID_SLOT' using errcode = 'P0001';
    end if;
    if v_changed_schedule and v_start_at <= now() + make_interval(mins => v_settings.min_advance_minutes) then
      raise exception 'SLOT_TOO_SOON' using errcode = 'P0001';
    end if;
    if v_table.is_blocked then
      raise exception 'TABLE_BLOCKED' using errcode = 'P0001';
    end if;
    if exists (
      select 1 from public.table_blocks b
      where b.table_id = v_table.id
        and tstzrange(
          public._local_ts(b.block_date, b.start_time, v_settings.timezone),
          public._local_ts(b.block_date, b.end_time, v_settings.timezone),
          '[)'
        ) && tstzrange(v_start_at, v_end_at, '[)')
    ) then
      raise exception 'TABLE_BLOCKED' using errcode = 'P0001';
    end if;
    if exists (
      select 1 from public.reservations r
      where r.table_id = v_table.id
        and r.id <> p_id
        and r.status in ('confirmed', 'seated')
        and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)')
    ) then
      raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
    end if;
    select coalesce(sum(r.party_size), 0)::integer into v_used_guests
    from public.reservations r
    where r.id <> p_id
      and r.status in ('confirmed', 'seated')
      and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start_at, v_end_at, '[)');
    if v_used_guests + p_party_size > v_settings.room_capacity then
      raise exception 'CAPACITY_REACHED' using errcode = 'P0001';
    end if;
  end if;

  update public.customers c
  set first_name = v_first, last_name = v_last, email = v_email, phone = v_phone, updated_at = now()
  where c.id = v_res.customer_id;

  begin
    update public.reservations r
    set table_id = p_table_id,
        party_size = p_party_size,
        reservation_date = p_date,
        start_time = p_time,
        end_time = (p_time + v_duration)::time,
        start_at = v_start_at,
        end_at = v_end_at,
        special_requests = v_requests,
        occasion = v_occasion,
        internal_notes = v_notes
    where r.id = p_id
    returning * into v_res;
  exception
    when exclusion_violation then
      raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
  end;

  return jsonb_build_object(
    'id', v_res.id, 'reference', v_res.reference, 'status', v_res.status,
    'date', to_char(v_res.reservation_date, 'YYYY-MM-DD'),
    'start_time', to_char(v_res.start_time, 'HH24:MI'),
    'end_time', to_char(v_res.end_time, 'HH24:MI'),
    'party_size', v_res.party_size, 'table_id', v_res.table_id
  );
end;
$$;

create or replace function public.admin_set_reservation_status(
  p_id uuid,
  p_status text,
  p_reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  v_res public.reservations%rowtype;
  v_settings public.restaurant_settings%rowtype;
  v_table public.restaurant_tables%rowtype;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_today date;
  v_used_guests integer;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  if p_status not in ('confirmed', 'seated', 'completed', 'cancelled', 'no_show') then
    raise exception 'INVALID_STATUS' using errcode = 'P0001';
  end if;

  select * into v_settings from public.restaurant_settings where id = 1 for update;
  select * into v_res from public.reservations r where r.id = p_id for update;
  if not found then
    raise exception 'RESERVATION_NOT_FOUND' using errcode = 'P0001';
  end if;
  if v_res.status = p_status then
    return jsonb_build_object('id', v_res.id, 'reference', v_res.reference, 'status', v_res.status);
  end if;

  if p_status in ('confirmed', 'seated') and v_res.status in ('cancelled', 'completed', 'no_show') then
    select * into v_table from public.restaurant_tables t where t.id = v_res.table_id for update;
    v_today := (now() at time zone v_settings.timezone)::date;

    if v_res.reservation_date < v_today then
      raise exception 'PAST_DATE' using errcode = 'P0001';
    end if;
    if p_status = 'confirmed' and v_res.start_at <= now() + make_interval(mins => v_settings.min_advance_minutes) then
      raise exception 'SLOT_TOO_SOON' using errcode = 'P0001';
    end if;
    if p_status = 'seated' and v_res.end_at <= now() then
      raise exception 'SLOT_TOO_SOON' using errcode = 'P0001';
    end if;
    if not v_table.is_active or v_table.is_blocked then
      raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
    end if;
    if exists (
      select 1 from public.table_blocks b
      where b.table_id = v_table.id
        and tstzrange(
          public._local_ts(b.block_date, b.start_time, v_settings.timezone),
          public._local_ts(b.block_date, b.end_time, v_settings.timezone),
          '[)'
        ) && tstzrange(v_res.start_at, v_res.end_at, '[)')
    ) then
      raise exception 'TABLE_BLOCKED' using errcode = 'P0001';
    end if;
    if exists (
      select 1 from public.reservations r
      where r.table_id = v_table.id
        and r.id <> p_id
        and r.status in ('confirmed', 'seated')
        and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_res.start_at, v_res.end_at, '[)')
    ) then
      raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
    end if;
    select coalesce(sum(r.party_size), 0)::integer into v_used_guests
    from public.reservations r
    where r.id <> p_id
      and r.status in ('confirmed', 'seated')
      and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_res.start_at, v_res.end_at, '[)');
    if v_used_guests + v_res.party_size > v_settings.room_capacity then
      raise exception 'CAPACITY_REACHED' using errcode = 'P0001';
    end if;
  end if;

  begin
    update public.reservations r
    set status = p_status,
        cancelled_at = case when p_status = 'cancelled' then now() else null end,
        cancellation_reason = case when p_status = 'cancelled' then coalesce(v_reason, 'Cancelada por el restaurante') else null end
    where r.id = p_id
    returning * into v_res;
  exception
    when exclusion_violation then
      raise exception 'TABLE_UNAVAILABLE' using errcode = 'P0001';
  end;

  return jsonb_build_object(
    'id', v_res.id, 'reference', v_res.reference, 'status', v_res.status,
    'cancelled_at', v_res.cancelled_at, 'cancellation_reason', v_res.cancellation_reason
  );
end;
$$;

