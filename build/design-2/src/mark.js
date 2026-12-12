import { WebGLRenderer, Scene, PerspectiveCamera, Group, InstancedMesh, ShapeGeometry, Shape, MeshBasicMaterial, Object3D, Color } from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { G, segments, needle } from './glyphs.js';

const N = 96, E = 16, S = 9;
const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

const cache = new Map();
function pose(name) {
  if (cache.has(name)) return cache.get(name);
  let p;
  if (name === 'noise') {
    const loose = (n, k, len) => Float32Array.from({ length: n * 4 }, (_, j) => {
      const i = j >> 2, x = (rnd(i, k) - 0.5) * 190, y = (rnd(i, k + 1) - 0.5) * 100, a = rnd(i, k + 2) * 6.28, l = len * rnd(i, k + 3);
      return [x, y, x + Math.cos(a) * l, y + Math.sin(a) * l][j % 4];
    });
    p = { lines: loose(N, 1, 5), ember: loose(E, 7, 7), stars: Array.from({ length: S }, (_, i) => [(rnd(i, 21) - 0.5) * 170, (rnd(i, 22) - 0.5) * 92, 0.5 + rnd(i, 23)]) };
  } else {
    const g = G[name];
    const stars = Array.from({ length: S }, (_, i) => (i < g.stars.length ? g.stars[i] : [...g.stars[i % g.stars.length].slice(0, 2), 0]));
    p = { lines: segments(g.lines, N), ember: segments(g.ember, E), stars, dial: g.dial };
  }
  cache.set(name, p);
  return p;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class Mark {
  constructor(canvas, { zoom = 1, star = 4.6, depth = 1 } = {}) {
    Object.assign(this, { canvas, zoom, star, depth, from: 'noise', to: 'dial', t: 0, angle: 52, tiltX: 0, tiltY: 0, alpha: 1 });
    this.r = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.scene = new Scene();
    this.cam = new PerspectiveCamera(24, 1, 1, 2000);
    this.group = new Group();
    this.scene.add(this.group);
    const line = (n, color, w) => {
      const geo = new LineSegmentsGeometry().setPositions(new Float32Array(n * 6));
      const m = new LineSegments2(geo, new LineMaterial({ color, linewidth: w, transparent: true, depthTest: false }));
      m.frustumCulled = false;
      this.group.add(m);
      return m;
    };
    this.lines = line(N, 0xffffff, 1.15);
    this.ember = line(E, new Color(0xcc6437), 1.5);
    const s = new Shape(), k = 0.09;
    s.moveTo(0, 1); s.quadraticCurveTo(k, k, 1, 0); s.quadraticCurveTo(k, -k, 0, -1); s.quadraticCurveTo(-k, -k, -1, 0); s.quadraticCurveTo(-k, k, 0, 1);
    this.stars = new InstancedMesh(new ShapeGeometry(s, 16), new MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false }), S);
    this.stars.frustumCulled = false;
    this.group.add(this.stars);
    this.o = new Object3D();
    this.resize();
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    // zoom = how many px tall the 100-unit symbol should read
    this.cam.position.z = ((h / this.zoom) * 50) / Math.tan((12 * Math.PI) / 180);
    this.cam.updateProjectionMatrix();
  }
  mix(a, b, n, mesh, scatter) {
    const arr = mesh.geometry.attributes.instanceStart.data.array;
    for (let i = 0; i < n; i++) {
      const d = rnd(i, 3) * 0.35, t = ease(Math.min(1, Math.max(0, (this.t - d) / 0.65))), z = Math.sin(t * Math.PI) * (rnd(i, 5) - 0.5) * scatter;
      for (let e = 0; e < 2; e++) for (let c = 0; c < 2; c++) {
        const j = i * 4 + e * 2 + c;
        arr[i * 6 + e * 3 + c] = a[j] + (b[j] - a[j]) * t;
      }
      const nz = (p) => (p === this.pa ? (this.from === 'noise') : (this.to === 'noise')) ? (rnd(i, 9) - 0.5) * 90 : 0;
      arr[i * 6 + 2] = arr[i * 6 + 5] = (nz(this.pa) * (1 - t) + nz(this.pb) * t + z) * this.depth;
    }
    mesh.geometry.attributes.instanceStart.data.needsUpdate = true;
  }
  draw(time = 0) {
    const a = (this.pa = pose(this.from)), b = (this.pb = pose(this.to));
    const live = segments(needle(this.angle), E);
    this.mix(a.lines, b.lines, N, this.lines, 120);
    this.mix(a.dial ? live : a.ember, b.dial ? live : b.ember, E, this.ember, 60);
    for (let i = 0; i < S; i++) {
      const t = ease(Math.min(1, Math.max(0, (this.t - i * 0.03) / 0.76))), p = a.stars[i], q = b.stars[i];
      const tw = 1 + Math.sin(time * 1.1 + i * 2.1) * 0.12;
      this.o.position.set(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.sin(t * Math.PI) * (rnd(i, 31) - 0.5) * 140 * this.depth + 3 * this.depth);
      this.o.scale.setScalar(Math.max(0.0001, (p[2] + (q[2] - p[2]) * t) * this.star * tw));
      this.o.rotation.z = Math.sin(t * Math.PI) * 1.57;
      this.o.updateMatrix();
      this.stars.setMatrixAt(i, this.o.matrix);
    }
    this.stars.instanceMatrix.needsUpdate = true;
    this.group.rotation.set(this.tiltY, this.tiltX, 0);
    this.lines.material.opacity = 0.72 * this.alpha;
    this.ember.material.opacity = this.stars.material.opacity = this.alpha;
    this.r.render(this.scene, this.cam);
  }
}
