// In-frame feedback: found rings on both panels, spark bursts, score pops,
// the red mistake X with panel shake, the cyan hint pulse, crosshair.
import { PANEL_LEFT, PANEL_RIGHT, RING_STYLE, HINT_STYLE, MISTAKE_STYLE, FONT } from './constants.js';
import { drawRoundedRect } from './motifs.js';

const PANELS = [PANEL_LEFT, PANEL_RIGHT];

export function spawnScorePop(app, side, localX, localY, text) {
  const panel = side === 'right' ? PANEL_RIGHT : PANEL_LEFT;
  app.fx.pops.push({
    x: panel.x + localX, y: panel.y + localY, text,
    born: app.nowMs, frozen: false,
  });
}

export function spawnSparks(app, diff) {
  for (const panel of PANELS) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + diff.cx * 0.01;
      app.fx.sparks.push({
        x: panel.x + diff.cx, y: panel.y + diff.cy,
        vx: Math.cos(angle) * 0.09, vy: Math.sin(angle) * 0.09 - 0.03,
        r: 3 + (i % 3), born: app.nowMs, until: app.nowMs + 450,
      });
    }
  }
}

export function shakeOffsetFor(app, side) {
  const shake = app.fx.shake;
  if (!shake || shake.side !== side || app.nowMs > shake.until) return 0;
  const left = (shake.until - app.nowMs) / MISTAKE_STYLE.shakeMs;
  return Math.sin(app.nowMs * 0.09) * MISTAKE_STYLE.shakePx * left;
}

export function updateFeedback(app) {
  app.fx.sparks = app.fx.sparks.filter((spark) => app.nowMs <= spark.until);
  app.fx.pops = app.fx.pops.filter((pop) => pop.frozen || app.nowMs - pop.born <= 800);
  if (app.fx.mistake && app.nowMs > app.fx.mistake.until) app.fx.mistake = null;
  if (app.fx.hint && app.nowMs > app.fx.hint.until) app.fx.hint = null;
  if (app.fx.pulse && app.nowMs > app.fx.pulse.until) app.fx.pulse = null;
}

export function drawFoundRings(ctx, app) {
  for (const diff of app.differences) {
    if (!app.found.has(diff.id)) continue;
    const age = app.nowMs - (app.foundAt.get(diff.id) ?? -10000);
    const pop = age < RING_STYLE.popMs ? 1.6 - 0.6 * (age / RING_STYLE.popMs) : 1;
    const pulse = app.fx.pulse && app.fx.pulse.diff.id === diff.id ? 1.12 : 1;
    for (const panel of PANELS) {
      const x = panel.x + diff.cx;
      const y = panel.y + diff.cy;
      const r = diff.r * pop * pulse;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.lineWidth = RING_STYLE.glowWidth;
      ctx.strokeStyle = RING_STYLE.glow;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.lineWidth = RING_STYLE.width;
      ctx.strokeStyle = RING_STYLE.stroke;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(4, r - 6), 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = RING_STYLE.inner;
      ctx.stroke();
    }
  }
}

export function drawHintPulse(ctx, app) {
  const hint = app.fx.hint;
  if (!hint) return;
  const alpha = hint.alpha !== null
    ? hint.alpha
    : 0.675 + 0.325 * Math.sin((app.nowMs / 1000) * Math.PI * 4);
  ctx.save();
  ctx.globalAlpha = Math.max(0.35, Math.min(1, alpha));
  ctx.setLineDash(HINT_STYLE.dash);
  ctx.lineWidth = HINT_STYLE.width;
  ctx.strokeStyle = HINT_STYLE.stroke;
  for (const panel of PANELS) {
    ctx.beginPath();
    ctx.arc(panel.x + hint.diff.cx, panel.y + hint.diff.cy, hint.diff.r + HINT_STYLE.grow, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawMistakeMark(ctx, app) {
  const mistake = app.fx.mistake;
  if (!mistake) return;
  const panel = mistake.side === 'right' ? PANEL_RIGHT : PANEL_LEFT;
  const x = panel.x + mistake.x;
  const y = panel.y + mistake.y;
  const arm = MISTAKE_STYLE.arm;
  ctx.lineWidth = MISTAKE_STYLE.width;
  ctx.strokeStyle = MISTAKE_STYLE.stroke;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - arm, y - arm);
  ctx.lineTo(x + arm, y + arm);
  ctx.moveTo(x + arm, y - arm);
  ctx.lineTo(x - arm, y + arm);
  ctx.stroke();
}

export function drawScorePops(ctx, app) {
  ctx.font = `bold 28px ${FONT}`;
  ctx.textAlign = 'center';
  for (const pop of app.fx.pops) {
    const age = pop.frozen ? 400 : app.nowMs - pop.born;
    const rise = (age / 800) * 44;
    ctx.save();
    ctx.globalAlpha = pop.frozen ? 1 : Math.max(0, 1 - age / 800);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#141b3d';
    ctx.strokeText(pop.text, pop.x, pop.y - rise);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(pop.text, pop.x, pop.y - rise);
    ctx.restore();
  }
}

export function drawSparks(ctx, app) {
  ctx.fillStyle = '#ffd98a';
  for (const spark of app.fx.sparks) {
    const age = app.nowMs - spark.born;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 450);
    ctx.beginPath();
    ctx.arc(spark.x + spark.vx * age, spark.y + spark.vy * age, spark.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawCrosshair(ctx, app) {
  if (!app.crosshair.visible || app.screen !== 'playing') return;
  const panel = app.crosshair.side === 'right' ? PANEL_RIGHT : PANEL_LEFT;
  const x = panel.x + app.crosshair.x;
  const y = panel.y + app.crosshair.y;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

// Shared pill button used by HUD, overlays and menus.
export function drawPillButton(ctx, rect, label, enabled) {
  drawRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, rect.h / 2);
  ctx.fillStyle = enabled ? '#f2b544' : '#3a4166';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#101736';
  ctx.stroke();
  ctx.fillStyle = enabled ? '#141b3d' : '#8a90b8';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}
