(function(){
'use strict';
/* [KB:JS palette] Colour tokens read from CSS, for drawing on canvas */
const NN = window.NN;
const TAU = Math.PI*2;
/* Ledger red. Accent marks what is learning or active. Ink carries data, grey carries baselines. */
const THEMES = {
  light:{bg:'#F3F3F1',panel:'#FBFBF9',soft:'#E6E6E2',line:'#D4D4D0',faint:'#A9A9A4',mute:'#6F6F6B',ink:'#0A0A0A',acc:'#CF2A1E'},
  dark: {bg:'#0A0A0A',panel:'#121212',soft:'#1C1C1C',line:'#262626',faint:'#4A4A4A',mute:'#8A8A8A',ink:'#F2F2F2',acc:'#F2453A'}
};
const COL = NN.COL = {};
function isDark(){
  const a=document.documentElement.getAttribute('data-theme');
  if(a==='dark') return true; if(a==='light') return false;
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
function applyTheme(){
  const T=THEMES[isDark()?'dark':'light'];
  Object.assign(COL,{bg:T.bg,panel:T.panel,soft:T.soft,line:T.line,faint:T.faint,mute:T.mute,dim:T.mute,ink:T.ink,acc:T.acc,
    /* old scene colour names, mapped onto the monochrome system */
    amber:T.acc, purple:T.acc, red:T.ink, teal:T.ink, green:T.ink, pink:T.mute, blue:T.mute});
  NN.ACC=[T.ink,T.acc,T.mute,T.faint,T.ink];
}
applyTheme();
if(window.matchMedia){ const mq=window.matchMedia('(prefers-color-scheme: dark)'); if(mq.addEventListener) mq.addEventListener('change',applyTheme); }
if(window.MutationObserver) new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

const cache = {};
function rgba(hex,a){ let c=cache[hex]; if(!c){ const n=parseInt(hex.slice(1),16); c=cache[hex]=[(n>>16)&255,(n>>8)&255,n&255]; } return 'rgba('+c[0]+','+c[1]+','+c[2]+','+(a==null?1:a)+')'; }
const SANS='"Inter",-apple-system,system-ui,sans-serif', MONO='"IBM Plex Mono",ui-monospace,monospace';

/* a cross centred on a point, the HUD mark */
function cross(g,x,y,s,col,lw){ g.strokeStyle=col; g.lineWidth=lw||1.2; g.lineCap='round'; g.beginPath(); g.moveTo(x-s,y); g.lineTo(x+s,y); g.moveTo(x,y-s); g.lineTo(x,y+s); g.stroke(); }

/* [KB:JS draw-helpers] Stage grid, text, charts and shapes for every scene */
const G = NN.G = {
  rgba:rgba, TAU:TAU, cross:cross,
  lerp:(a,b,t)=>a+(b-a)*t,
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),
  ease:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
  easeOut:t=>1-Math.pow(1-t,3),
  smooth:(cur,target,k,dt)=>cur+(target-cur)*(1-Math.exp(-k*dt)),
  sig:x=>1/(1+Math.exp(-x)),
  /* flat paper, hairline grid, crosses sitting on the two bottom grid intersections */
  stage:function(g,w,h,mini){
    g.fillStyle=COL.bg; g.fillRect(0,0,w,h);
    g.lineCap='round'; g.lineJoin='round';
    const cell=Math.max(24,Math.round(w/(mini?6:10))), ox=Math.round((w%cell)/2), oy=Math.round((h%cell)/2);
    g.strokeStyle=G.rgba(COL.line,mini?.6:.75); g.lineWidth=1;
    g.beginPath();
    for(let x=ox;x<=w;x+=cell){ g.moveTo(x+.5,0); g.lineTo(x+.5,h); }
    for(let y=oy;y<=h;y+=cell){ g.moveTo(0,y+.5); g.lineTo(w,y+.5); }
    g.stroke();
    const xs=[], ys=[]; for(let x=ox;x<=w;x+=cell) if(x>2&&x<w-2) xs.push(x+.5); for(let y=oy;y<=h;y+=cell) if(y>2&&y<h-2) ys.push(y+.5);
    if(xs.length>1&&ys.length>1){ cross(g,xs[0],ys[0],mini?4:6,COL.mute,1.2); cross(g,xs[xs.length-1],ys[ys.length-1],mini?4:6,COL.mute,1.2); }
  },
  glow:function(){}, noglow:function(g){ g.shadowBlur=0; },
  emph:function(g,on){ g._emph=!!on; },
  rr:function(g,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); },
  circ:function(g,x,y,r,fill,stroke,lw){ g.beginPath(); g.arc(x,y,Math.max(0.1,r),0,TAU); if(fill){ g.fillStyle=fill; g.fill(); } if(stroke){ g.strokeStyle=stroke; g.lineWidth=lw||1.5; g.stroke(); } },
  line:function(g,x1,y1,x2,y2,col,lw){ g.strokeStyle=col; g.lineWidth=lw||1.5; g.lineCap='round'; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); },
  text:function(g,s,x,y,col,size,al,wt){ g.fillStyle=col||COL.mute; g.font=(wt&&wt>=600?600:wt||400)+' '+(size||12)+'px '+SANS; g.textAlign=al||'left'; g.textBaseline='middle'; g.fillText(s,x,y); },
  mono:function(g,s,x,y,col,size,al){ g.fillStyle=col||COL.mute; g.font='500 '+(size||12)+'px '+MONO; g.textAlign=al||'left'; g.textBaseline='middle'; g.fillText(s,x,y); },
  wrap:function(g,s,x,y,maxW,lh,col,size){ g.fillStyle=col; g.font='400 '+size+'px '+SANS; g.textAlign='left'; g.textBaseline='middle'; const words=s.split(' '); let line='', yy=y; words.forEach(wd=>{ const t=line?line+' '+wd:wd; if(g.measureText(t).width>maxW&&line){ g.fillText(line,x,yy); line=wd; yy+=lh; } else line=t; }); if(line) g.fillText(line,x,yy); return yy; },
  /* line / area chart. series: [{v:[...], col, dash, fill, x:[...]?}] */
  chart:function(g,x,y,w,h,series,o){
    o=o||{}; const mini=o.mini;
    let lo=o.ymin, hi=o.ymax, n=0;
    series.forEach(s=>{ n=Math.max(n,s.v.length); s.v.forEach(v=>{ if(o.ymin==null) lo=lo==null?v:Math.min(lo,v); if(o.ymax==null) hi=hi==null?v:Math.max(hi,v); }); });
    if(lo==null) lo=0; if(hi==null||hi===lo) hi=lo+1;
    const x0=o.xmin==null?0:o.xmin, x1=o.xmax==null?Math.max(1,n-1):o.xmax;
    const px=v=>x+(v-x0)/(x1-x0)*w, py=v=>y+h-(v-lo)/(hi-lo)*h;
    g.fillStyle=COL.bg; g.fillRect(x,y,w,h);
    g.strokeStyle=COL.line; g.lineWidth=1;
    for(let i=0;i<=3;i++){ const yy=Math.round(y+h*i/3)+.5; g.beginPath(); g.moveTo(x,yy); g.lineTo(x+w,yy); g.stroke(); if(!mini&&o.ylab){ G.mono(g,o.ylab(hi-(hi-lo)*i/3),x-5,yy,COL.mute,9.5,'right'); } }
    series.forEach(s=>{
      const xs=s.x||s.v.map((_,i)=>i); if(s.v.length<2) return;
      const path=()=>{ g.beginPath(); s.v.forEach((v,i)=>{ const X=px(xs[i]), Y=py(v); if(i) g.lineTo(X,Y); else g.moveTo(X,Y); }); };
      if(s.fill){ path(); g.lineTo(px(xs[s.v.length-1]),y+h); g.lineTo(px(xs[0]),y+h); g.closePath(); g.fillStyle=rgba(s.col,.08); g.fill(); }
      path(); g.strokeStyle=s.col; g.lineWidth=s.lw||2; g.lineCap='round'; g.lineJoin='round'; if(s.dash) g.setLineDash(s.dash); g.stroke(); g.setLineDash([]);
      if(s.dot!==false){ const li=s.v.length-1; G.circ(g,px(xs[li]),py(s.v[li]),mini?2.6:3.6,s.col); }
    });
    return {px:px,py:py};
  }
};

/* [KB:JS scene-runtime] Mounts a scene: canvas, loop, controls, clicks and drags. scene runtime */
const reduce = ()=> !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const pad2=n=>String(Math.floor(n)).padStart(2,'0');
NN.scene = function(host, def, meta){
  const frame = NN.h('div',{class:'xbox scene-frame'});
  frame.append(NN.h('i',{class:'xc tl','aria-hidden':'true'}),NN.h('i',{class:'xc br','aria-hidden':'true'}));
  host.append(frame);
  const cv = NN.canvas(frame, def.ratio||0.7, def.maxW||720, true);
  const hud = NN.h('div',{class:'hud'}); const tc=NN.h('span'), lab=NN.h('span',null,meta||''); hud.append(tc,lab); frame.append(hud);
  const bar = NN.h('div',{class:'hudbar'}), barf=NN.h('i'); bar.append(barf); frame.append(bar);
  const api = {S:{}, cv:cv, t:0, paused:reduce(), speed:1, def:def, host:host};
  api.reset = function(){ api.S={}; api.t=0; def.init(api.S,{w:cv.w,h:cv.h,mini:false}); };
  api.reset();
  const row = NN.row(host,'btns');
  const pb = NN.btn(row,api.paused?'Play':'Pause',()=>{ api.paused=!api.paused; pb.textContent=api.paused?'Play':'Pause'; },true);
  NN.btn(row,'Replay',()=>{ api.reset(); if(def.after) def.after(api); });
  NN.slider(host,{label:'speed',min:0.25,max:3,step:0.25,value:1,fmt:v=>v+'×',on:v=>{ api.speed=v; }});
  if(def.controls) def.controls(host, api);
  let last=0;
  const pos = ev=>cv.pos(ev);
  cv.c.addEventListener('click',ev=>{ if(def.click){ const p=pos(ev); def.click(api.S,p.x,p.y,api); } });
  let down=false;
  cv.c.addEventListener('pointerdown',ev=>{ if(!def.drag) return; down=true; try{ cv.c.setPointerCapture(ev.pointerId); }catch(e){} const p=pos(ev); def.drag(api.S,p.x,p.y,api); });
  cv.c.addEventListener('pointermove',ev=>{ if(down&&def.drag){ const p=pos(ev); def.drag(api.S,p.x,p.y,api); } });
  const up=()=>{ down=false; }; cv.c.addEventListener('pointerup',up); cv.c.addEventListener('pointercancel',up);
  const stop = NN.loop(ts=>{
    const dt=Math.min(0.05,last?(ts-last)/1000:0.016); last=ts;
    if(!api.paused){ api.t+=dt*api.speed; if(def.step) def.step(api.S,dt*api.speed,api.t,cv.w,cv.h,api); }
    cv.g._emph=false; def.draw(cv.g,cv.w,cv.h,api.S,api.t,false,api);
    const t=api.t; tc.textContent=pad2(t/3600)+':'+pad2(t/60%60)+':'+pad2(t%60)+':'+pad2((t%1)*60);
    barf.style.width=((t%12)/12*100).toFixed(1)+'%';
  });
  return stop;
};

/* [KB:JS thumbnails] animated thumbnails for the chapter tiles */
const thumbs=[]; let tick=null, parity=0;
function ticker(){
  parity^=1;
  if(!parity){ for(const th of thumbs){ if(!th.vis) continue; th.t+=1/30; try{ if(th.def.step) th.def.step(th.S,1/30,th.t,th.cv.w,th.cv.h,th.api); th.cv.g._emph=false; th.def.draw(th.cv.g,th.cv.w,th.cv.h,th.S,th.t,true,th.api); }catch(e){} } }
  tick=requestAnimationFrame(ticker);
}
NN.thumb = function(host, def, ratio){
  const cv = NN.canvas(host, ratio||def.tr||0.7, 300, false);
  cv.c.className='tcv'; cv.c.style.width='100%'; cv.c.style.height='auto';
  const th={cv:cv,def:def,S:{},t:1.2,vis:true,api:{S:null,cv:cv,t:0,paused:false,speed:1,mini:true,reset:function(){}}};
  th.api.S=th.S;
  def.init(th.S,{w:cv.w,h:cv.h,mini:true});
  if(reduce()){ for(let i=0;i<110;i++){ th.t+=0.03; if(def.step) def.step(th.S,0.03,th.t,cv.w,cv.h,th.api); } def.draw(cv.g,cv.w,cv.h,th.S,th.t,true,th.api); return th; }
  def.draw(cv.g,cv.w,cv.h,th.S,th.t,true,th.api);
  if(window.IntersectionObserver){ const io=new IntersectionObserver(es=>{ th.vis=es[es.length-1].isIntersecting; },{rootMargin:'80px'}); io.observe(cv.c); th.io=io; }
  thumbs.push(th); if(!tick) tick=requestAnimationFrame(ticker);
  return th;
};
NN.thumbsClear = function(){ thumbs.forEach(t=>{ if(t.io) t.io.disconnect(); }); thumbs.length=0; if(tick){ cancelAnimationFrame(tick); tick=null; } };
})();
