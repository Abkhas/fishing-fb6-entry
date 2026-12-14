// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there.
//
// ?seed=N fixes the day's random draws. ?shot=cover|market|journal|ledger stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.

import { FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createSave } from './storage.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';
import { drawBite, drawCastBar, drawCatchCard, drawCoverBanner, drawDepthScale, drawHud, drawJournal, drawLedger, drawMarket, drawMessage, drawPause, drawTensionMeter, drawTitle } from './hud.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
// A screenshot session starts from a clean save so the shots show the staged state only.
const save = shot ? null : createSave();

const canvas = document.getElementById('game');
const world = createWorld(createRandom(seed), save);
const renderer = createRenderer(canvas);
const sound = createSound();
const input = createInput(canvas);

let clock = 0;
let titleSeen = false;
let titleTimer = 6;
let titleOn = true;

function hud(ctx, state) {
  drawHud(ctx, state);
  drawDepthScale(ctx, state);
  if (state.phase === 'fight' || state.tension > 0) drawTensionMeter(ctx, state);
  drawCastBar(ctx, state);
  drawBite(ctx, state);
  drawCatchCard(ctx, state);
  drawMarket(ctx, state);
  drawJournal(ctx, state);
  drawLedger(ctx, state);
  drawPause(ctx, state);
  drawMessage(ctx, state);
  drawCoverBanner(ctx, state);
  if (titleOn && !titleSeen && titleTimer > 0 && state.phase === 'idle' && !state.marketOpen && !state.journalOpen && !state.ledgerOpen) drawTitle(ctx);
}

function runShot(name) {
  titleOn = false;
  stageShot(name, world);
  // Paint once right away, then again on the next frames: the screenshot never catches a blank canvas.
  renderer.draw(world.state, (clock += 1 / 60), hud);
  let painted = 0;
  function paint() {
    clock += 1 / 60;
    renderer.draw(world.state, clock, hud);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * FIELD.width) / rect.width;
    const y = ((event.clientY - rect.top) * FIELD.height) / rect.height;
    world.castTarget(world.depthAt(x, y));
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const delta = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    clock += delta;
    if (titleTimer > 0 && !titleSeen) titleTimer -= delta;

    const actions = input.takeActions();
    if (actions.mute) sound.setMuted(!sound.isMuted());
    const events = world.press(actions);
    if (events) sound.play('buy');
    if (world.state.phase !== 'idle' || world.state.castCharge > 0) titleSeen = true;

    accumulator += delta;
    while (accumulator >= STEP) {
      const held = input.isDown();
      const before = world.state.reelHeld;
      const happened = world.step(STEP, held, actions.confirm);
      if (happened & 1) sound.play('bite');
      if (happened & 2) sound.play('hook');
      if (happened & 4) sound.play('land');
      if (happened & 16) sound.play('snap');
      if (happened & 64) sound.play('coin');
      if (!before && held && world.state.phase === 'fight') sound.play('reel');
      accumulator -= STEP;
    }

    renderer.draw(world.state, clock, hud);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
