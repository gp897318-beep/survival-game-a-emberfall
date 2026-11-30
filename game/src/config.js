// EMBERFALL ISLE — config.js
// One clear job: every tunable number and name for the game lives here.
export const CONFIG = {
  width: 1280,
  height: 720,
  dayLengthSec: 120, // a full day+night cycle
  daylightStart: 0.0, // fraction of day that is day
  daylightEnd: 0.62,
  playerSpeed: 210,
  playerRadius: 16,
  gatherRange: 64,
  wolfSpeed: 150,
  wolfLungeSpeed: 330,
  fireSafeRadius: 150,
  raftWood: 12,
  raftFibre: 8,
  raftStone: 4,
  winDays: 3,
};

export const RECIPES = [
  { id: 'axe', name: 'Stone Axe', cost: { wood: 2, stone: 2 }, desc: 'Chop palms 2x faster' },
  { id: 'spear', name: 'Wooden Spear', cost: { wood: 3, stone: 1 }, desc: 'Fight wolves: SPACE poke' },
  { id: 'shelter', name: 'Palm Shelter', cost: { wood: 6, fibre: 4 }, desc: 'Sleep: skip night, +20 HP' },
  { id: 'campfire', name: 'Campfire', cost: { wood: 4, stone: 3 }, desc: 'Safe light radius vs wolves' },
  { id: 'torch', name: 'Torch', cost: { wood: 1, fibre: 1 }, desc: '+light at night, scares wolves' },
  { id: 'raft', name: 'RAFT — Escape!', cost: { wood: 12, fibre: 8, stone: 4 }, desc: 'Build in 3 stages, then SAIL' },
];

export const OBJECTIVES = [
  'Gather wood + stone',
  'Craft a Stone Axe',
  'Build a Campfire',
  'Build a Palm Shelter',
  'Craft a Wooden Spear',
  'Build the RAFT (3 stages)',
  'Sail off Emberfall Isle',
];

export const WOLF_NAMES = ['Ashfang', 'Greycoat', 'Ember', 'Nightpaw'];
