import { useCallback, useEffect, useRef, useState } from 'react';
import { FindingsStage, MOVE_MS, beats, type Chapter } from './findingsStage';
import './Findings.css';

const chapters: { id: Chapter; name: string; venue: string; href: string }[] = [
  { id: 1, name: 'Speakers', venue: 'Interspeech 2026', href: 'https://arxiv.org/abs/2604.14354' },
  { id: 2, name: 'Word categories', venue: 'EMNLP 2026', href: 'https://aclanthology.org/2026.emnlp-main.1535/' },
  { id: 3, name: 'Prosody', venue: 'ICASSP 2027, under review', href: 'https://arxiv.org/abs/2610.15181' },
];
const last = beats.length - 1;
const firstOf = (c: Chapter) => beats.findIndex(b => b.ch === c);
const checks = ['Right person', 'Real profile', 'Original categories'];
const kept: Record<number, boolean[]> = { 4: [true, true, true], 5: [true, true, false], 6: [false, true, true], 7: [false, false, false] };
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Three papers told by one set of moving dots. Plays once when it comes into view;
 *  with reduced motion it stays still and the button steps through the same scenes. */
export function Findings() {
  const fig = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<FindingsStage | null>(null);
  const pos = useRef({ beat: 0, t: 0 });
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [still] = useState(reduced);
  const touched = useRef(false);

  const paint = useCallback(() => {
    const { beat: b, t } = pos.current;
    chapters.forEach(c => {
      const own = beats.map((x, i) => ({ x, i })).filter(o => o.x.ch === c.id);
      const total = own.reduce((s, o) => s + o.x.ms, 0);
      const done = own.reduce((s, o) => s + (o.i < b ? o.x.ms : o.i === b ? Math.min(t, o.x.ms) : 0), 0);
      fig.current?.style.setProperty(`--p${c.id}`, String(done / total));
    });
  }, []);
  const go = useCallback((b: number) => {
    pos.current = { beat: b, t: still ? beats[b].ms : 0 };
    stage.current?.go(b, still);
    setBeat(b);
    paint();
  }, [paint, still]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const s = new FindingsStage(el);
    stage.current = s;
    s.go(pos.current.beat, true);
    const restyle = () => s.restyle();
    const ro = new ResizeObserver(restyle);
    ro.observe(el);
    const mo = new MutationObserver(restyle);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', restyle);
    document.fonts?.ready.then(restyle);
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting && !touched.current && !reduced()) { touched.current = true; setPlaying(true); }
    }, { threshold: .6 });
    io.observe(el);
    return () => { ro.disconnect(); mo.disconnect(); io.disconnect(); mq.removeEventListener('change', restyle); stage.current = null; };
  }, []);

  // The clock runs only while the stage is on screen; a dot move always finishes even if paused.
  useEffect(() => {
    if (!visible || still) return;
    let raf = 0, prev = 0;
    const tick = (now: number) => {
      const dt = prev ? Math.min(now - prev, 64) : 0;
      prev = now;
      const p = pos.current;
      stage.current?.step(dt);
      p.t += playing || p.t < MOVE_MS ? dt : 0;
      if (playing && p.t >= beats[p.beat].ms) {
        if (p.beat === last) { paint(); setPlaying(false); return; }
        go(p.beat + 1);
      }
      paint();
      if (playing || p.t < MOVE_MS) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible, still, go, paint]);

  const jump = (c: Chapter) => { touched.current = true; go(firstOf(c)); if (!still) setPlaying(true); };
  const press = () => {
    touched.current = true;
    if (still) { go(beat === last ? 0 : beat + 1); return; }
    if (playing) { setPlaying(false); return; }
    if (beat === last && pos.current.t >= beats[last].ms) go(0);
    setPlaying(true);
  };
  const b = beats[beat];
  const label = still ? (beat === last ? 'Start over' : 'Next step') : playing ? 'Pause' : beat === last ? 'Replay' : 'Play';
  const paper = chapters.find(c => c.id === b.ch);

  return <figure ref={fig} className="fd">
    <div className="fd-stage">
      <div className="fd-text">
        <div key={beat} className="fd-line">
          <p className="fd-head">{b.head}</p>
          <p className="fd-body">{b.text}</p>
        </div>
        {kept[beat] && <ul className="fd-checks">
          {checks.map((c, i) => <li key={c} className={kept[beat][i] ? 'is-kept' : ''}><span aria-hidden="true">{kept[beat][i] ? '✓' : '–'}</span>{c}<span className="sr-only">{kept[beat][i] ? ' kept' : ' lost'}</span></li>)}
        </ul>}
      </div>
      <canvas ref={canvas} className="fd-canvas" aria-hidden="true" />
      <div className="fd-tabs" role="group" aria-label="Choose a paper">
        {chapters.map(c => <button key={c.id} type="button" className={`fd-tab fd-tab-${c.id}`} aria-pressed={b.ch === c.id} onClick={() => jump(c.id)}>
          <b>{c.name}</b><span>{c.venue}</span>
        </button>)}
      </div>
    </div>
    <figcaption>
      <span>In the speaker test, dots are counts from the paper. In the other two, dots are illustrative and the printed numbers are the results.{' '}<a className="fd-read" href={paper?.href ?? '#/publications'}>{paper ? `Read the ${paper.venue.split(',')[0]} paper` : 'All papers and manuscripts'}</a></span>
      <button type="button" className="sv-replay" onClick={press}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d={playing ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M5 3.5v9l7-4.5z'} /></svg>{label}
      </button>
    </figcaption>
  </figure>;
}
