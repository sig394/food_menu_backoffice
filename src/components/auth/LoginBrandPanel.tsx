export function LoginBrandPanel() {
  return (
    <div className="relative w-full md:basis-[55%] flex items-center justify-center overflow-hidden">
      {/* Gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 55% at 22% 12%, #d9613e 0%, transparent 62%),
            radial-gradient(ellipse 65% 70% at 82% 88%, #5e1e0a 0%, transparent 58%),
            radial-gradient(ellipse 100% 100% at 50% 45%, #9c3921 0%, transparent 90%),
            #7a2c18
          `,
        }}
      />

      {/* Italian tile pattern */}
      <svg
        className="absolute inset-0 w-full h-full z-[1] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="tile" x="0" y="0" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M24 2 L46 24 L24 46 L2 24 Z"
              fill="none"
              stroke="rgba(243,235,218,0.09)"
              strokeWidth="0.6"
            />
            <path
              d="M24 14 L34 24 L24 34 L14 24 Z"
              fill="rgba(243,235,218,0.03)"
              stroke="rgba(243,235,218,0.07)"
              strokeWidth="0.5"
            />
            <circle cx="24" cy="24" r="2" fill="rgba(243,235,218,0.05)" />
            <circle cx="0" cy="0" r="1.5" fill="rgba(243,235,218,0.05)" />
            <circle cx="48" cy="0" r="1.5" fill="rgba(243,235,218,0.05)" />
            <circle cx="0" cy="48" r="1.5" fill="rgba(243,235,218,0.05)" />
            <circle cx="48" cy="48" r="1.5" fill="rgba(243,235,218,0.05)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tile)" />
      </svg>

      {/* Grain texture */}
      <svg
        className="absolute inset-0 w-full h-full z-[2] pointer-events-none mix-blend-overlay"
        style={{ opacity: 0.55 }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="gf" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78 0.78"
            numOctaves={4}
            seed={7}
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.95  0 0 0 0 0.85  0 0 0 0 0.72  0 0 0 0.14 0"
            in="noise"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#gf)" />
      </svg>

      {/* Vignette */}
      <div
        className="absolute inset-0 z-[3] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 110% 110% at 50% 50%, transparent 38%, rgba(14,4,0,0.42) 100%)',
        }}
      />

      {/* Foreground content */}
      <div className="relative z-[4] flex flex-col items-center text-center px-6 py-8 md:px-[52px] md:py-14">
        {/* Ornament — hidden on mobile */}
        <div className="hidden md:flex items-center gap-3.5 mb-5">
          <div className="w-11 h-px bg-cream/45" />
          <div className="w-1.5 h-1.5 bg-cream/65 rotate-45 shrink-0" />
          <div className="w-11 h-px bg-cream/45" />
        </div>

        {/* Wordmark */}
        <p
          className="font-display font-light leading-none text-cream mb-1.5"
          style={{
            fontSize: 'clamp(52px, 7vw, 82px)',
            letterSpacing: '0.16em',
            textShadow: '0 4px 36px rgba(0,0,0,0.28)',
          }}
        >
          Food Menu
        </p>
        <p
          className="font-display font-normal text-cream/50 mb-0 md:mb-[52px]"
          style={{ fontSize: '10.5px', letterSpacing: '0.48em', textTransform: 'uppercase' }}
        >
          Gestión de Restaurante
        </p>

        {/* Olive branch — hidden on mobile */}
        <svg
          className="hidden md:block mb-[46px]"
          width="300"
          height="210"
          viewBox="0 0 300 210"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          style={{ filter: 'drop-shadow(0 6px 28px rgba(0,0,0,0.25))' }}
        >
          <path
            d="M80 210 L80 90 Q150 10 220 90 L220 210"
            fill="rgba(255,240,215,0.032)"
            stroke="rgba(243,235,218,0.07)"
            strokeWidth="1"
          />

          <g opacity="0.22">
            <ellipse
              cx="54"
              cy="168"
              rx="20"
              ry="7"
              fill="rgba(190,215,130,0.9)"
              transform="rotate(-38 54 168)"
            />
            <ellipse
              cx="248"
              cy="150"
              rx="18"
              ry="6.5"
              fill="rgba(180,210,120,0.9)"
              transform="rotate(32 248 150)"
            />
            <ellipse
              cx="238"
              cy="75"
              rx="16"
              ry="6"
              fill="rgba(185,210,125,0.9)"
              transform="rotate(47 238 75)"
            />
            <ellipse
              cx="62"
              cy="78"
              rx="15"
              ry="5.5"
              fill="rgba(180,208,120,0.9)"
              transform="rotate(-42 62 78)"
            />
          </g>

          <path
            d="M168 205 C158 185 145 165 140 145 C133 120 136 98 130 76 C124 56 113 42 106 22"
            stroke="rgba(243,235,218,0.68)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M154 168 C170 160 188 154 210 146"
            stroke="rgba(243,235,218,0.62)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M142 138 C124 130 108 126 88 118"
            stroke="rgba(243,235,218,0.62)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M133 108 C150 98 166 93 185 86"
            stroke="rgba(243,235,218,0.58)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M127 84 C112 76 98 72 82 64"
            stroke="rgba(243,235,218,0.58)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M116 52 C128 42 137 36 148 26"
            stroke="rgba(243,235,218,0.52)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M110 40 C100 32 93 26 86 16"
            stroke="rgba(243,235,218,0.52)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          <g opacity="0.62">
            <ellipse
              cx="188"
              cy="149"
              rx="21"
              ry="7.5"
              fill="rgba(108,140,55,0.9)"
              transform="rotate(-22 188 149)"
            />
            <ellipse
              cx="208"
              cy="143"
              rx="18"
              ry="6.5"
              fill="rgba(90,122,44,0.85)"
              transform="rotate(-18 208 143)"
            />
            <ellipse
              cx="112"
              cy="122"
              rx="20"
              ry="7"
              fill="rgba(112,144,57,0.9)"
              transform="rotate(18 112 122)"
            />
            <ellipse
              cx="90"
              cy="116"
              rx="17"
              ry="6.5"
              fill="rgba(92,124,46,0.85)"
              transform="rotate(22 90 116)"
            />
            <ellipse
              cx="168"
              cy="94"
              rx="19"
              ry="6.5"
              fill="rgba(106,138,54,0.88)"
              transform="rotate(-28 168 94)"
            />
            <ellipse
              cx="184"
              cy="87"
              rx="16"
              ry="6"
              fill="rgba(88,120,44,0.8)"
              transform="rotate(-23 184 87)"
            />
            <ellipse
              cx="100"
              cy="69"
              rx="18"
              ry="6.5"
              fill="rgba(108,140,56,0.88)"
              transform="rotate(28 100 69)"
            />
            <ellipse
              cx="83"
              cy="63"
              rx="15"
              ry="5.5"
              fill="rgba(88,120,44,0.8)"
              transform="rotate(32 83 63)"
            />
          </g>

          <g opacity="0.92">
            <ellipse
              cx="150"
              cy="158"
              rx="23"
              ry="8"
              fill="rgba(130,162,68,0.95)"
              transform="rotate(12 150 158)"
            />
            <ellipse
              cx="142"
              cy="132"
              rx="22"
              ry="8"
              fill="rgba(122,154,64,0.92)"
              transform="rotate(-9 142 132)"
            />
            <ellipse
              cx="135"
              cy="107"
              rx="21"
              ry="7.5"
              fill="rgba(126,158,66,0.9)"
              transform="rotate(13 135 107)"
            />
            <ellipse
              cx="128"
              cy="82"
              rx="20"
              ry="7"
              fill="rgba(118,150,62,0.9)"
              transform="rotate(-11 128 82)"
            />
            <ellipse
              cx="120"
              cy="56"
              rx="17"
              ry="6.5"
              fill="rgba(112,144,58,0.85)"
              transform="rotate(16 120 56)"
            />
            <ellipse
              cx="108"
              cy="28"
              rx="14"
              ry="5.5"
              fill="rgba(104,136,54,0.8)"
              transform="rotate(-6 108 28)"
            />
            <ellipse
              cx="147"
              cy="28"
              rx="13"
              ry="5"
              fill="rgba(116,148,60,0.8)"
              transform="rotate(-14 147 28)"
            />
            <ellipse
              cx="87"
              cy="18"
              rx="12"
              ry="4.5"
              fill="rgba(108,140,56,0.78)"
              transform="rotate(10 87 18)"
            />
          </g>

          <line
            x1="154"
            y1="155"
            x2="160"
            y2="149"
            stroke="rgba(243,235,218,0.45)"
            strokeWidth="0.9"
          />
          <line
            x1="144"
            y1="129"
            x2="148"
            y2="123"
            stroke="rgba(243,235,218,0.45)"
            strokeWidth="0.9"
          />
          <line
            x1="136"
            y1="104"
            x2="141"
            y2="98"
            stroke="rgba(243,235,218,0.45)"
            strokeWidth="0.9"
          />
          <line
            x1="174"
            y1="91"
            x2="178"
            y2="86"
            stroke="rgba(243,235,218,0.4)"
            strokeWidth="0.9"
          />
          <line x1="98" y1="66" x2="102" y2="60" stroke="rgba(243,235,218,0.4)" strokeWidth="0.9" />

          <ellipse
            cx="161"
            cy="146"
            rx="5"
            ry="7.5"
            fill="rgba(60,80,28,0.88)"
            transform="rotate(8 161 146)"
          />
          <ellipse
            cx="148"
            cy="120"
            rx="4.5"
            ry="7"
            fill="rgba(68,88,32,0.85)"
            transform="rotate(-6 148 120)"
          />
          <ellipse
            cx="141"
            cy="95"
            rx="4.5"
            ry="7"
            fill="rgba(64,84,30,0.82)"
            transform="rotate(10 141 95)"
          />
          <ellipse
            cx="178"
            cy="83"
            rx="4"
            ry="6.5"
            fill="rgba(58,76,26,0.78)"
            transform="rotate(-4 178 83)"
          />
          <ellipse
            cx="102"
            cy="57"
            rx="4"
            ry="6"
            fill="rgba(62,82,28,0.78)"
            transform="rotate(14 102 57)"
          />
        </svg>

        {/* Tagline — hidden on mobile */}
        <p
          className="hidden md:block font-display italic font-light text-cream/68"
          style={{ fontSize: '19.5px', lineHeight: 1.65, letterSpacing: '0.02em' }}
        >
          Gestiona tu restaurante
          <br />
          con elegancia
        </p>
      </div>
    </div>
  )
}
