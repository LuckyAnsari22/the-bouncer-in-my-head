// Little sounds, made with the browser's own synthesiser. No audio files.
let ac = null, out = null, on = true, timer = 0, step = 0;
const wake = () => { if (!ac) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return true; };
function note(f, len = 0.1, type = 'square', vol = 0.05, when = 0, slide = 0) {
  if (!on || !ac) return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
export const sfx = {
  tap: () => note(420, 0.05, 'square', 0.03), pick: () => { note(520, 0.06); note(780, 0.08, 'square', 0.04, 0.05); }, back: () => note(300, 0.08, 'square', 0.04, 0, -120),
  talk: () => note(118 + Math.random() * 40, 0.05, 'triangle', 0.1), learn: (l) => note(200 + 500 * (1 - Math.min(1, l)), 0.05, 'triangle', 0.05),
  right: () => { note(660, 0.08, 'triangle', 0.1); note(990, 0.12, 'triangle', 0.09, 0.07); }, wrong: () => note(170, 0.25, 'sawtooth', 0.05, 0, -90),
  gate: () => { for (let i = 0; i < 4; i++) note(90 + i * 12, 0.05, 'square', 0.03, i * 0.05); }, bell: () => { note(1240, 0.7, 'sine', 0.12); note(1860, 0.5, 'sine', 0.05); }, tear: () => { for (let i = 0; i < 7; i++) note(900 - i * 90, 0.03, 'sawtooth', 0.03, i * 0.018); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.22, 'triangle', 0.1, i * 0.11)),
};
// The song. It has five layers, and the club only plays the ones you have won back.
const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]];
const MELODY = [659, 0, 587, 523, 0, 587, 0, 659, 523, 0, 440, 0, 523, 0, 587, 0, 784, 0, 659, 587, 0, 659, 0, 523, 587, 0, 494, 0, 587, 0, 659, 0];
let layers = 0; export const setLayers = (n) => { layers = n; };
function hit(len, vol, when, f = 7000) { if (!on || !ac) return; const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), h = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; h.type = 'highpass'; h.frequency.value = f; g.gain.value = vol; s.connect(h).connect(g).connect(out); s.start(ac.currentTime + when); }
function play16(when) {
  const bar = Math.floor(step / 16) % 4, s = step % 16, ch = CHORDS[bar]; step++;
  if (!layers) { if (s === 0 || s === 3) note(55, 0.14, 'sine', s ? 0.05 : 0.08, when); return; }              // only a heartbeat, until the drums come back
  if (s % 4 === 0) note(130, 0.16, 'sine', 0.2, when, -90); if (s % 4 === 2) hit(0.05, 0.05, when); if (s === 4 || s === 12) hit(0.12, 0.07, when, 1800);
  if (layers > 1 && [0, 3, 6, 10, 12].includes(s)) note(ch[0] / 2, 0.17, 'triangle', 0.13, when);
  if (layers > 2 && [2, 6, 10, 14].includes(s)) for (const f of ch) note(f, 0.15, 'square', 0.014, when);
  if (layers > 3 && s % 2 === 1) note(ch[(s >> 1) % 3] * 4, 0.09, 'sine', 0.028, when);
  if (layers > 4 && s % 2 === 0) { const f = MELODY[(bar % 2) * 16 + s] || MELODY[(bar % 2) * 16 + s + 1]; if (f && MELODY[(bar % 2) * 16 + s]) note(f, 0.24, 'triangle', 0.09, when); }
}
let due = 0;
export function startMusic() { if (!wake() || timer) return; due = ac.currentTime + 0.1; timer = setInterval(() => { if (!on || document.hidden || ac.state !== 'running') { due = ac.currentTime + 0.1; return; } while (due < ac.currentTime + 0.2) { play16(due - ac.currentTime); due += 60 / 112 / 4; } }, 60); }
export const toggle = () => { on = !on; if (on) wake(); return on; };
export const isOn = () => on;
