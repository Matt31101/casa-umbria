import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, ChevronRight, CreditCard, MousePointerClick } from "lucide-react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { getSiteData } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reservar una mesa",
  description:
    "Reserva tu mesa en Casa Umbría y elige exactamente dónde sentarte gracias a nuestro plano interactivo del salón. Confirmación inmediata y sin pagos online.",
  alternates: { canonical: "/reservar" },
  openGraph: {
    title: "Reservar una mesa · Casa Umbría",
    description:
      "Elige fecha, horario y la mesa exacta en nuestro plano interactivo. Confirmación inmediata.",
    url: "/reservar",
    images: ["/images/hero.jpg"],
  },
};

export default async function ReservarPage() {
  const { settings, periods } = await getSiteData();

  return (
    <>
      <section className="relative overflow-hidden bg-forest pb-14 pt-32 text-cream md:pb-18 md:pt-40">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, #C5A46D 0, transparent 34%), radial-gradient(circle at 8% 92%, #66745A 0, transparent 36%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-24 top-16 h-[380px] w-[380px] rounded-full border border-cream/[0.07]"
          aria-hidden
        />
        <div className="container-x relative z-10">
          <nav
            aria-label="Migas de pan"
            className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-cream/50"
          >
            <Link href="/" className="transition-colors hover:text-cream">
              Inicio
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-cream/85" aria-current="page">
              Reservar
            </span>
          </nav>

          <div className="mt-9 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-gold">Reservas online</p>
              <h1 className="mt-4 max-w-[13ch] font-display text-[clamp(2.9rem,6vw,5.4rem)] leading-[0.95] tracking-[-0.03em] text-cream">
                Elija su mesa. Nosotros ponemos lo demás.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-md text-[0.97rem] leading-relaxed text-cream/70">
                Siete pasos sencillos y menos de un minuto. Seleccione el día, el pase y su
                grupo; después elija la mesa exacta en el plano real de la sala.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.13em] text-cream/55">
                <li className="inline-flex items-center gap-2">
                  <CalendarCheck className="h-3.5 w-3.5 text-gold" aria-hidden />
                  Confirmación inmediata
                </li>
                <li className="inline-flex items-center gap-2">
                  <CreditCard className="h-3.5 w-3.5 text-gold" aria-hidden />
                  Sin pago online
                </li>
                <li className="inline-flex items-center gap-2">
                  <MousePointerClick className="h-3.5 w-3.5 text-gold" aria-hidden />
                  Plano interactivo real
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <BookingWizard settings={settings} periods={periods} />
    </>
  );
}
