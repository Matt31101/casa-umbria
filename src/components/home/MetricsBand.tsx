"use client";

import CountUp from "@/components/reactbits/CountUp/CountUp";

interface MetricsBandProps {
  seats: number;
  spaces: number;
  dishes: number;
  sections: number;
}

export function MetricsBand({ seats, spaces, dishes, sections }: MetricsBandProps) {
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
      <div className="container-x py-12 md:py-16">
        <p
          id="metrics-title"
          className="text-center text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-[#efe7db]/45"
        >
          Casa Umbría en cifras
        </p>
        <dl className="mt-9 grid grid-cols-2 gap-y-10 md:grid-cols-4 md:gap-y-0 md:divide-x md:divide-[#efe7db]/10">
          {metrics.map((metric, index) => (
            <div
              key={metric.label}
              className="flex flex-col-reverse items-center justify-center px-3 text-center"
            >
              <dt className="mt-4 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#e2684d]">
                {metric.label}
              </dt>
              <dd className="font-display text-[clamp(3.1rem,6vw,5.2rem)] font-normal leading-none tracking-[-0.045em] text-[#efe7db] tabular-nums">
                <CountUp
                  to={metric.value}
                  from={0}
                  duration={1.5}
                  delay={index * 0.1}
                  easing="easeOut"
                  trigger="view"
                />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
