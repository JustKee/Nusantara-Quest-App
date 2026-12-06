import { REGIONS } from '../data/regions';
import { Language, RegionId } from '../types';

interface IndonesiaMapSvgProps {
  playerLevel: number;
  selectedRegion: RegionId;
  stamps: Record<string, { earnedAt: string; bestScore: number }>;
  language: Language;
  onSelectRegion: (id: RegionId) => void;
}

/**
 * Stylized, cartographically recognizable vector map of Indonesia's 7 main island regions.
 * Supports keyboard focus and click/tap selection with clear visual states:
 * locked (muted indigo dashed), unlocked (warm gold trim), stamped (rich crimson + gold star).
 */
const ISLAND_PATHS: Record<RegionId, string[]> = {
  sumatra: [
    'M56 76 C68 68, 86 78, 102 95 C120 114, 140 135, 166 158 C186 176, 204 198, 214 222 C200 232, 182 224, 166 208 C142 186, 118 164, 96 138 C76 116, 56 96, 56 76 Z',
    'M210 175 C218 172, 224 182, 218 190 C210 192, 205 182, 210 175 Z', // Bangka
  ],
  java: [
    'M222 238 C248 232, 282 238, 314 244 C342 248, 368 248, 386 254 C382 268, 356 270, 326 268 C290 264, 250 260, 220 252 Z',
    'M356 239 C368 236, 378 240, 376 245 C366 246, 356 244, 356 239 Z', // Madura
  ],
  'bali-nt': [
    'M392 256 C400 254, 408 258, 406 266 C398 269, 391 264, 392 256 Z', // Bali
    'M412 258 C420 256, 427 262, 424 268 C417 270, 411 265, 412 258 Z', // Lombok
    'M432 259 C446 256, 458 261, 456 269 C444 271, 432 267, 432 259 Z', // Sumbawa
    'M466 262 C486 258, 506 260, 512 268 C496 273, 474 271, 466 262 Z', // Flores
    'M452 278 C464 276, 474 282, 470 290 C458 292, 449 286, 452 278 Z', // Sumba
    'M504 285 C522 277, 540 274, 546 282 C534 294, 514 298, 504 285 Z', // Timor
  ],
  kalimantan: [
    'M298 118 C320 96, 356 82, 392 86 C418 90, 432 114, 424 142 C416 168, 402 192, 380 202 C352 210, 318 206, 294 192 C278 176, 276 142, 298 118 Z',
  ],
  sulawesi: [
    'M462 126 C482 118, 516 112, 536 122 C538 130, 518 134, 496 138 C494 152, 510 156, 524 166 C520 176, 502 174, 492 166 C488 184, 500 198, 506 214 C498 222, 488 212, 484 194 C476 202, 476 216, 468 224 C458 222, 458 202, 464 182 C458 164, 454 142, 462 126 Z',
  ],
  maluku: [
    'M576 124 C586 118, 594 128, 590 144 C598 148, 596 158, 586 156 C580 166, 572 162, 574 148 C568 142, 568 130, 576 124 Z', // Halmahera
    'M562 184 C576 180, 588 186, 584 196 C572 200, 560 194, 562 184 Z', // Buru
    'M592 184 C612 178, 632 182, 634 192 C618 198, 598 196, 592 184 Z', // Seram
    'M612 232 C620 228, 628 234, 624 242 C616 244, 610 238, 612 232 Z', // Tanimbar
  ],
  papua: [
    'M652 152 C672 142, 694 148, 706 164 C732 158, 768 160, 796 174 C806 196, 804 226, 794 246 C770 248, 748 236, 728 224 C704 218, 682 206, 668 192 C650 186, 642 168, 652 152 Z',
  ],
};

export function IndonesiaMapSvg({
  playerLevel,
  selectedRegion,
  stamps,
  language,
  onSelectRegion,
}: IndonesiaMapSvgProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#D4A446]/40 bg-[#0B1424] p-2 sm:p-4">
      <svg
        viewBox="0 0 850 340"
        className="h-auto w-full select-none"
        role="img"
        aria-label={language === 'id' ? 'Peta interaktif 7 pulau utama Indonesia' : 'Interactive map of Indonesia’s 7 main island regions'}
      >
        <defs>
          <radialGradient id="sea-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#1B2E52" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#0A1221" stopOpacity="0.95" />
          </radialGradient>
          <pattern id="sea-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#D4A446" strokeOpacity="0.06" strokeWidth="0.8" />
          </pattern>
        </defs>

        {/* Sea background & vintage cartographic grid */}
        <rect x="0" y="0" width="850" height="340" rx="14" fill="url(#sea-glow)" />
        <rect x="0" y="0" width="850" height="340" rx="14" fill="url(#sea-grid)" />

        {/* Subtle Equator line */}
        <line
          x1="20"
          y1="146"
          x2="830"
          y2="146"
          stroke="#D4A446"
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <text x="30" y="138" fill="#D4A446" fillOpacity="0.38" fontSize="9" fontFamily="Plus Jakarta Sans, sans-serif">
          0° EQUATOR
        </text>

        {/* Decorative maritime trade routes linking unlocked regions */}
        <path
          d="M170 175 Q225 225 295 250 T430 266 M305 245 Q338 195 360 155 M382 152 Q435 156 485 162 M505 168 Q550 175 595 186 M622 188 Q665 184 720 192"
          fill="none"
          stroke="#D4A446"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeDasharray="3 5"
        />

        {/* Decorative compass rose (bottom-left) */}
        <g transform="translate(74, 276)" opacity="0.45" aria-hidden="true">
          <circle cx="0" cy="0" r="22" stroke="#D4A446" strokeWidth="0.9" fill="none" />
          <path d="M0 -18 L3.8 -3.8 L18 0 L3.8 3.8 L0 18 L-3.8 3.8 L-18 0 L-3.8 -3.8 Z" stroke="#EAC77A" strokeWidth="1" fill="rgba(212,164,70,0.12)" />
          <text x="0" y="-25" textAnchor="middle" fill="#EAC77A" fontSize="8" fontWeight="600">
            N
          </text>
        </g>

        {/* Interactive Island Regions */}
        {REGIONS.map((region) => {
          const unlocked = playerLevel >= region.unlockLevel;
          const stamped = Boolean(stamps[region.id]);
          const selected = selectedRegion === region.id;
          const paths = ISLAND_PATHS[region.id];

          const fill = stamped
            ? '#9B2030'
            : unlocked
            ? selected
              ? '#314D80'
              : '#22365C'
            : '#142038';

          const stroke = selected
            ? '#F6DA93'
            : stamped
            ? '#EAC77A'
            : unlocked
            ? '#D4A446'
            : '#344A75';

          const label = language === 'id' ? region.nameId : region.name;

          return (
            <g
              key={region.id}
              role="button"
              tabIndex={0}
              aria-label={`${label}${stamped ? ' — Stamp earned' : unlocked ? ' — Unlocked' : ` — Unlocks at Level ${region.unlockLevel}`}`}
              aria-pressed={selected}
              onClick={() => onSelectRegion(region.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectRegion(region.id);
                }
              }}
              className="cursor-pointer transition-opacity focus:outline-none"
            >
              {paths.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={selected ? 2.8 : stamped ? 2 : 1.4}
                  strokeDasharray={unlocked ? undefined : '4 3'}
                  className="transition-all duration-200 hover:brightness-125"
                />
              ))}

              {/* Center marker pin / stamp star */}
              <g transform={`translate(${region.labelX}, ${region.labelY})`}>
                <circle
                  r={selected ? 11 : 8.5}
                  fill={stamped ? '#EAC77A' : unlocked ? '#0D1526' : '#0B1221'}
                  stroke={selected ? '#F5EFE0' : stamped ? '#9B2030' : unlocked ? '#EAC77A' : '#4A608A'}
                  strokeWidth="1.6"
                />
                {stamped ? (
                  <path
                    d="M0 -4.8 L1.4 -1.4 L4.8 0 L1.4 1.4 L0 4.8 L-1.4 1.4 L-4.8 0 L-1.4 -1.4 Z"
                    fill="#6E1420"
                  />
                ) : unlocked ? (
                  <circle r="2.8" fill="#EAC77A" />
                ) : (
                  <text
                    y="3"
                    textAnchor="middle"
                    fill="#7F91B2"
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {region.unlockLevel}
                  </text>
                )}
              </g>

              {/* Island Label */}
              <text
                x={region.labelX}
                y={region.id === 'java' || region.id === 'bali-nt' ? region.labelY + 28 : region.labelY - 16}
                textAnchor="middle"
                fill={selected ? '#F6DA93' : unlocked ? '#F5EFE0' : '#7F91B2'}
                fontSize="11.5"
                fontWeight={selected ? '700' : '600'}
                fontFamily="Plus Jakarta Sans, sans-serif"
                className="pointer-events-none"
              >
                {region.id === 'bali-nt' ? 'Bali · NT' : label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Quiet map legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] text-[#C8BEAB]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-[#4A608A] bg-[#142038]" />
          {language === 'id' ? 'Terkunci (angka = level)' : 'Locked (number = level)'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-[#D4A446] bg-[#22365C]" />
          {language === 'id' ? 'Terbuka' : 'Unlocked'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-[#EAC77A] bg-[#9B2030]" />
          {language === 'id' ? 'Cap Diraih' : 'Stamp Earned'}
        </span>
      </div>
    </div>
  );
}
