// Input: mouse and keyboard over the same rectangles the painters
// draw. Clicking a bed applies the current tool; the gardener walks
// to the hovered bed so the tool in hand is always where the action is.

import { CROPS, LAYOUT, bedRect } from './config.js';
import { applyCompost, harvestBed, plantSeed, refillCan, waterBed } from './garden.js';
import { buySeed, sellAll, sellCrop } from './economy.js';
import { computeRects, inRect } from './hud.js';
import { bedAt } from './state.js';

export function createUi() {
  return { tool: 'plant', seed: 'radish', hoverBed: null, pourT: 0, pourBed: null, mouse: { x: 0, y: 0 } };
}

function toCanvas(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * canvas.width,
    y: ((event.clientY - r.top) / r.height) * canvas.height,
  };
}

export function bedIndexAt(x, y) {
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      if (inRect(x, y, bedRect(col, row))) return row * 6 + col;
    }
  }
  return null;
}

export function attachInput(canvas, state, ui, hooks) {
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toCanvas(canvas, event);
    ui.mouse = { x, y };
    ui.hoverBed = state.phase === 'play' ? bedIndexAt(x, y) : null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toCanvas(canvas, event);
    hooks.onFirstInput();
    const rects = computeRects();
    if (state.phase === 'title') { hooks.onStart(); return; }
    if (state.phase === 'yearend') {
      if (inRect(x, y, rects.yearStart)) hooks.onYearStart();
      return;
    }
    if (state.phase !== 'play') return;

    if (inRect(x, y, rects.endDay)) { hooks.onEndDay(); return; }
    if (inRect(x, y, rects.mute)) { hooks.onMute(); return; }
    for (let i = 0; i < CROPS.length; i++) {
      if (inRect(x, y, rects.seedBuys[i])) {
        hooks.onAction(buySeed(state, CROPS[i].id, event.shiftKey ? 5 : 1), x, y);
        return;
      }
      if (inRect(x, y, rects.seedRows[i])) {
        ui.tool = 'plant';
        ui.seed = CROPS[i].id;
        hooks.onSelect();
        return;
      }
      if (inRect(x, y, rects.harvestRows[i])) {
        hooks.onAction(sellCrop(state, CROPS[i].id), x, y);
        return;
      }
    }
    if (inRect(x, y, rects.sellAll)) { hooks.onAction(sellAll(state), x, y); return; }
    if (inRect(x, y, rects.toolWater)) { ui.tool = 'water'; hooks.onSelect(); return; }
    if (inRect(x, y, rects.toolHarvest)) { ui.tool = 'harvest'; hooks.onSelect(); return; }
    if (inRect(x, y, rects.toolCompost)) { ui.tool = 'compost'; hooks.onSelect(); return; }

    const well = LAYOUT.well;
    if (Math.hypot(x - well.x, y - well.y) <= well.r + 6) {
      hooks.onAction(refillCan(state), x, y);
      return;
    }
    const idx = bedIndexAt(x, y);
    if (idx === null) return;
    const bed = state.beds[idx];
    let result;
    if (ui.tool === 'plant') result = plantSeed(state, bed, ui.seed);
    else if (ui.tool === 'water') {
      result = waterBed(state, bed);
      if (result.ok) { ui.pourT = 0.65; ui.pourBed = idx; }
    } else if (ui.tool === 'harvest') result = harvestBed(state, bed);
    else result = applyCompost(state, bed);
    hooks.onAction(result, x, y);
  });

  window.addEventListener('keydown', (event) => {
    hooks.onFirstInput();
    if (state.phase === 'title') { hooks.onStart(); return; }
    if (state.phase !== 'play') return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      ui.tool = 'plant';
      ui.seed = CROPS[Number(key) - 1].id;
      hooks.onSelect();
    } else if (key === 'w') { ui.tool = 'water'; hooks.onSelect(); }
    else if (key === 'h') { ui.tool = 'harvest'; hooks.onSelect(); }
    else if (key === 'c') { ui.tool = 'compost'; hooks.onSelect(); }
    else if (key === ' ' || key === 'enter') { event.preventDefault(); hooks.onEndDay(); }
    else if (key === 'm') hooks.onMute();
  });
}

export { bedAt };
