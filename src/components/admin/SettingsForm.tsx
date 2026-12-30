"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Clock,
  ImageUp,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  UserRound,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/Logo";
import { Spinner } from "@/components/ui/Spinner";
import { DAY_NAMES, DAY_NAMES_PLURAL, MENU_IMAGE_BUCKET, WEEK_ORDER } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { OpeningPeriod, RestaurantSettings } from "@/lib/types";
import { formatTimeRange, pluralize } from "@/lib/utils";

interface SettingsFormProps {
  settings: RestaurantSettings;
  initialPeriods: OpeningPeriod[];
  tablesSummary: { activeTables: number; totalSeats: number; totalTables: number };
}

interface SettingsState {
  name: string;
  legal_name: string;
  tagline: string;
  hero_kicker: string;
  hero_title: string;
  hero_subtitle: string;
  description: string;
  story_title: string;
  story_body: string;
  philosophy: string;
  chef_name: string;
  chef_role: string;
  chef_bio: string;
  chef_quote: string;
  chef_image_url: string;
  logo_url: string;
  phone: string;
  email: string;
  whatsapp: string;
  instagram_url: string;
  facebook_url: string;
  address_line: string;
  city: string;
  postal_code: string;
  country: string;
  maps_url: string;
  latitude: string;
  longitude: string;
  reservation_duration_minutes: number;
  booking_interval_minutes: number;
  max_party_size: number;
  room_capacity: number;
  min_advance_minutes: number;
  advance_booking_days: number;
  cancellation_policy: string;
}

interface PeriodDraft {
  id: string;
  day_of_week: number;
  label: string;
  open_time: string;
  close_time: string;
  sort_order: number;
  is_active: boolean;
  isNew?: boolean;
}

const SETTINGS_SELECT = "*";
const PERIOD_SELECT = "id,day_of_week,label,open_time,close_time,sort_order,is_active";
const PERIOD_LABELS = ["Almuerzo", "Cena", "Brunch", "Merienda", "Otro"];

function fromSettings(settings: RestaurantSettings): SettingsState {
  return {
    name: settings.name ?? "",
    legal_name: settings.legal_name ?? "",
    tagline: settings.tagline ?? "",
    hero_kicker: settings.hero_kicker ?? "",
    hero_title: settings.hero_title ?? "",
    hero_subtitle: settings.hero_subtitle ?? "",
    description: settings.description ?? "",
    story_title: settings.story_title ?? "",
    story_body: settings.story_body ?? "",
    philosophy: settings.philosophy ?? "",
    chef_name: settings.chef_name ?? "",
    chef_role: settings.chef_role ?? "",
    chef_bio: settings.chef_bio ?? "",
    chef_quote: settings.chef_quote ?? "",
    chef_image_url: settings.chef_image_url ?? "",
    logo_url: settings.logo_url ?? "",
    phone: settings.phone ?? "",
    email: settings.email ?? "",
    whatsapp: settings.whatsapp ?? "",
    instagram_url: settings.instagram_url ?? "",
    facebook_url: settings.facebook_url ?? "",
    address_line: settings.address_line ?? "",
    postal_code: settings.postal_code ?? "",
    city: settings.city ?? "",
    country: settings.country ?? "",
    maps_url: settings.maps_url ?? "",
    latitude: settings.latitude !== null && settings.latitude !== undefined ? String(settings.latitude) : "",
    longitude: settings.longitude !== null && settings.longitude !== undefined ? String(settings.longitude) : "",
    reservation_duration_minutes: settings.reservation_duration_minutes,
    booking_interval_minutes: settings.booking_interval_minutes,
    max_party_size: settings.max_party_size,
    room_capacity: settings.room_capacity,
    min_advance_minutes: settings.min_advance_minutes,
    advance_booking_days: settings.advance_booking_days,
    cancellation_policy: settings.cancellation_policy ?? "",
  };
}

function fromPeriods(periods: OpeningPeriod[]): PeriodDraft[] {
  return periods
    .map((period) => ({
      id: period.id,
      day_of_week: period.day_of_week,
      label: period.label,
      open_time: period.open_time.slice(0, 5),
      close_time: period.close_time.slice(0, 5),
      sort_order: period.sort_order,
      is_active: period.is_active,
    }))
    .sort((a, b) =>
      a.day_of_week === b.day_of_week
        ? a.open_time.localeCompare(b.open_time)
        : a.day_of_week - b.day_of_week,
    );
}

function SectionCard({
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[4px] border border-line bg-warmwhite">
      <div className="flex items-start gap-4 border-b border-line px-5 py-5 sm:px-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-cream/55 text-gold-deep">
          <Icon className="h-4.5 w-4.5" />
        </span>
        <div>
          <p className="eyebrow text-gold-deep">{eyebrow}</p>
          <h2 className="mt-1.5 font-display text-[1.65rem] leading-none text-forest">{title}</h2>
          {description && <p className="mt-2 text-xs leading-relaxed text-muted">{description}</p>}
        </div>
      </div>
      <div className="space-y-5 px-5 py-6 sm:px-6">{children}</div>
    </section>
  );
}

export function SettingsForm({ settings, initialPeriods, tablesSummary }: SettingsFormProps) {
  const router = useRouter();
  const initialSettingsState = fromSettings(settings);
  const initialPeriodDrafts = fromPeriods(initialPeriods);

  const [form, setForm] = useState<SettingsState>(initialSettingsState);
  const [periods, setPeriods] = useState<PeriodDraft[]>(initialPeriodDrafts);
  const [removedPeriodIds, setRemovedPeriodIds] = useState<string[]>([]);
  const [baseline, setBaseline] = useState({
    form: initialSettingsState,
    periods: initialPeriodDrafts,
  });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof SettingsState>(key: K, value: SettingsState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setDirty(true);
    setError(null);
  }

  function updatePeriod(id: string, patch: Partial<PeriodDraft>) {
    setPeriods((previous) => previous.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    setDirty(true);
    setError(null);
  }

  function addPeriod(day: number) {
    const dayPeriods = periods.filter((p) => p.day_of_week === day);
    const isFirst = dayPeriods.length === 0;
    const draft: PeriodDraft = {
      id: `temp-${crypto.randomUUID()}`,
      day_of_week: day,
      label: isFirst ? "Almuerzo" : "Cena",
      open_time: isFirst ? "13:00" : "20:00",
      close_time: isFirst ? "16:00" : "23:30",
      sort_order: dayPeriods.reduce((max, p) => Math.max(max, p.sort_order), 0) + 1,
      is_active: true,
      isNew: true,
    };
    setPeriods((previous) => [...previous, draft]);
    setDirty(true);
    setError(null);
  }

  function removePeriod(period: PeriodDraft) {
    if (!period.isNew) {
      setRemovedPeriodIds((previous) => [...previous, period.id]);
    }
    setPeriods((previous) => previous.filter((p) => p.id !== period.id));
    setDirty(true);
    setError(null);
  }

  async function fetchFresh() {
    const supabase = createClient();
    const [settingsRes, periodsRes] = await Promise.all([
      supabase.from("restaurant_settings").select(SETTINGS_SELECT).eq("id", 1).single(),
      supabase
        .from("opening_periods")
        .select(PERIOD_SELECT)
        .order("day_of_week", { ascending: true })
        .order("sort_order", { ascending: true }),
    ]);
    if (settingsRes.error || !settingsRes.data) {
      throw new Error("No se pudo recargar la configuración.");
    }
    const freshForm = fromSettings(settingsRes.data as RestaurantSettings);
    const freshPeriods = fromPeriods((periodsRes.data ?? []) as unknown as OpeningPeriod[]);
    setForm(freshForm);
    setPeriods(freshPeriods);
    setBaseline({ form: freshForm, periods: freshPeriods });
    setRemovedPeriodIds([]);
    setDirty(false);
  }

  async function handleDiscard() {
    setForm(baseline.form);
    setPeriods(baseline.periods);
    setRemovedPeriodIds([]);
    setDirty(false);
    setError(null);
    toast.message("Cambios descartados.");
  }

  async function handleLogoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      setError("El logotipo debe ser una imagen JPG, PNG, WEBP o AVIF.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("El logotipo no puede superar 3 MB.");
      return;
    }
    setLogoUploading(true);
    try {
      const supabase = createClient();
      const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
      const path = `brand/logo-${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from(MENU_IMAGE_BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
      if (uploadError) {
        setError(`No se pudo subir el logotipo: ${uploadError.message}`);
        return;
      }
      const { data } = supabase.storage.from(MENU_IMAGE_BUCKET).getPublicUrl(path);
      update("logo_url", data.publicUrl);
      toast.success("Logotipo subido. Guarda los cambios para publicarlo.");
    } catch {
      setError("No se pudo subir el logotipo. Inténtalo de nuevo.");
    } finally {
      setLogoUploading(false);
    }
  }

  function validate() {
    if (form.name.trim().length < 2) return "El nombre del restaurante es obligatorio.";
    if (form.tagline.trim().length < 2) return "La frase de identidad es obligatoria.";
    if (form.hero_title.trim().length < 2) return "El titular de portada es obligatorio.";
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      return "El correo electrónico de contacto no es válido.";
    }
    if (!Number.isInteger(form.reservation_duration_minutes) || form.reservation_duration_minutes < 30 || form.reservation_duration_minutes > 300) {
      return "La duración de la reserva debe estar entre 30 y 300 minutos.";
    }
    if (![15, 30, 60].includes(form.booking_interval_minutes)) {
      return "El intervalo entre pases debe ser de 15, 30 o 60 minutos.";
    }
    if (!Number.isInteger(form.max_party_size) || form.max_party_size < 1 || form.max_party_size > 20) {
      return "El máximo de comensales por reserva debe estar entre 1 y 20.";
    }
    if (!Number.isInteger(form.room_capacity) || form.room_capacity < 1 || form.room_capacity > 300) {
      return "El aforo máximo por servicio debe estar entre 1 y 300 personas.";
    }
    if (!Number.isInteger(form.min_advance_minutes) || form.min_advance_minutes < 0 || form.min_advance_minutes > 1440) {
      return "La antelación mínima debe estar entre 0 y 1440 minutos.";
    }
    if (!Number.isInteger(form.advance_booking_days) || form.advance_booking_days < 1 || form.advance_booking_days > 365) {
      return "Los días de antelación máxima deben estar entre 1 y 365.";
    }
    if (form.latitude.trim() && !Number.isFinite(Number(form.latitude.replace(",", ".")))) {
      return "La latitud no es un número válido.";
    }
    if (form.longitude.trim() && !Number.isFinite(Number(form.longitude.replace(",", ".")))) {
      return "La longitud no es un número válido.";
    }
    const activePeriods = periods.filter((p) => p.is_active);
    if (activePeriods.length === 0) {
      return "Debe haber al menos un servicio activo en los horarios de apertura.";
    }
    for (const period of periods) {
      if (!period.label.trim()) return `El servicio del ${DAY_NAMES[period.day_of_week]} necesita un nombre.`;
      if (!period.open_time || !period.close_time) return `Completa las horas del ${DAY_NAMES[period.day_of_week]}.`;
      if (period.close_time <= period.open_time) {
        return `En ${DAY_NAMES[period.day_of_week]}, la hora de cierre debe ser posterior a la de apertura.`;
      }
    }
    for (const day of WEEK_ORDER) {
      const dayPeriods = periods
        .filter((p) => p.day_of_week === day && p.is_active)
        .sort((a, b) => a.open_time.localeCompare(b.open_time));
      for (let i = 1; i < dayPeriods.length; i++) {
        if (dayPeriods[i].open_time < dayPeriods[i - 1].close_time) {
          return `Los servicios activos del ${DAY_NAMES_PLURAL[day].toLowerCase()} se solapan. Ajusta sus horarios.`;
        }
      }
    }
    return null;
  }

  async function handleSave() {
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        name: form.name.trim(),
        legal_name: form.legal_name.trim() || null,
        tagline: form.tagline.trim(),
        hero_kicker: form.hero_kicker.trim() || null,
        hero_title: form.hero_title.trim(),
        hero_subtitle: form.hero_subtitle.trim() || null,
        description: form.description.trim() || null,
        story_title: form.story_title.trim() || null,
        story_body: form.story_body.trim() || null,
        philosophy: form.philosophy.trim() || null,
        chef_name: form.chef_name.trim() || null,
        chef_role: form.chef_role.trim() || null,
        chef_bio: form.chef_bio.trim() || null,
        chef_quote: form.chef_quote.trim() || null,
        chef_image_url: form.chef_image_url.trim() || null,
        logo_url: form.logo_url.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        whatsapp: form.whatsapp.trim() || null,
        instagram_url: form.instagram_url.trim() || null,
        facebook_url: form.facebook_url.trim() || null,
        address_line: form.address_line.trim() || null,
        city: form.city.trim() || null,
        postal_code: form.postal_code.trim() || null,
        country: form.country.trim() || null,
        maps_url: form.maps_url.trim() || null,
        latitude: form.latitude.trim() ? Number(form.latitude.replace(",", ".")) : null,
        longitude: form.longitude.trim() ? Number(form.longitude.replace(",", ".")) : null,
        reservation_duration_minutes: form.reservation_duration_minutes,
        booking_interval_minutes: form.booking_interval_minutes,
        max_party_size: form.max_party_size,
        room_capacity: form.room_capacity,
        min_advance_minutes: form.min_advance_minutes,
        advance_booking_days: form.advance_booking_days,
        cancellation_policy: form.cancellation_policy.trim() || null,
      };

      const { error: settingsError } = await supabase
        .from("restaurant_settings")
        .update(payload)
        .eq("id", 1);
      if (settingsError) throw new Error(`No se pudo guardar la configuración: ${settingsError.message}`);

      if (removedPeriodIds.length > 0) {
        const { error: deleteError } = await supabase
          .from("opening_periods")
          .delete()
          .in("id", removedPeriodIds);
        if (deleteError) throw new Error(`No se pudieron eliminar algunos horarios: ${deleteError.message}`);
      }

      for (const period of periods.filter((p) => !p.isNew)) {
        const { error: updateError } = await supabase
          .from("opening_periods")
          .update({
            day_of_week: period.day_of_week,
            label: period.label.trim(),
            open_time: period.open_time,
            close_time: period.close_time,
            sort_order: period.sort_order,
            is_active: period.is_active,
          })
          .eq("id", period.id);
        if (updateError) throw new Error(`No se pudo guardar un horario: ${updateError.message}`);
      }

      const newPeriods = periods.filter((p) => p.isNew).map((period) => ({
        day_of_week: period.day_of_week,
        label: period.label.trim(),
        open_time: period.open_time,
        close_time: period.close_time,
        sort_order: period.sort_order,
        is_active: period.is_active,
      }));
      if (newPeriods.length > 0) {
        const { error: insertError } = await supabase.from("opening_periods").insert(newPeriods);
        if (insertError) throw new Error(`No se pudieron añadir los nuevos horarios: ${insertError.message}`);
      }

      await fetchFresh();
      toast.success("Configuración guardada. La web pública ya está actualizada.");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar la configuración.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      try {
        await fetchFresh();
      } catch {
        // conservamos el borrador local si la recarga falla
      }
    } finally {
      setSaving(false);
    }
  }

  const physicalSeats = tablesSummary.totalSeats;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow text-gold-deep">Configuración general</p>
          <h1 className="mt-2 font-display text-[2.4rem] leading-none text-forest sm:text-[3rem]">
            Ajustes
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Identidad, contacto, horarios y reglas de reserva. Todo lo que cambias aquí se refleja en
            la web pública y en el sistema de reservas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {dirty && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-gold-deep">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden />
              Cambios sin guardar
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              void handleDiscard();
            }}
            disabled={!dirty || saving}
            className="btn btn-outline-forest btn-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Descartar
          </button>
          <button
            type="button"
            onClick={() => {
              void handleSave();
            }}
            disabled={!dirty || saving}
            className="btn btn-forest btn-sm"
          >
            {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm leading-relaxed text-[#7c2f28]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <SectionCard
            eyebrow="Identidad"
            title="La marca y la portada"
            description="Nombre, lema y textos principales que dan personalidad al restaurante."
            icon={UtensilsCrossed}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="set-name" className="field-label">
                  Nombre del restaurante
                </label>
                <input
                  id="set-name"
                  type="text"
                  className="field-input"
                  value={form.name}
                  maxLength={80}
                  onChange={(event) => update("name", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-legal" className="field-label">
                  Razón social <span className="font-normal text-muted">(opcional)</span>
                </label>
                <input
                  id="set-legal"
                  type="text"
                  className="field-input"
                  value={form.legal_name}
                  maxLength={120}
                  onChange={(event) => update("legal_name", event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="set-tagline" className="field-label">
                  Frase de identidad
                </label>
                <input
                  id="set-tagline"
                  type="text"
                  className="field-input"
                  value={form.tagline}
                  maxLength={160}
                  onChange={(event) => update("tagline", event.target.value)}
                />
                <p className="field-hint">Aparece en el pie de página, la carta y los correos.</p>
              </div>
              <div>
                <label htmlFor="set-hero-kicker" className="field-label">
                  Antetítulo de portada
                </label>
                <input
                  id="set-hero-kicker"
                  type="text"
                  className="field-input"
                  value={form.hero_kicker}
                  maxLength={120}
                  onChange={(event) => update("hero_kicker", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-hero-title" className="field-label">
                  Titular de portada
                </label>
                <input
                  id="set-hero-title"
                  type="text"
                  className="field-input"
                  value={form.hero_title}
                  maxLength={120}
                  onChange={(event) => update("hero_title", event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="set-hero-subtitle" className="field-label">
                  Subtítulo de portada
                </label>
                <textarea
                  id="set-hero-subtitle"
                  rows={2}
                  className="field-input resize-y"
                  value={form.hero_subtitle}
                  maxLength={280}
                  onChange={(event) => update("hero_subtitle", event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="set-description" className="field-label">
                  Descripción corta <span className="font-normal text-muted">(SEO y redes)</span>
                </label>
                <textarea
                  id="set-description"
                  rows={3}
                  className="field-input resize-y"
                  value={form.description}
                  maxLength={320}
                  onChange={(event) => update("description", event.target.value)}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            eyebrow="Relato"
            title="Historia y chef"
            description="El texto de la sección «Nuestra historia» y la presentación del chef."
            icon={UserRound}
          >
            <div>
              <label htmlFor="set-story-title" className="field-label">
                Título de la historia
              </label>
              <input
                id="set-story-title"
                type="text"
                className="field-input"
                value={form.story_title}
                maxLength={120}
                onChange={(event) => update("story_title", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="set-story-body" className="field-label">
                Historia <span className="font-normal text-muted">(separa párrafos con una línea en blanco)</span>
              </label>
              <textarea
                id="set-story-body"
                rows={6}
                className="field-input resize-y leading-relaxed"
                value={form.story_body}
                onChange={(event) => update("story_body", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="set-philosophy" className="field-label">
                Filosofía <span className="font-normal text-muted">(cita destacada)</span>
              </label>
              <textarea
                id="set-philosophy"
                rows={2}
                className="field-input resize-y"
                value={form.philosophy}
                onChange={(event) => update("philosophy", event.target.value)}
              />
            </div>
            <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-chef-name" className="field-label">
                  Nombre del chef
                </label>
                <input
                  id="set-chef-name"
                  type="text"
                  className="field-input"
                  value={form.chef_name}
                  onChange={(event) => update("chef_name", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-chef-role" className="field-label">
                  Cargo
                </label>
                <input
                  id="set-chef-role"
                  type="text"
                  className="field-input"
                  value={form.chef_role}
                  onChange={(event) => update("chef_role", event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="set-chef-bio" className="field-label">
                  Biografía
                </label>
                <textarea
                  id="set-chef-bio"
                  rows={3}
                  className="field-input resize-y"
                  value={form.chef_bio}
                  onChange={(event) => update("chef_bio", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-chef-quote" className="field-label">
                  Cita del chef
                </label>
                <input
                  id="set-chef-quote"
                  type="text"
                  className="field-input"
                  value={form.chef_quote}
                  onChange={(event) => update("chef_quote", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-chef-image" className="field-label">
                  Ruta de la fotografía del chef
                </label>
                <input
                  id="set-chef-image"
                  type="text"
                  className="field-input font-mono text-[0.8rem]"
                  value={form.chef_image_url}
                  placeholder="/images/chef.jpg"
                  onChange={(event) => update("chef_image_url", event.target.value)}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            eyebrow="Contacto"
            title="Datos y ubicación"
            description="Aparecen en la web, en el correo de confirmación y en los datos estructurados de Google."
            icon={Building2}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="set-phone" className="field-label">
                  Teléfono
                </label>
                <input
                  id="set-phone"
                  type="tel"
                  className="field-input"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-email" className="field-label">
                  Correo electrónico
                </label>
                <input
                  id="set-email"
                  type="email"
                  className="field-input"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-whatsapp" className="field-label">
                  WhatsApp
                </label>
                <input
                  id="set-whatsapp"
                  type="tel"
                  className="field-input"
                  value={form.whatsapp}
                  placeholder="+34600000000"
                  onChange={(event) => update("whatsapp", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-instagram" className="field-label">
                  Instagram (URL)
                </label>
                <input
                  id="set-instagram"
                  type="url"
                  className="field-input"
                  value={form.instagram_url}
                  placeholder="https://instagram.com/…"
                  onChange={(event) => update("instagram_url", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-facebook" className="field-label">
                  Facebook (URL)
                </label>
                <input
                  id="set-facebook"
                  type="url"
                  className="field-input"
                  value={form.facebook_url}
                  placeholder="https://facebook.com/…"
                  onChange={(event) => update("facebook_url", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-address" className="field-label">
                  Dirección
                </label>
                <input
                  id="set-address"
                  type="text"
                  className="field-input"
                  value={form.address_line}
                  onChange={(event) => update("address_line", event.target.value)}
                />
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-3">
                <div>
                  <label htmlFor="set-postal" className="field-label">
                    C. Postal
                  </label>
                  <input
                    id="set-postal"
                    type="text"
                    className="field-input"
                    value={form.postal_code}
                    onChange={(event) => update("postal_code", event.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="set-city" className="field-label">
                    Ciudad
                  </label>
                  <input
                    id="set-city"
                    type="text"
                    className="field-input"
                    value={form.city}
                    onChange={(event) => update("city", event.target.value)}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="set-country" className="field-label">
                  País
                </label>
                <input
                  id="set-country"
                  type="text"
                  className="field-input"
                  value={form.country}
                  onChange={(event) => update("country", event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="set-maps" className="field-label">
                  Enlace a Google Maps
                </label>
                <input
                  id="set-maps"
                  type="url"
                  className="field-input"
                  value={form.maps_url}
                  onChange={(event) => update("maps_url", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-lat" className="field-label">
                  Latitud
                </label>
                <input
                  id="set-lat"
                  type="text"
                  inputMode="decimal"
                  className="field-input"
                  value={form.latitude}
                  placeholder="40.419300"
                  onChange={(event) => update("latitude", event.target.value)}
                />
              </div>
              <div>
                <label htmlFor="set-lng" className="field-label">
                  Longitud
                </label>
                <input
                  id="set-lng"
                  type="text"
                  inputMode="decimal"
                  className="field-input"
                  value={form.longitude}
                  placeholder="-3.696000"
                  onChange={(event) => update("longitude", event.target.value)}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            eyebrow="Horarios"
            title="Días y servicios"
            description="Añade o quita servicios por día. Los pases disponibles se calculan automáticamente según la duración de la reserva."
            icon={Clock}
          >
            <div className="space-y-3">
              {WEEK_ORDER.map((day) => {
                const dayPeriods = periods
                  .filter((p) => p.day_of_week === day)
                  .sort((a, b) => a.open_time.localeCompare(b.open_time) || a.sort_order - b.sort_order);
                return (
                  <div key={day} data-testid={`day-block-${DAY_NAMES[day]}`} className="rounded-[4px] border border-line bg-cream/30 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-[1.3rem] leading-none text-forest">
                          {DAY_NAMES[day]}
                        </h3>
                        <p className="mt-1 text-[0.68rem] text-muted">
                          {dayPeriods.length === 0
                            ? "Cerrado todo el día"
                            : dayPeriods
                                .map((p) => `${p.label}: ${formatTimeRange(p.open_time, p.close_time)}`)
                                .join(" · ")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addPeriod(day)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-warmwhite px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-cream"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden />
                        Añadir servicio
                      </button>
                    </div>

                    {dayPeriods.length === 0 ? (
                      <p className="mt-3 text-xs text-muted">
                        Sin servicios. Añade uno si el restaurante abre ese día.
                      </p>
                    ) : (
                      <ul className="mt-3.5 space-y-2.5">
                        {dayPeriods.map((period) => {
                          const labelOptions = Array.from(new Set([...PERIOD_LABELS, period.label]));
                          return (
                            <li
                              key={period.id}
                              className="grid gap-2.5 rounded-[3px] border border-line bg-warmwhite p-3 sm:grid-cols-[minmax(0,1fr)_104px_104px_auto_36px] sm:items-center"
                            >
                              <select
                                aria-label={`Servicio del ${DAY_NAMES[day]}`}
                                className="field-input field-compact w-full"
                                value={period.label}
                                onChange={(event) => updatePeriod(period.id, { label: event.target.value })}
                              >
                                {labelOptions.map((label) => (
                                  <option key={label} value={label}>
                                    {label}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="time"
                                aria-label={`Apertura del ${DAY_NAMES[day]}`}
                                className="field-input"
                                style={{ minHeight: "2.65rem", paddingTop: 0, paddingBottom: 0, fontSize: "0.82rem" }}
                                value={period.open_time}
                                onChange={(event) => updatePeriod(period.id, { open_time: event.target.value })}
                              />
                              <input
                                type="time"
                                aria-label={`Cierre del ${DAY_NAMES[day]}`}
                                className="field-input"
                                style={{ minHeight: "2.65rem", paddingTop: 0, paddingBottom: 0, fontSize: "0.82rem" }}
                                value={period.close_time}
                                onChange={(event) => updatePeriod(period.id, { close_time: event.target.value })}
                              />
                              <label className="flex cursor-pointer items-center gap-2 text-[0.7rem] font-medium text-forest">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 accent-[#142820]"
                                  checked={period.is_active}
                                  onChange={(event) =>
                                    updatePeriod(period.id, { is_active: event.target.checked })
                                  }
                                />
                                Activo
                              </label>
                              <button
                                type="button"
                                onClick={() => removePeriod(period)}
                                className="flex h-9 w-9 items-center justify-center justify-self-end rounded-full text-muted transition-colors hover:bg-[#fbefec] hover:text-[#8d332c]"
                                aria-label={`Eliminar servicio ${period.label} del ${DAY_NAMES[day]}`}
                              >
                                <Trash2 className="h-4 w-4" aria-hidden />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-xs leading-relaxed text-muted">
              Los días sin servicios activos aparecen desactivados en el calendario de reservas. Los
              servicios no pueden solaparse.
            </p>
          </SectionCard>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <SectionCard
            eyebrow="Marca"
            title="Logotipo"
            description="Si no subes un logotipo, la web usará el monograma y el nombre tipográfico."
            icon={ImageUp}
          >
            <div className="flex items-center gap-4 rounded-[4px] border border-line bg-forest p-4 text-cream">
              <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-forest-deep/50">
                {form.logo_url ? (
                  <img src={form.logo_url} alt="Vista previa del logotipo" className="max-h-12 max-w-[84px] object-contain" />
                ) : (
                  <LogoMark className="h-10 w-10 text-gold" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-display text-[1.25rem] leading-tight">{form.name || "Tu restaurante"}</p>
                <p className="mt-1 truncate text-[0.65rem] text-cream/55">
                  {form.logo_url ? "Logotipo personalizado" : "Logotipo tipográfico"}
                </p>
              </div>
            </div>

            <input
              ref={logoInputRef}
              id="logo-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => {
                void handleLogoUpload(event);
              }}
            />
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                disabled={logoUploading}
                className="btn btn-outline-forest btn-sm"
              >
                {logoUploading ? <Spinner /> : <ImageUp className="h-4 w-4" aria-hidden />}
                {logoUploading ? "Subiendo…" : form.logo_url ? "Cambiar logotipo" : "Subir logotipo"}
              </button>
              {form.logo_url && (
                <button
                  type="button"
                  onClick={() => update("logo_url", "")}
                  className="btn btn-outline-forest btn-sm"
                >
                  Quitar
                </button>
              )}
            </div>
            <p className="text-xs leading-relaxed text-muted">
              PNG, JPG, WEBP o AVIF con fondo transparente, máximo 3 MB. Se recomienda una versión
              clara para fondos oscuros.
            </p>
          </SectionCard>

          <SectionCard
            eyebrow="Reservas"
            title="Reglas y aforo"
            description="Estas reglas alimentan el calendario, los pases disponibles y las validaciones del servidor."
            icon={Clock}
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="set-duration" className="field-label">
                  Duración (min)
                </label>
                <input
                  id="set-duration"
                  type="number"
                  min={30}
                  max={300}
                  step={15}
                  className="field-input"
                  value={form.reservation_duration_minutes}
                  onChange={(event) =>
                    update("reservation_duration_minutes", Number(event.target.value))
                  }
                />
              </div>
              <div>
                <label htmlFor="set-interval" className="field-label">
                  Intervalo entre pases
                </label>
                <select
                  id="set-interval"
                  className="field-input"
                  value={form.booking_interval_minutes}
                  onChange={(event) => update("booking_interval_minutes", Number(event.target.value))}
                >
                  <option value={15}>Cada 15 minutos</option>
                  <option value={30}>Cada 30 minutos</option>
                  <option value={60}>Cada 60 minutos</option>
                </select>
              </div>
              <div>
                <label htmlFor="set-max-party" className="field-label">
                  Máx. comensales / reserva
                </label>
                <input
                  id="set-max-party"
                  type="number"
                  min={1}
                  max={20}
                  className="field-input"
                  value={form.max_party_size}
                  onChange={(event) => update("max_party_size", Number(event.target.value))}
                />
              </div>
              <div>
                <label htmlFor="set-advance" className="field-label">
                  Días de antelación
                </label>
                <input
                  id="set-advance"
                  type="number"
                  min={1}
                  max={365}
                  className="field-input"
                  value={form.advance_booking_days}
                  onChange={(event) => update("advance_booking_days", Number(event.target.value))}
                />
              </div>
              <div>
                <label htmlFor="set-min-advance" className="field-label">
                  Antelación mínima (min)
                </label>
                <input
                  id="set-min-advance"
                  type="number"
                  min={0}
                  max={1440}
                  className="field-input"
                  value={form.min_advance_minutes}
                  onChange={(event) => update("min_advance_minutes", Number(event.target.value))}
                />
              </div>
              <div>
                <label htmlFor="set-room-capacity" className="field-label">
                  Aforo máximo / servicio
                </label>
                <input
                  id="set-room-capacity"
                  type="number"
                  min={1}
                  max={300}
                  className="field-input"
                  value={form.room_capacity}
                  onChange={(event) => update("room_capacity", Number(event.target.value))}
                />
              </div>
            </div>

            <div className="rounded-[4px] border border-line bg-cream/45 p-4 text-xs leading-relaxed text-muted">
              <p>
                Capacidad física actual:{" "}
                <strong className="font-semibold text-forest">{physicalSeats} plazas</strong> en{" "}
                {tablesSummary.activeTables} {pluralize(tablesSummary.activeTables, "mesa activa", "mesas activas")} (
                {tablesSummary.totalTables} en total).
              </p>
              {form.room_capacity > physicalSeats && (
                <p className="mt-2 text-gold-deep">
                  El aforo configurado supera las plazas físicas: el límite real lo marcarán las mesas.
                </p>
              )}
              <p className="mt-2">
                El aforo limita los comensales sentados a la vez en un mismo pase. Puedes ampliar
                mesas y plazas desde «Mesas y plano».
              </p>
            </div>

            <div>
              <label htmlFor="set-cancellation" className="field-label">
                Política de cancelación
              </label>
              <textarea
                id="set-cancellation"
                rows={4}
                className="field-input resize-y"
                value={form.cancellation_policy}
                onChange={(event) => update("cancellation_policy", event.target.value)}
              />
              <p className="field-hint">
                Se muestra en la web, en la confirmación de la reserva y en el correo.
              </p>
            </div>

            <div className="rounded-[4px] border border-line bg-cream/35 px-4 py-3 text-[0.7rem] leading-relaxed text-muted">
              Zona horaria: <strong className="font-semibold text-forest">{settings.timezone}</strong> ·
              Moneda: <strong className="font-semibold text-forest">{settings.currency}</strong>. Se
              configuran a nivel de base de datos si necesitas otra ubicación.
            </div>
          </SectionCard>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
        <button
          type="button"
          onClick={() => {
            void handleDiscard();
          }}
          disabled={!dirty || saving}
          className="btn btn-outline-forest btn-sm"
        >
          Descartar cambios
        </button>
        <button
          type="button"
          onClick={() => {
            void handleSave();
          }}
          disabled={!dirty || saving}
          className="btn btn-forest"
        >
          {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}
          {saving ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </div>
  );
}
