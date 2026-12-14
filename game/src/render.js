// Drawing the action: the line from the rod tip, the float, the fish under it, the splash,
// and the frame's own shake when a fish runs. The backdrop comes from scene.js and the
// interface from hud.js; this file is the water between them.

import { FIELD, PALETTE, SURFACE_Y } from './config.js';
import { drawBackdrop } from './scene.js';
import { drawHookedFish } from './fishArt.js';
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

  function drawLine(state, bob, clock) {
    // The line hangs from the tip to the float: taut while the fish runs, slack when it rests.
    const fight = state.phase === 'fight';
    const sag = fight ? (state.running ? 6 : 26) + state.tension * 10 : 14;
    const endX = bob.x;
    const endY = bob.y + (fight ? 14 : 0);
    const midX = (ROD_TIP.x + endX) / 2;
    const midY = (ROD_TIP.y + endY) / 2 + sag + Math.sin(clock * 0.6) * 1.5;
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = state.phase === 'fight' ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();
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
    drawBobber(state, bob);
    drawFishUnder(state);
    drawSplash(state);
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
