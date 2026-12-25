// Visitors are drawn as 24x24 pixel sprites. Moss sees exactly these pixels and nothing else:
// the labels and the traits below are never given to the network.
import { rng } from './rng.js';

export const SIZE = 24;

const HOODS = {
  red: ['#ff3b4e', '#b3163a'], green: ['#2fd37a', '#128a52'], blue: ['#3f8cff', '#1f55c0'],
  gold: ['#ffc928', '#d18a10'], white: ['#f4f0ff', '#b3a9d6'],
};
const CLOAKS = [['#ff8a5c', '#d4572f'], ['#4b5bd6', '#2f3a9e'], ['#ff7ec0', '#cf4590'], ['#37c9c0', '#178a8a']];
const HILL_SKIN = [['#f7cba4', '#d69f7c'], ['#dda273', '#b37855'], ['#a86f4a', '#824f3b'], ['#7a4c38', '#5a362f']];
const RIVER_SKIN = [['#5fe6d6', '#2fa8a6'], ['#58c8f0', '#2f8cba']];
const TAIL = ['#5c1499', '#9b2fe0', '#ffe05c'];
const EEL = ['#6f5aa8', '#a58ad8', '#e6d8ff'];   // looks a lot like a tail, on purpose
const INK = '#2a0a35';
export const FOG = '#b78bc9';

export const NOT_RED = ['green', 'blue', 'gold', 'white'];
export const ALL_HOODS = ['red', ...NOT_RED];

const NAMES = ['Ada', 'Bram', 'Cleo', 'Dov', 'Esme', 'Finn', 'Gita', 'Hugo', 'Ines', 'Jun', 'Kavi', 'Lena', 'Milo', 'Nia', 'Otto', 'Pia', 'Rafi', 'Sana', 'Tomas', 'Uma', 'Vera', 'Wren', 'Yara', 'Zed'];

/** Make one visitor. `want` fixes any trait; everything else is random. */
export function makeVisitor(r, want = {}) {
  const mimic = want.mimic ?? r.chance(0.5);
  const folk = want.folk ?? 'hill';
  return {
    mimic, folk,
    hood: want.hood ?? r.pick(ALL_HOODS),
    cloak: want.cloak ?? r.int(CLOAKS.length),
    skin: r.int(folk === 'river' ? RIVER_SKIN.length : HILL_SKIN.length),
    item: want.item ?? r.pick(['none', 'lantern', 'glow', 'gift', 'none']),
    tail: r.int(3),
    eel: want.eel ?? folk === 'river',
    side: r.chance(0.5) ? 1 : -1,         // which side the tail (or the river folk's eel) hangs on
    face: r.int(3),
    fog: want.fog ?? 0,
    seed: r.int(1e9),
    name: r.pick(NAMES),
  };
}

const TAILS = [
  [[16, 17], [17, 18], [18, 19], [19, 19], [20, 18], [20, 17], [21, 17], [21, 16], [19, 15], [20, 15], [18, 14]],
  [[16, 18], [17, 19], [18, 20], [19, 20], [20, 19], [21, 18], [21, 17], [20, 16], [21, 15], [20, 14], [19, 14]],
  [[16, 17], [17, 18], [18, 18], [19, 17], [20, 16], [21, 15], [21, 14], [20, 13], [19, 12], [20, 12], [20, 11]],
];

/** Draw a visitor into a SIZE*SIZE array of colours (null = empty air). */
export function drawVisitor(v) {
  const px = new Array(SIZE * SIZE).fill(null);
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) px[y * SIZE + x] = c; };
  const row = (y, x0, x1, c) => { for (let x = x0; x <= x1; x++) put(x, y, c); };
  const at = (x) => (v.side === 1 ? x : SIZE - 1 - x);     // mirror for the hanging thing
  const hand = (x) => (v.side === 1 ? x : SIZE - 1 - x);   // the item goes on the other side
  const [h, hd] = HOODS[v.hood], [c, cd] = CLOAKS[v.cloak];
  const [s, sd] = (v.folk === 'river' ? RIVER_SKIN : HILL_SKIN)[v.skin];

  if (v.mimic) for (const [i, [x, y]] of TAILS[v.tail].entries()) {
    put(at(x), y, i > 8 ? TAIL[2] : TAIL[1]); put(at(x), y + 1, i > 8 ? TAIL[2] : TAIL[0]);
  }
  // Cloak
  const w = [3, 4, 4, 5, 5, 5, 6, 6, 6, 6];
  for (let i = 0; i < w.length; i++) { const y = 12 + i; row(y, 12 - w[i], 11 + w[i], c); put(12 - w[i], y, cd); put(11 + w[i], y, cd); row(y, 11, 12, i % 2 ? cd : c); }
  row(21, 6, 17, cd);
  row(22, 8, 10, INK); row(22, 13, 15, INK);
  // Hood and face
  row(2, 10, 13, h); row(3, 9, 14, h); row(4, 8, 15, h);
  for (let y = 5; y <= 11; y++) { row(y, 7, 16, h); put(7, y, hd); put(16, y, hd); }
  row(12, 8, 15, hd);
  for (let y = 6; y <= 10; y++) row(y, 9, 14, s);
  row(11, 10, 13, sd); row(6, 9, 14, sd);
  put(10, 8, INK); put(13, 8, INK);
  if (v.face === 0) row(10, 11, 12, INK); else if (v.face === 1) { put(11, 10, INK); put(12, 10, INK); put(10, 9, sd); put(13, 9, sd); } else row(10, 10, 13, '#e8dcc8');
  // River folk have ear fins and an eel tied at the hip, hanging where a tail would
  if (v.folk === 'river') {
    for (const [x, y] of [[6, 7], [5, 6], [6, 8], [17, 7], [18, 6], [17, 8]]) put(x, y, s);
  }
  if (v.eel) for (const [i, [x, y]] of [[17, 14], [18, 15], [18, 16], [19, 17], [19, 18], [18, 19], [18, 20], [19, 21]].entries()) { put(at(x), y, i === 0 ? EEL[2] : EEL[1]); put(at(x + 1), y, EEL[0]); }
  // Item in the other hand
  if (v.item === 'lantern') { put(hand(4), 14, INK); for (let y = 15; y <= 17; y++) { put(hand(3), y, '#ffc928'); put(hand(4), y, '#fff6b8'); put(hand(5), y, '#ffc928'); } put(hand(4), 18, INK); }
  if (v.item === 'glow') { for (let y = 6; y <= 22; y++) put(hand(4), y, y < 15 ? '#b4ff6a' : '#2a0a35'); for (let y = 6; y < 15; y++) put(hand(3), y, '#5fe88a'); }
  if (v.item === 'gift') {  for (let y = 16; y <= 18; y++) for (let x = 2; x <= 5; x++) put(hand(x), y, x === 3 || y === 17 ? '#ffe05c' : '#ff4f93'); put(hand(3), 15, '#ffe05c'); put(hand(4), 15, '#ffe05c'); }

  if (v.fog > 0) {                        // night fog eats pixels from the ground up
    const r = rng(v.seed);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (y > 12 && r() < v.fog * (0.45 + (y - 12) / 18)) px[y * SIZE + x] = FOG;
  }
  return px;
}

const cache = new Map();
const hex = (s) => { let v = cache.get(s); if (!v) cache.set(s, (v = [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255))); return v; };

/** Turn pixels into the numbers Moss sees: 3 colour channels, empty air = 0. */
export function toInput(px) {
  const n = SIZE * SIZE, out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) if (px[i]) { const c = hex(px[i]); out[i] = c[0]; out[n + i] = c[1]; out[2 * n + i] = c[2]; }
  return out;
}
