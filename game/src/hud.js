// HUD bar, remaining counter pill, timer bar, footer help and progress
// pips. Sizes follow the design contract so every value reads at 768 wide.
import { HUD, FOOTER, FONT, SCORE_RULES, multiplierForStreak } from './constants.js';
import { remainingCount } from './differences.js';
import { drawRoundedRect } from './motifs.js';
import { drawPillButton } from './feedback.js';

export const HINT_BUTTON = { x: 1108, y: 48, w: 148, h: 40 };

export function formatTimer(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(whole / 60);
  const secs = String(whole % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function drawRemainingCounter(ctx, app) {
  drawRoundedRect(ctx, 572, 18, 196, 60, 30);
  ctx.fillStyle = '#b3392e';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#101736';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 44px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${remainingCount(app)} LEFT`, 670, 63);
}

export function drawTimerBar(ctx, app) {
  const warning = app.timer < SCORE_RULES.timerWarningSeconds;
  const flashing = app.nowMs < app.timerFlashUntil;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#aab4e8';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('TIME', 790, 26);
  ctx.save();
  if (warning && !app.frozenShot) {
    const scale = 1.04 + 0.04 * Math.sin((app.nowMs / 1000) * Math.PI * 4);
    ctx.translate(790, 58);
    ctx.scale(scale, scale);
    ctx.translate(-790, -58);
  } else if (warning && app.frozenShot) {
    ctx.translate(790, 58);
    ctx.scale(1.08, 1.08);
    ctx.translate(-790, -58);
  }
  ctx.fillStyle = warning || flashing ? '#e5484d' : '#ffffff';
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText(formatTimer(app.timer), 790, 60);
  ctx.restore();
  drawRoundedRect(ctx, 790, 66, 150, 12, 6);
  ctx.fillStyle = '#2a3468';
  ctx.fill();
  const fraction = Math.max(0, Math.min(1, app.timer / app.timerTotal));
  if (fraction > 0) {
    drawRoundedRect(ctx, 790, 66, Math.max(12, 150 * fraction), 12, 6);
    ctx.fillStyle = warning ? '#e5484d' : '#57d9a3';
    ctx.fill();
  }
}

export function drawHud(ctx, app, registerButton) {
  ctx.fillStyle = HUD.fill;
  ctx.fillRect(HUD.x, HUD.y, HUD.w, HUD.h);
  ctx.fillStyle = HUD.rule;
  ctx.fillRect(0, HUD.h - 3, HUD.w, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('LANTERN KEEPER', 24, 40);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Night Market', 24, 68);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText(`LEVEL ${app.levelIndex + 1}/6`, 330, 40);
  ctx.fillStyle = '#aab4e8';
  ctx.font = `22px ${FONT}`;
  ctx.fillText(app.scene.name, 330, 68);
  drawRemainingCounter(ctx, app);
  drawTimerBar(ctx, app);
  ctx.fillStyle = '#aab4e8';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('SCORE', 950, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 32px ${FONT}`;
  ctx.fillText(app.score.toLocaleString('en-US'), 950, 62);
  ctx.fillStyle = '#ffb020';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`STREAK x${multiplierForStreak(app.streak)}`, 1108, 40);
  const hintEnabled = app.hintsLeft > 0 && app.hintCooldownMs <= 0;
  drawPillButton(ctx, HINT_BUTTON, `HINT (${app.hintsLeft})`, hintEnabled);
  if (app.hintCooldownMs > 0) {
    ctx.save();
    drawRoundedRect(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 20);
    ctx.clip();
    const fraction = app.hintCooldownMs / SCORE_RULES.hintCooldownMs;
    ctx.fillStyle = 'rgba(20,27,61,0.55)';
    ctx.fillRect(HINT_BUTTON.x, HINT_BUTTON.y + HINT_BUTTON.h * (1 - fraction), HINT_BUTTON.w, HINT_BUTTON.h * fraction);
    ctx.restore();
  }
  registerButton({ ...HINT_BUTTON, action: 'hint' });
}

export function drawFooter(ctx, app, registerButton) {
  ctx.fillStyle = '#aab4e8';
  ctx.font = `20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Click a difference on either picture - H hint - P pause - R restart', 500, 708);
  const total = app.differences.length;
  const startX = 640 - ((total - 1) * 30) / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(startX + i * 30, 674, 9, 0, Math.PI * 2);
    if (i < app.found.size) {
      ctx.fillStyle = '#57d9a3';
      ctx.fill();
    } else {
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#3a4166';
      ctx.stroke();
    }
  }
  const buttons = [
    { x: 904, w: 104, label: 'RESTART', action: 'restart' },
    { x: 1020, w: 104, label: 'II PAUSE', action: 'pause' },
    { x: 1136, w: 128, label: app.muted ? 'M SOUND OFF' : 'M SOUND ON', action: 'sound' },
  ];
  ctx.font = `bold 18px ${FONT}`;
  for (const button of buttons) {
    const w = button.w;
    drawRoundedRect(ctx, button.x, 680, w, 32, 16);
    ctx.fillStyle = '#1d2748';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3a4166';
    ctx.stroke();
    ctx.fillStyle = '#dfe8ff';
    ctx.textAlign = 'center';
    ctx.fillText(button.label, button.x + w / 2, 702);
    registerButton({ x: button.x, y: 680, w, h: 32, action: button.action });
  }
}
