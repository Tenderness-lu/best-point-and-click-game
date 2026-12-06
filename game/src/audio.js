// audio.js — every sound is synthesised with WebAudio; no audio files.
// A soft sea-wind chord loops underneath, and each verb gets a small motif.

let ctx = null;
let master = null;
let ambientStarted = false;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startSeaWind();
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function startSeaWind() {
  if (!ctx || ambientStarted) return;
  ambientStarted = true;
  // Two detuned low sines breathing slowly: gulls-and-surf without samples.
  for (const freq of [98, 147.3]) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.value = 0.035;
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(g.gain);
    osc.connect(g).connect(master);
    osc.start();
    lfo.start();
  }
}

export function sfx(name) {
  if (!ctx) return;
  const t = ctx.currentTime;
  if (name === 'pickup') { tone(660, t, 0.14, 'triangle'); tone(880, t + 0.09, 0.18, 'triangle'); }
  else if (name === 'talk') { tone(392, t, 0.1, 'triangle', 0.1); tone(440, t + 0.08, 0.1, 'triangle', 0.1); }
  else if (name === 'splash') { tone(220, t, 0.25, 'sine', 0.2); tone(174, t + 0.1, 0.3, 'sine', 0.16); }
  else if (name === 'buzz') { tone(185, t, 0.35, 'sawtooth', 0.07); tone(196, t + 0.12, 0.3, 'sawtooth', 0.07); }
  else if (name === 'sting') { tone(1244, t, 0.16, 'square', 0.08); tone(830, t + 0.1, 0.22, 'square', 0.08); }
  else if (name === 'unlock') { tone(523, t, 0.12, 'triangle'); tone(784, t + 0.11, 0.2, 'triangle'); }
  else if (name === 'brew') { tone(330, t, 0.3, 'sine', 0.14); tone(415, t + 0.16, 0.3, 'sine', 0.14); tone(494, t + 0.32, 0.4, 'sine', 0.14); }
  else if (name === 'lamp') { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, t + i * 0.14, 0.55, 'triangle', 0.18)); }
  else if (name === 'step') { tone(140, t, 0.05, 'sine', 0.05); }
  else if (name === 'no') { tone(233, t, 0.16, 'triangle', 0.12); tone(220, t + 0.12, 0.2, 'triangle', 0.12); }
}
