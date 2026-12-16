// Boot, shot-mode parsing, screen wiring and the frame loop for
// The Lantern Keeper's Night Market.
import { CANVAS_W, CANVAS_H, PAGE_BG, PANEL_LEFT, PANEL_RIGHT } from './constants.js';
import { LANTERN_STALL } from './scenes/lantern-stall.js';
import { SPICE_BARGE } from './scenes/spice-barge.js';
import { TEA_HOUSE_DECK } from './scenes/tea-house-deck.js';
import { CHARM_KITE_PIER } from './scenes/charm-kite-pier.js';
import { MASK_DRUM_BARGE } from './scenes/mask-drum-barge.js';
import { GRAND_FESTIVAL_PIER } from './scenes/grand-festival-pier.js';
import { createGameState, startLevel, restartLevel, tickTimer, useHint, finalizeLevel } from './game-state.js';
import { drawScenePanel } from './render-scene.js';
import { drawHud, drawFooter } from './hud.js';
import {
  drawFoundRings, drawHintPulse, drawMistakeMark, drawScorePops,
  drawSparks, drawCrosshair, shakeOffsetFor, updateFeedback, spawnSparks,
} from './feedback.js';
import { drawMenuScreen, drawLevelComplete, drawGameOver, drawFestivalComplete, drawPauseOverlay } from './screens.js';
import { handlePanelClick, handleKey } from './input.js';
import { playHintTone, playCompleteArpeggio, toggleMute } from './audio.js';
import { stageShot } from './shot-staging.js';

const SCENES = [LANTERN_STALL, SPICE_BARGE, TEA_HOUSE_DECK, CHARM_KITE_PIER, MASK_DRUM_BARGE, GRAND_FESTIVAL_PIER];

export function parseShotMode(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  return ['cover', 'level', 'hint', 'complete'].includes(shot) ? shot : null;
}

export function bootGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const status = document.getElementById('status');
  if (status) status.remove();
  const app = createGameState(SCENES);
  const shot = parseShotMode(window.location.search);
  if (shot) stageShot(app, shot);

  function dispatch(action, arg) {
    if (action === 'hint') {
      if (useHint(app)) playHintTone(app.muted);
    } else if (action === 'pause') {
      if (app.screen === 'playing') app.screen = 'paused';
      else if (app.screen === 'paused') app.screen = 'playing';
    } else if (action === 'restart') {
      if (app.screen === 'playing' || app.screen === 'paused') restartLevel(app);
    } else if (action === 'sound') {
      toggleMute(app);
    } else if (action === 'startLevel') {
      startLevel(app, arg);
    } else if (action === 'next') {
      if (app.levelIndex >= app.scenes.length - 1) app.screen = 'festival';
      else startLevel(app, app.levelIndex + 1);
    } else if (action === 'replay') {
      app.score = app.levelStartScore;
      startLevel(app, app.levelIndex);
    } else if (action === 'retry') {
      restartLevel(app);
    } else if (action === 'menu') {
      app.screen = 'menu';
    } else if (action === 'playAgain') {
      app.score = 0;
      startLevel(app, 0);
    } else if (action === 'levelCleared') {
      app.screen = 'celebrating';
      app.celebrateUntil = app.nowMs + 600;
      for (const diff of app.differences) spawnSparks(app, diff);
    } else if (action === 'timeout') {
      app.score = app.levelStartScore;
      app.screen = 'gameover';
    }
  }

  function render() {
    ctx.fillStyle = PAGE_BG;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    app.buttons = [];
    const registerButton = (button) => app.buttons.push(button);
    if (app.screen === 'menu') {
      drawMenuScreen(ctx, app, registerButton);
      return;
    }
    if (app.screen === 'festival') {
      drawFestivalComplete(ctx, app, registerButton);
      return;
    }
    drawHud(ctx, app, registerButton);
    const seed = app.levelIndex + 1;
    drawScenePanel(ctx, app.scene, 'left', app.differences, PANEL_LEFT, app.nowMs, seed, shakeOffsetFor(app, 'left'));
    drawScenePanel(ctx, app.scene, 'right', app.differences, PANEL_RIGHT, app.nowMs, seed, shakeOffsetFor(app, 'right'));
    drawFoundRings(ctx, app);
    drawHintPulse(ctx, app);
    drawMistakeMark(ctx, app);
    drawSparks(ctx, app);
    drawScorePops(ctx, app);
    drawCrosshair(ctx, app);
    drawFooter(ctx, app, registerButton);
    if (app.screen === 'paused') drawPauseOverlay(ctx);
    else if (app.screen === 'complete') drawLevelComplete(ctx, app, registerButton);
    else if (app.screen === 'gameover') drawGameOver(ctx, app, registerButton);
  }

  let lastTime = performance.now();
  function frameLoop(now) {
    const dtMs = Math.min(100, now - lastTime);
    lastTime = now;
    if (!app.frozenShot) {
      app.nowMs += dtMs;
      if (tickTimer(app, dtMs)) dispatch('timeout');
      if (app.screen === 'celebrating' && app.nowMs >= app.celebrateUntil) {
        finalizeLevel(app);
        app.screen = 'complete';
        playCompleteArpeggio(app.muted);
      }
      updateFeedback(app);
    }
    render();
    requestAnimationFrame(frameLoop);
  }

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((event.clientY - rect.top) / rect.height) * CANVAS_H;
    handlePanelClick(app, x, y, dispatch);
  });
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Tab'].includes(event.key)) {
      event.preventDefault();
    }
    handleKey(app, event.key, dispatch);
  });
  requestAnimationFrame(frameLoop);
  return app;
}

bootGame();
