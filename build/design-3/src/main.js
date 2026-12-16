import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import * as THREE from 'three';
import { createWorld, PATH, BACK, calm } from './world.js';
import { CONTACTS, EVENTS, EVENT_STOPS, PASSES, SPONSORS, TEAM, WORKSHOPS } from './data.js';
import { createPhotos } from './photos.js';

gsap.registerPlugin(ScrollToPlugin);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => EVENTS.find(e => e.id === id) || WORKSHOPS.find(e => e.id === id), clamp = THREE.MathUtils.clamp;

/* ---------- event stops ---------- */
const spec = (...rows) => rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

const arrow = d => `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${d > 0 ? 'M3 10h13M11 5l5 5-5 5' : 'M17 10H4M9 5l-5 5 5 5'}"/></svg>`;
for (const el of $$('.event')) {
  el.innerHTML = `<div class="pin"><div class="copy"><div class="switch"><p>${el.dataset.stop === 'technical' ? 'Technical' : 'Non-technical'} events<span></span></p><div><button class="round prev">${arrow(-1)}</button><button class="round next">${arrow(1)}</button></div></div><h2 aria-live="polite"></h2><div class="foot"><p></p><dl class="spec"></dl><div class="row"><button class="btn" data-reg="code" aria-haspopup="dialog">Register</button><button class="link add" data-add="code"></button><button class="link more" aria-haspopup="dialog">More info</button></div></div></div></div>`;
}

/* ---------- 3D world ---------- */
const canvas = $('#world');
let world = null;
try { world = createWorld(canvas); } catch (e) { console.warn('3D unavailable, showing the page without it', e); canvas.remove(); }
const act = id => { world?.stations[id]?.act?.(); world?.ripple(id); };

/* one camera stop per section: w = how many world units must fit, x/y = where the scene sits on screen */
const at = (i, dy = 2) => new THREE.Vector3(PATH[i].x - BACK, dy, PATH[i].z - BACK), L = -.42, R = .4;
const STOPS = {
  hero: { f: new THREE.Vector3(-5, 2, -1.6), w: 18, frac: .66, x: .22, y: .04, tint: '#e7ebe9' },
  about: { f: new THREE.Vector3(15.4, 2, 4.4), w: 11, frac: .5, x: -.46, y: -.2, tint: '#dde4e1' },
  technical: { f: at(2, 2.2), x: L, tint: '#d9e2e6' }, nontechnical: { f: at(3, 2), x: R, tint: '#dce4de' },
  workshop: { f: at(4, 2.4), x: L, tint: '#dbe2e5' }, passes: { f: at(5, 1.4), x: R, tint: '#eae4d6' }, team: { f: at(6, 2.2), x: -.47, tint: '#dfe5e2' }, finale: { f: at(7, 4.7), x: R, w: 12, min: 14.2, tint: '#17231f', dark: 1 },
};
const stops = $$('[data-stop]').map((el, i) => ({ el, copy: $('.copy', el), id: el.dataset.stop, i, ...STOPS[el.dataset.stop] }));
stops.forEach(s => { s.col = new THREE.Color(s.tint); });
/* ---------- sponsors: a stepped stand of plaques, built as you scroll ---------- */
const MARKS = [ // stand-in logos, one per sponsor
  '<circle cx="15" cy="20" r="10"/><rect x="21" y="10" width="14" height="20"/>', '<path d="M4 34 20 6l16 28z"/>', '<path d="M20 4a16 16 0 1 0 0 32 16 16 0 0 0 0-32zm0 9a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"/>', '<rect x="4" y="6" width="32" height="7"/><rect x="4" y="17" width="22" height="7"/><rect x="4" y="28" width="12" height="7"/>',
  '<path d="M4 4h14v14H4zM22 22h14v14H22z"/><circle cx="29" cy="11" r="7"/>', '<path d="M20 3 37 20 20 37 3 20z"/>', '<rect x="4" y="4" width="32" height="32" rx="9"/>', '<path d="M4 36V4h10l12 18V4h10v32H26L14 18v18z"/>'];
const TIER = { 1: 'Title sponsor', 2: 'Associate sponsor', 3: 'Supporting sponsor' };
$('#stand').innerHTML = [1, 2, 3].map(t => `<div class="step t${t}"><div class="row">${SPONSORS.map((s, i) => s.tier !== t ? '' : `<figure class="plq" role="listitem"><div class="face"><figcaption>${s.logo ? `<img src="${s.logo}" alt="">` : `<svg viewBox="0 0 40 40" aria-hidden="true">${MARKS[i % MARKS.length]}</svg>`}<span><b>${s.name}</b><em>${TIER[t]}</em></span></figcaption></div></figure>`).join('')}</div><div class="slab">${'<i></i>'.repeat(t === 1 ? 18 : t === 2 ? 26 : 32)}</div></div>`).join('');
const build = [...$$('#stand .slab')].reverse().concat([...$$('#stand .t3 .plq'), ...$$('#stand .t2 .plq'), ...$$('#stand .t1 .plq')]);
/* the steps are rows of small cubes; a red ripple runs out from where you click, like the scene floors */
const cubes = $$('#stand .slab i'); let built = false;
const ripple = (x, y) => { if (calm) return; const far = cubes.map(c => { const r = c.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); }); cubes.forEach(c => { c.style.animation = 'none'; }); void cubes[0].offsetWidth; cubes.forEach((c, i) => { c.style.animation = `ripple .9s ${(far[i] / 900).toFixed(3)}s cubic-bezier(.3, 0, .3, 1)`; }); };
$('#stand').addEventListener('click', e => ripple(e.clientX, e.clientY));
$('#folk').innerHTML = CONTACTS.map(([role, name, tel]) => `<li><a href="tel:+91${tel.replace(' ', '')}"><span class="person"><small>${role}</small><b>${name}</b></span><span class="num">+91 ${tel}<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 3.5h3.8l1.7 4.2-2.2 1.6a11 11 0 0 0 4.4 4.4l1.6-2.2 4.2 1.7V17A14 14 0 0 1 3 3.5z"/></svg></span></a></li>`).join('');
const photos = createPhotos(calm);
/* scroll position: one short segment per section, filling as you pass through it */
$('#progress').innerHTML = $$('[data-stop], .solid').map(() => '<i><b></b></i>').join(''); const segs = $$('#progress b'), marks = $$('[data-stop], .solid');
let tops = [], end = 1, raised = -1; const fill = []; // where each section starts, read once per layout instead of on every frame
function chrome(y) {
  const at = scrollY;
  segs.forEach((el, i) => { const a = i ? tops[i] - vh * .5 : 0, b = i < tops.length - 1 ? tops[i + 1] - vh * .5 : end, f = +clamp((at - a) / Math.max(1, b - a), 0, 1).toFixed(3); if (f === fill[i]) return; fill[i] = f; el.style.transform = `scaleY(${f})`; el.parentNode.classList.toggle('now', f > 0 && f < 1); });
  const p = calm ? 1 : clamp((y - spons.t + vh * .35) / (spons.h - vh * .65), 0, 1) / .8, n = build.length;
  if (p !== raised) { raised = p; build.forEach((el, i) => { const k = clamp(p * n - i * .92, 0, 1).toFixed(3); if (k !== el.k) el.style.setProperty('--k', el.k = k); }); }
  if (p >= 1 && !built) { built = true; const r = $('#stand .t3 .slab').getBoundingClientRect(); ripple(r.left + r.width / 2, r.top); } else if (p < .3) built = false;
}
const solid = {}, spons = {}, talk = {}, nav = $('.nav'), links = $$('#menu a');
let vh = innerHeight, mobile = false;
const PAD = { passes: { t: 1.5 }, about: {} }; // room for things the outline does not hold, such as the icons dropped in the tray
function frameMobile(s) { // the whole scene, as large as the space between the menu and the words allows
  const W = innerWidth, H = canvas.clientHeight || vh, top = 62, low = vh - s.copy.offsetHeight + 22, o = { ...world.outlines[s.id] }, p = PAD[s.id] || {}; for (const k in p) o[k] += p[k];
  const w = o.r - o.l, h = o.t - o.b, px = Math.min((W - 20) / w, Math.max(90, low - top) / h), [fx, fy] = world.on(s.f), hh = H / px / 2, hw = W / px / 2;
  return { view: H / px, sx: (fx - (o.l + o.r) / 2) / hw, sy: 1 - (top + low) / H + (fy - (o.b + o.t) / 2) / hh };
}
function measure(soft) {
  vh = innerHeight; mobile = innerWidth <= 900; const a = innerWidth / vh;
  for (const s of stops) {
    const r = s.el.getBoundingClientRect(), top = r.top + scrollY; s.a = top; s.b = Math.max(top, top + r.height - vh);
    const w = s.w || 11.2;
    if (mobile) {
      if (!world) continue; const to = frameMobile(s);
      if (soft === true && !calm) gsap.to(s, { ...to, duration: .6, ease: 'power3.out', overwrite: true }); else { gsap.killTweensOf(s); Object.assign(s, to); }
    } else { s.view = Math.max(s.id === 'hero' ? 15.5 : s.min || 12, w / (a * (s.frac || .54))); s.sx = s.x; s.sy = s.y || 0; }
  }
  places();
}
function places() { // where the plain sections start
  photos.fit(); const box = (o, a, b = a) => { o.t = a.offsetTop; o.h = b.offsetTop + b.offsetHeight - o.t; };
  box(solid, $('#photos'), $('#contact')); box(spons, $('#sponsors')); box(talk, $('#contact')); tops = marks.map(el => el.offsetTop); end = document.documentElement.scrollHeight - innerHeight; // solid = the whole run of plain sections that cover the 3D world
}
const v = { focus: new THREE.Vector3(), sig: new THREE.Vector3(), view: 14, sx: 0, sy: 0, leg: 0, u: 0 }, col = new THREE.Color(), lerp = (a, b, t) => a + (b - a) * t;
let dark = null, tint = '', flat = false; // flat: plain sections fill the screen, so nothing behind them needs drawing
function solve(y) {
  let k = 0; while (k < stops.length - 1 && y > stops[k].b) k++;
  const s = stops[k], p = stops[k - 1]; let u = 1;
  if (p && y < s.a) { u = clamp((y - p.b) / (s.a - p.b), 0, 1); u = u * u * (3 - 2 * u); }
  const q = u < 1 ? p : s;
  v.focus.lerpVectors(q.f, s.f, u); v.sig.lerpVectors(PATH[q.i], PATH[s.i], u); v.leg = q.i; v.u = q === s ? 0 : u;
  v.view = lerp(q.view, s.view, u); v.sx = lerp(q.sx, s.sx, u); v.sy = lerp(q.sy, s.sy, u); if (u > 0 && u < 1) v.view *= 1 + Math.sin(u * Math.PI) * .12;
  const c = `#${col.lerpColors(q.col, s.col, u).getHexString()}`; if (c !== tint && !flat) document.body.style.backgroundColor = tint = c;
  if (mobile && !flat) for (const x of [s, p]) if (x && x.tone !== c) x.copy.style.setProperty('--tint', x.tone = c); // on phones the words sit on a fade of the same colour
  const d = !!s.dark && y > solid.t + solid.h - vh * .5; if (d !== dark) document.body.classList.toggle('dark', dark = d);
  nav.classList.toggle('on-light', y + 36 > solid.t && y + 36 < solid.t + solid.h); chrome(y);
  if (!calm) { // words step aside while the camera travels
    if (p) p.copy.style.opacity = 1 - clamp((y - p.b) / (vh * .3), 0, 1);
    s.copy.style.opacity = p ? 1 - clamp((s.a - y) / (vh * .34), 0, 1) : 1;
  }
  return u > .985 ? s.id : null;
}

/* ---------- pass builder ---------- */
let picks = ['code', 'imposter', 'uno'], cap = 3, note = '';
$('#tickets').innerHTML = PASSES.map(p => `<button class="ticket" role="radio" data-n="${p.n}"><b>${p.name}</b><span>${p.n} events</span><span>₹${p.price}</span></button>`).join('');
$('#chips').innerHTML = EVENTS.map(e => `<button class="chip" data-chip="${e.id}"><i></i>${e.name}</button>`).join('');
const face = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="14" y="8" width="12" height="13"/><path d="M6 40v-6c0-5 4-9 9-9h10c5 0 9 4 9 9v6z"/></svg>';
$('#crew').insertAdjacentHTML('afterbegin', TEAM.map((p, i) => `<button data-role="${i}" aria-label="${p.role}${p.name ? ', ' + p.name : ''}">${p.photo ? `<img src="${p.photo}" alt="" loading="lazy" decoding="async">` : face}<span class="tag"><b>${p.name}</b>${p.role}</span></button>`).join('') + '<div class="sight" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
function paint() {
  const pass = PASSES.find(p => p.n === cap), left = cap - picks.length;
  $$('[data-add]').forEach(b => { const on = picks.includes(b.dataset.add); b.textContent = on ? (b.classList.contains('btn') ? 'Remove from pass' : 'Added to pass') : 'Add to pass'; b.classList.toggle('on', on); b.setAttribute('aria-label', `${on ? 'Remove from pass' : 'Add to pass'}: ${byId(b.dataset.add).name}`); });
  $$('.chip').forEach(b => b.setAttribute('aria-pressed', picks.includes(b.dataset.chip)));
  $$('.ticket').forEach(b => { const on = +b.dataset.n === cap; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  $('#reserve').textContent = `Reserve ${pass.name}`;
  $('#status').textContent = note || (left ? `Choose ${left} more ${left > 1 ? 'events' : 'event'}.` : `${cap} of ${cap} events chosen.`);
  world?.stations.passes.set(picks.map(byId), cap); note = '';
}
function toggle(id) {
  if (picks.includes(id)) picks = picks.filter(p => p !== id);
  else if (picks.length >= 4) note = 'A pass covers four events at most. Remove one first.';
  else { picks = [...picks, id]; if (picks.length > cap) { cap = picks.length; note = `Changed to ${PASSES.find(p => p.n === cap).name} to fit ${cap} events.`; } }
  paint();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) toggle(b.dataset.add); });
$$('.chip').forEach(b => { b.onclick = () => toggle(b.dataset.chip); });
const setCap = n => { cap = n; if (picks.length > cap) picks = picks.slice(0, cap); paint(); };
$$('.ticket').forEach(b => { b.onclick = () => setCap(+b.dataset.n); });
$('#tickets').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); setCap(2 + (cap - 2 + d + 3) % 3); $('.ticket[aria-checked=true]').focus(); });
$('#reserve').onclick = () => { if (picks.length < cap) { note = `Choose ${cap - picks.length} more first.`; act('passes'); paint(); return; } openPass(PASSES.find(p => p.n === cap), [...picks]); };

/* ---------- walking through the events of a stop ---------- */
const TINT = { code: '#d9e2e6', tender: '#ebe6da', prompt: '#e2e4dc', volt: '#dce4de', law: '#e1e3e8', imposter: '#ebe1dc', bluff: '#e6e2da', uno: '#ebe1dc', guess: '#dfe5e2', aptitude: '#e0e5da' }, info = $('#info'); let sy = scrollY;
for (const el of $$('.event')) {
  const stop = stops.find(s => s.el === el), ids = EVENT_STOPS[stop.id], [prev, next] = $$('.round', el), n = ids.length; let k = 0;
  const show = (i, first) => {
    k = (i + n) % n; const e = byId(ids[k]), tint = new THREE.Color(TINT[e.id] || '#e4e7e5');
    $('.switch span', el).textContent = `${k + 1} of ${n}`; $('h2', el).innerHTML = e.name.replace(' ', '<br> '); $('.foot p', el).innerHTML = `<span class="long">${e.about || e.blurb}</span><span class="brief">${e.blurb}</span>`; $('dl', el).innerHTML = spec(['Fee', `₹${e.fee}`], ['Team', e.team], ['Duration', e.time]); $('.add', el).dataset.add = $('.btn', el).dataset.reg = e.id;
    prev.setAttribute('aria-label', `Previous event: ${byId(ids[(k + n - 1) % n]).name}`); next.setAttribute('aria-label', `Next event: ${byId(ids[(k + 1) % n]).name}`);
    world?.stations[stop.id].show(e.id); paint(); if (first) return;
    $('.copy', el).classList.add('used'); world?.ripple(stop.id); measure(); gsap.to(stop.col, { r: tint.r, g: tint.g, b: tint.b, duration: calm ? 0 : .9, ease: 'power2.inOut' });
    if (!calm) gsap.fromTo([$('h2', el), ...$('.foot', el).children], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, stagger: .06, delay: .12, ease: 'expo.out', overwrite: true, clearProps: 'opacity,transform' });
  };
  prev.onclick = () => show(k - 1); next.onclick = () => show(k + 1); show(0, true);
  $('.more', el).onclick = () => {
    const e = byId(ids[k]); $('#info-kind').textContent = `${e.kind} event`; $('#info-name').textContent = e.name; $('#info-add').dataset.add = e.id;
    $('#info-spec').innerHTML = spec(['Theme', e.theme], ['Fee', `₹${e.fee}${e.size[1] > 1 ? ' per team' : ''}`], ['Team', e.team], ['Duration', e.time], ['Date', 'To be announced'], ['Venue', 'To be announced']);
    $('#info-about').textContent = e.about; $('#info-rounds').innerHTML = e.rounds.map(([t, d], i) => `<li><b>${i + 1}</b><h4>${t}</h4><p>${d}</p></li>`).join(''); paint(); info.showModal(); info.scrollTop = 0;
  };
}
['wheel', 'touchmove'].forEach(n => addEventListener(n, e => { if (info.open && (!e.target.closest?.('.info-in') || info.scrollHeight <= info.clientHeight)) e.preventDefault(); }, { passive: false })); // the page behind stays put
$('#info-close').onclick = () => info.close(); info.onclick = e => { if (e.target === info) info.close(); };

/* ---------- register for one event or workshop: the form is laid out, nothing is sent yet ---------- */
const reg = $('#reg'), regForm = $('#reg-form'), mates = $('#reg-mates');
/* every member, you included, fills in the same details; with a team, one member at a time, switched with arrows */
let team = { n: 1, at: 0 };
const mateFields = i => { const ac = k => i ? 'off' : k; return `<fieldset class="mate" data-i="${i}" hidden><legend class="sr">Member ${i + 1}</legend>
  <label class="wide"><span>Full name</span><input name="m${i}-name" autocomplete="${ac('name')}" data-need></label>
  <label class="wide"><span>College</span><input name="m${i}-college" autocomplete="${ac('organization')}" data-need></label>
  <label><span>Department</span><input name="m${i}-dept" data-need></label>
  <label><span>Year of study</span><input name="m${i}-year" inputmode="numeric" data-need></label>
  <label><span>Email</span><input name="m${i}-email" type="email" autocomplete="${ac('email')}" data-need></label>
  <label><span>Phone</span><input name="m${i}-phone" type="tel" autocomplete="${ac('tel')}" data-need></label></fieldset>`; };
const filled = p => [...$$('[data-need]', p)].every(x => x.value.trim() && x.checkValidity());
const paintTeam = dir => {
  const k = team.n, panels = $$('.mate', mates);
  panels.forEach((p, i) => { p.hidden = i !== team.at; $$('[data-need]', p).forEach(x => x.disabled = i >= k); });
  $('.mate-nav p', mates).innerHTML = `Member <b>${team.at + 1}</b> of ${team.n}${team.at ? '' : ', you'}`;
  $$('.size button', mates).forEach(b => b.setAttribute('aria-checked', +b.dataset.n === team.n));
  $('.dots', mates).innerHTML = panels.slice(0, k).map((p, i) => `<i class="${filled(p) ? 'done' : ''}${i === team.at ? ' now' : ''}"></i>`).join('');
  const [prev, next] = $$('.mate-nav .round', mates); prev.disabled = team.at === 0; next.disabled = team.at >= k - 1; mates.classList.toggle('one', k < 2);
  if (dir && !calm) gsap.fromTo(panels[team.at], { opacity: 0, x: 18 * dir }, { opacity: 1, x: 0, duration: .45, ease: 'expo.out', clearProps: 'all' });
};
const setTeam = x => {
  const [lo, hi] = x.size || [1, 1]; team = { n: lo, at: 0, hi };
  mates.innerHTML = (hi > 1 ? `<h3>Team members</h3>` : '') + (lo < hi ? `<div class="size"><span>Team size, including you</span><div role="radiogroup" aria-label="Team size">${Array.from({ length: hi - lo + 1 }, (_, i) => `<button type="button" role="radio" data-n="${lo + i}">${lo + i}</button>`).join('')}</div></div>` : '')
    + `<div class="mate-nav"><button type="button" class="round" aria-label="Previous member">${arrow(-1)}</button><p></p><button type="button" class="round next" aria-label="Next member">${arrow(1)}</button></div>`
    + Array.from({ length: hi }, (_, i) => mateFields(i)).join('') + '<div class="dots" aria-hidden="true"></div>';
  paintTeam();
};
mates.addEventListener('click', e => {
  const s = e.target.closest('.size button'), r = e.target.closest('.mate-nav .round');
  if (s) { team.n = +s.dataset.n; team.at = Math.min(team.at, team.n - 1); paintTeam(); }
  if (r && !r.disabled) { const d = r.classList.contains('next') ? 1 : -1; team.at += d; paintTeam(d); }
});
mates.addEventListener('input', () => paintTeam());
document.addEventListener('click', e => {
  const b = e.target.closest('[data-reg]'); if (!b) return; const x = byId(b.dataset.reg);
  if (info.open) info.close(); run = null; $('#reg-steps').hidden = $('#reg-back').hidden = true; $('#reg-go').textContent = 'Register';
  $('#reg-kind').textContent = x.kind === 'Workshop' ? 'Workshop registration' : `${x.kind} event registration`; $('#reg-name').textContent = x.name;
  const fee = x.fee ? `₹${x.fee}${x.size[1] > 1 ? ' per team' : ''}` : 'To be announced';
  $('#reg-spec').innerHTML = spec(['Fee', fee], ['Team', x.team], ['Duration', x.time], ['Date', 'To be announced']);
  $('#reg-aside').innerHTML = x.kind === 'Workshop' ? 'Workshop seats are limited and given in order of registration.' : 'This registers you for this event only. A pass covers two to four events for less per event. <a href="#passes" class="link" data-close>See passes</a>';
  regForm.reset(); setTeam(x); $('#reg-status').textContent = x.fee ? `Fee ${fee}. Payment details will be added once confirmed.` : 'Fee and payment details will be added once confirmed.'; reg.showModal(); reg.scrollTop = 0;
});
/* a pass: one card, one event at a time; each event keeps its own details, and Next opens only when this one is complete */
let run = null;
const snap = () => ({ n: team.n, v: Object.fromEntries($$('input', mates).map(i => [i.name, i.value])) });
const restore = s => { if (!s) return; team.n = s.n; $$('input', mates).forEach(i => { if (i.name in s.v) i.value = s.v[i.name]; }); paintTeam(); };
const passStep = (i, dir) => {
  if (dir) run.data[run.ids[run.at]] = snap();
  run.at = i; const x = byId(run.ids[i]), last = i === run.ids.length - 1;
  $('#reg-kind').textContent = `${run.pass.name} pass, event ${i + 1} of ${run.ids.length}`; $('#reg-name').textContent = x.name;
  $('#reg-steps').innerHTML = run.ids.map((id, k) => `<li class="${run.done.has(id) ? 'done' : ''}${k === i ? ' now' : ''}"><b>${k + 1}</b><span>${byId(id).name}</span></li>`).join('');
  $('#reg-spec').innerHTML = spec(['Fee', 'Included in pass'], ['Team', x.team], ['Duration', x.time], ['Date', 'To be announced']);
  $('#reg-aside').textContent = `${run.pass.name} pass: ₹${run.pass.price} for ${run.ids.length} events. Each event takes its own details, since one may be solo and another a team.`;
  setTeam(x); restore(run.data[x.id]);
  $('#reg-go').textContent = last ? `Reserve ${run.pass.name}` : `Next: ${byId(run.ids[i + 1]).name}`; $('#reg-back').hidden = i === 0;
  $('#reg-status').textContent = last ? `Last event. Payment details will be added once confirmed.` : `Fill in this event to go on to the next.`;
  if (dir && !calm) { gsap.fromTo([$('#reg-name'), $('.info-grid', reg)], { opacity: 0, x: 24 * dir }, { opacity: 1, x: 0, duration: .5, ease: 'expo.out', stagger: .04, clearProps: 'all' }); reg.scrollTop = 0; }
};
const openPass = (pass, ids) => {
  if (info.open) info.close(); regForm.reset(); run = { pass, ids, at: 0, data: {}, done: new Set() };
  $('#reg-steps').hidden = false; passStep(0); reg.showModal(); reg.scrollTop = 0;
};
$('#reg-back').onclick = () => passStep(run.at - 1, -1);
regForm.onsubmit = e => {
  e.preventDefault(); const gap = $$('.mate', mates).slice(0, team.n).findIndex(p => !filled(p));
  if (gap >= 0) { const d = Math.sign(gap - team.at); team.at = gap; paintTeam(d); $('#reg-status').textContent = team.n > 1 ? (gap ? `Fill in member ${gap + 1}'s details first.` : 'Fill in your details first.') : 'Fill in every field first.'; $('[data-need]', $$('.mate', mates)[gap]).focus(); return; }
  if (run) {
    run.done.add(run.ids[run.at]);
    if (run.at < run.ids.length - 1) return passStep(run.at + 1, 1);
    run.data[run.ids[run.at]] = snap(); passStep(run.at); $('#reg-status').textContent = 'All events filled in. This is a design preview. Nothing was booked.'; return;
  }
  $('#reg-status').textContent = 'This is a design preview. Nothing was sent.';
};
reg.addEventListener('click', e => { if (e.target === reg || e.target.closest('[data-close]')) reg.close(); });
['wheel', 'touchmove'].forEach(n => addEventListener(n, e => { if (reg.open && (!e.target.closest?.('.info-in') || reg.scrollHeight <= reg.clientHeight)) e.preventDefault(); }, { passive: false }));

/* ---------- buttons give a little when pressed ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('.btn, .round, .ticket'); if (calm || !b) return;
  gsap.fromTo(b, { scaleX: 1.07, scaleY: .86 }, { scaleX: 1, scaleY: 1, duration: .6, ease: 'elastic.out(1.15, .35)', overwrite: true, clearProps: 'transform' });
});
addEventListener('directions', () => window.open($('#directions').href, '_blank', 'noopener'));

/* ---------- workshops and team ---------- */
$('#yaw').oninput = e => { const st = world?.stations.workshop.state; if (st) { st.manual = true; st.yaw = e.target.value / 100 * 1.5; } };
/* portraits: four corner marks glide to whoever is pointed at, like a camera finding focus, and the name slides up inside the photo. Nothing else moves.
   Leaving the photos lets go. Phones have no hover, so there one person is always picked and the name is on the line above */
const roles = $$('[data-role]'), crew = $('#crew'), sight = $('.sight'), narrow = matchMedia('(max-width: 900px)');
let chosen = -1;
function pick(i, jump = calm) {
  const was = chosen; chosen = i; roles.forEach((b, k) => b.classList.toggle('on', k === i));
  if (i !== was) world?.stations.team.hop(i);
  gsap.killTweensOf(sight);
  if (i < 0) return gsap.to(sight, { opacity: 0, scale: 1.1, duration: calm ? 0 : .25, ease: 'power2.out' });
  $('.who b').textContent = TEAM[i].role; $('.who span').textContent = TEAM[i].name;
  const b = roles[i], to = { x: b.offsetLeft, y: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight };
  if (jump) gsap.set(sight, { ...to, opacity: 1, scale: 1 });
  else if (was < 0) gsap.fromTo(sight, { ...to, opacity: 0, scale: 1.18 }, { opacity: 1, scale: 1, duration: .45, ease: 'back.out(2)' });
  else gsap.to(sight, { ...to, opacity: 1, scale: 1, duration: .5, ease: 'expo.out' });
}
const settle = () => pick(narrow.matches ? Math.max(chosen, 0) : chosen, true);
new ResizeObserver(settle).observe(crew); narrow.addEventListener('change', () => { chosen = narrow.matches ? 0 : -1; settle(); });
const release = () => { if (!narrow.matches && chosen >= 0) pick(-1); };
roles.forEach((b, i) => { b.onclick = b.onfocus = () => { if (i !== chosen) pick(i); }; b.onpointerenter = e => { if (e.pointerType === 'mouse' && i !== chosen) pick(i); }; });
crew.onpointerleave = e => { if (e.pointerType === 'mouse') release(); };
crew.addEventListener('focusout', e => { if (!crew.contains(e.relatedTarget)) release(); });

/* ---------- loop ---------- */
measure();
let here = 'hero', lit = 'hero', clock = 0, mx = -1, my = -1;
const root = document.documentElement, SECTION = { technical: 'events', nontechnical: 'events' };
if (world) {
  gsap.ticker.add((_, ms) => {
    const dt = Math.min(ms, 50) / 1000; clock += dt; sy = calm ? scrollY : sy + (scrollY - sy) * Math.min(1, dt * 9);
    const top = scrollY, cover = top >= solid.t && top + innerHeight <= solid.t + solid.h; if (cover !== flat) document.body.classList.toggle('flat', flat = cover);
    const now = solve(sy);
    if (now && now !== here) {
      here = now; if (now !== 'hero') act(now);
    } else if (!now) here = null;
    const mid = scrollY + vh / 2, spot = mid > talk.t ? 'contact' : mid > solid.t ? '' : now ? SECTION[now] || now : lit;
    if (spot !== lit) { lit = spot; links.forEach(a => { if (a.hash === '#' + lit) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
    if (!flat) world.frame(clock, dt, v);
    if (mx >= 0 && gsap.ticker.frame % 4 === 0) { root.style.cursor = world.pick(mx, my) ? 'pointer' : ''; mx = -1; }
  });
  const blocked = t => t.closest('a,button,input,label,p,h1,h2,dl,ul,.solid,.intro,dialog');
  addEventListener('click', e => { if (!blocked(e.target)) world.click(e.clientX, e.clientY); });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (blocked(e.target)) root.style.cursor = ''; else { mx = e.clientX; my = e.clientY; } }, { passive: true });
  world.onHero = launch;
}
let rw = innerWidth;
addEventListener('resize', () => {
  const bar = mobile && innerWidth === rw, d = innerHeight - vh; rw = innerWidth; if (!bar) world?.resize(); measure(bar);
  if (bar && d && !calm) gsap.fromTo('.pin', { y: -d }, { y: 0, duration: .45, ease: 'power3.out', overwrite: true, clearProps: 'transform' }); // the address bar came or went: glide to the new size
});
/* on a phone, a sideways swipe over a scene also changes the event */
let tx = 0, ty = 0, held = null;
addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; held = e.touches.length === 1 && !e.target.closest('.intro, dialog, .nav, .chips, .shops, .crew, input') ? stops.find(s => s.id === here && s.el.classList.contains('event')) : null; }, { passive: true });
addEventListener('touchend', e => { const t = e.changedTouches[0], dx = t.clientX - tx; if (held && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(t.clientY - ty) * 1.8) $(dx < 0 ? '.next' : '.prev', held.el).click(); held = null; }, { passive: true });
document.fonts.ready.then(() => measure()); new ResizeObserver(places).observe(document.body); // anything that changes the page's height moves them

/* ---------- opening page: a poster that breaks into tiles and lets the wordmark stand up ---------- */
(async () => {
  const el = $('#intro'), html = document.documentElement;
  if (location.hash || scrollY > 40) { el.remove(); return; }
  html.classList.add('opening'); if (world) { world.covered = true; if (!calm) world.rise = 0; }
  const frames = n => new Promise(r => { const f = () => (n-- ? requestAnimationFrame(f) : r()); f(); });
  await Promise.race([Promise.all([document.fonts.load('500 100px "Mona Sans Variable"', 'INTECHO 2027'), frames(6)]), new Promise(r => setTimeout(r, 2500))]);
  const fit = () => { // the name fills the width, unless the window is too short for two lines of it
    const s = getComputedStyle(el), w = (el.clientWidth - parseFloat(s.paddingLeft) * 2) * 1.012, wide = innerWidth > 900; el.style.setProperty('--fit', '100px'); el.style.setProperty('--fit-year', '100px');
    const bs = $$('.name b, .year b', el).map(b => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width; }), need = bs[0] + bs[1];
    el.style.setProperty('--fit', Math.min(w / need * 100, el.clientHeight * .46) + 'px'); el.style.setProperty('--fit-year', wide ? 'var(--fit)' : Math.min(w / bs[2] * 100, el.clientHeight * .4) + 'px');
  };
  const floor = () => { const W = el.clientWidth, n = Math.max(5, Math.round(W / 104)), s = W / n; return { n, s, m: Math.ceil(el.clientHeight / s) }; };
  const sig = $('.sig', el), lay = () => { // a digital pulse, low, high, low, in the free rows above the name
    const ends = q => { const r = document.createRange(); r.selectNodeContents($(q, el)); return r.getBoundingClientRect(); }, wide = innerWidth > 900; // where the words really end
    const { n, s } = floor(), low = Math.max(1, Math.floor($('.name', el).getBoundingClientRect().top / s - .25) - 1), say = ends('.say'), what = ends('.what'), tight = !wide && Math.ceil(say.bottom / s - .1) > low - 1; // tight: a short phone, so the pulse rises beside the words
    const high = Math.max(0, low - (wide ? 1 : 2), wide || tight ? 0 : Math.ceil(say.bottom / s - .1)), a = tight ? Math.min(n - 2, Math.ceil((say.right + 8) / s)) : Math.round(n * .36) - (n < 8 ? 1 : 0), b = tight ? a : n - 1 - a, at = [];
    for (let x = 0; x < n; x++) { const y = x >= a && x <= b ? high : low; if (x === a) for (let r = low; r > high; r--) at.push([x, r]); at.push([x, y]); if (x === b) for (let r = high + 1; r <= low; r++) at.push([x, r]); }
    el.style.setProperty('--s', s + 'px'); sig.innerHTML = at.filter(([x, y]) => y * s > what.bottom || x * s > what.right + 8).map(([x, y]) => `<i style="left:${x * s}px;top:${y * s}px"></i>`).join('');
  };
  const size = () => { fit(); lay(); };
  size(); addEventListener('resize', size);
  let left = false;
  const leave = () => {
    if (left) return; left = true; if (world) world.covered = false; show.kill(); removeEventListener('resize', size); ['wheel', 'touchmove', 'keydown'].forEach(n => removeEventListener(n, skip)); html.classList.remove('opening');
    const done = () => { el.remove(); measure(); };
    if (calm) { gsap.to(el, { opacity: 0, duration: .4, onComplete: done }); return; }
    el.style.pointerEvents = 'none';
    const { n, s, m } = floor(), o = { t: 0 }, out = gsap.parseEase('power2.inOut');
    gsap.to(o, { t: 1.5, duration: 1.5, ease: 'none', onComplete: done, onUpdate() { // squares shrink in a diagonal wave, like the path
      let d = ''; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const k = 1 - out(clamp((o.t - (i + m - 1 - j) / (n + m - 2) * .85) / .6, 0, 1)); if (k <= 0) continue;
        const q = k === 1 ? s + 1 : s * k, x = i * s + (s - q) / 2, y = j * s + (s - q) / 2; d += `M${x.toFixed(1)} ${y.toFixed(1)}h${q.toFixed(1)}v${q.toFixed(1)}h-${q.toFixed(1)}z`;
      }
      el.style.clipPath = `path("${d || 'M0 0'}")`;
    } });
    if (world) gsap.to(world, { rise: 1, duration: 2, delay: .25, ease: 'power2.out' });
    gsap.from('#hero .copy > *', { opacity: 0, y: 22, duration: 1.1, stagger: .1, delay: .45, ease: 'expo.out', clearProps: 'opacity,transform' });
    gsap.from('.nav > *', { opacity: 0, duration: .8, delay: 1, clearProps: 'opacity' });
  };
  const skip = e => { if (e.type !== 'keydown') e.preventDefault(); leave(); };
  ['wheel', 'touchmove'].forEach(n => addEventListener(n, skip, { passive: false })); addEventListener('keydown', skip); el.onclick = leave;
  el.style.animation = 'none';
  const show = gsap.timeline({ onComplete: leave });
  if (!calm) show.from('.intro b', { yPercent: 104, duration: 1.1, stagger: .09, ease: 'expo.out' }, 0).from('.intro .what, .intro .say', { opacity: 0, y: 14, duration: .9, stagger: .25, ease: 'expo.out' }, .35);
  const path = $$('i', sig), step = 1.9 / path.length; // the signal crosses in time with the ten squares, leaving a darker trail
  if (!calm) show.from(path, { scale: 0, duration: .3, stagger: step, ease: 'back.out(1.6)' }, .5).to(path, { backgroundColor: '#8e3a26', duration: .5, stagger: step, ease: 'power1.out' }, .72);
  el.classList.add('ready');
  show.to('.beat i', { opacity: 1, duration: .12, stagger: .24 }, .5).to({}, { duration: .35 }, 2.8); // ten squares, ten events, then go
})();

/* ---------- navigation ---------- */
function go(id, duration = 1.6) {
  const el = document.getElementById(id), s = stops.find(x => x.el === el); measure();
  gsap.to(window, { scrollTo: { y: s ? s.a + (s.b - s.a) * .35 : el.offsetTop, autoKill: true }, duration: calm ? 0 : duration, ease: 'power3.inOut' });
}
const menu = $('#menu'), mbtn = $('.menu-btn'), setMenu = o => { menu.classList.toggle('open', o); mbtn.setAttribute('aria-expanded', o); mbtn.textContent = o ? 'Close' : 'Menu'; };
mbtn.onclick = () => setMenu(!menu.classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; e.preventDefault(); setMenu(false); go(a.hash.slice(1)); });
function launch() { world?.launch(); gsap.delayedCall(calm ? 0 : .5, () => go('about', 2.4)); }
$('#launch').onclick = launch;
$$('[data-act]').forEach(b => { b.onclick = () => act(b.dataset.act); });
