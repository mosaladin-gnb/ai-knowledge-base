(function(){
'use strict';
const NN=window.NN, G=NN.G, COL=NN.COL, fmt=NN.fmt, clamp=G.clamp;
const C=[]; NN.chapters=C;
function add(act,d){ d.act=act; d.n=C.length+1; d.notes=d.notes||{}; const ini=d.init; d.init=function(S,o){ S.mini=!!(o&&o.mini); ini(S,o); }; C.push(d); }
const gauss=NN.gauss;
function rr(g,x,y,w,h,r,fill,stroke,lw){ G.rr(g,x,y,w,h,r); if(fill){ g.fillStyle=fill; g.fill(); } if(stroke){ g.strokeStyle=stroke; g.lineWidth=lw||1; g.stroke(); } }
function axis(g,x0,x1,y,col){ G.line(g,x0,y,x1,y,col||COL.mute,1); }

/* [KB:DATA acts] The four parts: name and one-line summary */
NN.ACTS=[
 {name:'Data', say:'What data is, where it comes from, and how a small sample can speak for a big world.'},
 {name:'Describing data', say:'Summarise, picture and clean data before trusting any model with it.'},
 {name:'Chance', say:'The language of uncertainty: probability, conditions, averages and the shapes randomness takes.'},
 {name:'From data to decisions', say:'Estimate, test and model, then hand the baton to machine learning.'}];

/* =============== PART 1 · DATA =============== */

/* [KB:SCENE data-types] Data types */
const COLS=[{h:'Height',v:['172.4','158.0','181.2','166.9','175.5'],t:[0,0],use:'average it, measure gaps'},
 {h:'Pets',v:['0','2','1','3','0'],t:[0,1],use:'count it; no half pets'},
 {h:'City',v:['Lisbon','Oslo','Lima','Oslo','Pune'],t:[1,2],use:'group and count it; no order'},
 {h:'Rating',v:['★★','★★★★','★','★★★','★★★★★'],t:[1,3],use:'rank it; gaps are not equal'},
 {h:'Review',v:['Great','Too slow','OK','Loved it','Meh'],t:[2,4],use:'turn it into numbers first'}];
const BR=['Numerical','Categorical','Unstructured'], LF=['Continuous','Discrete','Nominal','Ordinal','Text, images, audio'];
add(0,{id:'data-types', name:'Kinds of data', short:'Data types', cap:'Numbers, labels and the rest', ratio:0.8, tr:0.86,
 say:'Every column in a dataset has a type, and the type decides what you are allowed to do with it. You can average heights, but not cities.',
 formula:'data = { <span class="k">numerical</span> (continuous, discrete), <span class="k">categorical</span> (nominal, ordinal), unstructured }', formulaLabel:'data splits into numerical, categorical and unstructured',
 tips:'<b>Watch the red frame.</b> It moves across the table one column at a time, and the tree underneath lights up that column’s type. The line at the bottom says what you can sensibly do with it.',
 init:function(S){ S.c=0; S.x=0; S.tm=0; },
 step:function(S,dt){ S.tm+=dt; if(S.tm>2.4){ S.tm=0; S.c=(S.c+1)%COLS.length; } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?8:14, tw=w-2*pad, cw=tw/5, rh=mini?(h-34)/4:20, ty=mini?8:16, rows=mini?3:5;
  S.x=G.smooth(S.x,S.c,9,1/60);
  COLS.forEach((c,i)=>{ const x=pad+i*cw; G.text(g,c.h,x+cw/2,ty+rh/2,COL.ink,mini?8.5:11.5,'center',600);
    for(let r=0;r<rows;r++) G.text(g,c.v[r],x+cw/2,ty+rh*(r+1.5),i===S.c?COL.ink:COL.mute,mini?8:11,'center'); });
  g.strokeStyle=COL.line; g.lineWidth=1; g.beginPath(); g.moveTo(pad,ty+rh+.5); g.lineTo(w-pad,ty+rh+.5); g.stroke();
  rr(g,pad+S.x*cw+2,ty-2,cw-4,rh*(rows+1)+4,4,G.rgba(COL.acc,.06),COL.acc,2);
  if(mini){ const c=COLS[S.c]; G.text(g,BR[c.t[0]]+' · '+LF[c.t[1]],w/2,h-12,COL.acc,10,'center',600); return; }
  const c=COLS[S.c], y0=ty+rh*(rows+1)+34, y1=y0+52, y2=y1+56, root={x:w/2,y:y0};
  const bx=[w*0.2,w*0.5,w*0.8], lx=[w*0.1,w*0.3,w*0.4,w*0.6,w*0.8], lb=[0,0,1,1,2];
  BR.forEach((b,i)=>{ const on=c.t[0]===i; G.line(g,root.x,root.y+10,bx[i],y1-10,on?COL.acc:COL.line,on?2:1); });
  LF.forEach((l,i)=>{ const on=c.t[1]===i; G.line(g,bx[lb[i]],y1+10,lx[i],y2-10,on?COL.acc:COL.line,on?2:1); });
  const node=(x,y,s,on)=>{ g.font='600 11px Inter,sans-serif'; const tw2=g.measureText(s).width+16; rr(g,x-tw2/2,y-10,tw2,20,10,on?COL.ink:COL.panel,COL.ink,1); G.text(g,s,x,y+.5,on?COL.bg:COL.ink,11,'center',600); };
  node(root.x,root.y,'Data',true); BR.forEach((b,i)=>node(bx[i],y1,b,c.t[0]===i)); LF.forEach((l,i)=>node(lx[i],y2+(i%2?14:0),l.length>12?'Text, images':l,c.t[1]===i));
  G.text(g,c.h+': '+c.use,w/2,h-16,COL.acc,12.5,'center',600);
 },
 notes:{idea:['Numerical data is measured or counted: height is continuous, number of pets is discrete.','Categorical data names a group: cities have no order (nominal), star ratings do (ordinal).','Text, images and audio are unstructured. They must be turned into numbers before a model can use them.'],
  deep:['Some statisticians also split numbers into interval scales (no true zero, such as °C) and ratio scales (true zero, such as kg).','Ordinal codes like 1–5 stars look numeric, but the gap from 1 to 2 need not equal the gap from 4 to 5. Averaging them is a judgement call.','Machine learning turns categories into numbers with one-hot vectors or learned embeddings, which you meet in Act 5.'],
  story:'Psychologist Stanley Smith Stevens proposed the nominal, ordinal, interval and ratio "levels of measurement" in 1946. He wanted to settle arguments about which statistics were allowed on which kinds of numbers.',
  before:'Nothing. This is the first step.', after:'Collecting data well, then sampling it.',
  brief:'Not an equation, but a sorting rule: the type of a column decides which summaries and models make sense.',
  v:[['numerical','measured or counted values','the Height and Pets columns'],['categorical','labels for groups','City and Rating'],['ordinal','categories with an order','the star ratings'],['unstructured','free text, pictures, sound','the Review column']]}
});

/* [KB:SCENE collecting] Measurement and collection */
const PRE=[[0,0.06,'accurate and precise'],[0.32,0.06,'biased but precise'],[0,0.22,'accurate but noisy'],[0.3,0.22,'biased and noisy']];
add(0,{id:'collecting', name:'Collecting data', short:'Collecting', cap:'Bias and noise in every measurement', ratio:1.0, tr:0.86,
 say:'Data is never the truth itself. Every survey, sensor or log adds some noise, and sometimes a steady bias that pushes every reading the same wrong way.',
 formula:'measured = <span class="k">true value</span> + bias + noise', formulaLabel:'measured equals true value plus bias plus noise',
 tips:'<b>Watch the darts.</b> Each dot is one measurement of the same true value, the centre. The red cross is their average. Noise spreads the dots; bias moves the whole cloud. Taking more measurements shrinks noise, but never removes bias.',
 init:function(S){ S.p=0; S.d=[]; S.tm=0; S.lock=false; S.b=0; S.n=0.06; S.r=NN.rng(5); },
 step:function(S,dt){ S.tm+=dt; if(!S.lock){ S.b=PRE[S.p][0]; S.n=PRE[S.p][1]; } if(S.tm>0.22){ S.tm=0; if(S.d.length<16) S.d.push({x:S.b*0.7+S.n*gauss(S.r),y:-S.b*0.7+S.n*gauss(S.r)}); else if(!S.lock){ S.p=(S.p+1)%4; S.d=[]; } else S.d.shift(); } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const cx=w/2, cy=(h-(mini?16:40))/2+(mini?2:6), R=Math.min(w,h-(mini?20:50))*0.42;
  [1,0.75,0.5,0.25].forEach((k,i)=>G.circ(g,cx,cy,R*k,i%2?COL.bg:COL.panel,COL.line,1));
  G.cross(g,cx,cy,8,COL.ink,1.6);
  S.d.forEach(p=>G.circ(g,cx+p.x*R,cy+p.y*R,mini?2.6:4,COL.ink));
  if(S.d.length){ const mx=S.d.reduce((a,p)=>a+p.x,0)/S.d.length, my=S.d.reduce((a,p)=>a+p.y,0)/S.d.length; G.cross(g,cx+mx*R,cy+my*R,mini?6:10,COL.acc,2.4); }
  const lab=S.lock?'your instrument':PRE[S.p][2];
  G.text(g,lab,w/2,h-(mini?8:22),COL.acc,mini?10:13,'center',600);
  if(!mini) G.mono(g,'bias '+fmt(S.b)+'   noise '+fmt(S.n)+'   readings '+S.d.length,w/2,h-7,COL.mute,10.5,'center');
 },
 controls:function(host,api){ NN.slider(host,{label:'bias',min:0,max:0.5,step:0.01,value:0,fmt:v=>fmt(v),on:v=>{ api.S.lock=true; api.S.b=v; }}); NN.slider(host,{label:'noise',min:0.02,max:0.4,step:0.01,value:0.06,fmt:v=>fmt(v),on:v=>{ api.S.lock=true; api.S.n=v; }}); NN.btn(NN.row(host),'Cycle the four cases',()=>{ api.S.lock=false; api.S.d=[]; }); },
 notes:{idea:['Data comes from instruments, surveys, logs, sensors or experiments. Each has flaws.','Noise is random scatter: readings land a little high, a little low.','Bias is a steady push in one direction. It hides, because the readings still look consistent.'],
  deep:['Averaging n readings shrinks noise by a factor of √n, but bias stays exactly the same.','Survey bias comes from wording, from who chooses to answer, and from people telling you what they think you want to hear.','An experiment (you assign the treatment) can show cause; an observational study (you only watch) usually cannot.'],
  story:'In the 1700s astronomers noticed different observers timed the same star crossing differently, each with a personal habit. Studying this "personal equation" led to the theory of measurement error that Gauss and Laplace built on.',
  before:'Knowing what type each column is.', after:'Choosing which people or things to measure: sampling.',
  brief:'Any reading is the true value plus a systematic error plus a random one.',
  v:[['true value','what you want to know','the centre of the target'],['bias','steady error, same direction','how far the red cross sits from the centre'],['noise','random error, changes each time','how spread out the dots are'],['measured','what you actually record','each dot']]}
});

/* [KB:SCENE sampling] Sampling */
const PC=24, PR=12;
add(0,{id:'sampling', name:'Sampling', short:'Sampling', cap:'A few that speak for many', ratio:1.12, tr:0.86,
 say:'You can rarely measure everyone, so you measure a sample. How you pick it matters more than how big it is.',
 formula:'<i>x̄</i> = <span class="k">1/n Σ</span> <i>x</i><sub><i>i</i></sub> &nbsp; ≈ &nbsp; μ', formulaLabel:'the sample mean is an estimate of the population mean',
 tips:'<b>Compare the methods.</b> The grid is the whole population, darker means a higher value. Red rings show who got picked. Every sample’s average drops into the strip below. Random and stratified land around the true average (dashed line). Convenience, which only asks the people nearest the top, misses it every time.',
 init:function(S){ const r=NN.rng(9); S.pop=[]; for(let y=0;y<PR;y++) for(let x=0;x<PC;x++){ const band=y<4?0.25:y<8?0.5:0.78; S.pop.push(clamp(band+0.12*gauss(r),0,1)); } S.mu=S.pop.reduce((a,b)=>a+b,0)/S.pop.length; S.m=0; S.lock=false; S.n=24; S.pick=[]; S.k=0; S.tm=0; S.means=[[],[],[]]; S.r=NN.rng(3); S.round=0; S.draw=function(){ const r=S.r, idx=[]; if(S.m===0){ while(idx.length<S.n){ const i=Math.floor(r()*S.pop.length); if(idx.indexOf(i)<0) idx.push(i); } } else if(S.m===1){ for(let b=0;b<3;b++){ const per=Math.round(S.n/3); let c=0; while(c<per){ const i=(b*4+Math.floor(r()*4))*PC+Math.floor(r()*PC); if(idx.indexOf(i)<0){ idx.push(i); c++; } } } } else { while(idx.length<S.n){ const i=Math.floor(r()*PC*3); if(idx.indexOf(i)<0) idx.push(i); } } return idx; }; S.pick=S.draw(); },
 step:function(S,dt){ S.tm+=dt; if(S.k<S.pick.length){ if(S.tm>0.035){ S.tm=0; S.k++; } } else if(S.tm>0.7){ const m=S.pick.reduce((a,i)=>a+S.pop[i],0)/S.pick.length; S.means[S.m].push(m); if(S.means[S.m].length>40) S.means[S.m].shift(); S.round++; if(!S.lock&&S.round%5===0) S.m=(S.m+1)%3; S.pick=S.draw(); S.k=0; S.tm=0; } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?8:14, cs=Math.min((w-2*pad)/PC,(h*(mini?0.62:0.52))/PR), ox=(w-cs*PC)/2, oy=mini?8:24;
  if(!mini) G.text(g,['Simple random sample','Stratified sample (some from each band)','Convenience sample (whoever is nearest)'][S.m],w/2,12,COL.acc,12,'center',600);
  S.pop.forEach((v,i)=>{ const x=ox+(i%PC)*cs, y=oy+Math.floor(i/PC)*cs; g.fillStyle=G.rgba(COL.ink,0.12+0.75*v); G.rr(g,x+1,y+1,cs-2,cs-2,1.5); g.fill(); });
  for(let j=0;j<S.k;j++){ const i=S.pick[j], x=ox+(i%PC)*cs+cs/2, y=oy+Math.floor(i/PC)*cs+cs/2; G.circ(g,x,y,cs*0.55,null,COL.acc,mini?1.2:1.8); }
  const sy=oy+cs*PR+(mini?10:34), sh=h-sy-(mini?10:26), sx0=pad+(mini?0:20), sx1=w-pad, px=v=>sx0+(v-0.2)/0.7*(sx1-sx0);
  axis(g,sx0,sx1,sy+sh,COL.line);
  if(!mini) [0.3,0.5,0.7].forEach(v=>G.mono(g,v.toFixed(1),px(v),sy+sh+10,COL.mute,9.5,'center'));
  g.setLineDash([4,4]); G.line(g,px(S.mu),sy,px(S.mu),sy+sh,COL.ink,1.2); g.setLineDash([]);
  const rowH=sh/3; ['random','stratified','convenience'].forEach((nm,m)=>{ const yy=sy+rowH*(m+0.5); if(!mini) G.mono(g,nm,sx0,yy-rowH*0.32,m===S.m?COL.acc:COL.mute,9.5,'left'); S.means[m].forEach((v,i)=>G.circ(g,px(v),yy+((i*7)%5-2)*(mini?0.8:1.6),mini?1.8:2.8,m===S.m&&i===S.means[m].length-1?COL.acc:G.rgba(COL.ink,.55))); });
  if(!mini) G.text(g,'each dot: one sample’s average   dashed: true average',w/2,h-8,COL.mute,10.5,'center');
 },
 controls:function(host,api){ api.seg=NN.seg(host,['Random','Stratified','Convenience'],0,i=>{ api.S.m=i; api.S.lock=true; api.S.pick=api.S.draw(); api.S.k=0; }); NN.slider(host,{label:'sample size',min:6,max:60,step:3,value:24,on:v=>{ api.S.n=v; api.S.means=[[],[],[]]; }}); },
 notes:{idea:['The population is everyone you care about. The sample is the few you actually measure.','In a random sample everyone has the same chance of being picked, so the sample tends to resemble the population.','A convenient sample (online polls, friends, nearby customers) can be huge and still wrong.'],
  deep:['Stratified sampling picks from each subgroup on purpose. It reduces the spread of estimates when subgroups differ.','Cluster sampling picks whole groups, such as schools, to save cost, at the price of more spread.','Sampling error shrinks with size roughly as 1/√n. Bias from a bad method does not shrink at all.'],
  story:'In 1936 the Literary Digest mailed 10 million ballots and predicted a landslide loss for Franklin Roosevelt. Its lists came from car and phone owners, wealthier than average. George Gallup predicted Roosevelt’s win with a far smaller but better-chosen sample, and modern polling was born.',
  before:'Knowing that every measurement has bias and noise.', after:'Summarising the sample you collected.',
  brief:'The sample average estimates the population average. It is only trustworthy when the sample is chosen fairly.',
  v:[['xᵢ','one sampled value','each red-ringed square'],['n','sample size','the slider'],['x̄','sample average','each dot in the strip'],['μ','true population average','the dashed line']]}
});

/* =============== PART 2 · DESCRIBING DATA =============== */

/* [KB:SCENE center-spread] Center and spread */
add(1,{id:'center-spread', name:'Centre and spread', short:'Centre and spread', cap:'Mean, median and standard deviation', ratio:0.82, tr:0.8,
 say:'Two numbers summarise a pile of values: where it sits and how wide it spreads. Which "centre" you choose changes the story when there are outliers.',
 formula:'<i>x̄</i> = Σ <i>x</i><sub><i>i</i></sub> / <i>n</i> &nbsp;&nbsp; <i>s</i> = √( Σ (<i>x</i><sub><i>i</i></sub> − <i>x̄</i>)² / (<i>n</i> − 1) )', formulaLabel:'mean equals the sum over n; standard deviation is the root of the average squared distance from the mean',
 tips:'<b>Watch the last dot.</b> One value drifts far to the right, like a billionaire walking into a café. The red mean chases it, and the shaded band (one standard deviation either side) stretches. The black median hardly moves.',
 init:function(S){ const r=NN.rng(12); S.v=[]; for(let i=0;i<14;i++) S.v.push(40+9*gauss(r)); S.v.sort((a,b)=>a-b); S.o=58; S.lock=false; },
 step:function(S,dt,t){ if(!S.lock) S.o=58+40*(0.5-0.5*Math.cos(t*0.6)); },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const all=S.v.concat([S.o]), n=all.length, mean=all.reduce((a,b)=>a+b,0)/n, sd=Math.sqrt(all.reduce((a,b)=>a+(b-mean)**2,0)/(n-1)), so=all.slice().sort((a,b)=>a-b), med=so[(n-1)/2];
  const pad=mini?10:20, X0=15,X1=105, px=v=>pad+(v-X0)/(X1-X0)*(w-2*pad), ay=h*(mini?0.6:0.56);
  g.fillStyle=G.rgba(COL.acc,.09); g.fillRect(px(mean-sd),ay-h*0.32,px(mean+sd)-px(mean-sd),h*0.32);
  axis(g,pad,w-pad,ay,COL.mute); if(!mini) for(let v=20;v<=100;v+=20) G.mono(g,String(v),px(v),ay+12,COL.mute,9.5,'center');
  const stack={}; all.forEach((v,i)=>{ const b=Math.round(v/3); stack[b]=(stack[b]||0)+1; G.circ(g,px(v),ay-6-(stack[b]-1)*(mini?7:11),mini?3:5,i===n-1?COL.acc:COL.ink); });
  const tri=(x,y,col,up)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(x,y); g.lineTo(x-6,y+(up?10:-10)); g.lineTo(x+6,y+(up?10:-10)); g.closePath(); g.fill(); };
  tri(px(mean),ay+(mini?4:22),COL.acc,true); tri(px(med),ay+(mini?4:22),COL.ink,true);
  if(mini){ G.text(g,'mean moves, median stays',w/2,h-8,COL.mute,9.5,'center'); return; }
  G.text(g,'mean '+fmt(mean,1),px(mean),ay+44,COL.acc,12,'center',600); G.text(g,'median '+fmt(med,1),px(med),ay+60,COL.ink,12,'center',600);
  G.mono(g,'standard deviation '+fmt(sd,1)+'  (shaded: mean ± 1 sd)',w/2,h-10,COL.mute,10.5,'center');
 },
 controls:function(host,api){ NN.slider(host,{label:'last value',min:30,max:100,step:1,value:58,on:v=>{ api.S.lock=true; api.S.o=v; }}); NN.btn(NN.row(host),'Let it drift',()=>{ api.S.lock=false; }); },
 notes:{idea:['The mean adds everything up and divides by the count. One extreme value can drag it a long way.','The median is the middle value when sorted. It barely notices outliers.','Spread says how far values typically sit from the centre. The standard deviation is the usual measure.'],
  deep:['Variance is the average squared distance from the mean; the standard deviation is its square root, back in the original units.','Dividing by n − 1 instead of n corrects a slight underestimate when you only have a sample (Bessel’s correction).','For skewed data such as incomes, report the median and the interquartile range (the middle 50%).'],
  story:'Karl Pearson coined "standard deviation" in 1893. The idea of the mean as the best summary of many noisy readings came earlier, from astronomers combining observations of the same star.',
  before:'A fairly collected sample.', after:'Seeing the whole shape with a histogram, not just two numbers.',
  brief:'The mean is the balance point; the standard deviation is the typical distance from it.',
  v:[['xᵢ','each value','each dot'],['x̄','the mean','the red triangle'],['s','standard deviation','half the width of the shaded band'],['n − 1','sample correction','why sample spread is divided by one less than the count']]}
});

/* [KB:SCENE distributions] Distributions and histograms */
const SH=['Symmetric','Right-skewed','Two peaks'];
function drawShape(r,m){ if(m===0) return 50+12*gauss(r); if(m===1){ const u=r(); return 20+Math.min(78,-Math.log(1-u)*14); } return r()<0.5?35+7*gauss(r):68+7*gauss(r); }
add(1,{id:'distributions', name:'Distributions and histograms', short:'Histograms', cap:'The shape of the data', ratio:0.9, tr:0.82,
 say:'A histogram sorts values into bins and stacks them up, so you see the whole shape at once: where values bunch, how they tail off, and whether there is more than one peak.',
 formula:'height of bin <i>k</i> = <span class="k">count</span>( <i>x</i><sub><i>i</i></sub> in bin <i>k</i> )', formulaLabel:'each bin height is the number of values that fall in it',
 tips:'<b>Watch it build.</b> Each red ball is one new value dropping into its bin. Switch shapes: symmetric data has mean and median together, skewed data has a long tail, and two peaks often mean two groups mixed together. Change the bin count: too few hides the shape, too many makes it noisy.',
 init:function(S){ S.m=0; S.k=16; S.vals=[]; S.ball=null; S.r=NN.rng(4); S.lock=false; },
 step:function(S,dt){ if(!S.ball){ S.ball={v:clamp(drawShape(S.r,S.m),0,99.9),p:0}; } S.ball.p+=dt*(S.mini?5:3.2); if(S.ball.p>=1){ S.vals.push(S.ball.v); S.ball=null; if(S.vals.length>=220){ S.vals=[]; if(!S.lock) S.m=(S.m+1)%3; } } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?8:18, base=h-(mini?14:40), top=mini?10:34, bw=(w-2*pad)/S.k, cnt=new Array(S.k).fill(0);
  S.vals.forEach(v=>cnt[Math.min(S.k-1,Math.floor(v/100*S.k))]++);
  const mx=Math.max(8,...cnt);
  cnt.forEach((c,i)=>{ const hh=(base-top)*c/mx; rr(g,pad+i*bw+1,base-hh,bw-2,hh,Math.min(3,bw/3),COL.ink); });
  axis(g,pad,w-pad,base,COL.mute);
  if(S.ball){ const b=Math.min(S.k-1,Math.floor(S.ball.v/100*S.k)), x=pad+(b+0.5)*bw, y=G.lerp(top-6,base-(base-top)*cnt[b]/mx-6,G.easeOut(S.ball.p)); G.circ(g,x,y,mini?3:5,COL.acc); }
  if(S.vals.length>5){ const mean=S.vals.reduce((a,b)=>a+b,0)/S.vals.length, so=S.vals.slice().sort((a,b)=>a-b), med=so[Math.floor(so.length/2)]; const X=v=>pad+v/100*(w-2*pad);
    G.line(g,X(mean),top-4,X(mean),base,COL.acc,1.6); if(!mini){ g.setLineDash([3,4]); G.line(g,X(med),top-4,X(med),base,COL.ink,1.2); g.setLineDash([]); G.text(g,'mean',X(mean)+4,top+2,COL.acc,10.5,'left',600); G.text(g,'median',X(med)-4,top+16,COL.ink,10.5,'right'); } }
  G.text(g,SH[S.m]+(mini?'':'   ·   '+S.vals.length+' values, '+S.k+' bins'),w/2,mini?h-5:h-14,COL.mute,mini?9.5:11.5,'center');
 },
 controls:function(host,api){ api.seg=NN.seg(host,SH,0,i=>{ api.S.m=i; api.S.lock=true; api.S.vals=[]; }); NN.slider(host,{label:'bins',min:4,max:40,step:1,value:16,on:v=>{ api.S.k=v; }}); },
 notes:{idea:['A histogram counts how many values fall into each range, or bin.','The shape tells a story: one hump, a long tail to one side, or two humps from two hidden groups.','For skewed data the mean is pulled toward the tail, away from the median.'],
  deep:['Divide each count by the total and the bin width and the bars become a density, an estimate of the probability distribution you meet in Part 3.','Kernel density estimates replace bars with a smooth curve.','Bin width is a real choice. Rules such as Sturges or Freedman–Diaconis suggest a starting point.'],
  story:'Karl Pearson introduced the word "histogram" in his 1891 lectures. Long before that, William Playfair had already invented bar charts and line charts in the 1780s to make economic data visible.',
  before:'Two-number summaries: centre and spread.', after:'Looking at two variables together.',
  brief:'Count the values in each bin and draw the counts as bars.',
  v:[['bin k','one range of values','one bar'],['xᵢ','one value','each falling red ball'],['count','how many land there','bar height'],['shape','the overall pattern','symmetric, skewed or two peaks']]}
});

/* [KB:SCENE correlation] Correlation */
add(1,{id:'correlation', name:'Relationships and correlation', short:'Correlation', cap:'Moving together, not causing', ratio:0.95, tr:0.84,
 say:'A scatter plot puts one variable across and one up. If the dots lean, the two move together. Correlation measures how tightly, from −1 to +1. It never says which causes which.',
 formula:'<i>r</i> = <span class="k">Σ</span>(<i>x</i><sub><i>i</i></sub>−<i>x̄</i>)(<i>y</i><sub><i>i</i></sub>−<i>ȳ</i>) / ( (<i>n</i>−1) <i>s</i><sub><i>x</i></sub> <i>s</i><sub><i>y</i></sub> )', formulaLabel:'r is the average product of standardised x and y',
 tips:'<b>Watch the cloud tilt.</b> The points slide between a strong positive link, none at all, and a strong negative one. The red line is the best straight fit. Even at r = 0.9, the chart cannot tell you whether x causes y, y causes x, or something else drives both.',
 init:function(S){ const r=NN.rng(6); S.a=[]; for(let i=0;i<60;i++) S.a.push([gauss(r),gauss(r)]); S.r=0.9; S.cur=0.9; S.lock=false; S.T=[0.9,0.4,0,-0.6,-0.95]; S.ti=0; S.tm=0; },
 step:function(S,dt){ if(!S.lock){ S.tm+=dt; if(S.tm>2.6){ S.tm=0; S.ti=(S.ti+1)%S.T.length; S.r=S.T[S.ti]; } } S.cur=G.smooth(S.cur,S.r,4,dt); },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?10:30, size=Math.min(w-2*pad,h-(mini?24:60)), ox=(w-size)/2, oy=mini?6:10, px=v=>ox+(v+3)/6*size, py=v=>oy+size-(v+3)/6*size, r=S.cur, k=Math.sqrt(Math.max(0,1-r*r));
  g.strokeStyle=COL.line; g.lineWidth=1; g.strokeRect(ox+.5,oy+.5,size,size);
  const pts=S.a.map(p=>[p[0], r*p[0]+k*p[1]]);
  const n=pts.length, mx=pts.reduce((a,p)=>a+p[0],0)/n, my=pts.reduce((a,p)=>a+p[1],0)/n; let sxy=0,sxx=0,syy=0; pts.forEach(p=>{ sxy+=(p[0]-mx)*(p[1]-my); sxx+=(p[0]-mx)**2; syy+=(p[1]-my)**2; }); const b=sxy/sxx, rr2=sxy/Math.sqrt(sxx*syy);
  G.line(g,px(-3),py(my+b*(-3-mx)),px(3),py(my+b*(3-mx)),COL.acc,mini?1.8:2.4);
  pts.forEach(p=>G.circ(g,px(clamp(p[0],-2.9,2.9)),py(clamp(p[1],-2.9,2.9)),mini?2.2:3.6,COL.ink));
  G.text(g,'r = '+fmt(rr2),w/2,h-(mini?8:30),COL.acc,mini?11:16,'center',600);
  if(!mini) G.text(g,rr2>0.6?'strong, positive':rr2>0.2?'weak, positive':rr2>-0.2?'no straight-line link':rr2>-0.6?'weak, negative':'strong, negative',w/2,h-10,COL.mute,11.5,'center');
 },
 controls:function(host,api){ NN.slider(host,{label:'target r',min:-0.99,max:0.99,step:0.01,value:0.9,fmt:v=>fmt(v),on:v=>{ api.S.lock=true; api.S.r=v; }}); NN.btn(NN.row(host),'Cycle automatically',()=>{ api.S.lock=false; }); },
 notes:{idea:['A scatter plot shows each pair of values as one dot.','Correlation r runs from −1 (perfectly opposite) through 0 (no straight-line link) to +1 (perfectly together).','Correlation is not causation: ice-cream sales and drownings rise together because both follow hot weather.'],
  deep:['r only captures straight-line links. A perfect U-shape can have r = 0.','A hidden third variable that drives both is called a confounder. Randomised experiments break its influence.','r² is the share of y’s spread a straight line through x explains.'],
  story:'Francis Galton noticed in the 1880s that tall parents have tall children, but less extreme ones, and called it regression toward the mean. Karl Pearson turned his idea into the correlation formula in 1896.',
  before:'Describing one variable at a time.', after:'Cleaning and preparing data for a model.',
  brief:'Multiply each point’s distance from the x average by its distance from the y average, and average the products after scaling by both spreads.',
  v:[['xᵢ, yᵢ','one pair of values','one dot'],['x̄, ȳ','the two averages','the centre of the cloud'],['sₓ, sᵧ','the two spreads','how wide and tall the cloud is'],['r','correlation','the red number; the red line’s tilt follows it']]}
});

/* [KB:SCENE preparing] Preparing data */
const RAW=[[34,52,4],[29,null,7],[41,61,2],[null,48,9],[37,999,5],[25,39,6],[45,70,3],[31,55,8]];
const PH=['Raw data as collected','Find the problems','Fill gaps with the median','Fix the impossible value','Scale every column to 0–1','Split into training and test'];
add(1,{id:'preparing', name:'Cleaning and preparing data', short:'Preparing', cap:'Most of the real work', ratio:0.95, tr:0.84,
 say:'Real data arrives with gaps, typos and impossible values. Cleaning it, putting columns on a common scale and setting some aside for testing usually takes more time than building the model.',
 formula:'<i>z</i> = ( <i>x</i> − min ) / ( max − min ) &nbsp; or &nbsp; <i>z</i> = ( <i>x</i> − <i>x̄</i> ) / <i>s</i>', formulaLabel:'min-max scaling or standardisation',
 tips:'<b>Follow the six steps.</b> Red cells are problems: a missing age, a missing income and an income of 999 that is clearly a typo. They get filled with the column median. Then each column is rescaled so big numbers do not drown small ones, and the last two rows are held back as a test set the model never sees while learning.',
 init:function(S){ S.ph=0; S.tm=0; S.lock=false; },
 step:function(S,dt){ if(S.lock) return; S.tm+=dt; if(S.tm>1.9){ S.tm=0; S.ph=(S.ph+1)%PH.length; } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?8:16, hdr=['Age','Income k','Visits'], cw=(w-2*pad)/3, ty=mini?6:30, rh=(h-ty-(mini?14:34))/(RAW.length+1);
  const med=[0,1,2].map(c=>{ const v=RAW.map(r=>r[c]).filter(x=>x!=null&&x<500).sort((a,b)=>a-b); return v[Math.floor(v.length/2)]; });
  const val=(r,c)=>{ let v=RAW[r][c]; if(S.ph>=2&&v==null) v=med[c]; if(S.ph>=3&&v>500) v=med[c]; return v; };
  const mm=[0,1,2].map(c=>{ const v=RAW.map((_,r)=>val(r,c)).filter(x=>x!=null&&x<500); return [Math.min(...v),Math.max(...v)]; });
  if(!mini) G.text(g,(S.ph+1)+'. '+PH[S.ph],w/2,13,COL.acc,12.5,'center',600);
  hdr.forEach((hh,c)=>G.text(g,hh,pad+cw*(c+0.5),ty+rh/2,COL.ink,mini?9:11.5,'center',600));
  RAW.forEach((row,r)=>{ const y=ty+rh*(r+1), test=S.ph>=5&&r>=RAW.length-2;
    if(test){ g.fillStyle=G.rgba(COL.ink,.07); g.fillRect(pad,y,w-2*pad,rh); }
    row.forEach((raw,c)=>{ const x=pad+cw*c, bad=raw==null||raw>500, v=val(r,c), fixed=bad&&v!=null&&v<500;
      if(S.ph>=1&&bad&&!(fixed&&S.ph>=3)){ rr(g,x+3,y+2,cw-6,rh-4,3,G.rgba(COL.acc,.12),COL.acc,1); }
      if(S.ph>=4&&v!=null&&v<500){ const z=(v-mm[c][0])/(mm[c][1]-mm[c][0]||1); rr(g,x+6,y+rh*0.62,(cw-12)*z,rh*0.18,2,COL.mute); G.mono(g,z.toFixed(2),x+cw/2,y+rh*0.38,COL.ink,mini?8:11,'center'); }
      else G.mono(g,v==null?'—':String(v),x+cw/2,y+rh/2,fixed&&S.ph>=2?COL.acc:COL.ink,mini?8:11.5,'center'); });
    if(test&&!mini) G.mono(g,'TEST',w-pad-2,y+rh/2,COL.acc,9,'right'); });
  if(!mini) G.mono(g,'medians: age '+med[0]+', income '+med[1]+', visits '+med[2],w/2,h-12,COL.mute,10.5,'center');
 },
 controls:function(host,api){ const s=NN.slider(host,{label:'step',min:1,max:6,step:1,value:1,on:v=>{ api.S.lock=true; api.S.ph=v-1; }}); NN.btn(NN.row(host),'Play the steps',()=>{ api.S.lock=false; }); },
 notes:{idea:['Look for missing values, duplicates and impossible values before anything else.','Fill or remove gaps on purpose, and write down what you did.','Put columns on comparable scales, and keep a test set apart to check the model honestly later.'],
  deep:['Filling gaps with the median is simple; better methods predict the missing value from the other columns.','Compute scaling numbers from the training rows only. Using the test rows leaks information and flatters the results.','Standardising (subtract the mean, divide by the standard deviation) gives each column average 0 and spread 1.'],
  story:'Surveys of data scientists keep finding that cleaning and organising data takes most of their time. The phrase "garbage in, garbage out" dates to the early days of computing in the 1950s and 1960s, and it still applies to every model in this knowledge base.',
  before:'Summaries and pictures that reveal what is wrong.', after:'Probability, the language for the noise that remains.',
  brief:'Two common ways to rescale a value: squeeze the range to 0–1, or measure it in standard deviations from the mean.',
  v:[['x','a raw value','each cell before step 5'],['min, max','the column’s range','used for the 0–1 bars'],['x̄, s','the column’s mean and spread','the standardising alternative'],['z','the rescaled value','numbers and bars in step 5']]}
});

/* =============== PART 3 · CHANCE =============== */

/* [KB:SCENE probability] Probability */
add(2,{id:'probability', name:'Probability', short:'Probability', cap:'Chance settles down in the long run', ratio:0.86, tr:0.82,
 say:'Probability is a number from 0 (never) to 1 (certain). One coin flip is unpredictable, but the share of heads over many flips settles near its probability.',
 formula:'<i>P</i>(<i>A</i>) ≈ <span class="k"><i>n</i><sub><i>A</i></sub> / <i>n</i></span> &nbsp; as <i>n</i> grows', formulaLabel:'the probability of A is approximately the share of trials where A happened, as the number of trials grows',
 tips:'<b>Watch three runs at once.</b> Each line is the running share of heads in its own sequence of flips. Early on they swing wildly. By a few hundred flips they hug the dashed line at the true probability. That settling is the law of large numbers. Change the coin’s bias and watch them settle somewhere new.',
 init:function(S){ S.p=0.5; S.runs=[[],[],[]]; S.h=[0,0,0]; S.n=0; S.r=NN.rng(8); S.acc=0; S.last=[0,0,0]; },
 step:function(S,dt){ S.acc+=dt*(S.mini?90:45); while(S.acc>=1){ S.acc-=1; if(S.n>=300){ S.runs=[[],[],[]]; S.h=[0,0,0]; S.n=0; } S.n++; for(let k=0;k<3;k++){ const hd=S.r()<S.p?1:0; S.last[k]=hd; S.h[k]+=hd; S.runs[k].push(S.h[k]/S.n); } } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const cy=mini?6:44, ch=h-cy-(mini?16:34);
  const cols=[COL.ink,COL.mute,COL.acc];
  const c=G.chart(g,mini?8:36,cy,w-(mini?16:52),ch,S.runs.map((v,k)=>({v:v,col:cols[k],lw:mini?1.4:2})),{ymin:0,ymax:1,xmin:1,xmax:300,mini:mini,ylab:v=>v.toFixed(2)});
  g.setLineDash([5,4]); G.line(g,c.px(1),c.py(S.p),c.px(300),c.py(S.p),COL.ink,1.2); g.setLineDash([]);
  if(!mini){ for(let k=0;k<3;k++){ const x=60+k*34; G.circ(g,x,22,12,S.last[k]?COL.ink:COL.bg,cols[k],1.6); G.text(g,S.last[k]?'H':'T',x,22.5,S.last[k]?COL.bg:COL.ink,11,'center',600); } G.mono(g,'flips '+S.n+' of 300',w-16,22,COL.mute,11,'right'); G.text(g,'share of heads so far (dashed: true probability '+fmt(S.p)+')',w/2,h-10,COL.mute,10.5,'center'); }
 },
 controls:function(host,api){ NN.slider(host,{label:'chance of heads',min:0.05,max:0.95,step:0.05,value:0.5,fmt:v=>fmt(v),on:v=>{ api.S.p=v; api.S.runs=[[],[],[]]; api.S.h=[0,0,0]; api.S.n=0; }}); },
 notes:{idea:['A probability is a number between 0 and 1 that says how likely an event is.','Single outcomes are unpredictable; long-run shares are not.','The more trials you run, the closer the observed share gets to the true probability.'],
  deep:['Probabilities of all possible outcomes add up to 1. The chance of "not A" is 1 − P(A).','For events that cannot both happen, chances add: P(A or B) = P(A) + P(B).','Frequentists define probability as a long-run share; Bayesians treat it as a degree of belief that updates with evidence.'],
  story:'In 1654 a gambler asked Blaise Pascal how to split the stakes of an unfinished dice game. Pascal’s letters with Pierre de Fermat founded probability theory. Jacob Bernoulli proved the law of large numbers in 1713.',
  before:'Clean data, still full of randomness.', after:'Chances that depend on what you already know.',
  brief:'The probability of an event is the long-run share of trials in which it happens.',
  v:[['A','an event, such as heads','a filled coin'],['n','number of trials','flips so far'],['nₐ','times A happened','heads in that run'],['P(A)','true probability','the dashed line the runs settle on']]}
});

/* [KB:SCENE bayes] Conditional probability and Bayes */
add(2,{id:'bayes', name:'Conditional probability and Bayes', short:'Bayes', cap:'A positive test is not a diagnosis', ratio:0.9, tr:0.84,
 say:'The chance of something changes once you know something else. Bayes’ rule tells you exactly how much, and it often surprises people: a good test for a rare disease still produces mostly false alarms.',
 formula:'<i>P</i>(<i>A</i> | <i>B</i>) = <span class="k"><i>P</i>(<i>B</i> | <i>A</i>) <i>P</i>(<i>A</i>)</span> / <i>P</i>(<i>B</i>)', formulaLabel:'probability of A given B equals probability of B given A times probability of A, over probability of B',
 tips:'<b>Count the squares.</b> 1,000 people. Black squares are actually sick. Red outlines are everyone who tested positive. Among all the red outlines, only a few are black, so a positive result here means about a 1 in 10 chance of being sick. Raise how common the disease is and that chance climbs fast.',
 init:function(S){ S.prev=0.01; S.fpr=0.09; S.sens=0.9; S.ph=0; S.tm=0; S.build=function(){ const r=NN.rng(17); S.cells=[]; const sick=Math.round(1000*S.prev); for(let i=0;i<1000;i++) S.cells.push({s:false,p:false,o:r()}); const idx=S.cells.map((c,i)=>i).sort((a,b)=>S.cells[a].o-S.cells[b].o); idx.slice(0,sick).forEach(i=>S.cells[i].s=true); const r2=NN.rng(23); S.cells.forEach(c=>{ c.p=c.s?r2()<S.sens:r2()<S.fpr; }); }; S.build(); },
 step:function(S,dt){ S.tm+=dt; if(S.tm>1.8){ S.tm=0; S.ph=(S.ph+1)%4; } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const cols=40, rows=25, pad=mini?6:12, cs=Math.min((w-2*pad)/cols,(h-(mini?18:86))/rows), ox=(w-cs*cols)/2, oy=mini?4:10;
  let tp=0,fp=0; S.cells.forEach((c,i)=>{ const x=ox+(i%cols)*cs, y=oy+Math.floor(i/cols)*cs; const showS=S.ph>=1, showP=S.ph>=2, dim=S.ph===3&&!c.p;
    g.fillStyle=showS&&c.s?COL.ink:G.rgba(COL.mute,dim?0.12:0.32); g.fillRect(x+0.6,y+0.6,cs-1.2,cs-1.2);
    if(showP&&c.p){ g.strokeStyle=COL.acc; g.lineWidth=mini?1:1.4; g.strokeRect(x+0.9,y+0.9,cs-1.8,cs-1.8); }
    if(c.p){ if(c.s) tp++; else fp++; } });
  const post=tp/Math.max(1,tp+fp);
  if(mini){ G.text(g,'P(sick | positive) = '+Math.round(post*100)+'%',w/2,h-7,COL.acc,10,'center',600); return; }
  const ly=oy+cs*rows+18;
  G.text(g,['1,000 people','black = actually sick ('+Math.round(S.prev*1000)+')','red outline = tested positive ('+(tp+fp)+')','of the positives, '+tp+' are sick'][S.ph],w/2,ly,COL.ink,12.5,'center',600);
  G.text(g,'P(sick | positive) = '+tp+' / '+(tp+fp)+' = '+Math.round(post*100)+'%',w/2,ly+24,COL.acc,15,'center',600);
  G.mono(g,'disease '+fmt(S.prev*100,1)+'%   test catches '+Math.round(S.sens*100)+'%   false alarms '+Math.round(S.fpr*100)+'%',w/2,ly+46,COL.mute,10,'center');
 },
 controls:function(host,api){ NN.slider(host,{label:'how common',min:0.005,max:0.3,step:0.005,value:0.01,fmt:v=>fmt(v*100,1)+'%',on:v=>{ api.S.prev=v; api.S.build(); }}); NN.slider(host,{label:'false alarms',min:0.01,max:0.3,step:0.01,value:0.09,fmt:v=>Math.round(v*100)+'%',on:v=>{ api.S.fpr=v; api.S.build(); }}); },
 notes:{idea:['P(A | B) means the chance of A once you know B happened.','P(positive | sick) and P(sick | positive) are different questions with very different answers.','When the thing you look for is rare, even a good test finds more false alarms than true cases.'],
  deep:['P(A) is the prior, P(B | A) the likelihood, and P(A | B) the posterior: what you believe after the evidence.','Two events are independent when knowing one does not change the chance of the other: P(A | B) = P(A).','Spam filters, medical decision tools and many AI uncertainty methods are built on this rule.'],
  story:'Thomas Bayes, an English minister, worked out the rule in the 1750s; his friend Richard Price published it after his death in 1763. Pierre-Simon Laplace developed it independently and used it for questions from astronomy to birth rates.',
  before:'Probabilities of single events.', after:'Numbers that come out of random processes: random variables.',
  brief:'To reverse a conditional probability, multiply by the prior chance of A and divide by the overall chance of B.',
  v:[['A','being sick','black squares'],['B','testing positive','red outlines'],['P(B | A)','test catches the sick','sensitivity, 90% here'],['P(A)','how common the disease is','the first slider'],['P(A | B)','chance of sickness given a positive','the red result']]}
});

/* [KB:SCENE expected-value] Random variables and expected value */
const PIPS={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
function die(g,x,y,s,v){ rr(g,x-s/2,y-s/2,s,s,s*0.18,COL.panel,COL.ink,1.4); PIPS[v].forEach(p=>G.circ(g,x+p[0]*s*0.26,y+p[1]*s*0.26,s*0.08,COL.ink)); }
add(2,{id:'expected-value', name:'Random variables and expected value', short:'Expected value', cap:'The average you should expect', ratio:0.95, tr:0.84,
 say:'A random variable turns each random outcome into a number, like the total of two dice. Its expected value is the long-run average: what you would get per roll if you rolled forever.',
 formula:'<i>E</i>[<i>X</i>] = <span class="k">Σ</span> <i>x</i> · <i>P</i>(<i>X</i> = <i>x</i>)', formulaLabel:'the expected value is the sum of each value times its probability',
 tips:'<b>Watch the totals pile up.</b> Two dice are rolled again and again and each total drops into its column. Sevens win because six combinations make 7 but only one makes 2. The thin outline is the exact probability; the red line marks the expected value, 7, which the running average closes in on.',
 init:function(S){ S.c=new Array(13).fill(0); S.n=0; S.sum=0; S.d=[3,4]; S.r=NN.rng(2); S.acc=0; },
 step:function(S,dt){ S.acc+=dt*(S.mini?12:6); while(S.acc>=1){ S.acc-=1; if(S.n>=600){ S.c.fill(0); S.n=0; S.sum=0; } const a=1+Math.floor(S.r()*6), b=1+Math.floor(S.r()*6); S.d=[a,b]; S.c[a+b]++; S.n++; S.sum+=a+b; } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?8:20, top=mini?30:70, base=h-(mini?14:40), bw=(w-2*pad)/11;
  die(g,w/2-(mini?14:24),mini?16:34,mini?20:34,S.d[0]); die(g,w/2+(mini?14:24),mini?16:34,mini?20:34,S.d[1]);
  if(!mini) G.mono(g,'= '+(S.d[0]+S.d[1]),w/2+52,34,COL.acc,14,'left');
  const exact=s=>(6-Math.abs(s-7))/36, mx=Math.max(exact(7)*1.15, ...S.c.map(c=>c/Math.max(1,S.n)));
  for(let s=2;s<=12;s++){ const x=pad+(s-2)*bw, p=S.c[s]/Math.max(1,S.n), hh=(base-top)*p/mx, he=(base-top)*exact(s)/mx;
    rr(g,x+2,base-hh,bw-4,hh,2,s===S.d[0]+S.d[1]?COL.acc:COL.ink); g.strokeStyle=COL.mute; g.lineWidth=1; g.strokeRect(x+1.5,base-he,bw-3,he);
    if(!mini) G.mono(g,String(s),x+bw/2,base+11,COL.mute,10,'center'); }
  const ex=pad+5*bw+bw/2; G.line(g,ex,top-6,ex,base,COL.acc,1.4);
  if(!mini){ G.text(g,'E[X] = 7',ex+6,top,COL.acc,11.5,'left',600); G.mono(g,'rolls '+S.n+'   running average '+fmt(S.sum/Math.max(1,S.n)),w/2,h-12,COL.mute,11,'center'); }
 },
 notes:{idea:['A random variable is a rule that turns random outcomes into numbers.','Its distribution lists every possible value and how likely each one is.','The expected value is the probability-weighted average: the long-run average per try.'],
  deep:['Expected values add: E[X + Y] = E[X] + E[Y], even when X and Y are linked.','Variance, E[(X − E[X])²], measures how far results typically land from the expectation.','A bet can have positive expected value and still ruin you if its variance is huge. Risk needs both numbers.'],
  story:'Christiaan Huygens wrote the first book on probability in 1657 and defined the "value of a chance", today’s expected value. Insurance and lotteries were early practical uses.',
  before:'Probability of single events.', after:'Standard shapes that random variables often take.',
  brief:'Multiply each possible value by its probability and add them up.',
  v:[['X','the total of two dice','the number next to the dice'],['x','one possible total, 2 to 12','each column'],['P(X = x)','its probability','the thin outline'],['E[X]','expected value','the red line at 7']]}
});

/* [KB:SCENE distributions-models] Probability models */
const MD=['Binomial','Uniform','Normal','Poisson'];
function fact(n){ let f=1; for(let i=2;i<=n;i++) f*=i; return f; }
function pmf(m,k,par){ if(m===0){ const n=10,p=par; return fact(n)/(fact(k)*fact(n-k))*Math.pow(p,k)*Math.pow(1-p,n-k); } if(m===3){ const l=par*8; return Math.exp(-l)*Math.pow(l,k)/fact(k); } return 0; }
function sample(m,r,par){ if(m===0){ let k=0; for(let i=0;i<10;i++) if(r()<par) k++; return k; } if(m===1) return r()*10; if(m===2) return 5+par*3.2*gauss(r); const l=par*8; let L=Math.exp(-l),k=0,p=1; do{ k++; p*=r(); }while(p>L&&k<30); return k-1; }
add(2,{id:'distributions-models', name:'Probability models', short:'Models', cap:'Shapes that randomness takes', ratio:0.95, tr:0.84,
 say:'Many random things follow a few standard shapes. Recognise the shape and one or two numbers describe everything: coin-flip counts, waiting for rare events, or measurements piling up around an average.',
 formula:'Binomial: <i>P</i>(<i>k</i>) = C(<i>n</i>,<i>k</i>) <i>p</i><sup><i>k</i></sup>(1−<i>p</i>)<sup><i>n</i>−<i>k</i></sup> &nbsp; Normal: <i>f</i>(<i>x</i>) ∝ <i>e</i><sup>−(<i>x</i>−μ)²/2σ²</sup>', formulaLabel:'binomial and normal formulas',
 tips:'<b>Switch models.</b> Binomial counts heads in 10 flips. Uniform means every value is equally likely. Normal is the bell curve of measurements. Poisson counts rare events, like emails per minute. Red ticks are random draws from the model; the parameter slider reshapes each one.',
 init:function(S){ S.m=2; S.par=0.5; S.lock=false; S.tm=0; S.ticks=[]; S.r=NN.rng(31); },
 step:function(S,dt){ S.tm+=dt; if(!S.lock&&S.tm>4){ S.tm=0; S.m=(S.m+1)%4; S.ticks=[]; } if(Math.random()<dt*8){ S.ticks.push({x:sample(S.m,S.r,S.par),a:1}); if(S.ticks.length>40) S.ticks.shift(); } S.ticks.forEach(k=>k.a=Math.max(0.15,k.a-dt*0.35)); },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?10:24, base=h-(mini?26:58), top=mini?18:40, X0=-0.5, X1=10.5, px=x=>pad+(x-X0)/(X1-X0)*(w-2*pad);
  G.text(g,MD[S.m],mini?pad:pad,mini?10:18,COL.acc,mini?11:15,'left',600);
  let ys=[]; if(S.m===0||S.m===3){ for(let k=0;k<=10;k++) ys.push(pmf(S.m,k,S.par)); const mx=Math.max(...ys,0.05); ys.forEach((p,k)=>{ const hh=(base-top)*p/mx; rr(g,px(k)-(w-2*pad)/11*0.32,base-hh,(w-2*pad)/11*0.64,hh,2,COL.ink); }); }
  else { g.beginPath(); for(let i=0;i<=200;i++){ const x=X0+(X1-X0)*i/200; let y; if(S.m===1) y=(x>=0&&x<=10)?0.1:0; else { const sd=S.par*3.2; y=Math.exp(-((x-5)**2)/(2*sd*sd))/(sd*2.5066); } const yy=base-(base-top)*y/(S.m===1?0.14:1/(S.par*3.2*2.5066)*1.05); i?g.lineTo(px(x),yy):g.moveTo(px(x),yy); } g.strokeStyle=COL.ink; g.lineWidth=mini?1.8:2.4; g.stroke(); g.lineTo(px(X1),base); g.lineTo(px(X0),base); g.fillStyle=G.rgba(COL.ink,.07); g.fill(); }
  axis(g,pad,w-pad,base,COL.mute); if(!mini) for(let k=0;k<=10;k+=2) G.mono(g,String(k),px(k),base+11,COL.mute,9.5,'center');
  S.ticks.forEach(k=>G.line(g,px(clamp(k.x,-0.4,10.4)),base+(mini?6:20),px(clamp(k.x,-0.4,10.4)),base+(mini?14:32),G.rgba(COL.acc,k.a),mini?1.4:2));
  if(!mini) G.mono(g,['n = 10 flips, p = '+fmt(S.par),'every value from 0 to 10 equally likely','mean 5, spread σ = '+fmt(S.par*3.2,1),'average rate λ = '+fmt(S.par*8,1)+' per interval'][S.m],w/2,h-10,COL.mute,10.5,'center');
 },
 controls:function(host,api){ api.seg=NN.seg(host,MD,2,i=>{ api.S.m=i; api.S.lock=true; api.S.ticks=[]; }); NN.slider(host,{label:'parameter',min:0.1,max:0.9,step:0.05,value:0.5,fmt:v=>fmt(v),on:v=>{ api.S.par=v; api.S.ticks=[]; }}); },
 notes:{idea:['A probability model is a standard shape with one or two settings.','Binomial: how many successes in n tries. Poisson: how many rare events in a window. Uniform: everything equally likely.','Normal (the bell curve): many small random effects adding up, like measurement errors and heights.'],
  deep:['Discrete models give probabilities to separate values (bars); continuous ones give a density curve whose area is probability.','Choosing a model is an assumption. Check it against a histogram of your data.','Language models output a categorical distribution over tokens, the many-option cousin of the Bernoulli coin flip.'],
  story:'Abraham de Moivre found the bell curve in 1733 while approximating coin-flip counts. Siméon Poisson described his rare-event law in 1837, and Ladislaus Bortkiewicz famously fitted it to Prussian soldiers killed by horse kicks in 1898.',
  before:'Random variables and their averages.', after:'Why the bell curve shows up almost everywhere.',
  brief:'Each model is a formula that gives the probability (or density) for every value, controlled by a few parameters.',
  v:[['n, p','number of tries, chance of success','binomial bars'],['λ','average rate of rare events','Poisson bars'],['μ, σ','centre and spread of the bell','the normal curve'],['draws','random values from the model','red ticks under the axis']]}
});

/* [KB:SCENE clt] Central limit theorem */
const PEG=10;
add(2,{id:'clt', name:'The central limit theorem', short:'Bell curve', cap:'Why the bell curve is everywhere', ratio:1.05, tr:0.86,
 say:'Add up many small random nudges and the totals form a bell curve, whatever each nudge looks like. That is why averages and measurement errors are so often normal.',
 formula:'<i>x̄</i> ≈ <span class="k">Normal</span>( μ, σ² / <i>n</i> )', formulaLabel:'the sample average is approximately normal with mean mu and variance sigma squared over n',
 tips:'<b>Watch the balls.</b> Each ball bounces left or right at random off every peg, a coin flip each time. Its final bin is the sum of ten coin flips. Pile up hundreds and the bins trace the red bell curve. This is Galton’s board from 1889.',
 init:function(S){ S.bins=new Array(PEG+1).fill(0); S.balls=[]; S.tm=0; S.r=NN.rng(77); S.n=0; },
 step:function(S,dt){ S.tm+=dt; if(S.tm>(S.mini?0.08:0.12)){ S.tm=0; S.balls.push({row:0,pos:0,p:0,path:[]}); } S.balls.forEach(b=>{ b.p+=dt*(S.mini?9:6); while(b.p>=1&&b.row<=PEG){ b.p-=1; if(b.row<PEG){ const d=S.r()<0.5?0:1; b.path.push(d); b.pos+=d; } b.row++; } }); S.balls=S.balls.filter(b=>{ if(b.row>PEG){ S.bins[b.pos]++; S.n++; return false; } return true; }); if(S.n>600){ S.bins.fill(0); S.n=0; } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const top=mini?8:16, bh=h*(mini?0.5:0.5), sp=(w-(mini?20:40))/(PEG+2), cx=w/2, rowH=bh/(PEG+1);
  const peg=(r,i)=>({x:cx+(i-r/2)*sp, y:top+r*rowH});
  for(let r=0;r<PEG;r++) for(let i=0;i<=r;i++){ const p=peg(r,i); G.circ(g,p.x,p.y,mini?1.4:2.2,COL.mute); }
  S.balls.forEach(b=>{ const r=Math.min(b.row,PEG), a=peg(Math.max(0,r-1),b.pos-(b.path[r-1]||0)), c=r<PEG?peg(r,b.pos):{x:cx+(b.pos-PEG/2)*sp,y:top+PEG*rowH}; const k=b.row===0?0:b.p, x=r===0?peg(0,0).x:G.lerp(a.x,c.x,k), y=r===0?top-6:G.lerp(a.y,c.y,k)-4*Math.sin(k*Math.PI); G.circ(g,x,y,mini?2:3,COL.acc); });
  const base=h-(mini?10:30), by=top+PEG*rowH+6, mx=Math.max(10,...S.bins);
  S.bins.forEach((c,i)=>{ const x=cx+(i-PEG/2)*sp, hh=(base-by)*c/mx; rr(g,x-sp*0.38,base-hh,sp*0.76,hh,2,COL.ink); });
  if(S.n>20){ g.beginPath(); for(let i=0;i<=100;i++){ const k=i/100*PEG, x=cx+(k-PEG/2)*sp, d=Math.exp(-((k-PEG/2)**2)/(2*PEG/4))/Math.sqrt(2*Math.PI*PEG/4)*S.n, yy=base-(base-by)*d/mx; i?g.lineTo(x,yy):g.moveTo(x,yy); } g.strokeStyle=COL.acc; g.lineWidth=mini?1.6:2.2; g.stroke(); }
  axis(g,cx-(PEG/2+0.6)*sp,cx+(PEG/2+0.6)*sp,base,COL.mute);
  if(!mini) G.mono(g,'balls '+S.n+'   each bin = number of rights out of 10 bounces',w/2,h-12,COL.mute,10.5,'center');
 },
 notes:{idea:['Each ball’s final spot is the sum of many independent left-or-right nudges.','Sums and averages of many small random effects form a bell curve.','The more values you average, the narrower the bell around the true mean.'],
  deep:['The spread of a sample average is σ/√n, the standard error. Quadrupling the sample halves it.','It works for almost any starting shape, as long as the effects are independent and none dominates.','It fails for heavy-tailed effects where one huge value can swamp the rest, such as some financial losses.'],
  story:'De Moivre glimpsed the theorem in 1733, Laplace generalised it in 1810, and Francis Galton built his bean machine in the 1870s to show it with falling beads. The name "central limit theorem" came from George Pólya in 1920.',
  before:'Individual probability models.', after:'Using averages to estimate unknown values, with honest error bars.',
  brief:'However individual values are distributed, their average is close to normal, centred on the true mean and narrowing as n grows.',
  v:[['n','how many effects are added','10 rows of pegs'],['x̄','the average or total','which bin a ball lands in'],['μ','the true centre','the middle bin'],['σ²/n','spread of the average','width of the red bell']]}
});

/* =============== PART 4 · FROM DATA TO DECISIONS =============== */

/* [KB:SCENE confidence] Confidence intervals */
const ZC=[[80,1.28],[95,1.96],[99,2.58]];
add(3,{id:'confidence', name:'Estimation and confidence intervals', short:'Confidence', cap:'An estimate with its error bars', ratio:1.05, tr:0.86,
 say:'A single sample gives an estimate, but a different sample would give a slightly different one. A confidence interval wraps the estimate in a range that, over many samples, catches the truth a chosen share of the time.',
 formula:'<i>x̄</i> ± <span class="k"><i>z</i></span> · <i>s</i> / √<i>n</i>', formulaLabel:'sample mean plus or minus z times s over root n',
 tips:'<b>Count the misses.</b> Each horizontal bar is the 95% interval from one new sample. The black vertical line is the true value, which you would not normally know. About 1 bar in 20 misses it and turns red. Bigger samples make shorter bars; a higher confidence level makes longer ones.',
 init:function(S){ S.n=20; S.ci=1; S.list=[]; S.tm=0; S.miss=0; S.tot=0; S.r=NN.rng(13); },
 step:function(S,dt){ S.tm+=dt; if(S.tm>(S.mini?0.2:0.35)){ S.tm=0; let sum=0,sq=0; const xs=[]; for(let i=0;i<S.n;i++){ const x=50+10*gauss(S.r); xs.push(x); sum+=x; } const m=sum/S.n; xs.forEach(x=>sq+=(x-m)**2); const s=Math.sqrt(sq/(S.n-1)), half=ZC[S.ci][1]*s/Math.sqrt(S.n); const miss=Math.abs(m-50)>half; S.list.unshift({m:m,h:half,miss:miss}); S.tot++; if(miss) S.miss++; if(S.list.length>26) S.list.pop(); } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?10:24, top=mini?8:30, bot=h-(mini?14:40), X0=40,X1=60, px=v=>pad+(v-X0)/(X1-X0)*(w-2*pad), rowH=(bot-top)/26;
  G.line(g,px(50),top-4,px(50),bot,COL.ink,1.6);
  S.list.forEach((c,i)=>{ const y=top+rowH*(i+0.5); G.line(g,px(clamp(c.m-c.h,X0,X1)),y,px(clamp(c.m+c.h,X0,X1)),y,c.miss?COL.acc:COL.mute,mini?1.6:2.4); G.circ(g,px(clamp(c.m,X0,X1)),y,mini?1.6:2.6,c.miss?COL.acc:COL.ink); });
  if(!mini){ G.text(g,'true value',px(50),14,COL.ink,11,'center',600); for(let v=42;v<=58;v+=4) G.mono(g,String(v),px(v),bot+11,COL.mute,9.5,'center'); G.mono(g,ZC[S.ci][0]+'% intervals   n = '+S.n+'   caught the truth '+Math.round((1-S.miss/Math.max(1,S.tot))*100)+'% of '+S.tot,w/2,h-12,COL.mute,10.5,'center'); }
 },
 controls:function(host,api){ NN.seg(host,['80%','95%','99%'],1,i=>{ api.S.ci=i; api.S.list=[]; api.S.miss=0; api.S.tot=0; }); NN.slider(host,{label:'sample size n',min:5,max:200,step:5,value:20,on:v=>{ api.S.n=v; api.S.list=[]; api.S.miss=0; api.S.tot=0; }}); },
 notes:{idea:['A sample estimate always comes with uncertainty, because another sample would differ.','A 95% confidence interval is built so that, across many samples, 95% of such intervals contain the truth.','More data shrinks the interval; asking for more confidence widens it.'],
  deep:['A 95% interval does not mean a 95% chance the truth is inside this one interval. It describes how often the method succeeds.','z = 1.96 comes from the normal curve: 95% of its area lies within 1.96 standard deviations of the centre.','For small samples statisticians swap z for a slightly larger number from the t distribution, discovered by William Gosset at the Guinness brewery in 1908.'],
  story:'Jerzy Neyman introduced confidence intervals in 1937 to give estimates honest error bars. Poll results reported "plus or minus 3 points" are confidence intervals.',
  before:'The central limit theorem, which says how averages spread.', after:'Testing whether a difference is real or luck.',
  brief:'Take the sample average and go z standard errors either side.',
  v:[['x̄','sample average','each dot'],['s / √n','standard error','half the bar length, before scaling'],['z','how many standard errors','set by the 80/95/99% buttons'],['interval','the bar','red when it misses the true line']]}
});

/* [KB:SCENE hypothesis] Hypothesis tests */
add(3,{id:'hypothesis', name:'Hypothesis tests and A/B tests', short:'A/B test', cap:'Is the difference real or luck?', ratio:1.0, tr:0.86,
 say:'When version B of a page gets more clicks than version A, is it really better or just lucky? A test asks: if there were truly no difference, how often would luck alone produce a gap this big?',
 formula:'<i>p</i>-value = <i>P</i>( gap ≥ observed | <span class="k">no real difference</span> )', formulaLabel:'the p value is the probability of a gap at least as big as observed if there is no real difference',
 tips:'<b>Watch the simulation.</b> Each grey block is one replay of the experiment in a world where A and B are identical, so any gap is pure luck. The red line is the gap you actually saw. The red share of blocks beyond it is the p-value. Small p means luck rarely does this.',
 init:function(S){ S.n=400; S.pa=0.10; S.pb=0.14; S.r=NN.rng(19); S.reset=function(){ const r=NN.rng(Math.floor(S.pb*1000)+S.n); let a=0,b=0; for(let i=0;i<S.n;i++){ if(r()<S.pa) a++; if(r()<S.pb) b++; } S.obs=(b-a)/S.n; S.pool=(a+b)/(2*S.n); S.sims=[]; S.ext=0; }; S.reset(); S.acc=0; },
 step:function(S,dt){ S.acc+=dt*(S.mini?60:30); while(S.acc>=1){ S.acc-=1; if(S.sims.length>=600){ S.sims=[]; S.ext=0; } let a=0,b=0; for(let i=0;i<S.n;i++){ if(S.r()<S.pool) a++; if(S.r()<S.pool) b++; } const d=(b-a)/S.n; S.sims.push(d); if(Math.abs(d)>=Math.abs(S.obs)-1e-9) S.ext++; } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?8:20, top=mini?10:58, base=h-(mini?16:44), R=0.09, px=v=>w/2+v/R*(w/2-pad), nb=36, bw=(w-2*pad)/nb, cnt=new Array(nb).fill(0);
  S.sims.forEach(d=>{ const b=Math.floor((d+R)/(2*R)*nb); if(b>=0&&b<nb) cnt[b]++; }); const mx=Math.max(10,...cnt);
  cnt.forEach((c,i)=>{ const x0=pad+i*bw, mid=-R+(i+0.5)*2*R/nb, hh=(base-top)*c/mx, ext=Math.abs(mid)>=Math.abs(S.obs); rr(g,x0+1,base-hh,bw-2,hh,2,ext?COL.acc:G.rgba(COL.ink,.45)); });
  axis(g,pad,w-pad,base,COL.mute);
  G.line(g,px(S.obs),top-8,px(S.obs),base,COL.acc,2); g.setLineDash([3,4]); G.line(g,px(-S.obs),top-8,px(-S.obs),base,COL.acc,1.2); g.setLineDash([]);
  const p=S.ext/Math.max(1,S.sims.length);
  if(mini){ G.text(g,'p ≈ '+fmt(p,3),w/2,h-6,COL.acc,10,'center',600); return; }
  G.text(g,'A: '+Math.round(S.pa*100)+'% clicked   B: '+Math.round(S.pb*100)+'% true rate   n = '+S.n+' each',w/2,14,COL.ink,11.5,'center',600);
  G.text(g,'observed gap '+(S.obs>=0?'+':'')+fmt(S.obs*100,1)+' points',px(S.obs)+(S.obs>0?-4:4),top-14,COL.acc,11,S.obs>0?'right':'left',600);
  [-0.06,0,0.06].forEach(v=>G.mono(g,(v>0?'+':'')+Math.round(v*100),px(v),base+11,COL.mute,9.5,'center'));
  G.text(g,'p-value ≈ '+fmt(p,3)+(p<0.05?'  (luck rarely does this)':'  (luck could easily do this)'),w/2,h-12,COL.acc,12.5,'center',600);
 },
 controls:function(host,api){ NN.slider(host,{label:'B’s true rate',min:0.08,max:0.16,step:0.005,value:0.14,fmt:v=>fmt(v*100,1)+'%',on:v=>{ api.S.pb=v; api.S.reset(); }}); NN.slider(host,{label:'visitors per version',min:100,max:2000,step:100,value:400,on:v=>{ api.S.n=v; api.S.reset(); }}); },
 notes:{idea:['Start by assuming there is no real difference: the null hypothesis.','Ask how often pure luck would produce a gap at least as big as the one you saw. That share is the p-value.','A small p-value says luck is an unlikely explanation. It does not say how big or important the effect is.'],
  deep:['The 0.05 cut-off is a convention, not a law of nature. Many fields now report effect sizes and intervals alongside p.','Run enough tests and some will pass by luck alone. Correct for multiple comparisons.','Simulation, as shown here, is called a permutation or resampling test; formulas give the same answer for simple cases.'],
  story:'Ronald Fisher popularised significance testing in the 1920s at an agricultural research station, famously testing whether a colleague could taste if milk was poured before tea. Today the same logic decides which version of a web page or AI feature ships.',
  before:'Estimates with confidence intervals.', after:'Models that predict, starting with regression.',
  brief:'The p-value is the chance of a result at least this extreme, computed in a world where nothing real is going on.',
  v:[['observed gap','B’s rate minus A’s','the red line'],['no real difference','the null hypothesis','every grey replay assumes it'],['tail','replays at least as extreme','red blocks beyond the lines'],['p-value','share of replays in the tail','the red number']]}
});

/* [KB:SCENE regression] Regression */
add(3,{id:'regression', name:'Regression models', short:'Regression', cap:'Predict a number, or a chance', ratio:0.95, tr:0.84,
 say:'A regression model predicts one variable from another. Linear regression fits a straight line to predict a number. Logistic regression bends it into an S to predict the chance of yes or no. Both are learned by shrinking a loss.',
 formula:'linear: <i>ŷ</i> = <i>w</i><i>x</i> + <i>b</i> &nbsp;&nbsp; logistic: <i>P</i>(<i>y</i> = 1) = <span class="k">σ</span>( <i>w</i><i>x</i> + <i>b</i> )', formulaLabel:'linear prediction equals w x plus b; logistic probability equals sigmoid of w x plus b',
 tips:'<b>Watch it learn.</b> The red line starts flat and takes small steps downhill on the loss until it fits. Then the scene switches to yes/no data (study hours versus passing), where the red S-curve learns the chance of passing. These two models are a single neuron each, the starting point of Act 1.',
 init:function(S,o){ const r=NN.rng(55); S.lin=[]; for(let i=0;i<24;i++){ const x=r()*10; S.lin.push([x,1.2+0.6*x+0.9*gauss(r)]); } S.log=[]; for(let i=0;i<30;i++){ const x=r()*10; S.log.push([x,r()<1/(1+Math.exp(-(x-5)*1.3))?1:0]); } S.m=0; S.lock=false; S.reset=function(){ S.w=0; S.b=S.m?0:4; S.it=0; }; S.reset(); S.hold=0; },
 step:function(S,dt){ if(S.hold>0){ S.hold-=dt; if(S.hold<=0){ if(!S.lock) S.m^=1; S.reset(); } return; } for(let k=0;k<3;k++){ let gw=0,gb=0; if(S.m===0){ S.lin.forEach(p=>{ const e=S.w*p[0]+S.b-p[1]; gw+=e*p[0]; gb+=e; }); S.w-=0.004*gw/S.lin.length*10; S.b-=0.03*gb/S.lin.length; } else { S.log.forEach(p=>{ const q=1/(1+Math.exp(-(S.w*p[0]+S.b))), e=q-p[1]; gw+=e*p[0]; gb+=e; }); S.w-=0.05*gw/S.log.length*4; S.b-=0.3*gb/S.log.length; } S.it++; } if(S.it>(S.m?900:600)) S.hold=1.8; },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?10:34, top=mini?10:34, bot=h-(mini?14:44), px=x=>pad+x/10*(w-pad-(mini?10:16)), Y1=S.m?1.1:9.5, Y0=S.m?-0.1:-0.5, py=y=>bot-(y-Y0)/(Y1-Y0)*(bot-top);
  g.fillStyle=COL.bg; g.fillRect(pad,top,w-pad-(mini?10:16),bot-top); g.strokeStyle=COL.line; g.lineWidth=1; g.strokeRect(pad+.5,top+.5,w-pad-(mini?10:16),bot-top);
  if(S.m===0){ S.lin.forEach(p=>{ const yh=S.w*p[0]+S.b; if(!mini) G.line(g,px(p[0]),py(p[1]),px(p[0]),py(yh),G.rgba(COL.acc,.4),1); G.circ(g,px(p[0]),py(p[1]),mini?2.4:3.8,COL.ink); }); G.line(g,px(0),py(S.b),px(10),py(S.w*10+S.b),COL.acc,mini?2:2.6); }
  else { g.setLineDash([3,4]); G.line(g,px(0),py(0.5),px(10),py(0.5),COL.mute,1); g.setLineDash([]); S.log.forEach((p,i)=>G.circ(g,px(p[0]),py(p[1])+((i*5)%7-3)*(mini?0.6:1.2),mini?2.4:3.8,COL.ink)); g.beginPath(); for(let i=0;i<=100;i++){ const x=i/10, y=1/(1+Math.exp(-(S.w*x+S.b))); i?g.lineTo(px(x),py(y)):g.moveTo(px(x),py(y)); } g.strokeStyle=COL.acc; g.lineWidth=mini?2:2.6; g.stroke(); }
  G.text(g,S.m?'Logistic regression':'Linear regression',mini?pad:pad,mini?h-5:16,COL.acc,mini?10:13,'left',600);
  if(!mini){ G.mono(g,S.m?'x: hours studied   y: passed (1) or not (0)':'x: hours studied   y: test score',w/2,h-24,COL.mute,10.5,'center'); G.mono(g,'w '+fmt(S.w)+'   b '+fmt(S.b)+'   steps '+S.it,w/2,h-9,COL.mute,10.5,'center'); }
 },
 controls:function(host,api){ api.seg=NN.seg(host,['Linear','Logistic'],0,i=>{ api.S.m=i; api.S.lock=true; api.S.hold=0; api.S.reset(); }); NN.btn(NN.row(host),'Learn again',()=>{ api.S.hold=0; api.S.reset(); }); },
 notes:{idea:['Linear regression draws the straight line that best predicts a number, such as a score from hours studied.','Logistic regression squeezes the line through an S-curve so the output is a probability between 0 and 1.','Both learn by adjusting w and b to shrink a loss, exactly as neural networks do.'],
  deep:['Linear regression minimises squared error; logistic regression minimises cross-entropy (the negative log-likelihood of the next chapter).','A logistic regression is one neuron with a sigmoid activation. Stack many and you have a neural network.','Coefficients are only interpretable as causes when the data came from a well-designed experiment.'],
  story:'Legendre and Gauss fitted lines by least squares around 1805; Galton gave "regression" its name in the 1880s. David Cox formalised logistic regression in 1958, and it became the workhorse of medicine, credit scoring and early machine learning.',
  before:'Correlation, which only measures a link.', after:'Learning model settings by making the data most likely.',
  brief:'A weighted input plus a bias. Leave it straight to predict numbers; pass it through a sigmoid to predict chances.',
  v:[['x','input, hours studied','horizontal position'],['w','slope or weight','tilt of the red line or steepness of the S'],['b','intercept or bias','shifts the line or S sideways'],['σ','sigmoid, squashes to 0–1','the S shape'],['ŷ, P(y = 1)','the prediction','the red line or curve']]}
});

/* [KB:SCENE likelihood] Maximum likelihood */
add(3,{id:'likelihood', name:'Maximum likelihood', short:'Likelihood', cap:'Pick the settings that make the data most likely', ratio:0.95, tr:0.84,
 say:'Given data, which model setting explains it best? Maximum likelihood picks the setting under which the data you saw would have been most probable. Training a language model is this same idea at enormous scale.',
 formula:'<i>L</i>(<i>p</i>) = <i>p</i><sup><i>k</i></sup> (1 − <i>p</i>)<sup><i>n</i>−<i>k</i></sup> &nbsp; → &nbsp; <span class="k"><i>p̂</i> = <i>k</i>/<i>n</i></span>', formulaLabel:'likelihood of p is p to the k times one minus p to the n minus k; the best p is k over n',
 tips:'<b>Watch the curve sharpen.</b> A coin of unknown bias is flipped again and again (the row at the top). For every possible bias p, the curve shows how likely those exact flips would be. Its peak, in red, is the best guess. With more flips the peak sharpens: more data, more certainty.',
 init:function(S){ S.true=0.7; S.f=[]; S.r=NN.rng(91); S.tm=0; },
 step:function(S,dt){ S.tm+=dt; if(S.tm>(S.mini?0.12:0.28)){ S.tm=0; if(S.f.length>=60) S.f=[]; S.f.push(S.r()<S.true?1:0); } },
 draw:function(g,w,h,S,t,mini){
  G.stage(g,w,h,mini); const pad=mini?10:28, n=S.f.length, k=S.f.reduce((a,b)=>a+b,0), fy=mini?8:18, cs=(w-2*pad)/60;
  S.f.forEach((v,i)=>{ const x=pad+i*cs+cs/2; G.circ(g,x,fy,Math.min(cs*0.42,mini?2:4),v?COL.ink:COL.bg,COL.ink,1); });
  const top=fy+(mini?10:24), base=h-(mini?14:44), px=p=>pad+p*(w-2*pad);
  const ll=p=>k*Math.log(Math.max(p,1e-9))+(n-k)*Math.log(Math.max(1-p,1e-9)), ph=n?k/n:0.5, mx=n?ll(Math.min(Math.max(ph,1e-6),1-1e-6)):0;
  g.beginPath(); for(let i=0;i<=200;i++){ const p=i/200, y=n?Math.exp(ll(p)-mx):1, yy=base-(base-top)*y; i?g.lineTo(px(p),yy):g.moveTo(px(p),yy); } g.strokeStyle=COL.ink; g.lineWidth=mini?1.6:2.2; g.stroke(); g.lineTo(px(1),base); g.lineTo(px(0),base); g.fillStyle=G.rgba(COL.ink,.06); g.fill();
  axis(g,pad,w-pad,base,COL.mute); G.line(g,px(ph),top-4,px(ph),base,COL.acc,2); G.circ(g,px(ph),top,mini?3:5,COL.acc);
  g.setLineDash([3,4]); G.line(g,px(S.true),top,px(S.true),base,COL.mute,1.1); g.setLineDash([]);
  if(mini){ G.text(g,'best p = '+fmt(ph),w/2,h-5,COL.acc,10,'center',600); return; }
  [0,0.25,0.5,0.75,1].forEach(v=>G.mono(g,String(v),px(v),base+11,COL.mute,9.5,'center'));
  G.text(g,'best guess p̂ = '+k+'/'+n+' = '+fmt(ph),px(ph)+(ph>0.6?-8:8),top+4,COL.acc,12,ph>0.6?'right':'left',600);
  G.mono(g,'flips '+n+'   heads '+k+'   dashed: true bias (hidden in real life)',w/2,h-12,COL.mute,10.5,'center');
 },
 controls:function(host,api){ NN.slider(host,{label:'true bias',min:0.1,max:0.9,step:0.05,value:0.7,fmt:v=>fmt(v),on:v=>{ api.S.true=v; api.S.f=[]; }}); },
 notes:{idea:['A model with settings assigns a probability to any data you might see.','Maximum likelihood chooses the settings that make your actual data most probable.','With more data the best setting is pinned down more sharply.'],
  deep:['Maximising likelihood is the same as minimising negative log-likelihood, which is the cross-entropy loss used to train classifiers and language models.','Least-squares regression is maximum likelihood if the noise is normal. The ideas in this act connect.','Adding a prior belief about the settings turns this into Bayesian estimation (chapter 9 again).'],
  story:'Ronald Fisher developed maximum likelihood between 1912 and 1922 and showed it gives the most efficient estimates in large samples. Nearly a century later, the same principle, written as cross-entropy, trains every large language model on predicting the next token.',
  before:'Regression models learned by shrinking a loss.', after:'Act 1: the neuron, where these ideas become neural networks.',
  brief:'Write the probability of the observed data as a function of the setting, and pick the setting where it peaks.',
  v:[['p','a possible coin bias','the horizontal axis'],['k, n','heads and flips seen','the row of circles'],['L(p)','likelihood of those flips under p','the curve’s height'],['p̂','the best setting','the red peak']]}
});
})();
