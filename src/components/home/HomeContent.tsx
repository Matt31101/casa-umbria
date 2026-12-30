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
import { Hero, type HeroDish } from "@/components/home/Hero";
import { Reveal } from "@/components/home/Reveal";
import { GalleryGrid } from "@/components/home/GalleryGrid";
import { MapIllustration } from "@/components/site/MapIllustration";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import { getTodayPeriods, getWeeklyHours, type SiteData } from "@/lib/data/public";
import { DAY_NAMES, FEATURE_LABELS, TAG_LABELS } from "@/lib/constants";
import { formatPrice, formatTimeRange } from "@/lib/utils";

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

const CHAPTERS = [
  {
    numeral: "I",
    number: "01",
    title: "El fuego",
    image: "/images/fire.jpg",
    alt: "Chef cocinando con fuego vivo en la cocina de Casa Umbría",
    text: "Brasa de encina, hierro y paciencia. El fuego no tapa el producto: lo subraya, lo vuelve más hondo y le da ese punto que no se aprende de memoria.",
  },
  {
    numeral: "II",
    number: "02",
    title: "El mercado",
    image: "/images/market.jpg",
    alt: "Pescado fresco del día sobre hielo",
    text: "Lonja y huerta escriben la carta cada mañana. Si una pieza no está a la altura, no entra en cocina; si está en su mejor momento, se queda el tiempo justo.",
  },
  {
    numeral: "III",
    number: "03",
    title: "La mesa",
    image: "/images/interior-guests.jpg",
    alt: "Clientes compartiendo una comida en Casa Umbría",
    text: "Salón, mirador, terraza y salón reservado. Cuatro formas de sentarse, una misma intención: que nadie mire el reloj hasta el postre.",
  },
];

export function HomeContent({ data, siteUrl: siteUrlProp }: HomeContentProps) {
  const { settings, periods, areas, categories, items } = data;
  const today = getTodayPeriods(periods, settings.timezone);
  const weekly = getWeeklyHours(periods);
  const currency = settings.currency || "EUR";

  const activeCategoryIds = new Set(
    categories.filter((category) => category.is_active !== false).map((category) => category.id),
  );
  const visibleItems = items.filter((item) => activeCategoryIds.has(item.category_id));
  const featured = [
    ...visibleItems.filter((item) => item.is_featured && item.is_available),
    ...visibleItems.filter((item) => !item.is_featured && item.is_available),
  ].slice(0, 3);

  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const showcasePool = [
    ...visibleItems.filter((item) => item.is_featured && item.is_available && item.image_url),
    ...visibleItems.filter((item) => !item.is_featured && item.is_available && item.image_url),
  ];
  const showcase: HeroDish[] = [];
  const usedCategories = new Set<string>();
  for (const item of showcasePool) {
    if (showcase.length >= 6) break;
    if (usedCategories.has(item.category_id)) continue;
    usedCategories.add(item.category_id);
    showcase.push({
      slug: item.slug,
      name: item.name,
      description: item.description,
      priceText: formatPrice(item.price_cents, currency),
      imageUrl: item.image_url as string,
      categoryName: categoryMap.get(item.category_id)?.name || "Carta",
    });
  }
  for (const item of showcasePool) {
    if (showcase.length >= 6) break;
    if (showcase.some((dish) => dish.slug === item.slug)) continue;
    showcase.push({
      slug: item.slug,
      name: item.name,
      description: item.description,
      priceText: formatPrice(item.price_cents, currency),
      imageUrl: item.image_url as string,
      categoryName: categoryMap.get(item.category_id)?.name || "Carta",
    });
  }

  const storyParagraphs = (settings.story_body || "")
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const activeSeats = settings.room_capacity;
  const currentYear = new Date().getFullYear();

  const chefName = settings.chef_name || "Mateo Aranda";
  const chefNameWords = chefName.trim().split(/\s+/);
  const chefNameLead = chefNameWords.slice(0, -1).join(" ");
  const chefNameTail = chefNameWords.length > 1 ? chefNameWords[chefNameWords.length - 1] : "";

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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bg-[#0d1411] text-[#f2ecdf]">
        <Hero settings={settings} todayPeriods={today.periods} showcase={showcase} />

        {/* Declaración editorial */}
        <section className="relative bg-[#0d1411] pb-16 pt-16 md:pb-24 md:pt-24">
          <div className="container-x">
            <div className="grid gap-10 border-b border-[#f2ecdf]/10 pb-14 md:grid-cols-12 md:items-end md:pb-16">
              <Reveal className="md:col-span-8">
                <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                  <span className="h-px w-8 bg-[#c9a66f]/70" aria-hidden />
                  {settings.name} · {settings.city || "Madrid"}
                </p>
                <p className="mt-6 max-w-[22ch] font-display text-[clamp(2.2rem,4.5vw,4.25rem)] leading-[1.04] tracking-[-0.035em] text-[#f2ecdf]">
                  Una casa de comidas contemporánea donde el producto manda y{" "}
                  <em className="italic text-[#e8dcc4]">el fuego acompaña.</em>
                </p>
              </Reveal>
              <Reveal className="md:col-span-4 md:justify-self-end" delay={0.12}>
                <dl className="grid w-full grid-cols-2 gap-x-8 gap-y-6 md:max-w-[19rem]">
                  <div>
                    <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#c9a66f]">
                      Plazas
                    </dt>
                    <dd className="mt-2 font-display text-[2.8rem] leading-none text-[#f2ecdf]">
                      {activeSeats}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#c9a66f]">
                      Espacios
                    </dt>
                    <dd className="mt-2 font-display text-[2.8rem] leading-none text-[#f2ecdf]">
                      {areas.length}
                    </dd>
                  </div>
                  <div className="col-span-2 border-t border-[#f2ecdf]/10 pt-4">
                    <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#c9a66f]">
                      Cocina
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-[#f2ecdf]/55">
                      Mediterránea de temporada, brasa de encina y obrador propio.
                    </dd>
                  </div>
                </dl>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Historia */}
        <section
          id="historia"
          className="grain relative scroll-mt-24 overflow-hidden bg-[#0b110e] py-20 text-[#f2ecdf] md:py-28 lg:py-32"
        >
          <div
            className="pointer-events-none absolute -right-44 top-10 h-[560px] w-[560px] rounded-full border border-[#f2ecdf]/[0.06]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-20 top-32 h-[380px] w-[380px] rounded-full border border-[#c9a66f]/[0.12]"
            aria-hidden
          />
          <div className="container-x relative z-10 grid items-center gap-16 lg:grid-cols-12 lg:gap-16">
            <Reveal className="relative lg:col-span-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[30px] bg-[#141d17] ring-1 ring-inset ring-white/[0.06]">
                <Image
                  src="/images/story.jpg"
                  alt="Manos picando hierbas frescas sobre una tabla de madera"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050908]/55 via-transparent to-transparent" />
                <p className="absolute bottom-6 left-6 max-w-[62%] font-display text-[1.15rem] italic leading-snug text-[#f2ecdf]/85">
                  Hierbas del huerto, al momento.
                </p>
              </div>
              <div className="absolute -bottom-8 right-4 hidden w-56 rounded-[22px] bg-[#eee7d9] p-5 text-[#111813] shadow-[0_28px_70px_-28px_rgba(0,0,0,0.9)] sm:block lg:-right-9">
                <p className="font-display text-[2.55rem] leading-none tracking-[-0.03em]">
                  {toRoman(currentYear)}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#111813]/60">
                  el año en que decidimos cocinar despacio.
                </p>
              </div>
            </Reveal>

            <div className="lg:col-span-6 lg:col-start-7">
              <Reveal>
                <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                  <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                    I.
                  </span>
                  Nuestra historia
                </p>
                <h2 className="mt-5 font-display text-[clamp(2.5rem,4.8vw,4.6rem)] leading-[0.98] tracking-[-0.04em] text-[#f2ecdf]">
                  {settings.story_title || "Nacimos para cocinar despacio."}
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-7 space-y-5 text-[1rem] leading-[1.85] text-[#f2ecdf]/62">
                  {storyParagraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>
              {settings.philosophy && (
                <Reveal delay={0.16}>
                  <blockquote className="mt-9 border-l border-[#c9a66f]/70 pl-6">
                    <p className="font-display text-[1.5rem] italic leading-[1.38] text-[#e8dcc4] md:text-[1.72rem]">
                      {settings.philosophy}
                    </p>
                  </blockquote>
                </Reveal>
              )}
              <Reveal delay={0.2}>
                <Link
                  href="/carta"
                  className="mt-9 inline-flex min-h-[3.1rem] items-center gap-2 rounded-full bg-[#f2ecdf] px-6 text-[0.8rem] font-semibold tracking-[0.02em] text-[#0d1411] transition-colors duration-300 hover:bg-white"
                >
                  Descubrir la carta
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Experiencia */}
        <section
          id="experiencia"
          className="relative scroll-mt-24 overflow-hidden bg-[#0d1411] py-20 text-[#f2ecdf] md:py-28 lg:py-32"
        >
          <div className="container-x relative z-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <Reveal className="lg:col-span-7">
                <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                  <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                    II.
                  </span>
                  La experiencia
                </p>
                <h2 className="mt-5 max-w-[16ch] font-display text-[clamp(2.5rem,4.8vw,4.6rem)] leading-[0.98] tracking-[-0.04em] text-[#f2ecdf]">
                  Tres gestos sencillos, una comida que{" "}
                  <em className="italic text-[#e8dcc4]">se recuerda.</em>
                </h2>
              </Reveal>
              <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
                <p className="text-[0.96rem] leading-[1.8] text-[#f2ecdf]/58">
                  No hay grandes artificios. Hay una buena brasa, producto elegido con criterio
                  y una sala que se toma su tiempo para que cada mesa encuentre su ritmo.
                </p>
              </Reveal>
            </div>

            <div className="mt-14 grid gap-x-7 gap-y-12 md:grid-cols-3 lg:gap-x-9">
              {CHAPTERS.map((chapter, index) => (
                <Reveal key={chapter.number} delay={index * 0.08} className={index === 1 ? "md:mt-10" : undefined}>
                  <article className="group">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-[#141d17] ring-1 ring-inset ring-white/[0.06]">
                      <Image
                        src={chapter.image}
                        alt={chapter.alt}
                        fill
                        sizes="(min-width: 768px) 31vw, 100vw"
                        className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050908]/85 via-[#050908]/10 to-transparent" />
                      <span className="absolute left-5 top-5 flex h-10 min-w-10 items-center justify-center rounded-full border border-[#f2ecdf]/20 bg-[#0d1411]/45 px-3 font-display text-[0.95rem] italic text-[#f2ecdf] backdrop-blur-sm">
                        {chapter.numeral}
                      </span>
                      <h3 className="absolute bottom-6 left-6 right-6 font-display text-[2.15rem] leading-none tracking-[-0.025em] text-[#f2ecdf] md:text-[2.35rem]">
                        {chapter.title}
                      </h3>
                    </div>
                    <p className="mt-5 max-w-[34ch] text-[0.93rem] leading-[1.8] text-[#f2ecdf]/55">
                      {chapter.text}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Platos destacados */}
        <section className="relative overflow-hidden bg-[#eee7d9] py-20 text-[#111813] md:py-28 lg:py-32">
          <div className="container-x">
            <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
              <Reveal className="max-w-2xl">
                <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#8d6b3d]">
                  <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                    III.
                  </span>
                  De la carta
                </p>
                <h2 className="mt-5 font-display text-[clamp(2.5rem,4.8vw,4.6rem)] leading-[0.98] tracking-[-0.04em] text-[#111813]">
                  Platos que cuentan <em className="italic text-[#5f4f3c]">quiénes somos.</em>
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <Link
                  href="/carta"
                  className="inline-flex min-h-[3.1rem] items-center gap-2 rounded-full bg-[#111813] px-6 text-[0.8rem] font-semibold tracking-[0.02em] text-[#f2ecdf] transition-colors duration-300 hover:bg-[#223026]"
                >
                  Ver toda la carta
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
            </div>

            {featured.length > 0 && (
              <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
                <Reveal className="lg:col-span-7">
                  <FeaturedLarge
                    item={featured[0]}
                    categoryName={categoryMap.get(featured[0].category_id)?.name}
                    currency={currency}
                  />
                </Reveal>
                <div className="lg:col-span-5">
                  <div className="divide-y divide-[#111813]/12">
                    {featured.slice(1).map((item, index) => (
                      <Reveal key={item.id} delay={0.1 + index * 0.08}>
                        <FeaturedSmall
                          item={item}
                          categoryName={categoryMap.get(item.category_id)?.name}
                          currency={currency}
                        />
                      </Reveal>
                    ))}
                  </div>
                  <Reveal delay={0.24}>
                    <div className="mt-6 flex items-center gap-4 border-t border-[#111813]/12 pt-7">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#111813]/20 text-[#111813]">
                        <UtensilsCrossed className="h-4.5 w-4.5" aria-hidden />
                      </span>
                      <p className="text-sm leading-relaxed text-[#111813]/58">
                        La carta cambia con la temporada.{" "}
                        <Link
                          href="/carta"
                          className="font-semibold text-[#111813] underline decoration-[#8d6b3d] underline-offset-4"
                        >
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
        <section
          id="chef"
          className="grain relative scroll-mt-24 overflow-hidden bg-[#0d1411] py-20 text-[#f2ecdf] md:py-28 lg:py-32"
        >
          <div
            className="pointer-events-none absolute -left-40 bottom-0 h-[460px] w-[460px] rounded-full border border-[#f2ecdf]/[0.05]"
            aria-hidden
          />
          <div className="container-x relative z-10 grid items-center gap-16 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Reveal>
                <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                  <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                    IV.
                  </span>
                  La selección del chef
                </p>
                <h2 className="mt-5 font-display text-[clamp(2.9rem,5.2vw,5rem)] leading-[0.94] tracking-[-0.045em] text-[#f2ecdf]">
                  {chefNameLead}{" "}
                  <em className="italic text-[#e8dcc4]">{chefNameTail}</em>
                </h2>
                <p className="mt-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                  {settings.chef_role || "Chef ejecutivo"}
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-7 max-w-xl text-[1rem] leading-[1.85] text-[#f2ecdf]/62">
                  {settings.chef_bio}
                </p>
              </Reveal>
              {settings.chef_quote && (
                <Reveal delay={0.16}>
                  <blockquote className="relative mt-9 max-w-xl border-t border-[#f2ecdf]/10 pt-8">
                    <Quote className="mb-4 h-5 w-5 text-[#c9a66f]" aria-hidden />
                    <p className="font-display text-[1.75rem] italic leading-[1.32] text-[#e8dcc4] md:text-[2.1rem]">
                      “{settings.chef_quote}”
                    </p>
                    <footer className="mt-5 flex items-center gap-3 text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-[#f2ecdf]/45">
                      <span className="h-px w-7 bg-[#c9a66f]" aria-hidden />
                      {chefName}
                    </footer>
                  </blockquote>
                </Reveal>
              )}
              <Reveal delay={0.2}>
                <Link
                  href="/carta"
                  className="link-line mt-9 text-[0.8rem] text-[#e8dcc4] hover:text-[#f2ecdf]"
                >
                  Ver su selección en la carta
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
            </div>

            <Reveal className="relative mx-auto w-full max-w-[440px] lg:col-span-5 lg:col-start-8" delay={0.08}>
              <div
                className="pointer-events-none absolute -inset-4 rounded-t-[999px] rounded-b-[36px] border border-[#c9a66f]/25"
                aria-hidden
              />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[30px] bg-[#141d17] ring-1 ring-inset ring-white/[0.06]">
                <Image
                  src={settings.chef_image_url || "/images/chef.jpg"}
                  alt={`${chefName} trabajando en cocina`}
                  fill
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050908]/75 via-transparent to-transparent" />
                <div className="absolute inset-x-7 bottom-7 flex items-end justify-between gap-3 border-t border-[#f2ecdf]/20 pt-4">
                  <span className="font-display text-[1.3rem] leading-tight text-[#f2ecdf]">
                    {chefName}
                  </span>
                  <span className="text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-[#f2ecdf]/60">
                    {settings.name}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Galería */}
        <section
          id="galeria"
          className="scroll-mt-24 bg-[#0b110e] py-20 text-[#f2ecdf] md:py-28 lg:py-32"
        >
          <div className="container-x">
            <div className="grid gap-6 md:grid-cols-12 md:items-end">
              <Reveal className="md:col-span-7">
                <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                  <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                    V.
                  </span>
                  Un paseo por la casa
                </p>
                <h2 className="mt-5 font-display text-[clamp(2.5rem,4.8vw,4.6rem)] leading-[0.98] tracking-[-0.04em] text-[#f2ecdf]">
                  Luz, madera y <em className="italic text-[#e8dcc4]">fuego.</em>
                </h2>
              </Reveal>
              <Reveal className="md:col-span-4 md:col-start-9" delay={0.1}>
                <p className="text-[0.95rem] leading-[1.8] text-[#f2ecdf]/58">
                  Instantáneas de un servicio cualquiera: la terraza al caer la tarde, la cocina
                  encendida y la mesa que se alarga.
                </p>
              </Reveal>
            </div>
            <GalleryGrid />
          </div>
        </section>

        {/* Ambiente */}
        <section
          id="ambiente"
          className="relative scroll-mt-24 overflow-hidden bg-[#0d1411] py-20 text-[#f2ecdf] md:py-28 lg:py-32"
        >
          <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-14">
            <Reveal className="relative pb-14 pr-8 lg:col-span-6 lg:pb-16">
              <div className="relative aspect-[4/3] w-[88%] overflow-hidden rounded-[28px] bg-[#141d17] ring-1 ring-inset ring-white/[0.06]">
                <Image
                  src="/images/interior-window.jpg"
                  alt="Comedor de Casa Umbría junto a los ventanales"
                  fill
                  sizes="(min-width: 1024px) 45vw, 85vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute bottom-0 right-0 aspect-[4/3] w-[52%] overflow-hidden rounded-[24px] border-[6px] border-[#0d1411] bg-[#141d17] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.95)]">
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
                <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                  <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                    VI.
                  </span>
                  El espacio
                </p>
                <h2 className="mt-5 font-display text-[clamp(2.5rem,4.8vw,4.4rem)] leading-[0.98] tracking-[-0.04em] text-[#f2ecdf]">
                  Cuatro ambientes, una misma <em className="italic text-[#e8dcc4]">calma.</em>
                </h2>
                <p className="mt-6 text-[1rem] leading-[1.85] text-[#f2ecdf]/62">
                  Elija dónde quiere sentarse: junto al ventanal del jardín, en el mirador
                  acristalado, bajo la pérgola de la terraza o en nuestro salón reservado. Cada
                  rincón tiene su propio carácter y todos comparten la misma mesa.
                </p>
              </Reveal>

              <div className="mt-9 divide-y divide-[#f2ecdf]/10 border-y border-[#f2ecdf]/10">
                {areas.map((area, index) => (
                  <Reveal key={area.id} delay={0.06 * index}>
                    <div className="grid grid-cols-[2.2rem_1fr] gap-3 py-5">
                      <span className="pt-1.5 font-display text-[0.95rem] italic text-[#c9a66f]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-[1.5rem] leading-tight text-[#f2ecdf]">
                            {area.name}
                          </h3>
                          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-[#c9a66f]/80">
                            {area.features.slice(0, 2).map((f) => FEATURE_LABELS[f] || f).join(" · ")}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#f2ecdf]/52">
                          {area.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.15}>
                <Link
                  href="/reservar"
                  className="mt-9 inline-flex min-h-[3.2rem] items-center gap-2 rounded-full bg-[#f2ecdf] px-7 text-[0.8rem] font-semibold tracking-[0.02em] text-[#0d1411] transition-colors duration-300 hover:bg-white"
                >
                  Elegir mi mesa en el plano
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Visita: ubicación y horarios */}
        <section
          id="visita"
          className="scroll-mt-24 bg-[#0b110e] py-20 text-[#f2ecdf] md:py-28 lg:py-32"
        >
          <div className="container-x">
            <div className="grid gap-14 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <Reveal>
                  <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#c9a66f]">
                    <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                      VII.
                    </span>
                    Visita
                  </p>
                  <h2 className="mt-5 max-w-[14ch] font-display text-[clamp(2.5rem,4.8vw,4.5rem)] leading-[0.98] tracking-[-0.04em] text-[#f2ecdf]">
                    Le esperamos en el centro de{" "}
                    <em className="italic text-[#e8dcc4]">{settings.city || "Madrid"}.</em>
                  </h2>
                  <p className="mt-6 max-w-lg text-[1rem] leading-[1.85] text-[#f2ecdf]/62">
                    A pocos minutos de la Puerta de Alcalá, en una casa de paredes gruesas y luz
                    tamizada. Si viene en metro, la estación de Banco de España queda a cinco
                    minutos a pie.
                  </p>
                </Reveal>

                <Reveal delay={0.1} className="mt-8">
                  <ul className="space-y-4 text-[0.95rem]">
                    {fullAddress && (
                      <li className="flex gap-3">
                        <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#c9a66f]" aria-hidden />
                        <span className="text-[#f2ecdf]/78">{fullAddress}</span>
                      </li>
                    )}
                    {settings.phone && (
                      <li className="flex gap-3">
                        <Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#c9a66f]" aria-hidden />
                        <a
                          href={`tel:${settings.phone.replace(/\s/g, "")}`}
                          className="text-[#f2ecdf]/78 transition-colors hover:text-[#f2ecdf]"
                        >
                          {settings.phone}
                        </a>
                      </li>
                    )}
                    {settings.email && (
                      <li className="flex gap-3">
                        <Mail className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#c9a66f]" aria-hidden />
                        <a
                          href={`mailto:${settings.email}`}
                          className="text-[#f2ecdf]/78 transition-colors hover:text-[#f2ecdf]"
                        >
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
                      className="mt-8 inline-flex min-h-[3.1rem] items-center gap-2 rounded-full border border-[#f2ecdf]/25 px-6 text-[0.8rem] font-semibold tracking-[0.02em] text-[#f2ecdf] transition-colors duration-300 hover:border-[#f2ecdf]/60 hover:bg-white/[0.05]"
                    >
                      Abrir en Google Maps
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </a>
                  )}
                </Reveal>

                <Reveal delay={0.16} className="mt-10">
                  <div className="overflow-hidden rounded-[26px]">
                    <MapIllustration name={settings.name} city={settings.city} tone="dark" />
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-5 lg:col-start-8">
                <Reveal className="lg:sticky lg:top-28">
                  <div className="rounded-[28px] bg-[#eee7d9] p-6 text-[#111813] shadow-[0_36px_90px_-40px_rgba(0,0,0,0.9)] sm:p-8">
                    <div className="flex items-center justify-between gap-4 border-b border-[#111813]/10 pb-6">
                      <div>
                        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-[#8d6b3d]">
                          Horarios
                        </p>
                        <h3 className="mt-2 font-display text-[2.25rem] leading-none tracking-[-0.03em] text-[#111813]">
                          Nuestras horas
                        </h3>
                      </div>
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#111813]/15 text-[#111813]">
                        <Clock className="h-5 w-5" aria-hidden />
                      </span>
                    </div>

                    <dl className="divide-y divide-[#111813]/10">
                      {weekly.map(({ day, periods: dayPeriods }) => {
                        const isToday = day === today.dayOfWeek;
                        return (
                          <div
                            key={day}
                            className={`flex items-start justify-between gap-5 py-3.5 ${
                              isToday ? "-mx-3 rounded-[14px] bg-[#111813]/[0.055] px-3" : ""
                            }`}
                          >
                            <dt className="flex items-center gap-2 text-sm font-medium text-[#111813]">
                              {isToday && <span className="h-1.5 w-1.5 rounded-full bg-[#8d6b3d]" aria-hidden />}
                              {DAY_NAMES[day]}
                              {isToday && (
                                <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#8d6b3d]">
                                  Hoy
                                </span>
                              )}
                            </dt>
                            <dd className="text-right text-sm tabular-nums text-[#111813]/68">
                              {dayPeriods.length === 0 ? (
                                <span className="text-[#111813]/38">Cerrado</span>
                              ) : (
                                dayPeriods.map((period) => (
                                  <span key={period.id} className="block">
                                    {formatTimeRange(period.open_time, period.close_time)}
                                    <span className="ml-2 hidden text-[0.64rem] uppercase tracking-[0.12em] text-[#111813]/45 sm:inline">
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
                      <p className="mt-5 border-t border-[#111813]/10 pt-5 text-xs leading-relaxed text-[#111813]/55">
                        {settings.cancellation_policy}
                      </p>
                    )}

                    <Link
                      href="/reservar"
                      className="mt-6 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-full bg-[#111813] px-7 text-[0.8rem] font-semibold tracking-[0.02em] text-[#f2ecdf] transition-colors duration-300 hover:bg-[#223026]"
                    >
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
        <section
          id="contacto"
          className="relative scroll-mt-24 overflow-hidden bg-[#eee7d9] py-20 text-[#111813] md:py-28 lg:py-32"
        >
          <div
            className="pointer-events-none absolute -right-36 -top-44 h-[520px] w-[520px] rounded-full border border-[#111813]/[0.07]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-12 -top-20 h-[320px] w-[320px] rounded-full border border-[#111813]/[0.07]"
            aria-hidden
          />
          <div className="container-x relative z-10 grid gap-12 lg:grid-cols-12 lg:items-end">
            <Reveal className="lg:col-span-7">
              <p className="flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#8d6b3d]">
                <span className="font-display text-[1.15rem] font-normal italic normal-case tracking-normal">
                  VIII.
                </span>
                Hablemos
              </p>
              <h2 className="mt-5 font-display text-[clamp(3rem,6vw,5.8rem)] leading-[0.93] tracking-[-0.045em] text-[#111813]">
                Su mesa <em className="italic text-[#5f4f3c]">le espera.</em>
              </h2>
              <p className="mt-6 max-w-xl text-[1rem] leading-[1.85] text-[#111813]/62">
                Reserve online en menos de un minuto y elija exactamente dónde quiere sentarse.
                Si prefiere que le ayudemos, llámenos o escríbanos: nos encanta preparar cada
                visita con calma.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/reservar"
                  className="inline-flex min-h-[3.4rem] items-center justify-center gap-2 rounded-full bg-[#111813] px-8 text-[0.8rem] font-semibold tracking-[0.02em] text-[#f2ecdf] transition-colors duration-300 hover:bg-[#223026]"
                >
                  Reservar una mesa
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
                {settings.phone && (
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="inline-flex min-h-[3.4rem] items-center justify-center gap-2 rounded-full border border-[#111813]/25 px-7 text-[0.8rem] font-semibold tracking-[0.02em] text-[#111813] transition-colors duration-300 hover:border-[#111813]/60 hover:bg-[#111813]/[0.04]"
                  >
                    <Phone className="h-4 w-4" aria-hidden />
                    {settings.phone}
                  </a>
                )}
              </div>
            </Reveal>

            <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
              <div className="space-y-6 border-l border-[#111813]/15 pl-6 text-sm">
                {settings.email && (
                  <div>
                    <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-[#8d6b3d]">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1.5 block text-[#111813]/80 transition-colors hover:text-[#111813]"
                    >
                      {settings.email}
                    </a>
                  </div>
                )}
                {settings.whatsapp && (
                  <div>
                    <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-[#8d6b3d]">
                      WhatsApp
                    </p>
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 block text-[#111813]/80 transition-colors hover:text-[#111813]"
                    >
                      {settings.phone || settings.whatsapp}
                    </a>
                  </div>
                )}
                {settings.instagram_url && instagramHandle && (
                  <div>
                    <p className="text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-[#8d6b3d]">
                      Instagram
                    </p>
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-2 text-[#111813]/80 transition-colors hover:text-[#111813]"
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
      </div>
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
  item: SiteData["items"][number];
  categoryName?: string;
  currency: string;
}) {
  return (
    <Link href={`/carta?plato=${item.slug}`} className="group block">
      <div className="relative aspect-[5/4] overflow-hidden rounded-[28px] bg-[#e2dac9] ring-1 ring-inset ring-[#111813]/[0.06]">
        {item.image_url && (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050908]/45 via-transparent to-transparent" />
        <span className="absolute left-5 top-5 flex flex-wrap gap-2">
          {item.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#f2ecdf]/20 bg-[#0d1411]/60 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#f2ecdf] backdrop-blur-sm"
            >
              {TAG_LABELS[tag]}
            </span>
          ))}
        </span>
      </div>
      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-[#8d6b3d]">
            {categoryName || "Carta"}
          </p>
          <h3 className="mt-2 font-display text-[clamp(2rem,3.4vw,2.7rem)] leading-[1.03] tracking-[-0.03em] text-[#111813]">
            {item.name}
          </h3>
        </div>
        <span className="shrink-0 pt-6 font-display text-[1.55rem] leading-none tracking-[-0.02em] text-[#111813]">
          {formatPrice(item.price_cents, currency)}
        </span>
      </div>
      <p className="mt-3 max-w-xl text-[0.95rem] leading-[1.75] text-[#111813]/60">
        {item.description}
      </p>
      <span className="link-line mt-5 text-[0.8rem] text-[#111813]">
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
  item: SiteData["items"][number];
  categoryName?: string;
  currency: string;
}) {
  return (
    <Link href={`/carta?plato=${item.slug}`} className="group flex gap-5 py-6 first:pt-1">
      <div className="relative aspect-square w-[118px] shrink-0 overflow-hidden rounded-[22px] bg-[#e2dac9] ring-1 ring-inset ring-[#111813]/[0.06] sm:w-[150px]">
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
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#8d6b3d]">
            {categoryName || "Carta"}
          </p>
          <span className="shrink-0 font-display text-[1.2rem] leading-none text-[#111813]">
            {formatPrice(item.price_cents, currency)}
          </span>
        </div>
        <h3 className="mt-2 font-display text-[1.45rem] leading-[1.1] tracking-[-0.02em] text-[#111813] transition-colors group-hover:text-[#5f4f3c]">
          {item.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-[0.86rem] leading-[1.7] text-[#111813]/58">
          {item.description}
        </p>
        {item.tags.length > 0 && (
          <p className="mt-2.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#8d6b3d]">
            {item.tags.map((tag) => TAG_LABELS[tag]).join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}
