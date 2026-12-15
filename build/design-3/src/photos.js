import gsap from 'gsap';
import { PHOTOS } from './data.js';

/* ---------- photo wall: a long strip of square tiles that moves sideways as you scroll ----------
   The signal path runs through it as a square wave. Each column waits until it comes into view, jumps up in tomato,
   then settles as path, blank tile or a piece of a photo that sharpens from coarse blocks.
   Built for phones: every column is its own small canvas, so a frame only redraws the two or three that are moving, and each photo is a
   still picture under the columns, which leave its place clear piece by piece. */
const ROWS = 7, COLS = 35;
const SLOTS = [ // one place per photo: x, y, width, height in tiles
  [0, 0, 6, 4], [0, 5, 3, 2], [4, 5, 3, 2], [9, 0, 3, 2], [8, 3, 6, 4], [15, 0, 5, 3],
  [15, 4, 4, 3], [21, 0, 6, 4], [23, 5, 3, 2], [28, 0, 3, 2], [32, 0, 3, 2], [28, 3, 6, 4],
];
const span = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + Math.sign(b - a) * i);
const along = (y, a, b) => span(a, b).map(x => [x, y]), updown = (x, a, b) => span(a, b).map(y => [x, y]);
const TRACK = [...along(4, 0, 6), ...updown(7, 4, 2), ...along(2, 8, 13), ...updown(14, 2, 3), ...along(3, 15, 19), ...updown(20, 3, 4), ...along(4, 21, 26), ...updown(27, 4, 2), ...along(2, 28, 34)];
const CELLS = Array.from({ length: COLS }, () => Array.from({ length: ROWS }, () => null));
SLOTS.forEach(([x, y, w, h], n) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) CELLS[x + i][y + j] = { n, i, j }; });
TRACK.forEach(([x, y], p) => { CELLS[x][y] = { p }; });
const MID = CELLS.map(c => { const ys = c.map((k, y) => k?.p !== undefined ? y : -1).filter(y => y >= 0); return ys.reduce((a, b) => a + b, 0) / ys.length; });
const STEPS = [1, 2, 4, 9], JUMP = 170, SHARPEN = 420, LAG = 45, DONE = JUMP + SHARPEN + LAG * ROWS; // blocks per tile while sharpening; times in ms
const TOMATO = '#ee4e2c', SHADE = '#b93a1f', PINK = '#f0b9a9', BLANK = '#dbe1de';

const KEEP = { willReadFrequently: true }; // held in normal memory: phones throw away graphics memory while the browser is in the background

/* stand-in picture until a real one is set in data.js: square figures on a plain floor */
function drawn(k) {
  const c = document.createElement('canvas'), g = c.getContext('2d', KEEP); c.width = 960; c.height = 640;
  const box = (f, ...r) => { g.fillStyle = f; g.fillRect(...r); }, cloth = ['#1b2b26', '#7396ab', '#f4f5f2', '#d3a046', '#7d9c88', '#4a5b55'], n = 5 + k % 4;
  box(['#c9d3d0', '#d8d0bd', '#c3cfd6', '#cfd6c8', '#d9c9c2', '#cdd2cf'][k % 6], 0, 0, 960, 640); box('rgb(255 255 255 / .35)', 90 + k * 30, 70, 420, 230); box('rgb(27 43 38 / .14)', 0, 470, 960, 170);
  for (let i = 0; i < n; i++) {
    const x = 90 + i * (780 / n) + (i * k % 3) * 14, h = 300 + (i * 37 + k * 23) % 60, y = 560 - h + (i % 2) * 26;
    box(['#8a5a3c', '#a9714b', '#6f4630'][(i + k) % 3], x + 13, y, 36, 46); box('#17231f', x + 11, y - 8, 40, 18); box(i === k % n ? TOMATO : cloth[(i + k) % 6], x, y + 50, 62, 128); box('#2b3a35', x + 6, y + 178, 22, h - 178); box('#2b3a35', x + 34, y + 178, 22, h - 178);
  }
  return c;
}
const load = (p, k) => !p.src ? Promise.resolve(drawn(k)) : new Promise(done => { const i = new Image(); i.onload = () => i.decode().catch(() => {}).then(() => done(i)); i.onerror = () => done(drawn(k)); i.src = p.src; });
const cover = (img, w, h) => { // img cut to fill w × h, favouring the upper part, where faces are
  const c = document.createElement('canvas'), g = c.getContext('2d', KEEP); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const s = Math.max(c.width / img.width, c.height / img.height); g.imageSmoothingQuality = 'high'; g.drawImage(img, (c.width - img.width * s) / 2, (c.height - img.height * s) * .4, img.width * s, img.height * s); return c;
};

export function createPhotos(calm) {
  const $ = s => document.querySelector(s), sec = $('#photos'), hold = $('#photos .hold'), wall = $('#photos .wall'), strip = $('#strip');
  let S = 0, css = 0, lift = 0, run = 0, imgs = null, asked = false, ready = false, maps = [], W = 0, H = 0, x = -1, pulse = null, rest = 0, top = 0, tall = 0, inset = 0, wide = 0, job = 0;
  const start = Array(COLS).fill(0), live = new Set(), set = [], look = [];

  strip.insertAdjacentHTML('beforeend', PHOTOS.map((p, n) => { const [a, b, w, h] = SLOTS[n]; return `<button data-n="${n}" aria-label="Open photo: ${p.caption}" style="left:${a / COLS * 100}%;top:${b / ROWS * 100}%;width:${w / COLS * 100}%;height:${h / ROWS * 100}%"><span>${p.caption}</span></button>`; }).join('') + CELLS.map((_, c) => `<canvas aria-hidden="true" style="left:${c / COLS * 100}%;width:${100 / COLS}%"></canvas>`).join(''));
  const buttons = [...strip.querySelectorAll('button')], cvs = [...strip.querySelectorAll('canvas')], pens = cvs.map(c => c.getContext('2d'));

  function fit() {
    if (innerWidth !== W || Math.abs(innerHeight - H) >= 120) { // ignore the address bar coming and going
      W = innerWidth; H = innerHeight;
      const dpr = Math.min(2, devicePixelRatio || 1), room = hold.clientHeight - $('#photos h2').offsetHeight - (W > 900 ? 44 : 34);
      S = Math.floor(Math.max(40, Math.min(room / ROWS, (wall.clientWidth - 40) / (W > 900 ? 9 : 4.4))) * dpr); css = S / dpr; lift = Math.ceil(S * .34);
      strip.style.width = css * COLS + 'px'; strip.style.height = css * ROWS + 'px';
      cvs.forEach(cv => { cv.width = S; cv.height = S * ROWS + lift; cv.style.height = cv.height / dpr + 'px'; cv.style.top = -lift / dpr + 'px'; });
      run = Math.max(0, css * COLS + parseFloat(getComputedStyle(strip).marginLeft) * 2 - wall.clientWidth); sec.style.height = hold.clientHeight + run + 'px'; x = -1;
      if (imgs) cut(); redraw();
    }
    top = sec.offsetTop; tall = sec.offsetHeight; inset = strip.offsetLeft; wide = wall.clientWidth;
  }
  const redraw = () => { look.length = 0; for (let c = 0; c < COLS; c++) column(c, performance.now()); };
  cvs.forEach(cv => cv.addEventListener('contextrestored', redraw)); document.addEventListener('visibilitychange', () => { if (!document.hidden) { redraw(); if (box.open) show(at); } }); // coming back to the page: paint the tiles again
  async function cut() { // one photo per frame, so preparing them never holds up the scroll
    const me = ++job;
    for (let n = 0; n < imgs.length; n++) {
      const [, , w, h] = SLOTS[n], full = cover(imgs[n], w * S, h * S), still = new Image(), old = buttons[n].querySelector('img'); maps[n] = STEPS.map(k => cover(full, w * k, h * k));
      const blob = await new Promise(done => full.toBlob(done, 'image/webp', .92)); still.alt = ''; still.draggable = false; still.src = URL.createObjectURL(blob); await still.decode().catch(() => {});
      if (me !== job) return URL.revokeObjectURL(still.src); if (old) URL.revokeObjectURL(old.src); old?.remove(); buttons[n].prepend(still); await new Promise(requestAnimationFrame); if (me !== job) return;
    }
    ready = true; redraw();
  }
  function tile(g, r, up, face, side) {
    const i = Math.max(1, S * .03), z = up * S * .3, b = r * S + i + lift, s = S - i * 2;
    if (z > .5) { g.fillStyle = side; g.fillRect(i, b - z + s, s, z); } g.fillStyle = face; g.fillRect(i, b - z, s, s);
    if (z > 1) { g.strokeStyle = 'rgb(255 255 255 / .3)'; g.lineWidth = Math.max(1, S * .012); g.strokeRect(i + 1, b - z + 1, s - 2, s - 2); }
  }
  const age = (c, r, now) => start[c] ? now - start[c] - Math.abs(r - MID[c]) * LAG : -1, glow = k => pulse === null ? 0 : Math.max(0, 1 - Math.abs(k.p - pulse) / 2.5);
  const stage = t => t < 0 ? -1 : t < JUMP ? -2 : Math.min(STEPS.length, Math.floor((t - JUMP) / SHARPEN * STEPS.length));
  function column(c, now) { // drawn again only when something in it has changed; a jumping tile covers only the one above it
    const now_ = CELLS[c].map((k, r) => { const t = age(c, r, now), s = stage(t); return s === -2 ? t : k?.p !== undefined ? s < 0 ? -1 : 9 + glow(k) : k ? s : Math.min(s, 0); }).join(); if (now_ === look[c]) return; look[c] = now_;
    const g = pens[c]; g.clearRect(0, 0, S, S * ROWS + lift); g.imageSmoothingEnabled = false;
    for (let r = 0; r < ROWS; r++) {
      const k = CELLS[c][r], t = age(c, r, now), sharp = stage(t) === STEPS.length;
      if (k?.n !== undefined && !sharp) { g.fillStyle = '#e7ebe9'; g.fillRect(0, r * S + lift, S, S); } // hides the still picture until this piece is sharp
      if (t < 0) tile(g, r, 0, BLANK); else if (t < JUMP) tile(g, r, Math.sin(t / JUMP * Math.PI), TOMATO, SHADE);
      else if (!k) tile(g, r, 0, BLANK);
      else if (k.p !== undefined) { const q = glow(k); tile(g, r, q * .8, q > .35 ? TOMATO : PINK, q > .35 ? SHADE : '#d39a8a'); }
      else if (!sharp && maps[k.n]) { const l = stage(t), m = maps[k.n][l], n = m.width / SLOTS[k.n][2], e = Math.max(1, S * .02); g.drawImage(m, k.i * n, k.j * n, n, n, e, r * S + lift + e, S - e * 2, S - e * 2); }
    }
  }
  function frame(_, ms) {
    const y = scrollY;
    if (!asked && y > top - H * 3) { asked = true; Promise.all(PHOTOS.map(load)).then(r => { imgs = r; cut(); }); }
    if (y < top - H * 1.2 || y > top + tall) return;
    const now = performance.now(), to = Math.min(run, Math.max(0, y - top)), nx = x < 0 || calm ? to : Math.abs(to - x) < .3 ? to : x + (to - x) * Math.min(1, ms / 90); // a short glide behind the scroll
    if (nx !== x) { x = nx; strip.style.transform = `translate3d(${-x}px,0,0)`; }
    if (!ready || y < top - H * (W > 900 ? .55 : .25)) return; // phones wait until the 3D scene is nearly covered, so the two never run hard together
    const left = inset - x, edge = wide * (x >= run - 2 ? 1 : .93);
    let last = 0;
    for (let c = 0; c < COLS; c++) {
      const a = left + c * css;
      if (!start[c] && a < edge) { start[c] = calm || a + css < 0 ? 1 : Math.max(now, Math.min(last + 60, now + a / css * 60)); live.add(c); }
      last = Math.max(last, start[c]);
    }
    if (!calm && !live.size) { rest += ms; if (pulse === null && rest > 2200) pulse = TRACK.findIndex(([c]) => left + c * css > -css) - 3; } // now and then the signal runs through again
    if (pulse !== null) {
      const was = pulse; pulse += Math.min(ms, 50) * .016; for (let p = Math.floor(was) - 3; p <= pulse + 3; p++) if (TRACK[p]) live.add(TRACK[p][0]);
      const at = TRACK[Math.floor(pulse) - 3]; if (pulse > TRACK.length + 3 || at && left + at[0] * css > wide) { pulse = null; rest = 0; }
    }
    if (live.size) SLOTS.forEach(([a], n) => { // the still picture waits under its columns; the caption follows once three of them are sharp
      if (set[n] === 2 || !start[a]) return;
      if (!set[n] && now - start[a] > JUMP) { set[n] = 1; buttons[n].classList.add('in'); } if (start[a + 2] && now - start[a + 2] > DONE) { set[n] = 2; buttons[n].classList.add('set'); }
    });
    live.forEach(c => { column(c, now); if (now - start[c] > DONE && (pulse === null || !TRACK.some(([tc], p) => tc === c && Math.abs(p - pulse) < 4)) && !SLOTS.some(([a], n) => a + 2 === c && set[n] !== 2)) live.delete(c); });
  }
  gsap.ticker.add(frame);

  /* large view: the same sharpening, blocks first */
  const box = $('#photo'), big = $('#photo-big'); let at = 0, raf = 0;
  function show(n) {
    at = (n + PHOTOS.length) % PHOTOS.length; const im = imgs[at], dpr = Math.min(2, devicePixelRatio || 1), c = big.getContext('2d'), t0 = performance.now(); cancelAnimationFrame(raf);
    $('#photo-cap').textContent = PHOTOS[at].caption; $('#photo-n').textContent = `${at + 1} of ${PHOTOS.length}`; big.width = big.clientWidth * dpr; big.height = big.clientHeight * dpr;
    const s = Math.min(big.width / im.width, big.height / im.height), w = im.width * s, h = im.height * s, a = (big.width - w) / 2, b = (big.height - h) / 2;
    const draw = now => { const k = calm ? 9 : Math.floor((now - t0) / 85); c.clearRect(0, 0, big.width, big.height); c.imageSmoothingEnabled = k > 4; c.imageSmoothingQuality = 'high'; c.drawImage(k > 4 ? im : cover(im, 6 * 2 ** Math.max(0, k), 6 * 2 ** Math.max(0, k) * h / w), a, b, w, h); if (k < 5) raf = requestAnimationFrame(draw); };
    draw(t0);
  }
  buttons.forEach((b, n) => {
    b.onclick = () => { if (imgs) { box.showModal(); show(n); } };
    b.onfocus = () => { wall.scrollLeft = 0; if (!b.matches(':focus-visible')) return; const [a, , w] = SLOTS[n], c = (a + w / 2) * css - wall.clientWidth / 2; scrollTo(0, sec.offsetTop + Math.min(run, Math.max(0, c))); }; // tabbing brings the photo into view
  });
  $('#photo-x').onclick = () => box.close(); $('#photo-prev').onclick = () => show(at - 1); $('#photo-next').onclick = () => show(at + 1);
  box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) show(at + d); });
  let sx = null; box.addEventListener('touchstart', e => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', e => { const d = sx === null ? 0 : e.changedTouches[0].clientX - sx; if (Math.abs(d) > 48) show(at + (d < 0 ? 1 : -1)); sx = null; }, { passive: true });
  ['wheel', 'touchmove'].forEach(n => addEventListener(n, e => { if (box.open && e.cancelable) e.preventDefault(); }, { passive: false }));
  addEventListener('resize', () => { if (box.open) show(at); });
  return { fit };
}
