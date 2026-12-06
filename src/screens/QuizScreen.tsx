import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  FastForward,
  Flame,
  Heart,
  Scissors,
  X,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/questions';
import { REGION_MAP } from '../data/regions';
import { t } from '../data/i18n';
import {
  ActiveQuizConfig,
  AnswerRecord,
  AnyQuestion,
  InstrumentVoiceId,
  Language,
  PowerUpId,
} from '../types';
import {
  BASE_QUESTION_KOIN,
  BASE_QUESTION_XP,
  getComboMultiplier,
  MAX_LIVES,
  QUESTION_TIME_SECONDS,
} from '../utils/storage';
import { useTimer } from '../hooks/useTimer';
import { CategoryIcon, KoinIcon, OrnateFrame } from '../components/BatikDecor';
import {
  AudioGuessRenderer,
  MatchingRenderer,
  OrderingRenderer,
  TrueFalseRenderer,
} from '../components/QuestionRenderers';
import { SpeakButton } from '../components/SpeakButton';

interface QuizScreenProps {
  config: ActiveQuizConfig;
  inventory: Record<PowerUpId, number>;
  language: Language;
  speechEnabled: boolean;
  onConsumePowerUp: (id: PowerUpId) => boolean;
  onPlaySample: (voice: InstrumentVoiceId) => void;
  onCorrectSound: (streak: number) => void;
  onWrongSound: () => void;
  onTickSound: () => void;
  onExit: () => void;
  onFinish: (payload: {
    records: AnswerRecord[];
    livesRemaining: number;
    bestSessionStreak: number;
  }) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function getBaseSecondsForQuestion(q?: AnyQuestion): number {
  if (!q) return QUESTION_TIME_SECONDS;
  if (q.type === 'matching' || q.type === 'ordering') return 30;
  return QUESTION_TIME_SECONDS;
}

export function QuizScreen({
  config,
  inventory,
  language,
  speechEnabled,
  onConsumePowerUp,
  onPlaySample,
  onCorrectSound,
  onWrongSound,
  onTickSound,
  onExit,
  onFinish,
}: QuizScreenProps) {
  const { questions, variant, category, regionId } = config;
  const firstBaseSec = getBaseSecondsForQuestion(questions[0]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionKoin, setSessionKoin] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [currentRecord, setCurrentRecord] = useState<AnswerRecord | null>(null);
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);

  // Per-question power-up states
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [usedTimeBoost, setUsedTimeBoost] = useState(false);
  const [maxTimerSeconds, setMaxTimerSeconds] = useState(firstBaseSec);
  const [shakeTrigger, setShakeTrigger] = useState(0);

  const answeredRef = useRef(false);
  const question = questions[currentIndex];
  const qType = question?.type ?? 'mcq';
  const isMcq = qType === 'mcq';
  const isRevealed = currentRecord !== null;
  const isLastStep = currentIndex >= questions.length - 1 || lives <= 0;

  const commitOutcome = useCallback(
    (params: {
      isCorrect: boolean;
      selectedIndex: number | null;
      remainingSeconds: number;
      skipped?: boolean;
      timedOut?: boolean;
      summaryText?: string;
    }) => {
      if (answeredRef.current || !question) return;
      answeredRef.current = true;

      const skipped = Boolean(params.skipped);
      const timedOut = Boolean(params.timedOut);
      const isCorrect = !skipped && !timedOut && params.isCorrect;

      let nextStreak = streak;
      let multiplier = 1.0;
      let speedBonus = 0;
      let xpEarned = 0;
      let koinEarned = 0;

      if (isCorrect) {
        nextStreak = streak + 1;
        multiplier = getComboMultiplier(nextStreak);
        speedBonus = Math.max(0, Math.round(params.remainingSeconds * 2));
        xpEarned = Math.round(BASE_QUESTION_XP * multiplier) + speedBonus;
        koinEarned = Math.round(BASE_QUESTION_KOIN * multiplier);
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        setSessionXp((prev) => prev + xpEarned);
        setSessionKoin((prev) => prev + koinEarned);
        onCorrectSound(nextStreak);
      } else if (!skipped) {
        setStreak(0);
        setLives((prev) => Math.max(0, prev - 1));
        setShakeTrigger((s) => s + 1);
        onWrongSound();
      }

      const timeRemaining = Math.max(0, Math.round(params.remainingSeconds));
      const timeSpent = Math.max(1, maxTimerSeconds - timeRemaining);

      const record: AnswerRecord = {
        question,
        selectedIndex: params.selectedIndex,
        isCorrect,
        timedOut,
        skipped,
        timeRemaining,
        timeSpent,
        xpEarned,
        koinEarned,
        multiplier,
        speedBonus,
        summaryText: params.summaryText,
      };

      setCurrentRecord(record);
      setRecords((prev) => [...prev, record]);
    },
    [question, streak, maxTimerSeconds, onCorrectSound, onWrongSound]
  );

  const commitMcqOrAudio = useCallback(
    (idx: number, remainingSeconds: number) => {
      if (!question || (question.type && question.type !== 'mcq' && question.type !== 'audio')) {
        return;
      }
      commitOutcome({
        isCorrect: idx === question.correctIndex,
        selectedIndex: idx,
        remainingSeconds,
      });
    },
    [question, commitOutcome]
  );

  const timer = useTimer({
    initialSeconds: firstBaseSec,
    running: !isRevealed && !confirmExit && Boolean(question),
    warningThreshold: 3,
    onTickWarning: onTickSound,
    onExpire: () =>
      commitOutcome({
        isCorrect: false,
        selectedIndex: null,
        remainingSeconds: 0,
        timedOut: true,
      }),
  });

  const handleUseFiftyFifty = () => {
    if (isRevealed || eliminatedOptions.length > 0 || !question || !isMcq) return;
    if (question.type && question.type !== 'mcq') return;
    if (!onConsumePowerUp('fiftyFifty')) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
    wrongIndices.sort(() => Math.random() - 0.5);
    setEliminatedOptions(wrongIndices.slice(0, 2));
  };

  const handleUseExtraTime = () => {
    if (isRevealed || usedTimeBoost) return;
    if (!onConsumePowerUp('extraTime')) return;
    setUsedTimeBoost(true);
    setMaxTimerSeconds((prev) => prev + 10);
    timer.addSeconds(10);
  };

  const handleUseSkip = () => {
    if (isRevealed) return;
    if (!onConsumePowerUp('skip')) return;
    commitOutcome({
      isCorrect: false,
      selectedIndex: null,
      remainingSeconds: timer.secondsLeft,
      skipped: true,
    });
  };

  const handleNext = useCallback(() => {
    if (!currentRecord) return;

    if (currentIndex >= questions.length - 1 || lives <= 0) {
      onFinish({
        records,
        livesRemaining: lives,
        bestSessionStreak: bestStreak,
      });
      return;
    }

    const nextIdx = currentIndex + 1;
    const nextBaseSec = getBaseSecondsForQuestion(questions[nextIdx]);
    answeredRef.current = false;
    setCurrentRecord(null);
    setSelectedBool(null);
    setEliminatedOptions([]);
    setUsedTimeBoost(false);
    setMaxTimerSeconds(nextBaseSec);
    timer.reset(nextBaseSec);
    setCurrentIndex(nextIdx);
  }, [currentRecord, currentIndex, questions, lives, onFinish, records, bestStreak, timer]);

  // Keyboard shortcuts: 1-4 / A-D for MCQ/audio, Enter/Space to continue
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmExit) {
        if (e.key === 'Escape') setConfirmExit(false);
        return;
      }

      if (!isRevealed && (qType === 'mcq' || qType === 'audio')) {
        const key = e.key.toUpperCase();
        const map: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          A: 0,
          B: 1,
          C: 2,
          D: 3,
        };
        if (key in map && !eliminatedOptions.includes(map[key])) {
          e.preventDefault();
          commitMcqOrAudio(map[key], timer.secondsLeft);
        }
      } else if (isRevealed && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmExit, isRevealed, qType, eliminatedOptions, commitMcqOrAudio, timer.secondsLeft, handleNext]);

  if (!question) return null;

  const qMeta = CATEGORY_MAP[question.category];
  const modePrefix =
    variant === 'daily'
      ? t(language, 'dailyTitle')
      : variant === 'varied'
      ? language === 'id'
        ? 'Tantangan Ragam Soal'
        : 'Varied Formats'
      : variant === 'region' && regionId
      ? language === 'id'
        ? REGION_MAP[regionId].nameId
        : REGION_MAP[regionId].name
      : category === 'mixed'
      ? language === 'id'
        ? 'Kuis Campuran'
        : 'Mixed Quest'
      : language === 'id'
      ? CATEGORY_MAP[category].indonesianName
      : CATEGORY_MAP[category].name;

  const formatLabel =
    qType === 'true_false'
      ? language === 'id'
        ? 'Benar / Salah'
        : 'True / False'
      : qType === 'matching'
      ? language === 'id'
        ? 'Cocokkan'
        : 'Matching'
      : qType === 'ordering'
      ? language === 'id'
        ? 'Urutkan'
        : 'Ordering'
      : qType === 'audio'
      ? language === 'id'
        ? 'Tebak Suara'
        : 'Audio Guess'
      : null;

  const timerRatio = Math.max(0, Math.min(1, timer.secondsLeft / maxTimerSeconds));
  const timerUrgent = timer.secondsLeft <= 3 && !isRevealed;
  const timerWarning = timer.secondsLeft <= 5 && timer.secondsLeft > 3 && !isRevealed;
  const activeMultiplier = getComboMultiplier(streak);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-56px)] w-full max-w-3xl flex-col px-4 pb-8 pt-4 sm:px-6 sm:pt-6">
      {/* Compact Active HUD */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setConfirmExit(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-[#C8BEAB] transition-colors hover:bg-white/5 hover:text-[#F5EFE0] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          {t(language, 'exit')}
        </button>

        {/* Lives */}
        <div className="flex items-center gap-1.5" aria-label={`${lives} / ${MAX_LIVES} lives`}>
          {Array.from({ length: MAX_LIVES }).map((_, i) => {
            const alive = i < lives;
            return (
              <motion.div
                key={i}
                animate={alive ? { scale: 1 } : { scale: 0.85, opacity: 0.32 }}
                transition={{ duration: 0.2 }}
              >
                <Heart
                  className={`h-5 w-5 transition-colors ${
                    alive ? 'fill-[#C12B3E] text-[#E85266]' : 'fill-transparent text-[#5B6B8A]'
                  }`}
                />
              </motion.div>
            );
          })}
          <span className="ml-1 text-xs font-medium text-[#C8BEAB] tabular-nums">
            {lives}/{MAX_LIVES}
          </span>
        </div>

        {/* Question counter */}
        <div className="text-right text-sm font-semibold text-[#F5EFE0] tabular-nums whitespace-nowrap shrink-0">
          {currentIndex + 1} <span className="text-[#978E7D]">/ {questions.length}</span>
        </div>
      </div>

      {/* Inline Exit Confirmation */}
      <AnimatePresence>
        {confirmExit && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C12B3E]/55 bg-[#2A121D] px-4 py-3 text-sm"
          >
            <p className="text-[#F5EFE0]">{t(language, 'leaveConfirm')}</p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="min-h-[38px] rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F5EFE0] hover:bg-white/10 whitespace-nowrap"
              >
                {t(language, 'resume')}
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[38px] rounded-lg bg-[#9B2030] px-3 py-1.5 text-xs font-semibold text-[#F5EFE0] hover:bg-[#B02638] whitespace-nowrap"
              >
                {t(language, 'leaveQuiz')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress bar segments */}
      <div
        className="mt-3 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${questions.length}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        {questions.map((q, idx) => {
          const rec = records[idx];
          let color = 'bg-[#1D2D4E]';
          if (rec) {
            color = rec.isCorrect
              ? 'bg-[#22C55E]'
              : rec.skipped
              ? 'bg-[#64748B]'
              : 'bg-[#C12B3E]';
          } else if (idx === currentIndex) {
            color = 'bg-[#D4A446]';
          }
          return (
            <div key={q.id} className={`h-1.5 rounded-full transition-colors duration-200 ${color}`} />
          );
        })}
      </div>

      {/* Session XP, Koin, Streak & Timer Row */}
      <div className="mt-4 flex items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#C8BEAB] tabular-nums">
          <span className="font-medium text-[#EAC77A]">{sessionXp} XP</span>
          <span aria-hidden="true" className="text-[#D4A446]/45">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#EAC77A]">
            <KoinIcon className="h-3.5 w-3.5" />
            {sessionKoin}
          </span>
          {streak >= 2 && (
            <>
              <span aria-hidden="true" className="text-[#D4A446]/45">·</span>
              <motion.span
                key={streak}
                initial={{ scale: 0.85, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="inline-flex items-center gap-1 font-semibold text-[#F6B95E]"
              >
                <Flame className="h-3.5 w-3.5 fill-current" />
                {streak}x ({activeMultiplier}x)
              </motion.span>
            </>
          )}
        </div>

        <div
          className={`inline-flex items-center gap-1.5 font-semibold tabular-nums transition-colors ${
            timerUrgent
              ? 'text-[#FF6B7B]'
              : timerWarning
              ? 'text-[#FBBF24]'
              : 'text-[#F5EFE0]'
          }`}
          aria-live="polite"
        >
          <Clock className="h-4 w-4" />
          <span>{timer.secondsLeft}s</span>
        </div>
      </div>

      {/* Smooth Timer Bar */}
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#101A30] ring-1 ring-[#D4A446]/25">
        <div
          style={{
            transform: `scaleX(${timerRatio})`,
            transformOrigin: 'left',
          }}
          className={`h-full w-full rounded-full transition-transform duration-1000 ease-linear ${
            timerUrgent
              ? 'bg-[#E11D48]'
              : timerWarning
              ? 'bg-[#F59E0B]'
              : 'bg-gradient-to-r from-[#B8842B] via-[#D4A446] to-[#EAC77A]'
          }`}
        />
      </div>

      {/* Question Card + Answers */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 flex flex-1 flex-col"
        >
          <div
            key={`shake-${shakeTrigger}`}
            className={
              shakeTrigger > 0 && isRevealed && !currentRecord?.isCorrect && !currentRecord?.skipped
                ? 'animate-quiz-shake'
                : ''
            }
          >
            <OrnateFrame innerClassName="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#EAC77A]">
                <CategoryIcon category={question.category} className="h-4 w-4 shrink-0" />
                <span>{modePrefix}</span>
                {formatLabel && (
                  <>
                    <span aria-hidden="true" className="text-[#D4A446]/50">·</span>
                    <span className="font-semibold text-[#F6DA93]">{formatLabel}</span>
                  </>
                )}
                {(variant !== 'standard' || category === 'mixed') && (
                  <>
                    <span aria-hidden="true" className="text-[#D4A446]/50">·</span>
                    <span>{language === 'id' ? qMeta.indonesianName : qMeta.name}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-[#D4A446]/50">·</span>
                <span className="text-[#C8BEAB]">{question.region}</span>
              </div>

              <h1 className="mt-3 font-display text-xl font-semibold leading-snug text-[#F5EFE0] sm:text-2xl">
                {question.prompt}
              </h1>
            </OrnateFrame>

            {/* In-Quiz Power-Ups Toolbar */}
            <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Power-ups">
              <button
                type="button"
                disabled={
                  !isMcq || isRevealed || inventory.fiftyFifty <= 0 || eliminatedOptions.length > 0
                }
                onClick={handleUseFiftyFifty}
                title={
                  !isMcq
                    ? language === 'id'
                      ? 'Hanya untuk soal pilihan ganda'
                      : 'Multiple-choice only'
                    : undefined
                }
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/85 px-2.5 text-xs font-semibold text-[#F5EFE0] transition-colors hover:border-[#EAC77A] hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap tabular-nums"
              >
                <Scissors className="h-3.5 w-3.5 text-[#EAC77A]" />
                <span>50:50</span>
                <span className="text-[#EAC77A]">({inventory.fiftyFifty})</span>
              </button>

              <button
                type="button"
                disabled={isRevealed || inventory.extraTime <= 0 || usedTimeBoost}
                onClick={handleUseExtraTime}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/85 px-2.5 text-xs font-semibold text-[#F5EFE0] transition-colors hover:border-[#EAC77A] hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap tabular-nums"
              >
                <Clock className="h-3.5 w-3.5 text-[#EAC77A]" />
                <span>+10s</span>
                <span className="text-[#EAC77A]">({inventory.extraTime})</span>
              </button>

              <button
                type="button"
                disabled={isRevealed || inventory.skip <= 0}
                onClick={handleUseSkip}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/85 px-2.5 text-xs font-semibold text-[#F5EFE0] transition-colors hover:border-[#EAC77A] hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap tabular-nums"
              >
                <FastForward className="h-3.5 w-3.5 text-[#EAC77A]" />
                <span>Skip</span>
                <span className="text-[#EAC77A]">({inventory.skip})</span>
              </button>
            </div>

            {/* Question-Type Renderer */}
            <div className="mt-3.5">
              {question.type === 'true_false' ? (
                <TrueFalseRenderer
                  question={question}
                  language={language}
                  isRevealed={isRevealed}
                  selectedBool={selectedBool}
                  onAnswer={(val) => {
                    setSelectedBool(val);
                    commitOutcome({
                      isCorrect: val === question.isTrue,
                      selectedIndex: val ? 1 : 0,
                      remainingSeconds: timer.secondsLeft,
                      summaryText: val
                        ? language === 'id'
                          ? 'Benar'
                          : 'True'
                        : language === 'id'
                        ? 'Salah'
                        : 'False',
                    });
                  }}
                />
              ) : question.type === 'matching' ? (
                <MatchingRenderer
                  key={question.id}
                  question={question}
                  language={language}
                  isRevealed={isRevealed}
                  onSubmit={(isCorrect, summary) =>
                    commitOutcome({
                      isCorrect,
                      selectedIndex: null,
                      remainingSeconds: timer.secondsLeft,
                      summaryText: summary,
                    })
                  }
                />
              ) : question.type === 'ordering' ? (
                <OrderingRenderer
                  key={question.id}
                  question={question}
                  language={language}
                  isRevealed={isRevealed}
                  onSubmit={(isCorrect, summary) =>
                    commitOutcome({
                      isCorrect,
                      selectedIndex: null,
                      remainingSeconds: timer.secondsLeft,
                      summaryText: summary,
                    })
                  }
                />
              ) : question.type === 'audio' ? (
                <AudioGuessRenderer
                  question={question}
                  language={language}
                  isRevealed={isRevealed}
                  selectedIndex={currentRecord?.selectedIndex ?? null}
                  onPlaySample={() => onPlaySample(question.voice)}
                  onAnswer={(idx) => commitMcqOrAudio(idx, timer.secondsLeft)}
                />
              ) : (
                <div className="grid grid-cols-1 gap-3" role="group" aria-label="Answer options">
                  {question.options.map((option, idx) => {
                    const isEliminated = eliminatedOptions.includes(idx) && !isRevealed;
                    const isCorrectOption = idx === question.correctIndex;
                    const isSelected = currentRecord?.selectedIndex === idx;

                    let buttonStyle =
                      'border-[#2D4066] bg-[var(--bg-surface)]/90 text-[#F5EFE0] hover:border-[#D4A446]/75 hover:bg-[var(--bg-elevated)] active:scale-[0.99]';
                    let badgeStyle = 'border-[#D4A446]/35 bg-[#0D1526] text-[#EAC77A]';
                    let statusLabel: string | null = null;

                    if (isEliminated) {
                      buttonStyle =
                        'border-[#1C2A45] bg-[#0E172A]/45 text-[#58657E] line-through opacity-35 cursor-not-allowed';
                      badgeStyle = 'border-[#1C2A45] bg-[#0B1221] text-[#4C5870]';
                    } else if (isRevealed) {
                      if (isCorrectOption) {
                        buttonStyle = 'border-[#22C55E] bg-[#113127] text-[#F5EFE0]';
                        badgeStyle = 'border-[#22C55E] bg-[#22C55E] text-[#081A12]';
                        statusLabel = t(language, 'correct');
                      } else if (isSelected) {
                        buttonStyle = 'border-[#E11D48] bg-[#361420] text-[#F5EFE0]';
                        badgeStyle = 'border-[#E11D48] bg-[#E11D48] text-white';
                        statusLabel = t(language, 'yourPick');
                      } else {
                        buttonStyle = 'border-[#202F4D] bg-[#101A30]/70 text-[#8F99AD] opacity-65';
                        badgeStyle = 'border-[#273A60] bg-[#0D1526] text-[#6B768C]';
                      }
                    }

                    return (
                      <button
                        key={`${question.id}-opt-${idx}`}
                        type="button"
                        disabled={isRevealed || isEliminated}
                        onClick={() => commitMcqOrAudio(idx, timer.secondsLeft)}
                        className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 ${buttonStyle}`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition-colors ${badgeStyle}`}
                          >
                            {isRevealed && isCorrectOption ? (
                              <Check className="h-4 w-4 stroke-[2.6]" />
                            ) : isRevealed && isSelected ? (
                              <X className="h-4 w-4 stroke-[2.6]" />
                            ) : (
                              OPTION_LETTERS[idx]
                            )}
                          </span>
                          <span className="text-sm font-medium leading-snug sm:text-base">
                            {option}
                          </span>
                        </div>

                        {statusLabel && (
                          <span
                            className={`shrink-0 text-xs font-semibold ${
                              isCorrectOption ? 'text-[#6EE7B7]' : 'text-[#FDA4AF]'
                            }`}
                          >
                            {statusLabel}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Educational Fun Fact Card */}
          <AnimatePresence>
            {isRevealed && currentRecord && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 space-y-4"
              >
                <div
                  className={`rounded-2xl border p-4 sm:p-5 ${
                    currentRecord.isCorrect
                      ? 'border-[#22C55E]/45 bg-[#102522]'
                      : 'border-[#D4A446]/40 bg-[#1B1F34]'
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {currentRecord.isCorrect ? (
                        <>
                          <Check className="h-4 w-4 text-[#4ADE80]" />
                          <span className="text-[#86EFAC]">{t(language, 'correctAnswer')}</span>
                        </>
                      ) : currentRecord.skipped ? (
                        <>
                          <FastForward className="h-4 w-4 text-[#EAC77A]" />
                          <span className="text-[#F6DA93]">{t(language, 'skippedLabel')}</span>
                        </>
                      ) : currentRecord.timedOut ? (
                        <>
                          <Clock className="h-4 w-4 text-[#FBBF24]" />
                          <span className="text-[#FDE68A]">{t(language, 'timeUp')}</span>
                        </>
                      ) : (
                        <>
                          <X className="h-4 w-4 text-[#FB7185]" />
                          <span className="text-[#FDA4AF]">
                            {t(language, 'incorrectAnswer')}
                            {currentRecord.summaryText ? ` · ${currentRecord.summaryText}` : ''}
                          </span>
                        </>
                      )}
                    </div>

                    {currentRecord.isCorrect && (
                      <p className="inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#EAC77A] tabular-nums">
                        <span>+{currentRecord.xpEarned} XP</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <KoinIcon className="h-3.5 w-3.5" />+{currentRecord.koinEarned}
                        </span>
                        {currentRecord.multiplier > 1 && (
                          <span>· {currentRecord.multiplier}x</span>
                        )}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 border-t border-white/10 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#EAC77A]">
                        <BookOpen className="h-3.5 w-3.5" />
                        {t(language, 'funFactTitle')} · {question.cardTitle}
                      </p>
                      <SpeakButton
                        text={question.funFact}
                        language={language}
                        enabled={speechEnabled}
                      />
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#E7E0D2]">
                      {question.funFact}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="skin-accent-btn flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-[#F5EFE0] shadow-lg shadow-black/25 transition-all active:scale-[0.98] sm:text-base"
                >
                  {isLastStep
                    ? lives <= 0
                      ? t(language, 'outOfLivesCta')
                      : t(language, 'viewResults')
                    : t(language, 'nextQuestion')}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
