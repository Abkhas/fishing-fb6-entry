// Drawing the world around the water: the sky and its light for the hour, the sea and its
// waves, the pier the angler stands on, and the far shore. Every shape is a canvas path;
// nothing here is a loaded image.

import { FIELD, HORIZON_Y, PIER_Y, SURFACE_Y } from './config.js';
import { lightAt } from './time.js';

const MOON_X = 1010;
const SUN_X = 980;

function skyColors(light) {
  const night = ['#0a1424', '#152a3c'];
  const dusk = ['#3a2a45', '#c96a4a'];
  const day = ['#6fa8c9', '#cfe4ec'];
  if (light <= 0) return night;
  if (light < 0.5) {
    const t = light / 0.5;
    return [mixColor(night[0], dusk[0], t), mixColor(night[1], dusk[1], t)];
  }
  const t = (light - 0.5) / 0.5;
  return [mixColor(dusk[0], day[0], t), mixColor(dusk[1], day[1], t)];
}

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((channel, index) => Math.round(channel + (cb[index] - channel) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawSky(ctx, state, light) {
  const [top, bottom] = skyColors(light);
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 20);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, HORIZON_Y + 20);

  // Stars at night, a few fixed ones so they do not flicker.
  if (light < 0.35) {
    ctx.fillStyle = `rgba(235, 244, 255, ${(0.35 - light) * 2})`;
    for (let i = 0; i < 46; i += 1) {
      const x = ((i * 197) % FIELD.width) + 13;
      const y = ((i * 89) % (HORIZON_Y - 60)) + 8;
      const r = i % 7 === 0 ? 1.6 : 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The sun by day, the moon by night: the same arc, one or the other.
  if (light > 0.15) {
    const glow = ctx.createRadialGradient(SUN_X, HORIZON_Y - 120, 10, SUN_X, HORIZON_Y - 120, 150);
    glow.addColorStop(0, `rgba(255, 214, 150, ${0.55 * light})`);
    glow.addColorStop(1, 'rgba(255, 214, 150, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(SUN_X - 150, HORIZON_Y - 270, 300, 300);
    ctx.fillStyle = `rgba(255, 236, 200, ${0.5 + light * 0.5})`;
    ctx.beginPath();
    ctx.arc(SUN_X, HORIZON_Y - 120, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  if (light < 0.5) {
    const dim = 1 - light * 2;
    ctx.fillStyle = `rgba(226, 234, 245, ${0.7 * dim + 0.1})`;
    ctx.beginPath();
    ctx.arc(MOON_X, HORIZON_Y - 150, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bottom;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(MOON_X + 9, HORIZON_Y - 157, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // The far shore: a low headland and a few pines.
  ctx.fillStyle = rgba('#16262b', 0.82);
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.lineTo(0, HORIZON_Y - 26);
  ctx.bezierCurveTo(140, HORIZON_Y - 52, 300, HORIZON_Y - 20, 470, HORIZON_Y - 30);
  ctx.bezierCurveTo(620, HORIZON_Y - 40, 760, HORIZON_Y - 8, 900, HORIZON_Y - 16);
  ctx.bezierCurveTo(1030, HORIZON_Y - 24, 1160, HORIZON_Y - 6, 1280, HORIZON_Y - 12);
  ctx.lineTo(1280, HORIZON_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgba('#101f22', 0.9);
  for (let i = 0; i < 14; i += 1) {
    const x = 40 + i * 90 + ((i * 37) % 40);
    const h = 14 + ((i * 13) % 18);
    ctx.beginPath();
    ctx.moveTo(x, HORIZON_Y - 10);
    ctx.lineTo(x + 6, HORIZON_Y - 10 - h);
    ctx.lineTo(x + 12, HORIZON_Y - 10);
    ctx.closePath();
    ctx.fill();
  }

  // The lighthouse on the point, its lamp on at night.
  const lx = 1120;
  const ly = HORIZON_Y - 16;
  ctx.fillStyle = '#cfd8da';
  ctx.fillRect(lx - 5, ly - 46, 10, 46);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(lx - 5, ly - 34, 10, 8);
  ctx.fillRect(lx - 5, ly - 18, 10, 8);
  ctx.fillStyle = '#2a3438';
  ctx.beginPath();
  ctx.moveTo(lx - 7, ly - 46);
  ctx.lineTo(lx, ly - 56);
  ctx.lineTo(lx + 7, ly - 46);
  ctx.closePath();
  ctx.fill();
  if (light < 0.5) {
    const beam = ctx.createRadialGradient(lx, ly - 48, 2, lx, ly - 48, 60);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.9)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(lx, ly - 48, 60, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clouds, slow and few.
  ctx.fillStyle = rgba('#f0e6dc', light > 0.4 ? 0.28 : 0.1);
  for (let i = 0; i < 5; i += 1) {
    const x = 80 + i * 250;
    const y = 54 + ((i * 41) % 90);
    const w = 110 + (i % 3) * 30;
    ctx.beginPath();
    ctx.ellipse(x, y, w, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.5, y - 8, w * 0.55, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The sea: the water below the horizon, lit rows of waves, and the glints that ride them. */
function drawSea(ctx, state, light, clock) {
  const top = mixColor('#0b2531', '#2e6a80', light * 0.7);
  const bottom = mixColor('#050e17', '#0e3344', light * 0.5);
  const sea = ctx.createLinearGradient(0, HORIZON_Y, 0, FIELD.height);
  sea.addColorStop(0, top);
  sea.addColorStop(0.45, mixColor('#081a24', '#1c4c60', light * 0.6));
  sea.addColorStop(1, bottom);
  ctx.fillStyle = sea;
  ctx.fillRect(0, HORIZON_Y, FIELD.width, FIELD.height - HORIZON_Y);

  // The sun or moon path on the water.
  if (light > 0.15) {
    ctx.fillStyle = `rgba(255, 220, 170, ${0.12 * light})`;
    for (let i = 0; i < 16; i += 1) {
      const y = HORIZON_Y + 8 + i * 26;
      const w = 20 + i * 10;
      ctx.fillRect(SUN_X - w / 2 + Math.sin(clock * 0.6 + i) * 8, y, w, 2);
    }
  }

  // Wave rows: short strokes, brighter near the top.
  for (let row = 0; row < 13; row += 1) {
    const y = HORIZON_Y + 10 + row * 30;
    const alpha = 0.05 + (1 - row / 13) * 0.12 * (0.4 + light * 0.6);
    ctx.strokeStyle = `rgba(190, 230, 235, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const drift = (clock * (6 + row * 2)) % 120;
    for (let x = -120 + drift; x < FIELD.width + 120; x += 120) {
      const wobble = Math.sin((x + row * 40) * 0.02 + clock * 0.8) * 4;
      ctx.moveTo(x, y + wobble);
      ctx.quadraticCurveTo(x + 18, y - 3 + wobble, x + 40, y + wobble);
      ctx.quadraticCurveTo(x + 62, y + 3 + wobble, x + 84, y + wobble);
    }
    ctx.stroke();
  }
}

/** The pier: planks under the angler, posts into the water, a lamp at the end. */
function drawPier(ctx, state, light) {
  const y = PIER_Y;
  ctx.fillStyle = '#2b2119';
  ctx.fillRect(0, y, 340, 16);
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(0, y, 340, 10);
  ctx.strokeStyle = 'rgba(20, 14, 9, 0.7)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 340; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 10);
    ctx.stroke();
  }
  // Posts, each with its reflection.
  for (let i = 0; i < 5; i += 1) {
    const x = 30 + i * 72;
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x, y + 10, 10, 60);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(x + 1, y + 12, 2, 52);
  }
  // The lamp at the pier's end.
  ctx.fillStyle = '#1e1812';
  ctx.fillRect(318, y - 92, 6, 92);
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(300, y - 96, 42, 6);
  const lampOn = light < 0.55;
  if (lampOn) {
    const glow = ctx.createRadialGradient(321, y - 84, 2, 321, y - 84, 44);
    glow.addColorStop(0, 'rgba(255, 222, 150, 0.75)');
    glow.addColorStop(1, 'rgba(255, 222, 150, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(321, y - 84, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lampOn ? '#ffe2a0' : '#7a7666';
  ctx.fillRect(316, y - 88, 10, 10);
}

/** The angler on the pier: hat, shoulders, boots, and the rod arm. */
function drawAngler(ctx, state, light) {
  const x = 150;
  const y = PIER_Y;
  ctx.save();
  ctx.translate(x, y);
  // Body.
  ctx.fillStyle = '#26323a';
  ctx.beginPath();
  ctx.ellipse(0, -54, 20, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(-18, -70);
  ctx.quadraticCurveTo(0, -84, 18, -70);
  ctx.lineTo(22, -14);
  ctx.quadraticCurveTo(0, -6, -22, -14);
  ctx.closePath();
  ctx.fill();
  // Head and hat.
  ctx.fillStyle = '#d9b18c';
  ctx.beginPath();
  ctx.arc(0, -86, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a4630';
  ctx.beginPath();
  ctx.ellipse(0, -94, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -100, 12, 9, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // The arm, and the rod that the line runs from.
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -60);
  ctx.lineTo(38, -52);
  ctx.stroke();
  ctx.strokeStyle = '#3c2e1e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, -46);
  ctx.quadraticCurveTo(70, -66, 86, -54);
  ctx.stroke();
  ctx.restore();
}

/** Everything behind the action: sky, sea, pier, angler. */
export function drawBackdrop(ctx, state, clock) {
  const light = lightAt(state.daySeconds);
  drawSky(ctx, state, light);
  drawSea(ctx, state, light, clock);
  drawPier(ctx, state, light);
  drawAngler(ctx, state, light);
  return light;
}
