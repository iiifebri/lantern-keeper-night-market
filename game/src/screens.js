// Menu and level select, pause, level complete, game over and the
// festival-complete progression view. Scene cards reuse the real panel
// renderer at thumbnail scale, never flat placeholders.
import { FONT, LEVEL_LADDER } from './constants.js';
import { drawScenePanel } from './render-scene.js';
import { drawRoundedRect, drawStarShape, drawLantern } from './motifs.js';
import { drawPillButton } from './feedback.js';
import { remainingCount } from './differences.js';

function drawStarsRow(ctx, x, y, earned, radius) {
  for (let i = 0; i < 3; i++) {
    drawStarShape(ctx, x + (i - 1) * radius * 2.4, y, radius, radius * 0.45,
      i < earned ? '#ffd23f' : '#3a4166');
  }
}

export function drawSceneCards(ctx, app, registerButton, topY, clickable) {
  const cardW = 192;
  const gap = 8;
  const startX = (1280 - (cardW * 6 + gap * 5)) / 2;
  app.scenes.forEach((scene, i) => {
    const x = startX + i * (cardW + gap);
    const locked = i >= app.unlocked;
    drawRoundedRect(ctx, x, topY, cardW, 296, 16);
    ctx.fillStyle = '#141b3d';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = locked ? '#3a4166' : '#f2b544';
    ctx.stroke();
    ctx.save();
    drawRoundedRect(ctx, x + 8, topY + 8, cardW - 16, 160, 10);
    ctx.clip();
    ctx.translate(x + 8, topY + 8);
    const scale = (cardW - 16) / 604;
    ctx.scale(scale, 160 / 544);
    drawScenePanel(ctx, scene, 'left', [], { x: 0, y: 0, w: 604, h: 544 }, app.nowMs, i + 1, 0);
    ctx.restore();
    if (locked) {
      ctx.fillStyle = 'rgba(11,16,38,0.72)';
      drawRoundedRect(ctx, x + 8, topY + 8, cardW - 16, 160, 10);
      ctx.fill();
      ctx.fillStyle = '#dfe8ff';
      ctx.font = `bold 34px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('LOCKED', x + cardW / 2, topY + 96);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 21px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`LEVEL ${i + 1}`, x + cardW / 2, topY + 198);
    ctx.fillStyle = '#ffd98a';
    ctx.font = `19px ${FONT}`;
    const name = scene.name.length > 18 ? scene.name.replace(' and ', ' & ') : scene.name;
    ctx.fillText(name, x + cardW / 2, topY + 224);
    ctx.fillStyle = '#aab4e8';
    ctx.font = `18px ${FONT}`;
    ctx.fillText(`${LEVEL_LADDER[i].differences} differences`, x + cardW / 2, topY + 248);
    drawStarsRow(ctx, x + cardW / 2, topY + 274, app.stars[i], 13);
    if (clickable && !locked) {
      registerButton({ x, y: topY, w: cardW, h: 296, action: 'startLevel', arg: i });
    }
  });
}

export function drawMenuScreen(ctx, app, registerButton) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillText("The Lantern Keeper's", 640, 84);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText('Night Market', 640, 136);
  drawLantern(ctx, 238, 96, '#e5484d', 'plain', 0.28, 1.1);
  drawLantern(ctx, 1042, 96, '#f2b544', 'plain', 0.28, 1.1);
  ctx.fillStyle = '#aab4e8';
  ctx.font = `22px ${FONT}`;
  ctx.fillText('Two views of each barge. Click what changed before the festival bell.', 640, 176);
  drawSceneCards(ctx, app, registerButton, 204, true);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`TOTAL SCORE ${app.score.toLocaleString('en-US')}`, 640, 556);
  ctx.fillStyle = '#aab4e8';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Pick a barge, or press 1-6. H hint - P pause - R restart - M sound', 640, 596);
}

function drawOverlayCard(ctx, headline, headlineColor) {
  ctx.fillStyle = 'rgba(11,16,38,0.72)';
  ctx.fillRect(0, 96, 1280, 624);
  drawRoundedRect(ctx, 340, 150, 600, 420, 24);
  ctx.fillStyle = '#141b3d';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#f2b544';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = headlineColor;
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText(headline, 640, 222);
}

function overlayButtons(ctx, registerButton, buttons) {
  const totalW = buttons.length * 190 + (buttons.length - 1) * 18;
  let x = 640 - totalW / 2;
  for (const button of buttons) {
    const rect = { x, y: 478, w: 190, h: 52 };
    drawPillButton(ctx, rect, button.label, true);
    registerButton({ ...rect, action: button.action });
    x += 208;
  }
}

export function drawLevelComplete(ctx, app, registerButton) {
  const last = app.levelIndex === app.scenes.length - 1;
  drawOverlayCard(ctx, 'BARGE CHECKED!', '#ffffff');
  const tally = app.tally || { findScore: 0, timeBonus: 0, stars: 1, mistakes: 0, hintsUsed: 0 };
  drawStarsRow(ctx, 640, 282, tally.stars, 32);
  ctx.fillStyle = '#dfe8ff';
  ctx.font = `28px ${FONT}`;
  ctx.fillText(`${app.scene.name} is ready for the festival`, 640, 340);
  ctx.fillText(`Finds ${tally.findScore.toLocaleString('en-US')}   Time bonus +${tally.timeBonus}`, 640, 384);
  ctx.fillStyle = '#aab4e8';
  ctx.font = `24px ${FONT}`;
  ctx.fillText(`Mistakes ${tally.mistakes}   Hints used ${tally.hintsUsed}`, 640, 424);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText(`SCORE ${app.score.toLocaleString('en-US')}`, 640, 462);
  overlayButtons(ctx, registerButton, [
    { label: last ? 'FESTIVAL' : 'NEXT BARGE', action: 'next' },
    { label: 'REPLAY', action: 'replay' },
    { label: 'MENU', action: 'menu' },
  ]);
}

export function drawGameOver(ctx, app, registerButton) {
  drawOverlayCard(ctx, 'THE BELL RANG', '#e5484d');
  ctx.fillStyle = '#dfe8ff';
  ctx.font = `28px ${FONT}`;
  ctx.fillText(`${app.scene.name} still hides ${remainingCount(app)} differences`, 640, 300);
  ctx.fillStyle = '#aab4e8';
  ctx.font = `24px ${FONT}`;
  ctx.fillText(`You found ${app.found.size} of ${app.differences.length} before time ran out`, 640, 348);
  ctx.fillText('The lanterns stay lit. Try the barge again.', 640, 392);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `bold 28px ${FONT}`;
  ctx.fillText(`SCORE ${app.score.toLocaleString('en-US')}`, 640, 448);
  overlayButtons(ctx, registerButton, [
    { label: 'RETRY', action: 'retry' },
    { label: 'MENU', action: 'menu' },
  ]);
}

export function drawFestivalComplete(ctx, app, registerButton) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText('THE FESTIVAL IS LIT', 640, 76);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `24px ${FONT}`;
  ctx.fillText("Every barge checked. The Lantern Keeper's Night Market glows.", 640, 116);
  drawLantern(ctx, 170, 70, '#e5484d', 'plain', 0.28, 1);
  drawLantern(ctx, 1110, 70, '#57d9a3', 'plain', 0.28, 1);
  drawSceneCards(ctx, app, registerButton, 148, false);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText(`TOTAL SCORE ${app.score.toLocaleString('en-US')}`, 640, 508);
  const playAgain = { x: 446, y: 536, w: 190, h: 52 };
  const menu = { x: 654, y: 536, w: 190, h: 52 };
  drawPillButton(ctx, playAgain, 'PLAY AGAIN', true);
  drawPillButton(ctx, menu, 'MENU', true);
  registerButton({ ...playAgain, action: 'playAgain' });
  registerButton({ ...menu, action: 'menu' });
  ctx.fillStyle = '#aab4e8';
  ctx.font = `20px ${FONT}`;
  ctx.fillText('All six barges stay open for another hunt', 640, 632);
}

export function drawPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(11,16,38,0.6)';
  ctx.fillRect(0, 96, 1280, 624);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 48px ${FONT}`;
  ctx.fillText('PAUSED', 640, 360);
  ctx.fillStyle = '#aab4e8';
  ctx.font = `24px ${FONT}`;
  ctx.fillText('The bell waits. Press P or click to keep hunting.', 640, 404);
}
