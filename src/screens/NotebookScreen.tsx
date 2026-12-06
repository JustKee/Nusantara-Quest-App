import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Language, PlayerProgress, Question } from '../types';
import { LEITNER_INTERVALS, useSpacedRepetition } from '../hooks/useSpacedRepetition';
import { OrnateFrame } from '../components/BatikDecor';
import { SpeakButton } from '../components/SpeakButton';

interface NotebookScreenProps {
  progress: PlayerProgress;
  language: Language;
  onReview: (questionId: string, wasCorrect: boolean) => void;
  onRemove: (questionId: string) => void;
  onSoundCorrect: () => void;
  onSoundWrong: () => void;
  onSoundTap: () => void;
  onBack: () => void;
}

export function NotebookScreen({
  progress,
  language,
  onReview,
  onRemove,
  onSoundCorrect,
  onSoundWrong,
  onSoundTap,
  onBack,
}: NotebookScreenProps) {
  const isId = language === 'id';
  const { items, dueItems, boxCounts, totalSaved, dueCount } = useSpacedRepetition(
    progress.notebook
  );

  const [reviewQueue, setReviewQueue] = useState<Question[] | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [sessionRight, setSessionRight] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const startReview = (onlyDue: boolean) => {
    const source = onlyDue && dueItems.length > 0 ? dueItems : items;
    if (source.length === 0) return;
    onSoundTap();
    setReviewQueue(source.slice(0, 10).map((s) => s.question));
    setReviewIdx(0);
    setPicked(null);
    setSessionRight(0);
    setSessionDone(false);
  };

  const handlePick = (idx: number) => {
    if (!reviewQueue || picked !== null) return;
    const q = reviewQueue[reviewIdx];
    const ok = idx === q.correctIndex;
    setPicked(idx);
    onReview(q.id, ok);
    if (ok) {
      setSessionRight((c) => c + 1);
      onSoundCorrect();
    } else {
      onSoundWrong();
    }
  };

  const handleNext = () => {
    if (!reviewQueue) return;
    onSoundTap();
    if (reviewIdx < reviewQueue.length - 1) {
      setReviewIdx((i) => i + 1);
      setPicked(null);
    } else {
      setSessionDone(true);
    }
  };

  const exitReview = () => {
    onSoundTap();
    setReviewQueue(null);
    setSessionDone(false);
  };

  // === ACTIVE SMART REVIEW ===
  if (reviewQueue) {
    if (sessionDone) {
      return (
        <div className="mx-auto max-w-lg py-6">
          <OrnateFrame innerClassName="p-7 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#EAC77A] bg-[#9B2030]/25 text-[#EAC77A]">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#F5EFE0]">
              {isId ? 'Ulangan Pintar Selesai!' : 'Smart Review Complete!'}
            </h2>
            <p className="text-sm text-[#C8BEAB] tabular-nums">
              {isId
                ? `Kamu menjawab benar ${sessionRight} dari ${reviewQueue.length} soal. Soal benar naik kotak Leitner (+25 XP tiap soal benar).`
                : `You answered ${sessionRight} of ${reviewQueue.length} correctly. Correct cards moved up a Leitner box (+25 XP each).`}
            </p>
            <button
              type="button"
              onClick={exitReview}
              className="skin-accent-btn mt-2 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-[#F5EFE0]"
            >
              {isId ? 'Kembali ke Buku Catatan' : 'Back to Notebook'}
            </button>
          </OrnateFrame>
        </div>
      );
    }

    const q = reviewQueue[reviewIdx];
    const currentEntry = progress.notebook[q.id];

    return (
      <div className="mx-auto max-w-2xl space-y-5 pb-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={exitReview}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isId ? 'Keluar' : 'Exit'}</span>
          </button>
          <span className="text-xs font-semibold text-[#C8BEAB] tabular-nums">
            {isId ? 'Kotak' : 'Box'} {currentEntry?.box ?? 1} · {reviewIdx + 1}/{reviewQueue.length}
          </span>
        </div>

        <OrnateFrame innerClassName="p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EAC77A]">
            {isId ? 'Ulangan Pintar' : 'Smart Review'} · {q.region}
          </p>
          <h2 className="font-display mt-2 text-xl font-bold leading-snug text-[#F5EFE0] sm:text-2xl">
            {q.prompt}
          </h2>

          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, idx) => {
              const revealed = picked !== null;
              const isPicked = picked === idx;
              const isRight = idx === q.correctIndex;
              let cls =
                'border-[#D4A446]/30 bg-[#0D1526]/70 text-[#F5EFE0] hover:border-[#EAC77A]';
              if (revealed) {
                if (isRight) cls = 'border-emerald-400 bg-emerald-950/60 text-emerald-100';
                else if (isPicked) cls = 'border-rose-400 bg-rose-950/60 text-rose-100 animate-quiz-shake';
                else cls = 'border-[#263654] bg-[#0D1526]/40 text-[#7E8CA8]';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handlePick(idx)}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${cls}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/30 text-xs font-bold">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </span>
                  {revealed && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />}
                  {revealed && isPicked && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-300" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="mt-5 space-y-3 rounded-xl border border-[#D4A446]/40 bg-[#0B1221]/90 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#EAC77A]">
                  {picked === q.correctIndex
                    ? isId
                      ? `Naik ke Kotak ${currentEntry?.box ?? 2}! (+25 XP)`
                      : `Promoted to Box ${currentEntry?.box ?? 2}! (+25 XP)`
                    : isId
                    ? 'Kembali ke Kotak 1 untuk diulang'
                    : 'Reset to Box 1 for extra practice'}
                </span>
                <SpeakButton
                  text={q.funFact}
                  language={language}
                  enabled={progress.speechEnabled}
                />
              </div>
              <p className="text-sm leading-relaxed text-[#E3DAC7]">{q.funFact}</p>
              <button
                type="button"
                onClick={handleNext}
                className="skin-accent-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#F5EFE0]"
              >
                <span>
                  {reviewIdx < reviewQueue.length - 1
                    ? isId
                      ? 'Soal Berikutnya'
                      : 'Next Card'
                    : isId
                    ? 'Lihat Ringkasan'
                    : 'Finish Review'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </OrnateFrame>
      </div>
    );
  }

  // === OVERVIEW & LEITNER BOXES ===
  const boxes: Array<{ box: 1 | 2 | 3 | 4; labelEn: string; labelId: string }> = [
    { box: 1, labelEn: 'Box 1 · Now', labelId: 'Kotak 1 · Sekarang' },
    { box: 2, labelEn: 'Box 2 · 1d', labelId: 'Kotak 2 · 1 hr' },
    { box: 3, labelEn: 'Box 3 · 3d', labelId: 'Kotak 3 · 3 hr' },
    { box: 4, labelEn: 'Box 4 · Mastered', labelId: 'Kotak 4 · Mahir' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A] hover:border-[#EAC77A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isId ? 'Beranda' : 'Home'}</span>
        </button>
        <span className="text-xs font-medium text-[#C8BEAB] tabular-nums">
          {totalSaved} {isId ? 'Tersimpan' : 'Saved'} · {dueCount} {isId ? 'Siap Diulang' : 'Due'}
        </span>
      </div>

      <OrnateFrame innerClassName="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
              <BookMarked className="h-3.5 w-3.5" />
              {isId ? 'Buku Catatan & Ulangan Pintar' : 'Notebook & Smart Review'}
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#F5EFE0]">
              {isId ? 'Sistem Kotak Leitner' : 'Leitner Spaced Repetition'}
            </h1>
            <p className="mt-1 text-sm text-[#C8BEAB]">
              {isId
                ? 'Jawaban kuis yang salah otomatis dicatat di sini. Jawab benar saat ulangan agar naik kotak dan makin jarang muncul.'
                : 'Wrong quiz answers are saved here automatically. Answer them correctly in review to promote them to higher boxes.'}
            </p>
          </div>
          {totalSaved > 0 && (
            <button
              type="button"
              onClick={() => startReview(dueCount > 0)}
              className="skin-accent-btn inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-[#F5EFE0] whitespace-nowrap"
            >
              <span>
                {dueCount > 0
                  ? isId
                    ? `Ulang ${dueCount} Soal`
                    : `Review ${dueCount} Due`
                  : isId
                  ? 'Latih Semua Soal'
                  : 'Practice All'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {boxes.map((b) => (
            <div
              key={b.box}
              className={`rounded-xl border p-3.5 text-center ${
                b.box === 4
                  ? 'border-emerald-400/40 bg-emerald-950/25'
                  : b.box === 1 && boxCounts[1] > 0
                  ? 'border-[#EAC77A]/60 bg-[#9B2030]/15'
                  : 'border-[#D4A446]/25 bg-[#0D1526]/70'
              }`}
            >
              <p className="font-display text-2xl font-bold text-[#F5EFE0] tabular-nums">
                {boxCounts[b.box]}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#C8BEAB]">
                {isId ? b.labelId : b.labelEn}
              </p>
              <p className="mt-0.5 text-[10px] text-[#7E8CA8]">
                {LEITNER_INTERVALS[b.box] === 0
                  ? isId
                    ? 'Tiap sesi'
                    : 'Every session'
                  : isId
                  ? `Tiap ${LEITNER_INTERVALS[b.box]} hari`
                  : `Every ${LEITNER_INTERVALS[b.box]}d`}
              </p>
            </div>
          ))}
        </div>
      </OrnateFrame>

      {totalSaved === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4A446]/35 bg-[var(--bg-surface)]/60 p-8 text-center">
          <BookMarked className="mx-auto h-9 w-9 text-[#D4A446]/60" />
          <p className="font-display mt-3 text-lg font-semibold text-[#F5EFE0]">
            {isId ? 'Buku catatan masih bersih!' : 'Your notebook is spotless!'}
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#C8BEAB]">
            {isId
              ? 'Mainkan mode kuis apa saja. Setiap soal pilihan ganda yang salah dijawab akan muncul di sini untuk diulang.'
              : 'Play any quiz mode. Any multiple-choice question you miss will appear here automatically for spaced review.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map(({ entry, question, isDue }) => {
            const expanded = expandedId === entry.questionId;
            return (
              <div
                key={entry.questionId}
                className="rounded-2xl border border-[#D4A446]/30 bg-[var(--bg-surface)]/95 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : entry.questionId)}
                    className="flex min-w-0 flex-1 items-start justify-between gap-2 text-left"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#EAC77A] tabular-nums">
                        {isId ? `Kotak ${entry.box}` : `Box ${entry.box}`} · {question.region}
                        {isDue ? (isId ? ' · Siap diulang' : ' · Due now') : ''}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#F5EFE0]">
                        {question.prompt}
                      </p>
                    </div>
                    {expanded ? (
                      <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-[#C8BEAB]" />
                    ) : (
                      <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-[#C8BEAB]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(entry.questionId)}
                    aria-label={isId ? 'Hapus dari catatan' : 'Remove from notebook'}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#8A99B8] transition-colors hover:bg-rose-950/50 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {expanded && (
                  <div className="mt-3 space-y-2 border-t border-[#D4A446]/20 pt-3 text-sm">
                    <p className="text-emerald-300">
                      <span className="text-xs uppercase tracking-wider text-[#8A99B8]">
                        {isId ? 'Jawaban benar: ' : 'Correct answer: '}
                      </span>
                      <strong>{question.options[question.correctIndex]}</strong>
                    </p>
                    <p className="leading-relaxed text-[#E3DAC7]">{question.funFact}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-[#8A99B8] tabular-nums">
                        {isId ? 'Salah:' : 'Missed:'} {entry.wrongCount}x ·{' '}
                        {isId ? 'Ulang berikutnya:' : 'Next due:'} {entry.nextReviewDate}
                      </span>
                      <SpeakButton
                        text={question.funFact}
                        language={language}
                        enabled={progress.speechEnabled}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
