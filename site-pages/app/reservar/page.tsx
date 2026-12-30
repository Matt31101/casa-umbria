import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { ReservarHero } from "@/components/booking/ReservarHero";
import { siteData } from "../../lib/static-data";

export const metadata: Metadata = {
  title: "Reservar una mesa",
  description:
    "Reserva tu mesa en Casa Umbría y elige exactamente dónde sentarte gracias a nuestro plano interactivo del salón. Confirmación inmediata y sin pagos online.",
};

export default function ReservarPage() {
  return (
    <div className="bg-[#0e0c0a] text-[#efe7db]">
      <ReservarHero settings={siteData.settings} />
      <div className="nagi-booking bg-[#0e0c0a] text-[#efe7db]">
        <BookingWizard settings={siteData.settings} periods={siteData.periods} />
      </div>
    </div>
  );
}
