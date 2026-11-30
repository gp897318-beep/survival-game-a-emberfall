// EMBERFALL ISLE — player.js
// One clear job: Mara the castaway — movement, meters, gathering, eating.
import { CONFIG } from './config.js';
import { nearestGatherable } from './world.js';

export function createPlayer() {
  return {
    name: 'Mara the castaway', x: 640, y: 480, vx: 0, vy: 0,
    facing: 1, moving: false, swing: 0, attack: 0,
    health: 100, hunger: 92, stamina: 100, thirst: 88,
    inv: { wood: 0, stone: 0, fibre: 0, berries: 0, fish: 0, torch: 0 },
    gathered: 0, wolvesEvaded: 0, fishCaught: 0,
  };
}

export function movePlayer(p, keys, dt) {
  let dx = 0, dy = 0;
  if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
  const len = Math.hypot(dx, dy) || 1;
  const sprint = (keys['ShiftLeft'] || keys['ShiftRight']) && p.stamina > 5;
  const speed = CONFIG.playerSpeed * (sprint ? 1.45 : 1);
  p.moving = dx !== 0 || dy !== 0;
  if (p.moving) {
    p.x += (dx / len) * speed * dt;
    p.y += (dy / len) * speed * dt;
    if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
    if (sprint) p.stamina = Math.max(0, p.stamina - 14 * dt);
  } else {
    p.stamina = Math.min(100, p.stamina + 10 * dt);
  }
  // Stay on the island (ellipse beach) and out of deep water.
  const ex = (p.x - 640) / 590, ey = (p.y - 380) / 300;
  if (ex * ex + ey * ey > 1) {
    const s = 1 / Math.sqrt(ex * ex + ey * ey);
    p.x = 640 + (p.x - 640) * s; p.y = 380 + (p.y - 380) * s;
  }
  p.x = Math.max(30, Math.min(1250, p.x));
  p.y = Math.max(70, Math.min(690, p.y));
  if (p.swing > 0) p.swing -= dt;
  if (p.attack > 0) p.attack -= dt;
}

export function drainMeters(p, dt, night) {
  p.hunger = Math.max(0, p.hunger - dt * (night ? 0.55 : 0.4));
  p.thirst = Math.max(0, p.thirst - dt * 0.3);
  if (p.hunger <= 0 || p.thirst <= 0) p.health = Math.max(0, p.health - dt * 2.5);
}

export function gather(p, world) {
  const target = nearestGatherable(world, p.x, p.y);
  if (!target) return null;
  p.swing = 0.35;
  const axe = p.hasAxe ? 2 : 1;
  if (target.kind === 'palm') {
    target.obj.hp -= axe;
    p.inv.wood += 2; p.inv.fibre += 1; p.gathered += 3;
    if (target.obj.hp <= 0) { target.obj.chopped = true; p.inv.wood += 2; }
    return { text: '+2 WOOD  +1 FIBRE', kind: 'wood' };
  }
  if (target.kind === 'stone') {
    target.obj.hp -= 1; p.inv.stone += 2; p.gathered += 2;
    if (target.obj.hp <= 0) target.obj.taken = true;
    return { text: '+2 STONE', kind: 'stone' };
  }
  if (target.kind === 'berries') {
    target.obj.berries -= 1; p.inv.berries += 2; p.gathered += 2;
    if (target.obj.berries <= 0) target.obj.taken = true;
    return { text: '+2 BERRIES', kind: 'food' };
  }
  if (target.kind === 'fish') {
    target.obj.fish -= 1; p.inv.fish += 1; p.fishCaught += 1; p.gathered += 1;
    return { text: '+1 FISH  (shore catch)', kind: 'food' };
  }
  return null;
}

export function eat(p, kind) {
  if (kind === 'berries' && p.inv.berries > 0) {
    p.inv.berries -= 1; p.hunger = Math.min(100, p.hunger + 14); p.health = Math.min(100, p.health + 2);
    return 'Ate berries  +14 hunger';
  }
  if (kind === 'fish' && p.inv.fish > 0) {
    p.inv.fish -= 1; p.hunger = Math.min(100, p.hunger + 30); p.health = Math.min(100, p.health + 6);
    return 'Ate grilled fish  +30 hunger';
  }
  return null;
}

export function scoreOf(p, world) {
  return Math.round(p.gathered * 10 + p.fishCaught * 25 + p.wolvesEvaded * 40 + world.day * 150 + world.raftStage * 200);
}
export function gradeOf(score) {
  if (score >= 1400) return 'S';
  if (score >= 1000) return 'A';
  if (score >= 700) return 'B';
  if (score >= 400) return 'C';
  return 'D';
}
