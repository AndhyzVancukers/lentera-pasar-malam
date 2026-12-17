// Tiny WebAudio chimes for Lentera Pasar Malam: no audio files, every
// sound is a few oscillators shaped by a short gain envelope.
let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', volume = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function playFound(streak) {
  const base = 660 + Math.min(streak, 8) * 40;
  tone(base, 0, 0.16, 'sine', 0.14);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.12);
}

export function playMiss() {
  tone(196, 0, 0.18, 'triangle', 0.1);
  tone(147, 0.08, 0.22, 'triangle', 0.09);
}

export function playHint() {
  tone(880, 0, 0.14, 'sine', 0.08);
  tone(1175, 0.1, 0.18, 'sine', 0.08);
}

export function playComplete() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.34, 'sine', 0.13));
}

export function playClick() {
  tone(440, 0, 0.07, 'triangle', 0.06);
}
