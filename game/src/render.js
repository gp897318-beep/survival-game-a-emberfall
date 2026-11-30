// EMBERFALL ISLE — render.js
// One clear job: draw the island, Mara, the wolves, and every HUD panel.
import { CONFIG, RECIPES, OBJECTIVES } from './config.js';
import { isNight, dayFractionLabel, clockLabel } from './world.js';
import { costText, raftPercent } from './crafting.js';
import { scoreOf, gradeOf } from './player.js';

const W = CONFIG.width, H = CONFIG.height;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(12,18,26,${alpha})`;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#f5c04e'; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, s, x, y, size, color, align = 'left', bold = true) {
  ctx.font = `${bold ? '700' : '400'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'top';
  ctx.fillText(s, x, y);
}
function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = color; if (frac > 0) { rr(ctx, x, y, Math.max(6, w * frac), h, 5); ctx.fill(); }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; rr(ctx, x, y, w, h, 5); ctx.stroke();
  text(ctx, `${label} ${value}`, x + 6, y + 2, 13, '#fff');
}

export function drawGame(ctx, s) {
  const { world, player, pack } = s;
  const night = isNight(world);
  const t = world.time;
  // --- sea + sky tint ---
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  if (night) { sea.addColorStop(0, '#0a1a3a'); sea.addColorStop(1, '#061026'); }
  else if (t > 0.45) { sea.addColorStop(0, '#ff9a5c'); sea.addColorStop(1, '#2e7fa8'); }
  else { sea.addColorStop(0, '#7fd4e8'); sea.addColorStop(1, '#1f7fa8'); }
  ctx.fillStyle = sea; ctx.fillRect(0, 0, W, H);
  // --- island ---
  ctx.fillStyle = night ? '#8a6f4d' : '#e8c98a';
  ctx.beginPath(); ctx.ellipse(640, 390, 600, 310, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = night ? '#2c4a2a' : '#5da24a';
  ctx.beginPath(); ctx.ellipse(640, 380, 545, 268, 0, 0, Math.PI * 2); ctx.fill();
  // jungle patches
  ctx.fillStyle = night ? '#24401f' : '#4c8a3e';
  for (const [x, y, r] of [[220, 200, 90], [1040, 190, 100], [300, 480, 80], [980, 500, 85]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // shore foam
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 390, 600, 310, 0, 0.3, 1.2); ctx.stroke();
  // --- fish spots ---
  for (const f of world.fishSpots) {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(f.x, f.y, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
    text(ctx, `🎣 FISHING ${f.fish} left`, f.x - 40, f.y - 26, 12, '#eaf6ff');
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath(); ctx.ellipse(f.x - 8, f.y, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  // --- rocks / bushes / palms ---
  for (const r of world.rocks) {
    if (r.taken) continue;
    ctx.fillStyle = '#8d8d96'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b9b9c2'; ctx.beginPath(); ctx.ellipse(r.x - 5, r.y - 5, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'STONE', r.x - 20, r.y + 16, 11, '#fff');
  }
  for (const b of world.bushes) {
    if (b.berries <= 0) continue;
    ctx.fillStyle = '#2f6b2a'; ctx.beginPath(); ctx.arc(b.x, b.y, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e33e5f';
    for (let i = 0; i < b.berries; i++) { ctx.beginPath(); ctx.arc(b.x - 10 + i * 10, b.y - 4, 4, 0, Math.PI * 2); ctx.fill(); }
    text(ctx, 'BERRIES', b.x - 24, b.y + 18, 11, '#fff');
  }
  for (const tr of world.trees) {
    if (tr.chopped) {
      ctx.fillStyle = '#7a5230'; ctx.fillRect(tr.x - 4, tr.y - 2, 8, 8);
      text(ctx, 'STUMP', tr.x - 18, tr.y + 10, 11, '#fff');
      continue;
    }
    const sway = Math.sin(Date.now() / 900 + tr.sway) * 4;
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(tr.x, tr.y); ctx.lineTo(tr.x + sway, tr.y - 52); ctx.stroke();
    ctx.fillStyle = night ? '#2a5a24' : '#3f9a3a';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.55;
      ctx.beginPath(); ctx.ellipse(tr.x + sway + Math.cos(a) * 26, tr.y - 52 + Math.sin(a) * 14, 24, 8, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.arc(tr.x + sway, tr.y - 30, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'PALM', tr.x - 16, tr.y + 6, 11, '#fff');
  }
  // --- camp: shelter, campfire, raft ---
  const cx = world.camp.x, cy = world.camp.y;
  if (world.shelterBuilt) {
    ctx.fillStyle = '#a4713d';
    ctx.beginPath(); ctx.moveTo(cx - 95, cy + 30); ctx.lineTo(cx - 55, cy - 38); ctx.lineTo(cx - 15, cy + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7c9a4a';
    ctx.beginPath(); ctx.moveTo(cx - 95, cy + 30); ctx.lineTo(cx - 55, cy - 38); ctx.lineTo(cx - 40, cy + 30); ctx.closePath(); ctx.fill();
    text(ctx, 'PALM SHELTER ✓', cx - 105, cy + 36, 13, '#fff');
  }
  if (world.raftStage > 0) {
    const rx = cx - 190, ry = cy + 55;
    ctx.fillStyle = '#8a5a2a';
    for (let i = 0; i < 3; i++) ctx.fillRect(rx - 55, ry + i * 14, 110, 11);
    if (world.raftStage >= 2) { ctx.fillStyle = '#d8c49a'; ctx.fillRect(rx - 8, ry - 52, 6, 56); ctx.beginPath(); ctx.moveTo(rx - 2, ry - 52); ctx.lineTo(rx + 42, ry - 26); ctx.lineTo(rx - 2, ry - 26); ctx.closePath(); ctx.fill(); }
    if (world.raftStage >= 3) { ctx.fillStyle = '#f5c04e'; text(ctx, '★ RAFT READY — press R to SAIL!', rx - 95, ry - 78, 14, '#ffe08a'); }
    text(ctx, `RAFT ${world.raftStage}/3 — ${raftPercent(world)}%`, rx - 55, ry + 48, 13, '#fff');
  } else {
    text(ctx, 'RAFT SITE — gather 12 wood + 8 fibre + 4 stone', cx - 190, cy + 60, 12, '#ffe9b0');
  }
  if (world.fireBuilt) {
    ctx.fillStyle = '#666';
    ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
    const fl = 14 + Math.sin(Date.now() / 120) * 4;
    ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(cx, cy - 34 - fl); ctx.quadraticCurveTo(cx + 14, cy - 8, cx, cy + 4); ctx.quadraticCurveTo(cx - 14, cy - 8, cx, cy - 34 - fl); ctx.fill();
    ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.moveTo(cx, cy - 20); ctx.quadraticCurveTo(cx + 8, cy - 4, cx, cy + 4); ctx.quadraticCurveTo(cx - 8, cy - 4, cx, cy - 20); ctx.fill();
    text(ctx, 'CAMPFIRE — SAFE LIGHT', cx - 72, cy + 22, 12, '#ffe08a');
    // firelight radius
    ctx.strokeStyle = 'rgba(255,180,60,0.7)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, CONFIG.fireSafeRadius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  } else {
    text(ctx, 'CAMPFIRE SITE — craft one before night!', cx - 90, cy + 8, 12, '#ffe9b0');
  }
  // --- boar ---
  const b = pack.boar;
  ctx.fillStyle = '#6b4a2f'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2f'; ctx.beginPath(); ctx.arc(b.x + 20, b.y - 4, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(b.x + 26, b.y - 6, 8, 3);
  text(ctx, `🐗 ${b.name} — ${b.state}`, b.x - 55, b.y - 30, 12, '#fff');
  // --- wolves ---
  for (const w of pack.wolves) {
    const scale = w.alpha ? 1.25 : 1;
    ctx.fillStyle = w.alpha ? '#3a3f4a' : '#5a5f6a';
    ctx.beginPath(); ctx.ellipse(w.x, w.y, 26 * scale, 13 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w.x + 22 * scale, w.y - 6, 10 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath(); ctx.moveTo(w.x + 16, w.y - 14); ctx.lineTo(w.x + 20, w.y - 26); ctx.lineTo(w.x + 24, w.y - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = w.state === 'LUNGING' ? '#ff2e2e' : '#ffb02e';
    ctx.beginPath(); ctx.arc(w.x + 25 * scale, w.y - 8, 2.5, 0, Math.PI * 2); ctx.fill();
    const label = `${w.name} · ${w.state} · ${w.dist} m`;
    const lw = ctx.measureText(label).width;
    // Keep the label clear of the top banner and the right panel: clamp it
    // into the open middle, and put it below the wolf when it is high up.
    const lx = Math.max(240, Math.min(1040 - lw, w.x - lw / 2));
    const ly = w.y < 230 ? w.y + 22 : w.y - 52;
    ctx.fillStyle = 'rgba(10,10,14,0.75)'; rr(ctx, lx - 4, ly - 3, lw + 8, 20, 5); ctx.fill();
    text(ctx, label, lx, ly, 13, w.state === 'LUNGING' ? '#ff6b6b' : '#ffd23e');
  }
  // --- Mara ---
  const p = player;
  ctx.save(); ctx.translate(p.x, p.y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 14, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e6fb0'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); // tunic
  ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(0, -20, 11, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#5a2d12'; ctx.beginPath(); ctx.arc(0, -24, 11, Math.PI, Math.PI * 2); ctx.fill(); // hair
  ctx.fillStyle = '#2e6fb0'; ctx.fillRect(-14, -8, 28, 6);
  if (p.hasAxe || p.swing > 0) {
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12 * p.facing, -6); ctx.lineTo(26 * p.facing, -22 - (p.swing > 0 ? 14 : 0)); ctx.stroke();
    ctx.fillStyle = '#c9c9d2'; ctx.fillRect(22 * p.facing - 4, -30 - (p.swing > 0 ? 14 : 0), 12, 8);
  }
  if (p.hasSpear) {
    ctx.strokeStyle = '#a4713d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14 * p.facing, 4); ctx.lineTo(-30 * p.facing, -18); ctx.stroke();
  }
  ctx.restore();
  text(ctx, 'MARA', p.x - 18, p.y - 44, 13, '#fff');
  // pickup floats
  ctx.textAlign = 'center';
  for (const f of s.floats || []) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y - (1 - f.life) * 30, 16, '#ffe08a', 'center');
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left';
  // --- night darkness + firelight ---
  if (night) {
    ctx.fillStyle = 'rgba(6,12,40,0.55)'; ctx.fillRect(0, 0, W, H);
    if (world.fireBuilt) {
      const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, CONFIG.fireSafeRadius + 60);
      g.addColorStop(0, 'rgba(255,170,60,0.5)'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, CONFIG.fireSafeRadius + 60, 0, Math.PI * 2); ctx.fill();
    }
    const tg = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 90);
    tg.addColorStop(0, 'rgba(255,220,140,0.35)'); tg.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(p.x, p.y, 90, 0, Math.PI * 2); ctx.fill();
  }
  drawHUD(ctx, s);
  if (s.mode === 'title') drawTitle(ctx, s);
  if (s.mode === 'pause') { panel(ctx, 440, 280, 400, 140); text(ctx, '⏸ PAUSED', 560, 300, 30, '#fff', 'left'); text(ctx, 'Press P to resume · R to restart', 480, 350, 16, '#ffe08a'); }
  if (s.mode === 'win') drawWin(ctx, s);
  if (s.mode === 'over') drawGameOver(ctx, s);
  if (s.craftOpen && (s.mode === 'play' || s.mode === 'pause')) drawCraftPanel(ctx, s);
}

function drawHUD(ctx, s) {
  const { world, player, pack } = s;
  const night = isNight(world);
  const score = scoreOf(player, world);
  // top bar
  panel(ctx, 8, 8, 1264, 52, 0.85);
  text(ctx, '🔥 EMBERFALL ISLE', 20, 18, 22, '#ffd23e');
  text(ctx, `DAY ${world.day}  ·  ${dayFractionLabel(world)}  ·  🕐 ${clockLabel(world)}`, 300, 22, 17, '#fff');
  text(ctx, night ? '🌙 NIGHT — wolves hunt!' : '☀️ DAY — gather now', 640, 22, 15, night ? '#9db8ff' : '#ffe08a');
  text(ctx, `OBJECTIVE: ${s.objective}`, 860, 14, 13, '#fff');
  text(ctx, `SCORE ${score}  ·  GRADE ${gradeOf(score)}`, 860, 34, 14, '#ffd23e');
  // left objectives
  panel(ctx, 8, 70, 218, 218, 0.8);
  text(ctx, '✓ OBJECTIVES', 20, 80, 15, '#ffd23e');
  const done = objectiveDone(s);
  OBJECTIVES.forEach((o, i) => {
    text(ctx, `${done[i] ? '☑' : '☐'} ${o}`, 20, 106 + i * 24, 13, done[i] ? '#8aff9a' : '#fff');
  });
  // right enemy intel
  panel(ctx, 1054, 70, 218, 218, 0.8);
  text(ctx, '🐺 ENEMY INTEL', 1066, 80, 15, '#ff9a5c');
  const alpha = pack.wolves[0];
  text(ctx, `★ ASHFANG (alpha)`, 1066, 106, 14, '#ffd23e');
  text(ctx, `State: ${alpha.state}`, 1066, 128, 13, '#fff');
  text(ctx, `Distance: ${alpha.dist} m`, 1066, 148, 13, '#fff');
  text(ctx, alpha.state === 'LUNGING' ? 'NEXT: lunges at you!' : alpha.state === 'CIRCLING' ? 'NEXT: will lunge soon!' : alpha.state === 'SCENTED YOU' ? 'NEXT: closing in!' : 'NEXT: circling treeline', 1066, 168, 12, '#ffb02e');
  text(ctx, `Pack: ${pack.wolves.length} wolves`, 1066, 190, 13, '#fff');
  text(ctx, `Boar: ${pack.boar.name}`, 1066, 210, 13, '#fff');
  text(ctx, pack.boar.state === 'CHARGING' ? 'Boar CHARGING!' : 'Boar grazing — keep away', 1066, 230, 12, '#ffb02e');
  text(ctx, world.fireBuilt ? '🔥 Firelight = SAFE' : '⚠ No fire yet!', 1066, 254, 13, world.fireBuilt ? '#8aff9a' : '#ff6b6b');
  // moment banner
  if (s.moment) {
    ctx.fillStyle = 'rgba(10,10,14,0.78)'; rr(ctx, 340, 76, 600, 46, 10); ctx.fill();
    ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 2; rr(ctx, 340, 76, 600, 46, 10); ctx.stroke();
    text(ctx, s.moment, 640, 86, 26, '#ff8a5c', 'center');
  }
  // speech bubble from Mara — centred above her, clear of the campfire
  if (s.bubble) {
    ctx.fillStyle = '#fff'; rr(ctx, player.x - 105, player.y - 112, 210, 44, 10); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = '700 13px Trebuchet MS, Verdana, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    wrapText(ctx, s.bubble, player.x - 97, player.y - 106, 194, 16);
    ctx.textAlign = 'left';
  }
  // message line
  if (s.message) {
    text(ctx, s.message, 640, 622, 15, '#ffe08a', 'center');
  }
  // bottom bar: meters + hotbar + controls
  panel(ctx, 8, 660, 1264, 52, 0.85);
  bar(ctx, 20, 672, 170, 20, player.health / 100, '#e33e4f', '❤ HP', Math.round(player.health));
  bar(ctx, 200, 672, 150, 20, player.hunger / 100, '#ff9a3c', '🍖 HUNGER', Math.round(player.hunger));
  bar(ctx, 360, 672, 130, 20, player.thirst / 100, '#3fa8ff', '💧 THIRST', Math.round(player.thirst));
  bar(ctx, 500, 672, 130, 20, player.stamina / 100, '#8aff9a', '⚡ STAMINA', Math.round(player.stamina));
  // hotbar
  const items = [['🌲 WOOD', player.inv.wood], ['🪨 STONE', player.inv.stone], ['🌿 FIBRE', player.inv.fibre], ['🫐 BERRIES', player.inv.berries], ['🐟 FISH', player.inv.fish], ['🔦 TORCH', player.inv.torch]];
  items.forEach(([label, n], i) => {
    const x = 650 + i * 92;
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(ctx, x, 668, 86, 34, 6); ctx.fill();
    ctx.strokeStyle = '#f5c04e'; ctx.lineWidth = 1; rr(ctx, x, 668, 86, 34, 6); ctx.stroke();
    text(ctx, label, x + 5, 672, 11, '#fff');
    text(ctx, `x${n}`, x + 5, 686, 13, '#ffd23e');
  });
  text(ctx, 'WASD move · E gather/fish · C craft · SPACE poke · 1 eat berries · 2 eat fish · P pause', 20, 696, 11, '#cfe0ff', 'left', false);
}

function objectiveDone(s) {
  const { world, player } = s;
  return [
    player.gathered >= 4,
    !!player.hasAxe,
    world.fireBuilt,
    world.shelterBuilt,
    !!player.hasSpear,
    world.raftStage >= 1,
    world.raftStage >= 3,
  ];
}
function wrapText(ctx, str, x, y, maxW, lh) {
  const words = str.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}

function drawCraftPanel(ctx, s) {
  const { player, world } = s;
  panel(ctx, 380, 130, 520, 430, 0.94);
  text(ctx, '🛠 CRAFTING — Emberfall Workbench', 400, 142, 20, '#ffd23e');
  text(ctx, 'Gather → craft → survive the night → build the raft', 400, 170, 13, '#fff', 'left', false);
  RECIPES.forEach((r, i) => {
    const y = 198 + i * 56;
    const afford = r.id === 'raft' ? true : true;
    ctx.fillStyle = s.selectedRecipe === i ? 'rgba(245,192,78,0.25)' : 'rgba(255,255,255,0.07)';
    rr(ctx, 396, y, 488, 50, 8); ctx.fill();
    ctx.strokeStyle = s.selectedRecipe === i ? '#ffd23e' : '#888'; ctx.lineWidth = 1.5; rr(ctx, 396, y, 488, 50, 8); ctx.stroke();
    const owned = r.id === 'axe' ? player.hasAxe : r.id === 'spear' ? player.hasSpear : r.id === 'campfire' ? world.fireBuilt : r.id === 'shelter' ? world.shelterBuilt : false;
    text(ctx, `${i + 1}. ${r.name}${owned ? ' ✓' : ''}${r.id === 'raft' ? `  — ${world.raftStage}/3 built` : ''}`, 408, y + 6, 15, '#fff');
    text(ctx, `Cost: ${costText(r.cost)}   ·   ${r.desc}`, 408, y + 28, 12, '#cfe0ff', 'left', false);
  });
  text(ctx, '↑↓ choose · ENTER craft · C / Esc close', 400, 540, 13, '#ffe08a');
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(8,12,24,0.55)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'EMBERFALL ISLE', 640, 180, 64, '#ffd23e', 'center');
  text(ctx, 'A castaway survival game — gather by day, survive the wolves by night, sail home.', 640, 260, 18, '#fff', 'center', false);
  text(ctx, 'Mara washed up on Emberfall Isle. Ashfang\'s pack hunts by scent after dark.', 640, 292, 16, '#ffe08a', 'center', false);
  text(ctx, 'Build a campfire, a shelter, and a RAFT — then sail off the isle!', 640, 318, 16, '#fff', 'center', false);
  ctx.fillStyle = '#ffd23e'; rr(ctx, 490, 360, 300, 52, 10); ctx.fill();
  text(ctx, '▶  PRESS ENTER TO PLAY', 640, 374, 20, '#222', 'center');
  text(ctx, 'WASD move · E gather · C craft · SPACE fight · Shift sprint', 640, 440, 15, '#cfe0ff', 'center', false);
}
function drawWin(ctx, s) {
  const { player, world } = s;
  const score = scoreOf(player, world);
  ctx.fillStyle = 'rgba(8,20,12,0.72)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 110, 600, 480, 0.96);
  text(ctx, '⛵ SAILED OFF EMBERFALL ISLE!', 640, 130, 30, '#ffd23e', 'center');
  text(ctx, 'Mara escaped! The raft holds. Ashfang howls behind her.', 640, 176, 16, '#fff', 'center', false);
  text(ctx, `DAYS SURVIVED: ${world.day}`, 420, 220, 18, '#fff');
  text(ctx, `RESOURCES GATHERED: ${player.gathered}`, 420, 250, 18, '#fff');
  text(ctx, `FISH CAUGHT: ${player.fishCaught}`, 420, 280, 18, '#fff');
  text(ctx, `WOLVES EVADED: ${player.wolvesEvaded}`, 420, 310, 18, '#fff');
  text(ctx, `RAFT: 3/3 — 100%`, 420, 340, 18, '#fff');
  text(ctx, `FINAL SCORE: ${score}`, 420, 380, 20, '#ffd23e');
  text(ctx, `GRADE: ${gradeOf(score)}`, 420, 412, 24, '#8aff9a');
  text(ctx, 'NEXT RUN PERK: +1 Torch to start · Wolf scent −20%', 420, 452, 14, '#cfe0ff', 'left', false);
  text(ctx, 'Press R to play again', 640, 520, 16, '#ffe08a', 'center');
}
function drawGameOver(ctx, s) {
  ctx.fillStyle = 'rgba(20,4,4,0.72)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 160, 600, 360, 0.96);
  text(ctx, '💀 LOST ON EMBERFALL ISLE', 640, 180, 30, '#ff6b6b', 'center');
  text(ctx, s.deathReason || 'Mara did not survive the isle.', 640, 230, 17, '#fff', 'center', false);
  text(ctx, `Days survived: ${s.world.day}  ·  Score: ${scoreOf(s.player, s.world)}`, 640, 270, 17, '#ffe08a', 'center');
  text(ctx, 'Tip: build a campfire before night — its light keeps the pack away.', 640, 310, 15, '#cfe0ff', 'center', false);
  text(ctx, 'Press R to try again', 640, 360, 16, '#fff', 'center');
}
