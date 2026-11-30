// EMBERFALL ISLE — main.js
// One clear job: boot the game, run the loop, wire input to the rules.
import { CONFIG, RECIPES } from './config.js';
import { createWorld, advanceTime, isNight, nearestGatherable } from './world.js';
import { createPlayer, movePlayer, drainMeters, gather, eat, scoreOf } from './player.js';
import { createPack, updatePack, spearHit } from './enemies.js';
import { craft, recipeById } from './crafting.js';
import { drawGame } from './render.js';
import { createInput } from './input.js';
import { sfx, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width; canvas.height = CONFIG.height;

const state = {
  world: createWorld(1),
  player: createPlayer(),
  pack: createPack(1),
  mode: 'title', // title | play | pause | win | over
  craftOpen: false, selectedRecipe: 0,
  message: '', bubble: '', moment: '', floats: [],
  objective: 'Gather wood + stone — press E near a palm',
  deathReason: '', lastHowl: 0,
};

const input = createInput();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
let shotMode = false;
if (shotName) {
  stageShot(state, shotName);
  shotMode = true;
  state.mode = shotName === 'win' ? 'win' : 'play';
  // Freeze the frame: render once, no loop-driven drift.
  drawGame(ctx, state);
}

function setObjective() {
  const { world, player } = state;
  if (world.raftStage >= 3) state.objective = 'RAFT READY — press R to SAIL!';
  else if (world.raftStage > 0) state.objective = `Build the RAFT (${world.raftStage}/3)`;
  else if (!world.fireBuilt) state.objective = 'Build a CAMPFIRE before night (C)';
  else if (!player.hasSpear) state.objective = 'Craft a WOODEN SPEAR (C)';
  else if (!world.shelterBuilt) state.objective = 'Build a PALM SHELTER (C)';
  else state.objective = 'Gather wood + stone for the RAFT';
}

function resetGame() {
  state.world = createWorld((Math.random() * 1e9) | 0);
  state.player = createPlayer();
  state.pack = createPack(1);
  state.mode = 'play'; state.craftOpen = false; state.message = '';
  state.bubble = 'Day 1 on Emberfall Isle. Gather wood first!';
  state.moment = ''; state.floats = [];
  setObjective();
}

input.onEvent((kind, code) => {
  if (kind !== 'down') return;
  unlockAudio();
  if (shotMode) return;
  const p = state.player, w = state.world;
  if (state.mode === 'title') {
    if (code === 'Enter' || code === 'Space') { state.mode = 'play'; state.bubble = 'Day 1 — gather wood and stone!'; }
    return;
  }
  if (state.mode === 'win' || state.mode === 'over') {
    if (code === 'KeyR') resetGame();
    return;
  }
  if (code === 'KeyP') {
    state.mode = state.mode === 'pause' ? 'play' : 'pause';
    state.craftOpen = false;
    return;
  }
  if (state.mode !== 'play') return;
  if (code === 'KeyR' && w.raftStage >= 3) {
    state.mode = 'win'; sfx.win(); return;
  }
  if (state.craftOpen) {
    if (code === 'KeyC' || code === 'Escape') { state.craftOpen = false; return; }
    if (code === 'ArrowUp') { state.selectedRecipe = (state.selectedRecipe + RECIPES_LEN - 1) % RECIPES_LEN; return; }
    if (code === 'ArrowDown') { state.selectedRecipe = (state.selectedRecipe + 1) % RECIPES_LEN; return; }
    if (code === 'Enter') {
      const r = recipeById(RECIPES[state.selectedRecipe].id);
      state.message = craft(p, w, r.id); sfx.craft(); setObjective(); return;
    }
    const num = Number(code.replace('Digit', ''));
    if (num >= 1 && num <= RECIPES_LEN) {
      state.message = craft(p, w, RECIPES[num - 1].id); sfx.craft(); setObjective();
    }
    return;
  }
  if (code === 'KeyC') { state.craftOpen = true; state.selectedRecipe = 0; return; }
  if (code === 'KeyE') {
    const res = gather(p, w);
    if (res) { state.message = res.text; state.floats.push({ x: p.x, y: p.y - 30, text: res.text, life: 1 }); sfx.pickup(); setObjective(); }
    else state.message = 'Nothing to gather here — move closer to a palm, rock, bush or the shore.';
    return;
  }
  if (code === 'Digit1') { const m = eat(p, 'berries'); if (m) { state.message = m; sfx.eat(); } return; }
  if (code === 'Digit2') { const m = eat(p, 'fish'); if (m) { state.message = m; sfx.eat(); } return; }
  if (code === 'Space') {
    p.attack = 0.25;
    if (p.hasSpear) {
      const hit = spearHit(state.pack, p);
      if (hit) { state.message = `Drove off ${hit.name} with your spear! +1 evaded`; sfx.hurt(); }
      else state.message = 'Spear swing — no wolf in reach.';
    } else state.message = 'No weapon! Craft a Wooden Spear (C) first.';
    return;
  }
});
const RECIPES_LEN = RECIPES.length;

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode && state.mode === 'play') {
    const { world, player, pack } = state;
    movePlayer(player, input.keys, dt);
    const night = isNight(world);
    const newDay = advanceTime(world, dt);
    if (newDay) {
      state.bubble = `Day ${world.day} dawns. The pack is gone — for now.`;
      state.moment = `☀️ DAY ${world.day} — GATHER WHILE IT LASTS`;
      setTimeout(() => { state.moment = ''; }, 4000);
      player.hunger = Math.min(100, player.hunger + 10);
    }
    drainMeters(player, dt, night);
    updatePack(pack, player, world, dt, night);
    if (night && now - state.lastHowl > 9000) { state.lastHowl = now; sfx.howl(); state.moment = '🐺 THE PACK IS CIRCLING'; setTimeout(() => { state.moment = ''; }, 3500); }
    if (!night) state.moment = '';
    for (const f of state.floats) f.life -= dt * 0.8;
    state.floats = state.floats.filter((f) => f.life > 0);
    if (player.health <= 0) {
      state.mode = 'over';
      state.deathReason = player.hunger <= 0 ? 'Mara starved on Emberfall Isle.' : 'The wolf pack dragged Mara down.';
    }
    const near = nearestGatherable(world, player.x, player.y);
    if (near && !state.craftOpen) {
      const hint = near.kind === 'palm' ? 'E — chop palm' : near.kind === 'stone' ? 'E — mine stone' : near.kind === 'berries' ? 'E — pick berries' : 'E — fish at the shore';
      state.message = state.message.startsWith('Chopped') || state.message.startsWith('+') ? state.message : hint;
    }
    setObjective();
  }
  drawGame(ctx, state);
  requestAnimationFrame(loop);
}
if (!shotMode) requestAnimationFrame(loop);
else {
  // Keep rendering the staged frame (animations like fire flicker stay alive).
  let lastShot = performance.now();
  const shotLoop = (now) => {
    if (now - lastShot > 400) { drawGame(ctx, state); lastShot = now; }
    requestAnimationFrame(shotLoop);
  };
  requestAnimationFrame(shotLoop);
}
