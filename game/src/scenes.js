// Screenshot scenes: fixed, photogenic garden states the maker renders
// for the entry's screenshots. Each scene is the real game state set
// by hand — same beds, same rules — so a shot shows the game itself
// at its most complete: every growth stage, the can in hand, the
// basket filling, the calendar mid-season.

import { cropById } from './config.js';
import { bedAt } from './state.js';
import { makeContracts } from './economy.js';
import { spawnBurst, spawnFloater } from './render.js';
import { makeRng } from './rng.js';

function setBed(state, col, row, cropId, frac, moisture, fertility, pollinated = false) {
  const bed = bedAt(state, col, row);
  bed.crop = cropId;
  bed.growth = cropId ? frac * cropById(cropId).growDays : 0;
  bed.moisture = moisture;
  bed.fertility = fertility;
  bed.pollinated = pollinated;
  bed.dryDays = 0;
  bed.pop = 0;
  return bed;
}

function placeBee(state, col, row, dx, dy) {
  const bed = bedAt(state, col, row);
  const r = { x: 266 + col * 122, y: 108 + row * 114 };
  state.bees.push({ x: r.x + 56 + dx, y: r.y + 30 + dy, tx: r.x + 56, ty: r.y + 40, timer: 30, target: bed, phase: col * 1.7 + row, wobble: 0 });
}

function baseScene(state, day, coins, water) {
  state.phase = 'play';
  state.day = day;
  state.year = 1;
  state.coins = coins;
  state.water = water;
  state.rng = makeRng(state.seed * 100 + day);
  makeContracts(state);
}

function sceneCover(state, ui, fx) {
  baseScene(state, 12, 186, 4);
  state.weather = 'sun';
  state.tomorrow = 'rain';
  setBed(state, 0, 0, 'radish', 0.3, 70, 80);
  setBed(state, 1, 0, 'carrot', 0.65, 62, 74);
  setBed(state, 2, 0, 'tomato', 1.0, 58, 66, true);
  setBed(state, 3, 0, 'tomato', 0.8, 64, 70);
  setBed(state, 4, 0, 'sunflower', 1.0, 60, 78);
  setBed(state, 5, 0, 'radish', 1.0, 55, 60);
  setBed(state, 0, 1, 'carrot', 1.0, 66, 58, true);
  setBed(state, 1, 1, 'sunflower', 0.75, 72, 82);
  setBed(state, 2, 1, 'tomato', 0.55, 38, 72);
  setBed(state, 3, 1, 'pumpkin', 0.45, 68, 76);
  setBed(state, 4, 1, 'carrot', 0.3, 74, 84);
  setBed(state, 5, 1, 'radish', 0.6, 60, 68);
  setBed(state, 0, 2, 'tomato', 0.9, 52, 64);
  setBed(state, 1, 2, 'pumpkin', 0.7, 66, 70, true);
  setBed(state, 2, 2, 'sunflower', 1.0, 58, 80);
  setBed(state, 3, 2, 'carrot', 0.85, 70, 62);
  setBed(state, 4, 2, 'moonmelon', 0.25, 76, 88);
  setBed(state, 5, 2, 'tomato', 1.0, 62, 58);
  setBed(state, 0, 3, 'radish', 0.5, 68, 78);
  setBed(state, 1, 3, 'carrot', 0.2, 80, 86);
  setBed(state, 2, 3, 'pumpkin', 0.3, 64, 74);
  setBed(state, 3, 3, 'sunflower', 0.55, 70, 82);
  setBed(state, 4, 3, 'radish', 0.85, 58, 66);
  setBed(state, 5, 3, null, 0, 46, 92);
  state.seeds = { radish: 2, carrot: 3, tomato: 1, sunflower: 2, pumpkin: 1, moonmelon: 0 };
  state.harvest = { radish: 0, carrot: 2, tomato: 3, sunflower: 0, pumpkin: 0, moonmelon: 0 };
  state.basketValue = { radish: 0, carrot: 20, tomato: 72, sunflower: 0, pumpkin: 0, moonmelon: 0 };
  state.stats = { harvested: 14, golden: 3, earned: 212, planted: 31 };
  state.contracts[0].progress = Math.min(3, state.contracts[0].count - 1);
  placeBee(state, 2, 0, -30, -18);
  placeBee(state, 4, 2, 24, -22);
  placeBee(state, 1, 2, -20, -14);
  ui.tool = 'water';
  ui.hoverBed = 1 * 6 + 2;
  ui.pourT = 60; // held for screenshot scenes; decays only in live play
  ui.pourBed = 1 * 6 + 2;
  state.gardenerBed = 1 * 6 + 2;
  spawnFloater(fx, 545, 248, 'GOLDEN ×2', '#ffd94d');
  fx.floaters[fx.floaters.length - 1].t = 0.35;
  spawnBurst(fx, 560, 330, true);
}

function sceneSpring(state, ui, fx) {
  baseScene(state, 3, 24, 6);
  state.weather = 'sun';
  state.tomorrow = 'sun';
  setBed(state, 1, 0, 'radish', 0.3, 72, 84);
  setBed(state, 2, 0, 'radish', 0.55, 66, 80);
  setBed(state, 3, 0, 'carrot', 0.2, 70, 86);
  setBed(state, 1, 1, 'carrot', 0.35, 64, 82);
  setBed(state, 2, 1, 'sunflower', 0.2, 74, 88);
  setBed(state, 4, 1, 'radish', 0.1, 78, 90);
  setBed(state, 2, 2, 'carrot', 0.5, 60, 78);
  setBed(state, 3, 2, 'radish', 0.8, 58, 74);
  for (const bed of state.beds) if (!bed.crop) { bed.moisture = 52; bed.fertility = 85; }
  state.seeds = { radish: 2, carrot: 1, tomato: 0, sunflower: 1, pumpkin: 0, moonmelon: 0 };
  state.stats = { harvested: 1, golden: 0, earned: 6, planted: 9 };
  ui.tool = 'plant';
  ui.seed = 'carrot';
  ui.hoverBed = 0 * 6 + 4;
  state.gardenerBed = 0 * 6 + 4;
  spawnFloater(fx, 444, 240, 'First sprouts!', '#fff7e6');
  fx.floaters[fx.floaters.length - 1].t = 0.3;
}

function sceneAutumn(state, ui, fx) {
  baseScene(state, 19, 312, 3);
  state.weather = 'sun';
  state.tomorrow = 'rain';
  setBed(state, 0, 0, 'pumpkin', 1.0, 58, 60, true);
  setBed(state, 1, 0, 'carrot', 1.0, 62, 56);
  setBed(state, 2, 0, 'pumpkin', 0.85, 66, 64);
  setBed(state, 3, 0, 'tomato', 1.0, 54, 52);
  setBed(state, 4, 0, 'sunflower', 1.0, 60, 70);
  setBed(state, 5, 0, 'radish', 0.7, 68, 72);
  setBed(state, 0, 1, 'carrot', 0.6, 64, 66);
  setBed(state, 1, 1, 'pumpkin', 1.0, 56, 58);
  setBed(state, 2, 1, 'sunflower', 0.8, 62, 74);
  setBed(state, 3, 1, 'pumpkin', 0.55, 70, 68, true);
  setBed(state, 4, 1, 'tomato', 0.75, 58, 60);
  setBed(state, 5, 1, 'carrot', 0.4, 72, 76);
  setBed(state, 0, 2, 'radish', 1.0, 60, 54);
  setBed(state, 1, 2, 'moonmelon', 0.35, 74, 82);
  setBed(state, 2, 2, 'pumpkin', 0.9, 64, 62);
  setBed(state, 3, 2, 'carrot', 0.9, 66, 58);
  setBed(state, 4, 2, 'sunflower', 1.0, 58, 72);
  setBed(state, 5, 2, 'pumpkin', 0.65, 68, 66);
  setBed(state, 0, 3, 'tomato', 0.5, 62, 70);
  setBed(state, 1, 3, 'radish', 0.45, 70, 74);
  setBed(state, 2, 3, 'carrot', 0.25, 76, 80);
  setBed(state, 3, 3, 'moonmelon', 0.2, 78, 84);
  setBed(state, 4, 3, 'pumpkin', 0.4, 66, 72);
  setBed(state, 5, 3, null, 0, 44, 88);
  state.seeds = { radish: 1, carrot: 2, tomato: 0, sunflower: 1, pumpkin: 2, moonmelon: 1 };
  state.harvest = { radish: 0, carrot: 0, tomato: 1, sunflower: 0, pumpkin: 2, moonmelon: 0 };
  state.basketValue = { radish: 0, carrot: 0, tomato: 16, sunflower: 0, pumpkin: 78, moonmelon: 0 };
  state.stats = { harvested: 38, golden: 7, earned: 486, planted: 64 };
  state.contracts[0].progress = Math.min(2, state.contracts[0].count - 1);
  placeBee(state, 3, 1, -26, -16);
  placeBee(state, 0, 0, 22, -20);
  ui.tool = 'harvest';
  ui.hoverBed = 1 * 6 + 1;
  state.gardenerBed = 1 * 6 + 1;
  spawnFloater(fx, 430, 250, '+39c', '#ffd94d');
  fx.floaters[fx.floaters.length - 1].t = 0.3;
  spawnBurst(fx, 430, 280, false);
}

function sceneWinter(state, ui, fx) {
  baseScene(state, 26, 428, 5);
  state.weather = 'rain';
  state.tomorrow = 'sun';
  setBed(state, 0, 0, 'moonmelon', 1.0, 72, 66, true);
  setBed(state, 1, 0, 'radish', 0.5, 68, 72);
  setBed(state, 2, 0, 'moonmelon', 0.8, 74, 70);
  setBed(state, 3, 0, 'carrot', 0.4, 66, 76);
  setBed(state, 4, 0, 'moonmelon', 1.0, 70, 62);
  setBed(state, 5, 0, null, 0, 58, 80);
  setBed(state, 0, 1, 'carrot', 0.7, 64, 68);
  setBed(state, 1, 1, 'moonmelon', 0.6, 76, 74, true);
  setBed(state, 2, 1, 'radish', 1.0, 62, 60);
  setBed(state, 3, 1, 'moonmelon', 0.9, 72, 66);
  setBed(state, 4, 1, 'pumpkin', 0.3, 68, 78);
  setBed(state, 5, 1, 'carrot', 0.25, 70, 82);
  setBed(state, 0, 2, 'moonmelon', 0.45, 78, 76);
  setBed(state, 1, 2, 'radish', 0.65, 66, 70);
  setBed(state, 2, 2, 'moonmelon', 1.0, 74, 64);
  setBed(state, 3, 2, null, 0, 54, 84);
  setBed(state, 4, 2, 'carrot', 0.85, 68, 66);
  setBed(state, 5, 2, 'moonmelon', 0.7, 76, 72);
  setBed(state, 0, 3, null, 0, 50, 86);
  setBed(state, 1, 3, 'carrot', 0.3, 72, 80);
  setBed(state, 2, 3, 'radish', 0.4, 70, 78);
  setBed(state, 3, 3, 'moonmelon', 0.55, 78, 76);
  setBed(state, 4, 3, null, 0, 52, 88);
  setBed(state, 5, 3, 'radish', 0.2, 74, 84);
  state.seeds = { radish: 2, carrot: 1, tomato: 0, sunflower: 0, pumpkin: 0, moonmelon: 2 };
  state.harvest = { radish: 1, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0, moonmelon: 1 };
  state.basketValue = { radish: 6, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0, moonmelon: 135 };
  state.stats = { harvested: 57, golden: 11, earned: 812, planted: 96 };
  ui.tool = 'water';
  ui.hoverBed = 0 * 6 + 2;
  ui.pourT = 60; // held for screenshot scenes; decays only in live play
  ui.pourBed = 0 * 6 + 2;
  state.gardenerBed = 0 * 6 + 2;
  spawnFloater(fx, 545, 140, 'Moonmelon season ★', '#bfe3f7');
  fx.floaters[fx.floaters.length - 1].t = 0.3;
}

const SCENES = { cover: sceneCover, spring: sceneSpring, autumn: sceneAutumn, winter: sceneWinter };

export function parseSceneParams() {
  const params = new URLSearchParams(window.location.search);
  return { scene: params.get('scene'), seed: Number(params.get('seed')) || 7 };
}

export function applyScene(state, ui, fx, name) {
  const fn = SCENES[name];
  if (!fn) return false;
  fn(state, ui, fx);
  return true;
}
