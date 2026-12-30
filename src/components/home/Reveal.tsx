import type { ReactNode } from "react";

/**
 * Contenedor estático para contenido editorial. No aplica desplazamientos ni
 * animaciones de entrada: el contenido aparece en su posición final.
 */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return <div className={className}>{children}</div>;
}
