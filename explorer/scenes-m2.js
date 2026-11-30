(function(){
'use strict';
const NN=window.NN, G=NN.G, COL=NN.COL, H=NN.h, fmt=NN.fmt, clamp=G.clamp, sig=G.sig;
const svg=b=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+b+'</svg>';
function M(d){ NN.models.push(d); }
const SENT=NN.attn.SENT, DOG=1, IT=6;

/* [KB:SCENE rnn] RNN and LSTM share this chain picture */
function chain(g,w,h,S,t,mini,kind){
  G.stage(g,w,h,mini); const n=9, pad=mini?8:12, cw=(w-2*pad)/n, xs=SENT.map((_,i)=>pad+(i+0.5)*cw), ch0=mini?h*0.5:h*0.36;
  const vals=[], rn=[]; for(let i=0;i<n;i++){ rn.push(i<DOG?0:Math.pow(S.wc,i-DOG)); } if(kind==='lstm'){ for(let i=0;i<n;i++) vals.push(i<DOG?0:(i===DOG?S.ig:S.f*vals[i-1])); } else rn.forEach(v=>vals.push(v));
  const pos=S.pos, cy=ch0+(mini?18:34), cs=Math.min(cw*0.82,mini?20:34);
  const c=G.chart(g,xs[0],mini?8:16,xs[n-1]-xs[0],ch0-(mini?14:30),(kind==='lstm'?[{v:rn.slice(0,pos+1),col:COL.pink,dash:[5,4],dot:false,lw:1.8},{v:vals.slice(0,pos+1),col:COL.teal,fill:true}]:[{v:vals.slice(0,pos+1),col:COL.pink,fill:true}]),{ymin:0,ymax:1,xmin:0,xmax:n-1,mini:mini,ylab:v=>Math.round(v*100)+'%'});
  if(!mini){ G.text(g,kind==='lstm'?'how much of “dog” is still in memory':'how much of “dog” is still in memory',xs[0]-2,6,COL.dim,11,'left'); if(kind==='lstm'){ G.text(g,'● LSTM',w-pad,6,COL.teal,11,'right'); G.text(g,'● plain RNN',w-pad-60,6,COL.pink,11,'right'); } }
  if(kind==='lstm'){ g.strokeStyle=G.rgba(COL.amber,.4); g.lineWidth=2; g.beginPath(); g.moveTo(pad,cy-cs*0.85); g.lineTo(w-pad,cy-cs*0.85); g.stroke(); if(!mini) G.text(g,'memory lane',pad,cy-cs*0.85-9,COL.amber,10,'left'); }
  for(let i=0;i<n;i++){ const read=i<=pos, cur=i===pos, v=vals[i], x=xs[i];
    if(i>0){ g.strokeStyle=G.rgba(read?COL.teal:COL.faint,read?.5:.25); g.lineWidth=1.4; g.beginPath(); g.moveTo(xs[i-1]+cs/2,cy); g.lineTo(x-cs/2,cy); g.stroke(); if(i<=pos&&v>0.02&&i>=DOG){ const ph=(t*0.9+i*0.2)%1; G.circ(g,G.lerp(xs[i-1]+cs/2,x-cs/2,ph),cy,Math.max(1.2,(mini?3:5)*(i===DOG?vals[i]:vals[i-1])),G.rgba(COL.amber,.9)); } }
    g.fillStyle=read?COL.panel:COL.panel; g.strokeStyle=cur?COL.amber:read?G.rgba(COL.teal,.8):COL.faint; g.lineWidth=cur?2.4:1.4; if(cur) G.glow(g,COL.amber,14,mini); G.rr(g,x-cs/2,cy-cs/2,cs,cs,mini?4:7); g.fill(); g.stroke(); G.noglow(g);
    if(read&&v>0.01){ G.glow(g,COL.amber,10*v,mini); G.circ(g,x,cy,Math.max(1.5,v*cs*0.42),G.rgba(COL.amber,.35+.6*v)); G.noglow(g); }
    if(kind==='lstm'&&read&&i>=DOG){ const px2=x, py2=cy-cs*0.85; G.glow(g,COL.amber,10,mini); G.circ(g,px2,py2,Math.max(1.5,v*(mini?4:7)),COL.amber); G.noglow(g); }
    if(kind==='lstm'&&!mini){ const gv=[S.f,i===DOG?S.ig:0.1,i===IT?0.85:0.3], gc=[COL.pink,COL.green,COL.blue]; gv.forEach((q,k)=>{ g.fillStyle=G.rgba(gc[k],read?.9:.25); const bh=10*q+1; g.fillRect(x-7+k*5.5,cy+cs/2+16-bh,3.6,bh); }); }
    const ly=cy+cs/2+(mini?10:(kind==='lstm'?30:14))+(i%2?(mini?9:14):0); G.text(g,SENT[i],x,ly,i===DOG||i===IT?COL.amber:(read?COL.ink:COL.faint),mini?8:11.5,'center',i===DOG||i===IT?600:400);
  }
  if(pos>=IT&&!mini){ const v=vals[IT], x=xs[IT]; const msg=kind==='lstm'?'still holds '+Math.round(v*100)+'% of “dog”':'dog has almost faded: '+Math.round(vals[IT]*100)+'%'; const col=kind==='lstm'?COL.teal:COL.pink; G.glow(g,col,12); G.text(g,msg,Math.min(w-pad-70,Math.max(pad+70,x)),h-12,col,13,'center',600); G.noglow(g); }
  else if(!mini) G.mono(g,'reading “'+SENT[pos]+'”   dog in memory: '+Math.round(vals[pos]*100)+'%',12,h-12,COL.dim,11.5);
  if(mini) G.text(g,kind==='lstm'?'at “it”, the memory still holds dog':'by “it”, dog has almost faded',w/2,h-7,kind==='lstm'?COL.teal:COL.pink,10,'center');
}
function chainStep(S,dt){ if(!S.auto) return; if(S.hold>0){ S.hold-=dt; if(S.hold<=0){ S.pos=0; } return; } S.timer+=dt; if(S.timer>(S.mini?0.5:0.8)){ S.timer=0; if(S.pos<8) S.pos++; else S.hold=1.8; } }
function chainClick(S,x,y,api){ const w=api.cv.w, pad=12, cw=(w-2*pad)/9; S.auto=false; S.pos=clamp(Math.floor((x-pad)/cw),0,8); }
M({id:'rnn', name:'Recurrent network', short:'RNN', cap:'Memory that fades', ratio:1.0, tr:0.86,
  icon:svg('<path d="M8 12a4 4 0 1 0 4-4"/><path d="M12 4l3 4-4 1"/><path d="M12 16v5M12 21h5"/>'),
  say:'It reads one word at a time and carries a memory forward. The memory is rewritten at every step, so old words fade. Sentence: “The dog dropped the ball because it was tired.”',
  formula:'<i>h</i><sub><i>t</i></sub> = <span class="k">tanh</span>( <i>W</i> <span class="m"><i>h</i><sub><i>t</i>−1</sub></span> + <i>U</i> <i>x</i><sub><i>t</i></sub> )', formulaLabel:'h t equals tanh of W h t minus 1 plus U x t',
  tips:'<b>Watch the amber glow.</b> The glow inside each cell is how much of “dog” is left in the memory. It shrinks with every word that overwrites it, and by “it” very little remains. That is why plain RNNs struggle with long sentences. Tap a cell to jump there, and drag the carry-over up to slow the fading.',
  init:function(S,o){ S.pos=7; S.auto=true; S.timer=0; S.hold=1.6; S.wc=0.55; S.f=0.95; S.ig=0.9; S.mini=o.mini; },
  after:function(api){ api.S.pos=0; api.S.hold=0; },
  step:chainStep, click:chainClick,
  draw:function(g,w,h,S,t,mini){ chain(g,w,h,S,t,mini,'rnn'); },
  controls:function(host,api){ NN.slider(host,{label:'memory carry-over',min:0.2,max:1,step:0.01,value:0.55,fmt:v=>fmt(v),on:v=>{ api.S.wc=v; }}); const b=NN.row(host); NN.btn(b,'Read automatically',()=>{ api.S.auto=true; api.S.pos=0; },true); }
});
/* [KB:SCENE lstm] */
M({id:'lstm', name:'Long short-term memory', short:'LSTM', cap:'Gates protect the memory', ratio:1.04, tr:0.86,
  icon:svg('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M9.5 5v14M14.5 5v14"/>'),
  say:'Gates decide what to forget, what to write and what to read out. A protected memory lane lets “dog” survive all the way to “it”.',
  formula:'<i>c</i><sub><i>t</i></sub> = <span class="k"><i>f</i><sub><i>t</i></sub></span> ⊙ <span class="m"><i>c</i><sub><i>t</i>−1</sub></span> + <span class="k"><i>i</i><sub><i>t</i></sub></span> ⊙ <i>g</i><sub><i>t</i></sub>', formulaLabel:'c t equals f t times c t minus 1 plus i t times g t',
  tips:'<b>Compare the two lines.</b> The dashed pink line is a plain RNN fading away. The teal line is the LSTM keeping “dog” on its memory lane. Pull the forget gate down and the teal line collapses. Push it to 1 and the memory holds. The tiny bars under each cell are the forget (pink), input (green) and output (blue) gates.',
  init:function(S,o){ S.pos=7; S.auto=true; S.timer=0; S.hold=1.6; S.wc=0.55; S.f=0.95; S.ig=0.9; S.mini=o.mini; },
  after:function(api){ api.S.pos=0; api.S.hold=0; },
  step:chainStep, click:chainClick,
  draw:function(g,w,h,S,t,mini){ chain(g,w,h,S,t,mini,'lstm'); },
  controls:function(host,api){ NN.slider(host,{label:'forget gate',min:0,max:1,step:0.01,value:0.95,fmt:v=>fmt(v),on:v=>{ api.S.f=v; }}); NN.slider(host,{label:'write “dog”',min:0,max:1,step:0.01,value:0.9,fmt:v=>fmt(v),on:v=>{ api.S.ig=v; }}); const b=NN.row(host); NN.btn(b,'Read automatically',()=>{ api.S.auto=true; api.S.pos=0; },true); }
});

/* [KB:SCENE transformer] Transformer */
M({id:'transformer', name:'Transformer', short:'Transformer', cap:'Every word looks at every word', ratio:1.28, tr:0.9,
  icon:svg('<circle cx="5" cy="18" r="1.6" fill="currentColor"/><circle cx="12" cy="18" r="1.6" fill="currentColor"/><circle cx="19" cy="18" r="1.6" fill="currentColor"/><path d="M5 16C5 5 19 5 19 16M5 16C5 10 12 10 12 16"/>'),
  say:'Every word looks at every other word at the same time and decides how much attention each gets. The grid shows all of it at once.',
  formula:'Attention(<i>Q</i>, <i>K</i>, <i>V</i>) = <span class="k">softmax</span>( <i>QK</i><sup>ᵀ</sup> / √<i>d</i> ) <i>V</i>', formulaLabel:'attention of Q K V equals softmax of Q K transpose over square root of d, times V',
  tips:'<b>Read the grid.</b> Each row is one word looking at the others. Brighter squares mean more attention. Watch “it”: its row lights up under “dog” (about 71%) far more than under “ball” (about 9%). These scores are set by hand to illustrate the idea. A real model has many such grids, called heads, and learns its own.',
  init:function(S){ S.Q=[6,8,2,4,1]; S.qi=0; S.q=6; S.timer=0; S.a=0; S.lock=false; S.sharp=1; },
  step:function(S,dt){ S.timer+=dt; if(!S.lock&&S.timer>2.8){ S.qi=(S.qi+1)%S.Q.length; S.q=S.Q[S.qi]; S.timer=0; S.a=0; } S.a=G.smooth(S.a,1,4,dt); },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const top=mini?8:14, bot=h*(mini?0.42:0.34); NN.attn.draw(g,w,h,S,t,mini,top,bot);
    const gy=h*(mini?0.5:0.43), pad=mini?8:12, lab=mini?0:52, cs=Math.min((w-2*pad-lab)/9,(h-gy-(mini?8:30))/9), gx=pad+lab+((w-2*pad-lab)-cs*9)/2;
    for(let i=0;i<9;i++){ const wt=NN.attn.weights(i,S.sharp); if(!mini) G.text(g,SENT[i],gx-6,gy+i*cs+cs/2,i===S.q?COL.amber:COL.dim,10.5,'right',i===S.q?600:400);
      for(let j=0;j<9;j++){ const v=wt[j]; g.fillStyle=G.rgba(COL.amber,.06+.94*Math.pow(v,0.7)); G.rr(g,gx+j*cs+1,gy+i*cs+1,cs-2,cs-2,mini?1.5:3); g.fill(); if(!mini&&v>0.22) G.text(g,Math.round(v*100),gx+j*cs+cs/2,gy+i*cs+cs/2,COL.ink,9.5,'center',700); } }
    g.strokeStyle=COL.amber; g.lineWidth=mini?1.4:2; G.glow(g,COL.amber,10,mini); G.rr(g,gx-1,gy+S.q*cs,cs*9+2,cs,3); g.stroke(); G.noglow(g);
    if(!mini){ G.text(g,'rows: the word that looks    columns: the word it looks at',w/2,h-12,COL.faint,10.5,'center'); } else G.text(g,'every word looks at every word',w/2,h-6,COL.dim,10,'center');
  },
  click:function(S,x,y,api){ const w=api.cv.w, h=api.cv.h, gy=h*0.43, pad=12, lab=52, cs=Math.min((w-2*pad-lab)/9,(h-gy-30)/9); if(y>gy){ const i=Math.floor((y-gy)/cs); if(i>=0&&i<9){ S.q=i; S.lock=true; S.a=0; } } else { S.q=NN.attn.pick(S,x,w); S.lock=true; S.a=0; } },
  controls:function(host,api){ NN.slider(host,{label:'sharpness',min:0.3,max:3,step:0.05,value:1,fmt:v=>fmt(v)+'×',on:v=>{ api.S.sharp=v; }}); const b=NN.row(host); NN.btn(b,'Auto-cycle words',()=>{ api.S.lock=false; },true); }
});

/* [KB:SCENE llm] LLM */
const BASE=[['tired',19],['too',17],['so',11],['not',9],['a',8],['very',7],['being',6],['just',5],['still',4],['only',4],['wet',3],['heavy',4],['hungry',3]];
const FOLLOW={tired:[['.',50],['and',20],[',',15],['after',8],['from',7]],too:[['tired',48],['heavy',20],['.',18],['wet',14]],so:[['tired',55],['heavy',20],['wet',15],['hungry',10]]};
const GENERIC=[['.',40],['and',20],['the',15],['to',15],['a',10]];
M({id:'llm', name:'Large language model', short:'LLM', cap:'Predict the next word', ratio:1.1, tr:0.92,
  icon:svg('<rect x="2" y="9" width="5" height="6" rx="1"/><rect x="9.5" y="9" width="5" height="6" rx="1"/><rect x="17" y="9" width="5" height="6" rx="1" stroke-dasharray="2 2"/>'),
  say:'Stack many transformer layers, train on a huge amount of text, and the network learns one thing: how likely each next word is. Then it picks one and goes again.',
  formula:'<i>P</i>( next word ) = <span class="k">softmax</span>( <i>W</i> <i>h</i> )', formulaLabel:'probability of the next word equals softmax of W h',
  tips:'<b>Watch it write.</b> The bars are the model’s odds for the next word. It draws one, adds it to the sentence and re-scores. Lower the temperature and the top word nearly always wins. Raise it and unlikely words get a turn. Top-k trims the list first. A model like Qwen3 1.7B has about 1.7 billion weights, and nearly all of its learned numbers are weights.<br><br><b>The same neuron, all the way down:</b> <span style="font-family:var(--serif);font-size:18px"><i>y</i> = <span style="color:var(--amber)">Σ</span> <i>w</i><sub><i>i</i></sub><i>x</i><sub><i>i</i></sub> + <i>b</i></span>',
  init:function(S,o){ S.T=1; S.k=13; S.mini=o.mini; S.reset=function(){ S.dist=BASE.slice(); S.added=[]; S.timer=0; S.flash=null; S.hold=0; S.pv={}; S.py={}; }; S.reset();
    S.probs=function(){ const idx=S.dist.map((d,i)=>i).sort((a,b)=>S.dist[b][1]-S.dist[a][1]), keep=new Set(idx.slice(0,Math.min(S.k,S.dist.length))); const e=S.dist.map((d,i)=>keep.has(i)?Math.exp(Math.log(d[1]/100)/S.T):0), z=e.reduce((a,b)=>a+b,0); return e.map(v=>v/z); }; },
  step:function(S,dt){
    const p=S.probs(), order=S.dist.map((d,i)=>({w:d[0],p:p[i]})).sort((a,b)=>b.p-a.p); order.forEach((o,r)=>{ if(S.pv[o.w]==null){ S.pv[o.w]=o.p; S.py[o.w]=r; } S.pv[o.w]=G.smooth(S.pv[o.w],o.p,8,dt); S.py[o.w]=G.smooth(S.py[o.w],r,9,dt); }); S.order=order;
    if(S.flash) S.flash.t+=dt;
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.reset(); return; }
    S.timer+=dt; if(S.timer>(S.mini?1.3:1.9)){ S.timer=0; let r=Math.random(), acc=0, k=0; for(;k<p.length;k++){ acc+=p[k]; if(acc>=r) break; } k=Math.min(k,p.length-1); if(p[k]===0) k=p.findIndex(v=>v>0); const wd=S.dist[k][0]; S.flash={w:wd,t:0}; S.added.push(wd); if(S.added.length>=4){ S.hold=2.2; } else { S.dist=(FOLLOW[wd]||GENERIC).slice(); S.pv={}; S.py={}; } }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?10:14, ty=mini?16:28;
    const base='The dog dropped the ball because it was'; g.font='500 '+(mini?11:16)+'px "Newsreader",Georgia,serif'; const bw=g.measureText(base+' ').width;
    G.text(g,base,pad,ty,COL.ink,mini?11:16,'left',500); let x=pad+bw; S.added.forEach((a,i)=>{ const al=i===S.added.length-1&&S.flash?clamp(S.flash.t/0.4,0,1):1; G.glow(g,COL.amber,10*al,mini); G.text(g,a,x,ty,G.rgba(COL.amber,al),mini?11:16,'left',600); G.noglow(g); g.font='600 '+(mini?11:16)+'px "Newsreader",Georgia,serif'; x+=g.measureText(a+' ').width; });
    if(Math.floor(t*2)%2===0&&S.added.length<4) G.text(g,'▍',x,ty,COL.amber,mini?11:16,'left');
    const top=ty+(mini?14:24), nBars=mini?6:13, rh=(h-top-(mini?20:30))/nBars, bh=Math.min(mini?8:15,rh*0.66), lx=pad, bx=w*(mini?0.26:0.2), bwid=w*(mini?0.56:0.58);
    (S.order||[]).forEach(o=>{ const r=S.py[o.w]; if(r>=nBars-0.3) return; const y=top+rh*(r+0.5), p=S.pv[o.w], hot=r<0.6, sel=S.flash&&S.flash.w===o.w&&S.flash.t<0.9; const al=o.p===0?0.3:1;
      G.text(g,o.w,lx,y,G.rgba(hot?COL.ink:COL.dim,al),mini?10:13,'left',hot?600:400); g.fillStyle=COL.soft; G.rr(g,bx,y-bh/2,bwid,bh,bh/2); g.fill();
      const col=sel?COL.green:(hot?COL.amber:COL.purple); g.fillStyle=G.rgba(col,al); G.glow(g,col,hot||sel?12:0,mini); G.rr(g,bx,y-bh/2,Math.max(bh*0.6,bwid*Math.min(1,p*1.7)),bh,bh/2); g.fill(); G.noglow(g);
      if(!mini) G.mono(g,Math.round(p*100)+'%',bx+bwid+8,y,G.rgba(COL.ink,al),11.5); });
    G.text(g,mini?'next-word odds':'temperature '+fmt(S.T)+'   (a real model scores about 150,000 words each time)',w/2,h-(mini?7:11),COL.dim,mini?10:11,'center');
  },
  controls:function(host,api){ NN.slider(host,{label:'temperature',min:0.2,max:2.5,step:0.05,value:1,fmt:v=>fmt(v),on:v=>{ api.S.T=v; }}); }
});
})();
