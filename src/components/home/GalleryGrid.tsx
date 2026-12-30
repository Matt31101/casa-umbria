"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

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
      <div className="mt-12 grid auto-rows-[156px] grid-flow-dense grid-cols-2 gap-4 sm:auto-rows-[166px] md:auto-rows-[185px] md:grid-cols-12 lg:auto-rows-[210px]">
        {ITEMS.map((item, index) => (
          <button
            key={item.src}
            type="button"
            onClick={() => setActive(item)}
            className={cn(
              "group relative overflow-hidden rounded-[24px] bg-[#141d17] text-left ring-1 ring-inset ring-white/[0.06] focus-visible:outline-offset-4",
              item.className,
            )}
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
            <span className="absolute inset-0 bg-gradient-to-t from-[#050908]/85 via-[#050908]/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-5">
              <span className="line-clamp-2 translate-y-1 font-display text-[0.98rem] leading-[1.15] text-[#f2ecdf] opacity-90 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 sm:text-lg md:text-xl">
                {item.caption}
              </span>
              <span className="flex h-9 w-9 shrink-0 translate-y-1 items-center justify-center rounded-full bg-[#f2ecdf] text-[#0d1411] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" aria-hidden />
              </span>
            </span>
          </button>
        ))}
      </div>

      <Dialog.Root open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-[100] bg-[#050908]/94 backdrop-blur-md" />
          <Dialog.Content className="dialog-content fixed left-1/2 top-1/2 z-[110] w-[calc(100vw-1.5rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 focus:outline-none">
            <Dialog.Title className="sr-only">{active?.caption || "Galería"}</Dialog.Title>
            <Dialog.Description className="sr-only">{active?.alt || "Imagen ampliada"}</Dialog.Description>
            {active && (
              <div>
                <div className="relative aspect-[4/3] max-h-[74dvh] w-full overflow-hidden rounded-[26px] bg-[#0d1411] ring-1 ring-inset ring-white/10">
                  <Image
                    src={active.src}
                    alt={active.alt}
                    fill
                    sizes="90vw"
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4 px-1 text-[#f2ecdf]">
                  <p className="font-display text-xl italic md:text-2xl">{active.caption}</p>
                  <Dialog.Close
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f2ecdf]/25 text-[#f2ecdf] transition-colors hover:bg-[#f2ecdf]/10"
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
