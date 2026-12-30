export function EducationIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[390px] select-none" aria-hidden="true">
      <svg
        viewBox="0 0 420 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full drop-shadow-[0_18px_36px_rgba(16,42,68,0.22)]"
      >
        <defs>
          {/* Soft floor shadow */}
          <radialGradient id="eduFloorGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          {/* Tablet screen gradient */}
          <linearGradient id="tabletScreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EEF2FF" />
          </linearGradient>

          {/* Tablet body gradient */}
          <linearGradient id="tabletBezelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>

          {/* Royal blue 3D shape */}
          <linearGradient id="skyBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B8F00F" />
            <stop offset="100%" stopColor="#84CC16" />
          </linearGradient>

          {/* Coral-orange 3D accent */}
          <linearGradient id="coralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D9F99D" />
            <stop offset="100%" stopColor="#B8F00F" />
          </linearGradient>

          {/* Soft lime/ice accent */}
          <linearGradient id="softPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#C7D2FE" />
          </linearGradient>

          {/* Book cover gradient */}
          <linearGradient id="bookCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B5BFF" />
            <stop offset="100%" stopColor="#0023BC" />
          </linearGradient>

          {/* Cap mortarboard gradient */}
          <linearGradient id="capTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1F2937" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>

          {/* Notepad gradient */}
          <linearGradient id="notepadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6F1FA" />
          </linearGradient>
        </defs>

        {/* Ambient floating geometric shapes behind scene */}
        <circle cx="72" cy="72" r="24" fill="#FFFFFF" fillOpacity="0.09" />
        <circle cx="356" cy="84" r="18" fill="url(#softPinkGrad)" fillOpacity="0.92" />
        <circle cx="356" cy="84" r="10" fill="#FFFFFF" fillOpacity="0.28" />
        <circle cx="378" cy="218" r="12" fill="url(#skyBlueGrad)" fillOpacity="0.95" />
        <circle cx="52" cy="202" r="10" fill="url(#coralGrad)" fillOpacity="0.95" />

        {/* Geometric rings & diamonds */}
        <circle
          cx="332"
          cy="44"
          r="9"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="3"
        />
        <rect
          x="38"
          cy="128"
          y="128"
          width="14"
          height="14"
          rx="3"
          transform="rotate(35 45 135)"
          fill="#9ED4F8"
          fillOpacity="0.8"
        />
        <path
          d="M366 142L374 142M370 138L370 146"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <path
          d="M90 278L98 278M94 274L94 282"
          stroke="#FFD0DC"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Ground soft shadow ellipse */}
        <ellipse cx="212" cy="304" rx="156" ry="22" fill="url(#eduFloorGlow)" />

        {/* ==================== MAIN 3D TABLET / PORTAL DEVICE ==================== */}
        <g transform="translate(108 74)">
          {/* 3D thickness extrusion edge */}
          <rect x="6" y="10" width="212" height="162" rx="22" fill="#171717" />
          {/* Main tablet bezel */}
          <rect x="0" y="0" width="212" height="162" rx="20" fill="url(#tabletBezelGrad)" />
          {/* Inner glossy screen */}
          <rect x="12" y="12" width="188" height="138" rx="12" fill="url(#tabletScreenGrad)" />

          {/* Top tablet camera dot */}
          <circle cx="106" cy="6" r="2" fill="#7EB3D6" />

          {/* Mini EduCore Portal UI inside tablet */}
          {/* Mini sidebar */}
          <rect x="12" y="12" width="42" height="138" rx="12" fill="#0023BC" />
          <rect x="44" y="12" width="10" height="138" fill="#0023BC" />
          <circle cx="33" cy="30" r="8" fill="#FFFFFF" fillOpacity="0.22" />
          <circle cx="33" cy="30" r="4" fill="#FFFFFF" />
          <rect x="21" y="50" width="24" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.88" />
          <rect x="21" y="63" width="20" height="4" rx="2" fill="#C7D2FE" fillOpacity="0.65" />
          <rect x="21" y="75" width="22" height="4" rx="2" fill="#C7D2FE" fillOpacity="0.65" />
          <rect x="21" y="87" width="18" height="4" rx="2" fill="#C7D2FE" fillOpacity="0.65" />
          <rect x="21" y="99" width="21" height="4" rx="2" fill="#C7D2FE" fillOpacity="0.65" />

          {/* Top header bar inside screen */}
          <rect x="64" y="23" width="66" height="8" rx="4" fill="#000000" fillOpacity="0.85" />
          <rect x="158" y="21" width="32" height="12" rx="6" fill="#EEF2FF" stroke="#C7D2FE" />
          <rect x="165" y="25" width="18" height="4" rx="2" fill="#0023BC" />

          {/* 3 mini KPI cards */}
          <rect x="64" y="42" width="38" height="30" rx="7" fill="#FFFFFF" stroke="#D4D8E8" />
          <rect x="70" y="49" width="16" height="4" rx="2" fill="#9ED4F8" />
          <rect x="70" y="58" width="24" height="7" rx="3" fill="#000000" />

          <rect x="108" y="42" width="38" height="30" rx="7" fill="#FFFFFF" stroke="#D4D8E8" />
          <rect x="114" y="49" width="18" height="4" rx="2" fill="#FFA285" />
          <rect x="114" y="58" width="22" height="7" rx="3" fill="#0023BC" />

          <rect x="152" y="42" width="38" height="30" rx="7" fill="#FFFFFF" stroke="#D4D8E8" />
          <rect x="158" y="49" width="14" height="4" rx="2" fill="#6EE7B7" />
          <rect x="158" y="58" width="24" height="7" rx="3" fill="#10B981" />

          {/* Mini attendance & marks bar chart card */}
          <rect x="64" y="80" width="126" height="58" rx="8" fill="#FFFFFF" stroke="#D4D8E8" />
          <rect x="73" y="89" width="44" height="4.5" rx="2.2" fill="#000000" fillOpacity="0.7" />
          <rect x="74" y="114" width="12" height="16" rx="3" fill="#C7D2FE" />
          <rect x="92" y="106" width="12" height="24" rx="3" fill="#7EB3D6" />
          <rect x="110" y="99" width="12" height="31" rx="3" fill="#0023BC" />
          <rect x="128" y="108" width="12" height="22" rx="3" fill="#FFA285" />
          <rect x="146" y="95" width="12" height="35" rx="3" fill="#0023BC" />
          <rect x="164" y="102" width="12" height="28" rx="3" fill="#F596AE" />
        </g>

        {/* ==================== 3D GRADUATION CAP (TOP-LEFT) ==================== */}
        <g transform="translate(56 26) rotate(-11 64 46)">
          {/* Cap base cylinder */}
          <path
            d="M36 52V74C36 82 50 88 68 88C86 88 100 82 100 74V52H36Z"
            fill="#000000"
          />
          <ellipse cx="68" cy="74" rx="32" ry="9" fill="#263B63" />
          {/* Mortarboard diamond top with 3D rim */}
          <path d="M68 20L128 46L68 72L8 46L68 20Z" fill="#171717" transform="translate(0 4)" />
          <path d="M68 18L128 44L68 70L8 44L68 18Z" fill="url(#capTopGrad)" />
          {/* Highlight bevel on top */}
          <path
            d="M68 22L118 44L68 65L18 44L68 22Z"
            stroke="#7EB3D6"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Coral tassel cord + drop */}
          <circle cx="68" cy="44" r="4.5" fill="url(#coralGrad)" />
          <path
            d="M68 44C88 47 104 54 110 66V84"
            stroke="#FFA285"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <rect x="105" y="81" width="10" height="16" rx="5" fill="url(#coralGrad)" />
        </g>

        {/* ==================== SPIRAL NOTEPAD (UPPER-RIGHT) ==================== */}
        <g transform="translate(286 92) rotate(9 46 60)">
          {/* Drop shadow */}
          <rect x="6" y="8" width="84" height="106" rx="12" fill="#000000" fillOpacity="0.22" />
          {/* Card body */}
          <rect x="0" y="0" width="84" height="106" rx="12" fill="url(#notepadGrad)" />
          {/* Header tint */}
          <path
            d="M0 12C0 5.37 5.37 0 12 0H72C78.63 0 84 5.37 84 12V24H0V12Z"
            fill="#EEF2FF"
          />
          {/* Spiral rings */}
          {[14, 30, 46, 62].map((rx) => (
            <g key={rx}>
              <circle cx={rx + 4} cy="8" r="3.2" fill="#0023BC" fillOpacity="0.35" />
              <rect x={rx + 1.5} y="-6" width="5" height="14" rx="2.5" fill="url(#coralGrad)" />
            </g>
          ))}
          {/* Checklist rows */}
          <circle cx="18" cy="42" r="5" fill="#10B981" />
          <path
            d="M15.8 42L17.4 43.6L20.5 40.5"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="29" y="39" width="41" height="5.5" rx="2.75" fill="#0023BC" fillOpacity="0.7" />

          <circle cx="18" cy="60" r="5" fill="#10B981" />
          <path
            d="M15.8 60L17.4 61.6L20.5 58.5"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="29" y="57" width="35" height="5.5" rx="2.75" fill="#7EB3D6" />

          <circle cx="18" cy="78" r="5" fill="url(#softPinkGrad)" />
          <rect x="29" y="75" width="38" height="5.5" rx="2.75" fill="#CBDCEB" />

          {/* Bottom accent bar */}
          <rect x="14" y="92" width="56" height="5" rx="2.5" fill="#C7D2FE" />
        </g>

        {/* ==================== OPEN 3D TEXTBOOK (BOTTOM-LEFT) ==================== */}
        <g transform="translate(54 198) rotate(-6 88 50)">
          {/* Outer hard cover */}
          <path
            d="M12 36L88 22L164 36L154 98L88 86L22 98L12 36Z"
            fill="url(#bookCoverGrad)"
          />
          {/* Left fanned pages */}
          <path
            d="M20 30C44 21 68 22 88 30V84C68 77 44 76 26 84L20 30Z"
            fill="#FFFFFF"
          />
          <path
            d="M24 25C46 17 69 18 88 27V81C69 74 46 73 29 80L24 25Z"
            fill="#F4F6FC"
          />
          {/* Right fanned pages */}
          <path
            d="M156 30C132 21 108 22 88 30V84C108 77 132 76 150 84L156 30Z"
            fill="#EEF2FF"
          />
          <path
            d="M152 25C130 17 107 18 88 27V81C107 74 130 73 147 80L152 25Z"
            fill="#FFFFFF"
          />
          {/* Center spine fold */}
          <path d="M88 27V84" stroke="#CBDCEB" strokeWidth="2" />

          {/* Coral bookmark ribbon */}
          <path d="M114 23V62L121 56L128 62V23H114Z" fill="url(#coralGrad)" />

          {/* Printed textbook lines on left page */}
          <rect x="36" y="37" width="36" height="4" rx="2" fill="#0023BC" fillOpacity="0.65" />
          <rect x="38" y="47" width="34" height="3.5" rx="1.75" fill="#A5B4FC" />
          <rect x="39" y="56" width="28" height="3.5" rx="1.75" fill="#A5B4FC" />
          <rect x="40" y="65" width="32" height="3.5" rx="1.75" fill="#A5B4FC" />

          {/* Right page tiny diagram */}
          <rect x="102" y="68" width="34" height="3.5" rx="1.75" fill="#A5B4FC" />
          <rect x="102" y="42" width="9" height="18" rx="3" fill="#9ED4F8" />
          <rect x="132" y="48" width="9" height="12" rx="3" fill="#F596AE" />
        </g>

        {/* ==================== 3D ANGLED PENCIL (BOTTOM-RIGHT) ==================== */}
        <g transform="translate(232 216) rotate(-26 62 34)">
          {/* Soft shadow */}
          <rect x="18" y="28" width="114" height="18" rx="9" fill="#000000" fillOpacity="0.2" />
          {/* Pink eraser */}
          <rect x="114" y="14" width="22" height="18" rx="6" fill="url(#softPinkGrad)" />
          {/* Metallic ferrule */}
          <rect x="104" y="14" width="12" height="18" fill="#D4D8E8" />
          <rect x="108" y="14" width="2" height="18" fill="#94A3B8" fillOpacity="0.5" />
          {/* Coral pencil shaft */}
          <rect x="32" y="14" width="72" height="18" fill="url(#coralGrad)" />
          <rect x="32" y="18" width="72" height="5" fill="#FFB9A1" fillOpacity="0.55" />
          {/* Sharpened wooden cone */}
          <path d="M32 14L10 23L32 32V14Z" fill="#FDE4C8" />
          {/* Navy graphite tip */}
          <path d="M18 19.7L10 23L18 26.3V19.7Z" fill="#000000" />
        </g>

        {/* Floating accent badge bottom-center */}
        <g transform="translate(178 242)">
          <rect x="0" y="0" width="76" height="30" rx="15" fill="#FFFFFF" />
          <circle cx="16" cy="15" r="7" fill="#EEF2FF" />
          <path
            d="M13 15L15 17L19 13"
            stroke="#0023BC"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="29" y="11" width="34" height="3.5" rx="1.75" fill="#000000" />
          <rect x="29" y="17" width="24" height="3" rx="1.5" fill="#7EB3D6" />
        </g>
      </svg>
    </div>
  );
}
