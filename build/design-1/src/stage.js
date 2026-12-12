import * as THREE from 'three';
import { mix } from './kit.js';

// One WebGL renderer draws every visible diorama, then copies it into that card's 2D canvas.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stages = [];
let gl, glc, frame = 0;
const pointer = { x: 0, y: 0 };
addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });

function ensure() {
  if (gl) return;
  glc = document.createElement('canvas');
  gl = new THREE.WebGLRenderer({ canvas: glc, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(1); gl.setScissorTest(true); gl.setClearColor(0, 0);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
}

export class Stage {
  constructor(canvas, build, { w = 7.6, h = 6.4, y = 1.1, ground = -0.4, shadow = 0.16, dpr = 2, sway = 0.14, area = 7 } = {}) {
    ensure();
    Object.assign(this, { canvas, w, h, sway, dpr, hot: 0, boost: 0, hover: false, k: 99, scroll: 0, rx: 0, ry: 0, lx: 0, ly: 0, visible: false, dirty: true });
    this.ctx = canvas.getContext('2d');
    this.scene = new THREE.Scene();
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#cfc6f5', 2.35);
    this.sun = new THREE.DirectionalLight('#fffaf2', 1.75);
    this.sun.position.set(3.5, 11, 7.5); this.sun.castShadow = true;
    const s = this.sun.shadow; s.mapSize.set(1024, 1024); s.radius = 5; s.normalBias = 0.07; s.bias = -0.0004;
    Object.assign(s.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.5, far: 34 });
    this.scene.add(this.hemi, this.sun);
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#3c315b', opacity: shadow }));
    this.floor.rotation.x = -Math.PI / 2; this.floor.position.y = ground; this.floor.receiveShadow = true; this.scene.add(this.floor);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
    this.cam.position.set(20, 16.4 + y, 20); this.cam.lookAt(0, y, 0);
    this.api = build(this.world, this) || {};
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.dirty = true; }, { rootMargin: '80px' }).observe(canvas);
    new ResizeObserver(() => this.resize()).observe(canvas);
    canvas.addEventListener('pointerenter', () => { this.hover = true; });
    canvas.addEventListener('pointerleave', () => { this.hover = false; });
    canvas.addEventListener('click', (e) => { if (!this.api.click?.(this.pick(e), this)) this.poke(); });
    stages.push(this);
  }
  poke() { this.k = 0; this.dirty = true; }
  pick(e) {
    const r = this.canvas.getBoundingClientRect(), v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    const rc = new THREE.Raycaster(); rc.setFromCamera(v, this.cam);
    const hit = rc.intersectObject(this.world, true)[0];
    let o = hit?.object; while (o && !o.userData.tag) o = o.parent;
    return o?.userData.tag;
  }
  resize() {
    const d = Math.min(devicePixelRatio || 1, this.dpr), cw = this.canvas.clientWidth, ch = this.canvas.clientHeight;
    if (!cw || !ch) return;
    this.canvas.width = this.pw = Math.round(cw * d); this.canvas.height = this.ph = Math.round(ch * d);
    const s = Math.max(this.w / cw, this.h / ch) / 2;
    Object.assign(this.cam, { left: -cw * s, right: cw * s, top: ch * s, bottom: -ch * s }); this.cam.updateProjectionMatrix();
    this.dirty = true;
  }
  draw(t, dt) {
    if (!this.pw) return;
    this.k += dt; this.hot = mix(this.hot, this.hover ? 1 : 0, 1 - Math.exp(-dt * 7));
    const r = this.canvas.getBoundingClientRect();
    const px = (pointer.x - r.left - r.width / 2) / r.width, py = (pointer.y - r.top - r.height / 2) / r.height;
    const cl = (v) => Math.max(-1, Math.min(1, v)), f = 1 - Math.exp(-dt * 6);
    this.lx = mix(this.lx, cl(px * 1.2), f); this.ly = mix(this.ly, cl(-py * 1.2), f);
    this.rx = mix(this.rx, this.hover ? px * this.sway * 2 : 0, f);
    this.world.rotation.y = this.rx + this.scroll * this.sway;
    this.api.update?.(t, this, dt);
    if (glc.width < this.pw || glc.height < this.ph) gl.setSize(Math.max(glc.width, this.pw), Math.max(glc.height, this.ph), false);
    gl.setViewport(0, 0, this.pw, this.ph); gl.setScissor(0, 0, this.pw, this.ph);
    gl.render(this.scene, this.cam);
    this.ctx.clearRect(0, 0, this.pw, this.ph);
    this.ctx.drawImage(glc, 0, glc.height - this.ph, this.pw, this.ph, 0, 0, this.pw, this.ph);
    this.dirty = false;
  }
}

export function run() {
  let last = performance.now(), acc = new Map();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; frame++;
    const vis = stages.filter((s) => s.visible);
    vis.forEach((s, i) => {
      const d = (acc.get(s) || 0) + dt;
      if (reduced) { if (s.dirty) s.draw(1.4, 0); return; }
      // with many scenes on screen, idle ones refresh every other frame
      if (vis.length > 3 && !s.hover && (frame + i) % 2) { acc.set(s, d); return; }
      acc.set(s, 0); s.draw(now / 1000, d);
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
