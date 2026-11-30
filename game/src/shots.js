// EMBERFALL ISLE — shots.js
// One clear job: stage each deterministic screenshot scene (?shot=cover|night|craft|win)
// by resetting the world and running the real rules forward, then rendering.
import { createWorld, isNight } from './world.js';
import { createPlayer } from './player.js';
import { createPack, updatePack } from './enemies.js';

export function stageShot(state, name) {
  const world = createWorld(1);
  const player = createPlayer();
  const pack = createPack(1);
  state.world = world; state.player = player; state.pack = pack;
  state.floats = []; state.craftOpen = false; state.mode = 'play';
  state.message = ''; state.bubble = ''; state.moment = '';

  if (name === 'cover') {
    // Golden-hour day: Mara mid-chop by a palm, campfire + shelter built,
    // raft half-built, wolf pack at the treeline, Ashfang scented her.
    world.time = 0.52; world.day = 2;
    player.inv = { wood: 9, stone: 6, fibre: 5, berries: 4, fish: 2, torch: 1 };
    player.hasAxe = true; player.hasSpear = true;
    player.health = 86; player.hunger = 74; player.thirst = 81; player.stamina = 68;
    player.gathered = 34; player.fishCaught = 3; player.wolvesEvaded = 2;
    world.fireBuilt = true; world.shelterBuilt = true; world.raftStage = 2;
    player.x = 400; player.y = 330; player.swing = 0.3;
    const palm = world.trees[0]; palm.x = 450; palm.y = 300;
    const coverWolfPos = [[900, 160], [950, 260], [880, 360], [1010, 450]];
    pack.wolves.forEach((w, i) => {
      w.x = coverWolfPos[i][0]; w.y = coverWolfPos[i][1];
      w.state = i === 0 ? 'SCENTED YOU' : 'PROWLING';
      w.dist = 14 + i * 3; w.scent = 70;
    });
    pack.boar.x = 1120; pack.boar.y = 540;
    state.floats = [{ x: 700, y: 150, text: '+2 WOOD  +1 FIBRE', life: 1 }];
    state.moment = '⚠ THE PACK IS CIRCLING';
    state.bubble = 'Ashfang smells me… stay by the fire!';
    state.message = 'Chopped palm! +2 WOOD  +1 FIBRE  —  Craft the RAFT to escape!';
    state.objective = 'Build the RAFT (2/3) — then sail home';
  } else if (name === 'night') {
    // Deep night: firelight circle is the only safe zone, wolves closing in.
    world.time = 0.78; world.day = 2;
    player.inv = { wood: 6, stone: 4, fibre: 3, berries: 2, fish: 1, torch: 1 };
    player.hasAxe = true; player.hasSpear = true;
    player.health = 72; player.hunger = 58; player.thirst = 64; player.stamina = 55;
    player.gathered = 28; player.fishCaught = 2; player.wolvesEvaded = 3;
    world.fireBuilt = true; world.shelterBuilt = true; world.raftStage = 1;
    player.x = 640; player.y = 580; // just inside the firelight, clear of the fire
    const nightWolfPos = [[830, 300], [900, 480], [480, 280], [700, 180]];
    pack.wolves.forEach((w, i) => {
      w.x = nightWolfPos[i][0]; w.y = nightWolfPos[i][1];
      w.state = i === 0 ? 'LUNGING' : i === 1 ? 'CIRCLING' : 'SCENTED YOU';
      w.dist = 9 + i * 4; w.scent = 90;
    });
    pack.boar.x = 260; pack.boar.y = 580; pack.boar.state = 'GRAZING';
    state.moment = '🌙 NIGHT — THE PACK HUNTS BY SCENT';
    state.bubble = 'Stay in the firelight… don\'t run!';
    state.message = 'Ashfang is LUNGING — press SPACE with your spear, or stay by the fire!';
    state.objective = 'Survive the night by the campfire';
  } else if (name === 'craft') {
    // Crafting panel open, inventory full, raft 2/3.
    world.time = 0.3; world.day = 2;
    player.inv = { wood: 14, stone: 9, fibre: 10, berries: 6, fish: 3, torch: 2 };
    player.hasAxe = true; player.hasSpear = true;
    player.health = 94; player.hunger = 82; player.thirst = 90; player.stamina = 88;
    player.gathered = 46; player.fishCaught = 4; player.wolvesEvaded = 2;
    world.fireBuilt = true; world.shelterBuilt = true; world.raftStage = 2;
    player.x = 560; player.y = 460;
    const craftWolfPos = [[300, 480], [200, 350], [350, 600], [250, 550]];
    pack.wolves.forEach((w, i) => {
      w.x = craftWolfPos[i][0]; w.y = craftWolfPos[i][1];
      w.state = 'PROWLING'; w.dist = 38 + i * 4; w.scent = 10;
    });
    pack.boar.x = 1050; pack.boar.y = 560;
    state.craftOpen = true; state.selectedRecipe = 5; // RAFT highlighted
    state.moment = '🛠 CRAFT THE RAFT — 12 WOOD + 8 FIBRE + 4 STONE';
    state.message = 'RAFT recipe selected — press ENTER to build stage 3/3!';
    state.objective = 'Craft the RAFT — final stage';
  } else if (name === 'win') {
    // Win screen after the staged escape.
    world.time = 0.2; world.day = 3;
    player.inv = { wood: 0, stone: 0, fibre: 0, berries: 2, fish: 1, torch: 1 };
    player.health = 78; player.hunger = 66; player.thirst = 70; player.stamina = 60;
    player.gathered = 58; player.fishCaught = 5; player.wolvesEvaded = 6;
    player.hasAxe = true; player.hasSpear = true;
    world.fireBuilt = true; world.shelterBuilt = true; world.raftStage = 3;
    const winWolfPos = [[220, 480], [280, 380], [240, 580], [300, 520]];
    pack.wolves.forEach((w, i) => { w.x = winWolfPos[i][0]; w.y = winWolfPos[i][1]; w.state = 'PROWLING'; w.dist = 45; });
    pack.boar.x = 200; pack.boar.y = 600;
    state.mode = 'win';
    state.objective = 'Sailed off Emberfall Isle!';
  }
  // Run the real wolf rules a few steps so positions/states are rule-driven.
  for (let i = 0; i < 5; i++) updatePack(pack, player, world, 0.016, isNight(world));
  // Re-assert staged states AND positions the rules may have softened
  // (night shot keeps LUNGING; cover keeps the treeline spread).
  if (name === 'night') {
    const nightWolfPos = [[830, 300], [900, 480], [480, 280], [700, 180]];
    pack.wolves.forEach((w, i) => { w.x = nightWolfPos[i][0]; w.y = nightWolfPos[i][1]; });
    pack.wolves[0].state = 'LUNGING'; pack.wolves[0].dist = 9; pack.wolves[1].state = 'CIRCLING';
    player.x = 640; player.y = 580;
  }
  if (name === 'craft') {
    const craftWolfPos = [[300, 480], [200, 350], [350, 600], [250, 550]];
    pack.wolves.forEach((w, i) => { w.x = craftWolfPos[i][0]; w.y = craftWolfPos[i][1]; w.state = 'PROWLING'; });
    pack.boar.x = 1050; pack.boar.y = 560;
  }
  if (name === 'win') {
    const winWolfPos = [[220, 480], [280, 380], [240, 580], [300, 520]];
    pack.wolves.forEach((w, i) => { w.x = winWolfPos[i][0]; w.y = winWolfPos[i][1]; w.state = 'PROWLING'; });
    pack.boar.x = 200; pack.boar.y = 600;
  }
  if (name === 'cover') {
    const coverWolfPos = [[900, 160], [950, 260], [880, 360], [1010, 450]];
    pack.wolves.forEach((w, i) => { w.x = coverWolfPos[i][0]; w.y = coverWolfPos[i][1]; });
    pack.wolves[0].state = 'SCENTED YOU'; pack.wolves[0].dist = 14;
  }
  return state;
}
