// The catalogue: 72 species, 14 of them apex. Each row of the table is one fish, in this
// order:
//   id, name, family, palette, price per lb, weight lo, weight hi, length,
//   depth lo, depth hi, weight bias, fight lo, fight hi, stamina lo, stamina hi,
//   run speed, darts, rarity, apex (0|1), when, spots, blurb
// The family gives the body and fin shape, the palette gives the colours, and the spot
// list says where it lives ('any' means everywhere). Everything else is the fish.

import { SPECIES_RANGE } from './config.js';

const FAMILIES = {
  minnow: { depth: 0.22, finSize: 0.5, tail: 1, eye: 1 },
  round: { depth: 0.28, finSize: 0.7, tail: 1.1, eye: 1.15 },
  flat: { depth: 0.2, finSize: 0.5, tail: 0.8, eye: 0.9 },
  torpedo: { depth: 0.25, finSize: 0.65, tail: 1.3, eye: 1.05 },
  bill: { depth: 0.24, finSize: 0.6, tail: 1.2, eye: 1, bill: 0.5 },
  eel: { depth: 0.12, finSize: 0.3, tail: 0.6, eye: 0.8 },
  ray: { depth: 0.5, finSize: 1.1, tail: 0.4, eye: 0.9 },
  horror: { depth: 0.34, finSize: 0.9, tail: 0.9, eye: 0.6 },
  giant: { depth: 0.3, finSize: 1.2, tail: 1.5, eye: 1.5 },
};

const PALETTE = {
  silver: { top: '#5b6470', side: '#b8c0c4', belly: '#eef0ee', fin: '#4a525c' },
  blue: { top: '#23384f', side: '#6f8aa3', belly: '#dfe8ec', fin: '#1c2c3e' },
  green: { top: '#4a5f45', side: '#9aa88a', belly: '#e4e6da', fin: '#3c4c38' },
  red: { top: '#a8402f', side: '#d97a5a', belly: '#f2c6b0', fin: '#8a3020' },
  gold: { top: '#a07a2a', side: '#e0bc62', belly: '#f6e8c2', fin: '#7c5a1c' },
  bone: { top: '#6b5a44', side: '#a89a80', belly: '#ece4d4', fin: '#57493a' },
  violet: { top: '#34406e', side: '#7d8fd6', belly: '#dfe6ff', fin: '#2a3560' },
  ember: { top: '#6e2418', side: '#d4562e', belly: '#f2a878', fin: '#4c160c' },
  jade: { top: '#1f3a3a', side: '#5f8f84', belly: '#d6e8de', fin: '#18302f' },
  copper: { top: '#6b4a2e', side: '#b08050', belly: '#eed8b8', fin: '#523620' },
  ink: { top: '#171d26', side: '#3e4a5c', belly: '#8a98a8', fin: '#0e1218' },
  pearl: { top: '#8a8aa0', side: '#d8d8e8', belly: '#f6f6ff', fin: '#6a6a80' },
};

const WHEN = {
  any: { dawn: 1, day: 1, dusk: 1, night: 1 },
  day: { dawn: 1.2, day: 1.3, dusk: 1, night: 0.4 },
  night: { dawn: 0.6, day: 0.3, dusk: 1.1, night: 1.8 },
  twilight: { dawn: 1.5, day: 0.7, dusk: 1.5, night: 0.7 },
  dawn: { dawn: 1.8, day: 0.8, dusk: 0.9, night: 0.5 },
  dusk: { dawn: 0.9, day: 0.8, dusk: 1.8, night: 1 },
};

const TABLE = [
  // Shared water and the pier shoal.
  ['sardine', 'Sardine', 'minnow', 'silver', 2, 0.1, 0.3, 14, 0, 0.3, 0.5, 3, 5, 2.5, 4, 120, 1.4, 1, 0, 'any', 'any', 'Small, silver, everywhere. The sea\'s small change.'],
  ['mackerel', 'Mackerel', 'minnow', 'blue', 3, 0.4, 1.1, 22, 0, 0.35, 0.5, 4, 7, 4, 6, 170, 2, 1, 0, 'dawn', 'any', 'Striped and fast. Fights like a coin toss.'],
  ['bass', 'Bass', 'round', 'green', 4, 1.2, 4.4, 34, 0.15, 0.5, 0.5, 7, 11, 6, 9, 200, 2.6, 1.1, 0, 'twilight', 'any', 'A broad green back. Takes a bait in the shallows.'],
  ['snapper', 'Red Snapper', 'round', 'red', 5, 1.5, 5.2, 32, 0.35, 0.7, 0.6, 9, 13, 7, 10, 190, 2.2, 1.2, 0, 'any', 'reef|shoal', 'Red as a sunset and just as stubborn.'],
  ['halibut', 'Halibut', 'flat', 'copper', 6, 3, 11, 46, 0.7, 1, 0.65, 10, 15, 9, 13, 160, 1.8, 1.3, 0, 'night', 'any', 'Flat, patient, heavy. It leans on the line like a door.'],
  ['kingfish', 'Kingfish', 'torpedo', 'silver', 8, 4, 16, 52, 0.25, 0.65, 0.55, 12, 17, 10, 14, 230, 3, 1.4, 0, 'dusk', 'any', 'A silver torpedo. It does not stop for anyone.'],
  ['tuna', 'Bluefin Tuna', 'torpedo', 'blue', 9, 8, 30, 64, 0.2, 0.75, 0.55, 14, 20, 13, 18, 260, 3.2, 1.5, 0, 'any', 'any', 'A muscle with fins. Hold on.'],
  ['swordfish', 'Swordfish', 'bill', 'ink', 10, 10, 40, 74, 0.55, 1, 0.6, 16, 22, 15, 20, 280, 3.4, 1.6, 0, 'night', 'any', 'Deep water and a long bill. Worth the wait.'],
  ['moonfin', 'Moonfin', 'round', 'violet', 14, 2, 9, 40, 0.1, 0.45, 0.55, 11, 16, 10, 14, 210, 2.8, 1.8, 0, 'night', 'any', 'It rises after dark, shining like the moon it is named for.'],
  ['tideking', 'Tide King', 'giant', 'jade', 20, 30, 130, 110, 0.8, 1, 0.8, 20, 30, 22, 30, 300, 3.8, 3, 1, 'any', 'any', 'The old one of the deep. Few lines have held it.'],
  ['mullet', 'Mullet', 'minnow', 'silver', 2, 0.5, 1.8, 26, 0, 0.25, 0.45, 4, 6, 3, 5, 150, 1.8, 1, 0, 'day', 'shoal|mangrove', 'Skittish, common, quick to jump.'],
  ['pompano', 'Pompano', 'round', 'gold', 5, 1, 3.5, 28, 0.1, 0.4, 0.5, 6, 9, 5, 8, 180, 2.2, 1.1, 0, 'day', 'shoal|lagoon', 'A flat golden coin that fights above its weight.'],
  ['barracuda', 'Barracuda', 'torpedo', 'ink', 7, 3, 14, 58, 0.1, 0.6, 0.6, 10, 15, 9, 13, 240, 3, 1.3, 0, 'day', 'shoal|reef', 'Teeth and a long silver stare.'],

  // The kelp beds.
  ['kelpCod', 'Kelp Cod', 'round', 'green', 3, 1, 4, 30, 0.2, 0.55, 0.5, 5, 8, 4, 7, 170, 2, 1, 0, 'any', 'kelp', 'Lives in the green shade and eats what drifts.'],
  ['pipefish', 'Eelgrass Pipefish', 'eel', 'jade', 4, 0.05, 0.2, 20, 0.2, 0.5, 0.5, 3, 5, 2, 3, 110, 1.2, 1.1, 0, 'day', 'kelp', 'A needle with a face. It hides in the blades.'],
  ['hornShark', 'Horn Shark', 'torpedo', 'bone', 6, 2, 8, 40, 0.5, 0.9, 0.6, 8, 12, 7, 10, 190, 2.2, 1.2, 0, 'night', 'kelp|reef', 'Small, blunt, older than the kelp.'],
  ['sheephead', 'Sheephead Wrasse', 'round', 'gold', 6, 2, 9, 36, 0.3, 0.7, 0.55, 8, 12, 7, 10, 200, 2.4, 1.2, 0, 'day', 'kelp|reef', 'A blunt head and a steady pull.'],
  ['leopardShark', 'Leopard Shark', 'torpedo', 'bone', 9, 6, 22, 60, 0.3, 0.8, 0.6, 12, 17, 10, 14, 220, 2.8, 1.5, 0, 'any', 'kelp', 'Spotted like the sand it hunts over.'],
  ['rockfish', 'Kelp Rockfish', 'round', 'red', 5, 1, 6, 32, 0.4, 0.85, 0.5, 7, 10, 6, 9, 180, 2, 1.1, 0, 'dusk', 'kelp|reef', 'Spiny, red, always home.'],
  ['cabezon', 'Cabezon', 'horror', 'ink', 7, 3, 11, 44, 0.6, 1, 0.6, 9, 14, 8, 12, 170, 2, 1.3, 0, 'night', 'kelp|trench', 'A big-headed bottom hunter with fins like hands.'],
  ['giantSeabass', 'Giant Seabass', 'giant', 'silver', 16, 20, 90, 96, 0.5, 0.95, 0.75, 17, 26, 18, 26, 280, 3.4, 2.8, 1, 'night', 'kelp', 'The great silver ghost of the kelp forest.'],

  // The reef shelf.
  ['parrotfish', 'Parrotfish', 'round', 'jade', 5, 1, 5, 34, 0.1, 0.5, 0.5, 6, 9, 5, 8, 190, 2.4, 1.1, 0, 'day', 'reef', 'It grinds the reef to sand and wears the colours.'],
  ['clownTrigger', 'Clown Trigger', 'round', 'gold', 6, 0.5, 2.5, 26, 0.05, 0.4, 0.5, 6, 9, 5, 7, 200, 2.6, 1.1, 0, 'day', 'reef|lagoon', 'Bold spots, bolder temper.'],
  ['lionfish', 'Lionfish', 'horror', 'ember', 7, 0.8, 3, 28, 0.2, 0.6, 0.5, 7, 10, 6, 9, 160, 1.8, 1.2, 0, 'dusk', 'reef', 'All spines and slow menace.'],
  ['moray', 'Moray Eel', 'eel', 'green', 7, 2, 9, 52, 0.4, 0.9, 0.6, 9, 13, 8, 11, 180, 2, 1.3, 0, 'night', 'reef', 'A green ribbon with a jaw at each end.'],
  ['napoleon', 'Napoleon Wrasse', 'round', 'blue', 10, 8, 30, 60, 0.3, 0.8, 0.6, 12, 17, 11, 15, 220, 2.6, 1.6, 0, 'day', 'reef', 'Huge, calm, old enough to have a name.'],
  ['reefShark', 'Reef Shark', 'torpedo', 'silver', 10, 6, 20, 58, 0.2, 0.7, 0.6, 13, 18, 11, 15, 240, 3, 1.6, 0, 'any', 'reef', 'It circles the whole time you fish.'],
  ['grouper', 'Coral Grouper', 'round', 'red', 8, 4, 16, 48, 0.5, 0.95, 0.6, 11, 16, 10, 14, 190, 2.2, 1.4, 0, 'night', 'reef', 'A mouth like a cellar door.'],
  ['blackfinMonarch', 'Blackfin Monarch', 'torpedo', 'ink', 15, 15, 55, 78, 0.4, 0.9, 0.7, 16, 24, 15, 22, 270, 3.2, 2.6, 1, 'dusk', 'reef', 'It rules the shelf and knows it.'],
  ['reefEmperor', 'Reef Emperor', 'giant', 'gold', 18, 25, 100, 100, 0.3, 1, 0.75, 18, 28, 19, 27, 290, 3.6, 3, 1, 'day', 'reef', 'Gold, slow, and impossible to hurry.'],

  // The volcano drop.
  ['emberSnapper', 'Ember Snapper', 'round', 'ember', 7, 2, 8, 36, 0.3, 0.7, 0.55, 9, 13, 8, 11, 200, 2.4, 1.3, 0, 'any', 'volcano', 'Its scales hold the heat of the vent.'],
  ['smokefin', 'Smokefin', 'minnow', 'ink', 6, 0.8, 3, 30, 0.1, 0.5, 0.5, 7, 10, 6, 8, 190, 2.2, 1.2, 0, 'dusk', 'volcano', 'It leaves a dark trail in the water.'],
  ['lavaGoby', 'Lava Goby', 'minnow', 'ember', 4, 0.2, 1, 18, 0.6, 1, 0.5, 4, 7, 3, 5, 140, 1.6, 1.1, 0, 'any', 'volcano', 'Small and hot-blooded.'],
  ['ashRay', 'Ash Ray', 'ray', 'ink', 8, 3, 12, 54, 0.5, 1, 0.6, 10, 14, 9, 12, 170, 2, 1.4, 0, 'night', 'volcano|trench', 'A grey shadow over the vents.'],
  ['furnaceTuna', 'Furnace Tuna', 'torpedo', 'ember', 11, 10, 34, 66, 0.3, 0.8, 0.6, 15, 21, 14, 19, 270, 3.2, 1.7, 0, 'day', 'volcano', 'It runs where the water boils.'],
  ['cinderEel', 'Cinder Eel', 'eel', 'ink', 9, 4, 14, 58, 0.7, 1, 0.6, 11, 15, 10, 13, 190, 2.2, 1.5, 0, 'night', 'volcano', 'Black, patient, warm to the touch.'],
  ['obsidianRay', 'Obsidian Ray', 'ray', 'ink', 12, 6, 20, 62, 0.6, 1, 0.65, 13, 18, 11, 15, 200, 2.4, 1.8, 0, 'dusk', 'volcano', 'Its back is glass, its shadow is stone.'],
  ['vulcanPerch', 'Vulcan Perch', 'giant', 'ember', 17, 20, 80, 92, 0.5, 1, 0.75, 17, 26, 18, 25, 280, 3.4, 2.8, 1, 'dusk', 'volcano', 'It lives in the heat and fights like it.'],
  ['magmaMarlin', 'Magma Marlin', 'bill', 'ember', 19, 22, 88, 98, 0.4, 0.95, 0.75, 19, 28, 19, 26, 300, 3.6, 3, 1, 'day', 'volcano', 'A spear of fire under the surface.'],

  // The trench mouth.
  ['lanternfish', 'Lanternfish', 'minnow', 'violet', 4, 0.1, 0.6, 16, 0.7, 1, 0.5, 3, 5, 3, 4, 120, 1.4, 1, 0, 'night', 'trench', 'A little light in the black.'],
  ['leviathanGulper', 'Leviathan Gulper', 'horror', 'ink', 18, 18, 70, 88, 0.85, 1, 0.8, 18, 27, 18, 26, 200, 2.2, 3, 1, 'night', 'trench', 'A mouth first, a fish second.'],
  ['viperfish', 'Viperfish', 'horror', 'ink', 8, 1, 5, 34, 0.8, 1, 0.55, 9, 13, 8, 11, 210, 2.4, 1.4, 0, 'night', 'trench', 'Needle teeth and a lure of its own.'],
  ['fangtooth', 'Fangtooth', 'horror', 'ember', 7, 0.5, 3, 24, 0.85, 1, 0.5, 7, 10, 6, 8, 160, 1.8, 1.2, 0, 'night', 'trench', 'Too small to be that frightening. It is anyway.'],
  ['goblinShark', 'Goblin Shark', 'horror', 'bone', 12, 8, 26, 66, 0.8, 1, 0.65, 13, 19, 12, 16, 220, 2.6, 1.8, 0, 'night', 'trench', 'A jaw that comes out to meet you.'],
  ['crownedOarfish', 'Crowned Oarfish', 'eel', 'silver', 16, 10, 40, 120, 0.75, 1, 0.7, 15, 22, 15, 21, 230, 2.6, 2.6, 1, 'night', 'trench', 'A silver ribbon with a crown of fins.'],
  ['abyssalAngler', 'Abyssal Angler', 'horror', 'ink', 10, 2, 9, 40, 0.9, 1, 0.6, 11, 16, 10, 14, 170, 2, 1.6, 0, 'night', 'trench', 'The light is bait.'],
  ['theHollow', 'The Hollow', 'giant', 'ink', 20, 30, 120, 104, 0.9, 1, 0.8, 20, 30, 21, 29, 260, 3, 3.2, 1, 'night', 'trench', 'Something in the dark that fishes back.'],
  ['midnightColossus', 'Midnight Colossus', 'giant', 'violet', 22, 40, 160, 118, 0.85, 1, 0.85, 22, 32, 22, 30, 290, 3.4, 3.4, 1, 'night', 'trench', 'The trench\'s own weight, moving.'],

  // The ice strait.
  ['arcticChar', 'Arctic Char', 'round', 'red', 6, 1, 7, 38, 0.2, 0.6, 0.55, 8, 12, 7, 10, 210, 2.6, 1.2, 0, 'day', 'strait', 'Red in the cold and silver in the light.'],
  ['polarCod', 'Polar Cod', 'minnow', 'silver', 4, 0.4, 2, 24, 0.1, 0.5, 0.5, 5, 8, 4, 6, 160, 2, 1, 0, 'any', 'strait', 'It does not mind the cold.'],
  ['frostPike', 'Frost Pike', 'torpedo', 'jade', 8, 3, 12, 52, 0.2, 0.6, 0.6, 10, 15, 9, 13, 230, 2.8, 1.4, 0, 'dawn', 'strait', 'It waits under the ice with its teeth set.'],
  ['iceSturgeon', 'Ice Sturgeon', 'giant', 'bone', 17, 25, 95, 100, 0.6, 1, 0.75, 16, 25, 17, 24, 240, 2.8, 2.8, 1, 'night', 'strait', 'Armoured, ancient, slow until it is not.'],
  ['snowfin', 'Snowfin', 'minnow', 'pearl', 5, 0.3, 1.4, 22, 0.3, 0.7, 0.5, 5, 8, 4, 6, 170, 2, 1.1, 0, 'dusk', 'strait', 'White on white, except the shadow.'],
  ['glacierPerch', 'Glacier Perch', 'round', 'blue', 5, 0.8, 4, 30, 0.4, 0.8, 0.55, 7, 10, 6, 9, 190, 2.2, 1.2, 0, 'day', 'strait', 'Blue as the ice it lives under.'],
  ['coldwaterEel', 'Coldwater Eel', 'eel', 'ink', 7, 1.5, 6, 48, 0.6, 1, 0.55, 9, 13, 8, 11, 180, 2, 1.3, 0, 'night', 'strait', 'Slow, cold, longer than you think.'],
  ['whiteLeviathan', 'White Leviathan', 'giant', 'pearl', 21, 35, 140, 112, 0.7, 1, 0.8, 21, 31, 21, 29, 280, 3.2, 3.2, 1, 'day', 'strait', 'A pale shape under the ice that turns to look.'],

  // The mangrove run.
  ['mudskipper', 'Mudskipper', 'minnow', 'bone', 3, 0.05, 0.3, 16, 0, 0.1, 0.5, 2, 4, 2, 3, 90, 1.2, 1, 0, 'day', 'mangrove', 'Half fish, half mud, all nerve.'],
  ['mangroveJack', 'Mangrove Jack', 'round', 'red', 7, 2, 9, 40, 0.2, 0.6, 0.6, 10, 14, 9, 12, 210, 2.6, 1.3, 0, 'dusk', 'mangrove', 'It hits hard and runs for the roots.'],
  ['archerfish', 'Archerfish', 'round', 'silver', 5, 0.5, 2.5, 26, 0, 0.4, 0.5, 5, 8, 4, 6, 170, 2.2, 1.1, 0, 'day', 'mangrove|lagoon', 'It shoots the bug off the leaf.'],
  ['silverMono', 'Silver Mono', 'minnow', 'silver', 4, 0.2, 1, 20, 0, 0.4, 0.5, 4, 6, 3, 5, 160, 1.8, 1, 0, 'day', 'mangrove|lagoon', 'A dinner plate of a fish, with fins.'],
  ['bullShark', 'Bull Shark', 'torpedo', 'bone', 11, 12, 40, 70, 0.2, 0.8, 0.65, 14, 20, 12, 17, 250, 3, 1.7, 0, 'any', 'mangrove|shoal', 'It swims up the river to find you.'],
  ['estuaryStingray', 'Estuary Stingray', 'ray', 'copper', 8, 2, 10, 56, 0.5, 1, 0.55, 9, 13, 8, 11, 160, 1.8, 1.3, 0, 'night', 'mangrove', 'A flat brown arrow over the mud.'],
  ['rootProwler', 'Root Prowler', 'horror', 'green', 9, 2, 8, 42, 0.4, 0.9, 0.6, 10, 14, 9, 12, 190, 2.2, 1.4, 0, 'night', 'mangrove', 'It moves through the roots like they are water.'],
  ['jungleArapaima', 'Jungle Arapaima', 'giant', 'jade', 18, 24, 100, 102, 0.3, 0.9, 0.75, 17, 26, 18, 26, 270, 3.2, 2.9, 1, 'dawn', 'mangrove', 'Armoured, air-breathing, enormous.'],

  // The moon lagoon.
  ['moorishIdol', 'Moorish Idol', 'round', 'gold', 5, 0.2, 1, 22, 0.1, 0.45, 0.5, 4, 7, 3, 5, 150, 1.8, 1.1, 0, 'day', 'lagoon', 'Ribbons and a banner, too pretty to hurry.'],
  ['butterflyfish', 'Butterflyfish', 'round', 'gold', 4, 0.1, 0.8, 20, 0.1, 0.4, 0.5, 4, 6, 3, 5, 150, 1.8, 1, 0, 'day', 'lagoon|reef', 'A coin with an eye on it.'],
  ['seahorse', 'Seahorse', 'eel', 'gold', 6, 0.02, 0.1, 12, 0.1, 0.4, 0.5, 2, 3, 1.5, 2.5, 60, 0.8, 1.2, 0, 'day', 'lagoon|kelp', 'It holds the weed and waits.'],
  ['lagoonGrouper', 'Lagoon Grouper', 'round', 'jade', 7, 1, 5, 34, 0.4, 0.8, 0.55, 8, 12, 7, 10, 180, 2.2, 1.2, 0, 'dusk', 'lagoon', 'Green on green, until it opens its mouth.'],
  ['spottedEagleRay', 'Spotted Eagle Ray', 'ray', 'silver', 10, 5, 18, 60, 0.3, 0.8, 0.6, 11, 16, 10, 14, 190, 2.2, 1.5, 0, 'day', 'lagoon|reef', 'It flies more than it swims.'],
  ['moonParrot', 'Moon Parrot', 'round', 'violet', 8, 1, 5, 32, 0.2, 0.6, 0.55, 8, 12, 7, 10, 190, 2.4, 1.3, 0, 'night', 'lagoon', 'It glows faintly after dark.'],
  ['bonefish', 'Bonefish', 'torpedo', 'silver', 7, 2, 9, 44, 0.05, 0.4, 0.55, 9, 13, 8, 11, 230, 2.8, 1.3, 0, 'day', 'lagoon', 'Silver streaks over the flats.'],
  ['pearlEmperor', 'Pearl Emperor', 'giant', 'pearl', 19, 20, 90, 98, 0.3, 0.9, 0.75, 18, 27, 18, 26, 280, 3.4, 3, 1, 'night', 'lagoon', 'White as a pearl and twice as hard.'],
];

function makeSpecies(row) {
  const [id, name, family, palette, price, wLo, wHi, length, dLo, dHi, weightBias,
    fLo, fHi, sLo, sHi, runSpeed, darts, rarity, apex, when, spots, blurb] = row;
  const fam = FAMILIES[family];
  const pal = PALETTE[palette];
  return {
    id,
    name,
    price,
    weight: [wLo, wHi],
    length,
    depth: [dLo, dHi],
    phase: WHEN[when],
    weightBias,
    fight: [fLo, fHi],
    stamina: [sLo, sHi],
    runSpeed,
    darts,
    rarity,
    apex: apex === 1,
    spots: spots === 'any' ? ['any'] : spots.split('|'),
    body: {
      depth: fam.depth,
      belly: 0.45,
      top: pal.top,
      side: pal.side,
      bellyColor: pal.belly,
      fin: pal.fin,
    },
    shape: { finSize: fam.finSize, tail: fam.tail, eye: fam.eye, bill: fam.bill },
    blurb,
  };
}

export const SPECIES = {};
for (const row of TABLE) SPECIES[row[0]] = makeSpecies(row);

/** Every species, in catalogue order. */
export const SPECIES_LIST = TABLE.map((row) => SPECIES[row[0]]);

/** The apex: the rarest tier of the catalogue. */
export const APEX_SPECIES = SPECIES_LIST.filter((species) => species.apex);

export function speciesById(id) {
  return SPECIES[id] ?? null;
}

export function speciesInSpot(spotId) {
  if (!spotId || spotId === 'any') return SPECIES_LIST;
  return SPECIES_LIST.filter((species) => species.spots.includes('any') || species.spots.includes(spotId));
}

/**
 * How much a species wants to be at this depth, in this light, in this spot: its rarity,
 * how well the depth suits it (better in the middle of its band), the hour, and whether
 * it lives here at all.
 */
export function speciesPull(species, depth, phase, spotId = 'any') {
  const [lo, hi] = species.depth;
  const center = (lo + hi) / 2;
  const half = Math.max(0.12, (hi - lo) / 2);
  const off = Math.abs(depth - center) / half;
  const fit = Math.max(0, 1 - off * off);
  if (fit <= 0) return 0;
  const here = species.spots.includes('any') || species.spots.includes(spotId) ? 1 : 0.06;
  const hour = species.phase[phase] ?? 1;
  return species.rarity * fit * (1 + SPECIES_RANGE * fit) * hour * here;
}
