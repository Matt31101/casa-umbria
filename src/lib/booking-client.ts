import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { mapBookingError } from "@/lib/booking-errors";
import type {
  BookingSlotsResponse,
  FloorAvailabilityResponse,
  ReservationConfirmation,
} from "@/lib/types";

/**
 * En la app con servidor las reservas pasan por /api/*.
 * En la exportación estática de GitHub Pages se llaman las mismas RPC públicas
 * de Supabase directamente desde el navegador (con la clave anon pública).
 */
const STATIC_BOOKING = process.env.NEXT_PUBLIC_STATIC_BOOKING === "1";

let publicClient: SupabaseClient | null = null;

function getPublicClient() {
  if (publicClient) return publicClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Faltan las variables públicas de Supabase para este despliegue.");
  }
  publicClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return publicClient;
}

export class BookingRequestError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "BookingRequestError";
    this.code = code;
  }
}

export async function requestAvailability(
  date: string,
  party: number,
): Promise<BookingSlotsResponse> {
  if (STATIC_BOOKING) {
    const { data, error } = await getPublicClient().rpc("get_booking_slots", {
      p_date: date,
      p_party_size: party,
    });
    if (error || !data) {
      throw new Error("No hemos podido consultar la disponibilidad.");
    }
    return data as BookingSlotsResponse;
  }

  const response = await fetch(
    `/api/availability?date=${encodeURIComponent(date)}&party=${encodeURIComponent(String(party))}`,
    { cache: "no-store" },
  );
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new Error(payload?.error?.message || "No hemos podido consultar la disponibilidad.");
  }
  return payload as BookingSlotsResponse;
}

export async function requestFloorPlan(
  date: string,
  time: string,
  party: number,
): Promise<FloorAvailabilityResponse> {
  if (STATIC_BOOKING) {
    const { data, error } = await getPublicClient().rpc("get_floor_availability", {
      p_date: date,
      p_time: time,
      p_party_size: party,
    });
    if (error || !data) {
      throw new Error("No hemos podido cargar el plano del salón.");
    }
    return data as FloorAvailabilityResponse;
  }

  const response = await fetch(
    `/api/floor-plan?date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}&party=${encodeURIComponent(String(party))}`,
    { cache: "no-store" },
  );
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new Error(payload?.error?.message || "No hemos podido cargar el plano del salón.");
  }
  return payload as FloorAvailabilityResponse;
}

export interface CreateBookingInput {
  date: string;
  time: string;
  tableId: string;
  partySize: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialRequests: string;
  occasion: string;
}

export async function submitReservationRequest(input: CreateBookingInput): Promise<{
  reservation: ReservationConfirmation;
  emailStatus: string | null;
}> {
  if (STATIC_BOOKING) {
    const { data, error } = await getPublicClient().rpc("create_reservation", {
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
    if (error || !data) {
      const mapped = mapBookingError(error?.message);
      throw new BookingRequestError(mapped.code, mapped.message);
    }
    // La reserva y su aviso en notification_outbox ya quedan guardados en Supabase.
    return { reservation: data as ReservationConfirmation, emailStatus: "queued" };
  }

  const response = await fetch("/api/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.reservation) {
    throw new BookingRequestError(
      payload?.error?.code || "INTERNAL_ERROR",
      payload?.error?.message ||
        "No hemos podido guardar tu reserva. Inténtalo de nuevo en unos instantes.",
    );
  }
  return {
    reservation: payload.reservation as ReservationConfirmation,
    emailStatus: payload.email?.status ?? null,
  };
}
