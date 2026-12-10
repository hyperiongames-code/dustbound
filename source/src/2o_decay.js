// ================= v10.3 DECAY ART: a century after the bombs =================
// Hand-drawn like the rest of the HD art (vector shapes at half device resolution, OL outlines),
// all seeded so every lamp, crack and wall stain stays the same between visits.

// ---------- street lamps: 7 states of ruin ----------
// v: 0 rusted cobra-head, 1 leaning, 2 head snapped off (wire dangling), 3 arm bent down,
//    4 snapped mid-pole with the top lying in the dirt, 5 old double-globe town post, 6 badly listing
const LAMP_RUST=['#6e3416','#8e4a22','#a8602e','#4e2410'];
function lampRust(g,x,y0,y1,w,r,amt){
  for(let k=0;k<(y1-y0)*.5*amt;k++){const y=y0+r()*(y1-y0);g.fillStyle=LAMP_RUST[Math.floor(r()*4)];g.globalAlpha=.55+r()*.4;g.fillRect(x-w/2+r()*w,y,.5+r()*.8,.4+r()*.9);}
  g.globalAlpha=.45;for(let k=0;k<3*amt;k++){const xx=x-w/2+r()*w,yy=y0+r()*(y1-y0)*.8;g.fillStyle=lgrad(g,xx,yy,xx,yy+4+r()*7,[LAMP_RUST[1],'rgba(110,52,22,0)']);g.fillRect(xx,yy,.45,4+r()*7);}g.globalAlpha=1;}
function lampWeeds(g,x,y,r,n){const C=['#5e5a30','#7a7440','#4a4a28','#8a7c48'];g.lineWidth=.45;
  for(let k=0;k<n;k++){const bx=x+(r()-.5)*7,h=2+r()*4.5,lean=(r()-.5)*3;g.strokeStyle=C[Math.floor(r()*4)];g.beginPath();g.moveTo(bx,y);g.quadraticCurveTo(bx+lean*.3,y-h*.6,bx+lean,y-h);g.stroke();}}
function lampFooting(g,x,y,r){// cracked concrete footing and a rusted base plate with bolts
  ell(g,x,y+1.2,5.2,1.8,'rgba(0,0,0,0.3)');poly(g,[[x-4.6,y],[x,y-2.2],[x+4.6,y],[x,y+2.2]],'#6e6a62',OL,.5);
  poly(g,[[x-4.6,y],[x,y+2.2],[x,y+3.2],[x-4.6,y+1]],'#4e4a44',OL,.4);poly(g,[[x,y+2.2],[x+4.6,y],[x+4.6,y+1],[x,y+3.2]],'#5a5650',OL,.4);
  g.strokeStyle='#2a2622';g.lineWidth=.35;g.beginPath();g.moveTo(x-2.6,y-.6);g.lineTo(x-1,y+.4);g.lineTo(x-1.6,y+1.4);g.stroke();
  poly(g,[[x-2.4,y-.2],[x,y-1.3],[x+2.4,y-.2],[x,y+1]],'#5a4a3a',OL,.4);g.fillStyle='#2a2018';for(const[a,b]of[[-1.5,-.2],[1.5,-.2],[0,-.8],[0,.5]])g.fillRect(x+a-.3,y+b-.25,.6,.5);}
function lampPole(g,x,yb,yt,wb,wt,r,col){col=col||['#5a6064','#3a3f42','#26292b'];
  poly(g,[[x-wb/2,yb],[x-wt/2,yt],[x+wt/2,yt],[x+wb/2,yb]],lgrad(g,x-wb/2,0,x+wb/2,0,col),OL,.7);
  g.strokeStyle='rgba(220,225,225,0.18)';g.lineWidth=.4;g.beginPath();g.moveTo(x-wb/2+.6,yb-1);g.lineTo(x-wt/2+.5,yt+1);g.stroke();
  lampRust(g,x,yt,yb,wb,r,1.4);}
function cobraHead(g,x,y,r,broken){// housing hanging from the arm end
  poly(g,[[x-4,y],[x-2.6,y-1.8],[x+3.2,y-1.6],[x+4.6,y+.2],[x+3.6,y+1.4],[x-3.2,y+1.2]],lgrad(g,0,y-2,0,y+1.5,['#4e5458','#33383b']),OL,.6);
  lampRust(g,x,y-1.6,y+1.2,7,r,.8);
  if(broken){poly(g,[[x-3,y+1.2],[x+3.4,y+1.4],[x+2.6,y+2.1],[x-2.4,y+1.9]],'#141210');g.fillStyle='rgba(170,190,195,0.7)';for(const sx of[-2,-.4,1.4]){poly(g,[[x+sx,y+1.3],[x+sx+.7,y+1.35],[x+sx+.3,y+2.6]],'rgba(170,190,195,0.6)');}}
  else{poly(g,[[x-3,y+1.2],[x+3.4,y+1.4],[x+2.6,y+2.3],[x-2.4,y+2]],'#6a6448',OL,.4);g.fillStyle='rgba(255,240,200,0.25)';g.fillRect(x-1.6,y+1.5,2.4,.5);}}
function lampHD(v){v=((v|0)%7+7)%7;const fallen=v===4,LW=fallen?64:40,BX=LW/2-2,BY=58;
  return hdSprite('lamp2_'+v,LW,60,g=>{const r=mulberry(9100+v*131);
    if(fallen){// stump with a jagged top, the rest of the pole lying in the dirt pointing up-screen-right
      g.save();const ex=BX+30,ey=42;const a=Math.atan2(ey-(BY-2),ex-(BX+3));
      g.translate(BX+3,BY-2);g.rotate(a);const L=Math.hypot(ex-BX-3,ey-BY+2);
      rrect(g,1,.6,L,2.2,1,'rgba(0,0,0,0.28)');
      rrect(g,0,-1.3,L,2.6,.8,lgrad(g,0,-1.3,0,1.3,['#5a6064','#3a3f42','#26292b']),OL,.6);lampRust(g,L/2,-1.3,1.3,L,r,1.4);
      g.restore();
      cobraHead(g,ex+2,ey-1.5,r,true);
      g.strokeStyle=OL;g.lineWidth=1.6;g.beginPath();g.moveTo(ex-1,ey);g.quadraticCurveTo(ex+1,ey-3,ex+2.5,ey-2.5);g.stroke();g.strokeStyle='#4a5054';g.lineWidth=.8;g.stroke();
      lampFooting(g,BX,BY,r);lampPole(g,BX,BY-1,BY-17,2.8,2.6,r);
      poly(g,[[BX-1.4,BY-17],[BX-.6,BY-19.5],[BX,BY-17.6],[BX+.7,BY-20.4],[BX+1.4,BY-17]],'#3a3f42',OL,.5);
      g.fillStyle='#8a5a32';g.fillRect(BX-.4,BY-18.6,.6,1.2);
      lampWeeds(g,BX,BY+.5,r,9);lampWeeds(g,BX+16,BY-6,r,6);return;}
    lampFooting(g,BX,BY,r);
    g.save();g.translate(BX,BY);const lean=v===1?.12:v===6?.24:0;g.rotate(lean);g.translate(-BX,-BY);
    if(v===5){// old ornamental double-globe post: fluted base, tapered column, crossbar, two globes
      poly(g,[[BX-3,BY-1],[BX-2.2,BY-7],[BX+2.2,BY-7],[BX+3,BY-1]],lgrad(g,BX-3,0,BX+3,0,['#4a5038','#2e3424','#1e2218']),OL,.6);
      for(const dx of[-1.2,0,1.2]){g.strokeStyle='rgba(10,12,8,0.6)';g.lineWidth=.35;g.beginPath();g.moveTo(BX+dx,BY-1.5);g.lineTo(BX+dx*.8,BY-6.6);g.stroke();}
      lampPole(g,BX,BY-7,BY-44,2.2,1.6,r,['#4a5038','#2e3424','#1e2218']);
      rrect(g,BX-8,BY-45.5,16,1.6,.6,'#2e3424',OL,.5);
      for(const[gx,ok]of[[BX-7,true],[BX+7,false]]){rrect(g,gx-.7,BY-48,1.4,2.6,.3,'#2e3424',OL,.4);
        if(ok){ell(g,gx,BY-51,2.7,3.1,lgrad(g,gx-2,BY-54,gx+2,BY-48,['#d8d0b0','#9a9478','#6a6650']),OL,.5);g.fillStyle='rgba(255,255,240,0.45)';g.fillRect(gx-1.4,BY-53,.8,1.4);rrect(g,gx-1,BY-54.6,2,.9,.3,'#2e3424',OL,.35);}
        else{poly(g,[[gx-2.4,BY-48.6],[gx-2,BY-50.6],[gx-.8,BY-49.4],[gx,BY-51.4],[gx+1,BY-49.6],[gx+2.4,BY-50.2],[gx+2.4,BY-48.6]],'#6a6650',OL,.45);ell(g,gx,BY-48.8,1.8,.6,'#141210');}}
      // creeper climbing the column
      g.strokeStyle='#4e5a2a';g.lineWidth=.55;g.beginPath();g.moveTo(BX-1.5,BY-1);for(let y=BY-3;y>BY-26;y-=3)g.lineTo(BX+((y/3)%2?1.3:-1.3),y);g.stroke();
      g.fillStyle='#6a7438';for(let y=BY-3;y>BY-26;y-=2.2)g.fillRect(BX+(r()-.5)*3,y,1,.8);}
    else{lampPole(g,BX,BY-1,BY-50,2.8,2,r);
      // arm: a curved outrigger to the head; bent down on v3, a stub on v2
      g.strokeStyle=OL;g.lineWidth=2.2;g.beginPath();g.moveTo(BX,BY-49);
      if(v===2){g.quadraticCurveTo(BX+1.5,BY-53,BX+5,BY-53.4);}else if(v===3){g.quadraticCurveTo(BX+4,BY-54,BX+8,BY-49);g.lineTo(BX+9,BY-44);}else g.quadraticCurveTo(BX+2,BY-54,BX+8,BY-53);
      g.stroke();g.strokeStyle='#4a5054';g.lineWidth=1.2;g.stroke();
      if(v===2){g.strokeStyle='#8a5a32';g.lineWidth=.5;g.beginPath();g.moveTo(BX+5,BY-53.4);g.lineTo(BX+5.6,BY-52.6);g.stroke();
        g.strokeStyle='#1a1614';g.lineWidth=.45;g.beginPath();g.moveTo(BX+5,BY-53);g.bezierCurveTo(BX+6,BY-48,BX+3.5,BY-44,BX+5,BY-40);g.stroke();}
      else if(v===3){cobraHead(g,BX+9.6,BY-42.4,r,true);}
      else cobraHead(g,BX+10.5,BY-52.6,r,v!==0||r()<.7);}
    g.restore();
    // a scrap of old bill poster and the electrical hatch
    if(v!==5){rrect(g,BX-1,BY-14,2,3,.3,'#3a3f42',OL,.35);g.fillStyle='rgba(205,190,150,0.6)';g.fillRect(BX-1.2,BY-26,2.4,3.4);g.fillStyle='rgba(120,60,40,0.5)';g.fillRect(BX-.8,BY-25.2,1.6,.5);}
    lampWeeds(g,BX,BY+.6,r,v===6||v===3?10:5);},0,1);}

// ---------- cracked sidewalks and asphalt (overlay on the ground diamond) ----------
// u,v in [0,1] across the tile -> iso diamond with its top corner at (16,0)
function crackImg(kind,v){return pre('crk'+kind+v,Math.round(32*K),Math.round(16*K),g=>{g.scale(K,K);const r=mulberry(7300+v*97+kind*5011);
  const D=(u,w)=>[16+16*(u-w),8*(u+w)];g.save();g.beginPath();g.moveTo(16,0);g.lineTo(32,8);g.lineTo(16,16);g.lineTo(0,8);g.closePath();g.clip();
  const crack=(u,w,len,branch)=>{let a=r()*6.283;const pts=[D(u,w)];for(let s=0;s<len;s++){a+=(r()-.5)*1.1;u+=Math.cos(a)*.09;w+=Math.sin(a)*.09;pts.push(D(u,w));
      if(branch&&r()<.18)crack(u,w,2+Math.floor(r()*3),false);}
    g.strokeStyle='rgba(16,12,9,0.62)';g.lineWidth=.55;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.stroke();
    g.strokeStyle='rgba(235,225,200,0.16)';g.lineWidth=.3;g.beginPath();g.moveTo(pts[0][0]+.4,pts[0][1]+.3);for(const p of pts)g.lineTo(p[0]+.4,p[1]+.3);g.stroke();return pts;};
  const tuft=(x,y,n)=>{const C=['#5e5a30','#7a7440','#4a4a28','#6a6a36'];g.lineWidth=.4;for(let k=0;k<n;k++){const bx=x+(r()-.5)*2.4,h=1+r()*2.6,l=(r()-.5)*1.8;g.strokeStyle=C[Math.floor(r()*4)];g.beginPath();g.moveTo(bx,y);g.quadraticCurveTo(bx+l*.3,y-h*.6,bx+l,y-h);g.stroke();}};
  if(kind===0){// sidewalk slabs: heaved corners, broken-out chunks, weeds in every seam, grime
    const nc=1+Math.floor(r()*3);let last=null;for(let k=0;k<nc;k++)last=crack(r(),r(),4+Math.floor(r()*5),true);
    if(r()<.45){const cu=r()<.5?.08:.72,cw=r()<.5?.08:.72,q=[D(cu,cw),D(cu+.22+r()*.1,cw),D(cu+.2,cw+.24),D(cu,cw+.2+r()*.1)];
      poly(g,q,'rgba(78,62,44,0.85)');poly(g,q,null,'rgba(16,12,9,0.6)',.4);g.fillStyle='rgba(150,140,120,0.5)';for(let i=0;i<4;i++){const p=D(cu+r()*.25,cw+r()*.25);g.fillRect(p[0],p[1],.8,.5);}}
    if(r()<.4){g.strokeStyle='rgba(16,12,9,0.35)';g.lineWidth=.45;const a=D(0,.5),b=D(1,.5);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
    if(last)for(let k=0;k<last.length;k+=2)if(r()<.55)tuft(last[k][0],last[k][1]+.3,2+Math.floor(r()*3));
    for(let k=0;k<3;k++){const p=D(r(),r()),gr=g.createRadialGradient(p[0],p[1],0,p[0],p[1],2+r()*4);gr.addColorStop(0,'rgba(40,30,20,0.18)');gr.addColorStop(1,'rgba(40,30,20,0)');g.fillStyle=gr;g.fillRect(0,0,32,16);}}
  else{// asphalt: long branching cracks, alligator patches, potholes with gravel, wind-blown sand
    const nc=1+Math.floor(r()*2);for(let k=0;k<nc;k++)crack(r(),r(),6+Math.floor(r()*6),true);
    if(r()<.35){const cu=.25+r()*.5,cw=.25+r()*.5;for(let i=0;i<5;i++){const a=D(cu+(r()-.5)*.3,cw+(r()-.5)*.3);g.strokeStyle='rgba(16,12,9,0.45)';g.lineWidth=.4;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0]+(r()-.5)*4,a[1]+(r()-.5)*2);g.lineTo(a[0]+(r()-.5)*4,a[1]+(r()-.5)*2);g.stroke();}}
    if(r()<.3){const p=D(.3+r()*.4,.3+r()*.4),rx=2+r()*2.5,ry=rx*.5;ell(g,p[0],p[1],rx+.6,ry+.4,'rgba(60,52,44,0.7)');ell(g,p[0],p[1]+.2,rx,ry,'#1e1a16');ell(g,p[0]+.3,p[1]+.4,rx*.7,ry*.6,'rgba(90,74,54,0.8)');
      g.fillStyle='rgba(150,140,125,0.7)';for(let i=0;i<6;i++)g.fillRect(p[0]+(r()-.5)*rx*1.6,p[1]+(r()-.5)*ry*1.4,.5,.4);if(r()<.5)tuft(p[0]+rx*.6,p[1]+ry*.4,3);}
    if(r()<.4){const p=D(r(),r()),gr=g.createRadialGradient(p[0],p[1],0,p[0],p[1],5+r()*6);gr.addColorStop(0,'rgba(160,136,96,0.38)');gr.addColorStop(1,'rgba(160,136,96,0)');g.fillStyle=gr;g.fillRect(0,0,32,16);}}
  g.restore();});}
function drawGroundDecay(id,h,sx,sy){let kind=-1;if(id===T.WALK)kind=0;else if(id===T.ASPH||id===T.LINEH||id===T.LINEV)kind=1;if(kind<0)return;
  const q=(h>>>6)&255;if(q>(kind===0?150:105))return;ctx.drawImage(crackImg(kind,q&7),RP(sx-16),RP(sy),32,16);}
// ---------- raised isometric sidewalk curb along asphalt road seams (mk()-cached) & back-alley cobwebs ----------
function isAsphRoad(t){return t===T.ASPH||t===T.LINEH||t===T.LINEV||t===T.CROSSH||t===T.CROSSV;}
const CURB_C=new Map(),QART_C=new Map();
RESIZE.push(()=>{CURB_C.clear();QART_C.clear();});
function curbSpr(dir){const key=dir+'_'+K;let c=CURB_C.get(key);if(c)return c;
  const sc=Math.max(2,Math.ceil(K*1.5)),LW=36,LH=20;
  c=mk(Math.ceil(LW*sc),Math.ceil(LH*sc),g=>{g.scale(sc,sc);g.translate(18,2);
    const e=[[0,0,16,8,0,-1,1],[16,8,0,16,.5,1.2,0],[0,16,-16,8,-.5,1.2,0],[-16,8,0,0,0,-1,1]][dir];
    const [ax,ay,bx,by,dx,dy,lit]=e;
    // ground-contact multiply gutter shadow on asphalt side
    g.save();g.globalCompositeOperation='multiply';
    g.strokeStyle='rgba(16,13,10,0.52)';g.lineWidth=2.4;g.lineCap='butt';
    g.beginPath();g.moveTo(ax+dx*1.1,ay+dy*1.1);g.lineTo(bx+dx*1.1,by+dy*1.1);g.stroke();
    g.restore();
    // crisp dark ink outline + weathered concrete curbstone body
    g.strokeStyle='#17110c';g.lineWidth=2.0;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();
    g.strokeStyle=lit?'#9c9688':'#726d63';g.lineWidth=1.35;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();
    // top-left sunlit bevel highlight
    g.strokeStyle=lit?'rgba(232,224,208,0.58)':'rgba(182,175,160,0.34)';g.lineWidth=.5;
    g.beginPath();g.moveTo(ax,ay-.35);g.lineTo(bx,by-.35);g.stroke();
    // concrete slab expansion joints
    g.strokeStyle='rgba(23,17,12,0.65)';g.lineWidth=.55;
    for(const t of[.33,.67]){const jx=ax+(bx-ax)*t,jy=ay+(by-ay)*t;g.beginPath();g.moveTo(jx-.3,jy-.7);g.lineTo(jx+.3,jy+.7);g.stroke();}
  });c.lw=LW;c.lh=LH;CURB_C.set(key,c);return c;}
function drawSidewalkCurb(id,tx,ty,sx,sy){if(id!==T.WALK)return;
  if(isAsphRoad(tileW(tx,ty-1))){const c=curbSpr(0);ctx.drawImage(c,RP(sx-18),RP(sy-2),c.lw,c.lh);}
  if(isAsphRoad(tileW(tx+1,ty))){const c=curbSpr(1);ctx.drawImage(c,RP(sx-18),RP(sy-2),c.lw,c.lh);}
  if(isAsphRoad(tileW(tx,ty+1))){const c=curbSpr(2);ctx.drawImage(c,RP(sx-18),RP(sy-2),c.lw,c.lh);}
  if(isAsphRoad(tileW(tx-1,ty))){const c=curbSpr(3);ctx.drawImage(c,RP(sx-18),RP(sy-2),c.lw,c.lh);}}

// ---------- faded, cracked white thermoplastic crosswalk stripes (mk()-cached) ----------
// axis: 'h' = road runs along X (stripes along X across Y), 'v' = road runs along Y (stripes along Y across X)
function crosswalkSpr(axis,v){const vi=v&3,key='cw_'+axis+'_'+vi+'_'+K;let c=QART_C.get(key);if(c)return c;
  const sc=Math.max(2,Math.ceil(K*1.5)),LW=32,LH=16;
  c=mk(Math.ceil(LW*sc),Math.ceil(LH*sc),g=>{g.scale(sc,sc);
    const r=mulberry(7919+(axis==='h'?131:577)+vi*97);
    const D=(u,w)=>[16+16*(u-w),8*(u+w)];
    const quad=(u0,w0,u1,w1,col)=>{const a=D(u0,w0),b=D(u1,w0),q=D(u1,w1),d=D(u0,w1);
      g.fillStyle=col;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(q[0],q[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();};
    g.save();g.beginPath();g.moveTo(16,0);g.lineTo(32,8);g.lineTo(16,16);g.lineTo(0,8);g.closePath();g.clip();
    // 3 weathered continental zebra bars per tile + subtle stop-bar edge
    const bars=[[0.08,0.28],[0.40,0.60],[0.72,0.92]];
    for(const[a,b]of bars){
      const col=r()<.5?'rgba(214,206,188,0.64)':'rgba(198,190,172,0.58)';
      if(axis==='h')quad(0.14,a,0.86,b,col);
      else quad(a,0.14,b,0.86,col);
      // faint top-left baked highlight along thermoplastic paint lip
      const hi='rgba(238,232,216,0.24)';
      if(axis==='h')quad(0.14,a,0.86,a+0.035,hi);
      else quad(a,0.14,a+0.035,0.86,hi);
    }
    // subtle chipped/cracked paint wear breaks (destination-out notches & tire-track wear)
    g.globalCompositeOperation='destination-out';
    for(let k=0;k<11;k++){
      const u=r(),w=r(),du=.06+r()*.14,dw=.06+r()*.14;
      quad(u,w,Math.min(1,u+du),Math.min(1,w+dw),'rgba(0,0,0,'+(0.35+r()*0.55).toFixed(2)+')');
    }
    // jagged asphalt cracks cutting through the thermoplastic paint
    g.strokeStyle='rgba(0,0,0,0.85)';g.lineWidth=.55;
    for(let k=0;k<2;k++){let u=r(),w=r();g.beginPath();const p0=D(u,w);g.moveTo(p0[0],p0[1]);
      for(let s=0;s<4;s++){u+=(r()-.5)*.28;w+=(r()-.5)*.28;const p=D(u,w);g.lineTo(p[0],p[1]);}g.stroke();}
    // multiply grime / tire-streak weathering over remaining paint
    g.globalCompositeOperation='source-atop';
    for(let k=0;k<3;k++){const p=D(r(),r()),gr=g.createRadialGradient(p[0],p[1],0,p[0],p[1],3+r()*5);
      gr.addColorStop(0,'rgba(44,36,28,0.36)');gr.addColorStop(1,'rgba(44,36,28,0)');g.fillStyle=gr;g.fillRect(0,0,32,16);}
    g.restore();
  });c.lw=LW;c.lh=LH;QART_C.set(key,c);return c;}
function drawCrosswalk(id,tx,ty,h,sx,sy){if(!isAsphRoad(id))return;
  const t=townAt(tx,ty);if(!t||!t.crosswalks)return;
  const axis=t.crosswalks.get(tx+','+ty);if(!axis)return;
  const c=crosswalkSpr(axis,(h>>>4)&3);ctx.drawImage(c,RP(sx-16),RP(sy),c.lw,c.lh);}

// ---------- v10.130 high-detail mk()-cached weathered road sign variants ----------
// kind: 0 = Stop Sign (octagonal faded red), 1 = Speed Limit (vertical weathered white/grey),
//       2 = Street-Name / One-Way Blade (crossed green/white corner blades), 3 = Quarantine / Biohazard Warning (yellow/black hazard diamond)
function roadSignSpr(kind,v){const vi=(v>>>2)&3,kd=kind&3,key='rsg_'+kd+'_'+vi+'_'+K;let c=QART_C.get(key);if(c)return c;
  const sc=Math.max(2,Math.ceil(K*1.8)),LW=28,LH=38,ox=14,oy=33;
  c=mk(Math.ceil(LW*sc),Math.ceil(LH*sc),g=>{g.scale(sc,sc);
    const INK='#17110c',r=mulberry(9311+kd*733+vi*97);
    const tilt=((vi&1)?1:-1)*(0.025+r()*0.04);
    // ground-contact multiply AO shadow + small cracked concrete post footing
    g.save();g.globalCompositeOperation='multiply';
    g.fillStyle='rgba(14,12,10,0.44)';g.beginPath();g.ellipse(ox+1.2,oy+1.1,5.2,2.0,0,0,7);g.fill();
    g.restore();
    poly(g,[[ox-2.8,oy],[ox,oy-1.3],[ox+2.8,oy],[ox,oy+1.3]],'#7c776e',INK,.45);
    poly(g,[[ox-2.8,oy],[ox,oy+1.3],[ox,oy+2.0],[ox-2.8,oy+.7]],'#56524b',INK,.4);
    // thin rusted galvanized steel post (slight post-apocalyptic tilt)
    g.save();g.translate(ox,oy);g.rotate(tilt);
    const postH=kd===2?25:21;
    rrect(g,-.85,-postH,1.7,postH+.4,.25,lgrad(g,-.9,0,.9,0,['#868b8e','#54595c','#2c3032']),INK,.5);
    // top-left highlight & rust streaks on post
    g.fillStyle='rgba(230,235,232,0.28)';g.fillRect(-.55,-postH+1,.35,postH-2);
    for(let k=0;k<3;k++){g.fillStyle='rgba(142,64,24,0.68)';g.fillRect(-.65,-3-r()*(postH-5),1.1,1.6+r()*2.2);}

    if(kd===0){
      // 0: Octagonal faded red STOP sign with chipped white border
      const cy=-20.5,R=6.2,Ri=5.2;
      const oct=(rad)=>{const pts=[];for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;pts.push([Math.cos(a)*rad,cy+Math.sin(a)*rad]);}return pts;};
      poly(g,oct(R),lgrad(g,-R,cy-R,R,cy+R,['#b24034','#8c2820','#681c16']),INK,.7);
      // chipped off-white inner border
      const inner=oct(Ri);
      g.strokeStyle='rgba(222,214,196,0.82)';g.lineWidth=.85;g.beginPath();g.moveTo(inner[0][0],inner[0][1]);
      for(let i=1;i<inner.length;i++)g.lineTo(inner[i][0],inner[i][1]);g.closePath();g.stroke();
      // top-left sun-faded highlight sheen
      g.fillStyle='rgba(245,226,204,0.16)';g.beginPath();g.arc(-1.8,cy-2.2,3.4,0,7);g.fill();
      // crisp stenciled "STOP" letterforms (pixel-sharp geometric strokes)
      g.fillStyle='rgba(228,220,204,0.86)';
      g.fillRect(-3.6,cy-1.3,1.5,.55);g.fillRect(-3.6,cy-.75,.55,.65);g.fillRect(-3.6,cy-.15,1.5,.55);g.fillRect(-2.65,cy+.4,.55,.65);g.fillRect(-3.6,cy+.95,1.5,.55);// S
      g.fillRect(-1.6,cy-1.3,1.6,.55);g.fillRect(-1.1,cy-.75,.6,2.25);// T
      g.strokeStyle='rgba(228,220,204,0.86)';g.lineWidth=.55;g.strokeRect(.45,cy-1.05,1.25,2.25);// O
      g.fillRect(2.25,cy-1.3,.55,2.8);g.fillRect(2.8,cy-1.3,1.0,.55);g.fillRect(3.3,cy-.75,.5,.85);g.fillRect(2.8,cy-.1,1.0,.5);// P
      // rust blooms, chipped edge & bullet hole
      for(let k=0;k<4;k++){g.fillStyle='rgba(116,46,18,0.72)';g.fillRect(-4+r()*7,cy-4+r()*7,1.1+r()*1.8,.7+r()*1.3);}
      ell(g,2.2,cy-2.6,.55,.55,'#14100d');ell(g,2.35,cy-2.5,.75,.75,null,'rgba(218,210,192,0.35)',.22);
    }else if(kd===1){
      // 1: Vertical weathered white/grey Speed Limit / Highway sign
      const cy=-20,w=8.8,h=11.4;
      rrect(g,-w/2,cy-h/2,w,h,.7,lgrad(g,-w/2,cy-h/2,w/2,cy+h/2,['#d4d0c4','#b4afa2','#8e897c']),INK,.7);
      // inner dark frame border
      rrect(g,-w/2+1,cy-h/2+1,w-2,h-2,.3,null,'#231e19',.55);
      // top-left highlight
      g.fillStyle='rgba(255,250,238,0.22)';g.fillRect(-w/2+1.2,cy-h/2+1.2,w-2.4,2.8);
      // "SPEED LIMIT" header bars
      g.fillStyle='#241f1a';g.fillRect(-2.6,cy-3.8,5.2,.85);g.fillRect(-2.1,cy-2.4,4.2,.75);
      // bold stenciled speed number ("25", "35", or "45")
      g.font='bold 4.8px sans-serif';g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='rgba(26,22,18,0.88)';g.fillText(['25','35','45','30'][vi],0,cy+1.9);
      // rust drips from mounting bolts & grime along bottom
      for(const by of[cy-4.6,cy+4.2]){ell(g,0,by,.4,.4,'#4a321e');g.fillStyle='rgba(128,56,22,0.55)';g.fillRect(-.25,by+.2,.5,1.8+r()*1.4);}
      for(let k=0;k<3;k++){g.fillStyle='rgba(110,50,20,0.58)';g.fillRect(-3.4+r()*6.2,cy-4+r()*8,1.2+r()*1.5,.7+r()*1.2);}
      if(vi&1)ell(g,-2.2,cy+2.8,.48,.48,'#14100d');
    }else if(kd===2){
      // 2: Crossed green/white Street-Name Blades + small faded One-Way plate at corner post
      // back blade angled along -iso axis (NE-SW)
      g.save();g.translate(0,-24.2);g.transform(1,-0.32,0,1,0,0);
      rrect(g,-7.5,-2.1,15,4.0,.45,lgrad(g,0,-2,0,2,['#3f6a47','#2c4e33','#1e3824']),INK,.6);
      rrect(g,-6.8,-1.5,13.6,2.8,.2,null,'rgba(218,216,204,0.55)',.35);
      g.fillStyle='rgba(222,220,208,0.72)';g.fillRect(-5.2,-.4,3.4,.85);g.fillRect(-1.0,-.4,5.4,.85);
      g.fillStyle='rgba(126,54,22,0.55)';g.fillRect(2.5,-1.5,2.2,1.6);
      g.restore();
      // front blade angled along +iso axis (NW-SE)
      g.save();g.translate(0,-21.4);g.transform(1,0.32,0,1,0,0);
      rrect(g,-8.0,-2.1,16,4.1,.45,lgrad(g,0,-2,0,2,['#46744e','#32583a','#223e28']),INK,.65);
      rrect(g,-7.2,-1.5,14.4,2.9,.2,null,'rgba(226,224,212,0.72)',.4);
      g.fillStyle='rgba(232,228,216,0.82)';g.fillRect(-5.6,-.45,4.8,.9);g.fillRect(.2,-.45,4.6,.9);
      g.fillStyle='rgba(130,56,22,0.6)';g.fillRect(-6.4,.3,2.4,1.2);
      g.restore();
      // small faded black/white One-Way arrow plate mounted just below blades
      if(vi<3){
        const oy2=-14.8;
        rrect(g,-4.8,oy2-1.8,9.6,3.6,.35,'#231f1b',INK,.55);
        g.fillStyle='rgba(218,214,202,0.82)';
        g.beginPath();g.moveTo(-3.4,oy2-.6);g.lineTo(1.2,oy2-.6);g.lineTo(1.2,oy2-1.2);g.lineTo(3.6,oy2);g.lineTo(1.2,oy2+1.2);g.lineTo(1.2,oy2+.6);g.lineTo(-3.4,oy2+.6);g.closePath();g.fill();
        g.fillStyle='rgba(128,54,20,0.52)';g.fillRect(-2.5,oy2-1.4,1.8,2.6);
      }
    }else{
      // 3: Quarantine / Biohazard Warning Sign (yellow/black hazard-striped diamond)
      const cy=-20.5,D=6.8;
      g.save();g.translate(0,cy);
      poly(g,[[0,-D],[D,0],[0,D],[-D,0]],lgrad(g,-D,-D,D,D,['#d4aa3c','#ab8328','#7c5d1a']),INK,.75);
      // inner dark warning border
      const Di=5.5;
      poly(g,[[0,-Di],[Di,0],[0,Di],[-Di,0]],null,'#1a1612',.75);
      // top-left baked highlight
      g.fillStyle='rgba(252,238,186,0.22)';poly(g,[[0,-Di+1],[Di-2,-1],[-1,-1],[-Di+2,-1]],'rgba(252,238,186,0.2)');
      // dark hazard trefoil / biohazard warning emblem
      g.fillStyle='#191512';
      ell(g,0,0,1.0,1.0,'#191512');
      for(let k=0;k<3;k++){const a=-Math.PI/2+k*2.094;
        g.beginPath();g.arc(Math.cos(a)*2.0,Math.sin(a)*2.0,1.45,0,7);g.fill();
        g.fillStyle='#ab8328';g.beginPath();g.arc(Math.cos(a)*2.45,Math.sin(a)*2.45,.82,0,7);g.fill();
        g.fillStyle='#191512';}
      // rust streaks & bullet hole
      for(let k=0;k<4;k++){g.fillStyle='rgba(126,52,18,0.68)';g.fillRect(-3.2+r()*5.4,-3.2+r()*5.4,1.1+r()*1.6,.8+r()*1.5);}
      ell(g,2.2,1.6,.52,.52,'#14100d');
      g.restore();
    }
    g.restore();
    // small weed tuft at footing
    g.strokeStyle='#5e5a30';g.lineWidth=.45;
    for(let k=0;k<3;k++){g.beginPath();g.moveTo(ox+(k-1)*1.3,oy+.5);g.lineTo(ox+(k-1)*2.1,oy-1.8-k*.4);g.stroke();}
  });c.lw=LW;c.lh=LH;c.ax=ox;c.ay=oy;QART_C.set(key,c);return c;}
function drawAlleyWeb(tx,ty,sx,sy){const t=townAt(tx,ty);if(!t||!t.webs||!t.webs.has(tx+','+ty))return;
  const cx=sx,cy=sy+8;ctx.save();ctx.strokeStyle='rgba(218,214,202,0.28)';ctx.lineWidth=.45;
  for(let i=0;i<6;i++){const a=i*1.047+(tx*3+ty)*.4;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*8.5,cy+Math.sin(a)*4.2);ctx.stroke();}
  for(const r of[.4,.72]){ctx.beginPath();for(let i=0;i<=6;i++){const a=i*1.047+(tx*3+ty)*.4,px=cx+Math.cos(a)*8.5*r,py=cy+Math.sin(a)*4.2*r;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();}
  ctx.restore();}

// ---------- v10.128 high-detail mk()-cached quarantine perimeter assets ----------
// 1. 90-degree perimeter fence corner (c: 0=NW, 1=NE, 2=SE, 3=SW; fm: 3=chain-link, 4=corrugated scrap)
function qcornerSpr(corner,fm){const key='qc_'+corner+'_'+fm+'_'+K;let c=QART_C.get(key);if(c)return c;
  const sc=Math.max(2,Math.ceil(K*1.8)),LW=36,LH=44,ox=18,oy=34;
  c=mk(Math.ceil(LW*sc),Math.ceil(LH*sc),g=>{g.scale(sc,sc);const INK='#17110c';
    const arm=(dx,dy)=>{
      const x0=ox,y0=oy,x1=ox+dx,y1=oy+dy,P=(t,z)=>[x0+(x1-x0)*t,y0+(y1-y0)*t-z];
      // multiply ground shadow along arm & outer post base
      g.save();g.globalCompositeOperation='multiply';g.strokeStyle='rgba(18,14,12,0.38)';g.lineWidth=3.2;
      g.beginPath();g.moveTo(x0,y0+1.2);g.lineTo(x1,y1+1.2);g.stroke();
      g.fillStyle='rgba(16,12,10,0.44)';g.beginPath();g.ellipse(x1,y1+1.2,3.0,1.4,0,0,7);g.fill();g.restore();
      const top=fm===4?19.5:19,armZ=23.4;
      const armDx=dx>0?-2.0:2.0,armDy=-.9;
      if(fm===4){
        const a0=P(0,1),a1=P(1,1),b1=P(1,top),b0=P(0,top);
        g.fillStyle='#6e533e';g.beginPath();g.moveTo(a0[0],a0[1]);g.lineTo(a1[0],a1[1]);g.lineTo(b1[0],b1[1]);g.lineTo(b0[0],b0[1]);g.closePath();g.fill();
        g.strokeStyle=INK;g.lineWidth=.65;g.stroke();
        for(let i=1;i<6;i++){const t=i/6,p=P(t,1),q=P(t,top);g.strokeStyle=i%2?'rgba(30,20,14,0.45)':'rgba(218,176,136,0.22)';g.lineWidth=.5;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}
        g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(b0[0],b0[1]);g.lineTo(b1[0],b1[1]);g.stroke();
        g.strokeStyle='#4c3c2c';g.lineWidth=.75;g.stroke();
      }else{
        const p0=P(0,top),p1=P(1,top);
        g.fillStyle='rgba(140,150,158,0.14)';g.beginPath();g.moveTo(P(0,1)[0],P(0,1)[1]);g.lineTo(P(1,1)[0],P(1,1)[1]);g.lineTo(p1[0],p1[1]);g.lineTo(p0[0],p0[1]);g.closePath();g.fill();
        g.strokeStyle='rgba(166,176,184,0.72)';g.lineWidth=.38;
        for(let i=0;i<=5;i++){const t=i/5,a1=P(t,1),a2=P(Math.min(1,t+.2),top),b1=P(t,top),b2=P(Math.min(1,t+.2),1);
          g.beginPath();g.moveTo(a1[0],a1[1]);g.lineTo(a2[0],a2[1]);g.moveTo(b1[0],b1[1]);g.lineTo(b2[0],b2[1]);g.stroke();}
        g.strokeStyle=INK;g.lineWidth=1.7;g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();
        g.strokeStyle='#7a8288';g.lineWidth=.95;g.stroke();
      }
      // outer end post with 1px top-left highlight & 45-degree barbed-wire arm
      const eb=P(1,0),et=P(1,top+1.2),etip=[et[0]+armDx,et[1]-(armZ-(top+1.2))+armDy];
      g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(eb[0],eb[1]);g.lineTo(et[0],et[1]);g.stroke();
      g.strokeStyle=fm===4?'#46382c':'#6a7278';g.lineWidth=1.5;g.stroke();
      g.strokeStyle='rgba(225,234,242,0.45)';g.lineWidth=.7;g.beginPath();g.moveTo(eb[0]-.6,eb[1]-.4);g.lineTo(et[0]-.6,et[1]+.3);g.stroke();
      g.strokeStyle=INK;g.lineWidth=1.35;g.beginPath();g.moveTo(et[0],et[1]);g.lineTo(etip[0],etip[1]);g.stroke();
      g.strokeStyle='#7a8084';g.lineWidth=.65;g.stroke();
      // 3 thin dark-ink barbed-wire strands along the arm with tiny barb ticks
      const cTop=P(0,top+1.2);
      for(const f of[.36,.68,1]){
        const s0=[cTop[0]+armDx*f,cTop[1]-(armZ-(top+1.2))*f+armDy*f];
        const s1=[et[0]+armDx*f,et[1]-(armZ-(top+1.2))*f+armDy*f];
        g.strokeStyle=INK;g.lineWidth=.42;g.beginPath();g.moveTo(s0[0],s0[1]);g.lineTo(s1[0],s1[1]);g.stroke();
        g.strokeStyle='#2c2620';g.lineWidth=.36;
        for(let k=1;k<=2;k++){const u=k/3,mx=s0[0]+(s1[0]-s0[0])*u,my=s0[1]+(s1[1]-s0[1])*u;
          g.beginPath();g.moveTo(mx-.65,my-.65);g.lineTo(mx+.65,my+.65);g.moveTo(mx+.55,my-.55);g.lineTo(mx-.55,my+.55);g.stroke();}
      }
      // diagonal tension brace
      const br0=P(.1,16),br1=P(.75,1.2);g.strokeStyle=INK;g.lineWidth=1.15;g.beginPath();g.moveTo(br0[0],br0[1]);g.lineTo(br1[0],br1[1]);g.stroke();
      g.strokeStyle='#5a6064';g.lineWidth=.55;g.stroke();};
    // arm vectors in iso screen space: +X = (+8,+4), -X = (-8,-4), +Y = (-8,+4), -Y = (+8,-4)
    const dirs=[[[8,4],[-8,4]],[[-8,-4],[-8,4]],[[-8,-4],[8,-4]],[[8,4],[8,-4]]][corner&3];
    // back arm first, then heavy corner stanchion, then front arm
    dirs.sort((a,b)=>a[1]-b[1]);
    arm(dirs[0][0],dirs[0][1]);
    // heavy thickened riveted corner bollard with concrete footing, 1px top-left highlight & barbed-wire Y-head
    g.save();g.globalCompositeOperation='multiply';g.fillStyle='rgba(16,12,10,0.46)';g.beginPath();g.ellipse(ox,oy+1.4,4.8,2.1,0,0,7);g.fill();g.restore();
    poly(g,[[ox-3.6,oy],[ox,oy-1.7],[ox+3.6,oy],[ox,oy+1.7]],'#6a655c',INK,.55);
    poly(g,[[ox-1.8,oy+.2],[ox-1.8,oy-20.8],[ox+1.8,oy-20.8],[ox+1.8,oy+.2]],lgrad(g,ox-1.8,0,ox+1.8,0,['#8c9296','#565c60','#303438']),INK,.7);
    // 1px top-left specular edge highlight
    g.strokeStyle='rgba(228,236,244,0.48)';g.lineWidth=.8;g.beginPath();g.moveTo(ox-1.25,oy-.5);g.lineTo(ox-1.25,oy-20.2);g.stroke();
    g.fillStyle='rgba(148,68,28,0.58)';g.fillRect(ox-1.0,oy-7,1.4,3.2);g.fillRect(ox-.2,oy-15.5,1.2,2.4);
    // barbed wire outrigger V-top
    g.strokeStyle=INK;g.lineWidth=1.45;g.beginPath();g.moveTo(ox,oy-20.2);g.lineTo(ox-2.8,oy-24.0);g.moveTo(ox,oy-20.2);g.lineTo(ox+2.8,oy-24.0);g.stroke();
    g.strokeStyle='#7a8084';g.lineWidth=.65;g.stroke();
    arm(dirs[1][0],dirs[1][1]);
  });c.lw=LW;c.lh=LH;c.ax=ox;c.ay=oy;QART_C.set(key,c);return c;}

// 2. Reinforced quarantine gateway post (concrete Jersey plinth + hazard-striped steel stanchion + rusted floodlight)
function qgateSpr(v){const key='qg_'+(v&1)+'_'+K;let c=QART_C.get(key);if(c)return c;
  const sc=Math.max(2,Math.ceil(K*1.8)),LW=26,LH=48,ox=13,oy=41;
  c=mk(Math.ceil(LW*sc),Math.ceil(LH*sc),g=>{g.scale(sc,sc);const INK='#17110c';
    g.save();g.globalCompositeOperation='multiply';g.fillStyle='rgba(14,12,10,0.48)';g.beginPath();g.ellipse(ox+1,oy+1.4,7.4,2.9,0,0,7);g.fill();g.restore();
    // concrete plinth base (unchanged footprint)
    poly(g,[[ox-5.2,oy-1],[ox,oy-3.4],[ox+5.2,oy-1],[ox,oy+1.4]],'#8c877c',INK,.55);
    poly(g,[[ox-5.2,oy-1],[ox,oy+1.4],[ox,oy+3.2],[ox-5.2,oy+.8]],'#5e5a52',INK,.55);
    poly(g,[[ox,oy+1.4],[ox+5.2,oy-1],[ox+5.2,oy+.8],[ox,oy+3.2]],'#48453e',INK,.55);
    // taller thickened steel I-beam stanchion
    poly(g,[[ox-2.6,oy-1.2],[ox-2.6,oy-29.5],[ox+2.6,oy-29.5],[ox+2.6,oy-1.2]],lgrad(g,ox-2.6,0,ox+2.6,0,['#848a8e','#4e5458','#2c3034']),INK,.75);
    // 1px top-left edge highlight
    g.strokeStyle='rgba(228,236,244,0.45)';g.lineWidth=.85;g.beginPath();g.moveTo(ox-1.9,oy-1.8);g.lineTo(ox-1.9,oy-28.8);g.stroke();
    // faded yellow/black hazard chevron band
    g.save();g.beginPath();g.rect(ox-2.1,oy-21.5,4.2,10.5);g.clip();
    g.fillStyle='#b89238';g.fillRect(ox-2.3,oy-22,4.6,11.5);
    g.fillStyle='#1c1814';for(let y=oy-22;y<oy-10;y+=2.8){g.beginPath();g.moveTo(ox-2.3,y);g.lineTo(ox+2.3,y+1.8);g.lineTo(ox+2.3,y+3.0);g.lineTo(ox-2.3,y+1.2);g.closePath();g.fill();}
    g.restore();
    // rust weathering + rivets
    g.fillStyle='rgba(138,60,24,0.62)';g.fillRect(ox-1.9,oy-8.5,1.8,3.6);g.fillRect(ox+.3,oy-26.5,1.4,2.8);
    // top rusted floodlight hood + dead amber beacon dome
    rrect(g,ox-3.6,oy-33.0,7.2,3.8,.8,lgrad(g,ox-3.5,0,ox+3.5,0,['#5e6468','#383c40']),INK,.65);
    ell(g,ox,oy-34.1,1.8,1.3,lgrad(g,ox-1,oy-35,ox+1,oy-33,['#d49a42','#7a4a18']),INK,.45);
    g.fillStyle='rgba(255,232,175,0.48)';g.fillRect(ox-.9,oy-34.8,.8,.65);
  });c.lw=LW;c.lh=LH;c.ax=ox;c.ay=oy;QART_C.set(key,c);return c;}

// 3. High-detail per-town Welcome & Quarantine entrance sign on twin rusted steel I-beam posts
function makeTownSignSprite(townName,seed,orient){
  const name=String(townName||'QUARANTINE').toUpperCase().trim()||'QUARANTINE';
  const ori=orient==='v'?'v':'u';
  const key='tsgn_'+name+'_'+ori+'_'+K+'_'+(UIF?1:0);
  let c=QART_C.get(key);if(c)return c;
  const sc=Math.max(3,Math.ceil(K*2.5)),LW=56,LH=58,ox=28,oy=44;
  const skewY=ori==='v'?-0.5:0.5;
  c=mk(Math.ceil(LW*sc),Math.ceil(LH*sc),g=>{
    g.scale(sc,sc);
    const INK='#1e1b18',r=mulberry(((seed|0)||4091)^0x5a3c9e1b);
    const postX=[-11.5,11.5],postH=27.5,boardZ=21.5;
    // 1. Soft multiply ground-contact AO under twin concrete footers & connecting span
    g.save();g.globalCompositeOperation='multiply';
    g.strokeStyle='rgba(16,12,10,0.18)';g.lineWidth=3.6;g.lineCap='round';
    g.beginPath();g.moveTo(ox+postX[0],oy+postX[0]*skewY+1.4);g.lineTo(ox+postX[1],oy+postX[1]*skewY+1.4);g.stroke();
    for(const px of postX){
      const gx=ox+px,gy=oy+px*skewY+1.4;
      g.fillStyle='rgba(18,14,10,0.28)';g.beginPath();g.ellipse(gx+.4,gy,5.6,2.5,0,0,7);g.fill();
      g.fillStyle='rgba(14,10,8,0.44)';g.beginPath();g.ellipse(gx,gy-.1,3.8,1.7,0,0,7);g.fill();
    }
    g.restore();
    // 2. Twin cracked concrete footers & rusted steel I-beam posts (back post first)
    const posts=postX.map(px=>({px,gx:ox+px,gy:oy+px*skewY})).sort((a,b)=>a.gy-b.gy);
    for(const p of posts){
      const{gx,gy}=p;
      // cracked concrete footer plinth
      poly(g,[[gx-3.8,gy-.4],[gx,gy-2.2],[gx+3.8,gy-.4],[gx,gy+1.4]],'#888276',INK,.55);
      poly(g,[[gx-3.8,gy-.4],[gx,gy+1.4],[gx,gy+3.1],[gx-3.8,gy+1.3]],'#605b52',INK,.55);
      poly(g,[[gx,gy+1.4],[gx+3.8,gy-.4],[gx+3.8,gy+1.3],[gx,gy+3.1]],'#47433c',INK,.55);
      // 1px top-left concrete bevel highlight & cracks
      g.strokeStyle='rgba(234,228,214,0.38)';g.lineWidth=.55;
      g.beginPath();g.moveTo(gx-3.4,gy-.4);g.lineTo(gx,gy-1.95);g.stroke();
      g.strokeStyle='rgba(24,20,16,0.55)';g.lineWidth=.4;
      g.beginPath();g.moveTo(gx-1.8,gy-.5);g.lineTo(gx-.6,gy+.2);g.lineTo(gx-1.1,gy+1.4);
      g.moveTo(gx+1.4,gy-.6);g.lineTo(gx+2.1,gy+.4);g.stroke();
      // bolted steel base flange plate
      poly(g,[[gx-2.1,gy-.6],[gx,gy-1.5],[gx+2.1,gy-.6],[gx,gy+.3]],'#3c3e40',INK,.45);
      // rusted steel I-beam post
      rrect(g,gx-1.2,gy-postH,2.4,postH-.4,.35,lgrad(g,gx-1.2,0,gx+1.2,0,['#848a8e','#545a5e','#2e3236']),INK,.65);
      // I-beam center web groove
      g.fillStyle='rgba(20,18,16,0.36)';g.fillRect(gx-.28,gy-postH+.6,.56,postH-1.4);
      // 1px top-left edge specular highlight
      g.strokeStyle='rgba(232,240,248,0.5)';g.lineWidth=.65;
      g.beginPath();g.moveTo(gx-.75,gy-1.2);g.lineTo(gx-.75,gy-postH+.6);g.stroke();
      // rust patches on post
      g.fillStyle='rgba(138,58,22,0.62)';
      g.fillRect(gx-.9,gy-6.5,1.5,3.4);
      g.fillRect(gx-.2,gy-14.5,1.1,2.6);
      // base weeds
      g.strokeStyle='#5a5630';g.lineWidth=.48;
      for(let k=0;k<3;k++){g.beginPath();g.moveTo(gx+(k-1)*1.9,gy+1.5);g.lineTo(gx+(k-1)*2.7+(r()-.5)*.8,gy-1.1-r()*1.4);g.stroke();}
    }
    // 3. Isometric-skewed municipal & quarantine signboard
    const tilt=((r()<.5?-1:1)*(1.0+r()*1.1))*Math.PI/180;
    const BW=36,BH=18.8,hx=-BW/2,hy=-BH/2;
    g.save();
    g.translate(ox,oy-boardZ);
    g.transform(1,skewY,0,1,0,0);
    g.rotate(tilt);
    // bolted steel mounting brackets clamping board to twin posts
    for(const bx of postX){
      rrect(g,bx-1.5,hy-1.2,3.0,2.2,.35,'#3a3834',INK,.5);
      rrect(g,bx-1.5,hy+BH-1.0,3.0,2.2,.35,'#3a3834',INK,.5);
      ell(g,bx,hy-.3,.42,.42,'#6a4a2e',INK,.25);
      ell(g,bx,hy+BH+.3,.42,.42,'#6a4a2e',INK,.25);
    }
    // 3D sheet-metal backing depth edge
    rrect(g,hx+.85,hy+.85,BW,BH,1.0,'#24201c',INK,.6);
    // outer riveted steel frame
    rrect(g,hx,hy,BW,BH,1.0,lgrad(g,hx,hy,hx,hy+BH,['#4f4c47','#373430','#24211e']),INK,.75);
    // inner municipal + quarantine plate (clipped)
    const ix=hx+1.1,iy=hy+1.1,iw=BW-2.2,ih=BH-2.2;
    const h1=3.9,h2=8.4,qh=ih-h1-h2;
    const isGreen=r()<.58;
    const topCols=isGreen?['#32533c','#274230']:['#30465a','#253748'];
    const midCols=isGreen?['#294532','#1d3324']:['#26394b','#1c2b39'];
    g.save();
    g.beginPath();g.roundRect(ix,iy,iw,ih,.45);g.clip();
    // top header band
    g.fillStyle=lgrad(g,ix,iy,ix,iy+h1,topCols);g.fillRect(ix,iy,iw,h1);
    // main town name plate
    g.fillStyle=lgrad(g,ix,iy+h1,ix,iy+h1+h2,midCols);g.fillRect(ix,iy+h1,iw,h2);
    // subtle chipped white inner municipal border
    g.strokeStyle='rgba(228,222,204,0.78)';g.lineWidth=.5;
    g.strokeRect(ix+.65,iy+.6,iw-1.3,h1+h2-1.15);
    // break tiny chips out of the white border
    g.fillStyle=midCols[0];
    for(let k=0;k<4;k++){const cx_=ix+2+r()*(iw-4),cy_=k<2?iy+.35:iy+h1+h2-.85;g.fillRect(cx_,cy_,1.2+r()*1.6,.65);}
    // thin header divider line
    g.strokeStyle='rgba(224,218,200,0.42)';g.lineWidth=.35;
    g.beginPath();g.moveTo(ix+1.2,iy+h1);g.lineTo(ix+iw-1.2,iy+h1);g.stroke();
    // "WELCOME TO" stenciled header text
    const fontFam=UIF?'DBUI':'sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.font='bold 2.55px '+fontFam;
    g.fillStyle='rgba(14,12,10,0.55)';g.fillText('WELCOME TO',0.22,iy+h1*.54+.24);
    g.fillStyle='#e8e2ce';g.fillText('WELCOME TO',0,iy+h1*.54);
    // Main Town Name auto-scaled stenciled typography
    const maxW=iw-3.0;
    let fs=6.1;
    g.font='bold '+fs.toFixed(2)+'px '+fontFam;
    let tw=g.measureText(name).width;
    if(tw>maxW){fs=Math.max(3.55,fs*(maxW/tw));g.font='bold '+fs.toFixed(2)+'px '+fontFam;tw=g.measureText(name).width;}
    const sxT=tw>maxW?maxW/tw:1;
    const ny=iy+h1+h2*.53;
    g.save();g.translate(0,ny);if(sxT<1)g.scale(sxT,1);
    g.fillStyle='rgba(14,10,8,0.62)';g.fillText(name,.28,.32);
    g.fillStyle='#f2ebd6';g.fillText(name,0,0);
    g.restore();
    // Bottom bolted-on yellow-and-black quarantine warning strip
    const qy=iy+h1+h2;
    g.fillStyle=lgrad(g,ix,qy,ix,qy+qh,['#cfa32e','#b38820','#8f6a18']);
    g.fillRect(ix,qy,iw,qh);
    // hazard chevron end-caps on left & right of warning strip
    const capW=3.8;
    for(const cx0 of[ix,ix+iw-capW]){
      g.save();g.beginPath();g.rect(cx0,qy,capW,qh);g.clip();
      g.fillStyle='#1f1c18';
      for(let s=-qh;s<capW+qh;s+=2.0){
        g.beginPath();g.moveTo(cx0+s,qy);g.lineTo(cx0+s+1.0,qy);g.lineTo(cx0+s+1.0-qh*.7,qy+qh);g.lineTo(cx0+s-qh*.7,qy+qh);g.closePath();g.fill();
      }
      g.restore();
    }
    // bolted seam line above quarantine strip
    g.strokeStyle=INK;g.lineWidth=.65;
    g.beginPath();g.moveTo(ix,qy);g.lineTo(ix+iw,qy);g.stroke();
    // quarantine warning stenciled text
    const warnTxt=r()<.55?'QUARANTINE ZONE':'BIOHAZARD - KEEP OUT';
    const wMax=iw-capW*2-1.8;
    let wfs=2.7;g.font='bold '+wfs.toFixed(2)+'px '+fontFam;
    let wtw=g.measureText(warnTxt).width;
    if(wtw>wMax){wfs=Math.max(1.9,wfs*(wMax/wtw));g.font='bold '+wfs.toFixed(2)+'px '+fontFam;wtw=g.measureText(warnTxt).width;}
    const wsx=wtw>wMax?wMax/wtw:1;
    g.save();g.translate(0,qy+qh*.54);if(wsx<1)g.scale(wsx,1);
    g.fillStyle=r()<.5?'#8a1d17':'#1f1c18';
    g.fillText(warnTxt,0,0);
    g.restore();
    // 4 small bolts on quarantine strip
    for(const[bx,by]of[[ix+capW+.7,qy+.95],[ix+iw-capW-.7,qy+.95],[ix+capW+.7,qy+qh-.95],[ix+iw-capW-.7,qy+qh-.95]]){
      ell(g,bx,by,.34,.34,'#3a3228',INK,.2);
    }
    // 4. Procedural Weathering: top-left sun-bleach, vertical rust streaks, chipped paint, bullet holes, grime
    // top-left baked highlight
    g.fillStyle=lgrad(g,ix,iy,ix+iw*.6,iy+ih*.6,['rgba(255,244,218,0.16)','rgba(255,244,218,0)']);
    g.fillRect(ix,iy,iw,ih);
    // vertical rust streaks dripping from top edge & rivets (multiply)
    g.save();g.globalCompositeOperation='multiply';
    for(let k=0;k<6+Math.floor(r()*3);k++){
      const rx=ix+1.5+r()*(iw-3),ry=k<3?iy:iy+h1+r()*2.5,rlen=3.2+r()*(ih-ry+iy-1),rw=.45+r()*.85;
      const gr=g.createLinearGradient(rx,ry,rx,ry+rlen);
      gr.addColorStop(0,'rgba(128,48,16,0.74)');gr.addColorStop(.6,'rgba(116,44,16,0.34)');gr.addColorStop(1,'rgba(116,44,16,0)');
      g.fillStyle=gr;g.fillRect(rx,ry,rw,rlen);
    }
    // bottom edge grime
    g.fillStyle=lgrad(g,0,iy+ih-3.6,0,iy+ih,['rgba(26,18,12,0)','rgba(26,18,12,0.42)']);
    g.fillRect(ix,iy+ih-3.6,iw,3.6);
    g.restore();
    // peeling/chipped paint patches revealing bare dark metal & rust edge
    for(let k=0;k<3+Math.floor(r()*3);k++){
      const edge=k%2===0;
      const px_=edge?(r()<.5?ix+r()*2.5:ix+iw-2.5-r()*2):ix+2+r()*(iw-5);
      const py_=edge?iy+r()*(ih-2):(r()<.5?iy+r()*1.8:iy+ih-2.4-r()*1.2);
      const pw=1.2+r()*2.4,ph=.7+r()*1.4;
      g.fillStyle='rgba(126,52,20,0.68)';
      g.beginPath();g.moveTo(px_-.3,py_);g.lineTo(px_+pw+.2,py_+r()*.4);g.lineTo(px_+pw*.85,py_+ph+.25);g.lineTo(px_+.2,py_+ph*.85);g.closePath();g.fill();
      g.fillStyle='#343230';
      g.beginPath();g.moveTo(px_,py_+.15);g.lineTo(px_+pw*.85,py_+r()*.35);g.lineTo(px_+pw*.7,py_+ph*.8);g.lineTo(px_+.2,py_+ph*.65);g.closePath();g.fill();
    }
    // 2-4 small dark bullet holes with metallic rim highlights (biased off the center text)
    const holes=2+Math.floor(r()*3);
    for(let k=0;k<holes;k++){
      const side=k%2===0?-1:1;
      const bx=side*(iw*.26+r()*(iw*.2)),by=iy+1.2+r()*(ih-2.4);
      ell(g,bx+.14,by+.14,.68,.68,null,'rgba(232,226,210,0.48)',.24);
      ell(g,bx,by,.48,.48,'#120e0b','rgba(110,48,20,0.65)',.18);
    }
    // corner dent crease OR subtle faded graffiti tag
    if(r()<.55){
      const right=r()<.5,dx0=right?ix+iw:ix,dy0=iy,sgn=right?-1:1;
      g.fillStyle='rgba(18,14,10,0.34)';
      g.beginPath();g.moveTo(dx0,dy0);g.lineTo(dx0+sgn*4.2,dy0);g.lineTo(dx0,dy0+3.6);g.closePath();g.fill();
      g.strokeStyle='rgba(230,224,210,0.32)';g.lineWidth=.4;
      g.beginPath();g.moveTo(dx0+sgn*4.2,dy0);g.lineTo(dx0,dy0+3.6);g.stroke();
    }else{
      // faded spray-painted warning mark in lower corner
      g.save();g.globalAlpha=.34;g.strokeStyle=r()<.6?'#a82c22':'#d8d2be';g.lineWidth=.55;g.lineCap='round';
      const gx_=ix+iw-5.2,gy_=iy+h1+h2-2.6;
      g.beginPath();g.moveTo(gx_-1.4,gy_-1.2);g.lineTo(gx_+1.4,gy_+1.2);g.moveTo(gx_+1.3,gy_-1.1);g.lineTo(gx_-1.3,gy_+1.1);g.stroke();
      g.restore();
    }
    g.restore();
    // outer frame rivets & 1px top-left bezel highlight
    for(const[rx,ry]of[[hx+.65,hy+.65],[hx+BW-.65,hy+.65],[hx+.65,hy+BH-.65],[hx+BW-.65,hy+BH-.65],[postX[0],hy+.65],[postX[1],hy+.65],[postX[0],hy+BH-.65],[postX[1],hy+BH-.65]]){
      ell(g,rx,ry,.35,.35,'#5e4028',INK,.2);
      g.fillStyle='rgba(235,224,205,0.45)';g.fillRect(rx-.16,ry-.16,.16,.16);
    }
    g.strokeStyle='rgba(234,240,246,0.36)';g.lineWidth=.55;
    g.beginPath();g.moveTo(hx+.9,hy+BH-1.0);g.lineTo(hx+.9,hy+.9);g.lineTo(hx+BW-1.0,hy+.9);g.stroke();
    // crisp hand-inked outer outline
    rrect(g,hx,hy,BW,BH,1.0,null,INK,.78);
    g.restore();
  });
  c.lw=LW;c.lh=LH;c.ax=ox;c.ay=oy;QART_C.set(key,c);return c;
}
function qsignSpr(v){return makeTownSignSprite('QUARANTINE',8821+(v|0)*73,(v&1)?'v':'u');}

// 4. Breached perimeter rubble cap & bent torn fence post (walkable choke-point flank)
function qbreachSpr(v){const key='qb_'+(v&3)+'_'+K;let c=QART_C.get(key);if(c)return c;
  const sc=Math.max(2,Math.ceil(K*1.8)),LW=34,LH=36,ox=17,oy=28;
  c=mk(Math.ceil(LW*sc),Math.ceil(LH*sc),g=>{g.scale(sc,sc);const INK='#17110c',r=mulberry(6101+(v&3)*97),flip=(v&1)?-1:1;
    g.save();g.globalCompositeOperation='multiply';g.fillStyle='rgba(16,12,10,0.38)';g.beginPath();g.ellipse(ox,oy+.8,11.5,4.4,0,0,7);g.fill();
    g.fillStyle='rgba(16,12,10,0.44)';g.beginPath();g.ellipse(ox+flip*8,oy-1.5,3.2,1.5,0,0,7);g.fill();g.restore();
    // broken concrete chunks & gravel rubble
    for(let k=0;k<7;k++){const rx=ox+(r()-.5)*16,ry=oy+(r()-.5)*5.5,rw=1.8+r()*2.2,rh=1.0+r()*1.2;
      poly(g,[[rx-rw,ry],[rx,ry-rh],[rx+rw,ry],[rx+rw*.4,ry+rh*.8],[rx-rw*.6,ry+rh*.7]],k%2?'#7c766c':'#625d54',INK,.45);}
    // leaning torn flank fence post matching taller perimeter height + barbed-wire outrigger
    g.save();g.translate(ox+flip*8,oy-2);g.rotate(flip*-.14);
    rrect(g,-1.1,-20.5,2.2,20.5,.3,lgrad(g,-1.1,0,1.1,0,['#848a8e','#545a5e','#2e3236']),INK,.6);
    g.strokeStyle='rgba(225,234,242,0.45)';g.lineWidth=.7;g.beginPath();g.moveTo(-.6,-1.0);g.lineTo(-.6,-19.8);g.stroke();
    g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();g.moveTo(0,-20.2);g.lineTo(-flip*2.4,-23.4);g.stroke();
    g.strokeStyle='#7a8084';g.lineWidth=.55;g.stroke();
    g.restore();
    // knocked-down rusted steel fence post lying diagonally in the dirt
    g.save();g.translate(ox-flip*6,oy+.5);g.rotate(flip*-.28);
    rrect(g,0,-1.1,14.5,2.2,.4,lgrad(g,0,-1.1,0,1.1,['#7c8286','#4c5054','#2c2e30']),INK,.55);
    g.fillStyle='rgba(145,66,26,0.65)';g.fillRect(3,-.8,3.2,1.6);g.fillRect(9,-.7,2.4,1.4);
    g.restore();
    // curled torn chain-link & barbed-wire strands
    g.strokeStyle='#17110c';g.lineWidth=.45;
    for(let k=0;k<4;k++){const wx=ox+(k-1.5)*3.2,wy=oy-2.5-(k%2)*3.5;
      g.beginPath();g.moveTo(wx-2.2,wy+1.5);g.quadraticCurveTo(wx,wy-3.0,wx+2.6,wy+.8);g.stroke();}
  });c.lw=LW;c.lh=LH;c.ax=ox;c.ay=oy;QART_C.set(key,c);return c;}

// ---------- weathered walls: water streaks, cracks, flaking render, moss at the foot ----------
// overlay for one wall face. dir +1 = u face (runs down-right from fx,fy), -1 = v face. Canvas origin (17,42) = face start.
function wallDecayImg(dir,v,ti){return pre('wdc'+dir+'_'+v+'_'+ti,Math.round(34*K),Math.round(52*K),g=>{g.scale(K,K);const r=mulberry(4100+v*61+(dir>0?0:977)+ti*13);
  const F=(t,z)=>[17+dir*16*t,42+8*t-z];
  g.save();g.beginPath();const c=[F(0,0),F(1,0),F(1,31.5),F(0,31.5)];g.moveTo(c[0][0],c[0][1]);for(const p of c)g.lineTo(p[0],p[1]);g.closePath();g.clip();
  // rain streaks running down from the wall top
  for(let k=0;k<3+Math.floor(r()*4);k++){const t=.05+r()*.9,len=6+r()*18,a=F(t,31.5),b=F(t,31.5-len);const gr=g.createLinearGradient(a[0],a[1],b[0],b[1]+len);gr.addColorStop(0,'rgba(22,16,10,0.42)');gr.addColorStop(1,'rgba(22,16,10,0)');
    g.fillStyle=gr;g.beginPath();g.moveTo(a[0]-.6,a[1]);g.lineTo(a[0]+.6+r(),a[1]);g.lineTo(b[0]+.3,b[1]+len*.0);g.lineTo(b[0]-.3,b[1]);g.closePath();g.fill();g.fillRect(a[0]-.4,a[1],.8+r()*.8,len);}
  // a structural crack zig-zagging up from the foot or down from the top
  if(r()<.75){let t=.15+r()*.7,z=r()<.5?0:31;const up=z===0;g.strokeStyle='rgba(14,10,8,0.75)';g.lineWidth=.55;g.beginPath();let p=F(t,z);g.moveTo(p[0],p[1]);
    for(let s=0;s<6;s++){t+=(r()-.5)*.12;z+=(up?1:-1)*(2+r()*3);p=F(t,z);g.lineTo(p[0],p[1]);}g.stroke();}
  // flaking render / spalled brick: lighter and darker chips
  for(let k=0;k<8+Math.floor(r()*10);k++){const p=F(r(),2+r()*28),w=.8+r()*2.2;g.fillStyle=r()<.5?'rgba(235,220,190,0.22)':'rgba(25,18,12,0.32)';g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+dir*w,p[1]+w*.5);g.lineTo(p[0]+dir*w,p[1]+w*.5+.8+r());g.lineTo(p[0],p[1]+.8+r());g.fill();}
  // damp and moss creeping up the foot of the wall
  for(let k=0;k<5;k++){const p=F(r(),r()*3),gr=g.createRadialGradient(p[0],p[1],0,p[0],p[1],3+r()*3);gr.addColorStop(0,'rgba(60,70,30,0.35)');gr.addColorStop(1,'rgba(60,70,30,0)');g.fillStyle=gr;g.fillRect(p[0]-6,p[1]-6,12,12);}
  g.restore();
  // weeds tucked against the foot (outside the clip so they can overhang)
  const C=['#5e5a30','#7a7440','#4a4a28','#8a7c48'];g.lineWidth=.45;for(let k=0;k<4+Math.floor(r()*6);k++){const p=F(r(),0),h=1.5+r()*4,l=(r()-.5)*2;g.strokeStyle=C[Math.floor(r()*4)];g.beginPath();g.moveTo(p[0],p[1]+.6);g.quadraticCurveTo(p[0]+l*.3,p[1]-h*.6,p[0]+l,p[1]-h);g.stroke();}});}
function drawWallDecay(w,sx,sy){if(!(w.dec>.2))return;const h=ihash(w.x,w.y,SEED+501);if((h&255)/255>w.dec+.15)return;
  if(!(w.mask&4)){const c=wallDecayImg(1,(h>>>8)&7,w.ti);ctx.drawImage(c,sx-16-17,sy+8-42,34,52);}
  if(!(w.mask&2)){const c=wallDecayImg(-1,(h>>>12)&7,w.ti);ctx.drawImage(c,sx+16-17,sy+8-42,34,52);}}

// ---------- century-old vehicle wrecks: bleached paint, dust, sand banked against the wheels, weeds ----------
function vehCentury(V,g,L,W,dm,lw,lh){if(dm<2)return;const r=mulberry(777+L*13+W*7+dm*101+V.cv*17);
  g.save();g.globalCompositeOperation='source-atop';g.fillStyle=dm===3?'rgba(196,176,138,0.22)':'rgba(196,176,138,0.1)';g.fillRect(0,0,lw,lh);
  const gr=g.createLinearGradient(0,0,0,lh);gr.addColorStop(0,dm===3?'rgba(210,190,150,0.2)':'rgba(210,190,150,0.08)');gr.addColorStop(.6,'rgba(210,190,150,0)');g.fillStyle=gr;g.fillRect(0,0,lw,lh);g.restore();
  const h=L/2,w=W/2,P=V.P;
  const drift=(x,y,rx,ry)=>{const p=P(x,y,0);const gg=g.createRadialGradient(p[0],p[1]-ry*.3,0,p[0],p[1],rx);gg.addColorStop(0,'rgba(166,142,104,0.95)');gg.addColorStop(.65,'rgba(140,118,86,0.7)');gg.addColorStop(1,'rgba(140,118,86,0)');
    g.fillStyle=gg;g.beginPath();g.ellipse(p[0],p[1],rx,ry,0,0,6.283);g.fill();g.fillStyle='rgba(230,210,170,0.35)';g.fillRect(p[0]-rx*.4,p[1]-ry*.6,rx*.5,.4);};
  const tuft=(x,y,n)=>{const p=P(x,y,0),C=['#5e5a30','#7a7440','#4a4a28','#8a7c48','#6a6a36'];g.lineWidth=.45;for(let k=0;k<n;k++){const bx=p[0]+(r()-.5)*4,hh=2+r()*5,l=(r()-.5)*3;g.strokeStyle=C[Math.floor(r()*5)];g.beginPath();g.moveTo(bx,p[1]+.5);g.quadraticCurveTo(bx+l*.3,p[1]-hh*.6,bx+l,p[1]-hh);g.stroke();}};
  const n=dm===3?1:.6;
  drift(h*.55,w+.5,5*n+2,2*n+.8);drift(-h*.6,w+.5,5*n+2,2*n+.8);drift(h+.5,0,3.5*n+1.5,1.6*n+.6);if(dm===3){drift(0,w+.8,4,1.4);drift(h+.4,-w*.6,3,1.2);}
  for(const[x,y]of[[h*.55,w+.4],[-h*.6,w+.4],[h+.4,w*.3],[-h+1,w+.3]])if(r()<(dm===3?.85:.45))tuft(x,y,dm===3?7:4);}


// ---------- Multi-zone POI ground details: continuous rail tracks, cable trenches, maintenance pits & entrance tire ruts ----------
function poiRailSpr(){return pre('poirail_'+K,Math.round(32*K),Math.round(16*K),g=>{g.scale(K,K);
  const D=(u,w)=>[16+16*(u-w),8*(u+w)];
  g.save();g.beginPath();g.moveTo(16,0);g.lineTo(32,8);g.lineTo(16,16);g.lineTo(0,8);g.closePath();g.clip();
  // Crushed gravel ballast band
  const b0=D(0,0.08),b1=D(1,0.08),b2=D(1,0.92),b3=D(0,0.92);
  poly(g,[b0,b1,b2,b3],'rgba(86,80,72,0.45)');
  // Wooden railway sleepers (4 per tile along +X)
  for(const u of[0.12,0.37,0.62,0.87]){
    const a=D(u,0.12),b=D(u,0.88);
    g.strokeStyle='#14110e';g.lineWidth=2.4;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
    g.strokeStyle='#5a422d';g.lineWidth=1.5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
    g.strokeStyle='rgba(190,158,118,0.28)';g.lineWidth=0.45;g.beginPath();g.moveTo(a[0],a[1]-0.3);g.lineTo(b[0],b[1]-0.3);g.stroke();
  }
  // Twin continuous rusted steel rails running along +X
  for(const rv of[0.26,0.74]){
    const r0=D(0,rv),r1=D(1,rv);
    g.strokeStyle='#14110e';g.lineWidth=1.9;g.beginPath();g.moveTo(r0[0],r0[1]);g.lineTo(r1[0],r1[1]);g.stroke();
    g.strokeStyle='#7a5438';g.lineWidth=1.05;g.beginPath();g.moveTo(r0[0],r0[1]-0.15);g.lineTo(r1[0],r1[1]-0.15);g.stroke();
    g.strokeStyle='rgba(224,210,190,0.42)';g.lineWidth=0.4;g.beginPath();g.moveTo(r0[0],r0[1]-0.45);g.lineTo(r1[0],r1[1]-0.45);g.stroke();
  }
  g.restore();});}

function poiTrenchSpr(alongX){return pre('poitr_'+(alongX?1:0)+'_'+K,Math.round(32*K),Math.round(16*K),g=>{g.scale(K,K);
  const D=(u,w)=>[16+16*(u-w),8*(u+w)];
  g.save();g.beginPath();g.moveTo(16,0);g.lineTo(32,8);g.lineTo(16,16);g.lineTo(0,8);g.closePath();g.clip();
  const q=alongX?[D(0,0.34),D(1,0.34),D(1,0.66),D(0,0.66)]:[D(0.34,0),D(0.66,0),D(0.66,1),D(0.34,1)];
  poly(g,q,'rgba(32,34,36,0.78)','#14110e',0.65);
  // Steel grating cross-bars
  g.strokeStyle='rgba(128,132,134,0.48)';g.lineWidth=0.55;
  for(let k=1;k<=5;k++){
    const f=k/6,a=alongX?D(f,0.36):D(0.36,f),b=alongX?D(f,0.64):D(0.64,f);
    g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
  }
  g.restore();});}

function drawPoiGround(id,tx,ty,h,sx,sy){
  if(typeof poiAt!=='function')return;
  const p=poiAt(tx,ty);if(!p)return;
  const lx=tx-p.x0,ly=ty-p.y0;
  // Continuous rail track with sleepers & twin steel rails
  if(p.railY!==undefined&&ly===p.railY&&lx>=0&&lx<p.w){
    ctx.drawImage(poiRailSpr(),RP(sx-16),RP(sy),32,16);
    return;
  }
  // Power substation ground cable trenches connecting transformer plinths to control building
  if(p.cableY!==undefined&&ly===p.cableY&&lx>=3&&lx<p.w-4){
    ctx.drawImage(poiTrenchSpr(true),RP(sx-16),RP(sy),32,16);
    return;
  }
  // Sunken industrial maintenance pit rim & oil sheen
  if(p.pit&&lx>=p.pit.x0&&lx<p.pit.x0+p.pit.w&&ly>=p.pit.y0&&ly<p.pit.y0+p.pit.h){
    ctx.save();
    ctx.fillStyle='rgba(12,14,16,0.46)';
    ctx.beginPath();ctx.moveTo(sx,sy+1.2);ctx.lineTo(sx+14.5,sy+8);ctx.lineTo(sx,sy+14.8);ctx.lineTo(sx-14.5,sy+8);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(196,154,46,0.45)';ctx.lineWidth=0.8;ctx.stroke();
    ctx.restore();
    return;
  }
  // Worn twin vehicle tire ruts leading into the southern compound entrance
  if(p.rutX!==undefined&&lx===p.rutX&&ly>=p.h-5&&ly<p.h){
    ctx.save();ctx.globalCompositeOperation='multiply';
    ctx.strokeStyle='rgba(48,38,28,0.34)';ctx.lineWidth=2.0;
    for(const u of[0.28,0.72]){
      const ax=sx+(u-0)*16,ay=sy+(u+0)*8,bx=sx+(u-1)*16,by=sy+(u+1)*8;
      ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
    }
    ctx.restore();
  }
}
