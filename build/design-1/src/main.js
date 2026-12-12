import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Stage, run, reduced } from './stage.js';
import * as S from './scenes.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const small = innerWidth < 700;

const TECH = [
  ['Code Craze', 'A high-intensity hackathon. Bring a laptop and a snack plan.', '#e2dffe', S.codeCraze, 'w7', { w: 9.4, h: 7, y: 1.5 }],
  ['Prompt Clash', 'Command, create, conquer. The sharpest prompt wins.', '#ffffc4', S.promptClash, 'w5', { w: 8, h: 7.4, y: 1.7 }],
  ['Quiz Arena', 'Know it first, hit it faster.', '#f4f2f4', S.quizArena, '', { w: 7.4, h: 6, y: 1.2 }],
  ['Tech Guess', 'One technical word, four tries.', '#ffdadc', S.techGuess, '', { w: 7.4, h: 6.4, y: 1.5 }],
  ['Paper Presentation', 'Put your idea on the board and defend it.', '#e2dffe', S.paper, '', { w: 7.4, h: 6, y: 1.3 }],
];
const FUN = [
  ['Treasure Hunt', 'Follow the clues before someone else does.', '#ffffc4', S.treasure, 'w5', { w: 7.6, h: 7, y: 1.3 }],
  ['Chess', 'Sixty-four squares and no mercy.', '#e2dffe', S.chess, 'w7', { w: small ? 10.8 : 9, h: 6.8, y: 0.8 }],
  ['Uno Showdown', 'Friendships will be tested.', '#fdfcfe', S.cards, '', { w: 7.4, h: 6, y: 1.1 }],
  ['Twin Tactics', 'Two people, one brain. Sync up to win.', '#ffdadc', S.twins, '', { w: 7.4, h: 6, y: 1.1 }],
  ['Quizzard', 'Rapid-fire questions, slightly magical.', '#ffffc4', S.quizzard, '', { w: 7.4, h: 6, y: 1.3 }],
];
const PASSES = [['Silver', 2, 349, '#e9e8ea'], ['Gold', 3, 499, '#ffffc4'], ['Diamond', 4, 649, '#e2dffe']];
const NAMES = [['Vishwa', 'Chairman'], ['Kalai Selvan', 'General Secretary'], ['Karthikeyan', 'Event Coordinator'], ['Pavithra', 'Program Secretary'], ['Sanjay Kumar', 'Joint Treasurer'], ['Chockalingam', 'Vice Chairperson'], ['Praveen', 'Public Relations'], ['Manotheetha', 'Report Team'], ['Tharun Kumar', 'Joint Secretary'], ['Vasanth', 'PG Representative'], ['Madesh', 'Editing Team']];

// events
const cards = [];
const fill = (root, list) => list.forEach(([name, blurb, bg, scene, size, view]) => {
  const el = document.createElement('article');
  el.className = `ev ${size}`; el.style.setProperty('--bg', bg); el.dataset.name = name;
  el.innerHTML = `<div class="txt"><h3>${name}</h3><p>${blurb}</p></div><canvas aria-hidden="true"></canvas><button class="add"><svg class="i"><use href="#plus"/></svg></button>`;
  root.append(el);
  const st = new Stage($('canvas', el), scene, view); cards.push({ el, st });
  $('.add', el).onclick = () => { toggle(name); st.poke(); };
});
fill($('#tech'), TECH); fill($('#fun'), FUN);

// picks, passes, tray
const picks = [], tray = $('#tray'), msg = $('.msg', tray);
let trayTimer;
$('#tiers').innerHTML = PASSES.map(([n, k, p, bg]) => `<article class="tier" style="--bg:${bg}"><b>${n}</b><div class="slots" aria-label="${k} events">${'<span></span>'.repeat(k)}</div><span class="price">₹${p}</span><button class="btn" data-demo>Get ${n}</button></article>`).join('');
const say = (text, hold) => { tray.classList.toggle('toast', !!hold); msg.textContent = text; tray.dataset.on = 1; clearTimeout(trayTimer); if (hold) trayTimer = setTimeout(render, hold); };
function toggle(name) {
  const i = picks.indexOf(name);
  if (i >= 0) picks.splice(i, 1);
  else if (picks.length === 4) return say('Four events is the most a pass covers.', 2600);
  else picks.push(name);
  render();
}
function render() {
  const n = picks.length, best = PASSES.find(([, k]) => k >= Math.max(2, n));
  cards.forEach(({ el }) => { const on = picks.includes(el.dataset.name), b = $('.add', el); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `Add ${el.dataset.name} to your pass`); });
  $$('.tier').forEach((t, i) => {
    $$('.slots span', t).forEach((s, j) => { const w = picks[j] || ''; if (s.textContent !== w) { s.textContent = w; s.className = w ? 'full' : ''; } });
    t.classList.toggle('best', n > 1 && PASSES[i] === best);
  });
  $('.dots', tray).innerHTML = [0, 1, 2, 3].map((i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('');
  $('#hint').textContent = n > 1 ? `Your ${n} events fit the ${best[0]} pass.` : 'Every event you add drops into a slot below.';
  if (!n) { tray.dataset.on = 0; return; }
  say(n === 1 ? 'Add one more for a Silver pass' : `${n} events, ${best[0]} pass, ₹${best[2]}`);
}
render();
$$('[data-demo]').forEach((b) => { b.onclick = () => say('Preview only. Registration comes later.', 2600); });

// hero: the lamp turns day into dusk
const hero = new Stage($('#hero'), S.hero, small ? { w: 9.4, h: 7, y: 1.2, area: 12, sway: 0.07 } : { w: 17.5, h: 6.5, y: 1.5, dpr: 1.6, area: 12, sway: 0.07 });
const lamp = $('#lamp');
const flip = () => {
  const on = hero.nightTo ? 0 : 1; hero.nightTo = on; hero.dirty = true;
  $('.hero').classList.toggle('night', !!on); $('span', lamp).textContent = on ? 'Back to daylight' : 'Turn on the lamp';
};
lamp.onclick = flip; $('#hero').addEventListener('lamp', flip);

const solo = { w: 1.85, h: 2.42, y: 1.02, shadow: 0, area: 3 };
const mascot = new Stage($('#mascot'), S.mascot, solo); new Stage($('#waver'), S.waver, solo);
const shops = [new Stage($('#furnace'), S.furnace, { w: 10, h: 7, y: 1.2 }), new Stage($('#factory'), S.factory, { w: 10, h: 7, y: 1.2 })];

// team
const crew = new Stage($('#crew'), S.crew, small ? { w: 7.9, h: 8.6, y: 1.3, area: 10, sway: 0.1 } : { w: 12.4, h: 6.4, y: 1.55, area: 10, sway: 0.1 });
$('#names').innerHTML = NAMES.map(([n, r]) => `<li><button>${n} <small>${r}</small></button></li>`).join('');
const who = (i) => { crew.focus = i; crew.dirty = true; $$('#names button').forEach((b, j) => b.classList.toggle('on', i === j)); };
$$('#names button').forEach((b, i) => { b.onclick = b.onpointerenter = b.onfocus = () => who(i); });
$('#crew').addEventListener('person', (e) => who(e.detail));

// menu
const menu = $('.menu'), nav = $('#nav');
const open = (v) => { nav.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); menu.textContent = v ? 'Close' : 'Menu'; };
menu.onclick = () => open(!nav.classList.contains('open')); nav.onclick = () => open(false);
addEventListener('keydown', (e) => e.key === 'Escape' && open(false));

// scroll work
if (!reduced) {
  mascot.intro = 0;
  gsap.to(mascot, { intro: 1, duration: 1.3, delay: 0.25, ease: 'elastic.out(1, .65)', onComplete: () => mascot.poke() });
  gsap.from('#hero', { yPercent: 14, duration: 1.4, ease: 'expo.out' });

  const p = $('.say'); p.innerHTML = p.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
  gsap.fromTo('.say span', { color: '#b9b0dc' }, { color: '#3c315b', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 48%', scrub: 0.4 } });

  // each diorama turns a little as its card crosses the screen
  cards.forEach(({ el, st }) => gsap.fromTo(st, { scroll: 1.5 }, { scroll: -1.5, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }));
  gsap.fromTo('.dark', { clipPath: 'inset(0% 2.8% 0% 2.8% round 120px)' }, { clipPath: 'inset(0% 0% 0% 0% round 40px)', ease: 'none', scrollTrigger: { trigger: '.dark', start: 'top 95%', end: 'top 72%', scrub: true } });
  // scrolling drives the machines faster
  shops.forEach((s) => ScrollTrigger.create({ trigger: s.canvas, start: 'top bottom', end: 'bottom top', onUpdate: (t) => { const b = Math.min(5, Math.abs(t.getVelocity()) / 500); if (b > (s.boost || 0)) gsap.fromTo(s, { boost: b }, { boost: 0, duration: 1.2, overwrite: true }); } }));
  gsap.fromTo('.tier', { clipPath: 'inset(0% 55% 0% 0% round 100px)' }, { clipPath: 'inset(0% 0% 0% 0% round 44px)', duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '#tiers', start: 'top 82%' }, clearProps: 'clipPath' });
  ScrollTrigger.create({ trigger: '#crew', start: 'top 55%', once: true, onEnter: () => crew.poke() });
}
// the picks tray steps aside where it would repeat or cover the page
const near = new Set();
const io = new IntersectionObserver((es) => { es.forEach((e) => near[e.isIntersecting ? 'add' : 'delete'](e.target)); tray.classList.toggle('quiet', near.size > 0); }, { rootMargin: '-35% 0px 0px' });
io.observe($('#tiers')); io.observe($('.foot'));
run();
document.fonts.ready.then(() => ScrollTrigger.refresh());
