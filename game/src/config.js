// Moonbloom tuning: crops, seasons, prices and the screen layout every
// other file measures against. One crop table drives growth, the shop,
// the contracts and the painters, so the numbers never drift apart.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const BED_COLS = 6;
export const BED_ROWS = 4;
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = DAYS_PER_SEASON * 4;
export const YEAR_GOAL_COINS = 400;
export const CAN_CAPACITY = 6;
export const COMPOST_COST = 3;

export const SEASONS = [
  { id: 'spring', name: 'Spring', rainChance: 0.40, moistureDecay: 24, grass: ['#8fd45e', '#6cb84a'], accent: '#ff9ecb' },
  { id: 'summer', name: 'Summer', rainChance: 0.20, moistureDecay: 30, grass: ['#5db85a', '#3f9e4d'], accent: '#ffd94d' },
  { id: 'autumn', name: 'Autumn', rainChance: 0.35, moistureDecay: 24, grass: ['#c9a04e', '#a97c34'], accent: '#e07b39' },
  { id: 'winter', name: 'Winter', rainChance: 0.25, moistureDecay: 15, grass: ['#e8f1f8', '#c9dcee'], accent: '#9fd8ef' },
];

// favSeason: index into SEASONS. In its season a crop grows at favSpeed
// and sells at favPrice; off-season it grows at offSpeed.
export const CROPS = [
  { id: 'radish',    name: 'Radish',    growDays: 2, seedCost: 2,  sellPrice: 6,  favSeason: 0, favSpeed: 1.4, offSpeed: 1.0, leaf: '#3f9e4d', fruit: '#e8455a' },
  { id: 'carrot',    name: 'Carrot',    growDays: 3, seedCost: 3,  sellPrice: 10, favSeason: 0, favSpeed: 1.3, offSpeed: 1.0, leaf: '#57b24a', fruit: '#f07f2e' },
  { id: 'tomato',    name: 'Tomato',    growDays: 4, seedCost: 5,  sellPrice: 16, favSeason: 1, favSpeed: 1.4, offSpeed: 0.8, leaf: '#2e8b57', fruit: '#e23b2e' },
  { id: 'sunflower', name: 'Sunflower', growDays: 5, seedCost: 4,  sellPrice: 14, favSeason: 1, favSpeed: 1.3, offSpeed: 0.8, leaf: '#4da34a', fruit: '#ffc61a', flower: true },
  { id: 'pumpkin',   name: 'Pumpkin',   growDays: 6, seedCost: 7,  sellPrice: 26, favSeason: 2, favSpeed: 1.4, offSpeed: 0.8, leaf: '#5a9e3f', fruit: '#ef7d1a' },
  { id: 'moonmelon', name: 'Moonmelon', growDays: 7, seedCost: 12, sellPrice: 45, favSeason: 3, favSpeed: 1.6, offSpeed: 0.5, leaf: '#8fb8a8', fruit: '#eaf6ff' },
];

export const cropById = (id) => CROPS.find((c) => c.id === id);

export function seasonIndexOfDay(day) {
  return Math.floor(((day - 1) % DAYS_PER_YEAR) / DAYS_PER_SEASON);
}

export function growthSpeed(crop, seasonIdx) {
  return seasonIdx === crop.favSeason ? crop.favSpeed : crop.offSpeed;
}

// Screen layout: the garden is the hero in the middle, tools on the
// left, contracts and harvest on the right, the year calendar under
// the beds. Input hit-tests exactly these rectangles.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: CANVAS_W, h: 64 },
  leftPanel: { x: 10, y: 74, w: 224, h: 636 },
  rightPanel: { x: 1046, y: 74, w: 224, h: 636 },
  garden: { x: 246, y: 74, w: 788, h: 514 },
  bedsX: 266,
  bedsY: 108,
  bedW: 112,
  bedH: 104,
  bedGap: 10,
  calendar: { x: 246, y: 598, w: 788, h: 112 },
  well: { x: 1006, y: 116, r: 24 },
};

export function bedRect(col, row) {
  return {
    x: LAYOUT.bedsX + col * (LAYOUT.bedW + LAYOUT.bedGap),
    y: LAYOUT.bedsY + row * (LAYOUT.bedH + LAYOUT.bedGap),
    w: LAYOUT.bedW,
    h: LAYOUT.bedH,
  };
}
