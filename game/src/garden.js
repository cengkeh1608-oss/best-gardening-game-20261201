// Garden rules: planting, watering, compost, harvesting and the night
// that grows everything. Soil moisture and fertility carry between
// days, so yesterday's watering is today's head start.

import { CAN_CAPACITY, COMPOST_COST, CROPS, DAYS_PER_YEAR, SEASONS, cropById, growthSpeed } from './config.js';
import { isWilted, say, seasonOf, stageOf } from './state.js';

export function plantSeed(state, bed, cropId) {
  if (bed.crop) { say(state, 'That bed is already planted.'); return { ok: false }; }
  if (state.seeds[cropId] <= 0) {
    say(state, `No ${cropById(cropId).name} seeds — click its price to buy.`);
    return { ok: false };
  }
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.dryDays = 0;
  bed.pollinated = false;
  bed.pop = 1;
  state.stats.planted += 1;
  state.gardenerBed = bed.row * 6 + bed.col;
  return { ok: true, kind: 'plant', bed };
}

export function waterBed(state, bed) {
  if (state.water <= 0) {
    say(state, 'The can is empty — refill it at the well.');
    return { ok: false };
  }
  state.water -= 1;
  bed.moisture = Math.min(100, bed.moisture + 48);
  if (bed.moisture >= 30) bed.dryDays = 0;
  state.gardenerBed = bed.row * 6 + bed.col;
  return { ok: true, kind: 'water', bed };
}

export function refillCan(state) {
  if (state.water >= CAN_CAPACITY) { say(state, 'The can is already full.'); return { ok: false }; }
  state.water = CAN_CAPACITY;
  say(state, 'Can refilled at the well.');
  return { ok: true, kind: 'refill' };
}

export function applyCompost(state, bed) {
  if (state.coins < COMPOST_COST) { say(state, `Compost costs ${COMPOST_COST} coins.`); return { ok: false }; }
  state.coins -= COMPOST_COST;
  bed.fertility = Math.min(100, bed.fertility + 42);
  state.gardenerBed = bed.row * 6 + bed.col;
  return { ok: true, kind: 'compost', bed };
}

// What a mature bed pays when harvested and sold: season favour and a
// bee's blessing multiply, tired soil discounts.
export function harvestValue(state, bed) {
  const crop = cropById(bed.crop);
  let value = crop.sellPrice;
  if (seasonOf(state) === crop.favSeason) value *= 1.5;
  if (bed.pollinated) value *= 2;
  if (bed.fertility < 30) value *= 0.7;
  return Math.round(value);
}

export function harvestBed(state, bed) {
  if (!bed.crop) { say(state, 'Nothing planted here yet.'); return { ok: false }; }
  if (stageOf(bed) < 3) { say(state, 'Not ripe yet — give it another day or two.'); return { ok: false }; }
  const cropId = bed.crop;
  const golden = bed.pollinated;
  const value = harvestValue(state, bed);
  state.harvest[cropId] += 1;
  state.basketValue[cropId] += value;
  state.stats.harvested += 1;
  if (golden) state.stats.golden += 1;
  bed.fertility = Math.max(0, bed.fertility - 18);
  bed.crop = null;
  bed.growth = 0;
  bed.pollinated = false;
  bed.dryDays = 0;
  state.gardenerBed = bed.row * 6 + bed.col;
  return { ok: true, kind: 'harvest', bed, cropId, golden, value };
}

export function rollWeather(state) {
  const season = SEASONS[seasonOf(state)];
  return state.rng.chance(season.rainChance) ? 'rain' : 'sun';
}

// One night of growth. Returns events the main loop turns into pops,
// sparkles and contract progress.
export function growOvernight(state) {
  const events = [];
  const seasonIdx = seasonOf(state);
  const season = SEASONS[seasonIdx];
  if (state.weather === 'rain') {
    for (const bed of state.beds) bed.moisture = Math.min(100, bed.moisture + 60);
    events.push({ kind: 'rain' });
  }
  for (const bed of state.beds) {
    if (!bed.crop) {
      bed.fertility = Math.min(100, bed.fertility + 8);
      bed.moisture = Math.max(0, bed.moisture - season.moistureDecay);
      continue;
    }
    const crop = cropById(bed.crop);
    const before = stageOf(bed);
    if (bed.moisture >= 25) {
      bed.growth = Math.min(crop.growDays, bed.growth + growthSpeed(crop, seasonIdx));
      bed.dryDays = 0;
    } else {
      bed.dryDays += 1;
    }
    bed.moisture = Math.max(0, bed.moisture - season.moistureDecay);
    bed.fertility = Math.max(0, bed.fertility - 2);
    if (bed.dryDays >= 4) {
      events.push({ kind: 'withered', bed, cropId: bed.crop });
      bed.crop = null;
      bed.growth = 0;
      bed.pollinated = false;
      bed.dryDays = 0;
      continue;
    }
    const after = stageOf(bed);
    if (after > before) {
      bed.pop = 1;
      events.push({ kind: after >= 3 ? 'ripe' : 'grew', bed, cropId: bed.crop });
    } else if (isWilted(bed)) {
      events.push({ kind: 'wilting', bed, cropId: bed.crop });
    }
  }
  return events;
}

// Advance the calendar: night growth, weather hand-over, season and
// year rollovers. Contract and year-end handling live in economy.js;
// this returns what happened so the caller can react.
export function endDay(state) {
  const events = growOvernight(state);
  const seasonBefore = seasonOf(state);
  state.weather = state.tomorrow;
  state.day += 1;
  let yearEnded = false;
  if (state.day > DAYS_PER_YEAR) {
    state.day = 1;
    state.year += 1;
    yearEnded = true;
  }
  state.tomorrow = rollWeather(state);
  return { events, seasonChanged: seasonOf(state) !== seasonBefore, yearEnded };
}
