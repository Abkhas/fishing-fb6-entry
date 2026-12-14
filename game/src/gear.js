// The tackle: rods (how fast the reel turns and how calmly it holds tension), lines (how much
// tension they take before they snap) and baits (what they tempt). Shop prices live here too,
// so the world's buying rules and the shop's rows read the same table.

export const RODS = [
  { id: 'reed', name: 'Reed Rod', price: 0, reel: 34, control: 0.2, blurb: 'A whippy cane. It will do.' },
  { id: 'carbon', name: 'Carbon Rod', price: 24, reel: 44, control: 0.26, blurb: 'Reels faster, holds tension steadier.' },
  { id: 'tide', name: 'Tide Rod', price: 64, reel: 58, control: 0.34, blurb: 'A stiff butt and a soft tip. Big fish behave.' },
];

export const LINES = [
  { id: 'six', name: '6 lb Line', price: 0, snap: 0.86 },
  { id: 'twelve', name: '12 lb Line', price: 18, snap: 0.94 },
  { id: 'twenty', name: '20 lb Line', price: 48, snap: 1.02 },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', price: 2, pack: 5, rarity: 1, deep: 1, night: 1 },
  { id: 'shrimp', name: 'Shrimp', price: 4, pack: 5, rarity: 1.25, deep: 1.5, night: 1 },
  { id: 'glow', name: 'Glow Lure', price: 7, pack: 5, rarity: 1.6, deep: 1.2, night: 1.8 },
];

export function baitById(id) {
  return BAITS.find((bait) => bait.id === id) ?? BAITS[0];
}
