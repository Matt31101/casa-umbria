"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { FxAction } from "@/components/ui/FxAction";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-cream px-6 py-24 text-forest">
      <div className="mx-auto max-w-xl text-center">
        <p className="eyebrow text-gold-deep">Algo no ha ido bien</p>
        <h1 className="display-md mt-5">No hemos podido cargar esta página.</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Ha ocurrido un problema temporal al conectar con el restaurante. Inténtalo de nuevo en
          unos segundos.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <FxAction
            type="button"
            onClick={reset}
            effect="twin"
            radius="full"
            className="btn btn-forest"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Reintentar
          </FxAction>
          <FxAction
            href="/"
            effect="sheen"
            radius="full"
            className="btn btn-outline-forest"
          >
            Volver al inicio
          </FxAction>
        </div>
      </div>
    </main>
  );
}
