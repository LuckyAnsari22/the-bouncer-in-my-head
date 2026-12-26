// The game: screens, turns and what Moss does with his real brain.
import saved from './eyes-data.js';
import { Eyes, Trainer, TRAINING, CONCEPTS, xray, surprise } from './brain.js';
import { LEVELS, setup, exam, accuracy, sureness, card } from './levels.js';
import { INTRO, SHORT, MORNING, TASK, REAL, QUIZ, LAYERS, WON } from './story.js';
import { text, paragraph, wrap, width } from './font.js';
import * as A from './art.js';
import * as ui from './ui.js';
import { sfx, startMusic, setLayers, toggle, isOn } from './sound.js';

const { P, W, HT, box, panel } = A, eyes = new Eyes(saved), calm = matchMedia('(prefers-reduced-motion: reduce)');
let S = { scene: 'title' }, t = 0, level = 0, attempt = 0, L = null, added = [], torn = new Set(), brain = null, bellAt = 0.9, quick = false;   // quick: the two-minute version, night 2 only
let save = { best: [0, 0, 0, 0, 0], open: 0, before: null, after: null };
try { Object.assign(save, JSON.parse(localStorage.getItem('bouncer-in-my-head') || '{}')); } catch { /* private window: play without saving */ }
const keep = () => { try { localStorage.setItem('bouncer-in-my-head', JSON.stringify(save)); } catch { /* same */ } };
const go = (scene, extra = {}) => { S = { scene, t: 0, ...extra }; };
const book = () => [...L.book.filter((_, i) => !torn.has(i)), ...added];

function startLevel(i, retry = false) { level = i; attempt = retry ? attempt : 0; L = setup(i, 1 + attempt); added = []; torn = new Set(); brain = null; go('talk', { lines: quick ? SHORT : INTRO[i], n: 0, next: afterIntro }); }
function afterIntro() { if (L.failFirst) train(() => night('before')); else if (level === 4) train(() => go('bell')); else go('lesson', { pick: 0 }); }
function train(next) { const lessons = book(); go('train', { trainer: new Trainer(eyes, lessons, 1 + attempt), next }); }
function night(mode) { go('night', { mode, i: 0, phase: 'walk', pt: 0, log: [], bells: L.bells ?? 0, fast: quick, open: 0 }); }
const bestReason = (c, wantMimic) => { const f = brain.notice(c.x); let k = 0, best = -1; f.forEach((v, i) => { const pull = v * brain.p.w[i] * (wantMimic ? 1 : -1); if (pull > best) { best = pull; k = i; } }); return best > 0.4 ? CONCEPTS[k] : null; };

// ---- Shared drawing ----------------------------------------------------------------------------
function speaker(g, who, line, n) {
  panel(g, 8, 126, 304, 48, 'paper');
  if (who === 'moss') { g.save(); g.beginPath(); g.rect(12, 130, 36, 40); g.clip(); box(g, 12, 130, 36, 40, P.night); A.moss(g, 30, 190, { mood: 'calm', blink: blinkNow() }); g.restore(); } else { g.save(); g.beginPath(); g.rect(12, 130, 36, 40); g.clip(); box(g, 12, 130, 36, 40, '#ffd23f'); for (let i = 0; i < 6; i++) box(g, 12, 130 + i * 8, 36, 3, '#ffb71f'); A.lucky(g, 30, 189, 2); g.restore(); }
  text(g, who === 'moss' ? 'Moss' : 'Lucky', 54, 131, who === 'moss' ? '#077a4d' : '#b8126a');
  const all = wrap(line, 246); let left = n; all.forEach((l, i) => { text(g, l.slice(0, Math.max(0, left)), 54, 143 + i * 10, P.ink); left -= l.length; });
}
const blinkNow = () => t % 3.7 < 0.13;
const bob = () => (calm.matches ? 0 : Math.sin(t * 1.8) > 0.3 ? 1 : 0);
function header(g, s, sub) { panel(g, 4, 4, 266, 18, 'wood'); text(g, s, 10, 9, P.cream); if (sub) text(g, sub, 264, 9, P.glow, 1); }

/** What Moss believes, drawn as bars: left means friend, right means mimic. */
function beliefs(g, x, y, w, b, top = 10) {
  const row = top === 10 ? 9 : 10, list = b.beliefs(), mid = x + 48 + (w - 48) / 2, half = (w - 52) / 2;
  text(g, 'friend', mid - 4, y, '#077a4d', 1); text(g, 'worry', mid + 4, y, '#c9123c'); y += 11;
  const shown = top === 10 ? list : list.filter((c) => Math.abs(c.weight) > 0.35).sort((p, q) => Math.abs(q.weight) - Math.abs(p.weight)).slice(0, top);
  box(g, mid, y - 1, 1, shown.length * row, P.fold);
  shown.forEach((c, i) => { const v = Math.max(-1, Math.min(1, c.weight / 4)), len = Math.round(Math.abs(v) * half); text(g, c.name, x, y + i * row, P.ink); if (len) { box(g, v > 0 ? mid + 1 : mid - len, y + i * row, len, 7, v > 0 ? P.mimic : P.friend); box(g, v > 0 ? mid + 1 : mid - len, y + i * row + 5, len, 2, v > 0 ? '#c9123c' : '#077a4d'); } });
  if (!shown.length) text(g, 'nothing yet', mid, y, '#95447c', 0.5);
}

// ---- Screens -----------------------------------------------------------------------------------
const screens = {
  title(g) {
    A.scene(g, 'night'); A.portcullis(g, 0); A.moss(g, 176, 160, { bob: bob(), blink: blinkNow() });
    const big = (s, y, c, k) => { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [2, 2], [1, 2], [2, 1]]) text(g, s, 12 + dx, y + dy, P.ink, 0, k); text(g, s, 12, y, c, 0, k); };
    big('The Bouncer', 14, P.cream, 2); big('in My Head', 33, P.leaf, 2); text(g, '40 thoughts a second.', 13, 55, P.ink); text(g, '40 thoughts a second.', 12, 54, P.cream); text(g, 'One very confused rock.', 13, 65, P.ink); text(g, 'One very confused rock.', 12, 64, P.cream);
    ui.announce('The Bouncer in My Head. Teach Moss, a stone bouncer, which thoughts to let in, and find out how a mind or a machine learns the wrong lesson.');
    const cont = save.open > 0;
    ui.button(g, 'play', 12, 80, 104, 18, cont ? `Night ${Math.min(5, save.open + 1)}` : 'Open the doors', () => { startMusic(); quick = false; startLevel(Math.min(4, save.open)); }, { kind: 'go', say: cont ? `Continue at night ${Math.min(5, save.open + 1)}` : 'Start: open the doors' });
    if (cont) LEVELS.forEach((l, i) => { if (i <= save.open) ui.button(g, `n${i}`, 12 + i * 21, 102, 18, 13, i + 1, () => { startMusic(); quick = false; startLevel(i); }, { kind: i < save.open ? 'amber' : 'wood', say: `Play night ${i + 1}, ${l.title}` }); });
    ui.button(g, 'quick', 12, cont ? 119 : 102, 104, 13, '2-minute version', () => { startMusic(); quick = true; startLevel(1); }, { kind: 'amber', say: 'Two-minute version: play only the best night' });
    ui.button(g, 'class', 12, cont ? 136 : 119, 104, 13, S.sure ? 'Sure? Tap again' : save.before === null ? 'Classroom mode' : 'Restart class check', () => { if ((cont || save.before !== null) && !S.sure) { S.sure = true; return; } startMusic(); quick = false; save = { best: [0, 0, 0, 0, 0], open: 0, before: null, after: null }; go('quiz', { q: 0, right: 0, when: 'before' }); }, { say: save.before === null && !cont ? 'Classroom mode: three questions before and after the game' : S.sure ? 'Tap again to erase stars and restart the class check' : 'Classroom mode: starts over and erases your stars' });
    text(g, 'A real neural network learns from you. No scripts.', 161, 169, P.ink, 0.5); text(g, 'A real neural network learns from you. No scripts.', 160, 168, P.cream, 0.5);
  },

  talk(g) {
    A.scene(g, ['night', 'day', 'dawn', 'night', 'day'][level]); A.portcullis(g, 1); A.moss(g, 176, 160, { bob: bob(), blink: blinkNow(), mood: 'calm' }); A.lucky(g, 112, 161);
    if (level === 2) L.night.filter((c) => c.v.folk === 'river').slice(0, 3).forEach((c, i) => A.visitor(g, c, 24 + i * 26, 158 + (i % 2)));
    header(g, `Night ${level + 1}: ${L.title}`);
    const [who, line] = S.lines[S.n]; S.chars = (S.chars ?? 0) + (calm.matches ? 999 : S.dt * 46); if (S.chars < line.length && Math.floor(S.chars) % 4 === 0 && Math.floor(S.chars) !== S.beep) { S.beep = Math.floor(S.chars); sfx.talk(); }
    speaker(g, who, line, Math.floor(S.chars)); ui.announce(`${who === 'moss' ? 'Moss' : 'Lucky'}: ${line}`);
    const step = () => { if (S.chars < line.length) S.chars = 999; else if (++S.n >= S.lines.length) S.next(); else S.chars = 0; };
    ui.area(g, 'talk', 0, 24, W, HT - 24, `Continue`, step); if (S.chars >= line.length && S.lines[S.n] && Math.sin(t * 5) > -0.3) text(g, '>', 302, 162, P.ember);
  },

  lesson(g) {
    box(g, 0, 0, W, HT, P.dark); for (let i = 0; i < 9; i++) { box(g, 0, i * 20, W, 1, '#4a0b3e'); box(g, (i * 83) % W, i * 20 + 6, 40, 1, '#731a60'); }
    const forge = level === 3, left = forge ? L.tear - torn.size : L.slots - added.length;
    header(g, TASK[level]);
    const used = new Set(added.map((c) => c.from));
    if (!forge) {
      const cols = 6; L.tray.forEach((c, i) => {
        const x = 5 + (i % cols) * 26, y = 26 + Math.floor(i / cols) * 31, off = used.has(i), sel = S.pick === i;
        const e = ui.area(g, `t${i}`, x, y, 25, 29, `Thought ${i + 1}: ${describe(c)}${off ? ', already in the book' : ''}`, () => { S.pick = i; }, { disabled: off }), up = e.hover && !off ? 1 : 0;
        panel(g, x, y - up, 25, 29, sel ? 'amber' : 'paper'); if (off) g.globalAlpha = 0.2; A.visitor(g, c, x + 12, y + 26 - up); g.globalAlpha = 1;
      });
      const c = L.tray[S.pick], ready = c && !used.has(S.pick) && left > 0;
      const put = (y) => { added.push({ ...c, y, from: S.pick }); used.add(S.pick); let n = L.tray.findIndex((_, i) => i > S.pick && !used.has(i)); if (n < 0) n = L.tray.findIndex((_, i) => !used.has(i)); S.pick = n < 0 || left <= 1 ? null : n; };
      panel(g, 5, 90, 62, 64, 'paper'); if (ready) A.visitor(g, c, 36, 150, 2); else text(g, '?', 36, 112, P.fold, 0.5, 2);
      text(g, ready ? c.v.name : left ? 'Tap a thought' : 'The book is full', 73, 93, P.cream); text(g, ready ? 'Friend or worry?' : left ? 'to look closer.' : 'Teach him now.', 73, 104, P.fold);
      ui.button(g, 'friend', 73, 116, 86, 16, 'Friend', () => put(0), { kind: 'friend', disabled: !ready, sound: 'pick' });
      ui.button(g, 'mimic', 73, 136, 86, 16, 'Worry', () => put(1), { kind: 'mimic', disabled: !ready, sound: 'pick' });
      text(g, left ? `${left} ${left === 1 ? 'page' : 'pages'} left to fill` : 'Tap a new page to undo it.', 8, 162, P.fold);
      ui.announce(`${TASK[level]} ${left} pages left.`);
    } else {
      panel(g, 6, 27, 154, 126, 'paper'); text(g, 'What Moss believes', 12, 32, '#b8126a'); beliefs(g, 12, 44, 142, S.now ?? brain);
      text(g, `${left} left. Tap a page to tear it.`, 8, 160, P.fold); ui.announce(`${TASK[level]} ${left} tears left.`);
    }
    // The open lesson book
    box(g, 165, 26, 151, 128, P.ink); box(g, 166, 27, 149, 126, '#e01f6f'); box(g, 168, 28, 72, 123, P.paper); box(g, 241, 28, 72, 123, P.paper); box(g, 238, 28, 3, 123, P.fold); box(g, 241, 28, 2, 123, P.fold);
    text(g, 'Friends', 203, 31, '#077a4d', 0.5); text(g, 'Worries', 278, 31, '#c9123c', 0.5);
    const pages = [...L.book.map((c, i) => ({ c, i })), ...added.map((c, i) => ({ c, a: i }))], n = [0, 0];
    const puzzled = forge ? (S.puzzle ??= surprise(brain, L.book)) : null;
    for (const { c, i, a } of pages) {
      const k = n[c.y]++, cols = 3, x = (c.y ? 242 : 169) + (k % cols) * 23, y = 40 + Math.floor(k / cols) * 27, gone = forge && torn.has(i);
      if (y > 130) continue;
      const act = forge ? () => { if (gone) torn.delete(i); else if (left > 0) { torn.add(i); sfx.tear(); } S.now = null; } : a !== undefined ? () => { added.splice(a, 1); } : null;
      const e = act && ui.area(g, `b${i ?? `a${a}`}`, x, y, 23, 26, forge ? `Page marked ${c.y ? 'worry' : 'friend'}: ${describe(c)}${puzzled[i] > 0.12 ? ', puzzles Moss' : ''}${gone ? ', torn out' : ''}` : `Take back ${describe(c)}`, act, { sound: forge ? null : 'back' });
      if (forge && puzzled[i] > 0.12 && !gone) { g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2); box(g, x, y, 23, 26, P.amber); g.globalAlpha = 1; }
      if (a !== undefined) box(g, x + 1, y + 1, 21, 25, '#f6edd2'); if (e?.hover) box(g, x, y + 25, 23, 1, P.ember);
      if (gone) g.globalAlpha = 0.18; A.visitor(g, c, x + 12, y + 25); g.globalAlpha = 1; if (gone) for (let q = 0; q < 16; q++) box(g, x + 3 + q, y + 4 + q, 2, 1, P.mimic);
    }
    const ok = forge ? torn.size > 0 : left === 0 || (level === 0 ? added.length >= 2 : added.length >= 1);
    ui.button(g, 'teach', 226, 158, 88, 17, left && !forge && ok ? 'Teach now' : 'Teach Moss', () => train(() => night('after')), { kind: 'go', disabled: !ok });
    ui.button(g, 'peek', 166, 158, 56, 17, brain ? 'X-ray' : 'Clear', () => { if (brain) go('morning', { k: 0, back: true }); else { added = []; S.pick = null; } }, { kind: 'wood' });
  },

  train(g) {
    box(g, 0, 0, W, HT, P.night); for (let i = 0; i < 60; i++) box(g, (i * 97) % W, (i * 41) % HT, 1, 1, '#ff74b1');
    const T = S.trainer; for (let i = 0; i < (calm.matches ? 12 : S.quick ? 6 : 1); i++) if (T.tick() && T.done % 6 === 0) sfx.learn(T.losses.at(-1));
    header(g, 'Moss is studying', `pass ${T.done} of ${T.o.steps}`);
    A.moss(g, 56, 150, { mood: T.done < T.o.steps ? 'think' : 'happy', bob: bob(), scale: 1 });
    const pages = book(); if (pages.length) { const c = pages[Math.floor(T.done / 5) % pages.length]; panel(g, 8, 32, 34, 36, 'paper'); A.visitor(g, c, 25, 64); text(g, c.y ? 'worry' : 'friend', 25, 71, c.y ? '#ffd0d6' : '#b0ffdc', 0.5); }
    panel(g, 104, 28, 208, 124, 'paper'); text(g, 'What he is starting to believe', 110, 33, '#b8126a'); beliefs(g, 110, 44, 110, T.brain);
    text(g, 'mistakes', 306, 44, '#95447c', 1); box(g, 230, 55, 1, 74, P.fold); box(g, 230, 129, 76, 1, P.fold);
    T.losses.forEach((l, i) => { const y = 128 - Math.min(72, l * 100); box(g, 231 + (i / T.o.steps) * 74, y, 1, 2, P.ember); });
    ui.announce('Moss is studying the lesson book.');
    if (T.done >= T.o.steps) { brain = T.brain; ui.button(g, 'done', 226, 156, 86, 18, 'He is ready', S.next, { kind: 'go' }); text(g, 'Live numbers. Nothing is scripted.', 8, 160, P.mist); } else { ui.button(g, 'skip', 226, 156, 86, 18, 'Study faster', () => { S.quick = true; }); text(g, `${pages.length} pages, ${pages.length * TRAINING.copies} pictures, over and over`, 8, 160, P.mist); }
  },

  bell(g) {
    A.scene(g, 'night'); A.portcullis(g, 0); A.moss(g, 176, 160, { bob: bob(), blink: blinkNow(), mood: 'think' }); header(g, 'When should Moss ring for you?', '6 rings');
    panel(g, 8, 28, 150, 118, 'paper'); let y = paragraph(g, 'Moss knows how sure he is. When should he wake you to look?', 14, 34, 138, P.ink);
    [[0.5, 'Never. Let me sleep.'], [0.7, 'Less than 70% sure'], [0.9, 'Less than 90% sure'], [0.99, 'Less than 99% sure']].forEach(([v, s], i) => ui.button(g, `r${i}`, 14, y + 6 + i * 18, 138, 14, s, () => { bellAt = v; }, { kind: bellAt === v ? 'amber' : 'wood', say: `${s}${bellAt === v ? ', chosen' : ''}` }));
    text(g, 'Ring too often and he runs out early.', 9, 169, P.ink); text(g, 'Ring too often and he runs out early.', 8, 168, P.cream); ui.button(g, 'go', 250, 154, 62, 18, 'Open up', () => night('after'), { kind: 'go' }); ui.announce('Choose when Moss should ring the bell for help.');
  },

  night(g) {
    const N = L.night, c = N[S.i], sp = (S.fast ? 3.2 : S.mode === 'before' ? 1.5 : 1.15) * (S.i < 2 && !S.fast ? 0.8 : 1); S.pt += S.dt * sp;
    A.scene(g, 'night'); 
    let last = S.log.at(-1), x = 118, mood = 'calm', bubble = null, inside = false;
    if (S.phase === 'walk') { x = -14 + Math.min(1, S.pt / 0.75) * 132; if (S.pt > 0.75) { S.phase = 'think'; S.pt = 0; } }
    else if (S.phase === 'think') { mood = 'think'; if (S.pt > 0.55) { const p = brain.predict(c.x); if (L.bells && sureness(p) < bellAt && S.bells > 0) { S.bells--; sfx.bell(); S.phase = 'ring'; } else decide(p > 0.5, p, false); } }
    else if (S.phase === 'ring') mood = 'think';
    else if (S.phase === 'act') {
      mood = last.said ? 'mimic' : 'friend'; const k = Math.min(1, S.pt / 0.95); if (last.said) x = 118 - k * 135; else { x = 118 + k * 126; inside = k > 0.72; S.open = Math.min(1, S.open + S.dt * 5); }
      bubble = last.asked ? (last.said ? 'You said no' : 'You said yes') : `${last.said ? 'Worry' : 'Friend'}. ${Math.round(100 * sureness(last.p))}% sure`;
      if (S.pt > 1.25) { S.i++; S.pt = 0; S.phase = 'walk'; if (S.i >= N.length) { finishNight(); return screens[S.scene](g); } }
    }
    last = S.log.at(-1);
    if (S.phase !== 'act' || last.said) S.open = Math.max(0, S.open - S.dt * 5);
    if (S.phase !== 'ring' && inside) { g.save(); g.beginPath(); g.rect(A.GATE.x, 80, A.GATE.w, 90); g.clip(); } if (c) A.visitor(g, c, x, 159 - (Math.sin(S.pt * 22) > 0 && S.phase !== 'think' && !calm.matches ? 1 : 0)); if (S.phase !== 'ring' && inside) g.restore();
    A.portcullis(g, S.open); A.moss(g, 176, 160, { mood, bob: bob(), arm: S.phase === 'act' && last.said ? 1 : 0 });
    if (level === 4) for (let i = 0; i < 5; i++) { g.globalAlpha = 0.16; box(g, ((t * (5 + i * 3) + i * 90) % 420) - 100, 122 + i * 9, 130, 7, '#ffd0e2'); box(g, ((t * (4 + i * 2) + i * 140) % 420) - 100, 126 + i * 8, 90, 5, '#ffd0e2'); g.globalAlpha = 1; }
    header(g, `Night ${level + 1}: ${level === 4 ? 'into the fog' : level === 0 ? 'first shift' : S.mode === 'before' ? 'Moss on the door' : 'Moss tries again'}`, L.bells ? `${S.bells} rings left` : ''); g.globalAlpha = 0.6; box(g, 4, 24, 116, 13, P.ink); g.globalAlpha = 1; N.forEach((_, i) => A.lantern(g, 8 + i * 9, 26, S.log[i] ? +S.log[i].ok : 2));
    if (bubble) { const w = width(bubble) + 12, bx = 176 - w / 2; panel(g, bx, 76, w, 15, 'paper'); text(g, bubble, 176, 80, last.said ? '#c9123c' : '#077a4d', 0.5); }
    if (S.phase === 'act' && S.pt > 0.45 && !last.ok) { const m = last.said ? `${c.v.name} was a friend, and got locked out` : 'A worry got in!'; const w = width(m) + 14; panel(g, 160 - w / 2, 46, w, 16, 'mimic'); text(g, m, 160, 51, P.cream, 0.5); ui.announce(m); }
    if (S.phase === 'ring') { const clear = (S.clear ??= {})[S.i] ??= card({ ...c.v, fog: 0 }); panel(g, 78, 40, 164, 88, 'paper'); text(g, `Moss is only ${Math.round(100 * sureness(brain.predict(c.x)))}% sure`, 160, 45, '#b8126a', 0.5); box(g, 88, 57, 56, 54, P.night); A.visitor(g, clear, 116, 108, 2); text(g, 'Up close, you', 152, 62, P.ink); text(g, 'can see them', 152, 72, P.ink); text(g, 'clearly.', 152, 82, P.ink); ui.button(g, 'in', 151, 94, 42, 14, 'Let in', () => decide(false, 0.5, true), { kind: 'friend' }); ui.button(g, 'out', 196, 94, 42, 14, 'Refuse', () => decide(true, 0.5, true), { kind: 'mimic' }); text(g, 'Any tail?', 116, 115, '#95447c', 0.5); ui.announce(`Moss rings the bell. Up close you see ${describe(clear)}. Let them in?`); }
    else ui.button(g, 'fast', 262, 158, 52, 16, S.fast ? 'Slower' : 'Faster', () => { S.fast = !S.fast; });
  },

  morning(g) {
    A.scene(g, 'dawn'); g.globalAlpha = 0.45; box(g, 0, 0, W, HT, P.ink); g.globalAlpha = 1; header(g, 'Look inside Moss');
    S.list ??= (() => { const wrong = L.night.filter((c) => (brain.predict(c.x) > 0.5) !== c.v.mimic).sort((a, b) => (level === 1 ? a.v.mimic - b.v.mimic : 0)); return wrong.length ? wrong : L.night.slice(0, 4); })();
    const c = S.list[S.k], said = brain.predict(c.x) > 0.5, wrong = said !== c.v.mimic; (S.heat ??= new Map()); if (!S.heat.has(c)) S.heat.set(c, xray(brain, c.x));
    panel(g, 6, 26, 118, 126, 'dark'); const s = 4, hx = 17, hy = 28; g.drawImage(A.visitorCanvas(c), hx - 4, hy - 4, 26 * s, 26 * s); if (!S.plain) A.heatmap(g, c, S.heat.get(c), hx, hy, s);
    text(g, S.plain ? 'What you see' : 'What Moss looked at', 65, 129, P.glow, 0.5);
    ui.button(g, 'prev', 10, 138, 16, 12, '<', () => { S.k = (S.k + S.list.length - 1) % S.list.length; }, { say: 'Previous visitor' }); ui.button(g, 'eye', 30, 138, 70, 12, S.plain ? 'X-ray on' : 'X-ray off', () => { S.plain = !S.plain; }, { kind: 'amber' }); ui.button(g, 'next', 104, 138, 16, 12, '>', () => { S.k = (S.k + 1) % S.list.length; }, { say: 'Next visitor' });
    panel(g, 128, 26, 186, 126, 'paper'); const why = bestReason(c, said), truth = c.v.mimic ? 'a worry' : 'a friend';
    text(g, wrong ? `${c.v.name} was ${truth}.` : `${c.v.name} is ${truth}.`, 134, 31, P.ink); text(g, `Moss said ${said ? 'worry' : 'friend'}.`, 134, 41, said ? '#c9123c' : '#077a4d'); text(g, `${S.k + 1} of ${S.list.length}`, 308, 31, '#95447c', 1);
    const q = why ? `"I saw a ${why.name}. My book says that means ${said ? 'worry' : 'friend'}."` : '"I saw nothing I know from my book."'; let y = paragraph(g, q, 134, 54, 172, '#077a4d');
    beliefs(g, 134, y + 2, 172, brain, 3); paragraph(g, MORNING[level], 134, 121, 174, '#b8126a'); ui.announce(`${c.v.name} was ${truth}. Moss said ${said ? 'worry' : 'friend'}. ${q} ${MORNING[level]}`);
    const fix = S.back || L.failFirst || level === 0; ui.button(g, 'fix', 200, 157, 114, 18, level === 4 ? 'Change the bell' : level === 3 ? 'Find the forgeries' : 'Fix the lesson book', () => (level === 4 ? go('bell') : go('lesson', { pick: added.length ? null : 0 })), { kind: 'go' }); if (fix) text(g, 'Bright spots changed his mind.', 9, 169, P.ink), text(g, 'Bright spots changed his mind.', 8, 168, P.cream);
  },

  result(g) {
    A.scene(g, 'dawn'); A.portcullis(g, 1); A.moss(g, 250, 160, { mood: S.stars ? 'happy' : 'sad', arm: S.stars === 3 ? 1 : 0, bob: bob() }); header(g, `After night ${level + 1}`); A.lucky(g, 292, 161);
    panel(g, 10, 30, 196, 116, 'paper'); for (let i = 0; i < 3; i++) A.star(g, 18 + i * 26, 37, i < S.stars && S.t > 0.25 + i * 0.25);
    text(g, `${S.right} of ${L.night.length}`, 200, 37, P.ink, 1, 2); text(g, 'judged right', 200, 54, '#95447c', 1);
    let y = 68; if (S.exam !== undefined) { text(g, `On 200 other thoughts: ${Math.round(S.exam * 100)}%`, 18, y, P.ink); y += 12; }
    if (S.was !== undefined) { const bar = (l, v, yy, c) => { text(g, l, 18, yy, '#95447c'); box(g, 56, yy, 142, 7, P.fold); box(g, 56, yy, 142 * v, 7, c); }; bar('Before', S.was, y, P.mimic); bar('Now', S.exam, y + 10, P.friend); y += 23; }
    if (level === 4) { text(g, `Moss woke you ${S.asked} ${S.asked === 1 ? 'time' : 'times'}.`, 18, y, P.ink); y += 14; }
    y = paragraph(g, S.stars ? (quick ? 'A layer of my song came back. "I was scared of the wrong thing."' : `You won back ${LAYERS[level]}. "${WON[level]}"`) : level === 0 ? 'He guessed. Show him twins that differ in one thing: the tail.' : level === 4 ? 'The fog fooled him. Try letting him ring more, or less.' : 'He is still leaning on the wrong clue. Look inside and try again.', 18, y + 1, 182, P.ink);
    ui.announce(`Moss judged ${S.right} of ${L.night.length} thoughts right. ${S.stars} stars.`);
    if (S.stars) ui.button(g, 'next', 122, 154, 84, 18, 'What it means', () => go('real'), { kind: 'go' }); else ui.button(g, 'look', 122, 154, 84, 18, 'Look inside', () => go('morning', { k: 0, back: true }), { kind: 'go' });
    ui.button(g, 'again', 10, 154, 54, 18, 'Retry', () => { attempt++; startLevel(level, true); }); if (!S.stars) ui.button(g, 'pass', 68, 154, 50, 18, 'Move on', () => go('real')); else if (S.stars < 3) ui.button(g, 'look', 68, 154, 50, 18, 'X-ray', () => go('morning', { k: 0, back: true }));
  },

  real(g) {
    const R = REAL[level]; A.scene(g, 'day'); g.globalAlpha = 0.35; box(g, 0, 0, W, HT, P.ink); g.globalAlpha = 1; panel(g, 14, 14, 276, 134, 'paper'); box(g, 19, 19, 266, 1, P.fold); box(g, 19, 142, 266, 1, P.fold);
    text(g, 'Real AI does this too', 24, 25, '#95447c'); text(g, R.head, 24, 37, P.ink, 0, 2); let y = paragraph(g, R.body, 24, 60, 256, P.ink); if (R.link) ui.link(g, 'src', 24, 127, R.link[0], R.link[1]);
    text(g, R.idea, 152, 112, '#c9123c', 0.5); ui.announce(`${R.head}. ${R.body} ${R.idea}`);
    ui.button(g, 'on', 198, 154, 92, 18, quick ? 'Play it all' : level < 4 ? `On to night ${level + 2}` : 'Finish', () => { if (quick) { quick = false; startLevel(0); } else if (level < 4) startLevel(level + 1); else if (save.before !== null && save.after === null) go('quiz', { q: 0, right: 0, when: 'after' }); else go('end'); }, { kind: 'go' });
  },

  quiz(g) {
    const Q = QUIZ[S.q]; A.scene(g, 'day'); g.globalAlpha = 0.3; box(g, 0, 0, W, HT, P.ink); g.globalAlpha = 1; header(g, S.when === 'before' ? 'Before you play: what do you think?' : 'One more time: what do you think now?', `${S.q + 1} of 3`);
    panel(g, 22, 30, 276, 122, 'paper'); let y = paragraph(g, Q.q, 32, 38, 256, P.ink) + 6; ui.announce(Q.q);
    Q.a.forEach((a, i) => ui.button(g, `q${S.when}${S.q}${i}`, 32, y + i * 21, 256, 17, a, () => { const right = S.right + (i === Q.ok); if (S.q < 2) go('quiz', { q: S.q + 1, right, when: S.when }); else { save[S.when] = right; keep(); if (S.when === 'before') startLevel(0); else go('end'); } }));
    text(g, "It's fine to guess. Answers stay in this browser.", 161, 169, P.ink, 0.5); text(g, "It's fine to guess. Answers stay in this browser.", 160, 168, P.cream, 0.5);
  },

  end(g) {
    A.scene(g, 'night'); A.portcullis(g, 1); const crowd = (S.crowd ??= [...setup(0, 3).tray, ...setup(2, 3).tray].filter((c) => !c.v.mimic).slice(0, 7)), hop = (i) => (calm.matches ? 0 : Math.max(0, Math.round(3 * Math.sin(t * 5.86 + i * 1.3))));
    crowd.forEach((c, i) => A.visitor(g, c, 14 + i * 21, 160 - hop(i))); A.moss(g, 186, 160, { mood: 'happy', arm: Math.sin(t * 2.93) > 0 ? 1 : 0, bob: -hop(2) }); A.lucky(g, 216, 161 - hop(5));
    const stars = save.best.reduce((a, b) => a + b, 0), all = songLayers() === 5; panel(g, 6, 6, 188, 100, 'paper'); text(g, all ? 'I remember it now.' : 'I can almost hear it.', 13, 12, '#c9123c', 0, 1);
    REAL.forEach((r, i) => { box(g, 13, 27 + i * 11, 5, 5, save.best[i] ? ['#1fc77c', '#ffb71f', '#3f8cff', '#ff8a5c', '#ff3b4e'][i] : P.fold); text(g, r.idea, 22, 26 + i * 11, P.ink); });
    paragraph(g, "Worries still queue up. They just don't run the door.", 13, 82, 176, '#077a4d');
    text(g, `${stars} of 15 stars${save.before !== null && save.after !== null ? `. Class check: ${save.before} of 3, then ${save.after} of 3` : ''}`, 9, 111, P.ink); text(g, `${stars} of 15 stars${save.before !== null && save.after !== null ? `. Class check: ${save.before} of 3, then ${save.after} of 3` : ''}`, 8, 110, P.cream);
    ui.announce(`The party is on. ${stars} of 15 stars.`); ui.button(g, 'home', 200, 162, 54, 15, 'Again', () => go('title'), { kind: 'go' });
    ui.button(g, 'share', 258, 162, 58, 15, S.copied ? 'Copied' : 'Share', () => { const line = `The Bouncer in My Head: ${stars}/15 stars.${save.before !== null && save.after !== null ? ` Class check ${save.before}/3 before, ${save.after}/3 after.` : ''} I taught a neural network and caught it judging people by their hats.`; navigator.clipboard?.writeText(line).then(() => { S.copied = true; }, () => {}); }, { say: 'Copy my results' });
  },
};

const songLayers = () => save.best.filter(Boolean).length;
const describe = (c) => { const v = c.v; return `${v.name}, ${v.folk === 'river' ? 'blue skin with an eel, ' : ''}${v.hood} hood${{ none: '', lantern: ', lantern', glow: ', glow stick', gift: ', gift box' }[v.item]}, ${v.fog > 0 ? 'hidden in fog' : v.mimic ? 'a purple tail behind' : 'no tail'}`; };
function decide(said, p, asked) { const c = L.night[S.i], ok = said === c.v.mimic; S.log.push({ said, p, asked, ok }); S.phase = 'act'; S.pt = 0; if (!said) sfx.gate(); setTimeout(() => (ok ? sfx.right() : sfx.wrong()), 250); }
function finishNight() {
  const right = S.log.filter((l) => l.ok).length;
  if (S.mode === 'before') { L.was = accuracy(brain, exam(level)); return go('morning', { k: 0 }); }
  const stars = right === 12 ? 3 : right >= 11 ? 2 : right >= 10 ? 1 : 0; save.best[level] = Math.max(save.best[level], stars); save.open = Math.max(save.open, Math.min(4, level + (stars ? 1 : 0))); keep(); if (stars) sfx.win();
  go('result', { right, stars, asked: S.log.filter((l) => l.asked).length, exam: level === 4 ? undefined : accuracy(brain, exam(level)), was: L.was });
}

export function frame(g, dt) {
  t += dt; S.dt = dt; A.club.t = t; A.club.still = calm.matches; A.club.layers = songLayers(); setLayers(A.club.layers); S.t = (S.t ?? 0) + dt; g.imageSmoothingEnabled = false; ui.begin(); screens[S.scene](g);
  const so = ui.button(g, 'sound', 296, 4, 20, 18, '', () => { toggle(); }, { kind: 'wood', say: isOn() ? 'Turn sound off' : 'Turn sound on' }), sy = so.hover ? 8 : 9;
  box(g, 301, sy + 2, 2, 3, P.cream); box(g, 303, sy + 1, 1, 5, P.cream); box(g, 304, sy, 1, 7, P.cream); if (isOn()) { box(g, 307, sy + 2, 1, 3, P.glow); box(g, 309, sy, 1, 7, P.glow); } else for (let i = 0; i < 4; i++) { box(g, 307 + i, sy + 2 + i, 1, 1, P.mimic); box(g, 310 - i, sy + 2 + i, 1, 1, P.mimic); }
  if (S.scene !== 'title' && S.scene !== 'end') {   // the way out: a little house, beside the sound button (or under it, where there is no header)
    const [hx, hy] = S.scene === 'real' ? [296, 26] : [273, 4], e = ui.button(g, 'home-menu', hx, hy, 20, 18, '', goHome, { kind: 'wood', say: 'Back to the title screen' }), y = hy + (e.hover ? 3 : 4);
    for (let i = 0; i < 5; i++) box(g, hx + 9 - i, y + i, 2 + i * 2, 1, P.cream); box(g, hx + 6, y + 5, 8, 4, P.cream); box(g, hx + 9, y + 6, 2, 3, P.wood);
  }
  ui.end();
}
function goHome() { quick = false; go('title'); }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.scene !== 'title') goHome(); });
export const debug = { get S() { return S; }, get L() { return L; }, get brain() { return brain; }, get save() { return save; }, startLevel };
