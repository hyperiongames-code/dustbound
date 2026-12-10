// ================= HD RENDERER (v7) — PtDesigns CC0 art =================
const IMG={};
const FLOATC={'#e8c547':'#d8c08a','#8fb83e':'#a8b070','#8fc8ff':'#8aa4b0','#ffb84a':'#d09a5a','#e9dfc4':'#cbbd9c','#d9c08c':'#c8b48a'};
function loadAssets(done){const L=[['props','assets/props.webp'],['tiles','assets/tiles.webp'],['ground','assets/ground.webp'],['items','assets/items.webp'],['vehicles','assets/vehicles.webp'],['bld','assets/bld.webp'],['landmarks','assets/landmarks.webp'],['qfence','assets/qfence.webp'],['clothing','assets/clothing.webp'],['doll','assets/doll.webp']];let n=0;
  const draw=()=>{ctx.setTransform(K,0,0,K,0,0);R(0,0,W,H,'#0b0a09');txtC('LOADING WASTELAND... '+Math.round(n/L.length*100)+'%',W/2,H/2,'#e9dfc4');};draw();
  for(const[k,src]of L){const im=new Image();im.onload=()=>{IMG[k]=im;n++;draw();if(n===L.length)done();};im.onerror=()=>{ctx.setTransform(K,0,0,K,0,0);R(0,0,W,H,'#0b0a09');txtC('Could not load '+src,W/2,H/2,'#c8402e');};im.src=src;}}
const PRE=new Map();RESIZE.push(()=>{PRE.clear();ROOFHD.clear();if(typeof RPROP_CACHE!=='undefined')RPROP_CACHE.clear();});
function pre(key,w,h,fn){let c=PRE.get(key);if(c)return c;c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';fn(g,c.width,c.height);PRE.set(key,c);return c;}
// props
function propImg(key,v,dim,rad){const L=PROPMETA[key];if(!L)return null;const i=((v|0)%L.length+L.length)%L.length,m=L[i];const k='p'+key+i+(dim?'d':'')+(rad?'r':'');
  const c=pre(k,Math.round(m[4]*K),Math.round(m[5]*K),(g,w,h)=>{g.drawImage(m[7]?IMG[m[7]]:IMG.props,m[0],m[1],m[2],m[3],0,0,w,h);
    if(dim){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(20,14,8,0.3)';g.fillRect(0,0,w,h);}
    if(rad){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(146,198,104,0.28)';g.fillRect(0,0,w,h);
      // subtle glowing lichen / spore speckles inside the foliage
      const r=mulberry(i*97+311);g.fillStyle='rgba(218,236,184,0.48)';
      for(let n=0;n<12;n++){const px=w*(.22+r()*.56),py=h*(.12+r()*.58),rad_=Math.max(.8,w*.016);g.beginPath();g.arc(px,py,rad_,0,7);g.fill();}}});
  c.lw=c.width/K;c.lh=c.height/K;c.pad=m[6];return c;}
function drawProp(key,v,sx,sy,dim,alpha,mir,noAO){const c=propImg(key,v,dim);if(!c)return null;if(!noAO&&typeof drawContactAO==='function'){const rx=clamp(c.lw*.34,3.4,15);drawContactAO(sx,sy+1,rx,rx*.34,alpha);}const x=RP(sx-c.lw/2),y=RP(sy-c.lh+c.pad);if(alpha!==undefined&&alpha<1)ctx.globalAlpha=alpha;if(mir){ctx.save();ctx.translate(x+c.lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,c.lw,c.lh);ctx.restore();}else ctx.drawImage(c,x,y,c.lw,c.lh);ctx.globalAlpha=1;c.top=y;return c;}
// foundations pieces (walls, fixtures, fences) — 132x196 native, origin (66,130)
function pieceImg(name){const m=TILEMETA[name];return pre('t'+name,Math.round(33*K),Math.round(49*K),(g,w,h)=>g.drawImage(IMG.tiles,m[0],m[1],m[2],m[3],0,0,w,h));}
function drawPiece(name,sx,sy){const c=pieceImg(name);ctx.drawImage(c,RP(sx-16.5),RP(sy-32.5),c.width/K,c.height/K);}
// ground tiles — 260x132 native (2x remastered, 2px bleed), top corner at (130,2)
function groundImg(name,flip){const bg=bldGround(name,flip);if(bg)return bg;const m=GROUNDMETA[name];if(!m)return null;const cw=typeof GROUND_CW==='number'?GROUND_CW:130,ch=typeof GROUND_CH==='number'?GROUND_CH:66;return pre('g'+name+(flip?'f':''),Math.round(32.5*K),Math.round(16.5*K),(g,w,h)=>{if(flip){g.translate(w,0);g.scale(-1,1);}g.drawImage(IMG.ground,m[0],m[1],cw,ch,0,0,w,h);});}
const TNAME=Object.keys(T).reduce((a,k)=>(a[T[k]]=k,a),[]);
const WALLHD=32;
const WMAT=['primary','accent','panel'];
const DIRS4=[[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]];
function drawGround(sx0,sy0,tx0,tx1,ty0,ty1){const g0=groundImg('DIRT0',0),gw=g0.width/K,gh=g0.height/K;
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const sx=(tx-ty)*16-sx0,sy=(tx+ty)*8-sy0-terrainZ(tx*16+8,ty*16+8);if(sx<-20||sx>W+20||sy<-68||sy>H+4)continue;
    const id=tileW(tx,ty),h=ihash(tx,ty,SEED+1);
    if((id===T.SHALLOW||id===T.DEEP)&&typeof drawWaterTile==='function'){drawWaterTile(id,tx,ty,h,sx,sy);continue;}
    if(id===T.WOOD&&typeof isRiverBridge==='function'&&isRiverBridge(tx,ty)&&typeof drawLogBridgeTile==='function'){drawLogBridgeTile(tx,ty,h,sx,sy);continue;}
    if(id===T.WALK&&typeof bridgeAt==='function'&&typeof drawBridgeAbutmentTile==='function'){const br=bridgeAt(tx,ty);if(br&&br.kind==='abut'){drawBridgeAbutmentTile(br,tx,ty,h,sx,sy);continue;}}
    const nm=TNAME[id]+(h&3),flip=SOLIDT[id]||id===T.WOOD||id===T.TILE||id===T.SFLOOR||id===T.LINEV||id===T.LINEH||id===T.CROSSV||id===T.CROSSH?0:(h>>2)&1;
    const c=bldFloorImg(id,h,tx,ty)||groundImg(nm,flip);const X=RP(sx-16.25),Y=RP(sy-.25);{const z0=tzLattice(tx,ty),dzE=z0-tzLattice(tx+1,ty),dzS=z0-tzLattice(tx,ty+1),dzSE=z0-tzLattice(tx+1,ty+1)-8,dz=Math.max(dzE,dzS,dzSE);if(dz>.3){const cap=Math.min(56,Math.ceil(dz));for(let s=cap;s>=1;s-=2)ctx.drawImage(c,X,Y+s,gw,gh);if(typeof drawCliffSkirt==='function')drawCliffSkirt(sx,sy,dzS,dzE);}}ctx.drawImage(c,X,Y,gw,gh);
    if(SOLIDT[id])continue;
    if(typeof drawSlopeShade==='function')drawSlopeShade(tx,ty,sx,sy);
    if(typeof drawCoastlineShade==='function')drawCoastlineShade(tx,ty,sx,sy);
    const p=GROUND_EDGEP[id];
    if(p!==undefined)for(const[dx,dy,d]of DIRS4){const n=tileW(tx+dx,ty+dy),pn=GROUND_EDGEP[n];if(pn!==undefined&&pn>p)ctx.drawImage(groundImg('E'+TNAME[n]+d,0),X,Y,gw,gh);}
    if(SOLIDT[tileW(tx,ty-1)])ctx.drawImage(groundImg('SH0',0),X,Y,gw,gh);
    if(SOLIDT[tileW(tx-1,ty)])ctx.drawImage(groundImg('SH3',0),X,Y,gw,gh);
    drawGroundDecay(id,h,sx,sy);if(typeof drawPoiGround==='function')drawPoiGround(id,tx,ty,h,sx,sy);if(typeof drawCrosswalk==='function')drawCrosswalk(id,tx,ty,h,sx,sy);if(typeof drawSidewalkCurb==='function')drawSidewalkCurb(id,tx,ty,sx,sy);if(typeof drawAlleyWeb==='function')drawAlleyWeb(tx,ty,sx,sy);if(typeof drawPuddle==='function')drawPuddle(id,tx,ty,h,sx,sy);if(id===T.TOXIC||id===T.SLUDGE||id===T.IRR)poolFx(id,h,sx,sy);
    if(id===T.SLUDGE&&(h&7)===0){const t=performance.now()/700+h;ctx.globalAlpha=.35+.25*Math.sin(t);ctx.fillStyle='#b6ff5a';ctx.beginPath();ctx.ellipse(sx+((h>>4)%10)-5,sy+8+((h>>8)%5)-2,1.6,.7,0,0,7);ctx.fill();ctx.globalAlpha=1;}}}
// planks nailed over a window. (fx,fy) = start of the face's ground edge, dir +1 runs down-right (u face), -1 runs down-left (v face)
function drawBoards(fx,fy,dir,seed){const r=mulberry(seed*131+7);ctx.lineCap='butt';
  // 1-2px recessed dark multiply inner bevel aligned with baked top-left light behind the boarded opening
  {const tA=.22,tB=.86,zTop=23.5,zBot=9.5,lip=1.5;
    const p=(t,z)=>[fx+dir*16*t,fy+8*t-z];
    const tL=dir>0?tA:tB,tL2=dir>0?(tA+.10):(tB-.10);
    ctx.save();ctx.globalCompositeOperation='multiply';
    ctx.fillStyle='rgba(24,18,16,0.52)';
    const[x0,y0]=p(tA,zTop),[x1,y1]=p(tB,zTop),[x2,y2]=p(tB,zTop-lip),[x3,y3]=p(tA,zTop-lip);
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath();ctx.fill();
    const[lx0,ly0]=p(tL,zTop-lip),[lx1,ly1]=p(tL2,zTop-lip),[lx2,ly2]=p(tL2,zBot),[lx3,ly3]=p(tL,zBot);
    ctx.beginPath();ctx.moveTo(lx0,ly0);ctx.lineTo(lx1,ly1);ctx.lineTo(lx2,ly2);ctx.lineTo(lx3,ly3);ctx.closePath();ctx.fill();
    ctx.restore();}
  for(let k=0;k<3;k++){const z=11+k*4.6+(r()-.5)*1.2,t0=.22+r()*.06,t1=.86-r()*.06,tl=(r()-.5)*2.4;
    const ax=fx+dir*16*t0,ay=fy+8*t0-z-tl,bx=fx+dir*16*t1,by=fy+8*t1-z+tl;
    ctx.strokeStyle='#2a1c12';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
    ctx.strokeStyle=['#8a6440','#7a5634','#96704a'][k];ctx.lineWidth=2.2;ctx.stroke();
    ctx.strokeStyle='rgba(255,230,190,0.25)';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(ax,ay-.8);ctx.lineTo(bx,by-.8);ctx.stroke();
    ctx.fillStyle='#c8c0b0';ctx.fillRect(ax+dir*1.2-.3,ay-.3,.7,.7);ctx.fillRect(bx-dir*1.2-.3,by-.3,.7,.7);}}
function capPath(sx,sy){ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+16,sy+8);ctx.lineTo(sx,sy+16);ctx.lineTo(sx-16,sy+8);ctx.closePath();}
const CAPC=[['#3a2e26','#6e5a44'],['#2e3438','#5e6a70'],['#2a2826','#6a5440']];
function drawWallHD(w,sx,sy,a,lowCut){// sx,sy = screen of the tile's top corner on the ground
  const prevLow=w.low;if(lowCut)w.low=true;
  try{
  if(a<1)ctx.globalAlpha=a;const mat=w.low?'half_height':WMAT[w.ti],HH=w.low?16:WALLHD;
  const WL=typeof wallLightState==='function'?wallLightState():{dx:.35,dy:.25,str:.42,elev:.45,night:false};
  const hasU=!(w.mask&4),hasV=!(w.mask&2);
  // Subtle outward ground-contact multiply AO apron along exposed plinth bases (exterior & interior)
  if(hasU||hasV){
    ctx.save();ctx.globalCompositeOperation='multiply';
    const aoA=(w.pw||w.inS||w.inE)?0.22:0.30;
    if(hasU){
      const gU=ctx.createLinearGradient(sx-8,sy+12,sx-10.2,sy+14.8);
      gU.addColorStop(0,`rgba(18,15,20,${aoA})`);gU.addColorStop(1,'rgba(18,15,20,0)');
      ctx.fillStyle=gU;ctx.beginPath();ctx.moveTo(sx-16,sy+8);ctx.lineTo(sx,sy+16);ctx.lineTo(sx-2.4,sy+18.4);ctx.lineTo(sx-18.4,sy+10.4);ctx.closePath();ctx.fill();
    }
    if(hasV){
      const gV=ctx.createLinearGradient(sx+8,sy+12,sx+10.2,sy+14.8);
      gV.addColorStop(0,`rgba(18,15,20,${aoA})`);gV.addColorStop(1,'rgba(18,15,20,0)');
      ctx.fillStyle=gV;ctx.beginPath();ctx.moveTo(sx,sy+16);ctx.lineTo(sx+16,sy+8);ctx.lineTo(sx+18.4,sy+10.4);ctx.lineTo(sx+2.4,sy+18.4);ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  const shadeFallback=(fx,fy,dir)=>{
    const facing=dir*WL.dx;
    ctx.save();
    ctx.beginPath();ctx.moveTo(fx,fy-HH);ctx.lineTo(fx+16*dir,fy+8-HH);ctx.lineTo(fx+16*dir,fy+8);ctx.lineTo(fx,fy);ctx.closePath();
    if(facing<-0.02){
      ctx.globalCompositeOperation='multiply';
      const shA=Math.min(0.42,(0.08+(-facing)*0.30)*(0.45+0.55*WL.str));
      ctx.fillStyle=WL.night?`rgba(62,76,112,${shA.toFixed(3)})`:`rgba(84,102,138,${shA.toFixed(3)})`;
      ctx.fill();
    } else if(facing>0.02&&WL.str>0.05){
      ctx.globalCompositeOperation='screen';
      const liftA=Math.min(0.12,facing*0.11*WL.str);
      ctx.fillStyle=WL.night?`rgba(155,192,235,${(liftA*.65).toFixed(3)})`:`rgba(255,222,165,${liftA.toFixed(3)})`;
      ctx.fill();
    }
    ctx.restore();
  };
  if(hasU){const fx=sx-16,fy=sy+8;const v=w.low?0:w.win?1:w.nw?0:(w.pw||w.inS?0:wallVar(w.x,w.y,0,w.ti));
    if(bldOn(w)&&bldWallFace(w,fx,fy,1,v===1||(v===2&&w.ti===1),HH)){}
    else{
      if(w.st===1)drawWoodFace(fx,fy,1,w.x*7+w.y*3+1,w.paint,v===1||(v===2&&w.ti===1),w.low?16:0);else if(v===1&&w.ti===0)drawPieceS(w.st,'wall_window_u',fx,fy);else{drawPieceS(w.st,'wall_'+mat+'_u',fx,fy);if(v===1)drawPiece('window_fixture_u',fx,fy);if(v===2&&w.ti===1)drawPiece('window_fixture_u',fx,fy);}// v10.10: no painted-on fake doors, plain wall instead
      shadeFallback(fx,fy,1);
    }
    if(!bldOn(w)&&w.board&&!w.inS&&(v===1||(v===2&&w.ti===1)))drawBoards(fx,fy,1,w.x*7+w.y);}
  if(hasV){const fx=sx+16,fy=sy+8;const v=w.low?0:w.win?1:w.nw?0:(w.pw||w.inE?0:wallVar(w.x,w.y,1,w.ti));
    if(bldOn(w)&&bldWallFace(w,fx,fy,-1,v===1||(v===2&&w.ti===1),HH)){}
    else{
      if(w.st===1)drawWoodFace(fx,fy,-1,w.x*5+w.y*11+2,w.paint,v===1||(v===2&&w.ti===1),w.low?16:0);else if(v===1&&w.ti===0)drawPieceS(w.st,'wall_window_v',fx,fy);else{drawPieceS(w.st,'wall_'+mat+'_v',fx,fy);if(v===1)drawPiece('window_fixture_v',fx,fy);if(v===2&&w.ti===1)drawPiece('window_fixture_v',fx,fy);}
      shadeFallback(fx,fy,-1);
    }
    if(!bldOn(w)&&w.board&&!w.inE&&(v===1||(v===2&&w.ti===1)))drawBoards(fx,fy,-1,w.x*5+w.y*3);}
  if(!lowCut)drawWallDecay(w,sx,sy);
  // 1px vertical corner edge highlight where _u and _v meet on exterior corners, scaled by sun elevation & direction
  if(hasU&&hasV&&!w.pw&&!w.inS&&!w.inE){
    const cA=Math.min(0.42,(0.12+0.20*WL.elev+0.12*Math.abs(WL.dx))*(0.35+0.65*WL.str));
    if(cA>0.03){
      const yTop=sy+16-HH+1,yBot=sy+15;
      const cg=ctx.createLinearGradient(sx,yTop,sx,yBot);
      const rgb=WL.night?'190,216,245':'255,238,205';
      cg.addColorStop(0,`rgba(${rgb},${cA.toFixed(3)})`);
      cg.addColorStop(0.75,`rgba(${rgb},${(cA*.55).toFixed(3)})`);
      cg.addColorStop(1,`rgba(${rgb},0)`);
      ctx.strokeStyle=cg;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,yTop);ctx.lineTo(sx,yBot);ctx.stroke();
    }
  }
  const cy=sy-HH,cc=CAPC[w.ti];if(!bldCap(w,sx,cy)){capPath(sx,cy);ctx.fillStyle=cc[0];ctx.fill();}
  ctx.fillStyle=cc[1];if(hasU){ctx.beginPath();ctx.moveTo(sx-16,cy+8);ctx.lineTo(sx,cy+16);ctx.lineTo(sx,cy+15);ctx.lineTo(sx-15,cy+8);ctx.fill();}
  if(hasV){ctx.beginPath();ctx.moveTo(sx,cy+16);ctx.lineTo(sx+16,cy+8);ctx.lineTo(sx+15,cy+8);ctx.lineTo(sx,cy+15);ctx.fill();}
  if(!(w.mask&1)){ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.moveTo(sx,cy);ctx.lineTo(sx+16,cy+8);ctx.lineTo(sx+15,cy+8);ctx.lineTo(sx,cy+.8);ctx.fill();}
  if(!(w.mask&8)){ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.moveTo(sx,cy);ctx.lineTo(sx-16,cy+8);ctx.lineTo(sx-15,cy+8);ctx.lineTo(sx,cy+.8);ctx.fill();}
  // Crisp 1px top-ridge highlight along full-height wall caps (suppressed when lowCut / w.low is active)
  if(!lowCut&&!w.low&&(hasU||hasV)){
    const rgb=WL.night?'188,214,244':'255,240,210';
    ctx.lineWidth=1;
    if(hasU){
      const rA=Math.min(0.42,(0.16+0.14*WL.elev+Math.max(0,WL.dx)*0.14)*(0.4+0.6*WL.str));
      ctx.strokeStyle=`rgba(${rgb},${rA.toFixed(3)})`;
      ctx.beginPath();ctx.moveTo(sx-15.5,cy+8);ctx.lineTo(sx,cy+15.6);ctx.stroke();
    }
    if(hasV){
      const rA=Math.min(0.42,(0.14+0.14*WL.elev+Math.max(0,-WL.dx)*0.14)*(0.4+0.6*WL.str));
      ctx.strokeStyle=`rgba(${rgb},${rA.toFixed(3)})`;
      ctx.beginPath();ctx.moveTo(sx,cy+15.6);ctx.lineTo(sx+15.5,cy+8);ctx.stroke();
    }
  }
  ctx.globalAlpha=1;}finally{w.low=prevLow;}}
// roofs: raised pack floor tiles with a fascia, cached per building at device resolution
const ROOFHD=new Map();const ROOFMAT={house:'timber',flat:'paving',metal:'tile'};
function roofStyle(b){return (b.kind==='house'||b.kind==='church'||b.kind==='ranger')?'house':(b.kind==='workshop'||b.kind==='bunker'||b.kind==='factory'||b.kind==='depot')?'metal':'flat';}
function roofCell(b,i,j){return i>=0&&j>=0&&i<b.w&&j<b.h&&(!b.roof||b.roof[j*b.w+i]);}
function roofHD(b,key,style){let c=ROOFHD.get(key);if(c){c.used=performance.now();return c;}const w=b.w,h=b.h,LW=(w+h)*16,LH=(w+h)*8+5;
  const inFootprint=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&(!b.g||!!b.g[j*w+i]);
  c=pre('roof'+key,Math.ceil(LW*K),Math.ceil(LH*K),g=>{g.scale(K,K);const m=b.rm||ROOFMAT[style];
    const fa=style==='metal'?'#4a3a2e':style==='flat'?'#3a3836':'#4e3626',fb=style==='metal'?'#3a2c22':style==='flat'?'#2c2a28':'#3a281c';
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!roofCell(b,i,j))continue;const X=(i-j+h)*16,Y=(i+j)*8,v=VAR4[ihash(b.x0+i,b.y0+j,SEED+71)&3];const t=TILEMETA['floor_'+m+'_'+v],bt=typeof bldRoofTile==='function'?bldRoofTile(style,ihash(b.x0+i,b.y0+j,SEED+73),b,i,j):null;
      if(bt)g.drawImage(bt.img,bt.sx,bt.sy,bt.sw,bt.sh,X-16.25,Y-.25,32.5,16.5);
      else{const bc=bldRoofCell(style,ihash(b.x0+i,b.y0+j,SEED+73),b,i,j);if(bc)g.drawImage(IMG.bld,bc[0],bc[1],bc[2],bc[3],X-16.25,Y-.25,32.5,16.5);else g.drawImage(IMG.tiles,t[0]+1,t[1]+129,130,66,X-16.25,Y-.25,32.5,16.5);}
      g.fillStyle='rgba(10,8,6,0.16)';g.beginPath();g.moveTo(X,Y);g.lineTo(X+16,Y+8);g.lineTo(X,Y+16);g.lineTo(X-16,Y+8);g.fill();}
    // v10.38/v10.90: pitched roof shading, 3D ridge cap beam, flat roof parapet coping + contact AO & painted chimneys
    {const pitched=typeof bldPitched==='function'&&IMG.bld?bldPitched(b):b.kind==='house',along=w>=h,mid=((along?h:w)-1)/2,dia=(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.lineTo(X+16,Y+8);g.lineTo(X,Y+16);g.lineTo(X-16,Y+8);g.fill();};
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!roofCell(b,i,j))continue;const X=(i-j+h)*16,Y=(i+j)*8;if(b.rt!==undefined&&!IMG.bld){g.fillStyle=ROOFTINT[b.rt];dia(X,Y);}
        if(pitched){const s=(along?j:i)-mid;if(Math.abs(s)>.01){g.fillStyle=s<0?'rgba(255,236,200,0.09)':'rgba(0,0,0,0.20)';dia(X,Y);}}}
      if(pitched){const L=along?w:h;
        // 3D weathered ridge cap beam along the roof peak
        for(const[col,lw_,dy_]of[['#17110c',2.4,0],['#4a3a2c',1.5,-.2],['rgba(240,224,195,0.42)',.55,-.65]]){
          g.strokeStyle=col;g.lineWidth=lw_;g.lineCap='round';g.beginPath();let on=false;
          for(let k=0;k<L;k++){const ci=along?k:Math.round(mid),cj=along?Math.round(mid):k;if(!roofCell(b,ci,cj)){on=false;continue;}const X=(ci-cj+h)*16,Y=(ci+cj)*8+8+dy_;if(!on){g.moveTo(X,Y);on=true;}else g.lineTo(X,Y);}g.stroke();}}
      else{
        // Subtle inward multiply contact AO where parapet rims meet the flat roof surface
        g.save();g.globalCompositeOperation='multiply';
        const pAO=(x0,y0,x1,y1,nx,ny,a_)=>{
          const mx=(x0+x1)*.5,my=(y0+y1)*.5;
          const gr=g.createLinearGradient(mx,my,mx+nx,my+ny);
          gr.addColorStop(0,`rgba(16,14,20,${a_})`);gr.addColorStop(1,'rgba(16,14,20,0)');
          g.fillStyle=gr;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x1+nx,y1+ny);g.lineTo(x0+nx,y0+ny);g.closePath();g.fill();
        };
        for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!roofCell(b,i,j))continue;const X=(i-j+h)*16,Y=(i+j)*8;
          g.save();g.beginPath();g.moveTo(X,Y);g.lineTo(X+16,Y+8);g.lineTo(X,Y+16);g.lineTo(X-16,Y+8);g.closePath();g.clip();
          if(!roofCell(b,i,j-1))pAO(X,Y+.8,X+16,Y+8.8,-2.6,3.2,0.36);
          if(!roofCell(b,i-1,j))pAO(X,Y+.8,X-16,Y+8.8,2.6,3.2,0.38);
          if(!roofCell(b,i,j+1))pAO(X-16,Y+8,X,Y+16,2.2,-2.6,0.22);
          if(!roofCell(b,i+1,j))pAO(X,Y+16,X+16,Y+8,-2.2,-2.6,0.22);
          g.restore();
        }
        g.restore();
        // Raised weathered concrete/metal parapet rim around the perimeter of flat roofs
        const pc1=style==='metal'?'#5c4a3c':'#7e786e',pc2=style==='metal'?'#3e3228':'#56524a';
        for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!roofCell(b,i,j))continue;const X=(i-j+h)*16,Y=(i+j)*8;
          const rim=(x0,y0,x1,y1,col)=>{g.strokeStyle='#17110c';g.lineWidth=2.4;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle=col;g.lineWidth=1.4;g.stroke();};
          if(!roofCell(b,i,j-1))rim(X,Y+.8,X+16,Y+8.8,pc1);
          if(!roofCell(b,i-1,j))rim(X,Y+.8,X-16,Y+8.8,pc2);
          if(!roofCell(b,i,j+1))rim(X-16,Y+8,X,Y+16,pc1);
          if(!roofCell(b,i+1,j))rim(X,Y+16,X+16,Y+8,pc2);}}
      if(b.chim&&roofCell(b,b.chim[0],b.chim[1])){const X=(b.chim[0]-b.chim[1]+h)*16,Y=(b.chim[0]+b.chim[1])*8+8;
        if(!(typeof bldRoofChimney==='function'&&bldRoofChimney(g,b,X,Y))){
          g.save();g.globalCompositeOperation='multiply';
          g.fillStyle='rgba(16,12,16,0.44)';g.beginPath();g.ellipse(X+1.2,Y+.2,6.2,2.8,0,0,7);g.fill();
          g.restore();
          g.fillStyle='#6a3a2a';g.beginPath();g.moveTo(X-3,Y-1);g.lineTo(X+3,Y-1);g.lineTo(X+3,Y-9);g.lineTo(X-3,Y-9);g.fill();g.fillStyle='#8a5a42';g.beginPath();g.moveTo(X+3,Y-1);g.lineTo(X+6,Y-2.5);g.lineTo(X+6,Y-10.5);g.lineTo(X+3,Y-9);g.fill();g.fillStyle='#2a1a14';g.beginPath();g.moveTo(X-3,Y-9);g.lineTo(X+3,Y-9);g.lineTo(X+6,Y-10.5);g.lineTo(X,Y-10.5);g.fill();}}}
    // Collapsed-hole 3D rim depth (2-3px exposed cross-section + rafter edges + soft inner drop shadow)
    if(b.roof){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        if(roofCell(b,i,j)||!inFootprint(i,j))continue;
        const X=(i-j+h)*16,Y=(i+j)*8;
        const hasNW=roofCell(b,i-1,j),hasNE=roofCell(b,i,j-1),hasSE=roofCell(b,i+1,j),hasSW=roofCell(b,i,j+1);
        if(!(hasNW||hasNE||hasSE||hasSW))continue;
        g.save();
        g.beginPath();g.moveTo(X,Y);g.lineTo(X+16,Y+8);g.lineTo(X,Y+16);g.lineTo(X-16,Y+8);g.closePath();g.clip();
        // Soft inner drop shadow cast into the hole onto the wall/floor below
        if(hasNW){
          const sg=g.createLinearGradient(X-8,Y+4,X-2,Y+11.5);
          sg.addColorStop(0,'rgba(8,6,8,0.52)');sg.addColorStop(0.55,'rgba(8,6,8,0.22)');sg.addColorStop(1,'rgba(8,6,8,0)');
          g.fillStyle=sg;g.beginPath();g.moveTo(X,Y);g.lineTo(X-16,Y+8);g.lineTo(X-10,Y+16);g.lineTo(X+6,Y+8);g.closePath();g.fill();
        }
        if(hasNE){
          const sg=g.createLinearGradient(X+8,Y+4,X+2,Y+11.5);
          sg.addColorStop(0,'rgba(8,6,8,0.48)');sg.addColorStop(0.55,'rgba(8,6,8,0.20)');sg.addColorStop(1,'rgba(8,6,8,0)');
          g.fillStyle=sg;g.beginPath();g.moveTo(X,Y);g.lineTo(X+16,Y+8);g.lineTo(X+10,Y+16);g.lineTo(X-6,Y+8);g.closePath();g.fill();
        }
        // 2.8px exposed cross-section thickness & rafter end ticks along upper broken rims
        const slabD=2.8;
        if(hasNW){
          g.fillStyle='#5c4128';g.beginPath();g.moveTo(X,Y);g.lineTo(X-16,Y+8);g.lineTo(X-16,Y+8+slabD);g.lineTo(X,Y+slabD);g.closePath();g.fill();
          g.strokeStyle='#17110c';g.lineWidth=.75;g.beginPath();g.moveTo(X,Y+slabD);g.lineTo(X-16,Y+8+slabD);g.stroke();
          g.strokeStyle='rgba(230,204,168,0.28)';g.lineWidth=.55;g.beginPath();g.moveTo(X,Y+.35);g.lineTo(X-16,Y+8.35);g.stroke();
          // Exposed rafter end ticks
          g.strokeStyle='#24170d';g.lineWidth=.9;
          for(let k=1;k<4;k++){const t=k/4,rx=X-16*t,ry=Y+8*t;g.beginPath();g.moveTo(rx,ry+.4);g.lineTo(rx,ry+slabD+.6);g.stroke();}
        }
        if(hasNE){
          g.fillStyle='#45301d';g.beginPath();g.moveTo(X,Y);g.lineTo(X+16,Y+8);g.lineTo(X+16,Y+8+slabD);g.lineTo(X,Y+slabD);g.closePath();g.fill();
          g.strokeStyle='#17110c';g.lineWidth=.75;g.beginPath();g.moveTo(X,Y+slabD);g.lineTo(X+16,Y+8+slabD);g.stroke();
          g.strokeStyle='rgba(230,204,168,0.22)';g.lineWidth=.55;g.beginPath();g.moveTo(X,Y+.35);g.lineTo(X+16,Y+8.35);g.stroke();
          g.strokeStyle='#20140b';g.lineWidth=.9;
          for(let k=1;k<4;k++){const t=k/4,rx=X+16*t,ry=Y+8*t;g.beginPath();g.moveTo(rx,ry+.4);g.lineTo(rx,ry+slabD+.6);g.stroke();}
        }
        // Crisp torn-deck edge lip on lower hole rims
        if(hasSW){g.strokeStyle='#17110c';g.lineWidth=1.1;g.beginPath();g.moveTo(X-16,Y+8);g.lineTo(X,Y+16);g.stroke();}
        if(hasSE){g.strokeStyle='#17110c';g.lineWidth=1.1;g.beginPath();g.moveTo(X,Y+16);g.lineTo(X+16,Y+8);g.stroke();}
        g.restore();
      }
    }
    // Sharpened fascia & weathered gutter overhang on exterior south/east edges
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!roofCell(b,i,j))continue;const X=(i-j+h)*16,Y=(i+j)*8;
      if(!roofCell(b,i,j+1)&&!(b.roof&&inFootprint(i,j+1))){
        g.fillStyle=fa;g.beginPath();g.moveTo(X-16,Y+8);g.lineTo(X,Y+16);g.lineTo(X,Y+20.5);g.lineTo(X-16,Y+12.5);g.fill();
        // Recessed gutter trough shadow line
        g.strokeStyle='rgba(14,10,8,0.68)';g.lineWidth=.75;g.beginPath();g.moveTo(X-16,Y+9.6);g.lineTo(X,Y+17.6);g.stroke();
        // Crisp dark bottom overhang edge
        g.strokeStyle='#110c08';g.lineWidth=.85;g.beginPath();g.moveTo(X-16,Y+12.5);g.lineTo(X,Y+20.5);g.stroke();
        // Crisp top drip-edge highlight
        g.strokeStyle='rgba(255,240,210,0.38)';g.lineWidth=.65;g.beginPath();g.moveTo(X-16,Y+8.15);g.lineTo(X,Y+16.15);g.stroke();}
      if(!roofCell(b,i+1,j)&&!(b.roof&&inFootprint(i+1,j))){
        g.fillStyle=fb;g.beginPath();g.moveTo(X,Y+16);g.lineTo(X+16,Y+8);g.lineTo(X+16,Y+12.5);g.lineTo(X,Y+20.5);g.fill();
        g.strokeStyle='rgba(14,10,8,0.72)';g.lineWidth=.75;g.beginPath();g.moveTo(X,Y+17.6);g.lineTo(X+16,Y+9.6);g.stroke();
        g.strokeStyle='#110c08';g.lineWidth=.85;g.beginPath();g.moveTo(X,Y+20.5);g.lineTo(X+16,Y+12.5);g.stroke();
        g.strokeStyle='rgba(255,236,204,0.26)';g.lineWidth=.65;g.beginPath();g.moveTo(X,Y+16.15);g.lineTo(X+16,Y+8.15);g.stroke();}
      // splintered rafters where the roof has fallen in
      if(b.roof&&b.g&&b.g[j*w+i]&&((j>0&&!roofCell(b,i,j-1)&&b.g[(j-1)*w+i])||(i>0&&!roofCell(b,i-1,j)&&b.g[j*w+i-1]))){const r=mulberry(i*31+j*7+b.x0);g.strokeStyle='#17110c';g.lineWidth=1.2;for(let k=0;k<4;k++){const px=X-9+r()*18,py=Y+2+r()*6,ex=px+(r()-.5)*6,ey=py-1.5-r()*3.5;g.beginPath();g.moveTo(px,py);g.lineTo(ex,ey);g.stroke();g.strokeStyle='#6e4e30';g.lineWidth=.55;g.stroke();g.strokeStyle='#17110c';g.lineWidth=1.2;}}}bldRoofGear(g,b,style);});
  c.used=performance.now();ROOFHD.set(key,c);if(ROOFHD.size>60){for(const[k,v]of ROOFHD)if(performance.now()-v.used>5000){ROOFHD.delete(k);PRE.delete('roof'+k);}}return c;}
const VAR4=['clean','aged','cracked','stained'];
// world objects
const PROPKEY={ruin:1,wtower:1,crate:1,locker:1,fridge:1,cabinet:1,toolbox:1,shelf:1,medcab:1,remains:1,tent:1,table:1,chair:1,oldbed:1,couch:1,tv:1,barrel:1,toxbarrel:1,tires:1,scrappile:1,pump:1,campfire:1,sign:1,hydrant:1,bench:1,forge:1,decoh:1,decos:1,decow:1,decoc:1,decom:1,barricade:1,
  hbed:1,wardrobe:1,woodstove:1,dtable:1,armchair:1,hutch:1,counter:1,desk:1,wchair:1,hdeco:1,gcabinet:1,gbench:1,aisle:1,freezer:1,checkout:1,vending:1,trolley:1,mcot:1,exam:1,mscreen:1,ivstand:1,wheelchair:1,monitor:1,msink:1,glocker:1,mirror:1};
const FIXK={toilet:1,tub:1,basin:1,oven:1,ksink:1};
function objTall(o){return o.t==='doorh'||o.t==='doorv'||o.t==='truck'||o.t==='truckv'||o.t==='deadtree'||o.t==='pole'||o.t==='lamp'||o.t==='qsign'||o.t==='locker'||o.t==='shelf'||o.t==='fridge'||o.t==='pump'||o.t==='tent'||o.t==='medcab'||o.t==='wardrobe'||o.t==='hutch'||o.t==='glocker'||o.t==='vending'||o.t==='freezer'||o.t==='aisle'||o.t==='ivstand'||o.t==='mscreen'||o.t==='pylon'||o.t==='excav'||o.t==='crusher'||o.t==='drillrig'||o.t==='motel_sign'||o.t==='steeple'||o.t==='fire_tower'||o.t==='trailer_a'||o.t==='trailer_b'||o.t==='boxcar'||o.t==='tankcar'||o.t==='med_tent'||o.t==='gh_arch'||o.t==='decon_arch'||o.t==='raider_totem'||o.t==='rail_signal'||o.t==='plaza_monument'||o.t==='gazebo'||o.t==='smokestack'||o.t==='rain_cistern'||o.t==='watchtower'||o.t==='radiomast'||o.t==='container'||o.t==='gantry'||o.t==='yard_light'||o.t==='transformer_hv'||o.t==='mech_wreck';}
function isRadFlora(o){if(o._rad!==undefined)return o._rad;
  const tx=o.x,ty=o.y,b=biomeRaw(tx,ty);if(b===4||b===6)return o._rad=1;
  const t=tileW(tx,ty);if(t===T.TOXIC||t===T.SLUDGE||t===T.IRR)return o._rad=1;
  for(const[dx,dy]of[[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,5],[5,-5],[-5,-5]]){const nb=biomeRaw(tx+dx,ty+dy);if(nb===4||nb===6)return o._rad=1;}
  return o._rad=0;}
// cached desaturated-luminous sage tint + glowing blade-tip spores for procedural rad-zone grass & weeds
function radSprite(s,key){const c=pre('rf_'+key,s.width,s.height,(g,w,h)=>{g.drawImage(s,0,0,w,h);
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(148,198,108,0.34)';g.fillRect(0,0,w,h);
  const r=mulberry(key.length*73+key.charCodeAt(key.length-1)*19);g.fillStyle='rgba(220,238,186,0.58)';
  for(let n=0;n<7;n++){const px=w*(.22+r()*.56),py=h*(.18+r()*.48),rad_=Math.max(.7,w*.022);g.beginPath();g.arc(px,py,rad_,0,7);g.fill();}});
  c.lw=s.lw;c.lh=s.lh;return c;}
// detailed desaturated uranium-sage botanical glow: ground mist pool + soft halo + anchored spore nodes + drifting wind pollen
function radFloraGlow(sx,sy,sc,h,seed,small){
  const t=performance.now()/1000,p=.74+.26*Math.sin(t*1.85+seed),rr=(h*.72+(small?3.8:5.2))*sc;
  const wx=typeof WIND!=='undefined'?WIND.now*2.2:0;
  ctx.save();ctx.globalCompositeOperation='lighter';
  // 1. subtle ground-hugging luminous mist pool
  const g0=ctx.createRadialGradient(0,0,0,0,0,rr*1.05);
  g0.addColorStop(0,'rgba(144,192,102,'+((small?.14:.16)*p)+')');g0.addColorStop(.6,'rgba(110,152,78,'+((small?.06:.07)*p)+')');g0.addColorStop(1,'rgba(88,124,64,0)');
  ctx.save();ctx.translate(sx,sy+2.2);ctx.scale(1.15,.36);ctx.fillStyle=g0;ctx.beginPath();ctx.arc(0,0,rr*1.05,0,7);ctx.fill();ctx.restore();
  // 2. layered soft vertical foliage halo
  const cy=sy-h*.46*sc,gr=ctx.createRadialGradient(sx,cy,0,sx,cy,rr);
  gr.addColorStop(0,'rgba(162,208,120,'+((small?.15:.18)*p)+')');gr.addColorStop(.55,'rgba(118,162,84,'+((small?.06:.075)*p)+')');gr.addColorStop(1,'rgba(88,124,62,0)');
  ctx.fillStyle=gr;ctx.fillRect(sx-rr,cy-rr,rr*2,rr*2);
  // 3. anchored bioluminescent lichen / spore pinpoints inside the foliage
  const nodes=small?2:4,r=mulberry((seed|0)*31+17);
  for(let i=0;i<nodes;i++){
    const nx=sx+(r()-.5)*rr*.85,ny=sy-(.2+r()*.72)*h*sc;
    const np=.55+.45*Math.sin(t*2.6+seed+i*1.9);
    ctx.globalAlpha=.45*np;ctx.fillStyle='#a8cc84';ctx.beginPath();ctx.arc(nx,ny,small?1.1:1.5,0,7);ctx.fill();
    ctx.globalAlpha=.8*np;ctx.fillStyle='#dceac0';ctx.fillRect(nx-.35,ny-.35,.7,.7);
  }
  // 4. delicate rising wind-drifted pollen spores
  const motes=small?2:3;
  for(let i=0;i<motes;i++){
    const k=(t*.26+i/motes+seed*.17)%1;
    const mx=sx+Math.sin(seed*2.7+i*2.3+t*.8)*rr*.45+wx*k*3,my=sy-h*sc*(.15+k*1.05),sz=i&1?.6:.85;
    ctx.globalAlpha=Math.sin(k*3.14)*.65;ctx.fillStyle=i&1?'#d6e6b4':'#a2c47e';ctx.fillRect(mx,my,sz,sz);
  }
  ctx.restore();
}
const BARE_TREES=[2,3,4],RAD_TREES=[0,1,5,6,7];
function drawObjHD(o,sx,sy,a){if(o.shakeT){const k=1-(performance.now()-o.shakeT)/180;if(k>0)sx+=Math.sin(performance.now()/14)*k*1.3;}const gone=o.used&&OBJ[o.t].act&&!OBJ[o.t].cont&&o.t!=='bench'&&o.t!=='forge'&&!MACH[o.t];if(gone)return null;
  if(FIXK[o.t]){if(PROPMETA[o.t])return drawProp(o.t,o.v,sx,sy+4,false,a);return drawFixture(o,sx,sy,a);}
  if(o.prop)return drawProp(o.prop,o.vi||0,sx,sy+4,false,a,!!o.r);
  if(o.t==='pylon')return drawPylonHD(o,sx,sy,a);
  if((o.t==='reeds'||o.t==='riverrock'||o.t==='driftwood')&&typeof drawRiverProp==='function')return drawRiverProp(o,sx,sy,a);
  if(o.t==='bedrock')return drawProp('bedrock',o.v>>>3,sx,sy+5,false,a);
  if(o.t==='rock'){if(o.rk===undefined){const b=biomeRaw(o.x,o.y),g=ROCKGROUPS[(b===4||b===6)?2:(b===1||b===5||b===7)?1:0];const u=(o.v>>>3)%100;o.rk=g[0]+(u<80||g[2]>=g[1]?u%g[2]:g[2]+u%(g[1]-g[2]));}return drawProp('rock',o.rk,sx,sy+4,false,a);}
  if(o.t==='deadtree'&&PROPMETA.deadtree){const rad=isRadFlora(o),pool=rad?RAD_TREES:BARE_TREES,ti=pool[((o.v>>>0)%pool.length+pool.length)%pool.length];
    const sc=[1,.95,.86,.94,.82,.78,.90,.84][(o.v>>>4)%8],c=SS(propImg('deadtree',ti,false,!!rad),sc);
    if(c){if(!SHMODE){ctx.fillStyle='rgba(0,0,0,0.24)';ctx.beginPath();ctx.ellipse(sx,sy+3.5,8.5*sc,2.6*sc,0,0,7);ctx.fill();if(rad)radFloraGlow(sx,sy-1,sc,24,o.v,false);}
      const x=RP(sx-c.lw/2),y=RP(sy+4-c.lh+(c.pad||2.6)*sc);if(a<1)ctx.globalAlpha=a;drawSway(c,x,y,SWAY.deadtree*sc,o);ctx.globalAlpha=1;return{top:y};}}
  if(o.t==='bush'&&PROPMETA.bush){const rad=isRadFlora(o),sc=.82+((o.v>>>4)%5)*.08,c=SS(propImg('bush',o.v,false,!!rad),sc);
    if(c){const jx=((o.v>>>9)%7-3);if(!SHMODE){ctx.fillStyle='rgba(0,0,0,0.22)';ctx.beginPath();ctx.ellipse(sx+jx,sy+3.4,7.5*sc,2.2*sc,0,0,7);ctx.fill();if(rad)radFloraGlow(sx+jx,sy+1,sc,11,o.v,false);}
      const x=RP(sx-c.lw/2+jx),y=RP(sy+4-c.lh+(c.pad||1.8)*sc);if(a<1)ctx.globalAlpha=a;drawSway(c,x,y,SWAY.bush*sc,o);ctx.globalAlpha=1;return{top:y};}}
  if(o.t==='yucca'&&PROPMETA.yucca){const rad=isRadFlora(o),sc=.82+((o.v>>>4)%3)*.12,c=SS(propImg('yucca',o.v,false,!!rad),sc);
    if(c){if(!SHMODE){ctx.fillStyle='rgba(0,0,0,0.22)';ctx.beginPath();ctx.ellipse(sx,sy+3.4,6.5*sc,2.0*sc,0,0,7);ctx.fill();if(rad)radFloraGlow(sx,sy+1,sc,10,o.v,false);}
      const x=RP(sx-c.lw/2),y=RP(sy+4-c.lh+(c.pad||1.6)*sc);if(a<1)ctx.globalAlpha=a;drawSway(c,x,y,SWAY.yucca*sc,o);ctx.globalAlpha=1;return{top:y};}}
  if(o.t==='pole'&&PROPMETA.pole){const c=propImg('pole',o.v>>>3,false);
    if(c){const x=RP(sx-c.lw/2),y=RP(sy-64);if(a<1)ctx.globalAlpha=a;ctx.drawImage(c,x,y,c.lw,c.lh);ctx.globalAlpha=1;return{top:y};}}
  if((o.t==='excav'||o.t==='crusher'||o.t==='orecart'||o.t==='drillrig')&&PROPMETA[o.t]){
    const vi=(o.v&1)|(o.used?2:0),c=propImg(o.t,vi,false);
    if(c){if(!SHMODE){ctx.fillStyle='rgba(0,0,0,0.28)';ctx.beginPath();ctx.ellipse(sx,sy+4,c.lw*.42,c.lw*.16,0,0,7);ctx.fill();}
      const x=RP(sx-c.lw/2),y=RP(sy+5-c.lh+c.pad);if(a<1)ctx.globalAlpha=a;ctx.drawImage(c,x,y,c.lw,c.lh);ctx.globalAlpha=1;return{top:y};}}
  if((o.t==='stairs'||o.t==='bstairs')&&PROPMETA.stairs_rm)return drawProp('stairs_rm',0,sx,sy+9,false,a);
  if((o.t==='stairsd'||o.t==='bstairsd')&&PROPMETA.stairsd_rm)return drawProp('stairsd_rm',0,sx,sy+12.5,false,a,false,true);
  if(o.t==='rubble'&&PROPMETA.rubble)return drawProp('rubble',o.v,sx,sy+4,false,a);
  if(o.t==='sign'&&typeof roadSignSpr==='function'){const c=roadSignSpr(o.fvar|0,o.v);if(c){const x=RP(sx-c.ax),y=RP(sy+4-c.ay);if(a<1)ctx.globalAlpha=a;if(o.fmir){ctx.save();ctx.translate(x+c.lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,c.lw,c.lh);ctx.restore();}else ctx.drawImage(c,x,y,c.lw,c.lh);ctx.globalAlpha=1;return{top:y};}}
  if(PROPKEY[o.t])return drawProp(o.t,o.fvar!==undefined?o.fvar:o.v,sx,sy+4,o.used&&OBJ[o.t].cont,a,!!o.fmir);
  let s,sc=1;switch(o.t){case 'deadtree':s=treeHD(o.v%16);sc=[1,.95,.82,.9,.74,.66,.86,.6][(o.v>>>4)%8];break;case 'bush':s=bushHD(o.v%8);sc=.8+((o.v>>>4)%5)*.08;break;case 'rock':s=rockHD(o.v%20);break;
    case 'grass':{if(o.gk===undefined){const b=biomeRaw(o.x,o.y);o.gk=b===4?2:b===7?3:b===6?4:b===2||b===8?1:(o.v>>>5)%3===0?1:0;}s=grassHD(o.v%6,o.gk);sc=.95+((o.v>>>6)%4)*.15;break;}case 'bpillar':if(a<1)ctx.globalAlpha=a;drawPillar(o.pm,sx,sy+4,1);ctx.globalAlpha=1;return{top:sy-34};case 'bramp':s=rampHD(o.pm);break;case 'brampd':s=rampHD(o.pm);break;case 'bstairs':s=stairsHD(0);break;case 'bstairsd':s=stairsHD(1);break;case 'stairs':s=stairsHD(0);break;case 'stairsd':s=stairsHD(1);break;case 'slab':s=slabHD(o.v%4);break;case 'excav':s=excavHD((o.v&1)|(o.used?2:0));sc=1.45;break;case 'crusher':s=crusherHD((o.v&1)|(o.used?2:0));sc=1.4;break;case 'orecart':s=orecartHD((o.v&1)|(o.used?2:0));sc=1.25;break;case 'drillrig':s=drillrigHD((o.v&1)|(o.used?2:0));sc=1.3;break;case 'ruin':s=ruinHD(o.v%4);break;case 'sticks':s=sticksHD(o.v%6);sc=.9+((o.v>>>5)%3)*.1;break;case 'yucca':s=yuccaHD(o.v%6);sc=.8+((o.v>>>4)%3)*.12;break;case 'deadcrop':s=deadcropHD(o.v%3);break;
    case 'car':case 'carv':case 'truck':case 'truckv':{const v=vehFor(o),x=RP(sx-v.ax),y=RP(sy-v.ay);if(typeof drawContactAO==='function')drawContactAO(sx,sy+3.5,v.lw*.38,v.lw*.14,a);if(a<1)ctx.globalAlpha=a;ctx.drawImage(v,x,y,v.lw,v.lh);ctx.globalAlpha=1;return{top:y+v.lh*.25};}case 'rubble':s=rubbleHD(o.v%32);sc=.85+((o.v>>>5)%3)*.1;break;case 'weeds':s=weedHD(o.v%4);break;case 'pole':s=poleHD(o.v>>>3);break;case 'lamp':s=lampHD(o.v>>>3);break;
    case 'doorh':case 'doorv':return drawDoorHD(o,sx,sy,a);
    case 'radio':{if(PROPMETA.radio){const c=drawProp('radio',0,sx,sy+4,false,a);if(G.radio){ctx.fillStyle='rgba(255,210,120,'+(.3+.18*Math.sin(performance.now()/300))+')';ctx.fillRect(RP(sx-2),RP(sy-6),4.2,1.6);}return c||{top:sy-14};}const s=radioHD();if(a<1)ctx.globalAlpha=a;ctx.drawImage(s,RP(sx-s.lw/2),RP(sy+5-s.lh),s.lw,s.lh);ctx.globalAlpha=1;if(G.radio){ctx.fillStyle='rgba(255,210,120,'+(.25+.15*Math.sin(performance.now()/300))+')';ctx.fillRect(RP(sx+1.6),RP(sy-8.6),3.4,1.6);}return{top:sy-14};}
    case 'fencex':if((o.fm|0)===3&&typeof drawQFence==='function'&&IMG.qfence)return drawQFence('fence_x',sx,sy,a);drawFenceMat(o.fm|0,true,sx,sy,a);return{top:sy-26};
    case 'fencey':if((o.fm|0)===3&&typeof drawQFence==='function'&&IMG.qfence)return drawQFence('fence_y',sx,sy,a);drawFenceMat(o.fm|0,false,sx,sy,a);return{top:sy-26};
    case 'qcorner':{if((o.fm||3)===3&&typeof drawQFence==='function'&&IMG.qfence)return drawQFence('qcorner',sx,sy,a,(o.qc&1)===1);const s=qcornerSpr(o.qc|0,o.fm||3);if(a<1)ctx.globalAlpha=a;ctx.drawImage(s,RP(sx-s.ax),RP(sy+4-s.ay),s.lw,s.lh);ctx.globalAlpha=1;return{top:sy-28};}
    case 'qgate':{if(typeof drawQFence==='function'&&IMG.qfence)return drawQFence('qgate',sx,sy,a,(o.v&1)===1);const s=qgateSpr(o.v);if(a<1)ctx.globalAlpha=a;ctx.drawImage(s,RP(sx-s.ax),RP(sy+4-s.ay),s.lw,s.lh);ctx.globalAlpha=1;return{top:sy-35};}
    case 'qsign':{const s=makeTownSignSprite(o.tname||'QUARANTINE',o.tseed!==undefined?o.tseed:o.v,o.qorient||((o.v&1)?'v':'u'));const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(a<1)ctx.globalAlpha=a;ctx.drawImage(s,RP(sx-s.ax),RP(sy+4-s.ay),s.lw,s.lh);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=sm;return{top:sy-34};}
    case 'qbreach':{if(typeof drawQFence==='function'&&IMG.qfence)return drawQFence('qbreach',sx,sy,a,!!o.qbX);const s=qbreachSpr(o.v);if(a<1)ctx.globalAlpha=a;ctx.drawImage(s,RP(sx-s.ax),RP(sy+4-s.ay),s.lw,s.lh);ctx.globalAlpha=1;return{top:sy-24};}
    case 'qopen':{if(typeof drawQFence==='function'&&IMG.qfence)return drawQFence('qopen',sx,sy,a,!!o.qbX);return null;}
    case 'plane_nose':return drawLandmark('plane_nose',sx,sy,a,false,1.15);
    case 'plane_tail':return drawLandmark('plane_tail',sx,sy,a,false,1.15);
    case 'plane_wing':return drawLandmark('plane_wing',sx,sy,a,false,1.1);
    case 'radiomast':return drawLandmark('radiomast',sx,sy,a,false,1.15);
    case 'relay':{const on=!!(G&&G.repairedTowers&&G.repairedTowers[o.key]);return drawLandmark(on?'relay_on':'relay_off',sx,sy,a,false,1.0);}
    case 'pumpbank':return drawLandmark('pumpbank',sx,sy,a,false,1.05);
    case 'sandbag':return drawLandmark('sandbag',sx,sy,a,!!(o.v&1),1.0);
    case 'watchtower':return drawLandmark('watchtower',sx,sy,a,false,1.15);
    case 'transformer':return drawLandmark('transformer',sx,sy,a,false,1.05);
    case 'spool':return drawLandmark('spool',sx,sy,a,false,1.0);
    // v10.133 hand-inked POI & town landmark set-pieces
    case 'motel_sign':case 'ice_machine':case 'diveboard':case 'steeple':case 'altar':case 'pew':case 'gravestone':
    case 'trailer_a':case 'trailer_b':case 'propane_tank':case 'gh_arch':case 'plant_bench':case 'rain_cistern':
    case 'fire_tower':case 'ranger_sign':case 'wood_stack':case 'med_tent':case 'gen_trailer':case 'decon_arch':
    case 'raider_totem':case 'burn_barrel':case 'boxcar':case 'tankcar':case 'rail_signal':
    case 'plaza_monument':case 'gazebo':case 'smokestack':
    case 'transformer_hv':case 'container':case 'gantry':case 'jersey':case 'pallet_stack':
    case 'tarped_cargo':case 'mech_wreck':case 'rail_stop':case 'yard_light':case 'cable_box':
    case 'door_welded':case 'door_chained':case 'rubble_block':case 'door_blast':case 'sec_locker':
    case 'nest_core':case 'spore_sac':case 'chitin_mound':
      return typeof drawPoiArt==='function'?drawPoiArt(o.t,sx,sy,a,false,1.0,o.v):null;
    default:return null;}
  const foot=({bramp:6,brampd:6,bstairs:4,bstairsd:4,stairs:4,stairsd:4,excav:4,crusher:4,drillrig:2.6,orecart:2.4,sticks:2.5,deadtree:4.6,car:5,carv:5,pole:2.5,lamp:2.5,rubble:3,weeds:2,grass:2,yucca:2,bush:2.6}[o.t]||2.4)*sc;const jx=(o.t==='grass'||o.t==='rock'||o.t==='bush')?((o.v>>>9)%7-3):0,jy=(o.t==='grass'||o.t==='rock')?((o.v>>>12)%5-2)*.6:0;
  const radGW=(o.t==='grass'||o.t==='weeds')&&isRadFlora(o);
  if(radGW){s=radSprite(s,o.t+'_'+(o.gk||0)+'_'+(o.v%6));if(!SHMODE)radFloraGlow(sx+jx,sy+2+jy,sc*.9,7.5,o.v,true);}
  s=SS(s,sc);const x=RP(sx-s.lw/2+(o.t==='lamp'?2:0)+jx),y=RP(sy+4-s.lh+foot+jy);if(a<1)ctx.globalAlpha=a;if(SWAY[o.t])drawSway(s,x,y,SWAY[o.t]*sc,o);else ctx.drawImage(s,x,y,s.lw,s.lh);ctx.globalAlpha=1;return{top:y};}
const FURNPROP={workbench:'workbench',stove:'stove',locker:'locker',crate:'scrate',trophy:'trophy',bed:'bed',purifier:'purifier',collector:'collector',planter:'planter'};
function drawSprHD(s,sx,sy,footY){ctx.drawImage(s,RP(sx-s.lw/2),RP(sy-footY),s.lw,s.lh);}
// head turning: the face follows where the survivor is going, glances at nearby loot, and looks around when idle
let HEADY=.6;
function headYaw(){const front=P.dir<2,mir=P.dir&1;let fx=P.fx||1,fy=P.fy||0;
  if(!P.anim&&target){const o=target.o||target.f,ox=o?(o.x+(o.w||1)/2)*16:0,oy=o?(o.y+(o.h||1)/2)*16:0;if(o){fx=ox-P.x;fy=oy-P.y;}}
  let sx=fx-fy,sy=(fx+fy)/2;const l=Math.hypot(sx,sy)||1;sx/=l;sy/=l;if(mir)sx=-sx;
  let y=front?(sy>=-.15?sx*.85:Math.sign(sx||1)*.85):(sy<=.15?sx*.85:Math.sign(sx||1)*.85);
  if(!P.anim&&!target){const t=(P.idleT||0)%9;y+=t>4&&t<5.6?-.45:t>7&&t<8?.3:0;}
  y=Math.max(-.5,Math.min(1,y));const k=Math.min(1,(state==='play'?1/60:1)*9);HEADY+=(y-HEADY)*k;return Math.round(HEADY*4)/4;}
function renderWorld(dt,lights){ACTF++;
  if(typeof calcWallLight==='function')CUR_WLIGHT=calcWallLight();
  const sx0=Math.round(camX*K)/K,sy0=Math.round(camY*K)/K;
  const toS=(x,y)=>[RP(isoX(x,y)-sx0),RP(isoY(x,y)-sy0)];
  const cs=[[sx0-60,sy0-80],[sx0+W+60,sy0-80],[sx0-60,sy0+H+90],[sx0+W+60,sy0+H+90]].map(([a,b])=>[b+a/2,b-a/2]);
  const wx0=Math.min(...cs.map(c=>c[0])),wx1=Math.max(...cs.map(c=>c[0])),wy0=Math.min(...cs.map(c=>c[1])),wy1=Math.max(...cs.map(c=>c[1]));
  const onS=(x,y,m=56)=>x>-m&&x<W+m&&y>-m&&y<H+m*1.6;
  const tx0=Math.floor(wx0/16),tx1=Math.floor(wx1/16),ty0=Math.floor(wy0/16),ty1=Math.floor(wy1/16);
  ctx.fillStyle='#5a4a38';ctx.fillRect(0,0,W,H);
  if(typeof updateWetness==='function')updateWetness(dt);
  drawGround(sx0,sy0,tx0,tx1,ty0,ty1);
  if(typeof drawDecals==='function')drawDecals(dt,toS);
  if(typeof updateWaterFX==='function')updateWaterFX(dt);
  if(typeof drawWaterFX==='function')drawWaterFX(toS);
  const C=[];for(let cy=Math.floor(wy0/512);cy<=Math.floor(wy1/512);cy++)for(let cx=Math.floor(wx0/512);cx<=Math.floor(wx1/512);cx++)C.push(getChunk(cx,cy));
  if(FLR.on&&FLR.b){const u=upper(FLR.b);C.push({list:u.list,walls:u.walls,up:1});}
  {const bp=buildPseudo();if(bp)C.push(bp);}
  const D=[];const pk=P.x+P.y;const [psx,psy]=toS(P.x,P.y);
  const [ptx_,pty_]=state==='play'?playerTile():[0,0];
  const curBld=state==='play'?bldAt(ptx_,pty_):null;
  const cut=(key,sx,sy)=>state==='play'&&key>pk+2&&Math.abs(sx-psx)<36&&sy-psy>-10&&sy-psy<64;
  const mark=(sx,sy)=>{const a=.5+Math.sin(performance.now()/150)*.3;ctx.globalAlpha=a;ctx.fillStyle='#0e0a07';ctx.beginPath();ctx.moveTo(sx-3.2,sy-.6);ctx.lineTo(sx+3.2,sy-.6);ctx.lineTo(sx,sy+3.6);ctx.fill();ctx.fillStyle='#d8c08a';ctx.beginPath();ctx.moveTo(sx-2.3,sy);ctx.lineTo(sx+2.3,sy);ctx.lineTo(sx,sy+2.7);ctx.fill();ctx.globalAlpha=1;};
  const wires=[],pyls=[],tpoles=[],SHO=[],SHW=[];
  for(const c of C){
    for(const w of c.walls){const[sx,sy]=toS(w.x*16,w.y*16);if(!onS(sx,sy,48))continue;if(FLR.on&&!c.up&&inFoot(FLR.b,w.x,w.y))continue;SHW.push(w);const key=w.x*16+w.y*16+16;
      const inCur=curBld&&w.x>=curBld.x0&&w.x<curBld.x0+curBld.w&&w.y>=curBld.y0&&w.y<curBld.y0+curBld.h;
      const lowCut=!!(inCur&&(w.pw||key>pk+2));
      const wa=inCur&&key>pk+2?.26:inCur&&w.pw?.82:(cut(key,sx,sy+8)?.3:1);
      D.push({y:key,f:()=>drawWallHD(w,sx,sy,wa,lowCut)});
      if(w.fl2&&!w.pw&&!c.up)D.push({y:key+.3,f:()=>{const a=ROOFA.has(w.fl2)?ROOFA.get(w.fl2):1;if(a>.03)drawWallHD(w,sx,sy-WALLHD,a);}});
      if(w.ti===2&&!(w.mask&4)&&wallVar(w.x,w.y,0,2)===1&&darkness()>.2)lights.push({x:w.x*16+8,y:w.y*16+20,r:34,col:'rgba(255,200,90,0.35)'});}
    for(const o of c.list){if(FLR.on&&!c.up&&inFoot(FLR.b,o.x,o.y)&&FLR.b.g[(o.y-FLR.b.y0)*FLR.b.w+(o.x-FLR.b.x0)])continue;const cx=o.x*16+o.w*8,cy=o.y*16+(o.h||1)*8;const[sx,sy]=toS(cx,cy);if(!onS(sx,sy))continue;const key=cx+cy;if(!SHT_SKIP[o.t]&&!FIXK[o.t])SHO.push([o,sx,sy]);
      D.push({y:key,f:()=>{const a=objTall(o)&&o.t!=='deadtree'&&cut(key,sx,sy)?.35:1;const r=drawObjHD(o,sx,sy,a);if(!r)return;
        if(o.t==='campfire')drawFlames(sx+1,sy+1,0);
        if(o.t==='burn_barrel')drawFlames(sx,sy-12,0);
        if(target&&target.o===o)mark(sx,r.top-5);}});
      if(o.light)lights.push({x:cx,y:cy,r:o.light.r+Math.sin(performance.now()/130+o.v)*2,col:o.light.col});
      if(o.t==='campfire')lights.push({x:cx,y:cy,r:70+Math.sin(performance.now()/120)*4,col:'rgba(255,140,40,0.35)'});
      if(o.t==='burn_barrel')lights.push({x:cx,y:cy,r:56+Math.sin(performance.now()/110+o.v)*4,col:'rgba(255,126,38,0.34)'});
      if(o.t==='motel_sign'&&Math.sin(performance.now()/180+o.v)>-0.65)lights.push({x:cx,y:cy-32,r:46,col:'rgba(240,94,76,0.24)'});
      if(o.t==='yard_light'&&Math.sin(performance.now()/140+o.v*3)>-0.78)lights.push({x:cx,y:cy-36,r:64,col:'rgba(255,212,138,0.28)'});
      if(o.t==='transformer_hv'&&(Math.floor(performance.now()/220+o.v)%19)===0)lights.push({x:cx,y:cy-18,r:32,col:'rgba(155,220,255,0.30)'});
      if(o.t==='nest_core')lights.push({x:cx,y:cy-6,r:54+Math.sin(performance.now()/180)*6,col:'rgba(150,255,68,0.34)'});
      if(o.t==='spore_sac')lights.push({x:cx,y:cy-2,r:24,col:'rgba(138,240,62,0.24)'});
      if(o.t==='door_blast'||o.t==='sec_locker'||(isDoor(o)&&typeof doorLockType==='function'&&doorLockType(o)==='blast'))lights.push({x:cx,y:cy-8,r:22,col:'rgba(104,216,208,0.22)'});
      if(o.t==='toxbarrel')lights.push({x:cx,y:cy,r:26,col:'rgba(140,255,60,0.3)'});
      if(o.t==='radiomast'&&Math.floor(performance.now()/650)%2)lights.push({x:cx,y:cy-40,r:26,col:'rgba(220,76,58,0.28)'});
      if(o.t==='relay')lights.push({x:cx,y:cy,r:24,col:(G&&G.repairedTowers&&G.repairedTowers[o.key])?'rgba(104,216,208,0.26)':'rgba(224,138,56,0.2)'});
      if((o.t==='deadtree'||o.t==='bush'||(o.t==='grass'&&(o.v&3)===0))&&isRadFlora(o))lights.push({x:cx,y:cy,r:o.t==='deadtree'?26:o.t==='bush'?18:13,col:'rgba(142,196,98,0.17)'});
      if(o.t==='pole'){if(TPOLE.has(o.key))tpoles.push(o);else wires.push([o.x,o.y]);}if(o.t==='pylon')pyls.push(o);}}
  // furniture
  ensureFurn();
  for(const s of SLOTS){const fw=(s.w||1)*16,fh=(s.h||1)*16,cx=s.x*16+fw/2,cy=s.y*16+fh/2;const[sx,sy]=toS(cx,cy);if(!onS(sx,sy))continue;const built=s.i<G.F[s.k];const key=cx+cy;
    if(s.carried){D.push({y:key+.5,f:()=>{const[ax,ay]=toS(s.x*16,s.y*16),[bx,by]=toS(s.x*16+fw,s.y*16),[qx,qy]=toS(s.x*16+fw,s.y*16+fh),[dx,dy]=toS(s.x*16,s.y*16+fh);ctx.fillStyle=s.ok?'rgba(150,190,110,0.28)':'rgba(200,90,70,0.32)';ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.lineTo(qx,qy);ctx.lineTo(dx,dy);ctx.closePath();ctx.fill();ctx.strokeStyle=s.ok?'rgba(190,220,150,0.8)':'rgba(230,120,100,0.85)';ctx.lineWidth=.6;ctx.stroke();
      drawProp(FURNPROP[s.k],0,sx,sy+4+(s.h>1||s.w>1?4:0),false,.72,!!s.r);}});continue;}
    if(!built)continue;
    D.push({y:key,f:()=>{const c=drawProp(FURNPROP[s.k],0,sx,sy+4+(s.h>1||s.w>1?4:0),false,1,!!s.r);if(!c)return;
      if(s.k==='planter'&&G.planters[s.i]){const pl=G.planters[s.i],pr=cropProg(pl),st=pr>=1?3:Math.floor(pr*3);drawSprHD(cropHD(pl.c,st),sx,c.top+c.lh*.42,20);}
      if(s.k==='trophy'){let i=0;for(const id of RELICS){if(G.relics[id]){const col=i%5,row=Math.floor(i/5);ctx.drawImage(ICON[id],RP(sx-9+col*3.6-row*0),RP(c.top+c.lh*.2+row*7.5+col*1.8),6,6);}i++;}}
      if(s.k==='purifier'&&G.pur.q&&Math.floor(performance.now()/400)%2)R(sx,c.top+c.lh*.7,1,1,'#8fc8ff');
      if(target&&target.f===s)mark(sx,c.top-5);}});
    if(s.k==='stove')lights.push({x:cx,y:cy,r:34,col:'rgba(255,120,40,0.25)'});}
  // bags, fires, carcasses
  const bagLabels=[];
  for(const b of G.ground){const[sx,sy]=toS(b.x,b.y);if(!onS(sx,sy))continue;if(state==='play'&&Math.hypot(b.x-P.x,b.y-P.y)<64)bagLabels.push([b,sx,sy]);D.push({y:b.x+b.y,f:()=>{drawProp(b.lost?'lostbag':'bag',0,sx,RP(sy+3+Math.sin(performance.now()/300)*.6));if(target&&target.bag===b)mark(sx,sy-18);}});}
  for(const f of G.fires){const[sx,sy]=toS(f.x,f.y);if(!onS(sx,sy))continue;D.push({y:f.x+f.y,f:()=>{ctx.fillStyle='rgba(16,12,10,0.42)';ctx.beginPath();ctx.ellipse(sx,sy+2,8.5,3.8,0,0,7);ctx.fill();if(f.k==='brazier'){ctx.drawImage(ICON.brazier,RP(sx-10),RP(sy-17),20,20);}else if(PROPMETA.campfire){drawProp('campfire',0,sx,sy+4,false,1,false,true);}else{const s=fireRingHD(f.burn>0);drawSprHD(s,sx,sy,11);}
      if(!(f.burn>0)&&f.embers>0){const t=performance.now()/300;for(let i=0;i<4;i++)R(sx-3+i*2,sy-2+(i%2)*.5,1,1,(Math.floor(t+i)%2)?'#e07b28':'#ff5a2a');}
      if(f.burn>0){drawFlames(sx,sy-(f.k==='brazier'?7:.5),f.burn>HOUR*.5?1:0);if(Math.random()<.3)parts.push({x:f.x+rand(-3,3),y:f.y+rand(-3,3),z:12,vx:rand(-5,5),vy:rand(-5,5),vz:25,life:.6,col:'#ffb84a',g:-10});}
      f.pots.forEach((p,i)=>{if(p){const px=sx-6+i*8,py=sy-6;ctx.fillStyle='#2a2c2e';ctx.beginPath();ctx.ellipse(px+2,py+2.5,3,1.4,0,0,7);ctx.fill();R(px-.5,py,5,2.5,'#45484b');R(px-.5,py,5,.8,'#7a7f84');}});if(target&&target.fire===f)mark(sx,sy-18);}});
    if(f.burn>0)lights.push({x:f.x,y:f.y,r:(f.burn>HOUR*.5?92:64)+Math.sin(performance.now()/110)*4,col:'rgba(255,140,40,0.38)'});else if(f.embers>0)lights.push({x:f.x,y:f.y,r:22,col:'rgba(255,80,30,0.3)'});}
  for(const c of G.carc){const[sx,sy]=toS(c.x,c.y);if(!onS(sx,sy))continue;D.push({y:c.x+c.y-2,f:()=>{const top=drawCorpse(c,sx,sy);if(target&&target.carc===c)mark(sx,top-3);}});}
  // enemies
  for(const e of enemies){const[sx,sy]=toS(e.x,e.y);if(!onS(sx,sy))continue;const fr=Math.floor(e.anim)%4,fl=e.flash>0;
    if(e.t==='glower'||e.t==='spitter'||e.t==='bloater')lights.push({x:e.x,y:e.y,r:e.t==='glower'?34:26,col:'rgba(148,225,84,0.22)'});
    if(e.t==='drone'){const fa=e.faceA||0;lights.push({x:e.x+Math.cos(fa)*30,y:e.y+Math.sin(fa)*30,r:48,col:e.aggro?'rgba(255,82,60,0.32)':'rgba(255,212,115,0.26)'});}
    if(e.t==='stalker'&&darkness()>.25)lights.push({x:e.x,y:e.y,r:16,col:'rgba(150,245,255,0.22)'});
    if(e.def&&e.def.apex)lights.push({x:e.x,y:e.y-6,r:46,col:e.t==='matriarch'?'rgba(156,255,60,0.32)':e.t==='juggernaut'?'rgba(255,154,56,0.28)':'rgba(200,120,255,0.30)'});
    D.push({y:e.x+e.y,f:()=>{const z=e.sz||1,big=e.t==='husk'||e.t==='glower'||e.t==='bloater'||e.t==='stalker'||e.t==='stag'||(e.def&&e.def.apex);
      if(e.def&&e.def.apex){
        const pul=.55+.35*Math.sin(performance.now()/180);
        ctx.save();ctx.strokeStyle=e.def.auraCol||'#f2be42';ctx.globalAlpha=pul;ctx.lineWidth=1.2;
        ctx.beginPath();ctx.ellipse(sx,sy+2,15*z,6.5*z,0,0,7);ctx.stroke();ctx.restore();
      }
      const ER=enemyRig(e);if(ER){
        if(typeof drawEnemyGroundVFX==='function')drawEnemyGroundVFX(e,sx,sy,toS);
        if(e.t==='glower'||e.t==='spitter'||e.t==='bloater'){const gr=ctx.createRadialGradient(sx,sy-8*z,1,sx,sy-8*z,16*z);gr.addColorStop(0,'rgba(170,255,90,0.20)');gr.addColorStop(1,'rgba(170,255,90,0)');ctx.fillStyle=gr;ctx.fillRect(sx-16*z,sy-24*z,32*z,32*z);}
        if(e.rad)radAura(sx,sy,z,big?18:8,(e.v||0)+e.x%5);
        const srx=({crawler:7.6,bloater:6.2,stag:6.0,mongrel:5.4,lurker:5.8,spitter:5.2,drone:4.8,hare:3.0,rat:4.2,bug:5.0})[e.t]||(big?4.6:4.4);
        ctx.fillStyle=e.t==='drone'?'rgba(0,0,0,0.22)':'rgba(0,0,0,0.3)';ctx.beginPath();ctx.ellipse(sx,sy+.4,srx*z,srx*.36*z,0,0,7);ctx.fill();
        const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(ER,RP(sx-ER.ax),RP(sy-ER.ay),ER.lw,ER.lh);ctx.imageSmoothingEnabled=sm;
        if(typeof drawEnemyOverlayVFX==='function')drawEnemyOverlayVFX(e,sx,sy,z,toS);
        const top=RP(sy-ER.hgt-3);
        const mh=e.mh||EN[e.t].hp;if(e.hp<mh*.99&&(e.aggro||e.fleeT>0)){R(sx-6,top-4,12,1.5,'#0a0806');R(sx-6,top-4,RP(12*clamp(e.hp/mh,0,1)),1.5,'#c8402e');}return;}
      const v=e.v||0;let s,foot;if(e.t==='rat'){s=ratHD2(v,fr,fl,e.dir&1);foot=18.4;}else if(e.t==='bug'){s=bugHD2(v,fr,fl,e.dir&1);foot=20.2;}else{s=huskHD2(e.t,v,e.dir,fr,fl);foot=32.2;}
      const sc=z*(e.t==='rat'?.82:e.t==='bug'?.82:.86);s=SS(s,sc);ctx.drawImage(s,RP(sx-s.lw/2),RP(sy-foot*sc),s.lw,s.lh);const top=sy-foot*sc;
      const mh=e.mh||EN[e.t].hp;if(e.hp<mh*.99&&e.aggro){R(sx-6,top-4,12,1.5,'#0a0806');R(sx-6,top-4,RP(12*clamp(e.hp/mh,0,1)),1.5,'#c8402e');}}});
  }
  if(typeof drawProjAndHaz==='function')drawProjAndHaz(D,toS,lights);
  // player
  if(!dead&&state!=='title')D.push({y:pk,f:()=>{const x=psx,y=psy,fl=P.inv>0&&Math.floor(P.inv*20)%2===0;
    const wEq=equipped(),wId=wEq?wEq.id:'';
    const atkOn=P.atk>0&&!(P.busy&&P.busy.swing),atkPr=atkOn?clamp(1-P.atk/(P.atkMax||.26),0,.999):0;
    const atkW=atkOn?(P.atkW||wId||'fists'):wId;
    {const sw=P.busy&&P.busy.swing;
      const wDropOn=(P.waterDrop||0)>0,wDropPr=wDropOn?clamp(1-P.waterDrop/(P.waterDropDur||.54),0,.999):0;
      const inSwim=!!P.swim&&!wDropOn;
      const jmpOn=(P.jumpT||0)>0&&!wDropOn&&!inSwim,jmpPr=jmpOn?clamp(1-P.jumpT/(P.jumpDur||.56),0,.999):0,jmpZ=jmpOn?(P.z||0):0;
      const mode=wDropOn?6:inSwim?(P.anim?(P.sprinting?9:8):7):jmpOn?10:sw?3:atkOn?((P.atkC&1)?5:4):P.anim?(P.sprinting?2:1):0;
      const fr=wDropOn?Math.min(9,Math.floor(wDropPr*10)):inSwim?(mode===7?Math.floor((P.swimT||0)*6.5)%8:Math.floor((P.swimPhase||0)*12)%12):jmpOn?Math.min(9,Math.floor(jmpPr*10)):sw?Math.min(5,Math.floor((P.busy.sw%1)*6)):atkOn?Math.min(7,Math.floor(atkPr*8)):mode?Math.floor((P.phase||0)*rigFrames(mode))%rigFrames(mode):Math.floor((P.idleT||0)/.9)%4;
      const st=6.2832/RIG.DIRS,di=((Math.round((P.faceA===undefined?.785:P.faceA)/st)%RIG.DIRS)+RIG.DIRS)%RIG.DIRS;
      // idle: turn the head toward whatever can be used nearby
      let look=0;if(!mode&&target){const o=target.o||target.f,tx=o?(o.x+(o.w||1)/2)*16:target.bag?target.bag.x:target.fire?target.fire.x:target.carc?target.carc.x:P.x,ty=o?(o.y+(o.h||1)/2)*16:target.bag?target.bag.y:target.fire?target.fire.y:target.carc?target.carc.y:P.y;
        if(Math.hypot(tx-P.x,ty-P.y)>2){let da=Math.atan2(ty-P.y,tx-P.x)-di*st;da=Math.atan2(Math.sin(da),Math.cos(da));look=Math.max(-2,Math.min(2,Math.round(da/.42)));}}
      const lunge=atkOn?Math.sin(atkPr*Math.PI)*2.4:0;
      const climbHop=(P.waterClimb||0)>0?-Math.sin(clamp(1-P.waterClimb/.30,0,1)*Math.PI)*3.2:0;
      const swimSink=inSwim?4.8:wDropOn?(wDropPr<.44?0:clamp((wDropPr-.44)/.22,0,1)*4.8):0;
      const lx=(P.fx-P.fy)*lunge,ly=(P.fx+P.fy)*.5*lunge+climbHop;
      const px_=RP(isoX(P.x,P.y))-sx0+lx,py_=RP(isoY(P.x,P.y))-sy0+ly;
      if(inSwim||(wDropOn&&wDropPr>=.48)){
        const tm_=performance.now()/1000,rp=6.4+Math.sin(tm_*4.2)*.9;
        ctx.fillStyle='rgba(8,22,30,0.34)';ctx.beginPath();ctx.ellipse(px_,py_+1.2,mode>=8?6.8:5.4,2.8,0,0,7);ctx.fill();
        ctx.strokeStyle='rgba(210,238,246,0.50)';ctx.lineWidth=.75;ctx.beginPath();ctx.ellipse(px_,py_+.6,rp,rp*.46,0,0,7);ctx.stroke();
      }else{
        const shScale=wDropOn?Math.max(.55,1-Math.sin(wDropPr/.48*Math.PI)*.4):jmpOn?Math.max(.46,1-jmpZ/26):1;
        const shAlpha=jmpOn?Math.max(.14,.32-jmpZ*.01):0.32;
        ctx.fillStyle=`rgba(0,0,0,${shAlpha.toFixed(3)})`;ctx.beginPath();ctx.ellipse(px_,py_+.4,(P.crouch?5.2:4.5)*shScale,1.7*shScale,0,0,7);ctx.fill();
      }
      const s=playerRig(di,mode,fr,fl,sw||undefined,look,(inSwim||wDropOn)?'':atkW);const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      if(P.crouch&&!inSwim&&!wDropOn&&!jmpOn){ctx.drawImage(s,RP(px_-RIG.AX),RP(py_-RIG.AY*.86+1.8),s.lw,s.lh*.88);}else{ctx.drawImage(s,RP(px_-RIG.AX),RP(py_-RIG.AY+swimSink-jmpZ),s.lw,s.lh);}
      if(P.wade&&!inSwim&&!wDropOn&&jmpZ<1.5){
        const tm_=performance.now()/1000,wr=4.6+Math.sin(tm_*5)*.7;
        ctx.strokeStyle='rgba(205,235,244,0.45)';ctx.lineWidth=.65;ctx.beginPath();ctx.ellipse(px_,py_+.3,wr,wr*.44,0,0,7);ctx.stroke();
      }
      ctx.imageSmoothingEnabled=sm;}
    const pJmpZ=(P.jumpT||0)>0&&!P.swim&&!(P.waterDrop>0)?(P.z||0):0;
    const L=litLight();if(L){const fa=P.faceA===undefined?.785:P.faceA,sxd=Math.cos(fa)-Math.sin(fa),hx=x+(sxd<-.2?-4.4:sxd>.2?4:(Math.sin(fa)+Math.cos(fa)>0?3.2:-3.6)),hy=y-8-pJmpZ;if(L.id==='torch'){R(hx,hy,1,6,'#6b4423');drawFlames(hx+.5,hy+.5,0);}else{R(hx-1.5,hy,4,4.5,'#55595d');R(hx-.5,hy+1,2,2.5,'#ffd27a');R(hx-.5,hy-1,2,1,'#55595d');}}
    if(typeof headlampLit==='function'&&headlampLit()){const fa=P.faceA===undefined?.785:P.faceA,sa=Math.atan2((Math.sin(fa)+Math.cos(fa))*.5,Math.cos(fa)-Math.sin(fa)),len=46,sp=.36;ctx.save();const gr=ctx.createRadialGradient(x,y-14-pJmpZ,1,x+Math.cos(sa)*len*.55,y-14-pJmpZ+Math.sin(sa)*len*.55,len);gr.addColorStop(0,'rgba(225,244,255,0.28)');gr.addColorStop(1,'rgba(210,238,255,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(x,y-14-pJmpZ);ctx.lineTo(x+Math.cos(sa-sp)*len,y-14-pJmpZ+Math.sin(sa-sp)*len);ctx.lineTo(x+Math.cos(sa+sp)*len,y-14-pJmpZ+Math.sin(sa+sp)*len);ctx.closePath();ctx.fill();ctx.restore();}
    if(atkOn&&atkPr>.16&&atkPr<.78){
      const sp=(atkPr-.16)/.62,fade=Math.sin(sp*Math.PI),dirA=Math.atan2((P.fx+P.fy)/2,P.fx-P.fy);
      const stW=typeof wpnStyle==='function'?wpnStyle(atkW):(atkW==='fists'?'punch':'slash');
      const col=({club:'#c4925a',nailbat:'#c89658',pipe:'#b4bcc2',axe:'#d86048',hatchet:'#c8ccd0',crudeaxe:'#b8ae9c',pickaxe:'#c0c4c8',crudepick:'#b2a898',machete:'#e4ecf0',chitinblade:'#b8d67a',stoneknife:'#c4bcac',maul:'#a8a098',spear:'#d8c298'})[atkW]||'#edd4b0';
      ctx.save();
      if(stW==='punch'||stW==='thrust'){
        // directional punch / spear thrust shockwave streaks
        const reach=stW==='thrust'?20:13,cx=x+Math.cos(dirA)*(5+sp*reach*.45),cy=y-9+Math.sin(dirA)*(5+sp*reach*.45)*.7;
        const nx=-Math.sin(dirA),ny=Math.cos(dirA)*.7;
        ctx.globalAlpha=fade*.72;ctx.strokeStyle=col;ctx.lineCap='round';
        for(const off of[-2.2,0,2.2]){ctx.lineWidth=off===0?1.6:.85;const len=reach*(off===0?.55:.36);ctx.beginPath();ctx.moveTo(cx+nx*off-Math.cos(dirA)*len,cy+ny*off-Math.sin(dirA)*len*.7);ctx.lineTo(cx+nx*off+Math.cos(dirA)*len*.4,cy+ny*off+Math.sin(dirA)*len*.28);ctx.stroke();}
        // crisp bright impact chevron at tip
        ctx.globalAlpha=fade*.85;ctx.strokeStyle='#fff4dc';ctx.lineWidth=1.1;
        const tx=cx+Math.cos(dirA)*reach*.35,ty=cy+Math.sin(dirA)*reach*.25;
        ctx.beginPath();ctx.moveTo(tx-Math.cos(dirA)*3+nx*3,ty-Math.sin(dirA)*2.1+ny*3);ctx.lineTo(tx,ty);ctx.lineTo(tx-Math.cos(dirA)*3-nx*3,ty-Math.sin(dirA)*2.1-ny*3);ctx.stroke();
      }else{
        // tapered crescent slash smear matching forehand / backhand combo direction
        const sgn=(P.atkC&1)?-1:1,rad=stW==='heavy'?18:15,arc=stW==='heavy'?2.2:1.95;
        const aEnd=dirA+sgn*(-arc*.5+sp*arc),aStart=aEnd-sgn*Math.min(1.15,sp*1.55);
        const N=9,out=[],inn=[];
        for(let i=0;i<=N;i++){const t=i/N,a=aStart+(aEnd-aStart)*t,w_=Math.sin(t*Math.PI)*(stW==='heavy'?4.4:3.2)*fade;
          out.push([x+Math.cos(a)*(rad+w_*.55),y-9+Math.sin(a)*(rad+w_*.55)*.72]);
          inn.push([x+Math.cos(a)*(rad-w_*.75),y-9+Math.sin(a)*(rad-w_*.75)*.72]);}
        ctx.globalAlpha=fade*.58;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(out[0][0],out[0][1]);
        for(let i=1;i<=N;i++)ctx.lineTo(out[i][0],out[i][1]);for(let i=N;i>=0;i--)ctx.lineTo(inn[i][0],inn[i][1]);ctx.closePath();ctx.fill();
        ctx.globalAlpha=fade*.85;ctx.strokeStyle='#fff4dc';ctx.lineWidth=stW==='heavy'?1.25:.95;ctx.lineCap='round';ctx.beginPath();
        for(let i=2;i<=N;i++){if(i===2)ctx.moveTo(out[i][0],out[i][1]);else ctx.lineTo(out[i][0],out[i][1]);}ctx.stroke();
      }
      ctx.restore();}}});
  // roofs
  const ptx=Math.floor(P.x/16),pty=Math.floor((P.y-2)/16);const RBL=[];
  const i0=Math.floor(wx0/16/NC)-1,i1=Math.floor(wx1/16/NC)+1,j0=Math.floor(wy0/16/NC)-1,j1=Math.floor(wy1/16/NC)+1;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=node(i,j);if(!n.town)continue;const m=n.town.R+30;if(n.x+m<tx0||n.x-m>tx1||n.y+m<ty0||n.y-m>ty1)continue;for(const b of genTown(n.town).blds)if(b.x0+b.w>=tx0&&b.x0<=tx1&&b.y0+b.h>=ty0&&b.y0<=ty1)RBL.push([b,b.id,roofStyle(b)]);}
  for(let cy=Math.floor(ty0/PC);cy<=Math.floor(ty1/PC);cy++)for(let cx=Math.floor(tx0/PC);cx<=Math.floor(tx1/PC);cx++){const p=poiCell(cx,cy);if(p){const bs=p.blds||(p.b?[p.b]:null);if(bs)for(const b of bs)RBL.push([b,b.id,roofStyle(b)]);}}
  RBL.push([{x0:SH.x0,y0:SH.y0,w:SH.x1-SH.x0+1,h:SH.y1-SH.y0+1},'home','metal']);
  for(let cy=Math.floor(ty0/PC);cy<=Math.floor(ty1/PC);cy++)for(let cx=Math.floor(tx0/PC);cx<=Math.floor(tx1/PC);cx++){const p=poiCell(cx,cy);if(p&&(p.type==='yard'||p.type==='rig'||p.type==='fieldhosp'||p.type==='raidercamp'))D.push({y:(p.x0+p.w/2+p.y0+p.h)*16-8,f:()=>drawYardSign(p,toS)});}
  const activeBlds=[];
  for(const[b,key,style]of RBL){const rz=WALLHD*(b.floors||1),ox=RP((b.x0-b.y0-b.h)*16-sx0),oy=RP((b.x0+b.y0)*8-rz-sy0),LW=(b.w+b.h)*16,LH=(b.w+b.h)*8+5;if(ox>W+6||oy>H+6||ox+LW<-6||oy+LH<-6)continue;
    const li=ptx-b.x0,lj=pty-b.y0,inside=state==='title'?key==='home':(li>=0&&lj>=0&&li<b.w&&lj<b.h&&(!b.g||b.g[lj*b.w+li]));let a=ROOFA.has(key)?ROOFA.get(key):(inside?0:1);a=lerp(a,inside?0:1,Math.min(1,dt*7));ROOFA.set(key,a);
    if(a<.92&&state==='play')activeBlds.push([b,1-a]);
    if(b.sign&&b.door)D.push({y:(b.x0+b.w+b.y0+b.h)*16-7,f:()=>drawBldSign(b,toS)});
    if(a<.02)continue;
    // Subtle 2.5D Z-parallax relative to screen center (240,135), clamped to 3-4px max
    const zSc=0.02*(rz/16),maxP=(b.floors||1)>1?4.0:3.0;
    const pxOff=clamp((ox+LW*0.5-W*0.5)*zSc,-maxP,maxP),pyOff=clamp((oy+LH*0.5-H*0.5)*zSc,-maxP,maxP);
    const rx=RP(ox+pxOff),ry=RP(oy+pyOff);
    D.push({y:(b.x0+b.w+b.y0+b.h)*16-8,f:()=>{const rc=roofHD(b,key,style);ctx.globalAlpha=a;ctx.drawImage(rc,rx,ry,rc.width/K,rc.height/K);ctx.globalAlpha=1;}});}
  buildOverhead(D,toS,dt);buildGhost(D,toS);placeGhost(D,toS);drawTraps(D,toS);if(typeof drawExpansionWorld==='function')drawExpansionWorld(D,toS,lights,mark);
  if(typeof pushMist==='function')pushMist(D,toS,tx0,tx1,ty0,ty1);
  if(typeof pushBridgeRails==='function')pushBridgeRails(D,toS,tx0,tx1,ty0,ty1);
  drawShadows(SHO,SHW,toS,psx,psy,enemies,dead||state==='title');
  if(typeof drawIndoorShafts==='function'&&activeBlds.length)drawIndoorShafts(activeBlds,toS);
  D.sort((a,b)=>a.y-b.y);for(const d of D)d.f();
  if(typeof updateAndDrawSmoke==='function')updateAndDrawSmoke(dt,toS);
  if(typeof drawInteriorFocus==='function'&&activeBlds.length)drawInteriorFocus(activeBlds,toS);
  // what's in nearby dropped bags
  for(const[b,sx,sy]of bagLabels){const it=b.items.filter(Boolean);if(!it.length)continue;const lines=b.lost?['Your lost pack']:[];
    for(const s of it.slice(0,b.lost?2:3))lines.push(ITEMS[s.id].n+(s.n>1?' x'+s.n:''));if(it.length>(b.lost?2:3))lines.push('+'+(it.length-(b.lost?2:3))+' more');
    const w=Math.max(...lines.map(l=>tw(l)))+10,h=lines.length*8+5,x=RP(sx-w/2),y=RP(sy-14-h);plate(x,y,w,h);
    lines.forEach((l,i)=>txt(l,x+5,y+3+i*8,i===0&&b.lost?'#d8c08a':HUDC.tex));}
  // power lines (with subtle wind sag oscillation + ground wire shadows)
  {const tm=performance.now()/1000,wS=typeof WX!=='undefined'?WX.wind:.35,S=typeof sunState==='function'?sunState():null;
    if(S&&wires.length){ctx.strokeStyle=`rgba(14,18,30,${(S.a*.22).toFixed(3)})`;ctx.lineWidth=.55;const ox=-S.len*S.dx*50,oy=-S.len*S.dy*50;
      for(const[x,y]of wires)for(const off of[-9,-.5,8]){const[ax,ay]=toS(x*16+8+off,y*16+8),[bx,by]=toS(x*16+152+off,y*16+8);const sw=Math.sin(tm*(1.8+wS*1.4)+x*.3+off)*(0.5+wS*2.2);
        ctx.beginPath();ctx.moveTo(ax+2+ox,ay+oy);ctx.quadraticCurveTo((ax+bx)/2+2+ox+sw*.7,(ay+by)/2+oy+6+sw*.35,bx+2+ox,by+oy);ctx.stroke();}}
    ctx.strokeStyle='rgba(20,16,12,0.8)';ctx.lineWidth=.6;
    for(const[x,y]of wires)for(const off of[-9,-.5,8]){const[ax,ay]=toS(x*16+8+off,y*16+8),[bx,by]=toS(x*16+152+off,y*16+8);const sw=Math.sin(tm*(1.8+wS*1.4)+x*.3+off)*(0.5+wS*2.2);
      ctx.beginPath();ctx.moveTo(ax+2,ay-50);ctx.quadraticCurveTo((ax+bx)/2+2+sw,(ay+by)/2-38+Math.abs(sw)*.35,bx+2,by-50);ctx.stroke();}}
  drawPylonLines(pyls,toS);drawTownWires(tpoles,toS);
  // particles & floats
  for(const p of parts){p.life-=dt;if(p.z!==undefined){p.vz-=(p.g||0)*dt;p.z=Math.max(0,p.z+p.vz*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;const[sx,sy]=toS(p.x,p.y);R(sx,RP(sy-p.z),1,1,p.col);}else{p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const[sx,sy]=toS(p.x,p.y);R(sx,sy,1,1,p.col);}}parts=parts.filter(p=>p.life>0);
  for(const f of floats){f.life-=dt;const rise=(1.4-f.life)*10;const[sx,sy0]=toS(f.x0??f.x,f.y0??f.y);const sy=sy0-rise-(f.slot||0)*8;ctx.globalAlpha=clamp(f.life*2,0,1);txtC(f.t,sx,sy-10,FLOATC[f.col]||f.col,1,'#0e0a07');ctx.globalAlpha=1;}floats=floats.filter(f=>f.life>0);}
