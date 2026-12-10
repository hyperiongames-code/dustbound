// ================= v10.28 SUN SHADOWS =================
// Objects, buildings, creatures and the player cast shadows away from the sun. The sun crosses the sky from
// 06:00 to 18:00: long sideways shadows at dawn and dusk, short ones at noon, faint under cloud, none at night.
// Everything is drawn black into an off-screen layer first (so overlaps never double up), then laid over the
// ground once at the right strength, underneath all objects.
let SHMODE=false,SHC=null,SHG=null;const SILC=new WeakMap();
const SHT_SKIP={grass:1,sticks:1,weeds:1,rubble:1,deadcrop:1,doorh:1,doorv:1,radio:1,reeds:1,riverrock:1,driftwood:1};
const FENCE_SH={fencex:1,fencey:1,qcorner:1,qgate:1,qsign:1,qbreach:1,qopen:1};
// moonlight: brighter around the full moon (every 8th day), dimmer under cloud, gone in a radstorm
function moonPhaseK(){return .675+.325*Math.cos(((G.day||1)%8)/8*Math.PI*2);}
function moonLight(){if(!G||G.time===undefined)return .7;const k=moonPhaseK()*(1-.5*WX.cloud);return WX.kind==='rad'?k*.4:k;}
function sunState(){if(!G||G.time===undefined||SETTINGS.shadows===false)return null;const h=hour(),s=Math.sin(Math.PI*(h-6)/12);
  if(s<=.03){const t=((h+6)%24)/12,ms=Math.sin(Math.PI*t);if(t>1||ms<.12)return null;const el=(15+45*ms)*Math.PI/180,ph=Math.PI-Math.PI*t;
    return{dx:Math.cos(ph),dy:Math.sin(ph)*.5,len:Math.min(2.2,1.1/Math.tan(el)),a:.5*moonLight()*Math.min(1,ms*3)};}
  const elev=(5+60*s)*Math.PI/180,len=Math.min(2.6,1.25/Math.tan(elev)),phi=Math.PI-Math.PI*(h-6)/12;
  let a=.72*Math.min(1,s*4)*(1-.35*WX.cloud);if(WX.kind==='rad')a*=.4;if(WX.dust>.5)a*=.8;
  return{dx:Math.cos(phi),dy:Math.sin(phi)*.5,len,a};}
function silhouette(img){let c=SILC.get(img);if(c)return c;c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);SILC.set(img,c);return c;}
function hull(pts){pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
  for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
  for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
  lo.pop();up.pop();return lo.concat(up);}
// SHO: [object,sx,sy] to cast, SHW: wall tiles, toS: world to screen, ps: player screen pos
function drawShadows(SHO,SHW,toS,psx,psy,enemies_,dead_){const S=sunState();if(!S)return;
  const cw=cv.width,ch=cv.height;if(!SHC||SHC.width!==cw||SHC.height!==ch){SHC=document.createElement('canvas');SHC.width=cw;SHC.height=ch;SHG=SHC.getContext('2d');}
  SHG.setTransform(1,0,0,1,0,0);SHG.clearRect(0,0,cw,ch);SHG.setTransform(ctx.getTransform());SHG.imageSmoothingEnabled=false;SHG.fillStyle='#000';
  const c=-S.len*S.dx,d=-S.len*S.dy;
  // buildings: each wall tile's footprint swept along the shadow
  const wh=32;SHG.beginPath();
  for(const w of SHW){const x=w.x*16,y=w.y*16,P4=[toS(x,y),toS(x+16,y),toS(x+16,y+16),toS(x,y+16)],ox=-c*wh,oy=-d*wh,pts=[];
    for(const p of P4){pts.push([p[0],p[1]]);pts.push([p[0]+ox,p[1]+oy]);}
    const hl=hull(pts);SHG.moveTo(hl[0][0],hl[0][1]);for(let i=1;i<hl.length;i++)SHG.lineTo(hl[i][0],hl[i][1]);SHG.closePath();}
  SHG.fill();
  // perimeter fences & gate posts: exact ground-anchored 3D extruded shadows matching taller z heights
  const fenceSeg=(x0,y0,x1,y1,fh,solid)=>{
    const ox=-c*fh,oy=-d*fh;
    if(solid){
      SHG.beginPath();SHG.moveTo(x0,y0);SHG.lineTo(x1,y1);SHG.lineTo(x1+ox,y1+oy);SHG.lineTo(x0+ox,y0+oy);SHG.closePath();SHG.fill();return;
    }
    SHG.strokeStyle='#000';SHG.lineCap='butt';
    // vertical support posts
    SHG.lineWidth=1.55;SHG.beginPath();
    for(const t of[0,.5,1]){const px=x0+(x1-x0)*t,py=y0+(y1-y0)*t;SHG.moveTo(px,py);SHG.lineTo(px+ox,py+oy);}
    SHG.stroke();
    // top rail + barbed-wire strands
    const oxR=-c*(fh*.82),oyR=-d*(fh*.82);
    SHG.lineWidth=1.2;SHG.beginPath();SHG.moveTo(x0+oxR,y0+oyR);SHG.lineTo(x1+oxR,y1+oyR);SHG.stroke();
    SHG.lineWidth=.65;SHG.beginPath();
    for(const f of[.91,1]){const ux=-c*fh*f,uy=-d*fh*f;SHG.moveTo(x0+ux,y0+uy);SHG.lineTo(x1+ux,y1+uy);}
    SHG.stroke();
    // light diagonal chain-link mesh shadow lines
    SHG.lineWidth=.5;SHG.beginPath();
    for(let i=0;i<4;i++){const t0=i/4,t1=(i+1)/4;
      SHG.moveTo(x0+(x1-x0)*t0,y0+(y1-y0)*t0);SHG.lineTo(x0+(x1-x0)*t1+oxR,y0+(y1-y0)*t1+oyR);
      SHG.moveTo(x0+(x1-x0)*t0+oxR,y0+(y1-y0)*t0+oyR);SHG.lineTo(x0+(x1-x0)*t1,y0+(y1-y0)*t1);}
    SHG.stroke();
  };
  for(const[o,sx,sy]of SHO){
    if(!FENCE_SH[o.t])continue;
    if(o.t==='fencex'||o.t==='fencey'){
      const ax=o.t==='fencex',fm=o.fm|0,fh=(fm===3||fm===4)?23:12.5;
      fenceSeg(ax?sx-8:sx+8,sy-3.5,ax?sx+8:sx-8,sy+4.5,fh,fm!==2&&fm!==3);
    }else if(o.t==='qcorner'){
      const dirs=[[[8,4],[-8,4]],[[-8,-4],[-8,4]],[[-8,-4],[8,-4]],[[8,4],[8,-4]]][(o.qc|0)&3],solid=(o.fm||3)===4,fh=23.5;
      for(const[dx,dy]of dirs)fenceSeg(sx,sy+1,sx+dx,sy+1+dy,fh,solid);
      SHG.strokeStyle='#000';SHG.lineWidth=2.6;SHG.beginPath();SHG.moveTo(sx,sy+1);SHG.lineTo(sx-c*fh,sy+1-d*fh);SHG.stroke();
    }else if(o.t==='qgate'){
      const fh=30,ox=-c*fh,oy=-d*fh;
      SHG.strokeStyle='#000';SHG.lineCap='butt';SHG.lineWidth=3.6;
      SHG.beginPath();SHG.moveTo(sx,sy+2);SHG.lineTo(sx+ox,sy+2+oy);SHG.stroke();
      SHG.beginPath();SHG.ellipse(sx+ox,sy+2+oy,3.2,1.6,0,0,7);SHG.fill();
    }else if(o.t==='qbreach'){
      const ax=!!o.qbX,x0=ax?sx-8:sx+8,y0=sy-3.5,x1=ax?sx+8:sx-8,y1=sy+4.5;
      fenceSeg(x0,y0,x0+(x1-x0)*.3,y0+(y1-y0)*.3,21.5,false);
      fenceSeg(x0+(x1-x0)*.7,y0+(y1-y0)*.7,x1,y1,21.5,false);
    }else if(o.t==='qopen'){
      const ax=!!o.qbX,x0=ax?sx-8:sx+8,y0=sy-3.5,x1=ax?sx+8:sx-8,y1=sy+4.5;
      fenceSeg(x0,y0,x0+(x1-x0)*.25,y0+(y1-y0)*.25,22,false);
      fenceSeg(x0+(x1-x0)*.75,y0+(y1-y0)*.75,x1,y1,22,false);
    }else if(o.t==='qsign'){
      const sk=o.qorient==='v'?-0.5:0.5,by=sy+4,ph=27.5,z0=12.1,z1=30.9;
      SHG.strokeStyle='#000';SHG.lineCap='butt';SHG.lineWidth=2.0;SHG.beginPath();
      for(const px of[-11.5,11.5]){const gx=sx+px,gy=by+px*sk;SHG.moveTo(gx,gy);SHG.lineTo(gx-c*ph,gy-d*ph);}
      SHG.stroke();
      const b1x=sx-18,b1y=by-18*sk,b2x=sx+18,b2y=by+18*sk;
      SHG.beginPath();
      SHG.moveTo(b1x-c*z0,b1y-d*z0);SHG.lineTo(b2x-c*z0,b2y-d*z0);
      SHG.lineTo(b2x-c*z1,b2y-d*z1);SHG.lineTo(b1x-c*z1,b1y-d*z1);
      SHG.closePath();SHG.fill();
    }
  }
  // standing objects: re-run the real sprite drawing with drawImage redirected into silhouettes
  const od=ctx.drawImage,nf=ctx.fillRect,nf2=ctx.fill,ns=ctx.stroke,nsr=ctx.strokeRect,nt=ctx.fillText,noop=()=>{};
  SHMODE=true;
  ctx.drawImage=function(img,a,b,w,h){if(arguments.length<5||!img||!(img.width>0))return;const fy=CUR_FOOT;SHG.save();SHG.transform(1,0,c,d,0,fy);SHG.drawImage(silhouette(img),a,b-fy,w,h);SHG.restore();};
  ctx.fillRect=noop;ctx.fill=noop;ctx.stroke=noop;ctx.strokeRect=noop;ctx.fillText=noop;
  try{for(const[o,sx,sy]of SHO){if(FENCE_SH[o.t])continue;CUR_FOOT=sy+3;try{drawObjHD(o,sx,sy,1);}catch(e){}}}
  finally{ctx.drawImage=od;ctx.fillRect=nf;ctx.fill=nf2;ctx.stroke=ns;ctx.strokeRect=nsr;ctx.fillText=nt;SHMODE=false;}
  // creatures and the player: a stretched blob along the shadow
  const blob=(x,y,hh,rx)=>{const ox=-c*hh,oy=-d*hh,L=Math.hypot(ox,oy);SHG.beginPath();SHG.ellipse(x+ox*.5,y+oy*.5,Math.max(rx,L*.5+rx*.5),rx*.42,Math.atan2(oy,ox),0,7);SHG.fill();};
  if(!dead_)blob(psx,psy,15,3.6);
  for(const e of enemies_){if(e.burrowed)continue;const[sx,sy]=toS(e.x,e.y);if(sx<-30||sx>W+30||sy<-30||sy>H+40)continue;const z=e.sz||1;
    const hh=({husk:16,glower:16,bloater:16,stalker:15,stag:17,drone:16,mongrel:10,crawler:10,spitter:9,lurker:7,bug:8,rat:6,hare:5})[e.t]||8;
    const rx=({crawler:6.8,bloater:5.8,stag:5.4,mongrel:4.8,lurker:5.0,spitter:4.6,drone:4.6,hare:2.8})[e.t]||4.3;
    blob(sx,sy,hh*z,rx*z);}
  // tint the finished shadow buffer cool slate-indigo by day (or deep midnight navy at night) instead of flat black
  const isNightS=typeof darkness==='function'&&darkness()>.42;
  SHG.save();SHG.setTransform(1,0,0,1,0,0);SHG.globalCompositeOperation='source-in';
  SHG.fillStyle=isNightS?'#080d1c':'#121b30';SHG.fillRect(0,0,cw,ch);SHG.restore();
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=S.a;
  // soft edges: blur the finished layer (about one logical pixel), so shadows fade out instead of ending in a hard line
  try{ctx.filter='blur('+(K*.9).toFixed(1)+'px)';}catch(e){}ctx.drawImage(SHC,0,0);ctx.filter='none';ctx.restore();ctx.globalAlpha=1;}
let CUR_FOOT=0;
