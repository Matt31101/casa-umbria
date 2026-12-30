import { NextResponse } from "next/server";
import { z } from "zod";
import { mapBookingError } from "@/lib/booking-errors";
import { sendReservationConfirmation } from "@/lib/email";
import { createPublicClient } from "@/lib/supabase/public";
import type { ReservationConfirmation } from "@/lib/types";

export const dynamic = "force-dynamic";

const reservationSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha no válida"),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Hora no válida"),
    tableId: z
      .string()
      .regex(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
        "Mesa no válida",
      ),
    partySize: z.coerce.number().int().min(1).max(20),
    firstName: z.string().trim().min(1, "Indica tu nombre").max(80),
    lastName: z.string().trim().min(1, "Indica tus apellidos").max(80),
    email: z
      .string()
      .trim()
      .max(254)
      .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Correo electrónico no válido"),
    phone: z
      .string()
      .trim()
      .regex(/^[+0-9().\s-]{6,24}$/, "Teléfono no válido"),
    specialRequests: z.string().trim().max(600, "Máximo 600 caracteres").optional().default(""),
    occasion: z.string().trim().max(80, "Máximo 80 caracteres").optional().default(""),
  })
  .strict();

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_BODY", message: "La solicitud no es válida." } },
      { status: 400 },
    );
  }

  const parsed = reservationSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: firstIssue?.message || "Revisa los datos introducidos.",
          field: firstIssue?.path?.join("."),
        },
      },
      { status: 400 },
    );
  }

  const input = parsed.data;

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.rpc("create_reservation", {
      p_date: input.date,
      p_time: input.time,
      p_table_id: input.tableId,
      p_party_size: input.partySize,
      p_first_name: input.firstName,
      p_last_name: input.lastName,
      p_email: input.email,
      p_phone: input.phone,
      p_special_requests: input.specialRequests || null,
      p_occasion: input.occasion || null,
    });

    if (error) {
      const mapped = mapBookingError(error.message);
      if (mapped.status >= 500) {
        console.error("[api/reservations] RPC error:", error.message, error.details);
      }
      return NextResponse.json(
        { error: { code: mapped.code, message: mapped.message } },
        { status: mapped.status },
      );
    }

    const reservation = data as ReservationConfirmation;
    const email = await sendReservationConfirmation(reservation);

    return NextResponse.json(
      {
        reservation,
        email: { status: email.status },
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[api/reservations] Error inesperado:", error);
    return NextResponse.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "No hemos podido guardar tu reserva. Inténtalo de nuevo en unos instantes.",
        },
      },
      { status: 500 },
    );
  }
}
