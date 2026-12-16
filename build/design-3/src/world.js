import * as THREE from 'three';
import gsap from 'gsap';
import { C, box, boxGeo, group, figure, pose, idle, people, glyphCells, bake, surface } from './kit.js';
import { buildStations } from './stations.js';

const V3 = THREE.Vector3, clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const P = .74;          // pitch of the square grid everything sits on
export const BACK = 6.5 * P;   // each scene is centred this far behind its corner of the path
export const FLOOR = .4;       // top of a scene's floor
// hero, about, technical, non-technical, workshop, passes, team, finale (in grid cells)
export const PATH = [[-24, 0], [20, 0], [57, 0], [57, 30], [87, 30], [87, 60], [117, 60], [117, 90]].map(([x, z]) => new V3(x * P, 0, z * P));
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 220);
  const DIR = new V3(1, .82, 1).normalize();
  cam.position.copy(DIR).multiplyScalar(90); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const RIGHT = new V3().setFromMatrixColumn(cam.matrixWorld, 0), UP = new V3().setFromMatrixColumn(cam.matrixWorld, 1);

  scene.add(new THREE.HemisphereLight('#f7fbff', '#b9c4bf', 1.75));
  const sun = new THREE.DirectionalLight('#fff1df', 2.35);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 100 });
  scene.add(sun, sun.target);
  const SUNDIR = new V3(-.3, 1, .66).normalize();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.ShadowMaterial({ color: C.ink, opacity: .2 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(60, 0, 56); ground.receiveShadow = true; scene.add(ground);

  const hits = [], stations = {}, wpos = o => o.getWorldPosition(new V3());

  /* ---------- the signal: a path of square tiles that rise and take colour as it passes ---------- */
  const tiles = []; let total = 0; const starts = [0];
  for (let i = 0; i < PATH.length - 1; i++) {
    const a = PATH[i], b = PATH[i + 1], alongX = a.z === b.z, n = Math.round((alongX ? b.x - a.x : b.z - a.z) / P);
    for (let k = i ? 2 : 0; k < n + 2; k++) for (let c = -2; c <= 2; c++) {
      const id = tiles.length + 1, edge = Math.abs(c);
      if (edge === 2 ? rnd(id) > .1 : edge === 1 && rnd(id) > .66) continue;      // frayed edges
      if (k > n - 2 && k <= n + 1 && edge === 2) continue;
      const x = alongX ? a.x + k * P : a.x + c * P, z = alongX ? a.z + c * P : a.z + k * P;
      tiles.push({ x, z, s: total + k * P + edge * .35, j: (rnd(id * 3.3) - .5) * 2.4, tone: rnd(id * 7.1) });
    }
    total += n * P; starts.push(total);
  }
  const floors = {}; // scene floors share the same grid
  const addFloor = (id, i, n = 10) => {
    const cx = PATH[i].x - BACK, cz = PATH[i].z - BACK, f = { hit: -9, k: null }; floors[id] = f;
    for (let u = 0; u < n; u++) for (let w = 0; w < n; w++) {
      const x = cx + (u - (n - 1) / 2) * P, z = cz + (w - (n - 1) / 2) * P;
      tiles.push({ x, z, f, d: Math.hypot(x - PATH[i].x, z - PATH[i].z), tone: rnd(x * 3.7 + z * 9.1) });
    }
  };
  const tileMesh = new THREE.InstancedMesh(boxGeo(1, 1, 1, 1, .035).clone().translate(0, .5, 0), surface(), tiles.length);
  tileMesh.castShadow = tileMesh.receiveShadow = true; tileMesh.frustumCulled = false; scene.add(tileMesh);
  const K = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, new THREE.Color(v)])), accents = [K.ochre, K.steel, K.sage];

  /* ---------- square echoes ---------- */
  const rings = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(1.372, 1.414, 4, 1, Math.PI / 4), new THREE.MeshBasicMaterial({ color: C.tomato, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; scene.add(m); return m;
  });
  let ri = 0;
  const echo = (x, z, size = 5, y = .02) => {
    if (calm) return;
    for (let k = 0; k < 3; k++) {
      const m = rings[ri++ % 6]; m.position.set(x, y, z); gsap.killTweensOf([m.scale, m.material]);
      gsap.fromTo(m.scale, { x: .5, y: .5 }, { x: size, y: size, duration: 2, delay: k * .22, ease: 'expo.out' });
      gsap.fromTo(m.material, { opacity: .8 }, { opacity: 0, duration: 1.7, delay: k * .22, ease: 'power2.out' });
    }
  };

  /* ---------- hero: the wordmark as a wall of blocks ---------- */
  const U = .78, V = .7, WX = -17.7, WZ = -2.95, top = 5 * V, at = n => WX + n * U;
  const cells = [...glyphCells('INTECHO', 1.45).cells.map(c => ({ ...c, px: WX + c.x * U, py: (c.y + .5) * V, z0: WZ, s: 1 })),
    ...glyphCells('27').cells.map(c => ({ ...c, px: 2.6 + c.x * U * .8, py: (c.y + .5) * V * .8, z0: 4.6, s: .8 }))];
  const letters = new THREE.InstancedMesh(box(U * .985, V * .985, .7, C.tomato).geometry, surface(), cells.length);
  letters.castShadow = letters.receiveShadow = true; letters.frustumCulled = false; scene.add(letters);
  cells.forEach((c, i) => letters.setColorAt(i, c.s < 1 ? K.ink : K.tomato));
  const waves = [], wave = (x, y) => { if (!calm) waves.push({ x, y, t: 0 }); };
  const heroG = group(); scene.add(heroG);
  const put = (g, p, x, y, z) => { p.g.position.set(x, y, z); g.add(p.g); return p; };
  const scout = put(heroG, figure({ top: C.bone, style: 'short', face: .9 }), at(27.7), top, WZ);
  const lead = put(heroG, figure({ top: C.steel, style: 'long', face: Math.PI * .42, bag: C.ink }), PATH[0].x - 2.2, 0, 0);
  pose(scout.armR, .1, .2); pose(lead.armR, 1.2, .5);
  lead.idle = [{}, { R: [1.05, .85], hx: .14 }, { hy: .4, d: .05 }, { L: [.3, 1, .35], d: .03 }]; scout.idle = [{}, { R: [1.85, 1.85, .5], hy: .3 }, { R: [1.85, 1.85, .5], hy: -.35, d: .04 }, { d: -.05 }];
  heroG.add(box(.74, 1.6, .74, C.ink, PATH[0].x - .9, .8, 0, .9), box(.86, .1, .86, C.graphite, PATH[0].x - .9, 1.64, 0));
  const key = box(.44, .14, .44, C.tomato, PATH[0].x - .9, 1.74, 0); key.userData.dyn = true; heroG.add(key);
  stations.hero = { act() { wave(at(0), 1.5); echo(PATH[0].x, 0, 6); gsap.fromTo(key.position, { y: 1.67 }, { y: 1.74, duration: .5, ease: 'power3.out' }); } };
  hits.push({ obj: letters, act: h => { const c = cells[h.instanceId]; wave(c.px, c.py); } }, { obj: heroG, act: () => api.onHero?.() });

  buildStations({ scene, stations, hits, put, echo, wpos, calm, addFloor });
  bake(scene);

  /* the outline of every scene as the camera sees it, so a small screen can fit the whole of it */
  const outline = (id, g) => {
    const o = { l: 1e9, r: -1e9, b: 1e9, t: -1e9 }, p = new V3(), add = () => { const x = p.dot(RIGHT), y = p.dot(UP); o.l = Math.min(o.l, x); o.r = Math.max(o.r, x); o.b = Math.min(o.b, y); o.t = Math.max(o.t, y); };
    g.updateMatrixWorld(true); g.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); add(); } });
    if (floors[id]) for (const q of tiles) if (q.f === floors[id]) { p.set(q.x, 0, q.z); add(); }
    if (id === 'hero') for (const c of cells) for (const d of [-.5, .5]) { p.set(c.px, c.py + d, c.z0 + d); add(); }
    return o;
  };
  const outlines = { hero: outline('hero', heroG) }; for (const s of Object.values(stations)) if (s.g) outlines[s.id] = outline(s.id, s.g);

  /* scenes that are folded away cost nothing: no matrices, no figures */
  const asleep = g => { const up = g.updateMatrixWorld; g.updateMatrixWorld = f => { if (g.visible) up.call(g, f); }; };
  const scenes = Object.values(stations).filter(s => s.g), home = new Map(scenes.map(s => [s.g, s.g])); home.set(heroG, heroG); home.forEach(asleep);
  for (const p of people) { let o = p.g; while (o && !home.has(o)) o = o.parent; p.home = o; }
  /* each scene is sent to the graphics chip ahead of time, one by one while the page is still, so none stutters when it first appears */
  const todo = [...scenes], was = new V3(), off = new V3(); let still = 0, drawn = 0;
  const warm = (s, focus) => {
    const g = s.g, seen = g.visible, k = g.scale.y; if (seen) return;
    off.copy(g.position).sub(focus); g.visible = true; g.scale.y = 1;
    for (const o of [cam, sun, sun.target]) o.position.add(off); renderer.shadowMap.autoUpdate = true; renderer.render(scene, cam);
    for (const o of [cam, sun, sun.target]) o.position.sub(off); g.visible = false; g.scale.y = k;
  };

  let W = 1, H = 1, clock = 0;
  const api = {
    outlines, on: f => [f.dot(RIGHT), f.dot(UP)], // where a point lands on the camera's own axes
    stations, echo, covered: false, rise: 1, // rise: 0 to 1, the wordmark standing up after the opening page
    ripple(id) { if (!calm && floors[id]) floors[id].hit = clock; },
    launch() { stations.hero.act(); gsap.fromTo(boost, { v: 1 }, { v: 0, duration: 1.4, ease: 'power2.out' }); },
  };
  const boost = { v: 0 };
  api.resize = () => { W = canvas.clientWidth; H = canvas.clientHeight; renderer.setSize(W, H, false); };
  api.resize();
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  api.pick = (x, y) => {
    nd.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(nd, cam); let best = null;
    for (const h of hits) { if (!h.obj.visible) continue; const r = ray.intersectObject(h.obj, true)[0]; if (r && (!best || r.distance < best.r.distance)) best = { r, h }; }
    return best;
  };
  api.click = (x, y) => { const b = api.pick(x, y); if (b) b.h.act(b.r); return !!b; };

  // slower machines: trade sharpness and shadow detail for smoothness, one step at a time
  let slow = 0, tier = 0, tick = 0; const touch = matchMedia('(pointer: coarse)').matches;
  const ease = dt => {
    slow = dt > .03 ? slow + dt : Math.max(0, slow - dt * 2); if (slow < 2 || tier > 2) return; slow = 0; tier++;
    if (tier === 1) renderer.setPixelRatio(Math.min(renderer.getPixelRatio(), 1));
    if (tier === 2) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    if (tier === 3) renderer.setPixelRatio(.8);
    api.resize();
  };

  const M = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), A = new V3(), B = new V3(), col = new THREE.Color();
  api.frame = (t, dt, v) => { // v: { focus, view, sx, sy, sig (point on path), leg, u }
    clock = t; if (api.covered && drawn > 3 && !todo.length) return; // the opening page hides everything
    const hh = v.view / 2, hw = hh * W / H;
    cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
    A.copy(v.focus).addScaledVector(RIGHT, -v.sx * hw).addScaledVector(UP, -v.sy * hh);
    cam.position.copy(A).addScaledVector(DIR, 90);
    const cx = cam.position.x - DIR.x * 90, cz = cam.position.z - DIR.z * 90;
    const span = clamp(Math.hypot(hw, hh) * 1.1, 14, 27);
    if (Math.abs(sun.shadow.camera.right - span) > .5) { Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span }); sun.shadow.camera.updateProjectionMatrix(); }
    sun.target.position.copy(v.focus); sun.position.copy(v.focus).addScaledVector(SUNDIR, 48);

    /* scenes assemble as the signal approaches and fold away behind it */
    for (const s of Object.values(stations)) if (s.g) {
      const near = s.g.position.distanceTo(v.focus) < 25.5 ? 1 : 0; s.k = calm ? near : (s.k ?? near) + (near - (s.k ?? near)) * Math.min(1, dt * 5);
      s.g.visible = s.k > .02; s.g.scale.set(1, s.k > .995 ? 1 : Math.max(.001, s.k), 1); if (floors[s.id]) floors[s.id].k = s.k;
      if (s.g.visible) s.update?.(t, dt, v.sig);
    }

    /* tiles */
    const S = starts[v.leg] + (starts[v.leg + 1] - starts[v.leg] || 0) * v.u, reach = Math.max(hw, hh * 2) * 1.15 + 4; let n = 0;
    for (const q of tiles) {
      const dx = q.x - cx, dz = q.z - cz; if (Math.abs(dx - dz) * .707 > hw + 2 || Math.abs(dx + dz) * .707 > reach * 1.3) continue;
      let h, s;
      if (q.f) {
        const k = q.f.k; if (k === null || k < .02) continue;
        const g = clamp(k * 1.7 - q.d * .07, 0, 1), T = t - q.f.hit, w = T < 2 ? Math.exp(-(((q.d - T * 9) / 1.3) ** 2)) * (1 - T / 2) : 0;
        if (g <= 0) continue; h = FLOOR * g - w * .1; s = .715 * (.5 + g * .5);
        col.copy(K.bone).lerp(K.stone, q.tone * .55); if (w > .01) col.lerp(K.tomato, w * .9);
      } else {
        const a = q.s - S + q.j, f = 1 - smooth(a, -1.6, 1.4), idle = calm ? 0 : Math.sin(t * 2.2 + q.s * 1.4) * .12, e = Math.exp(-((a / 1.5) ** 2)) * (1 + idle + boost.v * .8), tail = f * Math.exp(Math.min(0, a) / 5.5);
        h = .045 + f * .09 + e * .42; s = .34 + f * .34 + e * .05;
        col.copy(K.slate).lerp(q.tone > .9 ? accents[Math.floor(q.tone * 1000) % 3] : K.bone, f * .92).lerp(K.tomato, clamp(tail * (q.tone > .9 && a < -2 ? .25 : 1) + e * .5, 0, 1));
        const vis = smooth(a, -19, -15); if (vis < .15) continue; s *= vis; h *= vis;
      }
      tileMesh.setMatrixAt(n, M.compose(A.set(q.x, 0, q.z), Q0, B.set(s, Math.max(.01, h), s))); tileMesh.setColorAt(n, col); n++;
    }
    tileMesh.count = n; tileMesh.instanceMatrix.needsUpdate = true; tileMesh.instanceColor.needsUpdate = true;

    letters.visible = heroG.visible = v.focus.x < 34;
    if (letters.visible) {
      const hk = calm ? +(v.focus.x < 6) : 1 - smooth(v.focus.x, 0, 7); heroG.scale.y = Math.max(.001, hk); heroG.visible = hk > .01;
      for (const w of waves) w.t += dt; while (waves[0]?.t > 3) waves.shift();
      cells.forEach((c, i) => {
        let z = 0; for (const w of waves) { const q = w.t * 8 - Math.hypot(c.px - w.x, c.py - w.y); if (q > 0) z += Math.sin(q * 1.6) * Math.exp(-q * .6) * .7; }
        const k = (1 - smooth(v.focus.x - c.px * .25, 2, 11)) * (api.rise < 1 ? smooth(api.rise * 1.7 - (c.px + 18) / 24 * .7, 0, 1) : 1); // the wall folds flat once the journey starts
        letters.setMatrixAt(i, M.compose(A.set(c.px, c.py * k, c.z0 + z), Q0, B.set(c.s, c.s * k, c.s).multiplyScalar(k > .02 ? 1 : 0)));
      });
      letters.instanceMatrix.needsUpdate = true;
    }

    /* figures: slow idle poses, and heads that turn toward the signal */
    for (const p of people) {
      if (!p.home?.visible) continue;
      if (p.watch) {
        p.g.getWorldPosition(A); const ex = v.sig.x - A.x, ez = v.sig.z - A.z, r = Math.atan2(ex, ez) - p.g.rotation.y, w = Math.atan2(Math.sin(r), Math.cos(r));
        p.look += ((Math.hypot(ex, ez) < 18 ? clamp(w, -.7, .7) : 0) - p.look) * Math.min(1, dt * 2.5);
      }
      idle(p, calm ? 0 : t);
    }
    for (const m of rings) m.visible = m.material.opacity > .004;
    still = was.distanceToSquared(v.focus) < 1e-4 ? still + dt : 0; was.copy(v.focus);
    if (todo.length && still > .3 && drawn > 3) { still = 0; warm(todo.shift(), v.focus); }
    ease(dt); renderer.shadowMap.autoUpdate = (tier < 2 && !touch) || tick++ % 2 === 0; // phones redraw shadows every second frame
    renderer.render(scene, cam); drawn++;
  };
  return api;
}
