// The screenshot scenes behind ?shot=cover|market|journal|ledger. Each one puts the world into
// a state a real session reaches (a giant apex on the line, the market open on the order board,
// a journal full of landed species, a ledger of days) and paints it with the game's own HUD:
// the same state, the same drawing code, no mock-ups.

import { STEP, SURFACE_Y } from './config.js';
import { createRandom } from './random.js';
import { phaseAt } from './time.js';
import { APEX_SPECIES, SPECIES, SPECIES_LIST } from './species.js';
import { SPOT_COUNT } from './spots.js';
import { BAIT_COUNT, GEAR_COUNT } from './gear.js';
import { ORDER_COUNT } from './orders.js';
import { makeFish } from './fish.js';

/** Set the clock so the scene is painted at a chosen phase, and the session is some days in. */
function setClock(state, phase, day = 6) {
  const hour = { dawn: 6.4, day: 11.5, dusk: 18.3, night: 22.0 }[phase] ?? 11.5;
  const start = 5;
  let seconds = ((hour - start + 24) % 24) / 24 * 240;
  if (seconds < 0) seconds += 240;
  state.daySeconds = seconds;
  state.day = day;
}

function fullTackle(state) {
  state.rod = 4;
  state.line = 3;
  state.reel = 2;
  state.hook = 2;
  state.bait = 'shrimp';
  state.baitCount = 14;
}

/** Note a landed fish in the journal and the log, the way a catch does. */
function note(state, random, speciesId, size, count = 1) {
  const species = SPECIES[speciesId];
  if (!species) return;
  const fish = makeFish(species, random, size);
  const entry = state.journal[speciesId];
  if (!entry) {
    state.journal[speciesId] = { name: species.name, count, best: fish.weight, day: 1 + (count % 4), hour: 5 + (count % 18) };
  } else {
    entry.count += count;
    entry.best = Math.max(entry.best, fish.weight);
  }
  state.log.push({ name: species.name, weight: fish.weight, value: fish.value, hour: 5 + ((state.log.length * 1.7) % 18), species: species.id, size });
}

/** The cover: a giant apex breaching at the volcano at dusk, the rod bent, the priced decision. */
function stageCover(world) {
  const state = world.state;
  const random = createRandom(7);
  state.spot = 'volcano';
  fullTackle(state);
  state.rod = 5;
  state.line = 4;
  state.money = 1240;
  state.rep = 17;
  state.orders = ['o33', 'o36', 'o07'];
  state.held = { o07: [] };

  const marlin = makeFish(SPECIES.magmaMarlin, random, 0.92);
  state.fish = marlin;
  state.best = marlin;
  state.depth = 0.55;
  state.aimDepth = 0.55;
  state.phase = 'fight';
  state.tension = 0.63;
  state.progress = 0.64;
  state.running = true;
  state.runTimer = 0.9;
  state.slack = 0.1;
  state.wiggle = 1.4;

  // The fish comes clear of the water: the same fish, drawn big above the surface.
  state.breach = { species: marlin.species, weight: marlin.weight, x: 790, y: 214, size: 470, tilt: -0.38 };

  // A box, a log and a journal, so the strip is a lived-in session.
  state.box = [
    makeFish(SPECIES.furnaceTuna, random, 0.7),
    makeFish(SPECIES.obsidianRay, random, 0.6),
    makeFish(SPECIES.emberSnapper, random, 0.5),
  ];
  note(state, random, 'magmaMarlin', 0.6);
  note(state, random, 'vulcanPerch', 0.7);
  note(state, random, 'furnaceTuna', 0.55, 2);
  note(state, random, 'emberSnapper', 0.4, 3);
  note(state, random, 'cinderEel', 0.5);
  note(state, random, 'lavaGoby', 0.3, 4);
  note(state, random, 'ashRay', 0.6);
  state.ledger = [
    { day: 1, earned: 240, spent: 120, rep: 2 },
    { day: 2, earned: 310, spent: 180, rep: 3 },
    { day: 3, earned: 90, spent: 60, rep: 1 },
    { day: 4, earned: 620, spent: 400, rep: 4 },
    { day: 5, earned: 450, spent: 0, rep: 2 },
  ];
  state.totalEarned = 1710;
  state.dayEarned = 180;
  state.daySpent = 0;
  state.fulfilled = ['o31'];

  // The headline is the card's own arithmetic: the sell, the best hold, the release rep.
  state.caught = marlin;
  const values = world.decisionValues();
  state.caught = null;
  const hold = values.order ? values.hold : 0;
  state.coverBanner = {
    headline: `SELL $${values.sell} · HOLD $${hold} · RELEASE +${values.release}`,
    subline: values.order
      ? `holding risks $${values.sell} and ${values.order.days} days · ${values.order.customer} pays on the fill`
      : `nothing on the board wants it · the market pays $${values.sell}`,
    footer: `${SPECIES_LIST.length} species · ${APEX_SPECIES.length} apex · ${SPOT_COUNT} spots · ${GEAR_COUNT} gear · ${BAIT_COUNT} baits · ${ORDER_COUNT} orders`,
    footerRight: 'Halocline · free in the browser',
  };
  setClock(state, 'dusk');
}

/** The market open on the order board, the day's box to sell. */
function stageMarket(world) {
  const state = world.state;
  const random = createRandom(21);
  state.spot = 'reef';
  fullTackle(state);
  state.money = 486;
  state.rep = 9;
  state.phase = 'idle';
  state.depth = 0.62;
  state.aimDepth = 0.62;
  state.box = [
    makeFish(SPECIES.snapper, random, 0.6),
    makeFish(SPECIES.bass, random, 0.5),
    makeFish(SPECIES.kingfish, random, 0.62),
    makeFish(SPECIES.halibut, random, 0.55),
  ];
  state.orders = ['o03', 'o09', 'o26'];
  state.held = { o03: [makeFish(SPECIES.bass, random, 0.5)] };
  state.marketOpen = true;
  state.marketTab = 0;
  state.marketIndex = 1;
  note(state, random, 'snapper', 0.6, 2);
  note(state, random, 'bass', 0.45, 3);
  state.best = makeFish(SPECIES.kingfish, random, 0.62);
  setClock(state, 'day', 4);
}

/** The journal open: the species book on the left, the last catches on the right. */
function stageJournal(world) {
  const state = world.state;
  const random = createRandom(33);
  state.spot = 'mangrove';
  fullTackle(state);
  state.money = 318;
  state.rep = 12;
  state.phase = 'idle';
  state.depth = 0.5;
  state.aimDepth = 0.5;
  const landed = [
    ['sardine', 0.35, 9], ['mackerel', 0.5, 7], ['bass', 0.5, 5], ['snapper', 0.62, 4],
    ['halibut', 0.55, 3], ['kingfish', 0.66, 3], ['tuna', 0.7, 2], ['moonfin', 0.6, 2],
    ['mullet', 0.4, 4], ['pompano', 0.45, 2], ['rockfish', 0.5, 3], ['moray', 0.55, 1],
    ['lionfish', 0.5, 1], ['emberSnapper', 0.4, 2], ['vulcanPerch', 0.72, 1], ['obsidianRay', 0.6, 1],
  ];
  for (const [id, size, count] of landed) note(state, random, id, size, count);
  state.best = makeFish(SPECIES.tuna, random, 0.7);
  state.journalOpen = true;
  setClock(state, 'dusk', 9);
}

/** The ledger open on a week of days. */
function stageLedger(world) {
  const state = world.state;
  const random = createRandom(41);
  state.spot = 'lagoon';
  fullTackle(state);
  state.money = 2044;
  state.rep = 24;
  state.phase = 'idle';
  state.depth = 0.4;
  state.aimDepth = 0.4;
  state.totalEarned = 6832;
  state.dayEarned = 310;
  state.daySpent = 90;
  state.dayRep = 2;
  state.fulfilled = ['o01', 'o05', 'o12', 'o19'];
  state.ledger = [
    { day: 1, earned: 240, spent: 120, rep: 2 },
    { day: 2, earned: 310, spent: 80, rep: 3 },
    { day: 3, earned: 180, spent: 260, rep: 1 },
    { day: 4, earned: 620, spent: 400, rep: 4 },
    { day: 5, earned: 450, spent: 0, rep: 2 },
    { day: 6, earned: 990, spent: 320, rep: 5 },
    { day: 7, earned: 760, spent: 140, rep: 3 },
    { day: 8, earned: 1350, spent: 600, rep: 4 },
  ];
  note(state, random, 'clownTrigger', 0.5, 2);
  note(state, random, 'parrotfish', 0.45, 2);
  state.best = makeFish(SPECIES.napoleon ?? SPECIES.tuna, random, 0.7);
  state.ledgerOpen = true;
  setClock(state, 'day', 9);
}

/** Stage the named scene on `world`; an unknown name stages the cover. */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  state.money = 0;
  state.box = [];
  state.log = [];
  state.journal = {};
  state.best = null;
  state.marketOpen = false;
  state.journalOpen = false;
  state.ledgerOpen = false;
  state.paused = false;
  state.breach = null;
  state.coverBanner = null;
  if (name === 'market') stageMarket(world);
  else if (name === 'journal') stageJournal(world);
  else if (name === 'ledger') stageLedger(world);
  else stageCover(world);
  return { phase: phaseAt(world.state.daySeconds), step: STEP };
}
