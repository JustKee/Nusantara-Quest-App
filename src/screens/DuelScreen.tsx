import { useCallback, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Smartphone,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { Language, Question, QuizModeCategory } from '../types';
import { buildQuizDeck, CATEGORIES } from '../data/questions';
import { useTimer } from '../hooks/useTimer';
import { BatikDivider, ConfettiBurst, OrnateFrame } from '../components/BatikDecor';

interface DuelScreenProps {
  language: Language;
  onSoundCorrect: () => void;
  onSoundWrong: () => void;
  onSoundTick: () => void;
  onSoundVictory: () => void;
  onSoundTap: () => void;
  onBack: () => void;
}

type DuelPhase = 'setup' | 'p1-ready' | 'p1-play' | 'pass' | 'p2-play' | 'winner';

interface PlayerTurnStats {
  name: string;
  correct: number;
  points: number;
  bestCombo: number;
}

const QUESTION_SECONDS = 15;

export function DuelScreen({
  language,
  onSoundCorrect,
  onSoundWrong,
  onSoundTick,
  onSoundVictory,
  onSoundTap,
  onBack,
}: DuelScreenProps) {
  const isId = language === 'id';
  const [phase, setPhase] = useState<DuelPhase>('setup');
  const [p1Name, setP1Name] = useState(isId ? 'Pemain 1' : 'Player 1');
  const [p2Name, setP2Name] = useState(isId ? 'Pemain 2' : 'Player 2');
  const [category, setCategory] = useState<QuizModeCategory>('mixed');
  const [deckSize, setDeckSize] = useState<5 | 8>(5);
  const [deck, setDeck] = useState<Question[]>([]);

  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const [curCorrect, setCurCorrect] = useState(0);
  const [curPoints, setCurPoints] = useState(0);
  const [curCombo, setCurCombo] = useState(0);
  const [curBestCombo, setCurBestCombo] = useState(0);

  const [p1Stats, setP1Stats] = useState<PlayerTurnStats | null>(null);
  const [p2Stats, setP2Stats] = useState<PlayerTurnStats | null>(null);

  const isPlaying = phase === 'p1-play' || phase === 'p2-play';
  const activeQ = deck[qIndex];

  const handleExpire = useCallback(() => {
    setTimedOut(true);
    setCurCombo(0);
    onSoundWrong();
  }, [onSoundWrong]);

  const timer = useTimer({
    initialSeconds: QUESTION_SECONDS,
    running: isPlaying && picked === null && !timedOut,
    warningThreshold: 3,
    onTickWarning: onSoundTick,
    onExpire: handleExpire,
  });

  const resetTurnState = () => {
    setQIndex(0);
    setPicked(null);
    setTimedOut(false);
    setCurCorrect(0);
    setCurPoints(0);
    setCurCombo(0);
    setCurBestCombo(0);
    timer.reset(QUESTION_SECONDS);
  };

  const startDuel = () => {
    onSoundTap();
    const newDeck = buildQuizDeck(category, deckSize);
    setDeck(newDeck);
    setP1Stats(null);
    setP2Stats(null);
    resetTurnState();
    setPhase('p1-ready');
  };

  const beginPlayer1 = () => {
    onSoundTap();
    resetTurnState();
    setPhase('p1-play');
  };

  const beginPlayer2 = () => {
    onSoundTap();
    resetTurnState();
    setPhase('p2-play');
  };

  const handlePick = (idx: number) => {
    if (picked !== null || timedOut || !activeQ) return;
    setPicked(idx);
    if (idx === activeQ.correctIndex) {
      const nextCombo = curCombo + 1;
      const mult = nextCombo >= 4 ? 2 : nextCombo >= 2 ? 1.5 : 1;
      const earned = Math.round((100 + timer.secondsLeft * 6) * mult);
      setCurCorrect((c) => c + 1);
      setCurPoints((p) => p + earned);
      setCurCombo(nextCombo);
      setCurBestCombo((b) => Math.max(b, nextCombo));
      onSoundCorrect();
    } else {
      setCurCombo(0);
      onSoundWrong();
    }
  };

  const handleNext = () => {
    onSoundTap();
    if (qIndex < deck.length - 1) {
      setQIndex((i) => i + 1);
      setPicked(null);
      setTimedOut(false);
      timer.reset(QUESTION_SECONDS);
    } else if (phase === 'p1-play') {
      setP1Stats({
        name: p1Name.trim() || (isId ? 'Pemain 1' : 'Player 1'),
        correct: curCorrect,
        points: curPoints,
        bestCombo: curBestCombo,
      });
      setPhase('pass');
    } else if (phase === 'p2-play') {
      setP2Stats({
        name: p2Name.trim() || (isId ? 'Pemain 2' : 'Player 2'),
        correct: curCorrect,
        points: curPoints,
        bestCombo: curBestCombo,
      });
      setPhase('winner');
      onSoundVictory();
    }
  };

  // === SETUP SCREEN ===
  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-xl space-y-6 pb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A] hover:border-[#EAC77A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isId ? 'Beranda' : 'Home'}</span>
        </button>

        <OrnateFrame innerClassName="p-6 sm:p-7 space-y-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
              <Users className="h-3.5 w-3.5" />
              {isId ? 'Mode Duel · 2 Pemain Lokal' : 'Duel Mode · Local 2-Player'}
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#F5EFE0] sm:text-3xl">
              {isId ? 'Estafet Ponsel Nusantara' : 'Pass-and-Play Challenge'}
            </h1>
            <p className="mt-1.5 text-sm text-[#C8BEAB]">
              {isId
                ? 'Kedua pemain menjawab paket soal yang sama secara bergantian di satu perangkat. Skor Pemain 1 disembunyikan hingga akhir!'
                : 'Both players answer the exact same question set in turns on one device. Player 1’s score stays hidden until the finale!'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#EAC77A]">
                {isId ? 'Nama Pemain 1' : 'Player 1 Name'}
              </span>
              <input
                type="text"
                maxLength={18}
                value={p1Name}
                onChange={(e) => setP1Name(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4A446]/35 bg-[#0D1526] px-3.5 text-sm text-[#F5EFE0] focus:border-[#EAC77A] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#EAC77A]">
                {isId ? 'Nama Pemain 2' : 'Player 2 Name'}
              </span>
              <input
                type="text"
                maxLength={18}
                value={p2Name}
                onChange={(e) => setP2Name(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4A446]/35 bg-[#0D1526] px-3.5 text-sm text-[#F5EFE0] focus:border-[#EAC77A] focus:outline-none"
              />
            </label>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EAC77A]">
              {isId ? 'Kategori Soal' : 'Question Category'}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setCategory('mixed')}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  category === 'mixed'
                    ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0]'
                    : 'border-[#D4A446]/25 bg-[#0D1526]/70 text-[#C8BEAB] hover:border-[#D4A446]'
                }`}
              >
                {isId ? 'Campuran' : 'Mixed'}
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    category === c.id
                      ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0]'
                      : 'border-[#D4A446]/25 bg-[#0D1526]/70 text-[#C8BEAB] hover:border-[#D4A446]'
                  }`}
                >
                  {isId ? c.indonesianName : c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EAC77A]">
              {isId ? 'Jumlah Soal per Pemain' : 'Questions per Player'}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {([5, 8] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setDeckSize(count)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold tabular-nums transition-colors ${
                    deckSize === count
                      ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0]'
                      : 'border-[#D4A446]/25 bg-[#0D1526]/70 text-[#C8BEAB] hover:border-[#D4A446]'
                  }`}
                >
                  {count} {isId ? 'Soal' : 'Questions'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={startDuel}
            className="skin-accent-btn inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-[#F5EFE0] shadow-lg"
          >
            <span>{isId ? 'Mulai Duel' : 'Start Duel'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </OrnateFrame>
      </div>
    );
  }

  // === READY / PASS THE PHONE PRIVACY TRANSITIONS ===
  if (phase === 'p1-ready' || phase === 'pass') {
    const isPass = phase === 'pass';
    const nextPlayer = isPass
      ? p2Name.trim() || (isId ? 'Pemain 2' : 'Player 2')
      : p1Name.trim() || (isId ? 'Pemain 1' : 'Player 1');

    return (
      <div className="mx-auto max-w-md py-8">
        <OrnateFrame accent="gold" innerClassName="p-7 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EAC77A]/60 bg-[#9B2030]/25 text-[#EAC77A]">
            <Smartphone className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#EAC77A]">
              {isPass
                ? isId
                  ? 'Serahkan Ponsel!'
                  : 'Pass the Phone!'
                : isId
                ? 'Giliran Pertama'
                : 'First Turn'}
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold text-[#F5EFE0]">{nextPlayer}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C8BEAB]">
              {isPass
                ? isId
                  ? `Giliran ${p1Stats?.name} selesai dan skornya dirahasiakan. Sekarang giliran ${nextPlayer} menjawab ${deck.length} soal yang sama!`
                  : `${p1Stats?.name} finished—their score is locked and hidden. Now it is ${nextPlayer}’s turn on the same ${deck.length} questions!`
                : isId
                ? `Pastikan ${p2Name.trim() || 'Pemain 2'} tidak mengintip layar. Kamu punya 15 detik untuk setiap soal.`
                : `Make sure ${p2Name.trim() || 'Player 2'} looks away! You have 15 seconds per question.`}
            </p>
          </div>
          <button
            type="button"
            onClick={isPass ? beginPlayer2 : beginPlayer1}
            className="skin-accent-btn inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-[#F5EFE0]"
          >
            <span>
              {isId ? `Saya ${nextPlayer}, Mulai!` : `I’m ${nextPlayer}, Start!`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </OrnateFrame>
      </div>
    );
  }

  // === WINNER SCREEN ===
  if (phase === 'winner' && p1Stats && p2Stats) {
    const isTie = p1Stats.points === p2Stats.points && p1Stats.correct === p2Stats.correct;
    const p1Wins =
      p1Stats.points > p2Stats.points ||
      (p1Stats.points === p2Stats.points && p1Stats.correct > p2Stats.correct);
    const winnerName = p1Wins ? p1Stats.name : p2Stats.name;

    return (
      <div className="mx-auto max-w-xl space-y-6 pb-8">
        <ConfettiBurst active />
        <OrnateFrame accent="gold" innerClassName="p-6 sm:p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#EAC77A] bg-gradient-to-br from-[#9B2030] to-[#4A111A] text-[#EAC77A]">
            <Trophy className="h-8 w-8" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#EAC77A]">
            {isTie
              ? isId
                ? 'Hasil Seri!'
                : 'It’s a Draw!'
              : isId
              ? 'Pemenang Duel'
              : 'Duel Winner'}
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#F5EFE0] sm:text-4xl">
            {isTie ? (isId ? 'Sama Kuat!' : 'Evenly Matched!') : winnerName}
          </h1>

          <BatikDivider className="my-5" />

          <div className="grid grid-cols-2 gap-3">
            {[
              { stats: p1Stats, win: !isTie && p1Wins },
              { stats: p2Stats, win: !isTie && !p1Wins },
            ].map(({ stats, win }, i) => (
              <div
                key={i}
                className={`rounded-2xl border p-4 text-center ${
                  win
                    ? 'border-[#EAC77A] bg-[#9B2030]/20'
                    : 'border-[#D4A446]/25 bg-[#0D1526]/70'
                }`}
              >
                <p className="truncate text-sm font-bold text-[#F5EFE0]">{stats.name}</p>
                <p className="font-display mt-2 text-3xl font-bold text-[#EAC77A] tabular-nums">
                  {stats.points}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#8A99B8]">
                  {isId ? 'Poin' : 'Points'}
                </p>
                <div className="mt-3 space-y-1 border-t border-[#D4A446]/20 pt-2.5 text-xs text-[#C8BEAB] tabular-nums">
                  <p>
                    {stats.correct}/{deck.length} {isId ? 'benar' : 'correct'}
                  </p>
                  <p>
                    {isId ? 'Kombo terbaik:' : 'Best combo:'} {stats.bestCombo}x
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={startDuel}
              className="skin-accent-btn inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#F5EFE0]"
            >
              <RotateCcw className="h-4 w-4" />
              {isId ? 'Main Lagi' : 'Rematch'}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D4A446]/40 bg-[#0D1526]/75 px-4 py-2.5 text-sm font-semibold text-[#EAC77A] hover:border-[#EAC77A]"
            >
              <ArrowLeft className="h-4 w-4" />
              {isId ? 'Beranda' : 'Home'}
            </button>
          </div>
        </OrnateFrame>
      </div>
    );
  }

  // === ACTIVE TURN ===
  const activePlayerName =
    phase === 'p1-play'
      ? p1Name.trim() || (isId ? 'Pemain 1' : 'Player 1')
      : p2Name.trim() || (isId ? 'Pemain 2' : 'Player 2');
  const revealed = picked !== null || timedOut;

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/95 px-4 py-3 text-xs font-semibold">
        <span className="text-[#EAC77A]">
          {activePlayerName} · {qIndex + 1}/{deck.length}
        </span>
        <div className="flex items-center gap-3 tabular-nums">
          {curCombo >= 2 && (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              {curCombo}x
            </span>
          )}
          <span className="text-[#F5EFE0]">{curPoints} pts</span>
          <span
            className={`inline-flex items-center gap-1 ${
              timer.secondsLeft <= 3 ? 'text-rose-300' : 'text-[#EAC77A]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {timer.secondsLeft}s
          </span>
        </div>
      </div>

      {activeQ && (
        <OrnateFrame innerClassName="p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EAC77A]">
            {activeQ.region}
          </p>
          <h2 className="font-display mt-2 text-xl font-bold leading-snug text-[#F5EFE0] sm:text-2xl">
            {activeQ.prompt}
          </h2>

          <div className="mt-5 space-y-2.5">
            {activeQ.options.map((opt, idx) => {
              const isPicked = picked === idx;
              const isRight = idx === activeQ.correctIndex;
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

          {revealed && (
            <button
              type="button"
              onClick={handleNext}
              className="skin-accent-btn mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-[#F5EFE0]"
            >
              <span>
                {qIndex < deck.length - 1
                  ? isId
                    ? 'Soal Berikutnya'
                    : 'Next Question'
                  : phase === 'p1-play'
                  ? isId
                    ? 'Selesai — Serahkan Ponsel'
                    : 'Finish — Pass Phone'
                  : isId
                  ? 'Lihat Pemenang'
                  : 'Reveal Winner'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </OrnateFrame>
      )}
    </div>
  );
}
