import Link from "next/link";
import { CalendarCheck, ChevronRight, CreditCard, MousePointerClick } from "lucide-react";
import type { RestaurantSettings } from "@/lib/types";

const FEATURES = [
  { icon: CalendarCheck, label: "Confirmación inmediata" },
  { icon: CreditCard, label: "Sin pago online" },
  { icon: MousePointerClick, label: "Plano interactivo real" },
];

interface ReservarHeroProps {
  settings: Pick<RestaurantSettings, "name" | "city">;
}

export function ReservarHero({ settings }: ReservarHeroProps) {
  return (
    <section className="fx-swap relative overflow-hidden bg-[#d9472b] text-[#0e0c0a]">
      <div
        className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full border border-[#0e0c0a]/15"
        aria-hidden
      />
      <div className="container-x relative z-10 pb-10 pt-28 md:pb-12 md:pt-36">
        <nav
          aria-label="Migas de pan"
          className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#0e0c0a]/65"
        >
          <Link href="/" className="transition-colors hover:text-[#0e0c0a]">
            Inicio
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <span className="text-[#0e0c0a]" aria-current="page">
            Reservar
          </span>
        </nav>

        <div className="mt-8 flex items-center justify-between gap-4 border-b border-[#0e0c0a]/25 pb-4 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#0e0c0a]/75">
          <span className="whitespace-nowrap">Reserva · {settings.name}</span>
          <span className="hidden text-right sm:block">Elija día, pase y mesa</span>
        </div>

        <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="font-display text-[clamp(2.6rem,6.4vw,6.2rem)] font-normal leading-[0.9] tracking-[-0.05em] text-[#0e0c0a]">
              Reserve su mesa<span className="text-[#fff6ee]">.</span>
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-md text-[0.96rem] leading-[1.7] text-[#0e0c0a]/78">
              Siete pasos sencillos y menos de un minuto. Seleccione el día, el pase y su grupo;
              después elija la mesa exacta en el plano real de la sala.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-[#0e0c0a]/70">
              {FEATURES.map((feature) => (
                <li key={feature.label} className="inline-flex items-center gap-2">
                  <feature.icon className="h-3.5 w-3.5" aria-hidden />
                  {feature.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
