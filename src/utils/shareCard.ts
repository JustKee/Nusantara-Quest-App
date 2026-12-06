import { Language, QuizResult } from '../types';
import { getLevelInfo } from './storage';

interface ShareCardOptions {
  result: QuizResult;
  categoryLabel: string;
  totalBadges: number;
  maxBadges: number;
  language: Language;
}

/**
 * Renders a shareable Batik-themed 1080×1350 (4:5 portrait) PNG result card
 * using HTML5 Canvas and triggers a direct file download.
 */
export function downloadResultShareCard(opts: ShareCardOptions): void {
  const { result, categoryLabel, totalBadges, maxBadges, language } = opts;
  const width = 1080;
  const height = 1350;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const levelInfo = getLevelInfo(result.newXp);
  const rankTitle = language === 'id' ? levelInfo.titleId : levelInfo.title;
  const accuracy =
    result.totalQuestions > 0
      ? Math.round((result.score / result.totalQuestions) * 100)
      : 0;

  // Base Indigo background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#121E36');
  bg.addColorStop(0.5, '#0D1526');
  bg.addColorStop(1, '#191020');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle radial crimson/gold ambiance
  const glow = ctx.createRadialGradient(width / 2, 260, 40, width / 2, 260, 620);
  glow.addColorStop(0, 'rgba(155, 32, 48, 0.32)');
  glow.addColorStop(1, 'rgba(13, 21, 38, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Repeating subtle Kawung batik pattern
  ctx.save();
  ctx.strokeStyle = 'rgba(212, 164, 70, 0.08)';
  ctx.lineWidth = 1.5;
  const step = 96;
  for (let y = 0; y <= height + step; y += step) {
    for (let x = 0; x <= width + step; x += step) {
      ctx.beginPath();
      ctx.ellipse(x, y - 22, 12, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y + 22, 12, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x - 22, y, 20, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x + 22, y, 20, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Ornate double gold border frame
  ctx.strokeStyle = '#D4A446';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  ctx.strokeStyle = 'rgba(234, 199, 122, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(74, 74, width - 148, height - 148);

  // Corner diamonds
  const corners = [
    [74, 74],
    [width - 74, 74],
    [74, height - 74],
    [width - 74, height - 74],
  ];
  ctx.fillStyle = '#EAC77A';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Brand header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#EAC77A';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    language === 'id' ? 'KARTU HASIL KUIS BUDAYA' : 'CULTURAL QUIZ RESULT',
    width / 2,
    180
  );

  ctx.fillStyle = '#F5EFE0';
  ctx.font = '700 66px "Fraunces", Georgia, serif';
  ctx.fillText('Nusantara Quest', width / 2, 265);

  // Divider with gold diamond
  ctx.strokeStyle = 'rgba(212, 164, 70, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 315);
  ctx.lineTo(width / 2 - 28, 315);
  ctx.moveTo(width / 2 + 28, 315);
  ctx.lineTo(width - 220, 315);
  ctx.stroke();

  ctx.fillStyle = '#D4A446';
  ctx.beginPath();
  ctx.moveTo(width / 2, 303);
  ctx.lineTo(width / 2 + 12, 315);
  ctx.lineTo(width / 2, 327);
  ctx.lineTo(width / 2 - 12, 315);
  ctx.closePath();
  ctx.fill();

  // Category label
  ctx.fillStyle = '#C8BEAB';
  ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(categoryLabel, width / 2, 390);

  // Big crimson-and-gold score emblem
  ctx.save();
  const medalY = 560;
  const medalGrad = ctx.createRadialGradient(width / 2, medalY - 30, 20, width / 2, medalY, 155);
  medalGrad.addColorStop(0, '#A82435');
  medalGrad.addColorStop(1, '#4C111B');
  ctx.fillStyle = medalGrad;
  ctx.beginPath();
  ctx.arc(width / 2, medalY, 148, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#EAC77A';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.setLineDash([7, 9]);
  ctx.strokeStyle = 'rgba(234, 199, 122, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(width / 2, medalY, 130, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#F5EFE0';
  ctx.font = '700 104px "Fraunces", Georgia, serif';
  ctx.fillText(`${result.score}/${result.totalQuestions}`, width / 2, medalY + 26);

  ctx.fillStyle = '#EAC77A';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${accuracy}%`, width / 2, medalY + 76);
  ctx.restore();

  // Stats grid (2x2)
  const stats = [
    {
      label: language === 'id' ? 'XP DIRAIH' : 'XP EARNED',
      value: `+${result.totalXpEarned}`,
    },
    {
      label: language === 'id' ? 'KOIN DIRAIH' : 'KOIN EARNED',
      value: `+${result.koinEarned}`,
    },
    {
      label: language === 'id' ? 'KOMBO TERBAIK' : 'BEST STREAK',
      value: `${result.bestSessionStreak}x`,
    },
    {
      label: language === 'id' ? 'LENCANA' : 'BADGES',
      value: `${totalBadges}/${maxBadges}`,
    },
  ];

  const boxW = 390;
  const boxH = 128;
  const startX = (width - boxW * 2 - 36) / 2;
  const startY = 770;

  stats.forEach((s, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = startX + col * (boxW + 36);
    const by = startY + row * (boxH + 28);

    ctx.fillStyle = 'rgba(20, 32, 56, 0.92)';
    ctx.strokeStyle = 'rgba(212, 164, 70, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F5EFE0';
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(s.value, bx + boxW / 2, by + 64);

    ctx.fillStyle = '#C8BEAB';
    ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(s.label, bx + boxW / 2, by + 100);
  });

  // Player Level Pill-less Banner
  ctx.fillStyle = '#EAC77A';
  ctx.font = '700 36px "Fraunces", Georgia, serif';
  ctx.fillText(`Level ${levelInfo.level} · ${rankTitle}`, width / 2, 1125);

  ctx.fillStyle = '#C8BEAB';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${result.newXp.toLocaleString()} total XP`,
    width / 2,
    1168
  );

  // Date footer
  const dateLabel = new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  ctx.fillStyle = '#978E7D';
  ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(dateLabel, width / 2, 1240);

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `nusantara-quest-${result.score}-${result.totalQuestions}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
