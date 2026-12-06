import { LevelInfo, PlayerProgress, QuizModeCategory, ThemeSkinId } from '../types';
import { DAILY_STREAK_MILESTONES } from '../data/shop';

export const STORAGE_KEY_V1 = 'nusantara_quest_progress_v1';
export const STORAGE_KEY_V2 = 'nusantara_quest_progress_v2';
export const STORAGE_KEY_V3 = 'nusantara_quest_progress_v3';

export const DEFAULT_PROGRESS: PlayerProgress = {
  version: 3,
  xp: 0,
  koin: 80,
  quizzesCompleted: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  bestStreak: 0,
  totalAnswerSeconds: 0,
  totalPlaySeconds: 0,
  unlockedBadges: {},
  unlockedCards: {},
  unlockedRareCards: {},
  regionStamps: {},
  completedStoryChapters: [],
  avatar: {
    headpiece: 'head-none',
    clothing: 'cloth-indigo',
    accessory: 'acc-none',
  },
  selectedTitleId: 'title-traveler',
  notebook: {},
  inventory: {
    fiftyFifty: 1,
    extraTime: 1,
    skip: 1,
  },
  categoryStats: {
    food: { played: 0, bestScore: 0, totalCorrect: 0, totalAnswered: 0 },
    clothing: { played: 0, bestScore: 0, totalCorrect: 0, totalAnswered: 0 },
    instruments: { played: 0, bestScore: 0, totalCorrect: 0, totalAnswered: 0 },
    dance: { played: 0, bestScore: 0, totalCorrect: 0, totalAnswered: 0 },
  },
  personalBests: {
    food: [],
    clothing: [],
    instruments: [],
    dance: [],
    mixed: [],
  },
  daily: {
    lastLoginDate: null,
    loginStreak: 0,
    bestLoginStreak: 0,
    claimedStreakMilestones: [],
    completedDates: {},
  },
  batikMiniGame: {
    played: 0,
    bestPatterns: 0,
    bestScore: 0,
  },
  musicMiniGame: {
    played: 0,
    bestRound: 0,
  },
  themeSkin: 'parang',
  soundEnabled: true,
  musicEnabled: false,
  speechEnabled: true,
  language: 'en',
};

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const ny = dt.getUTCFullYear();
  const nm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(dt.getUTCDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function daysBetweenDateKeys(earlier: string, later: string): number {
  const [y1, m1, d1] = earlier.split('-').map(Number);
  const [y2, m2, d2] = later.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

const VALID_SKINS: ThemeSkinId[] = ['parang', 'kawung', 'megamendung', 'truntum'];

export function hydrateProgress(raw: Partial<PlayerProgress> | null | undefined): PlayerProgress {
  const base = structuredClone(DEFAULT_PROGRESS);
  if (!raw || typeof raw !== 'object') return base;

  const validPersonalBests = (key: QuizModeCategory) =>
    Array.isArray(raw.personalBests?.[key]) ? raw.personalBests[key].slice(0, 5) : [];

  const skin: ThemeSkinId =
    raw.themeSkin && VALID_SKINS.includes(raw.themeSkin) ? raw.themeSkin : 'parang';

  return {
    version: 3,
    xp: typeof raw.xp === 'number' && raw.xp >= 0 ? raw.xp : base.xp,
    koin: typeof raw.koin === 'number' && raw.koin >= 0 ? raw.koin : base.koin,
    quizzesCompleted:
      typeof raw.quizzesCompleted === 'number' ? raw.quizzesCompleted : base.quizzesCompleted,
    totalCorrect: typeof raw.totalCorrect === 'number' ? raw.totalCorrect : base.totalCorrect,
    totalAnswered: typeof raw.totalAnswered === 'number' ? raw.totalAnswered : base.totalAnswered,
    bestStreak: typeof raw.bestStreak === 'number' ? raw.bestStreak : base.bestStreak,
    totalAnswerSeconds:
      typeof raw.totalAnswerSeconds === 'number' && raw.totalAnswerSeconds >= 0
        ? raw.totalAnswerSeconds
        : 0,
    totalPlaySeconds:
      typeof raw.totalPlaySeconds === 'number' && raw.totalPlaySeconds >= 0
        ? raw.totalPlaySeconds
        : 0,
    unlockedBadges:
      raw.unlockedBadges && typeof raw.unlockedBadges === 'object' ? { ...raw.unlockedBadges } : {},
    unlockedCards:
      raw.unlockedCards && typeof raw.unlockedCards === 'object' ? { ...raw.unlockedCards } : {},
    unlockedRareCards:
      raw.unlockedRareCards && typeof raw.unlockedRareCards === 'object'
        ? { ...raw.unlockedRareCards }
        : {},
    regionStamps:
      raw.regionStamps && typeof raw.regionStamps === 'object' ? { ...raw.regionStamps } : {},
    completedStoryChapters: Array.isArray(raw.completedStoryChapters)
      ? raw.completedStoryChapters.filter((x): x is string => typeof x === 'string')
      : [],
    avatar: {
      headpiece:
        typeof raw.avatar?.headpiece === 'string'
          ? raw.avatar.headpiece
          : base.avatar.headpiece,
      clothing:
        typeof raw.avatar?.clothing === 'string' ? raw.avatar.clothing : base.avatar.clothing,
      accessory:
        typeof raw.avatar?.accessory === 'string'
          ? raw.avatar.accessory
          : base.avatar.accessory,
    },
    selectedTitleId:
      typeof raw.selectedTitleId === 'string' ? raw.selectedTitleId : base.selectedTitleId,
    notebook:
      raw.notebook && typeof raw.notebook === 'object' ? { ...raw.notebook } : {},
    inventory: {
      fiftyFifty:
        typeof raw.inventory?.fiftyFifty === 'number'
          ? Math.max(0, raw.inventory.fiftyFifty)
          : base.inventory.fiftyFifty,
      extraTime:
        typeof raw.inventory?.extraTime === 'number'
          ? Math.max(0, raw.inventory.extraTime)
          : base.inventory.extraTime,
      skip:
        typeof raw.inventory?.skip === 'number'
          ? Math.max(0, raw.inventory.skip)
          : base.inventory.skip,
    },
    categoryStats: {
      food: { ...base.categoryStats.food, ...raw.categoryStats?.food },
      clothing: { ...base.categoryStats.clothing, ...raw.categoryStats?.clothing },
      instruments: { ...base.categoryStats.instruments, ...raw.categoryStats?.instruments },
      dance: { ...base.categoryStats.dance, ...raw.categoryStats?.dance },
    },
    personalBests: {
      food: validPersonalBests('food'),
      clothing: validPersonalBests('clothing'),
      instruments: validPersonalBests('instruments'),
      dance: validPersonalBests('dance'),
      mixed: validPersonalBests('mixed'),
    },
    daily: {
      lastLoginDate:
        typeof raw.daily?.lastLoginDate === 'string' ? raw.daily.lastLoginDate : null,
      loginStreak: typeof raw.daily?.loginStreak === 'number' ? raw.daily.loginStreak : 0,
      bestLoginStreak:
        typeof raw.daily?.bestLoginStreak === 'number' ? raw.daily.bestLoginStreak : 0,
      claimedStreakMilestones: Array.isArray(raw.daily?.claimedStreakMilestones)
        ? raw.daily.claimedStreakMilestones
        : [],
      completedDates:
        raw.daily?.completedDates && typeof raw.daily.completedDates === 'object'
          ? { ...raw.daily.completedDates }
          : {},
    },
    batikMiniGame: {
      played: typeof raw.batikMiniGame?.played === 'number' ? raw.batikMiniGame.played : 0,
      bestPatterns:
        typeof raw.batikMiniGame?.bestPatterns === 'number' ? raw.batikMiniGame.bestPatterns : 0,
      bestScore:
        typeof raw.batikMiniGame?.bestScore === 'number' ? raw.batikMiniGame.bestScore : 0,
    },
    musicMiniGame: {
      played: typeof raw.musicMiniGame?.played === 'number' ? raw.musicMiniGame.played : 0,
      bestRound:
        typeof raw.musicMiniGame?.bestRound === 'number' ? raw.musicMiniGame.bestRound : 0,
    },
    themeSkin: skin,
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    musicEnabled: typeof raw.musicEnabled === 'boolean' ? raw.musicEnabled : false,
    speechEnabled: typeof raw.speechEnabled === 'boolean' ? raw.speechEnabled : true,
    language: raw.language === 'id' ? 'id' : 'en',
  };
}

/**
 * Loads progress from v3 storage, seamlessly migrating from v2 or v1 if present
 * so existing XP, Koin, badges, stamps, cultural cards, and stats are never lost.
 */
export function loadAndMigrateProgress(): PlayerProgress {
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      return hydrateProgress(JSON.parse(rawV3) as Partial<PlayerProgress>);
    }

    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const legacyV2 = JSON.parse(rawV2) as Partial<PlayerProgress>;
      const migrated = hydrateProgress({ ...legacyV2, version: 3 });
      saveProgress(migrated);
      return migrated;
    }

    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const legacyV1 = JSON.parse(rawV1) as Partial<PlayerProgress>;
      const legacyXp = typeof legacyV1.xp === 'number' && legacyV1.xp > 0 ? legacyV1.xp : 0;
      const migrated = hydrateProgress({
        ...legacyV1,
        version: 3,
        koin: 80 + Math.min(300, Math.floor(legacyXp / 10)),
      });
      saveProgress(migrated);
      return migrated;
    }

    return structuredClone(DEFAULT_PROGRESS);
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function clearProgress(): PlayerProgress {
  const fresh = structuredClone(DEFAULT_PROGRESS);
  try {
    window.localStorage.removeItem(STORAGE_KEY_V1);
    window.localStorage.removeItem(STORAGE_KEY_V2);
  } catch {
    // ignore
  }
  saveProgress(fresh);
  return fresh;
}

/** Export current save as a downloadable JSON file */
export function exportProgressJson(progress: PlayerProgress): void {
  const payload = {
    app: 'Nusantara Quest',
    exportedAt: new Date().toISOString(),
    data: progress,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nusantara-quest-save-${getTodayDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Validate and parse imported JSON save (accepts raw progress or wrapped export) */
export function parseImportedProgress(jsonText: string): PlayerProgress | null {
  try {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const candidate =
      parsed.data && typeof parsed.data === 'object'
        ? (parsed.data as Partial<PlayerProgress>)
        : (parsed as Partial<PlayerProgress>);
    if (typeof candidate.xp !== 'number' || candidate.xp < 0) return null;
    return hydrateProgress({ ...candidate, version: 3 });
  } catch {
    return null;
  }
}

export function applyDailyLoginCheck(progress: PlayerProgress): {
  updated: PlayerProgress;
  milestoneAwarded: { days: number; xpBonus: number; koinBonus: number } | null;
} {
  const today = getTodayDateKey();
  const prevDate = progress.daily.lastLoginDate;

  if (prevDate === today) {
    return { updated: progress, milestoneAwarded: null };
  }

  let nextStreak = 1;
  if (prevDate) {
    const diff = daysBetweenDateKeys(prevDate, today);
    if (diff === 1) {
      nextStreak = progress.daily.loginStreak + 1;
    } else if (diff < 0) {
      nextStreak = Math.max(1, progress.daily.loginStreak);
    }
  }

  const nextBest = Math.max(progress.daily.bestLoginStreak, nextStreak);
  const claimed = [...progress.daily.claimedStreakMilestones];
  let bonusXp = 0;
  let bonusKoin = 0;
  let milestoneAwarded: { days: number; xpBonus: number; koinBonus: number } | null = null;

  for (const m of DAILY_STREAK_MILESTONES) {
    if (nextStreak >= m.days && !claimed.includes(m.days)) {
      claimed.push(m.days);
      bonusXp += m.xpBonus;
      bonusKoin += m.koinBonus;
      milestoneAwarded = m;
    }
  }

  const updated: PlayerProgress = {
    ...progress,
    xp: progress.xp + bonusXp,
    koin: progress.koin + bonusKoin,
    daily: {
      ...progress.daily,
      lastLoginDate: today,
      loginStreak: nextStreak,
      bestLoginStreak: nextBest,
      claimedStreakMilestones: claimed,
    },
  };

  return { updated, milestoneAwarded };
}

const RANK_TITLES: Array<{ en: string; id: string }> = [
  { en: 'Traveler', id: 'Pengembara' },
  { en: 'Apprentice', id: 'Perintis' },
  { en: 'Storyteller', id: 'Pendongeng' },
  { en: 'Wayfarer', id: 'Penjelajah' },
  { en: 'Artisan', id: 'Perajin' },
  { en: 'Chronicler', id: 'Pencatat Sejarah' },
  { en: 'Keeper of Lore', id: 'Penjaga Budaya' },
  { en: 'Cultural Envoy', id: 'Duta Budaya' },
  { en: 'Royal Curator', id: 'Kurator Keraton' },
  { en: 'Archipelago Sage', id: 'Begawan Nusantara' },
];

export function xpRequiredForLevel(level: number): number {
  return 300 + (level - 1) * 150;
}

export function getLevelInfo(totalXp: number): LevelInfo {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalXp));

  while (remaining >= xpRequiredForLevel(level)) {
    remaining -= xpRequiredForLevel(level);
    level += 1;
  }

  const nextLevelXp = xpRequiredForLevel(level);
  const rank = RANK_TITLES[Math.min(level - 1, RANK_TITLES.length - 1)];
  const progressPercent = Math.min(100, Math.round((remaining / nextLevelXp) * 100));

  return {
    level,
    title: rank.en,
    titleId: rank.id,
    currentLevelXp: remaining,
    nextLevelXp,
    progressPercent,
  };
}

export function getComboMultiplier(streak: number): number {
  if (streak >= 9) return 3.0;
  if (streak >= 7) return 2.5;
  if (streak >= 5) return 2.0;
  if (streak >= 3) return 1.5;
  if (streak === 2) return 1.25;
  return 1.0;
}

export const BASE_QUESTION_XP = 100;
export const BASE_QUESTION_KOIN = 8;
export const QUESTION_TIME_SECONDS = 15;
export const MAX_LIVES = 3;
export const QUESTIONS_PER_SESSION = 10;
export const DAILY_QUEST_LENGTH = 5;
export const DAILY_BONUS_XP = 100;
export const DAILY_BONUS_KOIN = 40;
