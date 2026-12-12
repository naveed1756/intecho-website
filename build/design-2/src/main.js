import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { G, svg, PIVOT } from './glyphs.js';
import { Mark } from './mark.js';
import { Backdrops } from './backdrops.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 800px)');

/* ---------- content ---------- */
const EVENTS = {
  tech: [
    ['Code Craze', 'code', 'embers', 0.4, 'A hackathon against the clock. Ship something that runs before the judges reach your table.', ['Teams of three', 'Hackathon']],
    ['Prompt Clash', 'prompt', 'glass', 0.5, 'Two people, one model, one goal. The sharper instruction wins.', ['Solo', 'Head to head']],
    ['Quiz Arena', 'quiz', 'bokeh', 0.3, 'Circuits, sensors and everything the syllabus skipped, in front of a crowd.', ['Teams of two', 'Three rounds']],
    ['Tech Guess', 'guess', 'marble', 2.2, 'Describe the term without saying the term. Harder than your viva.', ['Teams of two', 'Fast rounds']],
    ['Paper Presentation', 'paper', 'ridge', 5.3, 'Ten minutes, one idea, and a panel that has read the references.', ['Up to three authors', 'Judged']],
  ],
  non: [
    ['Treasure Hunt', 'hunt', 'ridge', 8.1, 'Clues are hidden across a campus that has been here since 1949. Wear shoes you can run in.', ['Teams of four', 'Whole campus']],
    ['Uno Showdown', 'uno', 'petals', 0.5, 'The card game that ends friendships, now with a bracket.', ['Solo', 'Knockout']],
    ['Chess', 'chess', 'smoke', 1.2, 'Sixty-four squares and nobody to blame.', ['Solo', 'Timed']],
    ['Twin Tactics', 'twin', 'silk', 1.4, 'Two players, one brain between them. Every challenge needs both of you.', ['Pairs', 'Dual challenges']],
    ['Quizzard', 'wizard', 'marble', 6.5, 'Rapid-fire questions on films, food, sport and nonsense.', ['Teams of two', 'Buzzer']],
  ],
};
// symbol, line, left label, right label
const STORY = [
  ['noise', 'Every signal starts as noise', 'Sensors', 'On'],
  ['code', 'Some people find it in code', 'Technical', 'Code Craze'],
  ['chess', 'Some find it by sitting still', 'Non-technical', 'Chess'],
  ['hunt', 'Some go out looking for it', 'Non-technical', 'Treasure Hunt'],
  ['rack', 'Some wire it up by hand', 'Workshop', 'PLC and EtherCAT'],
  ['dial', 'Intecho reads them all', 'Twelve ways in', "Intecho'27"],
];
const PASSES = [['Silver', 2, '₹349', 'Any two events'], ['Gold', 3, '₹499', 'Any three events'], ['Diamond', 4, '₹649', 'Any four events']];
const PEOPLE = [['Vishwa', 'Chairman'], ['Chockalingam', 'Vice chairperson'], ['Kalai Selvan', 'General secretary'], ['Tharun Kumar', 'Joint secretary'], ['Pavithra', 'Program secretary'], ['Karthikeyan', 'Event coordinator'], ['Sanjay Kumar', 'Joint treasurer'], ['Praveen', 'Public relations'], ['Manotheetha', 'Report team'], ['Madesh', 'Editing team'], ['Vasanth', 'PG representative']];

$$('.deck').forEach((deck) => {
  deck.innerHTML = EVENTS[deck.dataset.deck].map(([name, g, bg, seed, text, tags], i) => `
    <article class="card${i ? '' : ' open'}">
      <canvas class="bg" data-bg="${bg}" data-seed="${seed}" data-max="460" data-foot="1"></canvas>
      <div class="card-glyph">${svg(G[g])}</div>
      <p class="card-name" aria-hidden="true">${name}</p>
      <button class="card-hit" aria-expanded="${!i}" aria-label="${name}, show details"></button>
      <div class="card-more"><div><h3>${name}</h3><p>${text}</p><ul class="tags">${tags.map((t) => `<li>${t}</li>`).join('')}</ul></div><a class="pill" href="#passes">Register</a></div>
    </article>`).join('');
});
$('.steps').innerHTML = STORY.map(([, t, l, r]) => `<div class="step"><span>${l}</span><span>${r}</span><h2>${t}</h2></div>`).join('');
$('.pass-row').innerHTML = PASSES.map(([n, k, price, t]) => `<article class="pass${k === 4 ? ' full' : ''}">${svg(G.dial, { lit: k, star: 6.5 })}<h3>${n}</h3><p>${t}</p><p class="price">${price}</p><a class="pill" href="#contact">Choose ${n}</a></article>`).join('');
$('.roster').innerHTML = PEOPLE.map(([n, r]) => `<li><b>${n}</b><span>${r}</span></li>`).join('');
$$('[data-glyph]').forEach((el) => (el.innerHTML = svg(G[el.dataset.glyph])));
$('.bar-mark').innerHTML = svg(G.dial, { star: 9 });

/* ---------- grain ---------- */
{
  const c = document.createElement('canvas');
  c.width = c.height = 220;
  const x = c.getContext('2d'), d = x.createImageData(220, 220);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`);
}

/* ---------- event decks ---------- */
const bgs = new Backdrops({ still });
function open(card) {
  $$('.card', card.parentElement).forEach((c) => {
    const on = c === card;
    c.classList.toggle('open', on);
    $('.card-hit', c).setAttribute('aria-expanded', on);
    const s = $('.bg', c)._slot;
    gsap.to(s, { exp: on ? 0.9 : 0.6, duration: still ? 0 : 0.9, ease: 'expo.out', overwrite: true, onUpdate: () => (s.dirty = true) });
  });
}
function measure() {
  $$('.deck').forEach((deck) => {
    const w = deck.clientWidth, openW = ((w - 64) * 3.1) / 7.1;
    $$('.card', deck).forEach((c) => {
      // canvas and copy keep the open size, so widening a card only uncovers them
      $('.bg', c).style.width = small.matches ? '' : `${openW}px`;
      $('.card-more', c).style.width = `${openW - 64}px`;
    });
  });
}
measure();
$$('canvas.bg').forEach((c) => bgs.add(c));
$$('.card').forEach((c) => {
  $('.card-hit', c).addEventListener('click', () => open(c));
  let wait;
  c.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && !small.matches) wait = setTimeout(() => open(c), 90);
  });
  c.addEventListener('pointerleave', () => clearTimeout(wait));
  if (c.classList.contains('open')) open(c);
});

/* ---------- star mark ---------- */
const zooms = () => (small.matches ? [150, 250] : [200, 400]);
const hero = new Mark($('#hero-mark'), { zoom: zooms()[0] });
const story = new Mark($('#story-mark'), { zoom: zooms()[1], star: 3.6 });
const mouse = { x: 0, y: 0 };
addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

const seen = new Set();
const io = new IntersectionObserver((es) => es.forEach((e) => seen[e.isIntersecting ? 'add' : 'delete'](e.target)));
io.observe(hero.canvas);
io.observe(story.canvas);

if (still) hero.t = 1;
else {
  hero.angle = 180;
  hero.intro = true;
  gsap.timeline()
    .to(hero, { t: 1, duration: 2.2, ease: 'power1.inOut' }, 0.15)
    .to(hero, { angle: 38, duration: 1.5, ease: 'back.out(1.3)' }, 1.9)
    .add(() => (hero.intro = false))
    .fromTo('.hero h1', { letterSpacing: '.5em', filter: 'blur(10px)', opacity: 0.2 }, { letterSpacing: '-.02em', filter: 'blur(0px)', opacity: 1, duration: 1.8, ease: 'expo.out' }, 1.1)
    .fromTo('.flank.l', { x: 60, opacity: 0.2 }, { x: 0, opacity: 1, duration: 1.8, ease: 'expo.out' }, 1.2)
    .fromTo('.flank.r', { x: -60, opacity: 0.2 }, { x: 0, opacity: 1, duration: 1.8, ease: 'expo.out' }, 1.2);
}

/* ---------- scroll ---------- */
const bar = $('.bar'), barNeedle = $('.bar-mark .g-ember');
let lastY = 0;
// the small mark in the header is a working gauge: its needle reads scroll progress
const read = (s) => {
  const y = s.scroll();
  bar.classList.toggle('past', y > innerHeight * 0.7);
  // pills step aside while reading down and return on the way up
  if (Math.abs(y - lastY) > 6) { bar.classList.toggle('away', y > lastY && y > innerHeight * 0.7); lastY = y; }
  barNeedle.setAttribute('transform', `rotate(${-114 + s.progress * 152} ${PIVOT[0]} ${-PIVOT[1]})`);
};
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: read, onRefresh: read });
ScrollTrigger.create({ trigger: '.bone', start: 'top 38px', end: 'bottom 38px', toggleClass: { targets: '.bar', className: 'ink' } });

if (!still) {
  gsap.to(hero, { alpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });
  gsap.to('#hero-mark', { scale: 1.5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

const steps = $$('.step'), last = STORY.length - 1, clamp01 = gsap.utils.clamp(0, 1);
function tell(p) {
  const f = Math.min(last, p * last * 1.04), i = Math.min(last - 1, Math.floor(f)), k = f - i;
  // hold each symbol, then fly to the next
  const t = clamp01((k - 0.3) / 0.7);
  story.from = STORY[i][0];
  story.to = STORY[i + 1][0];
  story.t = still ? +(t > 0.5) : t;
  steps.forEach((el, j) => {
    const o = j === i ? 1 - clamp01((t - 0.08) / 0.3) : j === i + 1 ? clamp01((t - 0.6) / 0.35) : 0;
    el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    el.style.opacity = o;
    if (!still) el.style.filter = o < 1 ? `blur(${(1 - o) * 14}px)` : 'none';
  });
}
tell(0);
ScrollTrigger.create({ trigger: '.story', start: 'top top', end: 'bottom bottom', onUpdate: (s) => tell(s.progress) });

if (!still) {
  const lede = $('.lede');
  lede.innerHTML = lede.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
  gsap.fromTo('.lede span', { opacity: 0.22 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: lede, start: 'top 82%', end: 'bottom 45%', scrub: true } });
  $$('.shop, .plate').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(7% 5% 7% 5% round 10px)' }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: true } }));
  $$('.shop-glyph').forEach((el) => gsap.fromTo($$('.g-star', el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 75%' } }));
  gsap.fromTo('.pass .g-star:not(.off)', { scale: 0.2, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.2, stagger: 0.09, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.pass-row', start: 'top 65%' } });
  gsap.fromTo('.close-mark .g-ember', { rotation: -110, svgOrigin: `${PIVOT[0]} ${-PIVOT[1]}` }, { rotation: 0, ease: 'none', scrollTrigger: { trigger: '.close', start: 'top 70%', end: 'bottom bottom', scrub: 1 } });
}

/* ---------- people ---------- */
const face = $('#portrait')._slot;
$$('.roster li').forEach((li, i) => li.addEventListener('pointerenter', () => gsap.to(face, { seed: 0.5 + i * 0.62, duration: still ? 0 : 1.4, ease: 'expo.out', overwrite: true, onUpdate: () => (face.dirty = true) })));

/* ---------- menu ---------- */
const menu = $('#menu');
$('#menu-open').addEventListener('click', () => menu.showModal());
$('#menu-close').addEventListener('click', () => menu.close());
$$('a', menu).forEach((a) => a.addEventListener('click', () => menu.close()));

/* ---------- loop ---------- */
let rz;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    measure();
    [hero.zoom, story.zoom] = zooms();
    hero.resize();
    story.resize();
    bgs.resize();
  }, 120);
});
let tick = 0;
gsap.ticker.add((time) => {
  const k = still ? 0 : 0.05;
  bgs.mouse.x += (mouse.x - bgs.mouse.x) * k;
  bgs.mouse.y += (mouse.y - bgs.mouse.y) * k;
  if (tick++ % 2 === 0) bgs.draw(time);
  if (seen.has(hero.canvas)) {
    if (!hero.intro && !still) hero.angle += (90 - mouse.x * 62 + Math.sin(time * 0.9) * 3 + Math.sin(time * 2.3) * 1.2 - hero.angle) * 0.06;
    hero.tiltX += (mouse.x * 0.42 - hero.tiltX) * k;
    hero.tiltY += (mouse.y * 0.28 - hero.tiltY) * k;
    hero.draw(still ? 0 : time);
  }
  if (seen.has(story.canvas)) {
    story.tiltX += (mouse.x * 0.3 + Math.sin(time * 0.4) * 0.12 - story.tiltX) * k;
    story.tiltY += (mouse.y * 0.2 - story.tiltY) * k;
    if (!still) story.angle = 60 + Math.sin(time * 0.8) * 14;
    story.draw(still ? 0 : time);
  }
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
