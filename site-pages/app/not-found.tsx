import { ArrowUpRight, Compass } from "lucide-react";
import { FxAction } from "@/components/ui/FxAction";

export default function NotFound() {
  return (
    <section className="grain relative flex min-h-[76svh] items-center overflow-hidden bg-[#0e0c0a] pb-20 pt-36 text-[#efe7db] md:pt-44">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 78% 22%, rgba(217,71,43,0.2), transparent 46%), radial-gradient(ellipse at 8% 90%, rgba(239,231,219,0.05), transparent 42%)",
        }}
        aria-hidden
      />
      <div className="container-x relative z-10">
        <span className="flex h-14 w-14 items-center justify-center border border-[#e2684d]/40 text-[#e2684d]">
          <Compass className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-7 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
          Error 404
        </p>
        <h1 className="mt-5 max-w-[14ch] font-display text-[clamp(3rem,7vw,6.4rem)] leading-[0.93] tracking-[-0.045em] text-[#efe7db]">
          Esta página no está en <em className="italic text-[#efe7db]/40">la mesa.</em>
        </h1>
        <p className="mt-6 max-w-xl text-[1rem] leading-[1.8] text-[#efe7db]/62">
          La página que busca no existe o ha cambiado de sitio. Vuelva al inicio para reservar su
          mesa o explore la carta completa.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <FxAction
            href="/"
            effect="magnet"
            className="inline-flex min-h-[3.2rem] items-center gap-2 bg-[#d9472b] px-7 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#fff7ef] transition-colors hover:bg-[#c13e25]"
          >
            Volver al inicio
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </FxAction>
          <FxAction
            href="/carta"
            effect="sheen"
            className="inline-flex min-h-[3.2rem] items-center gap-2 border border-[#efe7db]/25 px-7 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db] transition-colors hover:border-[#efe7db]/60 hover:bg-white/[0.05]"
          >
            Ver la carta
          </FxAction>
        </div>
      </div>
    </section>
  );
}
