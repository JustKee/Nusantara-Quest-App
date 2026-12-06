import {
  AnswerRecord,
  BadgeDefinition,
  PlayerProgress,
  QuizModeCategory,
  QuizVariant,
  RareCardDefinition,
} from '../types';
import { RARE_CARDS } from './rareCards';

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-steps',
    title: 'First Steps',
    titleId: 'Langkah Pertama',
    description: 'Embarked on your journey across the Indonesian archipelago.',
    descriptionId: 'Memulai perjalanan mengenal budaya Nusantara.',
    requirement: 'Complete your first quiz session',
    requirementId: 'Selesaikan sesi kuis pertamamu',
    xpBonus: 75,
    koinBonus: 25,
    icon: 'compass',
  },
  {
    id: 'culinary-scholar',
    title: 'Culinary Scholar',
    titleId: 'Ahli Kuliner',
    description: 'A refined palate for spices, broths, and royal feasts.',
    descriptionId: 'Menguasai aneka rempah, kuah, dan hidangan adat.',
    requirement: 'Score 8/10 or higher in Food',
    requirementId: 'Raih skor 8/10 atau lebih di kategori Kuliner',
    xpBonus: 120,
    koinBonus: 40,
    icon: 'bowl',
  },
  {
    id: 'loom-keeper',
    title: 'Loom Keeper',
    titleId: 'Penjaga Tenun',
    description: 'Well-versed in batik wax-resist, songket gold, and sacred weaves.',
    descriptionId: 'Mahir dalam batik tulis, songket emas, dan tenun adat.',
    requirement: 'Score 8/10 or higher in Clothing',
    requirementId: 'Raih skor 8/10 atau lebih di kategori Busana',
    xpBonus: 120,
    koinBonus: 40,
    icon: 'loom',
  },
  {
    id: 'gamelan-maestro',
    title: 'Gamelan Maestro',
    titleId: 'Maestro Gamelan',
    description: 'Attuned to the bronze gongs, bamboo chimes, and island strings.',
    descriptionId: 'Peka terhadap gong perunggu, angklung, dan kecapi daerah.',
    requirement: 'Score 8/10 or higher in Instruments',
    requirementId: 'Raih skor 8/10 atau lebih di kategori Alat Musik',
    xpBonus: 120,
    koinBonus: 40,
    icon: 'gong',
  },
  {
    id: 'stage-luminary',
    title: 'Stage Luminary',
    titleId: 'Bintang Panggung',
    description: 'Steeped in the rhythms of courtly fans and synchronized chants.',
    descriptionId: 'Memahami irama tari kipas keraton dan tari adat serempak.',
    requirement: 'Score 8/10 or higher in Dance',
    requirementId: 'Raih skor 8/10 atau lebih di kategori Tarian',
    xpBonus: 120,
    koinBonus: 40,
    icon: 'fan',
  },
  {
    id: 'streak-spark',
    title: 'Streak Spark',
    titleId: 'Percikan Kombo',
    description: 'Built momentum with sharp cultural recall.',
    descriptionId: 'Membangun momentum dengan ingatan budaya yang tajam.',
    requirement: 'Reach a 5-answer combo streak',
    requirementId: 'Capai kombo 5 jawaban benar beruntun',
    xpBonus: 100,
    koinBonus: 35,
    icon: 'flame',
  },
  {
    id: 'unbroken-rhythm',
    title: 'Unbroken Rhythm',
    titleId: 'Irama Tak Terputus',
    description: 'Ten consecutive answers without a single falter.',
    descriptionId: 'Sepuluh jawaban benar berturut-turut tanpa salah.',
    requirement: 'Reach a 10-answer streak in one quiz',
    requirementId: 'Capai kombo 10 jawaban benar dalam satu kuis',
    xpBonus: 200,
    koinBonus: 70,
    icon: 'crown',
  },
  {
    id: 'flawless-run',
    title: 'Flawless Run',
    titleId: 'Sempurna Tanpa Cela',
    description: 'Finished a full quest with every life preserved.',
    descriptionId: 'Menyelesaikan kuis penuh dengan semua nyawa utuh.',
    requirement: 'Score 10/10 with all 3 lives remaining',
    requirementId: 'Skor 10/10 dengan sisa 3 nyawa utuh',
    xpBonus: 220,
    koinBonus: 80,
    icon: 'shield',
  },
  {
    id: 'swift-thinker',
    title: 'Swift Thinker',
    titleId: 'Pemikir Cepat',
    description: 'Quick instincts under the ticking 15-second lantern.',
    descriptionId: 'Ketangkasan tinggi sebelum waktu 15 detik habis.',
    requirement: 'Answer 5+ questions right with 10s left in one quiz',
    requirementId: 'Jawab benar 5+ soal dengan sisa waktu minimal 10 detik',
    xpBonus: 130,
    koinBonus: 45,
    icon: 'clock',
  },
  {
    id: 'archipelago-explorer',
    title: 'Archipelago Explorer',
    titleId: 'Penjelajah Nusantara',
    description: 'Explored every pillar of Nusantara heritage.',
    descriptionId: 'Menjelajahi keempat kategori utama warisan Nusantara.',
    requirement: 'Play at least one quiz in all 4 categories',
    requirementId: 'Mainkan minimal satu kuis di keempat kategori',
    xpBonus: 180,
    koinBonus: 60,
    icon: 'islands',
  },
  {
    id: 'island-navigator',
    title: 'Island Navigator',
    titleId: 'Nahkoda Kepulauan',
    description: 'Stamped your cultural passport across multiple islands.',
    descriptionId: 'Mengumpulkan cap paspor budaya dari berbagai pulau.',
    requirement: 'Earn 3 region stamps in Peta Nusantara',
    requirementId: 'Raih 3 cap wilayah di Peta Nusantara',
    xpBonus: 160,
    koinBonus: 60,
    icon: 'compass',
  },
  {
    id: 'daily-devotee',
    title: 'Daily Devotee',
    titleId: 'Pelajar Tekun',
    description: 'Kept the Batik flame burning through daily challenges.',
    descriptionId: 'Menjaga nyala lentera Batik lewat tantangan harian.',
    requirement: 'Reach a 3-day login streak',
    requirementId: 'Capai streak login 3 hari beruntun',
    xpBonus: 120,
    koinBonus: 45,
    icon: 'flame',
  },
  {
    id: 'batik-weaver',
    title: 'Batik Artisan',
    titleId: 'Perajin Batik',
    description: 'Aligned intricate heritage motifs with steady hands.',
    descriptionId: 'Menyusun motif Batik tradisional dengan cekatan.',
    requirement: 'Align 3+ patterns in a single Susun Batik run',
    requirementId: 'Selesaikan 3+ motif dalam satu sesi Susun Batik',
    xpBonus: 140,
    koinBonus: 50,
    icon: 'loom',
  },
];

interface EvaluationInput {
  variant: QuizVariant;
  category: QuizModeCategory;
  records: AnswerRecord[];
  score: number;
  totalQuestions: number;
  livesRemaining: number;
  bestSessionStreak: number;
  updatedProgress: PlayerProgress;
}

export function evaluateNewBadges(input: EvaluationInput): BadgeDefinition[] {
  const {
    variant,
    category,
    records,
    score,
    totalQuestions,
    livesRemaining,
    bestSessionStreak,
    updatedProgress,
  } = input;

  const already = updatedProgress.unlockedBadges;
  const newlyUnlocked: BadgeDefinition[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !already[id]) {
      const def = BADGES.find((b) => b.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  const fastCorrectCount = records.filter(
    (r) => r.isCorrect && r.timeRemaining >= 10
  ).length;

  const allFourPlayed =
    updatedProgress.categoryStats.food.played >= 1 &&
    updatedProgress.categoryStats.clothing.played >= 1 &&
    updatedProgress.categoryStats.instruments.played >= 1 &&
    updatedProgress.categoryStats.dance.played >= 1;

  const stampCount = Object.keys(updatedProgress.regionStamps).length;

  check('first-steps', updatedProgress.quizzesCompleted >= 1);
  check('culinary-scholar', variant === 'standard' && category === 'food' && score >= 8);
  check('loom-keeper', variant === 'standard' && category === 'clothing' && score >= 8);
  check('gamelan-maestro', variant === 'standard' && category === 'instruments' && score >= 8);
  check('stage-luminary', variant === 'standard' && category === 'dance' && score >= 8);
  check('streak-spark', bestSessionStreak >= 5 || updatedProgress.bestStreak >= 5);
  check('unbroken-rhythm', bestSessionStreak >= 10);
  check(
    'flawless-run',
    variant === 'standard' && score === totalQuestions && totalQuestions === 10 && livesRemaining === 3
  );
  check('swift-thinker', fastCorrectCount >= 5);
  check('archipelago-explorer', allFourPlayed);
  check('island-navigator', stampCount >= 3);
  check('daily-devotee', updatedProgress.daily.loginStreak >= 3);
  check('batik-weaver', updatedProgress.batikMiniGame.bestPatterns >= 3);

  return newlyUnlocked;
}

export function evaluateNewRareCards(input: {
  variant?: QuizVariant;
  score?: number;
  totalQuestions?: number;
  bestSessionStreak?: number;
  updatedProgress: PlayerProgress;
}): RareCardDefinition[] {
  const { variant, score = 0, totalQuestions = 0, bestSessionStreak = 0, updatedProgress } = input;
  const already = updatedProgress.unlockedRareCards;
  const stampCount = Object.keys(updatedProgress.regionStamps).length;
  const unlocked: RareCardDefinition[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !already[id]) {
      const def = RARE_CARDS.find((c) => c.id === id);
      if (def) unlocked.push(def);
    }
  };

  check('rare-keris', variant === 'standard' && score === 10 && totalQuestions === 10);
  check('rare-gunungan', bestSessionStreak >= 7 || updatedProgress.bestStreak >= 7);
  check('rare-borobudur', stampCount >= 3);
  check('rare-phinisi', variant === 'daily' && score === 5 && totalQuestions === 5);
  check('rare-astrolabe', stampCount >= 7);
  check('rare-crown', updatedProgress.batikMiniGame.bestPatterns >= 3);

  return unlocked;
}
