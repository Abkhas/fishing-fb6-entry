// The game's rules and state, with no drawing and no browser in it: the rod, the cast, what
// bites, the fight on the line, the clock, the money, the market, the order board, and the
// three-way decision on every landed fish (sell it, hold it for an order, or release it).
// step() advances one fixed step and returns what happened as bit flags, so the caller can
// play a sound without the world knowing about sound or pixels.

import { BITE_WINDOW, CAST_MIN_DEPTH, CAST_TIME, CHARGE_SECONDS, SLACK_LIMIT, SURFACE_Y } from './config.js';
import { chance, range } from './random.js';
import { hourAt, phaseAt } from './time.js';
import { SPECIES_LIST, speciesPull } from './species.js';
import { makeFish } from './fish.js';
import { BAITS, HOOKS, LINES, REELS, RODS, baitById } from './gear.js';
import { nextSpot, spotById } from './spots.js';
import { boardForDay, orderById, orderWants } from './orders.js';

export const EVENT_BITE = 1;
export const EVENT_HOOKED = 2;
export const EVENT_LANDED = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_SNAP = 16;
export const EVENT_BOUGHT = 32;
export const EVENT_SOLD = 64;
export const EVENT_MISSED = 128;
export const EVENT_ORDER = 256;

const TENSION_BAND = { low: 0.32 };
const REEL_GAIN = 0.62;
const DECAY = 0.3;
const PROGRESS_RATE = 0.14;
const DAY_SECONDS = 240;

/** Where a cast at depth 0..1 puts the float. */
export function bobberAt(depth) {
  return { x: 300 + depth * 840, y: SURFACE_Y + 24 + depth * 330 };
}

/** The rod tip: the line is drawn from here to the float. */
export const ROD_TIP = { x: 236, y: 536 };

function createState() {
  return {
    phase: 'idle',
    depth: 0.4,
    aimDepth: 0.4,
    castCharge: 0,
    castTimer: 0,
    waitTimer: 0,
    hookTimer: 0,
    fish: null,
    tension: 0,
    slack: 0,
    progress: 0.5,
    running: false,
    runTimer: 0,
    restTimer: 0,
    reelHeld: false,
    caught: null,
    caughtTimer: 0,
    decision: 0,
    message: '',
    messageTimer: 0,
    daySeconds: 0,
    day: 1,
    money: 0,
    box: [],
    log: [],
    journal: {},
    best: null,
    rod: 0,
    line: 0,
    reel: 0,
    hook: 0,
    bait: 'worm',
    baitCount: 10,
    spot: 'shoal',
    marketOpen: false,
    marketTab: 0,
    marketIndex: 0,
    journalOpen: false,
    ledgerOpen: false,
    paused: false,
    muted: false,
    orders: boardForDay(1),
    fulfilled: [],
    held: {},
    rep: 0,
    luck: 0,
    ledger: [],
    dayEarned: 0,
    daySpent: 0,
    dayRep: 0,
    totalEarned: 0,
    splash: [],
    wiggle: 0,
  };
}

export const MARKET_TABS = ['Orders', 'Rods', 'Lines', 'Reels', 'Hooks', 'Baits'];

export function createWorld(random, save) {
  const state = createState();

  function message(text, seconds = 2.2) {
    state.message = text;
    state.messageTimer = seconds;
  }

  function reset() {
    const fresh = createState();
    Object.assign(state, fresh);
    state.splash.length = 0;
    if (save) {
      const kept = save.read();
      for (const key of Object.keys(kept)) state[key] = kept[key];
    }
    state.marketRows = marketRows;
  }

  function persist() {
    if (save) save.write(state);
  }

  function gear() {
    return {
      rod: RODS[state.rod],
      line: LINES[state.line],
      reel: REELS[state.reel],
      hook: HOOKS[state.hook],
      bait: baitById(state.bait),
    };
  }

  function spot() {
    return spotById(state.spot);
  }

  function splash(x, y, count = 10) {
    for (let i = 0; i < count; i += 1) {
      state.splash.push({
        x: x + range(random, -14, 14),
        y,
        vx: range(random, -90, 90),
        vy: range(random, -190, -60),
        life: range(random, 0.35, 0.8),
        age: 0,
        r: range(random, 1.4, 3.2),
      });
    }
  }

  function startCast(depth) {
    state.phase = 'casting';
    state.depth = Math.min(1, Math.max(CAST_MIN_DEPTH, depth));
    state.castTimer = 0;
    state.castCharge = 0;
    state.tension = 0;
    state.slack = 0;
    state.progress = 0.5;
    state.fish = null;
  }

  function startWaiting() {
    state.phase = 'waiting';
    const bait = gear().bait;
    state.waitTimer = range(random, 1.6, 4.4) / bait.rarity;
  }

  function chooseSpecies(depth, phase) {
    let total = 0;
    const pulls = SPECIES_LIST.map((species) => {
      const pull = speciesPull(species, depth, phase, state.spot);
      total += pull;
      return pull;
    });
    let roll = random() * total;
    for (let i = 0; i < SPECIES_LIST.length; i += 1) {
      roll -= pulls[i];
      if (roll <= 0) return SPECIES_LIST[i];
    }
    return SPECIES_LIST[SPECIES_LIST.length - 1];
  }

  function startBite() {
    const phase = phaseAt(state.daySeconds);
    const bait = gear().bait;
    const species = chooseSpecies(Math.pow(state.depth, 1 / bait.deep), phase);
    const lucky = chance(random, 0.12 + state.luck * 0.2) ? range(random, 0.7, 1) : range(random, 0, 0.72);
    state.fish = makeFish(species, random, lucky);
    state.phase = 'bite';
    state.hookTimer = BITE_WINDOW * gear().hook.hold;
    const bob = bobberAt(state.depth);
    splash(bob.x, bob.y - 6, 8);
  }

  function startFight() {
    state.phase = 'fight';
    state.tension = 0.5;
    state.slack = 0;
    state.progress = 0.42;
    state.running = true;
    state.runTimer = range(random, 0.7, 1.2);
    state.restTimer = 0;
  }

  function noteJournal(fish) {
    const entry = state.journal[fish.species.id];
    const hour = hourAt(state.daySeconds);
    if (!entry) {
      state.journal[fish.species.id] = { name: fish.species.name, count: 1, best: fish.weight, day: state.day, hour };
    } else {
      entry.count += 1;
      entry.best = Math.max(entry.best, fish.weight);
    }
  }

  function catchFish() {
    const fish = state.fish;
    state.caught = fish;
    state.caughtTimer = 0;
    state.decision = 0;
    state.phase = 'caught';
    state.fish = null;
    state.log.push({ name: fish.species.name, weight: fish.weight, value: fish.value, hour: hourAt(state.daySeconds), species: fish.species.id, size: fish.size });
    noteJournal(fish);
    if (!state.best || fish.weight > state.best.weight) state.best = fish;
    const bob = bobberAt(state.depth);
    splash(bob.x, SURFACE_Y + 10, 22);
    persist();
  }

  function escape(reason) {
    state.phase = 'idle';
    state.fish = null;
    state.tension = 0;
    state.slack = 0;
    message(reason);
  }

  function sellBox() {
    if (state.box.length === 0) return 0;
    const total = state.box.reduce((sum, fish) => sum + fish.value, 0);
    state.money += total;
    state.totalEarned += total;
    state.dayEarned += total;
    state.box = [];
    message(`Sold for $${total}.`, 2.4);
    persist();
    return total;
  }

  /** The open order that would take this fish, or null. */
  function holdOrderFor(fish) {
    for (const id of state.orders) {
      if (state.fulfilled.includes(id)) continue;
      const order = orderById(id);
      const held = state.held[id] ?? [];
      if (held.length >= order.count) continue;
      if (orderWants(order, fish.species, fish.weight)) return order;
    }
    return null;
  }

  /** The three prices on a landed fish: what selling pays, what holding adds, what a release gives. */
  function decisionValues() {
    const fish = state.caught;
    if (!fish) return null;
    const order = holdOrderFor(fish);
    const held = order ? (state.held[order.id]?.length ?? 0) : 0;
    const need = order ? Math.max(0, order.count - held) : 0;
    return {
      sell: fish.value,
      hold: order ? order.reward : 0,
      order,
      need,
      release: fish.species.apex ? 5 : 1,
    };
  }

  /** Sell (0), hold (1) or release (2) the fish on the card. */
  function decide(choice) {
    const fish = state.caught;
    if (!fish) return 0;
    let events = 0;
    if (choice === 1) {
      const order = holdOrderFor(fish);
      if (!order) {
        message('No open order wants this one. Sell it or let it go.');
        return 0;
      }
      const held = state.held[order.id] ?? [];
      held.push(fish);
      state.held[order.id] = held;
      message(`Held for ${order.customer}: ${held.length}/${order.count}.`, 2.4);
      if (held.length >= order.count) {
        state.money += order.reward;
        state.totalEarned += order.reward;
        state.dayEarned += order.reward;
        state.fulfilled.push(order.id);
        delete state.held[order.id];
        message(`Order filled: ${order.customer} paid $${order.reward}.`, 3);
        events |= EVENT_ORDER;
      }
    } else if (choice === 2) {
      const rep = fish.species.apex ? 5 : 1;
      state.rep += rep;
      state.dayRep += rep;
      state.luck = Math.min(1, state.luck + 0.06);
      message(`Released. +${rep} rep, and the water remembers.`, 2.6);
    } else {
      state.box.push(fish);
      message(`Boxed: $${fish.value}. It sells at the market.`, 2.2);
    }
    state.caught = null;
    state.decision = 0;
    state.caughtTimer = 0;
    state.phase = 'idle';
    persist();
    return events;
  }

  /** One fixed step of the whole game. `held` is the cast/reel button, `pressed` its edge. */
  function step(dt, held, pressed) {
    let events = 0;
    const wasHeld = state.reelHeld;
    state.reelHeld = held;
    state.wiggle += dt * 3;
    if (state.messageTimer > 0) state.messageTimer = Math.max(0, state.messageTimer - dt);
    for (let i = state.splash.length - 1; i >= 0; i -= 1) {
      const drop = state.splash[i];
      drop.age += dt;
      drop.vy += 520 * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      if (drop.age > drop.life) state.splash.splice(i, 1);
    }
    if (state.paused || state.marketOpen || state.journalOpen || state.ledgerOpen) return events;

    state.daySeconds += dt;
    if (state.daySeconds >= DAY_SECONDS) {
      state.daySeconds -= DAY_SECONDS;
      const sold = sellBox();
      state.ledger.push({ day: state.day, earned: state.dayEarned, spent: state.daySpent, rep: state.dayRep });
      if (state.ledger.length > 30) state.ledger.shift();
      state.day += 1;
      state.dayEarned = 0;
      state.daySpent = 0;
      state.dayRep = 0;
      state.orders = boardForDay(state.day, state.fulfilled);
      state.baitCount = Math.max(state.baitCount, 3);
      message(sold > 0 ? `Day ${state.day}. Last catch sold for $${sold}.` : `Day ${state.day}. The tide is fresh.`, 2.8);
    }

    if (state.phase === 'casting') {
      state.castTimer += dt;
      if (state.castTimer >= CAST_TIME) startWaiting();
      return events;
    }

    if (state.phase === 'waiting') {
      state.waitTimer -= dt;
      if (state.waitTimer <= 0) {
        startBite();
        events |= EVENT_BITE;
      }
      return events;
    }

    if (state.phase === 'bite') {
      state.hookTimer -= dt;
      if (pressed) {
        const perfect = state.hookTimer > BITE_WINDOW * gear().hook.hold - 0.24;
        startFight();
        if (perfect) state.progress = 0.52;
        events |= EVENT_HOOKED;
      } else if (state.hookTimer <= 0) {
        state.phase = 'idle';
        state.fish = null;
        message('It slipped the hook.');
        events |= EVENT_MISSED;
      }
      return events;
    }

    if (state.phase === 'fight') {
      const fish = state.fish;
      const tackle = gear();
      if (!fish) return events;
      if (state.running) {
        state.runTimer -= dt;
        if (state.runTimer <= 0) {
          state.running = false;
          state.restTimer = range(random, 0.7, 1.7) + fish.stamina * 0.03;
        }
      } else {
        state.restTimer -= dt;
        if (state.restTimer <= 0) {
          state.running = true;
          state.runTimer = range(random, 0.5, 1.1) * (0.5 + fish.stamina / 30);
        }
      }
      const pull = (state.running ? 0.22 + fish.runSpeed / 420 : 0.03) * (1 - tackle.rod.control * 0.25);
      if (held) state.tension += (REEL_GAIN + pull * 0.4) * dt;
      else state.tension -= DECAY * dt;
      state.tension -= pull * 0.35 * dt;
      state.tension = Math.max(0, Math.min(1.2, state.tension));

      if (state.tension < 0.1) state.slack += dt * 0.5;
      else state.slack = Math.max(0, state.slack - dt * 0.4);

      if (held && state.tension > TENSION_BAND.low && state.tension < tackle.line.snap) {
        const strain = 1 - Math.abs(state.tension - 0.55) * 0.8;
        state.progress += (PROGRESS_RATE * (tackle.rod.reel / 34) * tackle.reel.drag * strain * dt) / (0.6 + fish.fight / 12);
      }
      if (state.running) state.progress -= 0.035 * dt;
      state.progress = Math.max(0, Math.min(1, state.progress));

      if (state.tension > tackle.line.snap) {
        const lost = fish.species.name;
        escape(`Snap! The ${lost.toLowerCase()} took the line.`);
        events |= EVENT_SNAP;
      } else if (state.slack > SLACK_LIMIT) {
        escape('Too slack. It shook free.');
        events |= EVENT_ESCAPED;
      } else if (state.progress >= 1) {
        catchFish();
        events |= EVENT_LANDED;
      }
      return events;
    }

    if (state.phase === 'caught') {
      // The card waits for a decision: sell it, hold it for an order, or release it.
      state.caughtTimer += dt;
      return events;
    }

    // Idle: hold to charge a cast, release to send it; a quick press casts at the aim depth.
    if (held) {
      state.castCharge = Math.min(1, state.castCharge + dt / CHARGE_SECONDS);
    } else if (wasHeld) {
      const depth = state.castCharge > 0.05 ? CAST_MIN_DEPTH + state.castCharge * (1 - CAST_MIN_DEPTH) : state.aimDepth;
      startCast(depth);
    }
    return events;
  }

  /** Where a click at (x, y) would put the float: the depth from the water below the click. */
  function depthAt(x, y) {
    const depth = (y - SURFACE_Y - 24) / 330;
    return Math.min(1, Math.max(CAST_MIN_DEPTH, depth));
  }

  function travel() {
    if (state.marketOpen || state.journalOpen || state.ledgerOpen || state.paused) return;
    state.spot = nextSpot(state.spot);
    state.phase = 'idle';
    state.fish = null;
    state.caught = null;
    state.tension = 0;
    state.castCharge = 0;
    message(`Moved to ${spot().name}. ${spot().blurb}`, 3);
    persist();
  }

  function press(actions) {
    let events = 0;
    if (actions.pause && state.phase !== 'caught') {
      state.paused = !state.paused;
      if (state.paused) {
        state.marketOpen = false;
        state.journalOpen = false;
        state.ledgerOpen = false;
      }
    }
    if (actions.shop && !state.paused) {
      state.marketOpen = !state.marketOpen;
      state.journalOpen = false;
      state.ledgerOpen = false;
      state.marketIndex = 0;
    }
    if (actions.journal && !state.paused) {
      state.journalOpen = !state.journalOpen;
      state.marketOpen = false;
      state.ledgerOpen = false;
    }
    if (actions.ledger && !state.paused) {
      state.ledgerOpen = !state.ledgerOpen;
      state.marketOpen = false;
      state.journalOpen = false;
    }
    if (actions.travel) travel();
    if (actions.mute) state.muted = !state.muted;

    if (state.marketOpen && (actions.left || actions.right)) {
      const count = MARKET_TABS.length;
      state.marketTab = (state.marketTab + (actions.right ? 1 : count - 1)) % count;
      state.marketIndex = 0;
    }
    if (state.marketOpen && (actions.up || actions.down)) {
      const rows = marketRows();
      if (rows.length > 0) {
        state.marketIndex = (state.marketIndex + (actions.down ? 1 : rows.length - 1)) % rows.length;
      }
    }
    if (state.marketOpen && actions.confirm) events |= buyRow();

    if (state.phase === 'caught' && state.caught) {
      if (actions.left || actions.right) {
        state.decision = (state.decision + (actions.right ? 1 : 2)) % 3;
      }
      if (actions.digit >= 1 && actions.digit <= 3) events |= decide(actions.digit - 1);
      else if (actions.confirm) events |= decide(state.decision);
    }
    return events;
  }

  /** The market's rows for one tab: the box to sell, then the tab's stock. */
  function marketRows(tab = state.marketTab) {
    const rows = [];
    if (tab === 0) {
      if (state.box.length > 0) {
        const total = state.box.reduce((sum, fish) => sum + fish.value, 0);
        rows.push({ kind: 'sell', label: `Sell ${state.box.length} fish`, detail: `The day's catch: $${total}`, price: 0 });
      }
      for (const id of state.orders) {
        if (state.fulfilled.includes(id)) continue;
        const order = orderById(id);
        const held = state.held[id]?.length ?? 0;
        rows.push({
          kind: 'order',
          id,
          label: order.customer,
          detail: `${order.note} ${held}/${order.count} held · ${order.days} days`,
          price: order.reward,
        });
      }
      return rows;
    }
    if (tab === 1) {
      for (let i = state.rod + 1; i < RODS.length; i += 1) rows.push({ kind: 'rod', index: i, label: RODS[i].name, detail: RODS[i].blurb, price: RODS[i].price });
    } else if (tab === 2) {
      for (let i = state.line + 1; i < LINES.length; i += 1) rows.push({ kind: 'line', index: i, label: LINES[i].name, detail: 'Takes more tension before it snaps.', price: LINES[i].price });
    } else if (tab === 3) {
      for (let i = state.reel + 1; i < REELS.length; i += 1) rows.push({ kind: 'reel', index: i, label: REELS[i].name, detail: REELS[i].blurb, price: REELS[i].price });
    } else if (tab === 4) {
      for (let i = state.hook + 1; i < HOOKS.length; i += 1) rows.push({ kind: 'hook', index: i, label: HOOKS[i].name, detail: HOOKS[i].blurb, price: HOOKS[i].price });
    } else {
      for (const bait of BAITS) rows.push({ kind: 'bait', index: BAITS.indexOf(bait), label: `${bait.name} x${bait.pack}`, detail: 'Bait for the hook.', price: bait.price });
    }
    return rows;
  }

  function buyRow() {
    const rows = marketRows();
    if (rows.length === 0) return 0;
    const row = rows[Math.min(state.marketIndex, rows.length - 1)];
    if (row.kind === 'sell') {
      sellBox();
      return EVENT_SOLD;
    }
    if (row.kind === 'order') {
      message(`Hold a fish for ${row.label} to fill it: ${row.detail}.`, 2.6);
      return 0;
    }
    if (state.money < row.price) {
      message('Not enough money.');
      return 0;
    }
    state.money -= row.price;
    state.daySpent += row.price;
    if (row.kind === 'rod') state.rod = row.index;
    else if (row.kind === 'line') state.line = row.index;
    else if (row.kind === 'reel') state.reel = row.index;
    else if (row.kind === 'hook') state.hook = row.index;
    else {
      state.bait = BAITS[row.index].id;
      state.baitCount += BAITS[row.index].pack;
    }
    message(`Bought ${row.label}.`, 2);
    persist();
    return EVENT_BOUGHT;
  }

  function castTarget(depth) {
    state.aimDepth = Math.min(1, Math.max(CAST_MIN_DEPTH, depth));
  }

  reset();
  return { state, reset, step, press, depthAt, castTarget, gear, spot, message, marketRows, decide, decisionValues, travel, sellBox };
}
