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

/** Variante oscura para la carta inspirada en la estética cinematográfica de Palazzo. */
export function darkTagChipClass(tag: MenuTag) {
  switch (tag) {
    case "chef":
      return "border-[#f2ecdf]/25 bg-[#f2ecdf] text-[#0d1411]";
    case "vegetarian":
    case "vegan":
      return "border-[#9eab8d]/35 bg-[#66745a]/25 text-[#cbd6bc]";
    case "house_special":
      return "border-[#c9a66f]/45 bg-[#c9a66f]/12 text-[#e2c391]";
    case "gluten_free":
      return "border-[#f2ecdf]/25 bg-transparent text-[#f2ecdf]/80";
    default:
      return "border-[#f2ecdf]/20 bg-white/[0.04] text-[#f2ecdf]/75";
  }
}
