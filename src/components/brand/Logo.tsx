import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  name: string;
  logoUrl?: string | null;
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
  showSubline?: boolean;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("h-10 w-10 shrink-0", className)}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="24" cy="24" r="22.25" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.1" />
      <path
        d="M15.5 13.5v11.2c0 5.1 3.8 9 8.5 9s8.5-3.9 8.5-9V13.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M27.6 30.1c.5-4.1 3.1-6.7 6.9-7.4-.5 4-3 6.5-6.9 7.4Z"
        fill="var(--color-gold)"
      />
      <path d="M24 7.5v3.2M13 37.5c6.5 2.6 15.5 2.6 22 0" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({
  name,
  logoUrl,
  variant = "dark",
  size = "md",
  href = "/",
  className,
  showSubline = true,
}: LogoProps) {
  const color = variant === "light" ? "text-cream" : "text-forest";
  const sizes = {
    sm: { mark: "h-8 w-8", text: "text-[1.25rem]", sub: "text-[0.48rem]" },
    md: { mark: "h-10 w-10", text: "text-[1.55rem]", sub: "text-[0.52rem]" },
    lg: { mark: "h-12 w-12", text: "text-[1.95rem]", sub: "text-[0.58rem]" },
  }[size];

  const content = logoUrl ? (
    <img
      src={logoUrl}
      alt={name}
      className={cn(
        "h-auto w-auto max-w-[190px] object-contain",
        size === "lg" ? "max-h-14" : "max-h-11",
        variant === "light" && !logoUrl.includes("http") ? "brightness-0 invert" : "",
      )}
    />
  ) : (
    <>
      <LogoMark className={cn(sizes.mark, "text-gold")} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "whitespace-nowrap font-display font-medium tracking-[-0.02em]",
            sizes.text,
          )}
        >
          {name}
        </span>
        {showSubline && (
          <span
            className={cn(
              "mt-1.5 font-sans font-semibold uppercase tracking-[0.28em] opacity-65",
              sizes.sub,
            )}
          >
            Cocina de raíz
          </span>
        )}
      </span>
    </>
  );

  return (
    <Link
      href={href}
      aria-label={`${name} — Inicio`}
      className={cn("inline-flex items-center gap-3 transition-opacity hover:opacity-85", color, className)}
    >
      {content}
    </Link>
  );
}
