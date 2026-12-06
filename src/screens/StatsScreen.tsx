import { useMemo } from 'react';
import { ArrowLeft, Award, BarChart3, Check, Clock, Flame, Lock, Timer } from 'lucide-react';
import { Language, PlayerProgress } from '../types';
import { CATEGORIES } from '../data/questions';
import { PLAYER_TITLES } from '../data/titles';
import { getLevelInfo } from '../utils/storage';
import { CategoryIcon, OrnateFrame } from '../components/BatikDecor';

interface StatsScreenProps {
  progress: PlayerProgress;
  language: Language;
  onSelectTitle: (titleId: string) => void;
  onBack: () => void;
}

function formatDuration(totalSec: number, isId: boolean): string {
  if (totalSec < 60) return `${totalSec}${isId ? ' dtk' : 's'}`;
  const mins = Math.floor(totalSec / 60);
  if (mins < 60) return `${mins}${isId ? ' mnt' : 'm'}`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return isId ? `${hours} j ${rem} m` : `${hours}h ${rem}m`;
}

export function StatsScreen({ progress, language, onSelectTitle, onBack }: StatsScreenProps) {
  const isId = language === 'id';
  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const avgAnswerSec =
    progress.totalAnswered > 0
      ? (progress.totalAnswerSeconds / progress.totalAnswered).toFixed(1)
      : '0.0';

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (overallAccuracy / 100) * circumference;

  const unlockedTitleCount = useMemo(
    () => PLAYER_TITLES.filter((t) => t.check(progress, levelInfo.level)).length,
    [progress, levelInfo.level]
  );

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
          {unlockedTitleCount}/{PLAYER_TITLES.length} {isId ? 'Gelar Terbuka' : 'Titles Earned'}
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#D4A446]/30 bg-[var(--bg-surface)]/95 p-4">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA8C5]">
            <Timer className="h-3.5 w-3.5 text-[#EAC77A]" />
            {isId ? 'Rata-rata Jawab' : 'Avg Answer'}
          </p>
          <p className="font-display mt-1.5 text-2xl font-bold text-[#F5EFE0] tabular-nums">
            {avgAnswerSec}s
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4A446]/30 bg-[var(--bg-surface)]/95 p-4">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA8C5]">
            <Flame className="h-3.5 w-3.5 text-[#EAC77A]" />
            {isId ? 'Kombo Terbaik' : 'Best Combo'}
          </p>
          <p className="font-display mt-1.5 text-2xl font-bold text-[#EAC77A] tabular-nums">
            {progress.bestStreak}x
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4A446]/30 bg-[var(--bg-surface)]/95 p-4">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA8C5]">
            <Clock className="h-3.5 w-3.5 text-[#EAC77A]" />
            {isId ? 'Total Bermain' : 'Play Time'}
          </p>
          <p className="font-display mt-1.5 text-2xl font-bold text-[#F5EFE0] tabular-nums">
            {formatDuration(progress.totalPlaySeconds, isId)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D4A446]/30 bg-[var(--bg-surface)]/95 p-4">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA8C5]">
            <BarChart3 className="h-3.5 w-3.5 text-[#EAC77A]" />
            {isId ? 'Total Dijawab' : 'Answered'}
          </p>
          <p className="font-display mt-1.5 text-2xl font-bold text-[#F5EFE0] tabular-nums">
            {progress.totalAnswered}
          </p>
        </div>
      </div>

      {/* SVG Donut + Category Horizontal Bar Chart */}
      <OrnateFrame innerClassName="p-5 sm:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
          {isId ? 'Statistik Akurasi' : 'Accuracy Overview'}
        </p>
        <div className="mt-5 grid grid-cols-1 items-center gap-7 md:grid-cols-12">
          {/* Plain SVG Donut */}
          <div className="flex flex-col items-center justify-center md:col-span-4">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#233456"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="url(#stats-gold-grad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="stats-gold-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#EAC77A" />
                    <stop offset="100%" stopColor="#C12B3E" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-bold text-[#F5EFE0] tabular-nums">
                  {overallAccuracy}%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9AA8C5]">
                  {isId ? 'Akurasi' : 'Accuracy'}
                </span>
              </div>
            </div>
            <p className="mt-2 text-xs text-[#C8BEAB] tabular-nums">
              {progress.totalCorrect}/{progress.totalAnswered} {isId ? 'benar' : 'correct'} ·{' '}
              {progress.quizzesCompleted} {isId ? 'kuis' : 'quizzes'}
            </p>
          </div>

          {/* Horizontal Category Bar Chart */}
          <div className="space-y-4 md:col-span-8">
            {CATEGORIES.map((cat) => {
              const st = progress.categoryStats[cat.id];
              const pct =
                st.totalAnswered > 0 ? Math.round((st.totalCorrect / st.totalAnswered) * 100) : 0;

              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-2 font-medium text-[#F5EFE0]">
                      <CategoryIcon category={cat.id} className="h-4 w-4 text-[#EAC77A]" />
                      {isId ? cat.indonesianName : cat.name}
                    </span>
                    <span className="text-xs text-[#C8BEAB] tabular-nums">
                      {pct}% ({st.totalCorrect}/{st.totalAnswered})
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#0B1221] ring-1 ring-[#D4A446]/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent-base)] via-[#C85A32] to-[var(--gold-bright)] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </OrnateFrame>

      {/* Dynamic Titles (Gelar) */}
      <div className="space-y-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
            <Award className="h-3.5 w-3.5" />
            {isId ? 'Gelar Profil Dinamis' : 'Dynamic Profile Titles'}
          </p>
          <p className="mt-0.5 text-sm text-[#C8BEAB]">
            {isId
              ? 'Pilih gelar yang telah terbuka untuk ditampilkan di beranda dan kartu avatarmu.'
              : 'Select any unlocked title to display on your home banner and avatar portrait.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLAYER_TITLES.map((title) => {
            const unlocked = title.check(progress, levelInfo.level);
            const active = progress.selectedTitleId === title.id;

            return (
              <button
                key={title.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectTitle(title.id)}
                className={`flex min-h-[86px] flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#EAC77A] bg-[var(--bg-elevated)] shadow-[0_0_20px_-10px_rgba(212,164,70,0.65)]'
                    : unlocked
                    ? 'border-[#D4A446]/30 bg-[var(--bg-surface)]/95 hover:border-[#EAC77A]'
                    : 'cursor-not-allowed border-[#263654] bg-[#0D1526]/65 opacity-70'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <span className="font-display text-base font-bold text-[#F5EFE0]">
                    {isId ? title.nameId : title.nameEn}
                  </span>
                  {active ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAC77A] text-[#0D1526]">
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    </span>
                  ) : !unlocked ? (
                    <Lock className="h-4 w-4 shrink-0 text-[#7E8CA8]" />
                  ) : null}
                </div>
                <p className="mt-2 text-xs leading-snug text-[#9AA8C5]">
                  {isId ? title.requirementId : title.requirementEn}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
