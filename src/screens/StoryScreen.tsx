import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Language, PlayerProgress, Question, StoryChapter } from '../types';
import { STORY_CHAPTERS } from '../data/story';
import { QUESTIONS } from '../data/questions';
import { getTitleById } from '../data/titles';
import { BatikDivider, ConfettiBurst, KoinIcon, OrnateFrame } from '../components/BatikDecor';
import { KiDalangGuideSvg } from '../components/WayangAvatar';
import { SpeakButton } from '../components/SpeakButton';

interface StoryScreenProps {
  progress: PlayerProgress;
  language: Language;
  onCompleteChapter: (chapterId: string) => {
    firstTime: boolean;
    xpEarned: number;
    koinEarned: number;
  };
  onSoundCorrect: () => void;
  onSoundWrong: () => void;
  onSoundTap: () => void;
  onBack: () => void;
}

type ChapterPhase = 'dialogue' | 'quiz' | 'closing';

export function StoryScreen({
  progress,
  language,
  onCompleteChapter,
  onSoundCorrect,
  onSoundWrong,
  onSoundTap,
  onBack,
}: StoryScreenProps) {
  const isId = language === 'id';
  const [selectedChapter, setSelectedChapter] = useState<StoryChapter | null>(null);
  const [phase, setPhase] = useState<ChapterPhase>('dialogue');
  const [lineIndex, setLineIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [chapterCorrect, setChapterCorrect] = useState(0);
  const [rewardInfo, setRewardInfo] = useState<{
    firstTime: boolean;
    xpEarned: number;
    koinEarned: number;
  } | null>(null);

  const questionMap = useMemo(() => {
    const map = new Map<string, Question>();
    for (const q of QUESTIONS) map.set(q.id, q);
    return map;
  }, []);

  const chapterQuestions = useMemo(() => {
    if (!selectedChapter) return [];
    return selectedChapter.quizQuestionIds
      .map((id) => questionMap.get(id))
      .filter((q): q is Question => Boolean(q));
  }, [questionMap, selectedChapter]);

  const openChapter = (chapter: StoryChapter) => {
    onSoundTap();
    setSelectedChapter(chapter);
    setPhase('dialogue');
    setLineIndex(0);
    setQuizIndex(0);
    setPickedOption(null);
    setChapterCorrect(0);
    setRewardInfo(null);
  };

  const exitChapter = () => {
    onSoundTap();
    setSelectedChapter(null);
    setRewardInfo(null);
  };

  const handleNextDialogue = () => {
    if (!selectedChapter) return;
    onSoundTap();
    if (lineIndex < selectedChapter.dialogue.length - 1) {
      setLineIndex((i) => i + 1);
    } else {
      setPhase('quiz');
      setQuizIndex(0);
      setPickedOption(null);
    }
  };

  const handlePickOption = (idx: number) => {
    if (pickedOption !== null) return;
    const q = chapterQuestions[quizIndex];
    if (!q) return;
    setPickedOption(idx);
    if (idx === q.correctIndex) {
      setChapterCorrect((c) => c + 1);
      onSoundCorrect();
    } else {
      onSoundWrong();
    }
  };

  const handleNextQuiz = () => {
    if (!selectedChapter) return;
    onSoundTap();
    if (quizIndex < chapterQuestions.length - 1) {
      setQuizIndex((i) => i + 1);
      setPickedOption(null);
    } else {
      const res = onCompleteChapter(selectedChapter.id);
      setRewardInfo(res);
      setPhase('closing');
    }
  };

  // === CHAPTER PICKER ===
  if (!selectedChapter) {
    const doneCount = progress.completedStoryChapters.length;

    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A] transition-colors hover:border-[#EAC77A]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isId ? 'Beranda' : 'Home'}</span>
          </button>
          <span className="text-xs font-medium text-[#C8BEAB] tabular-nums">
            {doneCount}/{STORY_CHAPTERS.length} {isId ? 'Bab Selesai' : 'Chapters Cleared'}
          </span>
        </div>

        <OrnateFrame innerClassName="p-5 sm:p-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <KiDalangGuideSvg mood="warm" className="h-20 w-20 sm:h-24 sm:w-24" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
                {isId ? 'Mode Cerita · Kisah Ki Dalang Arka' : 'Story Mode · Chronicle of Ki Dalang Arka'}
              </p>
              <h1 className="font-display mt-1 text-2xl font-bold text-[#F5EFE0] sm:text-3xl">
                {isId ? 'Lentera Nusantara' : 'Lantern of Nusantara'}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#C8BEAB]">
                {isId
                  ? 'Ikuti perjalanan dongeng melintasi kepulauan bersama Ki Dalang Arka. Selesaikan setiap bab untuk membuka gelar profil dan kartu budaya.'
                  : 'Follow a folklore journey across the archipelago with Ki Dalang Arka. Clear each chapter to unlock a profile title and cultural card.'}
              </p>
            </div>
          </div>
        </OrnateFrame>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {STORY_CHAPTERS.map((ch, idx) => {
            const completed = progress.completedStoryChapters.includes(ch.id);
            const prevCompleted =
              idx === 0 || progress.completedStoryChapters.includes(STORY_CHAPTERS[idx - 1].id);
            const unlocked = prevCompleted;
            const titleDef = getTitleById(ch.rewardTitleId);
            const cardQ = questionMap.get(ch.rewardCardQuestionId);

            return (
              <div
                key={ch.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  unlocked
                    ? 'border-[#D4A446]/45 bg-[var(--bg-surface)]/95 hover:border-[#EAC77A]'
                    : 'border-[#2D4066]/60 bg-[#0F182B]/70 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="uppercase tracking-[0.15em] text-[#EAC77A] tabular-nums">
                      {isId ? `Bab ${ch.number}` : `Chapter ${ch.number}`} · {ch.region}
                    </span>
                    {completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        {isId ? 'Selesai' : 'Done'}
                      </span>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[#8A99B8]">
                        <Lock className="h-3.5 w-3.5" />
                        {isId ? 'Terkunci' : 'Locked'}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="font-display mt-2 text-xl font-bold text-[#F5EFE0]">
                    {isId ? ch.titleId : ch.titleEn}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C8BEAB]">
                    {isId ? ch.subtitleId : ch.subtitleEn}
                  </p>

                  <BatikDivider className="my-4" />

                  <div className="space-y-1 text-xs text-[#C8BEAB]">
                    <p>
                      <span className="text-[#8A99B8]">{isId ? 'Gelar:' : 'Title:'}</span>{' '}
                      <span className="font-semibold text-[#EAC77A]">
                        {isId ? titleDef.nameId : titleDef.nameEn}
                      </span>
                    </p>
                    {cardQ && (
                      <p>
                        <span className="text-[#8A99B8]">{isId ? 'Kartu:' : 'Card:'}</span>{' '}
                        <span className="font-medium text-[#F5EFE0]">{cardQ.cardTitle}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2 pt-0.5 tabular-nums text-[#EAC77A]">
                      <span>+{ch.rewardXp} XP</span>
                      <span className="text-[#5B6B8A]">·</span>
                      <span className="inline-flex items-center gap-1">
                        <KoinIcon className="h-3.5 w-3.5" />+{ch.rewardKoin}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => openChapter(ch)}
                  className={`mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    unlocked
                      ? completed
                        ? 'border border-[#D4A446]/45 bg-[#0D1526]/70 text-[#EAC77A] hover:border-[#EAC77A]'
                        : 'skin-accent-btn text-[#F5EFE0] shadow-md'
                      : 'cursor-not-allowed border border-[#2D4066] bg-[#0D1526]/50 text-[#6F7E9B]'
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  {!unlocked
                    ? isId
                      ? `Selesaikan Bab ${ch.number - 1}`
                      : `Clear Chapter ${ch.number - 1}`
                    : completed
                    ? isId
                      ? 'Baca Ulang Bab'
                      : 'Replay Chapter'
                    : isId
                    ? 'Mulai Bab'
                    : 'Begin Chapter'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // === ACTIVE CHAPTER VIEW ===
  const activeLine = selectedChapter.dialogue[lineIndex];
  const activeQ = chapterQuestions[quizIndex];
  const rewardTitle = getTitleById(selectedChapter.rewardTitleId);
  const rewardCard = questionMap.get(selectedChapter.rewardCardQuestionId);

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-8">
      <ConfettiBurst active={phase === 'closing'} />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={exitChapter}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A] hover:border-[#EAC77A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isId ? 'Daftar Bab' : 'Chapters'}</span>
        </button>
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C8BEAB] tabular-nums">
          {isId ? `Bab ${selectedChapter.number}` : `Chapter ${selectedChapter.number}`} ·{' '}
          {phase === 'dialogue'
            ? `${lineIndex + 1}/${selectedChapter.dialogue.length}`
            : phase === 'quiz'
            ? `${isId ? 'Ujian' : 'Trial'} ${quizIndex + 1}/${chapterQuestions.length}`
            : isId
            ? 'Selesai'
            : 'Complete'}
        </span>
      </div>

      {phase === 'dialogue' && activeLine && (
        <OrnateFrame innerClassName="p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EAC77A]">
            {selectedChapter.region}
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#F5EFE0]">
            {isId ? selectedChapter.titleId : selectedChapter.titleEn}
          </h2>

          <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            <KiDalangGuideSvg mood={activeLine.mood} className="h-24 w-24 sm:h-28 sm:w-28" />
            <div className="w-full flex-1 rounded-2xl border border-[#D4A446]/35 bg-[#0D1526]/75 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#EAC77A]">
                  {activeLine.speaker}
                </span>
                <SpeakButton
                  text={isId ? activeLine.textId : activeLine.textEn}
                  language={language}
                  enabled={progress.speechEnabled}
                />
              </div>
              <p className="mt-3 text-base leading-relaxed text-[#F5EFE0]">
                “{isId ? activeLine.textId : activeLine.textEn}”
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {selectedChapter.dialogue.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === lineIndex
                      ? 'w-7 bg-[#EAC77A]'
                      : i < lineIndex
                      ? 'w-3 bg-[#D4A446]/60'
                      : 'w-2 bg-[#2D4066]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNextDialogue}
              className="skin-accent-btn inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-[#F5EFE0] shadow-md"
            >
              <span>
                {lineIndex < selectedChapter.dialogue.length - 1
                  ? isId
                    ? 'Lanjut'
                    : 'Continue'
                  : isId
                  ? 'Mulai Ujian Bab'
                  : 'Start Chapter Trial'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </OrnateFrame>
      )}

      {phase === 'quiz' && activeQ && (
        <OrnateFrame innerClassName="p-5 sm:p-7">
          <div className="flex items-center justify-between gap-2 text-xs text-[#EAC77A]">
            <span className="font-semibold uppercase tracking-[0.14em]">
              {isId ? 'Ujian Cerita' : 'Story Trial'} · {activeQ.region}
            </span>
            <span className="tabular-nums">
              {quizIndex + 1} / {chapterQuestions.length}
            </span>
          </div>

          <h3 className="font-display mt-3 text-xl font-bold leading-snug text-[#F5EFE0] sm:text-2xl">
            {activeQ.prompt}
          </h3>

          <div className="mt-5 space-y-2.5">
            {activeQ.options.map((opt, idx) => {
              const revealed = pickedOption !== null;
              const isPicked = pickedOption === idx;
              const isRight = idx === activeQ.correctIndex;
              let style =
                'border-[#D4A446]/30 bg-[#0D1526]/70 text-[#F5EFE0] hover:border-[#EAC77A]';
              if (revealed) {
                if (isRight) {
                  style = 'border-emerald-400 bg-emerald-950/60 text-emerald-100';
                } else if (isPicked) {
                  style = 'border-rose-400 bg-rose-950/60 text-rose-100 animate-quiz-shake';
                } else {
                  style = 'border-[#263654] bg-[#0D1526]/40 text-[#7E8CA8]';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handlePickOption(idx)}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${style}`}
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

          {pickedOption !== null && (
            <div className="mt-5 space-y-4 rounded-xl border border-[#D4A446]/40 bg-[#0B1221]/90 p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#EAC77A]">
                  {isId ? 'Catatan Ki Dalang' : 'Cultural Note'}
                </p>
                <SpeakButton
                  text={activeQ.funFact}
                  language={language}
                  enabled={progress.speechEnabled}
                />
              </div>
              <p className="text-sm leading-relaxed text-[#E3DAC7]">{activeQ.funFact}</p>
              <button
                type="button"
                onClick={handleNextQuiz}
                className="skin-accent-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#F5EFE0]"
              >
                <span>
                  {quizIndex < chapterQuestions.length - 1
                    ? isId
                      ? 'Pertanyaan Berikutnya'
                      : 'Next Question'
                    : isId
                    ? 'Selesaikan Bab'
                    : 'Complete Chapter'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </OrnateFrame>
      )}

      {phase === 'closing' && rewardInfo && (
        <OrnateFrame accent="gold" innerClassName="p-6 sm:p-8 text-center">
          <div className="flex justify-center">
            <KiDalangGuideSvg mood="celebrate" className="h-28 w-28" />
          </div>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#EAC77A]">
            <Sparkles className="h-4 w-4" />
            {isId ? `Bab ${selectedChapter.number} Selesai!` : `Chapter ${selectedChapter.number} Cleared!`}
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#F5EFE0]">
            {isId ? selectedChapter.titleId : selectedChapter.titleEn}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#E3DAC7]">
            “{isId ? selectedChapter.closingId : selectedChapter.closingEn}”
          </p>

          <BatikDivider className="my-5" />

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-[#D4A446]/30 bg-[#0D1526]/70 p-3">
              <p className="text-[11px] uppercase tracking-wider text-[#8A99B8]">
                {isId ? 'Skor' : 'Score'}
              </p>
              <p className="mt-1 text-lg font-bold text-[#F5EFE0] tabular-nums">
                {chapterCorrect}/{chapterQuestions.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#D4A446]/30 bg-[#0D1526]/70 p-3">
              <p className="text-[11px] uppercase tracking-wider text-[#8A99B8]">XP</p>
              <p className="mt-1 text-lg font-bold text-[#EAC77A] tabular-nums">
                +{rewardInfo.xpEarned}
              </p>
            </div>
            <div className="rounded-xl border border-[#D4A446]/30 bg-[#0D1526]/70 p-3">
              <p className="text-[11px] uppercase tracking-wider text-[#8A99B8]">Koin</p>
              <p className="mt-1 inline-flex items-center justify-center gap-1 text-lg font-bold text-[#EAC77A] tabular-nums">
                <KoinIcon className="h-4 w-4" />+{rewardInfo.koinEarned}
              </p>
            </div>
          </div>

          {rewardInfo.firstTime && (
            <div className="mt-4 rounded-xl border border-[#EAC77A]/50 bg-[#9B2030]/20 p-4 text-left text-sm">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#EAC77A]">
                {isId ? 'Hadiah Terbuka' : 'Unlocked Rewards'}
              </p>
              <p className="mt-1.5 text-[#F5EFE0]">
                {isId ? 'Gelar Profil:' : 'Profile Title:'}{' '}
                <strong className="text-[#EAC77A]">
                  {isId ? rewardTitle.nameId : rewardTitle.nameEn}
                </strong>
              </p>
              {rewardCard && (
                <p className="mt-1 text-[#E3DAC7]">
                  {isId ? 'Kartu Museum:' : 'Museum Card:'}{' '}
                  <strong className="text-[#F5EFE0]">{rewardCard.cardTitle}</strong>
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={exitChapter}
            className="skin-accent-btn mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#F5EFE0]"
          >
            <span>{isId ? 'Kembali ke Daftar Bab' : 'Back to Chapters'}</span>
          </button>
        </OrnateFrame>
      )}
    </div>
  );
}
