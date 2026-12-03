/**
 * Phase 13 Share Card Generator sized for Instagram & TikTok Stories (1080 × 1920, 9:16).
 * Pure spec builder + HTML5 Canvas PNG exporter.
 */

export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

export const SHARE_TEMPLATES = Object.freeze([
  { id: 'streak', labelThai: 'การ์ดสตรีคต่อเนื่อง 🔥' },
  { id: 'achievement', labelThai: 'การ์ดความสำเร็จ HSK 🏆' }
]);

export function buildShareCardSpec({
  template = 'streak',
  displayName = 'ผู้เรียนสายลุย',
  streakDays = 0,
  totalXp = 0,
  completedLessons = 0,
  hskLevel = 1,
  tierNameThai = 'ลีกทองแดง'
}) {
  const isStreak = template !== 'achievement';
  return {
    width: STORY_WIDTH,
    height: STORY_HEIGHT,
    aspectRatio: '9:16',
    template: isStreak ? 'streak' : 'achievement',
    displayName: String(displayName || 'ผู้เรียนสายลุย'),
    headline: isStreak ? `${streakDays} วันติดแล้ว!` : `พิชิต ${hskLevel === 7 ? 'HSK 7-9' : `HSK ${hskLevel}`}`,
    subheadline: isStreak
      ? 'ฝึกภาษาจีนทุกวันแบบไม่มีหลุด'
      : `ผ่านแล้ว ${completedLessons} บทเรียน · ${tierNameThai}`,
    badgeEmoji: isStreak ? '🔥' : '🏆',
    stats: [
      { label: 'XP ทบทวนแม่นยำ', value: `${totalXp} XP` },
      { label: 'สตรีคต่อเนื่อง', value: `${streakDays} วัน` },
      { label: 'บทเรียนที่ผ่าน', value: `${completedLessons} บท` }
    ],
    footerTag: 'HSK ไทย · เรียนจีนตั้งแต่ศูนย์ถึง HSK 9'
  };
}

/**
 * Renders a 1080×1920 Instagram/TikTok Story PNG onto a Canvas element and returns a data URL.
 */
export function renderShareCardToCanvas(canvas, spec) {
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, spec.width, spec.height);
  grad.addColorStop(0, '#0b0e14');
  grad.addColorStop(0.5, '#131d2e');
  grad.addColorStop(1, '#0d2626');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, spec.width, spec.height);

  // Decorative tone-color ribbon across top
  const toneColors = ['#ff6b6b', '#fbbf24', '#34d399', '#60a5fa'];
  const segW = spec.width / toneColors.length;
  toneColors.forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.fillRect(idx * segW, 0, segW, 20);
  });

  // Soft glow circle
  const glow = ctx.createRadialGradient(540, 560, 40, 540, 560, 380);
  glow.addColorStop(0, 'rgba(94, 234, 212, 0.28)');
  glow.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(100, 120, 880, 880);

  // App header pill
  ctx.fillStyle = 'rgba(94, 234, 212, 0.16)';
  ctx.fillRect(310, 160, 460, 74);
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 34px "Noto Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('中  HSK ไทย', 540, 210);

  // Big Emoji Badge
  ctx.font = '180px sans-serif';
  ctx.fillText(spec.badgeEmoji, 540, 520);

  // Headline
  ctx.fillStyle = '#f3f6fc';
  ctx.font = 'bold 92px "Noto Sans Thai", sans-serif';
  ctx.fillText(spec.headline, 540, 690);

  // Subheadline
  ctx.fillStyle = '#a8b3c7';
  ctx.font = '44px "Noto Sans Thai", sans-serif';
  ctx.fillText(spec.subheadline, 540, 780);

  // Display name alias
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 46px "Noto Sans Thai", sans-serif';
  ctx.fillText(`@${spec.displayName}`, 540, 880);

  // Stats cards
  spec.stats.forEach((st, idx) => {
    const y = 980 + idx * 200;
    ctx.fillStyle = 'rgba(27, 34, 48, 0.92)';
    ctx.fillRect(120, y, 840, 160);
    ctx.strokeStyle = '#232c3d';
    ctx.lineWidth = 3;
    ctx.strokeRect(120, y, 840, 160);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#a8b3c7';
    ctx.font = '36px "Noto Sans Thai", sans-serif';
    ctx.fillText(st.label, 170, y + 95);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f3f6fc';
    ctx.font = 'bold 54px "Noto Sans Thai", sans-serif';
    ctx.fillText(st.value, 910, y + 102);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b98b1';
  ctx.font = '32px "Noto Sans Thai", sans-serif';
  ctx.fillText(spec.footerTag, 540, 1780);

  return canvas.toDataURL('image/png');
}
