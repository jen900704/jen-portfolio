import { useEffect, useMemo, useRef, useState } from 'react';
import { speechView as sv } from './speechView';
import './SpeechView.css';

const W = 1000;
const WAVE_H = 100;
const PITCH_H = 100;
const [LO, HI] = sv.pitchRange;
const x = (t: number) => (t / sv.duration) * W;
const pct = (t: number) => `${(t / sv.duration) * 100}%`;
const fmt = (t: number) => `${t.toFixed(2)} s`;

function wavePath() {
  const n = sv.wave.length;
  const step = W / (n - 1);
  const top = sv.wave.map(([, hi], i) => `${(i * step).toFixed(1)},${(50 - hi * 47).toFixed(1)}`);
  const bottom = sv.wave.map(([lo], i) => `${(i * step).toFixed(1)},${(50 - lo * 47).toFixed(1)}`).reverse();
  return `M${top.join('L')}L${bottom.join('L')}Z`;
}
function pitchPaths() {
  const y = (hz: number) => PITCH_H - ((hz - LO) / (HI - LO)) * PITCH_H;
  return sv.pitch.map(seg => 'M' + seg.map(([t, hz]) => `${x(t).toFixed(1)},${y(hz).toFixed(1)}`).join('L'));
}
const guides = [200, 250].map(hz => ({ hz, top: `${(1 - (hz - LO) / (HI - LO)) * 100}%` }));
const bounds = Array.from(new Set(sv.words.flatMap(w => [w.t0, w.t1]))).sort((a, b) => a - b);

/** Praat-style view of one spoken question: pitch, waveform and an aligned word tier.
 *  A playhead sweeps once when the view comes into sight; afterwards the pointer can scrub it. */
export function SpeechView() {
  const fig = useRef<HTMLElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const wordEls = useRef<(HTMLSpanElement | null)[]>([]);
  const readout = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const [state, setState] = useState<'idle' | 'playing' | 'rest'>('idle');
  const wave = useMemo(wavePath, []);
  const pitch = useMemo(pitchPaths, []);

  const mark = (t: number | null) => {
    wordEls.current.forEach((el, i) => {
      const w = sv.words[i];
      el?.classList.toggle('is-on', t !== null && t >= w.t0 && t < w.t1);
    });
    if (readout.current) readout.current.textContent = t === null ? '' : fmt(Math.min(Math.max(t, 0), sv.duration));
  };
  const setHead = (p: number) => fig.current?.style.setProperty('--p', String(p));

  const play = () => {
    cancelAnimationFrame(raf.current);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setHead(1); mark(null); setState('rest'); return; }
    setState('playing');
    const ms = sv.duration * 1000;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const p = Math.min((now - t0) / ms, 1);
      setHead(p); mark(p * sv.duration);
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else { mark(null); setState('rest'); }
    };
    setHead(0);
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const el = fig.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setHead(1); setState('rest'); return; }
    setHead(0);
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { timer = window.setTimeout(play, 450); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A label that does not fit its interval (short words on a phone) becomes a dot, as in a dense TextGrid.
  useEffect(() => {
    const el = plot.current;
    if (!el) return;
    const fit = () => wordEls.current.forEach(w => {
      const label = w?.firstElementChild as HTMLElement | null;
      if (w && label) w.classList.toggle('is-tight', label.offsetWidth > w.clientWidth - 4);
    });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent) => {
    if (state !== 'rest' || e.pointerType !== 'mouse' || !plot.current) return;
    const r = plot.current.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width;
    if (f < 0 || f > 1) { onLeave(); return; }
    fig.current?.style.setProperty('--h', String(f));
    fig.current?.classList.add('is-scrub');
    mark(f * sv.duration);
  };
  const onLeave = () => {
    if (state !== 'rest') return;
    fig.current?.classList.remove('is-scrub');
    mark(null);
  };

  return <figure ref={fig} className={`sv sv-${state}`} onPointerMove={onMove} onPointerLeave={onLeave}>
    <div className="sv-grid">
      <span className="sv-label sv-l-pitch" aria-hidden="true">Pitch</span>
      <span className="sv-label sv-l-wave" aria-hidden="true">Waveform</span>
      <span className="sv-label sv-l-words" aria-hidden="true">Words</span>
      <div className="sv-plot" ref={plot} aria-hidden="true">
        <div className="sv-pitch">
          {guides.map(g => <span key={g.hz} className="sv-guide" style={{ top: g.top }}><i>{g.hz} Hz</i></span>)}
          <svg viewBox={`0 0 ${W} ${PITCH_H}`} preserveAspectRatio="none" className="sv-reveal">
            {pitch.map((d, i) => <path key={i} d={d} className="sv-f0" vectorEffect="non-scaling-stroke" />)}
          </svg>
        </div>
        <div className="sv-wave">
          <svg viewBox={`0 0 ${W} ${WAVE_H}`} preserveAspectRatio="none"><path d={wave} className="sv-wave-base" /></svg>
          <svg viewBox={`0 0 ${W} ${WAVE_H}`} preserveAspectRatio="none" className="sv-reveal"><path d={wave} className="sv-wave-ink" /></svg>
        </div>
        <div className="sv-words">
          {sv.words.map((w, i) => <span key={i} ref={el => { wordEls.current[i] = el; }}
            className={`sv-word${w.w.startsWith('symptoms') ? ' sv-key-a' : ''}${w.w.startsWith('speaker') ? ' sv-key-b' : ''}`}
            style={{ left: pct(w.t0), width: `${((w.t1 - w.t0) / sv.duration) * 100}%` }}><b className="sv-wl">{w.w}</b></span>)}
        </div>
        {bounds.map(b => <span key={b} className="sv-bound" style={{ left: pct(b) }} />)}
        <span className="sv-head" />
        <span className="sv-hover" />
      </div>
      <div className="sv-axis" aria-hidden="true">
        <span>0 s</span>
        <span className="sv-readout" ref={readout} />
        <span>{fmt(sv.duration)}</span>
      </div>
    </div>
    <figcaption>
      <span>“Is the model hearing symptoms, or the speaker?” The question behind my Interspeech 2026 paper, drawn as a speech view: pitch track, waveform, and word alignment. The signal is modeled, not a recording.</span>
      <button type="button" className="sv-replay" onClick={play} disabled={state === 'playing'}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" /></svg>Replay
      </button>
    </figcaption>
  </figure>;
}
