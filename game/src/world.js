// EMBERFALL ISLE — world.js
// One clear job: build the island and own its day/night clock and resources.
import { CONFIG } from './config.js';

let seedState = 1;
export function seededRandom(seed) {
  seedState = seed >>> 0 || 1;
  return () => {
    seedState = (seedState * 1664525 + 1013904223) >>> 0;
    return seedState / 4294967296;
  };
}

export function createWorld(seed = 1) {
  const rnd = seededRandom(seed);
  const trees = [];
  for (let i = 0; i < 14; i++) {
    trees.push({
      id: i, kind: 'palm', x: 120 + rnd() * 1040, y: 110 + rnd() * 380,
      hp: 3, sway: rnd() * 6.28, chopped: false,
    });
  }
  const rocks = [];
  for (let i = 0; i < 9; i++) rocks.push({ id: i, x: 100 + rnd() * 1080, y: 130 + rnd() * 400, hp: 2, taken: false });
  const bushes = [];
  for (let i = 0; i < 10; i++) bushes.push({ id: i, x: 110 + rnd() * 1060, y: 120 + rnd() * 400, berries: 3, taken: false });
  const fishSpots = [
    { x: 640, y: 668, fish: 5 }, { x: 240, y: 620, fish: 4 }, { x: 1050, y: 630, fish: 4 },
  ];
  return {
    seed, time: 0.08, day: 1, // time = fraction of day; 0.08 = golden morning
    trees, rocks, bushes, fishSpots,
    camp: { x: 640, y: 420 }, // campfire / shelter / raft site
    fireBuilt: false, fireLit: true, shelterBuilt: false,
    raftStage: 0, // 0..3
    weather: 'Golden-hour breeze',
    rain: false,
  };
}

export function isNight(world) {
  return world.time > CONFIG.daylightEnd || world.time < CONFIG.daylightStart;
}
export function dayFractionLabel(world) {
  if (world.time < 0.15) return 'DAWN';
  if (world.time < 0.45) return 'DAY';
  if (world.time < CONFIG.daylightEnd) return 'GOLDEN HOUR';
  if (world.time < 0.8) return 'NIGHT';
  return 'DEEP NIGHT';
}
export function clockLabel(world) {
  const hours = Math.floor(world.time * 24);
  const mins = Math.floor((world.time * 24 - hours) * 60);
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}
// Advance the clock; returns true when a new day dawns.
export function advanceTime(world, dt) {
  world.time += dt / CONFIG.dayLengthSec;
  if (world.time >= 1) { world.time -= 1; world.day += 1; return true; }
  return false;
}
export function nearestGatherable(world, x, y) {
  let best = null, bestD = CONFIG.gatherRange;
  const consider = (obj, kind) => {
    const d = Math.hypot(obj.x - x, obj.y - y);
    if (d < bestD) { bestD = d; best = { obj, kind, d }; }
  };
  for (const t of world.trees) if (!t.chopped) consider(t, 'palm');
  for (const r of world.rocks) if (!r.taken) consider(r, 'stone');
  for (const b of world.bushes) if (b.berries > 0) consider(b, 'berries');
  for (const f of world.fishSpots) if (f.fish > 0) consider(f, 'fish');
  return best;
}
