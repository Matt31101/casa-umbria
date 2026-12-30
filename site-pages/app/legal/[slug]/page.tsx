import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { PAGES_REPO_URL, siteData } from "../../../lib/static-data";

export const dynamicParams = false;

const LEGAL_PAGES = {
  "aviso-legal": {
    title: "Aviso legal",
    intro:
      "Información sobre la titularidad de este sitio y las condiciones de uso de la web pública de Casa Umbría.",
  },
  privacidad: {
    title: "Política de privacidad",
    intro:
      "Cómo tratamos los datos personales que nos facilitas al reservar una mesa o contactar con nosotros.",
  },
  cookies: {
    title: "Política de cookies",
    intro: "Qué cookies utiliza este sitio web y con qué finalidad.",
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

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug as LegalSlug];
  if (!page) notFound();

  const { settings } = siteData;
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
      <section className="grain relative overflow-hidden bg-[#0e0c0a] pb-16 pt-32 text-[#efe7db] md:pb-20 md:pt-40">
        <div
          className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full border border-[#efe7db]/[0.06]"
          aria-hidden
        />
        <div className="container-x relative z-10">
          <nav
            aria-label="Migas de pan"
            className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-[#efe7db]/45"
          >
            <Link href="/" className="transition-colors hover:text-[#efe7db]">
              Inicio
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-[#efe7db]/80" aria-current="page">
              {page.title}
            </span>
          </nav>
          <p className="mt-10 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
            Información legal
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.95] tracking-[-0.045em] text-[#efe7db]">
            {page.title}
          </h1>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-[#efe7db]/62">
            {page.intro}
          </p>
        </div>
      </section>

      <section className="bg-[#efe7db] py-16 text-[#111813] md:py-24">
        <div className="container-narrow">
          <div className="static-prose max-w-3xl space-y-8 text-[0.95rem] leading-[1.85] text-[#111813]/68">
            {slug === "aviso-legal" && (
              <>
                <div>
                  <h2>Titular del sitio</h2>
                  <p className="mt-2">
                    Este sitio es titularidad de {legalName}, con domicilio en{" "}
                    {fullAddress || "Madrid, España"}. Puedes contactar con nosotros en{" "}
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
                  <h2>Objeto y condiciones de uso</h2>
                  <p className="mt-2">
                    La web tiene carácter informativo y permite consultar la carta, conocer la
                    ubicación y los horarios del restaurante y solicitar reservas de mesa. El uso
                    de la web atribuye la condición de usuario e implica la aceptación de las
                    presentes condiciones. El usuario se compromete a hacer un uso lícito y
                    diligente de los contenidos y de los formularios.
                  </p>
                </div>
                <div>
                  <h2>Reservas</h2>
                  <p className="mt-2">
                    Las reservas se validan contra la disponibilidad real de mesas en el momento de
                    la confirmación. La confirmación se muestra únicamente cuando la reserva ha
                    sido guardada correctamente. Las condiciones de cancelación vigentes se
                    indican en el proceso de reserva y en el correo de confirmación.
                  </p>
                </div>
                <div>
                  <h2>Propiedad intelectual e industrial</h2>
                  <p className="mt-2">
                    Los textos, fotografías, ilustraciones, marcas, logotipos, código y diseño de
                    este sitio pertenecen a {legalName} o se utilizan con licencia o autorización.
                    Queda prohibida su reproducción, distribución o transformación sin autorización
                    expresa, salvo los usos permitidos por la ley.
                  </p>
                </div>
                <div>
                  <h2>Responsabilidad</h2>
                  <p className="mt-2">
                    {legalName} trabaja para que la información publicada sea correcta y esté
                    actualizada, pero no garantiza la ausencia de interrupciones técnicas ni de
                    errores puntuales. Las imágenes de los platos son orientativas y pueden variar
                    según la presentación y la temporada. Los datos de alérgenos solo se muestran
                    cuando el restaurante los ha declarado y verificado.
                  </p>
                </div>
                <div>
                  <h2>Legislación aplicable</h2>
                  <p className="mt-2">
                    Estas condiciones se rigen por la legislación española. Cualquier controversia
                    se someterá a los juzgados y tribunales que correspondan conforme a derecho.
                  </p>
                </div>
              </>
            )}

            {slug === "privacidad" && (
              <>
                <div>
                  <h2>Responsable del tratamiento</h2>
                  <p className="mt-2">
                    {legalName}, con domicilio en {fullAddress || "Madrid, España"}. Puedes
                    ejercer tus derechos o realizar cualquier consulta sobre privacidad escribiendo
                    a{" "}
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
                  <h2>Qué datos tratamos y para qué</h2>
                  <p className="mt-2">
                    Cuando realizas una reserva tratamos tu nombre, apellidos, correo electrónico,
                    teléfono y, si decides facilitarlos, la ocasión y observaciones especiales (por
                    ejemplo, alergias o necesidades de accesibilidad). Usamos estos datos
                    únicamente para gestionar, confirmar, modificar o cancelar tu reserva y para
                    atender incidencias relacionadas con tu visita.
                  </p>
                  <p className="mt-2">
                    La base jurídica es la ejecución del contrato o de medidas precontractuales a
                    tu solicitud y, para las observaciones de salud que nos facilites de forma
                    voluntaria, tu consentimiento explícito. No elaboramos perfiles ni enviamos
                    comunicaciones comerciales sin tu consentimiento.
                  </p>
                </div>
                <div>
                  <h2>Cuánto tiempo los conservamos</h2>
                  <p className="mt-2">
                    Los datos de la reserva se conservan mientras la reserva esté activa y,
                    después, durante los plazos necesarios para atender posibles responsabilidades
                    legales. Los datos de clientes se mantienen actualizados y puedes solicitar su
                    supresión cuando ya no sean necesarios.
                  </p>
                </div>
                <div>
                  <h2>Destinatarios y encargados</h2>
                  <p className="mt-2">
                    Utilizamos proveedores tecnológicos que actúan como encargados del tratamiento:
                    Supabase (base de datos, autenticación y almacenamiento), GitHub Pages
                    (alojamiento de la web pública) y, si está activado el envío de correos,
                    Resend (confirmación de la reserva). No cedemos tus datos a terceros salvo
                    obligación legal.
                  </p>
                </div>
                <div>
                  <h2>Tus derechos</h2>
                  <p className="mt-2">
                    Puedes solicitar el acceso, la rectificación, la supresión, la limitación, la
                    portabilidad o la oposición al tratamiento de tus datos, así como retirar tu
                    consentimiento en cualquier momento, escribiendo a nuestro correo electrónico.
                    También puedes presentar una reclamación ante la Agencia Española de
                    Protección de Datos (www.aepd.es).
                  </p>
                </div>
                <div>
                  <h2>Seguridad</h2>
                  <p className="mt-2">
                    Aplicamos medidas técnicas y organizativas para proteger la información, como
                    el cifrado de las comunicaciones, el control de accesos y políticas de
                    seguridad a nivel de fila en la base de datos. Los datos de las reservas no
                    son accesibles desde la web pública.
                  </p>
                </div>
              </>
            )}

            {slug === "cookies" && (
              <>
                <div>
                  <h2>Qué cookies utilizamos</h2>
                  <p className="mt-2">
                    Esta web no instala cookies propias de analítica, publicidad ni seguimiento.
                    La navegación por la carta y el proceso de reserva funciona sin cookies de
                    sesión; el panel privado de administración no forma parte de esta edición
                    pública.
                  </p>
                </div>
                <div>
                  <h2>Cookies de terceros y analítica</h2>
                  <p className="mt-2">
                    No instalamos cookies publicitarias ni de redes sociales. Las tipografías se
                    sirven desde el propio sitio y las imágenes desde el mismo dominio o desde
                    Supabase Storage. El alojamiento en GitHub Pages puede registrar datos
                    técnicos básicos de la conexión según sus propias políticas. Si en el futuro
                    se incorporan herramientas que instalen cookies no esenciales, se solicitará
                    previamente tu consentimiento.
                  </p>
                </div>
                <div>
                  <h2>Cómo gestionarlas</h2>
                  <p className="mt-2">
                    Puedes bloquear o eliminar las cookies desde la configuración de tu navegador
                    sin que ello afecte a la navegación ni al proceso de reserva de esta web.
                  </p>
                </div>
                <div>
                  <h2>Más información</h2>
                  <p className="mt-2">
                    Para cualquier duda sobre esta política puedes escribirnos a{" "}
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
              href={PAGES_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="link-line text-[0.8rem] text-[#111813]"
            >
              Ver el repositorio
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
