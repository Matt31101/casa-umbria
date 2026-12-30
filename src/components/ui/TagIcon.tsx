import { ChefHat, Leaf, Sprout, Star, WheatOff } from "lucide-react";
import type { MenuTag } from "@/lib/types";

export function TagIcon({ tag, className = "h-3.5 w-3.5" }: { tag: MenuTag; className?: string }) {
  switch (tag) {
    case "chef":
      return <ChefHat className={className} aria-hidden />;
    case "vegetarian":
      return <Leaf className={className} aria-hidden />;
    case "vegan":
      return <Sprout className={className} aria-hidden />;
    case "gluten_free":
      return <WheatOff className={className} aria-hidden />;
    case "house_special":
      return <Star className={className} aria-hidden />;
    default:
      return null;
  }
}

export function tagChipClass(tag: MenuTag) {
  switch (tag) {
    case "chef":
      return "bg-forest text-cream border-forest";
    case "vegetarian":
    case "vegan":
      return "bg-[#e8ede2] text-[#3e5236] border-[#cbd5c1]";
    case "house_special":
      return "bg-[#f4ead8] text-[#765a2e] border-[#e1cda9]";
    case "gluten_free":
      return "bg-warmwhite text-forest border-gold/60";
    default:
      return "bg-cream text-forest border-line";
  }
}

/** Variante oscura para la carta (tinta cálida, crema y bermellón). */
export function darkTagChipClass(tag: MenuTag) {
  switch (tag) {
    case "chef":
      return "border-[#efe7db]/25 bg-[#efe7db] text-[#0e0c0a]";
    case "vegetarian":
    case "vegan":
      return "border-[#d9472b]/40 bg-[#d9472b]/15 text-[#f0b3a2]";
    case "house_special":
      return "border-[#d9472b]/50 bg-[#d9472b]/12 text-[#f0b3a2]";
    case "gluten_free":
      return "border-[#efe7db]/25 bg-transparent text-[#efe7db]/80";
    default:
      return "border-[#efe7db]/20 bg-white/[0.04] text-[#efe7db]/75";
  }
}
