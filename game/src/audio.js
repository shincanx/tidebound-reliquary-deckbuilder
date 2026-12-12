// Tiny WebAudio synth: no audio files, everything is oscillators + filtered noise.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
function ensure() {
  if (muted) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination); osc.start(); osc.stop(ac.currentTime + dur);
}
export const sfx = {
  card() { tone(520, 0.12, 'triangle', 0.05, 240); },
  hit() { tone(160, 0.18, 'sawtooth', 0.07, -90); },
  block() { tone(240, 0.14, 'square', 0.04, 60); },
  tide() { tone(330, 0.35, 'sine', 0.06, 330); },
  coin() { tone(880, 0.1, 'triangle', 0.05); setTimeout(() => tone(1320, 0.14, 'triangle', 0.05), 70); },
  hurt() { tone(110, 0.25, 'sawtooth', 0.08, -50); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.06), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.06), i * 140)); },
};
