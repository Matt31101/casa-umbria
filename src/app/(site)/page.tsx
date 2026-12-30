import type { Metadata } from "next";
import { HomeContent } from "@/components/home/HomeContent";
import { getSiteData } from "@/lib/data/public";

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

export default async function HomePage() {
  const data = await getSiteData();
  return <HomeContent data={data} />;
}
