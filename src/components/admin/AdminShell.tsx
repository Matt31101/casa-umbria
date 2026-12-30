"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import {
  Armchair,
  BookOpen,
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { signOut } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/admin/reservas", label: "Reservas", icon: CalendarDays },
  { href: "/admin/mesas", label: "Mesas y plano", icon: Armchair },
  { href: "/admin/carta", label: "Carta", icon: BookOpen },
  { href: "/admin/ajustes", label: "Ajustes", icon: Settings },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarBody({ pathname, userEmail }: { pathname: string; userEmail: string }) {
  const username = userEmail.split("@")[0] || "equipo";
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-cream/10 px-6 pb-6 pt-7">
        <Logo name="Casa Umbría" variant="light" size="sm" href="/admin" showSubline={false} />
        <p className="mt-3 pl-[44px] text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-gold/80">
          Panel de gestión
        </p>
      </div>

      <nav aria-label="Navegación del panel" className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-cream/35">
          Restaurante
        </p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href, item.exact);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-[3px] px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-cream/10 text-cream"
                      : "text-cream/60 hover:bg-cream/5 hover:text-cream",
                  )}
                >
                  {active && (
                    <span
                      className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-gold"
                      aria-hidden
                    />
                  )}
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active ? "text-gold" : "text-cream/40 group-hover:text-gold-soft",
                    )}
                    aria-hidden
                  />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 border-t border-cream/10 pt-5">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-[3px] px-3 py-2.5 text-sm text-cream/55 transition-colors hover:bg-cream/5 hover:text-cream"
          >
            <span className="flex items-center gap-3">
              <ExternalLink className="h-4 w-4 text-cream/40" aria-hidden />
              Ver web pública
            </span>
            <span className="text-[0.6rem] uppercase tracking-[0.14em] text-cream/30">↗</span>
          </Link>
        </div>
      </nav>

      <div className="border-t border-cream/10 p-4">
        <div className="flex items-center gap-3 rounded-[3px] px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-xs font-bold text-gold-soft">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-cream">Equipo de sala</p>
            <p className="truncate text-[0.68rem] text-cream/45">{userEmail}</p>
          </div>
        </div>
        <form action={signOut} className="mt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-[3px] px-3 py-2.5 text-left text-sm text-cream/55 transition-colors hover:bg-cream/5 hover:text-cream"
          >
            <LogOut className="h-4 w-4 text-cream/40" aria-hidden />
            Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-[100svh] bg-[#f6f3ec] text-charcoal">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] bg-forest text-cream lg:block">
        <SidebarBody pathname={pathname} userEmail={userEmail} />
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-line bg-warmwhite/95 px-4 backdrop-blur-md lg:hidden">
        <Logo name="Casa Umbría" variant="dark" size="sm" href="/admin" showSubline={false} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-forest transition-colors hover:bg-cream"
          aria-label="Abrir menú del panel"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </header>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-[100] bg-forest-deep/60 backdrop-blur-sm lg:hidden" />
          <Dialog.Content className="sheet-content fixed inset-y-0 left-0 z-[110] h-[100dvh] w-[290px] max-w-[85vw] bg-forest text-cream shadow-lift focus:outline-none lg:hidden">
            <Dialog.Title className="sr-only">Menú del panel de administración</Dialog.Title>
            <Dialog.Description className="sr-only">
              Navegación entre las secciones privadas del restaurante.
            </Dialog.Description>
            <Dialog.Close
              className="absolute right-3 top-6 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream transition-colors hover:bg-cream/10"
              aria-label="Cerrar menú"
            >
              <X className="h-4 w-4" aria-hidden />
            </Dialog.Close>
            <div onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setOpen(false); }} className="h-full">
              <SidebarBody pathname={pathname} userEmail={userEmail} />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <div className="lg:pl-[252px]">
        <main className="mx-auto w-full max-w-[1420px] px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
