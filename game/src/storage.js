// Keeping a little between visits: the money, the tackle, the bait, the spot and the best
// fish, in localStorage. The browser can refuse storage (a private window), so every call is
// guarded and the game simply lasts one visit then.

const KEY = 'halocline.save.v2';

export function createSave() {
  function read() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return {};
      const data = JSON.parse(raw);
      const kept = {};
      if (Number.isFinite(data.money)) kept.money = Math.max(0, Math.floor(data.money));
      if (Number.isInteger(data.rod)) kept.rod = data.rod;
      if (Number.isInteger(data.line)) kept.line = data.line;
      if (Number.isInteger(data.reel)) kept.reel = data.reel;
      if (Number.isInteger(data.hook)) kept.hook = data.hook;
      if (typeof data.bait === 'string') kept.bait = data.bait;
      if (Number.isInteger(data.baitCount)) kept.baitCount = Math.max(0, data.baitCount);
      if (Number.isInteger(data.day)) kept.day = Math.max(1, data.day);
      if (Number.isFinite(data.totalEarned)) kept.totalEarned = data.totalEarned;
      if (Number.isInteger(data.rep)) kept.rep = Math.max(0, data.rep);
      if (typeof data.spot === 'string') kept.spot = data.spot;
      if (data.best && Number.isFinite(data.best.weight) && data.best.species) kept.best = data.best;
      return kept;
    } catch {
      return {};
    }
  }

  function write(state) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({
        money: Math.floor(state.money),
        rod: state.rod,
        line: state.line,
        reel: state.reel,
        hook: state.hook,
        bait: state.bait,
        baitCount: state.baitCount,
        day: state.day,
        totalEarned: Math.round(state.totalEarned),
        rep: state.rep,
        spot: state.spot,
        best: state.best ? { species: state.best.species.id, name: state.best.species.name, weight: state.best.weight } : null,
      }));
    } catch {
      // No storage: nothing to keep.
    }
  }

  return { read, write };
}
