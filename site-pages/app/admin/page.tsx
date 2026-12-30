import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, LockKeyhole } from "lucide-react";
import { PAGES_REPO_URL, siteData } from "../../lib/static-data";

export const metadata: Metadata = {
  title: "Panel privado",
  description:
    "El panel privado de Casa Umbría requiere un servidor con Supabase Auth y no forma parte de la edición estática publicada en GitHub Pages.",
};

export default function AdminInfoPage() {
  return (
    <section className="grain relative overflow-hidden bg-[#0e0c0a] pb-24 pt-32 text-[#efe7db] md:pb-32 md:pt-40">
      <div
        className="pointer-events-none absolute -right-44 top-10 h-[560px] w-[560px] rounded-full border border-[#efe7db]/[0.06]"
        aria-hidden
      />
      <div className="container-x relative z-10">
        <nav
          aria-label="Migas de pan"
          className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-[#efe7db]/45"
        >
          <Link href="/" className="transition-colors hover:text-[#efe7db]">
            Inicio
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <span className="text-[#efe7db]/80" aria-current="page">
            Panel privado
          </span>
        </nav>

        <div className="mt-10 flex items-center justify-between gap-4 border-b border-[#efe7db]/10 pb-4 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/45">
          <span className="whitespace-nowrap">Acceso equipo</span>
          <span className="hidden text-right sm:block">Solo app con servidor</span>
        </div>

        <div className="mt-12 grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="flex h-12 w-12 items-center justify-center border border-[#efe7db]/20 text-[#e2684d]">
              <LockKeyhole className="h-5 w-5" aria-hidden />
            </span>
            <h1 className="mt-7 max-w-[15ch] font-display text-[clamp(2.8rem,6.2vw,5.8rem)] font-normal leading-[0.95] tracking-[-0.045em]">
              El panel del equipo no se publica en{" "}
              <em className="italic text-[#efe7db]/40">esta versión.</em>
            </h1>
          </div>
          <div className="lg:col-span-4">
            <p className="text-[0.95rem] leading-[1.8] text-[#efe7db]/62">
              {siteData.settings.name} está publicada como sitio estático en GitHub Pages. La carta,
              la disponibilidad y las reservas funcionan en tiempo real contra Supabase; el panel
              privado de administración necesita un servidor Next.js con sesiones y acciones de
              servidor, por lo que no se incluye aquí por seguridad.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/#reserva"
                className="inline-flex items-center gap-2 bg-[#d9472b] px-5 py-3 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[#fff7ef] transition-colors hover:bg-[#c13e25]"
              >
                Ir a la reserva
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <a
                href={PAGES_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border-b border-[#efe7db]/35 pb-1 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db] transition-colors hover:border-[#d9472b] hover:text-[#e2684d]"
              >
                Ver el repositorio
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-px border border-[#efe7db]/10 bg-[#efe7db]/10 md:grid-cols-3">
          {[
            {
              n: "01",
              title: "Reservas reales",
              text: "Las reservas que hagas desde la portada o desde /reservar se guardan en Supabase con las mismas reglas de disponibilidad, aforo y prevención de dobles reservas.",
            },
            {
              n: "02",
              title: "Carta en vivo",
              text: "Los platos, precios y la disponibilidad que ves se leen de la base de datos pública; la ficha de cada plato y el buscador funcionan igual que en la app completa.",
            },
            {
              n: "03",
              title: "Panel privado",
              text: "La gestión de reservas, mesas, carta y ajustes queda disponible en la app completa con servidor (Next.js + Supabase Auth + RLS), no en la edición estática.",
            },
          ].map((item) => (
            <article key={item.n} className="bg-[#0e0c0a] p-7 md:p-8">
              <p className="font-display text-[1rem] italic text-[#e2684d]">{item.n}</p>
              <h2 className="mt-4 font-display text-[1.65rem] leading-tight tracking-[-0.02em]">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-[1.75] text-[#efe7db]/55">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
