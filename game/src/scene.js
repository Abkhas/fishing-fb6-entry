// Drawing the world around the water: the sky and its light for the hour, the sea and its
// waves, the pier the angler stands on, and the far shore. Every shape is a canvas path;
// nothing here is a loaded image.

import { FIELD, HORIZON_Y, PIER_Y, SURFACE_Y } from './config.js';
import { lightAt } from './time.js';
import { spotById } from './spots.js';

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

  drawFarSpot(ctx, state, light);
}

/** The far shape of each spot: a volcano, a glacier, a jungle line, a ring of lagoon rocks. */
function drawFarSpot(ctx, state, light) {
  const spot = spotById(state.spot);
  if (spot.id === 'volcano') {
    // The cone, its glow, its smoke.
    const cx = 760;
    const base = HORIZON_Y;
    const glow = ctx.createRadialGradient(cx, base - 90, 4, cx, base - 90, 220);
    glow.addColorStop(0, `rgba(255, 120, 60, ${0.45 + (1 - light) * 0.3})`);
    glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 220, base - 310, 440, 320);
    ctx.fillStyle = rgba('#1c1414', 0.95);
    ctx.beginPath();
    ctx.moveTo(cx - 250, base);
    ctx.lineTo(cx - 70, base - 150);
    ctx.lineTo(cx - 34, base - 176);
    ctx.lineTo(cx, base - 168);
    ctx.lineTo(cx + 40, base - 178);
    ctx.lineTo(cx + 80, base - 146);
    ctx.lineTo(cx + 260, base);
    ctx.closePath();
    ctx.fill();
    // The rim, lit from inside.
    ctx.fillStyle = `rgba(255, 130, 60, ${0.55 + (1 - light) * 0.35})`;
    ctx.beginPath();
    ctx.moveTo(cx - 34, base - 176);
    ctx.lineTo(cx, base - 168);
    ctx.lineTo(cx + 40, base - 178);
    ctx.lineTo(cx + 26, base - 164);
    ctx.lineTo(cx - 22, base - 162);
    ctx.closePath();
    ctx.fill();
    // Smoke, drifting up and left.
    for (let i = 0; i < 7; i += 1) {
      const t = i / 7;
      const sx = cx - 10 - t * 140;
      const sy = base - 190 - t * 120;
      ctx.fillStyle = `rgba(40, 34, 40, ${0.34 * (1 - t) + 0.06})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 18 + t * 42, 10 + t * 24, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Embers in the air at dusk.
    if (light < 0.65) {
      ctx.fillStyle = `rgba(255, 150, 80, ${0.7 * (1 - light)})`;
      for (let i = 0; i < 16; i += 1) {
        const ex = cx - 160 + ((i * 83) % 320);
        const ey = base - 60 - ((i * 47) % 170);
        ctx.beginPath();
        ctx.arc(ex, ey, i % 4 === 0 ? 2 : 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (spot.id === 'strait') {
    ctx.fillStyle = rgba('#cfe6ee', 0.55);
    ctx.beginPath();
    ctx.moveTo(0, HORIZON_Y);
    ctx.lineTo(0, HORIZON_Y - 90);
    ctx.lineTo(120, HORIZON_Y - 120);
    ctx.lineTo(260, HORIZON_Y - 84);
    ctx.lineTo(380, HORIZON_Y - 110);
    ctx.lineTo(520, HORIZON_Y - 60);
    ctx.lineTo(560, HORIZON_Y);
    ctx.closePath();
    ctx.fill();
  } else if (spot.id === 'mangrove') {
    ctx.fillStyle = rgba('#12281e', 0.95);
    for (let i = 0; i < 22; i += 1) {
      const x = i * 62 + ((i * 29) % 30);
      const h = 30 + ((i * 17) % 36);
      ctx.beginPath();
      ctx.ellipse(x, HORIZON_Y - h * 0.4, 30, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spot.id === 'lagoon') {
    ctx.strokeStyle = rgba('#20343e', 0.9);
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(FIELD.width * 0.62, HORIZON_Y + 14, 104, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
  } else if (spot.id === 'reef') {
    ctx.fillStyle = rgba('#1e3a3a', 0.85);
    for (let i = 0; i < 9; i += 1) {
      const x = 60 + i * 140;
      ctx.beginPath();
      ctx.ellipse(x, HORIZON_Y - 4, 46, 14, 0, Math.PI, 0);
      ctx.fill();
    }
  } else if (spot.id === 'kelp') {
    ctx.strokeStyle = rgba('#173a2a', 0.9);
    ctx.lineWidth = 5;
    for (let i = 0; i < 20; i += 1) {
      const x = 20 + i * 64;
      ctx.beginPath();
      ctx.moveTo(x, HORIZON_Y);
      ctx.quadraticCurveTo(x + 14, HORIZON_Y - 50, x + 4, HORIZON_Y - 96);
      ctx.stroke();
    }
  }
}

/** The near bottom of the sea, dressed for the spot: coral, vents, kelp, ice, roots, glow. */
function drawFloor(ctx, state, light, clock) {
  const spot = spotById(state.spot);
  const floorY = 700;
  if (spot.floor === 'coral') {
    for (let i = 0; i < 14; i += 1) {
      const x = 20 + i * 92 + ((i * 37) % 40);
      const h = 26 + ((i * 23) % 46);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(214, 110, 96, 0.55)' : i % 3 === 1 ? 'rgba(120, 90, 160, 0.5)' : 'rgba(90, 170, 140, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x, floorY, 28, h, 0, Math.PI, 0);
      ctx.fill();
    }
  } else if (spot.floor === 'lava') {
    for (let i = 0; i < 9; i += 1) {
      const x = 70 + i * 140;
      const h = 30 + ((i * 31) % 50);
      ctx.fillStyle = 'rgba(24, 16, 16, 0.9)';
      ctx.beginPath();
      ctx.moveTo(x - 26, floorY);
      ctx.lineTo(x - 8, floorY - h);
      ctx.lineTo(x + 4, floorY - h - 12);
      ctx.lineTo(x + 16, floorY - h);
      ctx.lineTo(x + 30, floorY);
      ctx.closePath();
      ctx.fill();
      const pulse = 0.5 + Math.sin(clock * 1.4 + i) * 0.2;
      ctx.fillStyle = `rgba(255, 120, 50, ${pulse * (0.5 + (1 - light) * 0.4)})`;
      ctx.beginPath();
      ctx.ellipse(x + 4, floorY - h - 12, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spot.floor === 'kelp') {
    ctx.strokeStyle = 'rgba(40, 110, 70, 0.65)';
    ctx.lineWidth = 7;
    for (let i = 0; i < 18; i += 1) {
      const x = 10 + i * 72;
      const sway = Math.sin(clock * 0.6 + i) * 12;
      ctx.beginPath();
      ctx.moveTo(x, floorY + 10);
      ctx.bezierCurveTo(x + 20, floorY - 60, x - 30 + sway, floorY - 140, x + sway, floorY - 220);
      ctx.stroke();
    }
  } else if (spot.floor === 'ice') {
    for (let i = 0; i < 7; i += 1) {
      const x = 60 + i * 180;
      const y = 620 + ((i * 43) % 80);
      ctx.fillStyle = 'rgba(200, 232, 240, 0.2)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 70, y - 18);
      ctx.lineTo(x + 130, y + 4);
      ctx.lineTo(x + 50, y + 20);
      ctx.closePath();
      ctx.fill();
    }
  } else if (spot.floor === 'roots') {
    ctx.strokeStyle = 'rgba(52, 38, 24, 0.85)';
    ctx.lineWidth = 9;
    for (let i = 0; i < 12; i += 1) {
      const x = 20 + i * 108;
      ctx.beginPath();
      ctx.moveTo(x, floorY + 20);
      ctx.quadraticCurveTo(x + 30, floorY - 60, x + 10 + Math.sin(clock * 0.4 + i) * 8, floorY - 120);
      ctx.stroke();
    }
  } else if (spot.floor === 'pearl') {
    for (let i = 0; i < 16; i += 1) {
      const x = 30 + i * 80;
      const y = 640 + ((i * 37) % 60);
      const glow = 0.35 + Math.sin(clock * 0.8 + i) * 0.15;
      ctx.fillStyle = `rgba(216, 216, 255, ${glow})`;
      ctx.beginPath();
      ctx.arc(x, y, 5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spot.floor === 'void') {
    const dark = ctx.createLinearGradient(0, 520, 0, FIELD.height);
    dark.addColorStop(0, 'rgba(4, 8, 14, 0)');
    dark.addColorStop(1, 'rgba(4, 8, 14, 0.9)');
    ctx.fillStyle = dark;
    ctx.fillRect(0, 520, FIELD.width, FIELD.height - 520);
    ctx.fillStyle = 'rgba(120, 140, 255, 0.35)';
    for (let i = 0; i < 10; i += 1) {
      const x = 80 + i * 120;
      const y = 600 + ((i * 41) % 90);
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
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
  // The rod: it stands easy, and it bends hard when a big fish runs.
  const bend = state.phase === 'fight' ? Math.min(1, state.tension) * 0.9 : 0;
  ctx.strokeStyle = '#3c2e1e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, -46);
  ctx.quadraticCurveTo(70, -66 + bend * 30, 86 + bend * 6, -54 + bend * 44);
  ctx.stroke();
  // The line leaves the tip: this is where render.js takes it.
  ctx.restore();
}

/** Everything behind the action: sky, sea, the spot's floor, pier, angler. */
export function drawBackdrop(ctx, state, clock) {
  const light = lightAt(state.daySeconds);
  drawSky(ctx, state, light);
  drawSea(ctx, state, light, clock);
  drawFloor(ctx, state, light, clock);
  drawPier(ctx, state, light);
  drawAngler(ctx, state, light);
  return light;
}
