import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";

export default function DemoNotFound() {
  return (
    <section className="grain relative flex min-h-[76svh] items-center overflow-hidden bg-[#0d1411] pb-20 pt-36 text-[#f2ecdf] md:pt-44">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 78% 22%, rgba(197,164,109,0.18), transparent 46%), radial-gradient(ellipse at 8% 90%, rgba(102,116,90,0.16), transparent 42%)",
        }}
        aria-hidden
      />
      <div className="container-x relative z-10">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#c9a66f]/40 text-[#dcc198]">
          <Compass className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-7 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
          Error 404 · Demo estática
        </p>
        <h1 className="mt-5 max-w-[14ch] font-display text-[clamp(3rem,7vw,6.4rem)] leading-[0.93] tracking-[-0.045em] text-[#f2ecdf]">
          Esta página no está en <em className="italic text-[#e8dcc4]">la mesa.</em>
        </h1>
        <p className="mt-6 max-w-xl text-[1rem] leading-[1.8] text-[#f2ecdf]/62">
          La demo pública solo incluye la portada, la carta, una explicación de las reservas y del
          panel privado, y las páginas legales. Vuelve al inicio o explora la carta completa.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[3.2rem] items-center gap-2 rounded-full bg-[#f2ecdf] px-7 text-[0.8rem] font-semibold text-[#0d1411] transition-colors hover:bg-white"
          >
            Volver al inicio
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/carta"
            className="inline-flex min-h-[3.2rem] items-center gap-2 rounded-full border border-[#f2ecdf]/25 px-7 text-[0.8rem] font-semibold text-[#f2ecdf] transition-colors hover:border-[#f2ecdf]/60 hover:bg-white/[0.05]"
          >
            Ver la carta
          </Link>
        </div>
      </div>
    </section>
  );
}
