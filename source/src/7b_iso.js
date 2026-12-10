// ================= ISOMETRIC RENDERER (v5) =================
const WALLH=24;
const isoX=(x,y)=>x-y, isoY=(x,y)=>(x+y)/2-terrainZ(x,y);
function isoTransform(src){const sw=src.width,sh=src.height,dw=sw+sh,dh=Math.ceil((sw+sh)/2);const sd=src.getContext('2d').getImageData(0,0,sw,sh).data;
  const out=mk(dw,dh);const g=out.getContext('2d');const id=g.createImageData(dw,dh);const dd=id.data;
  for(let py=0;py<dh;py++){const x0=Math.max(0,sh-2*py-2),x1=Math.min(dw,sh+2*py+2);for(let px=x0;px<x1;px++){const sx=px-sh;const u=Math.floor(py+sx/2),v=Math.floor(py-sx/2);if(u<0||v<0||u>=sw||v>=sh)continue;const si=(v*sw+u)*4;if(!sd[si+3])continue;const di=(py*dw+px)*4;dd[di]=sd[si];dd[di+1]=sd[si+1];dd[di+2]=sd[si+2];dd[di+3]=sd[si+3];}}
  g.putImageData(id,0,0);return out;}
// ---------- wall blocks ----------
const ISOTOP=[],ISOF=[[],[],[]];
function faceTex(ti,v,seed){const h=WALLH;return mk(16,h,g=>{const r=mulberry(seed);
  if(ti===0){P_(g,'#4a2a1e',0,0,16,h);for(let y=0;y<h;y+=4){const off=((y/4)%2)?4:0;for(let x=-off;x<16;x+=8){P_(g,['#86452e','#7a3e2a','#8f4f34','#723a27','#94543a'][Math.floor(r()*5)],x+1,y+1,7,Math.min(3,h-y-1));P_(g,'#a8644a',x+1,y+1,6,1);}}speck(g,r,['#5e3222','#9a5a3e'],10,16,h);}
  else if(ti===1){P_(g,'#77756f',0,0,16,h);speck(g,r,['#6a6862','#84827c','#5e5c56','#8e8c86'],70,16,h);P_(g,'#5e5c56',0,0,1,h);P_(g,'#8a8882',0,h-7,16,1);P_(g,'#5e5c56',0,h-6,16,1);if(r()<.6)P_(g,'#5e5848',Math.floor(r()*12),9,2,h-12);}
  else{for(let x=0;x<16;x++)P_(g,x%4<2?'#62717a':'#4a565c',x,0,1,h);for(let x=1;x<16;x+=4)P_(g,'#7d8c92',x,0,1,h);speck(g,r,['#8a4a2a','#a05a32','#6e3a22'],18,16,h);P_(g,'#3e4a50',0,8,16,1);}
  if(v===1){if(ti===0){P_(g,'#3a2418',3,5,10,11);P_(g,'#141a1e',4,6,8,9);P_(g,'#3a4a52',5,7,2,1);line(g,'#5f7682',8,8,11,13);P_(g,'#3a2418',7,6,1,9);P_(g,'#c8b8a0',3,16,10,1);}
    else if(ti===1){P_(g,'#2a2e30',3,5,10,10);P_(g,'#141618',4,6,8,8);for(let x=4;x<13;x+=2)P_(g,'#8a9094',x,5,1,10);P_(g,'#9a9892',3,15,10,1);}
    else{P_(g,'#2c3336',3,5,10,10);P_(g,'#e8c547',4,6,8,8);P_(g,'#fff0a0',5,7,3,2);P_(g,'#2c3336',7,6,1,8);P_(g,'#2c3336',4,10,8,1);P_(g,'#9aa8ae',3,15,10,1);}}
  if(v===2){if(ti===0){P_(g,'#141a1e',3,5,10,11);for(const y of[6,9,12])P_(g,'#8a6236',2,y,12,2),P_(g,'#5e4022',2,y+1,12,1);P_(g,'#c8b070',4,7,1,1);}
    else if(ti===1){line(g,'#4a4844',3,2,6,9);line(g,'#4a4844',6,9,5,16);line(g,'#4a4844',6,9,11,13);P_(g,'#8a3a2a',9,4,4,4);P_(g,'#e9dfc4',10,5,2,1);}
    else{P_(g,'#2c3336',5,6,6,6);for(let y=7;y<12;y+=2)P_(g,'#7d8c92',5,y,6,1);P_(g,'#8a4a2a',2,14,3,4);}}
  P_(g,'rgba(0,0,0,0.35)',0,h-3,16,3);P_(g,'rgba(255,240,210,0.18)',0,0,16,1);});}
function isoFace(tex,side){const h=WALLH,sd=tex.getContext('2d').getImageData(0,0,16,h).data;const out=mk(32,16+h);const g=out.getContext('2d');const id=g.createImageData(32,16+h);const dd=id.data;
  const sh=side===0?1:.68;
  for(let px=0;px<16;px++){const col=side===0?px:px+16;const yt=side===0?8+Math.floor(px/2):16-Math.floor((px+1)/2);
    for(let ty=0;ty<h;ty++){const si=(ty*16+px)*4;const di=((yt+ty)*32+col)*4;let k=sh;if(ty===h-1){dd[di]=28;dd[di+1]=22;dd[di+2]=18;dd[di+3]=255;continue;}
      dd[di]=sd[si]*k;dd[di+1]=sd[si+1]*k;dd[di+2]=sd[si+2]*k;dd[di+3]=255;}}
  g.putImageData(id,0,0);return out;}
function genIsoWalls(){for(let ti=0;ti<3;ti++){ISOTOP[ti]=[];for(let m=0;m<16;m++)ISOTOP[ti][m]=isoTransform(WCAP[ti][m][0]);for(let v=0;v<3;v++){const t=faceTex(ti,v,ti*31+v*7+3);ISOF[ti][v]=[isoFace(t,0),isoFace(t,1)];}}}
function wallVar(x,y,side,ti){if(ti===2){if(x>=SH.x0&&x<=SH.x1&&y>=SH.y0&&y<=SH.y1){if(side===0&&y===SH.y1&&Math.abs(x)===4)return 1;return 0;}return hash(x,y,SEED+21+side*9)<.14?1:0;}const h=hash(x,y,SEED+21+side*9);return h<.2?1:h<.3?2:0;}
// ---------- chunk ground ----------
function chunkIso(c){if(c.iv)return c.iv;const src=chunkCanvas(c);c.iv=isoTransform(src);c.cv=null;return c.iv;}
const ROOFI=new Map();
function roofIso(b,key,style){let c=ROOFI.get(key);if(!c){c=isoTransform(roofCanvas(b,key,style));ROOFI.set(key,c);}return c;}
function drawLighting(dark,lights){if(dark<=.01)return;lg.globalCompositeOperation='source-over';lg.clearRect(0,0,W/2,H/2);lg.fillStyle=`rgba(7,11,30,${dark})`;lg.fillRect(0,0,W/2,H/2);lg.globalCompositeOperation='destination-out';
  const S=lights.map(L=>{const sx=isoX(L.x,L.y)-camX,sy=isoY(L.x,L.y)-camY-6;const vis=sx>=-L.r&&sy>=-L.r&&sx<=W+L.r&&sy<=H+L.r;
    const poly=(vis&&L.r>=24&&typeof lightPoly==='function')?lightPoly(L.x,L.y,L.r,L.r>60?48:36):null;
    return{x:sx,y:sy,r:L.r,col:L.col,poly,vis};});
  for(const L of S){if(!L.vis)continue;const x=L.x/2,y=L.y/2,r=L.r/2;lg.save();
    if(L.poly&&L.poly.length>2){lg.beginPath();lg.moveTo(L.poly[0][0]/2,L.poly[0][1]/2);for(let i=1;i<L.poly.length;i++)lg.lineTo(L.poly[i][0]/2,L.poly[i][1]/2);lg.closePath();lg.clip();}
    lg.translate(x,y);lg.scale(1.15,.75);const gr=lg.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');lg.fillStyle=gr;lg.beginPath();lg.arc(0,0,r,0,7);lg.fill();lg.restore();}
  ctx.imageSmoothingEnabled=false;ctx.drawImage(LC,0,0,W,H);
  ctx.globalCompositeOperation='lighter';for(const L of S)if(L.col&&L.vis){ctx.save();
    if(L.poly&&L.poly.length>2){ctx.beginPath();ctx.moveTo(L.poly[0][0],L.poly[0][1]);for(let i=1;i<L.poly.length;i++)ctx.lineTo(L.poly[i][0],L.poly[i][1]);ctx.closePath();ctx.clip();}
    const gr=ctx.createRadialGradient(L.x,L.y,0,L.x,L.y,L.r);gr.addColorStop(0,L.col);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(L.x-L.r,L.y-L.r,L.r*2,L.r*2);ctx.restore();}ctx.globalCompositeOperation='source-over';}
