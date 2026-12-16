// Binding layout, palette and scoring constants for the whole game.
// Every number here comes from the design contract: the frame is sized so
// the HUD stays readable when the cover is fitted inside 768x480.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const PAGE_BG = '#0b1026';
export const INK = '#101736';
export const FONT = '"Segoe UI", system-ui, sans-serif';

export const HUD = { x: 0, y: 0, w: 1280, h: 96, fill: '#141b3d', rule: '#f2b544' };
export const PANEL_LEFT = { x: 24, y: 112, w: 604, h: 544 };
export const PANEL_RIGHT = { x: 652, y: 112, w: 604, h: 544 };
export const PANEL_RADIUS = 18;
export const FOOTER = { x: 0, y: 656, w: 1280, h: 64 };

// Shared scaffold slots, panel-local coordinates (604x544 per panel).
export const LANTERN_SLOTS = [
  { x: 52, y: 84 }, { x: 132, y: 62 }, { x: 212, y: 84 }, { x: 302, y: 56 },
  { x: 392, y: 84 }, { x: 472, y: 62 }, { x: 552, y: 84 },
];
export const FLAG_X = [38, 104, 170, 236, 302, 368, 434, 500, 566];
export const SHELF_X = [56, 124, 192, 260, 328, 396, 464, 532];
export const SHELF_A_BASE = 292;
export const SHELF_B_BASE = 372;
export const COUNTER_X = [72, 176, 280, 384, 488];
export const COUNTER_BASE = 472;
export const CHARM_X = [92, 172, 252, 352, 432, 512];
export const CHARM_Y = 236;
export const MOON = { x: 548, y: 52, r: 26 };
export const HERO_LEFT = { x: 104, y: 420 };
export const HERO_RIGHT = { x: 500, y: 420 };
export const SIGN_POS = { x: 302, y: 118 };

// Feedback styles: yellow found ring, cyan hint pulse, red mistake mark.
// No scene palette uses these as large fills, so feedback never camouflages.
export const RING_STYLE = {
  stroke: '#ffd23f', width: 7, glow: 'rgba(255,210,63,0.35)', glowWidth: 13,
  inner: '#ffffff', popMs: 220,
};
export const HINT_STYLE = { stroke: '#4dd8ff', width: 6, dash: [14, 10], grow: 14, ms: 2400 };
export const MISTAKE_STYLE = { stroke: '#e5484d', width: 6, arm: 26, ms: 600, shakePx: 6, shakeMs: 300 };

export const SCORE_RULES = {
  findBase: 100,
  timeBonusPerSecond: 5,
  mistakeSeconds: 5,
  hintsPerLevel: 3,
  hintCost: 50,
  hintCooldownMs: 4000,
  timerWarningSeconds: 20,
};

// Streak multiplier: x1 at streak 0-1, x2 at 2-3, x3 at 4-5, x4 at 6+.
export function multiplierForStreak(streak) {
  if (streak >= 6) return 4;
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export const LEVEL_LADDER = [
  { differences: 5, seconds: 150 },
  { differences: 6, seconds: 150 },
  { differences: 7, seconds: 140 },
  { differences: 8, seconds: 140 },
  { differences: 8, seconds: 130 },
  { differences: 9, seconds: 130 },
];
