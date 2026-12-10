// ================= v10.133 HIGH-RES HAND-INKED POI & LANDMARK ASSETS =================
// 27 bespoke weathered isometric set-pieces matching landmarks.webp & props.webp (#17110c ink
// contours, 2:1 iso geometry, multi-scale grain, organic rust blotches & drips, cached in POISPR).

const POISPR=new Map();
if(typeof RESIZE!=='undefined')RESIZE.push(()=>POISPR.clear());

// Supersampled hand-inked isometric sprite builder with weathering grain, rust drips & outer ink contour
function poiSprite(key,lw,lh,pad,fn,seed,opt){
  opt=opt||{};
  const rk=key+'|'+K;
  let c=POISPR.get(rk);if(c)return c;
  const sc=Math.min(4,Math.max(2,Math.round(K*1.5)));
  const pw=Math.ceil(lw*sc),ph=Math.ceil(lh*sc);
  const raw=document.createElement('canvas');raw.width=pw;raw.height=ph;
  const g=raw.getContext('2d');
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.scale(sc,sc);g.lineJoin='round';g.lineCap='round';
  fn(g,lw,lh);

  // Post-pass 1: subtle tactile surface grain + organic rust/grime mottling clipped to opaque pixels
  try{
    const id=g.getImageData(0,0,pw,ph),d=id.data;
    const rng=mulberry((seed||101)*977+31);
    const grain=opt.grain!==undefined?opt.grain:11;
    // Fine grain inside non-ink pixels
    if(grain>0){
      for(let i=0;i<d.length;i+=4){
        if(d[i+3]<120)continue;
        const lum=(d[i]+d[i+1]+d[i+2])/3;
        if(lum<44)continue; // preserve #17110c ink lines
        const n=(rng()+rng()-1)*grain;
        d[i]=Math.max(0,Math.min(255,d[i]+n));
        d[i+1]=Math.max(0,Math.min(255,d[i+1]+n*0.95));
        d[i+2]=Math.max(0,Math.min(255,d[i+2]+n*0.9));
      }
    }
    // Outer #17110c silhouette ink outline (1-2px dilation on supersampled alpha)
    if(!opt.noOutline){
      const outA=new Uint8Array(pw*ph);
      for(let y=1;y<ph-1;y++){
        const row=y*pw;
        for(let x=1;x<pw-1;x++){
          if(d[(row+x)<<2|3]>90)continue;
          if(d[(row+x-1)<<2|3]>110||d[(row+x+1)<<2|3]>110||d[(row-pw+x)<<2|3]>110||d[(row+pw+x)<<2|3]>110||
             d[(row-pw+x-1)<<2|3]>130||d[(row-pw+x+1)<<2|3]>130||d[(row+pw+x-1)<<2|3]>130||d[(row+pw+x+1)<<2|3]>130){
            outA[row+x]=1;
          }
        }
      }
      for(let p=0;p<outA.length;p++){
        if(!outA[p])continue;
        const i=p<<2;
        d[i]=20;d[i+1]=17;d[i+2]=14;d[i+3]=248;
      }
    }
    g.putImageData(id,0,0);
    // Rust streaks, oil leaks, grime blotches, scorch & bottom dust/moss clipped via source-atop
    const rustN=opt.rust!==undefined?opt.rust:10;
    const oilN=opt.oil||0,scorchN=opt.scorch||0;
    if(rustN>0||oilN>0||scorchN>0){
      g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';
      for(let k=0;k<rustN;k++){
        const rx=rng()*pw,ry=rng()*ph,rw=(1.4+rng()*3.2)*sc,rh=(1.0+rng()*2.4)*sc;
        g.fillStyle=k%3===0?'rgba(138,66,30,0.36)':k%3===1?'rgba(104,50,24,0.30)':'rgba(46,36,26,0.24)';
        g.beginPath();g.ellipse(rx,ry,rw,rh,rng()*3,0,7);g.fill();
        if(rng()<0.45){
          g.fillStyle='rgba(112,50,22,0.28)';
          g.fillRect(rx-.4*sc,ry,.8*sc,(2.8+rng()*5.5)*sc);
        }
      }
      for(let k=0;k<oilN;k++){
        const ox=pw*(0.2+rng()*0.6),oy=ph*(0.35+rng()*0.45);
        g.fillStyle='rgba(18,16,14,0.36)';
        g.fillRect(ox-.5*sc,oy,1.0*sc,(3.5+rng()*6)*sc);
        g.beginPath();g.ellipse(ox,oy+(4+rng()*4)*sc,(1.5+rng()*2)*sc,(0.8+rng()*1.2)*sc,0,0,7);g.fill();
      }
      for(let k=0;k<scorchN;k++){
        const sx_=pw*(0.25+rng()*0.5),sy_=ph*(0.25+rng()*0.5),sr=(3+rng()*5)*sc;
        const sg=g.createRadialGradient(sx_,sy_,0,sx_,sy_,sr);
        sg.addColorStop(0,'rgba(16,14,12,0.44)');sg.addColorStop(1,'rgba(16,14,12,0)');
        g.fillStyle=sg;g.fillRect(sx_-sr,sy_-sr,sr*2,sr*2);
      }
      // Subtle warm dust / dry moss accumulation along lower contact edge
      const dg=g.createLinearGradient(0,ph*0.76,0,ph);
      dg.addColorStop(0,'rgba(116,102,78,0)');dg.addColorStop(1,'rgba(116,102,78,0.22)');
      g.fillStyle=dg;g.fillRect(0,ph*0.76,pw,ph*0.24);
      g.restore();
    }
  }catch(_){}

  // Downsample crisply to device-resolution canvas
  const dw=Math.max(1,Math.round(lw*K)),dh=Math.max(1,Math.round(lh*K));
  c=document.createElement('canvas');c.width=dw;c.height=dh;
  const cg=c.getContext('2d');cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';
  cg.drawImage(raw,0,0,dw,dh);
  c.lw=lw;c.lh=lh;c.pad=pad;
  POISPR.set(rk,c);
  return c;
}

// 2:1 isometric projection helper
function paIso(cx,cy){return (x,y,z)=>[cx+(x-y),cy+(x+y)*0.5-(z||0)];}

// Isometric box with top, left (+y), right (+x) faces, optional ribs, planks, rivets & crisp #17110c ink edges
function paBox(g,P,x,y,z,dx,dy,dz,cTop,cLeft,cRight,opt){
  opt=opt||{};const hx=dx*0.5,hy=dy*0.5,ow=opt.ow!==undefined?opt.ow:0.65;
  const p000=P(x-hx,y-hy,z),p100=P(x+hx,y-hy,z),p110=P(x+hx,y+hy,z),p010=P(x-hx,y+hy,z);
  const p001=P(x-hx,y-hy,z+dz),p101=P(x+hx,y-hy,z+dz),p111=P(x+hx,y+hy,z+dz),p011=P(x-hx,y+hy,z+dz);
  poly(g,[p010,p110,p111,p011],cLeft);
  poly(g,[p100,p110,p111,p101],cRight);
  poly(g,[p001,p101,p111,p011],cTop);
  if(opt.ribs){
    g.lineWidth=0.4;
    for(let i=1;i<opt.ribs;i++){
      const u=i/opt.ribs,a=P(x-hx+dx*u,y+hy,z+0.2),b=P(x-hx+dx*u,y+hy,z+dz-0.2);
      g.strokeStyle='rgba(20,14,10,0.42)';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
      g.strokeStyle='rgba(255,240,215,0.16)';g.beginPath();g.moveTo(a[0]+0.5,a[1]);g.lineTo(b[0]+0.5,b[1]);g.stroke();
    }
  }
  if(opt.ribsR){
    g.lineWidth=0.4;
    for(let i=1;i<opt.ribsR;i++){
      const u=i/opt.ribsR,a=P(x+hx,y-hy+dy*u,z+0.2),b=P(x+hx,y-hy+dy*u,z+dz-0.2);
      g.strokeStyle='rgba(20,14,10,0.45)';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
    }
  }
  if(opt.planks){
    g.lineWidth=0.35;g.strokeStyle='rgba(20,14,10,0.42)';
    for(let i=1;i<opt.planks;i++){
      const zz=z+dz*i/opt.planks;
      const a=P(x-hx,y+hy,zz),b=P(x+hx,y+hy,zz),c_=P(x+hx,y-hy,zz);
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c_[0],c_[1]);g.stroke();
    }
  }
  if(opt.rivets){
    for(const u of[0.14,0.5,0.86])for(const v of[0.2,0.8]){
      const rp=P(x-hx+dx*u,y+hy,z+dz*v);
      g.fillStyle='rgba(24,18,14,0.65)';g.fillRect(rp[0]-0.45,rp[1]-0.45,0.9,0.9);
    }
  }
  // Soft top-front bevel catchlight
  g.strokeStyle='rgba(255,244,224,0.28)';g.lineWidth=0.45;
  g.beginPath();g.moveTo(p011[0],p011[1]);g.lineTo(p111[0],p111[1]);g.lineTo(p101[0],p101[1]);g.stroke();
  if(ow>0){
    g.strokeStyle=OL;g.lineWidth=ow;
    g.beginPath();
    g.moveTo(p001[0],p001[1]);g.lineTo(p101[0],p101[1]);g.lineTo(p111[0],p111[1]);g.lineTo(p011[0],p011[1]);g.closePath();
    g.moveTo(p010[0],p010[1]);g.lineTo(p110[0],p110[1]);g.lineTo(p100[0],p100[1]);
    g.moveTo(p010[0],p010[1]);g.lineTo(p011[0],p011[1]);
    g.moveTo(p110[0],p110[1]);g.lineTo(p111[0],p111[1]);
    g.moveTo(p100[0],p100[1]);g.lineTo(p101[0],p101[1]);
    g.stroke();
  }
  return{p000,p100,p110,p010,p001,p101,p111,p011};
}

// Isometric vertical cylinder with smooth curved shading & elliptical top cap
function paCyl(g,P,x,y,z,rad,h,cLit,cMid,cShd,ow){
  ow=ow!==undefined?ow:0.65;
  const rx=rad*1.32,ry=rad*0.68,[bx,by]=P(x,y,z),[tx,ty]=P(x,y,z+h);
  const gr=g.createLinearGradient(bx-rx,0,bx+rx,0);
  gr.addColorStop(0,cMid);gr.addColorStop(0.28,cLit);gr.addColorStop(0.68,cMid);gr.addColorStop(1,cShd);
  g.fillStyle=gr;
  g.beginPath();
  g.moveTo(tx-rx,ty);g.lineTo(bx-rx,by);
  g.ellipse(bx,by,rx,ry,0,Math.PI,0,true);
  g.lineTo(tx+rx,ty);g.closePath();g.fill();
  g.strokeStyle=OL;g.lineWidth=ow;g.stroke();
  ell(g,tx,ty,rx,ry,cLit,OL,ow);
  // Inner rim highlight
  g.strokeStyle='rgba(255,244,224,0.28)';g.lineWidth=0.45;
  g.beginPath();g.ellipse(tx,ty,rx*0.86,ry*0.84,0,Math.PI*0.95,Math.PI*1.95);g.stroke();
}

// Isometric pitched gable roof over rectangle (x,y,z) with peak height peakH
function paRoof(g,P,x,y,z,dx,dy,peakH,alongX,cLit,cShd,cGable,ribs){
  const hx=dx*0.5,hy=dy*0.5;
  const c00=P(x-hx,y-hy,z),c10=P(x+hx,y-hy,z),c11=P(x+hx,y+hy,z),c01=P(x-hx,y+hy,z);
  if(alongX){
    const r0=P(x-hx,y,z+peakH),r1=P(x+hx,y,z+peakH);
    poly(g,[c00,c10,r1,r0],cShd,OL,0.65);
    poly(g,[c01,c11,r1,r0],cLit,OL,0.65);
    poly(g,[c10,c11,r1],cGable,OL,0.65);
    if(ribs){
      g.strokeStyle='rgba(20,14,10,0.36)';g.lineWidth=0.35;
      for(let i=1;i<ribs;i++){
        const u=i/ribs,a=P(x-hx+dx*u,y+hy,z),b=P(x-hx+dx*u,y,z+peakH);
        g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
      }
    }
    mLine(g,r0,r1,1.1,'#3e3228','rgba(255,240,210,0.35)');
  }else{
    const r0=P(x,y-hy,z+peakH),r1=P(x,y+hy,z+peakH);
    poly(g,[c00,c01,r1,r0],cLit,OL,0.65);
    poly(g,[c10,c11,r1,r0],cShd,OL,0.65);
    poly(g,[c01,c11,r1],cGable,OL,0.65);
    if(ribs){
      g.strokeStyle='rgba(20,14,10,0.36)';g.lineWidth=0.35;
      for(let i=1;i<ribs;i++){
        const u=i/ribs,a=P(x+hx,y-hy+dy*u,z),b=P(x,y-hy+dy*u,z+peakH);
        g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
      }
    }
    mLine(g,r0,r1,1.1,'#3e3228','rgba(255,240,210,0.35)');
  }
}

// Shaded isometric window quad on left (+y) or right (+x) face
function paWin(g,P,face,pos,z0,w_,h_,col,board){
  let pts;
  if(face==='L')pts=[P(pos[0]-w_*.5,pos[1],z0),P(pos[0]+w_*.5,pos[1],z0),P(pos[0]+w_*.5,pos[1],z0+h_),P(pos[0]-w_*.5,pos[1],z0+h_)];
  else pts=[P(pos[0],pos[1]-w_*.5,z0),P(pos[0],pos[1]+w_*.5,z0),P(pos[0],pos[1]+w_*.5,z0+h_),P(pos[0],pos[1]-w_*.5,z0+h_)];
  poly(g,pts,col||'#1e262a',OL,0.55);
  // Subtle glass highlight streak
  g.strokeStyle='rgba(190,220,230,0.32)';g.lineWidth=0.45;
  g.beginPath();g.moveTo(pts[3][0]+(pts[2][0]-pts[3][0])*.2,pts[3][1]+(pts[2][1]-pts[3][1])*.2+1);
  g.lineTo(pts[0][0]+(pts[1][0]-pts[0][0])*.6,pts[0][1]+(pts[1][1]-pts[0][1])*.6-1);g.stroke();
  if(board){
    const m1=[(pts[0][0]+pts[3][0])*.5,(pts[0][1]+pts[3][1])*.5],m2=[(pts[1][0]+pts[2][0])*.5,(pts[1][1]+pts[2][1])*.5];
    mLine(g,[m1[0],m1[1]-1],[m2[0],m2[1]+1],1.1,'#7e5c3a');
  }
}

// Horizontal tank body along X axis (used for propane tank & railway tankcar)
function paHorizTank(g,P,cx,cy,z,len,rad,cLit,cMid,cShd,bands){
  const N=14,hx=len*0.5;
  // Back cap ellipse
  const bk=P(cx-hx,cy,z),ft=P(cx+hx,cy,z);
  ell(g,bk[0],bk[1],rad*0.75,rad*0.95,cShd,OL,0.65);
  // Horizontal shaded strip strips from top to bottom
  for(let i=0;i<N;i++){
    const a0=-Math.PI/2+(i/N)*Math.PI,a1=-Math.PI/2+((i+1)/N)*Math.PI;
    const y0=Math.sin(a0)*rad,z0=Math.cos(a0)*rad,y1=Math.sin(a1)*rad,z1=Math.cos(a1)*rad;
    const t=i/N;
    const col=t<0.35?cLit:t<0.7?cMid:cShd;
    const q0=P(cx-hx,cy+y0*0.65,z+z0),q1=P(cx+hx,cy+y0*0.65,z+z0),q2=P(cx+hx,cy+y1*0.65,z+z1),q3=P(cx-hx,cy+y1*0.65,z+z1);
    poly(g,[q0,q1,q2,q3],col);
  }
  // Top and bottom outline strokes
  const t0=P(cx-hx,cy,z+rad),t1=P(cx+hx,cy,z+rad),b0=P(cx-hx,cy,z-rad),b1=P(cx+hx,cy,z-rad);
  g.strokeStyle=OL;g.lineWidth=0.7;
  g.beginPath();g.moveTo(t0[0],t0[1]);g.lineTo(t1[0],t1[1]);g.moveTo(b0[0],b0[1]);g.lineTo(b1[0],b1[1]);g.stroke();
  // Specular highlight along upper side
  const h0=P(cx-hx+1.5,cy-rad*0.2,z+rad*0.62),h1=P(cx+hx-1.5,cy-rad*0.2,z+rad*0.62);
  g.strokeStyle='rgba(255,248,232,0.28)';g.lineWidth=1.0;g.beginPath();g.moveTo(h0[0],h0[1]);g.lineTo(h1[0],h1[1]);g.stroke();
  // Riveted tank bands
  if(bands){
    g.strokeStyle='rgba(24,18,14,0.55)';g.lineWidth=0.6;
    for(let k=1;k<bands;k++){
      const xx=cx-hx+len*k/bands;
      g.beginPath();
      for(let s=0;s<=10;s++){
        const a=-Math.PI/2+(s/10)*Math.PI,pt=P(xx,cy+Math.sin(a)*rad*0.66,z+Math.cos(a)*rad);
        if(!s)g.moveTo(pt[0],pt[1]);else g.lineTo(pt[0],pt[1]);
      }
      g.stroke();
    }
  }
  // Front rounded end-cap
  ell(g,ft[0],ft[1],rad*0.75,rad*0.95,cMid,OL,0.7);
  ell(g,ft[0]-rad*0.18,ft[1]-rad*0.2,rad*0.32,rad*0.42,cLit);
}

// Micro-detail helpers: hazard stripes, analog pressure/voltage gauges, sagging cables & bolted flanges
function paHazard(g,P,face,x,y,z,w_,h_,stripes){
  const n=stripes||4,hw=w_*0.5;
  const pt=(u,v)=>face==='L'?P(x-hw+w_*u,y,z+h_*v):P(x,y-hw+w_*u,z+h_*v);
  poly(g,[pt(0,0),pt(1,0),pt(1,1),pt(0,1)],'#c49a2e',OL,0.45);
  for(let i=0;i<n;i++){
    const u0=i/n,u1=Math.min(1,(i+0.5)/n),u2=Math.min(1,(i+0.78)/n),u3=Math.min(1,(i+0.28)/n);
    poly(g,[pt(u0,0),pt(u1,0),pt(u2,1),pt(u3,1)],'#1c1916');
  }
}
function paGauge(g,P,x,y,z,rad){
  const p=P(x,y,z),r=rad||1.35;
  ell(g,p[0],p[1],r+0.35,r+0.35,'#4a443c','#14110e',0.45);
  ell(g,p[0],p[1],r,r,'#dcd4be');
  g.strokeStyle='#b83226';g.lineWidth=0.45;
  g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+r*0.65,p[1]-r*0.55);g.stroke();
}
function paWire(g,P,a,b,sag,col){
  const p0=P(a[0],a[1],a[2]),p1=P(b[0],b[1],b[2]);
  const mx=(p0[0]+p1[0])*0.5,my=(p0[1]+p1[1])*0.5+(sag||3.2);
  g.strokeStyle='#14110e';g.lineWidth=1.35;g.beginPath();g.moveTo(p0[0],p0[1]);g.quadraticCurveTo(mx,my,p1[0],p1[1]);g.stroke();
  g.strokeStyle=col||'#4a4844';g.lineWidth=0.65;g.stroke();
}

// =========================================================================
// 27 BESPOKE HAND-INKED POI & LANDMARK ASSET DEFINITIONS
// =========================================================================
const POI_ART={
  // 1. ROADSIDE MOTEL NEON PYLON SIGN
  motel_sign:(v)=>poiSprite('msgn',54,94,8,g=>{
    const P=paIso(27,84);
    ell(g,27,85,15,4.2,'rgba(0,0,0,0.32)');
    // Concrete plinth + twin rusted I-beam poles
    paBox(g,P,0,0,0,10,5,3.2,'#969084','#7a746a','#5c564e');
    mLine(g,P(-3.2,0,3),P(-3.2,0,70),2.2,'#625850','#8c8276');
    mLine(g,P(3.2,0,3),P(3.2,0,70),2.2,'#524a44','#7c7268');
    // Cross-braces
    for(const z of[18,34])mLine(g,P(-3.2,0,z),P(3.2,0,z),1.1,'#544840');
    // Lower VACANCY / NO VACANCY red box
    paBox(g,P,0,0,38,16,3.2,9,'#6c3028','#8a3c30','#4c221c',{rivets:1});
    // Main retro teal & cream steel marquee signboard
    paBox(g,P,0,0,50,24,4,18,'#4f7e78','#3e6a66','#2c4c48',{rivets:1});
    // Cream inner marquee panel on front (+y) face
    const q=[P(-10.5,2.1,52),P(10.5,2.1,52),P(10.5,2.1,66),P(-10.5,2.1,66)];
    poly(g,q,'#cfc4a8',OL,0.55);
    // Retro red neon arrow accent across top
    const a0=P(-13,2.2,69),a1=P(13,2.2,69);
    mLine(g,a0,a1,1.6,'#b83c2c','#e86a4c');
    // Bold faded "MOTEL" bars painted in iso slant
    const mx=(q[0][0]+q[2][0])*0.5,my=(q[0][1]+q[2][1])*0.5;
    g.save();g.translate(mx,my);g.transform(1,0.5,0,1,0,0);
    g.fillStyle='#a83024';g.font='bold 7.2px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText('MOTEL',0,-0.5);
    g.fillStyle='#e8c488';g.font='bold 4.4px sans-serif';
    g.fillText('VACANCY',0,15.5);
    g.restore();
    // Broken star finial on top
    const st=P(0,0,73);
    ell(g,st[0],st[1],2.4,2.4,'#d49c42',OL,0.6);
  },201,{rust:12}),

  // 2. MOTEL ICE & SODA MACHINE
  ice_machine:(v)=>poiSprite('icem',30,38,5,g=>{
    const P=paIso(15,31);
    ell(g,15,32,10,3.2,'rgba(0,0,0,0.3)');
    paBox(g,P,0,0,0,11,8,19,'#c2c0b4','#a8aba2','#7e827c',{rivets:1});
    // Retro teal top header band ("ICE")
    const hb=[P(-5.3,4.05,13.5),P(5.3,4.05,13.5),P(5.3,4.05,18.4),P(-5.3,4.05,18.4)];
    poly(g,hb,'#3c7672',OL,0.45);
    // Chrome ice chute recess
    const ch=[P(-3.6,4.05,3.8),P(3.6,4.05,3.8),P(3.6,4.05,11.6),P(-3.6,4.05,11.6)];
    poly(g,ch,'#222628',OL,0.5);
    const flap=[P(-3.0,4.05,7.2),P(3.0,4.05,7.2),P(3.0,4.05,10.8),P(-3.0,4.05,10.8)];
    poly(g,flap,'#8e9498',OL,0.4);
    // Vent louvers on right side
    for(let z=2;z<=6;z+=1.3)mLine(g,P(5.6,-2.5,z),P(5.6,2.5,z),0.45,'#34383a');
  },202,{rust:9}),

  // 3. MOTEL DIVING BOARD & POOL LADDER
  diveboard:(v)=>poiSprite('dive',42,32,6,g=>{
    const P=paIso(20,24);
    ell(g,20,25,13,3.6,'rgba(0,0,0,0.24)');
    // Concrete mounting base
    paBox(g,P,-5,0,0,6,6,2.2,'#9c968a','#7e786e','#605a52');
    // Curved chrome fulcrum stand
    mLine(g,P(-4,0,2.2),P(0,0,5.2),1.4,'#8a9296','#c4ccd0');
    mLine(g,P(-6,0,2.2),P(-6,0,5.2),1.2,'#7a8286');
    // Long fiberglass diving board jutting out (+x)
    paBox(g,P,2,0,5.0,16,3.8,0.9,'#c8d4d2','#9aa8a6','#6e7a78');
    // Anti-slip grip strip on end
    const gr=[P(5.5,-1.5,6.0),P(9.5,-1.5,6.0),P(9.5,1.5,6.0),P(5.5,1.5,6.0)];
    poly(g,gr,'#4a5a5c');
    // Chrome pool ladder beside it
    for(const y of[-5,-2]){
      mLine(g,P(-7,y,0),P(-7,y,7),0.9,'#9ca4a8','#dce4e8');
      mLine(g,P(-7,y,7),P(-4,y,7),0.9,'#9ca4a8');
      mLine(g,P(-4,y,7),P(-4,y,-2),0.9,'#7e868a');
    }
    mLine(g,P(-4,-5,2),P(-4,-2,2),0.7,'#889094');
  },203,{rust:8}),

  // 4. CHURCH BELL-TOWER STEEPLE
  steeple:(v)=>poiSprite('stpl',56,114,9,g=>{
    const P=paIso(28,103);
    ell(g,28,104,19,5.5,'rgba(0,0,0,0.34)');
    // Whitewashed weathered clapboard lower tower base
    paBox(g,P,0,0,0,16,16,28,'#b6ae9c','#9e9582','#7a7262',{planks:8});
    // Arched gothic louver window on left & right faces
    paWin(g,P,'L',[0,8.1],10,5.2,11,'#241e18',false);
    paWin(g,P,'R',[8.1,0],10,5.2,11,'#1c1712',false);
    // Cornice ledge
    paBox(g,P,0,0,28,18,18,2.2,'#8e8474','#746a5c','#585044');
    // Open timber belfry stage with 4 corner posts & hanging bronze bell
    const bx=5.8;
    // Back posts
    mLine(g,P(-bx,-bx,30),P(-bx,-bx,49),2.0,'#746a5a');
    mLine(g,P(bx,-bx,30),P(bx,-bx,49),2.0,'#645a4c');
    // Hanging tarnished bronze bell in center
    const bellTop=P(0,0,46),bellBot=P(0,0,36);
    mLine(g,P(-bx,0,46),P(bx,0,46),1.6,'#4e3a28');
    poly(g,[[bellTop[0]-2.2,bellTop[1]],[bellTop[0]+2.2,bellTop[1]],[bellBot[0]+4.8,bellBot[1]],[bellBot[0]-4.8,bellBot[1]]],'#6d7a5e',OL,0.65);
    ell(g,bellBot[0],bellBot[1]+0.4,4.8,1.8,'#424c38',OL,0.55);
    ell(g,bellBot[0],bellBot[1]+1.5,1.2,1.2,'#26201a');
    // Front belfry posts & balustrade
    mLine(g,P(-bx,bx,30),P(-bx,bx,49),2.0,'#9c9282','#c2b8a4');
    mLine(g,P(bx,bx,30),P(bx,bx,49),2.0,'#807668');
    paBox(g,P,0,0,30,13.2,13.2,5.5,'#948a7a','#887e6e','#686054',{ribs:4});
    // Steep octagonal/pyramidal weathered shingle spire
    const s0=P(-8,-8,49),s1=P(8,-8,49),s2=P(8,8,49),s3=P(-8,8,49),tip=P(0,0,86);
    poly(g,[s3,s2,tip],'#6e5642',OL,0.7);
    poly(g,[s1,s2,tip],'#4e3c2e',OL,0.7);
    // Shingle courses on spire
    g.strokeStyle='rgba(20,14,10,0.34)';g.lineWidth=0.4;
    for(let k=1;k<7;k++){
      const u=k/7;
      const a=[s3[0]+(tip[0]-s3[0])*u,s3[1]+(tip[1]-s3[1])*u];
      const b=[s2[0]+(tip[0]-s2[0])*u,s2[1]+(tip[1]-s2[1])*u];
      const c_=[s1[0]+(tip[0]-s1[0])*u,s1[1]+(tip[1]-s1[1])*u];
      g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c_[0],c_[1]);g.stroke();
    }
    // Wrought-iron cross at pinnacle (slightly bent by a century of wind)
    mLine(g,tip,[tip[0]+0.8,tip[1]-12],1.3,'#383430','#645e58');
    mLine(g,[tip[0]-3.6,tip[1]-8.4],[tip[0]+5.0,tip[1]-7.6],1.2,'#383430');
  },204,{rust:12}),

  // 5. CARVED CHURCH ALTAR & PULPIT
  altar:(v)=>poiSprite('altr',46,36,6,g=>{
    const P=paIso(23,28);
    ell(g,23,29,18,5,'rgba(0,0,0,0.3)');
    // Two-step stone dais
    paBox(g,P,0,0,0,22,10,2.2,'#9c9484','#80786a','#605a4e');
    // Carved dark oak altar table
    paBox(g,P,0,0,2.2,17,7.5,8.5,'#7a5a3a','#5e4228','#422e1c',{ribs:5});
    // Tattered burgundy runner cloth draped over front center
    const cl=[P(-3.8,-3.8,10.8),P(3.8,-3.8,10.8),P(3.8,3.9,10.8),P(-3.8,3.9,10.8)];
    poly(g,cl,'#7c2c28',OL,0.45);
    const dr=[P(-3.8,3.9,10.8),P(3.8,3.9,10.8),P(3.4,3.9,4.2),P(0.6,3.9,5.4),P(-3.2,3.9,3.6)];
    poly(g,dr,'#66221e',OL,0.45);
    // Gold cross trim on cloth
    const cr=P(0,3.95,7.6);g.fillStyle='#c8a048';g.fillRect(cr[0]-0.5,cr[1]-2.2,1,4.4);g.fillRect(cr[0]-1.8,cr[1]-0.8,3.6,0.9);
    // Brass candlesticks & old scripture lectern
    for(const sx of[-6,6]){
      mLine(g,P(sx,0,10.8),P(sx,0,15.2),1.1,'#b89242');
      mLine(g,P(sx,0,15.2),P(sx,0,17.2),0.8,'#dfd4b4');
    }
    paBox(g,P,0,-0.5,10.8,4.2,3.2,2.4,'#8c6844','#684c30','#4c3622');
  },205,{rust:6}),

  // 6. WOODEN CHURCH PEW
  pew:(v)=>poiSprite('pew',38,26,5,g=>{
    const P=paIso(19,20);
    ell(g,19,21,15,4,'rgba(0,0,0,0.26)');
    // Carved side ends
    paBox(g,P,-8.5,0,0,1.6,5.2,9.2,'#7c5c3c','#60442a','#46301c');
    paBox(g,P,8.5,0,0,1.6,5.2,9.2,'#7c5c3c','#60442a','#46301c');
    // Bench seat & slanted backrest
    paBox(g,P,0,0.6,3.8,17.2,4.0,1.1,'#8c6844','#6c4e32','#4e3622');
    paBox(g,P,0,-1.8,4.6,17.2,1.2,5.6,'#805e3c','#66482c','#48321e',{planks:2});
  },206,{rust:5}),

  // 7. CHURCHYARD GRAVESTONES (3 variants: arched slab, weathered cross, broken obelisk)
  gravestone:(v)=>poiSprite('grv'+(v%3),26,32,5,g=>{
    const P=paIso(13,26),k=v%3;
    ell(g,13,27,9,2.8,'rgba(0,0,0,0.28)');
    // Sunken earth mound
    ell(g,15,26,7.5,2.4,'#605240');
    if(k===0){
      // Leaning arched granite headstone
      paBox(g,P,-1,0,0,7.5,3.2,2,'#88847a','#6e6a62','#54504a');
      paBox(g,P,-1,0,2,5.8,2.2,10,'#9e9a90','#827e76','#625e58');
      const top=P(-1,0,12);ell(g,top[0],top[1],3.4,2.2,'#9e9a90',OL,0.6);
      // Carved inscription lines
      for(let z=5.5;z<=9.5;z+=1.4)mLine(g,P(-2.8,1.2,z),P(0.8,1.2,z),0.45,'#4a4640');
    }else if(k===1){
      // Weathered stone & iron churchyard cross
      paBox(g,P,0,0,0,6.5,5.5,2.4,'#8a847a','#706a62','#544e48');
      paBox(g,P,0,0,2.4,2.2,2.2,15,'#969086','#7a746c','#5c5850');
      paBox(g,P,0,0,11.2,8.4,2.0,2.2,'#969086','#7a746c','#5c5850');
    }else{
      // Cracked stone obelisk
      paBox(g,P,0,0,0,7.2,7.2,3,'#88847a','#6e6a62','#524e48');
      const a0=P(-2.4,-2.4,3),a1=P(2.4,-2.4,3),a2=P(2.4,2.4,3),a3=P(-2.4,2.4,3);
      const b1=P(1.4,-1.4,15),b2=P(1.4,1.4,15),b3=P(-1.4,1.4,15),tip=P(0,0,18.5);
      poly(g,[a3,a2,b2,b3],'#8c887e',OL,0.6);
      poly(g,[a1,a2,b2,b1],'#68645c',OL,0.6);
      poly(g,[b3,b2,tip],'#9e9a90',OL,0.55);
      poly(g,[b1,b2,tip],'#78746c',OL,0.55);
    }
  },207+(v%3),{rust:6}),

  // 8. MOBILE HOME TRAILER A (3x2 turquoise-stripe vintage aluminum single-wide)
  trailer_a:(v)=>poiSprite('trla',94,68,11,g=>{
    const P=paIso(47,52);
    ell(g,47,54,41,12,'rgba(0,0,0,0.34)');
    // Steel chassis frame + twin tires + cinderblock jacks + hitch tongue
    paBox(g,P,0,0,2.6,36,15,1.8,'#3a3836','#2c2a28','#201e1c');
    for(const tx of[-10,-5]){
      const wp=P(tx,7.4,2.2);ell(g,wp[0],wp[1],3.4,3.4,'#22201e',OL,0.7);ell(g,wp[0],wp[1],1.4,1.4,'#7a746c');
    }
    // Hitch A-frame tongue at front-right (+x)
    mLine(g,P(18,-4,3.2),P(24,0,2.8),1.4,'#4e4a44');
    mLine(g,P(18,4,3.2),P(24,0,2.8),1.4,'#4e4a44');
    mLine(g,P(22.5,0,2.8),P(22.5,0,0),1.0,'#5c5650');
    // Main aluminum single-wide body
    paBox(g,P,0,0,4.2,37,16,15.5,'#bdb8aa','#a6a294','#7c786e',{ribs:14,ribsR:5});
    // Faded turquoise midsection racing stripe along both visible walls
    const stL=[P(-18.5,8.05,8.2),P(18.5,8.05,8.2),P(18.5,8.05,12.2),P(-18.5,8.05,12.2)];
    const stR=[P(18.55,-8,8.2),P(18.55,8,8.2),P(18.55,8,12.2),P(18.55,-8,12.2)];
    poly(g,stL,'#4c827c',OL,0.4);poly(g,stR,'#38625e',OL,0.4);
    // Entry door + rusted metal steps on front (+y) wall
    paWin(g,P,'L',[-6,8.1],5.2,4.6,12.2,'#6e665c',false);
    paBox(g,P,-6,10.2,0,5.2,3.4,3.6,'#7a746c','#5e5852','#46423e');
    // Windows with torn aluminum awning
    paWin(g,P,'L',[7,8.1],10.5,8.5,5.2,'#202a2e',true);
    paWin(g,P,'L',[-13.5,8.1],10.8,5.2,4.8,'#1c2428',false);
    paWin(g,P,'R',[18.55,0],10.5,7.2,5.0,'#1c2428',false);
    // Striped corrugated awning over door & main window
    const aw=[P(-9,8.1,18.2),P(12,8.1,18.2),P(12,12.2,15.8),P(-9,12.2,15.8)];
    poly(g,aw,'#b66844',OL,0.55);
    // Slightly crowned aluminum roof + AC shroud + stove flue
    paBox(g,P,0,0,19.7,37.8,16.6,1.4,'#b0aa9c','#8c867a','#686258',{ribs:10});
    paBox(g,P,5,-1,21.1,6.5,5.5,3.2,'#c4beb0','#9e988c','#746e66',{ribs:3});
    paCyl(g,P,-11,-2,21.1,1.3,5.2,'#8c8a84','#6a6864','#4a4844');
  },208,{rust:18}),

  // 9. MOBILE HOME TRAILER B (3x2 ochre/brown vintage boxy double-window trailer)
  trailer_b:(v)=>poiSprite('trlb',94,68,11,g=>{
    const P=paIso(47,52);
    ell(g,47,54,41,12,'rgba(0,0,0,0.34)');
    // Cinderblock foundation skirts
    paBox(g,P,0,0,0,35,15.2,3.8,'#6a665e','#58544e','#423e3a',{ribs:10});
    // Weathered cream & ochre body
    paBox(g,P,0,0,3.8,37.5,16.2,16.2,'#c2b698','#aa9e82','#807660',{planks:7});
    // Wide ochre & rust-brown siding band
    const bL=[P(-18.7,8.15,4.2),P(18.7,8.15,4.2),P(18.7,8.15,9.4),P(-18.7,8.15,9.4)];
    const bR=[P(18.8,-8.1,4.2),P(18.8,8.1,4.2),P(18.8,8.1,9.4),P(18.8,-8.1,9.4)];
    poly(g,bL,'#9a6a3c',OL,0.4);poly(g,bR,'#724c2a',OL,0.4);
    // Wooden deck steps + railing
    paBox(g,P,4,10.6,0,8.2,4.4,4.0,'#8c6c4a','#6c5236','#503c26',{planks:2});
    mLine(g,P(0,12.5,4),P(0,12.5,9.5),1.1,'#6e5236');
    mLine(g,P(8,12.5,4),P(8,12.5,9.5),1.1,'#6e5236');
    mLine(g,P(0,12.5,9.2),P(8,12.5,9.2),1.0,'#7e5e3e');
    // Door + windows
    paWin(g,P,'L',[4,8.2],4.4,4.8,12.8,'#544030',false);
    paWin(g,P,'L',[-10,8.2],10.2,9.2,5.6,'#1e262a',false);
    paWin(g,P,'L',[13.5,8.2],10.2,5.2,5.2,'#1e262a',true);
    paWin(g,P,'R',[18.8,0],10.2,8.4,5.4,'#1a2024',true);
    // Shallow pitched rusted metal roof + TV aerial
    paRoof(g,P,0,0,20,38.4,17.2,3.4,true,'#8c725a','#6a5442','#887c68',12);
    mLine(g,P(-12,0,23.2),P(-12,0,34),0.9,'#6c7074');
    mLine(g,P(-15,0,32.5),P(-9,0,32.5),0.7,'#888c90');
    mLine(g,P(-14,0,30.5),P(-10,0,30.5),0.7,'#888c90');
  },209,{rust:18}),

  // 10. BULK PROPANE STORAGE TANK
  propane_tank:(v)=>poiSprite('prop',46,34,6,g=>{
    const P=paIso(23,25);
    ell(g,23,26,18,5,'rgba(0,0,0,0.3)');
    // Concrete saddle legs
    paBox(g,P,-6,0,0,3.2,8,4.2,'#8e887e','#746e66','#58524c');
    paBox(g,P,6,0,0,3.2,8,4.2,'#8e887e','#746e66','#58524c');
    // White-grey cylindrical tank
    paHorizTank(g,P,0,0,8.4,18,5.2,'#cec9bc','#a8a498','#767268',4);
    // Green/rust dome valve cover on top
    paCyl(g,P,0,0,13.2,2.2,2.4,'#607658','#4a5e44','#344430');
    // Red hazard diamond stencil
    const hz=P(2,3.4,8.6);poly(g,[[hz[0],hz[1]-2.4],[hz[0]+2.2,hz[1]],[hz[0],hz[1]+2.4],[hz[0]-2.2,hz[1]]],'#b83a28',OL,0.4);
  },210,{rust:12}),

  // 11. OVERGROWN ARCHED CONSERVATORY GREENHOUSE BAY (2x2)
  gh_arch:(v)=>poiSprite('ghar',76,60,10,g=>{
    const P=paIso(38,46);
    ell(g,38,48,32,9.5,'rgba(0,0,0,0.28)');
    // Low brick stem wall around perimeter
    paBox(g,P,0,0,0,26,20,5.2,'#8e5840','#784834','#5a3626',{planks:3});
    // Rich dark soil bed & lush mutated wasteland foliage inside!
    const bed=[P(-11,-8,5.4),P(11,-8,5.4),P(11,8,5.4),P(-11,8,5.4)];
    poly(g,bed,'#3e3022',OL,0.4);
    const r=mulberry(211);
    for(let k=0;k<22;k++){
      const bx=-9+r()*18,by=-6+r()*12,pt=P(bx,by,6.5+r()*4.5),rad=2.2+r()*2.8;
      ell(g,pt[0],pt[1],rad,rad*0.75,k%4===0?'#5a8244':k%4===1?'#70944c':k%4===2?'#446834':'#8ca65a',OL,0.45);
      if(k%5===0)ell(g,pt[0]+1,pt[1]-1,1.1,1.1,'#d45a38'); // wild tomatoes/berries
    }
    // Curved wrought-iron glass conservatory roof ribs (4 hoops along X)
    const hoop=(xx,fillGlass)=>{
      const pts=[];
      for(let s=0;s<=10;s++){
        const a=Math.PI*(s/10);
        pts.push(P(xx,-10*Math.cos(a),5.2+16.5*Math.sin(a)));
      }
      return pts;
    };
    const xs=[-12.5,-4.2,4.2,12.5];
    const hoops=xs.map(x=>hoop(x));
    // Translucent cracked pale-green glass roof bays (some panels shattered open!)
    for(let b=0;b<3;b++){
      for(let s=0;s<10;s++){
        if((b===1&&s>=3&&s<=6)||(b===2&&s===7))continue; // shattered panes!
        const quad=[hoops[b][s],hoops[b][s+1],hoops[b+1][s+1],hoops[b+1][s]];
        poly(g,quad,s<5?'rgba(148,184,170,0.44)':'rgba(176,210,196,0.52)','rgba(32,44,38,0.45)',0.4);
      }
    }
    // Rusted iron arch ribs & purlins
    for(const hp of hoops){
      g.strokeStyle=OL;g.lineWidth=1.8;g.beginPath();hp.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
      g.strokeStyle='#6a645a';g.lineWidth=0.95;g.stroke();
    }
    for(const s of[0,3,5,7,10]){
      mLine(g,hoops[0][s],hoops[3][s],0.85,'#645e56');
    }
    // Creeping ivy vines climbing up the front arch
    for(let k=0;k<9;k++){
      const vp=hoops[k%3][7+(k%3)];
      ell(g,vp[0]+(k%2?1.2:-1.2),vp[1]+1,2.2,1.5,'#567c3e',OL,0.4);
    }
  },211,{rust:10}),

  // 12. NURSERY POTTING BENCH
  plant_bench:(v)=>poiSprite('plbn',40,30,5,g=>{
    const P=paIso(20,23);
    ell(g,20,24,15,4,'rgba(0,0,0,0.28)');
    for(const[x,y]of[[-7.5,-3],[7.5,-3],[-7.5,3],[7.5,3]])mLine(g,P(x,y,0),P(x,y,8.5),1.4,'#6e5034');
    // Lower slat shelf + top tabletop
    paBox(g,P,0,0,2.5,16,6.4,0.8,'#806040','#62482e','#4a3420');
    paBox(g,P,0,0,8.4,17.5,7.4,1.1,'#9a7652','#76583a','#563e28',{ribs:5});
    // Terracotta clay pots, seedling tray & green watering can
    for(const[px,py,col]of[[-5.5,-1,'#b4603c'],[-3.2,1.2,'#a85432'],[-0.5,-1.2,'#bc6842']]){
      paCyl(g,P,px,py,9.5,1.2,2.4,col,'#8a4226','#602c18',0.45);
      const sp=P(px,py,12.2);ell(g,sp[0],sp[1],1.6,1.2,'#628c44',OL,0.35);
    }
    paBox(g,P,3.8,0.4,9.5,5.2,3.8,1.5,'#584836','#7a664e','#5a4a38');
    paCyl(g,P,6.8,-1.2,9.5,1.5,3.2,'#688464','#4e684c','#364a36',0.45);
  },212,{rust:6}),

  // 13. CORRUGATED RAINWATER CISTERN TANK
  rain_cistern:(v)=>poiSprite('cist',48,54,7,g=>{
    const P=paIso(24,44);
    ell(g,24,45,18,5.8,'rgba(0,0,0,0.32)');
    // Timber cribbing base
    paBox(g,P,0,0,0,17,17,4.5,'#7e6242','#664e34','#4a3824',{planks:2});
    // Galvanized corrugated steel water tank cylinder
    paCyl(g,P,0,0,4.5,10.5,24,'#a2a8a4','#7e8480','#565c58',0.75);
    // Horizontal corrugated rings
    for(let z=8;z<=26;z+=3.6){
      const pt=P(0,0,z);
      g.strokeStyle='rgba(24,18,14,0.38)';g.lineWidth=0.6;
      g.beginPath();g.ellipse(pt[0],pt[1],13.8,7.1,0,0.08,Math.PI-0.08);g.stroke();
    }
    // Conical rusted steel roof cap cleanly overlapping the top cylinder rim
    const rim=P(0,0,28.5),apex=P(0,0,35.5);
    ell(g,rim[0],rim[1],14.2,7.2,'#6c6860',OL,0.65);
    poly(g,[[rim[0]-14.2,rim[1]],[rim[0]+14.2,rim[1]],apex],'#86827a',OL,0.7);
    poly(g,[[rim[0],rim[1]+7.2],[rim[0]+14.2,rim[1]],apex],'#5c5852',OL,0.6);
    poly(g,[[rim[0]-14.2,rim[1]],[rim[0],rim[1]+7.2],apex],'#76726a',OL,0.6);
    // Overflow pipe & brass spigot
    mLine(g,P(10,4,26),P(12.5,5,4),1.2,'#6c6258');
    mLine(g,P(0,10.5,6.5),P(0,13.5,6.5),1.2,'#b89240');
    mLine(g,P(0,13.5,6.5),P(0,13.5,4.8),1.0,'#98742c');
  },213,{rust:14}),

  // 14. NATIONAL FOREST FIRE LOOKOUT TOWER (2x2 dramatic towering landmark!)
  fire_tower:(v)=>poiSprite('ftwr',70,118,10,g=>{
    const P=paIso(35,104);
    ell(g,35,106,28,8.5,'rgba(0,0,0,0.34)');
    // 4 concrete footing pads
    const B=11.5,T=8.2,H_=54;
    for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]])paBox(g,P,sx*B,sy*B,0,3.2,3.2,2.2,'#908a80','#726c64','#56504a');
    // Tapered timber trestle legs + X-bracing on 3 tiers
    const leg=(sx,sy)=>mLine(g,P(sx*B,sy*B,2),P(sx*T,sy*T,H_),2.2,'#76583a','#987450');
    // Back legs first
    leg(-1,-1);leg(1,-1);
    const tier=(z0,z1,a,b)=>{
      const u0=z0/H_,u1=z1/H_,r0=B+(T-B)*u0,r1=B+(T-B)*u1;
      mLine(g,P(a[0]*r0,a[1]*r0,z0),P(b[0]*r1,b[1]*r1,z1),1.0,'#5e462e');
      mLine(g,P(b[0]*r0,b[1]*r0,z0),P(a[0]*r1,a[1]*r1,z1),1.0,'#5e462e');
      mLine(g,P(a[0]*r1,a[1]*r1,z1),P(b[0]*r1,b[1]*r1,z1),1.2,'#6e5236');
    };
    for(const[z0,z1]of[[2,20],[20,38],[38,H_]]){
      tier(z0,z1,[-1,-1],[1,-1]);tier(z0,z1,[-1,-1],[-1,1]);
      tier(z0,z1,[-1,1],[1,1]);tier(z0,z1,[1,-1],[1,1]);
    }
    // Zig-zag interior staircase ascending the tower
    mLine(g,P(-7,7,2),P(6,4,20),2.4,'#866444');
    mLine(g,P(6,4,20),P(-6,-4,38),2.2,'#745638');
    mLine(g,P(-6,-4,38),P(5,5,H_),2.4,'#866444');
    // Front legs on top of braces
    leg(-1,1);leg(1,1);
    // Wrap-around timber catwalk deck & railing
    paBox(g,P,0,0,H_,22,22,2.0,'#987854','#785c3e','#58422c',{ribs:6});
    const CW=10.6;
    for(const[a,b]of[[[-CW,CW],[CW,CW]],[[CW,-CW],[CW,CW]]]){
      mLine(g,P(a[0],a[1],H_+7),P(b[0],b[1],H_+7),1.1,'#8c6c4a');
      mLine(g,P(a[0],a[1],H_+4),P(b[0],b[1],H_+4),0.8,'#705438');
      for(let k=0;k<=4;k++){
        const u=k/4,px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u;
        mLine(g,P(px,py,H_+2),P(px,py,H_+7.4),0.9,'#76583a');
      }
    }
    // Lookout observation cab (weathered sage/white wood base + wrap-around glass windows)
    paBox(g,P,0,0,H_+2,14.5,14.5,14,'#a8a08e','#8e8878','#6c685c',{planks:4});
    // Wide panoramic observation windows on both visible faces
    paWin(g,P,'L',[0,7.3],H_+7.5,11.6,6.4,'#243438',false);
    paWin(g,P,'R',[7.3,0],H_+7.5,11.6,6.4,'#1c2a2e',false);
    // Window mullions
    for(const d of[-3.6,0,3.6]){
      mLine(g,P(d,7.35,H_+7.5),P(d,7.35,H_+13.9),0.75,'#989080');
      mLine(g,P(7.35,d,H_+7.5),P(7.35,d,H_+13.9),0.75,'#787266');
    }
    // Hipped pyramidal weathered cedar-shingle roof with wide overhanging eaves
    const r0=P(-9.5,-9.5,H_+16),r1=P(9.5,-9.5,H_+16),r2=P(9.5,9.5,H_+16),r3=P(-9.5,9.5,H_+16),pk=P(0,0,H_+26);
    poly(g,[r3,r2,pk],'#7c5a40',OL,0.7);
    poly(g,[r1,r2,pk],'#5c402e',OL,0.7);
    // Lightning rod & wind vane on roof peak
    mLine(g,pk,[pk[0],pk[1]-10],0.9,'#8e9498');
    mLine(g,[pk[0]-3,pk[1]-6],[pk[0]+3,pk[1]-6],0.7,'#747a7e');
  },214,{rust:12}),

  // 15. NATIONAL FOREST TRAILHEAD SIGNBOARD
  ranger_sign:(v)=>poiSprite('rsgn',44,44,6,g=>{
    const P=paIso(22,36);
    ell(g,22,37,15,4,'rgba(0,0,0,0.3)');
    // Heavy cedar posts
    mLine(g,P(-7,0,0),P(-7,0,22),2.2,'#6c4c30','#8c6644');
    mLine(g,P(7,0,0),P(7,0,22),2.2,'#5c4028','#7c5838');
    // Routed dark-brown timber notice board with pale faded trail map
    paBox(g,P,0,0,8,14,2.2,11,'#6a4c32','#583e28','#422e1e');
    const mp=[P(-5.6,1.2,9.5),P(5.6,1.2,9.5),P(5.6,1.2,17.5),P(-5.6,1.2,17.5)];
    poly(g,mp,'#cfc4a4',OL,0.45);
    // Trail contour lines on map
    g.strokeStyle='#6e5438';g.lineWidth=0.55;
    g.beginPath();g.moveTo(mp[0][0]+2,mp[0][1]-2);g.lineTo(mp[0][0]+6,mp[0][1]-4);g.lineTo(mp[1][0]-2,mp[1][1]-3);g.stroke();
    // Mini pitched shingle canopy over signboard
    paRoof(g,P,0,0,20,18,6.5,4.2,true,'#7a5a3e','#5a422e','#6a4c32',6);
  },215,{rust:6}),

  // 16. COVERED FIREWOOD RACK & CHOPPING STUMP
  wood_stack:(v)=>poiSprite('wstk',40,30,5,g=>{
    const P=paIso(20,23);
    ell(g,20,24,16,4.5,'rgba(0,0,0,0.28)');
    // Log stack under sloped corrugated tin lean-to
    for(const[x,y]of[[-8,-3],[5,-3],[-8,3],[5,3]])mLine(g,P(x,y,0),P(x,y,y<0?12:10),1.3,'#6a4c30');
    // Rows of split firewood ends
    const r=mulberry(216);
    for(let row=0;row<4;row++)for(let col=0;col<6;col++){
      const lx=-6.6+col*2.2,lz=1.2+row*2.1;
      const pt=P(lx,2.6,lz);
      ell(g,pt[0],pt[1],1.2,1.15,r()<.5?'#b28c5c':'#9a7448',OL,0.45);
    }
    // Sloped rusted tin shelter roof
    const rf=[P(-9.2,-3.8,12.2),P(6.2,-3.8,12.2),P(6.2,4.0,9.8),P(-9.2,4.0,9.8)];
    poly(g,rf,'#7a7870',OL,0.65);
    // Oak chopping stump with wedged axe blade to the right
    paCyl(g,P,10.5,1.5,0,3.2,4.5,'#b89462','#765838','#523c26',0.6);
    const st=P(10.5,1.5,4.5);
    mLine(g,[st[0],st[1]],[st[0]+3.5,st[1]-6.5],1.2,'#8e6a42');
    poly(g,[[st[0]-0.5,st[1]-1],[st[0]+2.2,st[1]-2.4],[st[0]+1.6,st[1]+0.6],[st[0]-1,st[1]+0.4]],'#6e7478',OL,0.45);
  },216,{rust:8}),

  // 17. FEMA MEDICAL TRIAGE TENT (2x2 arched military canvas with faded red cross)
  med_tent:(v)=>poiSprite('mtnt',78,60,10,g=>{
    const P=paIso(39,46);
    ell(g,39,48,34,10,'rgba(0,0,0,0.34)');
    // Staked guy-ropes
    for(const xx of[-11,0,11]){
      mLine(g,P(xx,9.5,8.5),P(xx,14.5,0),0.55,'#9a8a68');
      mLine(g,P(xx,-9.5,8.5),P(xx,-13.5,0),0.55,'#7a6a4e');
    }
    // Heavy olive canvas side walls
    paBox(g,P,0,0,0,26,18,8.5,'#646b50','#6e7658','#4e543e',{ribs:4});
    // Arched tubular canvas canopy roof
    const N=8,xs=[-13.2,-4.4,4.4,13.2];
    const arc=(xx)=>{const a=[];for(let s=0;s<=N;s++){const u=s/N,ang=Math.PI*u;a.push(P(xx,-9.2*Math.cos(ang),8.5+9.5*Math.sin(ang)));}return a;};
    const arcs=xs.map(arc);
    for(let b=0;b<3;b++)for(let s=0;s<N;s++){
      const col=s<3?'#545c44':s<6?'#768060':'#666e52';
      poly(g,[arcs[b][s],arcs[b][s+1],arcs[b+1][s+1],arcs[b+1][s]],col);
    }
    // Seam ridges on canvas hoops
    g.strokeStyle='rgba(20,16,12,0.52)';g.lineWidth=0.7;
    for(const ar of arcs){g.beginPath();ar.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();}
    // White square & faded Red Cross medical insignia painted on the front slope!
    const sq=[P(-5,4.2,14.8),P(5,4.2,14.8),P(5,8.6,9.8),P(-5,8.6,9.8)];
    poly(g,sq,'#d0c8b4',OL,0.5);
    const cx=(sq[0][0]+sq[2][0])*0.5,cy=(sq[0][1]+sq[2][1])*0.5;
    g.save();g.translate(cx,cy);g.transform(1,0.5,-0.22,0.88,0,0);
    g.fillStyle='#a83228';g.fillRect(-1.3,-3.6,2.6,7.2);g.fillRect(-3.6,-1.3,7.2,2.6);
    g.restore();
    // Rolled-up front doorway flap on right (+x) end showing dark interior cot
    const dr=[P(13.1,-4.2,0),P(13.1,4.2,0),P(13.1,4.2,10.2),P(13.1,-4.2,10.2)];
    poly(g,dr,'#1a1814',OL,0.65);
    // Visible cot edge inside door
    const ct=[P(12.2,-2.2,2.2),P(12.2,2.2,2.2),P(12.2,2.2,3.4),P(12.2,-2.2,3.4)];
    poly(g,ct,'#9e9a8e');
  },217,{rust:10}),

  // 18. MOBILE DIESEL GENERATOR TRAILER
  gen_trailer:(v)=>poiSprite('gent',56,46,7,g=>{
    const P=paIso(28,36);
    ell(g,28,37,22,6.5,'rgba(0,0,0,0.32)');
    // Trailer frame + tires + tow hitch
    paBox(g,P,0,0,2.6,20,10,1.6,'#3a3836','#2c2a28','#1e1c1a');
    for(const tx of[-3,3]){const wp=P(tx,5.4,2.4);ell(g,wp[0],wp[1],3.4,3.4,'#22201e',OL,0.7);ell(g,wp[0],wp[1],1.4,1.4,'#9e8438');}
    mLine(g,P(10,-2.8,3.2),P(16,0,2.8),1.4,'#484642');
    mLine(g,P(10,2.8,3.2),P(16,0,2.8),1.4,'#484642');
    // Industrial ochre-yellow diesel generator housing
    paBox(g,P,0,0,4.2,19,9.6,10.5,'#c29c3a','#a4802c','#785c1e',{ribs:5,rivets:1});
    // Louvered radiator vent & control meter panel
    const vn=[P(-6.8,4.9,6.2),P(1.5,4.9,6.2),P(1.5,4.9,12.5),P(-6.8,4.9,12.5)];
    poly(g,vn,'#34322e',OL,0.5);
    for(let z=7.2;z<=11.6;z+=1.2)mLine(g,P(-6.2,4.95,z),P(1.0,4.95,z),0.5,'#646058');
    // Control panel gauge box
    const cp=[P(3.2,4.9,7.0),P(8.0,4.9,7.0),P(8.0,4.9,12.5),P(3.2,4.9,12.5)];
    poly(g,cp,'#4c5256',OL,0.45);
    const g1=P(5.0,4.95,10.8),g2=P(6.8,4.95,10.8);
    ell(g,g1[0],g1[1],0.9,0.9,'#d4ceb8');ell(g,g2[0],g2[1],0.9,0.9,'#c84230');
    // Tall chrome/rust exhaust muffler pipe rising off top
    paCyl(g,P,-6,-1.5,14.7,1.4,6.5,'#78746e','#5a5652','#3c3a36');
    mLine(g,P(-6,-1.5,21.2),P(-8,-1.5,23.8),1.4,'#524e4a');
  },218,{rust:14}),

  // 19. QUARANTINE DECONTAMINATION GANTRY ARCH
  decon_arch:(v)=>poiSprite('decn',50,56,7,g=>{
    const P=paIso(25,45);
    ell(g,25,46,19,5,'rgba(0,0,0,0.28)');
    // Hazard-yellow twin portal legs with black/yellow diagonal stripe plinths
    paBox(g,P,-10,0,0,4.2,5.6,28,'#c8a034','#ad8626','#7e601a',{rivets:1});
    paBox(g,P,10,0,0,4.2,5.6,28,'#c8a034','#ad8626','#7e601a',{rivets:1});
    // Overhead steel spray header beam
    paBox(g,P,0,0,26,25,6.0,4.6,'#d2aa3c','#b48c28','#84661c',{ribs:6,rivets:1});
    // Hazard stripes on legs
    for(const lx of[-10,10])for(const z of[3,8,13]){
      const st=[P(lx-2.0,2.85,z),P(lx+2.0,2.85,z+1.5),P(lx+2.0,2.85,z+3.2),P(lx-2.0,2.85,z+1.7)];
      poly(g,st,'#24201c');
    }
    // Overhead brass mist nozzles & side flex hoses
    for(const nx of[-5,0,5])mLine(g,P(nx,0,26),P(nx,0,23.5),1.1,'#6a7276');
    mLine(g,P(-12.2,0,4),P(-12.2,0,26),1.3,'#52585c');
    // Amber beacon lamp on top
    paCyl(g,P,0,0,30.6,1.6,2.4,'#e08a30','#b86620','#7c4214');
  },219,{rust:12}),

  // 20. RAIDER SCRAP TROPHY TOTEM
  raider_totem:(v)=>poiSprite('rtot',38,74,7,g=>{
    const P=paIso(19,65);
    ell(g,19,66,12,3.5,'rgba(0,0,0,0.32)');
    // Pile of welded scrap & tires at base
    paBox(g,P,0,0,0,8.5,8.5,3.2,'#6e5a46','#584636','#403226');
    // Tall welded iron pole + angled crossbar
    mLine(g,P(0,0,3),P(0,0,54),2.4,'#5a4a3e','#826c5a');
    mLine(g,P(-11,0,36),P(11,0,39),2.0,'#5a4a3e','#806856');
    // Rebar spikes radiating from top
    for(const[dx,dz]of[[-5,57],[5,58],[-3,60],[3,61]])mLine(g,P(0,0,51),P(dx,0,dz),0.9,'#7a746c');
    // Shot-up yellow diamond highway sign bolted to crossbar
    const sg=P(-6,0.8,37);
    poly(g,[[sg[0],sg[1]-5.5],[sg[0]+5.5,sg[1]],[sg[0],sg[1]+5.5],[sg[0]-5.5,sg[1]]],'#c4962c',OL,0.6);
    // Bleached skull / rusted helmet trophies hanging on chains
    for(const[hx,hz,col]of[[6,33,'#cfc6b0'],[-6,27,'#586248'],[0,45,'#d4cbb6']]){
      mLine(g,P(hx,0,hz+4.5),P(hx,0,hz+1.5),0.6,'#4a4844');
      const hp=P(hx,0,hz);
      ell(g,hp[0],hp[1],2.4,2.6,col,OL,0.55);
      if(col[1]==='c'||col[1]==='d'){g.fillStyle=OL;g.fillRect(hp[0]-1.1,hp[1]-0.4,0.8,0.9);g.fillRect(hp[0]+0.4,hp[1]-0.4,0.8,0.9);}
    }
    // Tattered crimson war-rag streaming from pole
    const rg=[P(0,0,48),P(9,0,46),P(11,0,41),P(5,0,43),P(0,0,42)];
    poly(g,rg,'#8a2a22',OL,0.5);
  },220,{rust:14}),

  // 21. BURNING OIL DRUM BRAZIER (live flames added in 7c_hd.js!)
  burn_barrel:(v)=>poiSprite('bbrl',26,34,5,g=>{
    const P=paIso(13,27);
    ell(g,13,28,8.5,2.8,'rgba(0,0,0,0.34)');
    paCyl(g,P,0,0,0,5.2,14.5,'#7e5034','#5e3a24','#3e2618',0.7);
    // Drum ribs
    for(const z of[4.5,9.5]){
      const pt=P(0,0,z);g.strokeStyle=OL;g.lineWidth=0.65;
      g.beginPath();g.ellipse(pt[0],pt[1],6.9,3.5,0,0.08,Math.PI-0.08);g.stroke();
    }
    // Glowing perforated air holes on side
    for(const[ax,az]of[[-2.2,6.8],[0.5,7.4],[2.8,6.5],[-1.0,11.2],[1.8,10.8]]){
      const pt=P(ax,4.4,az);ell(g,pt[0],pt[1],1.1,0.8,'#ff8a2a',OL,0.35);
    }
    // Glowing coal bed at open top rim
    const tp=P(0,0,14.5);
    ell(g,tp[0],tp[1],6.0,3.0,'#241610',OL,0.6);
    ell(g,tp[0],tp[1]+0.2,4.4,2.0,'#e85a1c');
    ell(g,tp[0]-0.5,tp[1],2.4,1.1,'#ffc44a');
  },221,{rust:10}),

  // 22. DERAILED RAILWAY FREIGHT BOXCAR (3x2 multi-variant riveted steel car w/ truss frame & bogies)
  boxcar:(v)=>{const k=((v|0)%3+3)%3;return poiSprite('boxc'+k,98,70,11,g=>{
    const P=paIso(49,54);
    const pals=[['#8e4836','#7a3c2e','#582a20','DBX 418'],['#4a6274','#3c5060','#2a3844','SF 209'],['#626c50','#4e5840','#38402e','USX 84']][k];
    ell(g,49,56,43,12.5,'rgba(0,0,0,0.36)');
    // Timber rail sleepers & rusted steel rails underneath
    for(let sx=-22;sx<=22;sx+=4.5)mLine(g,P(sx,-8.5,0),P(sx,8.5,0),1.4,'#5a422e');
    mLine(g,P(-24,-5.5,0.6),P(24,-5.5,0.6),1.1,'#7a5438');
    mLine(g,P(-24,5.5,0.6),P(24,5.5,0.6),1.1,'#7a5438');
    // Heavy cast-iron bogie wheel trucks with coil-spring bolsters
    for(const bx of[-13,13]){
      paBox(g,P,bx,0,1.2,9.2,12.2,2.4,'#383634','#2c2a28','#201e1c',{rivets:1});
      for(const wx of[bx-2.8,bx+2.8]){const wp=P(wx,6.3,1.8);ell(g,wp[0],wp[1],2.5,2.5,'#262422','#14110e',0.65);ell(g,wp[0],wp[1],1.0,1.0,'#746e68');}
      paBox(g,P,bx,6.2,1.6,2.0,0.8,1.8,'#564a3e','#423830','#2c241e');
    }
    // Steel center sill underframe, truss rods, brake reservoir & coupling knuckles
    paBox(g,P,0,0,3.6,39.5,14.6,1.6,'#3c3a38','#2e2c2a','#22201e',{rivets:1});
    paCyl(g,P,-4,6.4,2.8,1.4,3.8,'#505254','#383a3c','#222426',0.45);
    paBox(g,P,20.8,0,3.8,2.8,3.4,1.9,'#4e4a46','#3a3834','#282624');
    paWire(g,P,[20.5,2,3.6],[22.2,3.5,1.2],1.4,'#2c2a28');
    // Massive corrugated steel boxcar body
    paBox(g,P,0,0,5.2,38,15.0,19.5,pals[0],pals[1],pals[2],{ribs:14,ribsR:5,rivets:1});
    // Slightly ajar sliding center cargo door showing dark interior & crates
    const op=[P(-4.5,7.55,5.6),P(2.2,7.55,5.6),P(2.2,7.55,22.2),P(-4.5,7.55,22.2)];
    poly(g,op,'#161210','#14110e',0.65);
    paBox(g,P,-1.8,5.5,6.0,4.0,3.6,4.2,'#9c7a4c','#7c5e3a','#5a4228');
    paBox(g,P,-1.6,5.2,10.2,3.2,2.8,3.0,'#8a6a40','#6c5030','#4e3a22');
    // Slid-back heavy ribbed door panel & upper slide track rail
    mLine(g,P(-5.5,7.9,22.8),P(11.5,7.9,22.8),1.0,'#3e3a36');
    paBox(g,P,6.2,7.9,5.6,8.8,0.8,17.0,pals[0],pals[1],pals[2],{ribs:4,rivets:1});
    // Steel end ladder & handbrake wheel on right (+x) end
    for(const ly of[-5,-2])mLine(g,P(19.3,ly,5.5),P(19.3,ly,24.5),0.8,'#4a4642');
    for(let lz=8;lz<=23;lz+=3)mLine(g,P(19.3,-5,lz),P(19.3,-2,lz),0.7,'#5c5852');
    const bw=P(19.4,3.5,22);ell(g,bw[0],bw[1],2.4,2.6,null,'#4a4642',1.2);
    // Slightly pitched galvanized roof + central wooden roofwalk catwalk + hatch
    paRoof(g,P,0,0,24.7,38.6,15.6,2.2,true,'#7c746c','#625c56',pals[2],12);
    paBox(g,P,0,0,26.8,37,3.2,0.6,'#8a6e4c','#6a5238','#4e3c28',{ribs:10});
    // Faded white stenciled reporting mark & hazard stripe
    const sm=P(-12,7.6,16.5);
    g.save();g.translate(sm[0],sm[1]);g.transform(1,0.5,0,1,0,0);
    g.fillStyle='rgba(225,216,196,0.68)';g.font='bold 4.4px sans-serif';g.textAlign='center';
    g.fillText(pals[3],0,0);
    g.restore();
    paHazard(g,P,'L',-12,7.62,6.2,5.6,1.8,4);
  },222+k,{rust:22,oil:5});},

  // 23. RAILWAY CHEMICAL / OIL TANKER CAR (3x2 multi-variant riveted cylindrical tankcar)
  tankcar:(v)=>{const k=((v|0)%3+3)%3;return poiSprite('tnkc'+k,98,66,11,g=>{
    const P=paIso(49,50);
    const pals=[['#64686a','#4a4e50','#2e3234','#d29a2c'],['#9a9486','#7a766c','#524e48','#b83a28'],['#5c6654','#465040','#2e362a','#d0a030']][k];
    ell(g,49,52,43,12,'rgba(0,0,0,0.36)');
    for(let sx=-22;sx<=22;sx+=4.5)mLine(g,P(sx,-8.5,0),P(sx,8.5,0),1.4,'#5a422e');
    mLine(g,P(-24,-5.5,0.6),P(24,-5.5,0.6),1.1,'#7a5438');
    mLine(g,P(-24,5.5,0.6),P(24,5.5,0.6),1.1,'#7a5438');
    // Bogies & flatbed sill frame + saddle cradles
    for(const bx of[-13,13]){
      paBox(g,P,bx,0,1.2,9.0,12,2.4,'#383634','#2c2a28','#201e1c',{rivets:1});
      for(const wx of[bx-2.8,bx+2.8]){const wp=P(wx,6.2,1.8);ell(g,wp[0],wp[1],2.4,2.4,'#262422','#14110e',0.6);ell(g,wp[0],wp[1],0.95,0.95,'#6e6862');}
      paBox(g,P,bx,0,5.2,3.4,11.6,2.2,'#444240','#32302e','#22201e');
    }
    paBox(g,P,0,0,3.6,39.5,13.6,1.6,'#444240','#32302e','#242220',{rivets:1});
    // Massive riveted steel cylindrical tank body
    paHorizTank(g,P,0,0,12.2,34,7.4,pals[0],pals[1],pals[2],6);
    // Side access ladder up to top dome catwalk
    for(const lx of[-1.6,1.6])mLine(g,P(lx,6.8,5.2),P(lx,3.4,19.4),0.8,'#4e5052');
    for(let lz=7;lz<=18;lz+=2.6){const u=(lz-5.2)/14.2,ly=6.8-3.4*u;mLine(g,P(-1.6,ly,lz),P(1.6,ly,lz),0.65,'#64686a');}
    // Top manway dome, pressure relief valve & safety catwalk rail
    paCyl(g,P,0,0,18.8,3.6,4.2,pals[0],pals[1],pals[2]);
    paCyl(g,P,1.5,0,23.0,1.0,1.8,'#8a867c','#66625a','#46423c',0.45);
    paBox(g,P,0,0,19.4,14.5,4.2,0.7,'#7a746c','#5c5650','#423e3a',{ribs:6});
    for(const cx of[-6.5,0,6.5])mLine(g,P(cx,2.2,19.6),P(cx,2.2,24.6),0.75,'#7a7e80');
    mLine(g,P(-6.5,2.2,24.6),P(6.5,2.2,24.6),0.75,'#8a8e90');
    // Hazard placard & bottom discharge valve
    const hp=P(-7.5,4.8,12.2);
    poly(g,[[hp[0],hp[1]-3.2],[hp[0]+3.2,hp[1]],[hp[0],hp[1]+3.2],[hp[0]-3.2,hp[1]]],pals[3],'#14110e',0.5);
    paCyl(g,P,0,0,2.8,1.5,2.4,'#52504c','#383634','#22201e',0.45);
  },223+k,{rust:20,oil:8});},

  // 24. RAILWAY SEMAPHORE & CROSSING SIGNAL POST
  rail_signal:(v)=>poiSprite('rsig',40,76,7,g=>{
    const P=paIso(20,67);
    ell(g,20,68,11,3.2,'rgba(0,0,0,0.3)');
    // Cast-iron relay pedestal & tall steel mast
    paBox(g,P,0,0,0,6.5,5.5,8.5,'#787a76','#60625e','#444642',{rivets:1});
    mLine(g,P(0,0,8.5),P(0,0,56),2.0,'#7c8082','#a8acad');
    // White-and-black railroad X crossbuck
    mLine(g,P(-9,1,32),P(9,1,42),2.6,'#cfc8b4');
    mLine(g,P(-9,1,42),P(9,1,32),2.6,'#cfc8b4');
    // Twin hooded red crossing flashers
    mLine(g,P(-6.5,1,26),P(6.5,1,26),1.4,'#4a4c4e');
    for(const lx of[-6.5,6.5]){
      const lp=P(lx,1.5,26);
      ell(g,lp[0],lp[1],2.4,2.4,'#242220',OL,0.55);
      ell(g,lp[0],lp[1],1.3,1.3,'#b83428');
    }
    // Red-and-white semaphore blade arm at top (drooping)
    const sa=P(0,0,52),sb=P(13,0,49);
    mLine(g,sa,sb,3.2,'#b83c2c');
    mLine(g,P(7,0,50.5),P(9,0,50),3.0,'#dcd4be');
  },224,{rust:12}),

  // 25. TOWN SQUARE MONUMENT / DRY FOUNTAIN
  plaza_monument:(v)=>poiSprite('pmon',54,74,8,g=>{
    const P=paIso(27,62);
    ell(g,27,63,24,7.2,'rgba(0,0,0,0.32)');
    // Stepped sandstone octagonal/square dry fountain basin
    paBox(g,P,0,0,0,22,22,2.6,'#aba290','#8e8676','#6c665a');
    paBox(g,P,0,0,2.6,18,18,3.6,'#9e9684','#847c6e','#625c52');
    // Inner dry cracked basin floor
    const inn=[P(-7.2,-7.2,6.3),P(7.2,-7.2,6.3),P(7.2,7.2,6.3),P(-7.2,7.2,6.3)];
    poly(g,inn,'#5a564c',OL,0.5);
    // Central carved pedestal + oxidized verdigris bronze memorial obelisk/statue
    paBox(g,P,0,0,6.2,7.6,7.6,11,'#a69e8c','#8c8474','#686256',{planks:3});
    // Bronze plaque on pedestal front
    const pq=[P(-2.2,3.85,9.5),P(2.2,3.85,9.5),P(2.2,3.85,13.5),P(-2.2,3.85,13.5)];
    poly(g,pq,'#4a685c',OL,0.4);
    // Tapered verdigris bronze obelisk shaft
    const a0=P(-2.8,-2.8,17.2),a1=P(2.8,-2.8,17.2),a2=P(2.8,2.8,17.2),a3=P(-2.8,2.8,17.2);
    const b1=P(1.5,-1.5,42),b2=P(1.5,1.5,42),b3=P(-1.5,1.5,42),tip=P(0,0,47);
    poly(g,[a3,a2,b2,b3],'#5d7e70',OL,0.65);
    poly(g,[a1,a2,b2,b1],'#425c52',OL,0.65);
    poly(g,[b3,b2,tip],'#729888',OL,0.6);
    poly(g,[b1,b2,tip],'#4c6a5e',OL,0.6);
  },225,{rust:7}),

  // 26. TOWN PARK WOODEN GAZEBO (2x2 octagonal pavilion)
  gazebo:(v)=>poiSprite('gazb',66,68,9,g=>{
    const P=paIso(33,55);
    ell(g,33,57,28,8.5,'rgba(0,0,0,0.3)');
    // Raised timber deck platform + front step
    paBox(g,P,0,0,0,22,22,3.4,'#a48a68','#826a4e','#604e38',{ribs:6});
    paBox(g,P,0,12.5,0,7.5,3.2,1.8,'#987e5e','#766046','#584632');
    // Back posts & railings
    const R_=9.6,H_=21;
    for(const[x,y]of[[-R_,-R_],[0,-R_],[R_,-R_],[-R_,0],[R_,0]])mLine(g,P(x,y,3.4),P(x,y,H_),1.6,'#a49c8c');
    // Front balustrade railings (leaving entrance opening on +y)
    const rail=(a,b)=>{
      mLine(g,P(a[0],a[1],10.5),P(b[0],b[1],10.5),1.2,'#b8b0a0');
      mLine(g,P(a[0],a[1],4.8),P(b[0],b[1],4.8),1.0,'#989080');
      for(let k=1;k<4;k++){const u=k/4;mLine(g,P(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,4.8),P(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,10.5),0.6,'#a69e8e');}
    };
    rail([-R_,R_],[-3.8,R_]);rail([3.8,R_],[R_,R_]);rail([R_,-R_],[R_,R_]);
    // Front posts
    for(const[x,y]of[[-R_,R_],[-3.8,R_],[3.8,R_],[R_,R_]])mLine(g,P(x,y,3.4),P(x,y,H_),1.7,'#c0b8a6','#dcd4c2');
    // Pagoda shingle roof + finial cupola
    const c0=P(-12.5,-12.5,H_),c1=P(12.5,-12.5,H_),c2=P(12.5,12.5,H_),c3=P(-12.5,12.5,H_),pk=P(0,0,H_+14);
    poly(g,[c3,c2,pk],'#765c48',OL,0.7);
    poly(g,[c1,c2,pk],'#584434',OL,0.7);
    paCyl(g,P,0,0,H_+11,2.2,4.5,'#c0b8a6','#9c9484','#746e62');
    const fn=P(0,0,H_+18);mLine(g,P(0,0,H_+15.5),fn,1.0,'#54504a');
  },226,{rust:8}),

  // 27. INDUSTRIAL FOUNDRY SMOKESTACK (towering tapered brick chimney)
  smokestack:(v)=>poiSprite('smks',48,116,9,g=>{
    const P=paIso(24,104);
    ell(g,24,106,18,5.5,'rgba(0,0,0,0.34)');
    // Heavy reinforced concrete base plinth
    paBox(g,P,0,0,0,15,15,12,'#847e76','#6e6862','#524e48',{rivets:1});
    // Tapered red-brick circular chimney shaft (82px tall!)
    const H_=82,segs=16;
    for(let i=0;i<segs;i++){
      const u0=i/segs,u1=(i+1)/segs;
      const r0=6.6*(1-u0*0.42),r1=6.6*(1-u1*0.42);
      const z0=12+u0*H_,z1=12+u1*H_;
      const p0=P(0,0,z0),p1=P(0,0,z1);
      const soot=u0>0.72?1-(u0-0.72)*2.1:1;
      const lit=`rgb(${Math.round(142*soot)},${Math.round(76*soot)},${Math.round(54*soot)})`;
      const shd=`rgb(${Math.round(92*soot)},${Math.round(48*soot)},${Math.round(34*soot)})`;
      const gr=g.createLinearGradient(p0[0]-r0*1.3,0,p0[0]+r0*1.3,0);
      gr.addColorStop(0,shd);gr.addColorStop(0.32,lit);gr.addColorStop(1,'#382018');
      g.fillStyle=gr;
      g.beginPath();g.moveTo(p0[0]-r0*1.3,p0[1]);g.lineTo(p1[0]-r1*1.3,p1[1]);g.lineTo(p1[0]+r1*1.3,p1[1]);g.lineTo(p0[0]+r0*1.3,p0[1]);g.closePath();g.fill();
      // Iron tension bands every 3 segments
      if(i%3===2){
        g.strokeStyle='#2a2826';g.lineWidth=1.1;
        g.beginPath();g.moveTo(p1[0]-r1*1.32,p1[1]);g.lineTo(p1[0]+r1*1.32,p1[1]);g.stroke();
      }
    }
    // Side vertical outline strokes
    const bL=P(0,0,12),tL=P(0,0,12+H_);
    g.strokeStyle=OL;g.lineWidth=0.8;
    g.beginPath();g.moveTo(bL[0]-8.6,bL[1]);g.lineTo(tL[0]-5.0,tL[1]);g.moveTo(bL[0]+8.6,bL[1]);g.lineTo(tL[0]+5.0,tL[1]);g.stroke();
    // Corbeled brick crown & dark flue mouth
    ell(g,tL[0],tL[1],5.6,2.8,'#4a3228',OL,0.75);
    ell(g,tL[0],tL[1],3.8,1.8,'#181210');
    // Iron maintenance ladder climbing right flank
    for(let z=16;z<90;z+=5){
      const u=(z-12)/H_,rr=6.6*(1-u*0.42)*1.28,pt=P(0,0,z);
      g.strokeStyle='#343230';g.lineWidth=0.7;
      g.beginPath();g.moveTo(pt[0]+rr-1.5,pt[1]);g.lineTo(pt[0]+rr+1.2,pt[1]);g.stroke();
    }
  },227,{rust:16}),

  // 28. HIGH-VOLTAGE INDUSTRIAL TRANSFORMER (3 variants: plinth, radiator fins, ceramic bushings, gauges, cables)
  transformer_hv:(v)=>{const k=((v|0)%3+3)%3;return poiSprite('trhv'+k,54,58,8,g=>{
    const P=paIso(27,48);
    const body=[['#6b7470','#545c58','#3c4240'],['#7c786c','#625e54','#46443c'],['#5c6b72','#46545a','#303a40']][k];
    ell(g,27,49,21,6.4,'rgba(0,0,0,0.34)');
    // Raised concrete plinth with beveled rim & anchor bolts
    paBox(g,P,0,0,0,20,16,3.2,'#969084','#7a746a','#5a564e',{rivets:1});
    // Heavy steel oil tank body
    paBox(g,P,-1,0,3.2,14,11.5,14.5,body[0],body[1],body[2],{rivets:1});
    // Ribbed oil-cooling radiator fin banks on left (+y) and right (+x) flanks
    for(const rx of[-5.8,-3.6,-1.4,0.8,3.0]){
      paBox(g,P,rx,6.5,5.0,1.2,1.8,10.5,'#5e6462','#464c4a','#2e3230',{ow:0.45});
    }
    // Side steel junction box with pressure gauge, hazard stripe & ground conduit
    paBox(g,P,7.2,1.2,5.0,3.2,5.4,8.6,'#82847e','#686a64','#4c4e4a',{rivets:1});
    paGauge(g,P,8.9,0.2,10.8,1.25);
    paHazard(g,P,'R',8.9,1.2,5.6,4.2,1.6,3);
    mLine(g,P(7.5,3.2,5.0),P(9.2,4.4,0.6),1.1,'#3a3836');
    mLine(g,P(9.2,4.4,0.6),P(12.5,5.6,0.4),1.0,'#2c2a28');
    // Cylindrical conservator expansion tank mounted on top brackets
    for(const cx of[-5.5,2.5])mLine(g,P(cx,-3.5,17.7),P(cx,-3.5,22.0),1.1,'#464a4c');
    paHorizTank(g,P,-1.5,-3.5,23.2,11.5,2.6,body[0],body[1],body[2],3);
    // 3 ribbed porcelain ceramic insulator bushings rising from top flange
    for(const bx of[-5.2,-1.0,3.2]){
      paBox(g,P,bx,2.2,17.7,2.4,2.4,1.2,'#444648','#323436','#242628',{ow:0.4});
      paCyl(g,P,bx,2.2,18.9,1.2,7.8,'#b6a894','#8a7a68','#5e5044',0.55);
      for(let rz=20.4;rz<=25.2;rz+=1.6){
        const rp=P(bx,2.2,rz);
        ell(g,rp[0],rp[1],1.85,0.92,'#c8baa4','#14110e',0.45);
      }
      paCyl(g,P,bx,2.2,26.7,0.75,1.4,'#c48648','#9a6230','#6a401e',0.4);
    }
    // High-voltage jumper & dangling broken copper lead
    paWire(g,P,[-5.2,2.2,27.8],[-1.0,2.2,27.8],2.2,'#5c4836');
    if(k===1)paWire(g,P,[3.2,2.2,27.8],[8.5,6.0,12.0],4.5,'#4a3a2c');
  },228+k,{rust:16,oil:6,scorch:k===2?2:0});},

  // 29. CORRUGATED SHIPPING CONTAINER (3x2, 3 variants: maritime blue, cargo orange, military olive)
  container:(v)=>{const k=((v|0)%3+3)%3;return poiSprite('cntn'+k,94,66,11,g=>{
    const P=paIso(47,50);
    const pals=[['#4e6e82','#3c586a','#283c48','DB-409'],['#b46838','#94522a','#68381c','TX-118'],['#646e4e','#4e583e','#363e2a','US-72']][k];
    ell(g,47,52,41,12,'rgba(0,0,0,0.36)');
    // Main corrugated steel box
    paBox(g,P,0,0,0.4,37,15.6,18.2,pals[0],pals[1],pals[2],{ribs:15,ribsR:4});
    // Heavy reinforced steel corner castings & top rails
    for(const[cx,cy]of[[-18.2,-7.6],[18.2,-7.6],[18.2,7.6],[-18.2,7.6]]){
      paBox(g,P,cx,cy,0.2,1.6,1.6,1.6,'#3c3a38','#2c2a28','#1e1c1a',{ow:0.4});
      paBox(g,P,cx,cy,17.2,1.6,1.6,1.6,'#4a4846','#363432','#242220',{ow:0.4});
    }
    // Right (+x) double cargo doors with vertical locking bars (slightly pried open on variant 1)
    if(k===1){
      const op=[P(18.55,-6.4,1.2),P(18.55,1.2,1.2),P(18.55,1.2,17.4),P(18.55,-6.4,17.4)];
      poly(g,op,'#161210','#14110e',0.6);
      paBox(g,P,15.8,-2.5,1.4,4.2,4.2,4.4,'#9e7c4e','#7e603a','#5c4428');
      // Swung-open right leaf
      const lf=[P(18.6,1.2,1.2),P(22.5,5.8,1.2),P(22.5,5.8,17.4),P(18.6,1.2,17.4)];
      poly(g,lf,pals[2],'#14110e',0.6);
    }else{
      for(const ly of[-3.6,-1.2,1.4,4.0])mLine(g,P(18.7,ly,1.4),P(18.7,ly,17.4),0.85,'#787c7e','#a6aaac');
    }
    // Stenciled container serial & hazard placard on front (+y) face
    const sm=P(-8,7.9,13.0);
    g.save();g.translate(sm[0],sm[1]);g.transform(1,0.5,0,1,0,0);
    g.fillStyle='rgba(232,224,202,0.72)';g.font='bold 4.8px sans-serif';g.textAlign='center';
    g.fillText(pals[3],0,0);
    g.restore();
    paHazard(g,P,'L',10,7.9,2.0,6.2,1.8,4);
  },231+k,{rust:22,oil:4});},

  // 30. OVERHEAD INDUSTRIAL GANTRY CRANE / HOIST FRAME (2x2)
  gantry:(v)=>{const k=(v|0)&1;return poiSprite('gntr'+k,76,86,10,g=>{
    const P=paIso(38,73);
    ell(g,38,75,32,9.5,'rgba(0,0,0,0.32)');
    const col=k?['#7c5c38','#624628','#44301c']:['#c49a34','#a47e26','#765a1a'];
    // 4 bolted concrete anchor footings
    for(const[fx,fy]of[[-12,-8],[12,-8],[-12,8],[12,8]]){
      paBox(g,P,fx,fy,0,4.2,4.2,2.8,'#969084','#7a746a','#5a564e',{rivets:1});
    }
    // Back A-frame I-beam legs & cross-braces
    mLine(g,P(-12,-8,2.6),P(-12,0,42),2.4,col[1],col[0]);
    mLine(g,P(12,-8,2.6),P(12,0,42),2.4,col[2],col[1]);
    mLine(g,P(-12,-4,22),P(12,-4,22),1.2,'#4a4844');
    // Overhead riveted box girder beam & catwalk grate
    paBox(g,P,0,0,40,30,5.2,5.0,col[0],col[1],col[2],{ribs:8,rivets:1});
    paHazard(g,P,'L',0,2.7,40.4,24,1.6,8);
    // Sliding trolley winch + hanging chain & heavy iron hoist hook
    const tx=k?-4:3;
    paBox(g,P,tx,0,36.2,6.4,5.8,3.8,'#565a5e','#404448','#2c2e32',{rivets:1});
    mLine(g,P(tx,0,36.2),P(tx,0,16.5),1.1,'#3a3836','#78746e');
    paBox(g,P,tx,0,14.0,3.2,2.4,3.0,'#c49a34','#9a7624','#6c5218');
    // Curved steel crane hook
    const hk=P(tx,0,12.2);
    g.strokeStyle='#14110e';g.lineWidth=2.1;g.beginPath();g.arc(hk[0],hk[1]+1.5,2.2,-0.5,Math.PI*1.2);g.stroke();
    g.strokeStyle='#7a7e82';g.lineWidth=1.0;g.stroke();
    // Front A-frame legs & hazard footings
    mLine(g,P(-12,8,2.6),P(-12,0,42),2.5,col[1],col[0]);
    mLine(g,P(12,8,2.6),P(12,0,42),2.5,col[2],col[1]);
    for(const lx of[-12,12]){
      mLine(g,P(lx,-5.5,14),P(lx,5.5,14),1.4,'#52504c');
      mLine(g,P(lx,-3.2,27),P(lx,3.2,27),1.2,'#52504c');
    }
    // Dangling broken control pendant cable
    paWire(g,P,[tx+2.8,1.5,36.5],[tx+6.5,3.0,19.0],4.0,'#262422');
  },234+k,{rust:18,oil:5});},

  // 31. CONCRETE JERSEY BARRIER (2 variants: intact w/ hazard stripes, chipped w/ exposed rebar)
  jersey:(v)=>{const k=(v|0)&1;return poiSprite('jrsy'+k,38,26,5,g=>{
    const P=paIso(19,20);
    ell(g,19,21,15,4.2,'rgba(0,0,0,0.3)');
    // Wide concrete footing skirt + tapered upper wall
    paBox(g,P,0,0,0,16.5,5.6,2.8,'#9a9488','#807a70','#605c54');
    paBox(g,P,0,0,2.8,16.0,3.2,5.6,'#aba598','#8e887e','#6c6860',{ribs:3});
    paHazard(g,P,'L',0,1.7,5.2,11.5,2.0,5);
    if(k===1){
      // Chipped corner chunk & twisted rebar rods sticking out
      poly(g,[P(5.5,1.6,8.4),P(8.2,1.6,8.4),P(8.2,1.6,4.5),P(6.4,1.6,6.0)],'#4a4640','#14110e',0.45);
      mLine(g,P(7.2,0.4,7.2),P(10.5,0.8,8.8),0.75,'#7a4628');
      mLine(g,P(7.5,-0.5,6.0),P(10.2,-0.8,6.6),0.7,'#6a3c22');
    }
  },236+k,{rust:8});},

  // 32. STACKED INDUSTRIAL PALLETS & CARGO (3 variants: crates, drums, cinderblocks)
  pallet_stack:(v)=>{const k=((v|0)%3+3)%3;return poiSprite('plst'+k,36,34,6,g=>{
    const P=paIso(18,27);
    ell(g,18,28,14,4.2,'rgba(0,0,0,0.3)');
    // Lower weathered timber shipping pallet
    paBox(g,P,0,0,0,13.5,11.5,2.0,'#9a7a50','#7a5e3a','#584228',{ribs:4});
    if(k===0){
      // Strapped wooden supply crates
      paBox(g,P,-2.8,-1.5,2.0,6.2,6.2,5.8,'#a68454','#866840','#624a2c',{planks:3});
      paBox(g,P,3.4,1.4,2.0,5.6,5.8,5.2,'#967648','#785c36','#564024',{planks:3});
      paBox(g,P,-0.5,-0.4,7.8,6.6,5.6,4.8,'#ae8c5c','#8c6e44','#684e30',{planks:2});
      // Steel banding straps
      mLine(g,P(-0.5,2.5,7.8),P(-0.5,2.5,12.6),0.6,'#36383a');
      mLine(g,P(-0.5,-3.2,12.6),P(-0.5,2.5,12.6),0.6,'#36383a');
    }else if(k===1){
      // 3 industrial steel drums strapped to pallet
      paCyl(g,P,-3.2,-1.8,2.0,2.6,7.6,'#7e5238','#603c28','#40281a',0.55);
      paCyl(g,P,2.8,-1.6,2.0,2.6,7.6,'#4a6a74','#38525a','#26383e',0.55);
      paCyl(g,P,-0.2,2.4,2.0,2.6,7.6,'#8c6c34','#6c5226','#4a381a',0.55);
    }else{
      // Stacked cinderblocks + bagged cement
      for(let rz=0;rz<3;rz++)paBox(g,P,-1.8,0,2.0+rz*2.5,8.2,8.4,2.3,'#8e8a82','#76726a','#585650',{ribs:3,ribsR:3});
      paBox(g,P,4.0,1.2,2.0,4.2,5.8,3.6,'#b6aa90','#988c74','#746a58');
    }
  },238+k,{rust:8,oil:k===1?3:0});},

  // 33. TARPED CARGO STACK (2x1, 2 variants: olive military tarp, ochre canvas)
  tarped_cargo:(v)=>{const k=(v|0)&1;return poiSprite('trpc'+k,54,36,6,g=>{
    const P=paIso(27,28);
    const tc=k?['#a68848','#866c36','#5e4a24']:['#667050','#50583e','#383e2c'];
    ell(g,27,29,22,6.5,'rgba(0,0,0,0.32)');
    // Exposed wooden pallets & protruding crate corner underneath
    paBox(g,P,0,0,0,22,12,1.8,'#8c6c46','#6e5234','#503a24',{ribs:6});
    paBox(g,P,8.2,2.2,1.8,5.2,5.6,5.2,'#9c7a4c','#7c5e3a','#5a4228',{planks:2});
    // Draped multi-tiered canvas tarp body
    paBox(g,P,-1.5,0,1.8,18.5,11.2,9.2,tc[0],tc[1],tc[2],{ow:0.65});
    paBox(g,P,-3.5,-0.5,10.5,11.5,8.4,4.2,tc[0],tc[1],tc[2],{ow:0.6});
    // Folded fabric highlight ridges & lashed hemp tie-down ropes
    mLine(g,P(-9,5.6,2.2),P(-6,5.6,10.8),0.65,'#c8b48a');
    mLine(g,P(1.5,5.6,2.2),P(0.5,5.6,10.8),0.65,'#c8b48a');
    mLine(g,P(-10.5,5.7,6.2),P(7.5,5.7,5.8),0.75,'#b89e6e');
    // Loose flapping tarp skirt corner
    poly(g,[P(7.5,5.6,10.8),P(10.8,5.8,3.6),P(7.5,5.6,1.8)],tc[1],'#14110e',0.5);
  },241+k,{rust:7});},

  // 34. RUSTED INDUSTRIAL MACHINERY WRECK (2x2, 3 variants: sheared turbine, compressor skid, gutted loader)
  mech_wreck:(v)=>{const k=((v|0)%3+3)%3;return poiSprite('mwrk'+k,68,52,8,g=>{
    const P=paIso(34,42);
    ell(g,34,44,28,8,'rgba(0,0,0,0.34)');
    // Dark leaked oil slick beneath wreck
    ell(g,37,43,16,4.8,'rgba(18,16,14,0.44)');
    // Heavy steel skid base frame
    paBox(g,P,0,0,0,24,14,2.4,'#4c4a48','#383634','#262422',{rivets:1});
    if(k===0){
      // Sheared industrial turbine / generator housing with exposed copper stator coils
      paHorizTank(g,P,-2,0,8.2,16,5.8,'#7c6c56','#5e5040','#3e342a',4);
      paBox(g,P,8.5,0,2.4,6.4,10.5,9.8,'#8c5834','#6e4226','#4c2c18',{ribs:4,rivets:1});
      // Exposed copper coil bundle & shattered gear wheel
      const cp=P(6.0,5.2,8.2);ell(g,cp[0],cp[1],3.2,3.4,'#9e5a32','#14110e',0.55);ell(g,cp[0],cp[1],1.6,1.7,'#2c241e');
      paCyl(g,P,-7,-2,13.6,1.4,6.2,'#6e6a64','#504c48','#363430');
      paWire(g,P,[8.5,5.2,6.0],[14,8.5,1.2],2.8,'#2c2a28');
    }else if(k===1){
      // Collapsed dual-tank compressor skid with broken manifold pipes & gauges
      paHorizTank(g,P,-1,-3.2,6.2,18,3.4,'#526c74','#3e545c','#28383e',3);
      paHorizTank(g,P,-1,3.2,6.2,18,3.4,'#8a6a38','#6a502a','#48361c',3);
      paBox(g,P,5,0,9.4,7.2,6.4,5.4,'#7a7872','#5e5c58','#42403e',{ribs:3,rivets:1});
      paGauge(g,P,8.7,1.2,12.2,1.3);
      mLine(g,P(-7,-3.2,9.6),P(2,0,12.6),1.3,'#6a6660');
      mLine(g,P(-7,3.2,9.6),P(2,0,12.6),1.3,'#7a5438');
    }else{
      // Gutted industrial forklift / yard loader chassis
      for(const wx of[-7,7]){const wp=P(wx,7.2,3.0);ell(g,wp[0],wp[1],3.6,3.6,'#22201e','#14110e',0.7);ell(g,wp[0],wp[1],1.5,1.5,'#b89030');}
      paBox(g,P,-2,0,3.2,16,10.5,7.2,'#b88c2e','#946e22','#684c16',{ribs:3,rivets:1});
      paHazard(g,P,'L',-2,5.3,4.2,11,2.0,5);
      // Bent roll-cage struts & front fork mast
      for(const[cx,cy]of[[-7,-4.5],[3,-4.5],[-7,4.5],[3,4.5]])mLine(g,P(cx,cy,10.4),P(cx,cy,18.5),1.2,'#3c3a38');
      paBox(g,P,-2,0,18.5,11,9.5,1.0,'#4c4a48','#383634','#262422');
      for(const fy of[-3.2,3.2]){
        mLine(g,P(7.5,fy,1.5),P(7.5,fy,19.5),1.6,'#3a3836');
        mLine(g,P(7.5,fy,2.2),P(15.5,fy,1.2),1.5,'#56524c');
      }
    }
  },243+k,{rust:22,oil:8,scorch:2});},

  // 35. RAILWAY BUFFER STOP (1x1 welded steel rail end bumper)
  rail_stop:(v)=>poiSprite('rstp',36,30,6,g=>{
    const P=paIso(18,23);
    ell(g,18,24,14,4,'rgba(0,0,0,0.3)');
    // Timber sleepers & twin rails ending at bumper
    for(const sx of[-8,-3,2,7])mLine(g,P(sx,-6.5,0),P(sx,6.5,0),1.3,'#58422e');
    mLine(g,P(-10,-4.2,0.5),P(8,-4.2,0.5),1.0,'#785438');
    mLine(g,P(-10,4.2,0.5),P(8,4.2,0.5),1.0,'#785438');
    // Welded steel A-frame angled struts
    for(const sy of[-4.2,4.2]){
      mLine(g,P(-6,sy,0.8),P(2,sy,9.2),1.6,'#52504c','#7c7872');
      mLine(g,P(7.5,sy,0.8),P(2,sy,9.2),1.6,'#44423e');
    }
    // Heavy red-and-white striped oak & steel buffer cross-beam
    paBox(g,P,2,0,7.2,2.6,12.5,3.2,'#a43c2c','#842e22','#5e2018',{rivets:1});
    paHazard(g,P,'R',3.4,0,7.5,10.5,2.4,4);
  },246,{rust:12}),

  // 36. INDUSTRIAL YARD FLOODLIGHT MAST (1x1 tall sodium light pole)
  yard_light:(v)=>poiSprite('ylgt',38,88,7,g=>{
    const P=paIso(19,79);
    ell(g,19,80,10,3,'rgba(0,0,0,0.32)');
    // Bolted concrete footing & electrical junction cabinet
    paBox(g,P,0,0,0,6.8,6.8,3.2,'#908a80','#746e66','#56524c',{rivets:1});
    paBox(g,P,2.8,1.5,6.5,3.4,2.8,5.2,'#6e726e','#565a56','#3c403c',{rivets:1});
    // Tapered rusted steel mast + ladder rungs
    mLine(g,P(0,0,3),P(0,0,66),2.4,'#5a5e60','#8a8e90');
    for(let z=14;z<60;z+=5.5)mLine(g,P(-2.2,0,z),P(0,0,z),0.65,'#484a4c');
    // Twin caged industrial sodium floodlight heads on crossbar
    mLine(g,P(-7.5,0,64),P(7.5,0,64),1.5,'#4e5254');
    for(const lx of[-6.2,6.2]){
      paBox(g,P,lx,1.0,63.2,4.2,3.0,3.2,'#6c7072','#525658','#383c3e');
      const gl=P(lx,2.6,64.4);
      ell(g,gl[0],gl[1],1.8,1.3,'#f2d896','#14110e',0.45);
    }
    paWire(g,P,[2.8,1.5,11.7],[0.8,0.5,63.5],1.2,'#2a2826');
  },247,{rust:14}),

  // 37. INDUSTRIAL ELECTRICAL SWITCHBOARD / CABLE BOX (2 variants)
  cable_box:(v)=>{const k=(v|0)&1;return poiSprite('cbox'+k,32,34,5,g=>{
    const P=paIso(16,27);
    ell(g,16,28,11,3.2,'rgba(0,0,0,0.3)');
    paBox(g,P,0,0,0,10.5,6.8,2.0,'#908a80','#746e66','#56524c');
    paBox(g,P,0,0,2.0,9.6,5.8,13.5,'#727874','#5a605c','#404644',{rivets:1});
    paGauge(g,P,-1.8,3.0,11.8,1.25);
    paGauge(g,P,1.8,3.0,11.8,1.25);
    paHazard(g,P,'L',0,3.0,4.0,7.2,1.8,4);
    // Conduit pipes dropping into ground trench
    for(const cx of[-3.2,3.2])mLine(g,P(cx,-3.2,14.5),P(cx,-3.2,0.5),1.1,'#4a4c4e');
    if(k===1)paWire(g,P,[4.8,0,12.5],[9.5,3.2,2.5],3.0,'#383430');
  },248+k,{rust:12,oil:2});},

  // 38. WELDED STEEL DOOR (requires Blowtorch)
  door_welded:(v)=>poiSprite('dwld',36,42,6,g=>{
    const P=paIso(18,34);
    ell(g,18,35,12,3.4,'rgba(0,0,0,0.34)');
    paBox(g,P,0,0,0,15,4.2,24,'#64686a','#4c5052','#34383a',{ribs:3,rivets:1});
    // Heavy diagonal welded steel cross-bars with slag beads
    mLine(g,P(-6.8,2.2,4),P(6.8,2.2,20),2.2,'#7c4c2c','#b87a48');
    mLine(g,P(-6.8,2.2,20),P(6.8,2.2,4),2.2,'#6e4226','#a86e40');
    for(const[wx,wz]of[[-6,5],[6,5],[-6,19],[6,19],[0,12]]){
      const p=P(wx,2.3,wz);ell(g,p[0],p[1],1.4,1.0,'#c88e48','#14110e',0.4);
    }
    paHazard(g,P,'L',0,2.25,1.2,13,2.0,5);
  },251,{rust:16,scorch:2}),

  // 39. CHAINED SECURITY GATE (requires Heavy Crowbar)
  door_chained:(v)=>poiSprite('dchn',36,42,6,g=>{
    const P=paIso(18,34);
    ell(g,18,35,12,3.4,'rgba(0,0,0,0.32)');
    // Steel security bar frame
    paBox(g,P,-6.8,0,0,1.8,3.2,24,'#5c6062','#44484a','#2e3234');
    paBox(g,P,6.8,0,0,1.8,3.2,24,'#5c6062','#44484a','#2e3234');
    paBox(g,P,0,0,22.2,15.2,3.2,1.8,'#64686a','#4c5052','#34383a');
    for(const bx of[-4.2,-1.6,1.6,4.2])mLine(g,P(bx,0,0.5),P(bx,0,22.2),1.2,'#505456','#808486');
    // Heavy rusted padlock & wrapped chain links across center
    mLine(g,P(-6.5,1.8,12),P(6.5,1.8,11.2),1.8,'#785234','#a87c54');
    mLine(g,P(-6.5,1.8,10.2),P(6.5,1.8,12.8),1.6,'#64442a','#926844');
    paBox(g,P,0,2.2,9.2,3.6,2.0,4.0,'#c49a34','#9a7624','#6c5218');
  },252,{rust:14}),

  // 40. COLLAPSED RUBBLE BLOCKADE (requires Scrap Charge)
  rubble_block:(v)=>poiSprite('rblk',44,36,6,g=>{
    const P=paIso(22,28);
    ell(g,22,29,18,5.4,'rgba(0,0,0,0.36)');
    // Heavy fallen concrete chunks, shattered brick & twisted rebar
    paBox(g,P,-4.5,1.5,0,10,8,7.5,'#8e887e','#726e66','#54504a');
    paBox(g,P,4.8,-1.0,0,9.5,9,9.5,'#989288','#7c766e','#5c5852');
    paBox(g,P,-0.5,-1.5,6.5,10.5,7.5,6.8,'#847e76','#6a665e','#4e4a44');
    paBox(g,P,2.5,3.2,0,7.5,5.5,5.0,'#8c543e','#6e402e','#4e2c20');
    // Protruding twisted rebar rods & snapped I-beam
    for(const[ax,ay,az,bx,by,bz]of[[-5,0,12,-10,2,18],[4,1,10,11,-2,16],[0,-2,13,3,2,20]]){
      mLine(g,P(ax,ay,az),P(bx,by,bz),1.0,'#7a4628','#a86840');
    }
  },253,{rust:12}),

  // 41. ELECTRONIC BLAST DOOR (Keycard / 4-Digit Passcode)
  door_blast:(v)=>poiSprite('dbls',38,44,6,g=>{
    const P=paIso(19,35);
    ell(g,19,36,13,3.6,'rgba(0,0,0,0.36)');
    // Heavy beveled bulkhead door frame + reinforced steel blast leaf
    paBox(g,P,0,0,0,16.5,5.0,26,'#5a6266','#424a4e','#2c3236',{rivets:1});
    paBox(g,P,0,0.6,1.2,13.0,4.2,23.2,'#70787c','#565e62','#3a4044',{ribs:2,rivets:1});
    paHazard(g,P,'L',0,2.8,1.6,12.2,2.2,5);
    // Glowing keypad / keycard reader terminal on right jamb
    paBox(g,P,6.2,2.8,11.5,2.6,1.4,4.2,'#2c3034','#202428','#16181a');
    const led=P(6.2,3.6,14.6);ell(g,led[0],led[1],0.95,0.95,'#e84c3c','#14110e',0.35);
    const scr=P(6.2,3.6,12.8);ell(g,scr[0],scr[1],0.85,0.65,'#68d8d0');
  },254,{rust:10}),

  // 42. ELECTRONIC SECURITY VAULT LOCKER (Guaranteed Rare/Legendary Loot)
  sec_locker:(v)=>poiSprite('slck',34,40,5,g=>{
    const P=paIso(17,32);
    ell(g,17,33,12,3.6,'rgba(0,0,0,0.34)');
    paBox(g,P,0,0,0,12.5,8.5,20.5,'#5e686c','#465054','#2e363a',{rivets:1});
    paHazard(g,P,'L',0,4.35,1.2,11.5,1.8,5);
    // Vault locking wheel & digital keypad
    const wh=P(-2.0,4.4,11.5);ell(g,wh[0],wh[1],2.6,2.8,'#3a3e42','#14110e',0.6);ell(g,wh[0],wh[1],1.1,1.2,'#c8a040');
    paBox(g,P,3.6,4.4,12.5,2.6,0.9,3.8,'#24282c','#1a1e22','#121416');
    const led=P(3.6,4.9,15.2);ell(g,led[0],led[1],0.85,0.85,'#68d8d0');
  },255,{rust:8}),

  // 43. ORGANIC HIVE NEST CORE (Central Boss Objective in Infested Landmarks)
  nest_core:(v)=>poiSprite('ncor',58,52,8,g=>{
    const P=paIso(29,42);
    ell(g,29,44,24,7.5,'rgba(36,68,20,0.44)');
    // Knotted chitinous hive base & ribbed bio-ribs
    paBox(g,P,0,0,0,20,18,5.5,'#4c4632','#3a3424','#262218');
    const r=mulberry(256);
    for(let k=0;k<10;k++){
      const ang=(k/10)*6.283,rad=6.5+r()*4;
      const bp=P(Math.cos(ang)*rad,Math.sin(ang)*rad,2.5);
      const tp=P(Math.cos(ang)*rad*0.5,Math.sin(ang)*rad*0.5,14+r()*6);
      mLine(g,bp,tp,2.2,'#564a34','#7c6c4c');
    }
    // Pulsing bioluminescent central hive egg/core sac
    const c=P(0,0,12.5);
    ell(g,c[0],c[1],9.5,11.2,'#5c7c2c','#14110e',0.85);
    ell(g,c[0]-1.5,c[1]-2.2,6.2,7.4,'#8ec840');
    ell(g,c[0]-2.2,c[1]-3.5,3.2,4.0,'#d4ff78');
    // Smaller satellite pustules
    for(const[sx,sy,sz,sr]of[[-7,5,6,3.2],[7.5,4,5.5,2.8],[0,8,5,3.4],[-5,-6,7,2.6]]){
      const sp=P(sx,sy,sz);ell(g,sp[0],sp[1],sr,sr*0.85,'#78b236','#14110e',0.55);ell(g,sp[0]-0.6,sp[1]-0.6,sr*0.45,sr*0.4,'#c8ff68');
    }
  },256,{rust:4}),

  // 44. HIVE SPORE SAC (Infested Zone Organic Prop)
  spore_sac:(v)=>{const k=(v|0)&1;return poiSprite('ssac'+k,30,30,5,g=>{
    const P=paIso(15,23);
    ell(g,15,24,10,3.2,'rgba(44,78,22,0.38)');
    const c=P(0,0,6.5);
    ell(g,c[0],c[1],6.2,7.0,k?'#5e7634':'#526c2c','#14110e',0.7);
    ell(g,c[0]-1.2,c[1]-1.5,3.6,4.2,'#96d244');
    ell(g,c[0]-1.6,c[1]-2.2,1.6,2.0,'#dcff82');
    for(const dx of[-4.5,4.2]){const p=P(dx,2.2,2.8);ell(g,p[0],p[1],2.2,2.4,'#4e622a','#14110e',0.5);}
  },257+k,{rust:3});},

  // 45. CHITIN & BONE HIVE MOUND (Infested Zone Prop)
  chitin_mound:(v)=>{const k=(v|0)&1;return poiSprite('cmnd'+k,34,26,5,g=>{
    const P=paIso(17,20);
    ell(g,17,21,13,3.8,'rgba(24,20,16,0.36)');
    paBox(g,P,0,0,0,12,10,4.8,'#544a38','#40382a','#2c261c');
    // Ribbed chitin plates & bleached bones jutting out
    for(const[ax,ay,bx,by,bz]of[[-4,2,-8,4,8],[4,-1,9,-3,7],[0,3,2,6,9]]){
      mLine(g,P(ax,ay,3),P(bx,by,bz),1.3,'#d4cab0','#ece4cc');
    }
    const sk=P(-2.5,3.2,5.6);ell(g,sk[0],sk[1],2.0,2.2,'#d8ceb6','#14110e',0.45);
  },259+k,{rust:6});}
};

function drawPoiArt(key,sx,sy,alpha,mir,sc,v){
  const fn=POI_ART[key];if(!fn)return null;
  const c=fn(v|0);if(!c)return null;
  sc=sc||1;const lw=c.lw*sc,lh=c.lh*sc,pad=c.pad*sc;
  const x=RP(sx-lw/2),y=RP(sy+4-lh+pad);
  if(alpha!==undefined&&alpha<1)ctx.globalAlpha=alpha;
  if(mir){ctx.save();ctx.translate(x+lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,lw,lh);ctx.restore();}
  else ctx.drawImage(c,x,y,lw,lh);
  ctx.globalAlpha=1;
  return{top:y,lw,lh};
}
