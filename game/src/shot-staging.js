// The four staged screenshot states. Each is a reachable moment of real
// play with the timer and ambient phase frozen, so captures are honest
// frames of the running game.
import { PANEL_LEFT } from './constants.js';
import { startLevel } from './game-state.js';

export const SHOT_STATES = {
  cover: { level: 2, found: ['s3d1', 's3d2', 's3d4'], score: 1250, streak: 4, timer: 102, hintsLeft: 2 },
  level: { level: 5, found: ['s6d1', 's6d5'], score: 4860, streak: 2, timer: 118, hintsLeft: 3 },
  hint: { level: 3, found: ['s4d1', 's4d2', 's4d4'], score: 2340, streak: 0, timer: 18, hintsLeft: 1 },
  complete: { stars: [3, 3, 2, 3, 2, 3], score: 9640 },
};

export function stageShot(app, name) {
  const shot = SHOT_STATES[name];
  if (!shot) return false;
  app.frozenShot = true;
  app.nowMs = 0;
  if (name === 'complete') {
    app.screen = 'festival';
    app.stars = [...shot.stars];
    app.score = shot.score;
    app.unlocked = app.scenes.length;
    return true;
  }
  app.score = 0;
  startLevel(app, shot.level);
  app.unlocked = Math.max(app.unlocked, shot.level + 1);
  for (const id of shot.found) {
    app.found.add(id);
    app.foundAt.set(id, -10000);
  }
  app.score = shot.score;
  app.streak = shot.streak;
  app.timer = shot.timer;
  app.hintsLeft = shot.hintsLeft;
  app.hintsUsed = 3 - shot.hintsLeft;
  if (name === 'hint') {
    const target = app.differences.find((diff) => diff.id === 's4d3');
    app.fx.hint = { diff: target, until: 2400, alpha: 1 };
    app.hintCooldownMs = 2000;
    const popDiff = app.differences.find((diff) => diff.id === 's4d4');
    app.fx.pops.push({
      x: PANEL_LEFT.x + popDiff.cx,
      y: PANEL_LEFT.y + popDiff.cy - popDiff.r,
      text: '+200', born: 0, frozen: true,
    });
  }
  app.screen = 'playing';
  return true;
}
