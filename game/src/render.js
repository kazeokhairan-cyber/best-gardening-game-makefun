// Sunpatch Garden — everything the player sees, painted on one canvas.
// The renderer reads the state and never changes it; every number about
// where things sit comes from LAYOUT in config.js.
import {
  BEDS, CROPS, CROP_ORDER, FIELD, FONT, GOAL_COINS, LAYOUT, PALETTE,
  SEASON_LENGTH, TOOLS, WEATHER,
} from './config.js';
import { dayInSeason, isReady, plotRect, seasonOf, stageOf } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = PALETTE.panel) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawSkyAndGrass(ctx, state) {
  const season = seasonOf(state);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Sun or clouds by the weather.
  if (state.weather === 'sunny') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(1050, 40, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,77,.35)';
    ctx.beginPath(); ctx.arc(1050, 40, 38, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (const [cx, cy] of [[990, 34], [1040, 44], [950, 46]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 62, FIELD.width, FIELD.height - 62);
  // Soft grass speckles.
  ctx.fillStyle = 'rgba(0,0,0,.06)';
  for (let i = 0; i < 60; i += 1) {
    const x = (i * 211) % 1280;
    const y = 90 + ((i * 137) % 540);
    ctx.fillRect(x, y, 14, 3);
  }
}

function drawCalendar(ctx, state) {
  // Season calendar: the season's 10 days as cells, today ringed, plus the
  // season name, weather and forecast.
  const x = 430;
  const y = 10;
  const season = seasonOf(state);
  text(ctx, '☀ Sunpatch Garden', 16, 40, 26, PALETTE.ink);
  text(ctx, `${season.name} · Day ${dayInSeason(state)} of ${SEASON_LENGTH}`, x, 28, 15, PALETTE.ink);
  const today = dayInSeason(state);
  for (let d = 1; d <= SEASON_LENGTH; d += 1) {
    const cx = x + (d - 1) * 30;
    const isToday = d === today;
    const isPast = d < today;
    ctx.fillStyle = isToday ? PALETTE.gold : isPast ? '#e8dcc0' : '#fffdf4';
    roundRect(ctx, cx, 34, 26, 20, 5);
    ctx.fill();
    ctx.strokeStyle = isToday ? PALETTE.accentDark : PALETTE.panelEdge;
    ctx.lineWidth = isToday ? 2.5 : 1;
    ctx.stroke();
    text(ctx, String(d), cx + 13, 49, 12, isToday ? '#5c3a00' : PALETTE.ink, 'bold', 'center');
  }
  const w = WEATHER[state.weather];
  text(ctx, `${w.icon} ${w.name}  →  tomorrow: ${WEATHER[state.forecast].name}`, 760, 40, 13, PALETTE.muted, 'normal');
  text(ctx, `🪙 ${state.coins}`, 1240, 40, 22, PALETTE.ink, 'bold', 'right');
  text(ctx, `Goal ${state.earned}/${GOAL_COINS}`, 1240, 58, 11, PALETTE.muted, 'normal', 'right');
}

function drawTools(ctx, state) {
  const { x, y, w } = LAYOUT.tools;
  panel(ctx, x, y, w, 250);
  text(ctx, 'TOOLS  (keys 1–4)', x + 12, y + 22, 12, PALETTE.muted);
  TOOLS.forEach((tool, i) => {
    const ty = y + 34 + i * 52;
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#ffe3c2' : '#fffdf4';
    roundRect(ctx, x + 8, ty, w - 16, 46, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    const icon = { hoe: '⛏', plant: '🌱', water: '🚿', harvest: '🧺' }[tool.id];
    text(ctx, icon, x + 20, ty + 30, 20, PALETTE.ink, 'normal', 'center');
    text(ctx, tool.name, x + 36, ty + 20, 14, PALETTE.ink);
    text(ctx, tool.blurb, x + 36, ty + 37, 10, PALETTE.muted, 'normal');
    text(ctx, tool.key, x + w - 20, ty + 20, 11, PALETTE.muted, 'normal', 'right');
  });
}

function drawShop(ctx, state) {
  const { x, y, w } = LAYOUT.shop;
  panel(ctx, x, y, w, 300);
  text(ctx, 'SEED SHOP', x + 12, y + 22, 12, PALETTE.muted);
  text(ctx, 'Seeds you own:', x + 12, y + 44, 12, PALETTE.ink);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const sy = y + 56 + i * 46;
    const selected = state.selectedCrop === id;
    ctx.fillStyle = selected ? '#e3f2d5' : '#fffdf4';
    roundRect(ctx, x + 8, sy, w - 16, 40, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.green : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    drawCropIcon(ctx, id, 1, x + 26, sy + 20, 11);
    text(ctx, crop.name, x + 42, sy + 17, 13, PALETTE.ink);
    text(ctx, `${crop.seedPrice}🪙 · ${crop.days}d`, x + 42, sy + 33, 10, PALETTE.muted, 'normal');
    text(ctx, `×${state.seeds[id]}`, x + w - 18, sy + 24, 14, state.seeds[id] > 0 ? PALETTE.green : '#c0392b', 'bold', 'right');
  });
}

/** A small crop drawing used in the shop; stage 1 = tiny sprout. */
function drawCropIcon(ctx, cropId, stage, cx, cy, size) {
  drawCrop(ctx, cropId, stage, cx, cy, size, 1);
}

/** Draw one crop at a growth stage, centred on (cx, cy). size ~ plant radius. */
export function drawCrop(ctx, cropId, stage, cx, cy, size, growth = 1) {
  const crop = CROPS[cropId];
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-6, 2], [0, -2], [6, 2]]) {
      ctx.beginPath(); ctx.arc(cx + dx * size / 12, cy + dy * size / 12, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const h = size * (0.5 + stage * 0.35);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = Math.max(2, size / 8);
  ctx.beginPath(); ctx.moveTo(cx, cy + size * 0.4); ctx.lineTo(cx, cy + size * 0.4 - h); ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * size * 0.35, cy - h * 0.45, size * 0.32, size * 0.16, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    // A second pair of leaves as it grows.
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + dir * size * 0.28, cy - h * 0.75, size * 0.24, size * 0.12, dir * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage >= 3) {
    // Buds, then the fruit itself.
    ctx.fillStyle = stage >= 4 ? crop.fruit : '#f5e6a3';
    const r = size * (stage >= 4 ? 0.42 : 0.22);
    ctx.beginPath(); ctx.arc(cx, cy - h - size * 0.1, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (stage >= 4 && cropId === 'sunflower') {
    // Sunflower face: dark centre ringed with petals.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath(); ctx.arc(cx, cy - h - size * 0.1, size * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    for (let p = 0; p < 8; p += 1) {
      const a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * size * 0.36, cy - h - size * 0.1 + Math.sin(a) * size * 0.36, size * 0.14, size * 0.07, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage >= 4) {
    // Ripe glow: a soft gold ring so "ready" reads at a glance.
    ctx.strokeStyle = 'rgba(242,183,5,.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy - h * 0.4, size * 0.75, 0, Math.PI * 2); ctx.stroke();
  }
  void growth;
}

function drawPlot(ctx, state, index) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const hovered = state.hoverPlot === index;
  if (!plot.tilled) {
    // Untilled grass: clearly darker than the lawn, with a dashed edge and
    // a sprout mark, so a plot you can till never hides in the grass.
    ctx.fillStyle = '#5da23e';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.font = `20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('🌿', r.x + r.w / 2, r.y + r.h / 2 + 8);
  } else {
    const wet = plot.moisture / 100;
    ctx.fillStyle = mixSoil(wet);
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 3; f += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
      ctx.stroke();
    }
    // Moisture bar along the bottom.
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    roundRect(ctx, r.x + 8, r.y + r.h - 12, r.w - 16, 6, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.water;
    roundRect(ctx, r.x + 8, r.y + r.h - 12, (r.w - 16) * wet, 6, 3);
    ctx.fill();
    if (plot.crop) {
      drawCrop(ctx, plot.crop, stageOf(plot), r.x + r.w / 2, r.y + r.h / 2 + 6, Math.min(r.w, r.h) * 0.42, plot.growth);
      if (isReady(plot)) {
        text(ctx, 'READY!', r.x + r.w / 2, r.y + 16, 11, '#fff', 'bold', 'center');
      } else {
        text(ctx, `${Math.round(plot.growth * 100)}%`, r.x + r.w / 2, r.y + 16, 11, 'rgba(255,255,255,.9)', 'bold', 'center');
      }
    }
  }
  if (hovered) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
    ctx.stroke();
  }
  // Fresh-water droplets.
  if (plot.justWatered > 0) {
    ctx.fillStyle = 'rgba(74,168,221,.9)';
    for (const d of state.droplets) {
      ctx.beginPath(); ctx.arc(d.x, d.y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function mixSoil(wet) {
  // Dry tan soil darkens toward wet brown.
  const dry = [169, 128, 90];
  const wetC = [111, 74, 44];
  const c = dry.map((v, i) => Math.round(v + (wetC[i] - v) * wet));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawGarden(ctx, state) {
  const { x, y, w, h } = LAYOUT.garden;
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 12);
  ctx.fill();
  for (let i = 0; i < BEDS.plots; i += 1) drawPlot(ctx, state, i);
  // The gardener stands at the foot of the beds, watering can in hand.
  drawGardener(ctx, state);
  // Harvest sparkles.
  ctx.fillStyle = '#ffd94d';
  for (const s of state.sparkles) {
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGardener(ctx, state) {
  const gx = state.gardenerX;
  const gy = LAYOUT.garden.y + LAYOUT.garden.h - 8;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(gx, gy + 26, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Body: green overalls, straw hat.
  ctx.fillStyle = '#3f7d2e';
  roundRect(ctx, gx - 13, gy - 6, 26, 30, 8); ctx.fill();
  ctx.fillStyle = '#f2c184';
  ctx.beginPath(); ctx.arc(gx, gy - 14, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.ellipse(gx, gy - 22, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a53a';
  ctx.beginPath(); ctx.arc(gx, gy - 24, 9, Math.PI, 0); ctx.fill();
  // Smile.
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(gx, gy - 12, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Watering can in hand when the water tool is selected.
  if (state.tool === 'water') {
    ctx.fillStyle = '#4aa8dd';
    roundRect(ctx, gx + 12, gy + 2, 18, 12, 3); ctx.fill();
    ctx.strokeStyle = '#2f7fb0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(gx + 28, gy + 6); ctx.lineTo(gx + 40, gy - 2); ctx.stroke();
    ctx.fillStyle = '#7cc4ec';
    ctx.beginPath(); ctx.arc(gx + 41, gy - 3, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBasket(ctx, state) {
  const { x, y, w } = LAYOUT.basket;
  panel(ctx, x, y, w, 300);
  text(ctx, 'HARVEST BASKET', x + 12, y + 22, 12, PALETTE.muted);
  let total = 0;
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const by = y + 40 + i * 34;
    drawCropIcon(ctx, id, 4, x + 24, by + 8, 9);
    text(ctx, crop.plural, x + 40, by + 14, 13, PALETTE.ink);
    text(ctx, `×${state.basket[id]}`, x + w - 14, by + 14, 13, PALETTE.ink, 'bold', 'right');
    total += state.basket[id] * crop.sellPrice;
  });
  text(ctx, `Basket value: ${total} coins`, x + 12, y + 40 + 5 * 34 + 8, 13, PALETTE.ink);
  const { x: sx, y: sy, w: sw, h: sh } = LAYOUT.sellAll;
  ctx.fillStyle = total > 0 ? PALETTE.accent : '#cbb98f';
  roundRect(ctx, sx, sy, sw, sh, 8); ctx.fill();
  text(ctx, `Sell all (+${total} 🪙)`, sx + sw / 2, sy + 23, 14, '#fff', 'bold', 'center');
}

function drawInfo(ctx, state) {
  const { x, y, w } = LAYOUT.info;
  panel(ctx, x, y, w, 250);
  text(ctx, 'GARDEN NOTES', x + 12, y + 22, 12, PALETTE.muted);
  const tool = TOOLS.find((t) => t.id === state.tool);
  const lines = [
    `Tool: ${tool.name} — ${tool.blurb}.`,
    `Seed in hand: ${CROPS[state.selectedCrop].name}. ${CROPS[state.selectedCrop].blurb}`,
    `Season: ${seasonOf(state).name} — ${CROPS[state.selectedCrop].name} grows ${seasonOf(state).id === CROPS[state.selectedCrop].best ? 'fastest' : seasonOf(state).id === CROPS[state.selectedCrop].worst ? 'slowest' : 'normally'} now.`,
    'Watered soil grows; dry soil barely creeps. Rain soaks every bed.',
    `Goal: earn ${GOAL_COINS} coins. Earned so far: ${state.earned}.`,
  ];
  let ly = y + 46;
  for (const line of lines) {
    ly = wrapText(ctx, line, x + 12, ly, w - 24, 12, PALETTE.ink);
    ly += 5;
  }
  if (state.dayReport) {
    text(ctx, `— Day ${state.dayReport.day} report —`, x + 12, y + 196, 11, PALETTE.muted, 'normal');
    text(ctx, state.dayReport.lines.join('. ') + '.', x + 12, y + 216, 12, PALETTE.ink, 'normal');
  }
}

function wrapText(ctx, str, x, y, maxW, size, color) {
  ctx.fillStyle = color;
  ctx.font = `normal ${size}px ${FONT}`;
  ctx.textAlign = 'left';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += size + 4;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + size + 2;
}

function drawFooter(ctx, state) {
  const { x, y } = LAYOUT.footer;
  text(ctx, 'Click a bed to use the tool · 1–4 tools · Click a seed to buy & select · Enter ends the day · M mutes sound', x + 12, y + 26, 13, '#fff', 'normal');
  if (state.toastT > 0) {
    ctx.fillStyle = 'rgba(61,44,20,.92)';
    const tw = Math.min(900, ctx.measureText(state.toast).width + 32);
    roundRect(ctx, (FIELD.width - tw) / 2, y + 38, tw, 28, 14);
    ctx.fill();
    text(ctx, state.toast, FIELD.width / 2, y + 57, 13, '#ffe9b8', 'normal', 'center');
  }
  // End Day button.
  const b = LAYOUT.endDay;
  ctx.fillStyle = PALETTE.green;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = '#2f5e22'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '🌙 End Day (Enter)', b.x + b.w / 2, b.y + 29, 15, '#fff', 'bold', 'center');
  // Mute button.
  const m = LAYOUT.mute;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, m.x, m.y, m.w, m.h, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, state.muted ? '🔇' : '🔊', m.x + m.w / 2, m.y + 30, 18, PALETTE.ink, 'normal', 'center');
  if (state.goalReached) {
    ctx.fillStyle = 'rgba(242,183,5,.95)';
    roundRect(ctx, 340, 300, 600, 90, 16); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '🎉 Season goal reached! 🎉', 640, 340, 30, '#5c3a00', 'bold', 'center');
    text(ctx, `You earned ${state.earned} coins. Keep growing — or press R to start a fresh season.`, 640, 368, 15, '#5c3a00', 'normal', 'center');
  }
}

/** Paint one frame. */
export function render(ctx, state) {
  drawSkyAndGrass(ctx, state);
  drawCalendar(ctx, state);
  drawTools(ctx, state);
  drawShop(ctx, state);
  drawGarden(ctx, state);
  drawBasket(ctx, state);
  drawInfo(ctx, state);
  drawFooter(ctx, state);
}
