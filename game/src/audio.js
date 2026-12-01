// Sound: every effect is synthesised with WebAudio, no audio files.
// A soft pad chord follows the season; planting thocks, water splashes,
// harvests pluck and coins chime. Starts on the first interaction.

let ctx = null;
let master = null;
let muted = false;
let padNodes = [];
let padTimer = 0;
let padSeason = -1;

const SEASON_CHORDS = [
  [261.6, 329.6, 392.0], // spring C
  [293.7, 370.0, 440.0], // summer D
  [220.0, 261.6, 329.6], // autumn Am
  [196.0, 246.9, 293.7], // winter G
];

export function initAudio() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', gain = 0.15, slideTo = null) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, filterFreq, gain = 0.12) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export const sfxPlant = () => { tone(180, 0.12, 'triangle', 0.2, 90); noiseBurst(0.08, 900, 0.06); };
export const sfxWater = () => { noiseBurst(0.35, 1600, 0.14); tone(520, 0.18, 'sine', 0.05, 300); };
export const sfxHarvest = () => { tone(523, 0.12, 'triangle', 0.16); setTimeout(() => tone(659, 0.12, 'triangle', 0.16), 60); setTimeout(() => tone(784, 0.2, 'triangle', 0.18), 120); };
export const sfxCoin = () => { tone(988, 0.1, 'square', 0.06); setTimeout(() => tone(1319, 0.22, 'square', 0.06), 55); };
export const sfxGolden = () => { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.14), i * 70)); };
export const sfxPop = () => tone(340, 0.08, 'sine', 0.1, 520);
export const sfxError = () => tone(140, 0.16, 'sawtooth', 0.07, 110);
export const sfxDay = () => { tone(392, 0.3, 'sine', 0.1); setTimeout(() => tone(523, 0.4, 'sine', 0.1), 140); };
export const sfxRefill = () => { noiseBurst(0.25, 1200, 0.1); tone(440, 0.15, 'sine', 0.06, 660); };

function startPad(seasonIdx) {
  stopPad();
  if (!ctx) return;
  padSeason = seasonIdx;
  const chord = SEASON_CHORDS[seasonIdx];
  for (const freq of chord) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    g.gain.value = 0.0;
    g.gain.linearRampToValueAtTime(0.028, ctx.currentTime + 1.5);
    osc.connect(filter).connect(g).connect(master);
    osc.start();
    padNodes.push({ osc, g });
  }
}

function stopPad() {
  for (const { osc, g } of padNodes) {
    try {
      g.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.4);
      osc.stop(ctx.currentTime + 0.5);
    } catch { /* already stopped */ }
  }
  padNodes = [];
}

// Called every frame; keeps the season pad alive and re-voices it when
// the season turns.
export function updateMusic(seasonIdx, dt) {
  if (!ctx || muted) return;
  padTimer -= dt;
  if (padSeason !== seasonIdx || padTimer <= 0) {
    startPad(seasonIdx);
    padTimer = 14;
  }
}
