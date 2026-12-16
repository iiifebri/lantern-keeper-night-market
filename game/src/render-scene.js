// Draws one panel of a barge scene from scene data. Both panels run this
// exact code; the only difference is which side's variant values the active
// differences supply, so the pair can never drift apart by accident.
import {
  PANEL_RADIUS, LANTERN_SLOTS, FLAG_X, SHELF_X, SHELF_A_BASE, SHELF_B_BASE,
  COUNTER_X, COUNTER_BASE, CHARM_X, CHARM_Y, MOON, HERO_LEFT, HERO_RIGHT, SIGN_POS,
} from './constants.js';
import {
  drawRoundedRect, drawLantern, drawPennant, drawJar, drawSpiceJar, drawBottle,
  drawTeapot, drawCupStack, drawMask, drawDrum, drawKite, drawCharmStand,
  drawCrate, drawBasket, drawBarrel, drawPlant, drawBooks, drawCharmDisc,
  drawCat, drawSignBoard, drawUmbrella, drawReflection, drawMoon,
  drawLanternStack, drawScale, drawSacks, drawTeaTable, drawBigKite,
  drawFishString, drawFestivalDrum, drawMaskPole,
} from './motifs.js';

// Variant lookup: difference data overrides one field per side; an "also"
// entry pins a supporting field to the same value on both panels.
export function variantReader(differences, side) {
  const overrides = new Map();
  for (const diff of differences) {
    if (diff.also) {
      for (const [key, value] of Object.entries(diff.also)) overrides.set(key, value);
    }
    overrides.set(diff.key, side === 'right' ? diff.right : diff.left);
  }
  return (key, fallback) => (overrides.has(key) ? overrides.get(key) : fallback);
}

function seededStars(seed) {
  let state = seed * 2654435761 % 4294967296;
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 14; i++) {
    stars.push({ x: 16 + next() * 572, y: 12 + next() * 108, r: 2 + next() });
  }
  return stars;
}

export function drawScaffold(ctx, scene, read, nowMs, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, '#16204d');
  sky.addColorStop(1, '#1d3a5f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 604, 544);
  ctx.fillStyle = '#dfe8ff';
  for (const star of seededStars(seed)) {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawMoon(ctx, MOON.x, MOON.y, MOON.r * read('moon.scale', 1));
  const glowAlpha = 0.28 + 0.05 * Math.sin((nowMs / 1000) * Math.PI);
  drawLanternString(ctx, scene, read, glowAlpha);
  const wall = ctx.createLinearGradient(0, 190, 0, 472);
  wall.addColorStop(0, '#2b2148');
  wall.addColorStop(1, '#1d1738');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 190, 604, 282);
  drawAwning(ctx, scene);
  if (scene.extras.umbrella) drawUmbrella(ctx, 196, 118);
  drawSignBoard(ctx, SIGN_POS.x, SIGN_POS.y, read('sign.text', scene.sign));
  if (scene.extras.flankLanterns) {
    drawLantern(ctx, 196, 118, '#f2b544', 'plain', glowAlpha, 0.8);
    drawLantern(ctx, 408, 118, '#e97fb0', 'plain', glowAlpha, 0.8);
  }
  drawFlags(ctx, scene, read);
  return glowAlpha;
}

function drawLanternString(ctx, scene, read, glowAlpha) {
  const points = LANTERN_SLOTS.map((slot, i) => ({
    x: slot.x + read(`lantern${i}.dx`, 0),
    y: slot.y,
    color: read(`lantern${i}.color`, scene.lanternCycle[i % scene.lanternCycle.length]),
    pattern: read(`lantern${i}.pattern`, 'plain'),
  }));
  ctx.beginPath();
  ctx.moveTo(-6, 66);
  let prev = { x: -6, y: 66 };
  for (const point of points) {
    ctx.quadraticCurveTo((prev.x + point.x) / 2, Math.max(prev.y, point.y) - 16, point.x, point.y - 36);
    prev = point;
  }
  ctx.quadraticCurveTo(604, 40, 610, 66);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#101736';
  ctx.stroke();
  for (const point of points) {
    drawLantern(ctx, point.x, point.y, point.color, point.pattern, glowAlpha, 1);
  }
}

function drawAwning(ctx, scene) {
  const stripes = 14;
  const stripeW = 604 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = scene.awning[i % scene.awning.length];
    ctx.beginPath();
    ctx.moveTo(i * stripeW - 6, 182);
    ctx.lineTo(i * stripeW + 10, 128);
    ctx.lineTo((i + 1) * stripeW + 10, 128);
    ctx.lineTo((i + 1) * stripeW - 6, 182);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(i * stripeW + stripeW / 2 - 6, 182, stripeW / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#101736';
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(604, 128);
  ctx.stroke();
}

function drawFlags(ctx, scene, read) {
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(604, 150);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#101736';
  ctx.stroke();
  FLAG_X.forEach((x, i) => {
    if (!read(`flag${i}.present`, true)) return;
    const fallbackPattern = scene.flagPattern === 'stripe-even'
      ? (i % 2 === 0 ? 'stripe' : 'plain')
      : scene.flagPattern;
    drawPennant(
      ctx, x, 150,
      read(`flag${i}.color`, scene.flagColors[i % scene.flagColors.length]),
      read(`flag${i}.pattern`, fallbackPattern),
    );
  });
}

function drawShelfMotif(ctx, kind, x, base, color, variant) {
  if (kind === 'jar') drawJar(ctx, x, base, color, 1);
  else if (kind === 'spiceJar') drawSpiceJar(ctx, x, base, color);
  else if (kind === 'bottle') drawBottle(ctx, x, base, color);
  else if (kind === 'teapot') drawTeapot(ctx, x, base, color, variant.flip);
  else if (kind === 'cupStack') drawCupStack(ctx, x, base, color, variant.count);
  else if (kind === 'mask') drawMask(ctx, x, base, color, variant.variant, 1);
  else if (kind === 'drum') drawDrum(ctx, x, base, color, variant.pattern, 1);
  else if (kind === 'kite') drawKite(ctx, x, base, color, 1);
  else if (kind === 'charmStand') drawCharmStand(ctx, x, base, variant.glyph, color);
}

function drawShelfRow(ctx, scene, read, rowName, row, base) {
  ctx.fillStyle = 'rgba(255,217,138,0.08)';
  ctx.fillRect(14, base - 96, 576, 96);
  SHELF_X.forEach((x, i) => {
    if (!read(`${rowName}${i}.present`, true)) return;
    const kind = row.kinds[i % row.kinds.length];
    const shift = row.colorShift || 0;
    const color = read(`${rowName}${i}.color`, row.colors[(i + shift) % row.colors.length]);
    drawShelfMotif(ctx, kind, x, base, color, {
      pattern: read(`${rowName}${i}.pattern`, kind === 'drum' ? 'zigzag' : 'plain'),
      count: read(`${rowName}${i}.count`, kind === 'cupStack' ? 3 : 1),
      glyph: read(`${rowName}${i}.glyph`, ['star', 'moon', 'fish', 'flower'][i % 4]),
      flip: read(`${rowName}${i}.flip`, i % 2 === 1),
      variant: read(`${rowName}${i}.variant`, i % 2 === 1 ? 'feather' : 'horn'),
    });
  });
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(10, base, 584, 12);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#101736';
  ctx.strokeRect(10, base, 584, 12);
}

function drawCounterMotif(ctx, scene, read, i) {
  const x = COUNTER_X[i];
  const kind = scene.counter.kinds[i % scene.counter.kinds.length];
  const color = read(`counter${i}.color`, scene.counter.colors[i % scene.counter.colors.length]);
  const count = read(`counter${i}.count`, kind === 'barrel' ? 2 : 1);
  const pattern = read(`counter${i}.pattern`, 'plain');
  const scale = read(`counter${i}.scale`, 1);
  if (kind === 'crate') drawCrate(ctx, x, COUNTER_BASE, count, 1);
  else if (kind === 'basket') drawBasket(ctx, x, COUNTER_BASE, color, count);
  else if (kind === 'barrel') drawBarrel(ctx, x, COUNTER_BASE, color, count);
  else if (kind === 'plant') drawPlant(ctx, x, COUNTER_BASE, color, pattern);
  else if (kind === 'books') drawBooks(ctx, x, COUNTER_BASE);
  else if (kind === 'drum') drawDrum(ctx, x, COUNTER_BASE, color, 'zigzag', 1.35);
  else if (kind === 'maskStand') {
    ctx.beginPath();
    ctx.moveTo(x, COUNTER_BASE);
    ctx.lineTo(x, COUNTER_BASE - 40 * scale);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#5a3a26';
    ctx.stroke();
    drawMask(ctx, x, COUNTER_BASE - 34 * scale, color, i % 2 ? 'horn' : 'feather', 1.05 * scale);
  }
}

function drawHero(ctx, scene, read, which, glowAlpha) {
  const pos = which === 'heroLeft' ? HERO_LEFT : HERO_RIGHT;
  const kind = scene[which];
  const dx = read(`${which}.dx`, 0);
  const x = pos.x + dx;
  if (kind === 'lanternStack') drawLanternStack(ctx, x, pos.y, glowAlpha);
  else if (kind === 'scale') drawScale(ctx, x, pos.y, read(`${which}.panDy`, 0));
  else if (kind === 'sacks') drawSacks(ctx, x, pos.y);
  else if (kind === 'teaTable') drawTeaTable(ctx, x, pos.y);
  else if (kind === 'bigKite') drawBigKite(ctx, x, pos.y - 10);
  else if (kind === 'fishString') drawFishString(ctx, x, pos.y - 34, read(`${which}.count`, 5));
  else if (kind === 'festivalDrum') drawFestivalDrum(ctx, x, pos.y, read(`${which}.count`, 2));
  else if (kind === 'maskPole') drawMaskPole(ctx, x, pos.y - 16);
  else if (kind === 'catSleep') {
    drawCrate(ctx, x, pos.y + 52, 0, 1.2);
    drawCat(ctx, x, pos.y - 6, 'sleep', false);
  } else if (kind === 'catSit') drawCat(ctx, x, pos.y, 'sit', dx !== 0);
}

export function drawReflections(ctx, scene, read, nowMs) {
  LANTERN_SLOTS.forEach((slot, i) => {
    if (!read(`refl${i}.present`, true)) return;
    const color = read(`refl${i}.color`, scene.lanternCycle[i % scene.lanternCycle.length]);
    drawReflection(ctx, slot.x, 508, color, read(`refl${i}.scale`, 1), nowMs / 600);
  });
}

function drawHullAndWater(ctx, scene, read, nowMs) {
  ctx.fillStyle = '#5a3a26';
  ctx.fillRect(0, 472, 604, 30);
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  for (let x = 30; x < 604; x += 58) {
    ctx.beginPath();
    ctx.moveTo(x, 472);
    ctx.lineTo(x - 12, 502);
    ctx.stroke();
  }
  const water = ctx.createLinearGradient(0, 500, 0, 544);
  water.addColorStop(0, '#0e2a3f');
  water.addColorStop(1, '#081c2c');
  ctx.fillStyle = water;
  ctx.fillRect(0, 500, 604, 44);
  drawReflections(ctx, scene, read, nowMs);
  if (scene.extras.pier) {
    ctx.strokeStyle = '#a9713d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(40, 404);
    ctx.quadraticCurveTo(302, 428, 564, 404);
    ctx.stroke();
    for (const x of [40, 220, 384, 564]) {
      ctx.fillStyle = '#4a2f1c';
      ctx.fillRect(x - 8, 384, 16, 160);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#101736';
      ctx.strokeRect(x - 8, 384, 16, 160);
    }
  }
}

function drawCharms(ctx, scene, read) {
  CHARM_X.forEach((x, i) => {
    const dy = read(`charm${i}.dy`, 0);
    ctx.beginPath();
    ctx.moveTo(x, 196);
    ctx.lineTo(x, CHARM_Y + dy - 15);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#dfe8ff';
    ctx.stroke();
    if (!read(`charm${i}.present`, true)) return;
    const glyph = read(`charm${i}.glyph`, scene.charmGlyphs[i % scene.charmGlyphs.length]);
    drawCharmDisc(ctx, x, CHARM_Y + dy, glyph, '#f2b544');
  });
}

// Full panel: scaffold, shelves, counter, heroes, charms, gold frame.
// shakeX shifts the scene inside the frame for the mistake shake.
export function drawScenePanel(ctx, scene, side, differences, panel, nowMs, seed, shakeX) {
  const read = variantReader(differences, side);
  ctx.save();
  drawRoundedRect(ctx, panel.x, panel.y, panel.w, panel.h, PANEL_RADIUS);
  ctx.clip();
  ctx.translate(panel.x + (shakeX || 0), panel.y);
  const glowAlpha = drawScaffold(ctx, scene, read, nowMs, seed);
  drawShelfRow(ctx, scene, read, 'shelfA', scene.shelfA, SHELF_A_BASE);
  drawShelfRow(ctx, scene, read, 'shelfB', scene.shelfB, SHELF_B_BASE);
  ctx.fillStyle = scene.accent;
  ctx.fillRect(0, 440, 604, 32);
  ctx.strokeStyle = 'rgba(16,23,54,0.6)';
  ctx.lineWidth = 3;
  for (let x = 52; x < 604; x += 104) {
    ctx.beginPath();
    ctx.moveTo(x, 440);
    ctx.lineTo(x, 472);
    ctx.stroke();
  }
  drawHullAndWater(ctx, scene, read, nowMs);
  COUNTER_X.forEach((_, i) => drawCounterMotif(ctx, scene, read, i));
  drawHero(ctx, scene, read, 'heroLeft', glowAlpha);
  drawHero(ctx, scene, read, 'heroRight', glowAlpha);
  // A counter difference must stay visible even where a hero overlaps it.
  COUNTER_X.forEach((_, i) => {
    if (differences.some((diff) => diff.key.startsWith(`counter${i}.`))) {
      drawCounterMotif(ctx, scene, read, i);
    }
  });
  drawCharms(ctx, scene, read);
  ctx.restore();
  drawRoundedRect(ctx, panel.x + 2, panel.y + 2, panel.w - 4, panel.h - 4, PANEL_RADIUS);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#f2b544';
  ctx.stroke();
  drawRoundedRect(ctx, panel.x + 6, panel.y + 6, panel.w - 12, panel.h - 12, PANEL_RADIUS - 4);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0b1026';
  ctx.stroke();
}
