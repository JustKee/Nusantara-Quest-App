import { useCallback, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Clock, Home, Play, RotateCcw } from 'lucide-react';
import { t } from '../data/i18n';
import { PlayerProgress, RareCardDefinition } from '../types';
import { useTimer } from '../hooks/useTimer';
import { BatikDivider, KoinIcon, OrnateFrame } from '../components/BatikDecor';

type BatikMotifKey = 'kawung' | 'parang' | 'megamendung';

interface PatternStage {
  motif: BatikMotifKey;
  title: string;
  origin: string;
  size: 2 | 3;
}

const STAGES: PatternStage[] = [
  { motif: 'kawung', title: 'Batik Kawung', origin: 'Yogyakarta', size: 2 },
  { motif: 'parang', title: 'Batik Parang', origin: 'Solo · Central Java', size: 2 },
  { motif: 'megamendung', title: 'Mega Mendung', origin: 'Cirebon · West Java', size: 2 },
  { motif: 'kawung', title: 'Kawung Agung', origin: 'Yogyakarta', size: 3 },
  { motif: 'parang', title: 'Parang Barong', origin: 'Central Java', size: 3 },
  { motif: 'megamendung', title: 'Mega Mendung Pesisir', origin: 'West Java', size: 3 },
];

const GAME_DURATION = 60;

function createScrambledRotations(count: number): number[] {
  const arr = Array.from({ length: count }, () => (Math.floor(Math.random() * 3) + 1) * 90);
  // Ensure at least half are rotated away from 0
  if (arr.every((r) => r % 360 === 0)) {
    arr[0] = 90;
  }
  return arr;
}

/**
 * Draws the complete continuous Batik SVG artwork on a 300×300 canvas.
 * Each puzzle tile displays a cropped window (viewBox slice) of this artwork,
 * rotated by its current angle so when every tile reaches 0° the cloth aligns seamlessly.
 */
function BatikArtwork({ motif }: { motif: BatikMotifKey }) {
  if (motif === 'kawung') {
    return (
      <>
        <rect width="300" height="300" fill="#101C33" />
        {/* Warm crimson central cross glow */}
        <circle cx="150" cy="150" r="118" fill="#5E1623" fillOpacity="0.48" />
        {/* Asymmetric corner markers so every 90° orientation is unmistakably unique */}
        <path d="M0 0 H75 L0 75 Z" fill="#8B1E2B" fillOpacity="0.65" />
        <path d="M300 0 H225 L300 75 Z" fill="#D4A446" fillOpacity="0.28" />
        <path d="M0 300 H75 L0 225 Z" fill="#D4A446" fillOpacity="0.28" />
        <path d="M300 300 H225 L300 225 Z" fill="#8B1E2B" fillOpacity="0.65" />
        {/* Outer gold frame */}
        <rect x="16" y="16" width="268" height="268" fill="none" stroke="#D4A446" strokeWidth="3.5" />
        {/* Four primary Kawung petals meeting at center */}
        <ellipse cx="150" cy="78" rx="44" ry="68" fill="#1A2D50" stroke="#EAC77A" strokeWidth="4" />
        <ellipse cx="150" cy="222" rx="44" ry="68" fill="#1A2D50" stroke="#EAC77A" strokeWidth="4" />
        <ellipse cx="78" cy="150" rx="68" ry="44" fill="#1A2D50" stroke="#EAC77A" strokeWidth="4" />
        <ellipse cx="222" cy="150" rx="68" ry="44" fill="#1A2D50" stroke="#EAC77A" strokeWidth="4" />
        {/* Diagonal secondary leaves */}
        <ellipse cx="82" cy="82" rx="22" ry="38" transform="rotate(-45 82 82)" fill="#7A1826" stroke="#D4A446" strokeWidth="2.5" />
        <ellipse cx="218" cy="82" rx="22" ry="38" transform="rotate(45 218 82)" fill="#7A1826" stroke="#D4A446" strokeWidth="2.5" />
        <ellipse cx="82" cy="218" rx="22" ry="38" transform="rotate(45 82 218)" fill="#7A1826" stroke="#D4A446" strokeWidth="2.5" />
        <ellipse cx="218" cy="218" rx="22" ry="38" transform="rotate(-45 218 218)" fill="#7A1826" stroke="#D4A446" strokeWidth="2.5" />
        {/* Isen-isen dots */}
        <circle cx="150" cy="54" r="6" fill="#EAC77A" />
        <circle cx="150" cy="246" r="6" fill="#EAC77A" />
        <circle cx="54" cy="150" r="6" fill="#EAC77A" />
        <circle cx="246" cy="150" r="6" fill="#EAC77A" />
        {/* Central gold diamond */}
        <path d="M150 118 L182 150 L150 182 L118 150 Z" fill="#9B2030" stroke="#F6DA93" strokeWidth="4" />
        <circle cx="150" cy="150" r="10" fill="#F6DA93" />
      </>
    );
  }

  if (motif === 'parang') {
    return (
      <>
        <rect width="300" height="300" fill="#111C33" />
        <rect x="14" y="14" width="272" height="272" fill="none" stroke="#D4A446" strokeWidth="3.5" />
        {/* Bold diagonal Parang bands flowing bottom-left to top-right */}
        <g strokeLinecap="round">
          <path d="M-30 120 Q40 40 120 -30" stroke="#9B2030" strokeWidth="30" fill="none" />
          <path d="M-30 220 Q110 110 220 -30" stroke="#9B2030" strokeWidth="34" fill="none" />
          <path d="M-20 320 Q150 150 320 -20" stroke="#D4A446" strokeWidth="26" fill="none" />
          <path d="M80 330 Q200 200 330 80" stroke="#9B2030" strokeWidth="34" fill="none" />
          <path d="M180 330 Q255 255 330 180" stroke="#9B2030" strokeWidth="30" fill="none" />
        </g>
        {/* Inner Parang S-curves */}
        <path d="M20 280 C70 210, 110 230, 150 150 C190 70, 230 90, 280 20" stroke="#0D1526" strokeWidth="7" fill="none" />
        <path d="M20 280 C70 210, 110 230, 150 150 C190 70, 230 90, 280 20" stroke="#FFF2CC" strokeWidth="2.5" fill="none" />
        {/* Mlinjon diamond beads along the wave */}
        {[
          [60, 60],
          [110, 110],
          [190, 190],
          [240, 240],
          [75, 195],
          [195, 75],
        ].map(([cx, cy], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy})`}>
            <path d="M0 -13 L13 0 L0 13 L-13 0 Z" fill="#142038" stroke="#EAC77A" strokeWidth="3" />
            <circle r="3.5" fill="#F6DA93" />
          </g>
        ))}
      </>
    );
  }

  // Mega Mendung (layered Cirebon rain clouds)
  return (
    <>
      <rect width="300" height="300" fill="#0F1B32" />
      {/* Warm sunset-to-indigo sky bands */}
      <rect x="0" y="0" width="300" height="100" fill="#3B1522" fillOpacity="0.65" />
      <rect x="0" y="200" width="300" height="100" fill="#182C50" fillOpacity="0.7" />
      <rect x="14" y="14" width="272" height="272" fill="none" stroke="#D4A446" strokeWidth="3.5" />
      {/* Sun emblem top center */}
      <circle cx="150" cy="64" r="24" fill="#C12B3E" stroke="#F6DA93" strokeWidth="3.5" />
      {/* Layered billowing cloud tiers */}
      <path
        d="M18 168 C18 126, 62 114, 92 132 C108 92, 192 92, 208 132 C238 114, 282 126, 282 168 C282 196, 250 206, 218 202 L82 202 C50 206, 18 196, 18 168 Z"
        fill="#7A1826"
        stroke="#EAC77A"
        strokeWidth="4"
      />
      <path
        d="M44 172 C44 142, 76 134, 102 146 C118 116, 182 116, 198 146 C224 134, 256 142, 256 172 C256 190, 232 196, 208 194 L92 194 C68 196, 44 190, 44 172 Z"
        fill="#1F3660"
        stroke="#D4A446"
        strokeWidth="3.5"
      />
      <path
        d="M78 176 C78 158, 102 152, 118 160 C130 140, 170 140, 182 160 C198 152, 222 158, 222 176 Z"
        fill="#D4A446"
        stroke="#FFF2CC"
        strokeWidth="2.5"
      />
      {/* Lower golden rain ripple lines */}
      <path d="M40 232 Q95 214 150 232 T260 232" stroke="#EAC77A" strokeWidth="3.5" fill="none" />
      <path d="M56 258 Q103 242 150 258 T244 258" stroke="#D4A446" strokeWidth="2.8" fill="none" strokeDasharray="8 6" />
    </>
  );
}

interface SusunBatikScreenProps {
  progress: PlayerProgress;
  onTapSound: () => void;
  onSuccessSound: (streak: number) => void;
  onTickSound: () => void;
  onFinishRun: (
    patternsSolved: number,
    speedPoints: number
  ) => { xpEarned: number; koinEarned: number; newRare: RareCardDefinition[] };
  onGoHome: () => void;
}

export function SusunBatikScreen({
  progress,
  onTapSound,
  onSuccessSound,
  onTickSound,
  onFinishRun,
  onGoHome,
}: SusunBatikScreenProps) {
  const lang = progress.language;
  const [phase, setPhase] = useState<'READY' | 'PLAYING' | 'DONE'>('READY');
  const [stageIdx, setStageIdx] = useState(0);
  const [rotations, setRotations] = useState<number[]>(() => createScrambledRotations(4));
  const [patternsSolved, setPatternsSolved] = useState(0);
  const [moves, setMoves] = useState(0);
  const [justSolved, setJustSolved] = useState(false);
  const [summary, setSummary] = useState<{
    patterns: number;
    xpEarned: number;
    koinEarned: number;
    newRare: RareCardDefinition[];
  } | null>(null);

  const stage = STAGES[stageIdx % STAGES.length];
  const tileSize = 300 / stage.size;

  const endGame = useCallback(
    (solvedCount: number, remainingSec: number) => {
      const speedBonus = solvedCount > 0 ? Math.min(60, remainingSec) : 0;
      const reward = onFinishRun(solvedCount, speedBonus);
      setSummary({
        patterns: solvedCount,
        xpEarned: reward.xpEarned,
        koinEarned: reward.koinEarned,
        newRare: reward.newRare,
      });
      setPhase('DONE');
    },
    [onFinishRun]
  );

  const timer = useTimer({
    initialSeconds: GAME_DURATION,
    running: phase === 'PLAYING' && !justSolved,
    warningThreshold: 5,
    onTickWarning: () => onTickSound(),
    onExpire: () => endGame(patternsSolved, 0),
  });

  const startNewRun = () => {
    setStageIdx(0);
    setPatternsSolved(0);
    setMoves(0);
    setJustSolved(false);
    setSummary(null);
    setRotations(createScrambledRotations(STAGES[0].size * STAGES[0].size));
    timer.reset(GAME_DURATION);
    setPhase('PLAYING');
  };

  const rotateTile = (idx: number) => {
    if (phase !== 'PLAYING' || justSolved) return;
    onTapSound();
    setMoves((m) => m + 1);

    setRotations((prev) => {
      const next = [...prev];
      next[idx] = next[idx] + 90;

      const allAligned = next.every((deg) => deg % 360 === 0);
      if (allAligned) {
        const nextSolved = patternsSolved + 1;
        setPatternsSolved(nextSolved);
        setJustSolved(true);
        onSuccessSound(nextSolved);

        window.setTimeout(() => {
          const nextIdx = stageIdx + 1;
          const nextStage = STAGES[nextIdx % STAGES.length];
          setStageIdx(nextIdx);
          setRotations(createScrambledRotations(nextStage.size * nextStage.size));
          setJustSolved(false);
        }, 620);
      }
      return next;
    });
  };

  const alignedCount = useMemo(
    () => rotations.filter((deg) => deg % 360 === 0).length,
    [rotations]
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <div>
        <p className="text-xs font-medium tracking-[0.12em] text-[#EAC77A]">
          {t(lang, 'batikKicker')}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[#F5EFE0]">
          {t(lang, 'batikHeading')}
        </h1>
        <p className="mt-1 text-sm text-[#C8BEAB]">{t(lang, 'batikSubtitle')}</p>
      </div>

      {phase === 'READY' && (
        <OrnateFrame innerClassName="p-6 text-center sm:p-8">
          <div className="mx-auto grid max-w-sm grid-cols-3 gap-3">
            {(['kawung', 'parang', 'megamendung'] as const).map((motif) => (
              <div
                key={motif}
                className="overflow-hidden rounded-xl border border-[#D4A446]/45 bg-[#0D1526]"
              >
                <svg viewBox="0 0 300 300" className="h-auto w-full" aria-hidden="true">
                  <BatikArtwork motif={motif} />
                </svg>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-[#C8BEAB] tabular-nums">
            {lang === 'id' ? 'Rekor Terbaik' : 'Personal Best'}:{' '}
            <strong className="text-[#EAC77A]">
              {progress.batikMiniGame.bestPatterns} {t(lang, 'patternsSolved').toLowerCase()}
            </strong>
            {' · '}
            {progress.batikMiniGame.played} {lang === 'id' ? 'sesi' : 'runs'}
          </p>

          <p className="mt-2 text-xs text-[#978E7D]">
            {lang === 'id'
              ? 'Hadiah: +45 XP & +18 Koin per motif selesai'
              : 'Reward: +45 XP & +18 Koin per aligned motif'}
          </p>

          <button
            type="button"
            onClick={startNewRun}
            className="mt-6 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#9B2030] px-6 py-3 text-sm font-semibold text-[#F5EFE0] transition-colors hover:bg-[#B02638] active:scale-[0.98] sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current" />
            {t(lang, 'startMiniGame')}
          </button>
        </OrnateFrame>
      )}

      {phase === 'PLAYING' && (
        <div className="space-y-4">
          {/* HUD Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4A446]/30 bg-[#142038]/90 px-4 py-3 text-sm tabular-nums">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-[11px] text-[#C8BEAB]">{t(lang, 'patternsSolved')}</p>
                <p className="font-bold text-[#EAC77A]">{patternsSolved}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#C8BEAB]">{t(lang, 'moves')}</p>
                <p className="font-bold text-[#F5EFE0]">{moves}</p>
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 text-lg font-bold ${
                timer.secondsLeft <= 10 ? 'text-[#FF6B7B]' : 'text-[#F5EFE0]'
              }`}
              aria-live="polite"
            >
              <Clock className="h-5 w-5" />
              {timer.secondsLeft}s
            </div>
          </div>

          <OrnateFrame innerClassName="p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#EAC77A]">
                  {stage.origin} · {stage.size}×{stage.size}
                </p>
                <h2 className="font-display text-xl font-semibold text-[#F5EFE0]">
                  {stage.title}
                </h2>
                <p className="text-xs text-[#C8BEAB] tabular-nums">
                  {alignedCount}/{stage.size * stage.size}{' '}
                  {lang === 'id' ? 'ubin tepat' : 'tiles aligned'}
                </p>
              </div>

              {/* Reference Target Preview */}
              <div className="text-right">
                <div className="h-16 w-16 overflow-hidden rounded-lg border border-[#D4A446]/60 bg-[#0D1526]">
                  <svg viewBox="0 0 300 300" className="h-full w-full" aria-label="Target pattern">
                    <BatikArtwork motif={stage.motif} />
                  </svg>
                </div>
                <p className="mt-1 text-[10px] text-[#978E7D]">
                  {lang === 'id' ? 'Panduan' : 'Target'}
                </p>
              </div>
            </div>

            {/* Interactive Puzzle Grid */}
            <div
              className={`relative mx-auto grid w-full max-w-[360px] gap-1.5 rounded-xl border-2 p-1.5 transition-colors ${
                justSolved
                  ? 'border-[#22C55E] bg-[#0F2C22]'
                  : 'border-[#D4A446]/45 bg-[#0A1120]'
              }`}
              style={{
                gridTemplateColumns: `repeat(${stage.size}, minmax(0, 1fr))`,
              }}
            >
              {rotations.map((deg, idx) => {
                const row = Math.floor(idx / stage.size);
                const col = idx % stage.size;
                const aligned = deg % 360 === 0;

                return (
                  <button
                    key={`${stageIdx}-${idx}`}
                    type="button"
                    onClick={() => rotateTile(idx)}
                    aria-label={`Tile ${row + 1}-${col + 1}, ${aligned ? 'aligned' : 'tap to rotate 90 degrees'}`}
                    className={`relative aspect-square min-h-[44px] overflow-hidden rounded-md border transition-colors ${
                      aligned
                        ? 'border-[#EAC77A]/90'
                        : 'border-[#2D4066] hover:border-[#D4A446]/65'
                    }`}
                  >
                    <motion.div
                      animate={{ rotate: deg }}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      className="h-full w-full"
                    >
                      <svg
                        viewBox={`${col * tileSize} ${row * tileSize} ${tileSize} ${tileSize}`}
                        className="h-full w-full block"
                        aria-hidden="true"
                      >
                        <BatikArtwork motif={stage.motif} />
                      </svg>
                    </motion.div>
                  </button>
                );
              })}

              {justSolved && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-[#0B1F17]/70 backdrop-blur-[2px]"
                >
                  <span className="inline-flex items-center gap-2 font-display text-xl font-semibold text-[#86EFAC]">
                    <Check className="h-6 w-6" />
                    {t(lang, 'motifComplete')}
                  </span>
                </motion.div>
              )}
            </div>

            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => endGame(patternsSolved, timer.secondsLeft)}
                className="min-h-[40px] px-4 text-xs font-medium text-[#C8BEAB] hover:text-[#F5EFE0]"
              >
                {t(lang, 'finishEarly')}
              </button>
            </div>
          </OrnateFrame>
        </div>
      )}

      {phase === 'DONE' && summary && (
        <OrnateFrame innerClassName="p-6 text-center sm:p-8">
          <p className="text-xs font-medium tracking-[0.14em] text-[#EAC77A]">
            Susun Batik
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F5EFE0]">
            {t(lang, 'miniGameDone')}
          </h2>
          <p className="mt-2 text-sm text-[#C8BEAB]">
            {t(lang, 'miniGameSummary', { count: summary.patterns })}
          </p>

          <div className="mt-6 flex items-baseline justify-center gap-2 tabular-nums">
            <span className="font-display text-5xl font-bold text-[#EAC77A]">
              {summary.patterns}
            </span>
            <span className="text-sm text-[#C8BEAB]">{t(lang, 'patternsSolved')}</span>
          </div>

          <BatikDivider className="my-5" />

          <div className="flex items-center justify-center gap-6 text-base font-bold text-[#F5EFE0] tabular-nums">
            <span className="text-[#EAC77A]">+{summary.xpEarned} XP</span>
            <span className="inline-flex items-center gap-1.5 text-[#EAC77A]">
              <KoinIcon className="h-5 w-5" />+{summary.koinEarned} {t(lang, 'koin')}
            </span>
          </div>

          {summary.newRare.length > 0 && (
            <p className="mt-4 rounded-xl border border-[#EAC77A]/55 bg-[#2A2212]/70 px-4 py-2.5 text-xs font-semibold text-[#F6DA93]">
              {t(lang, 'rareCardsEarned')}:{' '}
              {summary.newRare.map((c) => (lang === 'id' ? c.titleId : c.title)).join(', ')}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={startNewRun}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#9B2030] px-5 py-2.5 text-sm font-semibold text-[#F5EFE0] hover:bg-[#B02638]"
            >
              <RotateCcw className="h-4 w-4" />
              {t(lang, 'playAgain')}
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4A446]/45 bg-[#0D1526]/70 px-5 py-2.5 text-sm font-semibold text-[#F5EFE0] hover:border-[#EAC77A]"
            >
              <Home className="h-4 w-4" />
              {t(lang, 'backHome')}
            </button>
          </div>
        </OrnateFrame>
      )}
    </div>
  );
}
