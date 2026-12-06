import { EquippedAvatar } from '../types';

interface WayangAvatarProps {
  avatar: EquippedAvatar;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Stylized, friendly Wayang-inspired customizable SVG portrait supporting
 * traditional Indonesian headpieces, clothing, and handheld accessories.
 */
export function WayangAvatar({ avatar, size = 'md', className = '' }: WayangAvatarProps) {
  const dims =
    size === 'sm' ? 'h-14 w-14' : size === 'lg' ? 'h-48 w-48 sm:h-56 sm:w-56' : 'h-24 w-24';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#EAC77A] bg-gradient-to-b from-[#1E2E52] via-[#142038] to-[#0B1221] shadow-[0_0_24px_-8px_rgba(212,164,70,0.45)] ${dims} ${className}`}
    >
      <svg viewBox="0 0 160 160" className="h-full w-full" role="img" aria-label="Player Wayang avatar">
        {/* Subtle golden halo ring */}
        <circle cx="80" cy="80" r="68" stroke="#D4A446" strokeOpacity="0.28" strokeWidth="1.4" strokeDasharray="3 4" fill="none" />
        <circle cx="80" cy="68" r="38" fill="#D4A446" fillOpacity="0.08" />

        {/* === CLOTHING LAYER === */}
        <g>
          {/* Base torso */}
          <path
            d="M34 156 C36 122, 54 106, 80 106 C106 106, 124 122, 126 156 Z"
            fill={
              avatar.clothing === 'cloth-kebaya'
                ? '#9B2030'
                : avatar.clothing === 'cloth-songket'
                ? '#6E1420'
                : avatar.clothing === 'cloth-cele'
                ? '#B22434'
                : avatar.clothing === 'cloth-parang'
                ? '#2B1F16'
                : avatar.clothing === 'cloth-ulos'
                ? '#1B2845'
                : '#1F345C'
            }
            stroke="#EAC77A"
            strokeWidth="2"
          />

          {/* Clothing motif details */}
          {avatar.clothing === 'cloth-parang' && (
            <g stroke="#D4A446" strokeWidth="2.2" opacity="0.85">
              <line x1="46" y1="150" x2="72" y2="112" />
              <line x1="62" y1="154" x2="92" y2="110" />
              <line x1="80" y1="154" x2="108" y2="114" />
              <line x1="98" y1="154" x2="118" y2="128" />
            </g>
          )}

          {avatar.clothing === 'cloth-kebaya' && (
            <g>
              <path d="M72 106 L80 156 L88 106" fill="#5D101B" stroke="#EAC77A" strokeWidth="1.5" />
              <circle cx="80" cy="122" r="3.5" fill="#F6DA93" />
              <circle cx="80" cy="134" r="3.2" fill="#F6DA93" />
              <circle cx="80" cy="146" r="3" fill="#F6DA93" />
            </g>
          )}

          {avatar.clothing === 'cloth-songket' && (
            <g stroke="#F2CC82" strokeWidth="1.6" fill="none">
              <path d="M46 130 H114 M42 142 H118" strokeOpacity="0.85" />
              <path d="M62 122 L68 130 L62 138 L56 130 Z M80 122 L86 130 L80 138 L74 130 Z M98 122 L104 130 L98 138 L92 130 Z" fill="#D4A446" fillOpacity="0.45" />
            </g>
          )}

          {avatar.clothing === 'cloth-ulos' && (
            <g>
              {/* Sacred Batak woven shoulder drape */}
              <path d="M52 108 L112 156 L96 156 L42 118 Z" fill="#8B1E2B" stroke="#EAC77A" strokeWidth="1.6" />
              <line x1="48" y1="114" x2="102" y2="156" stroke="#F5EFE0" strokeWidth="1.3" strokeDasharray="3 3" />
            </g>
          )}

          {avatar.clothing === 'cloth-cele' && (
            <g stroke="#F5EFE0" strokeWidth="1.2" strokeOpacity="0.55">
              <line x1="55" y1="112" x2="55" y2="155" />
              <line x1="72" y1="107" x2="72" y2="155" />
              <line x1="88" y1="107" x2="88" y2="155" />
              <line x1="105" y1="112" x2="105" y2="155" />
              <line x1="42" y1="126" x2="118" y2="126" />
              <line x1="38" y1="140" x2="122" y2="140" />
            </g>
          )}

          {/* Golden collar ornament (kalung sungsang) */}
          <path d="M64 108 Q80 120 96 108" stroke="#EAC77A" strokeWidth="2.5" fill="none" />
          <circle cx="80" cy="116" r="2.6" fill="#F6DA93" />
        </g>

        {/* === NECK & WAYANG-INSPIRED FACE === */}
        <rect x="72" y="92" width="16" height="17" rx="6" fill="#D7A77A" />
        {/* Hair base */}
        <ellipse cx="80" cy="64" rx="28" ry="27" fill="#18151A" />
        {/* Ears with small gold studs */}
        <circle cx="54" cy="74" r="5" fill="#D7A77A" />
        <circle cx="106" cy="74" r="5" fill="#D7A77A" />
        <circle cx="54" cy="77" r="1.8" fill="#EAC77A" />
        <circle cx="106" cy="77" r="1.8" fill="#EAC77A" />

        {/* Face oval */}
        <path
          d="M55 64 C55 46, 105 46, 105 64 C105 84, 94 98, 80 99 C66 98, 55 84, 55 64 Z"
          fill="#E4B88E"
          stroke="#B38155"
          strokeWidth="1.2"
        />
        {/* Graceful arched Wayang eyebrows */}
        <path d="M64 65 Q70 60 76 64" stroke="#241B17" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M84 64 Q90 60 96 65" stroke="#241B17" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Warm almond eyes */}
        <path d="M65 71 Q70.5 67.5 75.5 71 Q70.5 74 65 71 Z" fill="#1F1815" />
        <path d="M84.5 71 Q89.5 67.5 95 71 Q89.5 74 84.5 71 Z" fill="#1F1815" />
        <circle cx="71.5" cy="70.5" r="1" fill="#FFFFFF" />
        <circle cx="90.5" cy="70.5" r="1" fill="#FFFFFF" />
        {/* Subtle nose & warm smile */}
        <path d="M80 71 L79 79 L82 79.5" stroke="#B38155" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M72.5 85 Q80 90.5 87.5 85" stroke="#8C3D35" strokeWidth="1.9" strokeLinecap="round" fill="none" />

        {/* === HEADPIECE LAYER === */}
        {avatar.headpiece === 'head-blangkon' && (
          <g>
            {/* Mondolan back bun peek */}
            <circle cx="103" cy="54" r="7" fill="#5A3C1E" stroke="#D4A446" strokeWidth="1.4" />
            {/* Pleated Blangkon crown */}
            <path d="M51 61 C52 38, 108 38, 109 61 C96 54, 64 54, 51 61 Z" fill="#4A2F19" stroke="#EAC77A" strokeWidth="1.8" />
            <path d="M58 55 Q80 48 102 55" stroke="#D4A446" strokeWidth="1.4" fill="none" />
            <path d="M62 49 Q80 43 98 49" stroke="#D4A446" strokeWidth="1.2" fill="none" opacity="0.75" />
            <path d="M80 51 L84 56 L80 61 L76 56 Z" fill="#EAC77A" />
          </g>
        )}

        {avatar.headpiece === 'head-udeng' && (
          <g>
            <path d="M51 60 C56 44, 104 44, 109 60 C96 54, 64 54, 51 60 Z" fill="#F5EFE0" stroke="#D4A446" strokeWidth="1.8" />
            {/* Iconic upward central Balinese Udeng knot */}
            <path d="M72 52 L80 28 L88 52 Z" fill="#F5EFE0" stroke="#D4A446" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M75 52 L80 39 L85 52" fill="#9B2030" />
            <circle cx="80" cy="53" r="3" fill="#D4A446" />
          </g>
        )}

        {avatar.headpiece === 'head-tikuluak' && (
          <g>
            {/* Minangkabau buffalo-horn shaped Tikuluak Tanduang */}
            <path
              d="M28 32 C42 46, 62 48, 80 45 C98 48, 118 46, 132 32 C126 52, 108 62, 80 58 C52 62, 34 52, 28 32 Z"
              fill="#8B1E2B"
              stroke="#EAC77A"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M40 42 Q80 56 120 42" stroke="#F6DA93" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
            <circle cx="80" cy="51" r="3.5" fill="#F6DA93" />
          </g>
        )}

        {avatar.headpiece === 'head-siger' && (
          <g>
            {/* Golden Lampung Siger crown */}
            <path
              d="M36 52 L48 34 L58 46 L68 28 L80 42 L92 28 L102 46 L112 34 L124 52 C106 58, 54 58, 36 52 Z"
              fill="#D4A446"
              stroke="#FFF4D6"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="80" cy="48" r="3.2" fill="#9B2030" />
            <circle cx="64" cy="49" r="2.2" fill="#9B2030" />
            <circle cx="96" cy="49" r="2.2" fill="#9B2030" />
          </g>
        )}

        {/* === ACCESSORY LAYER === */}
        {avatar.accessory === 'acc-canting' && (
          <g transform="translate(115, 118) rotate(-25)">
            <rect x="-2" y="0" width="4" height="28" rx="2" fill="#8C5A2B" />
            <ellipse cx="0" cy="-2" rx="6" ry="5" fill="#D4A446" stroke="#FFF4D6" strokeWidth="1" />
            <path d="M5 -3 L13 -7" stroke="#EAC77A" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="14" cy="-8" r="1.6" fill="#FDE68A" />
          </g>
        )}

        {avatar.accessory === 'acc-fan' && (
          <g transform="translate(120, 128) rotate(15)">
            <path d="M0 16 L-18 -2 C-12 -10, 12 -10, 18 -2 Z" fill="#9B2030" stroke="#EAC77A" strokeWidth="1.8" />
            <line x1="0" y1="16" x2="0" y2="-7" stroke="#F6DA93" strokeWidth="1" />
            <line x1="0" y1="16" x2="-9" y2="-5" stroke="#F6DA93" strokeWidth="1" />
            <line x1="0" y1="16" x2="9" y2="-5" stroke="#F6DA93" strokeWidth="1" />
          </g>
        )}

        {avatar.accessory === 'acc-angklung' && (
          <g transform="translate(116, 110)">
            <rect x="0" y="24" width="24" height="4" rx="1.5" fill="#C49A45" />
            <line x1="2" y1="2" x2="2" y2="26" stroke="#D4A446" strokeWidth="2" />
            <line x1="22" y1="2" x2="22" y2="26" stroke="#D4A446" strokeWidth="2" />
            <line x1="1" y1="6" x2="23" y2="6" stroke="#D4A446" strokeWidth="1.8" />
            <rect x="6" y="4" width="4" height="21" rx="1" fill="#EAC77A" />
            <rect x="13" y="9" width="4" height="16" rx="1" fill="#F6DA93" />
          </g>
        )}

        {avatar.accessory === 'acc-keris' && (
          <g transform="translate(122, 108) rotate(14)">
            <path d="M0 0 C3 5, -3 10, 2 15 C5 19, -2 24, 0 29" stroke="#E2E8F0" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M-8 29 H8 L5 33 H-5 Z" fill="#D4A446" stroke="#FFF4D6" strokeWidth="0.9" />
            <rect x="-2.5" y="33" width="5" height="9" rx="1.5" fill="#5A3418" stroke="#D4A446" strokeWidth="0.9" />
          </g>
        )}
      </svg>
    </div>
  );
}

/** Friendly folklore guide "Ki Dalang Arka" for Story Mode */
export function KiDalangGuideSvg({
  mood = 'warm',
  className = 'h-24 w-24',
}: {
  mood?: 'warm' | 'proud' | 'curious' | 'celebrate';
  className?: string;
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#EAC77A] bg-gradient-to-b from-[#4C111B] via-[#1B223C] to-[#0D1526] shadow-[0_0_24px_-6px_rgba(212,164,70,0.5)] ${className}`}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
        <circle cx="60" cy="60" r="52" stroke="#EAC77A" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2.5 3.5" fill="none" />
        {/* Gunungan silhouette halo behind guide */}
        <path d="M60 12 C76 28, 86 48, 82 78 H38 C34 48, 44 28, 60 12 Z" fill="#D4A446" fillOpacity="0.14" stroke="#D4A446" strokeOpacity="0.35" strokeWidth="1" />
        {/* Robe */}
        <path d="M24 118 C26 92, 40 82, 60 82 C80 82, 94 92, 96 118 Z" fill="#7A1826" stroke="#EAC77A" strokeWidth="1.6" />
        <path d="M46 84 Q60 96 74 84" stroke="#F6DA93" strokeWidth="2" fill="none" />
        {/* Face */}
        <ellipse cx="60" cy="56" rx="19" ry="22" fill="#E4B88E" stroke="#B38155" strokeWidth="1" />
        {/* Blangkon royal gold */}
        <path d="M39 50 C41 31, 79 31, 81 50 C70 44, 50 44, 39 50 Z" fill="#2A1B10" stroke="#EAC77A" strokeWidth="1.7" />
        <path d="M60 39 L64 44 L60 49 L56 44 Z" fill="#F6DA93" />
        {/* Wise silver mustache */}
        <path d="M49 65 Q55 61 60 64 Q65 61 71 65" stroke="#F5EFE0" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        {/* Eyes based on mood */}
        {mood === 'celebrate' ? (
          <>
            <path d="M48 54 Q52 50 56 54" stroke="#1F1815" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M64 54 Q68 50 72 54" stroke="#1F1815" strokeWidth="2" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="52" cy="54" r="2.3" fill="#1F1815" />
            <circle cx="68" cy="54" r="2.3" fill="#1F1815" />
            {mood === 'curious' && (
              <path d="M64 49 Q68 45 73 48" stroke="#1F1815" strokeWidth="1.4" fill="none" />
            )}
          </>
        )}
        {/* Warm smile */}
        <path d="M54 68 Q60 73 66 68" stroke="#8C3D35" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}
