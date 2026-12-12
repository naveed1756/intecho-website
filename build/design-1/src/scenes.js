import * as THREE from 'three';
import { C, at, group, box, ball, rod, ring, cone, lit, mat, buddy, slab, bump, ease, mix, plant, mug, chair, desk } from './kit.js';

const Q = Math.PI / 4, TAU = Math.PI * 2;
// place by screen axes: s = right, d = towards the viewer
const put = (o, s, d, y = 0, ry = 0) => { const r = o.root || o; r.position.set((s + d) * Math.SQRT1_2, y, (d - s) * Math.SQRT1_2); r.rotation.y = ry; return o; };
const pose = (a, x, z) => { a.rotation.x = x; if (z !== undefined) a.rotation.z = z; };
const alt = (t, n) => Math.floor(t) % n;

const scope = () => {
  const g = group(at(box(1.7, 1.3, 0.8, C.white, 0.2), 0, 0.65, 0), at(box(1.05, 0.9, 0.1, C.aub, 0.05), -0.2, 0.7, 0.39));
  const dots = [];
  for (let i = 0; i < 9; i++) { const b = at(ball(0.045, lit(C.butterDeep)), -0.6 + i * 0.1, 0.7, 0.46); b.castShadow = false; dots.push(b); g.add(b); }
  [0.95, 0.65, 0.35].forEach((y, i) => { const k = at(rod(0.09, 0.1, [C.blushDeep, C.peri, C.mint][i], 0.03), 0.58, y, 0.42); k.rotation.x = Math.PI / 2; g.add(k); });
  g.userData.tick = (t, a = 1) => dots.forEach((b, i) => { b.position.y = 0.7 + Math.sin(i * 0.85 - t * 5) * 0.24 * a; });
  return g;
};
const laptop = (c = C.ash) => {
  const lid = at(group(at(box(0.95, 0.62, 0.07, c, 0.035), 0, 0.31, 0)), 0, 0.04, 0.3); lid.rotation.x = 0.35;
  return group(at(box(0.95, 0.07, 0.62, c, 0.035), 0, 0.035, 0), lid);
};

export function hero(w, st) {
  w.add(at(rod(3.5, 0.12, C.lavMid, 0.06), 0, -0.34, 0));
  // the maker
  const me = put(buddy({ c: C.peri, top: C.butterDeep, acc: ['antenna'] }).sit(), -0.2, -0.5, 0.1, Q * 0.9);
  const table = put(desk(4.3, 1.5), 0.35, 1.0, -0.3, Q * 0.9);
  w.add(me.root, put(chair(C.periDeep), -0.2, -0.5, -0.3, Q * 0.9), table);
  const top = at(group(), 0, 1.25, 0); table.add(top);
  // a mini buddy on a turntable, assembled part by part
  const mini = buddy({ c: C.blushDeep, top: C.white, acc: ['tuft'] }); mini.root.scale.setScalar(0.42); mini.root.position.y = 0.12;
  const tt = at(group(at(rod(0.46, 0.12, C.corn, 0.05), 0, 0.06, 0), mini.root), 0.2, 0, 0.1); top.add(tt);
  const parts = [mini.legL, mini.legR, mini.torso, mini.armL, mini.armR, mini.head], home = parts.map((p) => p.position.y);
  // lamp
  const sh = cone(0.42, 0.46, C.corn); sh.rotation.x = -0.45;
  const bulb = at(ball(0.15, lit('#fff7c9')), 0, -0.1, 0.12);
  const lamp = at(group(at(rod(0.26, 0.1, C.corn, 0.04), 0, 0.05, 0), at(rod(0.045, 0.95, C.aub, 0.02), 0, 0.5, 0), at(group(sh, bulb), 0, 1.02, 0.1)), -1.6, 0, -0.2);
  lamp.userData.tag = 'lamp'; top.add(lamp);
  const glow = new THREE.PointLight('#ffe9a0', 0, 14, 1.4); glow.position.set(-0.8, 1.7, 1.2); top.add(glow);
  top.add(at(mug(), 1.75, 0, 0.35));
  [[C.blushDeep, 0.95, 0], [C.butterDeep, 1.15, 0.35], [C.mint, 1.0, 0.62]].forEach(([c, x, z], i) => { const b = at(box(0.24, 0.24, 0.24, c, 0.08), x, 0.12, z - 0.15); b.rotation.y = i; top.add(b); });
  // code wall
  const wall = put(group(at(box(4.6, 2.5, 0.26, C.aub, 0.13), 0, 1.95, 0), at(box(0.22, 1, 0.22, C.lavMid, 0.1), -1.6, 0.5, -0.05), at(box(0.22, 1, 0.22, C.lavMid, 0.1), 1.6, 0.5, -0.05)), 0.2, -2.7, -0.3, Q * 0.9);
  const lines = [], pal = [C.peri, C.butterDeep, C.blushDeep, C.mint, C.lav, C.corn];
  for (let r = 0; r < 6; r++) {
    let x = -1.95 + [0, 0.35, 0.7, 0.7, 0.35, 0][r];
    for (let i = 0; i < 2 + (r % 2); i++) {
      const l = 0.45 + ((r * 7 + i * 5) % 5) * 0.15, b = at(box(l, 0.17, 0.08, pal[(r * 2 + i) % 6], 0.04), x, 2.85 - r * 0.36, 0.15);
      b.castShadow = false; lines.push({ b, x, l, n: lines.length }); wall.add(b); x += l + 0.14;
    }
  }
  w.add(wall);
  // left: scope bench and tester
  const sc = at(scope(), 0, 0.9, 0);
  w.add(put(group(at(box(2.2, 0.9, 1.3, C.periDeep, 0.2), 0, 0.45, 0), sc), -5.1, 0.4, -0.3, Q * 1.2));
  const tester = put(buddy({ c: C.butterDeep, top: C.corn, acc: ['hair', 'glasses'] }), -3.35, 1.5, -0.3, -0.25);
  w.add(tester.root, put(plant(C.blushDeep, C.mint, 1.5), -7.1, -0.6, -0.3), put(plant(C.white, C.mint, 0.9), 7.5, 0.9, -0.3));
  // right: cube tower and the one stacking it
  const tower = put(group(), 5.4, 0.1, -0.3, 0.3);
  const cubes = [C.blushDeep, C.white, C.periDeep, C.butterDeep].map((c, i) => { const b = at(box(0.95, 0.95, 0.95, c, 0.2), 0, 0.48 + i * 0.95, 0); b.rotation.y = i * 0.22; tower.add(b); return b; });
  const stacker = put(buddy({ c: C.blushDeep, top: C.mint, acc: ['cap'] }), 3.75, 1.4, -0.3, 1.1);
  stacker.body.add(at(box(0.55, 0.55, 0.55, C.corn, 0.14), 0, 1.05, 0.72)); w.add(tower, stacker.root);
  pose(stacker.armL, -1.25, 0.12); pose(stacker.armR, -1.25, -0.12);
  const strays = [[-6.6, 2.4, C.white], [6.6, 2.3, C.butterDeep], [2.9, 3.1, C.peri], [-2.4, 3.3, C.blushDeep], [-8.6, 1, C.periDeep], [8.8, 0.4, C.blushDeep]].map(([s, d, c], i) => { const b = put(box(0.5, 0.5, 0.5, c, 0.13), s, d, -0.15, i * 0.7); w.add(b); return b; });
  st.night = 0; st.nightTo = 0;
  return {
    click(tag, s) { if (tag === 'lamp') { s.canvas.dispatchEvent(new CustomEvent('lamp', { bubbles: true })); return true; } },
    update(t, s, dt) {
      s.night = dt ? mix(s.night, s.nightTo, 1 - Math.exp(-dt * 5)) : s.nightTo;
      s.hemi.intensity = mix(2.35, 1.05, s.night); s.sun.intensity = mix(1.75, 0.55, s.night); glow.intensity = s.night * 26;
      bulb.scale.setScalar(1 + s.night * 0.25);
      [me, tester, stacker].forEach((b) => { b.idle(t); b.look(s.lx, s.ly); });
      const c = dt ? (t * 0.32) % 2.6 : 2; // assemble, admire, reset
      parts.forEach((p, i) => { const q = ease((c - i * 0.17) / 0.22), out = ease((c - 2.4) / 0.18); p.position.y = home[i] + (1 - q) * 2.2; p.scale.setScalar(Math.max(0.001, q * (1 - out))); });
      tt.rotation.y = dt ? t * 0.7 : 0.5;
      pose(me.armL, -1.2 + Math.sin(t * 5) * 0.12, 0.15); pose(me.armR, -1.2 + Math.cos(t * 5) * 0.12, -0.15);
      me.head.rotation.x = 0.12; me.hop(bump(s.k, 0.5, 0.25));
      const p = dt ? (t * 2.2) % (lines.length + 8) : 99;
      lines.forEach(({ b, x, l, n }) => { const q = Math.max(0.001, ease(p - n)); b.visible = q > 0.02; b.scale.x = q; b.position.x = x + (l * q) / 2; });
      sc.userData.tick(t, 1 - 0.5 * Math.abs(Math.sin(t * 0.5)));
      pose(tester.armR, -1.5 + Math.sin(t * 2) * 0.15, 0); tester.hop(bump(s.k - 0.12, 0.5, 0.6)); stacker.hop(bump(s.k - 0.24, 0.5, 0.6));
      stacker.head.rotation.x = -0.12 + Math.sin(t * 1.3) * 0.06;
      cubes.forEach((b, i) => { b.position.x = Math.sin(t * 1.4 + i * 0.5) * 0.03 * i; });
      strays.forEach((b, i) => { const k = bump(s.k - i * 0.05, 0.6, 0.9); b.position.y = -0.05 + k; b.rotation.x = k * 1.2; });
    },
  };
}

export function codeCraze(w) {
  w.add(slab(6.6, 4.6, C.lavMid));
  const b = buddy({ c: C.peri, top: C.corn, acc: ['tuft', 'headphones'] }).sit().at(0, 0.38, -0.75);
  w.add(b.root, at(chair(C.blushDeep), 0, 0, -0.75), at(desk(4, 1.4), 0, 0, 0.75), at(laptop(), 0, 1.25, 0.7));
  w.add(...[-1.6, -1.25, -1.45].map((x, i) => at(rod(0.12, 0.34, [C.mint, C.corn, C.blushDeep][i], 0.04), x, 1.42, 0.5 + i * 0.22)));
  w.add(at(mug(C.butterDeep), 1.5, 1.25, 0.8), at(plant(C.periDeep), 2.5, 0, -1.4), at(box(0.8, 1.5, 0.9, C.aub, 0.16), -2.5, 0.75, -1.2));
  const leds = [0, 1, 2, 3].map((i) => { const l = at(box(0.4, 0.09, 0.05, lit(i % 2 ? C.mint : C.butterDeep), 0.02), -2.5, 0.45 + i * 0.25, -0.74); w.add(l); return l; });
  const bits = Array.from({ length: 16 }, (_, i) => { const m = box(0.22 + (i % 3) * 0.16, 0.2, 0.2, [C.peri, C.butterDeep, C.blushDeep, C.mint, C.white, C.corn][i % 6], 0.07); w.add(m); return m; });
  let T = 0.4;
  return { update(t, s, dt) {
    T += dt * (0.25 + s.hot * 0.35 + (s.k < 1.4 ? 1.1 : 0));
    b.idle(t); b.look(s.lx, s.ly); b.head.rotation.x = 0.1 + Math.sin(t * 6) * 0.04;
    pose(b.armL, -1.05 + Math.sin(t * 14) * 0.1, 0.2); pose(b.armR, -1.05 + Math.sin(t * 14 + 2) * 0.1, -0.2);
    bits.forEach((m, i) => {
      const q = (T + i / 16) % 1, a = i * 2.4;
      m.position.set(-q * 1.5 + Math.cos(a) * (0.2 + q * 0.9), 1.6 + q * 2.6, 0.9 + q * 1.5 + Math.sin(a) * (0.2 + q * 0.6));
      m.scale.setScalar(Math.max(0.001, Math.sin(q * Math.PI))); m.rotation.y = a + q * 2;
    });
    leds.forEach((l, i) => { l.scale.x = 0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i)); });
  } };
}

export function promptClash(w) {
  w.add(slab(5, 5, C.butterDeep));
  const b = buddy({ c: C.blushDeep, top: C.aub, legs: C.periDeep, acc: ['bun'] }).at(-1.35, 0, 1.1, 0.95);
  w.add(b.root, at(group(at(rod(0.95, 0.5, C.white, 0.12), 0, 0.25, 0), at(rod(0.78, 0.1, C.peri, 0.04), 0, 0.53, 0)), 0.9, 0, -0.9));
  const hb = at(box(0.78, 0.78, 0.7, C.blushDeep, 0.2), 0, -0.05, 0); hb.rotation.z = Q;
  const heart = group(at(ball(0.42, C.blushDeep), -0.3, 0.2, 0), at(ball(0.42, C.blushDeep), 0.3, 0.2, 0), hb);
  const rocket = group(at(rod(0.36, 0.95, C.white, 0.25, 0.3), 0, 0, 0), at(cone(0.32, 0.5, C.corn), 0, 0.66, 0));
  [0, 1, 2].forEach((i) => { const f = group(at(box(0.12, 0.45, 0.4, C.corn, 0.06), 0, -0.4, 0.42)); f.rotation.y = (i * TAU) / 3; rocket.add(f); });
  const duck = group(at(box(0.95, 0.6, 0.7, C.butter, 0.26), 0, -0.2, 0), at(box(0.62, 0.6, 0.6, C.butter, 0.24), 0.3, 0.35, 0), at(box(0.3, 0.14, 0.32, C.corn, 0.06), 0.68, 0.28, 0), at(ball(0.07, C.aub), 0.46, 0.46, 0.29));
  const forms = [heart, rocket, duck]; forms.forEach((f) => w.add(at(f, 0.9, 1.65, -0.9)));
  // prompt bar: typed blocks and a cursor
  const bar = at(group(box(3.6, 0.62, 0.3, C.white, 0.15)), -0.5, 3.75, -0.5); bar.rotation.y = Q;
  const keys = Array.from({ length: 7 }, (_, i) => { const k = at(box([0.34, 0.22, 0.3][i % 3], 0.2, 0.08, C.aub, 0.04), -1.4 + i * 0.4, 0, 0.17); k.castShadow = false; bar.add(k); return k; });
  const cur = at(box(0.08, 0.36, 0.08, lit(C.corn), 0.03), 0, 0, 0.18); bar.add(cur); w.add(bar);
  let T = 4, was = 99;
  return { update(t, s, dt) {
    if (s.k < was && s.k < 0.1) T = Math.ceil(T / 3.2) * 3.2 - 0.25;
    was = s.k; T += dt * (1 + s.hot * 0.6);
    const c = T % 3.2, i = alt(T / 3.2, 3);
    forms.forEach((f, j) => {
      const v = j === i ? ease(c / 0.35) * (1 - ease((c - 2.95) / 0.25)) : 0;
      f.scale.setScalar(Math.max(0.001, v * (1 + bump(c, 0.6, 0.18)))); f.rotation.y = T * 0.9; f.position.y = 1.65 + Math.sin(t * 2) * 0.07;
    });
    const n = Math.min(7, Math.floor(((c + 0.3) / 3.2) * 12));
    keys.forEach((k, j) => { k.visible = j < n; }); cur.position.x = -1.55 + n * 0.4; cur.visible = t % 0.8 < 0.5;
    bar.position.y = 3.75 + Math.sin(t * 1.3) * 0.06;
    b.idle(t); b.look(s.lx, s.ly); pose(b.armR, -2.2 + Math.sin(t * 3) * 0.2, 0.2); pose(b.armL, -0.2); b.hop(bump(s.k));
  } };
}

export function quizArena(w) {
  w.add(slab(4.8, 4.8, C.peri));
  const btn = at(rod(0.38, 0.32, C.blushDeep, 0.15), 0, 1.36, 0);
  w.add(at(group(at(box(1.9, 1.1, 1.2, C.white, 0.18), 0, 0.55, 0), at(box(1.3, 0.5, 0.08, C.corn, 0.04), 0, 0.6, 0.6), at(rod(0.52, 0.14, C.aub, 0.05), 0, 1.16, 0), btn), 0.1, 0, 0.6));
  const b = buddy({ c: C.butterDeep, top: C.blushDeep, acc: ['glasses', 'hair'] }).at(0.1, 0.32, -0.65);
  w.add(at(box(1.4, 0.32, 1, C.periDeep, 0.12), 0.1, 0.16, -0.65), b.root);
  const bulbs = [-1.6, 1.6].map((x) => { const l = at(ball(0.3, C.butter), 0, 2, 0); w.add(at(group(at(rod(0.07, 1.8, C.aub, 0.03), 0, 0.9, 0), l), x, 0, -1.4)); return l; });
  const rays = Array.from({ length: 8 }, (_, i) => { const r = box(0.14, 0.14, 0.4, i % 2 ? C.white : C.butterDeep, 0.06); r.rotation.y = -(i / 8) * TAU + Math.PI / 2; w.add(r); return r; });
  return { update(t, s, dt) {
    const k = Math.min(s.k, dt ? t % 3.4 : 9), hit = bump(k, 0.35, 1);
    b.idle(t); b.look(s.lx, s.ly); pose(b.armR, -1.9 + hit * 0.9, -0.35); pose(b.armL, -0.7, -0.3); b.hop(bump(k - 0.15 < 0 ? 9 : k - 0.15, 0.5, 0.35));
    btn.position.y = 1.36 - hit * 0.15;
    bulbs.forEach((l, i) => { l.material = k < 1 && Math.floor(k * 10 + i) % 2 ? lit('#fff6bd') : mat(C.butter); });
    rays.forEach((r, i) => {
      const q = Math.min(1, k / 0.7), a = (i / 8) * TAU;
      r.position.set(0.1 + Math.cos(a) * (0.5 + q * 1.2), 1.6 + q * 0.5, 0.6 + Math.sin(a) * (0.5 + q * 1.2)); r.scale.setScalar(Math.max(0.001, Math.sin(q * Math.PI)));
    });
  } };
}

export function techGuess(w) {
  w.add(slab(4.8, 4.8, C.blushDeep));
  const pal = [C.mint, C.butterDeep, C.periDeep, C.mint, C.butterDeep], tiles = [], board = at(group(), 0.2, 0, -1.2);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
    const m = at(box(0.8, 0.8, 0.36, C.white, 0.15), (i - 1.5) * 0.9, 0.5 + (3 - r) * 0.88, 0);
    m.userData.c = r === 3 ? C.mint : pal[(r * 3 + i * (r + 1)) % 5]; tiles.push(m); board.add(m);
  }
  const b = buddy({ c: C.corn, top: C.butterDeep, acc: ['cap'], accColor: C.aub }).at(-1.4, 0, 1.4, 0.85); w.add(board, b.root);
  let T = 3.2;
  return { update(t, s, dt) {
    if (dt && s.k < dt * 1.5) T = 0;
    T += dt * (1 + s.hot * 0.7); const c = T % 7;
    tiles.forEach((m, i) => { const q = ease((c - Math.floor(i / 4) * 1.05 - (i % 4) * 0.16) / 0.45) * (1 - ease((c - 6.4) / 0.4)); m.rotation.x = q * Math.PI; m.material = mat(q > 0.5 ? m.userData.c : C.white); });
    b.idle(t); b.look(s.lx, s.ly); pose(b.armR, -2.5 + Math.sin(t * 2.4) * 0.12, -0.5); pose(b.armL, -0.1);
    b.hop(c > 4.3 && c < 5.5 ? Math.abs(Math.sin((c - 4.3) * 5.2)) * 0.4 : 0);
  } };
}

export function paper(w) {
  w.add(slab(4.8, 4.8, C.lavMid));
  const bd = at(group(at(box(3, 2.1, 0.2, C.white, 0.1), 0, 2.05, 0), at(box(0.16, 1.6, 0.16, C.aub, 0.07), -1, 0.8, -0.16), at(box(0.16, 1.6, 0.16, C.aub, 0.07), 1, 0.8, -0.16)), 0.2, 0, -1.3);
  const bars = [0.5, 0.95, 0.7, 1.35].map((h, i) => { const m = at(box(0.36, 1, 0.14, [C.peri, C.blushDeep, C.corn, C.mint][i], 0.06), -0.95 + i * 0.6, 1, 0.14); m.userData.h = h; m.castShadow = false; bd.add(m); return m; });
  const b = buddy({ c: C.peri, top: C.white, acc: ['mortar'] }).at(-1.45, 0, 1.3, 0.85); w.add(bd, b.root);
  b.armR.add(at(rod(0.035, 1, C.butterDeep, 0.02), 0, -0.8, 0.05));
  const sheets = [0, 1, 2, 3].map((i) => { const p = at(box(0.8, 0.07, 1.05, i % 2 ? C.butter : C.white, 0.03), 1.5, 0.05 + i * 0.08, 1.2); p.rotation.y = i * 0.2; w.add(p); return p; });
  return { update(t, s) {
    bars.forEach((m, i) => { const g = s.k < 1.6 ? ease((s.k - i * 0.14) / 0.6) : 1, h = m.userData.h * Math.max(0.04, g) * (1 + Math.sin(t * 1.8 + i) * 0.07); m.scale.y = h; m.position.y = 1.2 + h / 2; });
    b.idle(t); b.look(s.lx, s.ly); pose(b.armL, -0.5 + Math.sin(t * 2) * 0.2, -0.3); pose(b.armR, 2.7 + Math.sin(t * 1.5) * 0.12, 0.45); b.hop(bump(s.k, 0.5, 0.45));
    sheets.forEach((p, i) => { p.position.y = 0.05 + i * (0.08 + s.hot * 0.16); });
  } };
}

export function treasure(w) {
  w.add(at(rod(3.1, 0.44, C.corn, 0.18), 0, -0.22, 0), at(rod(2.45, 0.3, C.butter, 0.14, 2.2), 0, 0.1, 0));
  const palm = at(group(), -1.25, 0.2, -0.9), crown = at(group(), 0.45, 2.45, 0);
  for (let i = 0; i < 4; i++) palm.add(at(rod(0.2 - i * 0.015, 0.62, C.blushDeep, 0.08), i * i * 0.05, 0.3 + i * 0.55, 0));
  for (let i = 0; i < 6; i++) { const f = group(at(box(1.1, 0.14, 0.42, C.mint, 0.07), 0.55, 0, 0)); f.rotation.set(0, (i / 6) * TAU, -0.38, 'YXZ'); crown.add(f); }
  palm.add(crown);
  const lid = at(group(at(box(1.34, 0.34, 0.89, C.periDeep, 0.15), 0, 0.14, 0.44), at(box(0.22, 0.36, 0.91, C.butterDeep, 0.1), 0, 0.14, 0.44)), 0, 0.64, -0.44);
  const chest = at(group(at(box(1.3, 0.66, 0.85, C.periDeep, 0.12), 0, 0.33, 0), at(box(0.24, 0.3, 0.08, C.butterDeep, 0.04), 0, 0.56, 0.43), lid), 0.5, 0.25, -0.55);
  const loot = Array.from({ length: 7 }, (_, i) => { const m = box(0.22, 0.22, 0.22, [C.butterDeep, C.blushDeep, C.white][i % 3], 0.07); w.add(m); return m; });
  const x1 = at(box(0.8, 0.06, 0.18, C.blushDeep, 0.03), 1.3, 0.28, 0.95), x2 = x1.clone(); x1.rotation.y = Q; x2.rotation.y = -Q;
  const b = buddy({ c: C.blushDeep, top: C.mint, acc: ['explorer'] }).at(-0.6, 0.25, 1.0, 0.85); w.add(palm, chest, x1, x2, b.root);
  const lens = at(group(ring(0.2, 0.05, C.aub), at(rod(0.04, 0.3, C.aub, 0.02), 0, -0.33, 0)), 0, -0.5, 0.25); lens.rotation.x = 1.6; b.armR.add(lens);
  let o = 0.12;
  return { update(t, s, dt) {
    o = mix(o, s.hover || s.k < 2.2 ? 1 : 0.12, 1 - Math.exp(-dt * 7)); lid.rotation.x = -o * 1.7;
    loot.forEach((m, i) => { const a = t * 0.8 + i * 0.9; m.position.set(0.5 + Math.cos(a) * 0.65 * o, 0.65 + o * (0.7 + (i % 3) * 0.32 + Math.sin(t * 2 + i) * 0.08), -0.55 + Math.sin(a) * 0.45 * o); m.rotation.y = a; m.scale.setScalar(Math.max(0.001, (o - 0.1) * 1.1)); });
    crown.rotation.y = Math.sin(t * 0.8) * 0.12; b.idle(t); b.look(s.lx, s.ly); pose(b.armR, -1.3 + Math.sin(t * 1.6) * 0.2, -0.1); b.body.rotation.y = Math.sin(t * 0.7) * 0.3; b.hop(bump(s.k, 0.6, 0.7));
  } };
}

export function chess(w) {
  w.add(slab(5.6, 5.6, C.periDeep));
  for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) w.add(at(box(0.98, 0.14, 0.98, (x + z) % 2 ? C.lav : C.white, 0.06), x - 2, 0.05, z - 2));
  const pawn = (c) => group(at(rod(0.32, 0.22, c, 0.08), 0, 0.11, 0), at(rod(0.22, 0.45, c, 0.06, 0.13), 0, 0.4, 0), at(ball(0.21, c), 0, 0.72, 0));
  const rook = (c) => { const g = group(at(rod(0.36, 0.24, c, 0.08), 0, 0.12, 0), at(rod(0.26, 0.6, c, 0.06), 0, 0.5, 0), at(rod(0.34, 0.24, c, 0.06), 0, 0.88, 0)); for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + Q; g.add(at(box(0.18, 0.2, 0.18, c, 0.05), Math.cos(a) * 0.23, 1.07, Math.sin(a) * 0.23)); } return g; };
  const king = (c) => group(at(rod(0.4, 0.26, c, 0.09), 0, 0.13, 0), at(rod(0.28, 1, c, 0.08, 0.2), 0, 0.7, 0), at(rod(0.22, 0.3, c, 0.08, 0.32), 0, 1.3, 0), at(box(0.12, 0.42, 0.12, C.butterDeep, 0.05), 0, 1.66, 0), at(box(0.34, 0.12, 0.12, C.butterDeep, 0.05), 0, 1.7, 0));
  const knight = (c) => group(at(rod(0.36, 0.24, c, 0.08), 0, 0.12, 0), at(box(0.4, 0.75, 0.42, c, 0.15), 0, 0.55, -0.05), at(box(0.38, 0.4, 0.78, c, 0.15), 0, 0.92, 0.14), at(box(0.12, 0.24, 0.12, c, 0.05), -0.11, 1.2, -0.12), at(box(0.12, 0.24, 0.12, c, 0.05), 0.11, 1.2, -0.12), at(ball(0.05, C.aub), 0.19, 1, 0.22), at(ball(0.05, C.aub), -0.19, 1, 0.22));
  const P = (o, x, z) => (w.add(at(o, x, 0.12, z)), o);
  P(king(C.blushDeep), -2, -2); P(rook(C.blushDeep), 2, -2); P(pawn(C.blushDeep), -1, -1); P(pawn(C.blushDeep), 1, -2); P(pawn(C.aub), 0, 2); P(pawn(C.aub), -2, 1); P(rook(C.aub), -1, 2);
  const kn = P(knight(C.corn), 1, 1), path = [[1, 1], [2, -1], [0, 0], [1, 2], [2, 0], [0, 1], [1, -1], [-1, 0]]; // closed knight tour on empty squares
  const b = buddy({ c: C.butterDeep, top: C.aub, legs: C.aub, acc: ['tuft'] }); put(b, 4.5, 1.5, -0.4, -0.15); b.root.scale.setScalar(1.15); w.add(b.root);
  let T = 0.7, boost = 0;
  return { update(t, s, dt) {
    if (dt && s.k < dt * 1.5) boost = 1;
    T += dt * (0.55 + s.hot * 0.35 + boost * 2); if (T % 1 < 0.1) boost = 0;
    const i = alt(T, path.length), q = ease(((T % 1) - 0.45) / 0.5), [ax, az] = path[i], [bx, bz] = path[(i + 1) % path.length];
    kn.position.set(mix(ax, bx, q), 0.12 + Math.sin(q * Math.PI) * 1.1, mix(az, bz, q)); kn.rotation.y = mix(kn.rotation.y, Math.atan2(bx - ax, bz - az), 0.12);
    b.idle(t); b.look(s.lx, s.ly); pose(b.armL, -1.5 + Math.sin(t * 1.7) * 0.1, 0); b.head.rotation.z = 0.09; b.hop(bump(s.k, 0.5, 0.4));
  } };
}

export function cards(w) {
  w.add(slab(4.8, 4.8, C.blush));
  const pal = [C.corn, C.blushDeep, C.mint, C.butterDeep];
  const card = (c) => { const o = at(rod(0.2, 0.03, C.white, 0.01), 0, 0, 0.05); o.rotation.x = Math.PI / 2; o.scale.z = 1.4; o.castShadow = false; return group(box(0.7, 1.02, 0.07, C.white, 0.035), at(box(0.58, 0.9, 0.05, c, 0.025), 0, 0, 0.025), o); };
  const b = buddy({ c: C.mint, top: C.periDeep, acc: ['cap'], accColor: C.butterDeep }).at(-0.6, 0, -0.9, 0.5); w.add(b.root);
  const fan = at(group(), 0, 0.3, 0.85); fan.scale.setScalar(0.78); b.body.add(fan); pose(b.armL, -1.05, 0.35); pose(b.armR, -1.05, -0.35);
  pal.forEach((c, i) => { const h = group(at(card(c), 0, 0.55, i * 0.03)); h.rotation.z = -(i - 1.5) * 0.3; fan.add(h); });
  const pile = at(group(), 1, 0, 1.1); w.add(pile);
  for (let i = 0; i < 6; i++) { const k = card(pal[(i + 1) % 4]); k.rotation.set(-Math.PI / 2, 0, i * 0.5); k.position.y = 0.04 + i * 0.075; pile.add(k); }
  const fly = pal.map((c) => { const k = card(c); w.add(k); return k; });
  let T = 0.5;
  return { update(t, s, dt) {
    T += dt * (0.55 + s.hot * 0.5 + (s.k < 1 ? 1.6 : 0)); const i = alt(T, 4), q = ease(((T % 1) - 0.2) / 0.6), k = fly[i];
    fly.forEach((f, j) => { f.visible = j === i; });
    k.position.set(mix(0.1, 1, q), mix(0.6, 0.52, q) + Math.sin(q * Math.PI) * 0.8, mix(0.2, 1.1, q)); k.rotation.set(mix(-0.2, -Math.PI / 2, q), 0, q * TAU); k.scale.setScalar(Math.max(0.001, ease((T % 1) / 0.2)));
    b.idle(t); b.look(s.lx, s.ly); fan.rotation.z = Math.sin(t * 1.4) * 0.07; b.hop(bump(s.k, 0.5, 0.5));
  } };
}

export function twins(w) {
  w.add(slab(5, 4.6, C.butterDeep));
  const pair = [[C.blushDeep, -1.05], [C.corn, 1.05]].map(([top, s]) => { const b = put(buddy({ c: C.peri, top, acc: ['antenna'] }), s, 0.2, 0.3, Q); b.seed = 1; w.add(b.root, put(rod(0.78, 0.3, C.white, 0.12), s, 0.2, 0.15)); return b; });
  const link = put(box(1.1, 0.14, 0.2, C.aub, 0.06), 0, 0.2, 0.1, Q); w.add(link);
  let off = 1;
  return { update(t, s, dt) {
    off = mix(off, s.hover || s.k < 3 ? 0 : 1, 1 - Math.exp(-dt * 5)); // hover pulls the twins into sync
    pair.forEach((b, i) => {
      const T = t * 2.6 + i * off * 1.9, u = Math.sin(T); b.idle(t); b.look(s.lx, s.ly);
      pose(b.armL, 0, -0.5 - Math.max(0, u) * 1.9); pose(b.armR, 0, 0.5 + Math.max(0, mix(u, -u, off)) * 1.9);
      b.body.rotation.z = u * 0.09; b.hop(Math.max(0, Math.sin(T * 2)) * 0.22 + bump(s.k, 0.6, 0.7));
    });
    link.material = mat(off < 0.2 ? C.mint : C.aub);
  } };
}

export function quizzard(w) {
  w.add(slab(4.8, 4.8, C.lavMid));
  const b = buddy({ c: C.butterDeep, top: C.periDeep, acc: ['wizard'], accColor: C.periDeep }).at(0, 0.35, 0, Q); w.add(b.root, at(rod(1, 0.36, C.aub, 0.12), 0, 0.18, 0));
  b.armR.add(at(group(rod(0.04, 0.7, C.aub, 0.02), at(ball(0.12, lit(C.butter)), 0, -0.4, 0)), 0, -0.75, 0.05));
  const orb = Array.from({ length: 7 }, (_, i) => { const ink = i % 4 === 0 ? C.aub : C.white, g = group(box(0.55, 0.55, 0.55, [C.white, C.corn, C.blushDeep, C.mint][i % 4], 0.15), at(box(0.1, 0.22, 0.06, ink, 0.03), 0, 0.06, 0.27), at(box(0.1, 0.09, 0.06, ink, 0.03), 0, -0.13, 0.27)); w.add(g); return g; });
  let T = 0;
  return { update(t, s, dt) {
    T += dt * (0.5 + s.hot + (s.k < 1 ? 4 : 0));
    orb.forEach((g, i) => { const a = T + (i / 7) * TAU; g.position.set(Math.cos(a) * 1.85, 1.2 + Math.sin(a * 2 + t) * 0.35, Math.sin(a) * 1.85); g.rotation.y = Q + Math.sin(t + i) * 0.3; });
    b.idle(t); b.look(s.lx, s.ly); pose(b.armR, -2.6 + Math.sin(t * 2.5) * 0.25, 0.35); pose(b.armL, -0.6, -0.5); b.hop(0.08 + Math.sin(t * 1.8) * 0.06 + bump(s.k, 0.7, 0.8));
  } };
}

export function furnace(w) {
  w.add(slab(7.4, 4.8, C.lavMid));
  const drum = at(group(), 1.1, 1.5, 0.1), side = (m) => { m.rotation.z = Math.PI / 2; return m; };
  drum.add(side(rod(0.95, 3.4, C.white, 0.22)));
  [-1.1, 0, 1.1].forEach((x, i) => drum.add(side(at(rod(1.06, 0.34, i === 1 ? C.periDeep : C.corn, 0.1), x, 0, 0))));
  for (let i = 0; i < 6; i++) { const g = group(at(box(0.5, 0.16, 0.24, C.butterDeep, 0.06), 0, 1.08, 0)); g.rotation.x = (i / 6) * TAU; drum.add(g); }
  const mouth = side(at(rod(0.68, 0.1, lit('#ffcf7a'), 0.04), 2.83, 1.5, 0.1)); mouth.castShadow = false;
  w.add(drum, mouth, ...[-0.1, 2.3].map((x) => at(box(0.6, 0.7, 2, C.aub, 0.16), x, 0.35, 0.1)));
  const plc = at(group(at(box(1.9, 1.5, 0.6, C.aub, 0.15), 0, 0.95, 0)), -2.2, 0, -1.7); w.add(plc);
  const leds = [0, 1, 2, 3].map((i) => { const l = at(ball(0.065, lit(C.mint)), -0.63 + i * 0.42, 1.28, 0.42); plc.add(at(box(0.36, 1.1, 0.2, i ? C.white : C.corn, 0.07), -0.63 + i * 0.42, 0.95, 0.3), l); return l; });
  const b = buddy({ c: C.blushDeep, top: C.corn, acc: ['helmet'] }).at(-2.3, 0, 1.2, 0.85), pad = at(box(0.72, 0.5, 0.08, C.white, 0.04), 0, 0.95, 0.66); w.add(b.root);
  pad.rotation.x = -0.5; [C.peri, C.blushDeep, C.mint].forEach((c, i) => pad.add(at(box(0.5 - i * 0.1, 0.07, 0.04, c, 0.02), -i * 0.05, 0.12 - i * 0.13, 0.04))); b.body.add(pad); pose(b.armL, -1.2, 0.1); pose(b.armR, -1.2, -0.1);
  const puffs = [0, 1, 2].map(() => { const p = ball(0.26, C.white); w.add(p); return p; });
  let T = 0;
  return { update(t, s, dt) {
    T += dt * (0.5 + s.hot * 1.2 + (s.k < 1.5 ? 3 : 0) + (s.boost || 0)); drum.rotation.x = T;
    leds.forEach((l, i) => { l.material = Math.sin(T * 6 - i * 1.2) > 0 ? lit(C.mint) : mat(C.aubSoft); });
    puffs.forEach((p, i) => { const q = (T * 0.35 + i / 3) % 1; p.position.set(3.2 + q * 0.5, 1.7 + q * 1.9, 0.1); p.scale.setScalar(Math.max(0.001, Math.sin(q * Math.PI))); });
    b.idle(t); b.look(s.lx, s.ly); b.head.rotation.x = 0.08; b.hop(bump(s.k));
  } };
}

export function factory(w) {
  w.add(slab(7.4, 4.8, C.butter), at(box(7, 0.5, 1.3, C.aub, 0.2), 0, 0.55, 0.75));
  for (let i = 0; i < 4; i++) w.add(at(box(0.3, 0.5, 1, C.periDeep, 0.1), -2.7 + i * 1.8, 0.2, 0.75));
  const pal = [C.blushDeep, C.peri, C.mint, C.white], many = (n, f) => Array.from({ length: n }, (_, i) => { const m = f(i); w.add(m); return m; });
  const crates = many(5, (i) => box(0.72, 0.72, 0.72, pal[i % 4], 0.17)), ties = many(9, () => box(0.12, 0.05, 1.1, C.aubSoft, 0.02));
  const eyeL = at(ball(0.13, lit(C.mint)), 0.2, 2.35, 0.5);
  w.add(at(group(at(box(0.3, 2.4, 0.3, C.corn, 0.12), 0, 1.2, -0.95), at(box(0.3, 2.4, 0.3, C.corn, 0.12), 0, 1.2, 0.95), at(box(0.46, 0.46, 2.3, C.corn, 0.15), 0, 2.35, 0), eyeL), 1.7, 0, 0.75));
  const sh = at(group(), 0, 0.6, 0), el = at(group(), 0, 1.55, 0), arm = at(group(at(rod(0.62, 0.5, C.white, 0.14), 0, 0.25, 0), sh), -0.9, 0, -1.25); w.add(arm);
  sh.add(ball(0.38, C.corn), at(box(0.42, 1.6, 0.42, C.white, 0.17), 0, 0.8, 0), el);
  el.add(ball(0.32, C.corn), at(box(0.34, 1.35, 0.34, C.white, 0.14), 0, 0.65, 0), at(box(0.6, 0.18, 0.5, C.aub, 0.08), 0, 1.35, 0), at(box(0.12, 0.34, 0.4, C.aub, 0.05), -0.24, 1.55, 0), at(box(0.12, 0.34, 0.4, C.aub, 0.05), 0.24, 1.55, 0));
  const b = buddy({ c: C.peri, top: C.butterDeep, acc: ['helmet'], accColor: C.white }).at(2.7, 0, -1.2, 0.5); w.add(b.root);
  let T = 0;
  return { update(t, s, dt) {
    T += dt * (0.5 + s.hot * 0.6 + (s.k < 1.2 ? 2 : 0) + (s.boost || 0));
    crates.forEach((m, i) => { const x = ((T + i * 1.36) % 6.8) - 3.4; m.position.set(x, 1.15, 0.75); m.scale.setScalar(Math.max(0.001, ease((3.4 - Math.abs(x)) / 0.4))); });
    ties.forEach((r, i) => r.position.set(((T + i * 0.74) % 6.66) - 3.33, 0.8, 0.75));
    eyeL.material = lit(crates.some((m) => Math.abs(m.position.x - 1.7) < 0.45) ? C.butterDeep : C.mint);
    const a = T * 1.6; arm.rotation.y = Math.sin(a * 0.5) * 0.5; sh.rotation.x = 0.35 + Math.sin(a) * 0.18; el.rotation.x = 1.55 - Math.sin(a) * 0.2;
    b.idle(t); b.look(s.lx, s.ly); pose(b.armR, -2.4 + Math.sin(t * 4) * 0.3 * (0.3 + s.hot), 0.3); b.hop(bump(s.k));
  } };
}

const CREW = [
  [C.peri, C.butterDeep, ['antenna']], [C.butterDeep, C.corn, ['hair']], [C.blushDeep, C.white, ['cap']], [C.mint, C.periDeep, ['bun']], [C.peri, C.blushDeep, ['glasses', 'tuft']], [C.butterDeep, C.aub, ['mortar']],
  [C.blushDeep, C.mint, ['headphones']], [C.corn, C.butterDeep, ['tuft']], [C.mint, C.white, ['glasses', 'hair']], [C.peri, C.corn, ['explorer']], [C.butterDeep, C.blushDeep, ['bun']],
];
export const crewRows = () => (innerWidth < 700 ? [4, 4, 3] : [6, 5]);
export function crew(w, st) {
  st.focus = -1; const per = crewRows(), all = [];
  per.forEach((count, row) => {
    const R = per.length - 1 - row; // back row stands highest
    w.add(put(box(count * 1.75 + 0.7, 0.4 + R * 0.75, 1.5, [C.lavMid, C.peri, C.periDeep][row % 3], 0.2), 0, row * 1.5, -0.2 + R * 0.375, Q));
    for (let i = 0; i < count; i++) {
      const n = all.length, [c, top, acc] = CREW[n], b = put(buddy({ c, top, acc, legs: top === C.aub ? C.periDeep : C.aub }), (i - (count - 1) / 2) * 1.75, row * 1.5, R * 0.75, Q);
      b.root.userData.tag = { i: n }; b.lift = 0; b.seed = n * 0.7; w.add(b.root); all.push(b);
    }
  });
  return {
    click(tag, s) { if (tag?.i >= 0) { s.canvas.dispatchEvent(new CustomEvent('person', { detail: tag.i, bubbles: true })); return true; } },
    update(t, s, dt) {
      all.forEach((b, i) => {
        b.lift = mix(b.lift, +(s.focus === i), 1 - Math.exp(-dt * 9)); b.idle(t); b.look(s.lx, s.ly);
        const wave = s.k > i * 0.07 ? bump(s.k - i * 0.07, 0.5, 0.6) : 0;
        b.hop(b.lift * (0.25 + Math.abs(Math.sin(t * 6)) * 0.3) + wave);
        b.armR.rotation.z = 0.18 + Math.max(b.lift, wave) * (2.5 + Math.sin(t * 12) * 0.25); b.armL.rotation.z = -0.18 - wave * 2.4;
      });
    },
  };
}

const solo = (opt) => (w) => {
  const b = buddy(opt).at(0, 0, 0, Q); w.add(b.root);
  return { update(t, s) {
    const e = s.intro ?? 1; b.idle(t); b.look(s.lx, s.ly); b.hop(bump(s.k, 0.55, 0.5));
    b.armR.rotation.z = 0.2 + s.hot * 2.4 + bump(s.k, 0.9, 2.4) * (1 - s.hot) + Math.sin(t * 10) * 0.2 * s.hot;
    b.body.rotation.y = (1 - e) * 5; b.root.scale.setScalar(Math.max(0.001, e));
  } };
};
export const mascot = solo({ c: C.peri, top: C.periDeep });
export const waver = solo({ c: C.butterDeep, top: C.corn, legs: C.periDeep });
