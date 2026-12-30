import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectControlProps extends SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
}

/**
 * Select con flecha propia (SVG superpuesto) en lugar de `background-image`.
 * Evita que el navegador repita el icono de fondo al abrir el desplegable.
 */
export function SelectControl({
  className,
  wrapperClassName,
  children,
  ...props
}: SelectControlProps) {
  return (
    <span className={cn("relative block", wrapperClassName)}>
      <select {...props} className={cn("field-input appearance-none pr-10", className)}>
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-current opacity-55"
      />
    </span>
  );
}
