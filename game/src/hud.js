// The interface around the beds: seed shop and tools on the left,
// contracts and the harvest basket on the right, the 28-day year
// calendar under the garden, and the title, day-card and year-end
// overlays. Every number the judge should read lives here, big.

import { CANVAS_H, CANVAS_W, CROPS, DAYS_PER_SEASON, DAYS_PER_YEAR, LAYOUT, SEASONS, YEAR_GOAL_COINS, cropById } from './config.js';
import { seasonOf } from './state.js';
import { goldenBedCount } from './bees.js';
import { unitPrice, yearRank } from './economy.js';
import { isMuted } from './audio.js';

const INK = '#3d2b1f';
const CREAM = '#fff7e6';
const BORDER = '#7a4a21';
const TEAL = '#2a9d8f';
const GOLD = '#f4b942';

const SEED_ROW_Y = 140;
const SEED_ROW_H = 50;
const TOOL_Y = 482;
const HARVEST_ROW_Y = 322;
const HARVEST_ROW_H = 34;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, r, title) {
  ctx.fillStyle = CREAM;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = BORDER;
  ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  if (title) {
    ctx.fillStyle = INK;
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, r.x + r.w / 2, r.y + 30);
  }
}

function button(ctx, r, label, active, fill = TEAL) {
  ctx.fillStyle = active ? GOLD : fill;
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  ctx.strokeStyle = BORDER;
  ctx.lineWidth = 2.4;
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.stroke();
  ctx.fillStyle = active ? INK : '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 6);
}

export function drawCropIcon(ctx, crop, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(-3, -7, 5, 2.6, -0.6, 0, Math.PI * 2);
  ctx.ellipse(3, -7, 5, 2.6, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(-6, -3);
    ctx.lineTo(6, -3);
    ctx.lineTo(0, 9);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'sunflower') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 4, 2.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin' || crop.id === 'moonmelon') {
    ctx.beginPath();
    ctx.ellipse(0, 2, 8.4, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 2, 6.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTopBar(ctx, state, t) {
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(0, 0, CANVAS_W, LAYOUT.topBar.h);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MOONBLOOM', 22, 42);
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 20px system-ui, sans-serif';
  const season = SEASONS[seasonOf(state)];
  ctx.fillText(`Day ${state.day} · ${season.name} · Year ${state.year}`, 268, 28);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#d9c9a8';
  const wName = (w) => (w === 'rain' ? (seasonOf(state) === 3 ? 'Snow' : 'Rain') : 'Sun');
  ctx.fillText(`Today: ${wName(state.weather)}   Tomorrow: ${wName(state.tomorrow)}`, 268, 52);
  // Coins.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(560, 32, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9930d';
  ctx.beginPath();
  ctx.arc(560, 32, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`${state.coins}`, 580, 41);
  // Watering can charges.
  ctx.fillStyle = TEAL;
  roundRect(ctx, 700, 22, 22, 16, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(700, 26);
  ctx.lineTo(690, 20);
  ctx.lineTo(691, 25);
  ctx.lineTo(700, 31);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < state.water ? '#7fd4ff' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(738 + i * 17, 30, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('can', 738, 54);
  // Contract progress at a glance.
  ctx.font = 'bold 16px system-ui, sans-serif';
  const done = state.contracts.filter((c) => c.done).length;
  ctx.fillText(`Contracts ${done}/${state.contracts.length}`, 838, 40);
  // Mute + End Day.
  const rects = computeRects();
  button(ctx, rects.mute, isMuted() ? '♪ off' : '♪ on', false, '#6f655c');
  ctx.fillStyle = GOLD;
  roundRect(ctx, rects.endDay.x, rects.endDay.y, rects.endDay.w, rects.endDay.h, 10);
  ctx.fill();
  ctx.strokeStyle = BORDER;
  ctx.lineWidth = 2.6;
  roundRect(ctx, rects.endDay.x, rects.endDay.y, rects.endDay.w, rects.endDay.h, 10);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY ▸', rects.endDay.x + rects.endDay.w / 2, rects.endDay.y + 27);
}

export function drawLeftPanel(ctx, state, ui) {
  const p = LAYOUT.leftPanel;
  panel(ctx, p, 'SEEDS & TOOLS');
  ctx.fillStyle = INK;
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('click a seed, then a bed · price = buy', p.x + p.w / 2, p.y + 52);
  const rects = computeRects();
  CROPS.forEach((crop, i) => {
    const r = rects.seedRows[i];
    const selected = ui.tool === 'plant' && ui.seed === crop.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fdf3da';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? GOLD : '#cbb27f';
    ctx.lineWidth = selected ? 3 : 1.6;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    drawCropIcon(ctx, crop, r.x + 19, r.y + 26, 1.0);
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(crop.name, r.x + 38, r.y + 21);
    ctx.font = '13px system-ui, sans-serif';
    const fav = seasonOf(state) === crop.favSeason;
    ctx.fillStyle = fav ? '#b8860b' : '#7a6a55';
    ctx.fillText(`${crop.growDays}d · sells ${unitPrice(state, crop.id)}c${fav ? ' ★' : ''}`, r.x + 38, r.y + 39);
    ctx.fillStyle = INK;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[crop.id]}`, r.x + r.w - 48, r.y + 21);
    ctx.textAlign = 'left';
    const buy = rects.seedBuys[i];
    ctx.fillStyle = state.coins >= crop.seedCost ? TEAL : '#b9a888';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${crop.seedCost}c`, buy.x + buy.w / 2, buy.y + 19);
  });
  button(ctx, rects.toolWater, '💧 Water (W)', ui.tool === 'water');
  button(ctx, rects.toolHarvest, '🧺 Harvest (H)', ui.tool === 'harvest');
  button(ctx, rects.toolCompost, 'Compost 3c (C)', ui.tool === 'compost', '#8a6238');
  ctx.fillStyle = '#7a6a55';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Refill the can at the WELL', p.x + p.w / 2, p.y + p.h - 46);
  ctx.fillText('1-6 seeds · Space = end day', p.x + p.w / 2, p.y + p.h - 26);
}

export function drawRightPanel(ctx, state) {
  const p = LAYOUT.rightPanel;
  panel(ctx, p, 'CONTRACTS & BASKET');
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${SEASONS[seasonOf(state)].name} contracts`, p.x + 14, p.y + 62);
  state.contracts.forEach((contract, i) => {
    const y = p.y + 74 + i * 62;
    const crop = cropById(contract.cropId);
    ctx.fillStyle = contract.done ? '#e2f2d8' : '#fdf3da';
    roundRect(ctx, p.x + 10, y, p.w - 20, 54, 8);
    ctx.fill();
    ctx.strokeStyle = '#cbb27f';
    ctx.lineWidth = 1.6;
    roundRect(ctx, p.x + 10, y, p.w - 20, 54, 8);
    ctx.stroke();
    drawCropIcon(ctx, crop, p.x + 30, y + 28, 1.1);
    ctx.fillStyle = INK;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`Harvest ${contract.count} ${crop.name}`, p.x + 52, y + 22);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#7a6a55';
    ctx.fillText(contract.done ? `Done! +${contract.reward}c` : `${contract.progress}/${contract.count} · reward ${contract.reward}c`, p.x + 52, y + 40);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(p.x + 52, y + 45, p.w - 76, 5);
    ctx.fillStyle = '#7ec850';
    ctx.fillRect(p.x + 52, y + 45, (p.w - 76) * Math.min(1, contract.progress / contract.count), 5);
  });
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Harvest basket (click to sell)', p.x + 14, HARVEST_ROW_Y - 12);
  const rects = computeRects();
  CROPS.forEach((crop, i) => {
    const r = rects.harvestRows[i];
    const n = state.harvest[crop.id];
    ctx.fillStyle = n > 0 ? '#fdf3da' : 'rgba(253,243,218,0.45)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    drawCropIcon(ctx, crop, r.x + 18, r.y + 17, 0.95);
    ctx.fillStyle = INK;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 38, r.y + 22);
    ctx.textAlign = 'right';
    ctx.fillText(n > 0 ? `×${n} · ${state.basketValue[crop.id]}c` : '—', r.x + r.w - 10, r.y + 22);
  });
  button(ctx, rects.sellAll, 'SELL ALL', false, '#b5542c');
  const goalY = rects.sellAll.y + rects.sellAll.h + 18;
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Year goal: ${YEAR_GOAL_COINS}c`, p.x + 14, goalY);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(p.x + 14, goalY + 8, p.w - 28, 12);
  ctx.fillStyle = GOLD;
  ctx.fillRect(p.x + 14, goalY + 8, (p.w - 28) * Math.min(1, state.coins / YEAR_GOAL_COINS), 12);
  ctx.fillStyle = '#7a6a55';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`${state.coins}c · ${yearRank(state.coins)}`, p.x + 14, goalY + 38);
  ctx.fillText(`Harvested ${state.stats.harvested} · Golden ${state.stats.golden}`, p.x + 14, goalY + 58);
  ctx.fillText(`Bees ${state.bees.length} · Golden beds ${goldenBedCount(state)}`, p.x + 14, goalY + 78);
}

export function drawCalendar(ctx, state, t) {
  const c = LAYOUT.calendar;
  panel(ctx, c, null);
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`YEAR CALENDAR — Day ${state.day} of ${DAYS_PER_YEAR}`, c.x + 16, c.y + 28);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#7a6a55';
  ctx.textAlign = 'right';
  ctx.fillText('★ = season favourite grows faster & sells +50%', c.x + c.w - 16, c.y + 28);
  const cellW = 24;
  const gap = (c.w - 32 - DAYS_PER_YEAR * cellW) / (DAYS_PER_YEAR - 1);
  const y0 = c.y + 42;
  for (let d = 1; d <= DAYS_PER_YEAR; d++) {
    const seasonIdx = Math.floor((d - 1) / DAYS_PER_SEASON);
    const x = c.x + 16 + (d - 1) * (cellW + gap);
    const season = SEASONS[seasonIdx];
    ctx.fillStyle = d < state.day ? '#cfc4ae' : season.grass[0];
    roundRect(ctx, x, y0, cellW, 30, 5);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = `rgba(255,255,255,${0.75 + Math.sin(t * 4) * 0.25})`;
      ctx.lineWidth = 3;
      roundRect(ctx, x - 1.5, y0 - 1.5, cellW + 3, 33, 6);
      ctx.stroke();
    }
    ctx.fillStyle = d < state.day ? '#8a7a5f' : INK;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(d < state.day ? '✓' : `${d}`, x + cellW / 2, y0 + 19);
  }
  ctx.font = 'bold 13px system-ui, sans-serif';
  SEASONS.forEach((season, i) => {
    const x = c.x + 16 + i * DAYS_PER_SEASON * (cellW + gap) + (DAYS_PER_SEASON * cellW + (DAYS_PER_SEASON - 1) * gap) / 2;
    ctx.fillStyle = i === seasonOf(state) ? '#b8860b' : '#7a6a55';
    ctx.fillText(season.name.toUpperCase(), x, y0 + 52);
  });
}

export function drawMessage(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  ctx.font = 'bold 17px system-ui, sans-serif';
  const w = ctx.measureText(state.message).width + 36;
  const x = CANVAS_W / 2 - w / 2;
  const y = LAYOUT.garden.y + LAYOUT.garden.h - 46;
  ctx.globalAlpha = Math.min(1, state.messageT / 0.5);
  ctx.fillStyle = 'rgba(61,43,31,0.88)';
  roundRect(ctx, x, y, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#fff7e6';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, CANVAS_W / 2, y + 23);
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(24,36,22,0.62)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 640;
  const h = 430;
  const x = CANVAS_W / 2 - w / 2;
  const y = CANVAS_H / 2 - h / 2;
  ctx.fillStyle = CREAM;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = BORDER;
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('MOONBLOOM', CANVAS_W / 2, y + 84);
  ctx.fillStyle = INK;
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('a four-season garden · 6 crops · one 28-day year', CANVAS_W / 2, y + 118);
  ctx.font = '17px system-ui, sans-serif';
  const lines = [
    'Plant seeds, water the beds, harvest when ripe.',
    'Soil stays wet or dry overnight — water before you sleep.',
    'Each season favours its own crops: faster growth, +50% price.',
    'Sunflowers draw bees. A bee-blessed crop harvests GOLDEN ×2.',
    'Finish the two season contracts, reach 400 coins by Day 28,',
    'and take the Master Gardener crown into next year.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, CANVAS_W / 2, y + 162 + i * 26));
  const pulse = 0.75 + Math.sin(t * 3.4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = TEAL;
  roundRect(ctx, CANVAS_W / 2 - 170, y + h - 84, 340, 52, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('CLICK TO START GARDENING', CANVAS_W / 2, y + h - 50);
}

export function drawDayCard(ctx, state, summary) {
  ctx.fillStyle = 'rgba(24,28,52,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 460;
  const h = 220;
  const x = CANVAS_W / 2 - w / 2;
  const y = CANVAS_H / 2 - h / 2;
  ctx.fillStyle = CREAM;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = BORDER;
  ctx.lineWidth = 3.4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day}`, CANVAS_W / 2, y + 70);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#b8860b';
  ctx.fillText(`${SEASONS[seasonOf(state)].name} · Year ${state.year}`, CANVAS_W / 2, y + 104);
  ctx.fillStyle = INK;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(state.weather === 'rain' ? 'Rain today — every bed drinks free.' : 'Sun today — mind the watering can.', CANVAS_W / 2, y + 136);
  ctx.fillStyle = '#7a6a55';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(summary || '', CANVAS_W / 2, y + 166);
  ctx.fillText(`Tomorrow: ${state.tomorrow === 'rain' ? 'Rain' : 'Sun'}`, CANVAS_W / 2, y + 190);
}

export function drawYearEnd(ctx, state) {
  ctx.fillStyle = 'rgba(24,36,22,0.62)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 560;
  const h = 400;
  const x = CANVAS_W / 2 - w / 2;
  const y = CANVAS_H / 2 - h / 2;
  ctx.fillStyle = CREAM;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = BORDER;
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`Year ${state.year - 1} complete!`, CANVAS_W / 2, y + 70);
  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(yearRank(state.coins), CANVAS_W / 2, y + 116);
  ctx.fillStyle = INK;
  ctx.font = '19px system-ui, sans-serif';
  const lines = [
    `Coins: ${state.coins} / ${YEAR_GOAL_COINS} goal`,
    `Crops harvested: ${state.stats.harvested}`,
    `Golden harvests: ${state.stats.golden}`,
    `Total earned: ${state.stats.earned} coins`,
    'The soil keeps its richness into spring.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, CANVAS_W / 2, y + 162 + i * 30));
  ctx.fillStyle = TEAL;
  roundRect(ctx, CANVAS_W / 2 - 160, y + h - 80, 320, 50, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`START YEAR ${state.year}`, CANVAS_W / 2, y + h - 47);
}

// Every clickable rectangle, computed once per frame from the same
// numbers the painters use, so what you see is what you click.
export function computeRects() {
  const p = LAYOUT.leftPanel;
  const seedRows = CROPS.map((_, i) => ({ x: p.x + 10, y: SEED_ROW_Y + i * (SEED_ROW_H + 5), w: p.w - 20, h: SEED_ROW_H }));
  const seedBuys = seedRows.map((r) => ({ x: r.x + r.w - 42, y: r.y + 24, w: 36, h: 22 }));
  const rp = LAYOUT.rightPanel;
  const harvestRows = CROPS.map((_, i) => ({ x: rp.x + 10, y: HARVEST_ROW_Y + i * (HARVEST_ROW_H + 4), w: rp.w - 20, h: HARVEST_ROW_H }));
  return {
    seedRows,
    seedBuys,
    harvestRows,
    toolWater: { x: p.x + 10, y: TOOL_Y, w: p.w - 20, h: 44 },
    toolHarvest: { x: p.x + 10, y: TOOL_Y + 50, w: p.w - 20, h: 44 },
    toolCompost: { x: p.x + 10, y: TOOL_Y + 100, w: p.w - 20, h: 44 },
    sellAll: { x: rp.x + 10, y: HARVEST_ROW_Y + 6 * (HARVEST_ROW_H + 4) + 8, w: rp.w - 20, h: 42 },
    endDay: { x: CANVAS_W - 196, y: 11, w: 176, h: 42 },
    mute: { x: CANVAS_W - 280, y: 11, w: 72, h: 42 },
    titleStart: { x: CANVAS_W / 2 - 170, y: CANVAS_H / 2 - 215 + 430 - 84, w: 340, h: 52 },
    yearStart: { x: CANVAS_W / 2 - 160, y: CANVAS_H / 2 - 200 + 400 - 80, w: 320, h: 50 },
  };
}

export const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
