// Economy: the seed shop, selling the harvest, season contracts and
// the year-end rank. Contracts are the reason to plant what the season
// rewards instead of whatever is fastest.

import { CROPS, YEAR_GOAL_COINS, cropById } from './config.js';
import { say, seasonOf } from './state.js';
import { harvestValue } from './garden.js';

export function buySeed(state, cropId, count = 1) {
  const crop = cropById(cropId);
  const cost = crop.seedCost * count;
  if (state.coins < cost) {
    say(state, `${crop.name} seeds cost ${crop.seedCost}c each.`);
    return { ok: false };
  }
  state.coins -= cost;
  state.seeds[cropId] += count;
  return { ok: true, kind: 'buy', cropId, count };
}

// Sell every harvested unit of one crop. Each unit was priced at
// harvest time (season favour, a bee's blessing, tired soil), and the
// basket remembers the total, so selling simply collects it.
export function sellCrop(state, cropId) {
  const n = state.harvest[cropId];
  if (n <= 0) return { ok: false };
  const total = state.basketValue[cropId];
  state.harvest[cropId] = 0;
  state.basketValue[cropId] = 0;
  state.coins += total;
  state.stats.earned += total;
  return { ok: true, kind: 'sell', cropId, count: n, total };
}

export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const r = sellCrop(state, crop.id);
    if (r.ok) { total += r.total; count += r.count; }
  }
  if (count === 0) { say(state, 'The basket is empty — harvest something first.'); return { ok: false }; }
  return { ok: true, kind: 'sellAll', count, total };
}

// Two contracts per season, seeded by year and season so a screenshot
// scene and a replay agree. The favoured crop of the season is always
// one of them: the contract board teaches the season's lesson.
export function makeContracts(state) {
  const seasonIdx = seasonOf(state);
  const favoured = CROPS.filter((c) => c.favSeason === seasonIdx);
  const others = CROPS.filter((c) => c.favSeason !== seasonIdx);
  const picks = [];
  picks.push(state.rng.pick(favoured));
  picks.push(state.rng.pick(others));
  state.contracts = picks.map((crop, i) => {
    const count = crop.growDays >= 6 ? state.rng.int(2, 3) : state.rng.int(4, 6);
    return {
      id: `${state.year}-${seasonIdx}-${i}`,
      cropId: crop.id,
      count,
      progress: 0,
      reward: Math.round(count * crop.sellPrice * 0.9),
      done: false,
      seasonIdx,
    };
  });
  return state.contracts;
}

// Feed one harvest event into the contract board; returns completed
// contracts so the caller can celebrate and pay.
export function contractProgress(state, cropId) {
  const completed = [];
  for (const contract of state.contracts) {
    if (contract.done || contract.cropId !== cropId) continue;
    contract.progress += 1;
    if (contract.progress >= contract.count) {
      contract.done = true;
      state.coins += contract.reward;
      state.stats.earned += contract.reward;
      completed.push(contract);
    }
  }
  return completed;
}

export function yearRank(coins) {
  if (coins >= YEAR_GOAL_COINS * 1.5) return 'Moonbloom Master';
  if (coins >= YEAR_GOAL_COINS) return 'Master Gardener';
  if (coins >= YEAR_GOAL_COINS * 0.6) return 'Seasoned Grower';
  if (coins >= YEAR_GOAL_COINS * 0.3) return 'Budding Gardener';
  return 'Sprout';
}

// Display price of one unit right now (season bonus only; golden and
// tired-soil adjustments are per-bed and shown at harvest).
export function unitPrice(state, cropId) {
  const crop = cropById(cropId);
  return Math.round(crop.sellPrice * (seasonOf(state) === crop.favSeason ? 1.5 : 1));
}

export { harvestValue };
