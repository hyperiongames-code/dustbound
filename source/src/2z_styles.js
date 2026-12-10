// ================= v10.38 BUILDING STYLES =================
// Every building gets its own look: wooden clapboard homes in several faded paints, ochre / brick / sage / slate washes of the pack walls,
// different roofs (shingle, tile, slate, stone) with ridges and chimneys, and a few homes whose roof has gone entirely ("beheaded").
const WTINT=[null,null,'rgba(214,168,90,0.42)','rgba(176,82,58,0.5)','rgba(120,150,108,0.42)','rgba(120,128,134,0.4)'];
const PAINTS=[['#8a7456','#6c5a42'],['#7d6a52','#5e4e3a'],['#b8b2a2','#928c7c'],['#8e5a48','#6e4234'],['#6e7c84','#505e66'],['#6c7a60','#4e5a46'],['#a39682','#807460'],['#7a6850','#5a4a38']];
const ROOFMATS={house:['timber','tile','timber','stone','tile'],other:['paving','tile','paving','stone','paving']};
const ROOFTINT=['rgba(122,58,42,0.3)','rgba(70,92,72,0.28)','rgba(100,84,56,0.26)','rgba(80,84,92,0.3)','rgba(138,106,48,0.26)'];
function assignStyle(b,roof,g,w,h,opt){const hs=hash(b.x0,b.y0,SEED+651),br=mulberry(ihash(b.x0,b.y0,SEED+653)),k=b.kind;let st=0;
  if(k==='house')st=hs<.4?1:hs<.52?2:hs<.64?3:hs<.76?4:0;
  else if(k==='ranger')st=1;
  else if(k==='church')st=hs<.5?0:2;
  else if(k==='motel')st=hs<.5?4:2;
  else if(k==='nursery')st=hs<.5?4:1;
  else if(k==='firestation'||k==='school')st=3;
  else if(k==='factory'||k==='depot')st=hs<.5?5:0;
  else if(k==='store')st=hs<.3?0:hs<.55?3:hs<.8?2:5;
  else if(k==='clinic'||k==='hospital')st=hs<.5?5:0;
  else if(k==='workshop'||k==='gas')st=hs<.45?0:hs<.75?5:3;
  if(opt.intact)st=0;
  b.style=st;b.paint=Math.floor(hash(b.x0,b.y0,SEED+655)*PAINTS.length);b.rt=Math.floor(hash(b.x0,b.y0,SEED+657)*5);
  const rm=ROOFMATS[(k==='house'||k==='church'||k==='ranger')?'house':'other'];b.rm=rm[b.rt];
  if((k==='house'||k==='ranger')&&w>=6&&h>=6){const ci=Math.floor(br()*w),cj=Math.floor(br()*h*.5);if(roof[cj*w+ci]&&(k==='ranger'||br()<.55))b.chim=[ci,cj];}
  // decapitated: the roof is gone, the rooms stand open to the sky, weeds growing through the floors
  if(k==='house'&&!opt.intact&&b.decay>.35&&br()<.14+b.decay*.22){const keep=br()<.5;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const back=(i+j)<(w+h)*.22;if(!(keep&&back))roof[j*w+i]=0;if(g[j*w+i]===1&&!roof[j*w+i]&&br()<.6)g[j*w+i]=4;}
    b.beheaded=1;delete b.chim;}}
const PCACHE=new Map();
function drawPieceS(S,name,sx,sy){if(!S||!WTINT[S]){drawPiece(name,sx,sy);return;}
  const key='tt'+name+S,m=TILEMETA[name];const c=pre(key,Math.round(33*K),Math.round(49*K),(g,w,h)=>{g.drawImage(IMG.tiles,m[0],m[1],m[2],m[3],0,0,w,h);g.globalCompositeOperation='source-atop';g.fillStyle=WTINT[S];g.fillRect(0,0,w,h);});
  ctx.drawImage(c,RP(sx-16.5),RP(sy-32.5),c.width/K,c.height/K);}
// a clapboard wall face. (fx,fy) = start of the ground edge, dir +1 runs down-right, -1 down-left. win: has a window.
function drawWoodFace(fx,fy,dir,seed,paint,win,Hh){const r=mulberry(seed*97+13),H=Hh||WALLHD,P=(t,z)=>[fx+16*dir*t,fy+8*t-z],pa=PAINTS[paint%PAINTS.length],shade=dir<0?.82:1;
  const sh=c=>{const n=parseInt(c.slice(1),16),f=shade;return'rgb('+Math.round((n>>16&255)*f)+','+Math.round((n>>8&255)*f)+','+Math.round((n&255)*f)+')';};
  const A=P(0,0),B=P(1,0),C=P(1,H),D=P(0,H);
  const gr=ctx.createLinearGradient(0,fy-H,0,fy+8);gr.addColorStop(0,sh(pa[0]));gr.addColorStop(1,sh(pa[1]));
  ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(C[0],C[1]);ctx.lineTo(D[0],D[1]);ctx.fill();
  // boards: a dark seam and a light edge every 3 px, joints staggered, nail heads
  ctx.lineWidth=.35;for(let z=3,row=0;z<H;z+=3,row++){let a=P(0,z),b=P(1,z);ctx.strokeStyle='rgba(20,14,8,0.5)';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    ctx.strokeStyle='rgba(255,240,210,0.13)';ctx.beginPath();ctx.moveTo(a[0],a[1]-.5);ctx.lineTo(b[0],b[1]-.5);ctx.stroke();
    const t=(row*.37+r()*.2)%1;const j0=P(t,z-3),j1=P(t,z);ctx.strokeStyle='rgba(20,14,8,0.4)';ctx.beginPath();ctx.moveTo(j0[0],j0[1]);ctx.lineTo(j1[0],j1[1]);ctx.stroke();
    if(r()<.5){const n=P(.08,z-1.5);ctx.fillStyle='rgba(30,24,18,0.6)';ctx.fillRect(n[0],n[1],.5,.5);}}
  // weather: peeled paint showing bare grey wood, rot and damp at the foot, streaks from the eaves
  for(let k=0;k<16;k++){const t=r()*.9,z=3+r()*(H-8),p=P(t,z),w2=1.5+r()*4;ctx.fillStyle=r()<.7?'rgba(150,138,118,0.5)':'rgba(90,70,50,0.45)';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+w2*dir,p[1]+w2*.5);ctx.lineTo(p[0]+w2*dir,p[1]+w2*.5-1.2-r()*1.4);ctx.lineTo(p[0],p[1]-1.2);ctx.fill();}
  const foot=ctx.createLinearGradient(0,fy+8,0,fy-6);foot.addColorStop(0,'rgba(40,28,16,0.55)');foot.addColorStop(1,'rgba(40,28,16,0)');ctx.fillStyle=foot;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);const E=P(1,6),F=P(0,6);ctx.lineTo(E[0],E[1]);ctx.lineTo(F[0],F[1]);ctx.fill();
  for(let k=0;k<5;k++){const t=r(),p=P(t,H),l=6+r()*12;ctx.strokeStyle='rgba(30,22,14,0.22)';ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0],p[1]+l);ctx.stroke();}
  // corner posts
  ctx.fillStyle='rgba(30,22,14,0.55)';for(const t of[0,1]){const p=P(t,0),q=P(t,H);ctx.fillRect(p[0]-(t?.7:0),q[1],.7,H);}
  if(win){const a=P(.26,24),b=P(.74,24),c=P(.74,11),d=P(.26,11);
    ctx.fillStyle='#d2c8b2';ctx.beginPath();ctx.moveTo(a[0]-.5,a[1]-1);ctx.lineTo(b[0]+.5,b[1]-1);ctx.lineTo(c[0]+.5,c[1]+1);ctx.lineTo(d[0]-.5,d[1]+1);ctx.fill();
    ctx.fillStyle='#14110e';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.fill();
    ctx.strokeStyle='#d2c8b2';ctx.lineWidth=.5;const m1=P(.5,24),m2=P(.5,11),m3=P(.26,17.5),m4=P(.74,17.5);ctx.beginPath();ctx.moveTo(m1[0],m1[1]);ctx.lineTo(m2[0],m2[1]);ctx.moveTo(m3[0],m3[1]);ctx.lineTo(m4[0],m4[1]);ctx.stroke();
    if(r()<.6){ctx.strokeStyle='rgba(220,235,245,0.55)';ctx.lineWidth=.35;const s0=P(.3+r()*.2,22),s1=P(.55+r()*.15,13);ctx.beginPath();ctx.moveTo(s0[0],s0[1]);ctx.lineTo(s1[0],s1[1]);ctx.stroke();}
    if(r()<.55){const s=r()<.5?0:1,x0=s?.74:.26,x1=s?.9:.1,a1=P(x0,24),b1=P(x1,23),c1=P(x1,11),d1=P(x0,11);ctx.fillStyle=sh(pa[1]);ctx.beginPath();ctx.moveTo(a1[0],a1[1]);ctx.lineTo(b1[0],b1[1]-1.5);ctx.lineTo(c1[0],c1[1]-3);ctx.lineTo(d1[0],d1[1]);ctx.fill();ctx.strokeStyle='rgba(20,14,8,0.6)';ctx.lineWidth=.3;ctx.stroke();}}
}
