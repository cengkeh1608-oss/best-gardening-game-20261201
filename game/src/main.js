// Moonbloom boot and heartbeat: the frame loop, the day's rhythm
// (play, dusk, the morning card), and the wiring that turns every
// garden action into particles, sound and contract progress.

import { bedRect, cropById } from './config.js';
import { createState, say } from './state.js';
import { endDay, rollWeather } from './garden.js';
import { contractProgress, makeContracts } from './economy.js';
import { updateBees } from './bees.js';
import { attachInput, createUi } from './input.js';
import {
  createFx, drawAmbient, drawBed, drawBee, drawFx, drawGardenBackdrop,
  drawGardener, drawWell, spawnBurst, spawnCoinFly, spawnDroplets,
  spawnFloater, spawnPoof, updateFx,
} from './render.js';
import { drawCalendar, drawDayCard, drawLeftPanel, drawMessage, drawRightPanel, drawTitle, drawTopBar, drawYearEnd } from './hud.js';
import { applyScene, parseSceneParams } from './scenes.js';
import {
  initAudio, sfxCoin, sfxDay, sfxError, sfxGolden, sfxHarvest, sfxPlant,
  sfxPop, sfxRefill, sfxWater, toggleMute, updateMusic,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const { scene, seed } = parseSceneParams();
const state = createState(seed);
const ui = createUi();
const fx = createFx();

let daySummary = '';
let phaseT = 0;

if (!applyScene(state, ui, fx, scene)) {
  state.tomorrow = rollWeather(state);
  makeContracts(state);
}

function bedCenter(bed) {
  const r = bedRect(bed.col, bed.row);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function celebrateContracts(completed, x, y) {
  for (const contract of completed) {
    spawnFloater(fx, x, y - 34, `Contract done +${contract.reward}c`, '#ffd94d');
    spawnCoinFly(fx, x, y, 6);
    sfxCoin();
    say(state, `${cropById(contract.cropId).name} contract complete: +${contract.reward} coins!`);
  }
}

function onAction(result, x, y) {
  if (!result) return;
  if (!result.ok) { sfxError(); return; }
  const c = result.bed ? bedCenter(result.bed) : { x, y };
  if (result.kind === 'plant') {
    spawnPoof(fx, c.x, c.y + 10);
    sfxPlant();
  } else if (result.kind === 'water') {
    spawnDroplets(fx, c.x + 26, c.y - 16);
    sfxWater();
  } else if (result.kind === 'refill') {
    sfxRefill();
    spawnFloater(fx, x, y - 30, 'Can full', '#7fd4ff');
  } else if (result.kind === 'compost') {
    spawnPoof(fx, c.x, c.y + 8, '#6f8f4a');
    sfxPop();
    spawnFloater(fx, c.x, c.y - 24, '+fertility', '#a8e063');
  } else if (result.kind === 'harvest') {
    spawnBurst(fx, c.x, c.y - 6, result.golden);
    spawnCoinFly(fx, c.x, c.y - 10, result.golden ? 8 : 5);
    spawnFloater(fx, c.x, c.y - 30, result.golden ? `GOLDEN +${result.value}c` : `+${result.value}c`, result.golden ? '#ffd94d' : '#fff7e6');
    sfxHarvest();
    if (result.golden) sfxGolden();
    celebrateContracts(contractProgress(state, result.cropId), c.x, c.y);
  } else if (result.kind === 'buy') {
    sfxPop();
    spawnFloater(fx, x, y - 16, `+${result.count} seed`, '#a8e063');
  } else if (result.kind === 'sell' || result.kind === 'sellAll') {
    sfxCoin();
    spawnCoinFly(fx, x, y, 6);
    spawnFloater(fx, x, y - 18, `+${result.total}c`, '#ffd94d');
  }
}

function finishNight() {
  const { events, seasonChanged, yearEnded } = endDay(state);
  let ripe = 0;
  let grew = 0;
  for (const event of events) {
    if (!event.bed) continue;
    const c = bedCenter(event.bed);
    if (event.kind === 'ripe') { ripe += 1; spawnBurst(fx, c.x, c.y - 8, event.bed.pollinated); }
    else if (event.kind === 'grew') grew += 1;
    else if (event.kind === 'withered') spawnFloater(fx, c.x, c.y - 20, 'Withered…', '#e8b13c');
    else if (event.kind === 'wilting') spawnFloater(fx, c.x, c.y - 20, 'Thirsty!', '#e8b13c');
  }
  daySummary = ripe + grew === 0 ? 'A quiet night in the beds.' : `${ripe} ripened · ${grew} grew taller`;
  if (seasonChanged) {
    makeContracts(state);
    daySummary += ' · New season contracts posted';
  }
  sfxDay();
  state.phase = yearEnded ? 'yearend' : 'daycard';
  phaseT = 0;
}

const hooks = {
  onFirstInput: () => initAudio(),
  onSelect: () => sfxPop(),
  onMute: () => { toggleMute(); },
  onAction,
  onStart: () => {
    state.phase = 'play';
    say(state, 'Plant radishes first — they ripen in 2 days.');
  },
  onEndDay: () => {
    if (state.phase !== 'play') return;
    state.phase = 'dusk';
    phaseT = 0;
  },
  onYearStart: () => {
    state.phase = 'play';
    makeContracts(state);
    say(state, `Year ${state.year} — spring again. The soil remembers.`);
  },
};

attachInput(canvas, state, ui, hooks);
canvas.addEventListener('pointerdown', () => {
  if (state.phase === 'daycard') { state.phase = 'play'; }
});

function draw(t) {
  ctx.fillStyle = '#20301f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGardenBackdrop(ctx, state);
  for (const bed of state.beds) drawBed(ctx, state, bed, ui, t);
  drawWell(ctx, state, t);
  const gardenerIdx = ui.hoverBed !== null ? ui.hoverBed : state.gardenerBed;
  const gr = bedRect(gardenerIdx % 6, Math.floor(gardenerIdx / 6));
  drawGardener(ctx, gr.x + gr.w - 8, gr.y + gr.h + 4, ui.tool, t, ui.pourT > 0 && ui.pourBed === gardenerIdx);
  for (const bee of state.bees) drawBee(ctx, bee, t);
  drawAmbient(ctx, state, t);
  drawFx(ctx, fx);
  drawTopBar(ctx, state, t);
  drawLeftPanel(ctx, state, ui);
  drawRightPanel(ctx, state);
  drawCalendar(ctx, state, t);
  drawMessage(ctx, state);
  if (state.phase === 'dusk') {
    ctx.fillStyle = `rgba(20,24,60,${Math.min(0.55, phaseT * 0.6)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f5f0d8';
    ctx.beginPath();
    ctx.arc(1120, 120 - phaseT * 30, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(20,24,60,0.9)';
    ctx.beginPath();
    ctx.arc(1132, 112 - phaseT * 30, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.phase === 'title') {
    drawTitle(ctx, state, t);
  } else if (state.phase === 'daycard') {
    drawDayCard(ctx, state, daySummary);
  } else if (state.phase === 'yearend') {
    drawYearEnd(ctx, state);
  }
}

let last = performance.now();
let t = 0;
// One simulation tick: advance timers, bees, effects, phase changes,
// then draw. The rAF loop feeds it real dt; the playtest bot can feed
// it fixed steps through __game.step so a headless browser whose
// compositor stops producing frames can still play the game through.
function advance(dt) {
  t += dt;
  phaseT += dt;
  if (state.phase === 'play' || state.phase === 'title') {
    const blessed = updateBees(state, dt, t);
    for (const bed of blessed) {
      const c = bedCenter(bed);
      spawnBurst(fx, c.x, c.y - 14, true);
      spawnFloater(fx, c.x, c.y - 34, '★ blessed', '#ffd94d');
    }
  }
  if (state.phase === 'dusk' && phaseT >= 1.15) finishNight();
  if (state.phase === 'daycard' && phaseT >= 2.4) state.phase = 'play';
  for (const bed of state.beds) bed.pop = Math.max(0, bed.pop - dt * 1.7);
  if (ui.pourT > 0) ui.pourT -= dt;
  if (state.messageT > 0) state.messageT -= dt;
  updateFx(fx, dt);
  updateMusic(state.day ? Math.floor(((state.day - 1) % 28) / 7) : 0, dt);
  draw(t);
}
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  advance(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for the maker's playtest bot: read the state, end the
// day, step the simulation, confirm the loop is alive. The game
// itself never reads it.
window.__game = {
  state, ui,
  endDay: () => hooks.onEndDay(),
  start: () => hooks.onStart(),
  step: (seconds) => {
    const ticks = Math.max(1, Math.round(seconds * 30));
    for (let i = 0; i < ticks; i++) advance(1 / 30);
  },
  version: 'moonbloom-1',
};
