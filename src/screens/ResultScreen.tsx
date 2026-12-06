import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FastForward,
  Home,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/questions';
import { REGION_MAP } from '../data/regions';
import { BADGES } from '../data/badges';
import { t } from '../data/i18n';
import { AnswerRecord, Language, QuizResult } from '../types';
import { getLevelInfo, MAX_LIVES } from '../utils/storage';
import { downloadResultShareCard } from '../utils/shareCard';
import {
  BadgeMedallion,
  BatikDivider,
  ConfettiBurst,
  KoinIcon,
  OrnateFrame,
  StampSeal,
} from '../components/BatikDecor';
import { SpeakButton } from '../components/SpeakButton';

interface ResultScreenProps {
  result: QuizResult;
  totalUnlockedBadges: number;
  language: Language;
  speechEnabled: boolean;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

function renderAnswerSummary(rec: AnswerRecord, language: Language) {
  const q = rec.question;
  const isId = language === 'id';

  if (q.type === 'true_false') {
    const answerText = q.isTrue ? (isId ? 'Benar' : 'True') : isId ? 'Salah' : 'False';
    return (
      <>
        {isId ? 'Jawaban' : 'Answer'}: {answerText}
        {!rec.isCorrect && rec.summaryText && (
          <span className="text-[#C8BEAB]">
            {' '}
            · {t(language, 'yourPick')}: {rec.summaryText}
          </span>
        )}
      </>
    );
  }

  if (q.type === 'matching') {
    return (
      <>
        {isId ? 'Pasangan benar' : 'Correct pairs'}:{' '}
        {q.pairs.map((p) => `${p.left} → ${p.right}`).join(' · ')}
      </>
    );
  }

  if (q.type === 'ordering') {
    return (
      <>
        {isId ? 'Urutan benar' : 'Correct order'}:{' '}
        {q.steps.map((s, i) => `${i + 1}) ${s}`).join(' → ')}
      </>
    );
  }

  // Standard MCQ or Audio Guess
  return (
    <>
      {isId ? 'Jawaban' : 'Answer'}: {q.options[q.correctIndex]}
      {!rec.isCorrect && rec.selectedIndex !== null && (
        <span className="text-[#C8BEAB]">
          {' '}
          · {t(language, 'yourPick')}: {q.options[rec.selectedIndex]}
        </span>
      )}
    </>
  );
}

export function ResultScreen({
  result,
  totalUnlockedBadges,
  language,
  speechEnabled,
  onPlayAgain,
  onGoHome,
}: ResultScreenProps) {
  const [showReview, setShowReview] = useState(false);

  const levelInfo = getLevelInfo(result.newXp);
  const rankTitle = language === 'id' ? levelInfo.titleId : levelInfo.title;
  const accuracy =
    result.totalQuestions > 0
      ? Math.round((result.score / result.totalQuestions) * 100)
      : 0;

  const categoryLabel =
    result.variant === 'daily'
      ? `${t(language, 'dailyTitle')} (${result.dateKey ?? ''})`
      : result.variant === 'varied'
      ? language === 'id'
        ? 'Tantangan Ragam Soal'
        : 'Varied Formats Challenge'
      : result.variant === 'region' && result.regionId
      ? `${t(language, 'mapHeading')} · ${
          language === 'id'
            ? REGION_MAP[result.regionId].nameId
            : REGION_MAP[result.regionId].name
        }`
      : result.category === 'mixed'
      ? t(language, 'mixedTitle')
      : language === 'id'
      ? CATEGORY_MAP[result.category].indonesianName
      : CATEGORY_MAP[result.category].name;

  const heading = !result.completedAll
    ? t(language, 'outOfLives')
    : result.score === result.totalQuestions
    ? t(language, 'flawlessMastery')
    : accuracy >= 80
    ? t(language, 'wellTraveled')
    : accuracy >= 50
    ? t(language, 'steadyProgress')
    : t(language, 'journeyBegun');

  const handleDownloadCard = () => {
    downloadResultShareCard({
      result,
      categoryLabel,
      totalBadges: totalUnlockedBadges,
      maxBadges: BADGES.length,
      language,
    });
  };

  const regionMeta = result.regionId ? REGION_MAP[result.regionId] : null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
      <ConfettiBurst active={result.leveledUp || result.earnedRegionStamp} />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        <OrnateFrame
          accent={result.completedAll ? 'gold' : 'crimson'}
          innerClassName="p-6 sm:p-8"
        >
          <div className="text-center">
            <p className="text-xs font-medium tracking-[0.14em] text-[#EAC77A]">
              {categoryLabel} ·{' '}
              {result.completedAll ? t(language, 'questComplete') : t(language, 'questEnded')}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#F5EFE0] sm:text-4xl">
              {heading}
            </h1>

            {result.isNewPersonalBest && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6DA93]">
                <Trophy className="h-3.5 w-3.5" />
                {t(language, 'newPersonalBest')}
              </p>
            )}

            {/* Primary Score Display */}
            <div className="mt-5 flex items-baseline justify-center gap-2 tabular-nums">
              <span className="font-display text-6xl font-bold text-[#EAC77A]">
                {result.score}
              </span>
              <span className="font-display text-2xl text-[#978E7D]">
                / {result.totalQuestions}
              </span>
            </div>

            {/* Clean unboxed stat strip */}
            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#D4A446]/25 py-4 sm:grid-cols-4">
              <div>
                <p className="text-lg font-bold text-[#F5EFE0] tabular-nums">
                  +{result.totalXpEarned}
                </p>
                <p className="text-xs text-[#C8BEAB]">{t(language, 'xpEarned')}</p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1 text-lg font-bold text-[#EAC77A] tabular-nums">
                  <KoinIcon className="h-4 w-4" />+{result.koinEarned}
                </p>
                <p className="text-xs text-[#C8BEAB]">{t(language, 'koinEarned')}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-[#F5EFE0] tabular-nums">
                  {result.bestSessionStreak}x
                </p>
                <p className="text-xs text-[#C8BEAB]">
                  {language === 'id' ? 'Kombo Terbaik' : 'Best Streak'}
                </p>
              </div>
              <div>
                <p className="text-lg font-bold text-[#F5EFE0] tabular-nums">
                  {result.livesRemaining} / {MAX_LIVES}
                </p>
                <p className="text-xs text-[#C8BEAB]">{t(language, 'livesLeft')}</p>
              </div>
            </div>
          </div>

          {/* Unlock Callouts */}
          <div className="mt-5 space-y-2.5">
            {result.leveledUp && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl border border-[#EAC77A]/60 bg-[#2A2212]/75 px-4 py-3 text-center text-sm font-semibold text-[#F6DA93]"
              >
                {t(language, 'levelUpBanner', { level: result.newLevel, title: rankTitle })}
              </motion.div>
            )}

            {result.seasonalBonusXp > 0 && (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-[#EAC77A]/50 bg-[#9B2030]/25 px-4 py-2.5 text-xs font-semibold text-[#F6DA93] tabular-nums">
                <Sparkles className="h-4 w-4 text-[#EAC77A]" />
                {language === 'id'
                  ? `Bonus Event Musiman: +${result.seasonalBonusXp} XP`
                  : `Seasonal Festival Bonus: +${result.seasonalBonusXp} XP`}
              </div>
            )}

            {result.earnedRegionStamp && regionMeta && (
              <div className="flex items-center gap-3 rounded-xl border border-[#EAC77A]/55 bg-[#2A131E]/85 px-4 py-3">
                <StampSeal
                  earned
                  label={language === 'id' ? regionMeta.stampTitleId : regionMeta.stampTitle}
                  size="sm"
                />
                <p className="text-sm font-semibold text-[#F6DA93]">
                  {t(language, 'stampEarnedBanner', {
                    stamp: language === 'id' ? regionMeta.stampTitleId : regionMeta.stampTitle,
                  })}
                </p>
              </div>
            )}

            {result.newlyUnlockedCardsCount > 0 && (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[#0D1526]/65 px-4 py-2.5 text-xs font-medium text-[#E7E0D2]">
                <BookOpen className="h-4 w-4 text-[#EAC77A]" />
                {t(language, 'newCardsUnlocked', { count: result.newlyUnlockedCardsCount })}
              </div>
            )}

            {result.savedToNotebookCount > 0 && (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-[#D4A446]/25 bg-[#0D1526]/55 px-4 py-2.5 text-xs font-medium text-[#C8BEAB] tabular-nums">
                <BookMarked className="h-4 w-4 text-[#EAC77A]" />
                {language === 'id'
                  ? `${result.savedToNotebookCount} soal salah disimpan ke Buku Catatan untuk ulangan pintar.`
                  : `${result.savedToNotebookCount} missed ${
                      result.savedToNotebookCount === 1 ? 'question' : 'questions'
                    } saved to Notebook for smart review.`}
              </div>
            )}

            {result.newlyUnlockedRareCards.map((rc) => (
              <div
                key={rc.id}
                className="rare-card-shimmer relative overflow-hidden rounded-xl border border-[#EAC77A] bg-gradient-to-r from-[#2B2012] to-[#1A2946] px-4 py-2.5 text-center text-xs font-semibold text-[#F6DA93]"
              >
                {t(language, 'rareCardsEarned')}: {language === 'id' ? rc.titleId : rc.title}
              </div>
            ))}
          </div>

          {/* Level Progress Bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="font-semibold text-[#F5EFE0]">
                {t(language, 'level')} {levelInfo.level} · {rankTitle}
              </span>
              <span className="text-[#C8BEAB] tabular-nums">
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>

            <div
              className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#0D1526] ring-1 ring-[#D4A446]/30"
              role="progressbar"
              aria-valuenow={levelInfo.currentLevelXp}
              aria-valuemin={0}
              aria-valuemax={levelInfo.nextLevelXp}
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.max(0.02, levelInfo.progressPercent / 100) }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[#B8842B] via-[#D4A446] to-[#F2D58E]"
              />
            </div>

            <p className="mt-2 text-xs text-[#978E7D] tabular-nums">
              {language === 'id' ? 'XP Kuis' : 'Quiz XP'}: +{result.baseAndComboXp}
              {result.bonusXp > 0 && ` · Bonus: +${result.bonusXp}`}
              {result.seasonalBonusXp > 0 && ` · Event: +${result.seasonalBonusXp}`}
              {` · Total: ${result.newXp.toLocaleString()} XP`}
            </p>
          </div>

          {/* Newly Unlocked Badges Summary */}
          {result.newlyUnlockedBadges.length > 0 && (
            <div className="mt-6">
              <BatikDivider className="mb-4" />
              <p className="text-xs font-semibold tracking-[0.1em] text-[#EAC77A]">
                {t(language, 'badgesEarnedRun')} ({result.newlyUnlockedBadges.length})
              </p>
              <div className="mt-3 space-y-2.5">
                {result.newlyUnlockedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-3 rounded-xl border border-[#D4A446]/35 bg-[#0D1526]/65 p-3"
                  >
                    <BadgeMedallion icon={badge.icon} unlocked size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#F5EFE0]">
                        {language === 'id' ? badge.titleId : badge.title}
                      </p>
                      <p className="truncate text-xs text-[#C8BEAB]">
                        {language === 'id' ? badge.requirementId : badge.requirement}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#EAC77A] tabular-nums shrink-0">
                      +{badge.xpBonus} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onPlayAgain}
              className="skin-accent-btn flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#F5EFE0] transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              {t(language, 'playAgain')}
            </button>
            <button
              type="button"
              onClick={handleDownloadCard}
              className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#EAC77A]/60 bg-[#231D13]/75 px-5 py-3 text-sm font-semibold text-[#F6DA93] transition-colors hover:bg-[#312817] active:scale-[0.98] whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              {t(language, 'downloadShareCard')}
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#D4A446]/40 bg-[#0D1526]/70 px-5 py-3 text-sm font-semibold text-[#F5EFE0] transition-colors hover:border-[#EAC77A] hover:bg-[var(--bg-elevated)] active:scale-[0.98] whitespace-nowrap"
            >
              <Home className="h-4 w-4" />
              {t(language, 'navHome')}
            </button>
          </div>
        </OrnateFrame>
      </motion.div>

      {/* Expandable Cultural Fun Facts Review */}
      <section className="rounded-2xl border border-[#D4A446]/25 bg-[var(--bg-surface)]/85">
        <button
          type="button"
          onClick={() => setShowReview((v) => !v)}
          aria-expanded={showReview}
          className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-4 text-left"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5EFE0]">
              {t(language, 'reviewHeading')}
            </h2>
            <p className="text-xs text-[#C8BEAB] tabular-nums">
              {result.records.length} {t(language, 'answeredInSession')}
            </p>
          </div>
          {showReview ? (
            <ChevronUp className="h-5 w-5 text-[#EAC77A]" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#EAC77A]" />
          )}
        </button>

        {showReview && (
          <div className="divide-y divide-[#273A60] border-t border-[#273A60] px-5">
            {result.records.map((rec, idx) => (
              <div key={`${rec.question.id}-${idx}`} className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#F5EFE0]">
                    {idx + 1}. {rec.question.prompt}
                  </p>
                  <span
                    className={`mt-0.5 inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                      rec.isCorrect
                        ? 'text-[#6EE7B7]'
                        : rec.skipped
                        ? 'text-[#EAC77A]'
                        : rec.timedOut
                        ? 'text-[#FDE68A]'
                        : 'text-[#FDA4AF]'
                    }`}
                  >
                    {rec.isCorrect ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> {t(language, 'correct')}
                      </>
                    ) : rec.skipped ? (
                      <>
                        <FastForward className="h-3.5 w-3.5" /> Skip
                      </>
                    ) : rec.timedOut ? (
                      <>
                        <Clock className="h-3.5 w-3.5" /> {language === 'id' ? 'Habis' : 'Time up'}
                      </>
                    ) : (
                      <>
                        <X className="h-3.5 w-3.5" /> {language === 'id' ? 'Salah' : 'Missed'}
                      </>
                    )}
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-[#EAC77A]">
                  {renderAnswerSummary(rec, language)}
                </p>

                <div className="mt-2 flex items-start justify-between gap-3">
                  <p className="text-xs leading-relaxed text-[#C8BEAB]">{rec.question.funFact}</p>
                  <SpeakButton
                    text={rec.question.funFact}
                    language={language}
                    enabled={speechEnabled}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
