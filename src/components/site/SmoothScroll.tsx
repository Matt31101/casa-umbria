"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Desplazamiento suave con easing para enlaces internos (#seccion y /#seccion).
 * Mantiene el encabezado fijo fuera de la vista objetivo y respeta reduced-motion.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    let previousBehavior: string | null = null;

    const restoreBehavior = () => {
      if (previousBehavior !== null) {
        document.documentElement.style.scrollBehavior = previousBehavior;
        previousBehavior = null;
      }
    };

    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      restoreBehavior();
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || !href.includes("#")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname || url.search !== window.location.search) return;

      const hash = url.hash;
      if (!hash || hash === "#") return;
      const id = decodeURIComponent(hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      // Interceptamos antes de que Next.js haga su propio salto.
      event.preventDefault();
      stop();

      const header = document.querySelector("header");
      const headerHeight = id === "inicio" ? 0 : (header?.getBoundingClientRect().height ?? 0);
      const start = window.scrollY;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const rawTop = target.getBoundingClientRect().top + start;
      const destination = Math.max(0, Math.min(maxScroll, rawTop - headerHeight));
      const distance = destination - start;

      window.history.pushState(null, "", hash);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(distance) < 4) {
        window.scrollTo(0, destination);
        return;
      }

      const root = document.documentElement;
      previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";

      const duration = Math.min(1250, Math.max(620, Math.abs(distance) * 0.42));
      const startedAt = performance.now();
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

      const step = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        window.scrollTo(0, start + distance * ease(progress));
        if (progress < 1) {
          raf = requestAnimationFrame(step);
        } else {
          raf = 0;
          restoreBehavior();
        }
      };

      raf = requestAnimationFrame(step);

      const cancelOnInput = () => stop();
      window.addEventListener("wheel", cancelOnInput, { once: true, passive: true });
      window.addEventListener("touchstart", cancelOnInput, { once: true, passive: true });
      window.addEventListener("keydown", cancelOnInput, { once: true });
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      stop();
    };
  }, [pathname]);

  return null;
}
