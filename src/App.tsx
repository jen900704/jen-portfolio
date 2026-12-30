import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { publications, type Publication } from './publications';
import { researchRoles, clinical, education, skills, honors, peopleLinks, news } from './content';
import { Icon } from './Icon';
import { PortfolioFlipbook } from './PortfolioFlipbook';
import { CatIllustration } from './CatIllustration';
// SpeechView (modeled speech figure) is kept in ./SpeechView.tsx; removed from the home page on 2026-12-24.
import { ResearchMotion } from './ResearchMotion';
import './App.css';
const WalkGallery = lazy(() => import('./Gallery'));
import './Site.css';

const base = import.meta.env.BASE_URL;
const EMAIL = 'hyeh10@jh.edu';
const CV_PDF = `${base}Jen_CV_short.pdf?v=20261218`;

type Page = 'about' | 'publications' | 'projects' | 'clinical' | 'cv' | 'art' | 'gallery';
const nav: { id: Page; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'publications', label: 'Publications' },
  { id: 'projects', label: 'Projects' },
  { id: 'clinical', label: 'Clinical' },
  { id: 'cv', label: 'CV' },
  { id: 'art', label: 'Art' },
];
const pageHref = (p: Page) => (p === 'about' ? '#/' : `#/${p}`);
// Older links keep working.
const legacy: Record<string, [Page, string?]> = {
  top: ['about'], research: ['about', 'research'], news: ['about', 'news'],
  publications: ['publications'], software: ['projects'], projects: ['projects'], murmur: ['projects', 'murmur'], bodymaps: ['projects', 'bodymaps'],
  experience: ['cv'], education: ['cv', 'education'], clinical: ['clinical'],
  beyond: ['art'], 'art-portfolio': ['art', 'portfolio'], exhibitions: ['art'],
};
const routeAlias: Record<string, Page> = { software: 'projects', beyond: 'art' };
function parseHash(h: string, current: Page = 'about'): [Page, string?] {
  const raw = h.replace(/^#/, '');
  if (!raw) return ['about'];
  if (raw.startsWith('/')) {
    const seg = raw.slice(1).split('/')[0];
    const page = (seg === 'gallery' ? 'gallery' : nav.find(n => n.id === seg)?.id ?? routeAlias[seg] ?? 'about') as Page;
    return [page];
  }
  return legacy[raw] ?? [current, raw];
}

/* ---------- helpers ---------- */
function LinkedPeople({ text }: { text: string }): ReactNode {
  const name = Object.keys(peopleLinks).find(person => text.includes(person));
  if (!name) return <>{text}</>;
  const start = text.indexOf(name);
  return <><LinkedPeople text={text.slice(0, start)} /><a href={peopleLinks[name]}>{name}</a><LinkedPeople text={text.slice(start + name.length)} /></>;
}
function OtherNames({ text, marked }: { text: string; marked: string[] }): ReactNode {
  const name = marked.find(n => text.includes(n));
  if (!name) return <>{text}</>;
  const at = text.indexOf(name);
  return <>{text.slice(0, at)}{name}<sup title="Co-second author">†</sup><OtherNames text={text.slice(at + name.length)} marked={marked} /></>;
}
function AuthorNames({ text, coSecond, others = [], corresponding }: { text: string; coSecond?: boolean; others?: string[]; corresponding?: boolean }) {
  return <>{text.split('Hsiang-Chen Yeh').map((part, i) => <span key={i}>{i > 0 && <strong className="me">Hsiang-Chen Yeh{coSecond && <sup title="Co-second author">†</sup>}{corresponding && <sup title="Corresponding author">#</sup>}</strong>}<OtherNames text={part} marked={others} /></span>)}</>;
}
function Head({ title, tone, children }: { title: string; tone: string; children?: ReactNode }) {
  return <div className="s-head">
    <h2><span className={`s-dot t-${tone}`} aria-hidden="true" />{title}</h2>
    {children && <p className="s-lede">{children}</p>}
  </div>;
}
function PageTitle({ kicker, title, tone, children, actions }: { kicker: string; title: string; tone: string; children?: ReactNode; actions?: ReactNode }) {
  return <header className={`p-title t-${tone}`}>
    <p className="p-kicker">{kicker}</p>
    <h1>{title}</h1>
    {children && <p className="p-lede">{children}</p>}
    {actions && <div className="row-actions">{actions}</div>}
  </header>;
}

/* ---------- theme ---------- */
type Theme = 'light' | 'dark';
function readTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const flip = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch { /* storage unavailable */ }
    setTheme(next);
  };
  return <button type="button" className="icon-button" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
    <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
  </button>;
}

/* ---------- header ---------- */
function SiteHeader({ active }: { active: Page }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
    <div className="header-inner">
      <a className="brand" href="#/" onClick={() => setOpen(false)} aria-label="Hsiang-Chen (Jen) Yeh, home">
        <span className="brand-name"><em className="brand-nick">Jen</em> Yeh</span>
      </a>
      <nav aria-label="Main" id="main-nav">
        {nav.map(n => <a key={n.id} href={pageHref(n.id)} className={`nav-${n.id}`} aria-current={active === n.id ? 'page' : undefined} onClick={() => setOpen(false)}>{n.label}</a>)}
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        <button type="button" className="icon-button menu-button" aria-expanded={open} aria-controls="main-nav" aria-label="Menu" onClick={() => setOpen(o => !o)}><Icon name={open ? 'close' : 'menu'} /></button>
      </div>
    </div>
  </header>;
}

/* ---------- venue badges ---------- */
const venueTone: Record<string, string> = {
  'EMNLP 2026': 'blue', 'Interspeech 2026': 'teal', 'ICASSP 2027': 'violet', 'Trauma, Violence, & Abuse': 'rose',
  'Journal of Counseling & Development': 'amber', 'CHI 2027': 'green', 'NSTC Final Research Report': 'slate', 'TACP 2023': 'slate', 'In preparation': 'gray',
};
const venueShort: Record<string, string> = {
  'EMNLP 2026': 'EMNLP Main Conference',
  'Trauma, Violence, & Abuse': 'TVA', 'Journal of Counseling & Development': 'JCD', 'NSTC Final Research Report': 'NSTC', 'In preparation': 'In prep',
  'In preparation; target: ACL 2027': 'Target: ACL',
};
function Badge({ venue }: { venue: string }) {
  const tone = venueTone[venue] ?? 'gray';
  const year = (venue.match(/20\d\d$/) ?? [''])[0];
  return <span className={`badge t-${tone}`} title={venue}>{venueShort[venue] ?? venue.replace(/ 20\d\d$/, '')}{year && <span className="badge-year">{year}</span>}</span>;
}

/* ---------- paper row ---------- */
const stat: Record<string, ReactNode> = {
  'Interspeech 2026': <span className="stat-chip"><b>97.65% → 58.74%</b> accuracy once test speakers are unseen</span>,
  'EMNLP 2026': <span className="stat-chip"><b>Interpretive, not predictive</b> across five corpora in two languages</span>,
  'ICASSP 2027': <span className="stat-chip"><b>.997 vs .044</b> speaker consistency vs |ρ| with PHQ-8</span>,
};
function PaperRow({ p, showStat = false }: { p: Publication; showStat?: boolean }) {
  return <li className="pub">
    <div className="pub-side">
      <Badge venue={p.venue} />
      {p.figure && <a className="pub-thumb" href={`${base}${p.figure.src}`} target="_blank" rel="noopener noreferrer" aria-label={`Open figure: ${p.figure.caption}`}>
        <img src={`${base}${p.figure.src}`} alt={p.figure.alt} width={p.figure.width} height={p.figure.height} loading="lazy" />
      </a>}
    </div>
    <div className="pub-main">
      <h3 className="pub-title">{p.title}</h3>
      <p className="pub-authors"><AuthorNames text={p.authors} coSecond={p.coSecond} others={p.coSecondOthers} corresponding={p.corresponding} /></p>
      {p.note && <p className="pub-note">{p.note}</p>}
      {showStat && stat[p.venue] && <p className="pub-stat">{stat[p.venue]}</p>}
      {p.highlight && <p className="pub-hl">{p.highlight}</p>}
      {p.links && p.links.length > 0 && <div className="pub-links">
        {p.links.map(l => <a key={l.href} className="btn-xs" href={l.href} aria-label={`${l.label}: ${p.title}`}>{l.label}</a>)}
      </div>}
    </div>
  </li>;
}

/* ---------- ABOUT ---------- */
const newsTone: Record<string, string> = { Paper: 'teal', Preprint: 'gray', Clinical: 'gray', Research: 'gray' };
const questions = [
  { tone: 'teal', title: 'Is the model hearing symptoms, or the speaker?', body: 'Speaker-controlled evaluation, and edited audio that separates a person’s voice from their words.' },
  { tone: 'blue', title: 'Do interpretable features add information?', body: 'Controlled tests of psychological word categories and word-level prosody, with reliability analysis first.' },
  { tone: 'violet', title: 'Can speech track change within one person?', body: 'Speech and transcript representations for day-to-day symptom measurement from daily speech diaries.' },
  { tone: 'amber', title: 'How do people make sense of experience in language?', body: 'Everyday causal explanation at scale, and narratives about onset and diagnostic delay in borderline personality disorder.' },
] as const;
function About() {
  const sel = publications.filter(p => p.selected);
  return <>
    <section className="intro" aria-labelledby="name">
      <div className="intro-text">
        <h1 id="name">Hsiang-Chen Yeh <span className="zh" lang="zh-Hant">葉翔禎</span></h1>
        <p className="intro-role"><span>M.S. in Computer Science, <strong>University of Colorado Boulder</strong></span><span>M.S. student in Clinical Mental Health Counseling, <strong>Johns Hopkins University</strong></span></p>
        <div className="intro-bio">
          <p className="intro-lead">Hi, I’m Jen. I study whether mental health models built on <strong>speech and language</strong> measure what they claim to, and I build methods that hold up for people a model has not seen.</p>
          <p>I work with <LinkedPeople text="Berrak Sisman" /> at the JHU Center for Language and Speech Processing, and with <LinkedPeople text="H. Andrew Schwartz" /> and <LinkedPeople text="Ryan L. Boyd" /> at Vanderbilt. My first-author papers appear at <strong>EMNLP 2026</strong> and <strong>Interspeech 2026</strong>, and in <strong>Trauma, Violence, &amp; Abuse</strong>. I am also co-second author of a paper accepted at <strong>CHI 2027</strong>. Alongside research, I am training as a clinical mental health counselor at Johns Hopkins, with a completed practicum (100+ hours) and an internship in progress (600+ hours).</p>
        </div>
        <div className="intro-links">
          <a className="btn-pill solid" href={CV_PDF}><Icon name="file" />CV</a>
          <a className="btn-pill" href={`mailto:${EMAIL}`}><Icon name="mail" />{EMAIL}</a>
          <a className="icon-link" href="https://scholar.google.com/citations?user=D2c37nAAAAAJ" aria-label="Google Scholar" title="Google Scholar"><Icon name="scholar" /></a>
          <a className="icon-link" href="https://github.com/jen900704" aria-label="GitHub" title="GitHub"><Icon name="github" /></a>
          <a className="icon-link" href="https://www.linkedin.com/in/hsiang-chen-yeh-760bb02ba/" aria-label="LinkedIn" title="LinkedIn"><Icon name="linkedin" /></a>
        </div>
        <p className="pill-note">Applying to PhD programs for Fall 2027</p>
      </div>
      <figure className="intro-photo">
        <img src={`${base}portrait.webp`} alt="Portrait of Hsiang-Chen (Jen) Yeh" width="640" height="640" fetchPriority="high" />
        <figcaption className="nick-tier" aria-hidden="true">Jen</figcaption>
      </figure>
    </section>

    <GalleryInvite />

    <section id="selected" className="block" aria-label="Selected publications">
      <Head title="Selected publications" tone="blue" />
      <ol className="pubs">{sel.map(p => <PaperRow key={p.title} p={p} />)}</ol>
      <p className="more"><a href="#/publications">All papers and manuscripts <Icon name="arrow" /></a></p>
    </section>


    <section id="motion" className="block" aria-label="Research figures">
      <ResearchMotion />
    </section>

    <section id="research" className="block" aria-label="Research questions">
      <div className="rq-top">
        <Head title="Research questions" tone="violet">Clinical training taught me that one label rarely captures a person. I ask what speech and language models are responding to, and whether their scores hold up.</Head>
        <CatIllustration />
      </div>
      <ol className="rq">
        {questions.map(q => <li key={q.title} className={`t-${q.tone}`}>
          <h3>{q.title}</h3>
          <p>{q.body}</p>
        </li>)}
      </ol>
    </section>

    <section id="news" className="block" aria-label="News">
      <Head title="News" tone="rose" />
      <div className="news-box">
        <table className="news-table"><tbody>
          {news.map(n => <tr key={n.text}>
            <th scope="row">{n.date}</th>
            <td>{n.tag && <span className={`tag t-${newsTone[n.tag] ?? 'gray'}`}>{n.tag}</span>}<LinkedPeople text={n.text} />{n.href && <> <a href={n.href} className="inline-arrow" aria-label={`Link: ${n.text}`}><Icon name="arrow" /></a></>}</td>
          </tr>)}
        </tbody></table>
      </div>
    </section>

  </>;
}

/* ---------- PUBLICATIONS ---------- */
const pubGroups: { title: string; tone: string; items: Publication[] }[] = [
  { title: 'Published', tone: 'rose', items: publications.filter(p => p.kind === 'published' && ['paper', 'poster'].includes(p.type ?? 'paper')) },
  { title: 'Under review', tone: 'violet', items: publications.filter(p => p.kind === 'review') },
  { title: 'In preparation', tone: 'gray', items: publications.filter(p => p.kind === 'preparation') },
  { title: 'Report', tone: 'amber', items: publications.filter(p => p.kind === 'published' && p.type === 'report') },
];
function Publications() {
  return <section className="page">
    <PageTitle kicker="Publications" title="Papers and manuscripts" tone="teal">My name is in bold. † Co-second author. # Corresponding author.</PageTitle>
    {pubGroups.map(g => <div key={g.title} className="block">
      <Head title={`${g.title} · ${g.items.length}`} tone={g.tone} />
      <ol className="pubs">{g.items.map(p => <PaperRow key={p.title} p={p} />)}</ol>
    </div>)}
  </section>;
}

/* ---------- PROJECTS ---------- */
const repos = [
  { name: 'Speech-Depression-Speaker-Leakage', desc: 'Size-matched speaker-overlap control for speech depression detection (Interspeech 2026).', href: 'https://github.com/jen900704/Speech-Depression-Speaker-Leakage', tone: 'teal' },
  { name: 'liwc-controlled-substitution', desc: 'Controlled substitutions for LIWC in speech and text models (EMNLP 2026 Main Conference).', href: 'https://github.com/jen900704/liwc-controlled-substitution', tone: 'teal' },
  { name: 'word-aligned-prosody', desc: 'Generalizability analysis of word-aligned prosody (ICASSP 2027 submission).', href: 'https://github.com/jen900704/word-aligned-prosody', tone: 'teal' },
];
function Projects() {
  return <section className="page">
    <PageTitle kicker="Projects" title="Things I have built" tone="teal">Working tools and research code, built alongside my papers.</PageTitle>
    <article id="murmur" className="feature t-teal">
      <a className="feature-media" href="https://jen900704.github.io/murmur-voice-journal/" aria-label="Open the Murmur app">
        <picture>
          <source media="(max-width: 640px)" srcSet={`${base}murmur-screens-narrow-1209.webp`} width="900" height="804" />
          <img src={`${base}murmur-screens-1209.webp`} width="1600" height="741" loading="lazy" alt="Screens of the Murmur app on a phone: Today, with a small cloud character on watercolor hills at sunset above nine areas to talk about; Lens, where one worry can be seen through fourteen counseling approaches; the language mirror marking the counted words in a typed sentence; and the postcard at the end of the bedtime ritual, with the cloud asleep under the moon" />
        </picture>
      </a>
      <div className="feature-body">
        <p className="eyebrow-sm">Web app · 2026 · sole developer</p>
        <h2>Murmur 低語日記</h2>
        <p className="feature-lede">One worry, fourteen counseling approaches.</p>
        <p>A web app in English, Traditional and Simplified Chinese, Japanese, and Spanish. A person writes down one worry, picks one of fourteen counseling approaches (or lets the app suggest one from their own words), and answers three short questions in that approach’s style. The summary quotes their own words back, offers one small thing to try, and draws a keepsake card from what they wrote; the same worry can then be seen from another angle.</p>
        <p>Around it: a voice journal that analyzes pitch, pace, and pauses in the browser and compares each recording with the person’s own usual range; a language mirror that marks the counted words as they type and shows the words behind every count; a bedtime ritual with wind-down tracks; and helplines and local services recommended by location. No account, server, or tracking; about 240 end-to-end tests.</p>
        <ul className="chips">
          <li>Helplines and local services by location</li><li>On-device storage</li><li>Voice measures checked against Praat</li><li>Word categories checked against 43,396 human emotion labels</li>
        </ul>
        <div className="pub-links">
          <a className="btn-xs" href="https://jen900704.github.io/murmur-voice-journal/">App</a>
          <a className="btn-xs" href="https://github.com/jen900704/murmur-voice-journal">Code</a>
          <a className="btn-xs" href="https://github.com/jen900704/murmur-voice-journal/blob/main/docs/change-the-angle.md">Design</a>
        </div>
      </div>
    </article>
    <div className="grid-2">
      <article id="bodymaps" className="card-c t-teal">
        <a className="card-shot" href="https://bodymaps.wse.jhu.edu/" aria-label="Open the BodyMaps site">
          <img src={`${base}pants-bodymaps.jpg`} width="1528" height="698" loading="lazy" alt="Home page of the BodyMaps site, which grew out of the PanTS Viewer: a CT library with 43,585 CT volumes from 145 medical centers and a panel for loading a scan" />
        </a>
        <p className="eyebrow-sm">Core Contributor · Johns Hopkins CCVL · 2025</p>
        <h3>BodyMaps</h3>
        <p>Search and view more than 300 GB of CT scans and segmentation masks in the PanTS dataset. Search by case ID or keyword; filter by tumor status, sex, and age group; sort by scan quality, spacing, shape score, age, or ID; then open each scan in axial, sagittal, coronal, and 3D views. TypeScript front end, Flask back end. The viewer, built with a collaborator, now runs as part of the BodyMaps site.</p>
        <div className="pub-links">
          <a className="btn-xs" href="https://bodymaps.wse.jhu.edu/">Live site (BodyMaps)</a>
          <a className="btn-xs" href="https://github.com/jen900704/BodyMaps-PanTS-Search-Viewer">Code</a>
        </div>
      </article>
      <article className="card-c t-teal">
        <p className="eyebrow-sm">Research code</p>
        <h3>Repositories</h3>
        <ul className="repo-list">
          {repos.map(r => <li key={r.name} className={`t-${r.tone}`}><a href={r.href}>{r.name}</a><span>{r.desc}</span></li>)}
        </ul>
      </article>
    </div>
  </section>;
}

/* ---------- CLINICAL ---------- */
const jhuCourses = ['Counseling Theory and Practice', 'Counseling Techniques', 'Cognitive Behavior Therapy', 'Couple and Family Therapy', 'Group Counseling', 'Psychopathology', 'Diagnosis in Counseling', 'Appraisal and Testing', 'Addictions Counseling', 'Ethical and Legal Issues in Mental Health', 'Diversity and Social Justice in Counseling', 'Human Development and Counseling'];
function Clinical() {
  const service = honors.find(h => h.group === 'Service')?.items.filter(([, t]) => !/Reviewer|NIH R21/.test(t)) ?? [];
  return <section className="page">
    <PageTitle kicker="Clinical training" title="Training as a clinical mental health counselor" tone="teal">
      I am completing the M.S. in Clinical Mental Health Counseling at Johns Hopkins and pursuing licensure as a Maryland Licensed Clinical Professional Counselor (LCPC).
    </PageTitle>
    <div className="grid-2">
      {clinical.map(c => <article key={c.site} className="card-c t-teal">
        {c.photo && <figure className="card-photo">
          <img src={c.photo.src} loading="lazy" alt={c.photo.alt} />
          <figcaption>{c.photo.caption} Photo: <a href={c.photo.credit}>{c.photo.author}</a>, {c.photo.license}, via Wikimedia Commons.</figcaption>
        </figure>}
        <p className="eyebrow-sm">{c.date}</p>
        <h3>{c.href ? <a href={c.href}>{c.site}</a> : c.site}</h3>
        <p className="muted-sm">{c.role}</p>
        <p className="muted-sm">Supervisor: <a href={c.supervisorHref}>{c.supervisor}</a></p>
        <p>{c.description}</p>
      </article>)}
    </div>
    <div className="block">
      <Head title="What clinical work brings to my research" tone="teal" />
      <ul className="takeaways">
        <li className="t-teal"><strong>Say what a judgment is based on.</strong> A clinician has to explain what an assessment rests on. I ask the same of a model: what in the recording drives its score.</li>
        <li className="t-teal"><strong>One label rarely captures a person.</strong> Clients often bring several co-occurring concerns, so I test models beyond a single diagnosis and on people they have not seen.</li>
      </ul>
    </div>
    <div className="block">
      <Head title="Graduate coursework" tone="amber" />
      <ul className="chips chips-lg">{jhuCourses.map(c => <li key={c}>{c}</li>)}</ul>
    </div>
    <div className="block">
      <Head title="Service" tone="rose" />
      <ul className="dated">{service.map(([d, t]) => <li key={t}><span className="d">{d}</span><span>{t}</span></li>)}</ul>
    </div>
  </section>;
}

/* ---------- CV ---------- */
type Role = (typeof researchRoles)[number];
const advisorLabel = (r: Role) => (r as { adviserLabel?: string }).adviserLabel || (r.adviser.includes(' and ') ? 'Advisors' : 'Advisor');
const labPI = (r: Role) => { const pi = (r as { labPI?: string }).labPI; return pi ? <> · Lab PI: <LinkedPeople text={pi} /></> : null; };
function CVPage() {
  return <section className="page">
    <PageTitle kicker="Curriculum vitae" title="CV" tone="teal" actions={<a className="btn-pill solid" href={CV_PDF}><Icon name="file" />Download PDF</a>}>
      Education, research positions, skills, and honors. Clinical training has <a href="#/clinical">its own page</a>.
    </PageTitle>
    <div id="education" className="block">
      <Head title="Education" tone="blue" />
      <ol className="cv-list">{education.map(e => <li key={e.school}>
        <div className="cv-top"><strong>{e.school}</strong><span className="d">{e.date}</span></div>
        <p>{e.degree} · <span className="gpa">GPA {e.gpa}</span></p>
        <p className="muted-sm">{e.detail}</p>
      </li>)}</ol>
    </div>
    <div className="block">
      <Head title="Research positions" tone="violet" />
      <ol className="cv-list">{researchRoles.map(r => <li key={r.lab} className={r.current ? 'is-current' : ''}>
        <div className="cv-top"><strong>{r.href ? <a href={r.href}>{r.lab}</a> : r.lab}</strong><span className="d">{r.date}</span></div>
        {(r.institution || r.role) && <p>{[r.institution, r.role].filter(Boolean).join(' · ')}</p>}
        <p className="muted-sm">{advisorLabel(r)}: <LinkedPeople text={r.adviser} />{labPI(r)}</p>
        <p className="muted-sm">{r.description}</p>
      </li>)}</ol>
    </div>
    <div className="grid-2">
      <div className="block">
        <Head title="Skills" tone="teal" />
        {skills.map(s => <p key={s.group} className="skill"><strong>{s.group}:</strong> {s.items.join(', ')}</p>)}
      </div>
      <div className="block">
        <Head title="Honors and service" tone="rose" />
        {honors.map(h => <div key={h.group}><p className="eyebrow-sm">{h.group}</p><ul className="dated">{h.items.map(([d, t]) => <li key={t}><span className="d">{d}</span><span>{t}</span></li>)}</ul></div>)}
      </div>
    </div>
  </section>;
}

/* ---------- ART ---------- */
const selectedWorks = [
  { src: 'art-rage.webp', title: 'Rage', medium: 'Plastic mask, steel nails, paint', w: 550, h: 375 },
  { src: 'art-wounds.webp', title: 'The Wounds', medium: 'Foam board, colored paper', w: 653, h: 902 },
  { src: 'art-competition.webp', title: 'The Competition I Truly Wanted to Win', medium: 'Digital illustration (Procreate)', w: 793, h: 1100 },
  { src: 'art-sprite.webp', title: 'Self-Characterization Design', medium: 'Watercolors, ballpoint pen', w: 638, h: 478 },
];
const sculptures = [
  { src: 'art-sc-relief.webp', title: 'Portrait Relief', medium: 'Modeling clay', w: 407, h: 497 },
  { src: 'art-sc-hand.webp', title: 'Hands of Pingtung', medium: 'Modeling clay', w: 464, h: 372 },
  { src: 'art-sc-garlic.webp', title: 'Garlic Bulb at 1.5 Times Scale', medium: 'Modeling clay', w: 531, h: 372 },
  { src: 'art-sc-leaves.webp', title: 'Campus Leaves', medium: 'Modeling clay', w: 460, h: 214 },
];
const metalwork = [
  { src: 'art-mw-tray.webp', title: 'Metalwork Display Tray', medium: 'Red copper, silver', w: 962, h: 597 },
  { src: 'art-mw-triangles.webp', title: 'Metalwork Display Tray, embossed pieces', medium: 'Red copper, silver', w: 404, h: 451 },
  { src: 'art-mw-flow.webp', title: 'Flow of Craft', medium: 'Brass, silver, lapis lazuli', w: 768, h: 628 },
  { src: 'art-mw-ring.webp', title: 'Flow of Craft, ring', medium: 'Silver, lapis lazuli', w: 414, h: 382 },
  { src: 'art-mw-couple.webp', title: 'Couple Ring', medium: 'Wax carving, metalwork', w: 721, h: 431 },
];
const jewelry3d = [
  { src: 'art-3d-name.webp', title: 'The Story Behind My Name', medium: 'Necklace, modeled in Rhinoceros 3D', w: 1100, h: 778 },
  { src: 'art-3d-unicorn.webp', title: 'The Unicorn in the Counseling Room', medium: 'Brooch, modeled in Rhinoceros 3D', w: 660, h: 615 },
];
type Work = { src: string; title: string; medium: string; w: number; h: number };
function Gallery({ items, cls = '' }: { items: Work[]; cls?: string }) {
  return <ul className={`gallery ${cls}`}>
    {items.map(a => <li key={a.src}>
      <figure><img src={`${base}${a.src}`} alt={`${a.title}: ${a.medium.toLowerCase()}`} width={a.w} height={a.h} loading="lazy" />
        <figcaption><strong>{a.title}</strong><span>{a.medium}</span></figcaption></figure>
    </li>)}
  </ul>;
}
const friendDrawings = [
  { src: 'art-f1.webp', w: 900, h: 900, title: 'Fri, Oct 4', alt: 'Digital drawing of two friends standing side by side in blue tones against a dark background', text: 'An ordinary Friday, held in blue so it would not fade.' },
  { src: 'art-f2.webp', w: 900, h: 1273, title: 'Summer evening', alt: 'Loose digital sketch of a friend in a hat holding a sparkler, with soft green washes', text: 'The few bright seconds before a sparkler burns down into summer dark.' },
  { src: 'art-f3.webp', w: 900, h: 1273, title: 'おやすみ (Good night)', alt: 'Digital sketch of a friend asleep on a stack of folded blankets', text: 'Lines drawn softly enough not to wake anyone.' },
  { src: 'art-f4.webp', w: 900, h: 1273, title: 'Happy Birthday', alt: 'Birthday card in three bands: a figure under a night sky, a close-up of an eye, and a glowing greeting', text: 'A whole night sky folded into a card, and an eye kept open for wonder.' },
];
const watercolors = [
  { src: 'art-wc1.webp', w: 1273, h: 900, alt: 'Watercolor of a woman in yellow painting at an easel on a sunny green hillside as dark clouds gather', text: 'The sun is generous and her brush unhurried. Somewhere behind the ridge, the sky is changing its mind.' },
  { src: 'art-wc2.webp', w: 1273, h: 900, alt: 'Watercolor of a woman in yellow running downhill in the rain with her canvas, her easel left behind in the wind', text: 'Wind tears the afternoon loose. She leaves the easel to the storm and runs downhill, the wet painting held close.' },
  { src: 'art-wc3.webp', w: 1273, h: 900, alt: 'Watercolor of a rainbow over a valley, with a small figure walking a path among orange flowers', text: 'At the foot of the mountain the rain lets go. A rainbow leans over the path, and every step comes out brighter.' },
];
/* The 3D gallery is opt-in: one large invitation, never a replacement for the page */
function GalleryInvite({ compact = false }: { compact?: boolean }) {
  return <section className={`gal-invite${compact ? ' compact' : ''}`} aria-labelledby="gal-invite-h">
    <a className="gal-invite-link" href="#/gallery">
      <img src={`${base}gallery-cover.webp`} alt="" width="1400" height="793" loading="lazy" />
      <span className="gal-invite-text">
        <span className="gal-invite-kicker">Walk-in gallery · optional</span>
        <span id="gal-invite-h" className="gal-invite-title">{compact ? 'See these works in 3D' : 'Step inside my work'}</span>
        <span className="gal-invite-body">{compact ? 'Clay and metal pieces turn on plinths in a room you can walk through.' : 'Six rooms of papers, tools, clinical training, paintings, clay and metal. Drag to look around, tap to walk. Or keep scrolling: everything is also on this site.'}</span>
        <span className="gal-invite-btn">Enter the gallery <Icon name="arrow" /></span>
      </span>
    </a>
  </section>;
}
function Art() {
  return <section className="page">
    <PageTitle kicker="Art and design" title="A closer look" tone="teal" >
      Each piece begins in something I have lived and goes looking for the person who might feel it too.
    </PageTitle>
    <GalleryInvite compact />
    <div className="block">
      <Head title="Watercolor sequence" tone="blue">One afternoon on the mountain, told in three sheets: sun, a sudden storm, and a road that keeps brightening after the rain.</Head>
      <ol className="triptych">
        {watercolors.map((w, i) => <li key={w.src}>
          <figure><img src={`${base}${w.src}`} alt={w.alt} width={w.w} height={w.h} loading="lazy" />
            <figcaption><span className="trip-n">{['I', 'II', 'III'][i]}</span><p>{w.text}</p></figcaption></figure>
        </li>)}
      </ol>
      <p className="muted-sm">Watercolor on paper.</p>
    </div>
    <div className="block">
      <Head title="Drawings for friends" tone="violet">Small gifts, drawn to keep a moment warm a little longer than it lasted.</Head>
      <ul className="friends">
        {friendDrawings.map(f => <li key={f.src}>
          <figure><img src={`${base}${f.src}`} alt={f.alt} width={f.w} height={f.h} loading="lazy" />
            <figcaption><strong>{f.title}</strong><span>{f.text}</span></figcaption></figure>
        </li>)}
      </ul>
      <p className="muted-sm">Digital drawing.</p>
    </div>
    <div className="block">
      <Head title="Sculpture" tone="amber">Clay keeps what I want to remember: my mother’s face, a hometown that holds people like a pair of hands, and the small grandeur of garlic and fallen leaves.</Head>
      <Gallery items={sculptures} cls="two" />
    </div>
    <div className="block">
      <Head title="Metalwork" tone="rose">Wishes pressed into copper and silver: water for a pure heart, a foot for courage, an eagle for freedom. Brass moves like water, and wax follows the shape of a hand.</Head>
      <Gallery items={metalwork} />
    </div>
    <div className="block">
      <Head title="Jewelry design in 3D" tone="violet">A character from my name that means flight without wings, made to rest at the throat, and a unicorn for the counselor who is kind without crowding.</Head>
      <Gallery items={jewelry3d} cls="two" />
    </div>
    <div className="block">
      <Head title="Selected works" tone="blue">Anger with nails pointing both ways, a bird turning slowly into its nest, a race won against myself, and a sunflower seed that becomes a dreamer at night.</Head>
      <Gallery items={selectedWorks} />
    </div>
    <div className="grid-2">
      <a className="card-c t-teal card-link fw-card" href="https://freakinwalk.netlify.app/">
        <img className="fw-img" src={`${base}art-freakinwalk.webp`} alt="Freak’in Walk exhibition poster in black and neon green with the project wordmark" width={361} height={511} loading="lazy" />
        <p className="eyebrow-sm">Exhibition · May 2024</p>
        <h3>Freak’in Walk</h3>
        <p>A fashion design project on the everyday challenges of walking through city streets, shown in a runway exhibition at the Young Designers’ Exhibition, Taipei.</p>
        <span className="more-sm">See the exhibition <Icon name="arrow" /></span>
      </a>
      <div className="card-c t-teal">
        <p className="eyebrow-sm">Recognition</p>
        <ul className="dated">
          <li><span className="d">2022</span><span>Finalist, 31st International Times Young Creative Awards</span></li>
          <li><span className="d">2022</span><span>Selected participant, Professional Ballet Dancer Experience Camp, Taiwan Ballet Company</span></li>
        </ul>
      </div>
    </div>
    <div id="portfolio" className="block">
      <Head title="Portfolio, 2023" tone="rose"><a href="https://huggingface.co/datasets/jen900704/portfolio-assets/resolve/main/reports/art-therapy-portfolio-2023.pdf">Full PDF <Icon name="arrow" /></a></Head>
      <PortfolioFlipbook />
    </div>
  </section>;
}

function App() {
  const [[page, anchor], setRoute] = useState<[Page, string?]>(() => parseHash(window.location.hash));
  const firstRun = useRef(true);
  useEffect(() => {
    const on = () => setRoute(prev => parseHash(window.location.hash, prev[0]));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    const label = page === 'gallery' ? 'Walk-in gallery' : nav.find(n => n.id === page)?.label;
    if (page !== 'gallery') sessionStorage.setItem('gal-from', window.location.hash || '#/');
    document.title = page === 'about' ? 'Hsiang-Chen (Jen) Yeh | Speech, Language & Computational Mental Health' : `${label} | Hsiang-Chen (Jen) Yeh`;
    const el = anchor ? document.getElementById(anchor) : null;
    if (el) el.scrollIntoView({ block: 'start' });
    else if (!firstRun.current) window.scrollTo({ top: 0 });
    firstRun.current = false;
  }, [page, anchor]);
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <SiteHeader active={page} />
    <main id="main" className={`container main p-${page}`}>
      {page === 'about' && <About />}
      {page === 'publications' && <Publications />}
      {page === 'projects' && <Projects />}
      {page === 'clinical' && <Clinical />}
      {page === 'cv' && <CVPage />}
      {page === 'art' && <Art />}
      {page === 'gallery' && <Suspense fallback={<div className="gal" />}><WalkGallery /></Suspense>}
    </main>
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>© 2026 Hsiang-Chen (Jen) Yeh · <a href={`mailto:${EMAIL}`}>{EMAIL}</a></span>
        <span>Updated December 2026</span>
      </div>
    </footer>
  </>;
}
export default App;
