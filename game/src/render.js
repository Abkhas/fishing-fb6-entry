// Drawing the action: the line from the rod tip, the float, the fish under it, the splash,
// and the frame's own shake when a fish runs. The backdrop comes from scene.js and the
// interface from hud.js; this file is the water between them.

import { FIELD, PALETTE, SURFACE_Y } from './config.js';
import { drawBackdrop } from './scene.js';
import { drawFishShape, drawHookedFish } from './fishArt.js';
import { ROD_TIP, bobberAt } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Where a breaching fish's mouth is: the front of the body, turned by its tilt. */
  function breachMouth(breach) {
    const tilt = breach.tilt ?? -0.55;
    const r = breach.size * 0.5;
    return { x: breach.x + Math.cos(tilt) * r, y: breach.y + Math.sin(tilt) * r };
  }

  function drawLine(state, bob, clock) {
    // The line hangs from the tip to the float: taut while the fish runs, slack when it rests.
    const fight = state.phase === 'fight';
    const sag = fight ? (state.running ? 6 : 26) + state.tension * 10 : 14;
    const mouth = state.breach ? breachMouth(state.breach) : null;
    const endX = mouth ? mouth.x : bob.x;
    const endY = mouth ? mouth.y : bob.y + (fight ? 14 : 0);
    const midX = (ROD_TIP.x + endX) / 2;
    const midY = (ROD_TIP.y + endY) / 2 + (mouth ? 4 : sag) + Math.sin(clock * 0.6) * 1.5;
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = state.phase === 'fight' ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();
  }

  /** A giant fish out of the water: the foam, the spray, the drops, then the fish itself. */
  function drawBreach(state) {
    const breach = state.breach;
    if (!breach) return;
    const tilt = breach.tilt ?? -0.55;
    const x = breach.x;
    ctx.save();
    // The ring of foam where it left the water.
    ctx.strokeStyle = 'rgba(214, 240, 244, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(x, SURFACE_Y + 4, breach.size * 0.55, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(214, 240, 244, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, SURFACE_Y + 6, breach.size * 0.8, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    // The spray column.
    for (let i = 0; i < 26; i += 1) {
      const t = i / 26;
      const side = i % 2 === 0 ? 1 : -1;
      const sx = x + side * (24 + t * breach.size * 0.62);
      const sy = SURFACE_Y - 6 - ((i * 37) % 120) * (0.4 + t);
      const alpha = 0.5 * (1 - t) + 0.12;
      ctx.fillStyle = `rgba(222, 244, 248, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 4 + (i % 5) * 2.4, 9 + (i % 4) * 4, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // The drops.
    for (let i = 0; i < 40; i += 1) {
      const a = -0.2 - (i / 40) * 2.6;
      const d = 40 + ((i * 53) % 150);
      const dx = x + Math.cos(a) * d * 1.3;
      const dy = SURFACE_Y + Math.sin(a) * d;
      ctx.fillStyle = 'rgba(226, 246, 250, 0.65)';
      ctx.beginPath();
      ctx.arc(dx, dy, 1.4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    // The fish, nose to the sky.
    ctx.translate(x, breach.y);
    ctx.rotate(tilt);
    drawFishShape(ctx, breach, 0, 0, breach.size);
    ctx.restore();
  }

  function drawBobber(state, bob) {
    const under = state.phase === 'fight' || state.phase === 'bite';
    const y = under ? SURFACE_Y + 2 : bob.y;
    ctx.save();
    ctx.translate(bob.x, y);
    // A few rings on the water around it.
    ctx.strokeStyle = 'rgba(190, 230, 235, 0.28)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 2, 10 + i * 9, 3 + i * 2.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#e0604d';
    ctx.beginPath();
    ctx.arc(0, 0, 6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f2f0e6';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-1, -12, 2, 8);
    ctx.restore();
  }

  function drawSplash(state) {
    for (const drop of state.splash) {
      const alpha = Math.max(0, 1 - drop.age / drop.life);
      ctx.fillStyle = `rgba(200, 235, 240, ${alpha * 0.8})`;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFishUnder(state) {
    if (!state.fish) return;
    const bob = bobberAt(state.depth);
    const fighting = state.phase === 'fight';
    const wiggle = fighting ? Math.sin(state.wiggle * 2.2) * 0.12 : Math.sin(state.wiggle * 0.8) * 0.05;
    const length = 26 + state.fish.species.length * 0.9;
    const x = bob.x + (fighting ? Math.sin(state.wiggle * 1.7) * 14 : 0);
    const y = bob.y + 34 + state.fish.species.length * 0.22;
    drawHookedFish(ctx, state.fish, x, y, length, wiggle);
  }

  /** One frame: the backdrop, the line and its fish, the splash, then the interface. */
  function draw(state, clock, drawHud) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // A run shakes the frame a little.
    const shake = state.phase === 'fight' && state.running ? Math.sin(clock * 47) * 1.6 : 0;
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x + shake * view.scale, view.y);
    drawBackdrop(ctx, state, clock);
    const bob = bobberAt(state.depth);
    drawLine(state, bob, clock);
    if (!state.breach) drawBobber(state, bob);
    drawFishUnder(state);
    drawSplash(state);
    drawBreach(state);
    drawHud(ctx, state, clock);
    // Vignette: the corners fall away.
    const vignette = ctx.createRadialGradient(FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.45, FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.9);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize };
}
