// The screenshot scenes behind ?shot=cover|catch|shop|log. Each one puts the world into a
// state a real session reaches (a fight, a landed fish, a full shop, a day's log) and returns
// the clock to paint it at, so the screenshots show the game's own screens, not mock-ups:
// the world's own functions make the fish and the HUD draws from the same state.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { phaseAt } from './time.js';
import { SPECIES } from './species.js';
import { makeFish } from './fish.js';

/** Set the clock so the scene is painted at a chosen phase, and the session is some hours in. */
function setClock(state, phase) {
  const hour = { dawn: 6.4, day: 11.5, dusk: 18.3, night: 22.0 }[phase] ?? 11.5;
  const start = 5;
  let seconds = ((hour - start + 24) % 24) / 24 * 240;
  if (seconds < 0) seconds += 240;
  state.daySeconds = seconds;
  state.day = 2;
}

/** Push the world through its own rules long enough that a catch is on the hook. */
function stageFight(world, speciesId, size, seconds) {
  const state = world.state;
  state.phase = 'fight';
  state.fish = makeFish(SPECIES[speciesId], createRandom(7), size);
  state.depth = 0.52;
  state.aimDepth = 0.52;
  state.progress = 0.58;
  state.tension = 0.52;
  state.running = true;
  state.runTimer = 0.8;
  state.slack = 0;
  state.bait = 'shrimp';
  state.baitCount = 12;
  state.rod = 1;
  state.line = 1;
  state.money = 42;
  state.box = [
    makeFish(SPECIES.bass, createRandom(11), 0.5),
    makeFish(SPECIES.snapper, createRandom(12), 0.6),
    makeFish(SPECIES.sardine, createRandom(13), 0.4),
  ];
  state.log = [
    { name: 'Sardine', weight: 0.22, value: 1, hour: 8.2, species: 'sardine', size: 0.4 },
    { name: 'Bass', weight: 2.6, value: 10, hour: 9.1, species: 'bass', size: 0.5 },
    { name: 'Red Snapper', weight: 3.4, value: 17, hour: 10.4, species: 'snapper', size: 0.6 },
    { name: 'Mackerel', weight: 0.8, value: 3, hour: 11.0, species: 'mackerel', size: 0.45 },
  ];
  state.best = state.fish;
  setClock(state, 'day');
  void seconds;
}

/** A fish on the card, the box counted, the HUD busy. */
function stageCatch(world) {
  const state = world.state;
  state.fish = makeFish(SPECIES.moonfin, createRandom(21), 0.72);
  state.depth = 0.3;
  state.aimDepth = 0.3;
  state.phase = 'caught';
  state.caught = state.fish;
  state.caughtTimer = 0.4;
  state.fish = null;
  state.bait = 'glow';
  state.baitCount = 9;
  state.rod = 2;
  state.line = 2;
  state.money = 118;
  state.box = [
    makeFish(SPECIES.kingfish, createRandom(31), 0.62),
    makeFish(SPECIES.halibut, createRandom(32), 0.5),
    makeFish(SPECIES.moonfin, createRandom(33), 0.72),
  ];
  state.log = [
    { name: 'Halibut', weight: 7.1, value: 43, hour: 19.2, species: 'halibut', size: 0.5 },
    { name: 'Kingfish', weight: 11.4, value: 91, hour: 20.1, species: 'kingfish', size: 0.62 },
    { name: 'Moonfin', weight: 6.8, value: 95, hour: 21.4, species: 'moonfin', size: 0.72 },
  ];
  state.best = state.caught;
  setClock(state, 'night');
}

/** The shop open on a day's box, the money to spend. */
function stageShop(world) {
  const state = world.state;
  state.phase = 'idle';
  state.depth = 0.62;
  state.aimDepth = 0.62;
  state.money = 96;
  state.rod = 0;
  state.line = 0;
  state.bait = 'worm';
  state.baitCount = 6;
  state.box = [
    makeFish(SPECIES.tuna, createRandom(41), 0.68),
    makeFish(SPECIES.snapper, createRandom(42), 0.5),
    makeFish(SPECIES.bass, createRandom(43), 0.4),
    makeFish(SPECIES.mackerel, createRandom(44), 0.5),
  ];
  state.marketOpen = true;
  state.marketIndex = 1;
  setClock(state, 'dusk');
}

/** The log open on a day's worth of fish, at dusk. */
function stageLog(world) {
  const state = world.state;
  state.phase = 'idle';
  state.depth = 0.78;
  state.aimDepth = 0.78;
  state.money = 214;
  state.rod = 2;
  state.line = 2;
  state.bait = 'glow';
  state.baitCount = 7;
  state.logOpen = true;
  state.log = [
    { name: 'Sardine', weight: 0.24, value: 1, hour: 5.4, species: 'sardine', size: 0.4 },
    { name: 'Mackerel', weight: 0.9, value: 3, hour: 6.2, species: 'mackerel', size: 0.5 },
    { name: 'Bass', weight: 2.2, value: 9, hour: 7.8, species: 'bass', size: 0.45 },
    { name: 'Red Snapper', weight: 4.1, value: 21, hour: 9.0, species: 'snapper', size: 0.6 },
    { name: 'Bluefin Tuna', weight: 17.5, value: 158, hour: 10.6, species: 'tuna', size: 0.7 },
    { name: 'Halibut', weight: 6.2, value: 37, hour: 12.1, species: 'halibut', size: 0.5 },
    { name: 'Moonfin', weight: 4.4, value: 62, hour: 17.9, species: 'moonfin', size: 0.6 },
    { name: 'Swordfish', weight: 12.8, value: 128, hour: 18.6, species: 'swordfish', size: 0.55 },
  ];
  state.box = [
    makeFish(SPECIES.swordfish, createRandom(51), 0.55),
    makeFish(SPECIES.moonfin, createRandom(52), 0.6),
  ];
  state.best = makeFish(SPECIES.tuna, createRandom(53), 0.7);
  setClock(state, 'dusk');
}

/** Stage the named scene on `world`; an unknown name stages the cover. */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  state.money = 0;
  state.box = [];
  state.log = [];
  state.best = null;
  state.marketOpen = false;
  state.logOpen = false;
  state.paused = false;
  if (name === 'catch') stageCatch(world);
  else if (name === 'shop') stageShop(world);
  else if (name === 'log') stageLog(world);
  else stageFight(world, 'tuna', 0.8, 0);
  return { phase: phaseAt(world.state.daySeconds), step: STEP };
}
