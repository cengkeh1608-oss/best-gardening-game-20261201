// Game state: one plain object the logic mutates and the painters read.
// A bed carries its crop, growth in days, soil moisture and fertility,
// how many dry days it has suffered, and whether a bee has blessed it.

import { BED_COLS, BED_ROWS, CAN_CAPACITY, CROPS, seasonIndexOfDay } from './config.js';
import { makeRng } from './rng.js';

export function emptyBed(col, row) {
  return {
    col, row,
    crop: null,
    growth: 0,
    moisture: 55,
    fertility: 80,
    dryDays: 0,
    pollinated: false,
    pop: 0,
  };
}

export function createState(seed = 7) {
  const beds = [];
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) beds.push(emptyBed(col, row));
  }
  const seeds = {};
  const harvest = {};
  const basketValue = {};
  for (const c of CROPS) { seeds[c.id] = 0; harvest[c.id] = 0; basketValue[c.id] = 0; }
  seeds.radish = 3;
  seeds.carrot = 2;
  seeds.sunflower = 1;
  return {
    seed,
    rng: makeRng(seed),
    phase: 'title',
    day: 1,
    year: 1,
    coins: 30,
    water: CAN_CAPACITY,
    seeds,
    harvest,
    basketValue,
    beds,
    weather: 'sun',
    tomorrow: 'sun',
    contracts: [],
    bees: [],
    gardenerBed: 7,
    stats: { harvested: 0, golden: 0, earned: 0, planted: 0 },
    message: '',
    messageT: 0,
  };
}

export const bedAt = (state, col, row) => state.beds[row * BED_COLS + col];

export function neighboursOf(state, bed) {
  const out = [];
  for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const c = bed.col + dc;
    const r = bed.row + dr;
    if (c >= 0 && c < BED_COLS && r >= 0 && r < BED_ROWS) out.push(bedAt(state, c, r));
  }
  return out;
}

// Growth fraction 0..1 mapped to the four painted stages, plus wilt.
export function stageOf(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS.find((c) => c.id === bed.crop);
  const frac = Math.min(1, bed.growth / crop.growDays);
  if (frac >= 1) return 3;
  if (frac >= 0.5) return 2;
  if (frac >= 0.18) return 1;
  return 0;
}

export const isWilted = (bed) => bed.crop !== null && bed.dryDays >= 2 && stageOf(bed) < 3;

export const seasonOf = (state) => seasonIndexOfDay(state.day);

export function say(state, text) {
  state.message = text;
  state.messageT = 3.2;
}
