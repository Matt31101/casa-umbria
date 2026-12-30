"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import GlareHover from "@/components/reactbits/GlareHover/GlareHover";
import Magnet from "@/components/reactbits/Magnet/Magnet";
import { cn } from "@/lib/utils";

interface FxButtonProps {
  href: string;
  children: ReactNode;
  className?: string;
  fullWidth?: boolean;
  external?: boolean;
  magnetic?: boolean;
  glare?: boolean;
  ariaLabel?: string;
  magnetPadding?: number;
  magnetStrength?: number;
  onClick?: () => void;
}

/**
 * Botón/CTA con los efectos de React Bits: Magnet (atracción al puntero) y
 * GlareHover (brillo que barre el botón). Mantiene los estilos de la paleta.
 */
export function FxButton({
  href,
  children,
  className,
  fullWidth = false,
  external = false,
  magnetic = true,
  glare = true,
  ariaLabel,
  magnetPadding = 20,
  magnetStrength = 18,
  onClick,
}: FxButtonProps) {
  const linkClass = cn(
    "group inline-flex items-center justify-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
    fullWidth && "w-full",
    className,
  );

  const control = external ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={onClick}
      className={linkClass}
    >
      {children}
    </a>
  ) : (
    <Link href={href} aria-label={ariaLabel} onClick={onClick} className={linkClass}>
      {children}
    </Link>
  );

  const content = glare ? (
    <GlareHover
      borderRadius="0"
      borderColor="transparent"
      background="transparent"
      glareColor="#ffd9bf"
      glareOpacity={0.34}
      glareAngle={-35}
      glareSize={42}
      softness={0.65}
      variant="streak"
      mode="hover"
      transitionDuration={680}
      rimGlint
      className={cn(
        "!border-0 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#efe7db]",
        fullWidth && "w-full",
      )}
      style={fullWidth ? { width: "100%" } : undefined}
    >
      {control}
    </GlareHover>
  ) : (
    control
  );

  if (!magnetic) return content;

  return (
    <Magnet
      padding={magnetPadding}
      magnetStrength={magnetStrength}
      maxOffset={7}
      tilt={4}
      scale={1.02}
      wrapperClassName={cn(fullWidth ? "block w-full" : "inline-block")}
      innerClassName={cn("block", fullWidth && "w-full")}
      style={fullWidth ? { width: "100%" } : undefined}
    >
      {content}
    </Magnet>
  );
}
