/* ==========================================================================
   UPRA — 3D engine
   Procedural soap bars (domed pillow form, engraved logo, mineral speckle,
   paper sleeve), studio lighting, interactive stages and rendered "photo"
   scenes. All assets are generated in the browser: no model files to load.
   ========================================================================== */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const LOGO_URL = 'assets/logo.svg';
const W = 2.4, H = 0.82, D = 1.55;          // bar dimensions (scene units)
const DOME = 0.34;                          // pillow dome amount
export const SOAP_HALF_HEIGHT = (H / 2) * (1 + DOME);

/* ---------- utilities ---------- */
export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}
function rng(seed) {                         // mulberry32, deterministic textures
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hashStr(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Side faces sample the texture's outer rows/columns (planar projection);
// fading the edges to a flat tone stops speckle being stretched into streaks.
function fadeEdges(x, w, h, color, frac = 0.06) {
  const sz = Math.round(w * frac);
  const grads = [[0, 0, sz, 0, 0, 0, sz, h], [w, 0, w - sz, 0, w - sz, 0, sz, h], [0, 0, 0, sz, 0, 0, w, sz], [0, h, 0, h - sz, 0, h - sz, w, sz]];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of grads) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, color); g.addColorStop(0.35, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(rx, ry, rw, rh);
  }
}
let logoImg = null;
export async function preloadLogo() {
  if (logoImg) return logoImg;
  logoImg = await new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = LOGO_URL;
  });
  return logoImg;
}
function logoSilhouette(width, color) {
  if (!logoImg) return null;
  const ratio = (logoImg.naturalHeight || 120) / (logoImg.naturalWidth || 360);
  const [c, x] = canvas(Math.round(width), Math.round(width * ratio));
  x.drawImage(logoImg, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return c;
}

/* ---------- geometry ---------- */
let soapGeo = null;
function soapGeometry() {
  if (soapGeo) return soapGeo;
  let g = new RoundedBoxGeometry(W, H, D, 10, 0.33);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = x / (W / 2), nz = z / (D / 2);
    const dome = Math.max(0, 1 - nx * nx) * Math.max(0, 1 - nz * nz);
    p.setY(i, y * (1 + DOME * dome));
    uv[i * 2] = x / W + 0.5;               // top-down planar projection
    uv[i * 2 + 1] = 0.5 - z / D;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  soapGeo = g;
  return g;
}

let leafGeo = null;
function leafGeometry() {
  if (leafGeo) return leafGeo;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.34, 0.22, 0.36, 0.78, 0, 1.15);
  s.bezierCurveTo(-0.36, 0.78, -0.34, 0.22, 0, 0);
  const g = new THREE.ShapeGeometry(s, 18);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, -x * x * 0.9 + Math.sin(y * 2.6) * 0.05 - y * y * 0.08);
    uv.setXY(i, x / 0.72 + 0.5, y / 1.15);
  }
  g.computeVertexNormals();
  leafGeo = g;
  return g;
}

let leafTex = null;
function leafMaterial(color = '#66753a') {
  if (!leafTex) {
    const [c, x] = canvas(256, 256);
    x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(255,255,230,0.9)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(128, 256); x.quadraticCurveTo(132, 128, 128, 0); x.stroke();
    x.lineWidth = 1.4; x.strokeStyle = 'rgba(240,240,200,0.6)';
    for (let i = 1; i < 9; i++) {
      const y = 256 - i * 28;
      x.beginPath(); x.moveTo(129, y); x.quadraticCurveTo(170, y - 22, 205, y - 50); x.stroke();
      x.beginPath(); x.moveTo(127, y); x.quadraticCurveTo(86, y - 22, 51, y - 50); x.stroke();
    }
    leafTex = tex(c);
  }
  return new THREE.MeshStandardMaterial({ color, map: leafTex, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
}

/* ---------- soap textures & materials ---------- */
const matCache = new Map();
function soapTextures(product) {
  const r = rng(hashStr(product.id));
  const CW = 1024, CH = Math.round(1024 * (D / W));

  // colour: base, soft marbling, fine mineral speckle
  const [cc, cx] = canvas(CW, CH);
  cx.fillStyle = product.color; cx.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 70; i++) {
    const x = r() * CW, y = r() * CH, rad = 40 + r() * 220;
    const g = cx.createRadialGradient(x, y, 0, x, y, rad);
    const light = r() > 0.5;
    g.addColorStop(0, light ? 'rgba(255,250,240,0.07)' : 'rgba(60,40,20,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g; cx.fillRect(0, 0, CW, CH);
  }
  cx.fillStyle = product.speck;
  for (let i = 0; i < 2600; i++) {
    cx.globalAlpha = 0.08 + r() * 0.35;
    cx.beginPath(); cx.arc(r() * CW, r() * CH, 0.4 + r() * 1.5, 0, Math.PI * 2); cx.fill();
  }
  cx.globalAlpha = 1;
  fadeEdges(cx, CW, CH, product.color);

  // bump: grain + engraved logo + stamped border
  const [bc, bx] = canvas(CW, CH);
  bx.fillStyle = '#9a9a9a'; bx.fillRect(0, 0, CW, CH);
  const img = bx.getImageData(0, 0, CW, CH);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 16; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  bx.putImageData(img, 0, 0);
  fadeEdges(bx, CW, CH, '#9a9a9a');
  bx.filter = 'blur(1.6px)';
  bx.strokeStyle = '#4a4a4a'; bx.lineWidth = 5;
  const m = 0.15;
  bx.beginPath();
  bx.roundRect(CW * m, CH * m, CW * (1 - 2 * m), CH * (1 - 2 * m), CH * 0.22);
  bx.stroke();
  const sil = logoSilhouette(CW * 0.44, '#3a3a3a');
  if (sil) bx.drawImage(sil, (CW - sil.width) / 2, (CH - sil.height) / 2);
  bx.filter = 'none';

  return { map: tex(cc), bump: tex(bc, false) };
}

export function soapMaterial(product) {
  if (matCache.has(product.id)) return matCache.get(product.id);
  const { map, bump } = soapTextures(product);
  const base = new THREE.Color(product.color);
  const dark = base.getHSL({ h: 0, s: 0, l: 0 }).l < 0.3;
  const mat = new THREE.MeshPhysicalMaterial({
    map, bumpMap: bump, bumpScale: 3,
    roughness: dark ? 0.66 : 0.58,
    sheen: 0.8, sheenRoughness: 0.75,
    sheenColor: base.clone().lerp(new THREE.Color('#fffaf0'), 0.55),
    clearcoat: 0.14, clearcoatRoughness: 0.5,
    envMapIntensity: 0.85,
  });
  // UPRA "Two Layers Bars": the lower layer of the bar takes a second colour.
  const layer2 = new THREE.Color(product.layer2 || '#f2ebde');
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uLayer2 = { value: layer2 };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vLayerY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLayerY = position.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uLayer2;\nvarying float vLayerY;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat layerT = smoothstep(-0.075, -0.055, vLayerY);\ndiffuseColor.rgb = mix(uLayer2, diffuseColor.rgb, layerT);');
  };
  matCache.set(product.id, mat);
  return mat;
}

/* ---------- retail carton, modelled on the UPRA pack ---------- */
const PW = 2.5, PH = 2.3, PD = 1.05;
export const PACK_HALF_HEIGHT = PH / 2;
const packCache = new Map();
function packFace(product, w, h) {
  const { color, ink, title, sub } = product.pack;
  const [c, x] = canvas(w, h);
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.12).getStyle());
  g.addColorStop(1, color);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const cx = w / 2;
  // white logo label
  const lw = w * 0.42, lh = lw * 0.46, lx = cx - lw / 2, ly = h * 0.05;
  x.fillStyle = '#f4f4f1'; x.beginPath(); x.roundRect(lx, ly, lw, lh, 18); x.fill();
  x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 2; x.stroke();
  if (logoImg) {
    const iw = lw * 0.8, ih = iw * ((logoImg.naturalHeight || 168) / (logoImg.naturalWidth || 300));
    x.drawImage(logoImg, cx - iw / 2, ly + (lh - ih) / 2, iw, ih);
  }
  x.fillStyle = ink;
  // product name
  let fs = 128;
  x.font = `600 ${fs}px "Oswald", "Arial Narrow", Arial, sans-serif`;
  while (x.measureText(title).width > w * 0.86 && fs > 60) { fs -= 4; x.font = `600 ${fs}px "Oswald", "Arial Narrow", Arial, sans-serif`; }
  x.fillText(title, cx, h * 0.42);
  x.font = '500 46px "Oswald", "Arial Narrow", Arial, sans-serif';
  x.fillText('— BATHING BAR —', cx, h * 0.495);
  // ornament
  x.strokeStyle = ink; x.lineWidth = 3;
  x.beginPath(); x.moveTo(cx - 170, h * 0.53); x.lineTo(cx - 20, h * 0.53); x.moveTo(cx + 20, h * 0.53); x.lineTo(cx + 170, h * 0.53); x.stroke();
  x.save(); x.translate(cx, h * 0.53); x.rotate(Math.PI / 4); x.fillStyle = ink; x.fillRect(-8, -8, 16, 16); x.restore();
  // subtitle
  x.font = '600 50px "Jost", Arial, sans-serif';
  x.fillText(sub, cx, h * 0.61);
  x.font = '400 26px "Jost", Arial, sans-serif';
  x.fillText('— With Kojic and Niacinamide —', cx, h * 0.65);
  // info panel
  const px = w * 0.06, py = h * 0.68, pw = w * 0.88, ph = h * 0.28;
  x.lineWidth = 3; x.beginPath(); x.roundRect(px, py, pw, ph, 16); x.stroke();
  const c1 = px + pw * 0.3, c2 = px + pw * 0.76;
  x.beginPath(); x.moveTo(c1, py); x.lineTo(c1, py + ph); x.moveTo(c2, py); x.lineTo(c2, py + ph); x.stroke();
  x.font = '400 26px "Jost", Arial, sans-serif';
  x.fillText('SUITABLE FOR', (px + c1) / 2, py + 50);
  x.font = '600 26px "Jost", Arial, sans-serif';
  x.fillText('ALL SKIN TYPES', (px + c1) / 2, py + 86);
  x.font = '600 23px "Jost", Arial, sans-serif';
  x.fillText(':: INFUSED WITH ::', (c1 + c2) / 2, py + 44);
  product.infused.forEach((ing, i) => x.fillText(ing.toUpperCase(), (c1 + c2) / 2, py + 82 + i * 34));
  x.font = '400 24px "Jost", Arial, sans-serif';
  x.fillText('NET WEIGHT', (c2 + px + pw) / 2, py + 50);
  x.font = '600 34px "Jost", Arial, sans-serif';
  x.fillText((product.weight || '').replace(' g', ' gm'), (c2 + px + pw) / 2, py + 94);
  return c;
}
function packMaterials(product) {
  if (packCache.has(product.id)) return packCache.get(product.id);
  const front = tex(packFace(product, 1000, 920));
  // sides & top: pack colour with the product name
  const side = (w, h, label) => {
    const [c, x] = canvas(w, h);
    x.fillStyle = product.pack.color; x.fillRect(0, 0, w, h);
    x.fillStyle = product.pack.ink; x.textAlign = 'center';
    let fs = Math.round(h * 0.28);
    const setF = () => (x.font = `600 ${fs}px "Oswald", "Arial Narrow", Arial, sans-serif`);
    setF(); while (x.measureText(label).width > w * 0.84 && fs > 10) { fs -= 2; setF(); }
    x.fillText(label, w / 2, h / 2 + fs * 0.35);
    return tex(c);
  };
  const lam = (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.7 });
  const sideT = side(420, 920 * (PD / PH) * 2.2, product.pack.title);
  const topT = side(1000, 420, 'UPRA · ' + product.pack.title);
  const mats = [lam(sideT), lam(sideT), lam(topT), lam(topT), lam(front), lam(front)];
  packCache.set(product.id, mats);
  return mats;
}
export function createPack(product, { shadow = false } = {}) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(PW, PH, PD, 2, 0.025), packMaterials(product));
  m.castShadow = shadow; m.receiveShadow = shadow;
  return m;
}

/* ---------- soap object ---------- */
export function createSoap(product, { shadow = false } = {}) {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(soapGeometry(), soapMaterial(product));
  mesh.castShadow = shadow; mesh.receiveShadow = shadow;
  mesh.name = 'bar';
  group.add(mesh);
  group.userData.product = product;
  return group;
}
export function setSoapProduct(group, product) {
  group.getObjectByName('bar').material = soapMaterial(product);
  group.userData.product = product;
}

let blobTex = null;
function blobShadow(opacity = 0.5) {
  if (!blobTex) {
    const [c, x] = canvas(256, 256);
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(45,28,16,1)');
    g.addColorStop(0.45, 'rgba(45,28,16,0.45)');
    g.addColorStop(1, 'rgba(45,28,16,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    blobTex = tex(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.scale.set(W * 1.5, D * 1.6, 1);
  return m;
}

function makeLeaf(color, scale = 1) {
  const m = new THREE.Mesh(leafGeometry(), leafMaterial(color));
  m.scale.setScalar(scale);
  return m;
}

/* ---------- renderer / studio ---------- */
function makeRenderer(canvasEl, { alpha = true, shadows = false, dpr = 2 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, dpr));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  if (shadows) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
  return r;
}
function studioEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return t;
}
function studioLights(scene) {
  const key = new THREE.DirectionalLight('#fff0dc', 2.4); key.position.set(3.5, 6, 4.5);
  const fill = new THREE.DirectionalLight('#e9efe0', 0.55); fill.position.set(-5, 2, 3);
  const rim = new THREE.DirectionalLight('#fff7ea', 1.6); rim.position.set(-1, 3.5, -6);
  scene.add(key, fill, rim, new THREE.HemisphereLight('#fffaf0', '#6b543d', 0.35));
}

/* Base stage: resize, visibility-paused render loop */
class Stage {
  constructor(canvasEl, opts = {}) {
    this.canvas = canvasEl;
    this.renderer = makeRenderer(canvasEl, opts);
    this.scene = new THREE.Scene();
    this.scene.environment = studioEnv(this.renderer);
    studioLights(this.scene);
    this.camera = new THREE.PerspectiveCamera(opts.fov || 30, 1, 0.1, 100);
    this.clock = new THREE.Clock();
    this.visible = true; this.alive = true;
    this._resize = () => this.resize();
    this.ro = new ResizeObserver(this._resize); this.ro.observe(canvasEl);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '100px' });
    this.io.observe(canvasEl);
    this.resize();
    const loop = () => {
      if (!this.alive) return;
      requestAnimationFrame(loop);
      if (!this.visible || document.hidden) { this.clock.getDelta(); return; }
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.update(dt, this.clock.elapsedTime);
      this.renderer.render(this.scene, this.camera);
    };
    requestAnimationFrame(loop);
  }
  resize() {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  update() {}
  dispose() {
    this.alive = false; this.ro.disconnect(); this.io.disconnect();
    this.renderer.dispose(); this.renderer.forceContextLoss();
  }
}

/* floating leaves orbiting the product */
function leafSwarm(count, radius, seed, color = '#66753a') {
  const r = rng(seed);
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const leaf = makeLeaf(r() > 0.5 ? color : '#7d8a4c', 0.32 + r() * 0.3);
    const a = (i / count) * Math.PI * 2 + r() * 0.5;
    leaf.userData = { a, rad: radius * (0.8 + r() * 0.4), y: (r() - 0.5) * 2.2, spin: (r() - 0.5) * 0.6, phase: r() * 6, speed: 0.08 + r() * 0.06 };
    leaf.rotation.set(r() * 3, r() * 3, r() * 3);
    g.add(leaf);
  }
  g.userData.tick = (t) => {
    for (const l of g.children) {
      const u = l.userData;
      const a = u.a + t * u.speed;
      l.position.set(Math.cos(a) * u.rad, u.y + Math.sin(t * 0.7 + u.phase) * 0.18, Math.sin(a) * u.rad * 0.55 - 0.4);
      l.rotation.x += u.spin * 0.004; l.rotation.y += u.spin * 0.006;
    }
  };
  return g;
}

/* ---------- HERO ---------- */
export class HeroStage extends Stage {
  constructor(canvasEl, product) {
    super(canvasEl, { fov: 28 });
    this.camera.position.set(0, 1.5, 9.2);
    this.soap = createSoap(product);
    this.soap.scale.setScalar(1.05);
    this.scene.add(this.soap);
    this.shadow = blobShadow(0.42); this.shadow.position.y = -1.45; this.scene.add(this.shadow);
    this.progress = 0; this.pointer = { x: 0, y: 0 }; this.cur = { rx: 0.18, ry: -0.6, x: 0, s: 1.05 };
    this.intro = 0;
    this._pm = (e) => { this.pointer.x = (e.clientX / innerWidth) * 2 - 1; this.pointer.y = (e.clientY / innerHeight) * 2 - 1; };
    window.addEventListener('pointermove', this._pm, { passive: true });
  }
  setProduct(p) { setSoapProduct(this.soap, p); }
  update(dt, t) {
    if (!document.body.classList.contains('is-loading')) this.intro = Math.min(1, this.intro + dt * 0.55);
    const ip = ease(this.intro);
    const p = ease(clamp01(this.progress));
    const wide = this.camera.aspect > 1.1;
    const target = {
      ry: -0.6 + Math.sin(t * 0.25) * 0.18 + p * Math.PI * 1.25 + (1 - ip) * -1.2,
      rx: 0.18 + p * 0.95,
      x: wide ? 0.75 + p * 1.85 : 0,
      s: (1.05 - p * 0.12) * (0.75 + 0.25 * ip),
    };
    const k = 1 - Math.pow(0.001, dt);
    for (const key in target) this.cur[key] += (target[key] - this.cur[key]) * k;
    const float = Math.sin(t * 0.9) * 0.1;
    this.soap.rotation.set(this.cur.rx, this.cur.ry, Math.sin(t * 0.6) * 0.04);
    this.soap.position.set(this.cur.x, (wide ? 0.15 : 0.75) + float + (1 - ip) * -0.6, 0);
    this.soap.scale.setScalar(this.cur.s);
    this.shadow.position.x = this.cur.x; this.shadow.position.y = wide ? -1.45 : -0.85;
    const sh = 1 - (float + 0.1) * 0.9;
    this.shadow.scale.set(W * 1.5 * sh, D * 1.6 * sh, 1);
    this.shadow.material.opacity = 0.42 * sh * ip;
    this.camera.position.z = Math.max(9.2, 6.2 / this.camera.aspect);
    this.camera.position.x += (this.pointer.x * 0.45 - this.camera.position.x) * 0.04;
    this.camera.position.y += (1.5 - this.pointer.y * 0.3 - this.camera.position.y) * 0.04;
    this.camera.lookAt(this.cur.x * 0.35, 0, 0);
  }
  dispose() { window.removeEventListener('pointermove', this._pm); super.dispose(); }
}

/* ---------- SHOWCASE (drag to rotate 360°) ---------- */
export class ShowcaseStage extends Stage {
  constructor(canvasEl, product, { leaves = true } = {}) {
    super(canvasEl, { fov: 26 });
    this.camera.position.set(0, 1.9, 8.6);
    this.camera.lookAt(0, 0, 0);
    this.soap = createSoap(product);
    this.scene.add(this.soap);
    this.shadow = blobShadow(0.45); this.shadow.position.y = -1.3; this.scene.add(this.shadow);
    this.rotY = -0.5; this.rotX = 0.2; this.vel = 0.004; this.dragging = false; this.hover = 0; this.hoverT = 0;
    this.trans = null; this.lastInteract = 0;
    const el = canvasEl;
    let lx = 0, ly = 0;
    el.addEventListener('pointerdown', (e) => { this.dragging = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); el.classList.add('is-grabbing'); });
    el.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      this.vel = dx * 0.008; this.rotY += this.vel;
      this.rotX = Math.max(-0.4, Math.min(1.35, this.rotX + dy * 0.006));
      this.lastInteract = performance.now();
    });
    const up = () => { this.dragging = false; el.classList.remove('is-grabbing'); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointerenter', () => (this.hover = 1));
    el.addEventListener('pointerleave', () => (this.hover = 0));
  }
  setProduct(product) {
    // compare with where we're heading, so a quick A → B → A doesn't end on B
    if (this.trans && !this.trans.swapped) { this.trans.product = product; return; }
    if (this.soap.userData.product?.id === product.id) return;
    this.trans = { t: 0, product, swapped: false };
  }
  update(dt, t) {
    this.camera.position.z = Math.max(8.6, 8.4 / this.camera.aspect); this.camera.lookAt(0, 0, 0);
    if (!this.dragging) {
      this.vel += ((this.hover ? 0.012 : 0.004) - this.vel) * 0.03;   // spins faster on hover, eases after a drag
      this.rotY += this.vel;
      if (performance.now() - this.lastInteract > 2500) this.rotX += (0.2 - this.rotX) * 0.02;
    }
    let s = 1, yOff = 0, spin = 0;
    if (this.trans) {
      this.trans.t += dt / 0.9;
      const tt = this.trans.t;
      if (tt < 0.5) { const k = ease(tt / 0.5); s = 1 - k * 0.55; yOff = -k * 0.6; spin = k * 2.2; }
      else {
        if (!this.trans.swapped) { setSoapProduct(this.soap, this.trans.product); this.trans.swapped = true; }
        const k = ease(Math.min(1, (tt - 0.5) / 0.5)); s = 0.45 + k * 0.55; yOff = (1 - k) * 0.8; spin = (1 - k) * -2.2;
      }
      if (tt >= 1) this.trans = null;
    }
    this.hoverT += (this.hover - this.hoverT) * 0.06;
    const float = Math.sin(t * 0.9) * 0.08 + this.hoverT * 0.12;
    this.soap.rotation.set(this.rotX, this.rotY + spin, 0);
    this.soap.position.y = 0.1 + float + yOff;
    this.soap.scale.setScalar(s);
    this.shadow.material.opacity = 0.45 * s * (1 - float * 0.8);
    if (this.leaves) this.leaves.userData.tick(t);
  }
}

/* ---------- product "photography" (offscreen renders) ---------- */
let snap = null;
function snapStage() {
  if (snap) return snap;
  const c = document.createElement('canvas');
  const renderer = makeRenderer(c, { alpha: true, dpr: 1 });
  const scene = new THREE.Scene();
  scene.environment = studioEnv(renderer);
  studioLights(scene);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const shadow = blobShadow(0.5); shadow.position.y = -0.62; scene.add(shadow);
  snap = { renderer, scene, camera, shadow, content: new THREE.Group() };
  scene.add(snap.content);
  return snap;
}
const GROUND = -0.62;
const VIEWS = {
  hero:  (p) => ({ cam: [0, 2.15, 6.8], look: [0, -0.05, 0], items: [{ product: p, rx: 0.06, ry: -0.55, y: 0 }] }),
  top:   (p) => ({ cam: [0, 2.15, 6.8], look: [0, -0.05, 0], ground: -0.9, items: [{ product: p, rx: 1.05, ry: 0.0, y: 0.1 }] }),
  pack:  (p) => ({ cam: [0.2, 2.5, 10.4], look: [0.1, 0.5, 0], items: [
    { pack: true, product: p, ry: -0.28, x: -0.45, y: GROUND + PACK_HALF_HEIGHT, z: -0.5 },
    { product: p, rx: 0, ry: 0.5, x: 0.75, y: GROUND + SOAP_HALF_HEIGHT * 0.85, z: 1.05, s: 0.85 }] }),
  stack: (p) => ({ cam: [0, 2.4, 7.8], look: [0, 0.35, 0], items: [
    { product: p, rx: 0, ry: -0.35, y: -0.05, s: 0.9 },
    { product: p, rx: 0, ry: 0.25, y: SOAP_HALF_HEIGHT * 2 * 0.9 - 0.02, s: 0.86, rz: 0.03 }] }),
};
export function snapshot(product, view = 'hero', size = 900) {
  const s = snapStage();
  const v = VIEWS[view](product);
  s.renderer.setSize(size, size, false);
  s.camera.aspect = 1; s.camera.updateProjectionMatrix();
  s.camera.position.set(...v.cam); s.camera.lookAt(...v.look);
  s.content.clear();
  for (const it of v.items) {
    const o = it.pack ? createPack(it.product) : createSoap(it.product);
    o.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
    o.scale.setScalar(it.s || 1);
    o.position.set(it.x || 0, it.y, it.z || 0);
    s.content.add(o);
  }
  s.shadow.position.y = v.ground ?? GROUND;
  s.shadow.scale.set(W * (view === 'pack' ? 2.3 : 1.55), D * (view === 'pack' ? 2.6 : 1.9), 1);
  s.renderer.render(s.scene, s.camera);
  return s.renderer.domElement.toDataURL('image/webp', 0.9);
}

/* ---------- lifestyle scene: stone, sunlight, towels, ceramics ---------- */
function stoneTexture(seed, base = '#e9dfcc', veins = true, w = 1024, h = 512) {
  const r = rng(seed);
  const [c, x] = canvas(w, h);
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const px = r() * w, py = r() * h, rad = 8 + r() * 90;
    const g = x.createRadialGradient(px, py, 0, px, py, rad);
    g.addColorStop(0, r() > 0.5 ? 'rgba(255,252,244,0.10)' : 'rgba(120,95,65,0.06)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  // travertine pores
  x.fillStyle = 'rgba(130,105,75,0.25)';
  for (let i = 0; i < 900; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 0.6 + r() * 3.4, 0.4 + r() * 1.1, 0, 0, Math.PI * 2); x.fill(); }
  if (veins) {
    x.strokeStyle = 'rgba(150,125,95,0.18)';
    for (let v = 0; v < 6; v++) {
      x.lineWidth = 0.6 + r() * 1.8;
      x.beginPath(); let px = 0, py = r() * h; x.moveTo(px, py);
      while (px < w) { px += 20 + r() * 40; py += (r() - 0.5) * 30; x.lineTo(px, py); }
      x.stroke();
    }
  }
  return tex(c);
}
function linenTexture(seed, base) {
  const r = rng(seed);
  const [c, x] = canvas(512, 512);
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 2) {
    x.fillStyle = `rgba(${r() > 0.5 ? '255,250,240' : '120,100,80'},${0.04 + r() * 0.08})`;
    x.fillRect(0, i, 512, 1); x.fillRect(i, 0, 1, 512);
  }
  x.fillStyle = 'rgba(160,140,110,0.5)';
  x.fillRect(0, 470, 512, 6); x.fillRect(0, 482, 512, 2);   // woven border stripe
  return tex(c);
}
function ceramic(color, rough = 0.32) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.7 });
}
function lathe(points, segs = 64) {
  return new THREE.LatheGeometry(points.map(([a, b]) => new THREE.Vector2(a, b)), segs);
}
function sprig(seed, leafColor = '#5f6e36') {
  const r = rng(seed);
  const g = new THREE.Group();
  const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.1, 1.2, 0.05), new THREE.Vector3(-0.15, 2.3, 0.1), new THREE.Vector3(0.25, 3.2, 0)];
  const curve = new THREE.CatmullRomCurve3(pts);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 6), new THREE.MeshStandardMaterial({ color: '#6d6a3e', roughness: 0.7 }));
  stem.castShadow = true; g.add(stem);
  for (let i = 0; i < 16; i++) {
    const t = 0.25 + (i / 16) * 0.75;
    const p = curve.getPoint(t);
    const leaf = makeLeaf(r() > 0.4 ? leafColor : '#76844a', 0.32 + r() * 0.12);
    leaf.position.copy(p);
    const side = i % 2 ? 1 : -1;
    leaf.rotation.set(-0.3 + r() * 0.3, r() * Math.PI * 2, side * (0.9 + r() * 0.4));
    leaf.castShadow = true; leaf.receiveShadow = true;
    g.add(leaf);
  }
  return g;
}

function buildLifestyle(products) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e8dcc8');
  scene.fog = new THREE.Fog('#e8dcc8', 14, 30);

  // stone counter & plaster wall
  const slab = new THREE.Mesh(new THREE.BoxGeometry(16, 0.6, 7.2),
    new THREE.MeshStandardMaterial({ map: stoneTexture(11, '#e6dac4'), roughness: 0.55, envMapIntensity: 0.6 }));
  slab.position.set(0, -0.3, 0.6); slab.receiveShadow = true; scene.add(slab);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 14),
    new THREE.MeshStandardMaterial({ map: stoneTexture(5, '#ece2d1', false, 1024, 1024), roughness: 0.95 }));
  wall.position.set(0, 5, -2.9); wall.receiveShadow = true; scene.add(wall);

  // soap dish + hero bar
  const dish = new THREE.Mesh(lathe([[0, 0], [1.05, 0], [1.28, 0.06], [1.38, 0.2], [1.33, 0.23], [1.16, 0.11], [0, 0.1]]), ceramic('#f5f0e7'));
  dish.scale.set(1.15, 1, 0.85); dish.position.set(-0.55, 0, 0.8);
  dish.castShadow = true; dish.receiveShadow = true; scene.add(dish);
  const s1 = createSoap(products[0], { shadow: true });
  s1.scale.setScalar(0.66); s1.position.set(-0.55, 0.1 + SOAP_HALF_HEIGHT * 0.66, 0.8); s1.rotation.set(0, 0.25, 0.04);
  scene.add(s1);

  // sleeved bar & stack
  const s2 = createSoap(products[1], { shadow: true });
  s2.scale.setScalar(0.62); s2.position.set(1.75, SOAP_HALF_HEIGHT * 0.62, 1.25); s2.rotation.y = -0.45; scene.add(s2);
  const pk = createPack(products[1], { shadow: true });
  pk.scale.setScalar(0.62); pk.position.set(1.85, PACK_HALF_HEIGHT * 0.62, -0.55); pk.rotation.y = -0.25; scene.add(pk);
  const s3 = createSoap(products[2], { shadow: true });
  s3.scale.setScalar(0.58); s3.position.set(3.4, SOAP_HALF_HEIGHT * 0.58, -0.35); s3.rotation.y = 0.3; scene.add(s3);
  const s4 = createSoap(products[3] || products[0], { shadow: true });
  s4.scale.setScalar(0.54); s4.position.set(3.35, SOAP_HALF_HEIGHT * 0.58 * 2 + SOAP_HALF_HEIGHT * 0.54 - 0.05, -0.3); s4.rotation.y = -0.15; scene.add(s4);

  // folded towels
  const towelMat = (c, seed) => new THREE.MeshStandardMaterial({ map: linenTexture(seed, c), roughness: 0.95 });
  [['#efe6d6', 0], ['#e2d4bd', 1], ['#efe6d6', 2]].forEach(([c, i]) => {
    const t = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.36, 1.8, 4, 0.16), towelMat(c, 30 + i));
    t.position.set(-3.6 + i * 0.05, 0.18 + i * 0.36, -0.6 - i * 0.03); t.rotation.y = 0.12 - i * 0.04;
    t.castShadow = true; t.receiveShadow = true; scene.add(t);
  });

  // vase with botanical sprig
  const vase = new THREE.Mesh(lathe([[0, 0], [0.42, 0], [0.55, 0.35], [0.52, 0.85], [0.3, 1.25], [0.24, 1.4], [0.27, 1.46], [0.2, 1.46]]),
    ceramic('#d9ccb3', 0.75));
  vase.position.set(1.0, 0, -1.6); vase.castShadow = true; vase.receiveShadow = true; scene.add(vase);
  const sp = sprig(4); sp.position.set(1.0, 1.25, -1.6); sp.rotation.z = -0.15; sp.scale.setScalar(0.9); scene.add(sp);

  // small ceramic tray of leaves
  for (let i = 0; i < 3; i++) {
    const l = makeLeaf('#6a7840', 0.5); l.rotation.set(-Math.PI / 2 + 0.15, 0, 1.2 + i * 0.5);
    l.position.set(0.3 + i * 0.75, 0.03 + i * 0.004, 2.3 - i * 0.25); l.scale.setScalar(0.38); l.castShadow = true; scene.add(l);
  }

  // warm window sunlight + leaf gobo (casts dappled shadows, sits out of frame)
  const sun = new THREE.DirectionalLight('#ffd8a6', 4.4);
  sun.position.set(-7, 8, 5); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const gobo = new THREE.Group();
  const r = rng(99);
  for (let i = 0; i < 46; i++) {
    const l = makeLeaf('#556633', 0.5 + r() * 0.5);
    l.position.set(-3.2 + (r() - 0.5) * 4.5, 6.6 + (r() - 0.5) * 1.2, 0.2 + (r() - 0.5) * 3);
    l.rotation.set(r() * 3, r() * 3, r() * 3);
    l.castShadow = true; gobo.add(l);
  }
  scene.add(gobo);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#8a7155', 0.3));
  const bounce = new THREE.DirectionalLight('#f3e6d0', 0.3); bounce.position.set(5, 2, 6); scene.add(bounce);
  const top = (o, s) => o.position.clone().add(new THREE.Vector3(0, SOAP_HALF_HEIGHT * s, 0));
  scene.userData.anchors = [
    { id: products[0].id, at: top(s1, 0.66) },
    { id: products[1].id, at: top(s2, 0.62) },
    { id: (products[3] || products[0]).id, at: top(s4, 0.54) },
  ];
  return scene;
}

const SHOTS = {
  lifestyle: { pos: [0.4, 2.3, 8.2], look: [0.2, 0.55, 0], fov: 34 },
  macro:     { pos: [-0.35, 4.2, 3.4], look: [-0.5, 0.15, 0.7], fov: 30 },
  story:     { pos: [3.1, 1.9, 5.6], look: [2.05, 0.5, 0.2], fov: 30 },
};
let lifeScene = null, lifeRenderer = null;
export function renderShot(products, shot, width, height) {
  if (!lifeRenderer) {
    lifeRenderer = makeRenderer(document.createElement('canvas'), { alpha: false, shadows: true, dpr: 1 });
    lifeRenderer.toneMappingExposure = 1.0;
  }
  if (!lifeScene) {
    lifeScene = buildLifestyle(products);
    lifeScene.environment = studioEnv(lifeRenderer);
  }
  const cfg = SHOTS[shot];
  const cam = new THREE.PerspectiveCamera(cfg.fov, width / height, 0.1, 60);
  cam.position.set(...cfg.pos); cam.lookAt(...cfg.look);
  lifeRenderer.setSize(width, height, false);
  lifeRenderer.render(lifeScene, cam);
  cam.updateMatrixWorld();
  const anchors = lifeScene.userData.anchors.map(({ id, at }) => {
    const v = at.clone().project(cam);
    return { id, x: ((v.x + 1) / 2) * 100, y: ((1 - v.y) / 2) * 100 };
  });
  return { url: lifeRenderer.domElement.toDataURL('image/webp', 0.88), anchors };
}


/* ---------------------------------------------------------------------------
   Product "photo": one bar on a stone block in the sunlit bathroom set.
   Used as stand-in photography until real product photos are supplied.
   variant 'card' = bar only, 'pack' = bar with its carton behind.
--------------------------------------------------------------------------- */
let photoScene = null, photoGroup = null;
function buildPhotoSet(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e8dcc8');
  scene.fog = new THREE.Fog('#e8dcc8', 12, 26);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(16, 0.6, 7.2),
    new THREE.MeshStandardMaterial({ map: stoneTexture(11, '#e6dac4'), roughness: 0.55, envMapIntensity: 0.6 }));
  slab.position.set(0, -0.3, 0.6); slab.receiveShadow = true; scene.add(slab);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 14),
    new THREE.MeshStandardMaterial({ map: stoneTexture(5, '#ece2d1', false, 1024, 1024), roughness: 0.95 }));
  wall.position.set(0, 5, -2.9); wall.receiveShadow = true; scene.add(wall);
  const block = new THREE.Mesh(new RoundedBoxGeometry(2.7, 0.62, 2.0, 4, 0.08),
    new THREE.MeshStandardMaterial({ map: stoneTexture(23, '#ddd0b8'), roughness: 0.7 }));
  block.position.set(0.15, 0.31, 0.7); block.rotation.y = -0.12; block.castShadow = true; block.receiveShadow = true; scene.add(block);
  const vase = new THREE.Mesh(lathe([[0, 0], [0.42, 0], [0.55, 0.35], [0.52, 0.85], [0.3, 1.25], [0.24, 1.4], [0.27, 1.46], [0.2, 1.46]]), ceramic('#d9ccb3', 0.75));
  vase.position.set(2.3, 0, -1.3); vase.castShadow = true; vase.receiveShadow = true; scene.add(vase);
  const sp = sprig(4); sp.position.set(2.3, 1.25, -1.3); sp.rotation.z = -0.25; sp.scale.setScalar(1.05); scene.add(sp);
  for (let i = 0; i < 3; i++) {
    const l = makeLeaf('#6a7840', 0.5); l.rotation.set(-Math.PI / 2 + 0.15, 0, 1.1 + i * 0.6);
    l.position.set(-1.6 + i * 0.5, 0.03 + i * 0.004, 2.0 - i * 0.2); l.scale.setScalar(0.36); l.castShadow = true; scene.add(l);
  }
  const sun = new THREE.DirectionalLight('#ffd8a6', 4.2);
  sun.position.set(-7, 8, 5); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const gobo = new THREE.Group(), r = rng(77);
  for (let i = 0; i < 40; i++) {
    const l = makeLeaf('#556633', 0.5 + r() * 0.5);
    l.position.set(-3 + (r() - 0.5) * 4.5, 6.6 + (r() - 0.5) * 1.2, 0.2 + (r() - 0.5) * 3);
    l.rotation.set(r() * 3, r() * 3, r() * 3); l.castShadow = true; gobo.add(l);
  }
  scene.add(gobo);
  scene.add(new THREE.HemisphereLight('#fff6e6', '#8a7155', 0.32));
  const bounce = new THREE.DirectionalLight('#f3e6d0', 0.35); bounce.position.set(5, 2, 6); scene.add(bounce);
  scene.environment = studioEnv(renderer);
  return scene;
}
export function renderPhoto(product, variant = 'card', width = 640, height = 680) {
  if (!lifeRenderer) {
    lifeRenderer = makeRenderer(document.createElement('canvas'), { alpha: false, shadows: true, dpr: 1 });
    lifeRenderer.toneMappingExposure = 1.0;
  }
  if (!photoScene) photoScene = buildPhotoSet(lifeRenderer);
  if (photoGroup) photoScene.remove(photoGroup);
  photoGroup = new THREE.Group();
  const bar = createSoap(product, { shadow: true });
  bar.scale.setScalar(0.78); bar.position.set(0.15, 0.62 + SOAP_HALF_HEIGHT * 0.78, 0.75); bar.rotation.set(0, 0.38, 0);
  photoGroup.add(bar);
  if (variant === 'pack') {
    const pk = createPack(product, { shadow: true });
    pk.scale.setScalar(0.8); pk.position.set(-1.35, PACK_HALF_HEIGHT * 0.8, -0.55); pk.rotation.y = 0.32;
    photoGroup.add(pk);
  }
  photoScene.add(photoGroup);
  const wide = width / height;
  const cam = new THREE.PerspectiveCamera(variant === 'pack' ? 36 : 30, wide, 0.1, 60);
  if (variant === 'pack') { cam.position.set(0.3, 2.7, 6.8 / Math.min(1.1, Math.max(0.7, wide))); cam.lookAt(-0.6, 0.95, 0.2); }
  else { cam.position.set(0.5, 2.6, 5.6); cam.lookAt(0.1, 0.95, 0.6); }
  lifeRenderer.setSize(width, height, false);
  lifeRenderer.render(photoScene, cam);
  return lifeRenderer.domElement.toDataURL('image/webp', 0.86);
}
