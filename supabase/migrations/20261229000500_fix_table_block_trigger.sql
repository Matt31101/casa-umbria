-- El trigger de validaci?n de bloqueos se ejecuta como SECURITY DEFINER para poder
-- consultar reservas y helpers internos aunque el rol autenticado no tenga EXECUTE sobre ellos.

create or replace function public._validate_table_block()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tz text;
  v_start timestamptz;
  v_end timestamptz;
begin
  select s.timezone into v_tz from public.restaurant_settings s where s.id = 1;
  v_start := public._local_ts(new.block_date, new.start_time, v_tz);
  v_end := public._local_ts(new.block_date, new.end_time, v_tz);

  if exists (
    select 1 from public.reservations r
    where r.table_id = new.table_id
      and r.status in ('confirmed', 'seated')
      and tstzrange(r.start_at, r.end_at, '[)') && tstzrange(v_start, v_end, '[)')
  ) then
    raise exception 'BLOCK_CONFLICTS_RESERVATION' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

revoke all on function public._validate_table_block() from public, anon, authenticated;
notify pgrst, 'reload schema';
