import { PowerUpDefinition, PowerUpId } from '../types';

export const POWER_UPS: PowerUpDefinition[] = [
  {
    id: 'fiftyFifty',
    name: '50:50 Focus',
    nameId: 'Fokus 50:50',
    shortLabel: '50:50',
    description: 'Eliminates two incorrect answer options on the current question.',
    descriptionId: 'Menghapus dua pilihan jawaban yang salah pada soal aktif.',
    cost: 35,
    maxInventory: 5,
  },
  {
    id: 'extraTime',
    name: '+10s Lantern',
    nameId: 'Lentera +10d',
    shortLabel: '+10s',
    description: 'Adds 10 extra seconds to the active countdown timer.',
    descriptionId: 'Menambahkan 10 detik ekstra ke pengatur waktu soal.',
    cost: 25,
    maxInventory: 5,
  },
  {
    id: 'skip',
    name: 'Skip Scroll',
    nameId: 'Lewati Soal',
    shortLabel: 'Skip',
    description: 'Skips the current question safely without losing a life and reveals its fun fact.',
    descriptionId: 'Melewati soal tanpa kehilangan nyawa dan tetap membuka fakta budaya.',
    cost: 45,
    maxInventory: 5,
  },
];

export const POWER_UP_MAP: Record<PowerUpId, PowerUpDefinition> = {
  fiftyFifty: POWER_UPS[0],
  extraTime: POWER_UPS[1],
  skip: POWER_UPS[2],
};

export const DAILY_STREAK_MILESTONES: Array<{
  days: number;
  xpBonus: number;
  koinBonus: number;
}> = [
  { days: 3, xpBonus: 120, koinBonus: 40 },
  { days: 7, xpBonus: 300, koinBonus: 100 },
  { days: 30, xpBonus: 1200, koinBonus: 400 },
];
