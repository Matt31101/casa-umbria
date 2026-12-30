import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { DemoFooterNote } from "../components/DemoNotice";
import { demoBasePath, demoData } from "../lib/demo-data";
import { DEMO_SITE_URL } from "../lib/demo-config";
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
  metadataBase: new URL(`${DEMO_SITE_URL}/`),
  title: {
    default: "Casa Umbría · Demo estática",
    template: "%s · Casa Umbría (demo)",
  },
  description:
    "Demo estática de Casa Umbría publicada en GitHub Pages: portada cinematográfica y carta digital completa. Reservas reales y panel privado en la app completa.",
  applicationName: "Casa Umbría · Demo",
  icons: {
    icon: [{ url: `${demoBasePath}/favicon.svg`, type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0d1411",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function DemoRootLayout({ children }: { children: React.ReactNode }) {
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
        <div className="flex min-h-[100svh] flex-col bg-[#0d1411]">
          <Navbar settings={demoData.settings} badge="Demo" />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <DemoFooterNote />
          <Footer settings={demoData.settings} periods={demoData.periods} />
        </div>
      </body>
    </html>
  );
}
