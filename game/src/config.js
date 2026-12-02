// Sunpatch Garden — every tuning number, crop, season and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** Garden beds: 3 beds of 8 plots. */
export const BEDS = { rows: 3, cols: 8, plots: 24 };

/** Days in one season; seasons run Spring, Summer, Autumn, Winter, then repeat. */
export const SEASON_LENGTH = 10;

export const SEASONS = [
  { id: 'spring', name: 'Spring', short: 'SPR', leaf: '#7ec850', sky: '#bfe8ff', grass: '#8fce62' },
  { id: 'summer', name: 'Summer', short: 'SUM', leaf: '#4da63a', sky: '#a5dcf5', grass: '#79c94f' },
  { id: 'autumn', name: 'Autumn', short: 'AUT', leaf: '#e08a3c', sky: '#ffe3b3', grass: '#a9b356' },
  { id: 'winter', name: 'Winter', short: 'WIN', leaf: '#9db8c8', sky: '#dfe9f2', grass: '#b9c4a8' },
];

/**
 * The five crops. `days` is how long one takes to ripen when watered in a
 * neutral season; `best` grows half again as fast, `worst` a little slower.
 * Winter slows everything down. Prices are in coins.
 */
export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Lettuce', plural: 'Lettuce', days: 1,
    seedPrice: 3, sellPrice: 6, best: 'spring', worst: 'winter',
    leaf: '#69c24a', fruit: '#8ed96a', blurb: 'Quick and thrifty. Loves spring.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', plural: 'Carrots', days: 2,
    seedPrice: 6, sellPrice: 12, best: 'spring', worst: 'autumn',
    leaf: '#3f9e4d', fruit: '#f07f2e', blurb: 'Sweet roots, two days in the ground.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', plural: 'Tomatoes', days: 3,
    seedPrice: 10, sellPrice: 22, best: 'summer', worst: 'winter',
    leaf: '#2f8f3e', fruit: '#e8442e', blurb: 'Sun-hungry. Summer is its season.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', plural: 'Sunflowers', days: 4,
    seedPrice: 14, sellPrice: 32, best: 'summer', worst: 'autumn',
    leaf: '#3c8a3a', fruit: '#f7c948', blurb: 'Tall, bright, and worth the wait.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', plural: 'Pumpkins', days: 5,
    seedPrice: 20, sellPrice: 55, best: 'autumn', worst: 'spring',
    leaf: '#2e7d32', fruit: '#ef8f1f', blurb: 'The autumn prize. Slow, but grand.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

/** Growth stage thresholds: growth 0..1 crosses these into stages 0..4. */
export const STAGE_CUTS = [0, 0.22, 0.48, 0.74, 1];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ready!'];

/** The tools, in toolbar order. Keys 1-4 select them. */
export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till grass' },
  { id: 'plant', name: 'Plant', key: '2', blurb: 'Sow a seed' },
  { id: 'water', name: 'Watering can', key: '3', blurb: 'Soak the soil' },
  { id: 'harvest', name: 'Harvest', key: '4', blurb: 'Pick ripe crops' },
];

/** Moisture a watering adds, and what a night takes away. */
export const WATER = { add: 100, nightlyLoss: 45, growthDry: 0.15, growthThirsty: 0.5 };

/** Weather: how likely each kind is, and what it does overnight. */
export const WEATHER = {
  sunny: { name: 'Sunny', icon: '☀', chance: 0.55, rain: false },
  cloudy: { name: 'Cloudy', icon: '☁', chance: 0.25, rain: false },
  rain: { name: 'Rainy', icon: '🌧', chance: 0.2, rain: true },
};

/** Coins the player starts with, and the season goal. */
export const START_COINS = 60;
export const GOAL_COINS = 500;
export const START_SEEDS = { lettuce: 4, carrot: 3, tomato: 2, sunflower: 1, pumpkin: 0 };

/** Where the panels sit, so the renderer and the mouse agree. */
export const LAYOUT = {
  hud: { x: 0, y: 0, w: 1280, h: 62 },
  tools: { x: 10, y: 72, w: 148, h: 250 },
  shop: { x: 10, y: 330, w: 148, h: 300 },
  garden: { x: 168, y: 72, w: 896, h: 470 },
  basket: { x: 1074, y: 72, w: 196, h: 300 },
  info: { x: 1074, y: 380, w: 196, h: 250 },
  footer: { x: 0, y: 648, w: 1280, h: 72 },
  endDay: { x: 1120, y: 660, w: 148, h: 44 },
  sellAll: { x: 1086, y: 316, w: 172, h: 34 },
  mute: { x: 1052, y: 660, w: 56, h: 44 },
  plotGap: 10,
};

export const PALETTE = {
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#3d2c14',
  muted: '#8a7a5c',
  accent: '#e07b39',
  accentDark: '#b85c22',
  green: '#4d8f3a',
  gold: '#f2b705',
  soilDry: '#a9805a',
  soilWet: '#6f4a2c',
  grass: '#8fce62',
  water: '#4aa8dd',
  sky: '#bfe8ff',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best (most coins earned in one season run) is kept. */
export const BEST_KEY = 'sunpatch-garden.best';
