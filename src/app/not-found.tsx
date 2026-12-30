import { ArrowLeft, UtensilsCrossed } from "lucide-react";
import { FxAction } from "@/components/ui/FxAction";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-forest px-6 py-24 text-cream">
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 25% 25%, #C5A46D 0, transparent 32%), radial-gradient(circle at 80% 70%, #C5A46D 0, transparent 30%)",
        }}
      />
      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <span className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 text-gold">
          <UtensilsCrossed className="h-6 w-6" strokeWidth={1.4} aria-hidden />
        </span>
        <p className="eyebrow text-gold">Error 404</p>
        <h1 className="display-lg mt-5 text-cream">Esta página no está en nuestra carta.</h1>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-cream/70">
          Puede que el enlace haya cambiado o que la página ya no exista. Volvamos a un lugar
          conocido.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <FxAction
            href="/"
            effect="magnet"
            radius="full"
            className="btn btn-gold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Volver al inicio
          </FxAction>
          <FxAction
            href="/carta"
            effect="sheen"
            radius="full"
            className="btn btn-outline-cream"
          >
            Ver la carta
          </FxAction>
        </div>
      </div>
    </main>
  );
}
