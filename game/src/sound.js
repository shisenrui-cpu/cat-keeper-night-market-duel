// sound.js — tiny pentatonic plucks with WebAudio; no audio files, works offline.
let ctx = null;
let muted = false;

const NOTES = { metal: 784, wood: 587, earth: 440, water: 523, fire: 659, wild: 880, peek: 988 };

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function pluck(freq, delay = 0, length = 0.34, gain = 0.16) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t + length);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function playCardSound(element) { pluck(NOTES[element] || 523); }
export function playWinSound(streak = 1) {
  [523, 659, 784].forEach((f, i) => pluck(f * (1 + Math.min(streak, 4) * 0.03), i * 0.09, 0.4, 0.15));
}
export function playLoseSound() { pluck(330, 0, 0.4, 0.13); pluck(262, 0.14, 0.5, 0.13); }
export function playDrawSound() { pluck(440, 0, 0.3, 0.11); pluck(440, 0.16, 0.3, 0.11); }
export function playFanfare() {
  [523, 587, 659, 784, 880, 1047].forEach((f, i) => pluck(f, i * 0.13, 0.55, 0.16));
}
export function toggleMuted() { muted = !muted; return muted; }
export function isMuted() { return muted; }
