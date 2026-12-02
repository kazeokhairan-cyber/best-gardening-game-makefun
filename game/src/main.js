// Sunpatch Garden — bootstrap: build the state, run the frame loop, wire
// input, and stage the garden for screenshots (?shot=start|play|end).
import { FIELD } from './config.js';
import { createRandom } from './random.js';
import { createState, tickEffects } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, handleMove } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || Date.now() % 2147483647);
const random = createRandom(seed);

let state = createState(random);
state.started = true;

function scaleCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  handleClick(state, p.x, p.y);
});
canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  handleMove(state, p.x, p.y);
});
window.addEventListener('keydown', (event) => {
  if (handleKey(state, event.key, restart)) event.preventDefault();
});

function restart() {
  state = createState(createRandom(Date.now() % 2147483647));
  state.started = true;
}

/** Stage a garden for a screenshot: till beds, plant a spread of crops at
 *  several growth stages, water some, leave some ripe to pick. */
function stageShot(kind) {
  const plan = kind === 'end'
    ? [ // A late-season garden: most beds ripe, basket full.
      { crop: 'pumpkin', growth: 1 }, { crop: 'tomato', growth: 1 },
      { crop: 'sunflower', growth: 1 }, { crop: 'carrot', growth: 1 },
      { crop: 'lettuce', growth: 1 }, { crop: 'tomato', growth: 0.9 },
      { crop: 'pumpkin', growth: 0.8 }, { crop: 'carrot', growth: 1 },
    ]
    : [ // A mid-season garden: every stage of growth on show.
      { crop: 'lettuce', growth: 1 }, { crop: 'carrot', growth: 0.8 },
      { crop: 'tomato', growth: 0.6 }, { crop: 'sunflower', growth: 0.45 },
      { crop: 'pumpkin', growth: 0.3 }, { crop: 'lettuce', growth: 0.1 },
      { crop: 'tomato', growth: 1 }, { crop: 'carrot', growth: 0.55 },
    ];
  const rows = [0, 1, 2];
  if (kind !== 'start') {
    for (const row of rows) {
      for (let col = 0; col < 8; col += 1) {
        const i = row * 8 + col;
        const slot = plan[(row * 8 + col) % plan.length];
        state.plots[i].tilled = true;
        state.plots[i].crop = slot.crop;
        state.plots[i].growth = slot.growth;
        state.plots[i].stage = slot.growth >= 1 ? 4 : slot.growth >= 0.74 ? 3 : slot.growth >= 0.48 ? 2 : slot.growth >= 0.22 ? 1 : 0;
        state.plots[i].moisture = col % 3 === 0 ? 90 : 55;
      }
    }
  }
  if (kind === 'end') {
    state.day = 8;
    state.coins = 214;
    state.earned = 312;
    state.basket = { lettuce: 3, carrot: 2, tomato: 4, sunflower: 1, pumpkin: 1 };
    state.tool = 'harvest';
    state.selectedCrop = 'pumpkin';
  } else if (kind === 'play') {
    state.day = 3;
    state.coins = 74;
    state.earned = 48;
    state.basket = { lettuce: 1, carrot: 0, tomato: 2, sunflower: 0, pumpkin: 0 };
    state.tool = 'water';
    state.selectedCrop = 'tomato';
    state.gardenerX = 700;
    state.gardenerTargetX = 700;
  } else {
    // start: a fresh garden, first seeds in the ground.
    state.plots[0].tilled = true;
    state.plots[0].crop = 'lettuce';
    state.plots[0].growth = 0.05;
    state.plots[0].moisture = 80;
    state.plots[1].tilled = true;
    state.plots[1].crop = 'tomato';
    state.plots[1].growth = 0;
    state.plots[1].moisture = 60;
    state.tool = 'water';
    state.selectedCrop = 'tomato';
    state.gardenerX = 480;
    state.gardenerTargetX = 480;
  }
}

const shot = params.get('shot');
if (shot === 'start' || shot === 'play' || shot === 'end') stageShot(shot);

scaleCanvas();
window.addEventListener('resize', scaleCanvas);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tickEffects(state, dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
