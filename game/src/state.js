// Sunpatch Garden — the garden itself: plots, crops, water, seasons, money.
// Every rule lives here; the renderer only paints what this module says, and
// the input only calls these actions. Nothing here touches the DOM or canvas.

import {
  BEDS, CROPS, CROP_ORDER, GOAL_COINS, SEASONS, SEASON_LENGTH,
  START_COINS, START_SEEDS, STAGE_CUTS, WATER, WEATHER,
} from './config.js';

export const TOOL_HOE = 'hoe';
export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';

/** A fresh plot: untilled grass, nothing planted, bone dry. */
export function freshPlot() {
  return { tilled: false, crop: null, stage: 0, growth: 0, moisture: 0, justWatered: 0 };
}

export function createState(random) {
  const state = {
    random,
    day: 1,
    seasonIndex: 0,
    coins: START_COINS,
    earned: 0,
    seeds: { ...START_SEEDS },
    basket: {},
    plots: Array.from({ length: BEDS.plots }, freshPlot),
    tool: TOOL_WATER,
    selectedCrop: 'tomato',
    weather: 'sunny',
    forecast: 'sunny',
    hoverPlot: -1,
    hoverX: 0,
    hoverY: 0,
    toast: 'Welcome to Sunpatch Garden! Till a plot, plant a seed, water it.',
    toastT: 0,
    gardenerX: 600,
    gardenerTargetX: 600,
    droplets: [],
    sparkles: [],
    dayReport: null,
    goalReached: false,
    muted: false,
    started: false,
  };
  for (const id of CROP_ORDER) state.basket[id] = 0;
  state.forecast = rollWeather(random);
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

/** Day number inside the current season, 1..SEASON_LENGTH. */
export function dayInSeason(state) {
  return ((state.day - 1) % SEASON_LENGTH) + 1;
}

export function stageOf(plot) {
  if (!plot.crop) return 0;
  let stage = 0;
  for (let i = 0; i < STAGE_CUTS.length; i += 1) {
    if (plot.growth >= STAGE_CUTS[i]) stage = i;
  }
  return stage;
}

export function isReady(plot) {
  return plot.crop !== null && plot.growth >= 1;
}

/** Growth multiplier for a crop in the current season (best 1.5, worst 0.6). */
export function seasonFactor(state, cropId) {
  const crop = CROPS[cropId];
  const season = seasonOf(state);
  let factor = 1;
  if (crop.best === season.id) factor = 1.5;
  else if (crop.worst === season.id) factor = 0.6;
  if (season.id === 'winter') factor *= 0.55;
  return factor;
}

/** Growth multiplier from soil moisture (wet grows, dry barely creeps). */
export function moistureFactor(plot) {
  if (plot.moisture >= 50) return 1;
  if (plot.moisture > 0) return WATER.growthThirsty;
  return WATER.growthDry;
}

function rollWeather(random) {
  const roll = random.next();
  let acc = 0;
  for (const id of Object.keys(WEATHER)) {
    acc += WEATHER[id].chance;
    if (roll < acc) return id;
  }
  return 'sunny';
}

function say(state, message) {
  state.toast = message;
  state.toastT = 6;
}

/** Apply the current tool to a plot. Returns 'ok' | 'noop' | 'denied' + a sound name. */
export function applyTool(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return { result: 'noop', sound: null };
  if (state.tool === TOOL_HOE) return till(state, plot);
  if (state.tool === TOOL_PLANT) return plant(state, plot);
  if (state.tool === TOOL_WATER) return water(state, plot, plotIndex);
  return harvest(state, plot, plotIndex);
}

function till(state, plot) {
  if (plot.tilled) return { result: 'noop', sound: null };
  plot.tilled = true;
  plot.moisture = 20;
  say(state, 'Tilled a fresh bed. Now plant a seed!');
  return { result: 'ok', sound: 'till' };
}

function plant(state, plot) {
  if (!plot.tilled) {
    say(state, 'Till the grass first — pick the hoe (1).');
    return { result: 'denied', sound: 'denied' };
  }
  if (plot.crop) {
    say(state, `Something is already growing here (${CROPS[plot.crop].name}).`);
    return { result: 'denied', sound: 'denied' };
  }
  const cropId = state.selectedCrop;
  if (state.seeds[cropId] <= 0) {
    say(state, `Out of ${CROPS[cropId].name} seeds — buy more in the seed shop!`);
    return { result: 'denied', sound: 'denied' };
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.stage = 0;
  say(state, `Planted ${CROPS[cropId].name}. Water it so it grows!`);
  return { result: 'ok', sound: 'plant' };
}

function water(state, plot, plotIndex) {
  if (!plot.tilled) {
    say(state, 'Nothing to water here — till and plant first.');
    return { result: 'denied', sound: 'denied' };
  }
  if (plot.moisture >= 95) {
    say(state, 'This soil is already soaked.');
    return { result: 'noop', sound: null };
  }
  plot.moisture = Math.min(100, plot.moisture + WATER.add);
  plot.justWatered = 1;
  spawnDroplets(state, plotIndex);
  say(state, plot.crop ? `Watered the ${CROPS[plot.crop].name}. It will grow overnight.` : 'Watered the soil. Plant a seed in it!');
  return { result: 'ok', sound: 'water' };
}

function harvest(state, plot, plotIndex) {
  if (!plot.crop) {
    say(state, 'Nothing growing here to pick.');
    return { result: 'denied', sound: 'denied' };
  }
  if (!isReady(plot)) {
    say(state, `${CROPS[plot.crop].name} is ${Math.round(plot.growth * 100)}% grown — not ripe yet.`);
    return { result: 'denied', sound: 'denied' };
  }
  const cropId = plot.crop;
  state.basket[cropId] += 1;
  spawnSparkles(state, plotIndex);
  plot.crop = null;
  plot.growth = 0;
  plot.stage = 0;
  plot.moisture = Math.max(0, plot.moisture - 20);
  say(state, `Picked a ${CROPS[cropId].name}! Sell it from the basket for ${CROPS[cropId].sellPrice} coins.`);
  return { result: 'ok', sound: 'harvest' };
}

/** Buy one seed of a crop; also selects it. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  state.selectedCrop = cropId;
  if (state.coins < crop.seedPrice) {
    say(state, `A ${crop.name} seed costs ${crop.seedPrice} coins — you have ${state.coins}.`);
    return { result: 'denied', sound: 'denied' };
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  say(state, `Bought a ${crop.name} seed for ${crop.seedPrice} coins.`);
  return { result: 'ok', sound: 'buy' };
}

/** Sell everything in the basket. Returns the coins earned. */
export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    total += state.basket[id] * CROPS[id].sellPrice;
    count += state.basket[id];
    state.basket[id] = 0;
  }
  if (count === 0) {
    say(state, 'The basket is empty — harvest ripe crops first!');
    return { result: 'denied', sound: 'denied', earned: 0 };
  }
  state.coins += total;
  state.earned += total;
  say(state, `Sold ${count} crop${count === 1 ? '' : 's'} for ${total} coins!`);
  if (state.earned >= GOAL_COINS && !state.goalReached) {
    state.goalReached = true;
    say(state, `Goal reached — ${GOAL_COINS} coins earned this season!`);
  }
  return { result: 'ok', sound: 'sell', earned: total };
}

/**
 * End the day: crops grow (or creep) by water and season, soil dries, rain
 * soaks everything, the calendar turns, and tomorrow's weather is drawn.
 * Returns a short report of what happened overnight.
 */
export function endDay(state) {
  let grew = 0;
  let ripened = 0;
  const rained = WEATHER[state.weather].rain;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (rained) plot.moisture = 100;
    const before = plot.growth;
    const rate = (1 / CROPS[plot.crop].days) * moistureFactor(plot) * seasonFactor(state, plot.crop);
    plot.growth = Math.min(1, plot.growth + rate);
    plot.stage = stageOf(plot);
    if (plot.growth > before) grew += 1;
    if (before < 1 && plot.growth >= 1) ripened += 1;
    plot.moisture = Math.max(0, plot.moisture - WATER.nightlyLoss);
    plot.justWatered = 0;
  }
  state.day += 1;
  if (dayInSeason(state) === 1 && state.day > 1) {
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
  }
  state.weather = state.forecast;
  state.forecast = rollWeather(state.random);
  const season = seasonOf(state);
  const bits = [];
  if (rained) bits.push('Rain soaked every bed');
  if (ripened > 0) bits.push(`${ripened} crop${ripened === 1 ? '' : 's'} ripened`);
  else if (grew > 0) bits.push(`${grew} crop${grew === 1 ? '' : 's'} grew overnight`);
  else bits.push('A quiet night in the garden');
  bits.push(`Tomorrow: ${WEATHER[state.forecast].name.toLowerCase()}`);
  state.dayReport = {
    day: state.day,
    season: season.name,
    weather: WEATHER[state.weather].name,
    lines: bits,
  };
  say(state, `Day ${state.day} — ${season.name}. ${bits.join('. ')}.`);
  return state.dayReport;
}

/** Where a plot sits on the canvas (its top-left corner and size). */
export function plotRect(index) {
  const cols = BEDS.cols;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const area = { x: 168, y: 72, w: 896, h: 470 };
  const gap = 10;
  const w = (area.w - gap * (cols - 1)) / cols;
  const h = (area.h - gap * (BEDS.rows - 1) - 46) / BEDS.rows;
  return { x: area.x + col * (w + gap), y: area.y + row * (h + gap), w, h };
}

function plotCentre(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function spawnDroplets(state, plotIndex) {
  const c = plotCentre(plotIndex);
  for (let i = 0; i < 10; i += 1) {
    state.droplets.push({
      x: c.x - 24 + state.random.next() * 48,
      y: c.y - 30,
      vy: 90 + state.random.next() * 60,
      life: 0.5 + state.random.next() * 0.3,
    });
  }
}

function spawnSparkles(state, plotIndex) {
  const c = plotCentre(plotIndex);
  for (let i = 0; i < 12; i += 1) {
    const angle = state.random.next() * Math.PI * 2;
    state.sparkles.push({
      x: c.x, y: c.y,
      vx: Math.cos(angle) * 60, vy: Math.sin(angle) * 60 - 30,
      life: 0.7,
    });
  }
}

/** Advance particles and the toast timer by dt seconds. */
export function tickEffects(state, dt) {
  if (state.toastT > 0) state.toastT -= dt;
  for (const d of state.droplets) {
    d.y += d.vy * dt;
    d.life -= dt;
  }
  state.droplets = state.droplets.filter((d) => d.life > 0);
  for (const s of state.sparkles) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 120 * dt;
    s.life -= dt;
  }
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
  // The gardener ambles toward the plot the mouse is over.
  const dx = state.gardenerTargetX - state.gardenerX;
  state.gardenerX += dx * Math.min(1, dt * 4);
}
