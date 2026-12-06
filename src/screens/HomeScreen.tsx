import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  Grid2x2,
  Layers,
  Map as MapIcon,
  Music,
  Play,
  ScrollText,
  Settings,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { CATEGORIES, QUESTIONS } from '../data/questions';
import { BADGES } from '../data/badges';
import { REGIONS } from '../data/regions';
import { RARE_CARDS } from '../data/rareCards';
import { DAILY_STREAK_MILESTONES } from '../data/shop';
import { STORY_CHAPTERS } from '../data/story';
import { getTitleById } from '../data/titles';
import { t } from '../data/i18n';
import {
  CategoryMeta,
  GameScreen,
  PlayerProgress,
  QuizModeCategory,
  SeasonalEventInfo,
} from '../types';
import { getLevelInfo, getTodayDateKey } from '../utils/storage';
import { useSpacedRepetition } from '../hooks/useSpacedRepetition';
import { BatikFlameIcon, CategoryIcon, KoinIcon, OrnateFrame } from '../components/BatikDecor';
import { WayangAvatar } from '../components/WayangAvatar';

interface HomeScreenProps {
  progress: PlayerProgress;
  seasonalEvent: SeasonalEventInfo | null;
  onStartQuiz: (category: QuizModeCategory) => void;
  onStartVaried: () => void;
  onStartDaily: () => void;
  onNavigate: (screen: GameScreen) => void;
}

export function HomeScreen({
  progress,
  seasonalEvent,
  onStartQuiz,
  onStartVaried,
  onStartDaily,
  onNavigate,
}: HomeScreenProps) {
  const lang = progress.language;
  const isId = lang === 'id';
  const levelInfo = getLevelInfo(progress.xp);
  const rankTitle = isId ? levelInfo.titleId : levelInfo.title;
  const equippedTitle = getTitleById(progress.selectedTitleId);
  const unlockedBadges = Object.keys(progress.unlockedBadges).length;
  const stampsCount = Object.keys(progress.regionStamps).length;
  const cardsCount =
    Object.keys(progress.unlockedCards).length +
    Object.keys(progress.unlockedRareCards).length;
  const totalCards = QUESTIONS.length + RARE_CARDS.length;
  const { dueCount, totalSaved } = useSpacedRepetition(progress.notebook);

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const todayKey = getTodayDateKey();
  const todayDaily = progress.daily.completedDates[todayKey];
  const loginStreak = Math.max(1, progress.daily.loginStreak);
  const nextMilestone = DAILY_STREAK_MILESTONES.find((m) => m.days > loginStreak);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      {/* Seasonal Event Banner (auto-active Aug 15–19 & Oct 1–4) */}
      {seasonalEvent && (
        <section aria-label={isId ? seasonalEvent.nameId : seasonalEvent.nameEn}>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAC77A]/65 bg-gradient-to-r from-[#5D1320] via-[#2D1A2B] to-[#1A2946] px-4 py-3 text-sm shadow-lg">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 shrink-0 text-[#EAC77A]" />
              <div>
                <p className="font-semibold text-[#F6DA93]">
                  {isId ? seasonalEvent.nameId : seasonalEvent.nameEn}
                </p>
                <p className="text-xs text-[#F5EFE0]/90">
                  {isId ? seasonalEvent.subtitleId : seasonalEvent.subtitleEn}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#EAC77A] tabular-nums">
              1.5x XP
            </span>
          </div>
        </section>
      )}

      {/* Hero + Wayang Avatar + Player Level XP Bar */}
      <section aria-label="Player progress">
        <OrnateFrame innerClassName="p-5 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.12em] text-[#EAC77A]">
                {t(lang, 'heroKicker')}
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F5EFE0] sm:text-4xl">
                {t(lang, 'heroTitle')}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-[#C8BEAB] sm:text-base">
                {t(lang, 'heroBody')}
              </p>
            </div>

            <div className="w-full shrink-0 lg:w-[340px]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('AVATAR')}
                    aria-label={isId ? 'Ubah avatar wayang' : 'Customize Wayang avatar'}
                    className="group relative shrink-0 rounded-full transition-transform hover:scale-105"
                  >
                    <WayangAvatar avatar={progress.avatar} size="sm" />
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#EAC77A]">
                      {isId ? equippedTitle.nameId : equippedTitle.nameEn}
                    </p>
                    <p className="text-sm font-semibold text-[#F5EFE0]">
                      {t(lang, 'level')} {levelInfo.level} · {rankTitle}
                    </p>
                    <p className="text-xs text-[#C8BEAB] tabular-nums">
                      {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} {t(lang, 'xpToNext')}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#EAC77A] tabular-nums">
                  {levelInfo.progressPercent}%
                </span>
              </div>

              <div
                className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#0D1526] ring-1 ring-[#D4A446]/30"
                role="progressbar"
                aria-valuenow={levelInfo.currentLevelXp}
                aria-valuemin={0}
                aria-valuemax={levelInfo.nextLevelXp}
                aria-label={`${t(lang, 'level')} ${levelInfo.level}`}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.max(0.02, levelInfo.progressPercent / 100) }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#B8842B] via-[#D4A446] to-[#F2D58E]"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#C8BEAB] tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-[#EAC77A]">
                  <KoinIcon className="h-3.5 w-3.5" />
                  {progress.koin.toLocaleString()} {t(lang, 'koin')}
                </span>
                <span aria-hidden="true" className="text-[#D4A446]/50">·</span>
                <span>
                  {progress.xp.toLocaleString()} {t(lang, 'totalXp')}
                </span>
                <span aria-hidden="true" className="text-[#D4A446]/50">·</span>
                <span>
                  {progress.quizzesCompleted > 0
                    ? `${accuracy}% ${t(lang, 'accuracy')}`
                    : t(lang, 'noQuizzesYet')}
                </span>
              </div>
            </div>
          </div>
        </OrnateFrame>
      </section>

      {/* Daily Challenge + Login Streak Bar */}
      <section aria-label={t(lang, 'dailyTitle')}>
        <div className="flex flex-col gap-4 rounded-2xl border border-[#D4A446]/40 bg-gradient-to-r from-[#1D1628] via-[var(--bg-surface)] to-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D4A446]/50 bg-[#0D1526]">
              <BatikFlameIcon className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#EAC77A] tabular-nums">
                <span>
                  {loginStreak} {t(lang, 'dailyStreak')}
                </span>
                <span aria-hidden="true" className="text-[#D4A446]/45">·</span>
                <span className="font-normal text-[#C8BEAB]">{todayKey}</span>
                {nextMilestone && (
                  <>
                    <span aria-hidden="true" className="text-[#D4A446]/45">·</span>
                    <span className="font-normal text-[#C8BEAB]">
                      {t(lang, 'nextMilestone')} {nextMilestone.days} {t(lang, 'days')} (+
                      {nextMilestone.xpBonus} XP)
                    </span>
                  </>
                )}
              </div>
              <h2 className="mt-0.5 font-display text-lg font-semibold text-[#F5EFE0]">
                {t(lang, 'dailyTitle')}
              </h2>
              <p className="text-xs text-[#C8BEAB] sm:text-sm">
                {todayDaily
                  ? `${t(lang, 'dailyDone')} · ${todayDaily.score}/${todayDaily.total}`
                  : t(lang, 'dailySub')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartDaily}
            className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all whitespace-nowrap shrink-0 sm:w-auto ${
              todayDaily
                ? 'border border-[#22C55E]/50 bg-[#102920] text-[#86EFAC] hover:bg-[#143529]'
                : 'skin-accent-btn text-[#F5EFE0] active:scale-[0.98]'
            }`}
          >
            {todayDaily ? (
              <>
                <Check className="h-4 w-4" />
                {t(lang, 'dailyDone')}
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                {t(lang, 'dailyPlay')}
              </>
            )}
          </button>
        </div>
      </section>

      {/* Primary Quiz Mode: 4 Categories */}
      <section aria-labelledby="categories-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="categories-heading"
              className="font-display text-2xl font-semibold text-[#F5EFE0]"
            >
              {t(lang, 'quizMode')}
            </h2>
            <p className="mt-0.5 text-xs text-[#C8BEAB] sm:text-sm">
              {t(lang, 'quizModeSub')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('BADGES')}
            className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-[#EAC77A] transition-colors hover:text-[#F5EFE0] whitespace-nowrap shrink-0 sm:text-sm tabular-nums"
          >
            {unlockedBadges} / {BADGES.length} {t(lang, 'navBadges').toLowerCase()}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
          {CATEGORIES.map((cat, idx) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              index={idx}
              language={lang}
              bestScore={progress.categoryStats[cat.id].bestScore}
              played={progress.categoryStats[cat.id].played}
              onSelect={() => onStartQuiz(cat.id)}
            />
          ))}
        </div>
      </section>

      {/* Mixed Quest + Varied Formats Challenge */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-label={t(lang, 'mixedTitle')}>
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D4A446]/30 bg-[var(--bg-surface)]/85 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D4A446]/40 bg-[#0D1526] text-[#EAC77A]">
              <CategoryIcon category="mixed" className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F5EFE0]">
                {t(lang, 'mixedTitle')}
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-[#C8BEAB] sm:text-sm">
                {t(lang, 'mixedBody')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartQuiz('mixed')}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4A446]/55 bg-[#0D1526]/80 px-4 py-2.5 text-sm font-semibold text-[#F5EFE0] transition-all hover:border-[#EAC77A] hover:bg-[var(--bg-elevated)] active:scale-[0.98] whitespace-nowrap shrink-0 sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current text-[#EAC77A]" />
            {t(lang, 'playMixed')}
          </button>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#EAC77A]/45 bg-[var(--bg-surface)]/95 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#EAC77A]/50 bg-[#9B2030]/25 text-[#EAC77A]">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F5EFE0]">
                {isId ? 'Tantangan Ragam Soal' : 'Varied Formats Quest'}
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-[#C8BEAB] sm:text-sm">
                {isId
                  ? 'Benar/Salah, cocokkan pasangan, urutan langkah & tebak suara.'
                  : 'True/False, drag-and-drop matching, ordering & audio guess.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartVaried}
            className="skin-accent-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#F5EFE0] transition-all active:scale-[0.98] whitespace-nowrap shrink-0 sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            {isId ? 'Main 8 Soal' : 'Play 8 Mix'}
          </button>
        </div>
      </section>

      {/* Explore All Modes */}
      <section aria-labelledby="modes-heading" className="space-y-3">
        <h2 id="modes-heading" className="font-display text-xl font-semibold text-[#F5EFE0]">
          {t(lang, 'bonusActivities')}
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <ModeTile
            icon={<ScrollText className="h-5 w-5" />}
            title={isId ? 'Mode Cerita' : 'Story Mode'}
            desc={
              isId
                ? 'Petualangan interaktif bersama Ki Dalang Arka.'
                : 'Folklore chapters guided by Ki Dalang Arka.'
            }
            meta={`${progress.completedStoryChapters.length}/${STORY_CHAPTERS.length} ${
              isId ? 'bab selesai' : 'chapters'
            }`}
            onClick={() => onNavigate('STORY')}
          />
          <ModeTile
            icon={<MapIcon className="h-5 w-5" />}
            title={t(lang, 'mapCardTitle')}
            desc={t(lang, 'mapCardDesc')}
            meta={`${stampsCount}/${REGIONS.length} ${t(lang, 'stampsEarned')}`}
            onClick={() => onNavigate('MAP')}
          />
          <ModeTile
            icon={<BookOpen className="h-5 w-5" />}
            title={t(lang, 'museumCardTitle')}
            desc={t(lang, 'museumCardDesc')}
            meta={`${cardsCount}/${totalCards} ${t(lang, 'cardsCollected')}`}
            onClick={() => onNavigate('MUSEUM')}
          />
          <ModeTile
            icon={<Users className="h-5 w-5" />}
            title={isId ? 'Mode Duel' : 'Duel Mode'}
            desc={
              isId
                ? 'Tantang teman 2 pemain bergantian di satu ponsel.'
                : 'Local 2-player pass-and-play on one device.'
            }
            meta={isId ? '2 Pemain · Lokal' : '2 Players · Local'}
            onClick={() => onNavigate('DUEL')}
          />
          <ModeTile
            icon={<Music className="h-5 w-5" />}
            title={isId ? 'Musik Virtual' : 'Virtual Music'}
            desc={
              isId
                ? 'Mainkan Angklung, Kolintang & Gamelan + tes melodi.'
                : 'Play Angklung, Kolintang & Gamelan + melody test.'
            }
            meta={`${t(lang, 'best')}: ${progress.musicMiniGame.bestRound} ${
              isId ? 'ronde' : 'rounds'
            }`}
            onClick={() => onNavigate('MUSIC_GAME')}
          />
          <ModeTile
            icon={<Grid2x2 className="h-5 w-5" />}
            title={t(lang, 'batikCardTitle')}
            desc={t(lang, 'batikCardDesc')}
            meta={`${t(lang, 'best')}: ${progress.batikMiniGame.bestPatterns}`}
            onClick={() => onNavigate('MINIGAME')}
          />
          <ModeTile
            icon={<BookMarked className="h-5 w-5" />}
            title={isId ? 'Buku Catatan' : 'Notebook'}
            desc={
              isId
                ? 'Ulangi soal salah dengan kotak Leitner pintar.'
                : 'Review missed questions with Leitner boxes.'
            }
            meta={
              dueCount > 0
                ? `${dueCount} ${isId ? 'siap diulang' : 'due'} · ${totalSaved} ${
                    isId ? 'total' : 'saved'
                  }`
                : `${totalSaved} ${isId ? 'tersimpan' : 'saved'}`
            }
            onClick={() => onNavigate('NOTEBOOK')}
          />
          <ModeTile
            icon={<Sparkles className="h-5 w-5" />}
            title={isId ? 'Avatar & Kostum' : 'Avatar & Outfits'}
            desc={
              isId
                ? 'Hias avatar dengan Blangkon, Udeng, Kebaya & Songket.'
                : 'Customize with Blangkon, Udeng, Kebaya & Songket.'
            }
            meta={isId ? 'Info asal budaya' : 'Origin cards inside'}
            onClick={() => onNavigate('AVATAR')}
          />
          <ModeTile
            icon={<BarChart3 className="h-5 w-5" />}
            title={isId ? 'Statistik & Gelar' : 'Stats & Titles'}
            desc={
              isId
                ? 'Grafik akurasi, waktu jawab & pilih gelar profil.'
                : 'Accuracy charts, answer speed & dynamic titles.'
            }
            meta={`${accuracy}% ${t(lang, 'accuracy')}`}
            onClick={() => onNavigate('STATS')}
          />
          <ModeTile
            icon={<ShoppingBag className="h-5 w-5" />}
            title={t(lang, 'shopCardTitle')}
            desc={t(lang, 'shopCardDesc')}
            meta={`${progress.koin} ${t(lang, 'koin')}`}
            onClick={() => onNavigate('SHOP')}
          />
          <ModeTile
            icon={<Settings className="h-5 w-5" />}
            title={isId ? 'Tema & Data' : 'Skins & Data'}
            desc={
              isId
                ? 'Skin warna Batik, PWA offline & ekspor/impor JSON.'
                : 'Batik skins, offline install & JSON save tools.'
            }
            meta={isId ? 'Pengaturan' : 'Settings'}
            onClick={() => onNavigate('SETTINGS')}
          />
        </div>
      </section>
    </div>
  );
}

function ModeTile({
  icon,
  title,
  desc,
  meta,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  meta: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[132px] flex-col justify-between rounded-2xl border border-[#D4A446]/30 bg-[var(--bg-surface)]/90 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#EAC77A]/75 active:scale-[0.99]"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4A446]/40 bg-[#0D1526] text-[#EAC77A] transition-colors group-hover:bg-[var(--accent-base)] group-hover:text-[#F5EFE0]">
          {icon}
        </span>
        <ChevronRight className="h-4 w-4 text-[#978E7D] transition-transform group-hover:translate-x-0.5 group-hover:text-[#EAC77A]" />
      </div>
      <div className="mt-3">
        <h3 className="font-display text-base font-semibold text-[#F5EFE0]">{title}</h3>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#C8BEAB]">{desc}</p>
        <p className="mt-2 text-[11px] font-semibold text-[#EAC77A] tabular-nums">{meta}</p>
      </div>
    </button>
  );
}

interface CategoryCardProps {
  category: CategoryMeta;
  index: number;
  language: 'en' | 'id';
  bestScore: number;
  played: number;
  onSelect: () => void;
}

function CategoryCard({
  category,
  index,
  language,
  bestScore,
  played,
  onSelect,
}: CategoryCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex min-h-[208px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-[#D4A446]/35 bg-[var(--bg-surface)] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EAC77A]/80 active:scale-[0.99] sm:min-h-[228px]"
    >
      {!imgError ? (
        <img
          src={category.image}
          alt={`${category.name} — Indonesian ${category.indonesianName} heritage`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#5A1624] via-[#1A2946] to-[#0D1526]"
          aria-hidden="true"
        />
      )}

      <div
        className="absolute inset-0 bg-gradient-to-t from-[#0B1221] via-[#0B1221]/78 to-[#0B1221]/25 transition-opacity duration-200 group-hover:via-[#0B1221]/70"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute inset-[6px] rounded-[11px] border border-[#D4A446]/20 transition-colors group-hover:border-[#EAC77A]/45"
        aria-hidden="true"
      />

      <div className="absolute left-5 top-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4A446]/50 bg-[#0D1526]/80 text-[#EAC77A] backdrop-blur-sm transition-colors group-hover:border-[#EAC77A] group-hover:bg-[var(--accent-base)] group-hover:text-[#F5EFE0]">
        <CategoryIcon category={category.id} className="h-6 w-6" />
      </div>

      <div className="relative z-10 p-5 pt-16">
        <p className="text-xs font-medium text-[#EAC77A]">
          {language === 'id' ? category.name : category.indonesianName} · {category.regions}
        </p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#F5EFE0]">
              {language === 'id' ? category.indonesianName : category.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm leading-snug text-[#D6CEBE]">
              {language === 'id' ? category.subtitleId : category.subtitle}
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4A446]/45 bg-[#0D1526]/75 text-[#EAC77A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:border-[#EAC77A] group-hover:bg-[#D4A446] group-hover:text-[#0D1526]">
            <ChevronRight className="h-5 w-5" />
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-[#D4A446]/20 pt-2.5 text-xs text-[#C8BEAB] tabular-nums">
          {played > 0 ? (
            <>
              <span>
                {t(language, 'best')} {bestScore}/10
              </span>
              <span aria-hidden="true" className="text-[#D4A446]/50">·</span>
              <span>
                {played} {played === 1 ? t(language, 'run') : t(language, 'runs')}
              </span>
            </>
          ) : (
            <span>{t(language, 'notPlayed')}</span>
          )}
        </div>
      </div>
    </motion.button>
  );
}
