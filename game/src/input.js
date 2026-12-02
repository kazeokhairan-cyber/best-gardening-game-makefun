// Sunpatch Garden — mouse and keyboard input. It translates clicks and keys
// into state actions and never draws anything itself.
import { CROP_ORDER, LAYOUT, TOOLS } from './config.js';
import { applyTool, buySeed, endDay, plotRect, sellAll } from './state.js';
import { playSound, setMuted } from './audio.js';

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function plotAt(x, y, state) {
  for (let i = 0; i < state.plots.length; i += 1) {
    if (inside(x, y, plotRect(i))) return i;
  }
  return -1;
}

function toolAt(x, y) {
  const { x: tx, y: ty, w } = LAYOUT.tools;
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (inside(x, y, { x: tx + 8, y: ty + 34 + i * 52, w: w - 16, h: 46 })) return TOOLS[i].id;
  }
  return null;
}

function shopAt(x, y) {
  const { x: sx, y: sy, w } = LAYOUT.shop;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (inside(x, y, { x: sx + 8, y: sy + 56 + i * 46, w: w - 16, h: 40 })) return CROP_ORDER[i];
  }
  return null;
}

function afterAction(state, outcome) {
  if (outcome && outcome.sound) playSound(outcome.sound);
}

/** Handle a click at canvas coordinates (x, y). */
export function handleClick(state, x, y) {
  const toolId = toolAt(x, y);
  if (toolId) {
    state.tool = toolId;
    return;
  }
  const cropId = shopAt(x, y);
  if (cropId) {
    afterAction(state, buySeed(state, cropId));
    return;
  }
  if (inside(x, y, LAYOUT.sellAll)) {
    const outcome = sellAll(state);
    afterAction(state, outcome);
    if (outcome.earned > 0 && state.goalReached) playSound('goal');
    return;
  }
  if (inside(x, y, LAYOUT.endDay)) {
    endDay(state);
    playSound('day');
    return;
  }
  if (inside(x, y, LAYOUT.mute)) {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  const plotIndex = plotAt(x, y, state);
  if (plotIndex >= 0) {
    state.gardenerTargetX = x;
    afterAction(state, applyTool(state, plotIndex));
  }
}

/** Handle a mouse move (hover highlight + gardener follows the pointer). */
export function handleMove(state, x, y) {
  state.hoverPlot = plotAt(x, y, state);
  state.hoverX = x;
  state.hoverY = y;
  if (state.hoverPlot >= 0) state.gardenerTargetX = x;
}

/** Handle a key press. Returns true when the game used the key. */
export function handleKey(state, key, onRestart) {
  const lower = key.toLowerCase();
  if (lower >= '1' && lower <= '4') {
    state.tool = TOOLS[Number(lower) - 1].id;
    return true;
  }
  if (key === 'Enter') {
    endDay(state);
    playSound('day');
    return true;
  }
  if (lower === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return true;
  }
  if (lower === 'r') {
    onRestart();
    return true;
  }
  return false;
}
