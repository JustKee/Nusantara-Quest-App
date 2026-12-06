import React, { useMemo } from 'react';
import { BadgeIconId, QuizModeCategory, RareCardDefinition } from '../types';

/**
 * Full-bleed repeating traditional Batik background texture (Kawung or Parang).
 */
export function BatikBackground({ variant = 'kawung' }: { variant?: 'kawung' | 'parang' }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(155,32,48,0.16)_0%,_rgba(13,21,38,0)_58%),radial-gradient(ellipse_at_bottom_right,_rgba(212,164,70,0.08)_0%,_rgba(13,21,38,0)_52%)]" />

      {variant === 'kawung' ? (
        <svg className="h-full w-full opacity-[0.055]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="batik-kawung"
              x="0"
              y="0"
              width="72"
              height="72"
              patternUnits="userSpaceOnUse"
            >
              <ellipse cx="36" cy="18" rx="10" ry="16" fill="none" stroke="#D4A446" strokeWidth="1.2" />
              <ellipse cx="36" cy="54" rx="10" ry="16" fill="none" stroke="#D4A446" strokeWidth="1.2" />
              <ellipse cx="18" cy="36" rx="16" ry="10" fill="none" stroke="#D4A446" strokeWidth="1.2" />
              <ellipse cx="54" cy="36" rx="16" ry="10" fill="none" stroke="#D4A446" strokeWidth="1.2" />
              <circle cx="36" cy="14" r="1.4" fill="#D4A446" />
              <circle cx="36" cy="58" r="1.4" fill="#D4A446" />
              <circle cx="14" cy="36" r="1.4" fill="#D4A446" />
              <circle cx="58" cy="36" r="1.4" fill="#D4A446" />
              <path d="M36 31 L41 36 L36 41 L31 36 Z" fill="none" stroke="#EAC77A" strokeWidth="1.1" />
              <circle cx="36" cy="36" r="1.6" fill="#EAC77A" />
              <path
                d="M0 0 L6 0 L0 6 Z M72 0 L66 0 L72 6 Z M0 72 L6 72 L0 66 Z M72 72 L66 72 L72 66 Z"
                fill="none"
                stroke="#D4A446"
                strokeWidth="0.9"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#batik-kawung)" />
        </svg>
      ) : (
        <svg className="h-full w-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="batik-parang"
              x="0"
              y="0"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-32)"
            >
              <path d="M0 16 C16 0, 32 32, 48 16 C56 8, 60 12, 64 16" fill="none" stroke="#D4A446" strokeWidth="1.6" />
              <path d="M0 24 C16 8, 32 40, 48 24 C56 16, 60 20, 64 24" fill="none" stroke="#D4A446" strokeWidth="0.9" />
              <path d="M16 44 L22 38 L28 44 L22 50 Z M48 44 L54 38 L60 44 L54 50 Z" fill="none" stroke="#EAC77A" strokeWidth="1.1" />
              <circle cx="22" cy="44" r="1.4" fill="#EAC77A" />
              <circle cx="54" cy="44" r="1.4" fill="#EAC77A" />
              <line x1="0" y1="58" x2="64" y2="58" stroke="#D4A446" strokeWidth="0.7" strokeDasharray="3 5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#batik-parang)" />
        </svg>
      )}
    </div>
  );
}

interface OrnateFrameProps {
  children: React.ReactNode;
  className?: string;
  accent?: 'gold' | 'crimson';
  innerClassName?: string;
}

export function OrnateFrame({
  children,
  className = '',
  accent = 'gold',
  innerClassName = '',
}: OrnateFrameProps) {
  const strokeColor = accent === 'crimson' ? '#C12B3E' : '#D4A446';
  const borderClass = accent === 'crimson' ? 'border-[#C12B3E]/60' : 'border-[#D4A446]/45';
  const innerBorderClass = accent === 'crimson' ? 'border-[#D4A446]/25' : 'border-[#D4A446]/20';

  return (
    <div
      className={`relative rounded-2xl bg-[var(--bg-surface)]/95 border ${borderClass} shadow-[0_12px_36px_-16px_rgba(0,0,0,0.65)] ${className}`}
    >
      <div
        className={`pointer-events-none absolute inset-[5px] rounded-[11px] border ${innerBorderClass}`}
        aria-hidden="true"
      />
      <CornerFlourish position="tl" color={strokeColor} />
      <CornerFlourish position="tr" color={strokeColor} />
      <CornerFlourish position="bl" color={strokeColor} />
      <CornerFlourish position="br" color={strokeColor} />
      <div className={`relative z-10 ${innerClassName}`}>{children}</div>
    </div>
  );
}

function CornerFlourish({
  position,
  color,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  color: string;
}) {
  const posClasses: Record<typeof position, string> = {
    tl: 'top-1.5 left-1.5',
    tr: 'top-1.5 right-1.5 -scale-x-100',
    bl: 'bottom-1.5 left-1.5 -scale-y-100',
    br: 'bottom-1.5 right-1.5 -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posClasses[position]} opacity-85`}
    >
      <path d="M2 14V5C2 3.343 3.343 2 5 2H14" stroke={color} strokeWidth="1.5" />
      <path d="M5 10V6.5C5 5.672 5.672 5 6.5 5H10" stroke={color} strokeWidth="1" opacity="0.7" />
      <circle cx="5" cy="5" r="1.2" fill={color} />
    </svg>
  );
}

export function BatikDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D4A446]/40 to-[#D4A446]/55" />
      <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
        <path d="M12 1L17 6L12 11L7 6L12 1Z" stroke="#D4A446" strokeWidth="1.2" />
        <circle cx="12" cy="6" r="1.6" fill="#EAC77A" />
        <circle cx="3" cy="6" r="1.1" fill="#D4A446" opacity="0.65" />
        <circle cx="21" cy="6" r="1.1" fill="#D4A446" opacity="0.65" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D4A446]/40 to-[#D4A446]/55" />
    </div>
  );
}

/** Batik-inspired flame icon for Daily Login Streak */
export function BatikFlameIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 2.8C16.8 6.4 22 10.6 22 16.5C22 21.1 18.6 24.8 14 25.2C9.4 24.8 6 21.1 6 16.5C6 12.6 8.3 9.7 10.2 7.8C10.1 10.2 11.4 11.4 11.4 11.4C11.4 11.4 11.5 6.8 14 2.8Z"
        fill="url(#batik-flame-grad)"
        stroke="#EAC77A"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Internal Batik diamond & isen-isen dots */}
      <path d="M14 12.2L17 16.8L14 21.2L11 16.8L14 12.2Z" stroke="#FFF4D6" strokeWidth="1.1" fill="rgba(255,244,214,0.22)" />
      <circle cx="14" cy="16.8" r="1.3" fill="#FFF4D6" />
      <circle cx="14" cy="9.2" r="0.9" fill="#EAC77A" />
      <defs>
        <linearGradient id="batik-flame-grad" x1="14" y1="3" x2="14" y2="25" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5C76A" />
          <stop offset="0.55" stopColor="#D64933" />
          <stop offset="1" stopColor="#8B1E2B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Traditional Javanese brass Koin icon */
export function KoinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#D4A446" stroke="#F6DA93" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="6.8" stroke="#6E4E12" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M12 8.2L15.8 12L12 15.8L8.2 12L12 8.2Z" fill="#0D1526" stroke="#F6DA93" strokeWidth="0.9" />
    </svg>
  );
}

/** Ornate region passport stamp medallion */
export function StampSeal({
  earned,
  label,
  size = 'md',
}: {
  earned: boolean;
  label: string;
  size?: 'sm' | 'md';
}) {
  const dims = size === 'sm' ? 'w-10 h-10' : 'w-14 h-14';
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full border-2 ${dims} ${
        earned
          ? 'border-[#EAC77A] bg-gradient-to-br from-[#9B2030] to-[#4A111A] text-[#EAC77A] shadow-[0_0_18px_-4px_rgba(212,164,70,0.55)]'
          : 'border-dashed border-[#344A75] bg-[#0D1526]/70 text-[#5B6B8A]'
      }`}
      title={label}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="h-full w-full p-1" fill="none">
        <circle
          cx="20"
          cy="20"
          r="15"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2.2 2.4"
          opacity="0.75"
        />
        <path
          d="M20 9L22.6 17.4L31 20L22.6 22.6L20 31L17.4 22.6L9 20L17.4 17.4L20 9Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill={earned ? 'currentColor' : 'none'}
          fillOpacity={earned ? 0.25 : 0}
        />
        <circle cx="20" cy="20" r="2.2" fill="currentColor" />
      </svg>
    </div>
  );
}

export function CategoryIcon({
  category,
  className = 'w-6 h-6',
}: {
  category: QuizModeCategory;
  className?: string;
}) {
  switch (category) {
    case 'food':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M14 5L21.5 18.5H6.5L14 5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M10.5 13.5H17.5" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
          <path d="M4 18.5H24C23.2 21.8 19.6 23.5 14 23.5C8.4 23.5 4.8 21.8 4 18.5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <circle cx="14" cy="3.2" r="1.1" fill="currentColor" />
        </svg>
      );
    case 'clothing':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M14 3.5L24.5 14L14 24.5L3.5 14L14 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <ellipse cx="14" cy="9.7" rx="2.2" ry="3.3" stroke="currentColor" strokeWidth="1.35" />
          <ellipse cx="14" cy="18.3" rx="2.2" ry="3.3" stroke="currentColor" strokeWidth="1.35" />
          <ellipse cx="9.7" cy="14" rx="3.3" ry="2.2" stroke="currentColor" strokeWidth="1.35" />
          <ellipse cx="18.3" cy="14" rx="3.3" ry="2.2" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="14" cy="14" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'instruments':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M4 6.5H24" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M6.5 6.5V23.5M21.5 6.5V23.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M4.5 23.5H8.5M19.5 23.5H23.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M11 6.5L11.8 10M17 6.5L16.2 10" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="14" cy="15.5" r="5.5" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="14" cy="15.5" r="2" fill="currentColor" />
        </svg>
      );
    case 'dance':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M14 22L4.2 12.2C6.8 8.3 10.2 6.5 14 6.5C17.8 6.5 21.2 8.3 23.8 12.2L14 22Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M14 22V6.7" stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
          <path d="M14 22L9.2 8.2M14 22L18.8 8.2" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          <path d="M8.5 16.2C10.2 14.8 12 14.2 14 14.2C16 14.2 17.8 14.8 19.5 16.2" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="14" cy="22.5" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'mixed':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M14 3L16.7 11.3L25 14L16.7 16.7L14 25L11.3 16.7L3 14L11.3 11.3L14 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" />
        </svg>
      );
  }
}

export function RareArtifactGlyph({
  glyph,
  className = 'w-8 h-8',
}: {
  glyph: RareCardDefinition['glyph'];
  className?: string;
}) {
  switch (glyph) {
    case 'keris':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4C18 7 14 10 17 13C19 15 14 18 16 21" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M10.5 21H21.5L19 23.5H13L10.5 21Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M14.5 23.5L13.5 28H18.5L17.5 23.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'temple':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4L18.5 10H13.5L16 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="11" y="10" width="10" height="4" stroke="currentColor" strokeWidth="1.6" />
          <rect x="8" y="14" width="16" height="4.5" stroke="currentColor" strokeWidth="1.6" />
          <rect x="5" y="18.5" width="22" height="5" stroke="currentColor" strokeWidth="1.6" />
          <line x1="3.5" y1="26" x2="28.5" y2="26" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'phinisi':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 22H27L24 26.5H8L5 22Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M13 22V6L20 14L13 18" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M21 22V10L26 16L21 19" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M13 9L7 19H13" stroke="currentColor" strokeWidth="1.3" opacity="0.8" />
        </svg>
      );
    case 'wayang':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M16 4C21.5 10 24.5 15.5 23 23H9C7.5 15.5 10.5 10 16 4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M16 9V28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M16 14L12.5 17M16 14L19.5 17M16 18.5L11.5 21M16 18.5L20.5 21" stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
        </svg>
      );
    case 'astrolabe':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="17" r="9.5" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="16" cy="17" r="5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M16 4.5V7.5M16 10L18.2 17L16 24L13.8 17L16 10Z" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="16" cy="17" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path d="M5 22L7.5 10.5L13 15.5L16 7L19 15.5L24.5 10.5L27 22H5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M6.5 25.5H25.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16" cy="5" r="1.4" fill="currentColor" />
        </svg>
      );
  }
}

export function BadgeMedallion({
  icon,
  unlocked,
  size = 'md',
}: {
  icon: BadgeIconId;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims = size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-11 h-11' : 'w-14 h-14';
  const iconDims = size === 'lg' ? 'w-9 h-9' : size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full border-2 transition-colors ${dims} ${
        unlocked
          ? 'border-[#EAC77A] bg-gradient-to-br from-[#9B2030] via-[#5A1624] to-[#1A2946] text-[#EAC77A] shadow-[0_0_24px_-6px_rgba(212,164,70,0.55)]'
          : 'border-[#2D4066] bg-[#101A30] text-[#5B6B8A]'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="pointer-events-none absolute inset-0 h-full w-full" fill="none">
        <circle
          cx="32"
          cy="32"
          r="26"
          stroke={unlocked ? '#D4A446' : '#2D4066'}
          strokeWidth="1"
          strokeDasharray="2.5 3.5"
          opacity={unlocked ? 0.75 : 0.6}
        />
      </svg>
      {renderBadgeGlyph(icon, iconDims)}
    </div>
  );
}

function renderBadgeGlyph(icon: BadgeIconId, className: string) {
  switch (icon) {
    case 'bowl':
      return <CategoryIcon category="food" className={className} />;
    case 'loom':
      return <CategoryIcon category="clothing" className={className} />;
    case 'gong':
      return <CategoryIcon category="instruments" className={className} />;
    case 'fan':
      return <CategoryIcon category="dance" className={className} />;
    case 'compass':
      return <CategoryIcon category="mixed" className={className} />;
    case 'flame':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className}>
          <path d="M14.5 4C14.5 4 20 8.5 20 14.5C20 18.8 17.2 22.5 14 23.5C10.2 22.5 8 19.2 8 15.2C8 12.2 9.8 9.8 11 8.5C11 10.6 12.2 11.7 12.2 11.7C12.2 11.7 12.4 7.3 14.5 4Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M14 20.5C15.8 19.6 16.6 17.9 16.6 16.2C16.6 14.8 15.6 13.7 14.5 13C13.4 14.4 11.6 15.5 11.6 17.1C11.6 18.6 12.5 19.8 14 20.5Z" fill="currentColor" opacity="0.85" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className}>
          <path d="M4.5 19.5L6.5 9.5L11.5 13.8L14 6.5L16.5 13.8L21.5 9.5L23.5 19.5H4.5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M5.5 22.5H22.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="14" cy="4.8" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className}>
          <path d="M14 4L22 7.5V14C22 19 18.6 22.5 14 24.5C9.4 22.5 6 19 6 14V7.5L14 4Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M10.5 14.2L13 16.7L18 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'clock':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className}>
          <circle cx="14" cy="14.5" r="8.5" stroke="currentColor" strokeWidth="1.75" />
          <path d="M14 10V14.8L17.2 16.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M11 4H17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'islands':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className}>
          <path d="M3.5 19C6 17.5 8.5 17.5 11 19C13.5 20.5 16 20.5 18.5 19C20.5 17.8 22.5 17.8 24.5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M6.5 17L11 10.5L15 16.5L18.5 12L22 17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19.5" cy="7.5" r="1.8" fill="currentColor" />
        </svg>
      );
  }
}

/** Lightweight gold/crimson Batik confetti burst for level-ups */
export function ConfettiBurst({ active }: { active: boolean }) {
  const pieces = useMemo(() => {
    const colors = ['#EAC77A', '#D4A446', '#C12B3E', '#F5EFE0', '#E07A38'];
    return Array.from({ length: 28 }).map((_, i) => ({
      id: i,
      left: `${4 + ((i * 3.35) % 92)}%`,
      color: colors[i % colors.length],
      drift: `${((i % 2 === 0 ? 1 : -1) * (18 + (i * 11) % 65))}px`,
      spin: `${(i % 2 === 0 ? 1 : -1) * (360 + (i * 45) % 360)}deg`,
      dur: `${2.0 + (i % 5) * 0.28}s`,
      delay: `${(i % 7) * 0.07}s`,
      diamond: i % 3 === 0,
    }));
  }, []);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="animate-confetti absolute top-0 block"
          style={
            {
              left: p.left,
              width: p.diamond ? '10px' : '8px',
              height: p.diamond ? '10px' : '14px',
              backgroundColor: p.color,
              borderRadius: p.diamond ? '1px' : '2px',
              '--drift': p.drift,
              '--spin': p.spin,
              '--dur': p.dur,
              '--delay': p.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
