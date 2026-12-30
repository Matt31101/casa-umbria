"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { FxButton } from "@/components/ui/FxButton";
import { FxAction } from "@/components/ui/FxAction";
import { cn } from "@/lib/utils";
import type { RestaurantSettings } from "@/lib/types";

const NAV_LINKS = [
  { label: "Reserva", href: "/#reserva" },
  { label: "La casa", href: "/#historia" },
  { label: "Carta", href: "/carta" },
  { label: "Visita", href: "/#visita" },
];

const DRAWER_LINKS = [
  { label: "Inicio", href: "/" },
  { label: "La casa", href: "/#historia" },
  { label: "Carta", href: "/carta" },
  { label: "Ambiente", href: "/#ambiente" },
  { label: "Visita", href: "/#visita" },
];

export function Navbar({ settings }: { settings: RestaurantSettings }) {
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
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          solid
            ? "border-b border-[#efe7db]/10 bg-[#0e0c0a]/95 text-[#efe7db] backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-[#0e0c0a]/75 via-[#0e0c0a]/20 to-transparent text-[#efe7db]",
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4 md:h-[84px] md:gap-6">
          <Link
            href="/"
            aria-label={`${settings.name} — Inicio`}
            className="inline-flex items-center gap-3 transition-opacity hover:opacity-85"
          >
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.name}
                className={cn(
                  "h-auto max-h-10 w-auto max-w-[170px] object-contain",
                  !settings.logo_url.includes("http") && "brightness-0 invert",
                )}
              />
            ) : (
              <>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#d9472b] text-[#fff6ee]">
                  <LogoMark className="h-7 w-7 text-[#fff6ee]" />
                </span>
                <span className="flex flex-col leading-none">
                  <span className="whitespace-nowrap font-display text-[1.35rem] font-normal tracking-[-0.025em] text-[#efe7db] sm:text-[1.5rem]">
                    {settings.name}
                  </span>
                  <span className="mt-1.5 hidden text-[0.46rem] font-semibold uppercase tracking-[0.3em] text-[#efe7db]/55 sm:block">
                    Cocina de raíz
                  </span>
                </span>
              </>
            )}
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "nav-link relative py-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db]/72 transition-colors duration-300 hover:text-[#efe7db]",
                    active && "text-[#efe7db]",
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#d9472b]" aria-hidden />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {settings.phone && (
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="hidden items-center gap-2 text-[0.7rem] font-medium tracking-[0.06em] text-[#efe7db]/70 transition-colors hover:text-[#efe7db] xl:inline-flex"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden />
                {settings.phone}
              </a>
            )}
            <FxButton
              href="/#reserva"
              effect="shine"
              shineBase="#efe7db"
              shineColor="#ffd9bf"
              className="border border-[#efe7db]/35 px-4 py-2.5 text-[0.62rem] text-[#efe7db] hover:border-[#d9472b] hover:bg-[#d9472b] hover:text-[#fff7ef] sm:px-5 sm:text-[0.68rem]"
            >
              Reservar
            </FxButton>
            <FxAction
              type="button"
              onClick={() => setOpen(true)}
              effect="twin"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#efe7db]/30 text-[#efe7db] transition-colors hover:border-[#efe7db] hover:bg-[#efe7db]/10 lg:hidden"
              aria-label="Abrir menú de navegación"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" aria-hidden />
            </FxAction>
          </div>
        </div>
      </header>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-[130] bg-black/75 backdrop-blur-sm lg:hidden" />
          <Dialog.Content className="sheet-content fixed inset-y-0 right-0 z-[140] flex h-[100dvh] w-full max-w-[440px] flex-col overflow-y-auto border-l border-[#efe7db]/10 bg-[#0e0c0a] text-[#efe7db] lg:hidden">
            <div className="flex items-center justify-between border-b border-[#efe7db]/10 px-6 py-5">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center bg-[#d9472b] text-[#fff6ee]">
                  <LogoMark className="h-7 w-7 text-[#fff6ee]" />
                </span>
                <span className="font-display text-[1.45rem] leading-none">{settings.name}</span>
              </span>
              <Dialog.Close
                className="flex h-11 w-11 items-center justify-center border border-[#efe7db]/25 text-[#efe7db] transition-colors hover:bg-[#efe7db]/10"
                aria-label="Cerrar menú"
              >
                <X className="h-5 w-5" aria-hidden />
              </Dialog.Close>
            </div>
            <Dialog.Title className="sr-only">Menú de navegación</Dialog.Title>
            <Dialog.Description className="sr-only">
              Enlaces para explorar el restaurante y reservar una mesa.
            </Dialog.Description>

            <nav aria-label="Navegación móvil" className="flex-1 px-6 py-7">
              <ul className="border-t border-[#efe7db]/10">
                {DRAWER_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between border-b border-[#efe7db]/10 py-4 font-display text-[2rem] leading-none text-[#efe7db] transition-colors hover:text-[#e2684d]"
                    >
                      {link.label}
                      <ArrowUpRight className="h-5 w-5 text-[#d9472b]" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 bg-[#d9472b] p-5 text-[#0e0c0a]">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em]">
                  Reservas
                </p>
                <p className="mt-2 font-display text-[1.8rem] leading-[1.05]">
                  Elija su mesa en el plano real del salón.
                </p>
                <FxButton
                  href="/#reserva"
                  fullWidth
                  effect="sheen"
                  onClick={() => setOpen(false)}
                  className="mt-5 bg-[#0e0c0a] px-5 py-3.5 text-[#efe7db] hover:bg-[#1c1713]"
                >
                  Reservar una mesa
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </FxButton>
              </div>

              <div className="mt-8 space-y-2 text-sm text-[#efe7db]/65">
                {settings.phone && (
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2 hover:text-[#efe7db]"
                  >
                    <Phone className="h-4 w-4 text-[#e2684d]" aria-hidden />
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
