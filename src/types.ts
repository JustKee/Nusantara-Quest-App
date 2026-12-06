export type CategoryId = 'food' | 'clothing' | 'instruments' | 'dance';

export type RegionId =
  | 'sumatra'
  | 'java'
  | 'bali-nt'
  | 'kalimantan'
  | 'sulawesi'
  | 'maluku'
  | 'papua';

export type QuizModeCategory = CategoryId | 'mixed';

export type QuizVariant = 'standard' | 'region' | 'daily' | 'varied';

export type Language = 'en' | 'id';

export type PowerUpId = 'fiftyFifty' | 'extraTime' | 'skip';

export type ThemeSkinId = 'parang' | 'kawung' | 'megamendung' | 'truntum';

export type AvatarSlot = 'headpiece' | 'clothing' | 'accessory';

export type InstrumentVoiceId =
  | 'angklung'
  | 'gamelan'
  | 'tifa'
  | 'saluang'
  | 'kolintang'
  | 'sape';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  indonesianName: string;
  subtitle: string;
  subtitleId: string;
  image: string;
  regions: string;
}

export interface RegionMeta {
  id: RegionId;
  name: string;
  nameId: string;
  unlockLevel: number;
  stampTitle: string;
  stampTitleId: string;
  description: string;
  descriptionId: string;
  accentColor: string;
  rewardXp: number;
  rewardKoin: number;
  labelX: number;
  labelY: number;
}

/** Standard multiple-choice question (also used for Koleksi Budaya cards) */
export interface Question {
  id: string;
  type?: 'mcq';
  category: CategoryId;
  regionId: RegionId;
  region: string;
  cardTitle: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  funFact: string;
}

export interface TrueFalseQuestion {
  id: string;
  type: 'true_false';
  category: CategoryId;
  regionId: RegionId;
  region: string;
  cardTitle: string;
  prompt: string;
  statement: string;
  isTrue: boolean;
  funFact: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchingQuestion {
  id: string;
  type: 'matching';
  category: CategoryId;
  regionId: RegionId;
  region: string;
  cardTitle: string;
  prompt: string;
  leftLabel: string;
  rightLabel: string;
  pairs: MatchingPair[];
  funFact: string;
}

export interface OrderingQuestion {
  id: string;
  type: 'ordering';
  category: CategoryId;
  regionId: RegionId;
  region: string;
  cardTitle: string;
  prompt: string;
  /** Correct ordered steps from first to last */
  steps: string[];
  funFact: string;
}

export interface AudioGuessQuestion {
  id: string;
  type: 'audio';
  category: 'instruments';
  regionId: RegionId;
  region: string;
  cardTitle: string;
  prompt: string;
  voice: InstrumentVoiceId;
  clue: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  funFact: string;
}

export type AnyQuestion =
  | Question
  | TrueFalseQuestion
  | MatchingQuestion
  | OrderingQuestion
  | AudioGuessQuestion;

export interface RareCardDefinition {
  id: string;
  title: string;
  titleId: string;
  region: string;
  category: CategoryId | 'heritage';
  description: string;
  descriptionId: string;
  requirement: string;
  requirementId: string;
  glyph: 'keris' | 'temple' | 'phinisi' | 'wayang' | 'crown' | 'astrolabe';
}

export interface PowerUpDefinition {
  id: PowerUpId;
  name: string;
  nameId: string;
  shortLabel: string;
  description: string;
  descriptionId: string;
  cost: number;
  maxInventory: number;
}

export type BadgeIconId =
  | 'compass'
  | 'bowl'
  | 'loom'
  | 'gong'
  | 'fan'
  | 'flame'
  | 'crown'
  | 'shield'
  | 'clock'
  | 'islands';

export interface BadgeDefinition {
  id: string;
  title: string;
  titleId: string;
  description: string;
  descriptionId: string;
  requirement: string;
  requirementId: string;
  xpBonus: number;
  koinBonus: number;
  icon: BadgeIconId;
}

export interface AvatarItem {
  id: string;
  slot: AvatarSlot;
  name: string;
  nameId: string;
  region: string;
  originInfo: string;
  originInfoId: string;
  unlockType: 'free' | 'level' | 'badge';
  unlockLevel?: number;
  unlockBadgeId?: string;
}

export interface EquippedAvatar {
  headpiece: string;
  clothing: string;
  accessory: string;
}

export interface StoryDialogueLine {
  speaker: string;
  mood: 'warm' | 'proud' | 'curious' | 'celebrate';
  textEn: string;
  textId: string;
}

export interface StoryChapter {
  id: string;
  number: number;
  region: string;
  regionId: RegionId;
  titleEn: string;
  titleId: string;
  subtitleEn: string;
  subtitleId: string;
  rewardTitleId: string;
  rewardCardQuestionId: string;
  rewardXp: number;
  rewardKoin: number;
  dialogue: StoryDialogueLine[];
  quizQuestionIds: string[];
  closingEn: string;
  closingId: string;
}

export interface PlayerTitleDef {
  id: string;
  nameEn: string;
  nameId: string;
  requirementEn: string;
  requirementId: string;
  check: (p: PlayerProgress, level: number) => boolean;
}

export interface ThemeSkinDef {
  id: ThemeSkinId;
  name: string;
  nameId: string;
  unlockLevel: number;
  motif: 'kawung' | 'parang';
  description: string;
  descriptionId: string;
  swatches: [string, string, string];
  vars: {
    bgDeep: string;
    bgSurface: string;
    bgElevated: string;
    accentBase: string;
    accentHover: string;
    goldBase: string;
    goldBright: string;
  };
}

export interface SeasonalEventInfo {
  id: 'kemerdekaan' | 'batik-day';
  nameEn: string;
  nameId: string;
  subtitleEn: string;
  subtitleId: string;
  xpMultiplier: number;
  accentHex: string;
}

/** Leitner-box spaced repetition entry for wrong answers */
export interface NotebookEntry {
  questionId: string;
  box: 1 | 2 | 3 | 4;
  nextReviewDate: string; // YYYY-MM-DD
  wrongCount: number;
  correctStreak: number;
  lastSeen: string; // ISO
}

export interface CategoryStats {
  played: number;
  bestScore: number;
  totalCorrect: number;
  totalAnswered: number;
}

export interface LeaderboardEntry {
  id: string;
  score: number;
  total: number;
  accuracy: number;
  xp: number;
  bestStreak: number;
  date: string;
}

export interface DailyState {
  lastLoginDate: string | null;
  loginStreak: number;
  bestLoginStreak: number;
  claimedStreakMilestones: number[];
  completedDates: Record<string, { score: number; total: number; xpEarned: number }>;
}

export interface PlayerProgress {
  version: 3;
  xp: number;
  koin: number;
  quizzesCompleted: number;
  totalCorrect: number;
  totalAnswered: number;
  bestStreak: number;
  /** Cumulative seconds spent answering questions (for average answer time) */
  totalAnswerSeconds: number;
  /** Cumulative active play time in seconds */
  totalPlaySeconds: number;
  unlockedBadges: Record<string, string>;
  unlockedCards: Record<string, string>;
  unlockedRareCards: Record<string, string>;
  regionStamps: Record<string, { earnedAt: string; bestScore: number }>;
  completedStoryChapters: string[];
  avatar: EquippedAvatar;
  selectedTitleId: string;
  notebook: Record<string, NotebookEntry>;
  inventory: Record<PowerUpId, number>;
  categoryStats: Record<CategoryId, CategoryStats>;
  personalBests: Record<QuizModeCategory, LeaderboardEntry[]>;
  daily: DailyState;
  batikMiniGame: {
    played: number;
    bestPatterns: number;
    bestScore: number;
  };
  musicMiniGame: {
    played: number;
    bestRound: number;
  };
  themeSkin: ThemeSkinId;
  soundEnabled: boolean;
  musicEnabled: boolean;
  speechEnabled: boolean;
  language: Language;
}

export interface AnswerRecord {
  question: AnyQuestion;
  selectedIndex: number | null;
  isCorrect: boolean;
  timedOut: boolean;
  skipped?: boolean;
  timeRemaining: number;
  timeSpent: number;
  xpEarned: number;
  koinEarned: number;
  multiplier: number;
  speedBonus: number;
  summaryText?: string;
}

export interface ActiveQuizConfig {
  variant: QuizVariant;
  category: QuizModeCategory;
  regionId?: RegionId;
  dateKey?: string;
  questions: AnyQuestion[];
}

export interface QuizResult {
  variant: QuizVariant;
  category: QuizModeCategory;
  regionId?: RegionId;
  dateKey?: string;
  records: AnswerRecord[];
  score: number;
  totalQuestions: number;
  livesRemaining: number;
  completedAll: boolean;
  bestSessionStreak: number;
  baseAndComboXp: number;
  bonusXp: number;
  seasonalBonusXp: number;
  totalXpEarned: number;
  koinEarned: number;
  previousXp: number;
  newXp: number;
  leveledUp: boolean;
  previousLevel: number;
  newLevel: number;
  newlyUnlockedBadges: BadgeDefinition[];
  newlyUnlockedCardsCount: number;
  newlyUnlockedRareCards: RareCardDefinition[];
  earnedRegionStamp: boolean;
  isNewPersonalBest: boolean;
  savedToNotebookCount: number;
}

export type GameScreen =
  | 'HOME'
  | 'MAP'
  | 'MUSEUM'
  | 'SHOP'
  | 'MINIGAME'
  | 'MUSIC_GAME'
  | 'STORY'
  | 'AVATAR'
  | 'DUEL'
  | 'NOTEBOOK'
  | 'STATS'
  | 'SETTINGS'
  | 'BADGES'
  | 'QUIZ'
  | 'RESULTS';

export interface LevelInfo {
  level: number;
  title: string;
  titleId: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}
