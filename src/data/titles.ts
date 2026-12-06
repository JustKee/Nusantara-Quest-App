import { PlayerProgress, PlayerTitleDef } from '../types';

export const PLAYER_TITLES: PlayerTitleDef[] = [
  {
    id: 'title-traveler',
    nameEn: 'Nusantara Traveler',
    nameId: 'Pengembara Nusantara',
    requirementEn: 'Unlocked by default',
    requirementId: 'Terbuka sejak awal',
    check: () => true,
  },
  {
    id: 'title-pendekar-batik',
    nameEn: 'Pendekar Batik',
    nameId: 'Pendekar Batik',
    requirementEn: '80%+ accuracy in Clothing (min 5 answered) or 3+ Susun Batik patterns',
    requirementId: 'Akurasi Busana 80%+ (min 5 soal) atau 3+ motif Susun Batik',
    check: (p) =>
      (p.categoryStats.clothing.totalAnswered >= 5 &&
        p.categoryStats.clothing.totalCorrect / p.categoryStats.clothing.totalAnswered >= 0.8) ||
      p.batikMiniGame.bestPatterns >= 3,
  },
  {
    id: 'title-penjaga-gamelan',
    nameEn: 'Penjaga Gamelan',
    nameId: 'Penjaga Gamelan',
    requirementEn: '80%+ accuracy in Instruments (min 5 answered) or Round 4+ in Virtual Music',
    requirementId: 'Akurasi Alat Musik 80%+ (min 5 soal) atau Ronde 4+ Musik Virtual',
    check: (p) =>
      (p.categoryStats.instruments.totalAnswered >= 5 &&
        p.categoryStats.instruments.totalCorrect / p.categoryStats.instruments.totalAnswered >= 0.8) ||
      p.musicMiniGame.bestRound >= 4,
  },
  {
    id: 'title-ahli-rempah',
    nameEn: 'Master of Spices',
    nameId: 'Ahli Rempah',
    requirementEn: '80%+ accuracy in Food (min 5 answered)',
    requirementId: 'Akurasi Kuliner 80%+ (min 5 soal)',
    check: (p) =>
      p.categoryStats.food.totalAnswered >= 5 &&
      p.categoryStats.food.totalCorrect / p.categoryStats.food.totalAnswered >= 0.8,
  },
  {
    id: 'title-pujangga-tari',
    nameEn: 'Pujangga Tari',
    nameId: 'Pujangga Tari',
    requirementEn: '80%+ accuracy in Dance (min 5 answered)',
    requirementId: 'Akurasi Tarian 80%+ (min 5 soal)',
    check: (p) =>
      p.categoryStats.dance.totalAnswered >= 5 &&
      p.categoryStats.dance.totalCorrect / p.categoryStats.dance.totalAnswered >= 0.8,
  },
  {
    id: 'title-master-kombo',
    nameEn: 'Unbroken Streak',
    nameId: 'Empu Kombo',
    requirementEn: 'Reach a 6x answer combo streak',
    requirementId: 'Capai kombo 6 jawaban benar beruntun',
    check: (p) => p.bestStreak >= 6,
  },
  {
    id: 'title-kilat',
    nameEn: 'Swift Scholar',
    nameId: 'Cendekia Kilat',
    requirementEn: 'Average answer time under 7s (min 10 answered)',
    requirementId: 'Rata-rata waktu jawab di bawah 7 detik (min 10 soal)',
    check: (p) =>
      p.totalAnswered >= 10 && p.totalAnswerSeconds / Math.max(1, p.totalAnswered) <= 7,
  },
  {
    id: 'title-story-batik',
    nameEn: 'Apprentice of the Canting',
    nameId: 'Murid Canting',
    requirementEn: 'Complete Story Mode Chapter 1',
    requirementId: 'Selesaikan Mode Cerita Bab 1',
    check: (p) => p.completedStoryChapters.includes('ch-1-java'),
  },
  {
    id: 'title-story-spice',
    nameEn: 'Highland Spice Bearer',
    nameId: 'Pembawa Rempah Andalas',
    requirementEn: 'Complete Story Mode Chapter 2',
    requirementId: 'Selesaikan Mode Cerita Bab 2',
    check: (p) => p.completedStoryChapters.includes('ch-2-sumatra'),
  },
  {
    id: 'title-story-sailor',
    nameEn: 'Phinisi Navigator',
    nameId: 'Nahkoda Phinisi',
    requirementEn: 'Complete Story Mode Chapter 3',
    requirementId: 'Selesaikan Mode Cerita Bab 3',
    check: (p) => p.completedStoryChapters.includes('ch-3-kalimantan-sulawesi'),
  },
  {
    id: 'title-story-sage',
    nameEn: 'Chronicle Keeper',
    nameId: 'Begawan Kisah Nusantara',
    requirementEn: 'Complete all 4 Story Mode chapters',
    requirementId: 'Selesaikan seluruh 4 bab Mode Cerita',
    check: (p) => p.completedStoryChapters.includes('ch-4-east'),
  },
  {
    id: 'title-elder',
    nameEn: 'Archipelago Elder',
    nameId: 'Sesepuh Nusantara',
    requirementEn: 'Reach Player Level 6',
    requirementId: 'Capai Level Pemain 6',
    check: (_p, level) => level >= 6,
  },
];

export function getTitleById(id: string): PlayerTitleDef {
  return PLAYER_TITLES.find((t) => t.id === id) ?? PLAYER_TITLES[0];
}
