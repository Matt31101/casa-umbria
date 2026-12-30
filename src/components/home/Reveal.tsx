"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Entrada editorial suave: funde la opacidad al entrar en pantalla, sin
 * desplazar el contenido ni alterar el layout. Es progresiva (el HTML inicial
 * siempre es visible) y respeta prefers-reduced-motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight * 0.94 && rect.bottom > 0;
    if (alreadyVisible) return;

    el.classList.add("reveal-pending");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.remove("reveal-pending");
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className ? `motion-reveal ${className}` : "motion-reveal"}
      style={
        {
          "--reveal-delay": `${Math.min(Math.max(delay, 0), 0.28) * 1000}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
