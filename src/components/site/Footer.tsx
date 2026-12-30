import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import { DAY_NAMES_PLURAL } from "@/lib/constants";
import { formatTimeRange } from "@/lib/utils";
import type { OpeningPeriod, RestaurantSettings } from "@/lib/types";
import { FxAction } from "@/components/ui/FxAction";

interface FooterProps {
  settings: RestaurantSettings;
  periods: OpeningPeriod[];
}

function groupSchedule(periods: OpeningPeriod[]) {
  const days = [1, 2, 3, 4, 5, 6, 0];
  const buckets = new Map<string, number[]>();
  for (const day of days) {
    const dayPeriods = periods
      .filter((p) => p.day_of_week === day && p.is_active)
      .sort((a, b) => a.open_time.localeCompare(b.open_time));
    const key =
      dayPeriods.length === 0
        ? "Cerrado"
        : dayPeriods.map((p) => formatTimeRange(p.open_time, p.close_time)).join(" · ");
    buckets.set(key, [...(buckets.get(key) ?? []), day]);
  }

  return Array.from(buckets.entries()).map(([schedule, dayList]) => {
    const sorted = [...dayList].sort((a, b) => days.indexOf(a) - days.indexOf(b));
    let label: string;
    if (sorted.length === 1) {
      label = DAY_NAMES_PLURAL[sorted[0]];
    } else if (
      sorted.length > 2 &&
      days.indexOf(sorted[sorted.length - 1]) - days.indexOf(sorted[0]) === sorted.length - 1
    ) {
      label = `${DAY_NAMES_PLURAL[sorted[0]]} a ${DAY_NAMES_PLURAL[sorted[sorted.length - 1]].toLowerCase()}`;
    } else {
      label = sorted.map((d) => DAY_NAMES_PLURAL[d]).join(", ");
    }
    return { label, schedule };
  });
}

export function Footer({ settings, periods }: FooterProps) {
  const year = new Date().getFullYear();
  const schedule = groupSchedule(periods);
  const fullAddress = [settings.address_line, settings.postal_code, settings.city]
    .filter(Boolean)
    .join(", ");

  return (
    <footer className="relative overflow-hidden bg-[#0e0c0a] text-[#efe7db]">
      <div className="h-px w-full bg-[#efe7db]/10" />
      <div className="container-x relative z-10 pb-2 pt-16 md:pt-20">
        <div className="grid gap-12 border-b border-[#efe7db]/10 pb-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#d9472b] text-[#fff6ee]">
                <LogoMark className="h-8 w-8 text-[#fff6ee]" />
              </span>
              <span className="font-display text-[2rem] leading-none tracking-[-0.03em]">
                {settings.name}
              </span>
            </div>
            <p className="mt-6 max-w-sm font-display text-[1.65rem] leading-[1.25] text-[#efe7db]/85">
              {settings.tagline}
            </p>
            <div className="mt-7 flex items-center gap-2.5">
              {settings.instagram_url && (
                <FxAction
                  as="a"
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  effect="twin"
                  className="flex h-10 w-10 items-center justify-center border border-[#efe7db]/20 text-[#efe7db]/80 transition-colors hover:border-[#d9472b] hover:bg-[#d9472b] hover:text-[#fff6ee]"
                  aria-label="Instagram de Casa Umbría"
                >
                  <InstagramIcon className="h-4 w-4" />
                </FxAction>
              )}
              {settings.facebook_url && (
                <FxAction
                  as="a"
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  effect="sheen"
                  className="flex h-10 w-10 items-center justify-center border border-[#efe7db]/20 text-[#efe7db]/80 transition-colors hover:border-[#d9472b] hover:bg-[#d9472b] hover:text-[#fff6ee]"
                  aria-label="Facebook de Casa Umbría"
                >
                  <FacebookIcon className="h-4 w-4" />
                </FxAction>
              )}
              {settings.email && (
                <FxAction
                  as="a"
                  href={`mailto:${settings.email}`}
                  effect="glare"
                  className="flex h-10 w-10 items-center justify-center border border-[#efe7db]/20 text-[#efe7db]/80 transition-colors hover:border-[#d9472b] hover:bg-[#d9472b] hover:text-[#fff6ee]"
                  aria-label="Enviar un correo a Casa Umbría"
                >
                  <Mail className="h-4 w-4" aria-hidden />
                </FxAction>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 lg:pl-4">
            <h2 className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/45">
              Explorar
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#efe7db]/78">
              <li>
                <Link href="/" className="transition-colors hover:text-[#e2684d]">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/#reserva" className="transition-colors hover:text-[#e2684d]">
                  Reservar
                </Link>
              </li>
              <li>
                <Link href="/#carta" className="transition-colors hover:text-[#e2684d]">
                  La carta
                </Link>
              </li>
              <li>
                <Link href="/#historia" className="transition-colors hover:text-[#e2684d]">
                  La casa
                </Link>
              </li>
              <li>
                <Link href="/#galeria" className="transition-colors hover:text-[#e2684d]">
                  Galería
                </Link>
              </li>
              <li>
                <Link href="/carta" className="transition-colors hover:text-[#e2684d]">
                  Carta completa
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/45">
              Horario
            </h2>
            <dl className="mt-5 space-y-3 text-sm">
              {schedule.map((row) => (
                <div key={row.label} className="flex flex-col gap-0.5">
                  <dt className="font-medium text-[#efe7db]/90">{row.label}</dt>
                  <dd className="text-[#efe7db]/55">{row.schedule}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/45">
              Encontrarnos
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-[#efe7db]/75">
              {fullAddress && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e2684d]" aria-hidden />
                  <span>{fullAddress}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#e2684d]" aria-hidden />
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="transition-colors hover:text-[#efe7db]"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#e2684d]" aria-hidden />
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition-colors hover:text-[#efe7db]"
                  >
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
            <Link
              href="/#reserva"
              className="mt-7 inline-flex items-center gap-2 border-b border-[#efe7db]/35 pb-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db] transition-colors hover:border-[#d9472b] hover:text-[#e2684d]"
            >
              Reservar una mesa
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 py-6 text-xs text-[#efe7db]/40 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {settings.name}
            {settings.legal_name ? ` · ${settings.legal_name}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/legal/aviso-legal" className="transition-colors hover:text-[#efe7db]/80">
              Aviso legal
            </Link>
            <Link href="/legal/privacidad" className="transition-colors hover:text-[#efe7db]/80">
              Privacidad
            </Link>
            <Link href="/legal/cookies" className="transition-colors hover:text-[#efe7db]/80">
              Cookies
            </Link>
            <Link href="/admin" className="transition-colors hover:text-[#e2684d]">
              Acceso equipo
            </Link>
          </div>
        </div>
      </div>

      <div className="pointer-events-none select-none overflow-hidden" aria-hidden>
        <p className="translate-y-[0.08em] whitespace-nowrap text-center font-display text-[clamp(3.35rem,14.2vw,14rem)] font-normal uppercase leading-[0.72] tracking-[-0.045em] text-[#efe7db]">
          Casa Umbría
        </p>
      </div>
    </footer>
  );
}
