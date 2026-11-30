// EMBERFALL ISLE — enemies.js
// One clear job: the wolf pack and the boar — readable AI states and hunts.
import { CONFIG, WOLF_NAMES } from './config.js';

export function createPack(seed = 1) {
  const wolves = WOLF_NAMES.map((name, i) => ({
    name, alpha: i === 0, x: 150 + i * 90, y: 130 + (i % 2) * 60,
    state: 'PROWLING', dist: 40, speed: CONFIG.wolfSpeed,
    lungeTimer: 0, scent: 0, evaded: false,
  }));
  return { wolves, boar: { name: 'Bramble the Boar', x: 1080, y: 220, state: 'GRAZING', charge: 0 } };
}

export function wolfStateLabel(w) { return w.state; }

// States: PROWLING (far, circling) -> SCENTED YOU (smells player, closing)
// -> CIRCLING (near, sizing up) -> LUNGING (attack run). Firelight repels.
export function updatePack(pack, player, world, dt, night) {
  const fireX = world.camp.x, fireY = world.camp.y;
  const fireOn = world.fireBuilt && world.fireLit;
  for (const w of pack.wolves) {
    const dPlayer = Math.hypot(player.x - w.x, player.y - w.y);
    const dFire = Math.hypot(fireX - w.x, fireY - w.y);
    w.dist = Math.round(dPlayer / 12); // metres, readable
    const inFirelight = fireOn && dFire < CONFIG.fireSafeRadius;
    if (inFirelight) {
      // Firelight is the only safe zone: wolves back off, player evades them.
      w.state = 'PROWLING';
      const away = Math.atan2(w.y - fireY, w.x - fireX);
      w.x += Math.cos(away) * 60 * dt; w.y += Math.sin(away) * 60 * dt;
      if (!w.evaded && dPlayer < 220) { w.evaded = true; player.wolvesEvaded += 1; }
      continue;
    }
    if (night) w.scent = Math.min(100, w.scent + 8 * dt);
    else w.scent = Math.max(0, w.scent - 12 * dt);
    if (w.state === 'PROWLING') {
      // Slow circle at the treeline.
      const ang = Math.atan2(w.y - 300, w.x - 640) + dt * 0.25;
      const tx = 640 + Math.cos(ang) * 480, ty = 300 + Math.sin(ang) * 230;
      w.x += (tx - w.x) * 0.4 * dt; w.y += (ty - w.y) * 0.4 * dt;
      if (w.scent > 45 || dPlayer < 260) w.state = 'SCENTED YOU';
    } else if (w.state === 'SCENTED YOU') {
      const ang = Math.atan2(player.y - w.y, player.x - w.x);
      w.x += Math.cos(ang) * w.speed * 0.8 * dt;
      w.y += Math.sin(ang) * w.speed * 0.8 * dt;
      if (dPlayer < 130) w.state = 'CIRCLING';
      else if (w.scent < 20 && dPlayer > 400) w.state = 'PROWLING';
    } else if (w.state === 'CIRCLING') {
      const ang = Math.atan2(player.y - w.y, player.x - w.x) + 1.4;
      w.x += Math.cos(ang) * w.speed * dt;
      w.y += Math.sin(ang) * w.speed * dt;
      w.lungeTimer += dt;
      if (w.lungeTimer > 2.2) { w.state = 'LUNGING'; w.lungeTimer = 0; }
    } else if (w.state === 'LUNGING') {
      const ang = Math.atan2(player.y - w.y, player.x - w.x);
      w.x += Math.cos(ang) * CONFIG.wolfLungeSpeed * dt;
      w.y += Math.sin(ang) * CONFIG.wolfLungeSpeed * dt;
      if (dPlayer < 26) {
        player.health = Math.max(0, player.health - 12);
        w.state = 'CIRCLING'; w.lungeTimer = 0;
        // Knock the wolf back after a bite so the player can react.
        w.x -= Math.cos(ang) * 60; w.y -= Math.sin(ang) * 60;
      } else if (dPlayer > 200) w.state = 'SCENTED YOU';
    }
    w.x = Math.max(40, Math.min(1240, w.x));
    w.y = Math.max(80, Math.min(680, w.y));
  }
  // Boar: grazes by day, charges if you get too close.
  const b = pack.boar;
  const dB = Math.hypot(player.x - b.x, player.y - b.y);
  if (dB < 90 && b.state !== 'CHARGING') { b.state = 'CHARGING'; b.charge = 0; }
  if (b.state === 'CHARGING') {
    const ang = Math.atan2(player.y - b.y, player.x - b.x);
    b.x += Math.cos(ang) * 260 * dt; b.y += Math.sin(ang) * 260 * dt;
    b.charge += dt;
    if (dB < 28) { player.health = Math.max(0, player.health - 8); b.state = 'GRAZING'; b.x -= Math.cos(ang) * 80; b.y -= Math.sin(ang) * 80; }
    else if (b.charge > 1.6) b.state = 'GRAZING';
  } else {
    b.x += Math.sin(Date.now() / 3000 + b.x) * 6 * dt;
  }
  return pack;
}

export function spearHit(pack, player) {
  // SPACE with a spear: poke the nearest wolf inside 70px, drive it off.
  let hit = null;
  for (const w of pack.wolves) {
    const d = Math.hypot(player.x - w.x, player.y - w.y);
    if (d < 80) { hit = w; break; }
  }
  if (!hit) return null;
  hit.state = 'PROWLING'; hit.scent = 0;
  const ang = Math.atan2(hit.y - player.y, hit.x - player.x);
  hit.x += Math.cos(ang) * 160; hit.y += Math.sin(ang) * 160;
  player.wolvesEvaded += 1;
  return hit;
}
