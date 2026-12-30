import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acceso equipo",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  if (claimsData?.claims) {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin) redirect("/admin");
  }

  const next =
    params.next && params.next.startsWith("/admin") && !params.next.startsWith("//")
      ? params.next
      : "/admin";
  const forbidden = params.error === "forbidden";

  return (
    <main className="grid min-h-[100svh] bg-warmwhite lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-forest-deep text-cream lg:flex lg:flex-col lg:justify-between">
        <Image
          src="/images/hero.jpg"
          alt=""
          fill
          priority
          sizes="52vw"
          className="object-cover opacity-35"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-deep/80 via-forest-deep/65 to-forest-deep/95" />
        <div className="relative z-10 p-10 xl:p-14">
          <Logo name="Casa Umbría" variant="light" size="md" href="/" />
        </div>
        <div className="relative z-10 max-w-xl p-10 xl:p-14">
          <span className="h-px w-10 bg-gold" aria-hidden />
          <p className="mt-6 font-display text-[2.7rem] leading-[1.08] text-cream xl:text-[3.3rem]">
            La sala empieza mucho antes de que llegue el primer cliente.
          </p>
          <p className="mt-5 text-sm leading-relaxed text-cream/65">
            Gestiona reservas, mesas, carta y horarios desde un único lugar. Los cambios se
            reflejan al instante en la web pública.
          </p>
        </div>
        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-cream/10 p-10 pt-6 text-xs text-cream/45 xl:p-14 xl:pt-6">
          <span>Panel privado · Casa Umbría</span>
          <span>Madrid</span>
        </div>
      </section>

      <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <Logo name="Casa Umbría" variant="dark" size="sm" href="/" />
            <span className="rounded-full border border-line px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">
              Panel privado
            </span>
          </div>

          <p className="eyebrow text-gold-deep">Acceso equipo</p>
          <h1 className="mt-3 font-display text-[2.5rem] leading-[1.04] text-forest sm:text-[2.9rem]">
            Bienvenido de nuevo.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Introduce tus credenciales para gestionar el restaurante.
          </p>

          <div className="mt-8">
            <LoginForm next={next} forbidden={forbidden} />
          </div>
        </div>
      </section>
    </main>
  );
}
