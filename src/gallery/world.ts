import * as THREE from 'three';
import { rooms, Z0, Z1, H, DOOR, DOOR_H, T, type Item, type Obj, type Txt, type WallName } from './exhibits';

/* A walk-in gallery drawn with unlit materials and baked-looking gradients, so it stays light on phones. */
export type FocusInfo = { index: number; total: number; item: Item; room: number };
type Opts = {
  reduced: boolean;
  onProgress(done: number, total: number): void;
  onRoom(i: number): void;
  onFocus(f: FocusInfo | null): void;
  onInteract(): void;
  insets(): { right: number; bottom: number };
};
type Placed = { item: Item; room: number; mesh: THREE.Mesh; center: THREE.Vector3; normal: THREE.Vector3; w: number; h: number };
type Walk = { pts: THREE.Vector2[]; s: number; total: number; speed: number; yaw: number | null; pitch: number; turn: number; y0: number; p0: number; eye: number };

const EYE = 1.6;
const SANS = '"Geist Variable", "Geist", system-ui, sans-serif';
const SERIF = '"Newsreader Variable", "Newsreader", Georgia, serif';
const TAU = Math.PI * 2;
const angleTo = (a: number, b: number) => ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const ease = (t: number) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
function rng(seed: number) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- canvas textures ---------- */
function canvas(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
}
function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function wallShade() {
  const [c, g] = canvas(4, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#d9d9d9'); gr.addColorStop(.12, '#f2f2f2'); gr.addColorStop(.45, '#ffffff'); gr.addColorStop(.86, '#e4e4e4'); gr.addColorStop(1, '#c4c4c4');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  return tex(c);
}
function radial(inner: string, outer: string) {
  const [c, g] = canvas(256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return tex(c);
}
function softRect() { // a blurred rectangle, for drop shadows
  const [c, g] = canvas(128, 128);
  g.filter = 'blur(10px)'; g.fillStyle = '#000'; g.fillRect(24, 24, 80, 80);
  return tex(c);
}
function wood() {
  const [c, g] = canvas(1024, 1024);
  const r = rng(7), rows = 8, rh = 1024 / rows;
  for (let i = 0; i < rows; i++) {
    let x = -r() * 500;
    while (x < 1024) {
      const len = 340 + r() * 520, l = 63 + r() * 7, hue = 31 + r() * 5;
      g.fillStyle = `hsl(${hue} 34% ${l}%)`; g.fillRect(x, i * rh, len, rh);
      for (let k = 0; k < 18; k++) {
        const y = i * rh + 4 + r() * (rh - 8);
        g.strokeStyle = `hsla(${hue} 40% ${l - 10 - r() * 10}% / ${.12 + r() * .18})`; g.lineWidth = .6 + r() * 1.4;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * .3, y + (r() - .5) * 8, x + len * .7, y + (r() - .5) * 8, x + len, y + (r() - .5) * 6); g.stroke();
      }
      g.fillStyle = 'rgba(70,45,25,.28)'; g.fillRect(x, i * rh, 2, rh);
      x += len;
    }
    g.fillStyle = 'rgba(70,45,25,.25)'; g.fillRect(0, i * rh, 1024, 2);
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const t = line ? `${line} ${word}` : word;
      if (g.measureText(t).width > max && line) { out.push(line); line = word; } else line = t;
    }
    out.push(line);
  }
  return out;
}
/** Wall lettering, as vinyl text on the wall: kicker, serif headline, optional large figure, body. */
function lettering(t: Txt, ink: string, accent: string) {
  const PX = 470, W = Math.round(t.width * PX), m = (v: number) => Math.round(v * PX);
  const big = t.style === 'title';
  const [, probe] = canvas(8, 8);
  type Line = { font: string; color: string; text: string; lh: number; gapBefore: number };
  const lines: Line[] = [];
  const add = (font: string, color: string, text: string, lh: number, gap: number) => {
    probe.font = font;
    wrap(probe, text, W).forEach((s, i) => lines.push({ font, color, text: s, lh, gapBefore: i === 0 ? gap : 0 }));
  };
  add(`600 ${m(.04)}px ${SANS}`, accent, t.kicker, m(.06), 0);
  add(`500 ${m(big ? .14 : .085)}px ${SERIF}`, ink, t.head, m(big ? .15 : .098), m(.03));
  if (t.big) add(`500 ${m(.2)}px ${SERIF}`, accent, t.big, m(.22), m(.05));
  add(`400 ${m(.038)}px ${SANS}`, ink, t.body, m(.058), m(big ? .07 : .05));
  if (big) { lines.push({ font: '', color: accent, text: '—rule', lh: m(.02), gapBefore: m(.06) }); }
  const Hpx = lines.reduce((s, l) => s + l.lh + l.gapBefore, 0) + m(.04);
  const [c, g] = canvas(W, Hpx);
  let y = 0;
  g.textBaseline = 'alphabetic';
  for (const l of lines) {
    y += l.gapBefore + l.lh;
    if (l.text === '—rule') { g.fillStyle = l.color; g.fillRect(0, y - l.lh, m(.5), Math.max(3, m(.008))); continue; }
    g.font = l.font; g.fillStyle = l.color; g.fillText(l.text, 0, y - l.lh * .24);
  }
  return { texture: tex(c), w: t.width, h: Hpx / PX };
}
function plaque(title: string, sub: string) {
  const PX = 900, W = Math.round(.32 * PX), pad = 18;
  const [, probe] = canvas(8, 8);
  probe.font = `600 21px ${SANS}`; const tl = wrap(probe, title, W - 2 * pad).slice(0, 3);
  probe.font = `400 18px ${SANS}`; const sl = wrap(probe, sub, W - 2 * pad).slice(0, 3);
  const Hpx = pad * 2 + tl.length * 27 + sl.length * 24 + 6;
  const [c, g] = canvas(W, Hpx);
  g.fillStyle = '#f8f6f1'; g.fillRect(0, 0, W, Hpx);
  let y = pad + 20;
  g.fillStyle = '#25302b'; g.font = `600 21px ${SANS}`; tl.forEach(s => { g.fillText(s, pad, y); y += 27; });
  y += 4; g.fillStyle = '#5b6862'; g.font = `400 18px ${SANS}`; sl.forEach(s => { g.fillText(s, pad, y); y += 24; });
  return { texture: tex(c), w: W / PX, h: Hpx / PX };
}

/* ---------- walls the works hang on ---------- */
function wallFrame(ri: number, name: WallName) {
  const r = rooms[ri], cx = (r.x0 + r.x1) / 2, halfLen = (-DOOR - Z0) - .7, halfZ = (Z0 - DOOR) / 2;
  const v = (x: number, z: number) => new THREE.Vector3(x, 0, z);
  switch (name) {
    case 'north': return { o: v(cx, Z0), along: v(1, 0), n: v(0, 1), len: r.x1 - r.x0 - 1.2 };
    case 'south': return { o: v(cx, Z1), along: v(-1, 0), n: v(0, -1), len: r.x1 - r.x0 - 1.2 };
    case 'east': return { o: v(r.x1 - T / 2, 0), along: v(0, 1), n: v(-1, 0), len: Z1 - Z0 - 1.2 };
    case 'west': return { o: v(r.x0 + T / 2, 0), along: v(0, -1), n: v(1, 0), len: Z1 - Z0 - 1.2 };
    case 'eastL': return { o: v(r.x1 - T / 2, halfZ), along: v(0, 1), n: v(-1, 0), len: halfLen };
    case 'eastR': return { o: v(r.x1 - T / 2, -halfZ), along: v(0, 1), n: v(-1, 0), len: halfLen };
    case 'westL': return { o: v(r.x0 + T / 2, halfZ), along: v(0, -1), n: v(1, 0), len: halfLen };
    case 'westR': return { o: v(r.x0 + T / 2, -halfZ), along: v(0, -1), n: v(1, 0), len: halfLen };
  }
}
const WALL_ORDER: WallName[] = ['westL', 'north', 'eastL', 'east', 'eastR', 'south', 'westR', 'west'];
/* plinths stand in two rows, leaving the middle of the room free to walk */
const plinthsAt = (ri: number) => {
  const r = rooms[ri], n = r.plinths?.length ?? 0, out: { x: number; z: number; n: number }[] = [];
  if (n === 1) return [{ x: (r.x0 + r.x1) / 2, z: -1.9, n: 1 }];
  const north = Math.ceil(n / 2), a = r.x0 + 1.7, b = r.x1 - 1.7;
  for (let k = 0; k < n; k++) {
    const row = k < north ? 0 : 1, m = row ? n - north : north, j = row ? k - north : k;
    out.push({ x: a + (b - a) * (m === 1 ? .5 : j / (m - 1)), z: row ? 1.9 : -1.9, n: row ? -1 : 1 });
  }
  return out;
};
const PLINTH = .56;
const benchAt = (ri: number) => { const r = rooms[ri]; return { x: (r.x0 + r.x1) / 2, z: .4, w: 2.4, d: .6 }; };

export class GalleryWorld {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(62, 1, .05, 120);
  private canvas: HTMLCanvasElement;
  private opts: Opts;
  private placed: Placed[] = [];
  private pick: THREE.Object3D[] = [];
  private floor!: THREE.Mesh;
  private ray = new THREE.Raycaster();
  private yaw = -Math.PI / 2;
  private pitch = 0;
  private walk: Walk | null = null;
  private keys = new Set<string>();
  private dirty = true;
  private raf = 0;
  private last = 0;
  private room = -1;
  private focused = -1;
  private drag: { x: number; y: number; id: number; moved: boolean; yaw: number; pitch: number } | null = null;
  private ro: ResizeObserver;
  private loaded = 0;
  private images = 0;
  private alive = true;
  private entered = false;
  private marker!: THREE.Mesh;
  private turning: { g: THREE.Group; room: number; phase: number; base: number }[] = [];
  private clock = 0;
  private shared = { wall: wallShade(), pool: radial('rgba(255,246,226,.55)', 'rgba(255,246,226,0)'), shadow: softRect() };

  constructor(c: HTMLCanvasElement, opts: Opts) {
    this.canvas = c;
    this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.camera.rotation.order = 'YXZ';
    this.scene.background = new THREE.Color('#ebe7df');
    this.scene.fog = new THREE.Fog('#ebe7df', 14, 46);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(c.parentElement ?? c);
  }

  async init() {
    try { await Promise.race([Promise.all([document.fonts.load(`500 40px ${SERIF}`), document.fonts.load(`400 20px ${SANS}`), document.fonts.load(`600 20px ${SANS}`)]), new Promise(r => setTimeout(r, 2500))]); } catch { /* fall back to system fonts */ }
    if (!this.alive) return;
    this.build();
    this.camera.position.set(rooms[0].x0 + 1.4, EYE, 0);
    this.pitch = .02;
    this.resize();
    this.bind();
    this.loop(performance.now());
  }

  /* ---------- building ---------- */
  private basic(color: THREE.ColorRepresentation, map?: THREE.Texture) {
    return new THREE.MeshBasicMaterial({ color, map: map ?? null });
  }
  private plane(w: number, h: number, mat: THREE.Material, pos: THREE.Vector3, normal: THREE.Vector3, parent: THREE.Object3D = this.scene) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.copy(pos);
    m.lookAt(pos.clone().add(normal));
    parent.add(m);
    return m;
  }
  private build() {
    const X0 = rooms[0].x0, X1 = rooms[rooms.length - 1].x1, W = X1 - X0, D = Z1 - Z0;
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    // floor and ceiling
    const wd = wood(); wd.repeat.set(W / 1.6, D / 1.6); wd.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.floor = this.plane(W, D, this.basic('#ffffff', wd), v(X0 + W / 2, 0, 0), v(0, 1, 0));
    this.plane(W, D, this.basic('#f3f1ec'), v(X0 + W / 2, H, 0), v(0, -1, 0));
    const edge = (() => { const [c, g] = canvas(4, 64); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(45,35,25,.32)'); gr.addColorStop(1, 'rgba(45,35,25,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); return tex(c); })();
    const edgeMat = new THREE.MeshBasicMaterial({ map: edge, transparent: true, depthWrite: false });
    const floorEdge = (x: number, z: number, len: number, alongX: boolean, inward: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len, .7), edgeMat);
      m.rotation.x = -Math.PI / 2;
      if (!alongX) m.rotation.z = Math.PI / 2;
      if (alongX && inward < 0) m.rotation.z = Math.PI;
      if (!alongX && inward < 0) m.rotation.z = -Math.PI / 2;
      m.position.set(x + (alongX ? 0 : inward * .35), .002, z + (alongX ? inward * .35 : 0));
      this.scene.add(m);
    };
    const skyMat = this.basic('#fffdf8'), trimMat = this.basic('#2f4a42'), lampMat = this.basic('#3a3a38'), lensMat = this.basic('#fff6dd');

    rooms.forEach((r, i) => {
      const cx = (r.x0 + r.x1) / 2, w = r.x1 - r.x0;
      const wallMat = this.basic(r.wall, this.shared.wall);
      const dark = new THREE.Color(r.wall).multiplyScalar(.86);
      const jambMat = this.basic(dark);
      // long walls
      this.plane(w, H, wallMat, v(cx, H / 2, Z0), v(0, 0, 1));
      this.plane(w, H, wallMat, v(cx, H / 2, Z1), v(0, 0, -1));
      floorEdge(cx, Z0, w, true, 1); floorEdge(cx, Z1, w, true, -1);
      for (const [z, n] of [[Z0 + .01, 1], [Z1 - .01, -1]] as const) this.plane(w, .1, trimMat, v(cx, .05, z), v(0, 0, n));
      // end walls: full on the outside, with a doorway between rooms
      for (const side of [-1, 1] as const) {
        const x = side < 0 ? r.x0 + T / 2 : r.x1 - T / 2, n = v(-side, 0, 0);
        const outer = (side < 0 && i === 0) || (side > 0 && i === rooms.length - 1);
        if (outer) { this.plane(D, H, wallMat, v(x, H / 2, 0), n); this.plane(D, .1, trimMat, v(x - side * .01, .05, 0), n); floorEdge(x, 0, D, false, -side); continue; }
        const seg = -DOOR - Z0;
        for (const zc of [Z0 + seg / 2, Z1 - seg / 2]) {
          this.plane(seg, H, wallMat, v(x, H / 2, zc), n);
          this.plane(seg, .1, trimMat, v(x - side * .01, .05, zc), n);
          floorEdge(x, zc, seg, false, -side);
        }
        this.plane(DOOR * 2, H - DOOR_H, wallMat, v(x, (H + DOOR_H) / 2, 0), n);
        // jambs and soffit
        const xm = side < 0 ? r.x0 : r.x1;
        if (side > 0) {
          this.plane(T, DOOR_H, jambMat, v(xm, DOOR_H / 2, -DOOR), v(0, 0, 1));
          this.plane(T, DOOR_H, jambMat, v(xm, DOOR_H / 2, DOOR), v(0, 0, -1));
          const s = this.plane(T, DOOR * 2, jambMat, v(xm, DOOR_H, 0), v(0, -1, 0)); s.rotation.z = Math.PI / 2;
        }
        // the next room's name above the door
        if (side > 0) {
          const nx = rooms[i + 1];
          const sign = lettering({ kind: 'text', style: 'panel', width: 2.4, kicker: `Room ${i + 1}`, head: nx.name, body: '', title: '', sub: '' }, r.ink, r.accent);
          const sh = sign.h * .62, sw = sign.w * .62;
          this.plane(sw, sh, new THREE.MeshBasicMaterial({ map: sign.texture, transparent: true }), v(x - .01, DOOR_H + .16 + sh / 2, 0), n);
        }
      }
      // skylight and ceiling track
      this.plane(w - 3, 2.2, skyMat, v(cx, H - .01, 0), v(0, -1, 0));
      for (const z of [Z0 + 1.6, Z1 - 1.6]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, .04, .05), lampMat);
        rail.position.set(cx, H - .08, z); this.scene.add(rail);
      }
      if (r.bench) {
        const b = benchAt(i);
        const top = new THREE.Mesh(new THREE.BoxGeometry(b.w, .08, b.d), this.basic('#a7845e'));
        top.position.set(b.x, .46, b.z); this.scene.add(top);
        for (const dx of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(.08, .42, b.d - .08), this.basic('#2f4a42'));
          leg.position.set(b.x + dx * (b.w / 2 - .2), .21, b.z); this.scene.add(leg);
        }
        this.plane(b.w + .8, b.d + .8, new THREE.MeshBasicMaterial({ map: this.shared.shadow, transparent: true, opacity: .35, depthWrite: false }), v(b.x, .003, b.z), v(0, 1, 0));
      }
      // hang the works
      for (const name of WALL_ORDER) {
        const items = r.walls[name];
        if (items?.length) this.hang(i, name, items, lampMat, lensMat);
      }
      if (r.plinths?.length) this.stand(i, r.plinths, lampMat, lensMat);
    });
    // outside the entrance: a closed door
    this.plane(1.8, 2.8, this.basic('#2f4a42'), v(rooms[0].x0 + T / 2 + .01, 1.4, 0), v(1, 0, 0));
    this.plane(.06, .5, this.basic('#c9b48a'), v(rooms[0].x0 + T / 2 + .02, 1.1, .7), v(1, 0, 0));
    // soft light for the objects on plinths (everything else is unlit)
    this.scene.add(new THREE.AmbientLight('#ffffff', 2.3));
    const sun = new THREE.DirectionalLight('#fff3df', 1.9); sun.position.set(-.4, 1, .55); this.scene.add(sun);
    this.marker = new THREE.Mesh(new THREE.RingGeometry(.16, .21, 40), new THREE.MeshBasicMaterial({ color: '#356b5d', transparent: true, opacity: 0, depthWrite: false }));
    this.marker.rotation.x = -Math.PI / 2;
    this.scene.add(this.marker);
  }

  private hang(ri: number, name: WallName, items: Item[], lampMat: THREE.Material, lensMat: THREE.Material) {
    const r = rooms[ri], f = wallFrame(ri, name);
    const prepared = items.map(item => {
      if (item.kind === 'text') { const l = lettering(item, r.ink, r.accent); return { item, w: l.w, h: l.h, texture: l.texture as THREE.Texture | null }; }
      let h = item.size, w = h * item.w / item.h;
      if (w > 2.9) { w = 2.9; h = w * item.h / item.w; }
      return { item, w, h, texture: null };
    });
    const sum = prepared.reduce((s, p) => s + p.w, 0);
    let gap = Math.min(1.1, (f.len - sum) / Math.max(1, prepared.length + 1));
    let k = 1;
    if (gap < .35) { gap = .35; k = Math.max(.5, (f.len - gap * (prepared.length - 1)) / sum); }
    let cursor = -(sum * k + gap * (prepared.length - 1)) / 2;
    for (const p of prepared) {
      const w = p.w * k, h = p.h * k;
      const along = cursor + w / 2;
      cursor += w + gap;
      const isText = p.item.kind === 'text';
      const cy = isText ? (p.item.kind === 'text' && p.item.style === 'title' ? 2.5 : 2.3) - h / 2 : Math.max(1.55, h / 2 + .62);
      const center = f.o.clone().addScaledVector(f.along, along).setY(cy);
      const g = new THREE.Group();
      g.position.copy(center).addScaledVector(f.n, .003);
      g.lookAt(g.position.clone().add(f.n));
      this.scene.add(g);
      let mesh: THREE.Mesh;
      if (p.texture) {
        mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: p.texture, transparent: true }));
        mesh.position.z = .004;
        g.add(mesh);
      } else {
        const it = p.item as Extract<Item, { kind: 'img' }>;
        const fw = it.frame === 'none' ? 0 : .045, mat = it.mat ? .09 : 0;
        const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
        // drop shadow and light pool
        add(new THREE.PlaneGeometry(w + 2 * (fw + mat) + .5, h + 2 * (fw + mat) + .5), new THREE.MeshBasicMaterial({ map: this.shared.shadow, transparent: true, opacity: r.ink === '#eef1ec' ? .5 : .32, depthWrite: false }), .03, -.06, .001);
        add(new THREE.PlaneGeometry(w + 1.8, h + 2.2), new THREE.MeshBasicMaterial({ map: this.shared.pool, transparent: true, depthWrite: false, opacity: r.ink === '#eef1ec' ? .55 : .9 }), 0, .35, .0015);
        if (fw) {
          const fm = this.basic(it.frame === 'white' ? '#f4f2ec' : '#3a2e24');
          const W2 = w + 2 * mat, H2 = h + 2 * mat;
          add(new THREE.BoxGeometry(W2 + 2 * fw, fw, .05), fm, 0, H2 / 2 + fw / 2, .025);
          add(new THREE.BoxGeometry(W2 + 2 * fw, fw, .05), fm, 0, -H2 / 2 - fw / 2, .025);
          add(new THREE.BoxGeometry(fw, H2, .05), fm, -W2 / 2 - fw / 2, 0, .025);
          add(new THREE.BoxGeometry(fw, H2, .05), fm, W2 / 2 + fw / 2, 0, .025);
          if (mat) add(new THREE.PlaneGeometry(W2, H2), this.basic('#fbfaf6'), 0, 0, .012);
          add(new THREE.PlaneGeometry(W2 + .002, H2 + .002), this.basic('#d9d5cc'), 0, 0, .008);
        }
        mesh = add(new THREE.PlaneGeometry(w, h), this.basic('#cfcac0'), 0, 0, fw ? .016 : .006);
        this.images++;
        new THREE.TextureLoader().load(it.src, t => {
          if (!this.alive) { t.dispose(); return; }
          t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
          const m = mesh.material as THREE.MeshBasicMaterial; m.map = t; m.color.set('#f6f3ee'); m.needsUpdate = true;
          this.progress();
        }, undefined, () => this.progress());
        // plaque under the work
        const pl = plaque(it.title, it.sub);
        add(new THREE.PlaneGeometry(pl.w, pl.h), new THREE.MeshBasicMaterial({ map: pl.texture }), -w / 2 - fw - mat + pl.w / 2, -h / 2 - fw - mat - .1 - pl.h / 2, .004);
        // a track light aimed at the work
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .22, 14), lampMat);
        const lp = center.clone().addScaledVector(f.n, 1.6).setY(H - .22);
        lamp.position.copy(lp); lamp.lookAt(center); lamp.rotateX(Math.PI / 2);
        this.scene.add(lamp);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(.05, 14), lensMat);
        lens.position.copy(lp).addScaledVector(center.clone().sub(lp).normalize(), .115); lens.lookAt(center);
        this.scene.add(lens);
      }
      mesh.userData.placed = this.placed.length;
      this.pick.push(mesh);
      this.placed.push({ item: p.item, room: ri, mesh, center, normal: f.n.clone(), w, h });
    }
  }
  private stand(ri: number, objs: Obj[], lampMat: THREE.Material, lensMat: THREE.Material) {
    const r = rooms[ri], dark = r.ink === '#eef1ec';
    const stone = this.basic(dark ? '#e7e3da' : '#f4f1ea'), stoneSide = this.basic(dark ? '#cfcabf' : '#e4e0d7');
    plinthsAt(ri).forEach((spot, k) => {
      const it = objs[k], h = it.size * 1.25, w = h * it.w / it.h;
      const ph = Math.max(.78, 1.32 - h / 2);
      // turned partly toward the doorway you come in from, so they read from the entrance too
      const n = new THREE.Vector3(-.5, 0, .87 * spot.n).normalize(), front = new THREE.Vector3(0, 0, spot.n);
      // plinth: lit top, slightly darker sides, a soft contact shadow
      const box = new THREE.Mesh(new THREE.BoxGeometry(PLINTH, ph, PLINTH), [stoneSide, stoneSide, stone, stone, stone, stoneSide]);
      box.position.set(spot.x, ph / 2, spot.z); this.scene.add(box);
      this.plane(PLINTH + .9, PLINTH + .9, new THREE.MeshBasicMaterial({ map: this.shared.shadow, transparent: true, opacity: dark ? .55 : .4, depthWrite: false }), new THREE.Vector3(spot.x, .003, spot.z), new THREE.Vector3(0, 1, 0));
      const pq = plaque(it.title, it.sub);
      const s = .62, face = new THREE.Vector3(spot.x, ph - .12 - pq.h * s / 2, spot.z + spot.n * (PLINTH / 2 + .002));
      this.plane(pq.w * s, pq.h * s, new THREE.MeshBasicMaterial({ map: pq.texture }), face, front);
      // the object, on a turntable
      const g = new THREE.Group();
      const center = new THREE.Vector3(spot.x, ph + .03 + h / 2, spot.z);
      g.position.copy(center); g.lookAt(center.clone().add(n));
      this.scene.add(g);
      const hit = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false }));
      g.add(hit);
      this.images++;
      this.relief(it, w, h).then(parts => {
        if (!this.alive) return;
        parts.forEach(m => g.add(m));
        this.progress();
      }, () => this.progress());
      this.turning.push({ g, room: ri, phase: k * 1.7, base: g.rotation.y });
      // a track light on the object
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .22, 14), lampMat);
      const lp = center.clone().addScaledVector(n, 1.4).setY(H - .22);
      lamp.position.copy(lp); lamp.lookAt(center); lamp.rotateX(Math.PI / 2); this.scene.add(lamp);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(.05, 14), lensMat);
      lens.position.copy(lp).addScaledVector(center.clone().sub(lp).normalize(), .115); lens.lookAt(center); this.scene.add(lens);
      hit.userData.placed = this.placed.length;
      this.pick.push(hit);
      this.placed.push({ item: it, room: ri, mesh: hit, center, normal: n, w, h });
    });
  }
  /* front and back surfaces pushed out by a depth map made from the photograph */
  private async relief(it: Obj, w: number, h: number) {
    const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
    const [map, dm] = await Promise.all([new THREE.TextureLoader().loadAsync(it.src), load(it.depth)]);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const [c, g] = canvas(dm.naturalWidth, dm.naturalHeight); g.drawImage(dm, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height).data, cw = c.width, ch = c.height;
    const sample = (u: number, v: number) => {
      const x = Math.min(cw - 1.001, Math.max(0, u * (cw - 1))), y = Math.min(ch - 1.001, Math.max(0, (1 - v) * (ch - 1)));
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, at = (xx: number, yy: number) => px[(yy * cw + xx) * 4] / 255;
      return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
    };
    const sx = 110, sy = Math.max(24, Math.round(sx * h / w));
    const geo = new THREE.PlaneGeometry(w, h, sx, sy);
    const pos = geo.attributes.position, uv = geo.attributes.uv, depth = Math.min(w, h) * .3;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, sample(uv.getX(i), uv.getY(i)) * depth);
    geo.computeVertexNormals();
    const mat = new THREE.MeshPhongMaterial({ map, alphaTest: .5, side: THREE.DoubleSide, shininess: it.shine ? 70 : 8, specular: it.shine ? '#6a645a' : '#161616' });
    const front = new THREE.Mesh(geo, mat);
    const back = new THREE.Mesh(geo, mat.clone()); back.scale.z = -1;
    (back.material as THREE.MeshPhongMaterial).color.set('#b9b2a8');
    return [front, back];
  }
  private progress() { this.loaded++; this.dirty = true; this.opts.onProgress(this.loaded, this.images); }
  get total() { return this.images; }

  /* ---------- input ---------- */
  private bind() {
    const c = this.canvas;
    c.addEventListener('pointerdown', this.onDown);
    c.addEventListener('pointermove', this.onMove);
    c.addEventListener('pointerup', this.onUp);
    c.addEventListener('pointercancel', this.onCancel);
    c.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }
  private onDown = (e: PointerEvent) => {
    if (!this.entered || this.drag) return;
    this.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, yaw: this.yaw, pitch: this.pitch };
    this.canvas.setPointerCapture(e.pointerId);
  };
  private onMove = (e: PointerEvent) => {
    const d = this.drag;
    if (d && d.id === e.pointerId) {
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) > 6) { d.moved = true; this.walk = null; this.opts.onInteract(); }
      if (d.moved) {
        const k = (this.camera.fov * Math.PI / 180) / this.canvas.clientHeight;
        this.yaw = d.yaw + dx * k;
        this.pitch = Math.max(-.7, Math.min(.6, d.pitch + dy * k));
        this.dirty = true;
      }
      return;
    }
    if (e.pointerType === 'mouse' && this.entered) {
      const hit = this.hit(e);
      this.canvas.style.cursor = hit && hit.object !== this.floor ? 'pointer' : 'grab';
    }
  };
  private onUp = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== e.pointerId) return;
    this.drag = null;
    if (d.moved) return;
    this.opts.onInteract();
    const hit = this.hit(e);
    if (!hit) return;
    if (hit.object === this.floor) { this.goPoint(hit.point.x, hit.point.z); return; }
    const i = hit.object.userData.placed;
    if (typeof i === 'number') this.focus(i);
  };
  private onCancel = () => { this.drag = null; };
  private onWheel = (e: WheelEvent) => {
    if (!this.entered) return;
    e.preventDefault();
    this.opts.onInteract();
    this.walk = null;
    this.step(-Math.sign(e.deltaY) * .45, 0);
    this.blur();
  };
  private onKey = (e: KeyboardEvent) => {
    if (!this.entered) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'Escape') { this.blur(); return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) {
      if ((tag === 'BUTTON' || tag === 'A') && k.startsWith('Arrow') && document.activeElement !== document.body && !(document.activeElement as HTMLElement).closest('.gal')) return;
      e.preventDefault();
      if (!this.keys.has(k)) { this.keys.add(k); this.walk = null; this.opts.onInteract(); this.blur(); }
    }
  };
  private onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); };
  private onBlur = () => { this.keys.clear(); };
  private hit(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.camera);
    const hits = this.ray.intersectObjects([...this.pick, this.floor], false);
    return hits.find(h => h.distance < 30) ?? null;
  }

  /* ---------- movement ---------- */
  private walkable(x: number, z: number) {
    const m = .45;
    const inRoom = rooms.some(r => x > r.x0 + m && x < r.x1 - m && z > Z0 + m && z < Z1 - m);
    const inDoor = rooms.some((r, i) => i < rooms.length - 1 && Math.abs(x - r.x1) < T / 2 + m + .01 && Math.abs(z) < DOOR - .3);
    if (!inRoom && !inDoor) return false;
    if (rooms.some((_, i) => plinthsAt(i).some(p => Math.abs(x - p.x) < PLINTH / 2 + .3 && Math.abs(z - p.z) < PLINTH / 2 + .3))) return false;
    return !rooms.some((r, i) => { if (!r.bench) return false; const b = benchAt(i); return Math.abs(x - b.x) < b.w / 2 + .3 && Math.abs(z - b.z) < b.d / 2 + .3; });
  }
  private step(fwd: number, side: number) {
    const p = this.camera.position;
    const dx = -Math.sin(this.yaw) * fwd + Math.cos(this.yaw) * side, dz = -Math.cos(this.yaw) * fwd - Math.sin(this.yaw) * side;
    if (this.walkable(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; }
    else if (this.walkable(p.x + dx, p.z)) p.x += dx;
    else if (this.walkable(p.x, p.z + dz)) p.z += dz;
    this.dirty = true;
  }
  private roomAt(x: number) { const i = rooms.findIndex(r => x < r.x1); return i < 0 ? rooms.length - 1 : i; }
  private route(x: number, z: number, yaw: number | null, pitch: number, eye = EYE) {
    const p = this.camera.position;
    const a = this.roomAt(p.x), b = this.roomAt(x), pts = [new THREE.Vector2(p.x, p.z)];
    if (a !== b) {
      const dir = b > a ? 1 : -1;
      for (let k = a; k !== b; k += dir) {
        const bx = dir > 0 ? rooms[k].x1 : rooms[k].x0;
        pts.push(new THREE.Vector2(bx - dir * 1.1, 0), new THREE.Vector2(bx + dir * 1.1, 0));
      }
    }
    pts.push(new THREE.Vector2(x, z));
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += pts[i].distanceTo(pts[i - 1]);
    if (this.opts.reduced) {
      p.set(x, eye, z);
      if (yaw !== null) this.yaw = yaw;
      this.pitch = pitch; this.walk = null; this.dirty = true;
      return;
    }
    this.walk = { pts, s: 0, total, speed: Math.max(2.6, total / 3.6), yaw, pitch, turn: 0, y0: this.yaw, p0: this.pitch, eye };
  }
  private goPoint(x: number, z: number) {
    if (!this.walkable(x, z)) return;
    this.blur();
    this.marker.position.set(x, .004, z);
    (this.marker.material as THREE.MeshBasicMaterial).opacity = .85;
    this.route(x, z, null, 0);
  }
  private tick(dt: number) {
    const s = dt / 1000;
    if (this.keys.size) {
      const k = this.keys, f = (k.has('w') || k.has('ArrowUp') ? 1 : 0) - (k.has('s') || k.has('ArrowDown') ? 1 : 0);
      const side = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
      const turn = (k.has('ArrowLeft') ? 1 : 0) - (k.has('ArrowRight') ? 1 : 0);
      this.yaw += turn * 1.7 * s;
      if (f || side) this.step(f * 2.6 * s, side * 2.2 * s);
      this.dirty = true;
    }
    const mk = this.marker.material as THREE.MeshBasicMaterial;
    if (mk.opacity > 0 && (!this.walk || this.walk.s >= this.walk.total)) { mk.opacity = Math.max(0, mk.opacity - s * 1.6); this.dirty = true; }
    const w = this.walk;
    if (w) {
      const p = this.camera.position;
      p.y += (w.eye - p.y) * Math.min(1, s * 2.5);
      if (w.s < w.total) {
        w.s = Math.min(w.total, w.s + w.speed * s * Math.min(1, .35 + w.s * .9) * Math.min(1, .25 + (w.total - w.s) * .8));
        let d = w.s, i = 1;
        while (i < w.pts.length - 1 && d > w.pts[i].distanceTo(w.pts[i - 1])) { d -= w.pts[i].distanceTo(w.pts[i - 1]); i++; }
        const a = w.pts[i - 1], b = w.pts[i], len = a.distanceTo(b) || 1, t = Math.min(1, d / len);
        p.x = a.x + (b.x - a.x) * t; p.z = a.y + (b.y - a.y) * t;
        const left = w.total - w.s;
        const travel = Math.atan2(-(b.x - a.x), -(b.y - a.y));
        const goal = w.yaw !== null && left < 1.6 ? w.yaw : travel;
        if (len > .01) this.yaw += angleTo(this.yaw, goal) * Math.min(1, s * 5);
        this.pitch += ((left < 1.6 ? w.pitch : 0) - this.pitch) * Math.min(1, s * 4);
        if (w.s >= w.total) { w.y0 = this.yaw; w.p0 = this.pitch; }
      } else {
        w.turn = Math.min(1, w.turn + s / .55);
        const e = ease(w.turn);
        if (w.yaw !== null) this.yaw = w.y0 + angleTo(w.y0, w.yaw) * e;
        this.pitch = w.p0 + (w.pitch - w.p0) * e;
        if (w.turn >= 1) { p.y = w.eye; this.walk = null; }
      }
      this.dirty = true;
    }
  }
  private loop = (now: number) => {
    if (!this.alive) return;
    const dt = this.last ? Math.min(now - this.last, 60) : 16;
    this.last = now;
    this.tick(dt);
    if (!this.opts.reduced && this.turning.length) {
      this.clock += dt / 1000;
      for (const t of this.turning) if (Math.abs(t.room - this.room) <= 1) { t.g.rotation.y = t.base + Math.sin(this.clock * .38 + t.phase) * .42; this.dirty = true; }
    }
    if (this.dirty) {
      const c = this.camera;
      c.rotation.set(this.pitch, this.yaw, 0);
      this.renderer.render(this.scene, c);
      this.dirty = false;
      const r = this.roomAt(c.position.x);
      if (r !== this.room) { this.room = r; this.opts.onRoom(r); }
    }
    this.raf = requestAnimationFrame(this.loop);
  };
  private resize() {
    const el = this.canvas.parentElement ?? this.canvas;
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < .8 ? 74 : 62;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  /* ---------- public ---------- */
  enter() {
    this.entered = true;
    this.canvas.style.cursor = 'grab';
    this.route(rooms[0].x0 + 3.2, 0, -Math.PI / 2, .04);
  }
  focus(i: number) {
    const n = this.placed.length;
    i = ((i % n) + n) % n;
    const pl = this.placed[i];
    const c = this.camera, el = this.canvas;
    const { right, bottom } = this.opts.insets();
    const Wpx = el.clientWidth, Hpx = el.clientHeight;
    const freeW = Math.max(.35, (Wpx - right) / Wpx), freeH = Math.max(.4, (Hpx - bottom - 70) / Hpx);
    const vf = c.fov * Math.PI / 180, tv = Math.tan(vf / 2), th = tv * c.aspect;
    const isObj = pl.item.kind === 'obj';
    const pad = pl.item.kind === 'text' ? 1.2 : isObj ? 2.1 : 1.32;
    const d = Math.max(isObj ? .95 : 1.2, Math.min(isObj ? 2.3 : 5.2, Math.max((pl.w * pad / 2) / (th * freeW), (pl.h * pad / 2 + (pl.item.kind === 'img' ? .22 : 0)) / (tv * freeH))));
    // look straight at the work (no tilt, so nothing leans), shifted so it sits where the card leaves room
    const right3 = new THREE.Vector3(pl.normal.z, 0, -pl.normal.x); // camera right when facing the work
    const sx = (right / Wpx) * th * d, sy = ((bottom + 70) / Hpx - .07) * tv * d;
    const pos = pl.center.clone().addScaledVector(pl.normal, d).addScaledVector(right3, sx);
    const yaw = Math.atan2(pl.normal.x, pl.normal.z);
    const eye = Math.max(.9, Math.min(2.7, pl.center.y - sy - (pl.item.kind === 'img' ? .1 : 0)));
    const pitch = 0;
    this.focused = i;
    this.route(pos.x, pos.z, yaw, pitch, eye);
    this.opts.onFocus({ index: i, total: n, item: pl.item, room: pl.room });
  }
  next() { this.focus(this.focused < 0 ? this.nearest() : this.focused + 1); }
  prev() { this.focus(this.focused < 0 ? this.nearest() : this.focused - 1); }
  blur() { if (this.focused >= 0) { this.focused = -1; this.opts.onFocus(null); } }
  goRoom(i: number) {
    const r = rooms[i];
    this.blur();
    this.route(r.x0 + (i === 0 ? 2.5 : 1.6), 0, -Math.PI / 2, 0);
  }
  private nearest() {
    const p = this.camera.position, f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    let best = 0, score = Infinity;
    this.placed.forEach((pl, i) => {
      const to = pl.center.clone().setY(EYE).sub(p);
      const s = to.length() * (1.6 - f.dot(to.clone().normalize()));
      if (s < score) { score = s; best = i; }
    });
    return best;
  }
  list() { return this.placed.map(p => ({ item: p.item, room: p.room })); }
  dispose() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    const c = this.canvas;
    c.removeEventListener('pointerdown', this.onDown); c.removeEventListener('pointermove', this.onMove);
    c.removeEventListener('pointerup', this.onUp); c.removeEventListener('pointercancel', this.onCancel);
    c.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('keydown', this.onKey); window.removeEventListener('keyup', this.onKeyUp); window.removeEventListener('blur', this.onBlur);
    this.scene.traverse(o => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      for (const mat of ([] as THREE.Material[]).concat(m.material)) { (mat as THREE.MeshBasicMaterial).map?.dispose(); mat.dispose(); }
    });
    Object.values(this.shared).forEach(t => t.dispose());
    this.renderer.dispose();
  }
}
