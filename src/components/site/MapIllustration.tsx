export function MapIllustration({ name, city }: { name: string; city?: string | null }) {
  return (
    <div className="relative overflow-hidden rounded-[3px] border border-line bg-[#ebe6da]">
      <svg
        viewBox="0 0 640 420"
        className="h-auto w-full"
        role="img"
        aria-label={`Ilustración del plano de ubicación de ${name} en ${city || "Madrid"}`}
      >
        <rect width="640" height="420" fill="#ebe6da" />
        {/* Parques y manzanas */}
        <path d="M430 20h190v120c-60 16-120 2-190-26Z" fill="#c4cdb8" />
        <path d="M-10 250c90-36 170-22 232 18l-16 152H-10Z" fill="#c4cdb8" />
        <g fill="#ded8ca">
          <rect x="80" y="52" width="74" height="52" rx="3" transform="rotate(-8 80 52)" />
          <rect x="190" y="44" width="92" height="46" rx="3" transform="rotate(-8 190 44)" />
          <rect x="330" y="176" width="64" height="58" rx="3" />
          <rect x="424" y="188" width="70" height="52" rx="3" />
          <rect x="510" y="160" width="78" height="64" rx="3" />
          <rect x="284" y="276" width="70" height="54" rx="3" />
          <rect x="424" y="282" width="58" height="64" rx="3" />
          <rect x="512" y="274" width="82" height="62" rx="3" />
          <rect x="74" y="132" width="76" height="54" rx="3" transform="rotate(-8 74 132)" />
          <rect x="250" y="112" width="82" height="50" rx="3" transform="rotate(-8 250 112)" />
        </g>
        {/* Calles principales */}
        <g fill="none" stroke="#f9f7f2" strokeLinecap="round">
          <path d="M-20 292C160 262 440 226 660 172" strokeWidth="26" />
          <path d="M-20 292C160 262 440 226 660 172" stroke="#d8c9ad" strokeWidth="2.5" strokeDasharray="10 12" />
          <path d="M178 -20C196 120 244 262 352 440" strokeWidth="18" />
          <path d="M454 -20C458 130 506 280 574 440" strokeWidth="16" />
          <path d="M-10 104C150 84 330 60 660 24" strokeWidth="12" />
          <path d="M-10 382C120 352 282 348 660 350" strokeWidth="12" />
          <path d="M320 124C372 154 476 160 660 120" strokeWidth="8" />
          <path d="M62 296C90 332 122 372 150 440" strokeWidth="8" />
          <path d="M300 -10C292 70 300 140 320 210" strokeWidth="7" />
        </g>
        {/* Río / bulevar */}
        <path
          d="M-10 400C150 346 330 336 660 290"
          fill="none"
          stroke="#cfd9dc"
          strokeWidth="15"
          strokeLinecap="round"
        />
        {/* Etiquetas */}
        <text x="44" y="326" fill="#8b826f" fontSize="10" fontFamily="var(--font-manrope)" letterSpacing="1.6">
          CALLE DE ALCALÁ
        </text>
        <text x="468" y="44" fill="#73816c" fontSize="10" fontFamily="var(--font-manrope)" letterSpacing="1.6">
          PARQUE DEL RETIRO
        </text>
        <text x="452" y="330" fill="#8b826f" fontSize="10" fontFamily="var(--font-manrope)" letterSpacing="1.6">
          PASEO DEL PRADO
        </text>

        {/* Marcador */}
        <g transform="translate(368 212)">
          <circle r="46" fill="#c5a46d" opacity="0.16" />
          <circle r="28" fill="#c5a46d" opacity="0.22" />
          <path
            d="M0 8c-10-12-17-21-17-31a17 17 0 1 1 34 0c0 10-7 19-17 31Z"
            fill="#142820"
            stroke="#f3efe5"
            strokeWidth="2"
          />
          <circle cy="-23" r="5.5" fill="#c5a46d" />
          <g transform="translate(0 34)">
            <rect x="-76" y="-14" width="152" height="34" rx="17" fill="#142820" />
            <text
              textAnchor="middle"
              y="8"
              fill="#f3efe5"
              fontSize="11.5"
              fontWeight="600"
              fontFamily="var(--font-manrope)"
              letterSpacing="0.4"
            >
              {name}
            </text>
          </g>
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-forest/10" />
    </div>
  );
}
