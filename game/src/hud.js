// Drawing the interface: the HUD strip, the depth scale and its safe band, the cast bar,
// the market with its tabs, the journal, the ledger, the catch card with its three-way
// decision, and the cover's headline. Panels read the world's state and paint over it;
// nothing here changes the game.

import { FIELD, FONT, FONT_DISPLAY, PALETTE } from './config.js';
import { formatClock, phaseLabel, phaseAt } from './time.js';
import { baitById, HOOKS, LINES, REELS, RODS } from './gear.js';
import { spotById } from './spots.js';
import { speciesById } from './species.js';
import { MARKET_TABS } from './world.js';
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

/** The top strip: the spot, day and hour, phase, money, the tackle, the bait, the best fish. */
export function drawHud(ctx, state) {
  panel(ctx, 16, 14, FIELD.width - 32, 62);
  const phase = phaseAt(state.daySeconds);
  const spot = spotById(state.spot);
  text(ctx, `Day ${state.day}`, 34, 42, 20, PALETTE.text);
  text(ctx, formatClock(state.daySeconds), 34, 64, 16, PALETTE.muted);
  text(ctx, spot.name, 118, 42, 16, PALETTE.text);
  text(ctx, phaseLabel(phase), 118, 64, 14, PALETTE.muted);
  money(ctx, state.money, 248, 50);
  const inBox = state.box.reduce((sum, fish) => sum + fish.value, 0);
  text(ctx, `Box ${state.box.length} · $${inBox}`, 340, 50, 15, PALETTE.muted);
  text(ctx, `${RODS[state.rod].name} · ${LINES[state.line].name}`, 486, 50, 15, PALETTE.muted);
  text(ctx, `${baitById(state.bait).name} ×${state.baitCount}`, 700, 50, 15, PALETTE.muted);
  text(ctx, `Rep ${state.rep}`, 840, 50, 15, PALETTE.muted);
  if (state.best) {
    text(ctx, `Best: ${state.best.species.name} ${state.best.weight.toFixed(2)} lb`, 920, 50, 14, PALETTE.muted);
  } else {
    text(ctx, 'Best: none yet', 920, 50, 14, PALETTE.muted);
  }
  text(ctx, 'Space cast/reel · B market · J journal · K ledger · T travel · M sound', 1262, 68, 12, PALETTE.faint, 'right');
}

/** The depth scale down the left: shallow at the top, the sea floor at the bottom. */
export function drawDepthScale(ctx, state) {
  const x = 22;
  const top = 330;
  const bottom = 660;
  const spot = spotById(state.spot);
  const names = spot.floor === 'void'
    ? ['the shelf', 'the fall', 'the dark', 'the bottom']
    : spot.floor === 'ice'
      ? ['open water', 'the shelf', 'cold deep', 'the floor']
      : spot.floor === 'roots'
        ? ['the roots', 'the channel', 'the mud', 'the floor']
        : ['shallows', 'reef', 'the drop', 'sea floor'];
  ctx.strokeStyle = PALETTE.faint;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, bottom);
  ctx.stroke();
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
  // The meter's top is 1.2, the highest tension the fight can reach, so a 114% line still fits.
  const scale = 1.2;
  const safeTop = (1 - 0.78 / scale) * h;
  const safeBottom = (1 - 0.32 / scale) * h;
  ctx.fillStyle = 'rgba(88, 201, 138, 0.28)';
  ctx.fillRect(x, y + 20 + safeTop, w, safeBottom - safeTop);
  const tear = (1 - Math.min(scale, line.snap) / scale) * h;
  ctx.fillStyle = 'rgba(224, 96, 77, 0.6)';
  ctx.fillRect(x, y + 20, w, tear);
  ctx.strokeStyle = PALETTE.red;
  ctx.beginPath();
  ctx.moveTo(x, y + 20 + tear);
  ctx.lineTo(x + w, y + 20 + tear);
  ctx.stroke();
  const level = Math.min(scale, state.tension) / scale * h;
  const color = state.tension > line.snap ? PALETTE.red : state.tension >= 0.32 ? PALETTE.green : PALETTE.amber;
  ctx.fillStyle = color;
  ctx.fillRect(x + w * 0.3, y + 20 + h - level, w * 0.4, level);
  text(ctx, `tears at ${Math.round(line.snap * 100)}%`, x, y + h + 30, 11, PALETTE.faint);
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

/** The catch card: the fish, its name, weight, worth, and the three-way decision. */
export function drawCatchCard(ctx, state) {
  if (state.phase !== 'caught' || !state.caught) return;
  const fish = state.caught;
  const x = PANEL.x;
  const y = PANEL.y;
  const w = PANEL.w;
  const h = 330;
  panel(ctx, x, y, w, h);
  drawFishShape(ctx, fish, x + w - 170, y + 96, 290);
  text(ctx, 'CAUGHT', x + 40, y + 40, 14, PALETTE.gold);
  text(ctx, fish.species.name, x + 40, y + 76, 34, PALETTE.text, 'left', FONT_DISPLAY);
  text(ctx, `${fish.weight.toFixed(2)} lb · ${fish.species.apex ? 'APEX' : `${fish.species.spots.includes('any') ? 'wanders everywhere' : fish.species.spots.map((id) => spotById(id).name).join(', ')}`}`, x + 40, y + 106, 15, PALETTE.muted);
  text(ctx, `$${fish.value} at the market`, x + 40, y + 132, 20, PALETTE.gold);
  text(ctx, fish.species.blurb, x + 40, y + 158, 13, PALETTE.muted);

  const values = state.decisionValues ? state.decisionValues() : null;
  const options = [
    { key: '1', label: 'SELL', value: `$${values ? values.sell : fish.value}`, note: 'boxed, sold at market', on: true },
    {
      key: '2',
      label: 'HOLD',
      value: values && values.order ? `$${values.hold}` : '—',
      note: values && values.order ? `${values.order.customer} · ${values.need} more` : 'no open order wants it',
      on: Boolean(values && values.order),
    },
    { key: '3', label: 'RELEASE', value: `+${values ? values.release : 1} rep`, note: 'back to the water', on: true },
  ];
  for (let i = 0; i < 3; i += 1) {
    const option = options[i];
    const ox = x + 26 + i * 212;
    const oy = y + 196;
    const ow = 196;
    const oh = 108;
    const selected = state.decision === i;
    ctx.fillStyle = selected ? 'rgba(242, 193, 78, 0.14)' : 'rgba(255, 255, 255, 0.04)';
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelLine;
    ctx.lineWidth = selected ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(ox, oy, ow, oh, 8);
    ctx.fill();
    ctx.stroke();
    text(ctx, option.key, ox + 14, oy + 24, 13, PALETTE.faint);
    text(ctx, option.label, ox + 34, oy + 24, 15, option.on ? PALETTE.text : PALETTE.faint);
    text(ctx, option.value, ox + 14, oy + 60, 26, option.on ? PALETTE.gold : PALETTE.faint, 'left', FONT_DISPLAY);
    text(ctx, option.note, ox + 14, oy + 84, 12, PALETTE.muted);
  }
  text(ctx, '← → choose · 1 2 3 or Space decide', x + 40, y + h - 16, 12, PALETTE.faint);
}

/** The market: tabs across the top, then the tab's rows, the picked one lit. */
export function drawMarket(ctx, state) {
  if (!state.marketOpen) return;
  const rows = state.marketRows();
  const x = PANEL.x - 40;
  const y = 92;
  const w = PANEL.w + 80;
  const visible = 12;
  const h = 150 + Math.min(visible, Math.max(1, rows.length)) * 30;
  panel(ctx, x, y, w, h);
  text(ctx, 'MARKET', x + 28, y + 40, 20, PALETTE.text, 'left', FONT_DISPLAY);
  text(ctx, `money $${state.money}`, x + w - 28, y + 40, 16, PALETTE.gold, 'right');
  // Tabs.
  let tx = x + 28;
  for (let i = 0; i < MARKET_TABS.length; i += 1) {
    const active = i === state.marketTab;
    text(ctx, MARKET_TABS[i], tx, y + 70, 14, active ? PALETTE.gold : PALETTE.faint);
    if (active) {
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(tx, y + 76, ctx.measureText(MARKET_TABS[i]).width, 2);
    }
    tx += ctx.measureText(MARKET_TABS[i]).width + 22;
  }
  text(ctx, '← → tab · ↑ ↓ choose · Space buy · B close', x + w - 28, y + 70, 12, PALETTE.faint, 'right');

  if (rows.length === 0) {
    text(ctx, 'Nothing here yet. Catch something worth selling.', x + 28, y + 112, 15, PALETTE.muted);
    return;
  }
  // A window of rows around the picked one, so a long stock list still fits.
  let start = Math.max(0, state.marketIndex - Math.floor(visible / 2));
  start = Math.min(start, Math.max(0, rows.length - visible));
  if (start > 0) text(ctx, `▲ ${start} more`, x + w - 28, y + 100, 11, PALETTE.faint, 'right');
  for (let i = start; i < Math.min(rows.length, start + visible); i += 1) {
    const row = rows[i];
    const ry = y + 116 + (i - start) * 30;
    if (i === state.marketIndex) {
      ctx.fillStyle = 'rgba(242, 193, 78, 0.12)';
      ctx.fillRect(x + 16, ry - 20, w - 32, 27);
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(x + 16, ry - 20, 3, 27);
    }
    const affordable = row.kind === 'sell' || row.kind === 'order' || state.money >= row.price;
    text(ctx, row.label, x + 32, ry, 15, affordable ? PALETTE.text : PALETTE.faint);
    text(ctx, row.detail, x + 236, ry, 12, PALETTE.muted);
    if (row.kind !== 'sell') {
      text(ctx, row.kind === 'order' ? `pays $${row.price}` : `$${row.price}`, x + w - 32, ry, 15, affordable ? PALETTE.gold : PALETTE.faint, 'right');
    }
  }
  if (start + visible < rows.length) text(ctx, `▼ ${rows.length - start - visible} more`, x + w - 28, y + h - 12, 11, PALETTE.faint, 'right');
}

/** The journal: every species landed, with its count and its best, then the last catches. */
export function drawJournal(ctx, state) {
  if (!state.journalOpen) return;
  const x = PANEL.x - 40;
  const y = 92;
  const w = PANEL.w + 80;
  const h = 560;
  panel(ctx, x, y, w, h);
  text(ctx, 'JOURNAL', x + 28, y + 40, 20, PALETTE.text, 'left', FONT_DISPLAY);
  const seen = Object.values(state.journal);
  text(ctx, `${seen.length} species landed`, x + w - 28, y + 40, 16, PALETTE.gold, 'right');
  text(ctx, 'J close', x + 28, y + 64, 13, PALETTE.faint);

  const entries = Object.entries(state.journal).sort((a, b) => b[1].count - a[1].count).slice(0, 12);
  if (entries.length === 0) text(ctx, 'Nothing landed yet. Cast and wait.', x + 28, y + 110, 15, PALETTE.muted);
  for (let i = 0; i < entries.length; i += 1) {
    const [id, row] = entries[i];
    const ry = y + 100 + i * 24;
    const apex = speciesById(id)?.apex;
    text(ctx, apex ? '◆' : '·', x + 32, ry, 13, apex ? PALETTE.gold : PALETTE.faint);
    text(ctx, row.name, x + 54, ry, 14, PALETTE.text);

    text(ctx, `×${row.count}`, x + 260, ry, 13, PALETTE.muted);
    text(ctx, `best ${row.best.toFixed(2)} lb`, x + 330, ry, 13, PALETTE.muted);
  }

  // The last catches, in the right column.
  const lx = x + 470;
  text(ctx, 'LAST CATCHES', lx, y + 94, 12, PALETTE.faint);
  const recent = state.log.slice(-15).reverse();
  for (let i = 0; i < recent.length; i += 1) {
    const row = recent[i];
    const ry = y + 120 + i * 24;
    const hh = String(Math.floor(row.hour)).padStart(2, '0');
    const mm = String(Math.floor((row.hour % 1) * 60)).padStart(2, '0');
    text(ctx, `${hh}:${mm}`, lx, ry, 12, PALETTE.faint);
    text(ctx, row.name, lx + 48, ry, 13, PALETTE.text);
    text(ctx, `${row.weight.toFixed(2)} lb`, lx + 190, ry, 13, PALETTE.muted);
    text(ctx, `$${row.value}`, x + w - 28, ry, 13, PALETTE.gold, 'right');
  }
}

/** The ledger: what the days paid, what they cost, and where the money stands. */
export function drawLedger(ctx, state) {
  if (!state.ledgerOpen) return;
  const x = PANEL.x - 40;
  const y = 92;
  const w = PANEL.w + 80;
  const h = 420;
  panel(ctx, x, y, w, h);
  text(ctx, 'LEDGER', x + 28, y + 40, 20, PALETTE.text, 'left', FONT_DISPLAY);
  text(ctx, `money $${state.money}`, x + w - 28, y + 40, 16, PALETTE.gold, 'right');
  text(ctx, 'K close', x + 28, y + 64, 13, PALETTE.faint);
  const totals = [
    ['earned all told', `$${state.totalEarned}`],
    ['today', `$${state.dayEarned} in · $${state.daySpent} out`],
    ['reputation', `${state.rep}`],
    ['orders filled', `${state.fulfilled.length}`],
  ];
  for (let i = 0; i < totals.length; i += 1) {
    const tx = x + 28 + i * 190;
    text(ctx, totals[i][0], tx, y + 100, 11, PALETTE.faint);
    text(ctx, totals[i][1], tx, y + 122, 16, PALETTE.text);
  }
  text(ctx, 'DAY', x + 28, y + 156, 11, PALETTE.faint);
  text(ctx, 'EARNED', x + 140, y + 156, 11, PALETTE.faint);
  text(ctx, 'SPENT', x + 280, y + 156, 11, PALETTE.faint);
  text(ctx, 'REP', x + 400, y + 156, 11, PALETTE.faint);
  const rows = state.ledger.slice(-10).reverse();
  if (rows.length === 0) text(ctx, 'No days closed yet. The first one is still running.', x + 28, y + 190, 14, PALETTE.muted);
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const ry = y + 186 + i * 24;
    text(ctx, `Day ${row.day}`, x + 28, ry, 14, PALETTE.muted);
    text(ctx, `$${row.earned}`, x + 140, ry, 14, PALETTE.gold);
    text(ctx, `$${row.spent}`, x + 280, ry, 14, PALETTE.muted);
    text(ctx, `+${row.rep}`, x + 400, ry, 14, PALETTE.green);
  }
  text(ctx, 'The box sells itself at the end of the day. Orders pay on the day they fill.', x + 28, y + h - 20, 12, PALETTE.faint);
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

/** The cover's headline and footer: the priced decision, and what the sea holds. */
export function drawCoverBanner(ctx, state) {
  const banner = state.coverBanner;
  if (!banner) return;
  const x = 40;
  const y = FIELD.height - 160;
  const w = FIELD.width - 80;
  panel(ctx, x, y, w, 92);
  text(ctx, 'SELL / HOLD / RELEASE', x + 24, y + 26, 12, PALETTE.gold);
  text(ctx, banner.headline, x + 24, y + 66, 34, PALETTE.text, 'left', FONT_DISPLAY);
  text(ctx, banner.subline, x + w - 24, y + 66, 14, PALETTE.muted, 'right');

  ctx.fillStyle = 'rgba(6, 16, 24, 0.78)';
  ctx.fillRect(0, FIELD.height - 40, FIELD.width, 40);
  text(ctx, banner.footer, FIELD.width / 2, FIELD.height - 15, 15, PALETTE.text, 'center');
  text(ctx, banner.footerRight, FIELD.width - 24, FIELD.height - 15, 12, PALETTE.faint, 'right');
}
