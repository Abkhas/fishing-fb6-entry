// Turning a species into the fish on the line: weight from the species' range, skewed by
// its weightBias (some are mostly small, some mostly big), then its value, fight and the
// proportions the drawing and the fight use.

import { range } from './random.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * One fish of `species`: `size` (0 to 1) picks where in the species' weight range it sits,
 * after its own skew, and `random` adds the noise around it.
 */
export function makeFish(species, random, size = 0.5) {
  const skew = Math.pow(Math.min(1, Math.max(0, size)), 1 / Math.max(0.2, species.weightBias));
  const jitter = range(random, -0.06, 0.06);
  const t = Math.min(1, Math.max(0, skew + jitter));
  const weight = lerp(species.weight[0], species.weight[1], t);
  const fight = lerp(species.fight[0], species.fight[1], t);
  const stamina = lerp(species.stamina[0], species.stamina[1], t);
  return {
    species,
    weight: Math.round(weight * 100) / 100,
    value: Math.max(1, Math.round(weight * species.price)),
    fight,
    stamina,
    runSpeed: species.runSpeed * (0.85 + t * 0.3),
    darts: species.darts,
    size: t,
  };
}
