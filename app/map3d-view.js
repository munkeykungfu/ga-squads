// The 3D scenario board. Loaded by map3d.js the first time someone opens a 3D map.
// One hex, flat side to flat side, is 1 unit. It only draws when something changes, to save battery.
import * as THREE from './lib/three-0.160.1.module.min.js';
import {OrbitControls} from './lib/three-0.160.1-orbit.js';
import MAPS from './map3d-data.js';

const S3 = Math.sqrt(3), R = 1 / S3;            // corner radius of a hex
const LEVEL = .62;                              // height of one level of terrain, in hex widths
const RED = 0xd3202b, BLUE = 0x1467c0, GOLD = 0xe8a900;
const FACE = {Bb: 0, Br: 1, Gb: 2, Gr: 3, U: 4, E: 5, X: 6, K: 7, I: 8}; // place in img/scn3d/tokens.jpg
export const ORDER = 'XBGOUEIK';                // setup order; Impassable Terrain goes down with the board
export {MAPS};

const corner = (i, r) => [Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r];
const place = (c, r, m) => [(c - (m.nc - 1) / 2) * S3 / 2, r + (c & 1 ? .5 : 0) - (m.nr - 1) / 2];
const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
const cyl = (a, b, h, s = 6) => { const g = new THREE.CylinderGeometry(a, b, h, s); if (s === 6) g.rotateY(Math.PI / 6); return g; };
const paint = (w, h, fn) => { const e = document.createElement('canvas'); e.width = w; e.height = h; fn(e.getContext('2d')); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
function drop(o) { o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) [].concat(q.material).forEach(m => { if (m.map && !m.map.userData.keep) m.map.dispose(); m.dispose(); }); }); o.removeFromParent(); }

export class Board {
  // onpick gets the tapped hex, or null for a tap beside the board
  constructor(canvas, onpick) {
    this.cv = canvas; this.gl = new THREE.WebGLRenderer({canvas, antialias: true});
    this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFSoftShadowMap;
    this.sc = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(32, 1, .5, 200);
    this.sc.background = paint(4, 256, x => { const l = x.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, '#39424f'); l.addColorStop(1, '#12171f'); x.fillStyle = l; x.fillRect(0, 0, 4, 256); });
    const o = this.ct = new OrbitControls(this.cam, canvas), draw = () => this.draw();
    o.enableDamping = !matchMedia('(prefers-reduced-motion:reduce)').matches; o.maxPolarAngle = 1.48; o.minDistance = 5; o.screenSpacePanning = false;
    this.seen = [new THREE.Vector3(), new THREE.Vector3()]; o.addEventListener('change', () => { if (this.moved()) this.draw(); }); o.addEventListener('start', () => { this.fly = null; this.pre = ''; draw(); });
    canvas.addEventListener('webglcontextrestored', draw);
    let d; canvas.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', e => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 6) onpick(this.pick(e)); d = null; });
    canvas.addEventListener('keydown', e => { const k = {ArrowLeft: -.2, ArrowRight: .2}[e.key]; if (k) { e.preventDefault(); this.turn(k); } });
    this.pics = {}; this.step = 99; this.ro = new ResizeObserver(() => this.size()); this.tick = this.tick.bind(this);
  }
  attach(el) { this.ro.disconnect(); el.appendChild(this.cv); this.ro.observe(el); this.size(); }
  size() { const p = this.cv.parentElement, w = p && p.clientWidth, h = p && p.clientHeight; if (!w || !h) return; this.gl.setPixelRatio(Math.min(devicePixelRatio, 2)); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.m && this.pre) this.view(this.pre, 1); this.draw(1); }
  // now: draw in this frame (after a resize, which blanks the canvas)
  draw(now) { this.dirty = 1; if (now && this.g) this.gl.render(this.sc, this.cam); if (!this.raf) this.raf = requestAnimationFrame(this.tick); }
  // has the view visibly moved since the last frame? OrbitControls reports changes far too small to see, for minutes after a pan
  moved() { return this.seen[0].distanceToSquared(this.cam.position) + this.seen[1].distanceToSquared(this.ct.target) > 1e-7; }
  tick(t) { this.raf = 0; if (!this.cv.isConnected) return; if (this.fly) this.flyStep(t); this.dirty = 0; this.ct.update(); const moving = this.moved(); this.seen[0].copy(this.cam.position); this.seen[1].copy(this.ct.target); this.gl.render(this.sc, this.cam); if ((this.fly || moving || this.dirty) && !this.raf) this.raf = requestAnimationFrame(this.tick); }
  pic(u) { return this.pics[u] || (this.pics[u] = new Promise((ok, no) => new THREE.TextureLoader().load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = {keep: 1}; ok(t); }, undefined, no)).catch(e => { delete this.pics[u]; throw e; })); }

  // stand: stand-up pieces instead of flat tokens. Resolves to false if another map was asked for meanwhile.
  async show(k, stand) {
    const run = this.run = (this.run || 0) + 1, [art, faces] = await Promise.all([this.pic('img/scn3d/' + k + '.jpg'), this.pic('img/scn3d/tokens.jpg'), document.fonts.load('700 60px "Barlow Condensed"').catch(() => 0)]);
    if (run !== this.run) return false;
    this.faces = faces; this.stand = stand;
    if (this.k !== k) {
      if (this.g) drop(this.g); this.mk = null; this.steps = null; this.k = k; const m = this.m = MAPS[k]; this.g = new THREE.Group(); this.sc.add(this.g);
      this.lv = {}; m.hex.forEach(h => { this.lv[h[0] + ',' + h[1]] = h; }); this.lights(m); this.terrain(m, art); this.view('tilt', 1);
    }
    this.tokens(); this.setStep(this.step); return true;
  }
  lights(m) {
    const s = new THREE.DirectionalLight(0xfff2de, 2.2), d = m.nr, c = s.shadow.camera; s.position.set(-d * .55, d * .9, -d * .25); s.castShadow = true;
    c.left = c.bottom = -d * .75; c.right = c.top = d * .75; c.far = d * 3; s.shadow.mapSize.set(2048, 2048); s.shadow.normalBias = .03; s.shadow.radius = 3;
    this.g.add(s, new THREE.HemisphereLight(0xffffff, 0x6b5f56, 1.35));
  }
  y(h) { return h[2] * LEVEL - (h[5] === 'w' ? .07 : 0); }

  terrain(m, art) {
    const P = [], N = [], U = [], C = [], sP = [], sN = [], eP = [], px = m.s / S3 * .985, rad = R * .995;
    for (const h of m.hex) {
      const [c, r, l, u, v, , dark] = h, [x, z] = place(c, r, m), y = this.y(h), k = dark ? .5 : 1;
      for (let i = 0; i < 6; i++) {
        const a = corner(i, rad), b = corner(i + 1, rad), A = corner(i, px), B = corner(i + 1, px), n = corner(i + .5, 1);
        P.push(x, y, z, x + b[0], y, z + b[1], x + a[0], y, z + a[1]); for (let q = 0; q < 3; q++) { N.push(0, 1, 0); C.push(k, k, k); }
        U.push(u / m.w, 1 - v / m.h, (u + B[0]) / m.w, 1 - (v + B[1]) / m.h, (u + A[0]) / m.w, 1 - (v + A[1]) / m.h);
        sP.push(x + a[0], y, z + a[1], x + b[0], y, z + b[1], x + a[0], -.12, z + a[1], x + b[0], y, z + b[1], x + b[0], -.12, z + b[1], x + a[0], -.12, z + a[1]); for (let q = 0; q < 6; q++) sN.push(n[0], 0, n[1]);
        if (l) eP.push(x + a[0] * .93, y + .006, z + a[1] * .93, x + b[0] * .93, y + .006, z + b[1] * .93);
      }
    }
    const geo = o => { const g = new THREE.BufferGeometry(); for (const k in o) g.setAttribute(k, new THREE.Float32BufferAttribute(o[k], k === 'uv' ? 2 : 3)); return g; }, std = o => new THREE.MeshStandardMaterial({roughness: .85, ...o});
    this.top = new THREE.Mesh(geo({position: P, normal: N, color: C, uv: U}), std({vertexColors: true, map: art}));
    this.side = new THREE.Mesh(geo({position: sP, normal: sN}), std({color: 0x2a211b, side: THREE.DoubleSide}));
    this.top.receiveShadow = this.side.receiveShadow = this.side.castShadow = true;
    const w = m.nc * S3 / 2, d = m.nr, slab = new THREE.Mesh(box(w + 1, .3, d + 1), std({color: 0x171c23})); slab.position.y = -.28; slab.receiveShadow = true;
    this.g.add(this.top, this.side, slab, new THREE.LineSegments(geo({position: eP}), new THREE.LineBasicMaterial({color: 0xd9a441, transparent: true, opacity: .8})));
    // each player's edge of the board
    [[-1, RED], [1, BLUE]].forEach(([s, c]) => { const b = new THREE.Mesh(box(w * .5, .07, .12), new THREE.MeshBasicMaterial({color: c})); b.position.set(0, -.08, s * (d / 2 + .3)); this.g.add(b); });
  }

  tokens() {
    if (this.steps) this.steps.forEach(drop);
    const m = this.m; this.at = {}; this.steps = [...ORDER].map(() => { const g = new THREE.Group(); this.g.add(g); return g; });
    for (const [t, list] of Object.entries(m.tok)) list.split(' ').forEach((p, i) => {
      const h = this.lv[p], k = t[0], side = t[1] || '', [x, z] = place(h[0], h[1], m), g = new THREE.Group(), w = new THREE.Group(); g.position.set(x, this.y(h), z); g.userData.h = h; g.add(w);
      if (side === 'r' || !side && z < 0) w.rotation.y = Math.PI; // faces the nearer player, as printed
      this.at[p] = {k, side, n: k === 'O' ? i + 1 : 0};
      if (this.stand) this.piece(w, g, k, side, i + 1); else this.card(w, t, i + 1);
      g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); this.steps[ORDER.indexOf(k)].add(g);
    });
  }
  // Objective token face, drawn so every number is sharp
  flag(n) {
    return paint(190, 190, x => {
      x.translate(95, 95); const hex = (r, f) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(...corner(i, r)); x.closePath(); x.fillStyle = f; x.fill(); };
      hex(95, '#c99a16'); hex(80, '#1b1f26'); hex(76, '#e9ebee'); x.fillStyle = '#c17a12'; x.beginPath(); x.moveTo(-36, -34); x.quadraticCurveTo(0, -52, 44, -38); x.lineTo(44, 26); x.quadraticCurveTo(4, 12, -36, 30); x.fill(); x.fillStyle = '#6b4a12'; x.fillRect(-43, -44, 7, 92);
      x.fillStyle = '#fff'; x.font = '700 64px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 4, -6);
    });
  }
  // flat card token, like the ones in the box
  card(w, t, n) {
    const k = t[0], tri = k === 'U' || k === 'E', rad = tri ? .53 : k === 'G' ? .44 : k === 'K' || k === 'I' ? .46 : .5, sh = new THREE.Shape();
    let f; if (k === 'O') f = this.flag(n); else { f = this.faces.clone(); f.userData = {}; f.repeat.set(1 / 9, 1); f.offset.set(FACE[t] / 9, 0); f.needsUpdate = true; }
    (tri ? [-90, 30, 150].map(a => [Math.cos(a * Math.PI / 180) * rad, Math.sin(a * Math.PI / 180) * rad]) : [0, 1, 2, 3, 4, 5].map(i => corner(i, rad))).forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1]));
    const e = new THREE.ExtrudeGeometry(sh, {depth: .07, bevelEnabled: false}), u = e.attributes.uv, q = e.attributes.position, s = k === 'O' ? 1 : tri ? .86 : .82, cy = tri ? .43 : .5;
    for (let i = 0; i < u.count; i++) u.setXY(i, .5 + q.getX(i) / rad / 2 * s, cy + q.getY(i) / rad / 2 * s);
    const o = new THREE.Mesh(e, [new THREE.MeshStandardMaterial({map: f, color: 0xc9c9c9, roughness: .9}), new THREE.MeshStandardMaterial({color: 0xe9e4d8})]); o.rotation.x = -Math.PI / 2; o.position.y = .005; w.add(o);
    if (t[1]) { const b = new THREE.Mesh(cyl(rad + .055, rad + .055, .05), new THREE.MeshStandardMaterial({color: t[1] === 'r' ? RED : BLUE, roughness: .5})); b.position.y = .027; w.add(b); }
  }
  label(txt, bg, fg, size, y) {
    const t = paint(96, 96, x => { x.beginPath(); x.arc(48, 48, 43, 0, 7); x.fillStyle = bg; x.fill(); x.lineWidth = 6; x.strokeStyle = fg; x.stroke(); x.fillStyle = fg; x.font = '700 60px "Barlow Condensed",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 48, 51); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t})); s.scale.setScalar(size); s.position.y = y; s.renderOrder = 5; return s;
  }
  // stand-up piece: w turns to face its player, g does not
  piece(w, g, k, side, n) {
    const c = side === 'r' ? RED : side === 'b' ? BLUE : GOLD, grey = 0xdfe4ea, dark = 0x39434f, add = (geo, col, x, y, z, o) => { const q = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color: col, roughness: .55, ...o})); q.position.set(x, y, z); w.add(q); return q; };
    if ('BGOIK'.includes(k)) add(cyl(.46, .48, .07), k === 'I' || k === 'K' ? 0xc99a16 : c, 0, .035, 0);
    if (k === 'G') { add(box(.13, .5, .13), grey, .17, .32, .05); add(box(.25, .16, .25), c, .17, .62, .05); add(cyl(0, .19, .12, 4), dark, .17, .76, .05); add(box(.36, .2, .3), grey, -.15, .17, .05); add(box(.38, .06, .32), c, -.15, .29, .05); }
    else if (k === 'B') { add(cyl(.38, .42, .1), dark, 0, .12, 0); add(box(.1, .02, .5), 0xffffff, 0, .18, 0); [-1, 1].forEach(s => add(box(.07, .24, .5), c, s * .3, .22, 0)); add(cyl(0, .12, .26, 3), c, 0, .34, -.12); }
    else if (k === 'O') { add(cyl(.025, .025, 1.05, 8), dark, -.12, .58, 0); const q = new THREE.Mesh(new THREE.PlaneGeometry(.62, .42), new THREE.MeshBasicMaterial({color: 0xd9940f, side: THREE.DoubleSide})); q.position.set(.2, .88, 0); w.add(q); g.add(this.label(n, '#e8a900', '#16202e', .58, 1.42)); }
    else if (k === 'U') { add(cyl(0, .36, .5, 3), 0x55707a, 0, .26, 0); g.add(this.label('?', '#5d6b7c', '#ffffff', .42, .8)); }
    else if (k === 'E') { add(new THREE.OctahedronGeometry(.24), 0xffc400, 0, .36, 0, {emissive: 0x8a5200}); add(cyl(.3, .33, .06), 0xd98a00, 0, .03, 0); }
    else if (k === 'X') [.785, -.785].forEach((a, i) => { add(box(.95, .12, .17), 0xb9c1ca, 0, .1 + i * .02, 0).rotation.y = a; });
    else if (k === 'I') add(box(.34, .34, .34), 0x5b6674, 0, .26, 0);
    else if (k === 'K') { add(cyl(.2, .28, .5), 0x7a2230, 0, .32, 0); add(new THREE.SphereGeometry(.16, 12, 8), 0xd9b34a, 0, .66, 0); }
  }

  setStep(n) { this.step = n; if (this.steps) this.steps.forEach((g, i) => { g.visible = i <= n; }); this.mark(null); }
  // gold outline on the tapped hex
  mark(h) { if (this.mk) { drop(this.mk); this.mk = null; } if (h) { const [x, z] = place(h[0], h[1], this.m), q = this.mk = new THREE.Mesh(new THREE.RingGeometry(R * .84, R * .99, 6), new THREE.MeshBasicMaterial({color: 0xffd23f, side: THREE.DoubleSide, depthTest: false})); q.renderOrder = 9; q.rotation.x = -Math.PI / 2; q.position.set(x, this.y(h) + .02, z); this.g.add(q); } this.draw(); }
  pick(e) {
    if (!this.g) return null; const b = this.cv.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam);
    const i = rc.intersectObjects([this.top, this.side, ...this.steps.filter(g => g.visible)])[0]; let h = null;
    if (i) if (i.object === this.top) h = this.m.hex[Math.floor(i.faceIndex / 6)]; else if (i.object === this.side) h = this.m.hex[Math.floor(i.faceIndex / 12)]; else { let o = i.object; while (o && !o.userData.h) o = o.parent; h = o && o.userData.h; }
    this.mark(h); if (!h) return null; const t = this.at[h[0] + ',' + h[1]]; return {l: h[2], ter: h[5], tok: t && ORDER.indexOf(t.k) <= this.step ? t : null};
  }

  // red sits at the top edge of the printed map, blue at the bottom
  view(p, now) {
    this.pre = p; const a = this.cam.aspect, w = this.m.nc * S3 / 2 + 1, d = this.m.nr + 1, t = Math.tan(16 * Math.PI / 180), el = {top: 1.5695, tilt: .82, red: .55, blue: .55}[p], az = {top: 0, tilt: .5, red: Math.PI, blue: 0}[p];
    // move the camera until the whole board, tallest pieces included, just fits the frame
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), c = new THREE.PerspectiveCamera(32, a, .5, 500), tg = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3(), pts = []; let D = d * 2;
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) for (const y of [-.3, .9]) pts.push(new THREE.Vector3(x, y, z));
    for (let i = 0; i < 14; i++) {
      c.position.copy(dir).multiplyScalar(D).add(tg); c.lookAt(tg); c.updateMatrixWorld(); const q = pts.map(v => v.clone().project(c)), X = q.map(v => v.x), Y = q.map(v => v.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
      rt.setFromMatrixColumn(c.matrixWorld, 0); up.setFromMatrixColumn(c.matrixWorld, 1); if (p !== 'top') up.y = 0;
      tg.addScaledVector(rt, (x0 + x1) / 2 * D * t * a).addScaledVector(up, (y0 + y1) / 2 * D * t * (p === 'top' ? 1 : 1 / Math.max(.4, Math.sin(el)) / Math.max(.4, up.length()))); D *= .4 + .6 * Math.max((x1 - x0) / 1.9, (y1 - y0) / 1.86);
    }
    const to = dir.multiplyScalar(D); this.ct.maxDistance = D * 1.6;
    if (now || !this.ct.enableDamping) { this.cam.position.copy(to).add(tg); this.ct.target.copy(tg); this.fly = null; }
    else this.fly = {t0: performance.now(), a: new THREE.Spherical().setFromVector3(this.cam.position.clone().sub(this.ct.target)), b: new THREE.Spherical().setFromVector3(to), c: this.ct.target.clone(), d: tg};
    this.draw();
  }
  flyStep(t) {
    const f = this.fly, k = Math.min(1, Math.max(0, (t - f.t0) / 650)), e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e; let dt = f.b.theta - f.a.theta; dt = Math.atan2(Math.sin(dt), Math.cos(dt));
    this.ct.target.lerpVectors(f.c, f.d, e); this.cam.position.setFromSpherical(new THREE.Spherical(mix(f.a.radius, f.b.radius), mix(f.a.phi, f.b.phi), f.a.theta + dt * e)).add(this.ct.target); if (k === 1) this.fly = null;
  }
  turn(a) { this.fly = null; this.pre = ''; const p = this.cam.position.sub(this.ct.target); p.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); p.add(this.ct.target); this.draw(); }
}
