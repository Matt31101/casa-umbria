import { createClient } from "@supabase/supabase-js";
import type { ReservationConfirmation } from "@/lib/types";
import { escapeHtml, formatDateLong, formatTimeH } from "@/lib/utils";

export interface EmailResult {
  status: "sent" | "pending" | "failed";
  provider?: string;
  id?: string;
  error?: string;
}

function buildEmailHtml(reservation: ReservationConfirmation) {
  const fullName = `${reservation.customer.first_name} ${reservation.customer.last_name}`.trim();
  const restaurant = reservation.restaurant;
  const address = [restaurant.address_line, `${restaurant.postal_code || ""} ${restaurant.city || ""}`.trim()]
    .filter(Boolean)
    .join(", ");
  const dateLong = formatDateLong(reservation.date);

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e6e0d4;color:#6b6a63;font-size:13px;width:38%;">${escapeHtml(label)}</td>
      <td style="padding:10px 0;border-bottom:1px solid #e6e0d4;color:#142820;font-size:14px;font-weight:600;text-align:right;">${escapeHtml(value)}</td>
    </tr>`;

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Reserva confirmada · ${escapeHtml(restaurant.name)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f3efe5;font-family:'Helvetica Neue',Arial,sans-serif;color:#191b19;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe5;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#faf9f5;border:1px solid #ddd7ca;border-radius:6px;overflow:hidden;">
            <tr>
              <td style="background:#142820;padding:34px 34px 28px;text-align:center;">
                <p style="margin:0 0 8px;font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:#C5A46D;font-weight:700;">Reserva confirmada</p>
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.05;color:#F3EFE5;font-weight:400;">${escapeHtml(restaurant.name)}</p>
                <div style="width:42px;height:1px;background:#C5A46D;margin:18px auto 0;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 34px 10px;">
                <p style="margin:0 0 8px;font-size:15px;color:#191b19;">Hola, ${escapeHtml(reservation.customer.first_name)}:</p>
                <p style="margin:0;font-size:15px;line-height:1.7;color:#4d4c45;">
                  Su mesa está reservada. Será un placer recibirles en ${escapeHtml(restaurant.name)}.
                  Guarde este correo con su número de reserva: <strong style="color:#142820;">${escapeHtml(reservation.reference)}</strong>.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 34px 6px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${row("Fecha", dateLong)}
                  ${row("Hora", `${formatTimeH(reservation.start_time)} – ${formatTimeH(reservation.end_time)}`)}
                  ${row("Comensales", `${reservation.party_size} ${reservation.party_size === 1 ? "persona" : "personas"}`)}
                  ${row("Mesa", `Mesa ${reservation.table.number} · ${reservation.table.capacity} plazas`)}
                  ${row("Ubicación", `${reservation.table.area_name}${reservation.table.location_label ? ` · ${reservation.table.location_label}` : ""}`)}
                  ${reservation.occasion ? row("Ocasión", reservation.occasion) : ""}
                  ${reservation.special_requests ? row("Observaciones", reservation.special_requests) : ""}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 34px 8px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe5;border-radius:4px;">
                  <tr>
                    <td style="padding:16px 18px;font-size:13px;line-height:1.65;color:#4d4c45;">
                      <strong style="color:#142820;">${escapeHtml(restaurant.name)}</strong><br />
                      ${escapeHtml(address)}<br />
                      ${restaurant.phone ? `Tel. ${escapeHtml(restaurant.phone)}` : ""}${restaurant.email ? ` · ${escapeHtml(restaurant.email)}` : ""}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            ${
              restaurant.cancellation_policy
                ? `<tr><td style="padding:14px 34px 0;"><p style="margin:0;font-size:12px;line-height:1.65;color:#6b6a63;">${escapeHtml(restaurant.cancellation_policy)}</p></td></tr>`
                : ""
            }
            <tr>
              <td style="padding:22px 34px 34px;">
                <p style="margin:0;font-size:12px;line-height:1.65;color:#6b6a63;">
                  ¿Necesita modificar o cancelar su reserva? Responda a este correo o llámenos y lo gestionamos con mucho gusto.
                </p>
              </td>
            </tr>
          </table>
          <p style="margin:18px 0 0;font-size:11px;color:#8a867d;">Correo enviado a ${escapeHtml(reservation.customer.email)} · ${escapeHtml(fullName)}</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function markOutbox(
  notificationId: string | null,
  patch: {
    status: "sent" | "failed";
    provider: string;
    error?: string | null;
  },
) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!notificationId || !url || !serviceKey) return;

  try {
    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await admin
      .from("notification_outbox")
      .update({
        status: patch.status,
        provider: patch.provider,
        error: patch.error ? patch.error.slice(0, 500) : null,
        sent_at: patch.status === "sent" ? new Date().toISOString() : null,
      })
      .eq("id", notificationId);
  } catch (error) {
    console.error("[email] No se pudo actualizar notification_outbox:", error);
  }
}

/**
 * Envía la confirmación con Resend si RESEND_API_KEY está configurada.
 * Si no hay credenciales, la reserva sigue siendo válida y la notificación
 * permanece "pending" en notification_outbox para envío manual o posterior.
 */
export async function sendReservationConfirmation(
  reservation: ReservationConfirmation,
): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const notificationId = reservation.notification_id;

  if (!apiKey) {
    return { status: "pending", error: "RESEND_API_KEY no configurada" };
  }

  const from = process.env.RESEND_FROM_EMAIL || "Casa Umbría <onboarding@resend.dev>";
  const subject = `Reserva confirmada · ${reservation.restaurant.name} · ${reservation.reference}`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [reservation.customer.email],
        subject,
        html: buildEmailHtml(reservation),
        text: `Reserva confirmada en ${reservation.restaurant.name}. Referencia: ${reservation.reference}. Fecha: ${formatDateLong(reservation.date)}, ${formatTimeH(reservation.start_time)} h. Mesa ${reservation.table.number} para ${reservation.party_size} personas.`,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as { id?: string; message?: string };

    if (!response.ok) {
      const error = payload.message || `Resend respondió ${response.status}`;
      await markOutbox(notificationId, { status: "failed", provider: "resend", error });
      return { status: "failed", provider: "resend", error };
    }

    await markOutbox(notificationId, { status: "sent", provider: "resend" });
    return { status: "sent", provider: "resend", id: payload.id };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido al enviar el correo";
    await markOutbox(notificationId, { status: "failed", provider: "resend", error: message });
    return { status: "failed", provider: "resend", error: message };
  }
}
