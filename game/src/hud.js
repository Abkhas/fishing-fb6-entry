// Drawing the interface: the HUD strip, the tension meter and its safe band, the cast bar,
// the shop, the log, the catch card and the pause screen. Panels read the world's state and
// paint over it; nothing here changes the game.

import { FIELD, FONT, FONT_DISPLAY, PALETTE } from './config.js';
import { formatClock, phaseLabel, phaseAt } from './time.js';
import { baitById, LINES, RODS } from './gear.js';
import { drawFishShape } from './fishArt.js';

export const PANEL = { x: 300, y: 96, w: 680 };

export function text(ctx, value, x, y, size, color = PALETTE.text, align = 'left', font = FONT) {
  ctx.font = `${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function money(ctx, value, x, y, align = 'left') {
  text(ctx, `$${value}`, x, y, 22, PALETTE.gold, align);
}

/** The top strip: day and hour, phase, money, the tackle, the bait, and the best fish. */
export function drawHud(ctx, state) {
  panel(ctx, 16, 14, FIELD.width - 32, 62);
  const phase = phaseAt(state.daySeconds);
  text(ctx, `Day ${state.day}`, 34, 42, 20, PALETTE.text);
  text(ctx, formatClock(state.daySeconds), 34, 64, 16, PALETTE.muted);
  text(ctx, phaseLabel(phase), 132, 50, 16, PALETTE.muted);
  money(ctx, state.money, 230, 50);
  const inBox = state.box.reduce((sum, fish) => sum + fish.value, 0);
  text(ctx, `Box ${state.box.length} · $${inBox}`, 320, 50, 15, PALETTE.muted);
  text(ctx, `${RODS[state.rod].name} · ${LINES[state.line].name}`, 470, 50, 15, PALETTE.muted);
  text(ctx, `${baitById(state.bait).name} ×${state.baitCount}`, 690, 50, 15, PALETTE.muted);
  if (state.best) {
    text(ctx, `Best: ${state.best.species.name} ${state.best.weight.toFixed(2)} lb`, 820, 50, 14, PALETTE.muted);
  } else {
    text(ctx, 'Best: none yet', 820, 50, 14, PALETTE.muted);
  }
  text(ctx, 'Space cast/reel · B shop · L log · M sound', 1262, 50, 12, PALETTE.faint, 'right');
}

/** The depth scale down the left: shallow at the top, the sea floor at the bottom. */
export function drawDepthScale(ctx, state) {
  const x = 22;
  const top = 330;
  const bottom = 660;
  ctx.strokeStyle = PALETTE.faint;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, bottom);
  ctx.stroke();
  const names = ['shallows', 'reef', 'the drop', 'sea floor'];
  for (let i = 0; i < 4; i += 1) {
    const y = top + ((bottom - top) * (i + 0.5)) / 4;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x + 4, y);
    ctx.stroke();
    text(ctx, names[i], x + 10, y + 4, 11, PALETTE.faint);
  }
  // The aim marker: where the next cast goes.
  const aimY = top + (bottom - top) * (state.aimDepth - 0.18) / 0.82;
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(x, aimY);
  ctx.lineTo(x + 7, aimY - 4);
  ctx.lineTo(x + 7, aimY + 4);
  ctx.closePath();
  ctx.fill();
}

/** The meter at the top right: tension against the line's tear point, the safe band shaded. */
export function drawTensionMeter(ctx, state) {
  const x = 1096;
  const y = 112;
  const w = 150;
  const h = 300;
  panel(ctx, x - 12, y - 10, w + 24, h + 66);
  text(ctx, 'TENSION', x, y + 8, 13, PALETTE.muted);
  text(ctx, `${Math.round(Math.min(1, state.tension) * 100)}%`, x + w / 2, y + 8, 13, PALETTE.text, 'center');
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.fillRect(x, y + 20, w, h);
  const line = LINES[state.line];
  const safeTop = (1 - 0.78) * h;
  const safeBottom = (1 - 0.32) * h;
  ctx.fillStyle = 'rgba(88, 201, 138, 0.28)';
  ctx.fillRect(x, y + 20 + safeTop, w, safeBottom - safeTop);
  const tear = (1 - line.snap) * h;
  ctx.fillStyle = 'rgba(224, 96, 77, 0.6)';
  ctx.fillRect(x, y + 20, w, tear);
  ctx.strokeStyle = PALETTE.red;
  ctx.beginPath();
  ctx.moveTo(x, y + 20 + tear);
  ctx.lineTo(x + w, y + 20 + tear);
  ctx.stroke();
  const level = Math.min(1, state.tension) * h;
  const color = state.tension > line.snap ? PALETTE.red : state.tension >= 0.32 ? PALETTE.green : PALETTE.amber;
  ctx.fillStyle = color;
  ctx.fillRect(x + w * 0.3, y + 20 + h - level, w * 0.4, level);
  text(ctx, `tears ${Math.round(line.snap * 100)}%`, x + w, y + 8, 11, PALETTE.faint, 'right');
  // Progress: the fish coming to the pier.
  text(ctx, 'LANDED', x, y + h + 42, 13, PALETTE.muted);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.fillRect(x, y + h + 50, w, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x, y + h + 50, w * state.progress, 8);
}

/** Under the waterline: the cast charge bar while it builds. */
export function drawCastBar(ctx, state) {
  if (state.phase !== 'idle' || state.castCharge <= 0.02) return;
  const x = 370;
  const y = 690;
  const w = 300;
  ctx.fillStyle = 'rgba(6, 18, 26, 0.7)';
  ctx.fillRect(x - 4, y - 4, w + 8, 18);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x, y, w * state.castCharge, 10);
  text(ctx, 'CAST', x - 12, y + 9, 12, PALETTE.muted, 'right');
}

/** The bite banner: BITE! while the window is open. */
export function drawBite(ctx, state) {
  if (state.phase !== 'bite') return;
  const pulse = 0.6 + Math.sin(state.hookTimer * 40) * 0.4;
  text(ctx, 'BITE!', FIELD.width / 2, 330, 64, `rgba(242, 193, 78, ${0.7 + pulse * 0.3})`, 'center', FONT_DISPLAY);
  text(ctx, 'press now', FIELD.width / 2, 362, 18, PALETTE.muted, 'center');
}

/** The line's message, the one that fades. */
export function drawMessage(ctx, state) {
  if (state.messageTimer <= 0) return;
  const alpha = Math.min(1, state.messageTimer / 0.4);
  text(ctx, state.message, FIELD.width / 2, 690, 20, `rgba(234, 244, 246, ${alpha})`, 'center');
}

/** The catch card: the fish, its name, weight and what it is worth. */
export function drawCatchCard(ctx, state) {
  if (state.phase !== 'caught' || !state.caught) return;
  const fish = state.caught;
  const x = PANEL.x;
  const y = PANEL.y;
  const w = PANEL.w;
  const h = 230;
  panel(ctx, x, y, w, h);
  drawFishShape(ctx, fish, x + w - 170, y + 112, 290);
  text(ctx, 'CAUGHT', x + 40, y + 46, 14, PALETTE.gold);
  text(ctx, fish.species.name, x + 40, y + 84, 34, PALETTE.text, 'left', FONT_DISPLAY);
  text(ctx, `${fish.weight.toFixed(2)} lb`, x + 40, y + 118, 20, PALETTE.muted);
  text(ctx, `$${fish.value}`, x + 40, y + 156, 24, PALETTE.gold);
  text(ctx, fish.species.blurb, x + 40, y + 196, 13, PALETTE.muted);
}

/** The shop: the day's box to sell, then the rods, lines and baits to buy, one row picked. */
export function drawShop(ctx, state) {
  if (!state.marketOpen) return;
  const rows = state.marketRows();
  const x = PANEL.x - 40;
  const y = 92;
  const w = PANEL.w + 80;
  const h = 120 + rows.length * 34;
  panel(ctx, x, y, w, h);
  text(ctx, 'SHOP', x + 28, y + 40, 20, PALETTE.text, 'left', FONT_DISPLAY);
  text(ctx, `money $${state.money}`, x + w - 28, y + 40, 16, PALETTE.gold, 'right');
  text(ctx, '↑ ↓ choose · Space buy · B close', x + 28, y + 64, 13, PALETTE.faint);
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const ry = y + 96 + i * 34;
    if (i === state.marketIndex) {
      ctx.fillStyle = 'rgba(242, 193, 78, 0.12)';
      ctx.fillRect(x + 16, ry - 20, w - 32, 30);
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(x + 16, ry - 20, 3, 30);
    }
    const affordable = row.kind === 'sell' || state.money >= row.price;
    text(ctx, row.label, x + 32, ry, 16, affordable ? PALETTE.text : PALETTE.faint);
    text(ctx, row.detail, x + 250, ry, 13, PALETTE.muted);
    if (row.kind !== 'sell') text(ctx, `$${row.price}`, x + w - 32, ry, 16, affordable ? PALETTE.gold : PALETTE.faint, 'right');
  }
}

/** The log: the day's catches, hour by hour, and what they came to. */
export function drawLog(ctx, state) {
  if (!state.logOpen) return;
  const x = PANEL.x - 40;
  const y = 92;
  const w = PANEL.w + 80;
  const entries = state.log.slice(-12).reverse();
  const h = 130 + entries.length * 26;
  panel(ctx, x, y, w, h);
  text(ctx, 'LOG', x + 28, y + 40, 20, PALETTE.text, 'left', FONT_DISPLAY);
  const dayTotal = state.box.reduce((sum, fish) => sum + fish.value, 0);
  text(ctx, `in the box: $${dayTotal}`, x + w - 28, y + 40, 16, PALETTE.gold, 'right');
  text(ctx, 'L close', x + 28, y + 64, 13, PALETTE.faint);
  if (entries.length === 0) text(ctx, 'Nothing landed yet. Cast and wait.', x + 28, y + 100, 15, PALETTE.muted);
  for (let i = 0; i < entries.length; i += 1) {
    const row = entries[i];
    const ry = y + 96 + i * 26;
    const hh = String(Math.floor(row.hour)).padStart(2, '0');
    const mm = String(Math.floor((row.hour % 1) * 60)).padStart(2, '0');
    text(ctx, `${hh}:${mm}`, x + 32, ry, 14, PALETTE.faint);
    text(ctx, row.name, x + 92, ry, 15, PALETTE.text);
    text(ctx, `${row.weight.toFixed(2)} lb`, x + 280, ry, 15, PALETTE.muted);
    text(ctx, `$${row.value}`, x + w - 32, ry, 15, PALETTE.gold, 'right');
  }
}

/** The pause screen. */
export function drawPause(ctx, state) {
  if (!state.paused) return;
  ctx.fillStyle = 'rgba(4, 12, 18, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'PAUSED', FIELD.width / 2, 300, 56, PALETTE.text, 'center', FONT_DISPLAY);
  text(ctx, 'Esc to resume', FIELD.width / 2, 340, 18, PALETTE.muted, 'center');
  text(ctx, 'The tide waits. So does everything else.', FIELD.width / 2, 372, 14, PALETTE.faint, 'center');
}

/** The title card, shown over the water before the first cast. */
export function drawTitle(ctx) {
  text(ctx, 'HALOCLINE', FIELD.width / 2, 300, 76, PALETTE.text, 'center', FONT_DISPLAY);
  text(ctx, 'The line between the light and the deep.', FIELD.width / 2, 340, 12, PALETTE.muted, 'center');
}
