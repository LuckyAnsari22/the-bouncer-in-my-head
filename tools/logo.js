// Paints docs/logo.svg and docs/icon.svg with the game's own art code, so the Moss in the README is the Moss in the game.
// There is no canvas in Node, so a tiny stand-in below collects the pixels. Run: npm run logo
import { writeFileSync } from 'node:fs';

class Pixels {
  constructor() { this.w = 0; this.h = 0; }
  set width(v) { this.w = v; this.a = new Array(this.w * this.h).fill(null); } get width() { return this.w; }
  set height(v) { this.h = v; this.a = new Array(this.w * this.h).fill(null); } get height() { return this.h; }
  getContext() { return this; }
  fillRect(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.a[j * this.w + i] = this.fillStyle; }
  drawImage(c, x, y, w = c.w, h = c.h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = c.a[Math.floor((j * c.h) / h) * c.w + Math.floor((i * c.w) / w)]; if (p) { this.fillStyle = p; this.fillRect(x + i, y + j, 1, 1); } } }
  getImageData() { return { data: this.a.flatMap((p) => [0, 0, 0, p ? 255 : 0]) }; }
}
globalThis.document = { createElement: () => new Pixels() };
const A = await import('../src/art.js'), { text, width } = await import('../src/font.js'), { card } = await import('../src/levels.js'), { makeVisitor } = await import('../src/visitors.js'), { rng } = await import('../src/rng.js');
const { P } = A;

const paint = (w, h, draw) => { const c = new Pixels(); c.width = w; c.height = h; draw(c); return c; };
/** One path per colour, one little rectangle per run of pixels. */
function svg(c) {
  const by = new Map();
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const p = c.a[y * c.w + x]; if (!p) continue; let n = 1; while (x + n < c.w && c.a[y * c.w + x + n] === p) n++; by.set(p, `${by.get(p) ?? ''}M${x} ${y}h${n}v1h-${n}z`); x += n - 1; }
  return [...by].map(([k, d]) => `<path fill="${k}" d="${d}"/>`).join('');
}
const at = (x, y, inner, cls = '', style = '') => `<g transform="translate(${x} ${y})"><g${cls && ` class="${cls}"`}${style && ` style="${style}"`}>${inner}</g></g>`;

const W = 320, H = 200, FLOOR = 178;
// ---- The title: every letter is its own dancer ----
function title(s, y, color, scale, from) {
  let x = Math.round((W - width(s) * scale) / 2), out = '';
  [...s].forEach((ch, i) => {
    const w = ch === ' ' ? 2 : width(ch);
    if (ch !== ' ') out += at(x - 4, y - 4, svg(paint(w * scale + 12, 9 * scale + 12, (g) => {
      for (let dy = -2; dy <= 4; dy++) for (let dx = -2; dx <= 4; dx++) if (Math.abs(dx - dy) < 4) text(g, ch, 4 + dx, 4 + dy, P.ink, 0, scale);
      text(g, ch, 4, 4, color, 0, scale);
    })), 'hop', `animation-delay:${((from + i) * -0.09).toFixed(2)}s`);
    x += (w + 1) * scale;
  });
  return out;
}
// ---- The disco ball ----
const ball = (f) => svg(paint(31, 31, (g) => { for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) { const d = Math.hypot(x, y); if (d > 15) continue; const cx = Math.floor((x / Math.sqrt(1.05 - (y / 15) ** 2) + 60 + f) / 5), cy = Math.floor((y + 40) / 5); A.box(g, 15 + x, 15 + y, 1, 1, d > 14 ? P.ink : (y + 40) % 5 === 0 ? '#c2206c' : ['#ffb9d8', '#fffbf0', '#ff74b1', '#8dffd2', '#ff9fc6', '#ffe05c'][(cx * 7 + cy * 13) % 6]); } }));
const beams = ['#ff4f93', '#8dffd2', '#ffd23f', '#3f8cff', '#ff4f93', '#b4ff6a', '#ff8a5c', '#8dffd2'].map((c, i) => { const a = (i / 8) * 2 * Math.PI, p = (k) => `${(320 * Math.cos(a + k)).toFixed(0)} ${(320 * Math.sin(a + k)).toFixed(0)}`; return `<path fill="${c}" d="M0 0L${p(-0.13)}L${p(0.13)}z"/>`; }).join('');
// ---- The queue ----
const guest = (seed, want) => svg(A.visitorCanvas(card(makeVisitor(rng(seed), want))));
const friends = [['red', 'glow', 'hill'], ['gold', 'none', 'river'], ['green', 'gift', 'hill']].map(([hood, item, folk], i) => at(8 + i * 31, FLOOR - 25, guest(11 + i, { mimic: false, hood, item, folk }), 'jig', `animation-delay:${-i * 0.23}s`)).join('');
const worries = [['white', 'lantern'], ['blue', 'none']].map(([hood, item], i) => at(254 + i * 31, FLOOR - 25, guest(31 + i, { mimic: true, hood, item }), 'jig', `animation-delay:${-0.1 - i * 0.3}s`)).join('');
const thrown = at(216, FLOOR - 25, guest(44, { mimic: true, hood: 'red', item: 'gift' }), 'thrown');
// ---- Moss, and what he has to say ----
const moss = (o) => svg(paint(66, 68, (g) => A.moss(g, 33, 67, o)));
const bubble = (s) => { const w = width(s) + 13; return at(Math.round(160 - w / 2), 91, svg(paint(w, 20, (g) => { A.panel(g, 0, 0, w, 15, 'paper'); A.box(g, w / 2 - 3, 14, 7, 1, P.ink); A.box(g, w / 2 - 2, 13, 5, 2, P.paper); A.box(g, w / 2 - 2, 15, 5, 1, P.ink); A.box(g, w / 2 - 1, 15, 3, 1, P.paper); A.box(g, w / 2 - 1, 16, 3, 1, P.ink); text(g, s, 7, 4, P.ink); }))); };
const act = (n, mood, arm, line) => `<g class="act a${n}">${at(127, FLOOR - 65, moss({ mood, arm }), 'bob')}${bubble(line)}</g>`;
const bars = Array.from({ length: 40 }, (_, i) => `<rect class="eq" x="${i * 8 + 1}" y="${H - 16}" width="6" height="16" fill="${['#ff4f93', '#1fc77c', '#ffd23f', '#3f8cff', '#ff3b4e', '#8dffd2'][(i * 5) % 6]}" style="animation-duration:${(0.5 + ((i * 37) % 11) / 14).toFixed(2)}s;animation-delay:-${((i * 53) % 17) / 10}s"/>`).join('');
const confetti = (() => { const r = rng(7); return Array.from({ length: 60 }, () => `<rect class="tw" x="${r.int(W)}" y="${r.int(120)}" width="${r.chance(0.3) ? 2 : 1}" height="1" fill="${r.pick(['#ffb9d8', '#ff74b1', '#8dffd2', '#ffd23f'])}" style="animation-delay:-${(r() * 3).toFixed(1)}s"/>`).join(''); })();

writeFileSync(new URL('../docs/logo.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="960" height="600" shape-rendering="crispEdges" role="img" aria-label="The Bouncer in My Head. Moss, a mossy stone bouncer in a bow tie, throws a worry out of a nightclub.">
<style>
.hop{animation:hop 1.1s ease-in-out infinite}.jig{animation:hop .54s steps(2) infinite}.bob{animation:bob 1.1s steps(2) infinite}
.spin{animation:spin 24s linear infinite}.eq{transform-box:fill-box;transform-origin:bottom;transform:scaleY(.5);animation:eq .7s ease-in-out infinite alternate}.tw{animation:tw 3s steps(2) infinite}
.f1,.f2{opacity:0}.f0{animation:f 1.2s step-end infinite}.f1{animation:f 1.2s -.8s step-end infinite}.f2{animation:f 1.2s -.4s step-end infinite}
.act{animation:act 9s step-end infinite}.a1,.a2{opacity:0}.a1{animation-delay:-6s}.a2{animation-delay:-3s}
.thrown{transform-box:fill-box;transform-origin:center;animation:thrown 9s infinite}
@keyframes hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(1px)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes eq{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
@keyframes tw{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes f{0%{opacity:1}33.33%,100%{opacity:0}}
@keyframes act{0%{opacity:1}33.33%,100%{opacity:0}}
@keyframes thrown{0%,34%{transform:translate(0,0) rotate(0);animation-timing-function:cubic-bezier(.1,.7,.5,1)}46%{transform:translate(60px,-95px) rotate(500deg);animation-timing-function:cubic-bezier(.5,0,.9,.4)}58%,80%{transform:translate(140px,60px) rotate(1080deg);animation-timing-function:step-end}81%{transform:translate(120px,0) rotate(0);animation-timing-function:linear}96%,100%{transform:translate(0,0) rotate(0)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs><clipPath id="c"><rect width="${W}" height="${H}" rx="10"/></clipPath><linearGradient id="s" x2="0" y2="1"><stop stop-color="#2a0a35"/><stop offset=".45" stop-color="#7a1458"/><stop offset="1" stop-color="#f0307f"/></linearGradient></defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#s)"/>${confetti}
<g transform="translate(160 16)" opacity=".2"><g class="spin">${beams}</g></g>
<rect x="159" width="1" height="6" fill="${P.ink}"/>${[0, 1, 2].map((f) => `<g class="f${f}" transform="translate(145 1)">${ball((f * 10))}</g>`).join('')}
${title('The Bouncer', 32, P.cream, 3, 0)}${title('in My Head', 61, P.leaf, 3, 5)}
<rect y="${H - 16}" width="${W}" height="16" fill="${P.ink}"/>${bars}
<rect y="${FLOOR - 4}" width="${W}" height="11" fill="${P.ink}"/><rect y="${FLOOR - 3}" width="${W}" height="9" fill="#e3203f"/><rect y="${FLOOR - 3}" width="${W}" height="1" fill="#ff4d62"/>
${friends}${worries}${act(0, 'calm', 0, 'Name?')}${act(1, 'mimic', 1, 'Not tonight, Anxiety.')}${act(2, 'happy', 0, 'I am a genius.')}${thrown}
</g></svg>
`);
writeFileSync(new URL('../docs/icon.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" shape-rendering="crispEdges"><rect width="40" height="40" rx="8" fill="#ffd23f"/>${svg(paint(40, 40, (g) => A.moss(g, 20, 69, { mood: 'calm' })))}</svg>\n`);
