// Pollinator bees: the garden's twist. A sunflower in bud or bloom
// draws bees; a bee visits a neighbouring bed and blesses it, and a
// blessed crop harvests GOLDEN for double coins. One bed of flowers
// can gild the whole row around it.

import { bedRect } from './config.js';
import { neighboursOf, stageOf } from './state.js';

const MAX_BEES = 5;
const VISIT_SECONDS = 3.2;

function flowerBeds(state) {
  return state.beds.filter((b) => b.crop === 'sunflower' && stageOf(b) >= 2);
}

function bedCenter(bed) {
  const r = bedRect(bed.col, bed.row);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// Beds a bee would bless next: planted, not yet blessed, beside a flower.
function blessableBeds(state) {
  const out = [];
  for (const flower of flowerBeds(state)) {
    for (const nb of neighboursOf(state, flower)) {
      if (nb.crop && !nb.pollinated && stageOf(nb) >= 1 && !out.includes(nb)) out.push(nb);
    }
  }
  return out;
}

export function goldenBedCount(state) {
  return state.beds.filter((b) => b.pollinated).length;
}

// Advance the swarm. Returns beds blessed this tick so the caller can
// sparkle them.
export function updateBees(state, dt, t) {
  const flowers = flowerBeds(state);
  const wanted = Math.min(MAX_BEES, flowers.length === 0 ? 0 : 1 + flowers.length);
  while (state.bees.length < wanted) {
    const home = bedCenter(flowers[state.bees.length % flowers.length]);
    state.bees.push({ x: home.x, y: home.y - 30, tx: home.x, ty: home.y - 30, timer: 0, target: null, phase: state.rng.range(0, 6.28) });
  }
  while (state.bees.length > wanted) state.bees.pop();

  const blessed = [];
  for (const bee of state.bees) {
    bee.timer -= dt;
    if (!bee.target || bee.timer <= 0) {
      const candidates = blessableBeds(state);
      bee.target = candidates.length ? state.rng.pick(candidates) : state.rng.pick(flowers);
      const c = bedCenter(bee.target);
      bee.tx = c.x + state.rng.range(-18, 18);
      bee.ty = c.y - 14 + state.rng.range(-6, 6);
      bee.timer = VISIT_SECONDS;
    }
    const dx = bee.tx - bee.x;
    const dy = bee.ty - bee.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 2) {
      const speed = 90 * dt;
      bee.x += (dx / dist) * Math.min(speed, dist);
      bee.y += (dy / dist) * Math.min(speed, dist);
    } else if (bee.target && bee.target.crop && !bee.target.pollinated && stageOf(bee.target) >= 1) {
      bee.target.pollinated = true;
      blessed.push(bee.target);
      bee.timer = 0;
    }
    bee.wobble = Math.sin(t * 9 + bee.phase) * 3;
  }
  return blessed;
}
