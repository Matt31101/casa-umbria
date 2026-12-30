"use client";

import Image from "next/image";
import { AlertCircle, CheckCircle2, Info, XCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { FxAction } from "@/components/ui/FxAction";
import { TagIcon, darkTagChipClass } from "@/components/ui/TagIcon";
import { TAG_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import type { MenuCategory, MenuItem } from "@/lib/types";

interface DishModalProps {
  item: MenuItem | null;
  category?: MenuCategory;
  currency: string;
  onClose: () => void;
}

export function DishModal({ item, category, currency, onClose }: DishModalProps) {
  return (
    <Modal
      open={!!item}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={item?.name || "Plato"}
      description={item?.description || ""}
      size="lg"
      hideHeader
      closeLabel="Cerrar detalle del plato"
      className="rounded-none border-[#efe7db]/12 bg-[#0e0c0a] text-[#efe7db]"
      bodyClassName="p-0"
    >
      {item && (
        <div className="relative grid md:grid-cols-[44%_56%]">
          <div className="relative h-60 w-full overflow-hidden bg-[#17130f] sm:h-76 md:h-auto md:min-h-[620px]">
            {item.image_url && (
              <Image
                src={item.image_url}
                alt={item.name}
                fill
                sizes="(min-width: 768px) 44vw, 100vw"
                className={`object-cover ${!item.is_available ? "grayscale-[0.6]" : ""}`}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/65 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#0e0c0a]/35" />
            {!item.is_available && (
              <span className="absolute left-5 top-5 rounded-none border border-[#efe7db]/15 bg-[#0e0c0a]/80 px-3.5 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db] backdrop-blur-sm">
                Agotado hoy
              </span>
            )}
            <span className="pointer-events-none absolute bottom-5 left-5 hidden font-display text-[1.35rem] italic text-[#efe7db]/80 md:block">
              {category?.name || "Carta"}
            </span>
          </div>

          <div className="flex flex-col bg-[#0e0c0a] px-6 py-7 sm:px-8 md:max-h-[82dvh] md:overflow-y-auto md:px-10 md:py-10">
            <div className="flex flex-wrap items-center justify-between gap-3 pr-12">
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-[#e2684d]">
                {category?.name || "Carta"}
              </p>
              {item.is_available ? (
                <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[#a9c7a2]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                  Disponible
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[#e0a69a]">
                  <XCircle className="h-3.5 w-3.5" aria-hidden />
                  No disponible hoy
                </span>
              )}
            </div>

            <h2 className="mt-3 pr-6 font-display text-[clamp(2.15rem,3.8vw,3.2rem)] leading-[0.98] tracking-[-0.03em] text-[#efe7db]">
              {item.name}
            </h2>

            {item.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {item.tags.map((tag) => (
                  <span key={tag} className={`pill border ${darkTagChipClass(tag)}`}>
                    <TagIcon tag={tag} className="h-3 w-3" />
                    {TAG_LABELS[tag]}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-5 text-[0.97rem] leading-[1.85] text-[#efe7db]/68">{item.description}</p>

            <p className="mt-6 font-display text-[2.35rem] leading-none tracking-[-0.02em] text-[#efe7db]">
              {formatPrice(item.price_cents, currency)}
            </p>

            {item.ingredients.length > 0 && (
              <div className="mt-7 border-t border-[#efe7db]/10 pt-6">
                <h3 className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[#e2684d]">
                  Ingredientes
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {item.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="rounded-none border border-[#efe7db]/12 bg-white/[0.035] px-3 py-1.5 text-xs leading-none text-[#efe7db]/72"
                    >
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.allergens.length > 0 && (
              <div className="mt-6 rounded-none border border-[#e2684d]/30 bg-[#e2684d]/10 p-4">
                <div className="flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[#e2684d]">
                  <AlertCircle className="h-4 w-4" aria-hidden />
                  Alérgenos declarados por el restaurante
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#efe7db]/80">
                  {item.allergens.join(", ")}
                </p>
              </div>
            )}

            <div className="mt-7 flex items-start gap-2.5 rounded-none border border-[#efe7db]/8 bg-white/[0.03] px-4 py-3.5 text-xs leading-relaxed text-[#efe7db]/52">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#e2684d]" aria-hidden />
              <p>
                Si tienes alguna alergia o intolerancia, consúltanos antes de pedir y
                adaptaremos el plato siempre que sea posible. Precio con IVA incluido.
              </p>
            </div>

            <div className="mt-7">
              {item.is_available ? (
                <FxAction
                  href="/reservar"
                  effect="sheen"
                  fullWidth
                  className="inline-flex min-h-[3.25rem] w-full items-center justify-center rounded-none bg-[#efe7db] px-7 text-[0.82rem] font-semibold tracking-[0.02em] text-[#0e0c0a] transition-colors duration-300 hover:bg-white"
                >
                  Reservar una mesa
                </FxAction>
              ) : (
                <FxAction
                  type="button"
                  effect="sheen"
                  fullWidth
                  className="inline-flex min-h-[3.25rem] w-full cursor-not-allowed items-center justify-center rounded-none border border-[#efe7db]/10 bg-white/[0.05] px-7 text-[0.82rem] font-semibold tracking-[0.02em] text-[#efe7db]/35"
                  disabled
                >
                  No disponible hoy
                </FxAction>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
