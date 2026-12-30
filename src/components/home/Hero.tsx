"use client";

import Image from "next/image";
import Link from "next/link";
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
  const heroSrc = "/images/hero.jpg";

  const container = {
    hidden: {},
    show: {
      transition: reduce ? {} : { staggerChildren: 0.1, delayChildren: 0.25 },
    },
  };
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 28 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.9, ease: EASE },
    },
  };

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-forest-deep text-cream">
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.6, ease: EASE }}
      >
        <Image
          src={heroSrc}
          alt={`Comedor de ${settings.name}`}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,26,20,0.78)_0%,rgba(12,26,20,0.28)_38%,rgba(12,26,20,0.84)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_32%,rgba(12,26,20,0)_0%,rgba(12,26,20,0.42)_100%)]" />

      <div className="container-x relative z-10 flex min-h-[100svh] flex-col justify-end pb-9 pt-32 md:pb-12 md:pt-40">
        <motion.div
          variants={container}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="grid items-end gap-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-9">
            <motion.div variants={item} className="flex items-center gap-3">
              <span className="h-px w-10 bg-gold" aria-hidden />
              <p className="eyebrow text-gold-soft">
                {settings.hero_kicker || "Cocina de mercado y brasa · Madrid"}
              </p>
            </motion.div>

            <motion.h1 variants={item} className="display-hero mt-6 max-w-[15ch] text-cream">
              {settings.hero_title}
            </motion.h1>

            {settings.hero_subtitle && (
              <motion.p
                variants={item}
                className="mt-7 max-w-xl text-[0.98rem] leading-relaxed text-cream/80 md:text-lg"
              >
                {settings.hero_subtitle}
              </motion.p>
            )}

            <motion.div variants={item} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/reservar" className="btn btn-gold btn-lg">
                Reservar una mesa
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/carta" className="btn btn-outline-cream btn-lg">
                Descubrir la carta
              </Link>
            </motion.div>
          </div>

          <motion.aside variants={item} className="lg:col-span-3 lg:pb-2">
            <div className="max-w-xs border-l border-cream/25 pl-5">
              <p className="eyebrow text-gold-soft">Hoy en la mesa</p>
              {todayPeriods.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {todayPeriods.map((period) => (
                    <li key={period.id} className="flex items-baseline justify-between gap-4 text-sm">
                      <span className="text-cream/65">{period.label}</span>
                      <span className="font-medium tabular-nums text-cream">
                        {formatTimeRange(period.open_time, period.close_time)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-cream/75">Hoy la cocina descansa.</p>
              )}
              <p className="mt-4 text-xs leading-relaxed text-cream/55">
                {settings.room_capacity} plazas · Salón, mirador, terraza y salón reservado
              </p>
            </div>
          </motion.aside>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.9 }}
          className="mt-12 flex items-center justify-between gap-4 border-t border-cream/15 pt-5 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-cream/50"
        >
          <span>{settings.city || "Madrid"} · Cocina de temporada</span>
          <a
            href="#historia"
            className="hidden items-center gap-2.5 transition-colors hover:text-cream sm:inline-flex"
          >
            Desliza para descubrir
            <ArrowDown className="h-3.5 w-3.5 animate-float text-gold-soft" aria-hidden />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
