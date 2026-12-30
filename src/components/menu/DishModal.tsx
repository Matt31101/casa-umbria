"use client";

import Image from "next/image";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, XCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { TagIcon, tagChipClass } from "@/components/ui/TagIcon";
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
      bodyClassName="p-0"
    >
      {item && (
        <div className="relative grid md:grid-cols-[45%_55%]">
          <div className="relative h-56 w-full overflow-hidden bg-cream-dark sm:h-72 md:h-auto md:min-h-[600px]">
            {item.image_url && (
              <Image
                src={item.image_url}
                alt={item.name}
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
                className={`object-cover ${!item.is_available ? "grayscale-[0.45]" : ""}`}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/35 via-transparent to-transparent md:bg-gradient-to-r" />
            {!item.is_available && (
              <span className="absolute left-5 top-5 rounded-full bg-forest-deep/85 px-3.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur-sm">
                Agotado hoy
              </span>
            )}
          </div>

          <div className="flex flex-col px-6 py-7 sm:px-8 md:max-h-[80dvh] md:overflow-y-auto md:px-9 md:py-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow text-gold-deep">{category?.name || "Carta"}</p>
              {item.is_available ? (
                <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[#2f6148]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                  Disponible
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[#8a4a42]">
                  <XCircle className="h-3.5 w-3.5" aria-hidden />
                  No disponible hoy
                </span>
              )}
            </div>

            <h2 className="mt-3 font-display text-[2.1rem] leading-[1.05] text-forest sm:text-[2.6rem]">
              {item.name}
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className={`pill border ${tagChipClass(tag)}`}
                >
                  <TagIcon tag={tag} className="h-3 w-3" />
                  {TAG_LABELS[tag]}
                </span>
              ))}
            </div>

            <p className="mt-5 text-[0.96rem] leading-[1.8] text-[#4d4c45]">{item.description}</p>

            <p className="mt-6 font-display text-[2rem] leading-none text-forest">
              {formatPrice(item.price_cents, currency)}
            </p>

            {item.ingredients.length > 0 && (
              <div className="mt-7 border-t border-line pt-6">
                <h3 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-forest">
                  Ingredientes
                </h3>
                <ul className="mt-3.5 flex flex-wrap gap-2">
                  {item.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="rounded-full border border-line bg-cream/70 px-3 py-1 text-xs text-[#4d4c45]"
                    >
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.allergens.length > 0 && (
              <div className="mt-6 rounded-[3px] border border-[#e2cda9] bg-[#f7efe1] p-4">
                <div className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#765a2e]">
                  <AlertCircle className="h-4 w-4" aria-hidden />
                  Alérgenos declarados por el restaurante
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#5f4a28]">
                  {item.allergens.join(", ")}
                </p>
              </div>
            )}

            <div className="mt-7 flex items-start gap-2.5 rounded-[3px] bg-cream/70 px-4 py-3 text-xs leading-relaxed text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden />
              <p>
                Si tienes alguna alergia o intolerancia, consúltanos antes de pedir y
                adaptaremos el plato siempre que sea posible. Precio con IVA incluido.
              </p>
            </div>

            <div className="mt-7">
              {item.is_available ? (
                <Link href="/reservar" className="btn btn-forest w-full">
                  Reservar una mesa
                </Link>
              ) : (
                <button type="button" className="btn btn-forest w-full" disabled>
                  No disponible hoy
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
