import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import ClickSpark from "@/components/reactbits/ClickSpark/ClickSpark";
import { PAGES_SITE_URL, siteBasePath, siteData } from "../lib/static-data";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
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
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${fraunces.variable}`}
    >
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-cream"
        >
          Saltar al contenido
        </a>
        <ClickSpark
          sparkColor={["#e2684d", "#ffb38a", "#efe7db"]}
          sparkSize={12}
          sparkRadius={28}
          sparkCount={10}
          sparkWidth={2}
          duration={520}
          easing="ease-out"
          shape="streak"
          randomness={0.35}
          gravity={140}
          glow={0.32}
          ring={false}
        >
          <div className="flex min-h-[100svh] flex-col">
            <Navbar settings={siteData.settings} />
            <main id="contenido" className="flex-1">
              {children}
            </main>
            <Footer settings={siteData.settings} periods={siteData.periods} />
          </div>
        </ClickSpark>
      </body>
    </html>
  );
}
