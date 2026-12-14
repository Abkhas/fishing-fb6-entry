// The order board: 36 customers who want a fish, with a size, a count and a reward. Three
// are open each day; a fish that fits one can be held for it instead of sold. An order
// pays when its count is filled, and stops paying when its days run out.

export const ORDERS = [
  // id, customer, ask (species id, 'apex' or '*'), min lb, count, reward, days, note
  ['o01', 'Harbour Kitchen', 'sardine', 0.2, 6, 90, 3, 'A bucket of small fry for the chowder.'],
  ['o02', 'Pier Bait Shop', 'mackerel', 0.6, 3, 120, 3, 'Striped and fresh, for the display tank.'],
  ['o03', 'The Angling Club', 'bass', 2, 2, 150, 4, 'Two greenbacks over two pounds.'],
  ['o04', 'Reef Aquarium', 'snapper', 3, 2, 180, 4, 'Red and calm, for the coral hall.'],
  ['o05', 'Night Market', 'halibut', 6, 1, 200, 3, 'One flat one, big enough to feed a table.'],
  ['o06', 'Marina Grill', 'kingfish', 10, 1, 240, 4, 'A silver king for the grill.'],
  ['o07', 'Cannery', 'tuna', 18, 2, 360, 5, 'Bluefin, clean, over eighteen pounds.'],
  ['o08', 'Museum of the Sea', 'swordfish', 24, 1, 420, 6, 'For the billfish case.'],
  ['o09', 'The Lantern Inn', 'moonfin', 4, 2, 380, 4, 'It lights the wall after dark.'],
  ['o10', 'Old Sailor', 'tideking', 50, 1, 1600, 8, 'He says he saw one once. Prove him right.'],
  ['o11', 'Estuary Study', 'mullet', 1, 4, 140, 3, 'Tagged and measured, then kept.'],
  ['o12', 'Beach Cafe', 'pompano', 2, 2, 160, 3, 'Golden and flat, for the grill.'],
  ['o13', 'Harbour Watch', 'barracuda', 6, 1, 190, 4, 'One long silver one, teeth intact.'],
  ['o14', 'Kelp Research', 'kelpCod', 2.5, 3, 150, 4, 'Three from the green shade.'],
  ['o15', 'Curio Shop', 'pipefish', 0.08, 4, 160, 4, 'Needles for the little jars.'],
  ['o16', 'Shark Watch', 'hornShark', 5, 1, 220, 5, 'A blunt one, released after measuring.'],
  ['o17', 'Coral Cafe', 'sheephead', 5, 1, 210, 4, 'A blunt head for the trophy wall.'],
  ['o18', 'Sandbar Tours', 'leopardShark', 14, 1, 320, 5, 'Spotted and strong. They photograph it.'],
  ['o19', 'Tidepool School', 'rockfish', 3, 3, 170, 4, 'Three spiny reds for the class tank.'],
  ['o20', 'Bottom Trawl Survey', 'cabezon', 6, 2, 260, 5, 'Big heads, bigger stomachs.'],
  ['o21', 'The Kelp Trust', 'giantSeabass', 40, 1, 1200, 8, 'The silver ghost. Tag and return it.'],
  ['o22', 'Reef Keeper', 'parrotfish', 3, 2, 200, 4, 'Two bright ones for the nursery.'],
  ['o23', 'Pet Lagoon', 'clownTrigger', 1.5, 2, 180, 4, 'Bold spots for the small tank.'],
  ['o24', 'Venom Unit', 'lionfish', 2, 1, 240, 5, 'Handled with tongs. They mean it.'],
  ['o25', 'Tide Temple', 'moray', 5, 1, 230, 4, 'A green ribbon, kept in water.'],
  ['o26', 'Grand Aquarium', 'napoleon', 18, 1, 520, 6, 'The big calm one for the window.'],
  ['o27', 'Dive Team', 'reefShark', 12, 1, 380, 5, 'A clean catch, no harm done.'],
  ['o28', 'Fishmonger', 'grouper', 10, 1, 320, 4, 'One cellar mouth.'],
  ['o29', 'Night Collector', 'blackfinMonarch', 30, 1, 1400, 7, 'The black fin. Only at dusk.'],
  ['o30', 'Reef Court', 'reefEmperor', 50, 1, 1500, 7, 'Gold for the throne room.'],
  ['o31', 'Vent Station', 'emberSnapper', 4, 2, 260, 4, 'Hot scales, cool tank.'],
  ['o32', 'Volcano Observatory', 'vulcanPerch', 40, 1, 1300, 7, 'The one that lives in the heat.'],
  ['o33', 'Deepwater Hunt', 'magmaMarlin', 50, 1, 1500, 8, 'A spear of fire, on the record.'],
  ['o34', 'Abyss Lab', 'viperfish', 2, 2, 280, 5, 'Teeth for the study.'],
  ['o35', 'Lantern Keepers', 'lanternfish', 0.3, 8, 200, 4, 'Eight small lights for the tank.'],
  ['o36', 'The Archive', 'apex', 0, 1, 2000, 6, 'Any apex, any size. They have the room.'],
];

export const ORDER_COUNT = ORDERS.length;

const ORDER_MAP = {};
for (const row of ORDERS) {
  ORDER_MAP[row[0]] = {
    id: row[0],
    customer: row[1],
    ask: row[2],
    minWeight: row[3],
    count: row[4],
    reward: row[5],
    days: row[6],
    note: row[7],
  };
}

export function orderById(id) {
  return ORDER_MAP[id] ?? null;
}

/** Whether an order will take this fish. */
export function orderWants(order, species, weight) {
  if (!order || weight < order.minWeight) return false;
  if (order.ask === '*') return true;
  if (order.ask === 'apex') return species.apex;
  return order.ask === species.id;
}

/** The three orders on the board for a day: a moving window over the catalogue. */
export function boardForDay(day, fulfilled = []) {
  const start = ((Math.max(1, day) - 1) * 3) % ORDER_COUNT;
  const board = [];
  for (let step = 0; board.length < 3 && step < ORDER_COUNT; step += 1) {
    const order = ORDERS[(start + step) % ORDER_COUNT];
    if (!fulfilled.includes(order[0])) board.push(order[0]);
  }
  return board;
}
