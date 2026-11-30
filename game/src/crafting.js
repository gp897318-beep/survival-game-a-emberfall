// EMBERFALL ISLE — crafting.js
// One clear job: recipes, costs, and building campfire / shelter / raft.
import { RECIPES } from './config.js';

export function canAfford(inv, cost) {
  return Object.entries(cost).every(([k, v]) => (inv[k] || 0) >= v);
}
export function payCost(inv, cost) {
  for (const [k, v] of Object.entries(cost)) inv[k] -= v;
}
export function recipeById(id) { return RECIPES.find((r) => r.id === id); }

export function craft(player, world, id) {
  const recipe = recipeById(id);
  if (!recipe) return 'No such recipe.';
  if (!canAfford(player.inv, recipe.cost)) return `Need more: ${costText(recipe.cost)}`;
  payCost(player.inv, recipe.cost);
  if (id === 'axe') { player.hasAxe = true; return 'Crafted STONE AXE — chop 2x faster!'; }
  if (id === 'spear') { player.hasSpear = true; return 'Crafted WOODEN SPEAR — press SPACE to poke wolves!'; }
  if (id === 'torch') { player.inv.torch += 1; return 'Crafted TORCH — carry light into the dark.'; }
  if (id === 'campfire') {
    if (world.fireBuilt) { refund(player, recipe.cost); return 'Campfire already built!'; }
    world.fireBuilt = true; return 'Built CAMPFIRE — its light is your safe zone at night.';
  }
  if (id === 'shelter') {
    if (world.shelterBuilt) { refund(player, recipe.cost); return 'Shelter already built!'; }
    world.shelterBuilt = true; player.health = Math.min(100, player.health + 20);
    return 'Built PALM SHELTER — rest here, +20 HP.';
  }
  if (id === 'raft') {
    if (world.raftStage >= 3) return 'Raft is finished — press R to SAIL!';
    world.raftStage += 1;
    return world.raftStage >= 3
      ? 'RAFT COMPLETE! Press R to sail off Emberfall Isle!'
      : `Raft stage ${world.raftStage}/3 — hull taking shape.`;
  }
  return 'Crafted.';
}
function refund(player, cost) { for (const [k, v] of Object.entries(cost)) player.inv[k] += v; }
export function costText(cost) {
  return Object.entries(cost).map(([k, v]) => `${v} ${k.toUpperCase()}`).join(' + ');
}
export function raftPercent(world) { return Math.round((world.raftStage / 3) * 100); }
