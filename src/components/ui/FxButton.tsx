"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import BorderGlow from "@/components/reactbits/BorderGlow/BorderGlow";
import GlareHover from "@/components/reactbits/GlareHover/GlareHover";
import Magnet from "@/components/reactbits/Magnet/Magnet";
import ShinyText from "@/components/reactbits/ShinyText/ShinyText";
import StarBorder from "@/components/reactbits/StarBorder/StarBorder";
import { cn } from "@/lib/utils";

export type FxLinkEffect =
  | "magnet"
  | "glare"
  | "twin"
  | "sheen"
  | "shine"
  | "glow"
  | "star";

interface FxButtonProps {
  href: string;
  children: ReactNode;
  className?: string;
  fullWidth?: boolean;
  external?: boolean;
  /** Efecto React Bits. Por defecto: Magnet + GlareHover (o solo GlareHover si magnetic=false). */
  effect?: FxLinkEffect;
  magnetic?: boolean;
  glare?: boolean;
  ariaLabel?: string;
  magnetPadding?: number;
  magnetStrength?: number;
  onClick?: () => void;
  /** Colores para effect="shine" */
  shineBase?: string;
  shineColor?: string;
  /** Colores para effect="star" */
  starSurface?: string;
  starText?: string;
  starTrack?: string;
  starColor?: string;
  starTrail?: string;
}

function resolveEffect(effect: FxLinkEffect | undefined, magnetic: boolean): FxLinkEffect {
  if (effect) return effect;
  return magnetic ? "magnet" : "glare";
}

/**
 * CTA/enlace con efectos de React Bits: Magnet, GlareHover (streak/twin/sheen),
 * ShinyText, BorderGlow y StarBorder. Mantiene los estilos de la paleta.
 */
export function FxButton({
  href,
  children,
  className,
  fullWidth = false,
  external = false,
  effect,
  magnetic = true,
  glare = true,
  ariaLabel,
  magnetPadding = 20,
  magnetStrength = 18,
  onClick,
  shineBase = "#efe7db",
  shineColor = "#ffd9bf",
  starSurface = "#0e0c0a",
  starText = "#efe7db",
  starTrack = "rgba(239,231,219,0.2)",
  starColor = "#ffd9bf",
  starTrail = "#d9472b",
}: FxButtonProps) {
  const resolved = resolveEffect(effect, magnetic);
  const linkClass = cn(
    "group inline-flex items-center justify-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
    fullWidth && "w-full",
    className,
  );

  if (resolved === "star") {
    const starClassName = cn(
      "group !font-semibold uppercase !tracking-[0.18em] !transition-colors",
      fullWidth && "!w-full",
      className,
    );
    const starProps = {
      className: starClassName,
      style: { background: starSurface, color: starText },
      color: starColor,
      trailColor: starTrail,
      duration: 4.6,
      thickness: 2,
      radius: 0,
      trailLength: 0.32,
      stars: 2,
      glow: 0.7,
      sparkle: true,
      hover: "brighten" as const,
      clickPulse: false,
      backgroundColor: starSurface,
      textColor: starText,
      borderColor: starTrack,
      "aria-label": ariaLabel,
      onClick,
    };
    if (external) {
      return (
        <StarBorder
          as="a"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          {...starProps}
        >
          {children}
        </StarBorder>
      );
    }
    return (
      <StarBorder as={Link} href={href} {...starProps}>
        {children}
      </StarBorder>
    );
  }

  const label =
    resolved === "shine" && typeof children === "string" ? (
      <ShinyText
        text={children}
        color={shineBase}
        shineColor={shineColor}
        speed={3.2}
        shineWidth={36}
        trigger="hover"
        className="relative z-[1]"
      />
    ) : (
      children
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
      {label}
    </a>
  ) : (
    <Link href={href} aria-label={ariaLabel} onClick={onClick} className={linkClass}>
      {label}
    </Link>
  );

  if (resolved === "glow") {
    return (
      <span
        className={cn(
          "align-middle",
          fullWidth ? "block w-full" : "inline-grid",
        )}
      >
        <BorderGlow
          className="!border-0 !bg-transparent"
          borderRadius={0}
          backgroundColor="transparent"
          glowColor="12 82 55"
          glowRadius={18}
          glowIntensity={1.05}
          coneSpread={36}
          colors={["#ffb38a", "#e2684d", "#efe7db"]}
          fillOpacity={0.3}
          edgeSensitivity={0}
        >
          {control}
        </BorderGlow>
      </span>
    );
  }

  const showGlare =
    glare ||
    resolved === "magnet" ||
    resolved === "glare" ||
    resolved === "twin" ||
    resolved === "sheen" ||
    resolved === "shine";
  const glareVariant =
    resolved === "twin"
      ? "twin"
      : resolved === "sheen" || resolved === "shine"
        ? "sheen"
        : "streak";
  const content = showGlare ? (
    <GlareHover
      borderRadius="0"
      borderColor="transparent"
      background="transparent"
      glareColor="#ffd9bf"
      glareOpacity={resolved === "sheen" || resolved === "shine" ? 0.3 : 0.34}
      glareAngle={-35}
      glareSize={resolved === "sheen" || resolved === "shine" ? 56 : 42}
      softness={resolved === "sheen" || resolved === "shine" ? 0.85 : 0.65}
      variant={glareVariant}
      mode="hover"
      transitionDuration={680}
      rimGlint
      className={cn(
        "!border-0 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#efe7db]",
        fullWidth && "w-full",
      )}
      style={fullWidth ? { width: "100%" } : undefined}
    >
      {control}
    </GlareHover>
  ) : (
    control
  );

  if (resolved !== "magnet") return content;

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
