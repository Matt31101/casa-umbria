"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ConfirmationResult,
  CustomerForm,
  MobileProgress,
  ProgressSidebar,
  StepConfirm,
  StepDate,
  StepParty,
  StepSummary,
  StepTable,
  StepTime,
} from "./BookingViews";
import {
  DEFAULT_FILTERS,
  EMPTY_CUSTOMER,
  STEPS,
  floorReasonMessage,
  matchesTableFilters,
  type CustomerFormValues,
  type StepNumber,
  type TableFilters,
} from "./booking-shared";
import { addDaysISO, getTodayInTimeZone } from "@/lib/utils";
import type {
  BookingSlotsResponse,
  FloorAvailabilityResponse,
  FloorTable,
  OpeningPeriod,
  ReservationConfirmation,
  RestaurantSettings,
} from "@/lib/types";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface BookingWizardProps {
  settings: RestaurantSettings;
  periods: OpeningPeriod[];
  mode?: "page" | "home";
}

function addMinutesToTime(hhmm: string, minutes: number) {
  const [hours, mins] = hhmm.split(":").map(Number);
  const total = ((hours * 60 + mins + minutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function BookingWizard({ settings, periods, mode = "page" }: BookingWizardProps) {
  const reduce = useReducedMotion();
  const maxParty = settings.max_party_size;
  const today = useMemo(() => getTodayInTimeZone(settings.timezone), [settings.timezone]);
  const maxDate = useMemo(
    () => addDaysISO(today, settings.advance_booking_days),
    [today, settings.advance_booking_days],
  );
  const openWeekdays = useMemo(
    () => new Set(periods.filter((p) => p.is_active).map((p) => p.day_of_week)),
    [periods],
  );

  const [step, setStep] = useState<StepNumber>(1);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [partySize, setPartySize] = useState(2);
  const [slots, setSlots] = useState<BookingSlotsResponse | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [floor, setFloor] = useState<FloorAvailabilityResponse | null>(null);
  const [floorLoading, setFloorLoading] = useState(false);
  const [floorError, setFloorError] = useState<string | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [filters, setFilters] = useState<TableFilters>(DEFAULT_FILTERS);
  const [planNotice, setPlanNotice] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerFormValues>(EMPTY_CUSTOMER);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{ code: string; message: string } | null>(null);
  const [confirmation, setConfirmation] = useState<ReservationConfirmation | null>(null);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  const slotsReqRef = useRef(0);
  const floorReqRef = useRef(0);
  const shouldScrollRef = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const scrollToTop = useCallback(
    (focusHeading = true) => {
      requestAnimationFrame(() => {
        topRef.current?.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "start",
        });
        if (focusHeading) {
          window.setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 80);
        }
      });
    },
    [reduce],
  );

  useEffect(() => {
    if (!shouldScrollRef.current) return;
    shouldScrollRef.current = false;
    scrollToTop();
  }, [step, scrollToTop]);

  const changeStep = useCallback((next: StepNumber) => {
    shouldScrollRef.current = true;
    setStep(next);
  }, []);

  const loadSlots = useCallback(async (d: string, p: number): Promise<BookingSlotsResponse | null> => {
    const requestId = ++slotsReqRef.current;
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      const response = await fetch(
        `/api/availability?date=${encodeURIComponent(d)}&party=${encodeURIComponent(String(p))}`,
        { cache: "no-store" },
      );
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload) {
        throw new Error(payload?.error?.message || "No hemos podido consultar la disponibilidad.");
      }
      if (requestId === slotsReqRef.current) {
        setSlots(payload as BookingSlotsResponse);
      }
      return payload as BookingSlotsResponse;
    } catch (error) {
      if (requestId === slotsReqRef.current) {
        setSlots(null);
        setSlotsError(
          error instanceof Error ? error.message : "No hemos podido consultar la disponibilidad.",
        );
      }
      return null;
    } finally {
      if (requestId === slotsReqRef.current) setSlotsLoading(false);
    }
  }, []);

  const loadFloor = useCallback(
    async (d: string, t: string, p: number): Promise<FloorAvailabilityResponse | null> => {
      const requestId = ++floorReqRef.current;
      setFloorLoading(true);
      setFloorError(null);
      setFloor(null);
      setSelectedTableId(null);
      try {
        const response = await fetch(
          `/api/floor-plan?date=${encodeURIComponent(d)}&time=${encodeURIComponent(t)}&party=${encodeURIComponent(String(p))}`,
          { cache: "no-store" },
        );
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload) {
          throw new Error(payload?.error?.message || "No hemos podido cargar el plano del salón.");
        }
        if (requestId === floorReqRef.current) {
          setFloor(payload as FloorAvailabilityResponse);
        }
        return payload as FloorAvailabilityResponse;
      } catch (error) {
        if (requestId === floorReqRef.current) {
          setFloor(null);
          setFloorError(
            error instanceof Error ? error.message : "No hemos podido cargar el plano del salón.",
          );
        }
        return null;
      } finally {
        if (requestId === floorReqRef.current) setFloorLoading(false);
      }
    },
    [],
  );

  const selectedTable = useMemo(
    () => floor?.tables.find((table) => table.id === selectedTableId) ?? null,
    [floor, selectedTableId],
  );

  const filteredOutIds = useMemo(() => {
    const ids = new Set<string>();
    if (floor?.valid) {
      for (const table of floor.tables) {
        if (!matchesTableFilters(table, filters)) ids.add(table.id);
      }
    }
    return ids;
  }, [floor, filters]);

  const endTime = !time
    ? ""
    : floor?.end_time ?? addMinutesToTime(time, settings.reservation_duration_minutes);

  const currentSlotUnavailable = useMemo(() => {
    if (!slots || !date || !time || slots.date !== date || slots.party_size !== partySize) {
      return false;
    }
    const slot = slots.slots.find((item) => item.time === time);
    return !slot?.is_available;
  }, [date, partySize, slots, time]);

  /* ------------------------------ Navegación ------------------------------ */

  const handleStepClick = (target: StepNumber) => {
    if (target >= step || submitting) return;
    setStepError(null);
    setPlanNotice(null);
    setSubmitError(null);
    changeStep(target);
  };

  const handleBack = () => {
    if (step <= 1) return;
    setStepError(null);
    setPlanNotice(null);
    setSubmitError(null);
    changeStep((step - 1) as StepNumber);
  };

  /* -------------------------------- Fecha --------------------------------- */

  const handleDateSelect = (iso: string) => {
    setDate(iso);
    setTime(null);
    setSelectedTableId(null);
    setFloor(null);
    setFloorError(null);
    setSlots(null);
    setSlotsError(null);
    setStepError(null);
    setPlanNotice(null);
    setSubmitError(null);
    changeStep(2);
    void loadSlots(iso, partySize);
  };

  /* ------------------------------- Horario -------------------------------- */

  const handleTimeSelect = (selectedTime: string) => {
    setTime(selectedTime);
    setSelectedTableId(null);
    setFloor(null);
    setFloorError(null);
    setStepError(null);
    setPlanNotice(null);
    changeStep(3);
  };

  /* ----------------------------- Comensales ------------------------------- */

  const handlePartyChange = (next: number) => {
    const clamped = Math.min(maxParty, Math.max(1, next));
    if (clamped === partySize) return;
    setPartySize(clamped);
    setSelectedTableId(null);
    setFloor(null);
    setFloorError(null);
    setStepError(null);
    setPlanNotice(null);
    if (date) void loadSlots(date, clamped);
  };

  const handlePartyContinue = async () => {
    if (!date || !time) return;
    setStepError(null);
    const data =
      slots && slots.date === date && slots.party_size === partySize
        ? slots
        : await loadSlots(date, partySize);
    if (!data) {
      setStepError("No hemos podido comprobar la disponibilidad. Inténtalo de nuevo.");
      return;
    }
    const slot = data.slots.find((item) => item.time === time);
    if (!slot?.is_available) {
      setStepError(
        `A las ${time} ya no quedan mesas para ${partySize} ${partySize === 1 ? "persona" : "personas"}. Elige otro horario.`,
      );
      return;
    }
    const result = await loadFloor(date, time, partySize);
    if (!result) {
      setStepError("No hemos podido cargar el plano del salón. Inténtalo de nuevo.");
      return;
    }
    if (!result.valid) {
      setStepError(floorReasonMessage(result.reason));
      return;
    }
    changeStep(4);
  };

  const handleGoTimeFromParty = () => {
    setStepError(null);
    changeStep(2);
  };

  /* --------------------------------- Mesa --------------------------------- */

  const handleFilterChange = (key: keyof TableFilters, value: string) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    if (selectedTable && !matchesTableFilters(selectedTable, next)) {
      setSelectedTableId(null);
    }
  };

  const handleClearFilters = () => setFilters(DEFAULT_FILTERS);

  const handlePlanPartyChange = async (next: number) => {
    const clamped = Math.min(maxParty, Math.max(1, next));
    if (clamped === partySize || !date || !time) return;
    setPartySize(clamped);
    setSelectedTableId(null);
    setPlanNotice(null);
    setStepError(null);

    const data = await loadSlots(date, clamped);
    if (!data) {
      setPlanNotice("No hemos podido consultar la disponibilidad. Inténtalo de nuevo.");
      return;
    }
    const slot = data.slots.find((item) => item.time === time);
    if (!slot?.is_available) {
      setFloor(null);
      setPlanNotice(
        `Con ${clamped} ${clamped === 1 ? "persona" : "personas"}, el horario de las ${time} ya no tiene mesas disponibles. Prueba con otro horario o cambia el número de comensales.`,
      );
      return;
    }
    const result = await loadFloor(date, time, clamped);
    if (!result) {
      setPlanNotice("No hemos podido cargar el plano del salón. Inténtalo de nuevo.");
    } else if (!result.valid) {
      setPlanNotice(floorReasonMessage(result.reason));
    }
  };

  const retryFloor = async () => {
    if (!date || !time) return;
    setPlanNotice(null);
    // Revalidar también el horario por si el aforo ha cambiado.
    const slotData = await loadSlots(date, partySize);
    const slot = slotData?.slots.find((item) => item.time === time);
    if (!slotData || !slot?.is_available) {
      setPlanNotice(
        slotData
          ? `El horario de las ${time} ya no tiene mesas disponibles para ${partySize} ${partySize === 1 ? "persona" : "personas"}.`
          : "No hemos podido consultar la disponibilidad. Inténtalo de nuevo.",
      );
      setFloor(null);
      return;
    }
    const result = await loadFloor(date, time, partySize);
    if (result && !result.valid) setPlanNotice(floorReasonMessage(result.reason));
  };

  const handleSelectTable = (table: FloorTable) => {
    if (table.status !== "available" || filteredOutIds.has(table.id)) return;
    setSelectedTableId(table.id);
  };

  const handleContinueFromTable = () => {
    if (!selectedTable) return;
    changeStep(5);
  };

  const handleChangeTimeFromTable = () => {
    setPlanNotice(null);
    setStepError(null);
    changeStep(2);
  };

  /* ------------------------------- Resumen -------------------------------- */

  const handleSummaryContinue = () => changeStep(6);

  const handleCustomerSubmit = (values: CustomerFormValues) => {
    setCustomer(values);
    setSubmitError(null);
    changeStep(7);
  };

  /* ----------------------------- Confirmación ----------------------------- */

  const submitReservation = async () => {
    if (!date || !time || !selectedTable || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time,
          tableId: selectedTable.id,
          partySize,
          firstName: customer.firstName.trim(),
          lastName: customer.lastName.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          specialRequests: customer.specialRequests.trim(),
          occasion: customer.occasion.trim(),
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.reservation) {
        setSubmitError({
          code: payload?.error?.code || "INTERNAL_ERROR",
          message:
            payload?.error?.message ||
            "No hemos podido guardar tu reserva. Inténtalo de nuevo en unos instantes.",
        });
        return;
      }
      setConfirmation(payload.reservation as ReservationConfirmation);
      setEmailStatus(payload.email?.status ?? null);
      scrollToTop();
    } catch {
      setSubmitError({
        code: "NETWORK_ERROR",
        message:
          "No hemos podido conectar con el restaurante. Comprueba tu conexión e inténtalo de nuevo.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChooseAnotherTable = async () => {
    if (!date || !time) return;
    setSubmitError(null);
    await loadFloor(date, time, partySize);
    changeStep(4);
  };

  const handleChangeTimeFromConfirm = async () => {
    if (!date) return;
    setSubmitError(null);
    setTime(null);
    setSelectedTableId(null);
    setFloor(null);
    await loadSlots(date, partySize);
    changeStep(2);
  };

  const handleEditData = () => {
    setSubmitError(null);
    changeStep(6);
  };

  const handleReset = () => {
    setConfirmation(null);
    setEmailStatus(null);
    setStep(1);
    setDate(null);
    setTime(null);
    setPartySize(2);
    setSlots(null);
    setSlotsError(null);
    setFloor(null);
    setFloorError(null);
    setSelectedTableId(null);
    setFilters(DEFAULT_FILTERS);
    setPlanNotice(null);
    setStepError(null);
    setCustomer(EMPTY_CUSTOMER);
    setSubmitting(false);
    setSubmitError(null);
    scrollToTop();
  };

  /* ------------------------------- Render --------------------------------- */

  const stepMeta = STEPS.find((item) => item.n === step) ?? STEPS[0];

  let stepContent: React.ReactNode = null;

  if (step === 1) {
    stepContent = (
      <StepDate
        selectedDate={date}
        minDate={today}
        maxDate={maxDate}
        openWeekdays={openWeekdays}
        advanceDays={settings.advance_booking_days}
        maxParty={maxParty}
        durationMinutes={settings.reservation_duration_minutes}
        onSelect={handleDateSelect}
      />
    );
  } else if (step === 2) {
    stepContent = (
      <StepTime
        date={date}
        slots={slots}
        loading={slotsLoading}
        error={slotsError}
        onBack={handleBack}
        onRetry={() => {
          if (date) void loadSlots(date, partySize);
        }}
        onSelect={handleTimeSelect}
      />
    );
  } else if (step === 3) {
    stepContent = (
      <StepParty
        date={date}
        time={time}
        partySize={partySize}
        maxParty={maxParty}
        durationMinutes={settings.reservation_duration_minutes}
        loading={slotsLoading}
        currentSlotUnavailable={currentSlotUnavailable}
        error={stepError}
        phone={settings.phone}
        onPartyChange={handlePartyChange}
        onContinue={handlePartyContinue}
        onBack={handleBack}
        onGoTime={handleGoTimeFromParty}
      />
    );
  } else if (step === 4) {
    stepContent = (
      <StepTable
        date={date}
        time={time}
        partySize={partySize}
        maxParty={maxParty}
        floor={floor}
        loading={floorLoading}
        error={floorError}
        selectedTable={selectedTable}
        filteredOutIds={filteredOutIds}
        filters={filters}
        planNotice={stepError || planNotice}
        onFilterChange={handleFilterChange}
        onPartyChange={(next) => {
          void handlePlanPartyChange(next);
        }}
        onSelectTable={handleSelectTable}
        onClearSelection={() => setSelectedTableId(null)}
        onClearFilters={handleClearFilters}
        onBack={handleBack}
        onContinue={handleContinueFromTable}
        onRetry={() => {
          void retryFloor();
        }}
        onChangeTime={handleChangeTimeFromTable}
      />
    );
  } else if (step === 5 && date && time && selectedTable) {
    stepContent = (
      <StepSummary
        date={date}
        time={time}
        endTime={endTime}
        durationMinutes={settings.reservation_duration_minutes}
        partySize={partySize}
        table={selectedTable}
        onBack={handleBack}
        onContinue={handleSummaryContinue}
      />
    );
  } else if (step === 6) {
    stepContent = (
      <CustomerForm
        defaultValues={customer}
        onSubmit={handleCustomerSubmit}
        onBack={handleBack}
      />
    );
  } else if (step === 7 && date && time && selectedTable) {
    stepContent = (
      <StepConfirm
        date={date}
        time={time}
        endTime={endTime}
        durationMinutes={settings.reservation_duration_minutes}
        partySize={partySize}
        table={selectedTable}
        customer={customer}
        cancellationPolicy={settings.cancellation_policy}
        submitting={submitting}
        submitError={submitError}
        onBack={handleBack}
        onConfirm={() => {
          void submitReservation();
        }}
        onChooseTable={() => {
          void handleChooseAnotherTable();
        }}
        onChangeTime={() => {
          void handleChangeTimeFromConfirm();
        }}
        onEditData={handleEditData}
      />
    );
  }

  return (
    <section className="min-h-[70vh] py-10 md:py-14">
      <div className="container-x">
        <div ref={topRef} className="scroll-mt-28">
          <h2 ref={headingRef} tabIndex={-1} className="sr-only outline-none">
            {confirmation
              ? "Reserva confirmada"
              : `Paso ${step} de 7: ${stepMeta.label}`}
          </h2>

          {confirmation ? (
            <ConfirmationResult
              confirmation={confirmation}
              emailStatus={emailStatus}
              onReset={handleReset}
              mode={mode}
            />
          ) : (
            <div className="grid gap-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[276px_minmax(0,1fr)]">
              <div className="hidden lg:block">
                <ProgressSidebar step={step} phone={settings.phone} onStepClick={handleStepClick} />
              </div>

              <div className="min-w-0">
                <MobileProgress step={step} />
                <div className="rounded-[5px] border border-line bg-warmwhite p-5 shadow-[0_26px_70px_-52px_rgba(20,40,32,0.5)] sm:p-8 md:p-10">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={step}
                      initial={reduce ? false : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduce ? undefined : { opacity: 0, x: -10 }}
                      transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                    >
                      {stepContent}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <p className="mt-5 text-center text-xs leading-relaxed text-muted">
                  ¿Prefiere reservar por teléfono?{" "}
                  {settings.phone ? (
                    <a
                      href={`tel:${settings.phone.replace(/\s/g, "")}`}
                      className="font-semibold text-forest underline decoration-gold underline-offset-4"
                    >
                      Llámenos al {settings.phone}
                    </a>
                  ) : (
                    "Escríbanos y le ayudamos encantados."
                  )}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
