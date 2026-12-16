// Difference selection, hit testing and found state. A click on either
// panel counts; the ring is drawn on both panels by the feedback layer.
import { LEVEL_LADDER, SCORE_RULES, multiplierForStreak } from './constants.js';

// The active set is the first N rows of the scene table, fairest first.
export function activeDifferences(scene, levelIndex) {
  return scene.differences.slice(0, LEVEL_LADDER[levelIndex].differences);
}

export function remainingCount(app) {
  return app.differences.length - app.found.size;
}

// Nearest difference centre within its hit radius, found or not, so a click
// on an already-ringed difference never counts as a mistake.
export function hitTestDifference(app, localX, localY) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of app.differences) {
    const dist = Math.hypot(localX - diff.cx, localY - diff.cy);
    if (dist <= Math.max(diff.r, 40) && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  if (!best) return null;
  return { diff: best, alreadyFound: app.found.has(best.id) };
}

// Marks a difference found, grows the streak, and returns the points won.
// The multiplier comes from the new streak value.
export function markDifferenceFound(app, diff) {
  app.found.add(diff.id);
  app.foundAt.set(diff.id, app.nowMs);
  app.streak += 1;
  const points = SCORE_RULES.findBase * multiplierForStreak(app.streak);
  app.score += points;
  return points;
}
