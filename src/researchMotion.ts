// @ts-nocheck
// "Research in motion": five animated figures for the About page.
// Plain DOM code, scoped to one root element. initResearchMotion returns a cleanup function
// that stops observers, timers, animation frames and audio when the section unmounts.
export function initResearchMotion(root) {
const disposers = [];
let alive = true;
const IntersectionObserver = class extends window.IntersectionObserver { constructor(cb, o) { super(cb, o); disposers.push(() => this.disconnect()); } };
const ResizeObserver = class extends window.ResizeObserver { constructor(cb) { super(cb); disposers.push(() => this.disconnect()); } };
const setTimeout = (f, ms) => window.setTimeout(() => { if (alive) f(); }, ms);
const setInterval = (f, ms) => { const id = window.setInterval(() => { if (alive) f(); }, ms); disposers.push(() => window.clearInterval(id)); return id; };
const requestAnimationFrame = f => window.requestAnimationFrame(t => { if (alive) f(t); });
const hdr = document.querySelector('.site-header');
const setTop = () => root.style.setProperty('--rim-top', (hdr ? hdr.offsetHeight : 0) + 'px');
setTop();
if (hdr) new ResizeObserver(setTop).observe(hdr);

const NS='http://www.w3.org/2000/svg';
const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const rng=seed=>{let s=(seed*9301+49297)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647};
const sleep=ms=>new Promise(r=>setTimeout(r,still?0:ms));
const once=(node,fn,th=.35)=>{const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();fn()}},{threshold:th});io.observe(node)};
const enter=(node,fn,th=.35)=>{let out=true;new IntersectionObserver(es=>{const e=es[0];if(e.intersectionRatio>=th&&out){out=false;fn()}else if(!e.isIntersecting)out=true},{threshold:[0,th]}).observe(node)};
const tr=(g,x,y)=>{g.style.transform=`translate(${x}px,${y}px)`};
const press=(grp,btn)=>grp.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
const swap=(n,t)=>{if(n.textContent===t)return;n.classList.add('fade');setTimeout(()=>{n.textContent=t;n.classList.remove('fade')},still?0:260)};
const settle=svg=>{svg.classList.add('nt');svg.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>svg.classList.remove('nt')))};

/* hero: one voice line that splits into five threads */
const hs=$('#hero-svg'),chips=$$('.chip');let heroDone=false;
function drawHero(){
  if(getComputedStyle(hs).display==='none')return;
  hs.innerHTML='';const W=hs.clientWidth,H=hs.clientHeight;hs.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const box=hs.getBoundingClientRect(),sx=W*.44,sy=H*.38;
  let d=`M0,${sy}`;for(let x=0;x<=sx;x+=3){const env=Math.sin(Math.PI*x/sx)**1.4;d+=`L${x.toFixed(1)},${(sy+env*22*Math.sin(x*.12)*Math.sin(x*.021+1.2)).toFixed(1)}`}
  const paths=[el('path',{d,class:'hwave'},hs)];
  ['teal','blue','violet','green','rose'].forEach((t,i)=>{const b=chips[i].getBoundingClientRect(),ex=b.left+b.width/2-box.left;paths.push(el('path',{d:`M${sx},${sy} C${sx+W*.14},${sy} ${ex},${H*.5} ${ex},${H+12}`,class:'strand s-'+t},hs))});
  if(heroDone||still)return;heroDone=true;
  paths.forEach((p,i)=>{const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.style.transitionDelay=(i?900+i*120:0)+'ms'});
  hs.getBoundingClientRect();requestAnimationFrame(()=>paths.forEach(p=>{p.classList.add('drawn');p.style.strokeDashoffset=0}));
}
const heroRO=new ResizeObserver(()=>drawHero());heroRO.observe(hs);
document.fonts?.ready.then(drawHero);
chips.forEach(c=>c.addEventListener('click',()=>{const t=root.querySelector('#'+c.dataset.go),nav=root.querySelector('.index');if(!t)return;const off=(hdr?hdr.offsetHeight:0)+(nav&&getComputedStyle(nav).position==='sticky'?nav.offsetHeight:0)+12;window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-off,behavior:still?'auto':'smooth'})}));
const plates=$$('.plate');
const navIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)chips.forEach(c=>c.setAttribute('aria-current',String(c.dataset.go===e.target.id)))}),{rootMargin:'-45% 0px -50% 0px'});
plates.forEach(p=>navIO.observe(p));

/* 1. speakers */
const sp=$('#sp-svg');
el('rect',{x:10,y:26,width:450,height:340,rx:16,class:'zone'},sp);
el('rect',{x:476,y:26,width:154,height:340,rx:16,class:'zone'},sp);
el('text',{x:26,y:50,class:'lab'},sp).textContent='Training data';
el('text',{x:492,y:50,class:'lab'},sp).textContent='Test speakers';
el('text',{x:26,y:292,class:'lab sm'},sp).textContent='Same number of segments in both splits';
const glyph=(p,seed,cls)=>{const g=el('g',{class:cls},p),r=rng(seed);for(let i=0;i<4;i++){const h=3+r()*10;el('rect',{x:i*3.4,y:(-h/2).toFixed(1),width:2.2,height:h.toFixed(1),rx:1.1},g)}return g};
const trainP=[],testP=[],slots=[];
for(let i=0;i<151;i++)trainP.push([34+(i%13)*32,80+Math.floor(i/13)*16.4]);
for(let i=0;i<38;i++)testP.push([500+(i%3)*42,80+Math.floor(i/3)*21.4]);
for(let i=0;i<26;i++)slots.push([34+(i%13)*32,316+Math.floor(i/13)*26]);
const thL=el('g',{},sp);
trainP.forEach((p,i)=>glyph(sp,i+11,'g-train').setAttribute('transform',`translate(${p[0]},${p[1]})`));
const testG=testP.map((p,i)=>{const g=glyph(sp,i+501,'g-test');g.setAttribute('transform',`translate(${p[0]},${p[1]})`);return g});
const threads=slots.map((s,i)=>{const t=testP[i],p=el('path',{d:`M${s[0]+6},${s[1]} C${s[0]+150},${s[1]-40} ${t[0]-110},${t[1]+40} ${t[0]},${t[1]}`,class:'thread'},thL),L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.dataset.len=L;return p});
const rose=slots.map((s,i)=>{const g=glyph(sp,i+501,'g-test mv');tr(g,...testP[i]);g.style.opacity=0;return g});
const teal=slots.map((s,i)=>{const k=(i*7+3)%151,g=glyph(sp,k+11,'g-train mv');g.dataset.k=k;tr(g,...trainP[k]);g.style.opacity=0;return g});
const spSeg=$('#sp-seg');let spAuto=true;
function setSp(h){
  rose.forEach((g,i)=>{g.style.transitionDelay=(h?i*32:i*10)+'ms';tr(g,...(h?slots[i]:testP[i]));g.style.opacity=h?1:0});
  teal.forEach((g,i)=>{g.style.transitionDelay=(h?0:320+i*32)+'ms';tr(g,...(h?trainP[+g.dataset.k]:slots[i]));g.style.opacity=h?0:1});
  threads.forEach((p,i)=>{p.style.transitionDelay=(h?520+i*32:0)+'ms';p.style.strokeDashoffset=h?0:p.dataset.len});
  testG.forEach((g,i)=>g.classList.toggle('lit',h&&i<26));
  swap($('#sp-num'),h?'97.65%':'58.74%');
  $('#sp-lab').textContent=h?'accuracy when the test speakers also appear in training':'accuracy on speakers the model has never heard';
  $('#sp-bar').style.width=h?'97.65%':'58.74%';
  press(spSeg,spSeg.querySelector(`[data-v="${h?1:0}"]`));
}
spSeg.addEventListener('click',e=>{const b=e.target.closest('button');if(b){spAuto=false;setSp(b.dataset.v==='1')}});
let spRun=0;enter($('#rm-speakers'),async()=>{if(!spAuto)return;const k=++spRun;setSp(true);await sleep(3600);if(spAuto&&k===spRun)setSp(false)});

/* 2. word categories */
const wc=$('#wc-svg');
const cats=['I','we','you','negation','positive emotion','negative emotion','anxiety','sadness','anger','certainty','tentative','future focus'];
const NR=10,NC=12,X0=108,Y0=128,CW=36,CH=20,G=4;
const r2=rng(42),clamp=v=>Math.min(1,Math.max(0,v));
const base=[...Array(NR)].map((_,r)=>[...Array(NC)].map((_,c)=>clamp(.5+.32*Math.sin(r*1.7+c*.9)+.3*(r2()-.5))));
const lo=[],hi=[];for(let c=0;c<NC;c++){const col=base.map(x=>x[c]);lo[c]=Math.min(...col);hi[c]=Math.max(...col)}
const M=[...Array(NC)].map(()=>[...Array(NC)].map(()=>r2()*2-1));
const pca=base.map(row=>M.map(m=>m.reduce((s,w,c)=>s+w*(row[c]-.5),0)));
for(let c=0;c<NC;c++){const col=pca.map(x=>x[c]),a=Math.min(...col),b=Math.max(...col);pca.forEach(x=>x[c]=(x[c]-a)/((b-a)||1))}
const rand=base.map(row=>row.map((_,c)=>lo[c]+r2()*(hi[c]-lo[c])));
const perm=[3,7,0,9,5,1,8,2,6,4];
const hue=r=>`hsl(${(r*36+140)%360} 34% 58%)`;
const labA=el('g',{class:'cl on hide-sm'},wc),labB=el('g',{class:'cl hide-sm'},wc);
cats.forEach((n,c)=>{const x=X0+c*(CW+G)+CW/2,y=Y0-10;el('text',{x,y,transform:`rotate(-40 ${x} ${y})`,class:'lab sm'},labA).textContent=n;el('text',{x,y,transform:`rotate(-40 ${x} ${y})`,class:'lab sm'},labB).textContent='component '+(c+1)});
el('text',{x:20,y:Y0-10,class:'lab sm'},wc).textContent='person';
const colSm=el('text',{x:X0,y:Y0-14,class:'lab sm show-sm'},wc);colSm.textContent='LIWC categories';
for(let r=0;r<NR;r++)el('rect',{x:66,y:Y0+r*(CH+G),width:16,height:CH,rx:4},wc).style.fill=hue(r);
const rows=[...Array(NR)].map((_,r)=>{const g=el('g',{class:'mv'},wc);tr(g,0,Y0+r*(CH+G));el('rect',{x:88,y:0,width:6,height:CH,rx:2},g).style.fill=hue(r);return{g,cells:[...Array(NC)].map((_,c)=>el('rect',{x:X0+c*(CW+G),y:0,width:CW,height:CH,rx:4,class:'cell'},g))}});
const paint=(v,delay)=>rows.forEach((row,r)=>row.cells.forEach((cell,c)=>{cell.style.transitionDelay=delay(r,c)+'ms';cell.style.fill=`color-mix(in oklab, var(--blue) ${Math.round(10+v[r][c]*82)}%, var(--cell0))`}));
const modes={
  intact:{v:base,d:'Real profiles, each in the right row.',lab:0},
  pca:{v:pca,d:'The same information, rotated into new axes with no category names.',lab:1},
  shuffled:{v:base,d:'Real profiles handed to the wrong person. The stripes no longer match the bars.',lab:0,perm:1},
  random:{v:rand,d:"Values drawn from each category’s range. No real profile is left.",lab:0}};
const wcSeg=$('#wc-seg');let wcAuto=true;
function setWc(m){const o=modes[m];
  labA.classList.toggle('on',o.lab===0);labB.classList.toggle('on',o.lab===1);colSm.textContent=o.lab?'rotated components':'LIWC categories';
  rows.forEach((row,r)=>{row.g.style.transitionDelay=(o.perm?r*50:0)+'ms';tr(row.g,0,Y0+(o.perm?perm[r]:r)*(CH+G))});
  paint(o.v,m==='pca'?(r,c)=>c*48:m==='random'?(r,c)=>(r+c)*24:(r)=>r*18);
  const d=$('#wc-desc');d.style.opacity=0;setTimeout(()=>{d.textContent=o.d;d.style.opacity=1},still?0:260);
  press(wcSeg,wcSeg.querySelector(`[data-m="${m}"]`));
}
paint(base,()=>0);settle(wc);
wcSeg.addEventListener('click',e=>{const b=e.target.closest('button');if(b){wcAuto=false;setWc(b.dataset.m)}});
let wcRun=0;enter($('#rm-words'),async()=>{if(!wcAuto)return;const k=++wcRun;for(const m of ['pca','shuffled','random','intact']){await sleep(2700);if(!wcAuto||k!==wcRun)return;setWc(m)}});

/* 3. prosody */
const pr=$('#pr-svg');
const words=['I','walked','home','slowly','after','a','long','day'];
const NL=6,LX0=44,LDX=42,LY0=92,LDY=46;
words.forEach((w,i)=>el('text',{x:LX0+i*LDX,y:56,class:'lab sm hide-sm','text-anchor':'middle'},pr).textContent=w);
const r3=rng(9),mean=[...Array(NL)].map(()=>(r3()-.5)*28);
const lanes=[...Array(NL)].map((_,l)=>{const y=LY0+l*LDY;el('line',{x1:24,x2:360,y1:y,y2:y,class:'guide'},pr);const a=el('line',{x1:24,x2:360,y1:y+mean[l],y2:y+mean[l],class:'avg'},pr);a.style.strokeDasharray=336;a.style.strokeDashoffset=336;return{y,a}});
const beads=[];lanes.forEach((ln,l)=>words.forEach((w,i)=>{const c=el('circle',{r:4.3,class:'bead',cx:LX0+i*LDX,cy:ln.y},pr);beads.push({c,l,y:ln.y,ph:r3()*6.28,f:.0016+r3()*.0018,a:10+r3()*10})}));
const SX0=420,SX1=636,SY0=80,SY1=330;
el('line',{x1:SX0,x2:SX1,y1:SY1,y2:SY1,class:'axis'},pr);el('line',{x1:SX0,x2:SX0,y1:SY0-6,y2:SY1,class:'axis'},pr);
el('text',{x:SX1,y:SY1+24,class:'lab sm','text-anchor':'end'},pr).textContent='PHQ-8 severity';
el('text',{x:SX0,y:SY0-14,class:'lab sm'},pr).textContent='speaker score';el('text',{x:SX1,y:SY0-14,class:'lab sm hide-sm','text-anchor':'end'},pr).textContent='illustrative points';
const corr=p=>{const n=p.length,mx=p.reduce((s,a)=>s+a[0],0)/n,my=p.reduce((s,a)=>s+a[1],0)/n;let sxy=0,sxx=0,syy=0;p.forEach(([x,y])=>{sxy+=(x-mx)*(y-my);sxx+=(x-mx)**2;syy+=(y-my)**2});return{r:sxy/Math.sqrt(sxx*syy),b:sxy/sxx,mx,my}};
let pts,fitP;for(let s=1;s<400;s++){const r=rng(s*31);pts=[...Array(40)].map(()=>[r()*24,r()]);mean.forEach((m,l)=>pts[l][1]=(m+14)/28);fitP=corr(pts);if(Math.abs(fitP.r)<.05)break}
const px=x=>SX0+12+x/24*(SX1-SX0-24),py=y=>SY1-16-y*(SY1-SY0-30);
const others=pts.slice(NL).map(p=>{const c=el('circle',{cx:px(p[0]),cy:py(p[1]),r:3.6,class:'oth'},pr);c.style.opacity=0;c.style.transition='opacity .6s';return c});
const yAt=x=>fitP.my+fitP.b*(x-fitP.mx);
const fit=el('path',{d:`M${px(0)},${py(yAt(0))} L${px(24)},${py(yAt(24))}`,class:'fit'},pr);const fitL=fit.getTotalLength();fit.style.strokeDasharray=fitL;fit.style.strokeDashoffset=fitL;
const spk=mean.map((m,l)=>{const c=el('circle',{r:6.5,class:'spk mv'},pr);tr(c,362,lanes[l].y+m);c.style.opacity=0;return c});
const prSeg=$('#pr-seg');let ph=0,prAuto=true,prVis=false,raf=0;
function setPr(p){ph=p;pr.classList.toggle('p2',p===2);
  lanes.forEach((ln,l)=>{ln.a.style.transitionDelay=l*90+'ms';ln.a.style.strokeDashoffset=p>=1?0:336});
  spk.forEach((c,l)=>{c.style.transitionDelay=(p===2?l*110:p===1?700+l*90:0)+'ms';const q=p===2?[px(pts[l][0]),py(pts[l][1])]:[362,lanes[l].y+mean[l]];tr(c,q[0],q[1]);c.style.opacity=p>=1?1:0});
  others.forEach((o,i)=>{o.style.transitionDelay=(p===2?700+i*22:0)+'ms';o.style.opacity=p===2?.45:0});
  fit.style.transitionDelay=p===2?'1500ms':'0ms';fit.style.strokeDashoffset=p===2?0:fitL;
  $('#pr-a').classList.toggle('on',p>=1);
  press(prSeg,prSeg.querySelector(`[data-p="${p}"]`));
}
function loop(t){beads.forEach(b=>{const tgt=b.y+mean[b.l]+(ph===0&&!still?b.a*Math.sin(t*b.f+b.ph)*Math.sin(t*b.f*.37+b.ph*2):0);const cy=+b.c.getAttribute('cy');b.c.setAttribute('cy',(still?tgt:cy+(tgt-cy)*.09).toFixed(2))});if(prVis)raf=requestAnimationFrame(loop)}
new IntersectionObserver(es=>{prVis=es[0].isIntersecting;cancelAnimationFrame(raf);if(prVis)raf=requestAnimationFrame(loop)}).observe(pr);
prSeg.addEventListener('click',e=>{const b=e.target.closest('button');if(b){prAuto=false;setPr(+b.dataset.p)}});
setPr(0);
let prRun=0;enter($('#rm-prosody'),async()=>{if(!prAuto)return;const k=++prRun;setPr(0);await sleep(2600);if(!prAuto||k!==prRun)return;setPr(1);await sleep(3000);if(prAuto&&k===prRun)setPr(2)});

/* 4. memories */
const mm=$('#mm-svg');
const defs=el('defs',{},mm);
const grad=(id,a,b)=>{const g=el('linearGradient',{id,x1:0,y1:0,x2:0,y2:1},defs);el('stop',{offset:0,style:`stop-color:${a}`},g);el('stop',{offset:1,style:`stop-color:${b}`},g)};
grad('g1','color-mix(in oklab,var(--amber) 45%,var(--panel))','color-mix(in oklab,var(--rose) 30%,var(--panel))');
grad('g2','var(--night)','color-mix(in oklab,var(--night) 70%,var(--blue))');
grad('g3','color-mix(in oklab,var(--green) 22%,var(--panel))','color-mix(in oklab,var(--amber) 22%,var(--panel))');
const rg=el('radialGradient',{id:'lamp'},defs);el('stop',{offset:0,style:'stop-color:var(--amber);stop-opacity:.9'},rg);el('stop',{offset:1,style:'stop-color:var(--amber);stop-opacity:0'},rg);
[42,56,70,84,98].forEach(y=>el('line',{x1:40,x2:620,y1:y,y2:y,class:'staff'},mm));
const melody=[4,6,7,9,7,4,2,4,6,9];
const freqs=[196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.25];
const notes=melody.map((s,i)=>{const x=82+i*56,y=110-s*6,g=el('g',{class:'note'},mm);el('ellipse',{cx:x,cy:y,rx:6.6,ry:4.6,transform:`rotate(-20 ${x} ${y})`},g);el('line',{x1:x+6,x2:x+6,y1:y-1,y2:y-30},g);return{x,y,g,s,b:el('circle',{cx:x,cy:y,r:6,class:'bloom'},mm)}});
const head=el('line',{x1:0,x2:0,y1:30,y2:112,class:'head'},mm);head.style.opacity=0;
const FX=[36,242,448],FY=150,FW=176,FH=190;
const frames=FX.map((fx,i)=>{const g=el('g',{transform:`translate(${fx},${FY})`},mm);const cp=el('clipPath',{id:'c'+i},defs);el('rect',{width:FW,height:FH,rx:14},cp);el('rect',{width:FW,height:FH,rx:14,class:'fr'},g);return el('g',{'clip-path':`url(#c${i})`},g)});
const parts=[];const sc=(f,n,t,a)=>{const e=el(t,a,frames[f]);e.classList.add('sc');parts.push([n,e]);return e};
sc(0,0,'rect',{width:FW,height:FH,fill:'url(#g1)'});
sc(0,1,'circle',{cx:118,cy:92,r:26,style:'fill:color-mix(in oklab,var(--amber) 70%,var(--panel))'});
sc(0,2,'rect',{y:118,width:FW,height:72,style:'fill:color-mix(in oklab,var(--teal) 45%,var(--panel))'});
sc(0,2,'path',{d:'M96 136h44M104 148h28M110 160h16',style:'stroke:color-mix(in oklab,var(--amber) 60%,var(--panel));stroke-width:2.5;stroke-linecap:round'});
sc(0,2,'path',{d:'M38 128 l20 0 l-4 6 h-12z M48 128 v-14 l9 12',style:'fill:var(--ink2);stroke:var(--ink2);stroke-width:1.2;stroke-linejoin:round'});
sc(1,3,'rect',{width:FW,height:FH,fill:'url(#g2)'});
sc(1,3,'rect',{x:24,y:28,width:64,height:82,rx:4,style:'fill:color-mix(in oklab,var(--night) 60%,#0d1418);stroke:color-mix(in oklab,var(--amber) 40%,var(--panel));stroke-width:2'});
sc(1,3,'circle',{cx:66,cy:50,r:9,style:'fill:#f3ead2'});
sc(1,4,'circle',{cx:128,cy:104,r:58,fill:'url(#lamp)'});
sc(1,4,'path',{d:'M110 92 h36 l-8 -24 h-20z M128 92 v46',style:'fill:color-mix(in oklab,var(--amber) 75%,#fff);stroke:color-mix(in oklab,var(--amber) 60%,#000);stroke-width:1.5'});
sc(1,5,'rect',{x:12,y:138,width:152,height:6,rx:3,style:'fill:color-mix(in oklab,var(--amber) 35%,var(--night))'});
sc(1,5,'path',{d:'M48 124 h18 v10 a9 9 0 0 1 -18 0z M66 127 a5 5 0 0 1 0 8',style:'fill:#efe6d4;stroke:#efe6d4;stroke-width:1.5'});
sc(2,6,'rect',{width:FW,height:FH,fill:'url(#g3)'});
sc(2,6,'path',{d:'M0 150 C50 132 120 160 176 140 V190 H0z',style:'fill:color-mix(in oklab,var(--green) 40%,var(--panel))'});
sc(2,7,'g',{}).innerHTML='<rect x="30" y="92" width="5" height="50" rx="2" fill="currentColor"/><circle cx="32" cy="82" r="22"/><rect x="140" y="86" width="5" height="54" rx="2"/><circle cx="142" cy="74" r="26"/>';
parts[parts.length-1][1].style.fill='color-mix(in oklab,var(--green) 70%,var(--ink2))';parts[parts.length-1][1].style.color='color-mix(in oklab,var(--green) 70%,var(--ink2))';
sc(2,8,'g',{style:'fill:var(--ink2)'}).innerHTML='<circle cx="78" cy="118" r="6"/><rect x="72" y="126" width="12" height="20" rx="6"/>';
sc(2,9,'g',{style:'fill:var(--rose)'}).innerHTML='<circle cx="98" cy="120" r="5.4"/><rect x="92.6" y="127" width="10.8" height="18" rx="5.4"/>';
let ac=null,sound=false,mmRun=0;
const tone=f=>{if(!ac||!sound)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.7)};
function playMm(){
  const run=++mmRun,dur=7600,x0=50,x1=620;let t0=0,next=0;
  parts.forEach(([,e])=>e.classList.remove('on'));notes.forEach(n=>n.g.classList.remove('hit'));
  if(still){parts.forEach(([,e])=>e.classList.add('on'));return}
  head.style.opacity=.7;
  const step=t=>{if(run!==mmRun)return;if(!t0)t0=t;const p=Math.min((t-t0)/dur,1),x=x0+(x1-x0)*p;head.setAttribute('x1',x);head.setAttribute('x2',x);
    while(next<notes.length&&x>=notes[next].x){const n=notes[next];n.g.classList.add('hit');n.b.classList.remove('go');n.b.getBoundingClientRect();n.b.classList.add('go');tone(freqs[n.s]);const k=next;parts.forEach(([m,e])=>{if(m===k)e.classList.add('on')});next++}
    if(p<1)requestAnimationFrame(step);else head.style.opacity=0};
  requestAnimationFrame(step);
}
$('#mm-play').addEventListener('click',playMm);
$('#mm-sound').addEventListener('click',e=>{sound=!sound;if(sound&&!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(err){sound=false}}if(ac&&sound)ac.resume?.();e.currentTarget.setAttribute('aria-pressed',String(sound));e.currentTarget.textContent=sound?'Sound on':'Sound off'});
enter($('#rm-memory'),()=>playMm(),.45);

/* 5. murmur */
const mu=$('#mu-svg'),CX=360,CY=230,RR=166;
const muMq=matchMedia('(max-width:640px)'),fitMu=()=>mu.setAttribute('viewBox',muMq.matches?'166 36 388 388':'0 0 720 460');fitMu();muMq.addEventListener('change',fitMu);disposers.push(()=>muMq.removeEventListener('change',fitMu));
const lens=[['Psychoanalytic','Psychoanalytic','Does this feeling seem familiar? Roughly when have you felt it before?',['This feeling may','be older than','this report.']],['Adlerian','Adlerian','If this worry were gone tomorrow, what would be different in your life? What would you start doing?',['Waiting may serve','a purpose I','haven\u2019t named.']],['Existential','Existential','What does this worry reveal that you care about? If you did not care at all, would it still bother you?',['It bothers me','because the work','matters to me.']],['Person-centered','Person-centered','Name a few words for how you feel right now. They do not have to make sense or be explained.',['I feel rushed,','and I\u2019m being','hard on myself.']],['Gestalt','Gestalt','Pause for a moment. Where in your body do you feel this most when you think about it?',['I put it off.','Right now I','notice I\u2019m tense.']],['Behavioral','Behavioral','The last time this worry showed up, what was happening just before?',['Putting it off','brought relief, so','it happened again.']],['Mindfulness','Mindfulness and acceptance','Take three breaths and notice what you feel, without changing it. Then write: what is the sentence this worry says to you most often?',['I\u2019m having','the thought','\u201cI always do this.\u201d']],['REBT','Rational emotive behavior (REBT)','What happened? Only the facts, as a camera would have recorded them.',['I wish I\u2019d','started sooner.','A wish, not a must.']],['Cognitive','Cognitive','When this happened, what was the first thought that popped into your head?',['This report','slipped. \u201cAlways\u201d','is worth checking.']],['Reality','Reality and choice theory','In this situation, what do you really want?',['I choose to wait.','Is it getting me','what I want?']],['Feminist','Feminist','Are there \u201cshoulds\u201d here that came from other people or society?',['I may be judging','myself by','others\u2019 standards.']],['Solution-focused','Solution-focused','From 0 to 10, where 0 means this is nothing like how you want it and 10 means you are satisfied with how it is going, where are you now?',['Not every report','slipped. What was','different then?']],['Narrative','Narrative','If this worry were a character, what would you name it?',['\u201cLast-Minute\u201d','showed up again.','It\u2019s not who I am.']],['Family systems','Family systems','Who in your family, or close to you, has been through something similar or has a similar worry?',['I may have learned','this pattern','in my family.']]];
const ORIG=['The report slipped','to the last day','again. I always','do this.'],ORIG_FULL='The report slipped to the last day again. I always do this. I should have started sooner, but maybe tomorrow will be easier.';
const lhue=k=>`hsl(${(k*360/14+8)%360} 40% 54%)`;
const beam=el('path',{d:`M${CX-5},${CY-RR+10} L${CX+5},${CY-RR+10} L${CX+52},${CY-86} L${CX-52},${CY-86}Z`,class:'beam'},mu);
el('circle',{cx:CX,cy:CY,r:RR,style:'fill:none;stroke:var(--line);stroke-dasharray:2 5'},mu);
const wbox=el('g',{class:'wbox',tabindex:0,role:'button','aria-label':'Show the original worry'},mu);
const worry=el('circle',{cx:CX,cy:CY,r:96,class:'worry'},wbox);
el('circle',{cx:CX,cy:CY,r:103,class:'fring'},wbox);
const wg=el('g',{class:'wg'},wbox);
const cname=el('text',{x:CX,y:CY+60,class:'cname','text-anchor':'middle'},wbox);
function drawWorry(lines,label){
  while(wg.firstChild)wg.removeChild(wg.firstChild);
  const n=lines.length,lh=23,y0=CY-2-(n-1)*lh/2-(label?10:0);
  const ts=lines.map((t,i)=>{const tx=el('text',{x:CX,y:y0+i*lh,class:'wtext','text-anchor':'middle'},wg);tx.textContent=t;return tx});
  let sc=1;ts.forEach(tx=>{let w=0;try{w=tx.getComputedTextLength()}catch(e){}const y=+tx.getAttribute('y'),dy=Math.max(Math.abs(y-15-CY),Math.abs(y+5-CY)),room=2*Math.sqrt(Math.max(0,96*96-dy*dy))-18;if(w>room&&w>0)sc=Math.min(sc,room/w)});
  wg.style.fontSize=sc<1?`${Math.max(14,19*sc).toFixed(1)}px`:'';
  cname.setAttribute('y',y0+(n-1)*lh+30);cname.textContent=label||'';
}
const nodes=lens.map(([short,full],k)=>{const a=(-90+k*360/14)*Math.PI/180,x=CX+RR*Math.cos(a),y=CY+RR*Math.sin(a);
  const g=el('g',{class:'ln',tabindex:0,role:'button','aria-label':full,'aria-pressed':'false'},mu);g.style.setProperty('--lh',lhue(k));
  el('circle',{cx:x,cy:y,r:21,class:'hit'},g);el('circle',{cx:x,cy:y,r:15,class:'halo'},g);el('circle',{cx:x,cy:y,r:20,class:'fring'},g);
  const c=el('circle',{cx:x,cy:y,r:8,class:'dot'},g);c.style.fill=lhue(k);
  const lx=CX+(RR+24)*Math.cos(a),ly=CY+(RR+24)*Math.sin(a)+4,anc=Math.abs(Math.cos(a))<.2?'middle':Math.cos(a)>0?'start':'end';
  el('text',{x:lx,y:Math.abs(Math.cos(a))<.2?(ly+(Math.sin(a)<0?-6:10)):ly,'text-anchor':anc},g).textContent=short;
  g.addEventListener('click',()=>{muAuto=false;setMu(k)});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();muAuto=false;setMu(k)}});
  return{g,c}});
const muBack=$('#mu-back');
const toOrig=()=>{muAuto=false;if(muK>=0)setMu(-1)};
wbox.addEventListener('click',toOrig);wbox.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toOrig()}});
if(muBack)muBack.addEventListener('click',toOrig);
mu.addEventListener('pointerdown',()=>mu.classList.add('ptr'));mu.addEventListener('keydown',()=>mu.classList.remove('ptr'));
let muK=-2,lastK=0,muAuto=true,muVis=false,turn=0,muT=0;
function setMu(k){if(k===muK)return;const first=muK===-2;
  if(k>=0){const d=((k-lastK)%14+14)%14;turn+=d>7?d-14:d;lastK=k;beam.style.transform=`rotate(${turn*360/14}deg)`;beam.style.fill=lhue(k);beam.style.opacity='';worry.style.stroke=lhue(k);worry.style.fill=`color-mix(in oklab,${lhue(k)} 10%,var(--panel))`}
  else{beam.style.opacity='0';worry.style.stroke='';worry.style.fill=''}
  muK=k;
  nodes.forEach((n,i)=>{const on=i===k;n.g.classList.toggle('on',on);n.g.setAttribute('aria-pressed',String(on));n.c.setAttribute('r',on?10:8)});
  wbox.classList.toggle('orig',k<0);
  if(muBack)muBack.hidden=k<0;
  const q=$('#ln-q'),nm=$('#ln-name');wg.style.opacity=0;q.style.opacity=0;
  clearTimeout(muT);muT=setTimeout(()=>{drawWorry(k<0?ORIG:lens[k][3],k<0?'':lens[k][0]);nm.textContent=k<0?'Sample worry':lens[k][1];q.textContent=k<0?ORIG_FULL:lens[k][2];wg.style.opacity=1;q.style.opacity=1},(still||first)?0:280);
}
setMu(-1);settle(mu);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(muK<0)drawWorry(ORIG,'');else drawWorry(lens[muK][3],lens[muK][0])});
new IntersectionObserver(es=>{muVis=es[0].isIntersecting},{threshold:.4}).observe(mu);
let muHover=false;mu.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')muHover=true});mu.addEventListener('pointerleave',()=>muHover=false);
setInterval(()=>{if(muAuto&&muVis&&!muHover&&!still&&!document.hidden)setMu(muK>=13?-1:muK+1)},4600);
/* voice line and mirror */
const pl=$('#pl'),phg=$('#ph');let vd='',vh='';for(let x=0;x<=520;x+=4){let y=56+10*Math.sin(x*.045)*Math.sin(x*.012+.5);if(x>=316&&x<=396)y-=30*Math.sin(Math.PI*(x-316)/80);vd+=(x?'L':'M')+x+','+y.toFixed(1);if(x>=328&&x<=384)vh+=(vh?'L':'M')+x+','+y.toFixed(1)}
pl.setAttribute('d',vd);phg.setAttribute('d',vh);const pL=pl.getTotalLength();pl.style.strokeDasharray=pL;pl.style.strokeDashoffset=pL;$('#phl').style.opacity=0;$('#phl').style.transition='opacity .6s 2.2s';
once($('#voice'),()=>{pl.style.strokeDashoffset=0;$('#voice').classList.add('on');$('#phl').style.opacity=1},.5);
once($('#mirror'),async()=>{for(const s of $$('.mirror span')){await sleep(320);s.classList.add('on')}await sleep(300);$('#counts').classList.add('on')},.5);

disposers.push(() => { try { if (typeof ac !== 'undefined' && ac) ac.close(); } catch (e) { /* already closed */ } });
return () => { alive = false; disposers.forEach(d => d()); };
}
