import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const C = {
  ink: '#1b2b26', graphite: '#35443f', tomato: '#ee4e2c', bone: '#f4f5f2', stone: '#d5dad6', slate: '#93a19b',
  steel: '#7396ab', ochre: '#d3a046', sage: '#7d9c88', wood: '#b88c62', sand: '#dccba4', moss: '#5d7f6c',
};
const SKIN = ['#8f5f43', '#b98258', '#6f4733', '#c99871'], HAIR = ['#1c1917', '#2b211c', '#191d20'];

/* Surface: flat facets with a faint square grain, like a tone printed at low resolution */
const BUILD = { // a scene with a build value U assembles piece by piece from the floor up: 0 is gone, 1 is complete
  pars: '\n#ifdef BUILD\nuniform float uB; attribute vec4 aB;\n#endif',
  main: `
        #ifdef BUILD
          float bk = clamp((uB * 1.5 - aB.w) / .5, 0., 1.) - 1.; transformed = aB.xyz + (transformed - aB.xyz) * (1. + 2.5 * bk * bk * bk + 1.5 * bk * bk);
        #endif`,
};
function grain(m) {
  m.onBeforeCompile = s => {
    if (m.userData.U) s.uniforms.uB = m.userData.U;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp; varying vec3 vGn; varying float vGs;' + BUILD.pars)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGp = position; vGn = normal; vGs = 0.;
        #ifdef USE_INSTANCING
          vGs = floor(instanceMatrix[3].x * 3.1) + floor(instanceMatrix[3].z * 7.7); vGp *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        #endif${BUILD.main}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp; varying vec3 vGn; varying float vGs;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 gq = floor((vGp - vGn * .02 + 7.013) / .105); float gh = fract(sin(dot(gq, vec3(12.9898, 78.233, 37.719)) + vGs) * 43758.5453);
        diffuseColor.rgb *= 1. + (gh - .5) * .062 + step(.93, gh) * .035;`);
  };
  return m;
}
const mats = new Map(), geos = new Map();
export const surface = (o = {}) => grain(new THREE.MeshStandardMaterial({ roughness: .78, metalness: 0, flatShading: true, ...o }));
export function mat(color) { if (!mats.has(color)) mats.set(color, surface({ color })); return mats.get(color); }
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
const toMat = c => (typeof c === 'string' ? mat(c) : c);
function place(m, x, y, z) { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }

/* a block with a fine machined edge; taper narrows the top */
export function boxGeo(w, h, d, taper = 1, r = .03) {
  return geo(`b${w},${h},${d},${taper},${r}`, () => {
    const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
    if (taper !== 1) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (taper - 1) * (p.getY(i) / h + .5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
    return g;
  });
}
export const box = (w, h, d, c, x = 0, y = 0, z = 0, taper = 1, r) => place(new THREE.Mesh(boxGeo(w, h, d, taper, r), toMat(c)), x, y, z);
export const cyl = (r1, r2, h, c, x = 0, y = 0, z = 0, seg = 10) => place(new THREE.Mesh(geo(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), toMat(c)), x, y, z);
export const rock = (r, c, x = 0, y = 0, z = 0, d = 0) => place(new THREE.Mesh(geo(`i${r},${d}`, () => new THREE.IcosahedronGeometry(r, d)), toMat(c)), x, y, z);
export function cut(id, pts, depth, c, x = 0, y = 0, z = 0) { // flat silhouette cut from a slab
  return place(new THREE.Mesh(geo(`e${id}`, () => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 1 }).translate(0, 0, -depth / 2)), toMat(c)), x, y, z);
}
export function group(x = 0, y = 0, z = 0, ...kids) { const g = new THREE.Group(); g.position.set(x, y, z); if (kids.length) g.add(...kids); return g; }

/* meshes that move on their own must not be merged */
export const dyn = m => { m.userData.dyn = true; return m; };
/* merge the still meshes inside every group into one vertex-coloured mesh, to keep draw calls low */
const baked = surface({ vertexColors: true });
export function bake(root, U) {
  const shared = new Set(mats.values()), groups = [], own = new Map(), p = new THREE.Vector3(), bb = new THREE.Box3();
  const buildable = m => { m.defines = { ...m.defines, BUILD: '' }; m.userData.U = U; return m; };
  const all = U ? buildable(surface({ vertexColors: true })) : baked;
  const depth = U && new THREE.MeshDepthMaterial();
  if (U) depth.onBeforeCompile = s => { s.uniforms.uB = U; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + BUILD.pars).replace('#include <begin_vertex>', '#include <begin_vertex>' + BUILD.main); };
  // every piece grows from the middle of its own base, later the higher it sits in the scene
  const tag = (geo, host) => {
    bb.setFromBufferAttribute(geo.attributes.position); const x = (bb.min.x + bb.max.x) / 2, y = bb.min.y, z = (bb.min.z + bb.max.z) / 2; p.set(x, y, z).applyMatrix4(host.matrixWorld);
    const h = Math.sin(p.x * 12.9 + p.z * 78.2) * 43758.5, w = Math.min(1, Math.max(0, p.y) / 6 * .8 + (h - Math.floor(h)) * .2), n = geo.attributes.position.count, d = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) d.set([x, y, z, w], i * 4); geo.setAttribute('aB', new THREE.BufferAttribute(d, 4)); return geo;
  };
  root.updateMatrixWorld(true); root.traverse(o => { if (o.isGroup) groups.push(o); });
  for (const g of groups) {
    const ms = g.children.filter(m => m.isMesh && !m.isInstancedMesh && !m.userData.dyn && shared.has(m.material));
    if (ms.length >= (U ? 1 : 2)) {
      const parts = ms.map(m => {
        m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix), n = q.attributes.position.count, c = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) m.material.color.toArray(c, i * 3);
        for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
        q.clearGroups(); q.setAttribute('color', new THREE.BufferAttribute(c, 3)); return U ? tag(q, g) : q;
      });
      const one = place(new THREE.Mesh(mergeGeometries(parts), all), 0, 0, 0); if (U) one.customDepthMaterial = depth;
      g.remove(...ms); g.add(one); parts.forEach(q => q.dispose());
    }
    if (U) for (const m of g.children) if (m.isMesh && m.material !== all) { // pieces that move on their own
      m.geometry = tag(m.geometry.clone(), m); m.customDepthMaterial = depth;
      if (shared.has(m.material)) { const c = m.material.color.getHexString(); if (!own.has(c)) own.set(c, buildable(surface({ color: '#' + c }))); m.material = own.get(c); } else if (!m.material.userData.U) buildable(m.material);
    }
  }
}

/* ---------- figures: tall, faceless, cut from tapered blocks. 3.7 units is about 1.75 m ---------- */
export const people = [];
let seed = 0;
export function figure({ top = C.stone, pants = C.ink, skin, hair, style, face = Math.PI / 4, seat = null, sleeves = true, bag = null, watch = true, fem = false } = {}) {
  const i = seed++; skin ??= SKIN[i % 4]; hair ??= HAIR[i % 3]; style ??= ['short', 'bun', 'long'][i % 3];
  const g = new THREE.Group(); g.rotation.y = face;
  const rig = group(0, seat === null ? 1.74 : seat + .17, 0); g.add(rig);
  const limb = (x, s) => {
    const knee = group(0, -.84, 0, box(.24, .78, .27, pants, 0, -.36, 0, 1.12), box(.26, .14, .52, C.bone, 0, -.82, .1));
    const hip = group(x, 0, 0, box(.31, .92, .34, pants, 0, -.41, 0, 1.1), knee);
    if (seat !== null) { hip.rotation.x = -Math.PI / 2; knee.rotation.x = Math.PI / 2 + s; }
    rig.add(hip); return { hip, knee };
  };
  const legL = limb(-.18, .12), legR = limb(.18, -.1);
  const tw = fem ? .54 : .62, body = group(0, 0, 0, box(fem ? .6 : .68, .3, .4, pants, 0, .06, 0), box(tw, 1.14, fem ? .34 : .38, top, 0, .72, 0, 1.28), box(.2, .22, .22, skin, 0, 1.37, 0)); rig.add(body);
  if (bag) body.add(box(.66, .84, .3, bag, 0, .78, -.4, .9));
  const arm = s => {
    const el = group(0, -.6, 0, box(.17, .6, .2, sleeves ? top : skin, 0, -.27, 0, 1.12), box(.14, .2, .17, skin, 0, -.65, 0));
    const sh = group(s * (fem ? .42 : .47), 1.18, 0, box(.21, .72, .25, top, 0, -.27, 0, 1.1), el); body.add(sh); return { sh, el, s, p: { sh: 0, el: .15 }, j: 0 };
  };
  const armL = arm(-1), armR = arm(1);
  const head = group(0, 1.46, 0, box(.47, .6, .52, skin, 0, .3, 0, 1.08), box(.55, .2, .6, hair, 0, .57, -.02, .9), box(.55, .42, .16, hair, 0, .4, -.24)); head.scale.setScalar(.84); body.add(head);
  if (style === 'bun') head.add(box(.26, .26, .26, hair, 0, .62, -.4));
  if (fem) head.add( // long hair down past the shoulders, framing the face, a plait over one shoulder and a fringe
    box(.6, 1.15, .2, hair, 0, -.02, -.27, .92), box(.11, 1.0, .3, hair, -.29, .05, -.06), box(.11, 1.0, .3, hair, .29, .05, -.06),
    box(.16, .5, .16, hair, .24, -.38, .2, .8), box(.13, .38, .13, hair, .24, -.8, .22, .8), box(.1, .08, .1, C.tomato, .24, -1.02, .22),
    box(.5, .12, .08, hair, -.04, .52, .27));
  else if (style === 'long') head.add(box(.58, .74, .2, hair, 0, .18, -.27, .92), box(.1, .5, .34, hair, -.28, .3, -.12), box(.1, .5, .34, hair, .28, .3, -.12));
  const P = { g, rig, body, head, armL, armR, legL, legR, watch, ph: i * 1.7, look: 0, sit: seat !== null, hx: 0, idle: [{}, { hy: .35, d: .05 }, {}, { hy: -.3, d: -.05 }], hold: 4 + i % 3 };
  people.push(P); return P;
}
/* set an arm: shoulder forward, elbow bend */
export const pose = (a, sh, el) => { a.p.sh = sh; a.p.el = el; };
/* Idle: each figure drifts between a few key poses, slowly. A key pose may hold
   L / R = [shoulder, elbow, forearm in, arm out], hx / hy = head tilt / turn, d = weight shift, lean */
const MOVE = 2.8, soft = k => k * k * k * (k * (k * 6 - 15) + 10), mix = (a, b, k) => a + (b - a) * k;
export function idle(P, t) {
  const n = P.idle.length, step = P.hold + MOVE, c = t / step + P.ph, i = Math.floor(c), k = soft(Math.max(0, ((c - i) * step - P.hold) / MOVE)), a = P.idle[i % n], b = P.idle[(i + 1) % n], v = q => mix(a[q] || 0, b[q] || 0, k);
  const br = Math.sin(t * 1.3 + P.ph * 3), d = P.sit ? 0 : v('d');
  for (const [q, A] of [['L', P.armL], ['R', P.armR]]) {
    const base = [A.p.sh, A.p.el, 0, .07], u = a[q] || base, w = b[q] || base, g = m => mix(u[m] ?? base[m], w[m] ?? base[m], k);
    A.sh.rotation.set(-g(0) + br * .012, 0, A.s * g(3)); A.el.rotation.set(-g(1) + br * .015 + A.j, 0, -A.s * g(2));
  }
  P.body.rotation.set(v('lean') + br * .008, 0, -d * .35); P.body.scale.y = 1 + br * .004;
  P.head.rotation.set(P.hx + v('hx'), P.look + v('hy'), d * .3);
  if (!P.sit) { P.rig.position.x = d; P.legL.hip.rotation.z = P.legR.hip.rotation.z = -d / 1.74; }
}

/* ---------- block lettering ---------- */
const GLYPH = {
  I: ['1', '1', '1', '1', '1'], N: ['10001', '11001', '10101', '10011', '10001'], T: ['111', '010', '010', '010', '010'],
  E: ['111', '100', '110', '100', '111'], C: ['111', '100', '100', '100', '111'], H: ['101', '101', '111', '101', '101'],
  O: ['111', '101', '101', '101', '111'], 2: ['111', '001', '111', '100', '111'], 7: ['111', '001', '001', '001', '001'],
  '?': ['111', '001', '011', '000', '010'], '<': ['001', '010', '100', '010', '001'], '>': ['100', '010', '001', '010', '100'], '/': ['001', '001', '010', '100', '100'],
};
export function glyphCells(text, gap = 1) {
  const out = []; let x = 0;
  for (const ch of text) {
    const g = GLYPH[ch];
    g.forEach((row, r) => [...row].forEach((v, c) => v === '1' && out.push({ x: x + c, y: 4 - r, ch })));
    x += g[0].length + gap;
  }
  return { cells: out, width: x - gap };
}
export function glyph(text, u, d, c, gap = 1) { // standing block text, centred, base at y = 0
  const { cells, width } = glyphCells(text, gap), g = group();
  for (const q of cells) g.add(box(u * .98, u * .98, d, typeof c === 'function' ? c(q) : c, (q.x - (width - 1) / 2) * u, (q.y + .5) * u, 0));
  return g;
}

/* ---------- one object per event, reused by the index and the pass tray. Base at y = 0, about 2 units tall ---------- */
export const PIECES = {
  pawn: (c, s = 1) => [cyl(.5 * s, .56 * s, .24 * s, c, 0, .12 * s, 0, 8), cyl(.2 * s, .4 * s, .8 * s, c, 0, .64 * s, 0, 8), cyl(.34 * s, .3 * s, .12 * s, c, 0, 1.08 * s, 0, 8), rock(.35 * s, c, 0, 1.42 * s, 0, 1)],
  rook: (c, s = 1) => [cyl(.56 * s, .62 * s, .26 * s, c, 0, .13 * s, 0, 8), cyl(.36 * s, .48 * s, 1.1 * s, c, 0, .8 * s, 0, 8), cyl(.54 * s, .42 * s, .3 * s, c, 0, 1.5 * s, 0, 8), ...[0, 1, 2, 3].map(k => box(.26 * s, .26 * s, .26 * s, c, Math.cos(k * 1.571 + .39) * .36 * s, 1.76 * s, Math.sin(k * 1.571 + .39) * .36 * s))],
  king: (c, s = 1) => [cyl(.6 * s, .68 * s, .28 * s, c, 0, .14 * s, 0, 8), cyl(.28 * s, .5 * s, 1.5 * s, c, 0, 1.02 * s, 0, 8), cyl(.5 * s, .3 * s, .5 * s, c, 0, 2 * s, 0, 8), box(.14 * s, .56 * s, .14 * s, c, 0, 2.5 * s, 0), box(.4 * s, .14 * s, .14 * s, c, 0, 2.54 * s, 0)],
  knight: (c, s = 1) => {
    const k = cut('knight', [[-.42, 0], [.44, 0], [.4, .3], [.2, .62], [.22, .86], [.5, .74], [.66, .86], [.62, 1.08], [.3, 1.46], [.16, 1.5], [.08, 1.74], [-.06, 1.5], [-.34, 1.2], [-.5, .7]], .5, c, 0, .24 * s, 0); k.scale.setScalar(s);
    return [cyl(.58 * s, .64 * s, .26 * s, c, 0, .13 * s, 0, 8), k];
  },
};
export function card(c, n = 1, w = 1.3) { // lies flat, face up
  const h = w * 1.5, q = group(0, 0, 0, box(w, .06, h, C.bone), box(w * .86, .07, h * .9, c, 0, .004, 0)), d = box(w * .46, .08, w * .46, C.bone, 0, .006, 0); d.rotation.y = Math.PI / 4; q.add(d);
  for (let k = 0; k < n; k++) q.add(box(w * .1, .09, w * .1, c, (k - (n - 1) / 2) * w * .16, .01, 0));
  return q;
}
const TOKENS = {
  prompt: g => { const s = (c, l, x, z) => { const q = group(x, 0, z, box(1.9, 1.3, .34, c, 0, 1.15, 0), box(.34, .5, .3, c, -.6, .32, 0)); [1.2, .8, 1].forEach((w, k) => q.add(box(w, .12, .06, l, (w - 1.3) / 2, 1.5 - k * .3, .19))); return q; }; g.add(s(C.ink, C.slate, .25, -.45), s(C.tomato, C.bone, -.3, .35)); g.children[0].position.y = .45; },
  code: g => g.add(cut('lt', [[0, .9], [.66, 1.8], [1.02, 1.54], [.5, .9], [1.02, .26], [.66, 0]], .42, C.ink, -1.55, 0, 0), cut('sl', [[-.4, 0], [.02, 0], [.4, 1.8], [-.02, 1.8]], .42, C.tomato), cut('gt', [[0, .9], [-.66, 1.8], [-1.02, 1.54], [-.5, .9], [-1.02, .26], [-.66, 0]], .42, C.ink, 1.55, 0, 0)),
  quiz: g => g.add(box(1.9, .7, 1.9, C.ink, 0, .35, 0, .94), cyl(.72, .78, .2, C.bone, 0, .8, 0, 12), cyl(.5, .58, .42, C.tomato, 0, 1.06, 0, 12)),
  guess: g => [[-1.05, C.bone], [-.35, C.bone], [.35, C.tomato], [1.05, C.bone]].forEach(([x, c], k) => { const y = k === 2 ? .62 : 0; g.add(box(.64, .9, .3, c, x, .45 + y, 0), box(.34, .08, .04, k === 2 ? C.bone : C.ink, x, .2 + y, .16)); if (k !== 2) g.add(box(.3, .3, .04, C.ink, x, .56, .16)); else g.add(box(.64, .56, .3, C.ink, x, .28, 0)); }),
  paper: g => { [0, 1, 2, 3].forEach(k => { const s = box(1.7, .09, 2.2, k % 2 ? C.stone : C.bone, k * .04, .05 + k * .1, 0); s.rotation.y = .22 - k * .09; g.add(s); }); [.5, .95, .7, 1.4].forEach((h, k) => g.add(box(.24, h, .24, k === 3 ? C.tomato : C.ink, -.5 + k * .36, .4 + h / 2, -.3))); },
  chess: g => g.add(...PIECES.knight(C.ink, 1.15)),
  uno: g => [C.steel, C.ochre, C.sage, C.tomato].forEach((c, k) => { const q = card(c, k + 1, 1.15); q.rotation.x = Math.PI / 2; q.position.y = 1.1; const h = group(0, 0, k * .13 - .2, q); h.rotation.z = (1.5 - k) * .28; g.add(h); }),
  hunt: g => { for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const r = Math.hypot(x, z), h = .25 + Math.max(0, Math.round((2.6 - r) * 1.6)) * .22; g.add(box(.44, h, .44, h > .9 ? C.sand : h > .5 ? C.sage : C.moss, x * .45, h / 2, z * .45)); } g.add(box(.07, 1.1, .07, C.ink, 0, 1.6, 0), box(.6, .38, .05, C.tomato, .33, 1.95, 0)); },
  twin: g => { const l = (c, s) => { const q = group(0, 0, 0, box(.56, 1.9, .8, c, -.62, .95, 0), box(.66, .56, .8, c, 0, .28, 0)); q.rotation.z = s > 0 ? 0 : Math.PI; q.position.y = s > 0 ? 0 : 1.96; return q; }; g.add(l(C.ink, 1), l(C.tomato, -1)); },
  tender: g => { g.add(box(1.4, .3, 1, C.ink, 0, .15, 0)); const h = group(0, .9, 0, box(.18, 1.2, .18, C.wood, 0, 0, 0), cyl(.3, .3, 1, C.tomato, 0, .65, 0, 8)); h.children[1].rotation.z = Math.PI / 2; h.rotation.z = -.6; g.add(h); },
  volt: g => g.add(box(2, .25, 1.6, C.moss, 0, .12, 0), box(1.6, .05, .1, C.sand, 0, .27, -.5), cyl(.3, .36, .3, C.graphite, .5, .4, .2, 8), cyl(.32, .24, .6, C.ochre, .5, .85, .2, 10), cyl(.3, .3, .1, C.tomato, -.5, .3, .2, 12), cyl(.3, .3, .1, C.bone, -.5, .41, .2, 12), cyl(.3, .3, .1, C.tomato, -.5, .52, .2, 12)),
  law: g => g.add(box(.6, .6, .6, C.tomato, -.6, 1.4, 0), box(1.1, 1.1, 1.1, C.steel, .5, .55, 0), box(2.4, .06, 1.4, C.stone, 0, .03, 0)),
  imposter: g => [0, 1, 2, 3, 4].forEach(k => { const a = k / 5 * Math.PI * 2; g.add(box(.42, k === 2 ? 1.5 : 1.1, .42, k === 2 ? C.tomato : C.bone, Math.cos(a), k === 2 ? .75 : .55, Math.sin(a))); }),
  bluff: g => [[-.7, C.bone, .3], [0, C.tomato, 0], [.7, C.bone, -.3]].forEach(([x, c, r]) => { const q = box(.6, 1.3, .08, c, x, .75, 0); q.rotation.y = r; g.add(q); }),
  aptitude: g => [[-.6, 1.5], [0, .8], [.6, 1.9]].forEach(([x, y], k) => g.add(box(.5, .5, .5, k === 1 ? C.tomato : C.bone, x, y, 0), box(1.9, .2, .6, C.ink, 0, .1, 0))),
  quizzard: g => g.add(box(1.7, .3, 1, C.ink, 0, .15, 0), cut('bolt', [[.1, 0], [.62, 1.02], [.14, 1.02], [.42, 1.9], [-.3, 1.9], [-.56, .78], [-.06, .78]], .42, C.tomato, 0, .3, 0)),
};
export const token = id => { const g = group(); TOKENS[id](g); return g; };
