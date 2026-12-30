"use client";

import type { ElementType, ReactNode } from "react";
import Link from "next/link";
import GlareHover from "@/components/reactbits/GlareHover/GlareHover";
import Magnet from "@/components/reactbits/Magnet/Magnet";
import ShinyText from "@/components/reactbits/ShinyText/ShinyText";
import { cn } from "@/lib/utils";

export type FxActionEffect = "glare" | "twin" | "sheen" | "magnet";

type FxActionOwnProps = {
  effect?: FxActionEffect;
  fullWidth?: boolean;
  radius?: "none" | "full";
  glareColor?: string;
  glareOpacity?: number;
  wrapperClassName?: string;
  children?: ReactNode;
  className?: string;
  /** Enlace interno (Next Link) o externo si se indica as="a". */
  href?: string;
  as?: "a" | "button";
};

export type FxActionProps = FxActionOwnProps & Record<string, unknown>;

/**
 * Botón o enlace con efectos de React Bits (GlareHover streak/twin/sheen y
 * Magnet opcional). Conserva las clases y el comportamiento del elemento real.
 * Si recibe `href` renderiza un Next Link (o un <a> si `as="a"`).
 */
export function FxAction({
  effect = "glare",
  fullWidth,
  radius = "none",
  glareColor = "#ffd9bf",
  glareOpacity,
  wrapperClassName,
  className,
  children,
  href,
  as,
  ...rest
}: FxActionProps) {
  const Component: ElementType = href ? (as === "a" ? "a" : Link) : (as ?? "button");
  const isFull = fullWidth ?? /\bw-full\b/.test(className ?? "");
  const borderRadius = radius === "full" ? "9999px" : "0px";

  const control = (
    <Component
      {...(href ? { href } : {})}
      className={cn(className, isFull && "w-full")}
      {...rest}
    >
      {children}
    </Component>
  );

  const content = (
    <GlareHover
      borderRadius={borderRadius}
      borderColor="transparent"
      background="transparent"
      glareColor={glareColor}
      glareOpacity={glareOpacity ?? (effect === "sheen" ? 0.26 : 0.3)}
      glareAngle={-35}
      glareSize={effect === "sheen" ? 58 : 44}
      softness={effect === "sheen" ? 0.85 : 0.65}
      variant={effect === "twin" ? "twin" : effect === "sheen" ? "sheen" : "streak"}
      mode="hover"
      transitionDuration={620}
      rimGlint
      className={cn(
        "!border-0 max-w-full align-middle has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#e2684d]",
        isFull ? "w-full" : "inline-grid",
        wrapperClassName,
      )}
      style={isFull ? { display: "block", width: "100%" } : undefined}
    >
      {control}
    </GlareHover>
  );

  if (effect !== "magnet") return content;

  return (
    <Magnet
      padding={10}
      magnetStrength={14}
      maxOffset={4}
      tilt={2}
      scale={1.015}
      wrapperClassName={cn(isFull ? "block w-full" : "inline-block")}
      innerClassName={cn("block", isFull && "w-full")}
      style={isFull ? { width: "100%" } : undefined}
    >
      {content}
    </Magnet>
  );
}

/**
 * Etiqueta de botón con brillo tipo ShinyText (React Bits) al pasar el cursor.
 */
export function FxShine({
  children,
  color = "#efe7db",
  shineColor = "#ffd9bf",
  className,
  trigger = "hover",
}: {
  children: ReactNode;
  color?: string;
  shineColor?: string;
  className?: string;
  trigger?: "loop" | "hover" | "view";
}) {
  if (typeof children !== "string") return <>{children}</>;
  return (
    <ShinyText
      text={children}
      color={color}
      shineColor={shineColor}
      speed={3.2}
      shineWidth={36}
      trigger={trigger}
      className={cn("relative z-[1]", className)}
    />
  );
}
