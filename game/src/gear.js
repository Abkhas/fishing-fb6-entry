// The tackle: rods (how fast the reel turns and how calmly it holds tension), lines (how
// much tension they take before they snap), reels (how hard they pull the fish in) and hooks
// (how long a bite stays on). Plus 28 baits. Shop prices live here too, so the world's
// buying rules and the market's rows read the same tables.

export const RODS = [
  { id: 'reed', name: 'Reed Rod', price: 0, reel: 34, control: 0.2, blurb: 'A whippy cane. It will do.' },
  { id: 'carbon', name: 'Carbon Rod', price: 24, reel: 44, control: 0.26, blurb: 'Reels faster, holds tension steadier.' },
  { id: 'tide', name: 'Tide Rod', price: 64, reel: 58, control: 0.34, blurb: 'A stiff butt and a soft tip. Big fish behave.' },
  { id: 'coral', name: 'Coral Rod', price: 110, reel: 66, control: 0.38, blurb: 'Short, bright, made for the reef.' },
  { id: 'bamboo', name: 'Bamboo Rod', price: 170, reel: 74, control: 0.42, blurb: 'Slow to bend, slow to break.' },
  { id: 'obsidian', name: 'Obsidian Rod', price: 240, reel: 82, control: 0.46, blurb: 'Black glass from the volcano, and it knows heat.' },
  { id: 'abyss', name: 'Abyss Rod', price: 330, reel: 90, control: 0.5, blurb: 'Built for the dark and the weight in it.' },
  { id: 'frost', name: 'Frost Rod', price: 430, reel: 98, control: 0.54, blurb: 'Cold-forged, stiff as the ice it came from.' },
  { id: 'root', name: 'Root Rod', price: 540, reel: 106, control: 0.58, blurb: 'Mangrove wood, bent but never broken.' },
  { id: 'pearl', name: 'Pearl Rod', price: 680, reel: 114, control: 0.62, blurb: 'Pale, smooth, and stronger than it looks.' },
  { id: 'halocline', name: 'Halocline Rod', price: 850, reel: 124, control: 0.68, blurb: 'Made where the salt meets the fresh.' },
  { id: 'tideking', name: 'Tideking Rod', price: 1100, reel: 136, control: 0.74, blurb: 'The rod the old ones talk about.' },
];

export const LINES = [
  { id: 'six', name: '6 lb Line', price: 0, snap: 0.86 },
  { id: 'twelve', name: '12 lb Line', price: 18, snap: 0.94 },
  { id: 'twenty', name: '20 lb Line', price: 48, snap: 1.02 },
  { id: 'thirty', name: '30 lb Line', price: 90, snap: 1.08 },
  { id: 'forty', name: '40 lb Line', price: 150, snap: 1.14 },
  { id: 'fifty', name: '50 lb Line', price: 220, snap: 1.2 },
  { id: 'braid', name: 'Braid Line', price: 300, snap: 1.26 },
  { id: 'frostline', name: 'Frost Line', price: 390, snap: 1.32 },
  { id: 'emberline', name: 'Ember Line', price: 480, snap: 1.38 },
  { id: 'rootline', name: 'Root Line', price: 590, snap: 1.44 },
  { id: 'pearlline', name: 'Pearl Line', price: 720, snap: 1.52 },
  { id: 'haloline', name: 'Halocline Line', price: 900, snap: 1.62 },
];

export const REELS = [
  { id: 'crank', name: 'Hand Crank', price: 0, drag: 1, blurb: 'A spool and a handle. Turn it.' },
  { id: 'brass', name: 'Brass Reel', price: 40, drag: 1.08, blurb: 'Heavy, smooth, honest.' },
  { id: 'geared', name: 'Geared Reel', price: 120, drag: 1.16, blurb: 'The handle turns the fish, not the other way.' },
  { id: 'twin', name: 'Twin Disc', price: 230, drag: 1.24, blurb: 'Two discs, half the work.' },
  { id: 'carbon', name: 'Carbon Drag', price: 380, drag: 1.32, blurb: 'It gives a little, so the line does not have to.' },
  { id: 'volcano', name: 'Vent Reel', price: 560, drag: 1.4, blurb: 'Warm to the touch, even in the trench.' },
  { id: 'abyssal', name: 'Abyssal Reel', price: 760, drag: 1.48, blurb: 'Silent gears for the deep.' },
  { id: 'sovereign', name: 'Sovereign Reel', price: 1000, drag: 1.58, blurb: 'The last reel you will ever buy.' },
];

export const HOOKS = [
  { id: 'plain', name: 'Plain Hook', price: 0, hold: 1, blurb: 'A bent nail. Fish forgive it.' },
  { id: 'barbed', name: 'Barbed Hook', price: 30, hold: 1.08, blurb: 'It stays where it lands.' },
  { id: 'circle', name: 'Circle Hook', price: 90, hold: 1.16, blurb: 'Catches the corner of the mouth, holds it.' },
  { id: 'wide', name: 'Wide Gap', price: 180, hold: 1.24, blurb: 'Room for a big jaw.' },
  { id: 'forged', name: 'Forged Hook', price: 300, hold: 1.32, blurb: 'One piece of steel, no excuses.' },
  { id: 'glow', name: 'Glow Hook', price: 440, hold: 1.4, blurb: 'It shines in the dark and stays there.' },
  { id: 'titan', name: 'Titan Hook', price: 620, hold: 1.48, blurb: 'For the ones with teeth.' },
  { id: 'halo', name: 'Halo Hook', price: 850, hold: 1.58, blurb: 'A ring of light. Nothing slips it.' },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', price: 2, pack: 5, rarity: 1, deep: 1, night: 1 },
  { id: 'shrimp', name: 'Shrimp', price: 4, pack: 5, rarity: 1.25, deep: 1.5, night: 1 },
  { id: 'glow', name: 'Glow Lure', price: 7, pack: 5, rarity: 1.6, deep: 1.2, night: 1.8 },
  { id: 'sandbug', name: 'Sand Bug', price: 3, pack: 6, rarity: 1.1, deep: 0.9, night: 0.9 },
  { id: 'squid', name: 'Squid Strip', price: 5, pack: 5, rarity: 1.3, deep: 1.3, night: 1.1 },
  { id: 'anchovy', name: 'Anchovy', price: 4, pack: 6, rarity: 1.2, deep: 0.8, night: 0.8 },
  { id: 'crab', name: 'Crab', price: 6, pack: 4, rarity: 1.35, deep: 1.4, night: 1.2 },
  { id: 'flash', name: 'Flash Spoon', price: 8, pack: 5, rarity: 1.5, deep: 1, night: 1.1 },
  { id: 'jig', name: 'Jig', price: 9, pack: 5, rarity: 1.55, deep: 1.2, night: 1 },
  { id: 'sandEel', name: 'Sand Eel', price: 7, pack: 5, rarity: 1.4, deep: 1.1, night: 0.9 },
  { id: 'floatRig', name: 'Float Rig', price: 6, pack: 5, rarity: 1.3, deep: 0.7, night: 1 },
  { id: 'feather', name: 'Feather Rig', price: 10, pack: 4, rarity: 1.6, deep: 0.9, night: 1 },
  { id: 'krill', name: 'Krill', price: 8, pack: 5, rarity: 1.45, deep: 1.5, night: 1.3 },
  { id: 'mussel', name: 'Mussel', price: 5, pack: 5, rarity: 1.2, deep: 1.6, night: 1 },
  { id: 'roe', name: 'Roe', price: 11, pack: 4, rarity: 1.65, deep: 1.2, night: 1.2 },
  { id: 'minnow', name: 'Live Minnow', price: 12, pack: 4, rarity: 1.7, deep: 1, night: 0.8 },
  { id: 'emberBug', name: 'Ember Bug', price: 14, pack: 4, rarity: 1.75, deep: 1.6, night: 1.4 },
  { id: 'cinder', name: 'Cinder Lure', price: 16, pack: 4, rarity: 1.8, deep: 1.8, night: 1.5 },
  { id: 'lavaWorm', name: 'Lava Worm', price: 18, pack: 4, rarity: 1.85, deep: 1.9, night: 1.2 },
  { id: 'lantern', name: 'Lantern Bait', price: 20, pack: 4, rarity: 1.9, deep: 1.6, night: 2.1 },
  { id: 'ghost', name: 'Ghost Shrimp', price: 15, pack: 4, rarity: 1.75, deep: 1.4, night: 1.8 },
  { id: 'voidBait', name: 'Void Bait', price: 22, pack: 3, rarity: 2, deep: 2, night: 1.6 },
  { id: 'iceWorm', name: 'Ice Worm', price: 13, pack: 4, rarity: 1.7, deep: 1.3, night: 1.1 },
  { id: 'frostJig', name: 'Frost Jig', price: 17, pack: 4, rarity: 1.8, deep: 1.2, night: 1.3 },
  { id: 'rootBug', name: 'Root Bug', price: 12, pack: 5, rarity: 1.65, deep: 1.1, night: 1.2 },
  { id: 'mudCrab', name: 'Mud Crab', price: 10, pack: 4, rarity: 1.5, deep: 1.4, night: 1.3 },
  { id: 'pearlBait', name: 'Pearl Bait', price: 24, pack: 3, rarity: 2.1, deep: 1.5, night: 2 },
  { id: 'moonShrimp', name: 'Moon Shrimp', price: 19, pack: 4, rarity: 1.95, deep: 1.2, night: 2.2 },
];

export function baitById(id) {
  return BAITS.find((bait) => bait.id === id) ?? BAITS[0];
}

export const GEAR_COUNT = RODS.length + LINES.length + REELS.length + HOOKS.length;
export const BAIT_COUNT = BAITS.length;
