import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getSiteData } from "@/lib/data/public";

export const dynamic = "force-dynamic";

const LEGAL_PAGES = {
  "aviso-legal": {
    title: "Aviso legal",
    intro:
      "Información sobre la titularidad de este sitio web y las condiciones generales de uso.",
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug as LegalSlug];
  if (!page) return {};
  return {
    title: page.title,
    description: page.intro,
    alternates: { canonical: `/legal/${slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug as LegalSlug];
  if (!page) notFound();

  const { settings } = await getSiteData();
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
      <section className="relative overflow-hidden bg-forest pb-14 pt-32 text-cream md:pb-16 md:pt-40">
        <div className="container-x relative z-10">
          <nav
            aria-label="Migas de pan"
            className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-cream/50"
          >
            <Link href="/" className="transition-colors hover:text-cream">
              Inicio
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-cream/85" aria-current="page">
              {page.title}
            </span>
          </nav>
          <p className="eyebrow mt-9 text-gold">Información legal</p>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.4rem)] leading-[0.98] tracking-[-0.03em] text-cream">
            {page.title}
          </h1>
          <p className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-cream/70">{page.intro}</p>
        </div>
      </section>

      <section className="bg-warmwhite py-16 md:py-24">
        <div className="container-narrow">
          <div className="max-w-3xl space-y-9 text-[0.95rem] leading-[1.85] text-[#45443e] [&_h2]:font-display [&_h2]:text-[1.75rem] [&_h2]:leading-tight [&_h2]:text-forest [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_li]:marker:text-gold">
            {slug === "aviso-legal" && (
              <>
                <div>
                  <h2>Titular del sitio web</h2>
                  <p className="mt-3">
                    Este sitio web es titularidad de {legalName}, con domicilio en {fullAddress || "Madrid, España"}.
                    Puedes contactar con nosotros en{" "}
                    {settings.email ? (
                      <a href={`mailto:${settings.email}`} className="font-semibold text-forest underline decoration-gold underline-offset-4">
                        {settings.email}
                      </a>
                    ) : (
                      "el correo de contacto del restaurante"
                    )}
                    {settings.phone ? ` o en el teléfono ${settings.phone}` : ""}.
                  </p>
                </div>
                <div>
                  <h2>Objeto y condiciones de uso</h2>
                  <p className="mt-3">
                    La web tiene carácter informativo y permite consultar la carta, conocer la
                    ubicación y los horarios del restaurante y solicitar reservas de mesa. El uso de
                    la web atribuye la condición de usuario e implica la aceptación de las presentes
                    condiciones. El usuario se compromete a hacer un uso lícito y diligente de los
                    contenidos y de los formularios.
                  </p>
                </div>
                <div>
                  <h2>Reservas</h2>
                  <p className="mt-3">
                    Las reservas realizadas a través de la web quedan sujetas a la disponibilidad
                    real de mesas y a la validación del sistema en el momento de la confirmación. La
                    confirmación se muestra únicamente cuando la reserva ha sido guardada
                    correctamente. Las condiciones de cancelación vigentes se indican en el proceso
                    de reserva y en el correo de confirmación.
                  </p>
                </div>
                <div>
                  <h2>Propiedad intelectual e industrial</h2>
                  <p className="mt-3">
                    Los textos, fotografías, ilustraciones, marcas, logotipos, código y diseño de
                    este sitio pertenecen a {legalName} o se utilizan con licencia o autorización.
                    Queda prohibida su reproducción, distribución o transformación sin autorización
                    expresa, salvo los usos permitidos por la ley.
                  </p>
                </div>
                <div>
                  <h2>Responsabilidad</h2>
                  <p className="mt-3">
                    {legalName} trabaja para que la información publicada sea correcta y esté
                    actualizada, pero no garantiza la ausencia de interrupciones técnicas ni de
                    errores puntuales. Las imágenes de los platos son orientativas y pueden variar
                    según la presentación y la temporada. Los datos de alérgenos solo se muestran
                    cuando el restaurante los ha declarado y verificado.
                  </p>
                </div>
                <div>
                  <h2>Legislación aplicable</h2>
                  <p className="mt-3">
                    Estas condiciones se rigen por la legislación española. Cualquier controversia se
                    someterá a los juzgados y tribunales que correspondan conforme a derecho.
                  </p>
                </div>
              </>
            )}

            {slug === "privacidad" && (
              <>
                <div>
                  <h2>Responsable del tratamiento</h2>
                  <p className="mt-3">
                    {legalName}, con domicilio en {fullAddress || "Madrid, España"}. Puedes
                    ejercer tus derechos o realizar cualquier consulta sobre privacidad escribiendo a{" "}
                    {settings.email ? (
                      <a href={`mailto:${settings.email}`} className="font-semibold text-forest underline decoration-gold underline-offset-4">
                        {settings.email}
                      </a>
                    ) : (
                      "nuestro correo de contacto"
                    )}
                    .
                  </p>
                </div>
                <div>
                  <h2>Qué datos tratamos y para qué</h2>
                  <p className="mt-3">
                    Cuando realizas una reserva tratamos tu nombre, apellidos, correo electrónico,
                    teléfono y, si decides facilitarlos, la ocasión y observaciones especiales
                    (por ejemplo, alergias o necesidades de accesibilidad). Usamos estos datos
                    únicamente para gestionar, confirmar, modificar o cancelar tu reserva y para
                    atender incidencias relacionadas con tu visita.
                  </p>
                  <p className="mt-3">
                    La base jurídica es la ejecución del contrato o de medidas precontractuales a
                    tu solicitud y, para las observaciones de salud que nos facilites de forma
                    voluntaria, tu consentimiento explícito. No elaboramos perfiles ni enviamos
                    comunicaciones comerciales sin tu consentimiento.
                  </p>
                </div>
                <div>
                  <h2>Cuánto tiempo los conservamos</h2>
                  <p className="mt-3">
                    Los datos de la reserva se conservan mientras la reserva esté activa y, después,
                    durante los plazos necesarios para atender posibles responsabilidades legales.
                    Los datos de clientes se mantienen actualizados y puedes solicitar su supresión
                    cuando ya no sean necesarios.
                  </p>
                </div>
                <div>
                  <h2>Destinatarios y encargados</h2>
                  <p className="mt-3">
                    Utilizamos proveedores tecnológicos que actúan como encargados del tratamiento:
                    Supabase (alojamiento de base de datos, autenticación y almacenamiento de
                    imágenes) y, si está activado el envío de correos, Resend (envío de la
                    confirmación de la reserva). No cedemos tus datos a terceros salvo obligación
                    legal.
                  </p>
                </div>
                <div>
                  <h2>Tus derechos</h2>
                  <p className="mt-3">
                    Puedes solicitar el acceso, la rectificación, la supresión, la limitación, la
                    portabilidad o la oposición al tratamiento de tus datos, así como retirar tu
                    consentimiento en cualquier momento, escribiendo a nuestro correo electrónico.
                    También puedes presentar una reclamación ante la Agencia Española de Protección
                    de Datos (www.aepd.es).
                  </p>
                </div>
                <div>
                  <h2>Seguridad</h2>
                  <p className="mt-3">
                    Aplicamos medidas técnicas y organizativas para proteger la información, como
                    el cifrado de las comunicaciones, el control de accesos al panel de
                    administración y políticas de seguridad a nivel de fila en la base de datos. Los
                    datos de las reservas no son accesibles desde la web pública.
                  </p>
                </div>
              </>
            )}

            {slug === "cookies" && (
              <>
                <div>
                  <h2>Qué cookies utilizamos</h2>
                  <p className="mt-3">
                    Esta web utiliza únicamente cookies técnicas estrictamente necesarias para su
                    funcionamiento. En concreto, las cookies de sesión del panel de administración,
                    gestionadas mediante Supabase Auth, permiten mantener iniciada la sesión del
                    personal autorizado. Estas cookies no se utilizan para elaborar perfiles ni con
                    fines publicitarios.
                  </p>
                </div>
                <div>
                  <h2>Cookies de terceros y analítica</h2>
                  <p className="mt-3">
                    No instalamos cookies publicitarias ni de redes sociales. Las imágenes y
                    tipografías se sirven desde el propio sitio o desde fuentes alojadas en el
                    dominio. Si en el futuro se incorporan herramientas de analítica o mapas
                    interactivos que instalen cookies no esenciales, se solicitará previamente tu
                    consentimiento mediante un banner de configuración.
                  </p>
                </div>
                <div>
                  <h2>Cómo gestionarlas</h2>
                  <p className="mt-3">
                    Puedes bloquear o eliminar las cookies desde la configuración de tu navegador.
                    Ten en cuenta que bloquear las cookies técnicas puede impedir el acceso al panel
                    privado, aunque no afecta a la navegación por la web pública ni al proceso de
                    reserva.
                  </p>
                </div>
                <div>
                  <h2>Más información</h2>
                  <p className="mt-3">
                    Para cualquier duda sobre esta política puedes escribirnos a{" "}
                    {settings.email ? (
                      <a href={`mailto:${settings.email}`} className="font-semibold text-forest underline decoration-gold underline-offset-4">
                        {settings.email}
                      </a>
                    ) : (
                      "nuestro correo de contacto"
                    )}
                    . Última actualización: diciembre de 2026.
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="mt-14 border-t border-line pt-6">
            <Link href="/" className="link-line text-forest">
              Volver al inicio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
