import type { Metadata } from "next";
import { CalendarCheck, LayoutDashboard, UtensilsCrossed } from "lucide-react";
import { DemoInfoPage } from "../../components/DemoNotice";

export const metadata: Metadata = {
  title: "Panel privado",
  description:
    "El panel privado de Casa Umbría forma parte de la app completa con Supabase Auth y RLS. Esta es una demo estática publicada en GitHub Pages.",
};

export default function DemoAdminPage() {
  return (
    <DemoInfoPage
      breadcrumb="Panel privado"
      eyebrow="Acceso equipo · Demo estática"
      title={
        <>
          El panel del equipo vive en <em className="italic text-[#e8dcc4]">la app completa.</em>
        </>
      }
      lead="Por seguridad, el panel de administración no se publica en la demo estática de GitHub Pages. Requiere sesión autenticada en Supabase, comprobaciones en servidor y políticas RLS en la base de datos."
      sectionEyebrow="Gestión privada"
      sectionTitle={
        <>
          Todo lo que el equipo controla <em className="italic text-[#5f4f3c]">cada día.</em>
        </>
      }
      cards={[
        {
          icon: CalendarCheck,
          title: "Reservas y servicios",
          text: "Crear, modificar, sentar, completar o cancelar reservas; controlar la ocupación por servicio y la actividad reciente de la sala.",
        },
        {
          icon: LayoutDashboard,
          title: "Mesas y plano interactivo",
          text: "Editor visual del salón con arrastre, capacidad, orientación, bloqueos puntuales y validaciones contra reservas confirmadas.",
        },
        {
          icon: UtensilsCrossed,
          title: "Carta, ajustes y logotipo",
          text: "Altas y bajas de platos y categorías, fotografía en Storage, precios, etiquetas, disponibilidad y configuración completa del restaurante.",
        },
      ]}
      noteTitle="Seguridad de la app completa"
      note="El panel está protegido por tres capas: proxy de Next.js, layout de servidor con is_admin() y RLS en PostgreSQL. Las credenciales y claves sensibles nunca se incluyen en este repositorio ni en la demo pública."
    />
  );
}
