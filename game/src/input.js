// Pointer marking on either panel, keyboard controls and the arrow-key
// crosshair. Screen transitions go through the dispatch callback so this
// file never owns navigation.
import { PANEL_LEFT, PANEL_RIGHT, MISTAKE_STYLE } from './constants.js';
import { hitTestDifference, markDifferenceFound, remainingCount } from './differences.js';
import { applyMistakePenalty, useHint, restartLevel } from './game-state.js';
import { spawnScorePop, spawnSparks } from './feedback.js';
import { ensureAudio, playFindChime, playMistakeBuzz, playHintTone, toggleMute } from './audio.js';

export function panelAt(x, y) {
  for (const [side, panel] of [['left', PANEL_LEFT], ['right', PANEL_RIGHT]]) {
    if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
      return { side, localX: x - panel.x, localY: y - panel.y };
    }
  }
  return null;
}

function markAt(app, side, localX, localY, dispatch) {
  const hit = hitTestDifference(app, localX, localY);
  if (hit && hit.alreadyFound) {
    app.fx.pulse = { diff: hit.diff, until: app.nowMs + 350 };
    return;
  }
  if (hit) {
    const points = markDifferenceFound(app, hit.diff);
    spawnScorePop(app, side, hit.diff.cx, hit.diff.cy - hit.diff.r, `+${points}`);
    spawnSparks(app, hit.diff);
    playFindChime(app.muted);
    if (remainingCount(app) === 0) dispatch('levelCleared');
    return;
  }
  const timedOut = applyMistakePenalty(app);
  app.fx.mistake = { side, x: localX, y: localY, until: app.nowMs + MISTAKE_STYLE.ms };
  app.fx.shake = { side, until: app.nowMs + MISTAKE_STYLE.shakeMs };
  playMistakeBuzz(app.muted);
  if (timedOut) dispatch('timeout');
}

export function handlePanelClick(app, x, y, dispatch) {
  ensureAudio();
  app.crosshair.visible = false;
  for (let i = app.buttons.length - 1; i >= 0; i--) {
    const button = app.buttons[i];
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      dispatch(button.action, button.arg);
      return;
    }
  }
  if (app.screen === 'paused') {
    app.screen = 'playing';
    return;
  }
  if (app.screen !== 'playing') return;
  const panel = panelAt(x, y);
  if (panel) markAt(app, panel.side, panel.localX, panel.localY, dispatch);
}

export function moveCrosshair(app, dx, dy) {
  const crosshair = app.crosshair;
  if (!crosshair.visible) {
    crosshair.visible = true;
    crosshair.side = 'left';
    crosshair.x = 302;
    crosshair.y = 272;
    return;
  }
  crosshair.x = Math.max(10, Math.min(594, crosshair.x + dx * 28));
  crosshair.y = Math.max(10, Math.min(534, crosshair.y + dy * 28));
}

export function handleKey(app, key, dispatch) {
  ensureAudio();
  const lower = key.toLowerCase();
  if (app.screen === 'menu' && /^[1-6]$/.test(key)) {
    const index = Number(key) - 1;
    if (index < app.unlocked) dispatch('startLevel', index);
    return;
  }
  if (app.screen === 'complete' && (key === 'Enter' || key === ' ')) {
    dispatch('next');
    return;
  }
  if (app.screen === 'festival' && key === 'Enter') {
    dispatch('playAgain');
    return;
  }
  if (app.screen === 'gameover' && key === 'Enter') {
    dispatch('retry');
    return;
  }
  if (lower === 'm') {
    toggleMute(app);
    return;
  }
  if (app.screen === 'paused') {
    if (lower === 'p' || key === 'Escape' || key === 'Enter') app.screen = 'playing';
    return;
  }
  if (app.screen !== 'playing') return;
  if (lower === 'h') {
    if (useHint(app)) playHintTone(app.muted);
  } else if (lower === 'p') {
    app.screen = 'paused';
  } else if (lower === 'r') {
    restartLevel(app);
  } else if (key === 'ArrowLeft') moveCrosshair(app, -1, 0);
  else if (key === 'ArrowRight') moveCrosshair(app, 1, 0);
  else if (key === 'ArrowUp') moveCrosshair(app, 0, -1);
  else if (key === 'ArrowDown') moveCrosshair(app, 0, 1);
  else if (key === 'Tab') {
    app.crosshair.visible = true;
    app.crosshair.side = app.crosshair.side === 'left' ? 'right' : 'left';
  } else if ((key === 'Enter' || key === ' ') && app.crosshair.visible) {
    markAt(app, app.crosshair.side, app.crosshair.x, app.crosshair.y, dispatch);
  }
}
