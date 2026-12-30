"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { OpeningPeriod, RestaurantSettings } from "@/lib/types";
import { formatTimeRange } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface HeroProps {
  settings: RestaurantSettings;
  todayPeriods: OpeningPeriod[];
}

export function Hero({ settings, todayPeriods }: HeroProps) {
  const reduce = useReducedMotion();

  return (
    <section
      id="inicio"
      className="relative flex min-h-[82svh] flex-col overflow-hidden bg-[#0e0c0a] text-[#efe7db] md:min-h-[82svh]"
    >
      <Image
        src="/images/hero.jpg"
        alt="Comedor de Casa Umbría al atardecer, con mesas de madera y lámparas cálidas"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(14,12,10,0.82) 0%, rgba(14,12,10,0.38) 30%, rgba(14,12,10,0.5) 62%, rgba(14,12,10,0.96) 100%), radial-gradient(ellipse at 50% 42%, rgba(217,71,43,0.16), transparent 58%)",
        }}
        aria-hidden
      />
      <div className="grain pointer-events-none absolute inset-0" aria-hidden />

      <div className="container-x relative z-10 flex flex-1 flex-col pb-7 pt-28 md:pb-9 md:pt-32">
        <div className="flex flex-1 items-center justify-center py-10 md:py-12">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 1, ease: EASE, delay: 0.18 }}
            className="text-center font-display text-[clamp(4rem,13.2vw,13rem)] font-normal leading-[0.84] tracking-[-0.045em] text-[#efe7db]"
          >
            {settings.name}
          </motion.h1>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.9, ease: EASE, delay: 0.38 }}
          className="grid items-end gap-7 border-t border-[#efe7db]/15 pt-6 md:grid-cols-12 md:gap-8"
        >
          <div className="md:col-span-7">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/70">
              {settings.hero_kicker || "Cocina de mercado y brasa de encina · Madrid"}
            </p>
            <p className="mt-3 max-w-xl text-[1.02rem] leading-[1.65] text-[#efe7db]/85 sm:text-[1.16rem]">
              {settings.hero_subtitle ||
                settings.hero_title ||
                "Producto de temporada, fuego lento y una sala pensada para quedarse."}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:col-span-5 md:items-end">
            <a
              href="#reserva"
              className="group inline-flex w-full items-center justify-between gap-8 bg-[#d9472b] px-6 py-4 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#fff7ef] transition-colors duration-300 hover:bg-[#c13e25] sm:w-auto sm:min-w-[280px]"
            >
              Reservar mesa
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </a>
            <p className="text-[0.7rem] leading-relaxed text-[#efe7db]/55 md:text-right">
              {todayPeriods.length > 0 ? (
                <>
                  <span className="text-[#efe7db]/80">Hoy · </span>
                  {todayPeriods.map((period, index) => (
                    <span key={period.id}>
                      {index > 0 && " · "}
                      {period.label} {formatTimeRange(period.open_time, period.close_time)}
                    </span>
                  ))}
                </>
              ) : (
                "Hoy la cocina descansa · Reserve para otro día"
              )}
            </p>
          </div>
        </motion.div>

        <div className="mt-6 flex items-center justify-center gap-2 text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-[#efe7db]/35">
          <ArrowDown className="h-3 w-3" aria-hidden />
          Deslice para reservar
        </div>
      </div>
    </section>
  );
}
