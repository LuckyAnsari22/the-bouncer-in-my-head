// Every picture in the game is painted here in code, pixel by pixel. No image files.
import { rng } from './rng.js';
import { SIZE, FOG } from './visitors.js';
import { text } from './font.js';

export const W = 320, HT = 180, GROUND = 152;
export const P = {
  ink: '#2a0a35', deep: '#4a0f4a', night: '#7a1458', sea: '#ff86b7', mist: '#ffd0e2', cream: '#fffbf0', paper: '#fff3f8', fold: '#ffbdd8', bark: '#a5145a', wood: '#e01f6f', dark: '#5c0f4c',
  moss: '#2fd37a', leaf: '#b4ff6a', fern: '#0f8f5a', stone: ['#8f1d5a', '#d8347f', '#ff74b1', '#ffb9d8'], amber: '#ffd23f', glow: '#fff08a', ember: '#ff3b4e', rose: '#ff8fb8', sky: '#8dffd2', friend: '#1fc77c', mimic: '#ff3b4e',
};
/** Set once per frame by the game: the clock, how many layers of the song are back, and whether to hold still. */
export const club = { t: 0, layers: 0, still: false };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const dot = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
export const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

const TIMES = {
  night: { sky: ['#4a0f5c', '#a3155f', '#f0307f', '#ff7f86'], far: ['#c2206c', '#9c1660'], lump: ['#7d1258', '#a01c68'], tree: [['#12a86c', '#2fd37a'], ['#e01f6f', '#ff5c9a'], ['#0f7f7a', '#1fb8a6']], grass: ['#0f9f63', '#1fc77c', '#0a7a4e'], carpet: ['#e3203f', '#ff4d62', '#a81238'], brick: ['#a3155f', '#c9247a', '#e23a8d', '#ff6fae'] },
  day: { sky: ['#7af0cf', '#b9ffd6', '#ffe6f0', '#ffb3d1'], far: ['#ff8fbd', '#ff74ab'], lump: ['#ff5c9a', '#ff78ad'], tree: [['#12a86c', '#6df09a'], ['#ff3b4e', '#ff8a8a'], ['#12a5a0', '#5fe6d6']], grass: ['#2fd37a', '#7df59a', '#17a862'], carpet: ['#ff3b4e', '#ff7a80', '#c91f40'], brick: ['#e0498f', '#ff86b7', '#ff9fc6', '#ffc6dd'] },
  dawn: { sky: ['#ff4f93', '#ff7f86', '#ffb08a', '#ffeaa0'], far: ['#ff6a8f', '#f24d83'], lump: ['#d92f77', '#ef4d8b'], tree: [['#0f9f63', '#4be88c'], ['#e3203f', '#ff6b7c'], ['#0f8f8a', '#3fd6c4']], grass: ['#1fb870', '#5fe88a', '#0f8f5a'], carpet: ['#f02a4a', '#ff6b7c', '#b81840'], brick: ['#c9317c', '#f05c9c', '#ff7fb2', '#ffb0d0'] },
};

function paintScene(time) {
  const c = canvas(W, HT), g = c.getContext('2d'), T = TIMES[time], r = rng(12);
  for (let y = 0; y < GROUND; y++) for (let x = 0; x < W; x++) { const v = (y / 125) * (T.sky.length - 1), i = Math.floor(v) + (v % 1 > dith(x, y) ? 1 : 0); dot(g, x, y, T.sky[Math.min(i, T.sky.length - 1)]); }
  // Confetti instead of stars
  for (let i = 0; i < 110; i++) { const x = r.int(W), y = r.int(100); box(g, x, y, r.chance(0.3) ? 2 : 1, 1, r.pick(time === 'night' ? ['#ffb9d8', '#ff74b1', '#8dffd2', '#ffd23f', '#ff74b1'] : ['#fffbf0', '#ff3b4e', '#ffd23f', '#1fc77c'])); }
  // The hills are the folds of a brain: this whole place is inside someone's head
  const lumps = (y0, size, step, [dark, lite], seed) => { const q = rng(seed); for (let x = -10; x < W + 20; x += step) { const rad = size + q.int(7), cy = y0 + q.int(6); for (let y = -rad; y <= rad; y++) for (let k = -rad; k <= rad; k++) { const d = Math.hypot(k, y); if (d < rad && cy + y < GROUND) dot(g, x + k, cy + y, d > rad - 1.6 || (Math.abs(d - rad * 0.55) < 1 && k + y < rad * 0.4) ? dark : lite); } } for (let y = y0 + 4; y < GROUND; y++) box(g, 0, y, W, 1, lite); };
  lumps(112, 19, 25, T.far, 3); lumps(134, 14, 21, T.lump, 9);
  // Lollipop trees
  for (let k = 0; k < 9; k++) { const x = 6 + k * 24 + r.int(9), s = 6 + r.int(4), y = 139 - r.int(9), [d, l] = T.tree[k % 3]; box(g, x, y, 2, GROUND - y, P.ink); for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) { const m = Math.hypot(i, j); if (m < s) dot(g, x + i + 1, y - 4 + j, m > s - 1.3 ? d : Math.sin(Math.atan2(j, i) * 1 + m * 1.25) > 0 ? l : d); } }
  // Lawn and red carpet
  box(g, 0, GROUND - 5, W, HT, T.grass[0]);
  for (let i = 0; i < 520; i++) box(g, r.int(W), GROUND - 5 + r.int(34), 1, 2, r.pick(T.grass));
  for (let i = 0; i < 26; i++) { const x = r.int(W), y = GROUND + 15 + r.int(12), f = r.pick(['#fffbf0', '#ffd23f', '#ff74b1']); box(g, x - 1, y, 3, 1, f); box(g, x, y - 1, 1, 3, f); dot(g, x, y, '#ff3b4e'); }
  box(g, 0, GROUND, W, 12, P.ink); box(g, 0, GROUND + 1, W, 10, T.carpet[0]); box(g, 0, GROUND + 1, W, 1, T.carpet[1]); box(g, 0, GROUND + 10, W, 1, T.carpet[2]);
  for (let x = 2; x < W; x += 8) { box(g, x, GROUND + 3, 3, 1, P.amber); box(g, x, GROUND + 8, 3, 1, P.amber); }
  paintClub(g, time, r);
  return c;
}

export const GATE = { x: 226, w: 40, top: 92 };
const inArch = (x, y) => { const cx = GATE.x + GATE.w / 2 - 0.5, rad = GATE.w / 2; return x >= GATE.x && x < GATE.x + GATE.w && (y >= GATE.top + rad || Math.hypot(x - cx, y - (GATE.top + rad)) < rad); };
function paintClub(g, time, r) {
  const S = TIMES[time].brick, x0 = 200, top = 56;
  for (let y = top + 6, row = 0; y < GROUND; y += 7, row++) for (let x = x0 - (row % 2 ? 7 : 0); x < W; x += 14) { const tone = 1 + (r.chance(0.28) ? 1 : 0); for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) { const X = x + i, Y = y + j; if (X < x0 || X >= W || Y >= GROUND) continue; dot(g, X, Y, j === 6 || i === 13 ? S[0] : j === 0 ? S[Math.min(3, tone + 1)] : S[tone]); } }
  // Striped awning along the roof
  for (let x = x0; x < W; x++) { const st = Math.floor((x - x0) / 8) % 2; const drop = 9 + Math.round(2.4 * Math.sin((((x - x0) % 8) / 8) * Math.PI)); box(g, x, top - 4, 1, drop, st ? '#fffbf0' : '#ff3b4e'); dot(g, x, top - 5, P.ink); dot(g, x, top - 4 + drop, P.ink); }
  box(g, x0 - 1, top - 4, 1, GROUND - top + 4, P.ink);
  // Door frame of light bulbs (they glow in portcullis)
  for (let y = GATE.top - 5; y < GROUND; y++) for (let x = GATE.x - 6; x < GATE.x + GATE.w + 6; x++) { const cx = GATE.x + GATE.w / 2 - 0.5, cy = GATE.top + 20, d = Math.hypot(x - cx, y - cy); if (!inArch(x, y) && (y >= cy ? x >= GATE.x - 6 : d < 26)) dot(g, x, y, y >= cy ? (x === GATE.x - 6 || x === GATE.x + GATE.w + 5 ? P.ink : P.dark) : d > 25 ? P.ink : P.dark); }
}
const scenes = {};
/** The backdrop, plus everything on it that moves to the music. */
export function scene(g, time) {
  g.drawImage((scenes[time] ??= paintScene(time)), 0, 0);
  const t = club.still ? 0 : club.t, L = club.layers;
  if (time === 'night') {                       // disco ball, with slow drifting lights
    for (let i = 0; i < 16; i++) { const an = i * 0.9 + t * 0.12, d = 44 + ((i * 37) % 95), x = 170 + Math.cos(an) * d * 1.5, y = 34 + Math.abs(Math.sin(an)) * d * 0.8; if (x < 198) { g.globalAlpha = 0.3; box(g, x, y, 4, 3, i % 3 ? '#ffd0e2' : '#8dffd2'); g.globalAlpha = 1; } }
    box(g, 170, 22, 1, 6, P.ink);
    for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const d = Math.hypot(x, y); if (d > 12) continue; if (d > 11) { dot(g, 170 + x, 39 + y, P.ink); continue; } const cx = Math.floor((x / Math.sqrt(1.05 - (y / 12) ** 2) + 40 + t * 1.5) / 4), cy = Math.floor((y + 40) / 4), n = (cx * 7 + cy * 13) % 6; dot(g, 170 + x, 39 + y, (y + 40) % 4 === 0 ? '#c2206c' : ['#ffb9d8', '#fffbf0', '#ff74b1', '#8dffd2', '#ff9fc6', '#ffe05c'][n]); }
    // Forty thoughts, waiting in line
    for (let i = 0; i < 40; i++) { const x = ((i * 47) % 156) - 2, row = i % 3, y = 152 - row * 4 + (Math.sin(t * 3 + i * 1.7) > 0.4 ? -1 : 0); box(g, x + 1, y - 13, 6, 1, '#5c0f4c'); box(g, x, y - 12, 8, 12, row === 0 ? '#5c0f4c' : row === 1 ? '#6d1254' : '#7d1258'); box(g, x + 2, y - 9, 1, 2, '#ffb9d8'); box(g, x + 5, y - 9, 1, 2, '#ffb9d8'); }
    box(g, 0, 151, 160, 1, P.ink); for (let x = 8; x < 160; x += 38) { box(g, x, 141, 2, 11, P.amber); box(g, x - 1, 140, 4, 2, P.glow); } for (let x = 0; x < 160; x++) { const s = Math.round(4 * Math.sin((((x - 8 + 38) % 38) / 38) * Math.PI)); dot(g, x, 143 + s, '#ff3b4e'); }
  }
  // Neon sign
  box(g, 207, 70, 78, 15, P.ink); box(g, 208, 71, 76, 13, '#4a0f4a'); text(g, "LUCKY'S HEAD", 246, 74, '#12a86c', 0.5); text(g, "LUCKY'S HEAD", 246, 74, Math.sin(t * 0.9) > -0.85 ? P.leaf : '#5fe88a', 0.5);
  // Speakers wake up one by one as the song comes back
  for (const [i, x, y] of [[0, 203, 119], [1, 203, 136], [2, 277, 119], [3, 277, 136], [4, 277, 102]]) { const on = i < L, pulse = on && Math.sin(t * 5.86 + i) > 0.2 ? 1 : 0; box(g, x, y, 15, 16, P.ink); box(g, x + 1, y + 1, 13, 14, on ? ['#1fc77c', '#ffd23f', '#3f8cff', '#ff8a5c', '#ff3b4e'][i] : '#6d1254'); for (let j = -5; j <= 5; j++) for (let k = -5; k <= 5; k++) { const d = Math.hypot(j, k); if (d < 5 + pulse * 0.6) dot(g, x + 7 + k, y + 8 + j, d < 1.8 + pulse ? (on ? P.cream : '#8f1d5a') : P.ink); } }
}

/** The dance floor inside, and the neon shutter in front of it. open goes from 0 (down) to 1 (up). */
export function portcullis(g, open) {
  const t = club.still ? 0 : club.t, L = club.layers, gx = GATE.x, gw = GATE.w, cx = gx + gw / 2 - 0.5, cy = GATE.top + 20;
  for (let y = GATE.top; y < GROUND; y++) { const half = y >= cy ? gw / 2 : Math.sqrt(Math.max(0, 400 - (y - cy) ** 2)); box(g, Math.ceil(cx - half + 0.5), y, Math.floor(half * 2), 1, y < 112 ? '#3b0c5c' : y < 126 ? '#5c1070' : '#7a1458'); }
  const tile = ['#ff4f93', '#1fc77c', '#ffd23f', '#3f8cff', '#ff3b4e', '#8dffd2'], beat = Math.floor(t * 0.93);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) box(g, gx + i * 8, 140 + j * 4, 7, 3, L ? tile[(i * 2 + j * 3 + beat) % 6] : '#4a0f4a');
  // Dad at the decks
  const nod = L && Math.sin(t * 5.86) > 0 ? 1 : 0; box(g, 243, 113 + nod, 7, 7, '#a86f4a'); box(g, 242, 111 + nod, 9, 3, P.ink); box(g, 241, 114 + nod, 2, 4, '#1fc77c'); box(g, 250, 114 + nod, 2, 4, '#1fc77c'); box(g, 244, 115 + nod, 2, 1, P.ink); box(g, 247, 115 + nod, 2, 1, P.ink); box(g, 241, 120, 11, 7, '#ff3b4e');
  box(g, 233, 126, 27, 10, P.ink); box(g, 234, 127, 25, 8, L ? '#ff4f93' : '#6d1254'); for (const x of [237, 250]) { box(g, x, 124, 7, 2, P.ink); box(g, x + (L ? Math.floor(t * 6) % 6 : 2), 124, 1, 1, P.cream); } for (let i = 0; i < 5; i++) { const h = i < L ? 2 + Math.round(2 + 2 * Math.sin(t * (3 + i) + i * 2)) : 1; box(g, 237 + i * 4, 134 - h, 3, h, i < L ? P.leaf : '#a5145a'); }
  // Shutter
  const lift = Math.round(open * 62); g.save(); g.beginPath(); g.rect(gx, GATE.top, gw, GROUND - GATE.top); g.clip();
  for (let x = gx + 3; x < gx + gw; x += 7) { box(g, x, GATE.top - lift, 2, 58, '#0f8f5a'); box(g, x, GATE.top - lift, 1, 58, P.leaf); }
  for (let y = GATE.top + 14; y < GROUND; y += 14) { box(g, gx, y - lift, gw, 2, '#0f8f5a'); box(g, gx, y - lift, gw, 1, P.leaf); }
  g.restore();
  for (let k = 0; k <= 10; k++) { const an = Math.PI * (k / 10); bulb(g, cx + 0.5 - Math.cos(an) * 23, cy - Math.sin(an) * 23, k); } for (let k = 1; k < 5; k++) for (const x of [gx - 3, gx + gw + 2]) bulb(g, x, cy + k * 8, k);
}
const bulb = (g, x, y, k) => { const lit = (k + Math.floor((club.still ? 0 : club.t) * 1.2)) % 3 !== 0; box(g, x - 1, y - 1, 3, 3, lit ? P.amber : '#c2206c'); box(g, x, y - 1, 1, 1, lit ? P.cream : '#ff74b1'); };

// ---- Moss --------------------------------------------------------------------------------------
function boulder(g, cx, cy, rx, ry, r, mossy) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
    const light = 0.52 - nx * 0.34 - ny * 0.5 - d * 0.12 + (dith(x, y) - 0.5) * 0.3;
    let c = P.stone[Math.max(0, Math.min(3, Math.floor(light * 4)))];
    if (mossy && ny < -0.28 + 0.24 * Math.sin(x * 1.7 + cy) + 0.12 * Math.sin(x * 0.6)) c = light > 0.88 ? P.leaf : light > 0.52 ? P.moss : P.fern;
    dot(g, x, y, c);
  }
}
const outline = (c, col) => { const g = c.getContext('2d'), w = c.width, h = c.height, a = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) dot(g, x, y, col); };
const golems = {};
/** mood: calm | think | friend | mimic | happy | sad.  arm: 0 down, 1 raised. */
export function moss(g, x, y, { mood = 'calm', blink = false, arm = 0, bob = 0, scale = 1 } = {}) {
  const key = `${mood}${blink}${arm}`; let c = golems[key];
  if (!c) {
    c = golems[key] = canvas(66, 68); const k = c.getContext('2d'), r = rng(4);
    boulder(k, 23, 61, 8, 5, r); boulder(k, 43, 61, 8, 5, r);
    if (arm) { boulder(k, 56, 24, 5, 9, r); boulder(k, 58, 13, 6, 6, r, true); } else { boulder(k, 56, 41, 6, 10, r, true); boulder(k, 57, 53, 6, 5, r); }
    boulder(k, 10, 41, 6, 10, r, true); boulder(k, 9, 53, 6, 5, r);
    boulder(k, 33, 43, 21, 17, r, true); boulder(k, 33, 22, 15, 11, r, true);
    // chest rune, sprout and mushrooms
    const eye = { calm: P.sky, think: P.glow, friend: P.friend, mimic: P.mimic, happy: P.amber, sad: '#b9a5ff' }[mood];
    box(k, 25, 35, 6, 6, P.ember); box(k, 36, 35, 6, 6, P.ember); box(k, 25, 35, 6, 1, '#ff8a8a'); box(k, 36, 35, 6, 1, '#ff8a8a'); box(k, 31, 36, 5, 4, '#b3163a'); box(k, 24, 36, 1, 4, P.ink); box(k, 42, 36, 1, 4, P.ink);   // bow tie: he takes the job seriously
    for (const [i, j, w] of [[0, 0, 2], [4, 0, 2], [0, 1, 6], [0, 2, 6], [1, 3, 4], [2, 4, 2]]) box(k, 30 + i, 46 + j, w, 1, eye);
    box(k, 32, 5, 1, 7, P.fern); for (const [i, j, w] of [[33, 5, 4], [34, 4, 4], [28, 7, 4], [27, 6, 4]]) box(k, i, j, w, 1, P.leaf); box(k, 34, 6, 2, 1, P.moss);
    box(k, 47, 26, 2, 3, P.cream); box(k, 45, 24, 6, 2, P.ember); box(k, 46, 23, 4, 1, P.ember); dot(k, 47, 24, P.cream); dot(k, 49, 25, P.cream);
    box(k, 17, 21, 3, 5, P.ink); box(k, 16, 26, 1, 8, P.ink);   // earpiece
    // face
    box(k, 23, 20, 8, 7, P.ink); box(k, 35, 20, 8, 7, P.ink); box(k, 31, 22, 4, 1, P.ink);
    if (blink) { box(k, 24, 23, 6, 1, eye); box(k, 36, 23, 6, 1, eye); }
    else if (mood === 'happy') for (const e of [24, 36]) { box(k, e, 24, 1, 2, eye); box(k, e + 1, 22, 4, 2, eye); box(k, e + 5, 24, 1, 2, eye); }
    else { const dy = mood === 'sad' ? 2 : 0; for (const e of [25, 37]) { box(k, e, 21 + dy, 4, 5 - dy, eye); box(k, e, 21 + dy, 2, 2, P.cream); } }
    if (mood === 'sad') { box(k, 23, 20, 4, 1, P.stone[2]); box(k, 39, 20, 4, 1, P.stone[2]); }
    box(k, mood === 'happy' ? 30 : 31, 29, mood === 'happy' ? 6 : 4, 1, P.stone[0]);
    outline(c, P.ink);
  }
  g.drawImage(c, Math.round(x - 33 * scale), Math.round(y - 67 * scale + bob), 66 * scale, 68 * scale);
}

// ---- Visitors ----------------------------------------------------------------------------------
const sprites = new WeakMap();
export function visitorCanvas(card) {
  let c = sprites.get(card); if (c) return c;
  c = canvas(SIZE + 2, SIZE + 2); const g = c.getContext('2d');
  const paint = (fog) => card.px.forEach((p, i) => { if (p && (p === FOG) === fog) dot(g, 1 + (i % SIZE), 1 + Math.floor(i / SIZE), p); });
  paint(false); outline(c, P.ink); paint(true); sprites.set(card, c); return c;
}
export const visitor = (g, card, x, y, scale = 1) => g.drawImage(visitorCanvas(card), Math.round(x - 13 * scale), Math.round(y - 25 * scale), 26 * scale, 26 * scale);

/** Paint what Moss looked at over a visitor. Dark = ignored, bright = this changed Moss's mind. */
export function heatmap(g, card, heat, x, y, s) {
  for (let i = 0; i < SIZE * SIZE; i++) { if (!card.px[i]) continue; const h = heat[i], X = x + (i % SIZE) * s, Y = y + Math.floor(i / SIZE) * s; g.globalAlpha = 0.74 * (1 - h) ** 1.5; box(g, X, Y, s, s, P.ink); g.globalAlpha = 1; if (h > 0.5) { g.globalAlpha = (h - 0.4) * 0.6; box(g, X, Y, s, s, P.amber); g.globalAlpha = 1; } }
}

/** Lucky, drawn as a little hero with headphones. scale 1 stands in the scene; the portrait is drawn at 2. */
let hero = null;
export function lucky(g, x, y, scale = 1) {
  if (!hero) {
    hero = canvas(26, 30); const k = hero.getContext('2d');
    box(k, 7, 16, 12, 9, '#1fc77c'); box(k, 5, 17, 2, 7, '#12a86c'); box(k, 19, 17, 2, 7, '#12a86c'); box(k, 7, 16, 12, 1, '#8dffb0'); box(k, 12, 17, 1, 8, '#12a86c'); box(k, 10, 17, 1, 3, P.cream); box(k, 15, 17, 1, 3, P.cream); box(k, 9, 21, 8, 3, '#12a86c');
    box(k, 5, 24, 2, 1, '#c98a5e'); box(k, 19, 24, 2, 1, '#c98a5e'); box(k, 8, 25, 4, 3, '#3a3f8f'); box(k, 14, 25, 4, 3, '#3a3f8f'); box(k, 7, 28, 5, 1, '#ff3b4e'); box(k, 14, 28, 5, 1, '#ff3b4e');
    box(k, 8, 6, 10, 9, '#d99a6c'); box(k, 10, 15, 6, 1, '#b97c54'); box(k, 7, 3, 12, 4, '#2b1436'); box(k, 9, 2, 9, 1, '#2b1436'); box(k, 7, 6, 2, 3, '#2b1436'); box(k, 17, 6, 2, 3, '#2b1436'); box(k, 11, 6, 3, 1, '#2b1436'); box(k, 10, 3, 4, 1, '#5c3570');
    box(k, 10, 9, 2, 2, P.ink); box(k, 14, 9, 2, 2, P.ink); dot(k, 10, 9, P.cream); dot(k, 14, 9, P.cream); box(k, 11, 13, 4, 1, '#8f3f3a'); dot(k, 15, 12, '#8f3f3a'); dot(k, 9, 12, '#f0857a'); dot(k, 16, 12, '#f0857a');
    box(k, 5, 7, 2, 5, '#ff4f93'); box(k, 19, 7, 2, 5, '#ff4f93'); box(k, 6, 2, 1, 5, '#ff4f93'); box(k, 19, 2, 1, 5, '#ff4f93'); box(k, 7, 1, 12, 1, '#ff4f93'); outline(hero, P.ink);
  }
  g.drawImage(hero, Math.round(x - 13 * scale), Math.round(y - 30 * scale), 26 * scale, 30 * scale);
}

// ---- Interface pieces --------------------------------------------------------------------------
export function panel(g, x, y, w, h, kind = 'paper') {
  const [f, hi, lo] = { paper: [P.paper, '#ffffff', P.fold], dark: [P.ink, '#ff74b1', '#1c0524'], wood: [P.wood, '#ff86b7', '#a5145a'], go: ['#3fe07f', '#b8ffb0', '#12a05c'], friend: ['#3fe0a0', '#b0ffdc', '#12a06c'], mimic: ['#e3203f', '#ff8a8a', '#a01034'], off: ['#c78fb0', '#dcb0c9', '#a8708f'], amber: [P.amber, '#fff6b8', '#e09a1a'] }[kind];
  box(g, x + 1, y, w - 2, h, P.ink); box(g, x, y + 1, w, h - 2, P.ink); box(g, x + 1, y + 1, w - 2, h - 2, f); box(g, x + 2, y + 1, w - 4, 1, hi); box(g, x + 1, y + 2, 1, h - 4, hi); box(g, x + 2, y + h - 2, w - 4, 1, lo); box(g, x + w - 2, y + 2, 1, h - 4, lo);
}
export function lantern(g, x, y, state) { box(g, x + 1, y, 3, 1, P.ink); box(g, x, y + 1, 5, 7, P.ink); box(g, x + 1, y + 2, 3, 5, state === 1 ? P.amber : state === 0 ? P.mimic : '#8f1d5a'); if (state === 1) box(g, x + 2, y + 3, 1, 3, P.cream); if (state === 0) { dot(g, x + 1, y + 2, P.ink); dot(g, x + 3, y + 2, P.ink); dot(g, x + 2, y + 4, P.ink); dot(g, x + 1, y + 6, P.ink); dot(g, x + 3, y + 6, P.ink); } }
export function star(g, x, y, on) { const rows = ['0000100000', '0001110000', '0001110000', '1111111110', '0111111100', '0011111000', '0011111000', '0111011100', '0110001100']; rows.forEach((l, j) => [...l].forEach((b, i) => { if (b === '1') { box(g, x + i * 2, y + j * 2, 2, 2, on ? (j < 4 ? '#ffe05c' : '#ffb71f') : '#f0b8d0'); } })); }
export function fireflies(g, t, n = 14) { for (let i = 0; i < n; i++) { const x = (i * 53 + 14 * Math.sin(t * 0.4 + i * 2)) % 200, y = 112 + 28 * Math.sin(i * 7.3) + 7 * Math.sin(t * 0.7 + i); if (Math.sin(t * 1.1 + i * 1.9) > 0) { dot(g, Math.round(x + 6), Math.round(y), P.glow); } } }
