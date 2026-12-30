import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, ExternalLink, type LucideIcon } from "lucide-react";
import { DEMO_REPO_URL } from "../lib/demo-config";

export function DemoFooterNote() {
  return (
    <aside className="border-t border-[#f2ecdf]/10 bg-[#0b110e] text-[#f2ecdf]">
      <div className="container-x flex flex-col gap-3 py-5 text-[0.78rem] leading-relaxed text-[#f2ecdf]/58 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="max-w-3xl">
          <span className="mr-2 inline-flex rounded-full border border-[#c9a66f]/40 bg-[#c9a66f]/10 px-2.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#dcc198]">
            Demo estática
          </span>
          Portada y carta publicadas en GitHub Pages. Las reservas reales, el plano interactivo,
          el panel privado y Supabase funcionan en la app completa.
        </p>
        <a
          href={DEMO_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 self-start font-semibold text-[#e8dcc4] underline decoration-[#c9a66f]/50 underline-offset-4 transition-colors hover:text-white md:self-auto"
        >
          Ver app completa
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </aside>
  );
}

export interface DemoInfoCard {
  icon: LucideIcon;
  title: string;
  text: string;
}

interface DemoInfoPageProps {
  breadcrumb: string;
  eyebrow: string;
  title: ReactNode;
  lead: string;
  sectionEyebrow: string;
  sectionTitle: ReactNode;
  cards: DemoInfoCard[];
  noteTitle: string;
  note: string;
  children?: ReactNode;
}

export function DemoInfoPage({
  breadcrumb,
  eyebrow,
  title,
  lead,
  sectionEyebrow,
  sectionTitle,
  cards,
  noteTitle,
  note,
  children,
}: DemoInfoPageProps) {
  return (
    <>
      <section className="grain relative overflow-hidden bg-[#0d1411] pb-20 pt-32 text-[#f2ecdf] md:pb-28 md:pt-40">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 82% 8%, rgba(197,164,109,0.18), transparent 46%), radial-gradient(ellipse at 6% 92%, rgba(102,116,90,0.16), transparent 42%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-44 top-10 h-[560px] w-[560px] rounded-full border border-[#f2ecdf]/[0.06]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-16 top-32 h-[360px] w-[360px] rounded-full border border-[#c9a66f]/[0.12]"
          aria-hidden
        />

        <div className="container-x relative z-10">
          <nav
            aria-label="Migas de pan"
            className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-[#f2ecdf]/45"
          >
            <Link href="/" className="transition-colors hover:text-[#f2ecdf]">
              Inicio
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-[#f2ecdf]/80" aria-current="page">
              {breadcrumb}
            </span>
          </nav>

          <div className="mt-10 grid items-end gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                {eyebrow}
              </p>
              <h1 className="mt-5 max-w-[13ch] font-display text-[clamp(2.9rem,6.4vw,5.9rem)] font-normal leading-[0.95] tracking-[-0.045em] text-[#f2ecdf]">
                {title}
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-1.5">
              <p className="max-w-lg text-[1rem] leading-[1.8] text-[#f2ecdf]/68">{lead}</p>
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <a
                  href={DEMO_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[3.1rem] items-center gap-2 rounded-full bg-[#f2ecdf] px-6 text-[0.8rem] font-semibold tracking-[0.02em] text-[#0d1411] transition-colors duration-300 hover:bg-white"
                >
                  Ver la app completa en GitHub
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
                <Link
                  href="/carta"
                  className="inline-flex min-h-[3.1rem] items-center gap-2 rounded-full border border-[#f2ecdf]/25 px-6 text-[0.8rem] font-semibold tracking-[0.02em] text-[#f2ecdf] transition-colors duration-300 hover:border-[#f2ecdf]/60 hover:bg-white/[0.05]"
                >
                  Explorar la carta
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#eee7d9] py-16 text-[#111813] md:py-24">
        <div className="container-x">
          <div className="max-w-3xl">
            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-[#8d6b3d]">
              {sectionEyebrow}
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.4vw,3.9rem)] leading-[1] tracking-[-0.04em] text-[#111813]">
              {sectionTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card, index) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.title}
                  className="rounded-[26px] bg-[#f8f3e9] p-6 ring-1 ring-inset ring-[#111813]/[0.06] md:p-7"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display text-[1.05rem] italic text-[#8d6b3d]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#111813]/15 text-[#111813]">
                      <Icon className="h-4.5 w-4.5" aria-hidden />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[1.6rem] leading-[1.08] tracking-[-0.02em] text-[#111813]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.75] text-[#111813]/60">{card.text}</p>
                </article>
              );
            })}
          </div>

          {children}

          <div className="mt-8 flex flex-col gap-5 rounded-[28px] bg-[#111813] p-6 text-[#f2ecdf] sm:flex-row sm:items-center sm:justify-between md:p-8">
            <div className="max-w-2xl">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                {noteTitle}
              </p>
              <p className="mt-2.5 text-sm leading-[1.75] text-[#f2ecdf]/62">{note}</p>
            </div>
            <a
              href={DEMO_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#f2ecdf]/25 px-5 py-3 text-[0.78rem] font-semibold text-[#f2ecdf] transition-colors hover:border-[#f2ecdf]/60 hover:bg-white/[0.06]"
            >
              <ExternalLink className="h-4 w-4" aria-hidden />
              Abrir repositorio
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
