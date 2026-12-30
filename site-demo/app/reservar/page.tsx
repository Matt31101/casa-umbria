import type { Metadata } from "next";
import { CalendarDays, CheckCircle2, MapPin } from "lucide-react";
import { DemoInfoPage } from "../../components/DemoNotice";

export const metadata: Metadata = {
  title: "Reservar una mesa",
  description:
    "La reserva real con plano interactivo forma parte de la app completa de Casa Umbría. Esta es una demo estática publicada en GitHub Pages.",
};

export default function DemoReservarPage() {
  return (
    <DemoInfoPage
      breadcrumb="Reservar"
      eyebrow="Reservas · Demo estática"
      title={
        <>
          La mesa se elige en <em className="italic text-[#e8dcc4]">la app completa.</em>
        </>
      }
      lead="Esta página pertenece a la demo estática publicada en GitHub Pages. La portada y la carta son reales y navegables, pero aquí no hay servidor ni base de datos conectada, así que no se pueden confirmar reservas."
      sectionEyebrow="La experiencia completa"
      sectionTitle={
        <>
          Así funciona la reserva real en{" "}
          <em className="italic text-[#5f4f3c]">Casa Umbría.</em>
        </>
      }
      cards={[
        {
          icon: CalendarDays,
          title: "Día, hora y comensales",
          text: "La disponibilidad se calcula por servicio con los horarios reales del restaurante, el aforo máximo y la duración de cada mesa.",
        },
        {
          icon: MapPin,
          title: "Elija su mesa en el plano",
          text: "Un plano SVG interactivo del salón permite seleccionar una mesa concreta, aplicar filtros de zona y ambiente y ver sus sillas reales.",
        },
        {
          icon: CheckCircle2,
          title: "Confirmación sin tarjeta",
          text: "La reserva se guarda con bloqueo transaccional para evitar dobles reservas y se confirma únicamente cuando el servidor responde.",
        },
      ]}
      noteTitle="Por qué aquí no se puede reservar"
      note="La demo de GitHub Pages es una exportación estática (HTML, CSS y JavaScript) sin servidor, API ni Supabase. La app completa, con Next.js 16 y PostgreSQL, incluye el asistente de reserva real, el panel privado y la gestión de la carta."
    />
  );
}
