// Where you fish: eight spots, each with its own water, weather and crowd of species.
// The spot changes the backdrop, the depth the fish keep to and which species bite.

export const SPOTS = [
  {
    id: 'shoal',
    name: 'Pier Shoal',
    blurb: 'The home pier. Shallow, friendly, good for a first line.',
    accent: '#3f6f7a',
    glow: '#ffcf7a',
    depthShift: 0,
    floor: 'sand',
  },
  {
    id: 'kelp',
    name: 'Kelp Beds',
    blurb: 'Green corridors. Everything hides, including dinner.',
    accent: '#2f5a44',
    glow: '#9fd6a8',
    depthShift: -0.05,
    floor: 'kelp',
  },
  {
    id: 'reef',
    name: 'Reef Shelf',
    blurb: 'Coral heads and colour. The fish are as loud as the reef.',
    accent: '#2e5f6e',
    glow: '#ffb08a',
    depthShift: 0.05,
    floor: 'coral',
  },
  {
    id: 'volcano',
    name: 'Volcano Drop',
    blurb: 'Hot vents, black rock, and things that live in the heat.',
    accent: '#4a2420',
    glow: '#ff8a4a',
    depthShift: 0.15,
    floor: 'lava',
  },
  {
    id: 'trench',
    name: 'Trench Mouth',
    blurb: 'The bottom falls away. So does your nerve.',
    accent: '#141c34',
    glow: '#8a9cff',
    depthShift: 0.25,
    floor: 'void',
  },
  {
    id: 'strait',
    name: 'Ice Strait',
    blurb: 'Cold water, white light, slow giants.',
    accent: '#2a4a5c',
    glow: '#bfe8ff',
    depthShift: 0.05,
    floor: 'ice',
  },
  {
    id: 'mangrove',
    name: 'Mangrove Run',
    blurb: 'Roots in the water and red fish in the shade.',
    accent: '#274634',
    glow: '#ffd08a',
    depthShift: -0.1,
    floor: 'roots',
  },
  {
    id: 'lagoon',
    name: 'Moon Lagoon',
    blurb: 'Still water, pearl light, and fish that glow.',
    accent: '#2c4660',
    glow: '#d8d8ff',
    depthShift: -0.05,
    floor: 'pearl',
  },
];

export const SPOT_LIST = SPOTS;
export const SPOT_COUNT = SPOTS.length;

export function spotById(id) {
  return SPOTS.find((spot) => spot.id === id) ?? SPOTS[0];
}

/** The next spot in the ring, for travelling. */
export function nextSpot(id) {
  const index = SPOTS.findIndex((spot) => spot.id === id);
  return SPOTS[(index + 1) % SPOTS.length].id;
}
