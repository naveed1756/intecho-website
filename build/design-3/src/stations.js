import * as THREE from 'three';
import gsap from 'gsap';
import { C, box, cyl, group, dyn, figure, pose, glyph, card, token, surface, bake, PIECES } from './kit.js';
import { EVENT_STOPS } from './data.js';
import { PATH, BACK, FLOOR } from './world.js';

const clamp = THREE.MathUtils.clamp;
const lit = (c, e = 0) => surface({ color: c, emissive: c, emissiveIntensity: e });

export function buildStations({ scene, stations, hits, put, echo, wpos, calm, addFloor }) {
  const add = (id, i, build, n) => {
    const g = group(PATH[i].x - BACK, FLOOR, PATH[i].z - BACK); scene.add(g); addFloor(id, i, n);
    stations[id] = { id, g, ...build(g) }; hits.push({ obj: g, act: () => stations[id].act?.() });
  };
  const arm = (a, sh, el, d = .4, at = 0) => { gsap.to(a.p, { sh, el, duration: d, delay: at, ease: 'power3.inOut', overwrite: 'auto' }); };

  /* ---------- about: a gauge on a live line ---------- */
  {
    const g = group(PATH[1].x + .3, 0, 5); scene.add(g);
    const pipe = (len, x, y, z, axis) => { const p = cyl(.36, .36, len, C.slate, x, y, z, 10); if (axis === 'x') p.rotation.z = Math.PI / 2; g.add(p); }, flange = (x, y, axis) => { const p = cyl(.54, .54, .16, C.graphite, x, y, 0, 10); if (axis === 'x') p.rotation.z = Math.PI / 2; g.add(p); };
    pipe(9, .6, .8, 0, 'x'); pipe(1.9, 0, 1.6, 0); [-3.2, -1, 1, 3, 4.6].forEach(x => flange(x, .8, 'x')); flange(0, 2, 'y');
    for (const x of [-2.1, 3.8]) g.add(box(.5, .5, .9, C.graphite, x, .25, 0));
    const dial = group(0, 3.9, 0); dial.rotation.y = Math.PI / 4; g.add(dial);
    const disc = group(0, 0, 0, cyl(1.95, 1.95, .5, C.ink, 0, 0, 0, 28), cyl(1.7, 1.7, .56, C.bone, 0, 0, 0, 28)); disc.rotation.x = Math.PI / 2; dial.add(disc);
    for (let k = 0; k <= 24; k++) { const a = Math.PI * (1.2 - k * .05833), big = k % 4 === 0, t = box(big ? .08 : .04, big ? .34 : .2, .06, k > 18 ? C.tomato : C.ink, Math.cos(a) * 1.38, Math.sin(a) * 1.38, .3, 1, .01); t.rotation.z = a - Math.PI / 2; dial.add(t); }
    const hub = cyl(.2, .2, .2, C.ink, 0, 0, 0, 10); hub.rotation.x = Math.PI / 2; const needle = group(0, 0, .38, box(.1, 1.5, .08, C.tomato, 0, .5, 0, .4, .01), hub); dial.add(needle);
    const wheel = group(3, 1.75, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, b = box(.5, .14, .14, C.tomato, Math.cos(a) * .6, 0, Math.sin(a) * .6); b.rotation.y = -a + Math.PI / 2; wheel.add(b); } wheel.add(box(1.2, .1, .12, C.graphite), box(.12, .1, 1.2, C.graphite)); g.add(wheel, cyl(.1, .1, .8, C.graphite, 3, 1.4, 0, 8));
    const st = { k: 0 };
    stations.about = {
      id: 'about', g, act() { gsap.timeline().to(st, { k: 1, duration: .35, ease: 'power3.out' }).to(st, { k: 0, duration: 1.6, ease: 'power3.inOut' }); },
      update(t, dt, b) { needle.rotation.z = 1.15 - clamp((b.x + 17) / 34 + st.k * .4, 0, 1.12) * 2.1 + (calm ? 0 : Math.sin(t * 7) * .012); wheel.rotation.y = b.x * .35 + st.k * 2; },
    };
    hits.push({ obj: g, act: () => stations.about.act() });
  }

  const SCENES = {};

  /* ---------- Code Craze ---------- */
  SCENES.code = g => {
    g.add(box(5.4, .05, 4.2, C.slate, .3, .025, -.3), box(5, .13, 1.7, C.wood, .3, 1.5, -1.7), box(.1, 1.44, 1.5, C.graphite, -2, .72, -1.7), box(.1, 1.44, 1.5, C.graphite, 2.6, .72, -1.7));
    const scr = group(.3, 3.1, -2.15, box(3.9, 2.35, .14, C.ink), box(.3, .6, .16, C.graphite, 0, -1.35, -.04), box(1.1, .07, .6, C.graphite, 0, -1.52, .05)); g.add(scr);
    const cols = [C.bone, C.steel, C.ochre, C.bone, C.slate], lines = [];
    const bar = (x, k, w, c) => { const p = group(x, .88 - k * .25, .085, box(w, .1, .03, c, w / 2, 0, 0, 1, .005)); scr.add(p); lines.push(p); };
    [[0, .9], [.3, 1.5], [.3, .7], [.6, 1.6], [.6, 1], [.6, 1.3], [.3, .4], [0, .25]].forEach(([i, w], k) => { bar(-1.7 + i, k, w, cols[k % 5]); if (w > .95) bar(-1.6 + i + w, k, .6, cols[(k + 1) % 5]); });
    const okM = lit(C.tomato, .25), ok = dyn(box(.34, .34, .05, okM, 1.55, -.86, .09)); scr.add(ok);
    const side = group(-1.95, 2.6, -1.75, box(.95, 1.5, .1, C.ink), box(.1, .5, .1, C.graphite, 0, -.9, 0)); side.rotation.y = .5; [.5, .3, .6, .2, .45].forEach((w, k) => side.add(box(w, .07, .03, k === 2 ? C.tomato : C.slate, -.36 + w / 2, .5 - k * .22, .06, 1, .005))); g.add(side);
    g.add(box(1.5, .06, .5, C.stone, .2, 1.6, -1.15), box(.24, .07, .36, C.stone, 1.25, 1.6, -1.1), cyl(.15, .13, .3, C.tomato, 2.05, 1.72, -1.2, 8), box(.7, .1, .52, C.steel, 2.1, 1.62, -1.95), box(.62, .1, .5, C.bone, 2.1, 1.72, -1.95));
    g.add(cyl(.44, .44, .14, C.ink, .2, 1, .35, 8), cyl(.07, .07, .85, C.graphite, .2, .5, .35, 8), cyl(.4, .48, .08, C.graphite, .2, .08, .35, 8));
    const dev = put(g, figure({ top: C.bone, face: Math.PI, seat: 1.05, style: 'short', watch: false }), .2, 0, .35); pose(dev.armL, .78, .78); pose(dev.armR, .78, .78); dev.idle = [{}, { hy: .4 }, { hx: .12 }, { R: [.45, 2.3, .4], lean: -.05, hx: -.05 }]; dev.hold = 6;
    g.add(box(1, 1.9, 2.9, C.stone, -3, .95, 1.5)); for (let k = 0; k < 9; k++) g.add(box(.5, .5 + (k * 7 % 3) * .07, .16, [C.steel, C.ink, C.ochre, C.bone][k % 4], -2.72, k < 5 ? 1.45 : .6, .5 + (k % 5) * .24)); // books on the open side
    g.add(box(.66, 1.3, 1.2, C.ink, 3.1, .65, -1.6), box(.04, 1, .05, C.tomato, 3.44, .68, -1.2), box(.7, .7, .7, C.graphite, 2.9, .35, 2.4, 1.15));
    for (let k = 0; k < 7; k++) { const l = box(.26, 1.5 - (k % 3) * .2, .07, k % 2 ? C.moss : C.sage, 0, .75, 0, .3); const h = group(2.9, .65, 2.4, l); h.rotation.set(Math.sin(k * 2.4) * .42, k * .9, Math.cos(k * 2.4) * .42); g.add(h); }
    const s = { v: 1 };
    return {
      act() { gsap.fromTo(s, { v: 0 }, { v: 1, duration: 1.6, ease: 'power2.inOut' }); gsap.timeline().to(okM, { emissiveIntensity: 1.3, duration: .2, delay: 1.4 }).to(okM, { emissiveIntensity: .25, duration: 1.4 }); arm(dev.armL, .35, .3, .5, 1.4); arm(dev.armR, .35, .3, .5, 1.4); arm(dev.armL, .78, .78, .6, 2.6); arm(dev.armR, .78, .78, .6, 2.6); },
      update(t) {
        const c = calm ? 1 : s.v < 1 ? s.v * 1.1 : .55 + Math.abs((t * .07) % 2 - 1) * .55;
        lines.forEach((l, k) => { l.scale.x = clamp((c - k / lines.length) * lines.length, .001, 1); l.visible = l.scale.x > .06; });
        if (!calm) { const on = Math.sin(t * .5) > -.5 && !gsap.isTweening(dev.armL.p) ? 1 : 0; dev.armL.j = Math.sin(t * 9) * .035 * on; dev.armR.j = Math.sin(t * 7.6 + 2) * .035 * on; }
      },
    };
  };

  /* ---------- Quiz Arena ---------- */
  SCENES.quiz = g => {
    g.add(box(6.6, .3, 2.9, C.ink, 0, .15, .2), box(2.5, .7, 1, C.graphite, -2.4, .35, -3));
    const q = glyph('?', .74, .74, C.tomato); q.position.set(-2.4, .7, -3); q.children.forEach(dyn); g.add(q);
    const ls = [[-2.2, C.steel], [0, C.tomato], [2.2, C.ochre]].map(([x, c]) => {
      const m = lit(c, 0), l = group(x, .3, .75, box(1.15, 1.75, .8, C.bone, 0, .87, 0, .86), dyn(box(.6, .06, .04, m, 0, 1.2, .4)), dyn(box(.6, .5, .04, m, 0, .75, .43))), topp = group(0, 1.8, 0, box(1.2, .1, .9, C.graphite)); topp.rotation.x = .12;
      const cap = dyn(cyl(.2, .24, .16, c, 0, .13, 0, 10)); topp.add(cap); l.add(topp); g.add(l); return { m, cap, l };
    });
    const a = put(g, figure({ top: C.steel, style: 'bun', face: .1 }), -2.2, .3, -.35), b = put(g, figure({ top: C.stone, style: 'short', face: .1 }), 2.2, .3, -.35);
    pose(a.armR, .75, .75); pose(a.armL, .15, .2); pose(b.armR, .75, .75); let k = 0;
    a.idle = [{}, { hy: .5 }, { R: [.95, .6], lean: .05, hx: .08 }, { d: .04 }]; b.idle = [{}, { L: [.75, 2.4, .45], hx: .08 }, { L: [.75, 2.4, .45], hy: -.45 }, { d: -.04 }];
    return {
      act() {
        const i = [0, 2][k++ % 2], s = ls[i], p = i ? b : a; arm(p.armR, 1.15, .6, .18); arm(p.armR, .75, .75, .5, .35);
        gsap.timeline({ delay: .16 }).to(s.cap.position, { y: .07, duration: .06 }).to(s.cap.position, { y: .13, duration: .4 }); gsap.timeline({ delay: .16 }).to(s.m, { emissiveIntensity: 1.2, duration: .08 }).to(s.m, { emissiveIntensity: 0, duration: 1.8, ease: 'power2.in' });
        if (!calm) q.children.forEach(c => gsap.timeline({ delay: .2 + c.position.y * .07 }).to(c.position, { z: .35, duration: .25, ease: 'power3.out' }).to(c.position, { z: 0, duration: .7, ease: 'power3.inOut' }));
        const w = wpos(s.l); echo(w.x, w.z, 4, FLOOR + .03);
      },
    };
  };

  /* ---------- Chess: a board you can stand on ---------- */
  SCENES.chess = g => {
    const n = 6, s = 1.14, at = (c, r) => [(c - 2.5) * s, .16, (r - 2.5) * s]; g.add(box(n * s + .3, .1, n * s + .3, C.graphite, 0, .05, 0));
    for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) { const [x, , z] = at(c, r); g.add(box(s * .97, .12, s * .97, (c + r) % 2 ? C.slate : C.bone, x, .1, z)); }
    const piece = (type, col, c, r, k = .92) => { const q = group(...at(c, r), ...PIECES[type](col, k)); g.add(q); return q; };
    piece('rook', C.ink, 0, 0); piece('king', C.ink, 2, 0, 1.05); piece('pawn', C.ink, 4, 1); piece('pawn', C.ink, 1, 2);
    piece('king', C.bone, 4, 5, 1.05); piece('pawn', C.bone, 5, 3); piece('rook', C.bone, 0, 5); piece('pawn', C.bone, 1, 4);
    const prey = piece('pawn', C.ink, 3, 2), kn = piece('knight', C.tomato, 2, 4, 1.08); kn.rotation.y = .7;
    const p = put(g, figure({ top: C.ochre, style: 'long', face: .5 }), at(5, 0)[0], .16, at(5, 0)[2]); pose(p.armR, .9, .9); pose(p.armL, .1, .9); p.idle = [{ R: [.75, 2.4, .45], L: [.35, 1.6, .7], hx: .12 }, { R: [.75, 2.4, .45], L: [.35, 1.6, .7], hx: .16, hy: -.3 }, {}, { hy: .3, d: .05 }]; let gone = false, busy = false;
    return {
      act() {
        if (busy) return; busy = true; const [x, y, z] = gone ? at(2, 4) : at(3, 2), was = gone; gone = !gone;
        gsap.to(kn.position, { x, z, duration: .9, ease: 'power2.inOut' }); gsap.timeline({ onComplete: () => { busy = false; } }).to(kn.position, { y: y + 2.1, duration: .45, ease: 'power2.out' }).to(kn.position, { y, duration: .45, ease: 'power2.in' });
        gsap.to(prey.scale, { y: was ? 1 : .001, duration: .4, delay: was ? .7 : .55, ease: 'power3.inOut' }); if (!was) gsap.delayedCall(.88, () => { const w = wpos(kn); echo(w.x, w.z, 3, FLOOR + .2); });
      },
    };
  };

  /* ---------- Uno Showdown ---------- */
  SCENES.uno = g => {
    g.add(box(4.4, .4, 1.3, C.ink, .1, .2, -2.1)); const cols = [C.steel, C.sage, C.ochre, C.graphite, C.tomato];
    cols.forEach((c, k) => { const q = card(c, k + 1, 1.85); q.rotation.x = Math.PI / 2; q.position.y = 1.75; const h = group(.1, .35, -2.5 + k * .19, q); h.rotation.z = (2 - k) * .25; g.add(h); });
    g.add(box(1.7, 1.3, 2.2, C.bone, -.5, .65, 1.4), box(1.7, .9, 2.2, C.stone, 1.75, .45, 1.4)); const deck = group(-.5, 1.3, 1.4); for (let k = 0; k < 7; k++) { const c = box(1.15, .06, 1.72, k % 2 ? C.bone : C.graphite, 0, .03 + k * .065, 0); c.rotation.y = k * .012; deck.add(c); } g.add(deck);
    [C.sage, C.steel].forEach((c, k) => { const q = card(c, k + 2, 1.15); q.position.set(1.75, .94 + k * .07, 1.4); q.rotation.y = k * .3 - .2; g.add(q); });
    const p = put(g, figure({ top: C.sage, pants: C.graphite, style: 'bun', face: 1.5 }), -2.5, 0, 1.3), hand = card(C.ochre, 2, .5); pose(p.armR, .7, 1); pose(p.armL, .7, 1.1); hand.rotation.set(.9, 0, 0); hand.position.set(0, -.72, .12); p.armR.el.add(hand); p.idle = [{}, { R: [.6, 1.4], hx: .22 }, { R: [.6, 1.4], L: [.95, 1.25, .2], hx: .2 }, { hy: -.35, d: -.04 }];
    let k = 0; const fly = [C.tomato, C.ochre, C.steel, C.sage].map((c, i) => { const q = card(c, i % 3 + 1, 1.15); q.visible = false; g.add(q); return q; });
    return {
      act() {
        const q = fly[k % 4], h = 1.08 + k % 4 * .07; if (k % 4 === 0) fly.forEach(f => { f.visible = false; }); k++; q.visible = true; gsap.killTweensOf([q.position, q.rotation]); q.position.set(-.5, 1.8, 1.4); q.rotation.set(0, 0, Math.PI);
        gsap.to(q.position, { x: 1.75, duration: .8, ease: 'power2.inOut' }); gsap.timeline().to(q.position, { y: 3.2, duration: .4, ease: 'power2.out' }).to(q.position, { y: h, duration: .4, ease: 'power2.in' }); gsap.to(q.rotation, { z: 0, y: (k % 3 - 1) * .22, duration: .8, ease: 'power2.inOut' });
        arm(p.armR, 1.1, .5, .3); arm(p.armR, .7, 1, .6, .6);
      },
    };
  };

  /* ---------- Treasure Hunt: a relief map of the campus ---------- */
  SCENES.hunt = g => {
    const u = .74, hAt = (x, z) => Math.max(0, Math.round(3.6 * Math.exp(-(((x + 1.4) ** 2 + (z + 1.6) ** 2) / 7)) + 1.5 * Math.exp(-(((x - 2.6) ** 2 + (z + 2.4) ** 2) / 3)) + .9 * Math.exp(-(((x + 2) ** 2 + (z - 3) ** 2) / 3))) * 1) * .42, map = group(); g.add(map);
    const lo = -4, hi = 4, wet = (x, z) => z === Math.round(2 - x * .35) && x > -1 || (x > 1 && z > 2);
    for (let x = lo; x <= hi; x++) for (let z = lo; z <= hi; z++) { const l = hAt(x, z), w = l < .2 && wet(x, z), h = w ? .12 : .3 + l; map.add(box(u * .985, h, u * .985, w ? C.steel : l > 1.4 ? C.bone : l > .9 ? C.sand : l > .3 ? C.sage : C.moss, x * u, h / 2, z * u, 1, .02)); }
    const y = (x, z) => .3 + hAt(x, z), tree = (x, z, s) => map.add(cyl(.07, .09, .3, C.wood, x * u, y(x, z) + .15, z * u, 6), cyl(0, .4 * s, .8 * s, C.ink, x * u, y(x, z) + .3 + .4 * s, z * u, 5), cyl(0, .3 * s, .6 * s, C.graphite, x * u, y(x, z) + .3 + .85 * s, z * u, 5));
    tree(3, -1, 1.1); tree(4, -3, .9); tree(-4, -1, 1.1); tree(4, 1, .85); tree(2, -4, 1);
    const route = [[0, 3], [0, 2], [0, 1], [1, 0], [1, -1], [0, -1], [0, -2], [-1, -2]].map(([x, z]) => { const m = lit(C.tomato, .1), b = dyn(box(.34, .08, .34, m, x * u, y(x, z) + .05, z * u)); g.add(b); return { m, b }; });
    const cy = y(-1, -2), lid = group(0, .42, -.3, box(.94, .24, .64, C.graphite, 0, .1, .3), box(.14, .27, .67, C.ochre, 0, .1, .3)), goldM = lit(C.ochre, .5), chest = group(-1.55 * u, cy + .02, -2.1 * u, box(.9, .44, .6, C.ink, 0, .22, 0), box(.14, .46, .63, C.ochre, 0, .22, 0), dyn(box(.74, .1, .46, goldM, 0, .42, 0)), lid); chest.rotation.y = .6; g.add(chest);
    const p = put(g, figure({ top: C.stone, pants: C.ink, style: 'short', face: Math.PI * 1.06, bag: C.tomato }), -1.1 * u, .72, 3.2 * u); p.g.position.y = y(-1, 3); p.g.scale.setScalar(.86); pose(p.armR, .95, 1); pose(p.armL, .95, 1); p.idle = [{ hx: .16 }, { R: [1.5, .12], hy: -.15 }, { hx: .2, d: .04 }, { R: [1.85, 1.85, .5], hy: .35 }]; let open = false;
    return {
      act() {
        open = !open; if (open) route.forEach((r, k) => gsap.timeline({ delay: k * .11 }).to(r.m, { emissiveIntensity: 1, duration: .15 }).to(r.m, { emissiveIntensity: .1, duration: .9 }));
        gsap.to(lid.rotation, { x: open ? -1.75 : 0, duration: .9, delay: open ? .9 : 0, ease: 'power3.inOut' }); if (open) gsap.delayedCall(1.2, () => { const w = wpos(chest); echo(w.x, w.z, 3.2, w.y); });
      },
    };
  };

  /* ---------- stand-in for every event whose scene is not made yet: a frame, a few blocks, one on its way down ---------- */
  const pending = g => {
    const W = 2.15, H = 4.7; g.add(box(4.9, .12, 4.9, C.slate, 0, .06, 0));
    for (const x of [-W, W]) for (const z of [-W, W]) g.add(box(.16, H, .16, C.graphite, x, H / 2, z), box(.44, .2, .44, C.ink, x, .1, z));
    for (const q of [-W, W]) g.add(box(W * 2, .16, .16, C.graphite, 0, H, q), box(.16, .16, W * 2, C.graphite, q, H, 0)); g.add(box(W * 2, .2, .2, C.ink, 0, H, .68));
    const u = 1.3; for (const [x, y, z] of [[-.5, 0, -.5], [.5, 0, -.5], [-.5, 0, .5], [.5, 0, .5], [-.5, 1, -.5], [.5, 1, -.5]]) g.add(box(u * .98, u * .98, u * .98, (x + y + z) % 2 ? C.bone : C.stone, x * u, .12 + (y + .5) * u, z * u));
    const load = dyn(box(u * .98, u * .98, u * .98, C.tomato, -.5 * u, 0, .5 * u)), rope = dyn(box(.07, 1, .07, C.ink, -.5 * u, 0, .5 * u)), hook = dyn(box(.36, .16, .36, C.ink, -.5 * u, 0, .5 * u)); g.add(load, rope, hook);
    const fence = group(.2, 0, 3.05); for (let k = 0; k < 8; k++) fence.add(box(.4, .34, .14, k % 2 ? C.bone : C.tomato, (k - 3.5) * .4, .92, 0)); for (const x of [-1.3, 1.3]) fence.add(box(.12, 1.2, .12, C.ink, x, .6, -.12), box(.14, .1, .8, C.ink, x, .05, 0)); g.add(fence);
    const st = { k: 0 };
    return {
      act() { gsap.timeline().to(st, { k: 1, duration: 1.1, ease: 'power2.inOut' }).to(st, { k: 0, duration: 1.8, delay: .5, ease: 'power2.inOut' }); },
      update(t) { const y = .12 + u * 1.5 + (1 - st.k) * (1.05 + (calm ? 0 : Math.sin(t * .7) * .12)), top = y + u / 2; load.position.y = y; hook.position.y = top + .08; rope.scale.y = H - top; rope.position.y = (H + top) / 2; },
    };
  };

  /* ---------- event stops: one floor, and every event of the group takes its turn on it ---------- */
  for (const [k, id] of Object.keys(EVENT_STOPS).entries()) add(id, 2 + k, g => {
    const all = EVENT_STOPS[id].map(e => { const q = group(), U = { value: 0 }, s = { id: e, g: q, U, ...(SCENES[e] || pending)(q) }; bake(q, U); q.visible = false; g.add(q); return s; }); let now = null;
    return {
      show(e) {
        const s = all.find(x => x.id === e); if (s === now) return; const first = !now; now = s;
        for (const o of all) if (o !== s && o.g.visible) { gsap.killTweensOf(o.U); gsap.to(o.U, { value: 0, duration: calm ? 0 : .42 * o.U.value, ease: 'power1.in', onComplete: () => { o.g.visible = false; } }); } // folds down from the top
        gsap.killTweensOf(s.U); s.g.visible = true; if (first || calm) { s.U.value = 1; return; }
        gsap.to(s.U, { value: 1, duration: 1.25, delay: .34, ease: 'power1.out', onComplete: () => { if (now === s) s.act?.(); } }); // then the next one builds up from the floor
      },
      act() { if (now && now.U.value > .98) now.act?.(); },
      update(t, dt, b) { for (const s of all) if (s.g.visible) s.update?.(t, dt, b); },
    };
  });

  /* ---------- workshops: robot arm ---------- */
  add('workshop', 4, g => {
    const belt = group(0, 0, 2.5, box(7, .9, 1.4, C.graphite, 0, .45, 0), box(6.9, .08, 1.05, C.ink, 0, .92, 0)); for (let k = 0; k < 6; k++) belt.add(box(.1, .5, 1.44, C.slate, -3 + k * 1.2, .45, 0)); g.add(belt);
    const parts = [0, 1, 2, 3].map(k => { const b = dyn(box(.62, .62, .62, k === 1 ? C.tomato : C.bone, 0, 1.27, 0)); belt.add(b); return b; });
    const held = dyn(box(.6, .6, .6, C.tomato, 0, .84, 0)), joint = (r, l) => { const j = cyl(r, r, l, C.ink, 0, 0, 0, 12); j.rotation.z = Math.PI / 2; return j; };
    const wr = group(0, 2.05, 0, joint(.27, .7), box(.3, .34, .3, C.slate, 0, .26, 0), box(.98, .14, .5, C.graphite, 0, .48, 0), box(.1, .52, .4, C.slate, -.4, .78, 0), box(.1, .52, .4, C.slate, .4, .78, 0), held);
    const el = group(0, 2.3, 0, joint(.4, .94), box(.5, 2.1, .56, C.bone, 0, 1, 0, .72), box(.1, 1.2, .3, C.tomato, .25, .95, 0), wr), sh = group(0, .75, 0, joint(.5, 1.2), box(.7, 2.4, .72, C.bone, 0, 1.15, 0, .78), box(.1, 1.4, .34, C.tomato, .34, 1.1, 0), el);
    const yaw = group(0, .42, 0, cyl(.82, .9, .4, C.bone, 0, .2, 0, 12), box(.3, .9, .9, C.slate, -.52, .62, 0), box(.3, .9, .9, C.slate, .52, .62, 0), sh); g.add(group(.4, 0, -.5, cyl(1.1, 1.25, .42, C.ink, 0, .21, 0, 12), yaw));
    const cab = group(-2.7, 0, -2.5, box(1.5, 3.7, 1.2, C.stone, 0, 1.85, 0), box(1.06, .8, .06, C.ink, 0, 2.9, .6), box(1.3, .04, .03, C.slate, 0, 2.2, .61, 1, .005)); g.add(cab);
    const leds = [0, 1, 2, 3].map(i => { const m = lit(i === 3 ? C.tomato : C.sage, 0); cab.add(box(.12, .12, .06, m, -.42 + i * .28, 1.95, .62, 1, .01)); return m; }), scr = [0, 1, 2, 3, 4].map(i => { const b = dyn(box(.1, .5, .04, i === 4 ? C.tomato : C.steel, -.36 + i * .18, 2.9, .65, 1, .01)); cab.add(b); return b; });
    const e = put(g, figure({ top: C.ochre, pants: C.ink, style: 'long', face: -.3 }), 2.9, 0, -1.7); pose(e.armL, .75, 1.1); pose(e.armR, .75, 1.1); const tab = box(.56, .05, .42, C.ink, 0, 0, 0); tab.position.set(.28, -.7, .12); tab.rotation.x = .9; e.armL.el.add(tab); e.idle = [{ hx: .2 }, { hx: .24, R: [.88, .95, .3] }, { hy: .45, d: .04 }, { hx: .2, R: [.7, 1.25, .3] }]; const st = { yaw: 0, manual: false, dip: 0 };
    return {
      state: st,
      act() { gsap.timeline().to(st, { dip: 1, duration: .9, ease: 'power2.inOut' }).to(held.scale, { x: .01, y: .01, z: .01, duration: .15 }).to(st, { dip: 0, duration: .9, ease: 'power2.inOut' }).to(held.scale, { x: 1, y: 1, z: 1, duration: .3, ease: 'power3.out' }); },
      update(t, dt) {
        const ty = st.manual || calm ? st.yaw : Math.sin(t * .45) * .7, d = st.dip; yaw.rotation.y += (ty - yaw.rotation.y) * Math.min(1, dt * 5);
        sh.rotation.x = -.1 + d * .34 + (calm ? 0 : Math.sin(t * .9) * .03); el.rotation.x = 1.3 + d * .2; wr.rotation.x = 1.75 - d * .5;
        parts.forEach((p, i) => { const u = ((calm ? 0 : t * .06) + i / 4 + .1) % 1; p.position.x = -3.1 + u * 6.2; p.scale.setScalar(Math.min(1, Math.sin(u * Math.PI) * 6 + .01)); });
        leds.forEach((m, i) => { m.emissiveIntensity = Math.sin(t * 2 + i * 1.9) > .2 ? .9 : 0; }); scr.forEach((s, i) => { s.scale.y = .3 + Math.abs(Math.sin(yaw.rotation.y * 2 + i * .8)) * .9; });
      },
    };
  });

  /* ---------- passes: a tray with four wells ---------- */
  add('passes', 5, g => {
    const L = 6.6, tr = group(0, 0, 0, box(L, .3, L, C.ink, 0, .15, 0)); g.add(tr); for (const [w, d, x, z] of [[L, .22, 0, L / 2 - .11], [L, .22, 0, -L / 2 + .11], [.22, L, L / 2 - .11, 0], [.22, L, -L / 2 + .11, 0], [.16, L, 0, 0], [L, .16, 0, 0]]) tr.add(box(w, .62, d, C.graphite, x, .4, z));
    const o = 1.6, pos = [[-o, -o], [o, -o], [-o, o], [o, o]], lids = pos.map(([x, z]) => { const l = group(x, .78, z, box(2.86, .12, 2.86, C.stone), box(.5, .1, .5, C.slate, 0, .08, 0)); tr.add(l); return l; }), cubes = new Map();
    return {
      set(picks, cap) {
        lids.forEach((l, i) => gsap.to(l.scale, { x: i < cap ? .001 : 1, y: i < cap ? .001 : 1, z: i < cap ? .001 : 1, duration: calm ? 0 : .5, ease: 'expo.out' }));
        for (const [id, q] of cubes) if (!picks.some(p => p.id === id)) { cubes.delete(id); gsap.killTweensOf(q.position); gsap.to(q.scale, { x: .01, y: .01, z: .01, duration: .25, ease: 'power3.in', onComplete: () => q.removeFromParent() }); }
        picks.forEach((p, i) => {
          const [x, z] = pos[i]; let q = cubes.get(p.id); if (q) { gsap.to(q.position, { x, z, duration: .7, ease: 'expo.out' }); return; }
          q = group(x, calm ? .3 : 5, z, token(p.id)); q.rotation.y = .7; q.scale.setScalar(1.02); tr.add(q); cubes.set(p.id, q); if (!calm) gsap.to(q.position, { y: .3, duration: .7, ease: 'power3.in' });
        });
      },
      act() { if (!calm) [...cubes.values()].forEach((q, i) => gsap.to(q.rotation, { y: q.rotation.y + Math.PI * 2, duration: 1.3, delay: i * .08, ease: 'power3.inOut' })); },
    };
  });

  /* ---------- team: nine places, one figure ---------- */
  add('team', 6, g => {
    const spots = [[1, 0, 2.6], [0, 0, 2.1], [2, 0, 2.1], [1, 1, 1.8], [0, 1, 1.5], [2, 1, 1.4], [1, 2, 1.1], [0, 2, .8], [2, 2, .6]]; // one block per office bearer, chairperson on top
    const ps = spots.map(([c, r, h]) => { const m = surface({ color: C.ink }), q = group((c - 1) * 1.8, 0, (r - 1) * 1.9 - .2, box(1.45, h, 1.45, C.bone, 0, h / 2, 0), dyn(box(1.45, .12, 1.45, m, 0, h + .06, 0))); g.add(q); return { q, m, h }; });
    const p = put(ps[0].q, figure({ top: C.tomato, pants: C.ink, style: 'short', face: .7 }), 0, 2.72, 0); pose(p.armR, .1, .15); const hips = [0, .1, 1.1, .6]; p.idle = [{}, { L: hips, R: hips }, { L: hips, R: hips, hy: .4 }, { hy: -.3, d: .05 }]; const ink = new THREE.Color(C.ink), hot = new THREE.Color(C.tomato);
    return {
      hop(i) { ps.forEach((s, k) => { gsap.to(s.m.color, k === i ? { r: hot.r, g: hot.g, b: hot.b, duration: .3 } : { r: ink.r, g: ink.g, b: ink.b, duration: .5 }); gsap.to(s.q.position, { y: k === i ? .4 : 0, duration: calm ? 0 : .6, ease: 'expo.out' }); }); },
      act() { if (!calm) ps.forEach((s, k) => gsap.timeline({ delay: k * .05 }).to(s.q.position, { y: .3, duration: .3, ease: 'power3.out' }).to(s.q.position, { y: 0, duration: .6, ease: 'power3.inOut' })); },
    };
  });

  /* ---------- finale: the transmitter ---------- */
  add('finale', 7, g => {
    const H = 7.4, b = 1.25, t = .34, leg = (x0, z0, x1, z1, y0, y1, w, c) => { const a = new THREE.Vector3(x0, y0, z0), e = new THREE.Vector3(x1, y1, z1), m = box(w, a.distanceTo(e), w, c, 0, 0, 0, 1, .01); m.position.copy(a).lerp(e, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.clone().sub(a).normalize()); g2.add(m); };
    const g2 = group(-.8, 0, -.9); g.add(g2); g2.add(box(3.6, .5, 3.6, C.graphite, 0, .25, 0)); const w = y => b + (t - b) * y / H, cs = [[1, 1], [1, -1], [-1, -1], [-1, 1]], lv = [0, 1.5, 2.9, 4.2, 5.4, 6.5, H];
    cs.forEach(([x, z]) => leg(x * b, z * b, x * t, z * t, .5, H + .5, .16, C.bone));
    lv.slice(0, -1).forEach((y, k) => cs.forEach(([x, z], i) => { const [x2, z2] = cs[(i + 1) % 4], a = w(y), c = w(lv[k + 1]); leg(x * a, z * a, x2 * c, z2 * c, y + .5, lv[k + 1] + .5, .07, C.slate); leg(x * c, z * c, x2 * c, z2 * c, lv[k + 1] + .5, lv[k + 1] + .5, .08, C.bone); }));
    const beaconM = lit(C.tomato, 1); g2.add(box(.9, .12, .9, C.bone, 0, H + .56, 0), box(.5, .5, .5, beaconM, 0, H + .9, 0), box(.06, 1.3, .06, C.bone, 0, H + 1.7, 0));
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.25, .3, .5, 12, 1, true), surface({ color: C.bone, side: THREE.DoubleSide })); bowl.castShadow = true; bowl.position.y = .25; const dish = group(.5, 5, .5, bowl, cyl(.3, .3, .06, C.slate, 0, .02, 0, 12), box(.06, 1, .06, C.slate, 0, .6, 0), box(.2, .2, .2, C.tomato, 0, 1.1, 0)); dish.rotation.set(1.1, 0, -.75); g2.add(dish);
    g.add(box(1.5, 1.7, 1, C.stone, 2.4, .85, -2.4), box(1, .5, .05, C.ink, 2.4, 1.2, -1.89), box(.12, .12, .5, C.slate, 1.4, .06, -2.2));
    const pin = group(-2.5, 0, 2.3, cyl(.32, .02, 1.3, C.tomato, 0, .7, 0, 4), box(1.2, 1.2, 1.2, C.tomato, 0, 1.75, 0), box(.5, .5, 1.24, C.bone, 0, 1.85, 0), box(1.24, .5, .5, C.bone, 0, 1.85, 0)); pin.rotation.y = Math.PI / 4; g.add(pin, box(1, .1, 1, C.graphite, -2.5, .05, 2.3), box(.6, .12, .6, C.ink, -2.5, .1, 2.3));
    hits.push({ obj: pin, act: () => dispatchEvent(new CustomEvent('directions')) }); // the page opens the map
    const p = put(g, figure({ top: C.stone, pants: C.graphite, style: 'long', face: -1.86, bag: C.tomato }), 3, 0, .3); p.watch = false; p.hx = -.35; p.idle = [{}, { R: [1.85, 1.85, .5], hy: .12 }, { hy: .3, d: .04 }, { L: [0, .1, 1.1, .6], hy: -.2 }];
    return {
      act() { gsap.fromTo(beaconM, { emissiveIntensity: 3 }, { emissiveIntensity: 1, duration: 2 }); echo(g.position.x, g.position.z, 9, FLOOR + .03); if (!calm) gsap.timeline().to(dish.rotation, { z: -1.1, duration: .8, ease: 'power3.inOut' }).to(dish.rotation, { z: -.75, duration: 1.4, ease: 'power3.inOut' }); },
      update(t2) { pin.position.y = calm ? .2 : .25 + Math.sin(t2 * 1.6) * .16; pin.rotation.y = Math.PI / 4 + (calm ? 0 : Math.sin(t2 * .5) * .35); if (!calm && !gsap.isTweening(beaconM)) beaconM.emissiveIntensity = .8 + Math.sin(t2 * 2.4) * .4; },
    };
  });
}
