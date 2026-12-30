"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FxAction } from "@/components/ui/FxAction";

interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  className: string;
  sizes: string;
}

const ITEMS: GalleryItem[] = [
  {
    src: "/images/interior-terrace.jpg",
    alt: "Terraza de Casa Umbría al atardecer, con mesas preparadas frente al mar",
    caption: "La terraza, al caer la tarde",
    className: "col-span-2 row-span-2 md:col-span-5",
    sizes: "(min-width: 768px) 42vw, 100vw",
  },
  {
    src: "/images/interior-window.jpg",
    alt: "Comedor luminoso junto a los grandes ventanales",
    caption: "El mirador, vestido de luz",
    className: "col-span-1 row-span-1 md:col-span-4",
    sizes: "(min-width: 768px) 33vw, 50vw",
  },
  {
    src: "/images/fire.jpg",
    alt: "Chef cocinando con fuego vivo en la cocina de Casa Umbría",
    caption: "El fuego nunca se apaga",
    className: "col-span-1 row-span-2 md:col-span-3",
    sizes: "(min-width: 768px) 25vw, 50vw",
  },
  {
    src: "/images/interior-warm.jpg",
    alt: "Sala cálida con mesas de madera y mantelería",
    caption: "Madera, lino y luz cálida",
    className: "col-span-1 row-span-1 md:col-span-4",
    sizes: "(min-width: 768px) 33vw, 50vw",
  },
  {
    src: "/images/market.jpg",
    alt: "Pescado fresco del día sobre hielo",
    caption: "La lonja, cada mañana",
    className: "col-span-1 row-span-1 md:col-span-4",
    sizes: "(min-width: 768px) 33vw, 50vw",
  },
  {
    src: "/images/story.jpg",
    alt: "Manos picando hierbas frescas sobre una tabla de madera",
    caption: "Hierbas del huerto, al momento",
    className: "col-span-1 row-span-1 md:col-span-4",
    sizes: "(min-width: 768px) 33vw, 50vw",
  },
  {
    src: "/images/interior-guests.jpg",
    alt: "Clientes compartiendo una comida en Casa Umbría",
    caption: "La mesa compartida",
    className: "col-span-2 row-span-1 md:col-span-4",
    sizes: "(min-width: 768px) 33vw, 100vw",
  },
];

export function GalleryGrid() {
  const [active, setActive] = useState<GalleryItem | null>(null);

  return (
    <>
      <div className="mt-12 grid auto-rows-[156px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[166px] md:auto-rows-[190px] md:grid-cols-12 lg:auto-rows-[220px]">
        {ITEMS.map((item, index) => (
          <FxAction
            key={item.src}
            type="button"
            onClick={() => setActive(item)}
            effect={index % 3 === 0 ? "twin" : index % 3 === 1 ? "sheen" : "glare"}
            wrapperClassName={cn("relative", item.className)}
            className="group relative flex h-full w-full overflow-hidden bg-[#17130f] text-left ring-1 ring-inset ring-[#efe7db]/10 focus-visible:outline-offset-4"
            aria-label={`Ampliar imagen: ${item.caption}`}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes={item.sizes}
              className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
              priority={index === 0}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/90 via-[#0e0c0a]/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-5">
              <span className="line-clamp-2 translate-y-1 font-display text-[1rem] leading-[1.15] tracking-[-0.015em] text-[#efe7db] opacity-90 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 sm:text-[1.1rem] md:text-[1.25rem]">
                {item.caption}
              </span>
              <span className="flex h-8 w-8 shrink-0 translate-y-1 items-center justify-center bg-[#d9472b] text-[#fff7ef] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" aria-hidden />
              </span>
            </span>
          </FxAction>
        ))}
      </div>

      <Dialog.Root open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-[100] bg-[#0e0c0a]/95 backdrop-blur-md" />
          <Dialog.Content className="dialog-content fixed left-1/2 top-1/2 z-[110] w-[calc(100vw-1.5rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 focus:outline-none">
            <Dialog.Title className="sr-only">{active?.caption || "Galería"}</Dialog.Title>
            <Dialog.Description className="sr-only">{active?.alt || "Imagen ampliada"}</Dialog.Description>
            {active && (
              <div>
                <div className="relative aspect-[4/3] max-h-[74dvh] w-full overflow-hidden bg-[#0e0c0a] ring-1 ring-inset ring-[#efe7db]/15">
                  <Image
                    src={active.src}
                    alt={active.alt}
                    fill
                    sizes="90vw"
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4 px-1 text-[#efe7db]">
                  <p className="font-display text-xl md:text-2xl">{active.caption}</p>
                  <Dialog.Close
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#efe7db]/25 text-[#efe7db] transition-colors hover:border-[#d9472b] hover:bg-[#d9472b] hover:text-[#fff7ef]"
                    aria-label="Cerrar imagen"
                  >
                    <X className="h-5 w-5" aria-hidden />
                  </Dialog.Close>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
