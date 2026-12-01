// Painting the garden: seasonal grass and fence, wooden beds whose
// soil darkens as it drinks, six crops at four recognisable stages, a
// gardener who visibly holds the current tool, bees, and the particle
// feedback that makes every click answer at once.

import { LAYOUT, SEASONS, bedRect, cropById } from './config.js';
import { isWilted, seasonOf, stageOf } from './state.js';

export function createFx() {
  return { particles: [], floaters: [], coinFlies: [], ambient: [] };
}

export function spawnPoof(fx, x, y, color = '#b08954', n = 10) {
  for (let i = 0; i < n; i++) {
    fx.particles.push({ x, y, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 70 - 10, life: 0.55, t: 0, r: 2 + Math.random() * 3, color, grav: 160 });
  }
}

export function spawnDroplets(fx, x, y) {
  for (let i = 0; i < 16; i++) {
    fx.particles.push({ x: x + (Math.random() - 0.5) * 10, y, vx: -30 - Math.random() * 40, vy: 40 + Math.random() * 50, life: 0.5, t: 0, r: 1.6 + Math.random() * 1.6, color: '#7fd4ff', grav: 320 });
  }
}

export function spawnBurst(fx, x, y, golden = false) {
  const colors = golden ? ['#ffd94d', '#ffb703', '#fff3b0'] : ['#7ec850', '#a8e063', '#4da34a'];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    fx.particles.push({ x, y, vx: Math.cos(a) * (40 + Math.random() * 60), vy: Math.sin(a) * (40 + Math.random() * 60) - 30, life: 0.7, t: 0, r: 2 + Math.random() * 2.5, color: colors[i % 3], grav: 120 });
  }
}

export function spawnCoinFly(fx, x, y, n = 5) {
  for (let i = 0; i < n; i++) {
    fx.coinFlies.push({ x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 12, t: -i * 0.07, dur: 0.75 });
  }
}

export function spawnFloater(fx, x, y, text, color = '#fff7e6') {
  fx.floaters.push({ x, y, text, color, t: 0, life: 1.5 });
}

export function updateFx(fx, dt) {
  for (const p of fx.particles) {
    p.t += dt;
    p.vy += p.grav * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  fx.particles = fx.particles.filter((p) => p.t < p.life);
  for (const f of fx.floaters) { f.t += dt; f.y -= 26 * dt; }
  fx.floaters = fx.floaters.filter((f) => f.t < f.life);
  for (const c of fx.coinFlies) c.t += dt;
  fx.coinFlies = fx.coinFlies.filter((c) => c.t < c.dur);
}

function lerpColor(a, b, t) {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const m = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Deterministic speckle positions so the grass texture is stable.
const SPECKLES = [];
{
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 220; i++) SPECKLES.push({ x: rnd(), y: rnd(), r: 1 + rnd() * 2.2 });
}

export function drawGardenBackdrop(ctx, state) {
  const g = LAYOUT.garden;
  const season = SEASONS[seasonOf(state)];
  const grad = ctx.createLinearGradient(g.x, g.y, g.x, g.y + g.h);
  grad.addColorStop(0, season.grass[0]);
  grad.addColorStop(1, season.grass[1]);
  ctx.fillStyle = grad;
  roundRect(ctx, g.x, g.y, g.w, g.h, 14);
  ctx.fill();
  ctx.save();
  roundRect(ctx, g.x, g.y, g.w, g.h, 14);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (const sp of SPECKLES) {
    ctx.beginPath();
    ctx.arc(g.x + sp.x * g.w, g.y + sp.y * g.h, sp.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dirt path along the bottom of the beds.
  ctx.fillStyle = 'rgba(160,116,72,0.55)';
  ctx.fillRect(g.x, g.y + g.h - 34, g.w, 34);
  ctx.fillStyle = 'rgba(120,84,48,0.5)';
  for (let i = 0; i < 26; i++) ctx.fillRect(g.x + 14 + i * 30, g.y + g.h - 26 + (i % 3) * 6, 12, 4);
  // Fence across the top.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(g.x + 8, g.y + 16, g.w - 16, 5);
  ctx.fillRect(g.x + 8, g.y + 27, g.w - 16, 5);
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = i % 2 ? '#96663a' : '#7d502c';
    ctx.fillRect(g.x + 12 + i * 35, g.y + 8, 9, 30);
  }
  drawCornerBush(ctx, g.x + 30, g.y + g.h - 52, season);
  drawCornerBush(ctx, g.x + g.w - 34, g.y + g.h - 52, season);
  ctx.restore();
  ctx.strokeStyle = '#5d4023';
  ctx.lineWidth = 3;
  roundRect(ctx, g.x, g.y, g.w, g.h, 14);
  ctx.stroke();
}

function drawCornerBush(ctx, x, y, season) {
  ctx.fillStyle = season.id === 'winter' ? '#b9d2e4' : '#3e7d3a';
  for (const [dx, dy, r] of [[0, 0, 17], [-14, 6, 12], [14, 6, 12], [0, -10, 12]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = season.accent;
  for (const [dx, dy] of [[-8, -4], [6, -8], [10, 4], [-12, 5], [0, 2]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWell(ctx, state, t) {
  const { x, y, r } = LAYOUT.well;
  ctx.fillStyle = '#9a8f85';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f655c';
  ctx.beginPath();
  ctx.arc(x, y, r - 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d7ea6';
  ctx.beginPath();
  ctx.arc(x, y, r - 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(x - 4 + Math.sin(t * 2) * 2, y - 3, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Little roof on two posts.
  ctx.strokeStyle = '#7d502c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - r + 2, y - 6);
  ctx.lineTo(x - r + 2, y - 26);
  ctx.moveTo(x + r - 2, y - 6);
  ctx.lineTo(x + r - 2, y - 26);
  ctx.stroke();
  ctx.fillStyle = '#b5542c';
  ctx.beginPath();
  ctx.moveTo(x - r - 4, y - 24);
  ctx.lineTo(x, y - 38);
  ctx.lineTo(x + r + 4, y - 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x, y + r + 14);
}

function drawLeaf(ctx, x, y, len, angle, color, droop = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + droop);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawSprout(ctx, cx, baseY, crop, droop) {
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + droop * 6, baseY - 12, cx + droop * 10, baseY - 20);
  ctx.stroke();
  drawLeaf(ctx, cx + droop * 10, baseY - 20, 13, -2.6, crop.leaf, droop * 0.5);
  drawLeaf(ctx, cx + droop * 10, baseY - 20, 13, -0.5, crop.leaf, droop * 0.5);
}

// One painter per crop: recognisable at every stage, fruit forward
// when ripe. cx/baseY is the soil line at the bed's centre.
export function drawCrop(ctx, crop, stage, cx, baseY, t, wilted = false) {
  const droop = wilted ? 0.55 : 0;
  const sway = Math.sin(t * 1.6 + cx * 0.05) * (wilted ? 0.4 : 1.6);
  if (stage === 0) {
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 2, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9a8';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) { drawSprout(ctx, cx, baseY, crop, droop); return; }

  const tall = crop.id === 'sunflower' ? 62 : crop.id === 'tomato' ? 48 : 34;
  const topY = baseY - tall + droop * 10;
  if (crop.id === 'tomato') {
    ctx.strokeStyle = '#7d502c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 10, baseY);
    ctx.lineTo(cx + 10, baseY - 52);
    ctx.moveTo(cx + 2, baseY - 40);
    ctx.lineTo(cx + 18, baseY - 40);
    ctx.stroke();
  }
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway + droop * 8, baseY - tall * 0.55, cx + sway * 1.4 + droop * 14, topY);
  ctx.stroke();
  const leafN = crop.id === 'pumpkin' || crop.id === 'moonmelon' ? 5 : 4;
  for (let i = 0; i < leafN; i++) {
    const ly = baseY - 8 - i * (tall / leafN);
    const side = i % 2 ? 1 : -1;
    drawLeaf(ctx, cx + sway * (i / leafN), ly, 15 - i, side > 0 ? -0.5 : Math.PI + 0.5, crop.leaf, droop * 0.6 * side);
  }
  if (stage === 2) {
    if (crop.id === 'sunflower') {
      ctx.fillStyle = '#7a9e3f';
      ctx.beginPath();
      ctx.arc(cx + sway * 1.4, topY - 2, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (crop.id === 'pumpkin' || crop.id === 'moonmelon') {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + 20, baseY - 6, 6, 0, Math.PI * 1.5);
      ctx.stroke();
    }
    return;
  }
  // Stage 3: the fruit, front and centre.
  const fx = cx + sway * 1.4 + droop * 14;
  if (crop.id === 'radish') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, baseY - 5, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - 3, baseY - 8, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 7, baseY - 9);
    ctx.lineTo(cx + 7, baseY - 9);
    ctx.lineTo(cx, baseY + 2);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'tomato') {
    for (const [dx, dy, r] of [[-8, -30, 6.5], [9, -38, 7.5], [0, -20, 6]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(cx + dx + sway, baseY + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx + dx + sway - 2, baseY + dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.05;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 11, topY - 4 + Math.sin(a) * 11, 6.5, 3.4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(fx, topY - 4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.arc(fx - 2, topY - 6, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx + 4, baseY - 9, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,80,10,0.7)';
    ctx.lineWidth = 1.6;
    for (const dx of [-8, -3, 2, 7]) {
      ctx.beginPath();
      ctx.ellipse(cx + 4 + dx * 0.4, baseY - 9, 4 + Math.abs(dx) * 0.5, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5a9e3f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 4, baseY - 19);
    ctx.quadraticCurveTo(cx + 8, baseY - 25, cx + 12, baseY - 23);
    ctx.stroke();
  } else if (crop.id === 'moonmelon') {
    ctx.save();
    ctx.shadowColor = 'rgba(180,230,255,0.9)';
    ctx.shadowBlur = 14 + Math.sin(t * 2.4) * 4;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx + 3, baseY - 10, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#bfe3f7';
    ctx.beginPath();
    ctx.arc(cx + 6, baseY - 12, 5, 0.4, Math.PI * 1.6);
    ctx.arc(cx + 9, baseY - 13, 4.2, Math.PI * 1.6, 0.4, true);
    ctx.fill();
  }
}

export function drawBed(ctx, state, bed, ui, t) {
  const r = bedRect(bed.col, bed.row);
  const hovered = ui.hoverBed === bed.row * 6 + bed.col;
  // Wooden frame.
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.fillStyle = '#744a29';
  ctx.fillRect(r.x, r.y + r.h - 9, r.w, 5);
  // Soil, darker as it drinks.
  const soil = lerpColor('#c19a63', '#5f4128', bed.moisture / 100);
  ctx.fillStyle = soil;
  roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 16, 6);
  ctx.fill();
  if (bed.fertility < 30) {
    ctx.fillStyle = 'rgba(210,190,150,0.35)';
    roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 16, 6);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60,40,20,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 12, r.y + 24 + i * 22);
    ctx.lineTo(r.x + r.w - 12, r.y + 24 + i * 22);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 26;
  if (bed.crop) {
    const crop = cropById(bed.crop);
    const scale = 1 + (bed.pop > 0 ? Math.sin(Math.min(1, bed.pop) * Math.PI) * 0.18 : 0);
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -baseY);
    drawCrop(ctx, crop, stageOf(bed), cx, baseY, t + bed.col * 0.7 + bed.row, isWilted(bed));
    ctx.restore();
    if (isWilted(bed)) {
      ctx.fillStyle = '#e8b13c';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THIRSTY', cx, r.y + 20);
    }
    if (stageOf(bed) >= 3) {
      ctx.strokeStyle = `rgba(255,201,26,${0.65 + Math.sin(t * 4) * 0.3})`;
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8);
      ctx.stroke();
    }
    if (bed.pollinated) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('★', r.x + r.w - 10, r.y + 22);
    }
    // Growth bar.
    const frac = Math.min(1, bed.growth / crop.growDays);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(r.x + 10, r.y + r.h - 17, r.w - 20, 5);
    ctx.fillStyle = '#7ec850';
    ctx.fillRect(r.x + 10, r.y + r.h - 17, (r.w - 20) * frac, 5);
  } else {
    ctx.fillStyle = 'rgba(255,247,230,0.5)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty', cx, baseY - 8);
  }
  // Moisture bar.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 10, r.y + r.h - 10, r.w - 20, 4);
  ctx.fillStyle = bed.moisture < 25 ? '#e8455a' : '#4db8e8';
  ctx.fillRect(r.x + 10, r.y + r.h - 10, (r.w - 20) * (bed.moisture / 100), 4);
  if (hovered) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
    ctx.stroke();
  }
}

// The gardener stands at the bed being worked, tool in hand: the
// watering can is unmistakable when the water tool is active.
export function drawGardener(ctx, x, y, tool, t, pouring) {
  const bob = Math.sin(t * 3) * 1.2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Boots and overalls.
  ctx.fillStyle = '#5d4023';
  ctx.fillRect(-9, -4, 7, 5);
  ctx.fillRect(3, -4, 7, 5);
  ctx.fillStyle = '#3f6d9e';
  ctx.fillRect(-8, -20, 6, 17);
  ctx.fillRect(2, -20, 6, 17);
  ctx.fillRect(-8, -26, 16, 8);
  // Shirt and arms.
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(-9, -38, 18, 13);
  ctx.fillRect(-13, -37, 5, 12);
  // Head and straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -44, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8cf7a';
  ctx.beginPath();
  ctx.ellipse(0, -49, 13, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-6, -55, 12, 6);
  // Right arm reaches to the tool.
  ctx.fillStyle = '#e8b13c';
  ctx.save();
  ctx.translate(8, -36);
  ctx.rotate(pouring ? -0.5 : 0.25);
  ctx.fillRect(0, -2, 12, 5);
  ctx.restore();
  if (tool === 'water') drawWateringCan(ctx, 20, -30, pouring, t);
  else if (tool === 'plant') drawSeedPouch(ctx, 20, -28);
  else if (tool === 'harvest') drawBasket(ctx, 20, -26);
  else drawCompostBucket(ctx, 20, -26);
  ctx.restore();
}

function drawWateringCan(ctx, x, y, pouring, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pouring ? -0.55 : 0);
  ctx.fillStyle = '#2a9d8f';
  roundRect(ctx, -7, -6, 15, 12, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.lineTo(-16, -7);
  ctx.lineTo(-15, -3);
  ctx.lineTo(-7, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1f7a6e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(1, -7, 6, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#7fd4ff';
  ctx.beginPath();
  ctx.arc(0, -4, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = 'rgba(127,212,255,0.85)';
    for (let i = 0; i < 5; i++) {
      const px = x - 18 - i * 3 + Math.sin(t * 22 + i) * 1.4;
      const py = y - 4 + i * 5 + ((t * 60 + i * 7) % 9);
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSeedPouch(ctx, x, y) {
  ctx.fillStyle = '#b5542c';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 4);
  ctx.quadraticCurveTo(x, y - 10, x + 6, y - 4);
  ctx.quadraticCurveTo(x + 8, y + 6, x, y + 8);
  ctx.quadraticCurveTo(x - 8, y + 6, x - 6, y - 4);
  ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  ctx.beginPath();
  ctx.arc(x - 2, y - 4, 2, 0, Math.PI * 2);
  ctx.arc(x + 3, y - 5, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawBasket(ctx, x, y) {
  ctx.fillStyle = '#a97c34';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 3);
  ctx.lineTo(x + 9, y - 3);
  ctx.lineTo(x + 6, y + 8);
  ctx.lineTo(x - 6, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d502c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 3, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath();
  ctx.arc(x - 3, y - 5, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f07f2e';
  ctx.beginPath();
  ctx.arc(x + 4, y - 5, 3.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawCompostBucket(ctx, x, y) {
  ctx.fillStyle = '#6f655c';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 5);
  ctx.lineTo(x + 8, y - 5);
  ctx.lineTo(x + 6, y + 8);
  ctx.lineTo(x - 6, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.ellipse(x, y - 5, 8, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  ctx.beginPath();
  ctx.arc(x - 3, y - 7, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBee(ctx, bee, t) {
  const x = bee.x;
  const y = bee.y + (bee.wobble || 0);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(x - 2, y - 5, 5, 2.6, -0.5 + Math.sin(t * 30) * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffc61a';
  ctx.beginPath();
  ctx.ellipse(x, y, 6, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2b1f';
  ctx.fillRect(x - 2.4, y - 4, 2, 8);
  ctx.fillRect(x + 1.4, y - 4, 2, 8);
}

export function drawFx(ctx, fx) {
  for (const p of fx.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const c of fx.coinFlies) {
    if (c.t < 0) continue;
    const k = c.t / c.dur;
    const x = c.x + (560 - c.x) * k;
    const y = c.y + (32 - c.y) * k - Math.sin(k * Math.PI) * 60;
    ctx.fillStyle = '#f4b942';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9930d';
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  for (const f of fx.floaters) {
    ctx.globalAlpha = Math.min(1, (f.life - f.t) / 0.4);
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(40,26,12,0.8)';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// Seasonal air: petals, fireflies, leaves or snow drifting over the beds.
export function drawAmbient(ctx, state, t) {
  const g = LAYOUT.garden;
  const seasonIdx = seasonOf(state);
  ctx.save();
  roundRect(ctx, g.x, g.y, g.w, g.h, 14);
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const speed = seasonIdx === 3 ? 14 : 9;
    const x = g.x + ((i * 173 + t * (6 + (i % 5))) % g.w);
    const y = g.y + ((i * 97 + t * speed * (1 + (i % 3) * 0.3)) % g.h);
    if (seasonIdx === 0) {
      ctx.fillStyle = 'rgba(255,158,203,0.75)';
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 2.4, t + i, 0, Math.PI * 2);
      ctx.fill();
    } else if (seasonIdx === 1) {
      ctx.fillStyle = `rgba(255,240,150,${0.35 + 0.3 * Math.sin(t * 2 + i)})`;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (seasonIdx === 2) {
      ctx.fillStyle = i % 2 ? 'rgba(224,123,57,0.8)' : 'rgba(201,160,78,0.8)';
      ctx.beginPath();
      ctx.ellipse(x, y, 4.4, 2.6, t * 1.4 + i, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(140,200,240,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const x = g.x + ((i * 131 + t * 260) % g.w);
      const y = g.y + ((i * 89 + t * 420) % g.h);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 13);
    }
    ctx.stroke();
  }
  ctx.restore();
}
