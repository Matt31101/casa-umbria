import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import { DAY_NAMES_PLURAL } from "@/lib/constants";
import { formatTimeRange } from "@/lib/utils";
import type { OpeningPeriod, RestaurantSettings } from "@/lib/types";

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
    } else if (sorted.length > 2 && days.indexOf(sorted[sorted.length - 1]) - days.indexOf(sorted[0]) === sorted.length - 1) {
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
    <footer className="relative overflow-hidden bg-forest-deep text-cream">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      <div className="container-x relative z-10 pb-8 pt-16 md:pb-10 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo name={settings.name} logoUrl={settings.logo_url} variant="light" size="lg" />
            <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-cream/85">
              {settings.tagline}
            </p>
            <div className="mt-7 flex items-center gap-3">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                  aria-label="Instagram de Casa Umbría"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                  aria-label="Facebook de Casa Umbría"
                >
                  <FacebookIcon className="h-4 w-4" />
                </a>
              )}
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 text-cream/80 transition-colors hover:border-gold hover:text-gold"
                  aria-label="Enviar un correo a Casa Umbría"
                >
                  <Mail className="h-4 w-4" aria-hidden />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 lg:pl-4">
            <h2 className="eyebrow font-sans text-gold">Explorar</h2>
            <ul className="mt-5 space-y-3 text-sm text-cream/75">
              <li>
                <Link href="/" className="transition-colors hover:text-cream">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/#historia" className="transition-colors hover:text-cream">
                  La casa
                </Link>
              </li>
              <li>
                <Link href="/carta" className="transition-colors hover:text-cream">
                  Carta
                </Link>
              </li>
              <li>
                <Link href="/#galeria" className="transition-colors hover:text-cream">
                  Galería
                </Link>
              </li>
              <li>
                <Link href="/reservar" className="transition-colors hover:text-cream">
                  Reservar mesa
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="eyebrow font-sans text-gold">Horario</h2>
            <dl className="mt-5 space-y-3 text-sm">
              {schedule.map((row) => (
                <div key={row.label} className="flex flex-col gap-0.5">
                  <dt className="font-medium text-cream/90">{row.label}</dt>
                  <dd className="text-cream/60">{row.schedule}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-3">
            <h2 className="eyebrow font-sans text-gold">Encontrarnos</h2>
            <ul className="mt-5 space-y-4 text-sm text-cream/75">
              {fullAddress && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                  <span>{fullAddress}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="transition-colors hover:text-cream"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                  <a href={`mailto:${settings.email}`} className="transition-colors hover:text-cream">
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
            <Link
              href="/reservar"
              className="link-line mt-7 text-gold-soft hover:text-gold"
            >
              Reservar una mesa
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-cream/10 pt-6 text-xs text-cream/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {settings.name}
            {settings.legal_name ? ` · ${settings.legal_name}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/legal/aviso-legal" className="transition-colors hover:text-cream/80">
              Aviso legal
            </Link>
            <Link href="/legal/privacidad" className="transition-colors hover:text-cream/80">
              Privacidad
            </Link>
            <Link href="/legal/cookies" className="transition-colors hover:text-cream/80">
              Cookies
            </Link>
            <Link href="/admin" className="transition-colors hover:text-gold-soft">
              Acceso equipo
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
