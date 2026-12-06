import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Volume2, X } from 'lucide-react';
import {
  AudioGuessQuestion,
  Language,
  MatchingQuestion,
  OrderingQuestion,
  TrueFalseQuestion,
} from '../types';
import { shuffleArray } from '../data/questions';

/* ==================== 1. TRUE / FALSE ==================== */
export function TrueFalseRenderer({
  question,
  language,
  isRevealed,
  selectedBool,
  onAnswer,
}: {
  question: TrueFalseQuestion;
  language: Language;
  isRevealed: boolean;
  selectedBool: boolean | null;
  onAnswer: (val: boolean) => void;
}) {
  const choices = [
    { val: true, label: language === 'id' ? 'Benar' : 'True' },
    { val: false, label: language === 'id' ? 'Salah' : 'False' },
  ];

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-[#D4A446]/25 bg-[#0D1526]/70 px-4 py-3.5 text-sm leading-relaxed text-[#E7E0D2] sm:text-base">
        “{question.statement}”
      </p>

      <div className="grid grid-cols-2 gap-3">
        {choices.map((c) => {
          const isCorrect = c.val === question.isTrue;
          const isPicked = selectedBool === c.val;
          let cls =
            'border-[#2D4066] bg-[#142038]/90 text-[#F5EFE0] hover:border-[#D4A446]/75 hover:bg-[#1A2946]';
          if (isRevealed) {
            if (isCorrect) cls = 'border-[#22C55E] bg-[#113127] text-[#F5EFE0]';
            else if (isPicked) cls = 'border-[#E11D48] bg-[#361420] text-[#F5EFE0]';
            else cls = 'border-[#202F4D] bg-[#101A30]/70 text-[#8F99AD] opacity-60';
          }
          return (
            <button
              key={String(c.val)}
              type="button"
              disabled={isRevealed}
              onClick={() => onAnswer(c.val)}
              className={`flex min-h-[60px] items-center justify-center gap-2 rounded-xl border px-4 py-3 font-display text-lg font-semibold transition-all active:scale-[0.98] ${cls}`}
            >
              {isRevealed && isCorrect && <Check className="h-5 w-5 text-[#4ADE80]" />}
              {isRevealed && !isCorrect && isPicked && <X className="h-5 w-5 text-[#FB7185]" />}
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== 2. DRAG & DROP / TAP MATCHING ==================== */
export function MatchingRenderer({
  question,
  language,
  isRevealed,
  onSubmit,
}: {
  question: MatchingQuestion;
  language: Language;
  isRevealed: boolean;
  onSubmit: (isCorrect: boolean, summary: string) => void;
}) {
  const rightOptions = useMemo(
    () => shuffleArray(question.pairs.map((p) => p.right)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [question.id]
  );

  // leftId -> assigned right text
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [activeRight, setActiveRight] = useState<string | null>(null);
  const [draggedRight, setDraggedRight] = useState<string | null>(null);

  const assign = (leftId: string, rightText: string) => {
    if (isRevealed) return;
    setMatches((prev) => {
      const next = { ...prev };
      // Clear rightText if assigned elsewhere
      for (const k of Object.keys(next)) {
        if (next[k] === rightText) delete next[k];
      }
      next[leftId] = rightText;
      return next;
    });
    setActiveRight(null);
    setDraggedRight(null);
  };

  const usedRights = new Set(Object.values(matches));
  const allAssigned = question.pairs.every((p) => Boolean(matches[p.id]));

  const handleCheck = () => {
    const correctCount = question.pairs.filter((p) => matches[p.id] === p.right).length;
    const isAllCorrect = correctCount === question.pairs.length;
    onSubmit(
      isAllCorrect,
      `${correctCount}/${question.pairs.length} ${language === 'id' ? 'cocok' : 'matched'}`
    );
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-[#C8BEAB]">
        {language === 'id'
          ? 'Seret label ke kotak pasangan, atau ketuk label lalu ketuk barisnya.'
          : 'Drag a tile onto its match, or tap a tile then tap the matching row.'}
      </p>

      {/* Draggable / tappable bank of right-side options */}
      <div className="flex flex-wrap gap-2" aria-label={question.rightLabel}>
        {rightOptions.map((rText) => {
          const isUsed = usedRights.has(rText);
          const isSelected = activeRight === rText;
          return (
            <button
              key={rText}
              type="button"
              draggable={!isRevealed}
              disabled={isRevealed}
              onDragStart={() => setDraggedRight(rText)}
              onDragEnd={() => setDraggedRight(null)}
              onClick={() => setActiveRight((cur) => (cur === rText ? null : rText))}
              className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                isSelected
                  ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0] scale-[1.03]'
                  : isUsed
                  ? 'border-[#273A60] bg-[#0D1526]/60 text-[#7F8AA0]'
                  : 'border-[#D4A446]/50 bg-[#1A2946] text-[#F5EFE0] hover:border-[#EAC77A]'
              }`}
            >
              {rText}
            </button>
          );
        })}
      </div>

      {/* Left rows with drop zones */}
      <div className="space-y-2.5">
        {question.pairs.map((pair) => {
          const assigned = matches[pair.id];
          const isCorrect = isRevealed && assigned === pair.right;
          const isWrong = isRevealed && assigned !== pair.right;

          return (
            <div
              key={pair.id}
              onDragOver={(e) => {
                if (!isRevealed) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedRight) assign(pair.id, draggedRight);
              }}
              className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${
                isCorrect
                  ? 'border-[#22C55E] bg-[#113127]'
                  : isWrong
                  ? 'border-[#E11D48] bg-[#361420]'
                  : 'border-[#2D4066] bg-[#142038]/90'
              }`}
            >
              <span className="text-sm font-semibold text-[#F5EFE0]">{pair.left}</span>

              <button
                type="button"
                disabled={isRevealed}
                onClick={() => {
                  if (activeRight) {
                    assign(pair.id, activeRight);
                  } else if (assigned) {
                    setMatches((prev) => {
                      const next = { ...prev };
                      delete next[pair.id];
                      return next;
                    });
                  }
                }}
                className={`flex min-h-[44px] min-w-[168px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  assigned
                    ? 'border-[#EAC77A]/70 bg-[#0D1526] text-[#EAC77A]'
                    : activeRight
                    ? 'border-dashed border-[#EAC77A] bg-[#241E14] text-[#F6DA93]'
                    : 'border-dashed border-[#3B527E] bg-[#0D1526]/50 text-[#7F8AA0]'
                }`}
              >
                {assigned ? (
                  <>
                    {isCorrect && <Check className="h-3.5 w-3.5 text-[#4ADE80]" />}
                    {isWrong && <X className="h-3.5 w-3.5 text-[#FB7185]" />}
                    <span>{assigned}</span>
                  </>
                ) : (
                  <span>
                    {activeRight
                      ? language === 'id'
                        ? 'Ketuk untuk pasang'
                        : 'Tap to place'
                      : language === 'id'
                      ? 'Pilih pasangan'
                      : 'Drop or tap'}
                  </span>
                )}
              </button>

              {isWrong && (
                <p className="text-[11px] font-medium text-[#86EFAC] sm:hidden">
                  → {pair.right}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!isRevealed && (
        <button
          type="button"
          disabled={!allAssigned}
          onClick={handleCheck}
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#9B2030] px-5 py-2.5 text-sm font-semibold text-[#F5EFE0] transition-colors hover:bg-[#B02638] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {language === 'id' ? 'Periksa Pasangan' : 'Check Matches'}
        </button>
      )}
    </div>
  );
}

/* ==================== 3. ORDERING ==================== */
export function OrderingRenderer({
  question,
  language,
  isRevealed,
  onSubmit,
}: {
  question: OrderingQuestion;
  language: Language;
  isRevealed: boolean;
  onSubmit: (isCorrect: boolean, summary: string) => void;
}) {
  const [items, setItems] = useState<string[]>(() => {
    const shuffled = shuffleArray(question.steps);
    // Avoid starting already in perfect order
    if (shuffled.every((s, i) => s === question.steps[i]) && shuffled.length >= 2) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    return shuffled;
  });
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (isRevealed || to < 0 || to >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const handleCheck = () => {
    const rightPositions = items.filter((s, i) => s === question.steps[i]).length;
    onSubmit(
      rightPositions === question.steps.length,
      `${rightPositions}/${question.steps.length} ${language === 'id' ? 'posisi tepat' : 'in order'}`
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[#C8BEAB]">
        {language === 'id'
          ? 'Seret kartu atau gunakan tombol panah untuk mengurutkan dari awal hingga akhir.'
          : 'Drag rows or tap the arrows to arrange steps from first to last.'}
      </p>

      <div className="space-y-2">
        {items.map((step, idx) => {
          const isCorrect = isRevealed && step === question.steps[idx];
          const isWrong = isRevealed && step !== question.steps[idx];
          const truePos = question.steps.indexOf(step) + 1;

          return (
            <div
              key={step}
              draggable={!isRevealed}
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => {
                if (!isRevealed) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIdx !== null && dragIdx !== idx) {
                  move(dragIdx, idx);
                }
                setDragIdx(null);
              }}
              className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                isCorrect
                  ? 'border-[#22C55E] bg-[#113127]'
                  : isWrong
                  ? 'border-[#E11D48] bg-[#361420]'
                  : 'border-[#2D4066] bg-[#142038]/90'
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4A446]/40 bg-[#0D1526] text-xs font-bold text-[#EAC77A] tabular-nums">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug text-[#F5EFE0]">{step}</p>
                {isWrong && (
                  <p className="mt-0.5 text-[11px] font-medium text-[#86EFAC]">
                    {language === 'id' ? `Urutan benar: #${truePos}` : `Correct position: #${truePos}`}
                  </p>
                )}
              </div>

              {!isRevealed && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, idx - 1)}
                    aria-label={`Move step ${idx + 1} up`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2D4066] bg-[#0D1526] text-[#EAC77A] hover:border-[#EAC77A] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => move(idx, idx + 1)}
                    aria-label={`Move step ${idx + 1} down`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2D4066] bg-[#0D1526] text-[#EAC77A] hover:border-[#EAC77A] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!isRevealed && (
        <button
          type="button"
          onClick={handleCheck}
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#9B2030] px-5 py-2.5 text-sm font-semibold text-[#F5EFE0] transition-colors hover:bg-[#B02638]"
        >
          {language === 'id' ? 'Periksa Urutan' : 'Check Order'}
        </button>
      )}
    </div>
  );
}

/* ==================== 4. TEBAK SUARA (AUDIO GUESS) ==================== */
export function AudioGuessRenderer({
  question,
  language,
  isRevealed,
  selectedIndex,
  onPlaySample,
  onAnswer,
}: {
  question: AudioGuessQuestion;
  language: Language;
  isRevealed: boolean;
  selectedIndex: number | null;
  onPlaySample: () => void;
  onAnswer: (idx: number) => void;
}) {
  const [playing, setPlaying] = useState(false);

  const triggerPlay = () => {
    onPlaySample();
    setPlaying(true);
    window.setTimeout(() => setPlaying(false), 1600);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#D4A446]/45 bg-[#0D1526]/85 p-4 sm:flex-row">
        <div>
          <p className="text-xs font-semibold text-[#EAC77A]">
            {language === 'id' ? 'Sintesis Web Audio · Petunjuk:' : 'Web Audio Synthesis · Acoustic Clue:'}
          </p>
          <p className="mt-0.5 text-xs text-[#C8BEAB]">{question.clue}</p>
        </div>

        <button
          type="button"
          onClick={triggerPlay}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#EAC77A] bg-[#9B2030] px-4 py-2 text-sm font-semibold text-[#F5EFE0] transition-transform hover:bg-[#B02638] active:scale-[0.98] whitespace-nowrap shrink-0 sm:w-auto"
        >
          <Volume2 className="h-4 w-4" />
          {playing
            ? language === 'id'
              ? 'Memutar...'
              : 'Playing...'
            : language === 'id'
            ? 'Putar Suara'
            : 'Play Sound'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {question.options.map((opt, idx) => {
          const isCorrect = idx === question.correctIndex;
          const isPicked = selectedIndex === idx;
          let cls =
            'border-[#2D4066] bg-[#142038]/90 text-[#F5EFE0] hover:border-[#D4A446]/75 hover:bg-[#1A2946]';
          if (isRevealed) {
            if (isCorrect) cls = 'border-[#22C55E] bg-[#113127] text-[#F5EFE0]';
            else if (isPicked) cls = 'border-[#E11D48] bg-[#361420] text-[#F5EFE0]';
            else cls = 'border-[#202F4D] bg-[#101A30]/70 text-[#8F99AD] opacity-60';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={isRevealed}
              onClick={() => onAnswer(idx)}
              className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${cls}`}
            >
              <span>{opt}</span>
              {isRevealed && isCorrect && <Check className="h-4 w-4 text-[#4ADE80]" />}
              {isRevealed && !isCorrect && isPicked && <X className="h-4 w-4 text-[#FB7185]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
