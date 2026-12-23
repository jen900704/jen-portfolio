import { useEffect, useRef } from 'react';
import { initResearchMotion } from './researchMotion';
import { researchMotionMarkup } from './researchMotionMarkup';
import './researchMotion.css';

/** Five animated figures, one per piece of work. Each plays when it scrolls into view;
 *  the controls beside it replay it. The markup is static and the figures are drawn by plain DOM code. */
export function ResearchMotion() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    return initResearchMotion(el);
  }, []);
  return <div ref={root} className="rim" dangerouslySetInnerHTML={{ __html: researchMotionMarkup }} />;
}
