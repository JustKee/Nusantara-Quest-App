import { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Trophy } from 'lucide-react';
import { BADGES } from '../data/badges';
import { CATEGORY_MAP } from '../data/questions';
import { t } from '../data/i18n';
import { PlayerProgress, QuizModeCategory } from '../types';
import { BadgeMedallion, BatikDivider, KoinIcon } from '../components/BatikDecor';

type MainTab = 'badges' | 'leaderboard';
type BadgeFilter = 'all' | 'unlocked' | 'locked';

interface BadgesScreenProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
}

export function BadgesScreen({ progress, onResetProgress }: BadgesScreenProps) {
  const lang = progress.language;
  const [mainTab, setMainTab] = useState<MainTab>('badges');
  const [filter, setFilter] = useState<BadgeFilter>('all');
  const [boardCat, setBoardCat] = useState<QuizModeCategory>('food');
  const [confirmReset, setConfirmReset] = useState(false);

  const unlockedCount = Object.keys(progress.unlockedBadges).length;
  const filteredBadges = BADGES.filter((badge) => {
    const isUnlocked = Boolean(progress.unlockedBadges[badge.id]);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
        month: 'short',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  const boardEntries = progress.personalBests[boardCat] ?? [];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#EAC77A]">
            {t(lang, 'badgesKicker')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#F5EFE0]">
            {t(lang, 'badgesHeading')}
          </h1>
          <p className="mt-1 text-sm text-[#C8BEAB] tabular-nums">
            {unlockedCount} / {BADGES.length} {t(lang, 'filterUnlocked').toLowerCase()} ·{' '}
            {progress.quizzesCompleted} {lang === 'id' ? 'kuis selesai' : 'quizzes completed'}
          </p>
        </div>

        {/* Switch between Badges & Local Personal Best Leaderboard */}
        <div
          className="inline-flex items-center gap-1 self-start rounded-xl border border-[#D4A446]/30 bg-[#142038] p-1"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mainTab === 'badges'}
            onClick={() => setMainTab('badges')}
            className={`min-h-[40px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              mainTab === 'badges'
                ? 'bg-[#9B2030] text-[#F5EFE0]'
                : 'text-[#C8BEAB] hover:text-[#F5EFE0]'
            }`}
          >
            {t(lang, 'tabBadges')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mainTab === 'leaderboard'}
            onClick={() => setMainTab('leaderboard')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              mainTab === 'leaderboard'
                ? 'bg-[#9B2030] text-[#F5EFE0]'
                : 'text-[#C8BEAB] hover:text-[#F5EFE0]'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            {t(lang, 'tabLeaderboard')}
          </button>
        </div>
      </div>

      {mainTab === 'badges' ? (
        <>
          <div
            className="inline-flex items-center gap-1 rounded-xl border border-[#273A60] bg-[#101A30] p-1"
            role="tablist"
            aria-label="Filter badges"
          >
            {(
              [
                { id: 'all', label: `${t(lang, 'filterAll')} (${BADGES.length})` },
                { id: 'unlocked', label: `${t(lang, 'filterUnlocked')} (${unlockedCount})` },
                { id: 'locked', label: `${t(lang, 'filterLocked')} (${BADGES.length - unlockedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  filter === tab.id
                    ? 'bg-[#1F3358] text-[#EAC77A]'
                    : 'text-[#C8BEAB] hover:text-[#F5EFE0]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredBadges.map((badge, idx) => {
              const unlockedAt = progress.unlockedBadges[badge.id];
              const isUnlocked = Boolean(unlockedAt);

              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.025 }}
                  className={`flex items-start gap-4 rounded-2xl border p-4 sm:p-5 ${
                    isUnlocked
                      ? 'border-[#D4A446]/45 bg-[#142038]/95'
                      : 'border-[#273A60] bg-[#111B30]/75'
                  }`}
                >
                  <BadgeMedallion icon={badge.icon} unlocked={isUnlocked} size="md" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2
                        className={`font-display text-lg font-semibold ${
                          isUnlocked ? 'text-[#F5EFE0]' : 'text-[#A39B8B]'
                        }`}
                      >
                        {lang === 'id' ? badge.titleId : badge.title}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 tabular-nums ${
                          isUnlocked ? 'text-[#EAC77A]' : 'text-[#7F8AA0]'
                        }`}
                      >
                        +{badge.xpBonus} XP · <KoinIcon className="h-3 w-3" />
                        {badge.koinBonus}
                      </span>
                    </div>

                    <p
                      className={`mt-1 text-sm leading-snug ${
                        isUnlocked ? 'text-[#C8BEAB]' : 'text-[#7F8AA0]'
                      }`}
                    >
                      {lang === 'id' ? badge.descriptionId : badge.description}
                    </p>

                    <p className="mt-2 text-xs text-[#978E7D]">
                      {isUnlocked
                        ? `${t(lang, 'filterUnlocked')} ${formatDate(unlockedAt)} · ${
                            lang === 'id' ? badge.requirementId : badge.requirement
                          }`
                        : lang === 'id'
                        ? badge.requirementId
                        : badge.requirement}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      ) : (
        /* Local Personal Best Leaderboard per Category */
        <section className="space-y-4">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#273A60] bg-[#101A30] p-1">
            {(['food', 'clothing', 'instruments', 'dance', 'mixed'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setBoardCat(cat)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  boardCat === cat
                    ? 'bg-[#1F3358] text-[#EAC77A]'
                    : 'text-[#C8BEAB] hover:text-[#F5EFE0]'
                }`}
              >
                {cat === 'mixed'
                  ? lang === 'id'
                    ? 'Campuran'
                    : 'Mixed'
                  : lang === 'id'
                  ? CATEGORY_MAP[cat].indonesianName
                  : CATEGORY_MAP[cat].name}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#D4A446]/35 bg-[#142038]/90">
            {boardEntries.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#C8BEAB]">
                {t(lang, 'noRecordsYet')}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm tabular-nums">
                  <thead className="border-b border-[#D4A446]/25 bg-[#0F192E] text-xs text-[#EAC77A]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">#</th>
                      <th className="px-4 py-3 font-semibold">
                        {lang === 'id' ? 'Skor' : 'Score'}
                      </th>
                      <th className="px-4 py-3 font-semibold">
                        {lang === 'id' ? 'Akurasi' : 'Accuracy'}
                      </th>
                      <th className="px-4 py-3 font-semibold">XP</th>
                      <th className="px-4 py-3 font-semibold">
                        {lang === 'id' ? 'Kombo' : 'Streak'}
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        {lang === 'id' ? 'Tanggal' : 'Date'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#273A60]">
                    {boardEntries.map((entry, idx) => (
                      <tr key={entry.id} className={idx === 0 ? 'bg-[#D4A446]/[0.06]' : ''}>
                        <td className="px-4 py-3.5 font-display font-bold text-[#EAC77A]">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-[#F5EFE0]">
                          {entry.score}/{entry.total}
                        </td>
                        <td className="px-4 py-3.5 text-[#C8BEAB]">{entry.accuracy}%</td>
                        <td className="px-4 py-3.5 font-medium text-[#EAC77A]">
                          +{entry.xp}
                        </td>
                        <td className="px-4 py-3.5 text-[#C8BEAB]">{entry.bestStreak}x</td>
                        <td className="px-4 py-3.5 text-right text-xs text-[#978E7D]">
                          {formatDate(entry.date)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      <BatikDivider className="pt-4" />

      {/* Local progress management */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#273A60] bg-[#111B30]/70 p-4 sm:flex-row sm:items-center sm:px-5">
        <div>
          <p className="text-sm font-medium text-[#F5EFE0]">{t(lang, 'localSaveTitle')}</p>
          <p className="text-xs text-[#978E7D]">{t(lang, 'localSaveDesc')}</p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C12B3E]/45 px-4 py-2 text-xs font-medium text-[#F5A3AE] transition-colors hover:bg-[#9B2030]/20 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t(lang, 'resetProgress')}
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[44px] rounded-xl border border-[#273A60] px-3.5 py-2 text-xs font-medium text-[#C8BEAB] hover:bg-white/5 whitespace-nowrap"
            >
              {t(lang, 'cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="min-h-[44px] rounded-xl bg-[#9B2030] px-4 py-2 text-xs font-semibold text-[#F5EFE0] hover:bg-[#B02638] whitespace-nowrap"
            >
              {t(lang, 'confirmReset')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
