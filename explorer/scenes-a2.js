(function(){
'use strict';
const NN=window.NN, G=NN.G, COL=NN.COL, fmt=NN.fmt, clamp=G.clamp;
function A(d){ NN.algos.push(d); }

/* [KB:SCENE top-k] Top-k sampling */
const TW=[['mat',30],['floor',22],['bed',14],['moon',10],['sky',8],['car',7],['tree',5],['pen',4]];
A({id:'top-k', name:'Top-k sampling', short:'Top-k', cap:'Pick from the k likeliest', line:'draw the next word from the k likeliest',
  ratio:0.86, tr:0.82,
  formula:'<i>p</i>′<sub><i>i</i></sub> = <i>p</i><sub><i>i</i></sub> / <span class="k">Σ</span><sub><i>j</i>∈top-<i>k</i></sub> <i>p</i><sub><i>j</i></sub>', formulaLabel:'p prime i is p i divided by the sum of the p j in the top k',
  tips:'<b>Try this.</b> Slide k down to 3. The dashed line cuts the list, the words below it fade, and the survivors grow to fill 100%. Each ball is one random draw, and the tally on the right shows only survivors ever get picked. At k = 8 even “pen” gets a turn.',
  init:function(S){ S.k=3; S.kd=3; S.v=TW.map(w=>w[1]/100); S.tally=TW.map(()=>0); S.n=0; S.acc=0; S.ball=null; S.pick=-1; S.pk=0; },
  step:function(S,dt){
    S.kd=G.smooth(S.kd,S.k,8,dt); const WV=TW.map(w=>Math.pow(w[1],1/(S.T||1))), all=WV.reduce((a,b)=>a+b,0), tot=WV.slice(0,S.k).reduce((a,b)=>a+b,0);
    TW.forEach((w,i)=>{ const tg=i<S.k?WV[i]/tot:WV[i]/all; S.v[i]=G.smooth(S.v[i],tg,8,dt); });
    S.pk=Math.max(0,S.pk-dt*2.5);
    S.acc+=dt; if(S.acc>1.0&&!S.ball){ S.acc=0; let r=Math.random()*tot,i=0; for(;i<S.k-1;i++){ r-=WV[i]; if(r<=0) break; } S.ball={i:i,p:0}; }
    if(S.ball){ S.ball.p+=dt/0.45; if(S.ball.p>=1){ S.tally[S.ball.i]++; S.n++; S.pick=S.ball.i; S.pk=1; S.ball=null; } }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?10:16, lx=mini?pad:pad, bx=w*(mini?0.26:0.2), bw=w*(mini?0.6:0.5), top=mini?16:24, rh=(h-top-(mini?20:36))/8, bh=Math.min(mini?8:15,rh*0.62);
    TW.forEach((wd,i)=>{ const y=top+rh*(i+0.5), kept=i<Math.round(S.kd-0.01+0.0)||i<S.kd-0.5, fade=clamp(S.kd-i,0,1)*0.75+0.25, col=kept?COL.pink:COL.faint;
      G.text(g,wd[0],lx,y,G.rgba(COL.ink,fade),mini?10:13,'left',kept?600:400);
      g.fillStyle=COL.soft; G.rr(g,bx,y-bh/2,bw,bh,bh/2); g.fill();
      const wv=Math.max(bh,bw*Math.min(1,S.v[i]*1.6)); g.fillStyle=G.rgba(i===S.pick&&S.pk>0?COL.amber:col,fade); if(kept) G.glow(g,col,10*fade,mini); G.rr(g,bx,y-bh/2,wv,bh,bh/2); g.fill(); G.noglow(g);
      if(!mini){ G.mono(g,Math.round(S.v[i]*100)+'%',bx+bw+8,y,G.rgba(COL.dim,fade),11); }
      const cnt=S.tally[i]; if(cnt>0){ if(mini){ G.circ(g,w-pad-3,y,2.2+Math.min(3,cnt*0.08),COL.amber); } else { for(let j=0;j<Math.min(cnt,5);j++) G.circ(g,w-pad-4-j*7,y,2.6,COL.amber); if(cnt>5) G.mono(g,'+'+(cnt-5),w-pad-44,y,COL.amber,9.5,'right'); } }
    });
    const cy=top+rh*S.kd; g.setLineDash([5,4]); g.strokeStyle=COL.pink; g.lineWidth=1.6; G.glow(g,COL.pink,8,mini); g.beginPath(); g.moveTo(pad,cy); g.lineTo(w-pad,cy); g.stroke(); g.setLineDash([]); G.noglow(g);
    G.text(g,'k = '+S.k,w-pad,cy-8,COL.pink,mini?10:12,'right',600);
    if(S.ball){ const i=S.ball.i, y0=top-6, y1=top+rh*(i+0.5), yy=G.lerp(y0,y1,G.ease(S.ball.p)), xx=bx+bw*0.5+Math.sin(S.ball.p*6)*6; G.glow(g,COL.amber,14,mini); G.circ(g,xx,yy,mini?3.5:5.5,COL.amber); G.noglow(g); }
    G.text(g,mini?'pick from the k likeliest':'draws so far: '+S.n+'   (amber dots = how often each was picked)',w/2,h-(mini?8:12),COL.dim,mini?10:11,'center');
  },
  controls:function(host,api){ NN.slider(host,{label:'keep k words',min:1,max:8,step:1,value:3,on:v=>{ api.S.k=v; api.S.tally=TW.map(()=>0); api.S.n=0; }}); const b=NN.row(host); NN.btn(b,'Draw 100 at once',()=>{ const S=api.S, tot=TW.slice(0,S.k).reduce((a,w)=>a+w[1],0); for(let j=0;j<100;j++){ let r=Math.random()*tot,i=0; for(;i<S.k-1;i++){ r-=TW[i][1]; if(r<=0) break; } S.tally[i]++; S.n++; } }); }
});

/* [KB:SCENE bpe] BPE */
const CORP=[['low',5],['lower',2],['newest',6],['widest',3]];
A({id:'bpe', name:'BPE tokenizer', short:'BPE', cap:'Merge the most common pairs', line:'merge the most common pair of symbols, again and again',
  ratio:0.82, tr:0.8,
  formula:'merge ( <span class="k">a</span>, <span class="k">b</span> ) with the highest count', formulaLabel:'merge the pair a b with the highest count',
  tips:'<b>Watch the chips.</b> The pair that appears most often lights up, then its two chips slide together and become one token. After a few merges, frequent chunks such as “low” and “est” are single tokens. A new word the model never saw can still be spelled from pieces it knows.',
  init:function(S,o){ S.mini=o.mini; S.reset=function(){ S.rows=CORP.map(c=>({n:c[1],tok:c[0].split('').map(ch=>({s:ch,x:0,w:0,f:0,init:false}))})); S.merges=[]; S.vocab=new Set(); CORP.forEach(c=>c[0].split('').forEach(ch=>S.vocab.add(ch))); S.ph=0; S.pt=0; S.pair=null; S.hold=0; }; S.reset(); },
  step:function(S,dt,t,w){
    const cwid=S.mini?9:13;
    S.rows.forEach(r=>{ let x=0; r.tok.forEach(tk=>{ tk.tw=tk.s.length*cwid+(S.mini?6:10); tk.tx=x; x+=tk.tw+(S.mini?3:5); if(!tk.init){ tk.x=tk.tx; tk.w=tk.tw; tk.init=true; } tk.x=G.smooth(tk.x,tk.tx,10,dt); tk.w=G.smooth(tk.w,tk.tw,10,dt); tk.f=Math.max(0,tk.f-dt*1.2); }); });
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.reset(); return; }
    S.pt+=dt;
    const pairs=()=>{ const m={}; S.rows.forEach(r=>{ for(let i=0;i<r.tok.length-1;i++){ const k=r.tok[i].s+'\u0001'+r.tok[i+1].s; m[k]=(m[k]||0)+r.n; } }); return Object.keys(m).map(k=>({k:k,n:m[k]})).sort((a,b)=>b.n-a.n); };
    if(S.ph===0){ if(!S.pair){ const p=pairs(); if(!p.length||p[0].n<2||S.merges.length>=6){ S.hold=2.2; return; } S.pair=p[0]; const [a,b]=p[0].k.split('\u0001'); S.rows.forEach(r=>{ for(let i=0;i<r.tok.length-1;i++) if(r.tok[i].s===a&&r.tok[i+1].s===b){ r.tok[i].f=1.6; r.tok[i+1].f=1.6; } }); }
      if(S.pt>1.1){ const [a,b]=S.pair.k.split('\u0001'); S.rows.forEach(r=>{ const o=[]; for(let i=0;i<r.tok.length;i++){ if(i<r.tok.length-1&&r.tok[i].s===a&&r.tok[i+1].s===b){ const m={s:a+b,x:r.tok[i].x,w:r.tok[i].w,f:1,init:true}; o.push(m); i++; } else o.push(r.tok[i]); } r.tok=o; }); S.merges.push(a+' + '+b); S.vocab.add(a+b); S.ph=1; S.pt=0; } }
    else if(S.pt>0.9){ S.ph=0; S.pt=0; S.pair=null; }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const left=mini?w*0.2:w*0.16, top=mini?14:26, rh=(h-top-(mini?34:70))/4, ch=mini?16:24;
    S.rows.forEach((r,ri)=>{ const y=top+rh*(ri+0.5); G.mono(g,'×'+r.n,mini?8:14,y,COL.faint,mini?9:11);
      r.tok.forEach(tk=>{ const merged=tk.s.length>1, col=merged?COL.purple:COL.dim, glow=tk.f>0; const x=left+tk.x;
        g.fillStyle=glow?G.rgba(COL.purple,.28):COL.panel; g.strokeStyle=glow?COL.ink:G.rgba(col,.85); g.lineWidth=glow?2.2:1.4; if(glow) G.glow(g,COL.purple,16,mini); G.rr(g,x,y-ch/2,tk.w,ch,6); g.fill(); g.stroke(); G.noglow(g);
        G.mono(g,tk.s,x+tk.w/2,y+0.5,merged?COL.ink:COL.dim,mini?11:15,'center'); }); });
    const last=S.merges.length?S.merges[S.merges.length-1]:'';
    G.text(g,S.pair?('merge: '+S.pair.k.replace('\u0001',' + ')):(S.merges.length?'merge: '+last:'find the most common pair'),w/2,h-(mini?18:44),COL.purple,mini?11:14,'center',600);
    G.text(g,mini?'merge the most common pairs':'vocabulary: '+S.vocab.size+' tokens   merges: '+(S.merges.join(',  ')||'none yet'),w/2,h-(mini?6:20),COL.dim,mini?10:11.5,'center');
  }
});

/* [KB:SCENE a-star] A* search */
const GC=14, GR=9, GS={x:1,y:4}, GG={x:12,y:4};
function astar(walls,wt){
  const key=(x,y)=>y*GC+x, gs={}, par={}, closed=new Set(), disc={}, order=[]; const open=[{x:GS.x,y:GS.y}]; gs[key(GS.x,GS.y)]=0; disc[key(GS.x,GS.y)]=0; const hh=(x,y)=>Math.abs(x-GG.x)+Math.abs(y-GG.y); let path=null;
  while(open.length){ let bi=0, bf=1e9; open.forEach((n,i)=>{ const f=gs[key(n.x,n.y)]+wt*hh(n.x,n.y); if(f<bf){bf=f;bi=i;} }); const c=open.splice(bi,1)[0], ck=key(c.x,c.y); if(closed.has(ck)) continue; closed.add(ck); order.push(ck);
    if(c.x===GG.x&&c.y===GG.y){ path=[]; let k=ck; while(k!==undefined){ path.push(k); k=par[k]; } path.reverse(); break; }
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{ const nx=c.x+d[0], ny=c.y+d[1], nk=key(nx,ny); if(nx<0||ny<0||nx>=GC||ny>=GR||walls.has(nk)||closed.has(nk)) return; const ng=gs[ck]+1; if(gs[nk]===undefined||ng<gs[nk]){ gs[nk]=ng; par[nk]=ck; if(disc[nk]===undefined) disc[nk]=order.length; open.push({x:nx,y:ny}); } }); }
  return {order:order,disc:disc,path:path};
}
A({id:'a-star', name:'A* search', short:'A*', cap:'Shortest path, guided by a guess', line:'find the shortest path, guided by a good guess',
  ratio:0.8, tr:0.78,
  formula:'<i>f</i>(<i>n</i>) = <span class="k"><i>g</i>(<i>n</i>)</span> + <span class="m"><i>h</i>(<i>n</i>)</span>', formulaLabel:'f of n equals g of n plus h of n',
  tips:'<b>Try this.</b> Set the guess weight to 0 and the search floods outward in every direction. At 1 it heads for the goal and explores far fewer squares. At 4 it rushes straight at the goal and can pick a longer path. Tap squares to build walls and watch it find a way around.',
  init:function(S,o){ S.wt=1; S.walls=new Set(); const add=(x,y)=>S.walls.add(y*GC+x); for(let y=1;y<GR-1;y++) if(y!==7) add(7,y); [3,4,5].forEach(y=>add(4,y)); [2,3,4,5].forEach(y=>add(10,y)); S.solve=function(){ S.r=astar(S.walls,S.wt); S.i=0; S.pp=0; S.hold=0; }; S.solve(); S.i=Math.floor(S.r.order.length*0.55); S.mini=o.mini; },
  after:function(api){ api.S.i=0; api.S.pp=0; },
  step:function(S,dt){ const n=S.r.order.length; if(S.i<n){ S.i=Math.min(n,S.i+dt*(S.mini?24:20)); } else if(S.r.path&&S.pp<1){ S.pp=Math.min(1,S.pp+dt/1.4); } else { S.hold+=dt; if(S.hold>1.8) S.solve(); } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?6:10, gh=h-(mini?18:34), cs=Math.min((w-2*pad)/GC,gh/GR), ox=(w-cs*GC)/2, oy=mini?4:8, ev=Math.floor(S.i);
    for(let y=0;y<GR;y++) for(let x=0;x<GC;x++){ const k=y*GC+x; g.fillStyle=COL.soft; G.rr(g,ox+x*cs+1,oy+y*cs+1,cs-2,cs-2,mini?1.5:3); g.fill(); }
    S.walls.forEach(k=>{ const x=k%GC, y=Math.floor(k/GC); g.fillStyle=COL.mute; G.rr(g,ox+x*cs+1,oy+y*cs+1,cs-2,cs-2,mini?1.5:3); g.fill(); });
    S.r.order.forEach((k,idx)=>{ if(idx>=ev) return; const x=k%GC, y=Math.floor(k/GC), age=clamp((ev-idx)/12,0,1); g.fillStyle=G.rgba(COL.teal,0.18+0.3*(1-age)*0.5+0.14); G.rr(g,ox+x*cs+1,oy+y*cs+1,cs-2,cs-2,mini?1.5:3); g.fill(); });
    if(ev<S.r.order.length){ Object.keys(S.r.disc).forEach(k=>{ k=+k; const di=S.r.disc[k], ei=S.r.order.indexOf(k); if(di<=ev&&(ei<0||ei>=ev)&&!S.walls.has(k)){ const x=k%GC, y=Math.floor(k/GC); g.strokeStyle=G.rgba(COL.green,.9); g.lineWidth=1.4; G.rr(g,ox+x*cs+2,oy+y*cs+2,cs-4,cs-4,2); g.stroke(); } }); const cur=S.r.order[Math.max(0,ev-1)], x=cur%GC, y=Math.floor(cur/GC); G.glow(g,COL.amber,12,mini); g.fillStyle=COL.amber; G.rr(g,ox+x*cs+2,oy+y*cs+2,cs-4,cs-4,3); g.fill(); G.noglow(g); }
    if(S.r.path&&S.pp>0){ const P=S.r.path, m=(P.length-1)*S.pp; g.strokeStyle=COL.amber; g.lineWidth=mini?2:3.4; g.lineJoin='round'; G.glow(g,COL.amber,12,mini); g.beginPath(); P.forEach((k,i)=>{ if(i>m+1) return; let x=(k%GC+.5)*cs+ox, y=(Math.floor(k/GC)+.5)*cs+oy; if(i>m){ const pk=P[i-1], px2=(pk%GC+.5)*cs+ox, py2=(Math.floor(pk/GC)+.5)*cs+oy, f=m-(i-1); x=G.lerp(px2,x,f); y=G.lerp(py2,y,f); } if(i) g.lineTo(x,y); else g.moveTo(x,y); }); g.stroke(); G.noglow(g); }
    G.glow(g,COL.green,12,mini); G.circ(g,ox+(GS.x+.5)*cs,oy+(GS.y+.5)*cs,cs*0.34,COL.green); G.glow(g,COL.pink,12,mini); G.circ(g,ox+(GG.x+.5)*cs,oy+(GG.y+.5)*cs,cs*0.34,COL.pink); G.noglow(g);
    if(mini){ G.text(g,'start',ox+(GS.x+.5)*cs,h-8,COL.green,9.5,'center'); G.text(g,'goal',ox+(GG.x+.5)*cs,h-8,COL.pink,9.5,'center'); }
    else G.mono(g,'explored '+Math.min(ev,S.r.order.length)+'   '+(S.r.path?'path '+(S.r.path.length-1)+' steps':'no path: tap a wall to open a gap'),12,h-10,COL.dim,11);
  },
  click:function(S,x,y,api){ const w=api.cv.w, h=api.cv.h, gh=h-34, cs=Math.min((w-20)/GC,gh/GR), ox=(w-cs*GC)/2, oy=8, gx=Math.floor((x-ox)/cs), gy=Math.floor((y-oy)/cs); if(gx<0||gy<0||gx>=GC||gy>=GR) return; if((gx===GS.x&&gy===GS.y)||(gx===GG.x&&gy===GG.y)) return; const k=gy*GC+gx; if(S.walls.has(k)) S.walls.delete(k); else S.walls.add(k); S.solve(); },
  controls:function(host,api){ NN.slider(host,{label:'weight on the guess',min:0,max:4,step:0.5,value:1,fmt:v=>fmt(v,1),on:v=>{ api.S.wt=v; api.S.solve(); }}); }
});

/* [KB:SCENE mcts] MCTS */
const MP=[0.25,0.4,0.72,0.5,0.35,0.2];
A({id:'mcts', name:'Monte Carlo tree search', short:'MCTS', cap:'Play out, keep wins', line:'play out many games and keep the moves that win',
  ratio:0.88, tr:0.8,
  formula:'UCB = <i>w</i>/<i>n</i> + <span class="k"><i>c</i></span> √( ln <i>N</i> / <i>n</i> )', formulaLabel:'UCB equals wins over visits plus c times the square root of ln N over n',
  tips:'<b>Watch one lap.</b> Pick a path down the tree, play the rest of the game at random, then walk the result back up the tree. Nodes grow with visits and turn green when they win often. Soon most laps go through the best move. Press “Play out 50” to skip ahead.',
  init:function(S,o){ S.c=1.4; S.mini=o.mini; S.reset=function(){ S.n=new Array(10).fill(0); S.w=new Array(10).fill(0); S.N=0; S.it=null; S.ph=0; S.pt=0; S.count=0; }; S.reset(); S.sel=function(){ const ucb=(i,par)=>S.n[i]===0?1e9:S.w[i]/S.n[i]+S.c*Math.sqrt(Math.log(S.n[par]+1)/S.n[i]); let best=1,bs=-1; [1,2,3].forEach(i=>{ const s=ucb(i,0); if(s>bs){bs=s;best=i;} }); let bl=0; bs=-1; [best*2+2,best*2+3].forEach(l=>{ const s=ucb(l,best); if(s>bs){bs=s;bl=l;} }); return [0,best,bl]; };
    S.apply=function(path,win){ path.forEach(i=>{ S.n[i]++; if(win) S.w[i]++; }); S.count++; }; for(let i=0;i<26;i++){ const p=S.sel(); S.apply(p,Math.random()<MP[p[2]-4]); } },
  after:function(api){ api.S.reset(); },
  step:function(S,dt){
    S.pt+=dt; if(!S.it){ const p=S.sel(); S.it={path:p,win:Math.random()<MP[p[2]-4],seed:S.count*7.3}; S.ph=0; S.pt=0; S.done=false; }
    const D=[0.7,0.7,0.9]; if(S.pt>=D[S.ph]){ if(S.ph===1&&!S.done){} S.ph++; S.pt=0; if(S.ph===3){ S.apply(S.it.path,S.it.win); S.it=null; if(S.count>=140) S.reset(); } }
    if(S.it&&S.ph===2&&!S.done&&S.pt>0.45){ S.done=true; }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pos=[{x:.5,y:.12},{x:.18,y:.45},{x:.5,y:.45},{x:.82,y:.45},{x:.1,y:.8},{x:.26,y:.8},{x:.42,y:.8},{x:.58,y:.8},{x:.74,y:.8},{x:.9,y:.8}].map(p=>({x:p.x*w,y:mini?p.y*(h-12)+4:p.y*(h-34)+14})), par=[-1,0,0,0,1,1,2,2,3,3];
    const on=new Set(S.it?S.it.path:[]), reveal=S.it?(S.ph===0?clamp(S.pt/0.7,0,1)*2:2):0;
    const mxChild=Math.max(...[1,2,3].map(i=>S.n[i]));
    for(let i=1;i<10;i++){ const a=pos[par[i]], b=pos[i], hot=S.it&&on.has(i)&&(par[i]===0||on.has(par[i]))&&((i<=3&&reveal>0)||(i>=4&&reveal>1)); g.strokeStyle=hot?G.rgba(COL.amber,.95):G.rgba(COL.faint,.45+Math.min(.4,S.n[i]*0.02)); g.lineWidth=hot?2.6:(mini?0.8:1)+Math.min(3,S.n[i]*0.07); if(hot) G.glow(g,COL.amber,10,mini); g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); G.noglow(g); }
    for(let i=0;i<10;i++){ const p=pos[i], n=S.n[i], rate=n?S.w[i]/n:0.5, col=n?(rate>0.55?COL.green:rate<0.4?COL.pink:COL.amber):COL.faint, r=(mini?4:7)+Math.min(mini?6:12,Math.sqrt(n)*(mini?1:1.5));
      const hot=on.has(i)&&S.it; G.glow(g,col,hot?18:8,mini); G.circ(g,p.x,p.y,r,G.rgba(col,n?0.75:0.3),hot?COL.ink:null,2); G.noglow(g);
      if(!mini) G.mono(g,S.w[i]+'/'+n,p.x,p.y+r+11,COL.dim,10,'center'); else if(n&&i<4) G.text(g,S.w[i]+'/'+n,p.x+(i===1?-r-10:r+10),p.y,COL.dim,9.5,'center'); }
    if(S.it&&S.ph>=1){ const l=pos[S.it.path[2]], k=S.ph===1?clamp(S.pt/0.7,0,1):1; g.strokeStyle=COL.faint; g.lineWidth=1.4; g.setLineDash([3,3]); g.beginPath(); g.moveTo(l.x,l.y+8); const n=8; for(let j=1;j<=n*k;j++){ g.lineTo(l.x+(j%2?-6:6)*Math.sin(S.it.seed+j),l.y+8+j*(mini?2:3.2)); } g.stroke(); g.setLineDash([]);
      if(S.ph>=2||k>=1){ const ex=l.x, ey=l.y+8+n*(mini?2:3.2); G.text(g,S.it.win?'✓':'✗',ex,ey+8,S.it.win?COL.green:COL.pink,mini?12:16,'center',700); }
      if(S.ph===2){ const k2=clamp(S.pt/0.8,0,1)*2, idx=k2<1?S.it.path[2]:S.it.path[1], from=k2<1?pos[S.it.path[2]]:pos[S.it.path[1]], to=k2<1?pos[S.it.path[1]]:pos[0], f=k2<1?k2:k2-1; G.glow(g,COL.amber,12,mini); G.circ(g,G.lerp(from.x,to.x,f),G.lerp(from.y,to.y,f),mini?2.5:4,COL.amber); G.noglow(g); } }
    const best=mxChild?([1,2,3].find(i=>S.n[i]===mxChild)):0;
    G.text(g,mini?'Monte Carlo: play out, keep wins':'laps: '+S.count+'   best move so far: '+(best?'Move '+best:'-')+'   '+(['1 choose a path','2 play it out at random','3 carry the result back up'][S.it?S.ph:2]),w/2,h-(mini?6:12),COL.dim,mini?10:11.5,'center');
  },
  controls:function(host,api){ NN.slider(host,{label:'explore c',min:0,max:3,step:0.1,value:1.4,fmt:v=>fmt(v,1),on:v=>{ api.S.c=v; }}); const b=NN.row(host); NN.btn(b,'Play out 50',()=>{ const S=api.S; for(let i=0;i<50;i++){ const p=S.sel(); S.apply(p,Math.random()<MP[p[2]-4]); } },true); NN.btn(b,'Start over',()=>{ api.S.reset(); }); }
});

/* [KB:SCENE pca] PCA */
A({id:'pca', name:'PCA', short:'PCA', cap:'Find the direction of most spread', line:'find the direction with the most spread',
  ratio:1.1, tr:0.82,
  formula:'maximise Var(<i>X</i><span class="k"><i>v</i></span>) &nbsp; subject to ‖<i>v</i>‖ = 1', formulaLabel:'maximise the variance of X v subject to v having length one',
  tips:'<b>Watch the chart.</b> The amber line sweeps round the cloud. Red ticks are the distance from each point to the line, and the chart underneath tracks how much spread the line keeps at each angle. The peak is the first principal component. Drag on the picture to turn the line yourself.',
  init:function(S,o){ const r=NN.rng(19); S.pts=[]; for(let i=0;i<(o.mini?46:70);i++){ const a=NN.gauss(r)*0.55, b=NN.gauss(r)*0.14; S.pts.push({x:a*Math.cos(0.6)-b*Math.sin(0.6),y:a*Math.sin(0.6)+b*Math.cos(0.6)}); }
    const mx=S.pts.reduce((a,p)=>a+p.x,0)/S.pts.length, my=S.pts.reduce((a,p)=>a+p.y,0)/S.pts.length; S.pts.forEach(p=>{p.x-=mx;p.y-=my;}); let sxx=0,syy=0,sxy=0; S.pts.forEach(p=>{sxx+=p.x*p.x;syy+=p.y*p.y;sxy+=p.x*p.y;}); S.tot=sxx+syy; S.best=((0.5*Math.atan2(2*sxy,sxx-syy)*180/Math.PI)%180+180)%180;
    S.curve=[]; for(let a=0;a<180;a+=2){ const th=a*Math.PI/180, ux=Math.cos(th), uy=Math.sin(th); let v=0; S.pts.forEach(p=>{ const q=p.x*ux+p.y*uy; v+=q*q; }); S.curve.push(100*v/S.tot); }
    S.ang=20; S.auto=true; },
  step:function(S,dt){ if(S.auto) S.ang=(S.ang+dt*(S.mini?30:34))%180; },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const sh=mini?h*0.68:h*0.66, cx=w/2, cy=sh/2+(mini?2:4), sc=Math.min(w*0.46,sh*0.5)/0.9, th=S.ang*Math.PI/180, ux=Math.cos(th), uy=Math.sin(th);
    const px=x=>cx+x*sc, py=y=>cy-y*sc; let v=0;
    const near=Math.min(Math.abs(S.ang-S.best),180-Math.abs(S.ang-S.best))<4;
    S.pts.forEach(p=>{ const q=p.x*ux+p.y*uy; v+=q*q; g.strokeStyle=G.rgba(COL.pink,mini?.25:.35); g.lineWidth=1; g.beginPath(); g.moveTo(px(p.x),py(p.y)); g.lineTo(px(q*ux),py(q*uy)); g.stroke(); });
    g.strokeStyle=COL.amber; g.lineWidth=mini?2:3; G.glow(g,COL.amber,near?26:12,mini); g.beginPath(); g.moveTo(px(-ux*1.2),py(-uy*1.2)); g.lineTo(px(ux*1.2),py(uy*1.2)); g.stroke(); G.noglow(g);
    S.pts.forEach(p=>{ G.glow(g,COL.teal,6,mini); G.circ(g,px(p.x),py(p.y),mini?2.4:4,COL.teal); }); G.noglow(g);
    S.pts.forEach(p=>{ const q=p.x*ux+p.y*uy; G.circ(g,px(q*ux),py(q*uy),mini?1.5:2.4,COL.amber); });
    const pct=100*v/S.tot; const cy0=sh+(mini?6:18), ch=h-cy0-(mini?16:30), n=S.curve.length;
    const ch2=G.chart(g,mini?10:34,cy0,w-(mini?20:50),ch,[{v:S.curve,col:COL.teal,fill:true,dot:false,lw:mini?1.6:2.2}],{ymin:0,ymax:100,xmin:0,xmax:n-1,mini:mini,ylab:v=>Math.round(v)+'%'});
    const mx=ch2.px(S.ang/2), my=ch2.py(pct); G.glow(g,COL.amber,14,mini); G.circ(g,mx,my,mini?3.4:5,COL.amber); G.noglow(g); g.strokeStyle=G.rgba(COL.amber,.35); g.lineWidth=1; g.beginPath(); g.moveTo(mx,cy0); g.lineTo(mx,cy0+ch); g.stroke();
    const bx=ch2.px(S.best/2); G.text(g,'★',bx,ch2.py(S.curve[Math.round(S.best/2)])-9,COL.amber,mini?10:13,'center');
    G.text(g,mini?'most spread = most information':'spread kept along the line: '+Math.round(pct)+'%'+(near?'   most spread':''),w/2,h-(mini?6:12),near?COL.amber:COL.dim,mini?10:12,'center',near?600:400);
    if(!mini) G.text(g,'angle of the line, 0° to 180°',w/2,cy0+ch+13,COL.faint,10,'center');
  },
  drag:function(S,x,y,api){ const w=api.cv.w, sh=api.cv.h*0.66, cx=w/2, cy=sh/2+4; S.auto=false; let a=Math.atan2(cy-y,x-cx)*180/Math.PI; S.ang=((a%180)+180)%180; },
  controls:function(host,api){ const b=NN.row(host); NN.btn(b,'Snap to the best line',()=>{ api.S.auto=false; api.S.ang=api.S.best; },true); NN.btn(b,'Keep sweeping',()=>{ api.S.auto=true; }); }
});

/* [KB:SCENE rlhf] RLHF */
const RS=[{n:'Blunt',t:'Boil water. Add egg. Ten minutes.'},{n:'Friendly',t:'Lower the egg into boiling water, wait about ten minutes, then cool it in cold water so it peels easily.'},{n:'Rambling',t:'Eggs are an interesting food with a long history, and boiling them is something many people have opinions about, so let us begin with water.'}];
const RANK=[1,0,2];
A({id:'rlhf', name:'RLHF', short:'RLHF', cap:'Humans pick, the model learns', line:'humans pick the better answer and the model learns from it',
  ratio:1.02, tr:0.82,
  formula:'<i>P</i>( <i>A</i> ≻ <i>B</i> ) = <span class="k">σ</span>( <i>r</i>(<i>A</i>) − <i>r</i>(<i>B</i>) )', formulaLabel:'the chance that A is preferred to B is sigma of reward of A minus reward of B',
  tips:'<b>Take over.</b> A simulated person picks answers on its own and prefers the friendly style. Tap a card to vote yourself and the bars at the bottom will move toward your taste. A real system trains a reward model on thousands of votes, then nudges the language model toward higher reward.',
  init:function(S,o){ S.r=[0,0,0]; S.p=[1/3,1/3,1/3]; S.votes=0; S.mini=o.mini; S.deal=function(){ const p=S.pr(); const d=()=>{ let x=Math.random(),i=0; for(;i<2;i++){ x-=p[i]; if(x<=0) break; } return i; }; let a=d(), b=d(), tries=0; while(b===a&&tries++<6) b=d(); if(a===b) b=(a+1)%3; S.pair=[a,b]; S.ph=0; S.pt=0; S.pickI=-1; S.forced=-1; }; S.pr=function(){ const e=S.r.map(Math.exp), z=e.reduce((a,b)=>a+b,0); return e.map(v=>v/z); }; S.vote=function(i){ const wn=S.pair[i], ls=S.pair[1-i]; S.r[wn]+=0.55; S.r[ls]-=0.55; S.votes++; }; S.deal(); S.ph=1; S.pt=0.9; S.pickI=RANK[S.pair[0]]<RANK[S.pair[1]]?0:1; },
  after:function(api){ api.S.deal(); },
  step:function(S,dt){
    const pr=S.pr(); S.p=S.p.map((v,i)=>G.smooth(v,pr[i],6,dt)); S.pt+=dt;
    if(S.ph===0&&S.pt>0.5){ S.ph=1; S.pt=0; if(S.forced<0) S.pickI=RANK[S.pair[0]]<RANK[S.pair[1]]?0:1; else S.pickI=S.forced; }
    else if(S.ph===1&&S.pt>1.3){ S.ph=2; S.pt=0; S.vote(S.pickI); }
    else if(S.ph===2&&S.pt>1.4){ S.deal(); }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?10:14, cw=(w-2*pad-10)/2, ch=mini?h*0.3:h*0.38, cy=mini?12:18;
    for(let i=0;i<2;i++){ const x=pad+i*(cw+10), chosen=S.ph>=1&&S.pickI===i, ghost=S.ph>=1&&S.pickI!==i, al=clamp(S.ph===0?S.pt/0.5:1,0,1)*(ghost?0.5:1);
      g.fillStyle=chosen?G.rgba(COL.purple,.22):COL.panel; g.strokeStyle=G.rgba(chosen?COL.purple:COL.faint,al+0.2); g.lineWidth=chosen?2.4:1.3; if(chosen) G.glow(g,COL.purple,18,mini); g.globalAlpha=Math.max(.2,al); G.rr(g,x,cy,cw,ch,10); g.fill(); g.stroke(); G.noglow(g);
      G.text(g,'Answer '+'AB'[i],x+cw/2,cy+(mini?ch/2:14),chosen?COL.ink:COL.dim,mini?11:12,'center',600);
      if(!mini) G.wrap(g,RS[S.pair[i]].t,x+10,cy+34,cw-20,15,COL.ink,12); g.globalAlpha=1; }
    const hx=G.lerp(w/2,pad+(S.pickI===1?1:0)*(cw+10)+cw*0.6,S.ph===1?G.ease(clamp(S.pt/1.0,0,1)):(S.ph===2?1:0)), hy=G.lerp(cy+ch+40,cy+ch*0.7,S.ph===1?G.ease(clamp(S.pt/1.0,0,1)):(S.ph===2?1:0));
    if(S.ph>=1){ g.fillStyle=COL.ink; g.beginPath(); g.moveTo(hx,hy); g.lineTo(hx+11,hy+11); g.lineTo(hx+5,hy+12); g.lineTo(hx+2,hy+18); g.closePath(); G.glow(g,COL.ink,8,mini); g.fill(); G.noglow(g); }
    if(S.ph===2){ const k=Math.sin(clamp(S.pt/1.4,0,1)*Math.PI); G.glow(g,COL.purple,16,mini); G.text(g,'✓ person picks '+'AB'[S.pickI],w/2,cy+ch+(mini?12:26),COL.purple,mini?11:14,'center',600); G.noglow(g); }
    else G.text(g,S.ph===0?'two answers appear':'person is choosing...',w/2,cy+ch+(mini?12:26),COL.dim,mini?10:12,'center');
    const by=cy+ch+(mini?26:50), bh=(h-by-(mini?20:28))/3;
    RS.forEach((s,i)=>{ const y=by+bh*(i+0.5), bw=w*(mini?0.5:0.55), bx=mini?w*0.28:w*0.26; if(!mini||i===1||true){ G.text(g,mini?(i===1?'reward':''):s.n,pad,y,COL.dim,mini?10:12,'left'); }
      g.fillStyle=COL.soft; G.rr(g,bx,y-(mini?3:5),bw,mini?6:10,5); g.fill(); g.fillStyle=COL.purple; G.glow(g,COL.purple,10,mini); G.rr(g,bx,y-(mini?3:5),Math.max(8,bw*S.p[i]*1.2),mini?6:10,5); g.fill(); G.noglow(g); if(!mini) G.mono(g,Math.round(S.p[i]*100)+'%',bx+bw+8,y,COL.ink,11); });
    G.text(g,mini?'reward → more answers like B':'votes: '+S.votes+'   bars = how likely the model is to answer in each style',w/2,h-(mini?6:10),COL.dim,mini?10:11,'center');
  },
  click:function(S,x,y,api){ const w=api.cv.w, h=api.cv.h, cy=18, ch=h*0.38; if(y<cy||y>cy+ch||S.ph>0&&S.ph<3&&S.forced>=0) return; const i=x<w/2?0:1; S.forced=i; S.pickI=i; S.ph=1; S.pt=0; },
  controls:function(host,api){ const b=NN.row(host); NN.btn(b,'Reset the model',()=>{ api.S.r=[0,0,0]; api.S.votes=0; api.S.deal(); }); }
});
})();
