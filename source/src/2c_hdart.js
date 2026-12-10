// ================= HD HAND-DRAWN ART (v7) =================
// Drawn with vector shapes at half device resolution, then shown with nearest-neighbour scaling
// so it reads as painted pixel art that matches the PtDesigns packs.
const HDC=new Map();RESIZE.push(()=>HDC.clear());
function hdSprite(key,lw,lh,fn,mirror,res,post){const k=key+'|'+K+(mirror?'|m':'');let c=HDC.get(k);if(c)return c;const s=Math.max(1,K*(res||.5));
  c=mk(Math.ceil(lw*s),Math.ceil(lh*s),g=>{g.imageSmoothingEnabled=true;if(mirror){g.translate(Math.ceil(lw*s),0);g.scale(-1,1);}g.scale(s,s);g.lineJoin='round';g.lineCap='round';fn(g);});if(post)post(c);c.lw=c.width/s;c.lh=c.height/s;HDC.set(k,c);return c;}
const OL='#17110c';
function rrect(g,x,y,w,h,r,fill,stroke,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||.8;g.stroke();}}
function ell(g,x,y,rx,ry,fill,stroke,lw){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||.8;g.stroke();}}
function lgrad(g,x0,y0,x1,y1,stops){const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr;}
function poly(g,pts,fill,stroke,lw){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||.8;g.stroke();}}
function grime(g,x,y,w,h,n,col,seed){const r=mulberry(seed);g.fillStyle=col;for(let i=0;i<n;i++)g.fillRect(x+r()*w,y+r()*h,.6+r()*.7,.5+r()*.6);}
// ---------- people ----------
// o: {skin,hair,jacket,jacketL,pants,boots,pack,packCol,mask,armor,zombie,glow}
function humanHD(g,front,fr,o){const sw=fr===1?1:fr===3?-1:0,Z=o.zombie?1:0,dk2=(c,f)=>dk(c,f);
  ell(g,12,30.6,6.2,2,'rgba(0,0,0,0.35)');
  if(o.glow){const gr=g.createRadialGradient(12,16,1,12,16,14);gr.addColorStop(0,'rgba(160,255,80,0.35)');gr.addColorStop(1,'rgba(160,255,80,0)');g.fillStyle=gr;g.fillRect(-2,0,28,32);}
  const jk=o.jacket,jd=dk2(o.jacket,.66),jl=o.jacketL,pa=o.pants,pd=dk2(o.pants,.7),bo=o.boots||'#2a2018',sk=o.skin,sd=dk2(o.skin,.78);
  const hx=Z?1.5:0,hy=Z?1.2:0;
  // far arm / pack behind
  if(front){if(o.pack){rrect(g,4.4,10.6+hy,4.4,7.5+Math.min(2,o.pack*.5),1.4,lgrad(g,4,10,9,18,[dk2(o.packCol,1.1),dk2(o.packCol,.75)]),OL);}
    if(!Z){rrect(g,5.6,10.6-sw*.8,2.7,8,1.3,jd,OL);ell(g,7,19-sw*.8,1.3,1.2,sd,OL,.6);}}
  else{if(!Z){rrect(g,15.6,10.6+sw*.8,2.7,8,1.3,jd,OL);}}
  // legs
  const lA=sw>0?-1:0,lB=sw<0?-1:0;
  rrect(g,9.2,19,3,11+lA,1.2,lgrad(g,9,19,12,30,[pd,dk2(pd,.85)]),OL);rrect(g,8.9,28.6+lA,3.6,2,1,bo,OL);
  rrect(g,12.4,19.4,3,10.6+lB,1.2,lgrad(g,12,19,15,30,[pa,pd]),OL);rrect(g,12.3,28.6+lB,front?4.2:3.6,2,1,dk2(bo,1.15),OL);
  // torso
  g.save();g.translate(hx*.5,hy*.6);
  poly(g,[[7.6,10.2],[16.6,10.2],[16.2,20],[8,20]],lgrad(g,7,10,17,12,[jl,jk,jd]),OL,.9);
  if(front){g.fillStyle=jd;g.fillRect(14.6,10.6,1.8,9);g.strokeStyle=dk2(jk,.5);g.lineWidth=.5;g.beginPath();g.moveTo(12.2,10.6);g.lineTo(12.2,19.4);g.stroke();
    if(o.pack){g.fillStyle=dk2(o.packCol,.8);g.fillRect(9,10.4,1.3,6);g.fillRect(14.3,10.4,1.3,6);}}
  else{if(o.pack){rrect(g,8.2,9.6,8.4,8.6+Math.min(2.5,o.pack*.6),1.6,lgrad(g,8,10,17,19,[dk2(o.packCol,1.15),o.packCol,dk2(o.packCol,.7)]),OL);rrect(g,8.8,9,7.2,2.3,1,dk2(o.packCol,1.25),OL,.6);g.fillStyle='#c8b070';g.fillRect(12,13.2,1.2,.9);rrect(g,9.2,15.5,6.4,2.2,.8,dk2(o.packCol,.8));}}
  g.fillStyle='#3a2a1a';g.fillRect(7.9,18.6,8.3,1.3);g.fillStyle='#b8a060';g.fillRect(11.6,18.7,1.1,1.1);
  if(o.armor>=2){rrect(g,6.8,9.6,3.6,2.6,1,o.armor>=3?'#8a6a4a':'#7a5a3a',OL,.6);rrect(g,14.4,9.6,3.6,2.6,1,o.armor>=3?'#8a6a4a':'#7a5a3a',OL,.6);}
  if(o.armor>=3){rrect(g,9.4,12,5.4,5,1,o.armor>=4?'#6a6e72':'#7a5232',OL,.6);g.fillStyle='rgba(255,255,255,0.15)';g.fillRect(9.8,12.4,4.4,1);}
  grime(g,8,11,8,8,8,'rgba(30,20,10,0.25)',7);
  g.restore();
  // near arm
  if(front){if(Z){rrect(g,14,11.6+hy,7.5,2.6,1.2,jk,OL);ell(g,21.5,12.9+hy,1.4,1.3,sk,OL,.6);rrect(g,13,13.2+hy,6.8,2.4,1.2,jd,OL);ell(g,19.8,14.4+hy,1.3,1.2,sd,OL,.6);}
    else{rrect(g,15.9,10.6+sw*.8,2.8,8,1.3,lgrad(g,16,10,19,18,[jk,jd]),OL);ell(g,17.3,19+sw*.8,1.3,1.2,sk,OL,.6);}}
  else{if(Z){rrect(g,5,11.6+hy,6.5,2.4,1.2,jd,OL);}else{rrect(g,5.6,10.6-sw*.8,2.8,8,1.3,lgrad(g,5,10,9,18,[jl,jk]),OL);ell(g,7,19-sw*.8,1.3,1.2,sk,OL,.6);}}
  // head
  const cx=12.4+hx,cy=6.3+hy;
  g.fillStyle=sd;g.fillRect(cx-1.3,cy+3,2.6,1.6);
  ell(g,cx,cy,3.9,4.1,lgrad(g,cx-3,cy-3,cx+3,cy+3,[dk2(sk,1.08),sk,sd]),OL,.9);
  if(front){g.save();g.beginPath();g.ellipse(cx,cy,3.9,4.1,0,0,Math.PI*2);g.clip();g.fillStyle=o.hair;g.fillRect(cx-5,cy-5,10,3.6);g.fillRect(cx-5,cy-5,3.2,8);g.restore();
    g.fillStyle=OL;g.fillRect(cx+.6,cy-.1,.9,1);g.fillRect(cx+2.4,cy-.3,.8,1);if(o.glow){g.fillStyle='#d4ff8a';g.fillRect(cx+.6,cy-.1,.9,1);g.fillRect(cx+2.4,cy-.3,.8,1);}
    g.fillStyle=sd;g.fillRect(cx+1.6,cy+.9,.8,.9);ell(g,cx-2.6,cy+.3,.8,1.1,sd);
    if(o.mask===1){poly(g,[[cx-1.5,cy+1.1],[cx+3.9,cy+.9],[cx+3.4,cy+3.6],[cx-1,cy+3.4]],'#9a4a2a',OL,.5);}
    if(o.mask===2){rrect(g,cx-.8,cy+.8,4.6,2.8,1,'#55595d',OL,.5);ell(g,cx+3.8,cy+2.4,1.2,1.2,'#5fae3c',OL,.5);}
    if(o.mask===3){rrect(g,cx-1.6,cy-1.8,5.6,2.6,1,'#4fd1c5',OL,.5);g.fillStyle='rgba(255,255,255,0.5)';g.fillRect(cx-1,cy-1.4,1.6,.6);rrect(g,cx-1,cy+1,4.8,2.8,1,'#45484b',OL,.5);ell(g,cx+3.8,cy+2.6,1.2,1.2,'#5fae3c',OL,.5);}}
  else{g.save();g.beginPath();g.ellipse(cx,cy,3.9,4.1,0,0,Math.PI*2);g.clip();g.fillStyle=o.hair;g.fillRect(cx-5,cy-5,10,10);g.fillStyle=dk2(o.hair,1.25);g.fillRect(cx-3,cy-3.6,4,1);g.restore();ell(g,cx-3.4,cy+.4,.8,1.1,sd);
    if(o.mask>=2){g.fillStyle='#45484b';g.fillRect(cx+1.5,cy+1,2.6,1.4);}}
  if(Z){g.strokeStyle='rgba(60,20,10,0.6)';g.lineWidth=.5;g.beginPath();g.moveTo(9,13);g.lineTo(11,16);g.moveTo(13,12);g.lineTo(14.5,15.5);g.stroke();}}
const ARMORC=[['#7a5c3a','#9b7a4e'],['#6a6e4a','#8a8e5e'],['#7a5a3a','#9a7a52'],['#6e5232','#8e7048'],['#55595d','#7a7f84']];
function playerHD(dir,fr,flash){const ups=G.upg,key='pl'+dir+'_'+fr+'_'+ups.armor+'_'+ups.mask+'_'+ups.pack+(flash?'f':'');const front=dir<2,mir=dir&1;
  return hdSprite(key,21,28,g=>{g.scale(.875,.875);humanHD(g,front,fr,{skin:'#e0ac7a',hair:'#5a4632',jacket:ARMORC[ups.armor][0],jacketL:ARMORC[ups.armor][1],pants:'#3e4a3d',pack:ups.pack+1,packCol:ups.pack>=2?'#7a5a36':'#6b5a3a',mask:ups.mask,armor:ups.armor});if(flash){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,0.85)';g.fillRect(0,0,24,32);}},mir);}
function huskHD(t,dir,fr,flash){const key=t+dir+'_'+fr+(flash?'f':'');const front=dir<2,mir=dir&1;const gl=t==='glower';
  return hdSprite(key,21,28,g=>{g.scale(.875,.875);humanHD(g,front,fr,gl?{skin:'#9cff3c',hair:'#4f9426',jacket:'#2e4a22',jacketL:'#3f6a2e',pants:'#24341a',zombie:1,glow:1}:{skin:'#8a9a6a',hair:'#3a3a2a',jacket:'#4a4436',jacketL:'#5e5644',pants:'#3a3a32',zombie:1});if(flash){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,0.85)';g.fillRect(0,0,24,32);}},mir);}
// ---------- creatures ----------
function ratHD(dir,fr,flash){return hdSprite('rat'+fr+(flash?'f':''),24,14,g=>{const b=fr%2;ell(g,12,12.4,7,1.8,'rgba(0,0,0,0.35)');
    g.strokeStyle='#c88a8a';g.lineWidth=1;g.beginPath();g.moveTo(5,9);g.quadraticCurveTo(1,7+b,1.5,4);g.stroke();
    for(const[x,o]of[[7,b],[10,-b],[14,-b],[16.5,b]])rrect(g,x,9.6+o*.4,1.4,2.6,.6,'#3a2e26');
    ell(g,10.5,8.3,6.2,3.6,lgrad(g,5,5,15,12,['#9a8a7a','#6e5e52','#4a3e36']),OL);
    ell(g,17,7.6,3.4,2.6,lgrad(g,14,5,20,10,['#8a7a6a','#5e4e42']),OL);ell(g,15.8,4.9,1.3,1.6,'#c88a8a',OL,.5);ell(g,18.2,7,.8,.8,'#ff3a2a');ell(g,20.2,8.2,.8,.7,'#e0a0a0');
    grime(g,6,6,10,4,10,'rgba(40,30,20,0.4)',3);if(flash){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,0,24,14);}},dir&1);}
function bugHD(dir,fr,flash){return hdSprite('bug'+fr+(flash?'f':''),28,16,g=>{const b=fr%2;ell(g,14,14,9,2,'rgba(0,0,0,0.35)');g.strokeStyle=OL;g.lineWidth=.9;
    for(let i=0;i<3;i++){const x=9+i*4.5,o=((i+b)%2)*1.2;g.beginPath();g.moveTo(x,10);g.lineTo(x-2,13.5+o);g.lineTo(x-3.5,14.5);g.moveTo(x+1,10);g.lineTo(x+3,13.5-o+1);g.lineTo(x+4.5,14.5);g.stroke();}
    ell(g,13,8.6,8,4.2,lgrad(g,6,4,20,13,['#a8743e','#6a4426','#3a2414']),OL);g.strokeStyle='#2a1a0e';g.lineWidth=.6;g.beginPath();g.moveTo(10,5);g.quadraticCurveTo(9,9,10,12.5);g.moveTo(15,4.6);g.quadraticCurveTo(14,9,15,12.6);g.stroke();
    ell(g,9.5,6.6,2.4,1,'rgba(255,230,180,0.35)');ell(g,21.5,9.4,2.8,2.4,'#4a2e1a',OL);ell(g,22.6,8.6,.7,.7,'#e8c547');
    g.strokeStyle=OL;g.lineWidth=.5;g.beginPath();g.moveTo(23.5,8);g.quadraticCurveTo(26,4,27,4+b);g.moveTo(23,7.6);g.quadraticCurveTo(24.5,3,26,2.5);g.stroke();
    if(flash){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,0,28,16);}},dir&1);}
function carcHD(t){return hdSprite('carc_'+t,30,14,g=>{ell(g,15,10,11,3,'rgba(90,10,6,0.55)');
    if(t==='rat'){ell(g,14,8,6,3,lgrad(g,8,5,20,11,['#7a6a5a','#4a3e36']),OL);ell(g,20,9,2.6,2,'#5e4e42',OL);g.strokeStyle='#c88a8a';g.lineWidth=.9;g.beginPath();g.moveTo(8,8);g.quadraticCurveTo(4,10,3,7);g.stroke();for(const x of[11,14,17])rrect(g,x,4.6,1.2,2.6,.5,'#3a2e26');}
    else if(t==='bug'){ell(g,15,8,8,3.6,lgrad(g,7,4,23,12,['#8a5a32','#4a2e1a']),OL);g.strokeStyle=OL;g.lineWidth=.8;for(let i=0;i<3;i++){g.beginPath();g.moveTo(11+i*4,5);g.lineTo(10+i*4,1.5);g.stroke();}ell(g,17,9,1.6,.8,'#7fd43a');}
    else{const sk=t==='glower'?'#9cff3c':'#8a9a6a',jk=t==='glower'?'#2e4a22':'#4a4436';rrect(g,7,5.5,14,5,2,jk,OL);ell(g,23.5,8,2.8,2.6,sk,OL);rrect(g,3,7,5,3,1,'#3a3a32',OL);rrect(g,10,3,6,2.2,1,dk(jk,.8),OL);ell(g,14,9,2,1,'#8a2a20');}});}
// ---------- flora & rocks ----------
function treeHD(v){return hdSprite('tree'+v,40,52,g=>{const r=mulberry(500+v*17);ell(g,20,49.5,8,2.5,'rgba(0,0,0,0.32)');const segs=[];
    function br(x,y,a,l,w,d){const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;segs.push([x,y,x2,y2,w]);if(d<=0)return;const n=d>2?2:1+(r()<.6?1:0);for(let i=0;i<n;i++)br(x2,y2,a+(r()-.5)*1.1+(i?.45:-.45),l*(.62+r()*.2),w*.62,d-1);}
    br(20,49,-Math.PI/2+(r()-.5)*.25,15+r()*5,3.6,4);
    for(const s of segs){g.strokeStyle=OL;g.lineWidth=s[4]+1.2;g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3]);g.stroke();}
    for(const s of segs){g.strokeStyle='#4e3a28';g.lineWidth=s[4];g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3]);g.stroke();g.strokeStyle='#6e5440';g.lineWidth=Math.max(.4,s[4]*.35);g.beginPath();g.moveTo(s[0]-s[4]*.2,s[1]);g.lineTo(s[2]-s[4]*.2,s[3]);g.stroke();}
    g.fillStyle='#3a2a1c';for(let i=0;i<5;i++)g.fillRect(19+r()*2,32+r()*14,.8,1.6);poly(g,[[15,49],[25,49],[23,46],[17,46]],'#4e3a28',OL,.6);});}
function bushHD(v){return hdSprite('bush'+v,24,18,g=>{const r=mulberry(80+v);ell(g,12,15.5,7,2,'rgba(0,0,0,0.3)');const L=[];for(let i=0;i<22;i++){const a=-Math.PI*(.06+.88*r()),l=4+r()*7;L.push([12+Math.cos(a)*l,15.5+Math.sin(a)*l]);}
    g.strokeStyle=OL;g.lineWidth=1.3;for(const p of L){g.beginPath();g.moveTo(12,15.5);g.lineTo(p[0],p[1]);g.stroke();}
    L.forEach((p,i)=>{g.strokeStyle=['#8a7448','#6e5a38','#a08858'][i%3];g.lineWidth=.7;g.beginPath();g.moveTo(12,15.5);g.lineTo(p[0],p[1]);g.stroke();});
    for(const p of L)if(r()<.6){ell(g,p[0],p[1],.9,.7,['#9a8a4a','#7a8a3a','#b09858'][Math.floor(r()*3)]);}});}
function rockHD(v){return hdSprite('rock'+v,24,16,g=>{const r=mulberry(900+v);ell(g,12,13.6,9,2.4,'rgba(0,0,0,0.3)');const s=[.8,1,1.2][v%3];
    const pts=[[4,13],[3,9],[7,5],[13,3.6],[19,5.4],[21,10],[18,13.4]].map(([x,y])=>[12+(x-12)*s,13.5+(y-13.5)*s+(r()-.5)]);
    poly(g,pts,lgrad(g,4,4,20,14,['#a8a39a','#7a766e','#55514b']),OL,.9);poly(g,[pts[1],pts[2],pts[3],[12+1*s,13.5-4.5*s],[12-3.5*s,13.5-3*s]],'rgba(255,250,240,0.22)');
    g.strokeStyle='rgba(30,25,20,0.5)';g.lineWidth=.5;g.beginPath();g.moveTo(12,13.5-7*s);g.lineTo(13,13.5-2*s);g.lineTo(16,13);g.stroke();grime(g,6,6,12,6,6,'rgba(110,130,60,0.5)',v+3);});}
function cropHD(c,st){return hdSprite('crop'+c+st,18,20,g=>{const C=CROPS[c];const h=[4,8,12,15][st];g.lineWidth=.9;
    for(const[x,lean]of[[9,0],[6.5,-1],[11.5,1]]){if(st===0&&x!==9)continue;g.strokeStyle=OL;g.lineWidth=1.6;g.beginPath();g.moveTo(x,19);g.quadraticCurveTo(x+lean,19-h*.6,x+lean*2,19-h);g.stroke();g.strokeStyle=C.leaf;g.lineWidth=.9;g.stroke();
      for(let i=1;i<=Math.min(3,st+1);i++){const y=19-h*i/4;ell(g,x+lean*i*.5-1.6,y,1.8,.8,C.leaf,OL,.4);ell(g,x+lean*i*.5+1.6,y-1,1.8,.8,dk(C.leaf,1.15),OL,.4);}
      if(st===3){ell(g,x+lean*2,19-h,1.7,1.7,C.col,OL,.5);ell(g,x+lean*2-.4,19-h-.4,.5,.5,'rgba(255,255,255,0.6)');}}});}
function deadcropHD(v){return hdSprite('dcrop'+v,16,16,g=>{const r=mulberry(150+v);for(let i=0;i<3;i++){const x=4+i*4,dx=r()<.5?-2:2;g.strokeStyle=OL;g.lineWidth=1.4;g.beginPath();g.moveTo(x,15);g.quadraticCurveTo(x,8,x+dx,7);g.stroke();g.strokeStyle=i%2?'#a8984a':'#8a7a3a';g.lineWidth=.7;g.stroke();ell(g,x+dx,7.6,1,.6,'#c8b068');}});}
// ---------- vehicles & street ----------
function carHD(v,mir){const C=[['#8a4a2a','#a8603a','#5e311c'],['#4e7672','#6a938e','#33504d'],['#a89a72','#c4b78e','#7a6e50'],['#6a6e72','#8a8e92','#45484b']][v%4];
  return hdSprite('car'+v,56,38,g=>{const ax=28,ay=33,pr=(x,y,z)=>[ax+x-y,ay+(x+y)/2-z],r=mulberry(700+v);
    const shp=[pr(-17,-9,0),pr(17,-9,0),pr(17,9,0),pr(-17,9,0)];poly(g,shp,'rgba(0,0,0,0.32)');
    const box=(x0,y0,z0,w,d,h,cT,cL,cR,dec)=>{const X0=x0-w/2,X1=x0+w/2,Y0=y0-d/2,Y1=y0+d/2,Z1=z0+h;
      poly(g,[pr(X1,Y0,z0),pr(X1,Y1,z0),pr(X1,Y1,Z1),pr(X1,Y0,Z1)],cR,OL,.7);poly(g,[pr(X0,Y1,z0),pr(X1,Y1,z0),pr(X1,Y1,Z1),pr(X0,Y1,Z1)],cL,OL,.7);poly(g,[pr(X0,Y0,Z1),pr(X1,Y0,Z1),pr(X1,Y1,Z1),pr(X0,Y1,Z1)],cT,OL,.7);if(dec)dec(X0,X1,Y0,Y1,z0,Z1);};
    for(const[wx,wy]of[[9,-7]]){const p=pr(wx,wy,2);ell(g,p[0],p[1],3,2.6,'#141210',OL);}
    box(0,0,2.2,30,14,7,C[1],C[0],C[2],(X0,X1,Y0,Y1,z0,Z1)=>{g.strokeStyle=dk(C[0],.7);g.lineWidth=.5;for(const x of[-3,6]){const a=pr(x,Y1,z0+1),b=pr(x,Y1,Z1-.5);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
      const h1=pr(X1,-4,z0+4),h2=pr(X1,4,z0+4);ell(g,h1[0],h1[1],1.2,.9,'#d8c88a');ell(g,h2[0],h2[1],1.2,.9,'#d8c88a');});
    box(-2,0,9.2,15,12,6,C[1],C[0],C[2],(X0,X1,Y0,Y1,z0,Z1)=>{poly(g,[pr(X0+1.5,Y1,z0+1),pr(-1.5,Y1,z0+1),pr(-1.5,Y1,Z1-1),pr(X0+1.5,Y1,Z1-1)],'#26313a');poly(g,[pr(.5,Y1,z0+1),pr(X1-1.5,Y1,z0+1),pr(X1-1.5,Y1,Z1-1),pr(.5,Y1,Z1-1)],'#26313a');
      poly(g,[pr(X1,Y0+1.5,z0+1),pr(X1,Y1-1.5,z0+1),pr(X1,Y1-1.5,Z1-1),pr(X1,Y0+1.5,Z1-1)],'#2e3a44');const s=pr(-4,Y1,Z1-1.6);g.strokeStyle='#8fa4ae';g.lineWidth=.5;g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(s[0]+2,s[1]+2);g.stroke();});
    for(const[wx,wy]of[[-9,7],[9,7]]){const p=pr(wx,wy+.4,2);ell(g,p[0],p[1],3.1,2.7,'#141210',OL);ell(g,p[0],p[1],1.2,1,'#5a5550');}
    for(let i=0;i<40;i++){const p=pr(-15+r()*30,7,3+r()*5);g.fillStyle=r()<.5?'rgba(110,55,25,0.7)':'rgba(160,90,50,0.6)';g.fillRect(p[0],p[1],1+r(),.8);}
    for(let i=0;i<25;i++){const p=pr(-15+r()*30,-7+r()*14,9.2);g.fillStyle='rgba(110,55,25,0.55)';g.fillRect(p[0],p[1],1+r(),.7);}},mir);}
// v10.80 weathered timber utility pole, six looks. Insulators stay where the town wires attach
// (x 3 / 11.5 / 20, y ~6): sun-greyed or creosote-dark wood, grain and drying checks, splits, a rotted base,
// rusty step pegs, staples and a tag, torn notices, cracked crossarm with rusted braces, mixed glass and
// porcelain insulators (some chipped or gone), a transformer can or a bird's nest on some.
function poleHD(v){v=(v||0)%6;return hdSprite('pole2_'+v,24,60,g=>{const r=mulberry(4400+v*97);
    const TONE=[['#a49c8c','#7c7466','#4e483e'],['#9a8a72','#74644e','#463a2c'],['#6a5442','#4a3a2c','#2a2018']][v%3];
    ell(g,12,57.5,4.6,1.5,'rgba(0,0,0,0.3)');
    g.save();
    // trunk: tapered, slightly irregular edge
    const pts=[];for(let k=0;k<=12;k++){const y=6+k*4.25,hw=1.35+k*.05+(r()-.5)*.12;pts.push([12-hw,y]);}const rs=[];for(let k=12;k>=0;k--){const y=6+k*4.25,hw=1.35+k*.05+(r()-.5)*.12;rs.push([12+hw,y]);}
    poly(g,pts.concat(rs),lgrad(g,10.2,0,13.9,0,TONE),OL,.75);
    g.save();g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const q of pts.concat(rs))g.lineTo(q[0],q[1]);g.closePath();g.clip();
    // grain: long wavy fibres, light and dark
    for(let i=0;i<14;i++){const x=10.4+r()*3.2,y0=6+r()*20,len=10+r()*30;g.strokeStyle=r()<.6?'rgba(30,22,14,0.35)':'rgba(235,225,205,0.18)';g.lineWidth=.18+r()*.15;g.beginPath();g.moveTo(x,y0);g.bezierCurveTo(x+(r()-.5)*.6,y0+len*.33,x+(r()-.5)*.6,y0+len*.66,x+(r()-.5)*.4,y0+len);g.stroke();}
    // drying checks: deep cracks with a lit lip
    for(let i=0;i<3+v%3;i++){const x=10.8+r()*2.4,y0=8+r()*36,len=5+r()*12;g.strokeStyle='#120c08';g.lineWidth=.38;g.beginPath();g.moveTo(x,y0);g.lineTo(x+(r()-.5)*.5,y0+len*.5);g.lineTo(x+(r()-.5)*.5,y0+len);g.stroke();g.strokeStyle='rgba(230,215,190,0.3)';g.lineWidth=.15;g.beginPath();g.moveTo(x+.25,y0);g.lineTo(x+.25,y0+len);g.stroke();}
    // knots
    for(let i=0;i<2;i++){const x=11+r()*2,y=14+r()*30;ell(g,x,y,.5,.75,'#2e2218');ell(g,x+.1,y-.1,.22,.35,'rgba(230,210,180,0.3)');}
    // sun bleach on the lit side, grime and rot rising from the ground
    g.fillStyle='rgba(240,232,214,0.12)';g.fillRect(10,6,1.4,52);
    let gr=g.createLinearGradient(0,44,0,58);gr.addColorStop(0,'rgba(20,14,8,0)');gr.addColorStop(.6,'rgba(20,14,8,0.45)');gr.addColorStop(1,'rgba(14,10,6,0.75)');g.fillStyle=gr;g.fillRect(9,44,6,14);
    for(let i=0;i<10;i++){g.fillStyle=r()<.5?'#2a2016':'#5a4a34';g.fillRect(10.4+r()*3,52+r()*5,.5+r()*.6,.4+r()*.5);}
    g.restore();
    // split, weathered top
    poly(g,[[10.6,6.4],[11.4,4.6],[12.1,5.8],[12.7,4.2],[13.5,6.4]],TONE[1],OL,.5);g.strokeStyle='#120c08';g.lineWidth=.35;g.beginPath();g.moveTo(12.1,5.8);g.lineTo(12.2,11);g.stroke();
    // rusty step pegs, alternating sides
    for(let i=0;i<5;i++){const y=22+i*6,s=i%2?1:-1;if(r()<.2)continue;g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.moveTo(12+s*1.2,y);g.lineTo(12+s*3,y-.4);g.stroke();g.strokeStyle=['#7a3a18','#9a5226','#6e3416'][i%3];g.lineWidth=.55;g.stroke();}
    // staples, nails and a pole tag
    for(let i=0;i<8;i++){g.fillStyle=r()<.5?'#3a3430':'#8a4a22';g.fillRect(10.8+r()*2.4,14+r()*36,.5,.3);}
    rrect(g,11,34,2.2,1.6,.2,'#8a8a80',OL,.25);g.fillStyle='#3a3632';g.fillRect(11.4,34.6,1.4,.3);g.fillStyle='rgba(140,70,30,0.6)';g.fillRect(11.2,35,.8,.7);
    // torn notices, faded and curling
    if(v!==2){const y=38+r()*6,c=['#d8cfb4','#c8b890','#d4c4a0'][v%3];poly(g,[[10.4,y],[13.8,y-.3],[13.6,y+3.4],[12.6,y+3],[12.2,y+4],[10.6,y+3.6]],c,OL,.3);
      g.fillStyle='rgba(60,40,30,0.5)';for(let k=0;k<3;k++)g.fillRect(10.9,y+.7+k*.8,2.2*(.5+r()*.5),.3);g.fillStyle='rgba(140,90,50,0.35)';g.fillRect(10.6,y+2.4,3,.9);g.fillStyle='#3a3430';g.fillRect(11.9,y+.2,.4,.4);}
    // ground wire: rusted strip running down, broken off near the base on some
    g.strokeStyle='#5a3a24';g.lineWidth=.35;g.beginPath();g.moveTo(13.3,12);g.lineTo(13.4,v===4?40:56);g.stroke();
    // transformer can
    if(v===2){rrect(g,13.6,15,4.6,7,1.2,lgrad(g,13.6,0,18.2,0,['#8a8a82','#62625c','#3e3e3a']),OL,.5);g.fillStyle='rgba(140,70,30,0.55)';g.fillRect(14.2,19,3.2,2.4);g.fillRect(15,21.5,.6,2);rrect(g,14,14.2,3.8,1.2,.4,'#4a4a46',OL,.35);g.strokeStyle=OL;g.lineWidth=.5;g.beginPath();g.moveTo(15.8,14.2);g.lineTo(16.4,11);g.stroke();}
    // crossarm: grained, cracked, sagging on one look, rusted diagonal braces
    const sag=v===4?.9:0;poly(g,[[2,9],[22,9+sag],[22,11+sag],[2,11]],lgrad(g,0,9,0,11,TONE),OL,.6);
    g.strokeStyle='rgba(30,22,14,0.45)';g.lineWidth=.2;for(let k=0;k<3;k++){g.beginPath();g.moveTo(2.5,9.6+k*.5);g.lineTo(21.5,9.6+k*.5+sag);g.stroke();}
    g.strokeStyle='#120c08';g.lineWidth=.35;g.beginPath();g.moveTo(15,9.2+sag*.5);g.lineTo(16.4,10.4+sag*.6);g.lineTo(17.8,9.6+sag*.7);g.stroke();
    if(v===5){g.fillStyle='#120c08';g.fillRect(21.3,9,.7,2);g.fillStyle=TONE[2];g.fillRect(21.4,9.4,.5,1.2);}// end split off
    for(const s of[-1,1]){if(v===4&&s>0)continue;g.strokeStyle=OL;g.lineWidth=.8;g.beginPath();g.moveTo(12+s*.9,17);g.lineTo(12+s*6.5,11+(s>0?sag:0));g.stroke();g.strokeStyle='#6e3416';g.lineWidth=.4;g.stroke();}
    // insulators: glass green / aqua, brown porcelain; chipped or missing on some
    const KIND=[['#7fb0a0','#a8d8c8'],['#6aa8b8','#a0d0dc'],['#7a5a3a','#a07a52']];
    [3,11.5,20].forEach((x,i)=>{const y=i===2?sag:0;g.strokeStyle='#3a3430';g.lineWidth=.45;g.beginPath();g.moveTo(x,9+y);g.lineTo(x,6.8+y);g.stroke();
      if(v===3&&i===0)return;// insulator gone, bare pin
      const k=KIND[(v+i)%3];rrect(g,x-1,5.4+y,2,3.6,.6,k[0],OL,.5);g.fillStyle=k[1];g.fillRect(x-.6,5.9+y,.5,2);
      if((v+i)%4===1){g.fillStyle='#1a1410';g.beginPath();g.moveTo(x+1,5.6+y);g.lineTo(x+.1,6.4+y);g.lineTo(x+1,7.2+y);g.fill();}
      g.strokeStyle='#2a2420';g.lineWidth=.3;g.beginPath();g.moveTo(x-1,6.6+y);g.lineTo(x+1,6.6+y);g.stroke();});
    // bird's nest wedged on the crossarm
    if(v===3){ell(g,15.5,8.4,2.4,1.1,'#5a4630',OL,.4);g.strokeStyle='#8a7050';g.lineWidth=.25;for(let k=0;k<7;k++){g.beginPath();const x=13.4+r()*4;g.moveTo(x,7.8+r()*.8);g.lineTo(x+1+r(),7.6+r()*1.2);g.stroke();}}
    g.restore();
    // weeds at the foot
    const C=['#5e5a30','#7a7440','#4a4a28','#8a7c48'];g.lineWidth=.4;for(let k=0;k<9;k++){const bx=9+r()*6,hh=1.5+r()*3.5,l=(r()-.5)*2.4;g.strokeStyle=C[Math.floor(r()*4)];g.beginPath();g.moveTo(bx,57.6);g.quadraticCurveTo(bx+l*.3,57.6-hh*.6,bx+l,57.6-hh);g.stroke();}
  },0,1);}
// lampHD moved to 2o_decay.js (v10.3 decayed variants)
function fireRingHD(burning){return hdSprite('fire'+(burning?1:0),24,16,g=>{const r=mulberry(33);ell(g,12,10,9,4.2,'rgba(0,0,0,0.3)');ell(g,12,10,6.4,3,burning?'#2a2622':'#3a3632');
    if(!burning){ell(g,12,10,4,1.8,'#55504c');}
    for(let a=0;a<6.28;a+=.62){const x=12+Math.cos(a)*7.4,y=10+Math.sin(a)*3.4;ell(g,x,y,1.8,1.3,lgrad(g,x-2,y-2,x+2,y+2,['#a8a39a','#6e6a63']),OL,.6);}
    if(burning){g.strokeStyle=OL;g.lineWidth=2.4;g.beginPath();g.moveTo(7,11.5);g.lineTo(17,8.5);g.moveTo(7,8.5);g.lineTo(17,11.5);g.stroke();g.strokeStyle='#6e4c2a';g.lineWidth=1.5;g.stroke();g.fillStyle='#ff6a2a';g.fillRect(11,9.4,2,1.2);}});}
function drawFlames(sx,sy,big){const t=performance.now()/1000;ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){const ph=t*6+i*1.7,h=(5+big*4)*(.7+.3*Math.sin(ph)),x=sx-3+i*1.2+Math.sin(ph*1.3)*.6;const gr=ctx.createLinearGradient(x,sy-h,x,sy);gr.addColorStop(0,'rgba(255,240,160,0)');gr.addColorStop(.4,'rgba(255,170,60,0.85)');gr.addColorStop(1,'rgba(255,90,30,0.9)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(x,sy-h/2,1.3,h/2,0,0,7);ctx.fill();}
  ctx.fillStyle='rgba(255,250,210,0.9)';ctx.beginPath();ctx.ellipse(sx,sy-1.5-big,1.4,2+big,0,0,7);ctx.fill();ctx.restore();}

// rubble: broken concrete chunks, a couple of bricks and a split plank
function rubbleHD(v){return hdSprite('rub'+v,26,16,g=>{const r=mulberry(1200+v*13);ell(g,13,13,10,2.6,'rgba(0,0,0,0.3)');
    const chunk=(x,y,s,c)=>{const p=[];const n=5+Math.floor(r()*2);for(let k=0;k<n;k++){const a=-Math.PI+k/n*Math.PI*2+r()*.5,rr=s*(.7+r()*.4);p.push([x+Math.cos(a)*rr*1.2,y+Math.sin(a)*rr*.7-s*.25]);}poly(g,p,lgrad(g,x-s,y-s,x+s,y+s,[dk(c,1.18),c,dk(c,.7)]),OL,.7);};
    if(v%2===0){g.strokeStyle=OL;g.lineWidth=2.4;g.beginPath();g.moveTo(5,10);g.lineTo(18,6.5);g.stroke();g.strokeStyle='#7a5634';g.lineWidth=1.6;g.stroke();g.strokeStyle='#2a1c12';g.lineWidth=.4;g.beginPath();g.moveTo(11,8.6);g.lineTo(13,9);g.stroke();}
    chunk(9,12,3.6,'#8e8a82');chunk(16,12.5,3,'#a09a90');chunk(13,9.5,2.6,'#7e7a72');
    for(let k=0;k<2+(v%3);k++){const x=5+r()*15,y=10+r()*3.5;poly(g,[[x,y],[x+3,y-1],[x+3.6,y+.6],[x+.6,y+1.6]],'#9a4e34',OL,.5);}
    if(v>=2){g.strokeStyle='#5a5e62';g.lineWidth=.7;g.beginPath();g.moveTo(17,11);g.quadraticCurveTo(21,5,23,7);g.stroke();}
    grime(g,4,6,18,8,10,'rgba(60,50,40,0.45)',v+11);});}
// weeds: dry grass tufts with a few green blades, creeping through cracks
function weedHD(v){return hdSprite('weed'+v,20,14,g=>{const r=mulberry(1400+v*7);ell(g,10,12.4,6,1.6,'rgba(0,0,0,0.22)');
    for(let t=0;t<3;t++){const cx=5+t*5+(r()-.5)*2,n=6+Math.floor(r()*4);for(let k=0;k<n;k++){const a=-Math.PI/2+(r()-.5)*1.6,l=3+r()*5,x2=cx+Math.cos(a)*l,y2=12.4+Math.sin(a)*l;
      g.strokeStyle=OL;g.lineWidth=1.1;g.beginPath();g.moveTo(cx,12.4);g.quadraticCurveTo(cx+(x2-cx)*.3,12.4+(y2-12.4)*.6,x2,y2);g.stroke();
      g.strokeStyle=['#8a8a3a','#a89a58','#6e7a2e','#b4a466'][Math.floor(r()*4)];g.lineWidth=.6;g.stroke();}}});}
// ---------- v8.2 flora & stones: smaller, varied stones; richer plant life ----------
const ROCKCOL=[['#a8a39a','#7a766e','#55514b'],['#c4a882','#9a7e5a','#6e5638'],['#a8765a','#7e5240','#563628'],['#7a7672','#56524e','#3a3836'],['#b4aa96','#8a8270','#5e5848']];
function rockHD(v){return hdSprite('rk'+v,24,16,g=>{const r=mulberry(900+v*31),col=ROCKCOL[v%ROCKCOL.length],kind=Math.floor(v/5)%4;
    const stone=(cx,cy,s,ang)=>{const n=6+Math.floor(r()*3),pts=[];for(let k=0;k<n;k++){const a=k/n*6.283+ang,rr=s*(.75+r()*.35);pts.push([cx+Math.cos(a)*rr*1.25,cy+Math.sin(a)*rr*.72-s*.35]);}
      ell(g,cx,cy+s*.3,s*1.3,s*.42,'rgba(0,0,0,0.28)');poly(g,pts,lgrad(g,cx-s,cy-s,cx+s,cy+s,col),OL,.7);
      g.fillStyle='rgba(255,250,240,0.2)';g.beginPath();g.ellipse(cx-s*.35,cy-s*.65,s*.55,s*.28,-.3,0,7);g.fill();};
    if(kind===0)stone(12,12,3.2+r()*1.6,r());                                  // single stone
    else if(kind===1){for(let k=0;k<4+Math.floor(r()*3);k++)stone(6+r()*12,10+r()*4,.9+r()*1.2,r()*6);} // pebble scatter
    else if(kind===2){stone(10,12,2.8+r(),r());stone(15.5,13,1.6+r()*.8,r()*6);stone(13,9.5,1.2,r()*6);} // small cluster
    else{const s=2.4+r();poly(g,[[12-s*2.2,13],[12-s*1.6,11],[12+s*1.8,10.6],[12+s*2.4,12.6],[12+s,14]],lgrad(g,6,10,18,14,col),OL,.7);ell(g,12,14,s*2.4,.8,'rgba(0,0,0,0.25)');} // flat slab
    if(r()<.5)grime(g,6,8,12,5,4,'rgba(110,130,60,0.5)',v+3);},0,1);}
function bushHD(v){return hdSprite('bh'+v,24,20,g=>{const r=mulberry(80+v*13),kind=v%4;ell(g,12,17.4,7,1.9,'rgba(0,0,0,0.3)');
    if(kind===0){const L=[];for(let i=0;i<24;i++){const a=-Math.PI*(.06+.88*r()),l=4+r()*8;L.push([12+Math.cos(a)*l,17.4+Math.sin(a)*l]);}
      g.strokeStyle=OL;g.lineWidth=1.3;for(const p of L){g.beginPath();g.moveTo(12,17.4);g.lineTo(p[0],p[1]);g.stroke();}
      L.forEach((p,i)=>{g.strokeStyle=['#8a7448','#6e5a38','#a08858'][i%3];g.lineWidth=.7;g.beginPath();g.moveTo(12,17.4);g.lineTo(p[0],p[1]);g.stroke();});
      for(const p of L)if(r()<.6)ell(g,p[0],p[1],.9,.7,['#9a8a4a','#7a8a3a','#b09858'][Math.floor(r()*3)]);}
    else if(kind===1){// sagebrush: twisted woody stems from the ground, a domed canopy of small silvery leaf clumps, dry flower spikes
      const bx=12,by=17.4;
      // woody stems: thick outlined trunks forking into the crown
      const stems=[];for(let k=0;k<6;k++){const a=-Math.PI*(.18+.64*(k/5))+(r()-.5)*.2,l=6+r()*3,mx=bx+Math.cos(a)*l*.45+(r()-.5),my=by+Math.sin(a)*l*.5;stems.push([[bx+(k-2.5)*.35,by],[mx,my],[bx+Math.cos(a)*l,by+Math.sin(a)*l*.95]]);}
      for(const st of stems){g.strokeStyle=OL;g.lineWidth=1.7;g.beginPath();g.moveTo(st[0][0],st[0][1]);g.quadraticCurveTo(st[1][0],st[1][1],st[2][0],st[2][1]);g.stroke();}
      for(const st of stems){g.strokeStyle='#6e5638';g.lineWidth=.9;g.beginPath();g.moveTo(st[0][0],st[0][1]);g.quadraticCurveTo(st[1][0],st[1][1],st[2][0],st[2][1]);g.stroke();g.strokeStyle='#9a7e58';g.lineWidth=.3;g.stroke();}
      // leaf clumps, back to front, dark underside then lit tops
      const C=[];for(let k=0;k<16;k++){const a=-Math.PI*(.08+.84*r()),d=3+r()*5.5;C.push([bx+Math.cos(a)*d*1.05,by-3.5+Math.sin(a)*d*.95,1.3+r()*1.1]);}
      C.sort((p,q)=>p[1]-q[1]);
      for(const[x,y,c]of C)ell(g,x,y,c*1.25+.55,c+.5,OL);
      for(const[x,y,c]of C){ell(g,x,y+.3,c*1.25,c,'#4e5a3e');
        for(let k=0;k<7;k++){const a=r()*6.283,d=r()*c*.9,lx=x+Math.cos(a)*d*1.2,ly=y+Math.sin(a)*d-.3;g.fillStyle=['#8e9a74','#a6ae88','#76845e','#b8bc9a'][Math.floor(r()*4)];
          g.beginPath();g.ellipse(lx,ly,.55,.32,a,0,7);g.fill();}
        g.fillStyle='rgba(225,230,205,0.5)';g.beginPath();g.ellipse(x-c*.3,y-c*.45,c*.55,c*.3,-.3,0,7);g.fill();}
      // stems peeking between clumps
      g.strokeStyle='#5a4630';g.lineWidth=.45;for(let k=0;k<4;k++){const x=bx-4+r()*8;g.beginPath();g.moveTo(x,by-1);g.lineTo(x+(r()-.5)*2,by-4-r()*2);g.stroke();}
      // dry yellow flower spikes poking out of the top
      for(let k=0;k<1+(v%3);k++){const x=bx-4+r()*8,y=by-7.5-r()*2.5,h=1.4+r()*1.4;g.strokeStyle=OL;g.lineWidth=.9;g.beginPath();g.moveTo(x,y+1.5);g.lineTo(x+.3,y-h);g.stroke();g.strokeStyle='#8a7a4a';g.lineWidth=.4;g.stroke();
        for(let q=0;q<3;q++){g.fillStyle=q%2?'#c8a848':'#a88a38';g.fillRect(x-.3+(q%2)*.4,y-h+q*.7,.6,.5);}}
      // fallen dry leaves at the base
      for(let k=0;k<5;k++){g.fillStyle=k%2?'#8a7a52':'#6e6444';g.fillRect(bx-6+r()*12,by-.4+r()*1.2,.8,.4);}}
    else if(kind===2){// thorn bush with dried berries
      g.strokeStyle=OL;g.lineWidth=1.2;const L=[];for(let i=0;i<14;i++){const a=-Math.PI*(.1+.8*r()),l=5+r()*7;const p=[12+Math.cos(a)*l,17.4+Math.sin(a)*l];L.push(p);g.beginPath();g.moveTo(12,17.4);g.quadraticCurveTo(12+(p[0]-12)*.4,17.4+(p[1]-17.4)*.7,p[0],p[1]);g.stroke();}
      g.strokeStyle='#5e4a32';g.lineWidth=.6;for(const p of L){g.beginPath();g.moveTo(12,17.4);g.quadraticCurveTo(12+(p[0]-12)*.4,17.4+(p[1]-17.4)*.7,p[0],p[1]);g.stroke();}
      for(const p of L){ell(g,p[0],p[1],1.6,1.1,'#6e7a3a',OL,.4);if(r()<.4)ell(g,p[0]+.8,p[1]+1,.8,.8,'#8a3a2a',OL,.3);}}
    else{// tumbleweed: a see-through ball of tangled, curling twigs resting on the ground
      const cx=12,cy=11.2,R=6.4;
      g.fillStyle='rgba(120,92,54,0.22)';g.beginPath();g.ellipse(cx,cy,R*.9,R*.82,0,0,7);g.fill();
      const tw=[];for(let k=0;k<46;k++){const a=r()*6.283,rr=R*(.35+r()*.65),b=a+.6+r()*1.8,rr2=R*(.35+r()*.65),c=(a+b)/2+(r()-.5)*.8,rc=R*(r()*.9);
        tw.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.88,cx+Math.cos(c)*rc,cy+Math.sin(c)*rc*.88,cx+Math.cos(b)*rr2,cy+Math.sin(b)*rr2*.88,k]);}
      const draw=(t,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(t[0],t[1]);g.quadraticCurveTo(t[2],t[3],t[4],t[5]);g.stroke();};
      // back twigs darker, then outline + front twigs lighter so the ball has depth
      for(const t of tw)if(t[6]%2)draw(t,.45,'#4e3a22');
      g.strokeStyle=OL;g.lineWidth=.8;g.beginPath();g.ellipse(cx,cy,R+.2,R*.88+.2,0,0,7);g.globalAlpha=.35;g.stroke();g.globalAlpha=1;
      for(const t of tw)if(!(t[6]%2)){draw(t,.95,'rgba(23,17,12,0.8)');draw(t,.5,['#a88a58','#c4a670','#8a6e44'][t[6]%3]);}
      for(let k=0;k<12;k++){const a=r()*6.283,x=cx+Math.cos(a)*R*.95,y=cy+Math.sin(a)*R*.84;g.strokeStyle='#b49660';g.lineWidth=.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*1.2,y+Math.sin(a)*1.1);g.stroke();}
      g.fillStyle='rgba(255,240,200,0.18)';g.beginPath();g.ellipse(cx-2,cy-2.6,2.6,1.6,-.4,0,7);g.fill();}});}
// grass tufts. kind: 0 dry, 1 olive, 2 marsh reeds, 3 ash-grey, 4 sickly irradiated
const GRASSC=[['#a89a58','#c4b46e','#8a7c44'],['#7a8a3e','#9aa452','#5e6a2e'],['#6e7a3a','#8a9448','#4e5a28'],['#8a8478','#a8a090','#6a6458'],['#a8b44a','#c4d05e','#7a8a2e']];
function grassHD(v,kind){return hdSprite('gr'+kind+'_'+v,22,18,g=>{const r=mulberry(1500+v*17+kind*101),C=GRASSC[kind];ell(g,11,16,7,1.6,'rgba(0,0,0,0.2)');
    const tufts=kind===2?2:2+Math.floor(r()*3);for(let t=0;t<tufts;t++){const cx=4+r()*14,n=kind===2?9:7+Math.floor(r()*6),hgt=kind===2?11:5+r()*5;
      for(let k=0;k<n;k++){const a=-Math.PI/2+(r()-.5)*(kind===2?.7:1.5),l=hgt*(.6+r()*.5),x2=cx+Math.cos(a)*l,y2=16+Math.sin(a)*l;
        g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.moveTo(cx,16);g.quadraticCurveTo(cx+(x2-cx)*.25,16+(y2-16)*.6,x2,y2);g.stroke();
        g.strokeStyle=C[Math.floor(r()*3)];g.lineWidth=.55;g.stroke();}
      if(kind===2&&r()<.7){const x=cx+(r()-.5)*2;g.strokeStyle=OL;g.lineWidth=1.2;g.beginPath();g.moveTo(x,16);g.lineTo(x+.5,3);g.stroke();ell(g,x+.5,4.5,.9,2.2,'#5e4022',OL,.4);}
      if(kind===4&&r()<.5)ell(g,cx,16-hgt*.8,.7,.7,'#d4ff8a');}});}
// yucca / desert agave: spiky rosette, sometimes with a dry flower stalk
function yuccaHD(v){return hdSprite('yu'+v,22,26,g=>{const r=mulberry(1700+v*23);ell(g,11,24,6,1.6,'rgba(0,0,0,0.28)');const n=11+Math.floor(r()*5),col=v%2?['#7a8a5a','#9aa87a','#56603e']:['#8a8a5e','#a8a87a','#606040'];
    if(v%3===0){g.strokeStyle=OL;g.lineWidth=1.6;g.beginPath();g.moveTo(11,22);g.lineTo(11.6,2);g.stroke();g.strokeStyle='#8a6a42';g.lineWidth=.9;g.stroke();for(let k=0;k<5;k++)ell(g,11.4+(k%2?1:-1),3+k*1.6,1,.7,'#c8b48a',OL,.3);}
    const leaves=[];for(let k=0;k<n;k++){const a=-Math.PI*(.04+.92*(k/(n-1)))+(r()-.5)*.2,l=6+r()*4;leaves.push([a,l]);}
    leaves.sort((p,q)=>Math.abs(q[0]+1.57)-Math.abs(p[0]+1.57));
    for(const[a,l]of leaves){const x2=11+Math.cos(a)*l,y2=23+Math.sin(a)*l*.95;const px=-Math.sin(a)*.9,py=Math.cos(a)*.9;
      poly(g,[[11+px,23+py],[x2,y2],[11-px,23-py]],lgrad(g,11,23,x2,y2,col),OL,.6);}
    for(let k=0;k<3;k++){const a=-Math.PI*(.2+.6*r());g.strokeStyle='#4a3a22';g.lineWidth=.5;g.beginPath();g.moveTo(11,23);g.lineTo(11+Math.cos(a)*5,23+Math.sin(a)*4);g.stroke();}});}
// ---------- v8.3 rubble: dusty heap of broken slabs, plaster, brick, planks and rebar ----------
const RUBMAT=[['#b8b2a6','#8e887c','#5e5a52'],['#a8a59c','#7e7b74','#55524c'],['#c8bca4','#a0937a','#6e6450'],['#9a5a40','#7a4430','#52301e']];
function rubbleHD(v){return hdSprite('rb'+v,30,20,g=>{const r=mulberry(2100+v*37);
    // dust mound
    const mound=[];for(let k=0;k<12;k++){const a=Math.PI+k/11*Math.PI,rr=1+(r()-.5)*.25;mound.push([15+Math.cos(a)*12*rr,16+Math.sin(a)*5.5*rr]);}
    mound.push([27,16.5],[3,16.5]);ell(g,15,17,13,2.6,'rgba(0,0,0,0.3)');
    poly(g,mound,lgrad(g,3,10,27,17,['#a89c86','#8a7e6a','#625848']),null);
    for(let k=0;k<40;k++){g.fillStyle=['rgba(60,50,40,0.5)','rgba(220,210,190,0.35)','rgba(120,60,40,0.4)'][k%3];g.fillRect(4+r()*22,11+r()*6,.6+r()*.6,.5);}
    // chunks back to front
    const ch=[];const n=6+Math.floor(r()*3);for(let k=0;k<n;k++)ch.push({x:6+r()*18,y:9+r()*7,s:1.6+r()*2.4,m:k%5===4?3:Math.floor(r()*3),a:r()*6.28});
    ch.sort((p,q)=>p.y-q.y);
    // bent rebar behind
    if(v%2===0){const x=10+r()*10;g.strokeStyle=OL;g.lineWidth=1.3;g.beginPath();g.moveTo(x,12);g.quadraticCurveTo(x+2,5,x+5+r()*2,4+r()*2);g.stroke();g.strokeStyle='#8a4a2a';g.lineWidth=.6;g.stroke();
      g.strokeStyle=OL;g.lineWidth=1.2;g.beginPath();g.moveTo(x+3,13);g.lineTo(x-1,6+r()*2);g.stroke();g.strokeStyle='#7a4024';g.lineWidth=.55;g.stroke();}
    // splintered plank
    if(v%3!==2){const y=10+r()*3,x0=4+r()*4,x1=x0+11+r()*5,tilt=(r()-.5)*4;poly(g,[[x0,y+tilt*.2],[x1,y-tilt],[x1+1.2,y-tilt+1.6],[x1-1,y-tilt+2.3],[x0,y+2.2+tilt*.2]],lgrad(g,x0,y,x0,y+2.4,['#a8784a','#7a5232','#4e321c']),OL,.6);
      g.fillStyle='#c8c0b0';g.fillRect(x0+2,y+.7,.6,.6);g.strokeStyle='rgba(40,25,10,0.5)';g.lineWidth=.3;g.beginPath();g.moveTo(x0+1,y+1.2);g.lineTo(x1-2,y-tilt+1.2);g.stroke();}
    for(const c of ch){const M=RUBMAT[c.m],k=4+Math.floor(r()*2),top=[];for(let i=0;i<k;i++){const a=c.a+i/k*6.283+(r()-.5)*.5,rr=c.s*(.7+r()*.45);top.push([c.x+Math.cos(a)*rr*1.3,c.y+Math.sin(a)*rr*.6-c.s*.55]);}
      const th=Math.min(2.2,c.s*.6);
      // side faces (thickness)
      poly(g,top.map(([x,y])=>[x,y+th]),M[2],OL,.7);
      for(let i=0;i<k;i++){const p=top[i],q=top[(i+1)%k];if(q[0]>p[0]-.01&&(p[1]+q[1])/2>c.y-c.s*.6)poly(g,[p,q,[q[0],q[1]+th],[p[0],p[1]+th]],i%2?M[2]:M[1],null);}
      poly(g,top,lgrad(g,c.x-c.s,c.y-c.s,c.x+c.s,c.y+c.s,[dk(M[0],1.08),M[0],M[1]]),OL,.7);
      if(c.m===3){g.strokeStyle='rgba(230,220,200,0.45)';g.lineWidth=.35;g.beginPath();g.moveTo(top[0][0],top[0][1]+.6);g.lineTo(top[2][0],top[2][1]+.6);g.stroke();}
      else if(r()<.6){g.strokeStyle='rgba(40,35,30,0.55)';g.lineWidth=.35;g.beginPath();g.moveTo(c.x-c.s*.6,c.y-c.s*.6);g.lineTo(c.x+c.s*.2,c.y-c.s*.3);g.lineTo(c.x+c.s*.5,c.y-c.s*.8);g.stroke();}}
    // loose grit in front
    for(let k=0;k<7;k++){const x=4+r()*22,y=15+r()*2.2,s=.5+r()*.8;ell(g,x,y,s*1.2,s*.7,RUBMAT[Math.floor(r()*4)][1],OL,.35);}});}
// ---------- v8.3 rubble: eight debris types, each with its own random layout ----------
function rubbleHD(v){return hdSprite('rb3_'+v,30,20,g=>{const r=mulberry(2600+v*53),kind=v%8,CX=15,CY=15;
  const P=(x,y,z)=>[CX+(x-y),CY+(x+y)/2-z];
  const OLW=.5;
  // box with per-corner base heights (lets slabs tilt); a along x, b along y
  const box=(x,y,a,b,h,c,zs)=>{zs=zs||[0,0,0,0];const X0=x-a/2,X1=x+a/2,Y0=y-b/2,Y1=y+b/2;const z=[zs[0],zs[1],zs[2],zs[3]];
    const B=[[X0,Y0,z[0]],[X1,Y0,z[1]],[X1,Y1,z[2]],[X0,Y1,z[3]]],T=B.map(([px,py,pz])=>P(px,py,pz+h)),Bs=B.map(([px,py,pz])=>P(px,py,pz));
    poly(g,[Bs[1],Bs[2],T[2],T[1]],c[2],OL,OLW);poly(g,[Bs[3],Bs[2],T[2],T[3]],c[1],OL,OLW);poly(g,T,c[0],OL,OLW);return T;};
  const dust=(col,a)=>{g.save();g.translate(CX,CY+.5);g.scale(1,.36);const gr=g.createRadialGradient(0,0,1,0,0,12.5);const c=col.slice(1),rr_=parseInt(c.slice(0,2),16),gg_=parseInt(c.slice(2,4),16),bb_=parseInt(c.slice(4,6),16);gr.addColorStop(0,`rgba(${rr_},${gg_},${bb_},${a*.75})`);gr.addColorStop(.7,`rgba(${rr_},${gg_},${bb_},${a*.4})`);gr.addColorStop(1,`rgba(${rr_},${gg_},${bb_},0)`);g.fillStyle=gr;g.beginPath();g.arc(0,0,12.5,0,7);g.fill();g.restore();
    for(let k=0;k<30;k++){g.fillStyle=['rgba(50,40,30,0.45)','rgba(225,215,195,0.35)','rgba(110,90,70,0.45)'][k%3];g.fillRect(CX-11+r()*22,CY-2.5+r()*6,.5+r()*.5,.45);}};
  const shadow=()=>ell(g,CX,CY+1,9,2.2,'rgba(0,0,0,0.18)');
  const plank=(x0,y0,x1,y1,w,col)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l*w/2,ny=dx/l*w/2;
    poly(g,[[x0+nx,y0+ny],[x1+nx,y1+ny],[x1+nx*.2+dx/l*.8,y1+ny*.2+dy/l*.8],[x1-nx,y1-ny],[x0-nx,y0-ny+1],[x0+nx,y0+ny+1]],dk(col,.6),OL,OLW);
    poly(g,[[x0+nx,y0+ny],[x1+nx,y1+ny],[x1-nx,y1-ny],[x0-nx,y0-ny]],lgrad(g,x0,y0-w,x0,y0+w,[dk(col,1.2),col,dk(col,.75)]),OL,OLW);
    g.strokeStyle='rgba(40,25,12,0.45)';g.lineWidth=.3;g.beginPath();g.moveTo(x0+dx*.1,y0+dy*.1);g.lineTo(x0+dx*.85,y0+dy*.85);g.stroke();
    if(r()<.6){g.fillStyle='#b8b4ac';g.fillRect(x0+dx*.2-.3,y0+dy*.2-.3,.6,.6);}};
  const chunk=(x,y,s,c)=>{const k=5,top=[],th=Math.min(1.6,s*.5);for(let i=0;i<k;i++){const a=i/k*6.283+r()*.6,rr=s*(.65+r()*.45);top.push([x+Math.cos(a)*rr*1.3,y+Math.sin(a)*rr*.6-th]);}
    poly(g,top.map(([px,py])=>[px,py+th]),c[2],OL,OLW);poly(g,top,lgrad(g,x-s,y-s,x+s,y+s,[c[0],c[1]]),OL,OLW);};
  const rebar=(x,y)=>{const pts=[[x,y],[x+1+r()*2,y-4-r()*3],[x+3+r()*3,y-6-r()*2]];g.strokeStyle=OL;g.lineWidth=1.1;g.beginPath();g.moveTo(...pts[0]);g.quadraticCurveTo(...pts[1],...pts[2]);g.stroke();g.strokeStyle='#8a4a2a';g.lineWidth=.5;g.stroke();};
  const CONC=['#b4afa6','#8c877e','#5e5a54'],BRK=[['#a85a3e','#844430','#5a2e20'],['#9a5038','#7a3c2a','#52281a'],['#b46a4a','#8e5038','#60341f']],CIN=['#a8a8a2','#82827c','#585854'];
  shadow();
  if(kind===0){dust('#9a9488',.85);const n=3+Math.floor(r()*2);const S=[];for(let i=0;i<n;i++)S.push([(r()-.5)*7,(r()-.5)*5,4+r()*3,3+r()*2.5,i*.9]);S.sort((p,q)=>(p[0]+p[1])-(q[0]+q[1]));
    rebar(CX-3+r()*6,CY-2);for(const[x,y,a,b,z]of S){const t=r()*2.2;box(x,y,a,b,1,CONC,[z,z+t*.3,z+t,z+t*.6]);}
    for(let k=0;k<4;k++)chunk(CX-9+r()*18,CY+r()*3,.8+r()*.8,CONC);if(r()<.6)rebar(CX+2+r()*4,CY);}
  else if(kind===1){dust('#a08a74',.8);const B=[];for(let i=0;i<14+Math.floor(r()*8);i++){const t=r()*6.283,d=Math.sqrt(r());const x=Math.cos(t)*d*6,y=Math.sin(t)*d*4;B.push([x,y,r()<.5,Math.max(0,2.6*(1-d))+r()*.6,BRK[Math.floor(r()*3)]]);}
    B.sort((p,q)=>(p[0]+p[1]+p[3]*.5)-(q[0]+q[1]+q[3]*.5));for(const[x,y,rot,z,c]of B){const T=box(x,y,rot?2.6:1.2,rot?1.2:2.6,1,c,[z,z,z,z]);if(r()<.3){g.fillStyle='rgba(220,210,190,0.45)';g.fillRect(T[0][0]-.5,T[0][1],1.6,.4);}}}
  else if(kind===2){dust('#9a8a70',.75);for(let k=0;k<30;k++){g.fillStyle='rgba(190,150,100,0.45)';g.fillRect(CX-9+r()*18,CY-1+r()*4,.6,.35);}
    const L=[];for(let i=0;i<4+Math.floor(r()*3);i++){const a=r()*3.14,l=8+r()*8,cx=CX+(r()-.5)*8,cy=CY-1+(r()-.5)*4-i*.6;L.push([cx-Math.cos(a)*l/2,cy-Math.sin(a)*l/4,cx+Math.cos(a)*l/2,cy+Math.sin(a)*l/4,1.4+r()*1.4,['#8a6236','#a8784a','#6e4c2a','#7a5a3a'][i%4]]);}
    for(const p of L)plank(...p);}
  else if(kind===3){dust('#b4aa98',.8);for(let i=0;i<3;i++){const y=CY-3+i*1.4,x=CX-7+r()*3;g.strokeStyle=OL;g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.lineTo(x+12+r()*3,y-2-r());g.stroke();g.strokeStyle='#8a6a42';g.lineWidth=.6;g.stroke();}
    const PL=[['#d8d0c0','#b8ae9c','#867c6c'],['#c8c0ae','#a69c8a','#746a5a']];for(let k=0;k<6;k++)chunk(CX-8+r()*16,CY-1+r()*4,1.3+r()*1.8,PL[k%2]);
    const wx=CX-6+r()*10,wy=CY+r()*2;poly(g,[[wx,wy],[wx+4,wy-1],[wx+5,wy+1],[wx+1,wy+2]],'#7a8a6e',OL,OLW);g.fillStyle='rgba(200,180,120,0.6)';for(let k=0;k<4;k++)g.fillRect(wx+.8+k,wy-.2+k*.25,.5,.5);}
  else if(kind===4){dust('#8e8478',.7);const RU=['#a8603a','#8a4a2a','#5e301a'];
    for(let i=0;i<2+Math.floor(r()*2);i++){const x=CX-8+r()*5+i*3.5,y=CY-1+r()*3,w=6+r()*4,h=3.5+r()*1.5,lift=r()*1.6,bend=(r()-.5)*2;
      const pts=[[x,y],[x+w,y-w*.45-lift],[x+w+bend,y-w*.45-lift+h],[x+bend,y+h]];poly(g,pts,lgrad(g,x,y-4,x+w,y+h,[dk(RU[0],1.15),RU[0],RU[1],RU[2]]),OL,OLW);
      for(let k=1;k<8;k++){const t=k/8;g.strokeStyle=k%2?'rgba(30,15,8,0.6)':'rgba(230,170,120,0.35)';g.lineWidth=k%2?.45:.3;g.beginPath();g.moveTo(x+(pts[3][0]-x)*t,y+(pts[3][1]-y)*t);g.lineTo(pts[1][0]+(pts[2][0]-pts[1][0])*t,pts[1][1]+(pts[2][1]-pts[1][1])*t);g.stroke();}
      grime(g,x,y-w*.4,w,h+2,8,'rgba(70,30,10,0.5)',v+i);}}
  else if(kind===5){dust('#9a968c',.8);const B=[];const n=4+Math.floor(r()*3);for(let i=0;i<n;i++)B.push([(r()-.5)*9,(r()-.5)*5,r()<.5,i<2&&r()<.6?1.3:0]);B.sort((p,q)=>(p[0]+p[1]+p[3])-(q[0]+q[1]+q[3]));
    for(const[x,y,rot,z]of B){const a=rot?3:1.5,b=rot?1.5:3;const T=box(x,y,a,b,1.4,CIN,[z,z,z,z]);const c=[(T[0][0]+T[2][0])/2,(T[0][1]+T[2][1])/2];g.fillStyle='#3a3a36';
      if(rot){g.fillRect(c[0]-1.2,c[1]-.9,.9,.5);g.fillRect(c[0]+.2,c[1]-.1,.9,.5);}else{g.fillRect(c[0]-1,c[1]-.1,.9,.5);g.fillRect(c[0]+.1,c[1]-.9,.9,.5);}}
    for(let k=0;k<3;k++)chunk(CX-8+r()*16,CY+1+r()*2,.7+r()*.6,CIN);}
  else if(kind===6){dust('#8a8278',.75);if(r()<.7)plank(CX-9,CY-3+r()*2,CX+6,CY-6+r()*2,1.6,'#6e4c2a');
    const SC=[['#4a4a52','#3a3a40','#26262a'],['#5a4a42','#46382f','#2e2420'],['#525a5e','#3e4448','#2a2e30']],c=SC[Math.floor(r()*3)];
    for(let i=0;i<18+Math.floor(r()*8);i++){const t=r()*6.283,d=Math.sqrt(r()),x=CX+Math.cos(t)*d*9,y=CY+Math.sin(t)*d*3.4-(1-d)*2.4;const w=2.4+r(),h=1.4+r()*.6,sk=(r()-.5)*1.2;
      poly(g,[[x,y],[x+w,y+sk-.5],[x+w,y+sk+h-.5],[x,y+h]],lgrad(g,x,y,x+w,y+h,[dk(c[0],1.2),c[0],c[1]]),OL,.4);}}
  else{dust('#968a78',.75);for(let k=0;k<3;k++)chunk(CX-8+r()*16,CY+r()*3,1+r()*1.2,CONC);
    const cx=CX-4+r()*3,cy=CY-1;for(const[a,b]of[[[cx,cy],[cx+2,cy-5]],[[cx+4,cy+1],[cx+5,cy-4]],[[cx+1,cy-3],[cx+6,cy-5]]])plank(a[0],a[1],b[0],b[1],.9,'#8a6236');
    for(let k=0;k<4;k++){const x=CX-6+r()*13,y=CY+r()*3;poly(g,[[x,y],[x+1.6,y-1.2],[x+1,y+.6]],'rgba(170,210,220,0.75)',OL,.35);}
    const tx=CX+4+r()*3,ty=CY+r();rrect(g,tx,ty-2.2,1.8,2.4,.4,'#9aa0a6',OL,.4);g.fillStyle='#c8402e';g.fillRect(tx,ty-1.5,1.8,.8);
    poly(g,[[CX-9,CY+1],[CX-6,CY],[CX-5,CY+2],[CX-8,CY+2.6]],'#6e7a8a',OL,.4);}
  });}

// Pre-scaled copy of a sprite so it is always drawn pixel-for-pixel (non-integer runtime scaling shimmers and judders as it moves)
function SS(s,sc){sc=Math.round(sc*40)/40;if(sc===1||!s)return s;const m=s._sc||(s._sc=new Map());let c=m.get(sc);if(c)return c;
  c=document.createElement('canvas');c.width=Math.max(1,Math.round(s.width*sc));c.height=Math.max(1,Math.round(s.height*sc));const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(s,0,0,c.width,c.height);
  c.lw=s.lw*c.width/s.width;c.lh=s.lh*c.height/s.height;m.set(sc,c);return c;}
// ---------- v8.9.3 trees: rooted into the ground, flared trunk, bark detail ----------
const TREEC=[['#6e5440','#4e3a2a','#2e2218','#8a6e54'],['#9a948a','#726c64','#46423e','#bab4aa'],['#5e4a3a','#3e3024','#241a12','#7a6450'],['#7a6a58','#564838','#342a20','#988670']];
function treeHD(v){return hdSprite('tr4_'+v,60,62,g=>{const r=mulberry(4100+v*97),C=TREEC[v%4],kind=Math.floor(v/4)%4;g.lineCap='round';g.lineJoin='round';
    const BX=30,BY=57,lean=[(r()-.5)*.1,(r()-.5)*.08,(r()<.5?-1:1)*(.13+r()*.08),(r()-.5)*.06][kind];
    // ground: soft disturbed soil and a dark contact shadow
    {const gr=g.createRadialGradient(BX,BY,1,BX,BY,14);gr.addColorStop(0,'rgba(34,24,14,0.65)');gr.addColorStop(.55,'rgba(60,44,28,0.35)');gr.addColorStop(1,'rgba(60,44,28,0)');g.fillStyle=gr;g.save();g.translate(BX,BY);g.scale(1,.4);g.beginPath();g.arc(0,0,14,0,7);g.fill();g.restore();}
    for(let k=0;k<16;k++){const a=r()*6.283,d=5+r()*8;g.fillStyle=k%3?'rgba(80,62,44,0.55)':'rgba(170,150,120,0.45)';g.fillRect(BX+Math.cos(a)*d,BY+Math.sin(a)*d*.4,.7+r()*.6,.5);}
    const segs=[];const seg=(x,y,x2,y2,w,w2)=>segs.push([x,y,x2,y2,w,w2]);
    // trunk path
    const H=kind===3?14+r()*6:26+r()*8,topX=BX+lean*H*1.5,topY=BY-H,w0=kind===3?6.4:5.4,w1=kind===3?4.6:2.1;
    const tr=(t,sd)=>{const x=BX+(topX-BX)*t+Math.sin(t*3)*lean*4,y=BY-1.5+(topY-BY+1.5)*t,w=w0*(1-t)+w1*t+(t<.14?(0.14-t)*20:0);return[x+sd*w/2,y,w];};
    // roots: tapered wedges running out along the ground and sinking in
    const nR=4+Math.floor(r()*2);const roots=[];for(let k=0;k<nR;k++)roots.push([Math.PI*(.06+.88*k/(nR-1))+(r()-.5)*.2,6.5+r()*5.5]);
    for(const[a,l]of roots){const ex=BX+Math.cos(a)*l*1.15,ey=BY+Math.sin(a)*l*.36+.2,nx=-Math.sin(a),ny=Math.cos(a)*.4;
      const p0=[BX+nx*2.6,BY-1.8+ny*2.6],p1=[BX-nx*2.6,BY-1.8-ny*2.6];
      poly(g,[p0,[ex+nx*.3,ey+ny*.3],[ex-nx*.3,ey-ny*.3],p1],lgrad(g,BX,BY-2,ex,ey,[C[0],C[1],C[2]]),OL,.6);
      g.strokeStyle=C[3];g.lineWidth=.45;g.beginPath();g.moveTo(BX,BY-2);g.lineTo(ex-Math.cos(a)*1.2,ey-.5);g.stroke();
      const sg=g.createRadialGradient(ex,ey,0,ex,ey,2.6);sg.addColorStop(0,'rgba(70,52,34,0.95)');sg.addColorStop(1,'rgba(70,52,34,0)');g.fillStyle=sg;g.fillRect(ex-3,ey-2,6,4);}
    // trunk body
    const L=[],Rr=[];for(let k=0;k<=12;k++){const t=k/12;const a=tr(t,-1),b=tr(t,1);L.push([a[0],a[1]]);Rr.push([b[0],b[1]]);}
    poly(g,[...L,...Rr.reverse()],lgrad(g,BX-7,0,BX+7,0,[C[3],C[0],C[1],C[2]]),OL,.9);
    // branch structure: gather segments first, then outline all, then fill, so joints never show
    const br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l-l*.06,w2=w*.62;seg(x,y,x2,y2,w,w2);if(d<=0||w<.7)return;
      const n=d>2?2:1+(r()<.55?1:0);for(let i=0;i<n;i++)br(x2,y2,a+(r()-.5)*.8+(i?.45:-.45),l*(.62+r()*.16),w2,d-1);};
    if(kind===3){const a=tr(1,-1),b=tr(1,1),cx=(a[0]+b[0])/2;poly(g,[[a[0],a[1]],[a[0]+.8,a[1]-3.2],[a[0]+2,a[1]-.9],[cx,a[1]-4.2],[b[0]-1.4,a[1]-.6],[b[0],a[1]-2.4],[b[0],b[1]]],C[3],OL,.6);const m=tr(.6,1);br(m[0],m[1],-.45,4,1.2,0);}
    else{const c=tr(1,0);const nb=kind===1?2:3;for(let i=0;i<nb;i++)br(c[0],c[1],-Math.PI/2+lean*2+(i-(nb-1)/2)*(.62+r()*.3),7+r()*4,2,kind===1?2:3);
      for(let i=0;i<(kind===2?3:2);i++){const t=.45+r()*.35,sd=r()<.5?-1:1,p=tr(t,sd*.85);br(p[0],p[1],-Math.PI/2+sd*(.85+r()*.4),4+r()*4,1.4,kind===1?1:2);}}
    const quad=(s_,grow)=>{const[x,y,x2,y2,w,w2]=s_,dx=x2-x,dy=y2-y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,a=(w+grow)/2,b=(w2+grow)/2;return[[x+nx*a,y+ny*a],[x2+nx*b,y2+ny*b],[x2-nx*b,y2-ny*b],[x-nx*a,y-ny*a]];};
    g.fillStyle=OL;for(const s_ of segs){g.beginPath();const q=quad(s_,1.1);g.moveTo(...q[0]);for(const p of q.slice(1))g.lineTo(...p);g.closePath();g.fill();g.beginPath();g.arc(s_[2],s_[3],(s_[5]+1.1)/2,0,7);g.fill();g.beginPath();g.arc(s_[0],s_[1],(s_[4]+1.1)/2,0,7);g.fill();}
    for(const s_ of segs){g.fillStyle=C[1];g.beginPath();const q=quad(s_,0);g.moveTo(...q[0]);for(const p of q.slice(1))g.lineTo(...p);g.closePath();g.fill();g.beginPath();g.arc(s_[2],s_[3],s_[5]/2,0,7);g.fill();g.beginPath();g.arc(s_[0],s_[1],s_[4]/2,0,7);g.fill();}
    g.strokeStyle=C[3];for(const s_ of segs){g.lineWidth=Math.max(.3,s_[4]*.3);g.beginPath();g.moveTo(s_[0]-s_[4]*.18,s_[1]-s_[4]*.12);g.lineTo(s_[2]-s_[5]*.18,s_[3]-s_[5]*.12);g.stroke();}
    // re-cover the crown joint with the trunk top
    {const a=tr(.9,-1),b=tr(.9,1),c=tr(1,-1),d=tr(1,1);poly(g,[[a[0],a[1]],[c[0],c[1]],[d[0],d[1]],[b[0],b[1]]],lgrad(g,BX-5,0,BX+5,0,[C[3],C[0],C[1]]));}
    // bark grooves, knots, bleached streaks
    g.strokeStyle='rgba(20,12,6,0.5)';g.lineWidth=.45;for(let k=0;k<5;k++){const off=-.7+k*.35;g.beginPath();for(let s2=0;s2<=8;s2++){const t=.05+s2/8*.85,p=tr(t,off);const jx=(r()-.5)*.6;s2?g.lineTo(p[0]+jx,p[1]):g.moveTo(p[0]+jx,p[1]);}g.stroke();}
    for(let k=0;k<2;k++){const p=tr(.3+r()*.5,(r()-.5)*.6);ell(g,p[0],p[1],1,1.4,C[2],OL,.4);ell(g,p[0]+.2,p[1]+.2,.45,.7,'#120a06');}
    if(kind===1){g.fillStyle='rgba(230,225,210,0.25)';for(let k=0;k<4;k++){const p=tr(.2+r()*.6,-.5);g.fillRect(p[0],p[1],1.2,2+r()*3);}}
    // soil lip and grass over the base so it sits in the ground
    g.fillStyle='rgba(78,58,38,0.85)';g.beginPath();g.ellipse(BX,BY+.4,5.2,1.4,0,0,Math.PI);g.fill();
    for(let k=0;k<4+Math.floor(r()*3);k++){const cx=BX+(r()-.5)*18,cy=BY+(r()-.1)*3.4;for(let j=0;j<5;j++){const a=-Math.PI/2+(r()-.5)*1.2,l=2+r()*3;g.strokeStyle=OL;g.lineWidth=.8;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);g.stroke();g.strokeStyle=['#8a8a3a','#a89a58','#6e7a2e'][j%3];g.lineWidth=.45;g.stroke();}}
  },false,1);}
// ---------- v8.9.5 fallen sticks ----------
function sticksHD(v){return hdSprite('stk'+v,24,14,g=>{const r=mulberry(5200+v*29);ell(g,12,11,8,1.8,'rgba(0,0,0,0.25)');g.lineCap='round';
    const n=2+Math.floor(r()*3),cols=[['#8a6a46','#5e4630'],['#9a7a52','#6a4e34'],['#7a5e40','#4e3824']];
    for(let k=0;k<n;k++){const a=(r()-.5)*.9+(k%2?.25:-.25),l=8+r()*6,cx=12+(r()-.5)*5,cy=9.5+(r()-.5)*2.4,x0=cx-Math.cos(a)*l/2,y0=cy-Math.sin(a)*l/4,x1=cx+Math.cos(a)*l/2,y1=cy+Math.sin(a)*l/4,c=cols[k%3];
      g.strokeStyle=OL;g.lineWidth=1.7;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle=c[0];g.lineWidth=1;g.stroke();g.strokeStyle='rgba(255,235,200,0.3)';g.lineWidth=.3;g.beginPath();g.moveTo(x0,y0-.3);g.lineTo(x1,y1-.3);g.stroke();
      for(let t=0;t<2;t++){const u=.3+r()*.5,bx=x0+(x1-x0)*u,by=y0+(y1-y0)*u,ba=a+(r()<.5?-1:1)*(.6+r()*.5);g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(ba)*2.4,by+Math.sin(ba)*1.2-.6);g.stroke();g.strokeStyle=c[1];g.lineWidth=.5;g.stroke();}}
    for(let k=0;k<3;k++){const x=6+r()*12,y=9+r()*3;g.fillStyle=['#a88a4a','#8a6e3a','#b49a5a'][k];g.beginPath();g.ellipse(x,y,1,.5,r()*3,0,7);g.fill();}});}
