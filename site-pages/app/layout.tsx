import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { PAGES_SITE_URL, siteBasePath, siteData } from "../lib/static-data";
import "./globals.css";

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${PAGES_SITE_URL}/`),
  title: {
    default: "Casa Umbría · Cocina de raíz y brasa en Madrid",
    template: "%s · Casa Umbría",
  },
  description:
    "Casa Umbría: cocina mediterránea contemporánea, producto de temporada y brasa de encina en Madrid. Reserva online con plano interactivo y consulta la carta.",
  applicationName: "Casa Umbría",
  icons: {
    icon: [{ url: `${siteBasePath}/favicon.svg`, type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0e0c0a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function PagesRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${jost.variable} ${cormorant.variable}`}>
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-cream"
        >
          Saltar al contenido
        </a>
        <div className="flex min-h-[100svh] flex-col">
          <Navbar settings={siteData.settings} />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <Footer settings={siteData.settings} periods={siteData.periods} />
        </div>
      </body>
    </html>
  );
}
