import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Music, Play, RotateCcw, Sparkles } from 'lucide-react';
import { Language, PlayerProgress } from '../types';
import { KoinIcon, OrnateFrame } from '../components/BatikDecor';

type VirtualInstrument = 'angklung' | 'kolintang' | 'gamelan';

interface VirtualInstrumentScreenProps {
  progress: PlayerProgress;
  language: Language;
  onPlayNote: (instrument: VirtualInstrument, frequency: number) => void;
  onSoundWrong: () => void;
  onFinishChallenge: (roundsCleared: number) => { xpEarned: number; koinEarned: number };
  onBack: () => void;
}

const SLENDRO_KEYS = [
  { index: 0, label: 'Ji', keyHint: '1', note: 'C4', freq: 261.63, height: 'h-36 sm:h-44' },
  { index: 1, label: 'Ro', keyHint: '2', note: 'D4', freq: 293.66, height: 'h-32 sm:h-40' },
  { index: 2, label: 'Lu', keyHint: '3', note: 'F4', freq: 349.23, height: 'h-28 sm:h-36' },
  { index: 3, label: 'Ma', keyHint: '4', note: 'G4', freq: 392.0, height: 'h-24 sm:h-32' },
  { index: 4, label: 'Nem', keyHint: '5', note: 'A4', freq: 440.0, height: 'h-20 sm:h-28' },
];

const INSTRUMENTS: Array<{
  id: VirtualInstrument;
  name: string;
  region: string;
  descEn: string;
  descId: string;
}> = [
  {
    id: 'angklung',
    name: 'Angklung',
    region: 'West Java',
    descEn: 'Warm shimmering bamboo rattle tubes tuned in harmony.',
    descId: 'Tabung bambu Sunda bergetar hangat dalam tangga nada harmonis.',
  },
  {
    id: 'kolintang',
    name: 'Kolintang',
    region: 'North Sulawesi',
    descEn: 'Bright wooden percussion bars with crisp percussive bounce.',
    descId: 'Bilah kayu Minahasa dengan denting ritmis yang jernih.',
  },
  {
    id: 'gamelan',
    name: 'Gamelan Saron',
    region: 'Java & Bali',
    descEn: 'Resonant bronze metallophone with lingering overtones.',
    descId: 'Bilah perunggu gamelan dengan gaung merdu khas keraton.',
  },
];

type PlayMode = 'free' | 'challenge';
type ChallengeStatus = 'idle' | 'showing' | 'input' | 'gameover';

export function VirtualInstrumentScreen({
  progress,
  language,
  onPlayNote,
  onSoundWrong,
  onFinishChallenge,
  onBack,
}: VirtualInstrumentScreenProps) {
  const isId = language === 'id';
  const [instrument, setInstrument] = useState<VirtualInstrument>('angklung');
  const [mode, setMode] = useState<PlayMode>('free');
  const [litKey, setLitKey] = useState<number | null>(null);

  // Simon-style melody challenge state
  const [status, setStatus] = useState<ChallengeStatus>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState(0);
  const [roundsCleared, setRoundsCleared] = useState(0);
  const [reward, setReward] = useState<{ xpEarned: number; koinEarned: number } | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => clearScheduled, [clearScheduled]);

  const flashKey = useCallback((idx: number, duration = 260) => {
    setLitKey(idx);
    const id = window.setTimeout(() => {
      setLitKey((cur) => (cur === idx ? null : cur));
    }, duration);
    timersRef.current.push(id);
  }, []);

  const playSequence = useCallback(
    (seq: number[], inst: VirtualInstrument) => {
      clearScheduled();
      setStatus('showing');
      seq.forEach((keyIdx, step) => {
        const t = window.setTimeout(() => {
          const k = SLENDRO_KEYS[keyIdx];
          if (k) {
            onPlayNote(inst, k.freq);
            flashKey(keyIdx, 360);
          }
        }, 420 + step * 560);
        timersRef.current.push(t);
      });
      const doneTimer = window.setTimeout(() => {
        setStatus('input');
        setUserStep(0);
      }, 420 + seq.length * 560 + 120);
      timersRef.current.push(doneTimer);
    },
    [clearScheduled, flashKey, onPlayNote]
  );

  const startChallenge = () => {
    const first = Math.floor(Math.random() * SLENDRO_KEYS.length);
    const second = Math.floor(Math.random() * SLENDRO_KEYS.length);
    const initial = [first, second];
    setSequence(initial);
    setRoundsCleared(0);
    setReward(null);
    playSequence(initial, instrument);
  };

  const handleKeyPress = useCallback(
    (keyIdx: number) => {
      const k = SLENDRO_KEYS[keyIdx];
      if (!k) return;

      if (mode === 'free') {
        onPlayNote(instrument, k.freq);
        flashKey(keyIdx, 240);
        return;
      }

      if (status !== 'input') return;

      onPlayNote(instrument, k.freq);
      flashKey(keyIdx, 240);

      if (sequence[userStep] === keyIdx) {
        const nextStep = userStep + 1;
        if (nextStep === sequence.length) {
          const cleared = roundsCleared + 1;
          setRoundsCleared(cleared);
          setStatus('showing');
          const nextNote = Math.floor(Math.random() * SLENDRO_KEYS.length);
          const nextSeq = [...sequence, nextNote];
          setSequence(nextSeq);
          const id = window.setTimeout(() => playSequence(nextSeq, instrument), 650);
          timersRef.current.push(id);
        } else {
          setUserStep(nextStep);
        }
      } else {
        onSoundWrong();
        setStatus('gameover');
        const res = onFinishChallenge(roundsCleared);
        setReward(res);
      }
    },
    [
      mode,
      instrument,
      status,
      sequence,
      userStep,
      roundsCleared,
      onPlayNote,
      flashKey,
      playSequence,
      onSoundWrong,
      onFinishChallenge,
    ]
  );

  // Keyboard 1-5 support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      if (idx !== -1) {
        handleKeyPress(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyPress]);

  const activeInst = INSTRUMENTS.find((i) => i.id === instrument) ?? INSTRUMENTS[0];

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            clearScheduled();
            onBack();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A] hover:border-[#EAC77A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isId ? 'Beranda' : 'Home'}</span>
        </button>
        <span className="text-xs font-medium text-[#C8BEAB] tabular-nums">
          {isId ? 'Rekor:' : 'Best:'} {progress.musicMiniGame.bestRound}{' '}
          {isId ? 'ronde' : 'rounds'}
        </span>
      </div>

      <OrnateFrame innerClassName="p-5 sm:p-7 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
              <Music className="h-3.5 w-3.5" />
              {isId ? 'Mini-Game · Alat Musik Virtual' : 'Mini-Game · Virtual Instrument'}
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#F5EFE0]">
              {activeInst.name} <span className="text-base font-normal text-[#C8BEAB]">· {activeInst.region}</span>
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D4A446]/30 bg-[#0B1221] p-1">
            <button
              type="button"
              onClick={() => {
                clearScheduled();
                setMode('free');
                setStatus('idle');
              }}
              className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                mode === 'free'
                  ? 'skin-accent-btn text-[#F5EFE0]'
                  : 'text-[#C8BEAB] hover:text-[#F5EFE0]'
              }`}
            >
              {isId ? 'Main Bebas' : 'Free Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                clearScheduled();
                setMode('challenge');
                setStatus('idle');
                setReward(null);
              }}
              className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                mode === 'challenge'
                  ? 'skin-accent-btn text-[#F5EFE0]'
                  : 'text-[#C8BEAB] hover:text-[#F5EFE0]'
              }`}
            >
              {isId ? 'Ulangi Melodi' : 'Melody Test'}
            </button>
          </div>
        </div>

        {/* Instrument switcher */}
        <div className="grid grid-cols-3 gap-2">
          {INSTRUMENTS.map((inst) => (
            <button
              key={inst.id}
              type="button"
              onClick={() => setInstrument(inst.id)}
              className={`min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                instrument === inst.id
                  ? 'border-[#EAC77A] bg-[var(--bg-elevated)] text-[#EAC77A]'
                  : 'border-[#D4A446]/25 bg-[#0D1526]/70 text-[#C8BEAB] hover:border-[#D4A446]/60'
              }`}
            >
              {inst.name}
            </button>
          ))}
        </div>

        <p className="text-xs text-[#C8BEAB]">
          {isId ? activeInst.descId : activeInst.descEn}{' '}
          <span className="text-[#8A99B8]">
            ({isId ? 'Ketuk bilah atau tekan tombol 1–5' : 'Tap bars or press keys 1–5'})
          </span>
        </p>

        {/* Challenge status strip */}
        {mode === 'challenge' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4A446]/35 bg-[#0B1221]/85 px-4 py-3 text-sm">
            {status === 'idle' && (
              <>
                <span className="text-[#E3DAC7]">
                  {isId
                    ? 'Dengarkan urutan nada, lalu ulangi dengan tepat!'
                    : 'Listen to the melody sequence, then repeat it!'}
                </span>
                <button
                  type="button"
                  onClick={startChallenge}
                  className="skin-accent-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-[#F5EFE0]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {isId ? 'Mulai' : 'Start'}
                </button>
              </>
            )}
            {status === 'showing' && (
              <span className="font-semibold text-[#EAC77A] tabular-nums">
                {isId
                  ? `Ronde ${roundsCleared + 1} · Dengarkan melodi (${sequence.length} nada)...`
                  : `Round ${roundsCleared + 1} · Watch & listen (${sequence.length} notes)...`}
              </span>
            )}
            {status === 'input' && (
              <span className="font-semibold text-emerald-300 tabular-nums">
                {isId
                  ? `Giliranmu! ${userStep}/${sequence.length} nada`
                  : `Your turn! ${userStep}/${sequence.length} notes`}
              </span>
            )}
            {status === 'gameover' && reward && (
              <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="inline-flex items-center gap-1.5 font-bold text-[#EAC77A] tabular-nums">
                    <Sparkles className="h-4 w-4" />
                    {isId
                      ? `Tuntas ${roundsCleared} Ronde!`
                      : `Cleared ${roundsCleared} ${roundsCleared === 1 ? 'Round' : 'Rounds'}!`}
                  </p>
                  <p className="mt-0.5 flex items-center gap-2 text-xs text-[#C8BEAB] tabular-nums">
                    <span>+{reward.xpEarned} XP</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <KoinIcon className="h-3.5 w-3.5" />+{reward.koinEarned}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startChallenge}
                  className="skin-accent-btn inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#F5EFE0]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isId ? 'Coba Lagi' : 'Play Again'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Slendro pentatonic wooden/bamboo/bronze bars */}
        <div className="rounded-2xl border border-[#D4A446]/40 bg-[#0A1120] p-4 sm:p-6">
          <div className="grid h-48 grid-cols-5 items-end gap-2 sm:h-56 sm:gap-3">
            {SLENDRO_KEYS.map((k) => {
              const isLit = litKey === k.index;
              const disabled = mode === 'challenge' && status === 'showing';
              const barPalette =
                instrument === 'angklung'
                  ? isLit
                    ? 'from-[#F6DA93] to-[#D4A446] text-[#0D1526] border-[#FFF4D6]'
                    : 'from-[#8F6B32] to-[#593F1A] text-[#F5EFE0] border-[#D4A446]/55'
                  : instrument === 'kolintang'
                  ? isLit
                    ? 'from-[#F6DA93] to-[#C87A35] text-[#0D1526] border-[#FFF4D6]'
                    : 'from-[#6B2D22] to-[#3B1610] text-[#F5EFE0] border-[#D4A446]/50'
                  : isLit
                  ? 'from-[#FFF0B8] to-[#D4A446] text-[#0D1526] border-white'
                  : 'from-[#4A3B1E] to-[#261D0E] text-[#EAC77A] border-[#EAC77A]/60';

              return (
                <button
                  key={k.index}
                  type="button"
                  disabled={disabled}
                  onPointerDown={() => handleKeyPress(k.index)}
                  aria-label={`${activeInst.name} note ${k.label} (${k.note})`}
                  className={`flex ${k.height} min-h-[76px] flex-col items-center justify-between rounded-xl border-2 bg-gradient-to-b py-3 font-bold transition-transform duration-75 active:scale-95 ${barPalette} ${
                    isLit ? 'scale-[1.03] shadow-[0_0_24px_rgba(234,199,122,0.75)]' : ''
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current opacity-60" />
                  <div className="text-center">
                    <span className="font-display block text-base sm:text-lg">{k.label}</span>
                    <span className="block text-[10px] opacity-75">{k.keyHint}</span>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-current opacity-60" />
                </button>
              );
            })}
          </div>
          <div className="mt-3 h-2.5 w-full rounded-full border border-[#D4A446]/35 bg-gradient-to-r from-[#3D141C] via-[#6E1F2E] to-[#3D141C]" />
        </div>
      </OrnateFrame>
    </div>
  );
}
