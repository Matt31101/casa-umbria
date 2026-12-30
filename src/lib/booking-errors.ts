export const BOOKING_ERROR_MESSAGES: Record<string, string> = {
  TABLE_UNAVAILABLE: "Esa mesa acaba de ocuparse. Elige otra mesa o prueba con otro horario.",
  TABLE_BLOCKED: "Esa mesa no está disponible en el horario seleccionado. Prueba con otra mesa.",
  TABLE_TOO_SMALL: "La mesa seleccionada no tiene plazas suficientes para tu grupo.",
  TABLE_NOT_FOUND: "La mesa seleccionada ya no existe. Vuelve a cargar el plano.",
  INVALID_SLOT: "El horario seleccionado no es válido para este día. Elige otro horario.",
  SLOT_TOO_SOON: "Ya no es posible reservar con tan poca antelación. Elige un horario más tarde.",
  PAST_DATE: "La fecha seleccionada ya ha pasado. Elige otro día.",
  TOO_FAR_IN_ADVANCE: "La fecha está fuera del periodo de reserva disponible.",
  DATE_OUT_OF_RANGE: "La fecha está fuera del periodo de reserva disponible.",
  INVALID_PARTY_SIZE: "El número de comensales no es válido.",
  CAPACITY_REACHED: "El aforo de ese horario está completo. Prueba con otra hora o fecha.",
  INVALID_FIRST_NAME: "Indica tu nombre.",
  INVALID_LAST_NAME: "Indica tus apellidos.",
  INVALID_EMAIL: "Revisa el correo electrónico introducido.",
  INVALID_PHONE: "Revisa el teléfono introducido.",
  SPECIAL_REQUESTS_TOO_LONG: "Las observaciones son demasiado largas (máximo 600 caracteres).",
  OCCASION_TOO_LONG: "La ocasión indicada es demasiado larga.",
  INTERNAL_NOTES_TOO_LONG: "Las notas internas son demasiado largas (máximo 1000 caracteres).",
  RESERVATION_NOT_FOUND: "No hemos encontrado esa reserva.",
  INVALID_STATUS: "El estado indicado no es válido.",
  FORBIDDEN: "No tienes permisos para realizar esta operación.",
  RESTAURANT_NOT_CONFIGURED: "El restaurante aún no está configurado para recibir reservas.",
  BLOCK_CONFLICTS_RESERVATION:
    "No se puede bloquear la mesa: tiene reservas confirmadas en ese horario. Modifícalas o cancélalas primero.",
  INVALID_TIME_RANGE: "El intervalo horario no es válido.",
  REFERENCE_GENERATION_FAILED: "No se pudo generar la referencia de la reserva. Inténtalo de nuevo.",
};

const CONFLICT_CODES = new Set([
  "TABLE_UNAVAILABLE",
  "TABLE_BLOCKED",
  "SLOT_TOO_SOON",
  "CAPACITY_REACHED",
  "BLOCK_CONFLICTS_RESERVATION",
]);

const BAD_REQUEST_CODES = new Set([
  "TABLE_TOO_SMALL",
  "TABLE_NOT_FOUND",
  "INVALID_SLOT",
  "PAST_DATE",
  "TOO_FAR_IN_ADVANCE",
  "DATE_OUT_OF_RANGE",
  "INVALID_PARTY_SIZE",
  "INVALID_FIRST_NAME",
  "INVALID_LAST_NAME",
  "INVALID_EMAIL",
  "INVALID_PHONE",
  "SPECIAL_REQUESTS_TOO_LONG",
  "OCCASION_TOO_LONG",
  "INTERNAL_NOTES_TOO_LONG",
  "INVALID_STATUS",
  "INVALID_TIME_RANGE",
  "RESERVATION_NOT_FOUND",
]);

export function extractBookingErrorCode(message: string | undefined | null): string | null {
  if (!message) return null;
  const found = Object.keys(BOOKING_ERROR_MESSAGES).find((code) => message.includes(code));
  return found ?? null;
}

export function mapBookingError(rawMessage: string | undefined | null) {
  const code = extractBookingErrorCode(rawMessage);
  if (!code) {
    return {
      code: "INTERNAL_ERROR",
      status: 500,
      message: "No hemos podido completar la operación. Inténtalo de nuevo en unos instantes.",
    };
  }
  const status = CONFLICT_CODES.has(code)
    ? 409
    : BAD_REQUEST_CODES.has(code)
      ? 400
      : code === "FORBIDDEN"
        ? 403
        : 500;
  return { code, status, message: BOOKING_ERROR_MESSAGES[code] };
}
