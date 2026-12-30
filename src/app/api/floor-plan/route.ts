import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

export const dynamic = "force-dynamic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function isValidISODate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date") ?? "";
  const time = request.nextUrl.searchParams.get("time") ?? "";
  const party = Number(request.nextUrl.searchParams.get("party") ?? "");

  if (!isValidISODate(date)) {
    return NextResponse.json(
      { error: { code: "INVALID_DATE", message: "La fecha indicada no es válida." } },
      { status: 400 },
    );
  }
  if (!TIME_RE.test(time)) {
    return NextResponse.json(
      { error: { code: "INVALID_TIME", message: "El horario indicado no es válido." } },
      { status: 400 },
    );
  }
  if (!Number.isInteger(party) || party < 1 || party > 20) {
    return NextResponse.json(
      { error: { code: "INVALID_PARTY", message: "El número de comensales no es válido." } },
      { status: 400 },
    );
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.rpc("get_floor_availability", {
      p_date: date,
      p_time: time,
      p_party_size: party,
    });

    if (error) {
      console.error("[api/floor-plan] RPC error:", error.message);
      return NextResponse.json(
        { error: { code: "INTERNAL_ERROR", message: "No se pudo cargar el plano del salón." } },
        { status: 500 },
      );
    }

    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[api/floor-plan] Error inesperado:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "No se pudo cargar el plano del salón." } },
      { status: 500 },
    );
  }
}
