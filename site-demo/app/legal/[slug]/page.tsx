import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { demoData } from "../../../lib/demo-data";
import { DEMO_REPO_URL } from "../../../lib/demo-config";

export const dynamicParams = false;

const LEGAL_PAGES = {
  "aviso-legal": {
    title: "Aviso legal",
    intro:
      "Información sobre la titularidad de este sitio y las condiciones de uso de la demo estática.",
  },
  privacidad: {
    title: "Política de privacidad",
    intro:
      "Qué datos se tratan en la demo estática y cómo se gestionan en la app completa de Casa Umbría.",
  },
  cookies: {
    title: "Política de cookies",
    intro: "Qué cookies utiliza esta demo estática publicada en GitHub Pages.",
  },
} as const;

type LegalSlug = keyof typeof LEGAL_PAGES;

export function generateStaticParams() {
  return (Object.keys(LEGAL_PAGES) as LegalSlug[]).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug as LegalSlug];
  if (!page) return {};
  return { title: page.title, description: page.intro };
}

export default async function DemoLegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug as LegalSlug];
  if (!page) notFound();

  const { settings } = demoData;
  const legalName = settings.legal_name || settings.name;
  const fullAddress = [
    settings.address_line,
    [settings.postal_code, settings.city].filter(Boolean).join(" "),
    settings.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <section className="grain relative overflow-hidden bg-[#0d1411] pb-16 pt-32 text-[#f2ecdf] md:pb-20 md:pt-40">
        <div
          className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full border border-[#f2ecdf]/[0.06]"
          aria-hidden
        />
        <div className="container-x relative z-10">
          <nav
            aria-label="Migas de pan"
            className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-[#f2ecdf]/45"
          >
            <Link href="/" className="transition-colors hover:text-[#f2ecdf]">
              Inicio
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-[#f2ecdf]/80" aria-current="page">
              {page.title}
            </span>
          </nav>
          <p className="mt-10 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
            Información legal · Demo estática
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.95] tracking-[-0.045em] text-[#f2ecdf]">
            {page.title}
          </h1>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-[#f2ecdf]/65">
            {page.intro}
          </p>
        </div>
      </section>

      <section className="bg-[#eee7d9] py-16 text-[#111813] md:py-24">
        <div className="container-narrow">
          <div className="demo-prose max-w-3xl space-y-8 text-[0.95rem] leading-[1.85] text-[#111813]/68">
            {slug === "aviso-legal" && (
              <>
                <div>
                  <h2>Titular del sitio</h2>
                  <p className="mt-2">
                    Este sitio es una demostración estática de {legalName}, con domicilio en{" "}
                    {fullAddress || "Madrid, España"}. Para cualquier consulta puedes escribir a{" "}
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-semibold text-[#111813] underline decoration-[#8d6b3d] underline-offset-4"
                    >
                      {settings.email}
                    </a>
                    .
                  </p>
                </div>
                <div>
                  <h2>Objeto</h2>
                  <p className="mt-2">
                    La demo reproduce la portada y la carta digital con fines informativos y de
                    muestra. No permite realizar reservas reales, acceder al panel privado ni
                    enviar formularios. El texto legal completo y las condiciones de reserva se
                    aplican en la app completa.
                  </p>
                </div>
                <div>
                  <h2>Propiedad intelectual</h2>
                  <p className="mt-2">
                    Los textos, fotografías, ilustraciones, logotipos, código y diseño pertenecen a{" "}
                    {legalName} o se utilizan con licencia o autorización. Queda prohibida su
                    reproducción sin autorización expresa, salvo los usos permitidos por la ley.
                  </p>
                </div>
              </>
            )}

            {slug === "privacidad" && (
              <>
                <div>
                  <h2>Datos en esta demo</h2>
                  <p className="mt-2">
                    Esta demo estática no incluye formularios, no ejecuta un servidor propio y no
                    se conecta a la base de datos del restaurante. Durante tu visita no se
                    recogen ni almacenan datos personales desde esta página.
                  </p>
                </div>
                <div>
                  <h2>App completa</h2>
                  <p className="mt-2">
                    En la app completa, los datos facilitados al reservar (nombre, contacto y
                    observaciones) se usan únicamente para gestionar la reserva y se alojan en
                    Supabase con medidas de seguridad y RLS. Puedes ejercer tus derechos
                    escribiendo a{" "}
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-semibold text-[#111813] underline decoration-[#8d6b3d] underline-offset-4"
                    >
                      {settings.email}
                    </a>
                    .
                  </p>
                </div>
                <div>
                  <h2>Alojamiento</h2>
                  <p className="mt-2">
                    La demo se sirve a través de GitHub Pages, un servicio de GitHub, que puede
                    registrar datos técnicos básicos de la conexión (como la dirección IP) según
                    sus propias políticas.
                  </p>
                </div>
              </>
            )}

            {slug === "cookies" && (
              <>
                <div>
                  <h2>Cookies de la demo</h2>
                  <p className="mt-2">
                    Esta demo estática no instala cookies propias de analítica, publicidad ni
                    seguimiento. Tampoco utiliza las cookies de sesión del panel de administración,
                    porque el panel no está incluido en la versión pública.
                  </p>
                </div>
                <div>
                  <h2>Preferencias y terceros</h2>
                  <p className="mt-2">
                    Las tipografías se sirven mediante Google Fonts y el alojamiento corresponde a
                    GitHub Pages. Puedes bloquear o eliminar cookies desde la configuración de tu
                    navegador sin que ello afecte a la navegación por la demo.
                  </p>
                </div>
                <div>
                  <h2>Más información</h2>
                  <p className="mt-2">
                    Para cualquier duda sobre privacidad o cookies puedes escribir a{" "}
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-semibold text-[#111813] underline decoration-[#8d6b3d] underline-offset-4"
                    >
                      {settings.email}
                    </a>
                    . Última actualización: diciembre de 2026.
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#111813]/12 pt-6">
            <Link href="/" className="link-line text-[0.8rem] text-[#111813]">
              Volver al inicio
            </Link>
            <a
              href={DEMO_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="link-line text-[0.8rem] text-[#111813]"
            >
              Ver la app completa en GitHub
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
