"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function CountUp({
  value,
  start,
  reduce,
  delay,
}: {
  value: number;
  start: boolean;
  reduce: boolean;
  delay: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!start || reduce) return;
    let raf = 0;
    let startedAt: number | null = null;
    const duration = 1300;

    const tick = (now: number) => {
      if (startedAt === null) startedAt = now;
      const elapsed = now - startedAt - delay * 1000;
      const progress = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [delay, reduce, start, value]);

  return <>{reduce ? value : display}</>;
}

interface MetricsBandProps {
  seats: number;
  spaces: number;
  dishes: number;
  sections: number;
}

export function MetricsBand({ seats, spaces, dishes, sections }: MetricsBandProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-70px" });
  const active = inView || !!reduce;

  const metrics = [
    { label: "Plazas", value: seats },
    { label: "Espacios", value: spaces },
    { label: "Platos", value: dishes },
    { label: "Apartados", value: sections },
  ];

  return (
    <section
      aria-labelledby="metrics-title"
      className="relative overflow-hidden border-y border-[#efe7db]/10 bg-[#0b0908] text-[#efe7db]"
    >
      <div ref={ref} className="container-x py-12 md:py-16">
        <p
          id="metrics-title"
          className="text-center text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-[#efe7db]/45"
        >
          Casa Umbría en cifras
        </p>
        <dl className="mt-9 grid grid-cols-2 gap-y-10 md:grid-cols-4 md:gap-y-0 md:divide-x md:divide-[#efe7db]/10">
          {metrics.map((metric, index) => (
            <motion.div
              key={metric.label}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={active ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: reduce ? 0 : 0.7,
                delay: reduce ? 0 : index * 0.08,
                ease: EASE,
              }}
              className="flex flex-col-reverse items-center justify-center px-3 text-center"
            >
              <dt className="mt-4 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
                {metric.label}
              </dt>
              <dd className="font-display text-[clamp(3.1rem,6vw,5.2rem)] font-normal leading-none tracking-[-0.045em] text-[#efe7db] tabular-nums">
                <CountUp value={metric.value} start={inView} reduce={!!reduce} delay={index * 0.08} />
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
