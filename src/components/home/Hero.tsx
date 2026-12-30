"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import ParticleRays from "@/components/backgrounds/ParticleRays/ParticleRays";
import Magnet from "@/components/reactbits/Magnet/Magnet";
import BlurText from "@/components/reactbits/BlurText/BlurText";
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
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#080605] text-[#efe7db]"
    >
      {/* Fondo gastronómico oscuro */}
      <Image
        src="/images/menu/pichon-bresse.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="scale-[1.04] object-cover object-center opacity-[0.62] saturate-[0.82]"
      />
      <div className="absolute inset-0 bg-[#080605]/35" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 42%, rgba(8,6,5,0.28) 0%, rgba(8,6,5,0.62) 52%, rgba(8,6,5,0.96) 100%), linear-gradient(180deg, rgba(8,6,5,0.86) 0%, rgba(8,6,5,0.28) 28%, rgba(8,6,5,0.46) 64%, rgba(8,6,5,0.98) 100%)",
        }}
        aria-hidden
      />

      {/* Haces de luz y partículas (React Bits · ParticleRays) */}
      <div className="pointer-events-none absolute inset-0 z-[2]" aria-hidden>
        <ParticleRays
          color="#ff5a36"
          particleColor="#ffb38a"
          intensity={1.05}
          spread={1}
          length={1.05}
          originX={0.5}
          angle={0}
          rayCount={14}
          particleCount={9000}
          particleSize={1}
          speed={0.72}
          sparkle={1}
          hoverRadius={0.16}
          rippleStrength={0.9}
          rippleSpeed={1}
          intro
          introDuration={1.8}
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 44%, rgba(8,6,5,0.34) 0%, rgba(8,6,5,0.12) 34%, transparent 58%), linear-gradient(180deg, rgba(8,6,5,0.58) 0%, transparent 22%, transparent 66%, rgba(8,6,5,0.92) 100%)",
        }}
        aria-hidden
      />
      <div className="grain pointer-events-none absolute inset-0 z-[4]" aria-hidden />

      <div className="container-x relative z-10 flex flex-1 flex-col pb-7 pt-28 md:pb-9 md:pt-32">
        <div className="flex flex-1 items-center justify-center py-10 md:py-12">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 1, ease: EASE, delay: 0.18 }}
            className="text-center font-display text-[clamp(4rem,13.2vw,13rem)] font-normal leading-[0.84] tracking-[-0.045em] text-[#f5eee3] [text-shadow:0_6px_46px_rgba(0,0,0,0.65)]"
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
            <BlurText
              text={
                settings.hero_subtitle ||
                settings.hero_title ||
                "Producto de temporada, fuego lento y una sala pensada para quedarse."
              }
              animateBy="words"
              direction="top"
              delay={55}
              stepDuration={0.22}
              blur={5}
              distance={10}
              effect="blur"
              trigger="load"
              className="mt-3 max-w-xl text-[1.02rem] leading-[1.65] text-[#efe7db]/85 sm:text-[1.16rem]"
            />
          </div>

          <div className="flex flex-col items-start gap-3 md:col-span-5 md:items-end">
            <Magnet
              padding={26}
              magnetStrength={22}
              maxOffset={9}
              tilt={5}
              scale={1.025}
              wrapperClassName="w-full sm:w-auto"
              innerClassName="w-full"
            >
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
            </Magnet>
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
