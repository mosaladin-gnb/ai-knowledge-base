(function(){
'use strict';
/* [KB:JS helpers] Namespace, element builder, random numbers, small maths */
const NN = window.NN = {models:[], algos:[], _id:0};
const $ = (s,r)=> (r||document).querySelector(s);
NN.KB = 'https://claude.ai/artifact/JohVhi37Mfj7Wyx5Ao1drA';
NN.NEXT = 'https://claude.ai/artifact/Uv9VcKpt8Bha11Atk9HNQX';

function h(tag, attrs){
  const e = document.createElement(tag);
  for(const k in (attrs||{})){
    const v = attrs[k];
    if(v==null || v===false) continue;
    if(k==='class') e.className=v;
    else if(k==='html') e.innerHTML=v;
    else if(k.slice(0,2)==='on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for(let i=2;i<arguments.length;i++){
    [].concat(arguments[i]).forEach(c=>{ if(c==null||c===false) return; e.append(c.nodeType? c : document.createTextNode(c)); });
  }
  return e;
}
NN.h = h;
function rngMaker(seed){ let a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
NN.rng = rngMaker;
NN.gauss = function(r){ let u=0,v=0; while(u===0)u=r(); while(v===0)v=r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
NN.clamp = (x,a,b)=> Math.max(a,Math.min(b,x));
NN.fmt = (x,d)=> (Math.abs(x)<0.005&&d!==0? 0:x).toFixed(d==null?2:d).replace('-','−');
const pad2 = n=> String(n).padStart(2,'0');
NN.pad2 = pad2;
const xc = ()=>[h('i',{class:'xc tl','aria-hidden':'true'}),h('i',{class:'xc br','aria-hidden':'true'})];
NN.xc = xc;

/* [KB:JS controls] Canvas, sliders, buttons, segmented switches. canvas sized to its container at mount time; dashed strokes stay hairline unless a scene marks emphasis */
NN.canvas = function(host, ratio, maxW, drag){
  const w = Math.max(220, Math.min(maxW||600, host.clientWidth||320));
  const hh = Math.round(w*ratio);
  const dpr = Math.min(2, window.devicePixelRatio||1);
  const c = h('canvas',{class:'cv'+(drag?' drag':'')});
  c.width = Math.round(w*dpr); c.height = Math.round(hh*dpr);
  c.style.width = w+'px'; c.style.height = hh+'px';
  host.append(c);
  const g = c.getContext('2d');
  g.scale(dpr,dpr);
  const sd=g.setLineDash.bind(g), st=g.stroke.bind(g); let dashed=false;
  g.setLineDash=function(a){ dashed=!!(a&&a.length); sd(a||[]); };
  g.stroke=function(p){ if(dashed&&!g._emph&&g.lineWidth>1.3){ const lw=g.lineWidth; g.lineWidth=1.3; p?st(p):st(); g.lineWidth=lw; } else { p?st(p):st(); } };
  return {c:c, g:g, w:w, h:hh,
    pos:function(ev){ const r=c.getBoundingClientRect(); return {x:(ev.clientX-r.left)*(w/(r.width||w)), y:(ev.clientY-r.top)*(hh/(r.height||hh))}; }};
};

NN.slider = function(host,o){
  const id='ctl'+(++NN._id);
  const out = h('output',{for:id});
  const inp = h('input',{type:'range',id:id,min:o.min,max:o.max,step:o.step||1,value:o.value});
  const f = o.fmt || (v=>String(v));
  const upd = ()=>{ out.textContent=f(+inp.value); };
  inp.addEventListener('input',()=>{ upd(); if(o.on) o.on(+inp.value); });
  upd();
  host.append(h('label',{class:'ctl',for:id}, h('span',null,o.label), inp, out));
  return {get v(){ return +inp.value; }, set:function(v){ inp.value=v; upd(); }, el:inp};
};
NN.btn = function(host,text,fn,main){ const b = h('button',{class:'btn'+(main?' main':''),type:'button'},text); b.addEventListener('click',fn); host.append(b); return b; };
NN.row = function(host,cls){ const d=h('div',{class:cls||'btns'}); host.append(d); return d; };
NN.seg = function(host, items, cur, on){
  const d = h('div',{class:'seg',role:'group'}); host.append(d);
  const bs = items.map((it,i)=>{ const b = h('button',{class:'btn',type:'button','aria-pressed':String(i===cur)},it); b.addEventListener('click',()=>{ bs.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i))); on(i); }); d.append(b); return b; });
  d.set=i=>bs.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));
  return d;
};
NN.text = function(host, cls){ const d=h('div',{class:cls||'read'}); host.append(d); return d; };
NN.loop = function(fn){ let on=true, id=0; function tick(t){ if(!on) return; fn(t); id=requestAnimationFrame(tick); } id=requestAnimationFrame(tick); return function(){ on=false; cancelAnimationFrame(id); }; };

/* [KB:JS expander] cross expander: a box grows from the tapped element, crosses riding its bottom corners */
const reduce = ()=> !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
NN.expandTo = function(el, hash){
  if(reduce()||!el.getBoundingClientRect){ location.hash=hash; return; }
  const r = el.getBoundingClientRect(), main=$('#app').getBoundingClientRect();
  const fly = h('div',{class:'xfly','aria-hidden':'true'}, xc());
  Object.assign(fly.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  document.body.append(fly);
  void fly.offsetWidth;
  const L=Math.max(8,main.left), W=Math.min(window.innerWidth-16, main.width);
  Object.assign(fly.style,{left:L+'px',top:'8px',width:W+'px',height:(window.innerHeight-16)+'px'});
  setTimeout(()=>{ location.hash=hash; fly.classList.add('out'); setTimeout(()=>fly.remove(),260); },340);
};
document.addEventListener('click',ev=>{
  const a = ev.target.closest && ev.target.closest('a[data-x]');
  if(!a || ev.metaKey || ev.ctrlKey) return;
  ev.preventDefault(); NN.expandTo(a, a.getAttribute('href'));
});

/* [KB:JS views] Shared view state views */
const app = ()=> $('#app');
let cleanup = null, first = true;
function clear(){ if(NN.thumbsClear) NN.thumbsClear(); if(cleanup){ try{cleanup();}catch(e){} cleanup=null; } app().innerHTML=''; }

/* [KB:JS home-view] Chapter list: hero, acts, tiles */
function tile(c){
  const a = h('a',{class:'xbox tile',href:'#'+c.id,'data-x':'1','data-id':c.id});
  const box = h('div',{class:'tile-cv'});
  a.append(h('span',{class:'tile-n'},pad2(c.n)+(c.tag?'  ·  '+c.tag:'')), h('span',{class:'tile-t'},c.name), box, h('span',{class:'tile-c'},c.cap), ...xc());
  NN.thumb(box,c);
  return a;
}
let openActs=null;
function loadOpen(){ if(openActs) return; openActs=new Set(); }
function showHome(){
  clear(); loadOpen();
  if(NN.lastCh){ const c=NN.chapters.find(x=>x.id===NN.lastCh); if(c) openActs.add(c.act); }
  const wrap = h('div');
  const hero = h('section',{class:'hero'},
    h('div',{class:'meta'},h('span',null,'AI Knowledge Base / Act 0'),h('span',null,NN.chapters.length+' chapters · '+NN.ACTS.length+' parts')),
    h('h1',{html:'Data and chance <span class="m">before the neuron</span>'}),
    h('p',{class:'lede'},'The groundwork under every AI model: what data is, how it is collected and described, how chance behaves, and how we draw conclusions from it. Read it on the Surface for the ideas, or switch to Deep for the maths and history.'),
    h('div',{class:'btns'}, h('a',{class:'btn main xbox',href:'#'+NN.chapters[0].id,'data-x':'1'},'Start at 01 →',...xc()), h('a',{class:'btn xbox',href:NN.NEXT},'Go to Acts 1–8: neural networks',...xc()), h('a',{class:'btn xbox',href:NN.KB},'Back to the knowledge base',...xc())));
  wrap.append(hero);
  const head=h('div',{class:'idx-head'},h('h2',{class:'big'},'The path'));
  const ctl=h('div',{class:'ctl-row'}); head.append(ctl); wrap.append(head);
  const acts=[];
  NN.ACTS.forEach((act,ai)=>{
    const chs=NN.chapters.filter(c=>c.act===ai);
    const d = h('details',{class:'act',open:openActs.has(ai)?'':null,'data-act':ai});
    d.append(h('summary',null, h('span',{class:'act-num'},'0.'+(ai+1)), h('span',{class:'act-mid'}, h('span',{class:'act-n'},'Part '+(ai+1)+' · '+(chs.length>1?'chapters '+pad2(chs[0].n)+'–'+pad2(chs[chs.length-1].n):'chapter '+pad2(chs[0].n))), h('span',{class:'act-t'},act.name), h('span',{class:'act-say'},act.say)), h('span',{class:'pm','aria-hidden':'true'})));
    const g = h('div',{class:'grid'}); chs.forEach(c=>g.append(tile(c))); d.append(g);
    d.addEventListener('toggle',()=>{ if(d.open) openActs.add(ai); else openActs.delete(ai); });
    acts.push(d); wrap.append(xwrap(d));
  });
  NN.btn(ctl,'Expand',()=>acts.forEach(d=>{ d.open=true; }));
  NN.btn(ctl,'Collapse',()=>acts.forEach(d=>{ d.open=false; }));
  wrap.append(h('p',{class:'closing',html:'Data, described honestly. Chance, measured. Conclusions, with their uncertainty. <a href="'+NN.NEXT+'">Next comes the neuron →</a>'}));
  app().append(wrap);
  document.title = 'Neural Network Explorer';
}
/* [KB:JS chapter-view] One chapter: notes, demo, formula, navigation */
function xwrap(d){ const w=h('div',{class:'xwrap xbox'+(d.open?' open':'')}, d, ...xc()); d.addEventListener('toggle',()=>w.classList.toggle('open',d.open)); return w; }
function deep(el){ el.classList.add('deep'); return el; }
function pop(title, open, body){ const d=h('details',{class:'xpop',open:open?'':null}, h('summary',null,title), h('div',{class:'xpop-b'},body)); return xwrap(d); }
function showChapter(i){
  clear();
  const list = NN.chapters, c = list[i], act = NN.ACTS[c.act], N=c.notes||{};
  const prev = list[i-1], next = list[i+1];
  const panel = h('section',{class:'panel'});
  panel.append(h('a',{class:'back xbox',href:'#path','data-nav':'home'},'← All chapters',...xc()));
  panel.append(h('div',{class:'meta'},h('span',null,'Act 0 · Part '+(c.act+1)+' — '+act.name),h('span',null,pad2(c.n)+' / '+list.length)));
  const pw=(c.n/list.length*100).toFixed(1)+'%', pi=h('i',{style:'width:'+(NN.lastPw||pw)}); panel.append(h('div',{class:'prog'},pi)); NN.lastPw=pw; requestAnimationFrame(()=>requestAnimationFrame(()=>{ pi.style.width=pw; }));
  panel.append(h('h2',{class:'ch-t'},c.name));
  if(c.tag) panel.append(h('span',{class:'tag'},c.tag));
  panel.append(h('p',{class:'say'},c.say));
  if(N.idea){ const gd=h('button',{class:'kbbtn go-deep',type:'button','aria-expanded':'false'},'Go deeper \u2193');
    gd.addEventListener('click',()=>{ const on=panel.classList.toggle('show-deep'); gd.textContent=on?'Show less \u2191':'Go deeper \u2193'; gd.setAttribute('aria-expanded',String(on)); if(NN.paintLevel) NN.paintLevel(); if(on){ const t=panel.querySelector('.xwrap.deep'); if(t&&t.scrollIntoView) t.scrollIntoView({behavior:reduce()?'auto':'smooth',block:'nearest'}); } });
    panel.append(pop('The idea',true,[h('ol',{class:'pts'},N.idea.map(t=>h('li',null,t))), h('div',{class:'go-row'},gd)])); }
  if(N.deep){ const d=pop('Going deeper',true,h('ol',{class:'pts'},N.deep.map(t=>h('li',null,t)))); d.classList.add('deep'); panel.append(d); }
  if(c.formula) panel.append(h('div',{class:'formula deep',html:c.formula,role:'img','aria-label':c.formulaLabel||c.name+' formula'}));
  const demo = h('div',{class:'demo'}); panel.append(demo);
  if(N.v){ panel.append(deep(pop('Reading the formula',true,[h('p',{class:'brief'},N.brief), h('div',{class:'vars'}, N.v.map(r=>h('div',{class:'var'}, h('span',{class:'sym'},r[0]), h('span',{class:'what'},r[1]), h('span',{class:'where'},'In the picture: '+r[2]))))]))); }
  if(c.tips) panel.append(pop('Try this',true,h('div',{html:c.tips.replace(/^<b>[^<]*<\/b>\s*/,'')})));
  if(N.story) panel.append(deep(pop('Where it came from',true,[h('p',null,N.story), h('div',{class:'ba'}, h('div',null,h('b',null,'Before'),h('span',null,N.before)), h('div',null,h('b',null,'After'),h('span',null,N.after)))])));
  const nav = h('div',{class:'nav2'},
    prev? h('a',{class:'btn xbox',href:'#'+prev.id,'data-nav':'prev'},'← '+pad2(prev.n)+' '+(prev.short||prev.name),...xc()) : h('span'),
    next? h('a',{class:'btn xbox',href:'#'+next.id,'data-nav':'next'},pad2(next.n)+' '+(next.short||next.name)+' →',...xc()) : h('a',{class:'btn main xbox',href:NN.NEXT},'Continue to Act 1 \u2192',...xc()));
  app().append(panel, nav);
  NN.lastCh = c.id;
  if(NN.paintLevel) NN.paintLevel();
  cleanup = NN.scene(demo, c, pad2(c.n)+' / '+list.length+' — '+(c.short||c.name).toUpperCase()) || null;
  document.title = c.name+' • Neural Network Explorer';
}
let rendered=null;
/* [KB:JS router] Reads the address (#chapter-id) and shows the right view */
function route(force){
  const hsh = (location.hash||'').slice(1);
  if(force!==true && hsh===rendered) return;
  const i = NN.chapters.findIndex(c=>c.id===hsh);
  const from = rendered;
  if(i>=0) showChapter(i); else showHome();
  rendered=hsh;
  if(first){ first=false; return; }
  if(i<0 && NN.lastCh && NN.lastCh===from){
    /* back to all chapters: settle the chapter we came from in the middle of the screen */
    const tile = app().querySelector('[data-id="'+NN.lastCh+'"]');
    if(tile){ const r=tile.getBoundingClientRect(); window.scrollTo(0, Math.max(0, window.scrollY+r.top-(window.innerHeight-r.height)/2)); tile.classList.add('here'); tile.style.viewTransitionName='focus'; setTimeout(()=>{ tile.classList.remove('here'); tile.style.viewTransitionName=''; },1700); return; }
  }
  window.scrollTo(0,0);
}
/* [KB:JS morphs] morph between views: slide for previous/next, fade and settle for the chapter list */
NN.navigate = function(hash, kind){
  const go = ()=>{ location.hash=hash; route(true); };
  if(reduce()){ go(); return; }
  if(kind==='home'){ const fr=document.querySelector('.scene-frame'); if(fr) fr.style.viewTransitionName='focus'; }
  if(document.startViewTransition){
    const root=document.documentElement; root.setAttribute('data-vt',kind);
    try{ const t=document.startViewTransition(go); t.finished.finally(()=>root.removeAttribute('data-vt')); }catch(e){ root.removeAttribute('data-vt'); go(); }
  } else {
    const a=app(); a.classList.add('out-'+kind);
    setTimeout(()=>{ go(); a.classList.remove('out-'+kind); a.classList.add('in-'+kind); setTimeout(()=>a.classList.remove('in-'+kind),460); },200);
  }
};
document.addEventListener('click',ev=>{
  const a = ev.target.closest && ev.target.closest('a[data-nav]');
  if(!a || ev.metaKey || ev.ctrlKey) return;
  ev.preventDefault(); NN.navigate(a.getAttribute('href'), a.getAttribute('data-nav'));
});
/* [KB:JS start] Boot: theme switch, reading level, AI KB menu, back-to-top */
NN.start = function(){
  /* theme: same behaviour as the knowledge base. Light and Dark buttons, the pressed one shows the theme in effect */
  const root=document.documentElement, seg=$('#theme');
  const eff=()=>{ const t=root.getAttribute('data-theme'); if(t) return t; return (window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'; };
  const paint=()=>{ if(!seg) return; const t=eff(); seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===t))); };
  try{ const s=localStorage.getItem('ai-syllabus-theme'); if(s==='light'||s==='dark') root.setAttribute('data-theme',s); }catch(e){}
  if(seg) seg.addEventListener('click',ev=>{ const b=ev.target.closest('button'); if(!b) return; root.setAttribute('data-theme',b.dataset.m); try{ localStorage.setItem('ai-syllabus-theme',b.dataset.m); }catch(e){} paint(); });
  if(window.matchMedia){ const mq=window.matchMedia('(prefers-color-scheme: dark)'); if(mq.addEventListener) mq.addEventListener('change',paint); }
  paint();
  const lv=$('#level'); let sl='surface';
  /* page level: the top switch shows the level in force; a part opened locally with Go deeper leaves both unselected, as in the knowledge base */
  NN.paintLevel=()=>{ if(!lv) return; const m=root.getAttribute('data-level')||'surface', mixed=!!document.querySelector('.panel.show-deep'); lv.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(!mixed&&b.dataset.l===m))); };
  const setL=m=>{ document.querySelectorAll('.panel.show-deep').forEach(p=>{ p.classList.remove('show-deep'); const b=p.querySelector('.go-deep'); if(b){ b.textContent='Go deeper \u2193'; b.setAttribute('aria-expanded','false'); } }); root.setAttribute('data-level',m); NN.paintLevel(); };
  if(lv){ lv.addEventListener('click',ev=>{ const b=ev.target.closest('button'); if(b) setL(b.dataset.l); }); setL(sl); }
  const jm=$('#jump'); if(jm){ document.addEventListener('click',e=>{ if(!jm.contains(e.target)) jm.open=false; }); jm.querySelectorAll('a[href="#path"]').forEach(a=>a.addEventListener('click',()=>{ jm.open=false; })); }
  const top=$('#top-btn'); if(top){ const f=()=>top.classList.toggle('show',window.scrollY>500); window.addEventListener('scroll',f,{passive:true}); f(); top.addEventListener('click',ev=>{ ev.preventDefault(); window.scrollTo({top:0,behavior:reduce()?'auto':'smooth'}); }); }
  window.addEventListener('hashchange', route);
  let lastW = window.innerWidth, t=0;
  window.addEventListener('resize',()=>{ clearTimeout(t); t=setTimeout(()=>{ if(Math.abs(window.innerWidth-lastW)>60){ lastW=window.innerWidth; const y=window.scrollY; route(); window.scrollTo(0,y); } },250); });
  route();
};
})();
