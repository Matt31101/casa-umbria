import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Toaster } from "sonner";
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Casa Umbría · Cocina de raíz y brasa en Madrid",
    template: "%s · Casa Umbría",
  },
  description:
    "Casa Umbría: cocina mediterránea contemporánea, producto de temporada y brasa de encina en Madrid. Consulta la carta, elige tu mesa en nuestro plano interactivo y reserva online.",
  applicationName: "Casa Umbría",
  keywords: [
    "restaurante en Madrid",
    "reservar mesa Madrid",
    "cocina de temporada",
    "brasa de encina",
    "restaurante premium",
    "Casa Umbría",
  ],
  authors: [{ name: "Casa Umbría" }],
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/",
    siteName: "Casa Umbría",
    title: "Casa Umbría · Cocina de raíz y brasa en Madrid",
    description:
      "Producto de temporada, fuego lento y una sala pensada para quedarse. Elige tu mesa y reserva online.",
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: "Comedor de Casa Umbría",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Casa Umbría · Cocina de raíz y brasa en Madrid",
    description:
      "Producto de temporada, fuego lento y una sala pensada para quedarse. Elige tu mesa y reserva online.",
    images: ["/images/og.jpg"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#142820",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${jost.variable} ${cormorant.variable}`}>
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-cream"
        >
          Saltar al contenido
        </a>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#faf9f5",
              color: "#142820",
              border: "1px solid #ddd7ca",
              borderRadius: "4px",
              fontFamily: "var(--font-jost)",
            },
          }}
        />
      </body>
    </html>
  );
}
