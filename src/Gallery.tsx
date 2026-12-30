import { useEffect, useRef, useState } from 'react';
import { rooms, type Item } from './gallery/exhibits';
import { GalleryWorld, type FocusInfo } from './gallery/world';
import './Gallery.css';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
const count = rooms.reduce((n, r) => n + Object.values(r.walls).reduce((m, l) => m + (l?.length ?? 0), 0), 0);
const roomLabel = (i: number) => (i === 0 ? 'Entrance' : `Room ${i} · ${rooms[i].name}`);
const isExternal = (h: string) => /^https?:/.test(h);

function Links({ item }: { item: Item }) {
  if (!item.links?.length) return null;
  return <div className="gal-links">{item.links.map(l => <a key={l.href} className="btn-xs" href={l.href} {...(isExternal(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label}</a>)}</div>;
}

/** The whole site as a walk-in gallery: three.js rooms with an HTML layer for labels and controls. */
export default function Gallery() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<GalleryWorld | null>(null);
  const [mode, setMode] = useState<'walk' | 'list'>(() => (webgl() ? 'walk' : 'list'));
  const [progress, setProgress] = useState<[number, number]>([0, 1]);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [room, setRoom] = useState(0);
  const [focus, setFocus] = useState<FocusInfo | null>(null);
  const [touring, setTouring] = useState(false);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    if (mode !== 'walk' || !canvas.current) return;
    let w: GalleryWorld;
    try {
      w = new GalleryWorld(canvas.current, {
        reduced: reduced(),
        onProgress: (d, t) => setProgress([d, t]),
        onRoom: setRoom,
        onFocus: setFocus,
        onInteract: () => { setTouring(false); setHint(false); },
        insets: () => (window.innerWidth > 720 ? { right: 412, bottom: 0 } : { right: 0, bottom: Math.min(window.innerHeight * .46, 330) + 10 }),
      });
    } catch { queueMicrotask(() => setMode('list')); return; }
    world.current = w;
    w.init().then(() => setReady(true));
    return () => { w.dispose(); world.current = null; setReady(false); setEntered(false); setFocus(null); };
  }, [mode]);

  // Guided tour: move to the next work after a pause long enough to read its label.
  useEffect(() => {
    if (!touring) return;
    const words = focus ? `${focus.item.text ?? ''} ${focus.item.title}`.split(' ').length : 0;
    const t = window.setTimeout(() => world.current?.next(), focus ? Math.min(14000, 3800 + words * 170) : 200);
    return () => clearTimeout(t);
  }, [touring, focus]);

  useEffect(() => { if (!hint || !entered) return; const t = window.setTimeout(() => setHint(false), 9000); return () => clearTimeout(t); }, [hint, entered]);

  // go back to the page the visitor came from, or home
  const leave = () => { location.hash = sessionStorage.getItem('gal-from') || '#/'; };
  const enter = () => { setEntered(true); world.current?.enter(); };
  const [done, total] = progress;
  const pct = ready ? Math.round((done / Math.max(1, total)) * 100) : 0;

  if (mode === 'list') return <section className="page gal-list" aria-label="Gallery, list view">
    <header className="p-title t-teal">
      <p className="p-kicker">Gallery</p>
      <h1>A walk through my work</h1>
      <p className="p-lede">Six rooms of research, tools, clinical training and art, listed in the order you would walk them.</p>
      {webgl() && <div className="row-actions"><button type="button" className="btn-pill solid" onClick={() => setMode('walk')}>Walk through in 3D</button></div>}
    </header>
    {rooms.map((r, i) => <div key={r.name} className="block">
      <div className="s-head"><h2>{roomLabel(i)}</h2></div>
      <ul className="gal-list-items">
        {[...Object.values(r.walls).flat(), ...(r.plinths ?? [])].map((it, k) => it && <li key={k} className={it.kind !== 'text' ? 'is-img' : ''}>
          {it.kind === 'img' && <img src={it.src} alt={`${it.title}: ${it.sub}`} width={it.w} height={it.h} loading="lazy" />}
          {it.kind === 'obj' && <img src={it.photo} alt={`${it.title}: ${it.sub}`} loading="lazy" />}
          <div>
            <p className="eyebrow-sm">{it.sub}</p>
            <h3>{it.title}</h3>
            {it.kind === 'text' && it.big && <p className="gal-big">{it.big}</p>}
            {it.text && <p>{it.text}</p>}
            <Links item={it} />
          </div>
        </li>)}
      </ul>
    </div>)}
  </section>;

  return <section className={`gal${entered ? ' is-in' : ''}${focus ? ' has-card' : ''}`} aria-label="Gallery">
    <canvas ref={canvas} className="gal-canvas" aria-hidden="true" />
    <p className="sr-only">A three-dimensional gallery of {count} works and wall texts in six rooms. The list view shows the same content as text.</p>

    {!entered && <div className="gal-splash">
      <div className="gal-splash-card">
        <p className="gal-kicker">Gallery</p>
        <h1>A walk through my work</h1>
        <p>Six rooms: papers and the figures behind them, tools I have built, clinical training, watercolors, drawings, clay and metal.</p>
        <div className="gal-meter" role="progressbar" aria-label="Loading the works" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></div>
        <div className="gal-splash-actions">
          <button type="button" className="btn-pill solid gal-enter" onClick={enter} disabled={!ready}>{ready ? 'Enter the gallery' : 'Building the rooms…'}</button>
          <button type="button" className="btn-pill" onClick={() => setMode('list')}>List view</button>
          <button type="button" className="btn-pill gal-leave" onClick={leave}>Back to the site</button>
        </div>
        <p className="gal-fine">Drag to look around, tap the floor to walk, tap a work to look closer. On a keyboard, use the arrow keys or WASD.</p>
      </div>
    </div>}

    {entered && <>
      <div className="gal-top">
        <p className="gal-room" aria-live="polite">{roomLabel(room)}</p>
        <div className="gal-tools">
          <button type="button" className={`gal-btn${touring ? ' is-on' : ''}`} aria-pressed={touring} onClick={() => { setHint(false); setTouring(t => !t); }}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d={touring ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M5 3.5v9l7-4.5z'} /></svg>{touring ? 'Pause tour' : 'Guided tour'}
          </button>
          <button type="button" className="gal-btn" onClick={() => setMode('list')}>List view</button>
          <button type="button" className="gal-btn" onClick={leave} aria-label="Leave the gallery">Leave</button>
        </div>
      </div>
      {hint && <p className="gal-hint">Drag to look · Tap the floor to walk · Tap a work to look closer</p>}
      <nav className="gal-rooms" aria-label="Rooms">
        {rooms.map((r, i) => <button key={r.name} type="button" aria-current={room === i ? 'true' : undefined} onClick={() => { setTouring(false); world.current?.goRoom(i); }}>
          <b>{i === 0 ? 'In' : i}</b><span>{i === 0 ? 'Entrance' : r.name}</span>
        </button>)}
      </nav>
      {focus ? <aside className="gal-card" aria-label="About this work">
        <div className="gal-card-head">
          <p className="eyebrow-sm">{roomLabel(focus.room)} · {focus.index + 1} of {focus.total}</p>
          <button type="button" className="gal-x" aria-label="Close" onClick={() => { setTouring(false); world.current?.blur(); }}>×</button>
        </div>
        <h2>{focus.item.title}</h2>
        <p className="gal-sub">{focus.item.sub}</p>
        {focus.item.kind === 'text' && focus.item.big && <p className="gal-big">{focus.item.big}</p>}
        {focus.item.text && focus.item.text !== focus.item.title && <p className="gal-text">{focus.item.text}</p>}
        <Links item={focus.item} />
        <div className="gal-step">
          <button type="button" className="gal-btn" onClick={() => { setTouring(false); world.current?.prev(); }}>← Previous</button>
          <button type="button" className="gal-btn solid" onClick={() => { setTouring(false); world.current?.next(); }}>Next →</button>
        </div>
      </aside> : <button type="button" className="gal-btn solid gal-next" onClick={() => { setHint(false); world.current?.next(); }}>Look at the nearest work</button>}
    </>}
  </section>;
}
