// EMBERFALL ISLE — audio.js
// One clear job: tiny synthesised WebAudio sounds (no files, no network).
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function unlockAudio() { ac(); }
function beep(freq, dur, type = 'sine', gain = 0.12) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g); g.connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  pickup() { beep(660, 0.12, 'sine'); setTimeout(() => beep(880, 0.12, 'sine'), 70); },
  chop() { beep(180, 0.08, 'square', 0.08); },
  craft() { beep(440, 0.1, 'triangle'); setTimeout(() => beep(554, 0.1, 'triangle'), 90); setTimeout(() => beep(659, 0.14, 'triangle'), 180); },
  howl() { beep(320, 0.5, 'sawtooth', 0.05); setTimeout(() => beep(280, 0.6, 'sawtooth', 0.05), 200); },
  hurt() { beep(140, 0.25, 'sawtooth', 0.12); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.25, 'triangle'), i * 140)); },
  eat() { beep(500, 0.1, 'sine'); },
};
