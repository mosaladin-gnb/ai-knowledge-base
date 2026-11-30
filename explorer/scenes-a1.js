(function(){
'use strict';
const NN=window.NN, G=NN.G, COL=NN.COL, H=NN.h, fmt=NN.fmt, clamp=G.clamp;
function A(d){ NN.algos.push(d); }

/* shared sentence + hand-set attention scores (illustrative, used by the Transformer chapter) */
const SENT=['The','dog','dropped','the','ball','because','it','was','tired'];
const MAT=SENT.map((_,q)=>SENT.map((_,k)=>-0.7*Math.abs(q-k)));
MAT[6]=[-2.0,2.85,0.1,-2.0,0.8,-0.5,-0.2,-0.3,0.2];
MAT[2]=[0.2,2.0,0.6,0.2,1.9,-0.5,-1,-1,-1];
MAT[8]=[-1,0.9,-0.5,-1.2,-0.4,0.0,1.8,1.4,0.8];
MAT[4]=[-0.2,0.4,1.2,2.0,0.8,-0.5,-1,-1.5,-2];
MAT[1]=[1.3,1.0,1.4,0.2,0.2,-0.5,-1,-1,-1];
NN.attn={SENT:SENT, MAT:MAT, weights:function(q,sharp){ const e=MAT[q].map(s=>Math.exp(s*sharp)), z=e.reduce((a,b)=>a+b,0); return e.map(v=>v/z); }};
/* arcs drawn above a row of words; used by the Transformer chapter */
NN.attn.draw=function(g,w,h,S,t,mini,top,bot){
  const n=SENT.length, pad=mini?6:12, cw=(w-2*pad)/n, q=S.q, wt=NN.attn.weights(q,S.sharp||1);
  const xs=SENT.map((_,i)=>pad+(i+0.5)*cw), fs=mini?8:12;
  const yw=i=>bot-(i%2?(mini?9:15):0);
  const yTop=i=>yw(i)-(mini?8:12);
  const a=S.a==null?1:S.a;
  for(let k=0;k<n;k++){
    if(k===q) continue; const wk=wt[k]; if(wk<0.015) continue;
    const x1=xs[q], x2=xs[k], y1=yTop(q), y2=yTop(k), mid=(x1+x2)/2, ch=Math.max(top+6, Math.min(y1,y2)-(Math.abs(x2-x1)*0.5+14));
    g.beginPath(); g.moveTo(x1,y1); g.quadraticCurveTo(mid,ch-(Math.abs(x2-x1)*0.1),x2,y2);
    g.strokeStyle=G.rgba(COL.amber,(0.18+0.82*wk)*a); g.lineWidth=(mini?0.8:1)+(mini?5:9)*wk*a; g.lineCap='round';
    G.glow(g,COL.amber,wk>0.2?14:0,mini); if(!mini&&wk>0.05){ G.emph(g,true); g.setLineDash([7,6]); g.lineDashOffset=-t*38; } g.stroke(); G.emph(g,false); g.setLineDash([]); G.noglow(g);
    if(!mini&&wk>0.07&&a>0.6){ G.text(g,Math.round(wk*100)+'%',x2,y2-9,COL.amber,10.5,'center',500); }
  }
  SENT.forEach((s,i)=>{ const isq=i===q, hot=wt[i]>0.2&&!isq; G.text(g,s,xs[i],yw(i),isq?COL.amber:hot?COL.ink:COL.dim,fs,'center',isq||hot?600:400); });
  const xq=xs[q]; g.strokeStyle=G.rgba(COL.amber,.9); g.lineWidth=1.5; G.rr(g,xq-cw*0.5-1,yw(q)-(mini?7:10),cw+2,mini?14:20,6); g.stroke();
  return {xs:xs,wt:wt};
};
NN.attn.pick=function(S,x,w){ const n=SENT.length, pad=12, cw=(w-2*pad)/n; return clamp(Math.floor((x-pad)/cw),0,n-1); };

/* [KB:SCENE gradient-descent] Gradient descent */
const gf=x=>0.25*x**4-x*x+0.3*x, gdf=x=>x**3-2*x+0.3;
A({id:'gradient-descent', name:'Gradient descent', short:'Gradient descent', cap:'Step downhill to less error', line:'step downhill to make the error smaller',
  ratio:0.68, tr:0.74,
  formula:'<i>w</i> ← <i>w</i> − <span class="k">η</span> ∇<i>L</i>(<i>w</i>)', formulaLabel:'w becomes w minus eta times the gradient of L at w',
  tips:'<b>Try this.</b> Tap the curve to drop the ball somewhere new. Start on the left and it falls into the deeper valley. Start on the right and it settles in the shallower one. Raise the step size past 0.5 and it overshoots and bounces.',
  init:function(S,o){ S.lr=0.12; S.starts=[-2.2,1.7,-0.9,2.1]; S.si=0; S.w=S.starts[0]; S.dw=S.w; S.trail=[]; S.acc=0; S.hold=0; S.steps=0; },
  step:function(S,dt){
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0){ S.si=(S.si+1)%S.starts.length; S.w=S.starts[S.si]; S.dw=S.w; S.trail=[]; S.steps=0; } return; }
    S.acc+=dt;
    if(S.acc>0.24){ S.acc=0; if(Math.abs(gdf(S.w))<0.03){ S.hold=1.5; return; } S.trail.push(S.w); if(S.trail.length>16) S.trail.shift(); S.w=clamp(S.w-S.lr*gdf(S.w),-2.4,2.4); S.steps++; }
    S.dw=G.smooth(S.dw,S.w,11,dt);
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?10:18, X0=-2.4,X1=2.4,YL=-1.75,YH=2.4, bot=h-pad-(mini?8:30);
    const px=x=>pad+(x-X0)/(X1-X0)*(w-2*pad), py=y=>bot-(y-YL)/(YH-YL)*(bot-pad);
    g.beginPath(); for(let i=0;i<=120;i++){ const x=X0+(X1-X0)*i/120; if(i) g.lineTo(px(x),py(gf(x))); else g.moveTo(px(x),py(gf(x))); }
    g.strokeStyle=COL.teal; g.lineWidth=mini?2:3; g.lineJoin='round'; G.glow(g,COL.teal,14,mini); g.stroke(); G.noglow(g);
    g.lineTo(px(X1),bot); g.lineTo(px(X0),bot); g.closePath(); const gr=g.createLinearGradient(0,pad,0,bot); gr.addColorStop(0,G.rgba(COL.teal,.20)); gr.addColorStop(1,G.rgba(COL.teal,0)); g.fillStyle=gr; g.fill();
    S.trail.forEach((x,i)=>{ const a=(i+1)/S.trail.length; G.circ(g,px(x),py(gf(x)),(mini?1.5:2.6)*a+0.5,G.rgba(COL.amber,.55*a)); });
    const x=S.dw, y=gf(x), sl=gdf(x), dx=0.55, nx=clamp(S.w-S.lr*gdf(S.w),-2.4,2.4);
    g.strokeStyle=G.rgba(COL.amber,.55); g.lineWidth=mini?1:1.6; g.beginPath(); g.moveTo(px(x-dx),py(y-sl*dx)); g.lineTo(px(x+dx),py(y+sl*dx)); g.stroke();
    if(!mini){ G.emph(g,true); g.setLineDash([4,4]); g.strokeStyle=G.rgba(COL.amber,.6); g.beginPath(); g.moveTo(px(x),bot+4); g.lineTo(px(nx),bot+4); g.stroke(); g.setLineDash([]); G.emph(g,false); G.text(g,'next step',(px(x)+px(nx))/2,bot+16,COL.amber,10.5,'center'); }
    G.glow(g,COL.amber,18,mini); G.circ(g,px(x),py(y),mini?5:8,COL.amber); G.noglow(g);
    if(mini){ G.text(g,'lowest error',w/2,h-8,COL.teal,9.5,'center'); }
    else { G.text(g,'lowest error',px(-1.4),py(gf(-1.4))+22,COL.teal,11,'center'); G.mono(g,'step '+S.steps+'   w = '+fmt(S.w)+'   slope = '+fmt(gdf(S.w)),pad,h-9,COL.dim,11); }
  },
  click:function(S,x,y,api){ const w=api.cv.w, pad=18; S.w=S.dw=clamp(-2.4+(x-pad)/(w-2*pad)*4.8,-2.4,2.4); S.trail=[]; S.steps=0; S.hold=0; },
  controls:function(host,api){ NN.slider(host,{label:'step size η',min:0.02,max:0.7,step:0.01,value:0.12,fmt:v=>fmt(v),on:v=>{ api.S.lr=v; }}); }
});

/* [KB:SCENE backpropagation] Backpropagation */
const BL=[3,4,4,1], BD=[1.5,0.6,1.5,0.8], BNAME=['1  forward pass','2  measure the error','3  send it backward','4  nudge each weight'];
A({id:'backpropagation', name:'Backpropagation', short:'Backprop', cap:'Send the error back, fix weights', line:'send the error backward and fix each weight',
  ratio:0.86, tr:0.74,
  formula:'<span class="m">∂<i>L</i></span>/∂<i>w</i><sub>1</sub> = ∂<i>L</i>/∂<i>y</i> · ∂<i>y</i>/∂<i>a</i> · ∂<i>a</i>/∂<i>w</i><sub>1</sub>', formulaLabel:'the chain rule: dL by dw1 equals dL by dy times dy by da times da by dw1',
  tips:'<b>Watch the loop.</b> Teal pulses are the forward pass. Pink pulses are the error travelling back. Each weight changes in proportion to how much it contributed. Every lap the loss bar gets shorter.',
  init:function(S){ S.ph=0; S.p=0; S.loss=1; S.cyc=0; const r=NN.rng(7); S.r=r; S.E=[]; for(let l=0;l<3;l++){ S.E.push([]); for(let i=0;i<BL[l];i++){ S.E[l].push([]); for(let j=0;j<BL[l+1];j++) S.E[l][i].push(r()*2-1); } } },
  step:function(S,dt){ S.p+=dt/BD[S.ph]; if(S.p>=1){ S.p=0; S.ph++; if(S.ph===4){ S.ph=0; S.loss*=0.78; if(S.loss<0.08) S.loss=1; S.cyc++; for(let l=0;l<3;l++) for(let i=0;i<BL[l];i++) for(let j=0;j<BL[l+1];j++) S.E[l][i][j]=clamp(S.E[l][i][j]+(S.r()-0.5)*0.35,-1,1); } } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const top=mini?14:26, bot=h-(mini?26:54), nx=l=>w*(0.1+0.8*l/3), ny=(l,i)=>BL[l]===1?(top+bot)/2:top+(bot-top)*i/(BL[l]-1);
    const ph=S.ph, P=S.p*3;
    for(let l=0;l<3;l++) for(let i=0;i<BL[l];i++) for(let j=0;j<BL[l+1];j++){
      const wt=S.E[l][i][j], x1=nx(l),y1=ny(l,i),x2=nx(l+1),y2=ny(l+1,j); let col=wt>0?COL.teal:COL.pink, al=0.12+0.34*Math.abs(wt), lw=0.6+1.5*Math.abs(wt);
      if(ph===2){ const loc=clamp(P-(2-l),0,1); if(loc>0){ col=COL.pink; al=0.25+0.5*Math.sin(loc*Math.PI); lw+=1.6*Math.sin(loc*Math.PI); } }
      if(ph===3){ const k=Math.sin(S.p*Math.PI); col=COL.amber; al+=0.4*k; lw+=2*k; }
      g.strokeStyle=G.rgba(col,Math.min(1,al)); g.lineWidth=lw; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke();
      let loc=-1, c=COL.teal; if(ph===0){ loc=clamp(P-l,0,1); } else if(ph===2){ loc=1-clamp(P-(2-l),0,1); c=COL.pink; if(P-(2-l)<=0||P-(2-l)>=1) loc=-1; }
      if(ph===0&&(P-l<=0||P-l>=1)) loc=-1;
      if(loc>=0){ const px=G.lerp(x1,x2,loc), py=G.lerp(y1,y2,loc); G.glow(g,c,12,mini); G.circ(g,px,py,mini?2:3,c); G.noglow(g); }
    }
    for(let l=0;l<4;l++) for(let i=0;i<BL[l];i++){
      let lit=0; if(ph===0) lit=clamp(P-(l-1),0,1)*(l===0?0:1); if(ph===0&&l===0) lit=1; if(ph===1) lit=l===3?1:0.5; if(ph===2) lit=clamp(P-(3-l-0.0),0,1)>0?0.6:0.3;
      const col=ph>=2?COL.pink:COL.teal, r=mini?5.5:9;
      G.glow(g,col,lit>0.6?16:0,mini); G.circ(g,nx(l),ny(l,i),r,G.rgba(col,0.12+0.7*lit),G.rgba(COL.pink,0.9),1.8); G.noglow(g);
    }
    if(ph===1){ const k=Math.sin(S.p*Math.PI); g.strokeStyle=G.rgba(COL.red,k); g.lineWidth=2; g.beginPath(); g.arc(nx(3),ny(3,0),(mini?7:12)+k*10,0,G.TAU); g.stroke(); }
    G.text(g,mini?(ph===2?'← backward: blame each weight':BNAME[ph].slice(3)):BNAME[ph],mini?w/2:14,h-(mini?10:34),ph>=2?COL.pink:COL.teal,mini?10:13,mini?'center':'left',600);
    if(!mini){ const bw=w-28; g.fillStyle=COL.soft; G.rr(g,14,h-18,bw,6,3); g.fill(); g.fillStyle=COL.amber; G.glow(g,COL.amber,8); G.rr(g,14,h-18,Math.max(6,bw*S.loss),6,3); g.fill(); G.noglow(g); G.text(g,'loss '+fmt(S.loss),w-14,h-34,COL.dim,11,'right'); }
  }
});

/* [KB:SCENE softmax] Softmax */
A({id:'softmax', name:'Softmax', short:'Softmax', cap:'Scores into probabilities', line:'turn raw scores into probabilities that add to 100%',
  ratio:0.72, tr:0.78,
  formula:'<i>p</i><sub><i>i</i></sub> = <i>e</i><sup><i>z</i><sub><i>i</i></sub></sup> / <span class="k">Σ</span><sub><i>j</i></sub> <i>e</i><sup><i>z</i><sub><i>j</i></sub></sup>', formulaLabel:'p i equals e to the z i over the sum of e to the z j',
  tips:'<b>Try this.</b> The scores wobble on their own. Freeze them and drag one score up: its share grows and the others shrink, but the stack always adds to 100%. Lower temperature makes the winner take almost everything.',
  init:function(S){ S.base=[1.886,0.875,0]; S.T=1; S.wob=true; S.p=[0.66,0.24,0.10]; S.z=[1.886,0.875,0]; S.names=['cat','dog','car']; },
  step:function(S,dt,t){ const z=S.base.map((b,i)=>b+(S.wob?0.75*Math.sin(t*0.85+i*2.3):0)), e=z.map(v=>Math.exp(v/S.T)), s=e.reduce((a,b)=>a+b,0); for(let i=0;i<3;i++){ S.z[i]=G.smooth(S.z[i],z[i],10,dt); S.p[i]=G.smooth(S.p[i],e[i]/s,9,dt); } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const cols=[COL.teal,COL.pink,COL.amber], pad=mini?10:16, x0=mini?w*0.22:w*0.2, tw=mini?w*0.5:w*0.4, rowH=(h-(mini?44:70))/3;
    S.names.forEach((n,i)=>{ const y=(mini?14:18)+rowH*(i+0.5), p=S.p[i];
      G.text(g,n,pad,y,COL.ink,mini?11:14,'left',600);
      if(!mini){ g.strokeStyle=COL.line; g.lineWidth=2; g.beginPath(); g.moveTo(w*0.2,y-rowH*0.22); g.lineTo(w*0.2+w*0.14,y-rowH*0.22); g.stroke(); const zx=w*0.2+clamp((S.z[i]+3)/7,0,1)*w*0.14; G.circ(g,zx,y-rowH*0.22,4,COL.dim); G.mono(g,'z='+fmt(S.z[i],1),w*0.2,y-rowH*0.22-11,COL.dim,10); }
      const bx=mini?x0:w*0.2, by=y+(mini?0:rowH*0.08), bh=mini?10:14;
      g.fillStyle=COL.soft; G.rr(g,bx,by-bh/2,tw,bh,bh/2); g.fill();
      g.fillStyle=cols[i]; G.glow(g,cols[i],12,mini); G.rr(g,bx,by-bh/2,Math.max(bh,tw*p),bh,bh/2); g.fill(); G.noglow(g);
      G.mono(g,fmt(p),bx+tw+8,by,cols[i],mini?10:13,'left'); });
    const sy=h-(mini?22:34), sw=w-2*pad; let acc=pad; S.p.forEach((p,i)=>{ g.fillStyle=G.rgba(cols[i],.9); G.rr(g,acc,sy,Math.max(2,sw*p-2),mini?8:12,3); g.fill(); acc+=sw*p; });
    G.text(g,mini?'probabilities, sum = 1':'the three shares always add up to 1.00',w/2,h-(mini?8:12),COL.teal,mini?10:11.5,'center');
  },
  controls:function(host,api){ ['cat','dog','car'].forEach((n,i)=>NN.slider(host,{label:'score for '+n,min:-3,max:4,step:0.01,value:api.S.base[i],fmt:v=>fmt(v),on:v=>{ api.S.base[i]=v; }}));
    NN.slider(host,{label:'temperature',min:0.2,max:3,step:0.05,value:1,fmt:v=>fmt(v),on:v=>{ api.S.T=v; }});
    const b=NN.row(host); const wb=NN.btn(b,'Freeze scores',()=>{ api.S.wob=!api.S.wob; wb.textContent=api.S.wob?'Freeze scores':'Let them wobble'; }); }
});

/* [KB:SCENE k-means] k-means */
A({id:'k-means', name:'k-means', short:'k-means', cap:'Group points around centres', line:'group points around moving centres',
  ratio:0.84, tr:0.8,
  formula:'<span class="m">μ</span><sub><i>k</i></sub> = mean of the points nearest <span class="m">μ</span><sub><i>k</i></sub>', formulaLabel:'each centre becomes the mean of the points closest to it',
  tips:'<b>Watch the rhythm.</b> Every lap has two beats: points pick their nearest centre, then each centre glides to the middle of its points. When nothing changes any more, it starts again from a fresh random start. Move the k slider to try other group counts.',
  init:function(S,o){ const r=NN.rng(8), bl=[[-0.55,-0.4],[0.55,-0.3],[0,0.55]], n=o.mini?22:30; S.pts=[]; for(let i=0;i<n*3;i++){ const b=bl[i%3]; S.pts.push({x:b[0]+NN.gauss(r)*0.17,y:b[1]+NN.gauss(r)*0.17,c:-1}); } S.k=3; S.seed=4; S.mini=o.mini; S.fresh=function(){ const q=NN.rng(S.seed++*97); S.cen=[]; for(let i=0;i<S.k;i++){ const p=S.pts[Math.floor(q()*S.pts.length)]; S.cen.push({x:p.x,y:p.y,tx:p.x,ty:p.y}); } S.pts.forEach(p=>p.c=-1); S.ph=0; S.pt=0; S.did=false; S.moved=99; S.it=0; S.hold=0; S.flash=0; }; S.fresh(); },
  step:function(S,dt){
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.fresh(); return; }
    S.pt+=dt; S.flash=Math.max(0,S.flash-dt*1.2);
    if(S.ph===0){
      if(!S.did&&S.pt>0.1){ S.did=true; S.moved=0; S.pts.forEach(p=>{ let b=0,bd=1e9; S.cen.forEach((c,i)=>{ const d=(p.x-c.x)**2+(p.y-c.y)**2; if(d<bd){bd=d;b=i;} }); if(p.c!==b) S.moved++; p.c=b; }); S.flash=1; }
      if(S.pt>1.1){ S.cen.forEach((c,i)=>{ const m=S.pts.filter(p=>p.c===i); if(m.length){ c.tx=m.reduce((a,p)=>a+p.x,0)/m.length; c.ty=m.reduce((a,p)=>a+p.y,0)/m.length; } }); S.ph=1; S.pt=0; }
    } else { S.cen.forEach(c=>{ c.x=G.smooth(c.x,c.tx,5,dt); c.y=G.smooth(c.y,c.ty,5,dt); }); if(S.pt>1.0){ S.ph=0; S.pt=0; S.did=false; S.it++; if(S.moved===0) S.hold=1.5; } }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const sy=h-(mini?0:22), px=x=>(x+1.1)/2.2*w, py=y=>sy/2-y/1.76*sy;
    const n=mini?12:26, cw=w/n, ch=sy/n;
    for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const x=((i+.5)/n)*2.2-1.1, y=(sy/2-(j+.5)*ch)/sy*1.76; let b=0,bd=1e9; S.cen.forEach((c,k)=>{ const d=(x-c.x)**2+(y-c.y)**2; if(d<bd){bd=d;b=k;} }); g.fillStyle=G.rgba(NN.ACC[b%5],.07); g.fillRect(i*cw,j*ch,cw+1,ch+1); }
    S.pts.forEach(p=>{ if(p.c>=0&&S.ph===0&&S.flash>0){ const c=S.cen[p.c]; g.strokeStyle=G.rgba(NN.ACC[p.c%5],S.flash*0.35); g.lineWidth=1; g.beginPath(); g.moveTo(px(p.x),py(p.y)); g.lineTo(px(c.x),py(c.y)); g.stroke(); } });
    S.pts.forEach(p=>{ const col=p.c<0?COL.dim:NN.ACC[p.c%5]; G.glow(g,col,6,mini); G.circ(g,px(p.x),py(p.y),mini?2.6:4.2,col); }); G.noglow(g);
    S.cen.forEach((c,i)=>{ const col=NN.ACC[i%5], X=px(c.x), Y=py(c.y), r=mini?6:9; g.strokeStyle=COL.ink; g.lineWidth=mini?2:3; G.glow(g,col,14,mini); g.beginPath(); g.moveTo(X-r,Y-r); g.lineTo(X+r,Y+r); g.moveTo(X+r,Y-r); g.lineTo(X-r,Y+r); g.stroke(); g.strokeStyle=col; g.lineWidth=mini?1.2:1.8; g.stroke(); G.noglow(g); });
    if(!mini) G.mono(g,(S.ph===0?'1 assign points':'2 move centres')+'   lap '+S.it+'   moved '+(S.moved>90?'-':S.moved),12,h-10,COL.dim,11);
  },
  click:function(S){ S.fresh(); },
  controls:function(host,api){ NN.slider(host,{label:'groups k',min:2,max:5,step:1,value:3,on:v=>{ api.S.k=v; api.S.fresh(); }}); const b=NN.row(host); NN.btn(b,'New random start',()=>{ api.S.fresh(); }); }
});

/* [KB:SCENE knn] kNN */
A({id:'knn', name:'k-nearest neighbours', short:'k-NN', cap:'Ask the closest examples', line:'ask the closest examples to vote',
  ratio:0.86, tr:0.82,
  formula:'<i>ŷ</i> = majority label of the <span class="k"><i>k</i></span> closest points', formulaLabel:'y hat is the majority label of the k closest points',
  tips:'<b>Try this.</b> The question mark roams on its own. Touch the plot to take over and drag it around. A growing circle catches exactly its k nearest neighbours, who then vote. With k = 1 one odd point can decide. With k = 15 the vote gets smoother.',
  init:function(S){ const r=NN.rng(14); S.pts=[]; for(let i=0;i<52;i++){ const c=i%2; S.pts.push({x:(c?0.38:-0.38)+NN.gauss(r)*0.33,y:(c?0.18:-0.12)+NN.gauss(r)*0.31,c:c}); } S.k=5; S.manual=false; S.qx=0; S.qy=0; S.R=0.3; },
  step:function(S,dt,t){ if(!S.manual){ S.qx=0.72*Math.sin(t*0.5); S.qy=0.5*Math.sin(t*0.73+1); } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const sy=h-(mini?22:34), px=x=>(x+1.15)/2.3*w, py=y=>sy/2-y/1.8*sy;
    const near=S.pts.map(p=>({p:p,d:Math.hypot(p.x-S.qx,p.y-S.qy)})).sort((a,b)=>a.d-b.d).slice(0,S.k); S.R=G.smooth(S.R,near[near.length-1].d,10,0.03);
    const votes=near.reduce((a,n)=>a+n.p.c,0), win=votes*2>S.k?1:0, wc=win?COL.pink:COL.teal;
    g.fillStyle=G.rgba(wc,.10); g.beginPath(); g.arc(px(S.qx),py(S.qy),S.R/2.3*w,0,G.TAU); g.fill(); g.strokeStyle=G.rgba(COL.ink,.9); g.lineWidth=mini?1.2:1.8; G.glow(g,COL.ink,10,mini); g.stroke(); G.noglow(g);
    near.forEach(n=>{ g.strokeStyle=G.rgba(wc,.45); g.lineWidth=1; g.beginPath(); g.moveTo(px(S.qx),py(S.qy)); g.lineTo(px(n.p.x),py(n.p.y)); g.stroke(); });
    S.pts.forEach(p=>{ const col=p.c?COL.pink:COL.teal; G.glow(g,col,6,mini); G.circ(g,px(p.x),py(p.y),mini?2.8:4.6,col); }); G.noglow(g);
    near.forEach(n=>G.circ(g,px(n.p.x),py(n.p.y),mini?5:8,null,COL.ink,1.4));
    G.glow(g,wc,16,mini); G.circ(g,px(S.qx),py(S.qy),mini?5:8,wc); G.noglow(g); if(!mini) G.text(g,'?',px(S.qx),py(S.qy)+1,COL.bg,12,'center',700);
    const a=votes, b=S.k-votes; G.text(g,S.k+' nearest vote: '+a+' to '+b,w/2,h-(mini?8:14),mini?wc:COL.ink,mini?10:13,'center',600);
    if(!mini){ const bw=w-40; g.fillStyle=G.rgba(COL.teal,.8); G.rr(g,20,h-30,bw*(b/S.k),5,2.5); g.fill(); g.fillStyle=G.rgba(COL.pink,.8); G.rr(g,20+bw*(b/S.k),h-30,bw*(a/S.k),5,2.5); g.fill(); }
  },
  drag:function(S,x,y,api){ const w=api.cv.w, sy=api.cv.h-34; S.manual=true; S.qx=clamp(x/w*2.3-1.15,-1.1,1.1); S.qy=clamp((sy/2-y)/sy*1.8,-0.85,0.85); },
  click:function(S,x,y,api){ const w=api.cv.w, sy=api.cv.h-34; S.manual=true; S.qx=clamp(x/w*2.3-1.15,-1.1,1.1); S.qy=clamp((sy/2-y)/sy*1.8,-0.85,0.85); },
  controls:function(host,api){ NN.slider(host,{label:'neighbours k',min:1,max:15,step:2,value:5,on:v=>{ api.S.k=v; }}); const b=NN.row(host); NN.btn(b,'Let it roam again',()=>{ api.S.manual=false; }); }
});

/* [KB:SCENE decision-tree] Decision tree */
A({id:'decision-tree', name:'Decision tree', short:'Tree', cap:'Yes/no questions to an answer', line:'ask yes/no questions until you reach an answer',
  ratio:1.22, tr:0.82,
  formula:'Gini = 1 − <span class="k">Σ</span> <i>p</i><sub><i>k</i></sub><sup>2</sup> &nbsp; (split where it drops most)', formulaLabel:'Gini impurity is one minus the sum of squared class shares',
  tips:'<b>Watch it grow.</b> One question cannot separate a checkerboard. Each new level adds a split line that cuts a region in two, and the tree underneath adds a row. Use the depth slider to stop it. Go too deep and it carves out single noisy points.',
  init:function(S,o){
    const r=NN.rng(31); S.pts=[]; for(let i=0;i<(o.mini?70:110);i++){ const x=r()*2-1,y=r()*2-1; let c=((x>0.05)!==(y>-0.05))?1:0; if(r()<0.08) c=1-c; S.pts.push({x:x,y:y,c:c}); }
    const gini=a=>{ if(!a.length) return 0; const p=a.reduce((s,q)=>s+q.c,0)/a.length; return 2*p*(1-p); };
    function build(a,d,box){ const p=a.reduce((s,q)=>s+q.c,0), maj=p*2>=a.length?1:0, node={maj:maj,d:d,box:box,leaf:true};
      if(d>=4||p===0||p===a.length||a.length<4) return node; let best=null;
      ['x','y'].forEach(ax=>{ const s=a.slice().sort((u,v)=>u[ax]-v[ax]); for(let i=1;i<s.length;i++){ if(s[i][ax]===s[i-1][ax]) continue; const th=(s[i][ax]+s[i-1][ax])/2, L=s.slice(0,i), R=s.slice(i), sc=(gini(L)*L.length+gini(R)*R.length)/a.length; if(!best||sc<best.sc) best={ax:ax,t:th,sc:sc,L:L,R:R}; } });
      if(!best) return node; node.leaf=false; node.ax=best.ax; node.t=best.t;
      const b=box.slice(); const bl=box.slice(), br=box.slice(); if(best.ax==='x'){ bl[1]=best.t; br[0]=best.t; } else { bl[3]=best.t; br[2]=best.t; }
      node.l=build(best.L,d+1,bl); node.r=build(best.R,d+1,br); return node; }
    S.tree=build(S.pts,0,[-1.05,1.05,-1.05,1.05]); S.d=2.6; S.hold=0; S.auto=true; S.dmax=4; S.mini=o.mini;
  },
  after:function(api){ api.S.d=0; api.S.hold=0; },
  step:function(S,dt){ if(!S.auto) return; if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.d=0; return; } S.d+=dt*0.7; if(S.d>=S.dmax+0.2){ S.d=S.dmax+0.2; S.hold=2.0; } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?8:14, sh=mini?h-8:Math.min(w*0.78,h*0.64), sw=w-2*pad, ty=mini?0:sh+pad+18;
    const px=x=>pad+(x+1.05)/2.1*sw, py=y=>(mini?4:8)+(1.05-y)/2.1*(sh-(mini?8:8)), lim=Math.floor(S.d);
    const pred=(n,x,y)=>{ if(n.leaf||n.d>=lim) return n.maj; return ((n.ax==='x'?x:y)<n.t)?pred(n.l,x,y):pred(n.r,x,y); };
    const N=mini?18:30; for(let i=0;i<N;i++) for(let j=0;j<N;j++){ const x=-1.05+(i+.5)/N*2.1, y=1.05-(j+.5)/N*2.1; g.fillStyle=pred(S.tree,x,y)?G.rgba(COL.pink,.16):G.rgba(COL.teal,.16); g.fillRect(pad+i*sw/N,(mini?4:8)+j*(sh-8)/N,sw/N+1,(sh-8)/N+1); }
    const lines=(n)=>{ if(n.leaf) return; const prog=clamp(S.d-n.d,0,1); if(prog>0){ g.strokeStyle=G.rgba(COL.amber,.9); g.lineWidth=mini?1.4:2; G.glow(g,COL.amber,8,mini); g.beginPath(); const b=n.box; if(n.ax==='x'){ const x=px(n.t), ya=py(b[3]), yb=py(b[2]); g.moveTo(x,(ya+yb)/2-(yb-ya)/2*prog); g.lineTo(x,(ya+yb)/2+(yb-ya)/2*prog); } else { const y=py(n.t), xa=px(b[0]), xb=px(b[1]); g.moveTo((xa+xb)/2-(xb-xa)/2*prog,y); g.lineTo((xa+xb)/2+(xb-xa)/2*prog,y); } g.stroke(); G.noglow(g); } if(prog>=1){ lines(n.l); lines(n.r); } };
    lines(S.tree);
    S.pts.forEach(p=>G.circ(g,px(p.x),py(p.y),mini?2.4:3.6,p.c?COL.pink:COL.teal,COL.bg,1));
    if(!mini){
      const th=h-ty-12, dy=th/4, tw=w-2*pad;
      const walk=(n,lv,i)=>{ const x=pad+(i+0.5)/Math.pow(2,lv)*tw, y=ty+lv*dy, pop=clamp(S.d-lv+1,0,1); if(pop<=0) return; const col=n.maj?COL.pink:COL.teal;
        if(!n.leaf&&S.d>=lv+1){ [n.l,n.r].forEach((c,k)=>{ const cx=pad+(i*2+k+0.5)/Math.pow(2,lv+1)*tw, cy=ty+(lv+1)*dy; g.strokeStyle=G.rgba(COL.faint,.9*clamp(S.d-lv,0,1)); g.lineWidth=1.2; g.beginPath(); g.moveTo(x,y); g.lineTo(cx,cy); g.stroke(); }); }
        G.glow(g,col,10,mini); G.circ(g,x,y,(n.leaf?4:6.5)*pop,G.rgba(col,.9),n.leaf?null:COL.ink,1.4); G.noglow(g);
        if(!n.leaf&&lv<2&&pop>0.7) G.text(g,(n.ax)+'<'+fmt(n.t,1),x,y-12,COL.dim,9.5,'center');
        if(!n.leaf){ walk(n.l,lv+1,i*2); walk(n.r,lv+1,i*2+1); } };
      walk(S.tree,0,0);
      let ok=0; S.pts.forEach(p=>{ if(pred(S.tree,p.x,p.y)===p.c) ok++; }); G.mono(g,'depth '+Math.min(S.dmax,Math.floor(S.d))+'   right '+Math.round(ok/S.pts.length*100)+'%',pad,h-8,COL.dim,11);
    }
  },
  controls:function(host,api){ NN.slider(host,{label:'tree depth',min:0,max:4,step:1,value:4,on:v=>{ api.S.auto=false; api.S.d=v; }}); const b=NN.row(host); NN.btn(b,'Grow automatically',()=>{ api.S.auto=true; api.S.d=0; api.S.hold=0; }); }
});

/* [KB:SCENE beam-search] Beam search */
const BT={1:{'':{the:.5,a:.4,one:.1}},2:{the:{cat:.35,dog:.33,end:.32},a:{cat:.8,dog:.1,end:.1},one:{day:.9,cat:.05,dog:.05}},3:{cat:{sat:.5,ran:.3,slept:.2},dog:{sat:.4,ran:.4,slept:.2},end:{'.':.9,of:.05,is:.05},day:{'.':.9,too:.05,one:.05}}};
NN.beamRun=function(B){ return beamRun(B); };
function beamRun(B){
  const root={w:'start',p:1,lv:0,par:null,kept:true}, levels=[[root]]; let beams=[root];
  for(let s=1;s<=3;s++){ const cand=[]; beams.forEach(b=>{ const tbl=s===1?BT[1]['']:(s===2?BT[2][b.w]:BT[3][b.w]); Object.keys(tbl).forEach(k=>cand.push({w:k,p:b.p*tbl[k],lv:s,par:b,kept:false})); }); const sorted=cand.slice().sort((a,b)=>b.p-a.p); sorted.slice(0,B).forEach(c=>c.kept=true); levels.push(cand); beams=sorted.slice(0,B); }
  return {levels:levels,best:beams[0]};
}
A({id:'beam-search', name:'Beam search', short:'Beam', cap:'Keep only the best few paths', line:'keep only the best few paths at each step',
  ratio:1.0, tr:0.84,
  formula:'score(path) = <span class="k">Σ</span> log <i>P</i>( <i>w</i><sub><i>t</i></sub> | <i>w</i><sub>&lt;<i>t</i></sub> )', formulaLabel:'the score of a path is the sum of the log probabilities of each word',
  tips:'<b>Try this.</b> Set the beam width to 1. It always grabs the likeliest next word and ends on “the cat sat”. At width 2 it keeps “a” alive, and “a cat sat” turns out almost twice as likely overall. Numbers on the nodes are the probability of the whole path so far.',
  init:function(S,o){ S.B=o.mini?2:2; S.res=beamRun(S.B); S.time=3*1.8+0.3; S.mini=o.mini; },
  after:function(api){ api.S.time=0; },
  step:function(S,dt){ S.time+=dt; if(S.time>3*1.8+2.6) S.time=0; },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const lv=S.res.levels, xs=[0.1,0.35,0.62,0.89].map(v=>v*w), top=mini?12:28, bot=h-(mini?22:40), pw=mini?0:w*0.2;
    const pos=new Map(); lv.forEach((arr,s)=>{ arr.forEach((n,i)=>{ pos.set(n,{x:xs[s],y:arr.length===1?(top+bot)/2:top+(bot-top)*i/(arr.length-1)}); }); });
    const T=S.time, seg=1.8, bestPath=new Set(); let b=S.res.best; while(b){ bestPath.add(b); b=b.par; }
    const done=T>3*seg, fin=done?clamp((T-3*seg)/0.6,0,1):0;
    for(let s=1;s<=3;s++){
      const t0=(s-1)*seg, ex=clamp((T-t0)/0.9,0,1), pr=clamp((T-t0-0.9)/0.8,0,1); if(ex<=0) continue;
      lv[s].forEach(n=>{ const a=pos.get(n.par), c=pos.get(n); const alive=n.kept?1:1-pr*0.85; const onBest=bestPath.has(n)&&done;
        const x2=G.lerp(a.x,c.x,G.easeOut(ex)), y2=G.lerp(a.y,c.y,G.easeOut(ex));
        g.strokeStyle=onBest?G.rgba(COL.teal,1):G.rgba(n.kept?COL.teal:COL.faint,(n.kept?0.75:0.5)*alive); g.lineWidth=onBest?(mini?2.4:3.6):(mini?1.2:1.6); if(onBest) G.glow(g,COL.teal,14,mini); g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(x2,y2); g.stroke(); G.noglow(g); });
      lv[s].forEach(n=>{ const c=pos.get(n), alive=n.kept?1:1-pr*0.8, onBest=bestPath.has(n)&&done, col=n.kept?COL.teal:COL.faint;
        if(ex<0.6) return;
        if(mini){ G.glow(g,col,8,false); G.circ(g,c.x,c.y,onBest?5:3.8,G.rgba(col,alive)); G.noglow(g); if(!n.kept&&pr>0.3) G.text(g,'×',c.x,c.y,COL.pink,11,'center',700); }
        else { g.fillStyle=G.rgba(n.kept?COL.soft:COL.panel,alive); g.strokeStyle=G.rgba(onBest?COL.amber:col,alive); g.lineWidth=onBest?2.2:1.3; if(onBest) G.glow(g,COL.amber,12); G.rr(g,c.x-pw/2,c.y-9,pw,18,9); g.fill(); g.stroke(); G.noglow(g);
          G.text(g,n.w+' '+n.p.toFixed(2).replace(/^0/,''),c.x,c.y+0.5,G.rgba(n.kept?COL.ink:COL.dim,alive),10.5,'center',n.kept?600:400);
          if(!n.kept&&pr>0.4) G.text(g,'×',c.x+pw/2+8,c.y,COL.pink,13,'left',700); }
      });
    }
    const r=pos.get(lv[0][0]); G.glow(g,COL.teal,12,mini); G.circ(g,r.x,r.y,mini?5:9,COL.teal); G.noglow(g); if(!mini) G.text(g,'start',r.x+(mini?0:0),r.y-16,COL.dim,10.5,'center');
    const msg=mini?('keep the best '+S.B+', drop the rest'):(done?'best path: '+[...bestPath].filter(n=>n.lv>0).sort((a,b)=>a.lv-b.lv).map(n=>n.w).join(' ')+'   ('+S.res.best.p.toFixed(3)+')':(T%seg<0.9?'step '+Math.min(3,Math.floor(T/seg)+1)+': try every next word':'step '+Math.min(3,Math.floor(T/seg)+1)+': keep the best '+S.B+', drop the rest'));
    G.text(g,msg,w/2,h-(mini?8:14),done&&!mini?COL.amber:COL.dim,mini?10:12.5,'center',done?600:400);
  },
  controls:function(host,api){ NN.slider(host,{label:'beam width',min:1,max:3,step:1,value:2,on:v=>{ api.S.B=v; api.S.res=beamRun(v); api.S.time=0; }}); }
});
})();
