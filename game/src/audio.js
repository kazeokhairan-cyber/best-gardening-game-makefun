// Sunpatch Garden — tiny synth sounds, made with the Web Audio API.
// No audio files: every sound is a few oscillators shaped in code.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  try {
    const ac = ensureCtx();
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch { /* audio is decoration; never break the game */ }
}

function noise(dur, vol, when = 0, lowpass = 1200) {
  if (muted) return;
  try {
    const ac = ensureCtx();
    const t0 = ac.currentTime + when;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  } catch { /* ignore */ }
}

/** Play a named game sound. Unknown names are silent. */
export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'till': noise(0.18, 0.25, 0, 700); tone(140, 0.12, 'triangle', 0.12, 0, 90); break;
    case 'plant': tone(520, 0.12, 'sine', 0.16, 0, 780); tone(780, 0.1, 'sine', 0.1, 0.08); break;
    case 'water': noise(0.45, 0.18, 0, 2400); tone(880, 0.3, 'sine', 0.05, 0.05, 440); break;
    case 'harvest': tone(660, 0.1, 'triangle', 0.18); tone(880, 0.12, 'triangle', 0.18, 0.09); tone(1320, 0.16, 'triangle', 0.14, 0.18); break;
    case 'buy': tone(990, 0.09, 'square', 0.07); tone(1320, 0.12, 'square', 0.06, 0.07); break;
    case 'sell': tone(523, 0.1, 'triangle', 0.16); tone(659, 0.1, 'triangle', 0.16, 0.08); tone(784, 0.2, 'triangle', 0.18, 0.16); break;
    case 'denied': tone(180, 0.16, 'square', 0.08, 0, 140); break;
    case 'day': tone(392, 0.14, 'sine', 0.14); tone(523, 0.14, 'sine', 0.14, 0.12); tone(659, 0.22, 'sine', 0.14, 0.24); break;
    case 'goal': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.16, i * 0.12)); break;
    default: break;
  }
}
