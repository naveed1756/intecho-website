import * as THREE from 'three';
import gsap from 'gsap';
import { C, box, cyl, cut, group, dyn, figure, pose, glyph, card, token, surface, bake, PIECES } from './kit.js';
import { EVENT_STOPS } from './data.js';
import { PATH, BACK, FLOOR, P } from './world.js';
import { SPONSORS } from './data.js';

const clamp = THREE.MathUtils.clamp;
const lit = (c, e = 0) => surface({ color: c, emissive: c, emissiveIntensity: e });

export function buildStations({ scene, stations, hits, put, echo, wpos, calm, addFloor }) {
  const add = (id, i, build, n, lift) => {
    const g = group(PATH[i].x - BACK, FLOOR, PATH[i].z - BACK); scene.add(g); addFloor(id, i, n, lift);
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

  /* ---------- TechTender: a live auction for engineering parts ---------- */
  SCENES.tender = g => {
    g.add(box(1.5, 1.5, 1, C.ink, -2.3, .75, -2.2, .86), box(1.7, .12, 1.15, C.graphite, -2.3, 1.56, -2.15));
    const gavel = group(-1.95, 1.64, -2.05, box(.08, .08, .7, C.wood, 0, .06, .3), cyl(.13, .13, .42, C.graphite, 0, .08, .66, 8)); gavel.children[1].rotation.z = Math.PI / 2; dyn(gavel.children[0]); dyn(gavel.children[1]); g.add(gavel);
    const host = put(g, figure({ top: C.graphite, pants: C.ink, style: 'short', face: .55 }), -2.4, 0, -3.1); pose(host.armR, .6, .9); host.idle = [{}, { hy: .4 }, { R: [.75, 1.1], hx: .1 }, { d: .04 }];
    g.add(box(1.4, 1.1, 1.4, C.bone, .9, .55, -1.3), box(1.6, .1, 1.6, C.stone, .9, 1.15, -1.3));
    const motor = group(.9, 1.75, -1.3, cyl(.48, .48, 1.2, C.steel, 0, 0, 0, 10), cyl(.5, .5, .14, C.graphite, 0, .62, 0, 10), cyl(.5, .5, .14, C.graphite, 0, -.62, 0, 10), cyl(.08, .08, .5, C.bone, 0, .9, 0, 6), box(.5, .3, .04, C.tomato, 0, .1, .49));
    motor.rotation.z = Math.PI / 2; const spin = group(0, 0, 0, motor); g.add(spin); g.add(box(.8, .36, .6, C.ink, .9, 1.38, -1.3));
    const tag = group(2.15, 1.2, -.7, box(.9, .55, .06, C.bone), box(.5, .1, .04, C.ink, -.1, .1, .04), box(.3, .1, .04, C.tomato, -.2, -.1, .04)); tag.rotation.y = -.5; g.add(tag);
    const bidders = [[-1.9, 1.9, C.steel, 'bun', C.tomato], [3.1, .4, C.ochre, 'long', C.bone]].map(([x, z, top, style, paddle]) => {
      const p = put(g, figure({ top, style, face: Math.atan2(-1.6 - x, -2 - z) }), x, 0, z), pad = group(0, -.75, .1, box(.06, .6, .06, C.wood, 0, -.1, 0), box(.52, .52, .06, paddle, 0, -.5, 0)); pad.rotation.x = Math.PI; p.armR.el.add(pad); pose(p.armR, .15, .2); return p;
    });
    let k = 0;
    return {
      act() {
        const p = bidders[k++ % 2]; arm(p.armR, 2.75, .05, .3); arm(p.armR, .15, .2, .6, 1.1);
        gsap.timeline({ delay: .9 }).to(gavel.rotation, { x: .9, duration: .14, ease: 'power2.in' }).to(gavel.rotation, { x: 0, duration: .5, ease: 'power3.out' }); gsap.delayedCall(1.04, () => { const w = wpos(gavel); echo(w.x, w.z, 3, FLOOR + 1.6); });
        gsap.fromTo(tag.rotation, { y: -.5 }, { y: -.5 + Math.PI * 2, duration: .9, delay: 1.05, ease: 'power3.inOut' });
      },
      update(t) { spin.rotation.y = calm ? .4 : t * .35; },
    };
  };

  /* ---------- Prompt Clash: a prompt on the screen, and the output it builds ---------- */
  SCENES.prompt = g => {
    const kiosk = group(-2, 0, -1.4, box(1.8, .2, 1.2, C.graphite, 0, .1, 0), box(.3, 1.8, .3, C.graphite, 0, 1.1, 0)), scr = group(0, 2.7, .1, box(2.8, 1.8, .16, C.ink)); scr.rotation.x = -.25; kiosk.add(scr); kiosk.rotation.y = .5; g.add(kiosk);
    const W = [.5, 1.7, 1.2, 2, .9], lines = W.map((w, k) => { const l = group(-1.15, .6 - k * .28, .09, box(w, .11, .03, [C.tomato, C.bone, C.bone, C.steel, C.bone][k], w / 2, 0, 0, 1, .005)); scr.add(l); return l; });
    const caretM = lit(C.tomato, .8), caret = dyn(box(.1, .2, .03, caretM, 0, 0, .1)); scr.add(caret);
    const p = put(g, figure({ top: C.sage, pants: C.graphite, style: 'bun', face: 2.75 }), -2.5, 0, 1.3); pose(p.armR, .9, 1); pose(p.armL, .9, 1); p.idle = [{}, { hy: .3 }, { L: [.9, 1, .25], hx: .1 }, { d: -.04 }];
    g.add(box(2.9, .2, 2.9, C.stone, 2.1, .1, -.6));
    const cubes = []; for (const [n, y] of [[3, 0], [2, 1], [1, 2]]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const off = (n - 1) / 2, c = y === 2 ? C.tomato : (i + j + y) % 2 ? C.bone : C.steel, q = dyn(box(.8, .8, .8, c, 2.1 + (i - off) * .82, .6 + y * .82, -.6 + (j - off) * .82)); q.userData.y = q.position.y; g.add(q); cubes.push(q); }
    const st = { type: 1 };
    return {
      act() {
        gsap.fromTo(st, { type: 0 }, { type: 1, duration: 1.2, ease: 'none' });
        cubes.forEach((q, i) => { gsap.killTweensOf(q.position); gsap.fromTo(q.position, { y: q.userData.y + 4 }, { y: q.userData.y, duration: .45, delay: 1 + i * .07, ease: 'power3.in' }); gsap.fromTo(q.scale, { x: .01, y: .01, z: .01 }, { x: 1, y: 1, z: 1, duration: .2, delay: 1 + i * .07 }); });
      },
      update(t) {
        const n = lines.length, c = st.type * n; lines.forEach((l, k) => { l.scale.x = clamp(c - k, .001, 1); l.visible = l.scale.x > .02; });
        const k = Math.min(n - 1, Math.floor(c)), l = lines[k]; caret.position.set(-1.15 + W[k] * l.scale.x + .1, .6 - k * .28, .1); caretM.emissiveIntensity = calm || Math.sin(t * 6) > 0 ? .9 : 0;
      },
    };
  };

  /* ---------- Volt Stakes: a circuit, and credits bet on it ---------- */
  SCENES.volt = g => {
    g.add(box(4.6, .22, 3.4, C.moss, -.4, .11, -1)); const tr = (w, d, x, z) => g.add(box(w, .05, d, C.sand, x, .245, z));
    tr(3.6, .12, -.4, -2.2); tr(.12, 2.4, -2.2, -1); tr(.12, 2.4, 1.4, -1); tr(1.4, .12, -1.5, .2); tr(1.3, .12, .75, .2);
    g.add(box(.9, .7, .55, C.ink, -2.2, .57, -2.2), box(.3, .12, .3, C.tomato, -2.05, .98, -2.2), box(.3, .12, .3, C.bone, -2.4, .98, -2.2));
    const res = cyl(.16, .16, .8, C.ochre, -.6, .42, -2.2, 8); res.rotation.z = Math.PI / 2; g.add(res); [-.8, -.6, -.4].forEach((x, k) => g.add(box(.06, .34, .34, [C.ink, C.tomato, C.ink][k], x, .42, -2.2)));
    const lampM = lit(C.ochre, .05); g.add(cyl(.32, .4, .3, C.graphite, 1.4, .4, -2.2, 8), dyn(cyl(.34, .26, .62, lampM, 1.4, .86, -2.2, 10)));
    g.add(box(1.3, .04, 1.3, C.bone, -.4, .25, -.8), box(1.1, .05, 1.1, C.moss, -.4, .26, -.8));
    const stack = (n, c, x, y, z) => { const s = group(x, y, z); for (let k = 0; k < n; k++) s.add(cyl(.3, .3, .1, k % 2 ? C.bone : c, 0, .05 + k * .105, 0, 12)); return s; };
    g.add(stack(6, C.ink, 2.2, 0, 1.6), stack(4, C.tomato, 2.9, 0, 1.1), stack(8, C.steel, 2.9, 0, 2.1));
    const bet = stack(5, C.tomato, 2.3, 0, .6), win = stack(5, C.ochre, -.1, .27, -.55); win.scale.setScalar(.001); g.add(bet, win);
    const p = put(g, figure({ top: C.stone, pants: C.ink, style: 'long', face: -1.75 }), 3.2, 0, -.2); pose(p.armR, .5, .8); p.idle = [{}, { hy: -.3 }, { R: [.6, 1.2], hx: .15 }, { d: .04 }];
    let busy = false;
    return {
      act() {
        if (busy) return; busy = true; arm(p.armR, 1.2, .3, .3); arm(p.armR, .5, .8, .5, .9);
        gsap.timeline({ onComplete: () => { busy = false; } })
          .to(bet.position, { x: -.6, y: .27, z: -.9, duration: .8, ease: 'power2.inOut' })
          .to(lampM, { emissiveIntensity: 1.6, duration: .12 }).to(win.scale, { x: 1, y: 1, z: 1, duration: .4, ease: 'back.out(2)' }, '<')
          .to(lampM, { emissiveIntensity: .05, duration: 1.4 }, '+=.4').to([win.scale], { x: .001, y: .001, z: .001, duration: .3 }, '<+.6').to(bet.position, { x: 2.3, y: 0, z: .6, duration: .6, ease: 'power2.inOut' }, '<');
      },
      update(t) { if (!calm && !gsap.isTweening(lampM)) lampM.emissiveIntensity = .12 + Math.max(0, Math.sin(t * 1.3)) * .2; },
    };
  };

  /* ---------- Law Breakers: a light cube and a heavy cube, dropped together ---------- */
  SCENES.law = g => {
    g.add(box(1.3, 4.2, 1.3, C.graphite, -2.4, 2.1, -1.7), box(3.9, .22, 1.6, C.ink, -.6, 4.3, -1.7), box(3.4, .06, 1.8, C.stone, -.6, .03, .3));
    const rule = group(1.9, 0, -1.6, box(.14, 4.4, .14, C.bone, 0, 2.2, 0)); for (let k = 1; k < 9; k++) rule.add(box(k % 2 ? .22 : .38, .05, .05, k % 2 ? C.slate : C.tomato, -.12, k * .5, .08)); g.add(rule);
    const small = dyn(box(.5, .5, .5, C.tomato)), big = dyn(box(1.1, 1.1, 1.1, C.steel)); g.add(small, big);
    const home = () => { small.position.set(-1.3, 4.66, -1.7); big.position.set(.1, 4.96, -1.7); small.scale.setScalar(1); big.scale.setScalar(1); }; home();
    const p = put(g, figure({ top: C.bone, pants: C.graphite, style: 'short', face: 2.2 }), -2.7, 0, 1.6), pad = box(.5, .05, .66, C.ink, 0, 0, 0); pad.position.set(0, -.72, .14); pad.rotation.x = .9; p.armL.el.add(pad); pose(p.armL, .75, 1.1); pose(p.armR, .2, .4);
    p.idle = [{}, { hx: -.15 }, { R: [.7, 1.6, .3], hy: .2 }, { d: .04 }]; let busy = false;
    return {
      act() {
        if (busy) return; busy = true; const tl = gsap.timeline({ onComplete: () => { busy = false; } });
        tl.to([small.position, big.position], { z: -.3, duration: .4, ease: 'power2.in' }).to(small.position, { y: .31, duration: .62, ease: 'power2.in' }).to(big.position, { y: .61, duration: .62, ease: 'power2.in' }, '<')
          .add(() => { const a = wpos(small), b = wpos(big); echo(a.x, a.z, 2.5, FLOOR + .1); echo(b.x, b.z, 3, FLOOR + .1); })
          .to([small.scale, big.scale], { x: .001, y: .001, z: .001, duration: .3, delay: 1.3, ease: 'power3.in' }).add(() => { home(); small.scale.setScalar(.001); big.scale.setScalar(.001); })
          .to([small.scale, big.scale], { x: 1, y: 1, z: 1, duration: .4, ease: 'back.out(2)' });
        arm(p.armR, 1.6, .3, .3, .8); arm(p.armR, .2, .4, .6, 2);
      },
    };
  };

  /* ---------- Tech Imposter: a circle of teams, one of them guessing ---------- */
  SCENES.imposter = g => {
    g.add(cyl(.9, 1, .5, C.ink, 0, .25, 0, 8), box(.9, .06, .62, C.bone, 0, .53, 0), box(.5, .06, .1, C.graphite, 0, .56, .1));
    const ptr = group(0, .62, 0, box(1.3, .1, .22, C.tomato, .85, 0, 0), box(.34, .1, .34, C.tomato, 1.5, 0, 0)); ptr.children[1].rotation.y = Math.PI / 4; g.add(ptr);
    const odd = 2, seats = [0, 1, 2, 3, 4].map(k => { const a = k / 5 * Math.PI * 2 + .3, x = Math.cos(a) * 2.6, z = Math.sin(a) * 2.6, m = lit(k === odd ? C.tomato : C.graphite, 0); g.add(dyn(cyl(.55, .6, .14, m, x, .07, z, 8))); return { a, x, z, m }; });
    const ps = seats.map((s, k) => { const p = put(g, figure({ top: k === odd ? C.tomato : [C.bone, C.steel, C.stone, C.sage, C.ochre][k], pants: C.ink, face: Math.atan2(-s.x, -s.z) }), s.x, .14, s.z); if (k !== odd) pose(p.armL, .2, .5); p.idle = [{}, { hy: .3 }, { hy: -.3, d: .04 }, {}]; return p; });
    ps[odd].idle = [{}, { hy: .45 }, { hy: -.45, R: [.5, 1.6, .3] }, { hx: .1 }]; let busy = false;
    return {
      act() {
        if (busy) return; busy = true; const s = seats[odd], T = Math.PI * 2, cur = ptr.rotation.y, to = cur + T * 2 + (((-s.a - cur) % T) + T) % T;
        gsap.to(ptr.rotation, { y: to, duration: calm ? 0 : 2, ease: 'power3.out', onComplete: () => { busy = false; } });
        gsap.timeline({ delay: calm ? 0 : 1.7 }).to(s.m, { emissiveIntensity: .8, duration: .2 }).to(ps[odd].g.position, { y: .7, duration: .25, ease: 'power2.out' }, '<').to(ps[odd].g.position, { y: .14, duration: .35, ease: 'power2.in' })
          .to(s.m, { emissiveIntensity: 0, duration: 1 }, '+=.6');
        ps.forEach((p, k) => { if (k !== odd) { arm(p.armR, 1.5, .1, .3, 1.8); arm(p.armR, 0, .15, .5, 3); } });
      },
      update(t) { if (!busy && !calm) ptr.rotation.y += .004; },
    };
  };

  /* ---------- Bluff: answers on placards, one of them true ---------- */
  SCENES.bluff = g => {
    g.add(box(5.4, .5, 1, C.ink, .3, .25, -1.9));
    const cards = [0, 1, 2, 3].map(k => {
      const truth = k === 2, q = group(-1.65 + k * 1.3, .5, -1.9), face = group(0, 0, 0, box(1.05, 1.55, .1, C.bone, 0, .9, 0)); [.7, .5, .62].forEach((w, i) => face.add(box(w, .09, .03, C.graphite, -.05, 1.3 - i * .22, .06, 1, .005)));
      const back = group(0, .9, -.07, box(.95, 1.45, .03, truth ? C.tomato : C.slate)); back.rotation.y = Math.PI;
      if (truth) { const a = box(.14, .4, .04, C.bone, -.15, -.1, .03), b = box(.14, .75, .04, C.bone, .15, .05, .03); a.rotation.z = .7; b.rotation.z = -.6; back.add(a, b); }
      else { const a = box(.14, .8, .04, C.bone, 0, 0, .03), b = box(.14, .8, .04, C.bone, 0, 0, .03); a.rotation.z = .75; b.rotation.z = -.75; back.add(a, b); }
      face.add(back); q.add(face); g.add(q); return face;
    });
    const host = put(g, figure({ top: C.ochre, pants: C.ink, style: 'long', face: 1.2 }), -3, 0, .3), qc = box(.5, .05, .7, C.bone, 0, 0, 0); qc.position.set(0, -.72, .14); qc.rotation.x = .9; host.armR.el.add(qc); pose(host.armR, .75, 1.1);
    const pl = put(g, figure({ top: C.steel, pants: C.graphite, style: 'short', face: Math.PI - .3 }), 2.4, 0, 1.6); pose(pl.armL, .2, .6); pl.idle = [{}, { R: [.4, 2.4, .5], hx: .12 }, { hy: .4 }, { d: -.04 }];
    let open = false;
    const act = () => {
        open = !open; cards.forEach((c, k) => gsap.to(c.rotation, { y: open ? Math.PI : 0, duration: .7, delay: k * .18, ease: 'power3.inOut' }));
        if (open) arm(pl.armR, 1.3, .2, .3, .9); else arm(pl.armR, 0, .15, .4);
        if (open) gsap.delayedCall(4, () => { if (open) act(); });
    };
    return { act };
  };

  /* ---------- TechHint: describe the word without the forbidden ones ---------- */
  SCENES.guess = g => {
    const board = group(0, 0, -2.3, box(.22, 1.4, .22, C.graphite, 0, .7, 0), box(1.2, .14, .8, C.graphite, 0, .07, 0), box(3, 2.3, .14, C.bone, 0, 2.4, 0), box(1.7, .3, .05, C.ink, 0, 3.2, .09)); g.add(board);
    const strikes = [0, 1, 2, 3].map(k => { const y = 2.75 - k * .35, w = [1.3, 1.6, 1.1, 1.45][k]; board.add(box(w, .1, .04, C.slate, 0, y, .09)); const s = dyn(box(w + .3, .07, .05, C.tomato, 0, y, .12)); s.rotation.z = .08; board.add(s); return s; });
    const a = put(g, figure({ top: C.tomato, pants: C.ink, style: 'bun', face: 1.45 }), -1.6, 0, .4), b = put(g, figure({ top: C.bone, pants: C.graphite, style: 'short', face: -1.45 }), 1.6, 0, .4);
    pose(b.armR, 1, 2.2); b.idle = [{ R: [1, 2.3, .2], hx: .12 }, { R: [1, 2.3, .2], hy: -.3 }, {}, { d: .04 }]; a.idle = [{}, { L: [.9, 1, .3], R: [.9, 1, .3], hx: .1 }, { hy: .3 }, { d: -.04 }];
    const got = dyn(box(.5, .5, .5, C.tomato, 1.6, 3.4, .4)); got.scale.setScalar(.001); g.add(got); g.add(box(1, .05, 1, C.stone, -1.6, .025, .4), box(1, .05, 1, C.stone, 1.6, .025, .4));
    return {
      act() {
        strikes.forEach((s, k) => gsap.fromTo(s.scale, { x: .001 }, { x: 1, duration: .3, delay: k * .12, ease: 'power2.out' }));
        for (let i = 0; i < 3; i++) { arm(a.armR, 2.3, .6, .22, i * .5); arm(a.armR, 1.4, 1.2, .22, i * .5 + .25); arm(a.armL, 1.6, 1.2, .22, i * .5 + .1); arm(a.armL, 2.2, .5, .22, i * .5 + .35); }
        arm(a.armR, 0, .15, .5, 1.6); arm(a.armL, 0, .15, .5, 1.6);
        gsap.timeline({ delay: 1.6 }).to(got.scale, { x: 1, y: 1, z: 1, duration: .35, ease: 'back.out(2.5)' }).to(got.rotation, { y: Math.PI / 2, duration: .6 }, '<').to(got.scale, { x: .001, y: .001, z: .001, duration: .3, delay: 1.2 });
      },
    };
  };

  /* ---------- Aptitude Rush: numbers falling like raindrops ---------- */
  SCENES.aptitude = g => {
    g.add(box(4.8, 5.6, .3, C.graphite, .2, 2.8, -2.6), box(4.4, 5.2, .06, C.ink, .2, 2.85, -2.43));
    g.add(box(4.6, .4, 1.1, C.ink, .2, .2, -1.5), box(4.4, .06, .9, C.tomato, .2, .43, -1.5));
    const N = 9, drops = Array.from({ length: N }, (_, k) => { const t = group(0, 0, -2.2, box(.82, .82, .2, k % 3 ? C.bone : C.stone, 0, 0, 0)), n = k % 4 + 1; for (let i = 0; i < n; i++) t.add(box(.13, .13, .06, k % 4 === 2 ? C.tomato : C.ink, (i % 2 - (n > 1 ? .5 : 0)) * .26, (Math.floor(i / 2) - (n > 2 ? .5 : 0)) * .26, .12)); g.add(t); return { t, lane: k % 4, off: k / N }; });
    const p = put(g, figure({ top: C.steel, pants: C.ink, style: 'long', face: Math.PI - .2 }), .9, 0, 1.3); g.add(box(1.4, 1.1, .7, C.stone, .9, .55, .2), box(1.2, .08, .5, C.ink, .9, 1.14, .2)); pose(p.armR, .85, .9); pose(p.armL, .85, .9);
    const st = { v: .09 }; let ph = 0;
    return {
      act() { gsap.timeline().to(st, { v: .3, duration: .5 }).to(st, { v: .09, duration: 2.4, delay: 1.2, ease: 'power2.inOut' }); },
      update(t, dt) {
        ph += (calm ? 0 : dt) * st.v;
        drops.forEach(d => { const u = (ph + d.off) % 1; d.t.position.set(-1.35 + d.lane * .95, 5.1 - u * 4.5, -2.2); d.t.scale.setScalar(u > .9 ? Math.max(.001, (1 - u) * 10) : Math.min(1, u * 14 + .001)); });
        if (!calm) { p.armL.j = Math.sin(t * 8) * .03; p.armR.j = Math.sin(t * 7 + 2) * .03; }
      },
    };
  };

  /* ---------- 2026 events, not in the 2027 list. Kept for later: quiz, chess, hunt ---------- */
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

  /* ---------- sponsors: three steps raised out of the floor tiles, one plaque per sponsor, raised as you scroll ---------- */
  {
    const n = 10, LIFT = [2.1, 2.1, 2.1, 1.2, 1.2, 1.2, .5, .5, .5, 0], row = r => (r - (n - 1) / 2) * P; // tile rows, back to front
    const BODY = { 1: C.tomato, 2: C.steel, 3: C.sage }, SIZE = { 1: [3.4, 2.3], 2: [1.36, 1.45], 3: [1.75, .95] }, AT = { 1: [row(1), LIFT[0]], 2: [row(4), LIFT[3]], 3: [row(7), LIFT[6]] };
    const MARK = [ // stand-in logos, raised from the face; s = size
      (s, c) => [cyl(s * .26, s * .26, .1, c, -s * .14, 0, 0, 14), box(s * .32, s * .48, .1, c, s * .2, 0, 0)],
      (s, c) => [cut('m1', [[-.5, -.42], [.5, -.42], [0, .46]].map(([x, y]) => [x * s, y * s]), .1, c)],
      (s, c) => [cyl(s * .45, s * .45, .1, c, 0, 0, 0, 18), cyl(s * .2, s * .2, .12, C.bone, 0, 0, 0, 14)],
      (s, c) => [box(s * .8, s * .17, .1, c, 0, s * .3, 0), box(s * .55, s * .17, .1, c, -s * .125, 0, 0), box(s * .3, s * .17, .1, c, -s * .25, -s * .3, 0)],
      (s, c) => [box(s * .36, s * .36, .1, c, -s * .22, -s * .22, 0), box(s * .36, s * .36, .1, c, s * .22, s * .22, 0), cyl(s * .17, s * .17, .1, c, s * .22, -s * .22, 0, 12)],
      (s, c) => { const d = box(s * .62, s * .62, .1, c); d.rotation.z = Math.PI / 4; return [d]; },
      (s, c) => [box(s * .78, s * .78, .1, c, 0, 0, 0, .9)],
      (s, c) => [cut('m7', [[-.42, -.45], [-.42, .45], [-.16, .45], [.18, -.02], [.18, .45], [.42, .45], [.42, -.45], [.16, -.45], [-.18, .02], [-.18, -.45]].map(([x, y]) => [x * s, y * s]), .1, c)],
    ];
    add('sponsors', 7, g => {
      const tiers = { 1: [], 2: [], 3: [] }; SPONSORS.forEach((s, i) => tiers[s.tier].push(i));
      const plaques = [];
      for (const t of [3, 2, 1]) tiers[t].forEach((i, k, all) => {
        const [w, h] = SIZE[t], [z, y] = AT[t], gap = t === 1 ? 0 : (6.6 - all.length * w) / (all.length - 1), x = all.length === 1 ? 0 : -3.3 + w / 2 + k * (w + gap);
        const q = group(x, y, z), lift = group(0, 0, 0); q.add(lift); g.add(q);
        lift.add(box(w + .14, .16, .78, C.graphite, 0, .08, 0), box(w, h, .36, BODY[t], 0, .16 + h / 2, -.06, t === 1 ? .9 : .94), box(w - (t === 1 ? .34 : .3), h - (t === 1 ? .4 : .34), .07, C.bone, 0, .16 + h / 2, .14));
        lift.add(box(w, .07, .4, t === 1 ? C.bone : C.graphite, 0, .19 + h, -.06)); // a lip along the top
        const ms = t === 1 ? 1.15 : t === 2 ? .62 : .5, face = .21, mark = group(0, .16 + h / 2, face, ...MARK[i % MARK.length](ms, t === 1 ? C.tomato : C.ink));
        mark.children.forEach(o => { if (o.geometry?.type === 'CylinderGeometry') o.rotation.x = Math.PI / 2; }); lift.add(mark);
        plaques.push(lift);
      });
      const st = { p: 1, act() { if (!calm) plaques.forEach((l, k) => gsap.timeline({ delay: k * .06 }).to(l.position, { y: .35, duration: .28, ease: 'power3.out' }).to(l.position, { y: 0, duration: .6, ease: 'power3.inOut' })); echo(g.position.x, g.position.z, 8, FLOOR + .03); } };
      let done = false;
      st.update = () => {
        const N = plaques.length, p = clamp(st.p, 0, 1);
        plaques.forEach((l, k) => { const v = clamp(p * N - k * .85, 0, 1), e = 1 - (1 - v) ** 3; l.scale.y = Math.max(.001, e); l.visible = v > .01; });
        if (p >= 1 && !done) { done = true; echo(g.position.x, g.position.z, 8, FLOOR + .03); } else if (p < .2) done = false;
      };
      return st;
    }, n, (u, w) => LIFT[w]);
  }

  /* ---------- finale: the transmitter ---------- */
  add('finale', 8, g => {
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
