import { useEffect, useRef, useState } from 'react';

const base = import.meta.env.BASE_URL;

/* Frames share one composition; only the cat moves. */
const frames = ['cat-look', 'cat-screen', 'cat-paw', 'cat-stretch'] as const;
/* Which frame to show and for how long (ms), in order. */
const script: { f: number; ms: number }[] = [
  { f: 0, ms: 2800 },
  { f: 1, ms: 2400 },
  { f: 2, ms: 2200 },
  { f: 1, ms: 1800 },
  { f: 3, ms: 2400 },
  { f: 1, ms: 1600 },
];
const FADE = 700;

/** A small illustration of a cat beside a laptop showing a speech waveform. */
export function CatIllustration() {
  const ref = useRef<HTMLElement>(null);
  const [top, setTop] = useState(0);      // frame on top (fading in or fully shown)
  const [under, setUnder] = useState(0);  // frame kept visible underneath during a fade
  const [ready, setReady] = useState(false);

  // Preload every frame before any cycling starts.
  useEffect(() => {
    let left = frames.length;
    let alive = true;
    frames.forEach(n => {
      const img = new Image();
      img.onload = img.onerror = () => { if (--left === 0 && alive) setReady(true); };
      img.src = `${base}${n}.webp`;
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return;

    let step = 0;
    let visible = true;
    let hovered = false;
    let timer = 0;
    let fadeTimer = 0;

    let cur = 0;
    const show = (f: number) => {
      if (cur === f) return;
      setUnder(cur);
      setTop(f);
      cur = f;
      window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(() => setUnder(f), FADE + 50);
    };
    const tick = () => {
      if (!visible || hovered || document.hidden) { timer = window.setTimeout(tick, 600); return; }
      step = (step + 1) % script.length;
      show(script[step].f);
      timer = window.setTimeout(tick, script[step].ms);
    };
    timer = window.setTimeout(tick, script[0].ms);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 });
    io.observe(el);
    // When someone hovers or focuses, the cat looks back at them.
    const enter = () => { hovered = true; show(0); };
    const leave = () => { hovered = false; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    return () => {
      window.clearTimeout(timer); window.clearTimeout(fadeTimer); io.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ready]);

  return (
    <figure ref={ref} className="cat-illo">
      <div className="cat-paper">
        {frames.map((n, i) => (
          <img
            key={n}
            src={`${base}${n}.webp`}
            width="640" height="445"
            loading="lazy" decoding="async"
            alt={i === 0 ? 'Illustration of a gray tabby cat beside a laptop that shows a speech waveform' : ''}
            aria-hidden={i === 0 ? undefined : true}
            className={i === top ? 'on top' : i === under ? 'on' : ''}
          />
        ))}
      </div>
    </figure>
  );
}
