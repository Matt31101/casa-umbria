import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  Quote,
  UtensilsCrossed,
} from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { Reveal } from "@/components/home/Reveal";
import { GalleryGrid } from "@/components/home/GalleryGrid";
import { MapIllustration } from "@/components/site/MapIllustration";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import { getSiteData, getTodayPeriods, getWeeklyHours } from "@/lib/data/public";
import { DAY_NAMES, FEATURE_LABELS, TAG_LABELS } from "@/lib/constants";
import { formatPrice, formatTimeRange } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  const title = `${settings.name} · Cocina de raíz y brasa en ${settings.city || "Madrid"}`;
  const description =
    settings.description ||
    settings.hero_subtitle ||
    "Cocina mediterránea contemporánea, producto de temporada y reserva online con plano interactivo.";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "es_ES",
      url: "/",
      siteName: settings.name,
      title,
      description,
      images: [
        {
          url: "/images/og.jpg",
          width: 1200,
          height: 630,
          alt: `Comedor de ${settings.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/og.jpg"],
    },
  };
}

const SCHEMA_DAYS = [
  "https://schema.org/Sunday",
  "https://schema.org/Monday",
  "https://schema.org/Tuesday",
  "https://schema.org/Wednesday",
  "https://schema.org/Thursday",
  "https://schema.org/Friday",
  "https://schema.org/Saturday",
];

const CHAPTERS = [
  {
    number: "01",
    title: "El fuego",
    image: "/images/fire.jpg",
    alt: "Chef cocinando con fuego vivo en la cocina de Casa Umbría",
    text: "Brasa de encina, hierro y paciencia. El fuego no tapa el producto: lo subraya, lo vuelve más hondo y le da ese punto que no se aprende de memoria.",
  },
  {
    number: "02",
    title: "El mercado",
    image: "/images/market.jpg",
    alt: "Pescado fresco del día sobre hielo",
    text: "Lonja y huerta escriben la carta cada mañana. Si una pieza no está a la altura, no entra en cocina; si está en su mejor momento, se queda el tiempo justo.",
  },
  {
    number: "03",
    title: "La mesa",
    image: "/images/interior-guests.jpg",
    alt: "Clientes compartiendo una comida en Casa Umbría",
    text: "Salón, mirador, terraza y salón reservado. Cuatro formas de sentarse, una misma intención: que nadie mire el reloj hasta el postre.",
  },
];

export default async function HomePage() {
  const { settings, periods, areas, categories, items } = await getSiteData();
  const today = getTodayPeriods(periods, settings.timezone);
  const weekly = getWeeklyHours(periods);
  const currency = settings.currency || "EUR";

  const featured = [
    ...items.filter((item) => item.is_featured && item.is_available),
    ...items.filter((item) => !item.is_featured && item.is_available),
  ].slice(0, 3);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const storyParagraphs = (settings.story_body || "")
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const activeSeats = settings.room_capacity;
  const currentYear = new Date().getFullYear();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const address = {
    "@type": "PostalAddress",
    streetAddress: settings.address_line || undefined,
    addressLocality: settings.city || undefined,
    postalCode: settings.postal_code || undefined,
    addressCountry: settings.country || "ES",
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${siteUrl}/#restaurante`,
    name: settings.name,
    description: settings.description || settings.tagline,
    url: siteUrl,
    image: [`${siteUrl}/images/hero.jpg`, `${siteUrl}/images/og.jpg`],
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    priceRange: "€€€",
    servesCuisine: ["Cocina mediterránea contemporánea", "Cocina de mercado", "Brasa"],
    acceptsReservations: "True",
    hasMenu: `${siteUrl}/carta`,
    address,
    geo:
      settings.latitude && settings.longitude
        ? {
            "@type": "GeoCoordinates",
            latitude: settings.latitude,
            longitude: settings.longitude,
          }
        : undefined,
    openingHoursSpecification: periods.map((p) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAYS[p.day_of_week],
      opens: p.open_time.slice(0, 5),
      closes: p.close_time.slice(0, 5),
    })),
    potentialAction: {
      "@type": "ReserveAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/reservar`,
        actionPlatform: [
          "https://schema.org/DesktopWebPlatform",
          "https://schema.org/MobileWebPlatform",
        ],
      },
      result: { "@type": "FoodEstablishmentReservation", name: "Reserva de mesa" },
    },
  };

  const instagramHandle = settings.instagram_url
    ? `@${settings.instagram_url.replace(/\/+$/, "").split("/").pop()}`
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Hero settings={settings} todayPeriods={today.periods} />

      {/* Declaración editorial */}
      <section className="bg-warmwhite py-16 md:py-24">
        <div className="container-x">
          <div className="grid gap-10 border-b border-line pb-14 md:grid-cols-12 md:items-end md:pb-16">
            <Reveal className="md:col-span-8">
              <p className="font-display text-[clamp(1.9rem,3.7vw,3.35rem)] leading-[1.16] text-forest">
                Una casa de comidas contemporánea donde el producto manda y el fuego
                acompaña.
              </p>
            </Reveal>
            <Reveal className="md:col-span-4 md:justify-self-end" delay={0.12}>
              <dl className="grid grid-cols-2 gap-x-10 gap-y-6">
                <div>
                  <dt className="eyebrow text-gold-deep">Plazas</dt>
                  <dd className="mt-1.5 font-display text-4xl leading-none text-forest">
                    {activeSeats}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow text-gold-deep">Espacios</dt>
                  <dd className="mt-1.5 font-display text-4xl leading-none text-forest">
                    {areas.length}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="eyebrow text-gold-deep">Cocina</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted">
                    Mediterránea de temporada, brasa de encina y obrador propio.
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Historia */}
      <section id="historia" className="scroll-mt-20 bg-warmwhite pb-20 pt-6 md:pb-28 md:pt-10">
        <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="relative lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-cream-dark">
              <Image
                src="/images/story.jpg"
                alt="Manos picando hierbas frescas sobre una tabla de madera"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/35 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-7 right-4 hidden w-48 border border-gold/40 bg-cream p-5 shadow-soft sm:block lg:-right-9">
              <p className="font-display text-[2.8rem] leading-none text-forest">
                {toRoman(currentYear)}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                el año en que decidimos cocinar despacio.
              </p>
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="eyebrow text-gold-deep">Nuestra historia</p>
              <h2 className="display-xl mt-5 text-forest">
                {settings.story_title || "Nacimos para cocinar despacio."}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-7 space-y-5 text-[1.02rem] leading-[1.85] text-[#4d4c45]">
                {storyParagraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </Reveal>
            {settings.philosophy && (
              <Reveal delay={0.16}>
                <blockquote className="mt-9 border-l border-gold pl-6">
                  <p className="font-display text-[1.55rem] leading-[1.35] text-forest md:text-[1.75rem]">
                    {settings.philosophy}
                  </p>
                </blockquote>
              </Reveal>
            )}
            <Reveal delay={0.2}>
              <Link href="/carta" className="link-line mt-9 text-forest">
                Descubrir la carta
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Experiencia */}
      <section id="experiencia" className="relative scroll-mt-20 overflow-hidden bg-forest py-20 text-cream md:py-28">
        <div className="pointer-events-none absolute -right-40 top-0 h-[520px] w-[520px] rounded-full border border-cream/[0.06]" aria-hidden />
        <div className="pointer-events-none absolute -right-24 top-16 h-[380px] w-[380px] rounded-full border border-gold/[0.12]" aria-hidden />
        <div className="container-x relative z-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <Reveal className="lg:col-span-7">
              <p className="eyebrow text-gold">La experiencia</p>
              <h2 className="display-xl mt-5 max-w-[16ch] text-cream">
                Tres gestos sencillos, una comida que se recuerda.
              </h2>
            </Reveal>
            <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
              <p className="text-[0.98rem] leading-relaxed text-cream/70">
                No hay grandes artificios. Hay una buena brasa, producto elegido con
                criterio y una sala que se toma su tiempo para que cada mesa encuentre
                su ritmo.
              </p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden border border-cream/10 bg-cream/10 md:grid-cols-3">
            {CHAPTERS.map((chapter, index) => (
              <Reveal key={chapter.number} delay={index * 0.08} className="bg-forest">
                <article className="group h-full">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={chapter.image}
                      alt={chapter.alt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest/60 via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-forest-deep/50 text-xs font-semibold tracking-[0.12em] text-cream backdrop-blur-sm">
                      {chapter.number}
                    </span>
                  </div>
                  <div className="px-6 pb-8 pt-7 md:px-8">
                    <h3 className="font-display text-[2rem] leading-none text-cream">
                      {chapter.title}
                    </h3>
                    <p className="mt-4 text-[0.92rem] leading-relaxed text-cream/65">
                      {chapter.text}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Platos destacados */}
      <section className="bg-cream py-20 md:py-28">
        <div className="container-x">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Reveal className="max-w-2xl">
              <p className="eyebrow text-gold-deep">De la carta</p>
              <h2 className="display-xl mt-5 text-forest">
                Platos que cuentan quiénes somos.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <Link href="/carta" className="link-line text-forest">
                Ver toda la carta
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>

          {featured.length > 0 && (
            <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-9">
              <Reveal className="lg:col-span-7">
                <FeaturedLarge
                  item={featured[0]}
                  categoryName={categoryMap.get(featured[0].category_id)?.name}
                  currency={currency}
                />
              </Reveal>
              <div className="divide-y divide-line lg:col-span-5">
                {featured.slice(1).map((item, index) => (
                  <Reveal key={item.id} delay={0.1 + index * 0.08}>
                    <FeaturedSmall
                      item={item}
                      categoryName={categoryMap.get(item.category_id)?.name}
                      currency={currency}
                    />
                  </Reveal>
                ))}
                <Reveal delay={0.26}>
                  <div className="flex items-center gap-4 pt-8">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-forest/15 text-forest">
                      <UtensilsCrossed className="h-4.5 w-4.5" aria-hidden />
                    </span>
                    <p className="text-sm leading-relaxed text-muted">
                      La carta cambia con la temporada.{" "}
                      <Link href="/carta" className="font-semibold text-forest underline decoration-gold underline-offset-4">
                        Consulta platos, ingredientes y disponibilidad.
                      </Link>
                    </p>
                  </div>
                </Reveal>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Chef */}
      <section id="chef" className="scroll-mt-20 overflow-hidden bg-warmwhite py-20 md:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow text-gold-deep">La selección del chef</p>
              <h2 className="display-xl mt-5 text-forest">
                {settings.chef_name || "Mateo Aranda"}
              </h2>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-olive">
                {settings.chef_role || "Chef ejecutivo"}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-7 max-w-xl text-[1.02rem] leading-[1.85] text-[#4d4c45]">
                {settings.chef_bio}
              </p>
            </Reveal>
            {settings.chef_quote && (
              <Reveal delay={0.16}>
                <blockquote className="relative mt-9 max-w-xl border-t border-line pt-8">
                  <Quote className="mb-3 h-6 w-6 text-gold" aria-hidden />
                  <p className="font-display text-[1.8rem] leading-[1.3] text-forest md:text-[2.25rem]">
                    “{settings.chef_quote}”
                  </p>
                  <footer className="mt-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                    <span className="h-px w-7 bg-gold" aria-hidden />
                    {settings.chef_name}
                  </footer>
                </blockquote>
              </Reveal>
            )}
            <Reveal delay={0.2}>
              <Link href="/carta" className="link-line mt-9 text-forest">
                Ver su selección en la carta
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>

          <Reveal className="relative lg:col-span-5 lg:col-start-8" delay={0.08}>
            <div className="absolute -inset-3 translate-x-4 translate-y-4 border border-gold/50 md:-inset-4" aria-hidden />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-cream-dark shadow-soft">
              <Image
                src={settings.chef_image_url || "/images/chef.jpg"}
                alt={`${settings.chef_name || "Nuestro chef"} trabajando en cocina`}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/50 via-transparent to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 border-t border-cream/25 pt-4 text-cream">
                <span className="font-display text-xl leading-tight">{settings.chef_name}</span>
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-cream/70">
                  Casa Umbría
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Galería */}
      <section id="galeria" className="scroll-mt-20 bg-forest-deep py-20 text-cream md:py-28">
        <div className="container-x">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <Reveal className="md:col-span-7">
              <p className="eyebrow text-gold">Un paseo por la casa</p>
              <h2 className="display-xl mt-5 text-cream">Luz, madera y fuego.</h2>
            </Reveal>
            <Reveal className="md:col-span-4 md:col-start-9" delay={0.1}>
              <p className="text-[0.95rem] leading-relaxed text-cream/65">
                Instantáneas de un servicio cualquiera: la terraza al caer la tarde, la
                cocina encendida y la mesa que se alarga.
              </p>
            </Reveal>
          </div>
          <GalleryGrid />
        </div>
      </section>

      {/* Ambiente */}
      <section id="ambiente" className="scroll-mt-20 bg-cream py-20 md:py-28">
        <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-14">
          <Reveal className="relative pb-14 pr-10 lg:col-span-6 lg:pb-16">
            <div className="relative aspect-[4/3] w-[88%] overflow-hidden rounded-[2px] bg-cream-dark shadow-card">
              <Image
                src="/images/interior-window.jpg"
                alt="Comedor de Casa Umbría junto a los ventanales"
                fill
                sizes="(min-width: 1024px) 45vw, 85vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-0 right-0 aspect-[4/3] w-[52%] overflow-hidden rounded-[2px] border-[6px] border-cream bg-cream-dark shadow-lift">
              <Image
                src="/images/interior-terrace.jpg"
                alt="Terraza de Casa Umbría con vistas"
                fill
                sizes="(min-width: 1024px) 26vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal>
              <p className="eyebrow text-gold-deep">El espacio</p>
              <h2 className="display-xl mt-5 text-forest">
                Cuatro ambientes, una misma calma.
              </h2>
              <p className="mt-6 text-[1.02rem] leading-[1.85] text-[#4d4c45]">
                Elija dónde quiere sentarse: junto al ventanal del jardín, en el mirador
                acristalado, bajo la pérgola de la terraza o en nuestro salón reservado.
                Cada rincón tiene su propio carácter y todos comparten la misma mesa.
              </p>
            </Reveal>

            <div className="mt-9 divide-y divide-line border-y border-line">
              {areas.map((area, index) => (
                <Reveal key={area.id} delay={0.06 * index}>
                  <div className="grid grid-cols-[2.2rem_1fr] gap-3 py-5">
                    <span className="pt-1 font-display text-sm text-gold-deep">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-[1.55rem] leading-tight text-forest">
                          {area.name}
                        </h3>
                        <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-olive">
                          {area.features.slice(0, 2).map((f) => FEATURE_LABELS[f] || f).join(" · ")}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{area.description}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15}>
              <Link href="/reservar" className="btn btn-forest mt-9">
                Elegir mi mesa en el plano
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Visita: ubicación y horarios */}
      <section id="visita" className="scroll-mt-20 bg-warmwhite py-20 md:py-28">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <Reveal>
                <p className="eyebrow text-gold-deep">Visita</p>
                <h2 className="display-xl mt-5 max-w-[14ch] text-forest">
                  Le esperamos en el centro de {settings.city || "Madrid"}.
                </h2>
                <p className="mt-6 max-w-lg text-[1.02rem] leading-[1.85] text-[#4d4c45]">
                  A pocos minutos de la Puerta de Alcalá, en una casa de paredes gruesas y
                  luz tamizada. Si viene en metro, la estación de Banco de España queda a
                  cinco minutos a pie.
                </p>
              </Reveal>

              <Reveal delay={0.1} className="mt-8">
                <ul className="space-y-4 text-[0.95rem]">
                  <li className="flex gap-3">
                    <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-deep" aria-hidden />
                    <span className="text-[#3d3c36]">
                      {[settings.address_line, `${settings.postal_code || ""} ${settings.city || ""}`.trim(), settings.country]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </li>
                  {settings.phone && (
                    <li className="flex gap-3">
                      <Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-deep" aria-hidden />
                      <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="text-[#3d3c36] transition-colors hover:text-forest">
                        {settings.phone}
                      </a>
                    </li>
                  )}
                  {settings.email && (
                    <li className="flex gap-3">
                      <Mail className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-deep" aria-hidden />
                      <a href={`mailto:${settings.email}`} className="text-[#3d3c36] transition-colors hover:text-forest">
                        {settings.email}
                      </a>
                    </li>
                  )}
                </ul>
                {settings.maps_url && (
                  <a
                    href={settings.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-forest mt-8"
                  >
                    Abrir en Google Maps
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                )}
              </Reveal>

              <Reveal delay={0.16} className="mt-10">
                <MapIllustration name={settings.name} city={settings.city} />
              </Reveal>
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <Reveal className="lg:sticky lg:top-28">
                <div className="rounded-[3px] border border-line bg-cream/70 p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
                    <div>
                      <p className="eyebrow text-gold-deep">Horarios</p>
                      <h2 className="mt-2 font-display text-[2.2rem] leading-none text-forest">
                        Nuestras horas
                      </h2>
                    </div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/12 bg-warmwhite text-forest">
                      <Clock className="h-5 w-5" aria-hidden />
                    </span>
                  </div>

                  <dl className="divide-y divide-line">
                    {weekly.map(({ day, periods: dayPeriods }) => {
                      const isToday = day === today.dayOfWeek;
                      return (
                        <div
                          key={day}
                          className={`flex items-start justify-between gap-5 py-3.5 ${isToday ? "pl-3 -mx-3 bg-warmwhite/80" : ""}`}
                        >
                          <dt className="flex items-center gap-2 text-sm font-medium text-forest">
                            {isToday && <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />}
                            {DAY_NAMES[day]}
                            {isToday && <span className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">Hoy</span>}
                          </dt>
                          <dd className="text-right text-sm tabular-nums text-[#4d4c45]">
                            {dayPeriods.length === 0 ? (
                              <span className="text-muted/70">Cerrado</span>
                            ) : (
                              dayPeriods.map((p) => (
                                <span key={p.id} className="block">
                                  {formatTimeRange(p.open_time, p.close_time)}
                                  <span className="ml-2 hidden text-[0.68rem] uppercase tracking-[0.12em] text-muted sm:inline">
                                    {p.label}
                                  </span>
                                </span>
                              ))
                            )}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>

                  {settings.cancellation_policy && (
                    <p className="mt-6 border-t border-line pt-5 text-xs leading-relaxed text-muted">
                      {settings.cancellation_policy}
                    </p>
                  )}

                  <Link href="/reservar" className="btn btn-forest mt-6 w-full">
                    Reservar una mesa
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Contacto / CTA final */}
      <section id="contacto" className="relative scroll-mt-20 overflow-hidden py-24 text-cream md:py-32">
        <Image
          src="/images/interior-guests.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
          aria-hidden
        />
        <div className="absolute inset-0 bg-forest-deep/86" />
        <div className="container-x relative z-10 grid gap-12 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow text-gold">Hablemos</p>
            <h2 className="display-xl mt-5 text-cream">Su mesa le espera.</h2>
            <p className="mt-6 max-w-xl text-[1.02rem] leading-relaxed text-cream/75">
              Reserve online en menos de un minuto y elija exactamente dónde quiere
              sentarse. Si prefiere que le ayudemos, llámenos o escríbanos: nos encanta
              preparar cada visita con calma.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/reservar" className="btn btn-gold btn-lg">
                Reservar una mesa
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              {settings.phone && (
                <a
                  href={`tel:${settings.phone.replace(/\s/g, "")}`}
                  className="btn btn-outline-cream btn-lg"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  {settings.phone}
                </a>
              )}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
            <div className="space-y-6 border-l border-cream/20 pl-6 text-sm">
              {settings.email && (
                <div>
                  <p className="eyebrow text-gold">Email</p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1.5 block text-cream/85 transition-colors hover:text-cream"
                  >
                    {settings.email}
                  </a>
                </div>
              )}
              {settings.whatsapp && (
                <div>
                  <p className="eyebrow text-gold">WhatsApp</p>
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 block text-cream/85 transition-colors hover:text-cream"
                  >
                    {settings.phone || settings.whatsapp}
                  </a>
                </div>
              )}
              {settings.instagram_url && instagramHandle && (
                <div>
                  <p className="eyebrow text-gold">Instagram</p>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-2 text-cream/85 transition-colors hover:text-cream"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    {instagramHandle}
                  </a>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function toRoman(year: number) {
  const map: [number, string][] = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let n = Math.max(1, Math.floor(year));
  let out = "";
  for (const [value, symbol] of map) {
    while (n >= value) {
      out += symbol;
      n -= value;
    }
  }
  return out;
}

function FeaturedLarge({
  item,
  categoryName,
  currency,
}: {
  item: Awaited<ReturnType<typeof getSiteData>>["items"][number];
  categoryName?: string;
  currency: string;
}) {
  return (
    <Link href={`/carta?plato=${item.slug}`} className="group block">
      <div className="relative aspect-[5/4] overflow-hidden rounded-[2px] bg-cream-dark">
        {item.image_url && (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
          />
        )}
        <span className="absolute left-5 top-5 flex flex-wrap gap-2">
          {item.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-cream/25 bg-forest-deep/70 px-3 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-cream backdrop-blur-sm"
            >
              {TAG_LABELS[tag]}
            </span>
          ))}
        </span>
      </div>
      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
            {categoryName || "Carta"}
          </p>
          <h3 className="mt-2 font-display text-[2.1rem] leading-[1.05] text-forest md:text-[2.6rem]">
            {item.name}
          </h3>
        </div>
        <span className="shrink-0 pt-6 font-display text-[1.6rem] leading-none text-forest">
          {formatPrice(item.price_cents, currency)}
        </span>
      </div>
      <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted">
        {item.description}
      </p>
      <span className="link-line mt-5 text-forest">
        Ver el plato
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  );
}

function FeaturedSmall({
  item,
  categoryName,
  currency,
}: {
  item: Awaited<ReturnType<typeof getSiteData>>["items"][number];
  categoryName?: string;
  currency: string;
}) {
  return (
    <Link href={`/carta?plato=${item.slug}`} className="group flex gap-5 py-6 first:pt-1">
      <div className="relative aspect-square w-[118px] shrink-0 overflow-hidden rounded-[2px] bg-cream-dark sm:w-[150px]">
        {item.image_url && (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            sizes="150px"
            className="object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
            {categoryName || "Carta"}
          </p>
          <span className="shrink-0 font-display text-[1.2rem] leading-none text-forest">
            {formatPrice(item.price_cents, currency)}
          </span>
        </div>
        <h3 className="mt-2 font-display text-[1.4rem] leading-[1.12] text-forest transition-colors group-hover:text-forest-soft">
          {item.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-[0.86rem] leading-relaxed text-muted">
          {item.description}
        </p>
        {item.tags.length > 0 && (
          <p className="mt-2.5 text-[0.65rem] font-semibold uppercase tracking-[0.13em] text-olive">
            {item.tags.map((tag) => TAG_LABELS[tag]).join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}
