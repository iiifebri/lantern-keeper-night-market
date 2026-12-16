// Level, score, streak, timer, hints, mistakes and stars: the whole
// economy of the hunt in one state object the other layers read.
import { LEVEL_LADDER, SCORE_RULES, HINT_STYLE } from './constants.js';
import { activeDifferences, remainingCount } from './differences.js';

export function createGameState(scenes) {
  return {
    scenes,
    screen: 'menu',
    levelIndex: 0,
    scene: scenes[0],
    differences: [],
    found: new Set(),
    foundAt: new Map(),
    score: 0,
    levelStartScore: 0,
    streak: 0,
    timer: LEVEL_LADDER[0].seconds,
    timerTotal: LEVEL_LADDER[0].seconds,
    hintsLeft: SCORE_RULES.hintsPerLevel,
    hintCooldownMs: 0,
    mistakes: 0,
    hintsUsed: 0,
    stars: scenes.map(() => 0),
    unlocked: 1,
    nowMs: 0,
    frozenShot: false,
    muted: false,
    fx: { sparks: [], pops: [], mistake: null, hint: null, shake: null, pulse: null },
    crosshair: { visible: false, side: 'left', x: 302, y: 272 },
    buttons: [],
    tally: null,
    celebrateUntil: 0,
    timerFlashUntil: 0,
  };
}

export function startLevel(app, levelIndex) {
  app.levelIndex = levelIndex;
  app.scene = app.scenes[levelIndex];
  app.differences = activeDifferences(app.scene, levelIndex);
  app.found = new Set();
  app.foundAt = new Map();
  app.levelStartScore = app.score;
  app.streak = 0;
  app.timerTotal = LEVEL_LADDER[levelIndex].seconds;
  app.timer = app.timerTotal;
  app.hintsLeft = SCORE_RULES.hintsPerLevel;
  app.hintCooldownMs = 0;
  app.mistakes = 0;
  app.hintsUsed = 0;
  app.fx = { sparks: [], pops: [], mistake: null, hint: null, shake: null, pulse: null };
  app.crosshair.visible = false;
  app.tally = null;
  app.screen = 'playing';
}

// Instant restart: the level's finds are discarded, earlier levels keep
// their score because score reverts to the level-start total.
export function restartLevel(app) {
  app.score = app.levelStartScore;
  startLevel(app, app.levelIndex);
}

// Counts the bell timer down while playing. Returns true on time out.
export function tickTimer(app, dtMs) {
  if (app.screen !== 'playing' || app.frozenShot) return false;
  app.hintCooldownMs = Math.max(0, app.hintCooldownMs - dtMs);
  app.timer -= dtMs / 1000;
  if (app.timer <= 0) {
    app.timer = 0;
    return true;
  }
  return false;
}

// A wrong click costs five seconds and the streak, never score.
export function applyMistakePenalty(app) {
  app.mistakes += 1;
  app.streak = 0;
  app.timer = Math.max(0, app.timer - SCORE_RULES.mistakeSeconds);
  app.timerFlashUntil = app.nowMs + 500;
  return app.timer <= 0;
}

// Hint pulses the lowest-index unfound difference on both panels. It costs
// points and the streak, and never marks anything found.
export function useHint(app) {
  if (app.screen !== 'playing' || app.hintsLeft <= 0 || app.hintCooldownMs > 0) return null;
  const target = app.differences.find((diff) => !app.found.has(diff.id));
  if (!target) return null;
  app.hintsLeft -= 1;
  app.hintsUsed += 1;
  app.score = Math.max(0, app.score - SCORE_RULES.hintCost);
  app.streak = 0;
  app.hintCooldownMs = SCORE_RULES.hintCooldownMs;
  app.fx.hint = { diff: target, until: app.nowMs + HINT_STYLE.ms, alpha: null };
  return target;
}

export function starsForLevel(app) {
  if (app.mistakes === 0 && app.hintsUsed === 0) return 3;
  if (app.mistakes + app.hintsUsed <= 2) return 2;
  return 1;
}

// Settles a cleared level: time bonus, stars, unlock. Runs exactly once,
// when the celebration ends and the complete card appears.
export function finalizeLevel(app) {
  const timeBonus = Math.floor(app.timer) * SCORE_RULES.timeBonusPerSecond;
  const findScore = app.score - app.levelStartScore;
  app.score += timeBonus;
  const stars = starsForLevel(app);
  app.stars[app.levelIndex] = Math.max(app.stars[app.levelIndex], stars);
  app.unlocked = Math.max(app.unlocked, Math.min(app.scenes.length, app.levelIndex + 2));
  app.tally = {
    findScore,
    timeBonus,
    stars,
    mistakes: app.mistakes,
    hintsUsed: app.hintsUsed,
    remaining: remainingCount(app),
  };
  return app.tally;
}
