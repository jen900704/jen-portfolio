import { speechView as sv } from './speechView';

/* One set of 935 dots carries every scene. In the Interspeech scene the count is exact:
 * 6,545 segments / 7 = 935 dots, and each split in the paper's figure divides by 7 too.
 * In the EMNLP and ICASSP scenes the individual dots are illustrative; only the printed numbers are results. */
export const N = 935;
const SUB_A = 629;   // 4,403 segments: other people, always in training
const SWAP = 102;    // 714 segments: each of Subcontrol B, Subtarget and the test set
const TRAIN = SUB_A + SWAP;
const COLS = 55, ROWS = 17;      // 55 x 17 = 935
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export type Chapter = 0 | 1 | 2 | 3;
export type Beat = { ch: Chapter; ms: number; head: string; text: string };
export const beats: Beat[] = [
  { ch: 0, ms: 3400, head: 'One question, three tests', text: 'What are speech and language models responding to, and do their scores hold up?' },
  { ch: 1, ms: 4600, head: '189 people', text: '6,545 speech segments, one dot for every seven. Rose marks the 38 people the model will be tested on.' },
  { ch: 1, ms: 5600, head: '97.65% accuracy', text: 'Here 714 of the training segments come from the test speakers. The model has already heard them.' },
  { ch: 1, ms: 6400, head: '58.74% accuracy', text: 'Swap those for 714 segments from other people. The training set is the same size, but the test speakers are now new.' },
  { ch: 2, ms: 4600, head: 'Intact', text: 'Each row is a person, each column a LIWC word category. The bar on the left shows whose row it is.' },
  { ch: 2, ms: 4200, head: 'PCA-rotated', text: 'Same people, but the categories are mixed into new coordinates.' },
  { ch: 2, ms: 4400, head: 'Shuffled', text: 'Real profiles, given to the wrong person. The colors no longer match the bars.' },
  { ch: 2, ms: 4000, head: 'Random', text: 'Values drawn from each category’s range. No real profile is left.' },
  { ch: 2, ms: 5600, head: 'Interpretive, not predictive', text: 'Across five corpora in two languages, there was limited evidence that LIWC improves depression classification.' },
  { ch: 3, ms: 4800, head: 'Word by word', text: 'Each column is a speaker, each dot the prosody of one word. At this level the measure has low reliability.' },
  { ch: 3, ms: 4800, head: '.997 consistency', text: 'Averaged over many words, each speaker settles on a stable score.' },
  { ch: 3, ms: 6400, head: '.044 |ρ| with PHQ-8', text: 'Line the speakers up by depression severity, and the stable scores do not detectably follow it.' },
];
export const MOVE_MS = 1700;

/* ---------- deterministic pseudo-random data ---------- */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(n: number, seed: number) {
  const r = rng(seed), a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

const mix = shuffled(N, 3);            // spreads the Interspeech groups over the other scenes
const trainSlots = shuffled(TRAIN, 5);
const noise = (() => { const r = rng(11); return Float32Array.from({ length: N }, r); })();
const bend = (() => { const r = rng(12); return Float32Array.from({ length: N }, () => (r() - .5) * .5); })();

const wavePts = (() => {
  const r = rng(21), n = sv.wave.length;
  const cum: number[] = []; let sum = 0;
  sv.wave.forEach(([lo, hi]) => { sum += hi - lo + .012; cum.push(sum); });
  const key = sv.words.find(w => w.w.startsWith('speaker'));
  return Array.from({ length: N }, (_, i) => {
    const u = ((i + r()) / N) * sum;
    const k = Math.max(0, cum.findIndex(c => c >= u));
    const [lo, hi] = sv.wave[k], x = (k + r()) / n, t = x * sv.duration;
    return { x, y: lo + (hi - lo) * r(), key: !!key && t >= key.t0 && t < key.t1 };
  });
})();

/* Four versions of one illustrative person-by-category table. */
const colBase = (() => { const r = rng(31); return Array.from({ length: COLS }, () => .18 + r() * .5); })();
const intact = (() => {
  const r = rng(32);
  return Array.from({ length: ROWS }, () => {
    const a = r() * 6.28, f = .12 + r() * .3;
    return colBase.map((b, c) => Math.min(1, Math.max(.06, b + .32 * Math.sin(a + c * f) + (r() - .5) * .16)));
  });
})();
const rotated = (() => { // components ordered by variance, so size falls from left to right
  const r = rng(33);
  return Array.from({ length: ROWS }, () => colBase.map((_, c) => .1 + .9 * Math.exp(-c / 17) * (.25 + .75 * r())));
})();
const randomised = (() => { // each value comes from the same column of a random person
  const r = rng(34);
  return Array.from({ length: ROWS }, () => colBase.map((_, c) => intact[Math.floor(r() * ROWS)][c]));
})();
const wrongRow = Array.from({ length: ROWS }, (_, i) => (i * 5 + 8) % ROWS); // no row keeps its place

/* Speaker scores and a severity order whose rank correlation in this drawing is also about .044. */
const speakers = (() => { const r = rng(41); return Array.from({ length: COLS }, () => Math.max(-1, Math.min(1, gauss(r) * .42))); })();
const wordNoise = (() => {
  const r = rng(42);
  return Array.from({ length: COLS }, () => {
    const v = Array.from({ length: ROWS }, () => gauss(r) * .36), m = v.reduce((a, b) => a + b) / ROWS;
    return v.map(z => z - m);
  });
})();
function rankCorr(order: number[]) {
  const rank = [...speakers.keys()].sort((a, b) => speakers[a] - speakers[b]).reduce<number[]>((o, s, i) => { o[s] = i; return o; }, []);
  const d2 = order.reduce((s, o, i) => s + (o - rank[i]) ** 2, 0);
  return 1 - (6 * d2) / (COLS * (COLS * COLS - 1));
}
const severity = (() => {
  for (let s = 100; ; s++) { const o = shuffled(COLS, s); if (Math.abs(rankCorr(o) - .044) < .003) return o; }
})();

/* ---------- drawing ---------- */
type RGB = [number, number, number];
type Palette = { accent: RGB; rose: RGB; wave: RGB; faint: RGB; ink: RGB; line: RGB };
const F = 6; // x, y, radius, r, g, b
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/* Annotations fade with the dots: zones, first mark, second mark, table bars, speaker axis, severity axis. */
const NOTES: Record<number, number[]> = {
  2: [1, 1, 0, 0, 0, 0], 3: [1, 1, 1, 0, 0, 0],
  4: [0, 0, 0, 1, 0, 0], 5: [0, 0, 0, 1, 0, 0], 6: [0, 0, 0, 1, 0, 0], 7: [0, 0, 0, 1, 0, 0], 8: [0, 0, 0, 1, 0, 0],
  9: [0, 0, 0, 0, 1, 0], 10: [0, 0, 0, 0, 1, 0], 11: [0, 0, 0, 0, 0, 1],
};
const NONE = [0, 0, 0, 0, 0, 0];

export class FindingsStage {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private w = 0;
  private h = 0;
  private pal!: Palette;
  private font = 'sans-serif';
  private from = new Float32Array(N * F);
  private cur = new Float32Array(N * F);
  private to = new Float32Array(N * F);
  private nFrom = NONE;
  private nCur = NONE;
  private beat = 0;
  private at = MOVE_MS;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.restyle();
  }

  /** Re-read size and theme colors, then redraw the current beat in place. */
  restyle() {
    const st = getComputedStyle(this.canvas);
    const rgb = (v: string): RGB => {
      const n = parseInt(st.getPropertyValue(v).trim().slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    this.pal = { accent: rgb('--accent'), rose: rgb('--accent-2'), wave: rgb('--wave'), faint: rgb('--faint'), ink: rgb('--ink-2'), line: rgb('--line-strong') };
    this.font = st.fontFamily;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.w * dpr); this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layout(this.beat);
    this.from.set(this.to);
    this.draw();
  }

  go(beat: number, instant = false) {
    this.beat = beat;
    this.from.set(this.cur); this.nFrom = this.nCur;
    this.layout(beat);
    this.at = instant ? MOVE_MS : 0;
    this.draw();
  }

  step(dt: number) {
    if (this.at >= MOVE_MS) return;
    this.at = Math.min(MOVE_MS, this.at + dt);
    this.draw();
  }

  private zones() {
    const { w, h } = this, narrow = w < 640, areaH = h - 92;
    const R = Math.min(areaH / 2, w * .25), c = R / Math.sqrt(TRAIN), y = areaH / 2 + 4;
    return narrow
      ? { c, R, train: [w * .31, y], test: [w * .8, y - R * .55], out: [w * .8, y + R * .62], narrow }
      : { c, R, train: [w * .27, y], test: [w * .59, y], out: [w * .83, y], narrow };
  }
  private table() {
    const { w, h } = this, pad = w < 640 ? 14 : 28;
    return { x0: pad + 16, y0: 14, dx: (w - 2 * pad - 16) / (COLS - 1), dy: (h - 28) / (ROWS - 1), pad };
  }

  private layout(beat: number) {
    const { w, h, to, pal } = this;
    const put = (i: number, x: number, y: number, r: number, c: RGB) => { const k = i * F; to[k] = x; to[k + 1] = y; to[k + 2] = r; to[k + 3] = c[0]; to[k + 4] = c[1]; to[k + 5] = c[2]; };
    const spiral = (n: number, c: number) => { const r = c * Math.sqrt(n + .5), a = n * GOLDEN; return [Math.cos(a) * r, Math.sin(a) * r]; };

    if (beat === 0) {
      const pad = w < 640 ? 14 : 40, r = w < 640 ? 1.3 : 1.9;
      const amp = h * .42;
      wavePts.forEach((p, n) => put(mix[n], pad + p.x * (w - 2 * pad), h / 2 - p.y * amp, r, p.key ? pal.rose : pal.wave));
    } else if (beat === 1) {
      const c = Math.min((h - 24) / 2, w * .44) / Math.sqrt(N);
      mix.forEach((i, n) => { const [x, y] = spiral(n, c); put(i, w / 2 + x, h / 2 + y, c * .44, i >= TRAIN ? pal.rose : pal.wave); });
    } else if (beat <= 3) {
      const z = this.zones(), r = z.c * .44, heard = beat === 2;
      const inTrain = (slot: number) => { const [x, y] = spiral(trainSlots[slot], z.c); return [z.train[0] + x, z.train[1] + y]; };
      const pile = (o: number[], n: number) => { const [x, y] = spiral(n, z.c); return [o[0] + x, o[1] + y]; };
      for (let i = 0; i < SUB_A; i++) { const [x, y] = inTrain(i); put(i, x, y, r, pal.wave); }
      for (let n = 0; n < SWAP; n++) {
        const a = inTrain(SUB_A + n), b = pile(z.out, n), t = pile(z.test, n);
        const other = heard ? b : a, same = heard ? a : b;
        put(SUB_A + n, other[0], other[1], heard ? r * .6 : r * 1.12, heard ? pal.line : pal.accent);
        put(TRAIN + n, same[0], same[1], heard ? r * 1.12 : r * .6, heard ? pal.rose : mixRGB(pal.rose, pal.line, .6));
        put(TRAIN + SWAP + n, t[0], t[1], r * 1.12, pal.rose);
      }
    } else if (beat <= 8) {
      const g = this.table(), max = Math.min(g.dx, g.dy, 15) * .5;
      const small = Math.min(max * 1.25, g.dy * .45);
      const val = beat === 5 ? rotated : beat === 7 ? randomised : intact;
      for (let p = 0; p < ROWS; p++) for (let c = 0; c < COLS; c++) {
        const row = beat === 6 ? wrongRow[p] : p;
        put(mix[p * COLS + c], g.x0 + c * g.dx, g.y0 + row * g.dy, .5 + val[p][c] * (small - .5), beat === 7 ? pal.line : this.person(p));
      }
    } else {
      const g = this.axes(), narrow = w < 640;
      for (let s = 0; s < COLS; s++) for (let k = 0; k < ROWS; k++) {
        const col = beat === 11 ? severity[s] : s;
        const x = g.x0 + (col + .5) * (g.x1 - g.x0) / COLS, i = mix[s * ROWS + k];
        const y = (v: number) => g.mid - Math.max(-1, Math.min(1, v)) * g.amp;
        if (beat === 9) put(i, x + (noise[i] - .5) * 3, y(speakers[s] * .8 + wordNoise[s][k]), narrow ? 1.2 : 1.9, pal.rose);
        else put(i, x, y(speakers[s] * .8), narrow ? 2.6 : 4.4, pal.accent); // all of a speaker's words land on one point
      }
    }
  }
  private person(p: number): RGB { return mixRGB(this.pal.accent, this.pal.rose, p / (ROWS - 1)); }
  private axes() {
    const { w, h } = this, pad = w < 640 ? 14 : 40;
    return { x0: pad, x1: w - pad, mid: (h - 30) / 2, amp: (h - 54) / 2, base: h - 28 };
  }

  private draw() {
    const { ctx, w, h, cur, from, to, at } = this;
    ctx.clearRect(0, 0, w, h);
    const lag = .3;
    const whole = ease(at / MOVE_MS);
    const target = NOTES[this.beat] ?? NONE;
    this.nCur = this.nFrom.map((v, i) => v + (target[i] - v) * whole);
    this.notes();
    for (let i = 0; i < N; i++) {
      const k = i * F;
      const t = ease(Math.min(1, Math.max(0, (at / MOVE_MS - noise[i] * lag) / (1 - lag))));
      const dx = to[k] - from[k], dy = to[k + 1] - from[k + 1];
      const arc = Math.sin(Math.PI * t) * bend[i];
      cur[k] = from[k] + dx * t - dy * arc;
      cur[k + 1] = from[k + 1] + dy * t + dx * arc;
      for (let j = 2; j < F; j++) cur[k + j] = from[k + j] + (to[k + j] - from[k + j]) * t;
      ctx.fillStyle = `rgb(${cur[k + 3] | 0},${cur[k + 4] | 0},${cur[k + 5] | 0})`;
      ctx.beginPath();
      ctx.arc(cur[k], cur[k + 1], Math.max(.3, cur[k + 2]), 0, 6.2832);
      ctx.fill();
    }
  }

  private notes() {
    const { ctx, w, h, pal, nCur: [zone, first, second, bars, words, phq] } = this;
    const text = (s: string, x: number, y: number, align: CanvasTextAlign, c: RGB, a: number, weight = 400) => {
      ctx.font = `${weight} 12px ${this.font}`; ctx.textAlign = align; ctx.fillStyle = css(c, a); ctx.fillText(s, x, y);
    };
    if (zone > .01) {
      const z = this.zones(), small = z.c * Math.sqrt(SWAP);
      text('Training set: 5,117 segments', z.train[0], z.train[1] + z.R + 20, 'center', pal.ink, zone);
      text(z.narrow ? 'Test: 714' : 'Test set: 714 segments', z.test[0], z.test[1] + small + 18, 'center', pal.ink, zone);
      text(z.narrow ? 'Left out: 714' : 'Left out: 714 segments', z.out[0], z.out[1] + small + 18, 'center', pal.faint, zone);
      // accuracy axis, 0 to 100%
      const x0 = z.narrow ? 14 : 28, x1 = w - x0, y = h - 28, at = (v: number) => x0 + (x1 - x0) * v / 100;
      const hi = at(97.65), lo = hi + (at(58.74) - hi) * second;
      ctx.lineWidth = 1; ctx.strokeStyle = css(pal.line, zone);
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y - 4); ctx.lineTo(x0, y + 4); ctx.moveTo(x1, y - 4); ctx.lineTo(x1, y + 4); ctx.stroke();
      text('0%', x0, y + 18, 'left', pal.faint, zone); text(z.narrow ? '100%' : '100% accuracy', x1, y + 18, 'right', pal.faint, zone);
      if (second > .01) {
        ctx.lineWidth = 3; ctx.strokeStyle = css(pal.rose, .35 * second); ctx.beginPath(); ctx.moveTo(lo, y); ctx.lineTo(hi, y); ctx.stroke();
        ctx.fillStyle = css(pal.accent, second); ctx.beginPath(); ctx.arc(lo, y, 5.5, 0, 6.2832); ctx.fill();
        text('58.74% new speakers', lo, y + 18, 'center', pal.accent, second, 600);
      }
      ctx.fillStyle = css(pal.rose, first); ctx.beginPath(); ctx.arc(hi, y, 5.5, 0, 6.2832); ctx.fill();
      text('97.65% heard before', Math.min(hi + 8, x1), y - 12, 'right', pal.rose, first, 600);
    }
    if (bars > .01) {
      const g = this.table(), bh = Math.min(g.dy * .62, 11);
      for (let p = 0; p < ROWS; p++) { ctx.fillStyle = css(this.person(p), bars); ctx.fillRect(g.pad, g.y0 + p * g.dy - bh / 2, 4, bh); }
    }
    const axis = Math.max(words, phq);
    if (axis > .01) {
      const g = this.axes();
      ctx.lineWidth = 1; ctx.strokeStyle = css(pal.line, axis);
      ctx.beginPath(); ctx.moveTo(g.x0, g.base); ctx.lineTo(g.x1, g.base); ctx.stroke();
      text('55 example speakers, in no order', g.x0, g.base + 18, 'left', pal.faint, words);
      text('Lower PHQ-8', g.x0, g.base + 18, 'left', pal.faint, phq); text('Higher PHQ-8', g.x1, g.base + 18, 'right', pal.faint, phq);
    }
  }
}
