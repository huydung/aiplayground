// The 3D cube. The state array is the only truth: a turn animates the cubies of one layer, then the
// layer snaps back to rest and the stickers are recoloured from the new state, so nothing can drift.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { POS, MOVES, SOLVED, apply, colorOf, turns, withTurns } from './cube.js';

export const HEX = ['#ffd500', '#ff7a0f', '#00a651', '#f8f9fb', '#cf1130', '#0a56d6']; // U R F D L B
const GREY = new THREE.Color('#7b838f');
const COLORS = HEX.map(h => new THREE.Color(h));
const SHAPES = ['●', '◆', '▲', '✚', '■', '★'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const REST = { az: 0.62, el: 0.52 };
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

let boxGeo, stickerGeo, shapeTex;
function shared() {
  if (boxGeo) return;
  boxGeo = new RoundedBoxGeometry(0.985, 0.985, 0.985, 4, 0.11);
  const s = new THREE.Shape(), a = 0.41, r = 0.15;
  s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a);
  s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a);
  stickerGeo = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 });
  shapeTex = SHAPES.map(ch => glyph(ch, '#15171c', null));
}
function glyph(ch, ink, disc) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  if (disc) { g.fillStyle = disc; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); }
  g.fillStyle = ink; g.font = '700 78px "Be Vietnam Pro", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class CubeView {
  /** opts: state, drag (turn layers by dragging), slices (allow middle layers), labels, symbols, onMove(move), onTap(position), onTurn() */
  constructor(el, opts = {}) {
    this.el = el; this.opts = opts; this.state = opts.state || SOLVED;
    this.focus = null; this.glow = null; this.dirty = true; this.queue = Promise.resolve(); this.gen = 0; this.spin = 0;
    this.cam = opts.save ? (opts.save.cam ||= { ...REST }) : { ...REST }; this.explodeBy = 0; // a saved camera survives a language switch
    shared();
    try { this.gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { el.innerHTML = '<p class="nogl">WebGL is off in this browser, so the 3D cube cannot show. / Trình duyệt này chưa bật WebGL nên không hiện được khối 3D.</p>'; this.dead = true; return; }
    this.gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.append(this.gl.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 1, 60);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xc9d0da, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.5); this.key = key; this.scene.add(key);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.layer = new THREE.Group(); this.root.add(this.layer);
    this.build();
    this.recolor();
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.size();
    this.pointer();
    this.tick = this.tick.bind(this); this.raf = requestAnimationFrame(this.tick);
  }
  build() {
    const plastic = new THREE.MeshStandardMaterial({ color: '#17191f', roughness: 0.45 });
    this.cubies = []; this.stickers = [];
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
      const g = new THREE.Group(); g.userData.p = [x, y, z]; g.position.set(x, y, z);
      if (x || y || z) g.add(new THREE.Mesh(boxGeo, plastic));
      else { // the core: a ball with three axles, only seen when the cube is pulled apart
        const steel = new THREE.MeshStandardMaterial({ color: '#aab2bd', roughness: 0.3, metalness: 0.4 });
        g.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), steel));
        AX.forEach((a, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 16), steel); if (i === 0) m.rotation.z = Math.PI / 2; if (i === 2) m.rotation.x = Math.PI / 2; g.add(m); });
        this.core = g; g.visible = false;
      }
      this.cubies.push(g); this.root.add(g);
    }
    POS.forEach(({ p, n }, i) => {
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.32 });
      const m = new THREE.Mesh(stickerGeo, mat);
      const v = new THREE.Vector3(...n);
      m.position.copy(v).multiplyScalar(0.487); m.quaternion.setFromUnitVectors(AX[2], v);
      if (n[1]) m.rotation.set(-n[1] * Math.PI / 2, 0, 0);
      if (n[2] < 0) m.rotation.set(0, Math.PI, 0);
      m.userData.i = i;
      const sym = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6 }));
      sym.position.z = 0.03; sym.visible = false; m.add(sym); m.userData.sym = sym;
      this.cubies.find(c => c.userData.p.join() === p.join()).add(m); this.stickers.push(m);
    });
    this.labelSprites = [...'URFDLB'].map((f, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glyph(f, '#fff', '#15171c'), depthTest: true, transparent: true }));
      s.position.set(...POS[i * 9 + 4].n).multiplyScalar(2.15); s.scale.setScalar(0.62); s.visible = !!this.opts.labels; this.root.add(s); return s;
    });
  }
  size() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.gl.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.dirty = true;
  }
  recolor() {
    if (this.dead) return;
    this.stickers.forEach((m, i) => {
      const id = this.state[i], on = id >= 0 && (!this.focus || this.focus.has(id));
      m.material.color.copy(on ? COLORS[colorOf(id)] : GREY);
      m.userData.glow = !!this.glow?.has(id);
      m.material.emissive.setRGB(0, 0, 0);
      const sym = m.userData.sym; sym.visible = !!this.opts.symbols?.() && on;
      if (sym.visible) { sym.material.map = shapeTex[colorOf(id)]; sym.material.needsUpdate = true; }
    });
    this.dirty = true;
  }
  setState(s) { this.gen++; this.queue = Promise.resolve(); this.release(); this.state = s; this.arrow(null); this.recolor(); }
  /** Colour only these sticker ids, grey the rest. null shows everything. */
  setFocus(ids) { this.focus = ids; this.recolor(); }
  setGlow(ids) { this.glow = ids && ids.length ? new Set(ids) : null; this.recolor(); }
  setLabels(on) { if (!this.dead) { this.labelSprites.forEach(s => (s.visible = on)); this.dirty = true; } }

  grab(axis, layers) {
    this.release();
    for (const c of this.cubies) if (layers.includes(c.userData.p[axis])) this.layer.add(c);
  }
  release() {
    if (this.dead) return;
    for (const c of [...this.layer.children]) this.root.add(c);
    this.layer.quaternion.identity(); this.dirty = true;
  }
  /** Animate one move, after any already running. Resolves true, or false if setState cut in. */
  move(m, ms = 320) {
    const gen = this.gen;
    const run = async () => {
      if (gen !== this.gen) return false;
      const [axis, layers, s] = MOVES[m[0]], q = turns(m) === 3 ? -1 : turns(m);
      const ok = await this.turn(axis, layers, 0, s * q * Math.PI / 2, Math.abs(q) === 2 ? ms * 1.4 : ms, gen);
      if (!ok) return false;
      this.commit(m); return true;
    };
    return (this.queue = this.queue.then(run));
  }
  turn(axis, layers, from, to, ms, gen = this.gen) {
    if (this.dead || calm.matches) ms = 0;
    if (!this.dead) this.grab(axis, layers);
    if (!ms) return Promise.resolve(gen === this.gen);
    return new Promise(done => {
      const t0 = performance.now();
      this.anim = now => {
        if (gen !== this.gen) { this.anim = null; done(false); return; }
        const t = Math.min(1, Math.max(0, (now - t0) / ms));
        this.layer.quaternion.setFromAxisAngle(AX[axis], from + (to - from) * ease(t)); this.dirty = true;
        if (t === 1) { this.anim = null; done(true); }
      };
    });
  }
  commit(m) { this.release(); this.state = apply(this.state, [m]); this.recolor(); this.opts.onTurn?.(m); }

  explode(k) {
    if (this.dead) return;
    this.explodeBy = k; this.core.visible = k > 0.02;
    for (const c of this.cubies) c.position.set(...c.userData.p).multiplyScalar(1 + k * 0.75);
    this.core.scale.setScalar(1 + k * 2.4);
    this.dirty = true;
  }
  /** Ghost arrow around the layer that turns next. */
  arrow(m) {
    if (this.dead) return;
    if (this.arr) { this.root.remove(this.arr); this.arr.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.arr = null; }
    this.dirty = true; if (!m) return;
    const [axis, layers, s] = MOVES[m[0]], dir = turns(m) === 3 ? -s : s, whole = layers.length === 3;
    const mat = new THREE.MeshBasicMaterial({ color: '#e5007d' }), R = whole ? 2.75 : 2.32, g = new THREE.Group(), arc = 1.7;
    for (const k of turns(m) === 2 ? [0, 1] : [0]) {
      const part = new THREE.Group(); part.rotation.z = k * Math.PI;
      part.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.075, 10, 40, arc), mat));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 20), mat);
      tip.position.set(R * Math.cos(arc + 0.08), R * Math.sin(arc + 0.08), 0); tip.rotation.z = arc + 0.08; part.add(tip); g.add(part);
    }
    if (turns(m) !== 2) { const p2 = g.children[0].clone(); p2.rotation.z = Math.PI; g.add(p2); }
    const holder = new THREE.Group(); holder.add(g);
    holder.quaternion.setFromUnitVectors(AX[2], AX[axis].clone().multiplyScalar(dir));
    holder.position.copy(AX[axis]).multiplyScalar(whole ? 0 : layers.reduce((a, b) => a + b, 0) / layers.length);
    this.arr = holder; this.arrSpin = g; this.root.add(holder);
  }
  look(az, el, ms = 500) { this.fly = { from: { ...this.cam }, to: { az, el }, t0: performance.now(), ms: calm.matches ? 1 : ms }; this.dirty = true; }
  home() { const k = Math.round((this.cam.az - REST.az) / (2 * Math.PI)); this.look(REST.az + k * 2 * Math.PI, REST.el); }
  peek() { this.look(REST.az + Math.PI, -REST.el, 700); }

  tick(now) {
    this.raf = requestAnimationFrame(this.tick);
    if (!this.el.isConnected) return this.dispose();
    if (document.hidden) return;
    this.anim?.(now);
    if (this.fly) {
      const f = this.fly, t = Math.min(1, (now - f.t0) / f.ms), k = ease(Math.max(0, t));
      this.cam.az = f.from.az + (f.to.az - f.from.az) * k; this.cam.el = f.from.el + (f.to.el - f.from.el) * k; this.dirty = true;
      if (t === 1) this.fly = null;
    }
    if (this.spin && !calm.matches) { this.cam.az += this.spin; this.dirty = true; }
    if (this.arr && !calm.matches) { this.arrSpin.rotation.z = (now / 900) % (2 * Math.PI); this.dirty = true; }
    if (this.glow) { const e = calm.matches ? 0.25 : 0.2 + 0.2 * Math.sin(now / 220); this.stickers.forEach(m => m.userData.glow && m.material.emissive.copy(m.material.color).multiplyScalar(e)); this.dirty = true; }
    if (!this.dirty) return;
    this.dirty = false;
    const aspect = Math.min(1, this.camera.aspect), d = (this.opts.dist || 11.4) * (1 + this.explodeBy * 0.5) / aspect, { az, el } = this.cam;
    this.camera.position.set(d * Math.sin(az) * Math.cos(el), d * Math.sin(el), d * Math.cos(az) * Math.cos(el));
    this.camera.lookAt(0, 0, 0);
    this.key.position.copy(this.camera.position).add(new THREE.Vector3(-2, 7, 2));
    this.gl.render(this.scene, this.camera);
  }

  hit(e) {
    const r = this.gl.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera);
    const h = ray.intersectObjects(this.cubies, true).find(h => !h.object.isSprite && h.object.visible);
    if (!h) return null;
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld), a = n.toArray(), k = a.map(Math.abs).indexOf(Math.max(...a.map(Math.abs)));
    let o = h.object; while (!o.userData.p) o = o.parent;
    const normal = [0, 0, 0]; normal[k] = Math.sign(a[k]);
    const pos = POS.findIndex(s => s.p.join() === o.userData.p.join() && s.n.join() === normal.join());
    return pos < 0 ? null : { pos, p: o.userData.p, k, n: new THREE.Vector3(...normal), point: h.point };
  }
  screen(v) { const r = this.el.getBoundingClientRect(), q = v.clone().project(this.camera); return new THREE.Vector2(q.x * r.width / 2, -q.y * r.height / 2); }
  pointer() {
    const c = this.gl.domElement; let g = null;
    c.addEventListener('pointerdown', e => {
      if (g) return;
      const busy = this.anim || this.layer.children.length;
      const h = this.hit(e);
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, h, orbit: !h || !this.opts.drag || busy, cam: { ...this.cam } };
      c.setPointerCapture(e.pointerId); this.fly = null; this.spin = 0;
    });
    c.addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.go && Math.hypot(dx, dy) < 7) return;
      if (!g.go) {
        g.go = true;
        if (!g.orbit) {
          // Pick the face direction that best follows the finger, then the layer that moves that way.
          const o = this.screen(g.h.point), drag = new THREE.Vector2(dx, dy); let best = null;
          for (let a = 0; a < 3; a++) if (a !== g.h.k) for (const s of [1, -1]) {
            const d = AX[a].clone().multiplyScalar(s), px = this.screen(g.h.point.clone().add(d)).sub(o), dot = drag.dot(px) / px.length();
            if (!best || dot > best.dot) best = { dot, d, px };
          }
          const ax = g.h.n.clone().cross(best.d), axis = ax.toArray().findIndex(v => Math.abs(v) > 0.5), sign = Math.sign(ax.getComponent(axis)), layer = g.h.p[axis];
          if (layer === 0 && !this.opts.slices) g.orbit = true;
          else { Object.assign(g, { axis, sign, layer, px: best.px }); this.arrow(null); this.grab(axis, [layer]); g.token = this.gen; }
        }
      }
      if (g.orbit) { this.cam.az = g.cam.az - dx * 0.009; this.cam.el = Math.max(-1.35, Math.min(1.35, g.cam.el + dy * 0.009)); }
      else if (g.token === this.gen) { g.angle = g.sign * (dx * g.px.x + dy * g.px.y) / g.px.lengthSq() * 0.75; this.layer.quaternion.setFromAxisAngle(AX[g.axis], g.angle); }
      this.dirty = true;
    });
    const up = async e => {
      if (!g || e.pointerId !== g.id) return;
      const d = g; g = null;
      if (!d.go) { if (d.h && e.type === 'pointerup') this.opts.onTap?.(d.h.pos); return; }
      if (d.orbit || d.token !== this.gen) return;
      const quarter = Math.PI / 2, a = d.angle || 0, q = Math.sign(a) * Math.floor(Math.abs(a) / quarter + 0.68);
      const gen = this.gen;
      const settle = this.turn(d.axis, [d.layer], a, q * quarter, 130, gen);
      this.queue = settle;
      if (!(await settle)) return;
      const base = Object.keys(MOVES).find(k => { const [ax, l] = MOVES[k]; return ax === d.axis && l.length === 1 && l[0] === d.layer; });
      const m = withTurns(base, q * MOVES[base][2]);
      if (!m) return this.release();
      this.commit(m); this.opts.onMove?.(m);
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }
  dispose() {
    if (this.dead) return; this.dead = true; this.gen++;
    cancelAnimationFrame(this.raf); this.ro.disconnect();
    this.scene.traverse(o => { if (o.geometry && o.geometry !== boxGeo && o.geometry !== stickerGeo) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    this.gl.dispose(); this.gl.forceContextLoss(); this.gl.domElement.remove();
  }
}
