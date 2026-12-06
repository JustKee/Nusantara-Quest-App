import { SeasonalEventInfo, ThemeSkinDef, ThemeSkinId } from '../types';

export const THEME_SKINS: ThemeSkinDef[] = [
  {
    id: 'parang',
    name: 'Parang Indigo',
    nameId: 'Indigo Parang',
    unlockLevel: 1,
    motif: 'kawung',
    description: 'Signature deep midnight indigo paired with batik crimson and warm gold.',
    descriptionId: 'Biru nila malam klasik dipadukan dengan merah marun dan emas hangat.',
    swatches: ['#0D1526', '#9B2030', '#D4A446'],
    vars: {
      bgDeep: '#0D1526',
      bgSurface: '#142038',
      bgElevated: '#1A2946',
      accentBase: '#9B2030',
      accentHover: '#B02638',
      goldBase: '#D4A446',
      goldBright: '#EAC77A',
    },
  },
  {
    id: 'kawung',
    name: 'Kawung Sogan',
    nameId: 'Sogan Kawung',
    unlockLevel: 2,
    motif: 'kawung',
    description: 'Inspired by natural Solo & Yogyakarta sogan bark dyes—warm espresso and amber.',
    descriptionId: 'Terinspirasi pewarna alam sogan Solo & Yogyakarta—cokelat tua dan emas hangat.',
    swatches: ['#1A130E', '#8F321E', '#DFAD52'],
    vars: {
      bgDeep: '#1A130E',
      bgSurface: '#261C15',
      bgElevated: '#31241B',
      accentBase: '#8F321E',
      accentHover: '#A83D25',
      goldBase: '#DFAD52',
      goldBright: '#F2CC82',
    },
  },
  {
    id: 'megamendung',
    name: 'Mega Mendung',
    nameId: 'Mega Mendung',
    unlockLevel: 3,
    motif: 'parang',
    description: 'Cirebon coastal rain-cloud palette of rich cerulean slate, terracotta, and gold.',
    descriptionId: 'Palet awan pesisir Cirebon dengan biru laut dalam, terakota, dan aksen emas.',
    swatches: ['#0A1B2A', '#B23A2F', '#E2B857'],
    vars: {
      bgDeep: '#0A1B2A',
      bgSurface: '#10283E',
      bgElevated: '#173652',
      accentBase: '#B23A2F',
      accentHover: '#C7463A',
      goldBase: '#E2B857',
      goldBright: '#F2D285',
    },
  },
  {
    id: 'truntum',
    name: 'Truntum Night',
    nameId: 'Malam Truntum',
    unlockLevel: 4,
    motif: 'kawung',
    description: 'Starry jasmine-blossom court palette in deep plum-indigo and bright champagne gold.',
    descriptionId: 'Palet bintang melati keraton dengan ungu nila gelap dan emas cerah.',
    swatches: ['#170F24', '#9E234A', '#E6BF65'],
    vars: {
      bgDeep: '#170F24',
      bgSurface: '#221736',
      bgElevated: '#2C1F45',
      accentBase: '#9E234A',
      accentHover: '#B52C57',
      goldBase: '#E6BF65',
      goldBright: '#F5DA92',
    },
  },
];

export const THEME_SKIN_MAP: Record<ThemeSkinId, ThemeSkinDef> = {
  parang: THEME_SKINS[0],
  kawung: THEME_SKINS[1],
  megamendung: THEME_SKINS[2],
  truntum: THEME_SKINS[3],
};

export function applyThemeSkin(skinId: ThemeSkinId) {
  const skin = THEME_SKIN_MAP[skinId] ?? THEME_SKINS[0];
  const root = document.documentElement;
  root.style.setProperty('--bg-deep', skin.vars.bgDeep);
  root.style.setProperty('--bg-surface', skin.vars.bgSurface);
  root.style.setProperty('--bg-elevated', skin.vars.bgElevated);
  root.style.setProperty('--accent-base', skin.vars.accentBase);
  root.style.setProperty('--accent-hover', skin.vars.accentHover);
  root.style.setProperty('--gold-base', skin.vars.goldBase);
  root.style.setProperty('--gold-bright', skin.vars.goldBright);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', skin.vars.bgDeep);
  }
}

/**
 * Checks device local calendar date for Indonesian seasonal heritage events:
 * - Hari Kemerdekaan RI: August 17 (active window Aug 15–19)
 * - Hari Batik Nasional: October 2 (active window Oct 1–4)
 */
export function getActiveSeasonalEvent(date = new Date()): SeasonalEventInfo | null {
  const month = date.getMonth() + 1; // 1..12
  const day = date.getDate();

  if (month === 8 && day >= 15 && day <= 19) {
    return {
      id: 'kemerdekaan',
      nameEn: 'Independence Day Festival (17 Aug)',
      nameId: 'Perayaan Hari Kemerdekaan RI (17 Agu)',
      subtitleEn: 'Merdeka! Earn +50% Bonus XP on all quizzes during Independence Week.',
      subtitleId: 'Merdeka! Raih Bonus +50% XP di semua kuis selama pekan Kemerdekaan.',
      xpMultiplier: 1.5,
      accentHex: '#C12B3E',
    };
  }

  if (month === 10 && day >= 1 && day <= 4) {
    return {
      id: 'batik-day',
      nameEn: 'National Batik Day (2 Oct)',
      nameId: 'Hari Batik Nasional (2 Okt)',
      subtitleEn: 'Celebrating Indonesian Batik heritage with +50% Bonus XP on every quiz!',
      subtitleId: 'Merayakan warisan Batik Indonesia dengan Bonus +50% XP di setiap kuis!',
      xpMultiplier: 1.5,
      accentHex: '#D4A446',
    };
  }

  return null;
}
