(function(){
'use strict';
const NN=window.NN, G=NN.G, COL=NN.COL, fmt=NN.fmt, clamp=G.clamp;
const X = NN.extra = {};

/* [KB:SCENE neuron] Weights and sums: one neuron */
X.neuron = {id:'neuron', name:'Weights and sums', short:'Neuron', cap:'Multiply, add, nudge', ratio:0.92, tr:0.8,
  say:'A neuron is a tiny calculator. Each input is multiplied by a weight, everything is added up, and a bias nudges the total. Every model in this tour is built from this one step.',
  formula:'<i>y</i> = <span class="k">Σ</span> <i>w</i><sub><i>i</i></sub> <i>x</i><sub><i>i</i></sub> + <i>b</i>', formulaLabel:'y equals the sum of w i times x i, plus b',
  tips:'<b>Try this.</b> The inputs drift on their own. Watch each one travel down its wire: thick wires carry big weights, grey ones subtract. The bar on the right stacks every product and the bias into the final total. Drag a weight to zero and its wire goes quiet.',
  init:function(S){ S.w=[0.8,-0.5,1.2]; S.b=-0.3; S.x=[0.9,0.4,0.7]; S.y=0; S.mini=false; },
  step:function(S,dt,t){ S.x=[0.55+0.4*Math.sin(t*0.7), 0.5+0.45*Math.sin(t*0.5+2), 0.5+0.4*Math.sin(t*0.9+4)]; },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini);
    const top=mini?16:28, bot=h-(mini?22:62), ix=w*0.11, sx=w*(mini?0.55:0.5), bx=w*(mini?0.82:0.8), ys=[0,1,2].map(i=>top+(bot-top)*i/2), sy=(top+bot)/2;
    const prod=S.w.map((wi,i)=>wi*S.x[i]), y=prod.reduce((a,b)=>a+b,0)+S.b;
    for(let i=0;i<3;i++){
      const pos=S.w[i]>=0, col=pos?COL.ink:COL.mute, lw=(mini?0.8:1)+Math.min(mini?3:5,Math.abs(S.w[i])*(mini?2:3.2));
      G.line(g,ix,ys[i],sx,sy,col,lw);
      const ph=(t*0.6+i*0.33)%1; G.circ(g,G.lerp(ix,sx,ph),G.lerp(ys[i],sy,ph),(mini?2:3)+Math.abs(prod[i])*(mini?2.5:4),COL.acc);
      G.circ(g,ix,ys[i],mini?9:15,COL.panel,COL.ink,1.4); G.mono(g,fmt(S.x[i],1),ix,ys[i],COL.ink,mini?8.5:11,'center');
      if(!mini){ G.mono(g,'x'+(i+1),ix-24,ys[i],COL.mute,11,'right'); G.mono(g,'w'+(i+1)+' '+fmt(S.w[i]),(ix+sx)/2,(ys[i]+sy)/2-12,col,10.5,'center'); }
    }
    G.circ(g,sx,sy,mini?13:22,COL.panel,COL.acc,2); G.text(g,'Σ',sx,sy+1,COL.acc,mini?14:20,'center',600);
    G.line(g,sx+(mini?13:22),sy,bx-(mini?8:14),sy,COL.acc,2);
    /* stacked contributions */
    const bw=mini?10:22, scale=(bot-top)/4.2, zero=sy; let acc=0;
    g.strokeStyle=COL.line; g.lineWidth=1; g.beginPath(); g.moveTo(bx-bw,zero+.5); g.lineTo(bx+bw*1.6,zero+.5); g.stroke();
    prod.concat([S.b]).forEach((p,i)=>{ const y0=zero-acc*scale, y1=zero-(acc+p)*scale; g.fillStyle=i===3?COL.faint:(p>=0?COL.ink:COL.mute); G.rr(g,bx-bw/2,Math.min(y0,y1),bw,Math.max(1.5,Math.abs(y1-y0)-1.5),3); g.fill(); acc+=p; });
    const yy=zero-acc*scale; G.line(g,bx-bw,yy,bx+bw*1.4,yy,COL.acc,2.4); G.mono(g,'y = '+fmt(y),bx+bw*1.5,yy,COL.acc,mini?9:12,'left');
    if(!mini){ G.mono(g,fmt(S.w[0])+'·'+fmt(S.x[0],1)+' + '+fmt(S.w[1])+'·'+fmt(S.x[1],1)+' + '+fmt(S.w[2])+'·'+fmt(S.x[2],1)+' '+(S.b<0?'− ':'+ ')+fmt(Math.abs(S.b))+' = '+fmt(y),w/2,h-44,COL.ink,11,'center'); G.text(g,'black adds, grey subtracts, red is the signal',w/2,h-26,COL.mute,11,'center'); }
  },
  controls:function(host,api){ ['w₁','w₂','w₃'].forEach((n,i)=>NN.slider(host,{label:'weight '+n,min:-2,max:2,step:0.05,value:api.S.w[i],fmt:v=>fmt(v),on:v=>{ api.S.w[i]=v; }})); NN.slider(host,{label:'bias b',min:-2,max:2,step:0.05,value:-0.3,fmt:v=>fmt(v),on:v=>{ api.S.b=v; }}); }
};

/* [KB:SCENE activations] Activation functions */
const ACT=[['Step',x=>x>0?1:0],['Sigmoid',x=>1/(1+Math.exp(-x))],['Tanh',x=>Math.tanh(x)],['ReLU',x=>Math.max(0,x)]];
X.activations = {id:'activations', name:'Activation functions', short:'Activations', cap:'Bend the straight line', ratio:0.86, tr:0.8,
  say:'After the sum, the neuron passes its total through a bend. Without the bend, stacking layers would still only draw straight lines. The bend is what lets networks learn curves.',
  formula:'<i>a</i> = <span class="k">φ</span>( Σ <i>w</i><sub><i>i</i></sub><i>x</i><sub><i>i</i></sub> + <i>b</i> )', formulaLabel:'a equals phi of the weighted sum plus b',
  tips:'<b>Try this.</b> A red dot sweeps along the input. Follow the thin guide lines to read what comes out. Step is a hard yes or no (the perceptron). Sigmoid squashes everything between 0 and 1. ReLU, the most used today, lets positives through and zeroes negatives.',
  init:function(S){ S.m=1; S.lock=false; S.tm=0; },
  step:function(S,dt){ if(!S.lock){ S.tm+=dt; if(S.tm>3.2){ S.tm=0; S.m=(S.m+1)%4; } } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pl=mini?10:34, pr=mini?10:16, pt=mini?14:24, pb=mini?22:44, X0=-4,X1=4,Y0=-1.2,Y1=4.2;
    const px=x=>pl+(x-X0)/(X1-X0)*(w-pl-pr), py=y=>pt+(Y1-y)/(Y1-Y0)*(h-pt-pb);
    g.fillStyle=COL.bg; g.fillRect(pl,pt,w-pl-pr,h-pt-pb);
    g.strokeStyle=COL.line; g.lineWidth=1; g.beginPath(); g.moveTo(px(X0),py(0)); g.lineTo(px(X1),py(0)); g.moveTo(px(0),py(Y0)); g.lineTo(px(0),py(Y1)); g.stroke();
    if(!mini){ [-4,-2,2,4].forEach(v=>G.mono(g,String(v),px(v),py(0)+11,COL.mute,9.5,'center')); [1,2,3,4].forEach(v=>G.mono(g,String(v),px(0)-5,py(v),COL.mute,9.5,'right')); }
    ACT.forEach((a,k)=>{ const on=k===S.m; g.beginPath(); for(let i=0;i<=160;i++){ const x=X0+(X1-X0)*i/160, y=clamp(a[1](x),Y0,Y1); i?g.lineTo(px(x),py(y)):g.moveTo(px(x),py(y)); } g.strokeStyle=on?COL.acc:G.rgba(COL.mute,.4); g.lineWidth=on?(mini?2.2:3):1.2; g.stroke(); });
    const x=3.6*Math.sin(t*0.8), y=ACT[S.m][1](x);
    g.setLineDash([3,4]); g.strokeStyle=COL.mute; g.lineWidth=1; g.beginPath(); g.moveTo(px(x),py(0)); g.lineTo(px(x),py(y)); g.lineTo(px(0),py(y)); g.stroke(); g.setLineDash([]);
    G.circ(g,px(x),py(y),mini?3.5:5.5,COL.acc);
    G.text(g,ACT[S.m][0],mini?pl+4:pl+10,mini?pt+6:pt+12,COL.acc,mini?11:16,'left',600);
    G.mono(g,'in '+fmt(x)+'  →  out '+fmt(y),w/2,h-(mini?8:16),COL.ink,mini?9:12,'center');
  },
  controls:function(host,api){ const sg=NN.seg(host,ACT.map(a=>a[0]),1,i=>{ api.S.m=i; api.S.lock=true; }); const b=NN.row(host); NN.btn(b,'Cycle automatically',()=>{ api.S.lock=false; }); }
};

/* [KB:SCENE loss] Loss */
X.loss = {id:'loss', name:'Loss', short:'Loss', cap:'One number for how wrong', ratio:1.08, tr:0.82,
  say:'Before a network can improve, it needs one number that says how wrong it is. Here a line tries to fit some points. Each miss is squared, and the average of the squares is the loss.',
  formula:'<i>L</i> = <span class="k">1/n Σ</span> ( <i>y</i><sub><i>i</i></sub> − <i>ŷ</i><sub><i>i</i></sub> )²', formulaLabel:'L equals the mean of squared differences between y and y hat',
  tips:'<b>Try this.</b> The line swings on its own. The red squares are the squared misses: bigger misses grow much bigger squares. The chart below tracks the loss for every slope, and the dot shows where the line is now. The lowest point of that valley is the best fit. The next chapter is how to walk down it.',
  init:function(S){ const r=NN.rng(41); S.pts=[]; for(let i=0;i<11;i++){ const x=-1+i*0.2; S.pts.push({x:x,y:0.6*x+0.05+NN.gauss(r)*0.12}); } S.m=0.6; S.auto=true;
    S.L=m=>S.pts.reduce((a,p)=>a+(p.y-(m*p.x+0.05))**2,0)/S.pts.length; S.curve=[]; for(let i=0;i<=60;i++) S.curve.push(S.L(-0.9+3*i/60)); },
  step:function(S,dt,t){ if(S.auto) S.m=0.6+1.2*Math.sin(t*0.55); },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const ph=mini?h*0.66:h*0.6, pad=mini?8:16, sc=Math.min((w-2*pad)/2.4,(ph-2*pad)/2.2), cx=w/2, cy=ph/2, px=x=>cx+x*sc, py=y=>cy-y*sc;
    g.fillStyle=COL.bg; g.fillRect(pad,pad,w-2*pad,ph-2*pad);
    S.pts.forEach(p=>{ const yh=S.m*p.x+0.05, d=p.y-yh, s=Math.abs(d)*sc; g.fillStyle=G.rgba(COL.acc,.10); g.strokeStyle=G.rgba(COL.acc,.7); g.lineWidth=1; const x0=px(p.x), y0=py(Math.max(p.y,yh)); g.fillRect(x0,y0,s,s); g.strokeRect(x0+.5,y0+.5,s,s); });
    G.line(g,px(-1.15),py(S.m*-1.15+0.05),px(1.15),py(S.m*1.15+0.05),COL.ink,mini?2:2.6);
    S.pts.forEach(p=>G.circ(g,px(p.x),py(p.y),mini?2.6:4,COL.ink));
    const L=S.L(S.m), cy0=ph+(mini?6:22), ch=h-cy0-(mini?16:34);
    const c=G.chart(g,mini?10:40,cy0,w-(mini?20:56),ch,[{v:S.curve,col:COL.mute,dot:false,lw:1.6}],{ymin:0,ymax:Math.max(...S.curve),xmin:0,xmax:60,mini:mini,ylab:v=>fmt(v,1)});
    const xi=(S.m+0.9)/3*60; G.circ(g,c.px(xi),c.py(L),mini?3.4:5.5,COL.acc);
    G.text(g,mini?'loss '+fmt(L):'slope '+fmt(S.m)+'   loss '+fmt(L,3),w/2,h-(mini?6:12),COL.ink,mini?10:12,'center',600);
    if(!mini) G.text(g,'loss for every slope',(mini?10:40)+4,cy0+10,COL.mute,10.5,'left');
  },
  controls:function(host,api){ NN.slider(host,{label:'slope',min:-0.9,max:2.1,step:0.01,value:0.6,fmt:v=>fmt(v),on:v=>{ api.S.auto=false; api.S.m=v; }}); const b=NN.row(host); NN.btn(b,'Let it swing',()=>{ api.S.auto=true; }); }
};

/* [KB:SCENE embeddings] Embeddings */
const EW=[['king',.62,.72],['queen',.7,.24],['man',.12,.62],['woman',.2,.14],['prince',.5,.86],['dog',-.55,-.15],['puppy',-.78,-.36],['cat',-.3,-.42],['kitten',-.52,-.66],['ball',.05,-.78],['throw',.32,-.62],['tired',-.15,.05]];
X.embeddings = {id:'embeddings', name:'Embeddings', short:'Embeddings', cap:'Words become places', ratio:1.0, tr:0.84,
  say:'A model cannot read letters, so every token becomes a list of numbers: a point in space. Training moves similar words close together, and even directions start to mean something.',
  formula:'<span class="k">king</span> − man + woman ≈ <span class="k">queen</span>', formulaLabel:'king minus man plus woman is close to queen',
  tips:'<b>Try this.</b> Watch the arrow from “man” to “woman” get copied onto “king”. It lands next to “queen”. Tap any word to see its three nearest neighbours. This map is made up and flat. Real embeddings have hundreds or thousands of dimensions.',
  init:function(S){ S.ph=0; S.pt=0; S.sel=-1; },
  step:function(S,dt){ S.pt+=dt; if(S.pt>(S.ph===0?2.6:1.8)){ S.pt=0; S.ph=(S.ph+1)%4; } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?14:30, sc=Math.min(w,h-(mini?14:40))/2-pad, cx=w/2, cy=(h-(mini?14:40))/2+4, px=x=>cx+x*sc, py=y=>cy-y*sc, P=n=>EW.find(e=>e[0]===n);
    const sel=S.sel>=0?S.sel:(S.ph===0?[0,5,8][Math.floor(t/2.6)%3]:-1);
    if(sel>=0){ const s=EW[sel]; EW.map((e,i)=>({i:i,d:Math.hypot(e[1]-s[1],e[2]-s[2])})).filter(o=>o.i!==sel).sort((a,b)=>a.d-b.d).slice(0,3).forEach(o=>G.line(g,px(s[1]),py(s[2]),px(EW[o.i][1]),py(EW[o.i][2]),G.rgba(COL.acc,.6),1.4)); }
    const man=P('man'), wom=P('woman'), king=P('king'), dx=wom[1]-man[1], dy=wom[2]-man[2];
    const arrow=(x1,y1,x2,y2,col,lw)=>{ G.line(g,x1,y1,x2,y2,col,lw); const a=Math.atan2(y2-y1,x2-x1), s=mini?5:8; g.strokeStyle=col; g.lineWidth=lw; g.beginPath(); g.moveTo(x2-s*Math.cos(a-.45),y2-s*Math.sin(a-.45)); g.lineTo(x2,y2); g.lineTo(x2-s*Math.cos(a+.45),y2-s*Math.sin(a+.45)); g.stroke(); };
    if(S.ph>=1){ const k=S.ph===1?G.ease(clamp(S.pt/1.2,0,1)):1; arrow(px(man[1]),py(man[2]),px(G.lerp(man[1],wom[1],k)),py(G.lerp(man[2],wom[2],k)),COL.mute,mini?1.4:2); }
    if(S.ph>=2){ const k=S.ph===2?G.ease(clamp(S.pt/1.2,0,1)):1; arrow(px(king[1]),py(king[2]),px(king[1]+dx*k),py(king[2]+dy*k),COL.acc,mini?1.8:2.6); }
    EW.forEach((e,i)=>{ const hot=i===sel||(S.ph>=2&&(e[0]==='queen'||e[0]==='king'))||(S.ph>=1&&(e[0]==='man'||e[0]==='woman')); G.circ(g,px(e[1]),py(e[2]),mini?2.6:4.2,hot?COL.acc:COL.ink); if(!mini||hot||i%2===0) G.text(g,e[0],px(e[1])+(mini?5:8),py(e[2])-(mini?5:8),hot?COL.acc:COL.mute,mini?8.5:12,'left',hot?600:400); });
    if(S.ph===3){ const q=P('queen'); G.circ(g,px(king[1]+dx),py(king[2]+dy),mini?8:13,null,COL.acc,1.4); }
    G.text(g,mini?'king − man + woman ≈ queen':(['each word has nearest neighbours','the direction from man to woman','copied onto king','lands next to queen'][S.ph]),w/2,h-(mini?6:14),S.ph>=2?COL.acc:COL.mute,mini?9.5:12,'center',S.ph>=2?600:400);
  },
  click:function(S,x,y,api){ const w=api.cv.w, h=api.cv.h, pad=30, sc=Math.min(w,h-40)/2-pad, cx=w/2, cy=(h-40)/2+4; let best=-1,bd=1e9; EW.forEach((e,i)=>{ const d=Math.hypot(cx+e[1]*sc-x,cy-e[2]*sc-y); if(d<bd){bd=d;best=i;} }); S.sel=bd<40?best:-1; }
};

/* [KB:SCENE dropout] Overfitting and dropout */
const DL=[3,6,6,2];
X.dropout = {id:'dropout', name:'Overfitting and dropout', short:'Dropout', cap:'Memorising is not learning', ratio:1.2, tr:0.86,
  say:'Train too long and a network memorises its examples instead of learning the pattern: training error keeps falling while error on new data climbs. Dropout switches random neurons off during training so no neuron can lean on one partner.',
  formula:'<span class="m"><i>h̃</i></span> = <i>m</i> ⊙ <i>h</i> / (1 − <i>p</i>) &nbsp;, &nbsp; <i>m</i> ~ Bernoulli(1 − <i>p</i>)', formulaLabel:'h tilde equals m times h over one minus p',
  tips:'<b>Watch the gap.</b> In the chart, black is error on the training examples and red is error on new data. Set the drop chance to 0% and red curls back up: that is overfitting. Raise it to 40% and red stays low. Neurons with a slash are switched off for this round.',
  init:function(S,o){ S.p=0.4; S.seed=1; S.timer=0; S.ep=0; S.roll=function(){ const r=NN.rng(S.seed++*131); S.mask=DL.map((n,l)=>Array.from({length:n},()=>(l===0||l===DL.length-1)?1:(r()>=S.p?1:0))); S.timer=0; }; S.roll(); S.al=DL.map(n=>Array.from({length:n},()=>1)); S.ep=70; },
  step:function(S,dt){ S.timer+=dt; if(S.timer>1.8) S.roll(); S.al.forEach((a,l)=>a.forEach((v,i)=>{ a[i]=G.smooth(v,S.mask[l][i]?1:0,10,dt); })); S.ep+=dt*14; if(S.ep>110) S.ep=0; },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const nh=mini?h*0.5:h*0.46, top=mini?10:20, bot=nh-(mini?6:12), pos=(l,i)=>({x:w*(0.12+0.76*l/3),y:top+(bot-top)*i/(DL[l]-1)});
    for(let l=0;l<3;l++) for(let i=0;i<DL[l];i++) for(let j=0;j<DL[l+1];j++){ const a=pos(l,i), b=pos(l+1,j), al=Math.min(S.al[l][i],S.al[l+1][j]); if(al<0.05) continue; G.line(g,a.x,a.y,b.x,b.y,G.rgba(COL.ink,0.16*al),1); if(!(mini&&(i+j)%2)){ const ph=((t*0.55+(i*7+j*3+l*5)*0.137)%1); G.circ(g,G.lerp(a.x,b.x,ph),G.lerp(a.y,b.y,ph),mini?1.3:1.9,G.rgba(COL.acc,al)); } }
    for(let l=0;l<4;l++) for(let i=0;i<DL[l];i++){ const q=pos(l,i), al=S.al[l][i], r=mini?5:8.5; G.circ(g,q.x,q.y,r,al>0.5?COL.ink:COL.bg,COL.ink,1.3); if(al<0.9){ const d=r*0.8; G.line(g,q.x-d,q.y+d,q.x+d,q.y-d,G.rgba(COL.acc,1-al),mini?1.4:2); } }
    const ep=S.ep, n=Math.floor(ep), tr=[], te=[];
    const f=(e,p)=>[0.55*Math.exp(-e/14)+0.02*(1-p)+0.03, 0.55*Math.exp(-e/16)+0.09+0.0042*Math.max(0,e-28)*Math.pow(1-p/0.5,2)*(p<0.5?1:0)+0.03*p];
    for(let e=0;e<=n;e++){ const v=f(e,S.p); tr.push(v[0]); te.push(v[1]); }
    const cy0=nh+(mini?4:24), ch=h-cy0-(mini?14:36);
    G.chart(g,mini?8:40,cy0,w-(mini?16:56),ch,[{v:tr,col:COL.ink,lw:mini?1.6:2},{v:te,col:COL.acc,lw:mini?1.8:2.4}],{ymin:0,ymax:0.65,xmin:0,xmax:110,mini:mini,ylab:v=>Math.round(v*100)+'%'});
    if(!mini){ G.text(g,'● training error',44,cy0-10,COL.ink,11,'left'); G.text(g,'● error on new data',150,cy0-10,COL.acc,11,'left'); G.mono(g,'epoch '+n+'   drop chance '+Math.round(S.p*100)+'%',w/2,h-12,COL.mute,11,'center'); }
    else G.text(g,'drop '+Math.round(S.p*100)+'%: new-data error stays low',w/2,h-6,COL.mute,9.5,'center');
  },
  controls:function(host,api){ NN.slider(host,{label:'drop chance p',min:0,max:0.6,step:0.05,value:0.4,fmt:v=>Math.round(v*100)+'%',on:v=>{ api.S.p=v; api.S.ep=0; api.S.roll(); }}); }
};

/* [KB:SCENE decoding] Decoding: beam search and top-k */
X.decoding = {id:'decoding', name:'Decoding', short:'Decoding', cap:'Choosing the next word', ratio:0.98, tr:0.84,
  say:'A language model only gives odds for the next word. Decoding is the rule for choosing one. Beam search keeps the best few whole sentences. Sampling draws at random from the likeliest words, with temperature controlling how adventurous it is.',
  formula:'score(path) = <span class="k">Σ</span> log <i>P</i>( <i>w</i><sub><i>t</i></sub> | <i>w</i><sub>&lt;<i>t</i></sub> )', formulaLabel:'the score of a path is the sum of the log probabilities of each word',
  tips:'<b>Try this.</b> In beam search, set width 1: it greedily ends on “the cat sat”. At width 2 it finds “a cat sat”, almost twice as likely overall. Switch to sampling: k cuts the list at the dashed line, and temperature flattens or sharpens the bars before each draw.',
  init:function(S,o){ S.mode=0; S.lock=false; S.mt=0; S.a={}; S.b={}; X._beam.init(S.a,o); X._topk.init(S.b,o); S.b.T=1; },
  step:function(S,dt,t,w,h,api){ if(!S.lock){ S.mt+=dt; if(S.mt>8){ S.mt=0; S.mode^=1; if(api&&api.seg) api.seg.set(S.mode); } } (S.mode?X._topk:X._beam).step(S.mode?S.b:S.a,dt,t,w,h,api); },
  draw:function(g,w,h,S,t,mini,api){ (S.mode?X._topk:X._beam).draw(g,w,h,S.mode?S.b:S.a,t,mini,api); },
  after:function(api){ api.S.a.time=0; },
  controls:function(host,api){ api.seg=NN.seg(host,['Beam search','Top-k sampling'],0,i=>{ api.S.mode=i; api.S.lock=true; });
    NN.slider(host,{label:'beam width',min:1,max:3,step:1,value:2,on:v=>{ api.S.a.B=v; api.S.a.res=NN.beamRun(v); api.S.a.time=0; api.S.mode=0; api.S.lock=true; api.seg.set(0); }});
    NN.slider(host,{label:'keep k words',min:1,max:8,step:1,value:3,on:v=>{ api.S.b.k=v; api.S.b.tally=api.S.b.tally.map(()=>0); api.S.b.n=0; api.S.mode=1; api.S.lock=true; api.seg.set(1); }});
    NN.slider(host,{label:'temperature',min:0.3,max:2.5,step:0.05,value:1,fmt:v=>fmt(v),on:v=>{ api.S.b.T=v; api.S.mode=1; api.S.lock=true; api.seg.set(1); }}); }
};

/* [KB:SCENE agent-loop] The agent loop */
const LOG=[['Goal','Tell me tomorrow’s weather in Lisbon and draft a note to my team.'],['Think','I need the forecast first. Use the weather tool.'],['Act','weather(city="Lisbon", day="tomorrow")'],['Observe','Rain all day, 14°C.'],['Think','Now write the note with that forecast.'],['Act','draft_message(to="team", text="Rain tomorrow, bring coats")'],['Observe','Draft saved.'],['Done','Forecast found and the note is drafted.']];
const NODE={Goal:0,Think:1,Act:2,Observe:3,Done:4};
X.agent = {id:'agent-loop', name:'The agent loop', short:'Agent loop', cap:'Think, act, observe, repeat', ratio:1.12, tr:0.86,
  say:'An agent is a language model running in a loop. It thinks about the goal, calls a tool, reads what came back, and goes round again until the job is done. Every “think” is the same next-word prediction from chapter 20.',
  formula:'<i>a</i><sub><i>t</i></sub> = <span class="k">LLM</span>( goal, <span class="m">history</span><sub>&lt;<i>t</i></sub> )', formulaLabel:'the next action equals the language model applied to the goal and the history so far',
  tips:'<b>Follow the red dot.</b> It walks the loop once per step while the log underneath fills in. Agents in Claude, Copilot or ChatGPT all run this cycle. The difference between products is which tools they can call and how long they may keep looping. This links back to the agents section of the knowledge base.',
  init:function(S){ S.i=3; S.pt=1; S.hold=0; },
  after:function(api){ api.S.i=0; api.S.pt=0; },
  step:function(S,dt){ if(S.hold>0){ S.hold-=dt; if(S.hold<=0){ S.i=0; S.pt=0; } return; } S.pt+=dt; if(S.pt>1.5){ S.pt=0; S.i++; if(S.i>=LOG.length-1){ S.i=LOG.length-1; S.hold=3; } } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const lh=mini?h:h*0.56, cx=w/2, cy=lh*0.5, R=Math.min(w*0.3,lh*0.36);
    const pos=[{x:cx,y:cy-R},{x:cx+R,y:cy},{x:cx,y:cy+R},{x:cx-R,y:cy}];
    g.strokeStyle=COL.line; g.lineWidth=1.4; g.beginPath(); g.arc(cx,cy,R,0,G.TAU); g.stroke();
    const cur=LOG[S.i][0], ni=NODE[cur];
    const prevN=S.i>0?NODE[LOG[S.i-1][0]]:0, k=G.ease(clamp(S.pt/0.6,0,1));
    const ang=n=>[-Math.PI/2,0,Math.PI/2,Math.PI][n===4?0:n];
    let a0=ang(prevN), a1=ang(ni===4?0:ni); if(ni===4){ a1=ang(3)+Math.PI/2; } while(a1<a0) a1+=G.TAU; if(S.i===0){ a0=a1; }
    const a=G.lerp(a0,a1,k);
    G.circ(g,cx+R*Math.cos(a),cy+R*Math.sin(a),mini?4:6.5,COL.acc);
    ['Goal','Think','Act','Observe'].forEach((n,i)=>{ const p=pos[i], on=NODE[cur]===i||(cur==='Done'&&i===0); const bw=mini?46:84, bh=mini?18:28; g.fillStyle=on?COL.ink:COL.panel; g.strokeStyle=COL.ink; g.lineWidth=1.2; G.rr(g,p.x-bw/2,p.y-bh/2,bw,bh,bh/2); g.fill(); g.stroke(); G.text(g,n==='Goal'&&cur==='Done'?'Done':n,p.x,p.y+.5,on?COL.bg:COL.ink,mini?9.5:12.5,'center',600); });
    if(!mini){ G.text(g,'tools',cx,cy-10,COL.mute,11,'center'); G.mono(g,'weather · draft_message',cx,cy+8,COL.mute,10.5,'center'); }
    if(mini){ G.text(g,'step '+(S.i+1)+' of '+LOG.length,w/2,h-8,COL.mute,9.5,'center'); return; }
    const ly=lh+10, rows=LOG.length, rh=(h-ly-34)/rows;
    for(let j=0;j<=S.i;j++){ const y=ly+rh*(j+0.5), hot=j===S.i, al=hot?clamp(S.pt/0.5,0.2,1):1; G.mono(g,LOG[j][0].toUpperCase(),16,y,G.rgba(hot?COL.acc:COL.mute,al),10.5,'left'); g.save(); g.beginPath(); g.rect(92,y-rh/2,w-108,rh); g.clip(); G.text(g,LOG[j][1],92,y,G.rgba(COL.ink,al),12,'left',hot?600:400); g.restore(); }
    if(S.hold>0){ G.text(g,'y = Σ wᵢxᵢ + b. The same neuron, all the way down.',w/2,h-8,COL.acc,11.5,'center',600); }
  }
};
})();
(function(){
'use strict';
const NN=window.NN, G=NN.G, COL=NN.COL, fmt=NN.fmt, clamp=G.clamp, X=NN.extra;
const DN=72, DT=50, STRIP=[50,40,30,20,10,0];
function abar(t){ const u=(t/DT+0.008)/1.008; return clamp(Math.pow(Math.cos(u*Math.PI/2),2),0.0008,1); }
/* [KB:SCENE diffusion] Diffusion. The clean picture is a red poppy drawn with vector paths and read back as pixels. */
function poppy(){
  const c=document.createElement('canvas'); c.width=DN; c.height=DN; const g=c.getContext('2d'); const S=DN/100;
  const bg=g.createLinearGradient(0,0,0,DN); bg.addColorStop(0,'#F1EEE6'); bg.addColorStop(1,'#DCD7CB'); g.fillStyle=bg; g.fillRect(0,0,DN,DN);
  g.strokeStyle='#55624B'; g.lineWidth=3*S; g.lineCap='round'; g.beginPath(); g.moveTo(50*S,52*S); g.bezierCurveTo(46*S,70*S,56*S,82*S,52*S,100*S); g.stroke();
  g.fillStyle='#6B7A5C'; g.beginPath(); g.ellipse(40*S,80*S,10*S,3.6*S,-0.7,0,7); g.fill(); g.beginPath(); g.ellipse(62*S,88*S,9*S,3.2*S,0.6,0,7); g.fill();
  const petal=(a,r,col)=>{ g.save(); g.translate(50*S,40*S); g.rotate(a); g.fillStyle=col; g.beginPath(); g.ellipse(0,-r*0.55,r*0.62,r*0.6,0,0,7); g.fill(); g.restore(); };
  [[-2.4,30*S,'#A81E14'],[2.4,30*S,'#A81E14'],[-1.2,32*S,'#C9271B'],[1.2,32*S,'#C9271B'],[0,33*S,'#E0402F'],[3.1,28*S,'#B9231A']].forEach(p=>petal(p[0],p[1],p[2]));
  g.fillStyle='rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(46*S,24*S,7*S,3*S,-0.4,0,7); g.fill();
  g.fillStyle='#1A1A1A'; g.beginPath(); g.arc(50*S,40*S,7*S,0,7); g.fill();
  g.fillStyle='#2A2A2A'; for(let k=0;k<12;k++){ const a=k/12*6.283; g.beginPath(); g.arc(50*S+Math.cos(a)*10*S,40*S+Math.sin(a)*10*S,1.3*S,0,7); g.fill(); }
  g.fillStyle='#9AA37F'; g.beginPath(); g.arc(50*S,40*S,2.6*S,0,7); g.fill();
  const out=new Float32Array(DN*DN*3);
  try{ const d=g.getImageData(0,0,DN,DN).data; for(let i=0;i<DN*DN;i++) for(let k=0;k<3;k++) out[i*3+k]=d[i*4+k]/255; }catch(e){ for(let i=0;i<out.length;i++) out[i]=0.5; }
  return out;
}
let X0=null, EPS=null;
function data(){ if(!X0){ X0=poppy(); EPS=new Float32Array(DN*DN*3); const r=NN.rng(21); for(let i=0;i<DN*DN;i++){ const n=NN.gauss(r); for(let k=0;k<3;k++) EPS[i*3+k]=0.8*n+0.35*NN.gauss(r); } } }
function frameAt(t, off){
  const ab=abar(t), sa=Math.sqrt(ab), sb=Math.sqrt(1-ab), og=off.getContext('2d'), im=og.createImageData(DN,DN);
  for(let i=0;i<DN*DN;i++){ for(let k=0;k<3;k++){ const v=sa*X0[i*3+k]+sb*EPS[i*3+k]; im.data[i*4+k]=Math.round(clamp(v,0,1)*255); } im.data[i*4+3]=255; }
  og.putImageData(im,0,0); return off;
}
function mk(){ const c=document.createElement('canvas'); c.width=DN; c.height=DN; return c; }
X.diffusion = {id:'diffusion', name:'Diffusion model', short:'Diffusion', cap:'Static cleaned into a picture', ratio:1.12, tr:0.9,
  say:'A diffusion model learns one skill: look at a noisy picture and guess the noise. To make a new image it starts from pure static and removes a little noise at a time, steered by your prompt, until a picture is left.',
  formula:'<i>L</i> = ‖ <span class="k">ε</span> − <span class="m">ε<sub>θ</sub></span>(<i>x</i><sub><i>t</i></sub>, <i>t</i>, text) ‖²<br><span style="font-size:.66em;color:var(--mute)"><i>x</i><sub><i>t</i></sub> = √ᾱ <i>x</i><sub>0</sub> + √(1 − ᾱ) <i>ε</i></span>', formulaLabel:'loss equals the squared distance between the true noise and the network guess of the noise',
  tips:'<b>Watch the clean-up.</b> The big picture starts as static at step 50 and loses a slice of noise every step. The strip underneath freezes six moments of the same run, so you can see the shape arrive first and the detail last. Drag the step slider to scrub back and forth. Real image makers run the same loop with a large network and your text prompt.',
  init:function(S,o){ data(); S.t=18; S.auto=true; S.hold=0; S.mini=o.mini; S.big=mk(); S.strip=STRIP.map(t=>frameAt(t,mk())); },
  after:function(api){ api.S.t=DT; api.S.hold=0; },
  step:function(S,dt){ if(!S.auto) return; if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.t=DT; return; } S.t=Math.max(0,S.t-dt*(S.mini?11:8)); if(S.t<=0){ S.t=0; S.hold=2.2; } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
    const pad=mini?10:18, stripH=mini?0:(w-2*pad-5*8)/6, bs=Math.min(w-2*pad, h-(mini?30:stripH+78)), bx=(w-bs)/2, by=mini?8:30;
    if(!mini) G.mono(g,'PROMPT: "a red poppy"',pad,14,COL.mute,11,'left');
    frameAt(S.t,S.big); g.drawImage(S.big,bx,by,bs,bs); g.strokeStyle=COL.ink; g.lineWidth=1; g.strokeRect(bx+.5,by+.5,bs-1,bs-1);
    const step=Math.round(S.t);
    if(!mini){
      const sy=by+bs+30, sw=stripH;
      G.mono(g,'six moments of the same run',pad,sy-12,COL.mute,10.5,'left');
      STRIP.forEach((tt,i)=>{ const x=pad+i*(sw+8), reached=S.t<=tt+0.01; g.globalAlpha=reached?1:0.28; g.drawImage(S.strip[i],x,sy,sw,sw); g.globalAlpha=1;
        const cur=reached&&(i===STRIP.length-1||S.t>STRIP[i+1]+0.01); g.strokeStyle=cur?COL.acc:COL.line; g.lineWidth=cur?2:1; g.strokeRect(x+.5,sy+.5,sw-1,sw-1);
        G.mono(g,'t '+tt,x+sw/2,sy+sw+11,cur?COL.acc:COL.mute,10,'center'); });
      G.mono(g,'step '+(DT-step)+' of '+DT+'   noise left '+Math.round((1-abar(S.t))*100)+'%',w-pad,14,COL.ink,11,'right');
    } else {
      g.fillStyle=COL.line; G.rr(g,pad,h-14,w-2*pad,4,2); g.fill(); g.fillStyle=COL.acc; G.rr(g,pad,h-14,Math.max(4,(w-2*pad)*(1-S.t/DT)),4,2); g.fill();
    }
  },
  controls:function(host,api){ const sl=NN.slider(host,{label:'step',min:0,max:DT,step:1,value:DT-18,fmt:v=>v+' / '+DT,on:v=>{ api.S.auto=false; api.S.t=DT-v; }}); const b=NN.row(host); NN.btn(b,'Play the clean-up',()=>{ api.S.auto=true; api.S.t=DT; api.S.hold=0; },true); }
};
})();
