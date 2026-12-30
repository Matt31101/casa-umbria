import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  Quote,
} from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { Reveal } from "@/components/home/Reveal";
import { GalleryGrid } from "@/components/home/GalleryGrid";
import { HomeMenu } from "@/components/home/HomeMenu";
import { MetricsBand } from "@/components/home/MetricsBand";
import { BookingWizard } from "@/components/booking/BookingWizard";
import SpotlightCard from "@/components/reactbits/SpotlightCard/SpotlightCard";
import BlurText from "@/components/reactbits/BlurText/BlurText";
import RippleGrid from "@/components/reactbits/RippleGrid/RippleGrid";
import { FxButton } from "@/components/ui/FxButton";
import { MapIllustration } from "@/components/site/MapIllustration";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import { getTodayPeriods, getWeeklyHours, type SiteData } from "@/lib/data/public";
import { DAY_NAMES, FEATURE_LABELS } from "@/lib/constants";
import { formatTimeRange } from "@/lib/utils";

interface HomeContentProps {
  data: SiteData;
  siteUrl?: string;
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

const AREA_IMAGES = [
  { src: "/images/interior-warm.jpg", alt: "Salón principal de Casa Umbría con mesas de madera y luz cálida" },
  { src: "/images/interior-window.jpg", alt: "Mirador acristalado de Casa Umbría junto a los ventanales" },
  { src: "/images/interior-terrace.jpg", alt: "Terraza de Casa Umbría al atardecer" },
  { src: "/images/interior-guests.jpg", alt: "Comensales compartiendo una comida en el salón reservado" },
];

function SectionBar({
  index,
  label,
  aside,
}: {
  index: string;
  label: string;
  aside?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#efe7db]/10 pb-4">
      <span className="whitespace-nowrap text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/45">
        {index} — {label}
      </span>
      {aside && (
        <span className="hidden text-right text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/38 sm:block">
          {aside}
        </span>
      )}
    </div>
  );
}

export function HomeContent({ data, siteUrl: siteUrlProp }: HomeContentProps) {
  const { settings, periods, areas, categories, items } = data;
  const today = getTodayPeriods(periods, settings.timezone);
  const weekly = getWeeklyHours(periods);

  const storyParagraphs = (settings.story_body || "")
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const activeSections = categories.filter(
    (category) =>
      category.is_active !== false && items.some((item) => item.category_id === category.id),
  ).length;

  const chefName = settings.chef_name || "Mateo Aranda";
  const currentYear = new Date().getFullYear();

  const siteUrl = siteUrlProp || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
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
    openingHoursSpecification: periods.map((period) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAYS[period.day_of_week],
      opens: period.open_time.slice(0, 5),
      closes: period.close_time.slice(0, 5),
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
  const fullAddress = [
    settings.address_line,
    `${settings.postal_code || ""} ${settings.city || ""}`.trim(),
    settings.country,
  ]
    .filter(Boolean)
    .join(", ");
  const shortAddress = [settings.address_line, settings.city].filter(Boolean).join(", ");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bg-[#0e0c0a] text-[#efe7db]">
        <Hero settings={settings} todayPeriods={today.periods} />

        {/* 01 — Reserva (primero en la página) */}
        <section id="reserva" className="relative scroll-mt-[72px] md:scroll-mt-[84px] bg-[#0e0c0a]">
          <div className="relative overflow-hidden bg-[#d9472b] text-[#0e0c0a]">
            <div className="pointer-events-none absolute inset-0 opacity-80" aria-hidden>
              <RippleGrid
                color="#5c1609"
                variant="lines"
                cellSize={38}
                lineWidth={1}
                glow={0.5}
                rippleStrength={0.8}
                rippleSpeed={0.78}
                rippleSize={1.2}
                autoRipple="none"
                mouseInteraction
                clickRipple
                intro
                fade={0.92}
                opacity={0.68}
              />
            </div>
            <div
              className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full border border-[#0e0c0a]/15"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -right-6 -top-16 h-[260px] w-[260px] rounded-full border border-[#0e0c0a]/15"
              aria-hidden
            />
            <div className="container-x relative z-10 pb-10 pt-11 md:pb-12 md:pt-14">
              <div className="flex items-center justify-between gap-4 border-b border-[#0e0c0a]/25 pb-4 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#0e0c0a]/75">
                <span className="whitespace-nowrap">01 — Reserva</span>
                <span className="hidden text-right sm:block">Elija día, pase y mesa</span>
              </div>
              <div className="mt-8 grid items-end gap-7 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h2 className="font-display text-[clamp(3rem,6.6vw,6.2rem)] font-normal leading-[0.9] tracking-[-0.05em] text-[#0e0c0a]">
                    Reserve su mesa<span className="text-[#fff6ee]">.</span>
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="max-w-md text-[0.96rem] leading-[1.7] text-[#0e0c0a]/78">
                    Siete pasos y menos de un minuto. Elija el día, el pase y su grupo; después la
                    mesa exacta en el plano real del salón.
                  </p>
                  <p className="mt-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#0e0c0a]/65">
                    Confirmación inmediata · Sin pago online · Sin tarjeta
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="nagi-booking relative bg-[#0e0c0a] text-[#efe7db]">
            <BookingWizard settings={settings} periods={periods} mode="home" />
          </div>
        </section>

        {/* 02 — La carta */}
        <HomeMenu categories={categories} items={items} currency={settings.currency || "EUR"} />

        {/* Métricas · cifras de la casa */}
        <MetricsBand
          seats={settings.room_capacity}
          spaces={areas.length}
          dishes={items.length}
          sections={activeSections}
        />

        {/* 03 — La casa */}
        <section
          id="historia"
          className="scroll-mt-[72px] md:scroll-mt-[84px] border-t border-[#efe7db]/10 bg-[#0e0c0a] py-20 text-[#efe7db] md:py-28"
        >
          <div className="container-x">
            <Reveal y={12}>
              <SectionBar
                index="03"
                label="La casa"
                aside={shortAddress || `Casa Umbría · ${currentYear}`}
              />
            </Reveal>

            <Reveal>
              <h2 className="mt-12 max-w-[22ch] font-display text-[clamp(2.7rem,5.8vw,5.8rem)] font-normal leading-[1.02] tracking-[-0.045em]">
                <span className="block text-[#efe7db]">
                  {settings.story_title || "Nacimos para cocinar despacio."}
                </span>
                <span className="mt-1 block text-[#efe7db]/38">{settings.tagline}</span>
              </h2>
            </Reveal>

            <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
              <Reveal className="grid grid-cols-1 gap-5 sm:grid-cols-12 lg:col-span-7">
                <figure className="sm:col-span-7">
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#17130f]">
                    <Image
                      src="/images/story.jpg"
                      alt="Manos picando hierbas frescas sobre una tabla de madera"
                      fill
                      sizes="(min-width: 1024px) 34vw, (min-width: 640px) 55vw, 100vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/45 via-transparent to-transparent" />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-[0.7rem] text-[#efe7db]/50">
                    <span>La cocina, cada mañana</span>
                    <span>Casa Umbría</span>
                  </figcaption>
                </figure>
                <figure className="sm:col-span-5 sm:pt-24">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#17130f] sm:aspect-[4/5]">
                    <Image
                      src="/images/market.jpg"
                      alt="Pescado fresco del día sobre hielo"
                      fill
                      sizes="(min-width: 1024px) 24vw, (min-width: 640px) 38vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-[0.7rem] text-[#efe7db]/50">
                    <span>Producto de mercado</span>
                    <span>Temporada</span>
                  </figcaption>
                </figure>
              </Reveal>

              <div className="lg:col-span-4 lg:col-start-9 lg:pt-10">
                <Reveal delay={0.08}>
                  <div className="space-y-5 text-[0.95rem] leading-[1.85] text-[#efe7db]/62">
                    {storyParagraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                    ))}
                  </div>
                </Reveal>
                {settings.philosophy && (
                  <Reveal delay={0.14}>
                    <blockquote className="mt-8 border-l-2 border-[#d9472b] pl-5">
                      <p className="font-display text-[1.42rem] leading-[1.4] text-[#efe7db]">
                        {settings.philosophy}
                      </p>
                    </blockquote>
                  </Reveal>
                )}
                <Reveal delay={0.2}>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <FxButton
                      href="#reserva"
                      magnetPadding={16}
                      magnetStrength={16}
                      className="bg-[#d9472b] px-5 py-3 text-[#fff7ef] hover:bg-[#c13e25]"
                    >
                      Reservar una mesa
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden
                      />
                    </FxButton>
                    <Link
                      href="/carta"
                      className="group inline-flex items-center gap-2 border-b border-[#efe7db]/35 pb-1 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db] transition-colors hover:border-[#d9472b] hover:text-[#e2684d]"
                    >
                      La carta completa
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden
                      />
                    </Link>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* 04 — El chef */}
        <section
          id="chef"
          className="relative scroll-mt-[72px] md:scroll-mt-[84px] overflow-hidden border-t border-[#efe7db]/10 bg-[#0e0c0a] text-[#efe7db]"
        >
          <div className="grid lg:grid-cols-12">
            <div className="relative min-h-[360px] sm:min-h-[460px] lg:col-span-5 lg:min-h-[680px]">
              <Image
                src={settings.chef_image_url || "/images/chef.jpg"}
                alt={`${chefName} trabajando en cocina`}
                fill
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a] via-[#0e0c0a]/10 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0e0c0a]" />
            </div>
            <div className="flex flex-col justify-center px-5 py-14 sm:px-10 md:px-14 lg:col-span-7 lg:py-24 lg:pl-14 lg:pr-[max(2.5rem,calc((100vw-1440px)/2+3.75rem))]">
              <Reveal y={12}>
                <SectionBar
                  index="04"
                  label="El chef"
                  aside={settings.chef_role || "Chef ejecutivo"}
                />
              </Reveal>

              <Reveal>
                <blockquote className="mt-9">
                  <Quote className="h-6 w-6 text-[#d9472b]" aria-hidden />
                  <p className="mt-5 max-w-[18ch] font-display text-[clamp(2.3rem,4.4vw,4.3rem)] font-normal leading-[1.06] tracking-[-0.035em] text-[#efe7db]">
                    “{settings.chef_quote || "La técnica sirve para no olvidar el sabor de casa."}”
                  </p>
                  <footer className="mt-8 flex items-center gap-3 text-[0.66rem] font-medium tracking-[0.04em] text-[#efe7db]/55">
                    <span className="h-px w-8 bg-[#efe7db]/35" aria-hidden />
                    {chefName}, chef
                  </footer>
                </blockquote>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="mt-8 max-w-xl text-[0.95rem] leading-[1.85] text-[#efe7db]/55">
                  {settings.chef_bio}
                </p>
              </Reveal>

              <Reveal delay={0.16}>
                <Link
                  href="/carta"
                  className="mt-8 inline-flex items-center gap-2 self-start border-b border-[#efe7db]/35 pb-1 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db] transition-colors hover:border-[#d9472b] hover:text-[#e2684d]"
                >
                  Ver su selección en la carta
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 05 — Los espacios */}
        <section
          id="ambiente"
          className="scroll-mt-[72px] md:scroll-mt-[84px] border-t border-[#efe7db]/10 bg-[#0e0c0a] py-20 text-[#efe7db] md:py-28"
        >
          <div className="container-x">
            <Reveal y={12}>
              <SectionBar
                index="05"
                label="Los espacios"
                aside="Salón · Mirador · Terraza · Reservado"
              />
            </Reveal>

            <div className="mt-12 grid items-end gap-8 lg:grid-cols-12">
              <Reveal className="lg:col-span-7">
                <h2 className="font-display text-[clamp(2.7rem,5.8vw,5.8rem)] font-normal leading-[0.98] tracking-[-0.045em]">
                  <span className="block text-[#efe7db]">Cuatro ambientes,</span>
                  <span className="block text-[#efe7db]/38">una misma calma.</span>
                </h2>
              </Reveal>
              <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.08}>
                <p className="text-[0.95rem] leading-[1.8] text-[#efe7db]/60">
                  Elija dónde quiere sentarse: junto al ventanal del jardín, en el mirador
                  acristalado, bajo la pérgola de la terraza o en nuestro salón reservado. Cada
                  rincón tiene su propio carácter y todos comparten la misma mesa.
                </p>
                <p className="mt-4 text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-[#e2684d]">
                  Una mesa, cuatro formas de vivirla
                </p>
              </Reveal>
            </div>

            <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {areas.map((area, index) => {
                const image = AREA_IMAGES[index % AREA_IMAGES.length];
                return (
                  <Reveal key={area.id} delay={0.05 * index}>
                    <SpotlightCard
                      className="group !rounded-none !border !border-[#efe7db]/10 !bg-[#100d0b] !p-0 !shadow-none"
                      spotlightColor="#e2684d"
                      intensity={0.3}
                      spotlightSize={360}
                      softness={0.72}
                      borderGlow={0.75}
                      proximity={120}
                      smoothing={0.35}
                    >
                      <article>
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#17130f]">
                        <Image
                          src={image.src}
                          alt={image.alt}
                          fill
                          sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 100vw"
                          className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        />
                        <span className="absolute left-3 top-3 bg-[#0e0c0a]/70 px-2.5 py-1 font-display text-[0.72rem] text-[#efe7db] backdrop-blur-sm">
                          0{index + 1}
                        </span>
                      </div>
                        <div className="px-5 pb-6 pt-5">
                          <div className="flex items-baseline justify-between gap-3 border-b border-[#efe7db]/15 pb-3">
                            <h3 className="font-sans text-[1.15rem] font-medium tracking-[-0.01em] text-[#efe7db]">
                              {area.name}
                            </h3>
                            <span className="shrink-0 text-[0.56rem] font-semibold uppercase tracking-[0.16em] text-[#efe7db]/40">
                              {area.features[0] ? FEATURE_LABELS[area.features[0]] || area.features[0] : "Casa"}
                            </span>
                          </div>
                          <p className="mt-3 text-[0.86rem] leading-[1.7] text-[#a39a8d]">
                            {area.description}
                          </p>
                          {area.features.length > 1 && (
                            <p className="mt-3 text-[0.56rem] font-semibold uppercase tracking-[0.16em] text-[#e2684d]/85">
                              {area.features
                                .slice(0, 3)
                                .map((feature) => FEATURE_LABELS[feature] || feature)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                      </article>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={0.12}>
              <div className="mt-12 flex justify-center">
                <FxButton
                  href="#reserva"
                  magnetPadding={20}
                  magnetStrength={18}
                  className="bg-[#efe7db] px-6 py-3.5 text-[#0e0c0a] hover:bg-[#d9472b] hover:text-[#fff7ef]"
                >
                  Elegir mi mesa en el plano
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden
                  />
                </FxButton>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 06 — La galería */}
        <section
          id="galeria"
          className="scroll-mt-[72px] md:scroll-mt-[84px] border-t border-[#efe7db]/10 bg-[#0e0c0a] py-20 text-[#efe7db] md:py-28"
        >
          <div className="container-x">
            <Reveal y={12}>
              <SectionBar index="06" label="La galería" aside="Un paseo por la casa" />
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-12 md:items-end">
              <Reveal className="md:col-span-7">
                <h2 className="font-display text-[clamp(2.7rem,5.8vw,5.8rem)] font-normal leading-[0.98] tracking-[-0.045em]">
                  <span className="block text-[#efe7db]">Luz, madera</span>
                  <span className="block text-[#efe7db]/38">y fuego.</span>
                </h2>
              </Reveal>
              <Reveal className="md:col-span-4 md:col-start-9" delay={0.08}>
                <p className="text-[0.93rem] leading-[1.8] text-[#efe7db]/58">
                  Instantáneas de un servicio cualquiera: la terraza al caer la tarde, la cocina
                  encendida y la mesa que se alarga.
                </p>
              </Reveal>
            </div>
            <GalleryGrid />
          </div>
        </section>

        {/* 07 — Visita */}
        <section
          id="visita"
          className="scroll-mt-[72px] md:scroll-mt-[84px] border-t border-[#efe7db]/10 bg-[#0e0c0a] py-20 text-[#efe7db] md:py-28"
        >
          <div className="container-x">
            <Reveal y={12}>
              <SectionBar
                index="07"
                label="Visita"
                aside={shortAddress || `Centro de ${settings.city || "Madrid"}`}
              />
            </Reveal>

            <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <Reveal>
                  <h2 className="max-w-[14ch] font-display text-[clamp(2.7rem,5.2vw,5rem)] font-normal leading-[1.02] tracking-[-0.045em]">
                    <span className="text-[#efe7db]">Le esperamos en el centro de</span>{" "}
                    <span className="text-[#efe7db]/38">{settings.city || "Madrid"}.</span>
                  </h2>
                  <p className="mt-6 max-w-lg text-[0.96rem] leading-[1.85] text-[#efe7db]/60">
                    A pocos minutos de la Puerta de Alcalá, en una casa de paredes gruesas y luz
                    tamizada. Si viene en metro, la estación de Banco de España queda a cinco
                    minutos a pie.
                  </p>
                </Reveal>

                <Reveal delay={0.08} className="mt-8">
                  <ul className="space-y-4 text-[0.93rem]">
                    {fullAddress && (
                      <li className="flex gap-3">
                        <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#e2684d]" aria-hidden />
                        <span className="text-[#efe7db]/80">{fullAddress}</span>
                      </li>
                    )}
                    {settings.phone && (
                      <li className="flex gap-3">
                        <Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#e2684d]" aria-hidden />
                        <a
                          href={`tel:${settings.phone.replace(/\s/g, "")}`}
                          className="text-[#efe7db]/80 transition-colors hover:text-[#efe7db]"
                        >
                          {settings.phone}
                        </a>
                      </li>
                    )}
                    {settings.email && (
                      <li className="flex gap-3">
                        <Mail className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#e2684d]" aria-hidden />
                        <a
                          href={`mailto:${settings.email}`}
                          className="text-[#efe7db]/80 transition-colors hover:text-[#efe7db]"
                        >
                          {settings.email}
                        </a>
                      </li>
                    )}
                  </ul>
                  {settings.maps_url && (
                    <div className="mt-8">
                      <FxButton
                        href={settings.maps_url}
                        external
                        magnetPadding={16}
                        magnetStrength={16}
                        className="border border-[#efe7db]/30 px-5 py-3 text-[#efe7db] hover:border-[#d9472b] hover:bg-[#d9472b] hover:text-[#fff7ef]"
                      >
                        Abrir en Google Maps
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden
                        />
                      </FxButton>
                    </div>
                  )}
                </Reveal>

                <Reveal delay={0.14} className="mt-10">
                  <div className="overflow-hidden">
                    <MapIllustration name={settings.name} city={settings.city} tone="dark" />
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-5 lg:col-start-8">
                <Reveal>
                  <div className="flex items-end justify-between gap-4 border-b border-[#efe7db]/10 pb-5">
                    <div>
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
                        Horarios
                      </p>
                      <h2 className="mt-2 font-display text-[2.35rem] leading-none tracking-[-0.035em] text-[#efe7db]">
                        Nuestras horas
                      </h2>
                    </div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#efe7db]/20 text-[#efe7db]">
                      <Clock className="h-4.5 w-4.5" aria-hidden />
                    </span>
                  </div>

                  <dl className="divide-y divide-[#efe7db]/10 border-b border-[#efe7db]/10">
                    {weekly.map(({ day, periods: dayPeriods }) => {
                      const isToday = day === today.dayOfWeek;
                      return (
                        <div
                          key={day}
                          className={`flex items-start justify-between gap-5 py-3.5 text-sm ${
                            isToday
                              ? "-mx-4 bg-[#d9472b] px-4 text-[#0e0c0a]"
                              : "text-[#efe7db]"
                          }`}
                        >
                          <dt className="flex items-center gap-2 font-medium">
                            {DAY_NAMES[day]}
                            {isToday && (
                              <span className="text-[0.56rem] font-semibold uppercase tracking-[0.16em]">
                                Hoy
                              </span>
                            )}
                          </dt>
                          <dd
                            className={`text-right text-sm tabular-nums ${
                              isToday ? "text-[#0e0c0a]/80" : "text-[#efe7db]/60"
                            }`}
                          >
                            {dayPeriods.length === 0 ? (
                              <span className={isToday ? "text-[#0e0c0a]/65" : "text-[#efe7db]/35"}>
                                Cerrado
                              </span>
                            ) : (
                              dayPeriods.map((period) => (
                                <span key={period.id} className="block">
                                  {formatTimeRange(period.open_time, period.close_time)}
                                  <span
                                    className={`ml-2 hidden text-[0.6rem] uppercase tracking-[0.12em] sm:inline ${
                                      isToday ? "text-[#0e0c0a]/60" : "text-[#efe7db]/35"
                                    }`}
                                  >
                                    {period.label}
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
                    <p className="mt-5 text-xs leading-relaxed text-[#efe7db]/45">
                      {settings.cancellation_policy}
                    </p>
                  )}

                  <div className="mt-6">
                    <FxButton
                      href="#reserva"
                      fullWidth
                      magnetPadding={18}
                      magnetStrength={18}
                      className="bg-[#d9472b] px-6 py-4 text-[#fff7ef] hover:bg-[#c13e25]"
                    >
                      Reservar una mesa
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden
                      />
                    </FxButton>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* 08 — Hablemos */}
        <section
          id="contacto"
          className="relative scroll-mt-[72px] md:scroll-mt-[84px] overflow-hidden border-t border-[#efe7db]/10 bg-[#0e0c0a] py-20 text-[#efe7db] md:py-28"
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <RippleGrid
              color="#e2684d"
              variant="cross"
              cellSize={46}
              lineWidth={1}
              glow={0.5}
              rippleStrength={0.75}
              rippleSpeed={0.8}
              rippleSize={1.15}
              autoRipple="none"
              mouseInteraction
              clickRipple
              intro
              fade={0.92}
              opacity={0.42}
            />
          </div>
          <div
            className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full border border-[#efe7db]/[0.06]"
            aria-hidden
          />
          <div className="container-x relative z-10">
            <Reveal y={12}>
              <SectionBar
                index="08"
                label="Hablemos"
                aside="Reservas · Celebraciones · Grupos"
              />
            </Reveal>

            <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-end">
              <Reveal className="lg:col-span-7">
                <h2 className="font-display text-[clamp(3.4rem,7.4vw,7.4rem)] font-normal leading-[0.88] tracking-[-0.05em]">
                  <span className="block text-[#efe7db]">Su mesa</span>
                  <span className="block text-[#efe7db]/38">le espera.</span>
                </h2>
                <BlurText
                  text="Reserve online en menos de un minuto y elija exactamente dónde quiere sentarse. Si prefiere que le ayudemos, llámenos o escríbanos: nos encanta preparar cada visita con calma."
                  animateBy="words"
                  direction="top"
                  delay={32}
                  stepDuration={0.24}
                  blur={6}
                  distance={12}
                  effect="blur"
                  trigger="view"
                  className="mt-7 max-w-xl text-[0.96rem] leading-[1.85] text-[#efe7db]/60"
                />
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <FxButton
                    href="#reserva"
                    magnetPadding={22}
                    magnetStrength={20}
                    className="bg-[#d9472b] px-6 py-4 text-[#fff7ef] hover:bg-[#c13e25]"
                  >
                    Reservar una mesa
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden
                    />
                  </FxButton>
                  {settings.phone && (
                    <a
                      href={`tel:${settings.phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-2 border border-[#efe7db]/30 px-6 py-4 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db] transition-colors hover:border-[#efe7db] hover:bg-[#efe7db]/5"
                    >
                      <Phone className="h-4 w-4" aria-hidden />
                      {settings.phone}
                    </a>
                  )}
                </div>
              </Reveal>

              <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
                <div className="space-y-6 border-l border-[#efe7db]/15 pl-6 text-sm">
                  {settings.email && (
                    <div>
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
                        Email
                      </p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-1.5 block text-[#efe7db]/85 transition-colors hover:text-[#efe7db]"
                      >
                        {settings.email}
                      </a>
                    </div>
                  )}
                  {settings.whatsapp && (
                    <div>
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
                        WhatsApp
                      </p>
                      <a
                        href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 block text-[#efe7db]/85 transition-colors hover:text-[#efe7db]"
                      >
                        {settings.phone || settings.whatsapp}
                      </a>
                    </div>
                  )}
                  {settings.instagram_url && instagramHandle && (
                    <div>
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
                        Instagram
                      </p>
                      <a
                        href={settings.instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-2 text-[#efe7db]/85 transition-colors hover:text-[#efe7db]"
                      >
                        <InstagramIcon className="h-4 w-4" />
                        {instagramHandle}
                      </a>
                    </div>
                  )}
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
