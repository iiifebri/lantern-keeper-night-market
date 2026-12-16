// Canvas drawing primitives for the night market: lanterns, jars, masks,
// cats and the rest of the stall furniture. Flat shapes, one ink outline,
// no images. Every primitive takes a variant so difference data can mutate
// color, pattern, count, presence, offset, scale or glyph.
import { INK, FONT } from './constants.js';

export function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function shape(ctx, fill, drawPath) {
  ctx.beginPath();
  drawPath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
}

function rect(ctx, x, y, w, h, fill) {
  shape(ctx, fill, () => ctx.rect(x, y, w, h));
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width || 3;
  ctx.strokeStyle = color || INK;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function drawLantern(ctx, x, y, color, pattern, glowAlpha, scale) {
  const s = scale || 1;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 52 * s);
  glow.addColorStop(0, `rgba(255,190,90,${glowAlpha})`);
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 52 * s, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, x, y, 23 * s, 28 * s, color);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, 23 * s, 28 * s, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(16,23,54,0.45)';
  ctx.lineWidth = 2;
  for (const dx of [-14, -7, 0, 7, 14]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y, 7 * s, 28 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (pattern === 'stripe') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 24 * s, y - 7 * s, 48 * s, 14 * s);
  }
  if (pattern === 'dots') {
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-11, -12], [10, -14], [0, 2], [-12, 13], [12, 12]]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  rect(ctx, x - 11 * s, y - 34 * s, 22 * s, 8 * s, '#5a3a26');
  rect(ctx, x - 11 * s, y + 26 * s, 22 * s, 7 * s, '#5a3a26');
  line(ctx, x, y + 33 * s, x, y + 44 * s, '#f2b544', 3);
  ellipse(ctx, x, y + 47 * s, 4 * s, 6 * s, '#f2b544');
}

export function drawPennant(ctx, x, y, color, pattern) {
  shape(ctx, color, () => {
    ctx.moveTo(x - 20, y);
    ctx.lineTo(x + 20, y);
    ctx.lineTo(x, y + 34);
    ctx.closePath();
  });
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x + 20, y);
  ctx.lineTo(x, y + 34);
  ctx.closePath();
  ctx.clip();
  if (pattern === 'stripe') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(x - 20, y + 8, 40, 7);
  } else if (pattern === 'dot') {
    ctx.fillStyle = '#b3392e';
    ctx.beginPath();
    ctx.arc(x, y + 13, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (pattern === 'zigzag') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 16);
    ctx.lineTo(x - 9, y + 8);
    ctx.lineTo(x, y + 16);
    ctx.lineTo(x + 9, y + 8);
    ctx.lineTo(x + 18, y + 16);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGlyph(ctx, glyph, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (glyph === 'star') {
    drawStarShape(ctx, 0, 0, size, size * 0.45, color);
  } else if (glyph === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, size, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(size * 0.55, 0, size * 0.8, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();
  } else if (glyph === 'fish') {
    ctx.beginPath();
    ctx.ellipse(-size * 0.2, 0, size * 0.85, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 0);
    ctx.lineTo(size * 1.15, -size * 0.55);
    ctx.lineTo(size * 1.15, size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-size * 0.55, -size * 0.12, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * size * 0.62, Math.sin(a) * size * 0.62, size * 0.45, size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2b544';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawStarShape(ctx, x, y, outer, inner, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function drawCharmDisc(ctx, x, y, glyph, discColor) {
  ellipse(ctx, x, y, 15, 15, discColor || '#f2b544');
  drawGlyph(ctx, glyph, x, y, 8, '#5e1f2c');
}

export function drawJar(ctx, x, base, color, s) {
  const k = s || 1;
  shape(ctx, '#dfe8ff', () => {
    ctx.moveTo(x - 17 * k, base);
    ctx.lineTo(x - 20 * k, base - 44 * k);
    ctx.quadraticCurveTo(x - 20 * k, base - 58 * k, x - 10 * k, base - 60 * k);
    ctx.lineTo(x + 10 * k, base - 60 * k);
    ctx.quadraticCurveTo(x + 20 * k, base - 58 * k, x + 20 * k, base - 44 * k);
    ctx.lineTo(x + 17 * k, base);
    ctx.closePath();
  });
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 20 * k, base - 60 * k, 40 * k, 60 * k);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(x - 20 * k, base - 42 * k, 40 * k, 30 * k);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x - 14 * k, base - 56 * k, 6 * k, 50 * k);
  ctx.restore();
  rect(ctx, x - 13 * k, base - 68 * k, 26 * k, 9 * k, '#5a3a26');
  ellipse(ctx, x, base - 27 * k, 8 * k, 8 * k, '#f5ead0');
}

export function drawSpiceJar(ctx, x, base, color) {
  drawJar(ctx, x, base, color, 1);
  shape(ctx, color, () => {
    ctx.moveTo(x - 15, base - 66);
    ctx.quadraticCurveTo(x, base - 92, x + 15, base - 66);
    ctx.closePath();
  });
}

export function drawBottle(ctx, x, base, color) {
  shape(ctx, color, () => {
    ctx.moveTo(x - 14, base);
    ctx.lineTo(x - 14, base - 34);
    ctx.quadraticCurveTo(x - 14, base - 46, x - 5, base - 50);
    ctx.lineTo(x - 5, base - 62);
    ctx.lineTo(x + 5, base - 62);
    ctx.lineTo(x + 5, base - 50);
    ctx.quadraticCurveTo(x + 14, base - 46, x + 14, base - 34);
    ctx.lineTo(x + 14, base);
    ctx.closePath();
  });
  rect(ctx, x - 11, base - 32, 22, 18, '#f5ead0');
  rect(ctx, x - 6, base - 68, 12, 7, '#5a3a26');
}

export function drawTeapot(ctx, x, base, color, flip) {
  const dir = flip ? -1 : 1;
  ellipse(ctx, x, base - 24, 24, 22, color);
  shape(ctx, color, () => {
    ctx.moveTo(x + dir * 18, base - 34);
    ctx.lineTo(x + dir * 36, base - 48);
    ctx.lineTo(x + dir * 38, base - 40);
    ctx.lineTo(x + dir * 22, base - 22);
    ctx.closePath();
  });
  ctx.beginPath();
  ctx.arc(x - dir * 27, base - 26, 11, Math.PI * 0.6, Math.PI * 1.7, dir < 0);
  ctx.lineWidth = 5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - dir * 27, base - 26, 11, Math.PI * 0.6, Math.PI * 1.7, dir < 0);
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  rect(ctx, x - 10, base - 50, 20, 7, '#5a3a26');
  ellipse(ctx, x, base - 54, 5, 5, '#f2b544');
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(x - 6, base - 26, 4, 0, Math.PI * 2);
  ctx.arc(x + 7, base - 18, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCupStack(ctx, x, base, bandColor, count) {
  for (let i = 0; i < count; i++) {
    const y = base - i * 16;
    shape(ctx, '#f5ead0', () => {
      ctx.moveTo(x - 17, y - 15);
      ctx.lineTo(x + 17, y - 15);
      ctx.lineTo(x + 13, y);
      ctx.lineTo(x - 13, y);
      ctx.closePath();
    });
    ctx.fillStyle = bandColor;
    ctx.fillRect(x - 16, y - 11, 32, 5);
  }
}

export function drawMask(ctx, x, base, color, variant, s) {
  const k = s || 1;
  const cy = base - 34 * k;
  if (variant === 'feather') {
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      ellipse(ctx, x + Math.sin(a) * 26 * k, cy - 34 * k - Math.cos(a) * 6 * k, 7 * k, 20 * k, '#2e8b8b');
    }
  } else {
    shape(ctx, '#f2b544', () => {
      ctx.moveTo(x - 20 * k, cy - 22 * k);
      ctx.quadraticCurveTo(x - 34 * k, cy - 52 * k, x - 18 * k, cy - 56 * k);
      ctx.quadraticCurveTo(x - 16 * k, cy - 38 * k, x - 8 * k, cy - 28 * k);
      ctx.closePath();
    });
    shape(ctx, '#f2b544', () => {
      ctx.moveTo(x + 20 * k, cy - 22 * k);
      ctx.quadraticCurveTo(x + 34 * k, cy - 52 * k, x + 18 * k, cy - 56 * k);
      ctx.quadraticCurveTo(x + 16 * k, cy - 38 * k, x + 8 * k, cy - 28 * k);
      ctx.closePath();
    });
  }
  ellipse(ctx, x, cy, 22 * k, 30 * k, color);
  ellipse(ctx, x - 9 * k, cy - 8 * k, 5 * k, 7 * k, INK);
  ellipse(ctx, x + 9 * k, cy - 8 * k, 5 * k, 7 * k, INK);
  ctx.beginPath();
  ctx.arc(x, cy + 8 * k, 10 * k, Math.PI * 0.15, Math.PI * 0.85);
  ctx.lineWidth = 3 * k;
  ctx.strokeStyle = '#b3392e';
  ctx.stroke();
  ellipse(ctx, x - 14 * k, cy + 6 * k, 5 * k, 4 * k, 'rgba(233,127,176,0.8)');
  ellipse(ctx, x + 14 * k, cy + 6 * k, 5 * k, 4 * k, 'rgba(233,127,176,0.8)');
}

export function drawDrum(ctx, x, base, shellColor, pattern, s) {
  const k = s || 1;
  rect(ctx, x - 24 * k, base - 44 * k, 48 * k, 44 * k, shellColor);
  ellipse(ctx, x, base - 44 * k, 24 * k, 8 * k, '#f5ead0');
  ctx.strokeStyle = '#f5ead0';
  ctx.lineWidth = 3 * k;
  if (pattern === 'straight') {
    for (const dx of [-16, -8, 0, 8, 16]) line(ctx, x + dx * k, base - 40 * k, x + dx * k, base - 4 * k, '#f5ead0', 3 * k);
  } else {
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const px = x - 21 * k + i * 7 * k;
      const py = i % 2 === 0 ? base - 38 * k : base - 8 * k;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

export function drawKite(ctx, x, base, color, s) {
  const k = s || 1;
  const cy = base - 42 * k;
  shape(ctx, color, () => {
    ctx.moveTo(x, cy - 34 * k);
    ctx.lineTo(x + 24 * k, cy);
    ctx.lineTo(x, cy + 40 * k);
    ctx.lineTo(x - 24 * k, cy);
    ctx.closePath();
  });
  line(ctx, x, cy - 34 * k, x, cy + 40 * k, INK, 2);
  line(ctx, x - 24 * k, cy, x + 24 * k, cy, INK, 2);
  ctx.beginPath();
  ctx.moveTo(x, cy + 40 * k);
  ctx.quadraticCurveTo(x + 14 * k, cy + 58 * k, x + 4 * k, cy + 72 * k);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#f5ead0';
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const bx = x + 8 * k - i * 3 * k;
    const by = cy + 48 * k + i * 10 * k;
    shape(ctx, i % 2 ? '#f2b544' : '#e97fb0', () => {
      ctx.moveTo(bx - 7 * k, by);
      ctx.lineTo(bx + 7 * k, by);
      ctx.lineTo(bx, by + 7 * k);
      ctx.closePath();
    });
  }
}

export function drawCharmStand(ctx, x, base, glyph, discColor) {
  line(ctx, x, base, x, base - 34, '#5a3a26', 5);
  line(ctx, x - 14, base, x + 14, base, '#5a3a26', 5);
  drawCharmDisc(ctx, x, base - 44, glyph, discColor);
}

export function drawCrate(ctx, x, base, count, s) {
  const k = s || 1;
  rect(ctx, x - 36 * k, base - 64 * k, 72 * k, 64 * k, '#8a5a34');
  line(ctx, x - 36 * k, base - 64 * k, x + 36 * k, base, '#5a3a26', 4);
  line(ctx, x - 36 * k, base - 32 * k, x + 36 * k, base - 32 * k, '#5a3a26', 3);
  const spots = count >= 2 ? [-17, 17] : [0];
  for (const dx of spots) {
    ellipse(ctx, x + dx * k, base - 32 * k, 11 * k, 14 * k, '#f2b544');
    rect(ctx, x + dx * k - 6 * k, base - 50 * k, 12 * k, 5 * k, '#5a3a26');
  }
}

export function drawBasket(ctx, x, base, moundColor, count) {
  const mounds = count >= 2 ? [-17, 17] : [0];
  for (const dx of mounds) {
    shape(ctx, moundColor, () => {
      ctx.moveTo(x + dx - 19, base - 48);
      ctx.quadraticCurveTo(x + dx, base - (count >= 2 ? 76 : 86), x + dx + 19, base - 48);
      ctx.closePath();
    });
  }
  shape(ctx, '#a9713d', () => {
    ctx.moveTo(x - 38, base - 52);
    ctx.lineTo(x + 38, base - 52);
    ctx.lineTo(x + 30, base);
    ctx.lineTo(x - 30, base);
    ctx.closePath();
  });
  for (const dy of [-40, -28, -16]) line(ctx, x - 36, base + dy, x + 36, base + dy, '#5a3a26', 3);
  for (const dx of [-20, 0, 20]) line(ctx, x + dx, base - 52, x + dx * 0.8, base, '#5a3a26', 2);
}

export function drawBarrel(ctx, x, base, shellColor, hoops) {
  shape(ctx, shellColor, () => {
    ctx.moveTo(x - 30, base);
    ctx.quadraticCurveTo(x - 38, base - 36, x - 30, base - 72);
    ctx.lineTo(x + 30, base - 72);
    ctx.quadraticCurveTo(x + 38, base - 36, x + 30, base);
    ctx.closePath();
  });
  ellipse(ctx, x, base - 72, 30, 8, '#a9713d');
  const rows = hoops >= 3 ? [-58, -36, -14] : [-52, -20];
  for (const dy of rows) {
    ctx.beginPath();
    ctx.ellipse(x, base + dy, 35, 7, 0, Math.PI * 0.05, Math.PI * 0.95);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#3a2a1a';
    ctx.stroke();
  }
}

export function drawPlant(ctx, x, base, potColor, pattern) {
  for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) {
    ellipse(ctx, x + Math.sin(a) * 24, base - 62 - Math.cos(a) * 12, 9, 20, '#57d9a3');
  }
  shape(ctx, potColor, () => {
    ctx.moveTo(x - 26, base - 48);
    ctx.lineTo(x + 26, base - 48);
    ctx.lineTo(x + 19, base);
    ctx.lineTo(x - 19, base);
    ctx.closePath();
  });
  rect(ctx, x - 29, base - 56, 58, 10, potColor);
  if (pattern === 'zigzag') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 22, base - 24);
    ctx.lineTo(x - 11, base - 36);
    ctx.lineTo(x, base - 24);
    ctx.lineTo(x + 11, base - 36);
    ctx.lineTo(x + 22, base - 24);
    ctx.stroke();
  }
}

export function drawBooks(ctx, x, base) {
  const cols = ['#b3392e', '#2e8b8b', '#f2b544', '#7a3b8f'];
  let y = base;
  for (let i = 0; i < 4; i++) {
    const w = 58 - i * 5;
    rect(ctx, x - w / 2 + (i % 2 ? 4 : -3), y - 15, w, 15, cols[i]);
    y -= 15;
  }
  ellipse(ctx, x + 4, y - 8, 10, 8, '#e97fb0');
}

export function drawCat(ctx, x, y, pose, tailFlip) {
  const dir = tailFlip ? -1 : 1;
  if (pose === 'sit') {
    ellipse(ctx, x, y + 18, 30, 34, '#3a4166');
    ellipse(ctx, x, y - 26, 24, 22, '#3a4166');
    shape(ctx, '#3a4166', () => { ctx.moveTo(x - 20, y - 40); ctx.lineTo(x - 14, y - 60); ctx.lineTo(x - 4, y - 44); ctx.closePath(); });
    shape(ctx, '#3a4166', () => { ctx.moveTo(x + 20, y - 40); ctx.lineTo(x + 14, y - 60); ctx.lineTo(x + 4, y - 44); ctx.closePath(); });
    ellipse(ctx, x - 9, y - 28, 4, 6, '#ffd98a');
    ellipse(ctx, x + 9, y - 28, 4, 6, '#ffd98a');
    ctx.beginPath();
    ctx.arc(x + dir * 34, y + 40, 20, Math.PI * 0.9, Math.PI * 1.9);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#3a4166';
    ctx.stroke();
    ellipse(ctx, x, y + 26, 15, 20, '#dfe8ff');
  } else {
    ellipse(ctx, x, y + 22, 44, 26, '#3a4166');
    ellipse(ctx, x - 34, y + 8, 21, 19, '#3a4166');
    shape(ctx, '#3a4166', () => { ctx.moveTo(x - 50, y - 4); ctx.lineTo(x - 46, y - 22); ctx.lineTo(x - 34, y - 8); ctx.closePath(); });
    shape(ctx, '#3a4166', () => { ctx.moveTo(x - 26, y - 8); ctx.lineTo(x - 20, y - 24); ctx.lineTo(x - 12, y - 6); ctx.closePath(); });
    ctx.beginPath();
    ctx.arc(x - 38, y + 6, 7, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd98a';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 38, y + 30, 24, Math.PI * 1.05, Math.PI * 1.85);
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#3a4166';
    ctx.stroke();
    ctx.fillStyle = '#dfe8ff';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('z', x - 58, y - 26);
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText('z', x - 44, y - 42);
  }
}

export function drawSignBoard(ctx, x, y, text) {
  rect(ctx, x - 66, y - 27, 132, 54, '#5a3a26');
  rect(ctx, x - 58, y - 20, 116, 40, '#f2e3c6');
  ctx.fillStyle = '#8f2d3f';
  ctx.font = `bold 30px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawUmbrella(ctx, x, y) {
  shape(ctx, '#e97fb0', () => {
    ctx.arc(x, y + 14, 44, Math.PI, 0);
    ctx.quadraticCurveTo(x + 22, y + 2, x, y + 14);
    ctx.quadraticCurveTo(x - 22, y + 2, x - 44, y + 14);
    ctx.closePath();
  });
  line(ctx, x, y - 30, x, y + 44, '#5a3a26', 4);
}

export function drawFish(ctx, x, y, color) {
  line(ctx, x, y - 26, x, y - 8, '#dfe8ff', 2);
  drawGlyph(ctx, 'fish', x, y, 13, color);
}

export function drawReflection(ctx, x, y, color, widthScale, shimmer) {
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = color;
  const w = 30 * widthScale;
  for (let i = 0; i < 4; i++) {
    const off = Math.sin(shimmer + i * 1.4) * 3;
    const segW = w * (1 - i * 0.16);
    drawRoundedRect(ctx, x - segW / 2 + off, y - 14 + i * 9, segW, 5, 3);
    ctx.fill();
  }
  ctx.restore();
}

export function drawMoon(ctx, x, y, r) {
  ellipse(ctx, x, y, r, r, '#f5ead0');
  ctx.fillStyle = 'rgba(180,160,120,0.55)';
  for (const [dx, dy, cr] of [[-0.35, -0.2, 0.18], [0.3, 0.25, 0.14], [0.05, -0.45, 0.11]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Hero objects: one large scene-defining piece per side.

export function drawLanternStack(ctx, x, y, glowAlpha) {
  drawCrate(ctx, x, y + 52, 0, 1.15);
  drawLantern(ctx, x - 30, y - 6, '#e5484d', 'plain', glowAlpha, 0.9);
  drawLantern(ctx, x + 28, y - 2, '#f2b544', 'plain', glowAlpha, 0.9);
  drawLantern(ctx, x, y - 44, '#e97fb0', 'plain', glowAlpha, 0.9);
}

export function drawScale(ctx, x, y, panDy) {
  line(ctx, x, y + 52, x, y - 48, '#5a3a26', 7);
  line(ctx, x - 34, y + 52, x + 34, y + 52, '#5a3a26', 7);
  const tilt = panDy * 0.35;
  line(ctx, x - 44, y - 44 - tilt, x + 44, y - 44 + tilt, '#f2b544', 6);
  ellipse(ctx, x, y - 48, 8, 8, '#f2b544');
  for (const side of [-1, 1]) {
    const px = x + side * 40;
    const beamY = y - 44 + side * tilt;
    const py = beamY + (side > 0 ? panDy : 0);
    line(ctx, px, beamY, px - 20, py + 34, '#dfe8ff', 2);
    line(ctx, px, beamY, px + 20, py + 34, '#dfe8ff', 2);
    shape(ctx, '#b3392e', () => {
      ctx.arc(px, py + 34, 24, 0, Math.PI);
      ctx.closePath();
    });
    ellipse(ctx, px, py + 30, 14, 8, side < 0 ? '#e8a13a' : '#7fb069');
  }
}

export function drawSacks(ctx, x, y) {
  const sack = (sx, sy, color) => {
    shape(ctx, color, () => {
      ctx.moveTo(sx - 30, sy + 30);
      ctx.quadraticCurveTo(sx - 36, sy - 14, sx - 10, sy - 24);
      ctx.lineTo(sx + 10, sy - 24);
      ctx.quadraticCurveTo(sx + 36, sy - 14, sx + 30, sy + 30);
      ctx.closePath();
    });
    rect(ctx, sx - 11, sy - 32, 22, 10, '#5a3a26');
  };
  sack(x - 32, y + 22, '#c9a86a');
  sack(x + 32, y + 22, '#a98a52');
  sack(x, y - 18, '#d8bc82');
  ellipse(ctx, x, y - 52, 16, 8, '#d64533');
}

export function drawTeaTable(ctx, x, y) {
  line(ctx, x - 34, y + 52, x - 24, y + 10, '#5a3a26', 6);
  line(ctx, x + 34, y + 52, x + 24, y + 10, '#5a3a26', 6);
  ellipse(ctx, x, y + 8, 56, 16, '#6e4a2f');
  drawTeapot(ctx, x - 22, y + 2, '#2e8b8b', false);
  drawCupStack(ctx, x + 30, y + 4, '#b3392e', 1);
  ctx.strokeStyle = 'rgba(223,232,255,0.8)';
  ctx.lineWidth = 3;
  for (const dx of [-30, 24]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 58);
    ctx.quadraticCurveTo(x + dx - 8, y - 72, x + dx + 2, y - 84);
    ctx.stroke();
  }
}

export function drawBigKite(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  drawKite(ctx, 0, 52, '#e5484d', 1.9);
  ctx.restore();
}

export function drawFishString(ctx, x, y, count) {
  line(ctx, x - 52, y - 34, x + 52, y - 34, '#5a3a26', 6);
  line(ctx, x - 52, y - 34, x - 52, y + 52, '#5a3a26', 6);
  line(ctx, x + 52, y - 34, x + 52, y + 52, '#5a3a26', 6);
  const cols = ['#4d7dd8', '#57d9a3', '#e97fb0', '#f2b544', '#2e8b8b'];
  for (let i = 0; i < 5; i++) {
    if (count < 5 && i === 2) continue;
    drawFish(ctx, x - 36 + i * 18, y, cols[i]);
  }
}

export function drawFestivalDrum(ctx, x, y, stickCount) {
  ellipse(ctx, x, y, 56, 56, '#b3392e');
  ellipse(ctx, x, y, 46, 46, '#f5ead0');
  ctx.strokeStyle = '#8f2d3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 === 0 ? 50 : 40;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  drawGlyph(ctx, 'star', x, y, 16, '#b3392e');
  line(ctx, x - 52, y - 62, x - 12, y - 18, '#a9713d', 7);
  ellipse(ctx, x - 54, y - 64, 8, 8, '#f5ead0');
  if (stickCount >= 2) {
    line(ctx, x + 52, y - 62, x + 12, y - 18, '#a9713d', 7);
    ellipse(ctx, x + 54, y - 64, 8, 8, '#f5ead0');
  }
}

export function drawMaskPole(ctx, x, y) {
  line(ctx, x, y + 68, x, y - 20, '#5a3a26', 7);
  drawMask(ctx, x, y + 30, '#f5ead0', 'feather', 1.7);
}
