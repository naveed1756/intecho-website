import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = {
  aub: '#3c315b', aubSoft: '#5b4d86', peri: '#ab9ff2', periDeep: '#8474dc', lav: '#e2dffe', lavMid: '#cbc4fb',
  corn: '#4a87f2', butter: '#fff3a0', butterDeep: '#ffdf6b', blush: '#ffdadc', blushDeep: '#ffa9b2',
  mint: '#2ec08b', white: '#fdfcfe', bone: '#f4f2f4', ash: '#dedbe6',
};

const geos = new Map(), mats = new Map();
const memo = (m, k, f) => (m.has(k) || m.set(k, f()), m.get(k));
export const mat = (c) => memo(mats, c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82 }));
export const lit = (c) => memo(mats, 'l' + c, () => new THREE.MeshBasicMaterial({ color: c }));

const mesh = (g, c, shadow = true) => {
  const m = new THREE.Mesh(g, typeof c === 'string' ? mat(c) : c);
  m.castShadow = shadow; m.receiveShadow = shadow;
  return m;
};
export const at = (o, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), o);
export const group = (...kids) => { const g = new THREE.Group(); kids.length && g.add(...kids); return g; };

export const box = (w, h, d, c, r = 0.12) => {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  return mesh(memo(geos, `b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 4, r)), c);
};
export const ball = (r, c) => mesh(memo(geos, `s${r}`, () => new THREE.SphereGeometry(r, 28, 20)), c);
// cylinder with blunt edges, origin at centre
export const rod = (r, h, c, b = 0.08, r2 = r) => {
  b = Math.min(b, r * 0.9, r2 * 0.9, h / 2);
  return mesh(memo(geos, `c${r},${h},${b},${r2}`, () => {
    const p = [new THREE.Vector2(0, -h / 2)];
    for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; p.push(new THREE.Vector2(r - b + Math.sin(a) * b, -h / 2 + b - Math.cos(a) * b)); }
    for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; p.push(new THREE.Vector2(r2 - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
    p.push(new THREE.Vector2(0, h / 2));
    return new THREE.LatheGeometry(p, r > 1.5 ? 96 : 36);
  }), c);
};
export const ring = (r, tube, c, arc = Math.PI * 2) => mesh(memo(geos, `t${r},${tube},${arc}`, () => new THREE.TorusGeometry(r, tube, 12, 36, arc)), c);
export const cone = (r, h, c) => rod(r, h, c, 0.06, 0.07);

const eye = (x) => {
  const g = at(group(), x, 0.56, 0.485);
  const w = ball(0.2, C.white); w.scale.set(0.95, 1.15, 0.28);
  const p = at(group(), 0, 0, 0.05);
  const b = ball(0.12, C.aub); b.scale.set(0.95, 1.15, 0.25);
  const s = at(ball(0.04, lit('#ffffff')), 0.035, 0.055, 0.03); s.scale.z = 0.4;
  p.add(b, s); g.add(w, p); g.userData.pupil = p;
  w.castShadow = b.castShadow = s.castShadow = false;
  return g;
};

const ACC = {
  antenna(h, c) { h.add(at(rod(0.035, 0.3, C.aub, 0.02), 0, 1.12, 0), at(ball(0.13, c || C.butterDeep), 0, 1.32, 0)); },
  headphones(h, c = C.aub) {
    h.add(at(ring(0.62, 0.065, c, Math.PI), 0, 0.5, 0), at(box(0.2, 0.46, 0.46, c, 0.1), -0.62, 0.48, 0), at(box(0.2, 0.46, 0.46, c, 0.1), 0.62, 0.48, 0));
  },
  cap(h, c = C.corn) { h.add(at(box(1.2, 0.34, 1.06, c, 0.16), 0, 1.0, -0.02), at(box(0.84, 0.1, 0.4, c, 0.05), 0, 0.96, 0.62)); },
  mortar(h, c = C.aub) {
    const b = at(box(1.35, 0.09, 1.35, c, 0.04), 0, 1.16, 0); b.rotation.y = Math.PI / 4;
    h.add(at(box(0.86, 0.22, 0.8, c, 0.1), 0, 1.04, 0), b, at(rod(0.03, 0.42, C.butterDeep, 0.02), 0.72, 0.98, 0.18), at(ball(0.08, C.butterDeep), 0.72, 0.76, 0.18));
  },
  wizard(h, c = C.aub) {
    const k = at(cone(0.5, 1.05, c), 0, 1.5, -0.04); k.rotation.x = -0.1;
    h.add(at(rod(0.78, 0.1, c, 0.05), 0, 1.01, 0), k, at(ring(0.46, 0.06, C.butterDeep), 0, 1.1, 0));
    h.children.at(-1).rotation.x = Math.PI / 2;
  },
  explorer(h, c = C.butterDeep) {
    h.add(at(rod(0.82, 0.1, c, 0.05), 0, 0.98, 0), at(rod(0.52, 0.4, c, 0.18, 0.46), 0, 1.16, 0), at(rod(0.535, 0.1, C.aub, 0.02), 0, 1.07, 0));
  },
  helmet(h, c = C.butterDeep) { h.add(at(rod(0.66, 0.42, c, 0.3, 0.5), 0, 1.02, -0.02), at(rod(0.72, 0.08, c, 0.04), 0, 0.86, 0.04), at(box(0.2, 0.46, 1.0, c, 0.09), 0, 1.06, -0.02)); },
  hair(h, c = C.aub) { h.add(at(box(1.2, 0.34, 1.06, c, 0.16), 0, 0.95, -0.02), at(box(1.2, 0.62, 0.32, c, 0.15), 0, 0.72, -0.42), at(box(0.42, 0.24, 0.2, c, 0.1), -0.26, 0.86, 0.48)); },
  bun(h, c = C.aub) { ACC.hair(h, c); h.add(at(ball(0.25, c), 0, 1.28, -0.12)); },
  tuft(h, c = C.aub) { [-0.2, 0.02, 0.22].forEach((x, i) => { const b = at(box(0.2, 0.34, 0.2, c, 0.09), x, 1.06, 0); b.rotation.z = -(i - 1) * 0.35; h.add(b); }); },
  glasses(h, c = C.aub) { h.add(at(ring(0.23, 0.035, c), -0.25, 0.56, 0.56), at(ring(0.23, 0.035, c), 0.25, 0.56, 0.56)); },
};

// Chunky cube buddy. Feet at y=0, faces +z. Turn by PI/4 to face the camera.
export function buddy({ c = C.peri, top = C.white, legs = C.aub, acc = ['antenna'], accColor } = {}) {
  const root = group(), body = group(); root.add(body);
  const torso = at(box(0.78, 0.62, 0.6, top, 0.22), 0, 0.66, 0);
  const head = at(group(), 0, 0.9, 0);
  head.add(at(box(1.16, 1, 0.98, c, 0.3), 0, 0.5, 0));
  const eL = eye(-0.25), eR = eye(0.25);
  const smile = at(ring(0.1, 0.028, C.aub, Math.PI), 0, 0.3, 0.485); smile.rotation.z = Math.PI; smile.castShadow = false;
  const ck = (x) => { const b = at(ball(0.1, C.blushDeep), x, 0.31, 0.46); b.scale.set(1, 0.7, 0.3); b.castShadow = false; return b; };
  head.add(eL, eR, smile, ck(-0.43), ck(0.43));
  acc.forEach((a) => ACC[a](head, accColor));
  const arm = (x) => at(group(at(box(0.23, 0.46, 0.25, top, 0.11), 0, -0.17, 0), at(box(0.25, 0.23, 0.27, c, 0.11), 0, -0.4, 0)), x, 0.86, 0);
  const leg = (x) => at(group(at(box(0.27, 0.36, 0.3, legs, 0.11), 0, -0.14, 0), at(box(0.3, 0.17, 0.42, legs, 0.08), 0, -0.33, 0.06)), x, 0.42, 0);
  const armL = arm(-0.47), armR = arm(0.47), legL = leg(-0.2), legR = leg(0.2);
  armL.rotation.z = -0.18; armR.rotation.z = 0.18;
  body.add(torso, head, armL, armR, legL, legR);
  return {
    root, body, torso, head, armL, armR, legL, legR, eyes: [eL, eR], seed: Math.random() * 5,
    sit() { legL.rotation.x = legR.rotation.x = -1.45; return this; },
    at(x, y, z, ry = 0) { root.position.set(x, y, z); root.rotation.y = ry; return this; },
    idle(t) {
      const s = this.seed, b = Math.sin(t * 2.2 + s);
      const blink = (t + s) % 3.6 < 0.13 ? 0.08 : 1;
      eL.scale.y = eR.scale.y = blink;
      torso.scale.y = 1 + b * 0.02; head.position.y = 0.9 + b * 0.015;
      head.rotation.z = Math.sin(t * 0.9 + s) * 0.035;
    },
    hop(v) { body.position.y = v; const q = v > 0.01 ? 1 + v * 0.08 : 1; body.scale.set(1 / q, q, 1 / q); },
    look(x, y) { [eL, eR].forEach((e) => e.userData.pupil.position.set(x * 0.07, y * 0.07, 0.05)); },
  };
}

export const slab = (w, d, c, h = 0.4) => at(box(w, h, d, c, 0.19), 0, -h / 2, 0);
export const bump = (k, d = 0.6, a = 0.6) => (k > 0 && k < d ? Math.sin((k / d) * Math.PI) * a : 0);
export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const mix = (a, b, t) => a + (b - a) * t;

export const plant = (pot = C.white, leaf = C.mint, s = 1) => {
  const g = group(at(rod(0.3, 0.5, pot, 0.08, 0.38), 0, 0.25, 0));
  [[0, 0, 0.95, 0], [0.22, 0.5, 0.75, 0.1], [-0.22, -0.5, 0.75, 0.05], [0.02, 0.1, 0.65, 0.28]].forEach(([x, r, h, z]) => {
    const l = at(box(0.26, h, 0.26, leaf, 0.13), x, 0.45 + h / 2, z); l.rotation.z = -r; g.add(l);
  });
  g.scale.setScalar(s); return g;
};
export const mug = (c = C.blushDeep) => { const h = at(ring(0.1, 0.035, c), 0.18, 0.17, 0); return group(at(rod(0.16, 0.32, c, 0.05), 0, 0.16, 0), h, at(rod(0.125, 0.02, C.aub, 0.01), 0, 0.318, 0)); };
export const chair = (c = C.periDeep) => group(at(box(1, 0.2, 0.95, c, 0.1), 0, 0.72, 0), at(box(1, 1, 0.2, c, 0.1), 0, 1.25, -0.5), at(rod(0.09, 0.6, C.aub, 0.03), 0, 0.35, 0), at(rod(0.42, 0.12, C.aub, 0.05), 0, 0.07, 0));
export const desk = (w, d, c = C.white, leg = C.lavMid) => {
  const g = group(at(box(w, 0.18, d, c, 0.09), 0, 1.16, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => g.add(at(box(0.18, 1.1, 0.18, leg, 0.08), x * (w / 2 - 0.2), 0.55, z * (d / 2 - 0.2))));
  return g;
};
