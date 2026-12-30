import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { ReservarHero } from "@/components/booking/ReservarHero";
import { getSiteData } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reservar una mesa",
  description:
    "Reserva tu mesa en Casa Umbría y elige exactamente dónde sentarte gracias a nuestro plano interactivo del salón. Confirmación inmediata y sin pagos online.",
  alternates: { canonical: "/reservar" },
  openGraph: {
    title: "Reservar una mesa · Casa Umbría",
    description:
      "Elige fecha, horario y la mesa exacta en nuestro plano interactivo. Confirmación inmediata.",
    url: "/reservar",
    images: ["/images/hero.jpg"],
  },
};

export default async function ReservarPage() {
  const { settings, periods } = await getSiteData();

  return (
    <div className="bg-[#0e0c0a] text-[#efe7db]">
      <ReservarHero settings={settings} />
      <div className="nagi-booking bg-[#0e0c0a] text-[#efe7db]">
        <BookingWizard settings={settings} periods={periods} />
      </div>
    </div>
  );
}
