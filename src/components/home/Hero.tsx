"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, MoveHorizontal } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import type { OpeningPeriod, RestaurantSettings } from "@/lib/types";
import { cn, formatTimeRange } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface HeroDish {
  slug: string;
  name: string;
  description: string;
  priceText: string;
  imageUrl: string;
  categoryName: string;
}

interface HeroProps {
  settings: RestaurantSettings;
  todayPeriods: OpeningPeriod[];
  showcase?: HeroDish[];
}

export function Hero({ settings, todayPeriods, showcase = [] }: HeroProps) {
  const reduce = useReducedMotion();

  const titleWords = (settings.hero_title || "La mesa donde el tiempo se detiene.").split(/\s+/);
  const italicFrom = titleWords.length > 3 ? titleWords.length - 2 : titleWords.length;
  const titleLead = titleWords.slice(0, italicFrom).join(" ");
  const titleTail = titleWords.slice(italicFrom).join(" ");

  const container = {
    hidden: {},
    show: {
      transition: reduce ? {} : { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.85, ease: EASE },
    },
  };

  return (
    <section className="grain relative min-h-[100svh] w-full overflow-hidden bg-[#0b110e] text-[#f2ecdf]">
      {/* Ambiente cinematográfico */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 76% 36%, rgba(148,104,56,0.32), transparent 44%), radial-gradient(ellipse at 12% 88%, rgba(102,116,90,0.2), transparent 42%), linear-gradient(180deg, #0b110e 0%, #0d1411 55%, #090e0b 100%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-black/55 to-transparent"
        aria-hidden
      />

      <div className="container-x relative z-10 flex min-h-[100svh] flex-col pb-8 pt-28 md:pb-10 md:pt-32">
        <motion.div
          variants={container}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="grid flex-1 items-center gap-12 lg:grid-cols-12 lg:gap-6 xl:gap-8"
        >
          {/* Texto principal */}
          <div className="pt-6 lg:col-span-6 lg:pt-0">
            <motion.div variants={item} className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#c9a66f]" aria-hidden />
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[#dcc198]">
                {settings.hero_kicker || "Cocina de mercado y brasa · Madrid"}
              </p>
            </motion.div>

            <motion.h1
              variants={item}
              className="mt-6 max-w-[12ch] font-display text-[clamp(3rem,6.7vw,6.3rem)] font-normal leading-[0.93] tracking-[-0.045em] text-[#f2ecdf]"
            >
              {titleLead}
              {titleTail && (
                <>
                  {" "}
                  <em className="font-normal italic text-[#e8dcc4]">{titleTail}</em>
                </>
              )}
            </motion.h1>

            {settings.hero_subtitle && (
              <motion.p
                variants={item}
                className="mt-7 max-w-[30rem] text-[0.98rem] leading-[1.78] text-[#f2ecdf]/65 md:text-[1.04rem]"
              >
                {settings.hero_subtitle}
              </motion.p>
            )}

            <motion.div variants={item} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/reservar"
                className="inline-flex min-h-[3.3rem] items-center justify-center gap-2 rounded-full bg-[#f2ecdf] px-7 text-[0.8rem] font-semibold tracking-[0.02em] text-[#0d1411] transition-colors duration-300 hover:bg-white"
              >
                Reservar una mesa
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/carta"
                className="inline-flex min-h-[3.3rem] items-center justify-center gap-2 rounded-full border border-[#f2ecdf]/25 px-7 text-[0.8rem] font-semibold tracking-[0.02em] text-[#f2ecdf] transition-colors duration-300 hover:border-[#f2ecdf]/60 hover:bg-white/[0.05]"
              >
                Descubrir la carta
              </Link>
            </motion.div>

            <motion.div
              variants={item}
              className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#f2ecdf]/10 pt-5 text-xs text-[#f2ecdf]/50"
            >
              <div className="flex items-center gap-2.5">
                <span className="eyebrow text-[0.6rem] text-[#c9a66f]">Hoy</span>
                {todayPeriods.length > 0 ? (
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#f2ecdf]/78">
                    {todayPeriods.map((period) => (
                      <span key={period.id} className="whitespace-nowrap">
                        {period.label}{" "}
                        <span className="tabular-nums text-[#f2ecdf]">
                          {formatTimeRange(period.open_time, period.close_time)}
                        </span>
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="text-[#f2ecdf]/65">La cocina descansa</span>
                )}
              </div>
              <span className="hidden h-1 w-1 rounded-full bg-[#f2ecdf]/25 sm:block" aria-hidden />
              <span className="text-[#f2ecdf]/48">
                {settings.room_capacity} plazas · Salón, mirador, terraza y reservado
              </span>
            </motion.div>
          </div>

          {/* Mesa giratoria */}
          {showcase.length > 0 && (
            <motion.div
              variants={item}
              className="relative lg:col-span-6"
            >
              <LazySusan dishes={showcase} />
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.9 }}
          className="mt-10 flex items-center justify-between gap-4 border-t border-[#f2ecdf]/10 pt-5 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#f2ecdf]/40"
        >
          <span>{settings.name} · {settings.city || "Madrid"}</span>
          <a
            href="#historia"
            className="hidden items-center gap-2.5 transition-colors hover:text-[#f2ecdf] sm:inline-flex"
          >
            Desliza para descubrir
            <ArrowDown className="h-3.5 w-3.5 animate-float text-[#dcc198]" aria-hidden />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function LazySusan({ dishes }: { dishes: HeroDish[] }) {
  const reduce = useReducedMotion();
  const count = dishes.length;
  const step = 360 / count;
  const [rotation, setRotation] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const discRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startAngle: number; startRotation: number } | null>(
    null,
  );

  const activeIndex = ((Math.round(-rotation / step) % count) + count) % count;
  const activeDish = dishes[activeIndex];

  useEffect(() => {
    if (reduce || dragging || hovering || count < 2) return;
    const timer = window.setInterval(() => {
      setRotation((previous) => previous - step);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [count, dragging, hovering, reduce, step]);

  function goTo(index: number) {
    setRotation((previous) => {
      const targetBase = -index * step;
      const turns = Math.round((previous - targetBase) / 360);
      return targetBase + turns * 360;
    });
  }

  function goPrev() {
    goTo((activeIndex - 1 + count) % count);
  }

  function goNext() {
    goTo((activeIndex + 1) % count);
  }

  function pointerAngle(event: React.PointerEvent) {
    const rect = discRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startAngle: pointerAngle(event),
      startRotation: rotation,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // La rotación sigue funcionando aunque el navegador no permita capturar el puntero.
    }
    setDragging(true);
    setHovering(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    let delta = pointerAngle(event) - drag.startAngle;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    setRotation(drag.startRotation + delta);
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    setRotation((previous) => Math.round(previous / step) * step);
    if (event.pointerType !== "mouse") setHovering(false);
  }

  return (
    <div
      className="relative mx-auto w-full max-w-[560px]"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovering(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !dragging) setHovering(false);
      }}
    >
      {/* Halo cálido detrás de la mesa */}
      <div
        className="pointer-events-none absolute inset-[-16%] rounded-full opacity-80 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 52% 46%, rgba(197,146,84,0.28) 0%, rgba(120,78,42,0.12) 42%, transparent 70%)",
        }}
        aria-hidden
      />

      <div className="relative">
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f2ecdf]/15 bg-[#0d1411]/45 px-3.5 py-1.5 text-[0.66rem] font-medium text-[#f2ecdf]/58 backdrop-blur-sm">
            <MoveHorizontal className="h-3.5 w-3.5 text-[#dcc198]" aria-hidden />
            Arrastra la mesa para girar
          </span>
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Elegir plato de la mesa giratoria"
          >
            {dishes.map((dish, index) => (
              <button
                key={dish.slug}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ver plato: ${dish.name}`}
                aria-pressed={index === activeIndex}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-500",
                  index === activeIndex
                    ? "w-5 bg-[#e8dcc4]"
                    : "w-1.5 bg-[#f2ecdf]/25 hover:bg-[#f2ecdf]/55",
                )}
              />
            ))}
          </div>
        </div>

        <div
          ref={discRef}
          role="group"
          aria-label="Mesa giratoria de platos. Arrastra o usa las flechas para girarla."
          tabIndex={0}
          data-dragging={dragging ? "true" : "false"}
          className="lazy-susan"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              goPrev();
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              goNext();
            }
          }}
        >
          {/* Anillos decorativos */}
          <span
            className="pointer-events-none absolute inset-[4%] rounded-full border border-[#f2ecdf]/10"
            aria-hidden
          />
          <span
            className="pointer-events-none absolute inset-[16%] rounded-full border border-[#f2ecdf]/[0.07]"
            aria-hidden
          />
          <span
            className="pointer-events-none absolute inset-[30%] rounded-full border border-[#c9a66f]/15"
            aria-hidden
          />

          {/* Centro */}
          <div className="pointer-events-none absolute inset-[34%] z-10 flex items-center justify-center rounded-full border border-[#f2ecdf]/10 bg-[#0d0b08]/65 shadow-[inset_0_4px_28px_rgba(0,0,0,0.8),0_18px_36px_-18px_rgba(0,0,0,0.9)] backdrop-blur-[2px]">
            <LogoMark className="h-[42%] w-[42%] text-[#dcc198]/85" />
          </div>

          {/* Platos */}
          {dishes.map((dish, index) => {
            const angle = index * step + rotation;
            const isActive = index === activeIndex;
            return (
              <div
                key={dish.slug}
                className="lazy-arm pointer-events-none"
                style={{ transform: `rotate(${angle}deg)` }}
                aria-hidden="true"
              >
                <div
                  className="lazy-plate"
                  style={{ transform: `rotate(${-angle}deg) scale(${isActive ? 1.04 : 0.93})` }}
                >
                  <div
                    className={cn(
                      "relative h-full w-full overflow-hidden rounded-full border-[5px] bg-[#151e18] transition-shadow duration-500",
                      isActive
                        ? "border-[#f4eee1] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.95),0_0_0_1px_rgba(201,166,111,0.55)]"
                        : "border-[#e6dfd1]/80 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.9)]",
                    )}
                  >
                    <Image
                      src={dish.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 128px, 96px"
                      priority={index < 3}
                      draggable={false}
                      className="pointer-events-none object-cover"
                    />
                    <span
                      className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_28px_rgba(0,0,0,0.45)]"
                      aria-hidden
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Plato activo */}
        <div className="mt-6 flex items-end justify-between gap-5 border-t border-[#f2ecdf]/10 pt-5">
          <div className="min-w-0">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#c9a66f]">
              {activeDish.categoryName} · {activeDish.priceText}
            </p>
            <Link
              href={`/carta?plato=${activeDish.slug}`}
              className="mt-1.5 block font-display text-[1.55rem] leading-[1.08] tracking-[-0.015em] text-[#f2ecdf] transition-colors duration-300 hover:text-[#e8d3af] sm:text-[1.85rem]"
            >
              {activeDish.name}
            </Link>
            <p className="mt-1.5 line-clamp-2 max-w-md text-[0.82rem] leading-relaxed text-[#f2ecdf]/48">
              {activeDish.description}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Plato anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f2ecdf]/18 text-[#f2ecdf]/70 transition-colors duration-300 hover:border-[#f2ecdf] hover:bg-[#f2ecdf] hover:text-[#0d1411]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Plato siguiente"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f2ecdf]/18 text-[#f2ecdf]/70 transition-colors duration-300 hover:border-[#f2ecdf] hover:bg-[#f2ecdf] hover:text-[#0d1411]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
