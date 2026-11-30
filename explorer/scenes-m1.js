(function(){
'use strict';
const NN=window.NN, G=NN.G, COL=NN.COL, H=NN.h, fmt=NN.fmt, clamp=G.clamp, sig=G.sig;
const svg=b=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+b+'</svg>';
function M(d){ NN.models.push(d); }

/* [KB:SCENE perceptron] Perceptron */
M({id:'perceptron', name:'Perceptron', short:'Perceptron', cap:'One neuron, one straight cut', ratio:1.12, tr:0.9,
  icon:svg('<circle cx="16" cy="12" r="4"/><path d="M2 7h7l3 3M2 17h7l3-3M20 12h3"/>'),
  say:'One neuron. It adds up its inputs, each times a weight, and says yes or no. Watch it learn to separate 9s from 0s.',
  formula:'<i>ŷ</i> = <span class="k">step</span>( <i>w</i>·<i>x</i> + <i>b</i> )', formulaLabel:'y hat equals step of w dot x plus b',
  tips:'<b>Try this.</b> Teal and pink pulses carry each point’s numbers through the neuron on top. Every time the neuron gets a point wrong, the line swings toward fixing it. Tap the plot to ask it about a new point. Drag the sliders to take over by hand.',
  init:function(S,o){
    const r=NN.rng(11); S.pts=[]; while(S.pts.length<(o.mini?30:46)){ const x=r()*2.2-1.1, y=r()*2.2-1.1, s=4.07*x-0.31*y+2; if(Math.abs(s)<0.7) continue; S.pts.push({x:x,y:y,l:s>0?1:0}); }
    S.w=[-1.2,1.4,0.6]; S.d=S.w.slice(); S.auto=true; S.acc=0; S.ptr=0; S.focus=-1; S.hold=0; S.probe=null; S.mini=o.mini; S.seed=3;
    S.pred=(x,y)=>(S.w[0]*x+S.w[1]*y+S.w[2])>0?1:0;
    S.scramble=function(){ const q=NN.rng(S.seed++*77); S.w=[q()*5-2.5,q()*5-2.5,q()*3-1.5]; S.focus=-1; S.hold=0; };
  },
  step:function(S,dt,t,w,h,api){
    for(let i=0;i<3;i++) S.d[i]=G.smooth(S.d[i],S.w[i],7,dt);
    if(!S.auto) return; if(api&&api.sync) api.sync();
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.scramble(); return; }
    S.acc+=dt; if(S.acc>(S.mini?0.5:0.75)){ S.acc=0; const bad=S.pts.map((p,i)=>i).filter(i=>S.pred(S.pts[i].x,S.pts[i].y)!==S.pts[i].l);
      if(!bad.length){ S.hold=2.0; S.focus=-1; return; } const i=bad[S.ptr++%bad.length], p=S.pts[i], e=p.l-S.pred(p.x,p.y); S.focus=i; S.w[0]=clamp(S.w[0]+0.14*e*p.x,-6,6); S.w[1]=clamp(S.w[1]+0.14*e*p.y,-6,6); S.w[2]=clamp(S.w[2]+0.14*e,-4,4); }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const dh=mini?0:h*0.27, ay=dh+(mini?4:8), ah=h-ay-(mini?20:30), sc=Math.min(w-16,ah)/2.5, cx=w/2, cy=ay+ah/2, px=x=>cx+x*sc, py=y=>cy-y*sc, ux=p=>(p-cx)/sc, uy=p=>(cy-p)/sc;
    const [a,b,c]=S.d, f=S.focus>=0?S.pts[S.focus]:S.probe, fp=f?f:null;
    const n=mini?12:18, cell=2.5*sc/n; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const x=-1.25+(i+.5)/n*2.5, y=-1.25+(j+.5)/n*2.5; g.fillStyle=(a*x+b*y+c)>0?G.rgba(COL.teal,.10):G.rgba(COL.ink,.04); g.fillRect(px(x)-cell/2,py(y)-cell/2,cell+1,cell+1); }
    g.strokeStyle=COL.amber; g.lineWidth=mini?2:3; G.glow(g,COL.amber,16,mini); g.beginPath();
    if(Math.abs(b)>0.05*Math.abs(a)&&Math.abs(b)>1e-6){ g.moveTo(px(-1.25),py(-(a*-1.25+c)/b)); g.lineTo(px(1.25),py(-(a*1.25+c)/b)); } else if(Math.abs(a)>1e-6){ const x=-c/a; g.moveTo(px(x),py(-1.25)); g.lineTo(px(x),py(1.25)); } g.stroke(); G.noglow(g);
    let ok=0; S.pts.forEach((p,i)=>{ const good=S.pred(p.x,p.y)===p.l; if(good) ok++; const col=p.l?COL.teal:COL.pink; G.glow(g,col,8,mini); G.circ(g,px(p.x),py(p.y),mini?3.4:5.4,p.l?col:G.rgba(col,.15),col,1.8); G.noglow(g);
      if(!good){ const k=(Math.sin(t*6)+1)/2; g.strokeStyle=G.rgba(COL.red,.4+.5*k); g.lineWidth=1.6; g.beginPath(); g.arc(px(p.x),py(p.y),(mini?6:9)+k*3,0,G.TAU); g.stroke(); } });
    if(S.focus>=0){ const p=S.pts[S.focus]; g.strokeStyle=COL.amber; g.lineWidth=2; g.beginPath(); g.arc(px(p.x),py(p.y),mini?8:13,0,G.TAU); g.stroke(); }
    if(S.probe){ const q=S.pred(S.probe.x,S.probe.y), X=px(S.probe.x), Y=py(S.probe.y); g.fillStyle=COL.amber; g.beginPath(); g.moveTo(X,Y-9); g.lineTo(X+9,Y); g.lineTo(X,Y+9); g.lineTo(X-9,Y); g.closePath(); g.fill(); G.text(g,'says '+(q?'9':'0'),X+13,Y,COL.amber,13,'left',600); }
    G.text(g,Math.round(ok/S.pts.length*100)+'% right'+(ok===S.pts.length?'  ✓':''),mini?8:12,h-(mini?8:11),ok===S.pts.length?COL.green:COL.dim,mini?10:12.5,'left',600);
    if(mini){ G.text(g,'9s vs 0s',w-8,h-8,COL.dim,10,'right'); return; }
    G.mono(g,'ŷ = step('+fmt(a)+'·x₁ + '+fmt(b)+'·x₂ + '+fmt(c)+')',w-12,h-11,COL.dim,11,'right');
    /* neuron on top */
    const n1={x:w*0.12,y:dh*0.3}, n2={x:w*0.12,y:dh*0.74}, sg={x:w*0.56,y:dh*0.52}, ou={x:w*0.88,y:dh*0.52};
    [[n1,a,'w₁'],[n2,b,'w₂']].forEach(([n,wt,nm],k)=>{ g.strokeStyle=G.rgba(wt>0?COL.teal:COL.pink,.35+Math.min(.5,Math.abs(wt)*0.12)); g.lineWidth=1+Math.min(4,Math.abs(wt)*0.8); g.beginPath(); g.moveTo(n.x,n.y); g.lineTo(sg.x,sg.y); g.stroke(); G.text(g,nm+' = '+fmt(wt),(n.x+sg.x)/2,(n.y+sg.y)/2+(k?14:-14),wt>0?COL.teal:COL.pink,11.5,'center',600);
      if(fp){ const v=k?fp.y:fp.x, ph=((t*0.8+k*0.3)%1); G.glow(g,COL.amber,10); G.circ(g,G.lerp(n.x,sg.x,ph),G.lerp(n.y,sg.y,ph),3.2,COL.amber); G.noglow(g); } });
    g.strokeStyle=G.rgba(COL.amber,.5); g.lineWidth=2; g.beginPath(); g.moveTo(sg.x,sg.y); g.lineTo(ou.x,ou.y); g.stroke();
    [[n1,'x₁',fp?fmt(fp.x,1):''],[n2,'x₂',fp?fmt(fp.y,1):'']].forEach(([n,nm,v])=>{ G.circ(g,n.x,n.y,13,COL.panel,COL.blue,1.8); G.text(g,nm,n.x,n.y,COL.ink,11,'center',600); if(v) G.mono(g,v,n.x-17,n.y,COL.dim,10,'right'); });
    G.glow(g,COL.amber,12); G.circ(g,sg.x,sg.y,17,COL.panel,COL.amber,2); G.noglow(g); G.text(g,'Σ+b',sg.x,sg.y,COL.amber,12,'center',600); G.mono(g,'b = '+fmt(c),sg.x,sg.y-27,COL.dim,10.5,'center');
    const out=fp?S.pred(fp.x,fp.y):null; G.circ(g,ou.x,ou.y,16,out==null?COL.panel:out?G.rgba(COL.teal,.8):G.rgba(COL.pink,.8),COL.ink,1.6); G.text(g,out==null?'?':(out?'9':'0'),ou.x,ou.y,out==null?COL.dim:COL.bg,14,'center',700); G.text(g,'step',ou.x,ou.y+27,COL.dim,10,'center');
  },
  click:function(S,x,y,api){ const w=api.cv.w, h=api.cv.h, dh=h*0.27, ay=dh+8, ah=h-ay-30, sc=Math.min(w-16,ah)/2.5, cx=w/2, cy=ay+ah/2; if(y<dh) return; S.probe={x:(x-cx)/sc,y:(cy-y)/sc}; S.focus=-1; },
  controls:function(host,api){ const sl=['weight w₁','weight w₂','bias b'].map((n,i)=>NN.slider(host,{label:n,min:i<2?-6:-4,max:i<2?6:4,step:0.01,value:api.S.w[i],fmt:v=>fmt(v),on:v=>{ api.S.auto=false; api.S.w[i]=v; api.S.d[i]=v; }}));
    const b=NN.row(host); const ab=NN.btn(b,'Auto-learn',()=>{ api.S.auto=true; },true); NN.btn(b,'Scramble',()=>{ api.S.scramble(); }); NN.btn(b,'Use 4.07, −0.31, 2.00',()=>{ api.S.auto=false; api.S.w=[4.07,-0.31,2]; });
    api.sync=()=>sl.forEach((s,i)=>s.set(api.S.w[i])); }
});

/* [KB:SCENE neural-network] Neural network */
function makeNet(sizes,seed){ const r=NN.rng(seed), net=[]; for(let l=0;l<sizes.length-1;l++){ const W=[]; for(let o=0;o<sizes[l+1];o++){ const row=[]; for(let i=0;i<sizes[l];i++) row.push(NN.gauss(r)*1.2/Math.sqrt(sizes[l])); row.push(0); W.push(row); } net.push(W); } return net; }
function fwd(net,x){ const A=[x]; let a=x; for(let l=0;l<net.length;l++){ const last=l===net.length-1; a=net[l].map(row=>{ let s=row[row.length-1]; for(let i=0;i<a.length;i++) s+=row[i]*a[i]; return last?sig(s):Math.tanh(s); }); A.push(a); } return A; }
function trainStep(net,data,lr){ const Gd=net.map(W=>W.map(row=>row.map(()=>0))); for(const p of data){ const A=fwd(net,[p.x,p.y]); let d=[A[A.length-1][0]-p.l]; for(let l=net.length-1;l>=0;l--){ const a=A[l]; for(let o=0;o<net[l].length;o++){ for(let i=0;i<a.length;i++) Gd[l][o][i]+=d[o]*a[i]; Gd[l][o][a.length]+=d[o]; } if(l>0){ d=a.map((ai,i)=>{ let s=0; for(let o=0;o<net[l].length;o++) s+=net[l][o][i]*d[o]; return s*(1-ai*ai); }); } } } const n=data.length; net.forEach((W,l)=>W.forEach((row,o)=>{ for(let i=0;i<row.length;i++) row[i]-=lr*Gd[l][o][i]/n; })); }
M({id:'neural-network', name:'Neural network', short:'Network', cap:'Layers bend the cut into a ring', ratio:1.3, tr:0.9,
  icon:svg('<path d="M5 7l7-3M5 7l7 8M5 17l7-13M5 17l7 3M12 4l7 8M12 12l7 0M12 20l7-8" stroke-width="1"/><circle cx="5" cy="7" r="1.8" fill="currentColor"/><circle cx="5" cy="17" r="1.8" fill="currentColor"/><circle cx="12" cy="4" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="20" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/>'),
  say:'Stack neurons in layers and the cut can bend. Watch one learn to draw a ring around the teal points.',
  formula:'<i>ŷ</i> = <span class="k">σ</span>( <i>W</i><sub>3</sub> <span class="k">σ</span>( <i>W</i><sub>2</sub> <span class="k">σ</span>( <i>W</i><sub>1</sub> <i>x</i> ) ) )', formulaLabel:'y hat equals sigma of W3 sigma of W2 sigma of W1 x',
  tips:'<b>Try this.</b> The coloured map is what the network currently believes everywhere on the plane. The chart tracks the error (amber) falling while accuracy (teal) climbs. Set hidden neurons to 2 and it plateaus around 84%. Give it 8 and it solves the ring.',
  init:function(S,o){ const r=NN.rng(5); S.data=[]; while(S.data.length<(o.mini?90:140)){ const x=r()*2-1,y=r()*2-1,rad=Math.hypot(x,y); if(Math.abs(rad-0.62)<0.09||rad>1.05) continue; S.data.push({x:x,y:y,l:rad<0.62?1:0}); }
    S.H=6; S.lr=0.12; S.seed=1; S.mini=o.mini; S.init=function(){ S.net=makeNet([2,S.H,S.H,1],S.seed++); S.ep=0; S.loss=[]; S.acc=[]; S.accv=0; S.hold=0; S.a=0; }; S.init(); },
  step:function(S,dt){
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.init(); return; }
    S.a+=dt*100; let did=0; while(S.a>=1&&did<8){ trainStep(S.net,S.data,S.lr); S.ep++; S.a-=1; did++; }
    if(did&&S.ep%3===0){ let L=0,ok=0; S.data.forEach(p=>{ const q=fwd(S.net,[p.x,p.y])[3][0]; L+=-(p.l?Math.log(q+1e-9):Math.log(1-q+1e-9)); if((q>0.5?1:0)===p.l) ok++; }); S.loss.push(L/S.data.length); S.acc.push(ok/S.data.length); S.accv=ok/S.data.length; if(S.loss.length>120){ S.loss.shift(); S.acc.shift(); } if(S.accv>=0.995&&S.ep>500) S.hold=2.2; }
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const mh=mini?h-4:h*0.66, pad=mini?4:10, mw=w-2*pad, px=x=>pad+(x+1.15)/2.3*mw, py=y=>(mini?2:8)+(1.15-y)/2.3*(mh-(mini?2:8));
    const n=mini?18:30; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const x=-1.15+(i+.5)/n*2.3, y=1.15-(j+.5)/n*2.3, q=fwd(S.net,[x,y])[3][0]; g.fillStyle=q>0.5?G.rgba(COL.teal,.08+.30*(q-.5)*2):G.rgba(COL.pink,.06+.26*(.5-q)*2); g.fillRect(pad+i*mw/n,(mini?2:8)+j*(mh-(mini?2:8))/n,mw/n+1,(mh-(mini?2:8))/n+1); }
    S.data.forEach(p=>{ const col=p.l?COL.teal:COL.pink; G.glow(g,col,6,mini); G.circ(g,px(p.x),py(p.y),mini?2.6:4.2,col); }); G.noglow(g);
    G.glow(g,COL.teal,16,mini); G.text(g,Math.round(S.accv*100)+'%',w-(mini?8:16),mini?14:26,COL.teal,mini?15:26,'right',700); G.noglow(g);
    if(mini){ G.text(g,'learning: '+S.ep+' rounds',8,h-8,COL.dim,10,'left'); return; }
    G.text(g,'points right',w-16,44,COL.dim,10.5,'right');
    const cy=mh+22, ch=h-cy-30; const lmax=Math.max(0.2,...S.loss.slice(0,8),0.01);
    G.chart(g,40,cy,w-56,ch,[{v:S.loss.map(v=>v/Math.max(0.7,lmax)),col:COL.amber,dot:false},{v:S.acc,col:COL.teal,fill:true}],{ymin:0,ymax:1,xmin:0,xmax:Math.max(30,S.loss.length-1),ylab:v=>Math.round(v*100)+'%'});
    G.text(g,'● accuracy',w-16-70,cy-10,COL.teal,11,'right'); G.text(g,'● error',w-16,cy-10,COL.amber,11,'right');
    G.mono(g,'round '+S.ep+'   hidden neurons '+S.H,12,h-10,COL.dim,11);
  },
  controls:function(host,api){ NN.slider(host,{label:'hidden neurons',min:2,max:10,step:1,value:6,on:v=>{ api.S.H=v; api.S.init(); }}); NN.slider(host,{label:'learning rate',min:0.05,max:0.6,step:0.01,value:0.12,fmt:v=>fmt(v),on:v=>{ api.S.lr=v; }}); }
});

/* [KB:SCENE cnn] CNN */
const IM={Plus:['00011000','00011000','00011000','11111111','11111111','00011000','00011000','00011000'],Box:['00000000','01111110','01000010','01000010','01000010','01000010','01111110','00000000'],Slash:['11000000','01100000','00110000','00011000','00001100','00000110','00000011','00000001']};
const KS={'Vertical edges':[[-1,0,1],[-1,0,1],[-1,0,1]],'Horizontal edges':[[-1,-1,-1],[0,0,0],[1,1,1]],'Blur':[[1,1,1],[1,1,1],[1,1,1]].map(r=>r.map(v=>v/9)),'Sharpen':[[0,-1,0],[-1,5,-1],[0,-1,0]]};
M({id:'cnn', name:'Convolutional network', short:'CNN', cap:'A window finds edges', ratio:0.95, tr:0.82,
  icon:svg('<rect x="3" y="3" width="13" height="13"/><path d="M7.5 3v13M11.5 3v13M3 7.5h13M3 11.5h13" stroke-width="1"/><rect x="10" y="10" width="11" height="11" stroke-width="2"/>'),
  say:'A small window slides over the picture. Where the window matches a pattern, the output lights up.',
  formula:'(<i>I</i> ∗ <i>K</i>)(<i>i</i>, <i>j</i>) = <span class="k">Σ</span><sub><i>m</i></sub> <span class="k">Σ</span><sub><i>n</i></sub> <i>I</i>(<i>i</i>+<i>m</i>, <i>j</i>+<i>n</i>) <i>K</i>(<i>m</i>, <i>n</i>)', formulaLabel:'convolution of I and K at i j equals the double sum of I times K',
  tips:'<b>Try this.</b> Watch the amber window slide and fill the output map one cell at a time. Switch from vertical to horizontal edges and the map changes. Tap any cell to freeze on that window. A real CNN learns its own 3×3 numbers and stacks many layers: edges, then shapes, then whole objects.',
  init:function(S,o){ S.im='Plus'; S.kn='Vertical edges'; S.K=KS[S.kn].map(r=>r.slice()); S.c=20; S.auto=true; S.timer=0; S.hold=0; S.sel={i:3,j:2}; S.sx=2; S.sy=3; S.mini=o.mini; S.hl=0;
    S.conv=function(){ const I=IM[S.im].map(s=>s.split('').map(Number)), O=[]; for(let i=0;i<6;i++){ O.push([]); for(let j=0;j<6;j++){ let s=0; for(let m=0;m<3;m++) for(let n=0;n<3;n++) s+=I[i+m][j+n]*S.K[m][n]; O[i].push(s); } } S.I=I; S.O=O; }; S.conv(); },
  after:function(api){ api.S.c=0; api.S.sel={i:0,j:0}; api.S.sx=0; api.S.sy=0; },
  step:function(S,dt){ S.sx=G.smooth(S.sx,S.sel.j,14,dt); S.sy=G.smooth(S.sy,S.sel.i,14,dt); if(!S.auto) return;
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0){ S.c=0; S.sel={i:0,j:0}; } return; }
    S.timer+=dt; if(S.timer>(S.mini?0.16:0.3)){ S.timer=0; S.c++; if(S.c>=36){ S.c=36; S.hold=1.6; return; } S.sel={i:Math.floor(S.c/6),j:S.c%6}; } },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const pad=mini?8:14, gap=mini?22:36, cell=Math.min((w-2*pad-gap)/14, mini?(h-30)/8:(h*0.56)/8), gy=mini?8:18, ix=pad+(w-2*pad-cell*14-gap)/2, ox=ix+cell*8+gap;
    G.text(g,'picture',ix+cell*4,gy-9,COL.dim,mini?9:11,'center'); G.text(g,'what it found',ox+cell*3,gy-9,COL.dim,mini?9:11,'center');
    S.I.forEach((row,i)=>row.forEach((v,j)=>{ g.fillStyle=v?COL.ink:COL.soft; G.rr(g,ix+j*cell+1,gy+i*cell+1,cell-2,cell-2,2.5); g.fill(); }));
    const vis=S.auto?S.c:36; let mx=1; S.O.forEach(r=>r.forEach(v=>{ mx=Math.max(mx,Math.abs(v)); }));
    S.O.forEach((row,i)=>row.forEach((v,j)=>{ const idx=i*6+j, shown=S.auto?idx<S.c||(S.hold>0&&idx<36)||idx===S.c-0&&false:true; const x=ox+j*cell, y=gy+(i+1)*cell; g.fillStyle=COL.soft; G.rr(g,x+1,y+1,cell-2,cell-2,2.5); g.fill();
      if(idx<vis||!S.auto){ const col=v>0?COL.amber:COL.blue, al=Math.min(1,Math.abs(v)/mx); if(al>0.02){ g.fillStyle=G.rgba(col,.15+.85*al); if(al>0.6) G.glow(g,col,8,mini); G.rr(g,x+1,y+1,cell-2,cell-2,2.5); g.fill(); G.noglow(g); } } }));
    const wx=ix+S.sx*cell, wy=gy+S.sy*cell; g.strokeStyle=COL.amber; g.lineWidth=mini?1.8:2.6; G.glow(g,COL.amber,14,mini); G.rr(g,wx,wy,cell*3,cell*3,4); g.stroke(); G.noglow(g);
    const ox2=ox+S.sel.j*cell, oy2=gy+(S.sel.i+1)*cell; g.strokeStyle=COL.ink; g.lineWidth=mini?1.4:2; G.rr(g,ox2+1,oy2+1,cell-2,cell-2,3); g.stroke();
    g.strokeStyle=G.rgba(COL.amber,.4); g.lineWidth=1; g.setLineDash([3,4]); g.beginPath(); g.moveTo(wx+cell*3,wy+cell*1.5); g.lineTo(ox2,oy2+cell/2); g.stroke(); g.setLineDash([]);
    if(mini){ G.text(g,'edges → shapes → objects',w/2,h-7,COL.dim,10,'center'); return; }
    const ky=gy+cell*8+22, kc=Math.min(cell*1.05,34), kx=w/2-kc*1.5-70; G.text(g,'filter',kx+kc*1.5,ky-10,COL.dim,11,'center');
    for(let m=0;m<3;m++) for(let n=0;n<3;n++){ const v=S.K[m][n]; g.fillStyle=COL.soft; g.strokeStyle=G.rgba(v>0?COL.amber:v<0?COL.blue:COL.faint,.8); g.lineWidth=1.3; G.rr(g,kx+n*kc,ky+m*kc,kc-3,kc-3,4); g.fill(); g.stroke(); G.mono(g,Math.abs(v)<1&&v!==0?v.toFixed(1).replace('0.','.'):String(Math.round(v*10)/10),kx+n*kc+(kc-3)/2,ky+m*kc+(kc-3)/2,COL.ink,11,'center'); }
    G.text(g,'window at row '+(S.sel.i+1)+', col '+(S.sel.j+1),w/2+60,ky+kc*0.5,COL.dim,12,'left'); G.text(g,'sum of 9 products',w/2+60,ky+kc*1.15,COL.dim,12,'left'); G.glow(g,S.O[S.sel.i][S.sel.j]>0?COL.amber:COL.blue,12); G.text(g,'= '+fmt(S.O[S.sel.i][S.sel.j],1),w/2+60,ky+kc*2.0,S.O[S.sel.i][S.sel.j]>0?COL.amber:COL.blue,22,'left',700); G.noglow(g);
  },
  click:function(S,x,y,api){ const w=api.cv.w, h=api.cv.h, pad=14, gap=36, cell=Math.min((w-2*pad-gap)/14,(h*0.56)/8), gy=18, ix=pad+(w-2*pad-cell*14-gap)/2, ox=ix+cell*8+gap; let j,i; if(x>=ox){ j=Math.floor((x-ox)/cell); i=Math.floor((y-gy)/cell)-1; } else { j=Math.floor((x-ix)/cell)-1; i=Math.floor((y-gy)/cell)-1; } if(i<0||j<0||i>5||j>5) return; S.auto=false; S.sel={i:i,j:j}; },
  controls:function(host,api){ const S=api.S; NN.seg(host,Object.keys(IM),0,i=>{ S.im=Object.keys(IM)[i]; S.conv(); S.c=0; });
    const inputs=[]; NN.seg(host,Object.keys(KS),0,i=>{ S.kn=Object.keys(KS)[i]; S.K=KS[S.kn].map(r=>r.slice()); fill(); S.conv(); S.c=0; });
    const grid=H('div',{style:'display:grid;grid-template-columns:repeat(3,64px);gap:6px'}); host.append(H('div',{class:'btns'},grid));
    for(let m=0;m<3;m++) for(let n=0;n<3;n++){ const inp=H('input',{type:'number',step:'0.5',id:'kv'+m+n,'aria-label':'Filter row '+(m+1)+' column '+(n+1),class:'knum'}); inp.addEventListener('input',()=>{ S.K[m][n]=parseFloat(inp.value)||0; S.conv(); }); grid.append(inp); inputs.push(inp); }
    function fill(){ inputs.forEach((e,k)=>{ e.value=+S.K[Math.floor(k/3)][k%3].toFixed(2); }); } fill();
    const b=NN.row(host); NN.btn(b,'Slide automatically',()=>{ S.auto=true; S.c=0; S.hold=0; },true); }
});

/* [KB:SCENE gan] GAN */
M({id:'gan', name:'Generative adversarial network', short:'GAN', cap:'A forger and a judge', ratio:1.12, tr:0.82,
  icon:svg('<circle cx="6" cy="12" r="3.5"/><circle cx="18" cy="12" r="3.5"/><path d="M10 10.5h4M14 13.5h-4"/>'),
  say:'A forger and a judge train against each other. Every verdict the judge gives teaches the forger.',
  formula:'min<sub><i>G</i></sub> max<sub><i>D</i></sub> &nbsp;<i>E</i>[ log <i>D</i>(<i>x</i>) ] + <i>E</i>[ log( 1 − <i>D</i>(<i>G</i>(<i>z</i>)) ) ]', formulaLabel:'min over G, max over D of expected log D of x plus expected log of one minus D of G of z',
  tips:'<b>Watch the curves.</b> White is the real data, pink is what the forger makes, and the teal line is the judge’s score for each value. Falling dots are fresh samples. The forger starts far away, chases the real numbers, and the lower chart shows its average closing in on 4.',
  init:function(S,o){ S.r=NN.rng(3); S.zs=[]; for(let i=0;i<200;i++) S.zs.push(NN.gauss(S.r)); S.mini=o.mini; S.reset=function(){ S.m=0; S.s=1; S.w=0; S.c=0; S.n=0; S.hist=[]; S.hold=0; S.drops=[]; S.acc=0; S.sp=0; S.called=0.5; }; S.reset();
    S.tick=function(){ const r=S.r, B=48; let gw=0,gc=0,gm=0,gs=0; for(let i=0;i<B;i++){ const xr=4+NN.gauss(r), xf=S.m+S.s*NN.gauss(r), dr=sig(S.w*xr+S.c), df=sig(S.w*xf+S.c); gw+=-(1-dr)*xr+df*xf; gc+=-(1-dr)+df; } const dk=0.05*(S.s2||1); S.w-=dk*gw/B; S.c-=dk*gc/B; for(let i=0;i<B;i++){ const z=NN.gauss(r), xf=S.m+S.s*z, df=sig(S.w*xf+S.c); gm+=-(1-df)*S.w; gs+=-(1-df)*S.w*z; } S.m-=0.12*gm/B; S.s-=0.05*gs/B; S.s=Math.max(0.2,S.s); S.n++; }; },
  step:function(S,dt,t){
    if(S.hold>0){ S.hold-=dt; if(S.hold<=0) S.reset(); return; }
    S.acc+=dt*(S.mini?240:130); let k=0; while(S.acc>=1&&k<10){ S.tick(); S.acc-=1; k++; }
    S.hc=(S.hc||0)+k; if(S.hc>=6){ S.hc=0; S.hist.push(S.m); if(S.hist.length>200) S.hist.shift(); let a=0; S.zs.forEach(z=>{ a+=sig(S.w*(S.m+S.s*z)+S.c); }); S.called=a/S.zs.length; }
    if(S.n>1900) S.hold=2.0;
    S.sp+=dt; if(S.sp>0.09){ S.sp=0; const real=Math.random()<0.5, x=real?4+NN.gauss(S.r):S.m+S.s*NN.gauss(S.r); S.drops.push({x:x,t:0,real:real}); if(S.drops.length>40) S.drops.shift(); }
    S.drops.forEach(d=>{ d.t+=dt/0.7; }); S.drops=S.drops.filter(d=>d.t<1.15);
  },
  draw:function(g,w,h,S,t,mini){
    G.stage(g,w,h,mini); const ph=mini?h-22:h*0.6, base=ph-(mini?4:16), top=mini?8:20, X0=-3,X1=9, px=x=>(x-X0)/(X1-X0)*w, pdf=(x,mu,sd)=>Math.exp(-0.5*((x-mu)/sd)**2)/(sd*2.5066), H1=base-top;
    const curve=(fn,col,lw,fillc)=>{ g.beginPath(); for(let i=0;i<=100;i++){ const x=X0+(X1-X0)*i/100, y=base-fn(x)*H1; if(i) g.lineTo(px(x),y); else g.moveTo(px(x),y); } g.strokeStyle=col; g.lineWidth=lw; G.glow(g,col,12,mini); g.stroke(); G.noglow(g); if(fillc){ g.lineTo(px(X1),base); g.lineTo(px(X0),base); g.closePath(); g.fillStyle=fillc; g.fill(); } };
    g.strokeStyle=COL.soft; g.lineWidth=1; if(!mini) for(let x=-2;x<=8;x+=2){ g.beginPath(); g.moveTo(px(x),top); g.lineTo(px(x),base); g.stroke(); G.mono(g,String(x),px(x),base+9,COL.faint,9.5,'center'); }
    curve(x=>pdf(x,4,1)*0.92,COL.ink,2.4,G.rgba(COL.ink,.08)); curve(x=>pdf(x,S.m,S.s)*0.92*Math.min(1,1/S.s),COL.pink,2.4,G.rgba(COL.pink,.14)); curve(x=>sig(S.w*x+S.c)*0.95,COL.teal,2,null);
    S.drops.forEach(d=>{ const y=G.lerp(top-6,base-4,G.easeOut(clamp(d.t,0,1))), al=d.t>1?1-(d.t-1)/0.15:1; G.glow(g,d.real?COL.ink:COL.pink,8,mini); G.circ(g,px(d.x),y,mini?2:3,G.rgba(d.real?COL.ink:COL.pink,al)); G.noglow(g); });
    G.text(g,'real',px(4),top+2,COL.ink,mini?10:12,'center',600); G.text(g,'forger',px(clamp(S.m,-2.4,8.4)),top+(mini?14:18),COL.pink,mini?10:12,'center',600);
    G.text(g,'judge: '+Math.round(S.called*100)+'% of fakes look real',mini?w/2:w-12,mini?h-8:ph+6,COL.teal,mini?10:12,mini?'center':'right',600);
    if(mini) return;
    const cy=ph+16, ch=h-cy-30; G.text(g,'forger’s average vs the real average',12,cy-4,COL.dim,11,'left');
    const real=S.hist.map(()=>4); G.chart(g,40,cy+8,w-56,ch-8,[{v:real,col:COL.ink,dash:[5,4],dot:false,lw:1.6},{v:S.hist,col:COL.pink,fill:true}],{ymin:-1,ymax:6,xmin:0,xmax:Math.max(40,S.hist.length-1),ylab:v=>fmt(v,0)});
    G.mono(g,'forger: mean '+fmt(S.m)+'  spread '+fmt(S.s),12,h-10,COL.dim,11); G.mono(g,'real: mean 4.00',w-12,h-10,COL.dim,11,'right');
  },
  controls:function(host,api){ NN.slider(host,{label:'judge learns faster',min:1,max:3,step:1,value:1,fmt:v=>v+'×',on:v=>{ api.S.s2=v; }}); }
});
})();
