"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import type { RestaurantSettings } from "@/lib/types";

const NAV_LINKS = [
  { label: "La casa", href: "/#historia" },
  { label: "Carta", href: "/carta" },
  { label: "Ambiente", href: "/#ambiente" },
  { label: "Visita", href: "/#visita" },
];

export function Navbar({ settings, badge }: { settings: RestaurantSettings; badge?: string }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || !isHome;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          solid
            ? "border-b border-cream/10 bg-forest-deep/95 text-cream shadow-[0_18px_50px_-30px_rgba(0,0,0,0.7)] backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-forest-deep/65 via-forest-deep/15 to-transparent text-cream",
        )}
      >
        <div className="container-x flex h-[76px] items-center justify-between gap-6 md:h-[84px]">
          <div className="flex min-w-0 items-center gap-3">
            <Logo name={settings.name} logoUrl={settings.logo_url} variant="light" size="sm" />
            {badge && (
              <span className="inline-flex shrink-0 rounded-full border border-[#c9a66f]/40 bg-[#c9a66f]/10 px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#dcc198]">
                {badge}
              </span>
            )}
          </div>

          <nav aria-label="Navegación principal" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-2 text-[0.8rem] font-medium tracking-[0.06em] text-cream/80 transition-colors hover:text-cream",
                    active && "text-cream",
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-px w-4 bg-gold" aria-hidden />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {settings.phone && (
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="hidden items-center gap-2 rounded-full px-3 py-2 text-xs font-medium tracking-wide text-cream/75 transition-colors hover:text-cream xl:inline-flex"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden />
                {settings.phone}
              </a>
            )}
            <Link
              href="/reservar"
              className="btn btn-gold btn-sm hidden sm:inline-flex"
            >
              Reservar mesa
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 text-cream transition-colors hover:border-cream/60 hover:bg-cream/10 lg:hidden"
              aria-label="Abrir menú de navegación"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-[130] bg-forest-deep/60 backdrop-blur-sm lg:hidden" />
          <Dialog.Content className="sheet-content fixed inset-y-0 right-0 z-[140] flex h-[100dvh] w-full max-w-[440px] flex-col overflow-y-auto bg-forest text-cream lg:hidden">
            <div className="flex items-center justify-between border-b border-cream/10 px-6 py-5">
              <Logo name={settings.name} logoUrl={settings.logo_url} variant="light" size="sm" />
              <Dialog.Close
                className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:bg-cream/10"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" aria-hidden />
              </Dialog.Close>
            </div>
            <Dialog.Title className="sr-only">Menú de navegación</Dialog.Title>
            <Dialog.Description className="sr-only">
              Enlaces para explorar el restaurante y reservar una mesa.
            </Dialog.Description>

            <nav aria-label="Navegación móvil" className="flex-1 px-6 py-8">
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between border-b border-cream/10 py-4 font-display text-[2rem] leading-none text-cream transition-colors hover:text-gold-soft"
                  >
                    Inicio
                    <ArrowUpRight className="h-5 w-5 text-gold/70" aria-hidden />
                  </Link>
                </li>
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between border-b border-cream/10 py-4 font-display text-[2rem] leading-none text-cream transition-colors hover:text-gold-soft"
                    >
                      {link.label}
                      <ArrowUpRight className="h-5 w-5 text-gold/70" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-[4px] border border-gold/30 bg-forest-deep/50 p-5">
                <p className="eyebrow text-gold">Reservas</p>
                <p className="mt-2 font-display text-2xl leading-tight">
                  Elige tu mesa en nuestro plano interactivo.
                </p>
                <Link href="/reservar" onClick={() => setOpen(false)} className="btn btn-gold mt-5 w-full">
                  Reservar una mesa
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>

              <div className="mt-8 space-y-2 text-sm text-cream/70">
                {settings.phone && (
                  <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-cream">
                    <Phone className="h-4 w-4 text-gold" aria-hidden />
                    {settings.phone}
                  </a>
                )}
                {settings.address_line && (
                  <p>
                    {settings.address_line}
                    {settings.city ? `, ${settings.city}` : ""}
                  </p>
                )}
              </div>
            </nav>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
