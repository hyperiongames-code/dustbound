// ---------- v8.9.7 vehicles: detailed iso wrecks, 22 kinds ----------
// Built in 3D (x = length, front at +x; y = width; z = up) and projected iso, so every
// panel, window, wheel and decal sits on its proper face. Rust, dirt, dents and broken
// glass are seeded per wreck.
const VCOL={red:'#8e3b2c',maroon:'#6a2c28',blue:'#4c6580',navy:'#33405a',teal:'#477670',sea:'#6a9890',mustard:'#b08836',yellow:'#c99a28',olive:'#5e6638',army:'#555c38',cream:'#c2b692',white:'#c4c0b4',grey:'#7a7a74',black:'#2a2a2c',orange:'#b05e2a',green:'#44603c',brown:'#684c34',tan:'#9e8862',silver:'#9a9a94',rose:'#9a5a4e'};
const RUSTC=['#6e3416','#8e4a22','#a8602e','#4e2410','#b87a46'];
const VGLASS=['#7a909a','#3a4a54','#1a2228'];
function vctx(g,ax,ay,r,dm){
  const P=(x,y,z)=>[ax+x-y,ay+(x+y)/2-z],pp=a=>a.map(p=>P(p[0],p[1],p[2]));
  const V={g,P,r,dm,pp,ra:[.9,1.5,2.2,2.9][dm],bp:[.3,.55,.8,.95][dm]};
  V.brk=()=>r()<V.bp;
  V.face=(pts,fill,lw)=>poly(g,pp(pts),fill,OL,lw===undefined?.5:lw);
  V.fill=(pts,fill)=>poly(g,pp(pts),fill);
  V.bb=s=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[a,b]of s){if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b;}return[x0,y0,x1-x0,y1-y0];};
  V.clip=(pts,fn)=>{const s=pp(pts);g.save();g.beginPath();g.moveTo(s[0][0],s[0][1]);for(const q of s)g.lineTo(q[0],q[1]);g.closePath();g.clip();fn(s);g.restore();};
  V.line=(pts,col,lw)=>{const s=pp(pts);g.strokeStyle=col;g.lineWidth=lw||.4;g.beginPath();g.moveTo(s[0][0],s[0][1]);for(const q of s)g.lineTo(q[0],q[1]);g.stroke();};
  V.rod=(pts,col,lw)=>{V.line(pts,OL,(lw||.8)+.6);V.line(pts,col,lw||.8);};
  // rust blooms, flaking paint, dust specks and the odd scratch, clipped to a face
  V.rust=(pts,amt,drip)=>{if(amt<=0)return;V.clip(pts,s=>{const[x,y,w,h]=V.bb(s),n=Math.round(w*h*.009*amt)+(r()<amt*.6?1:0);
    for(let i=0;i<n;i++){const cx=x+r()*w,cy=y+r()*h,rad=.8+r()*2.4*amt;
      // corroded patch: ragged dark blot, lighter crust specks, pits, and chipped paint around the rim
      const bl=[];for(let k=0;k<9;k++){const a=k/9*6.283,rr=rad*(.45+r()*.75);bl.push([cx+Math.cos(a)*rr*1.3,cy+Math.sin(a)*rr*.75]);}
      g.globalAlpha=.75;poly(g,bl,RUSTC[3]);g.globalAlpha=.85;
      for(let k=0;k<rad*rad*3;k++){const a=r()*6.283,d=Math.sqrt(r())*rad;g.fillStyle=RUSTC[Math.floor(r()*3)+(r()<.25?2:0)];g.fillRect(cx+Math.cos(a)*d*1.2,cy+Math.sin(a)*d*.7,.3+r()*.4,.25+r()*.3);}
      g.globalAlpha=1;for(let k=0;k<rad*1.5;k++){const a=r()*6.283,d=r()*rad*.8;g.fillStyle='#2a1208';g.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.6,.3,.3);}
      g.fillStyle='rgba(240,230,210,0.35)';for(let k=0;k<rad*2;k++){const a=r()*6.283,d=rad*(1+r()*.5);g.fillRect(cx+Math.cos(a)*d*1.2,cy+Math.sin(a)*d*.7,.35,.25);}
      if(drip&&r()<.7){g.globalAlpha=.55;const k2=1+Math.floor(r()*3);for(let k=0;k<k2;k++){const dx=cx+(r()-.5)*rad*1.6,len=2+r()*5*amt;g.fillStyle=lgrad(g,dx,cy,dx,cy+len,[RUSTC[1],'rgba(110,52,22,0)']);g.fillRect(dx-.2,cy,.4+r()*.3,len);}g.globalAlpha=1;}}
    for(let i=0;i<w*h*.05;i++){g.fillStyle=r()<.55?'rgba(255,240,215,0.15)':'rgba(25,14,6,0.2)';g.fillRect(x+r()*w,y+r()*h,.25+r()*.5,.22+r()*.25);}
    if(r()<.5*amt){g.strokeStyle='rgba(235,225,205,0.32)';g.lineWidth=.25;g.beginPath();const sx=x+r()*w,sy=y+r()*h;g.moveTo(sx,sy);g.lineTo(sx+3+r()*5,sy+(r()-.5)*2);g.stroke();}});};
  V.fade=(pts)=>V.clip(pts,s=>{const[x,y,w,h]=V.bb(s);for(let k=0;k<2;k++){const cx=x+r()*w,cy=y+r()*h,rr=Math.max(w,h)*(.25+r()*.3),gr=g.createRadialGradient(cx,cy,0,cx,cy,rr);gr.addColorStop(0,'rgba(255,248,230,0.16)');gr.addColorStop(1,'rgba(255,248,230,0)');g.fillStyle=gr;g.fillRect(x,y,w,h);}});
  V.glass=(q,broken)=>{const s=pp(q),[x,y,w,h]=V.bb(s);
    poly(g,s,null,'#100e0c',1.1);
    poly(g,s,broken?'#111518':lgrad(g,x,y,x+w*.35,y+h,VGLASS));
    V.clip(q,()=>{if(!broken){g.strokeStyle='rgba(225,238,242,0.32)';g.lineWidth=.7;g.beginPath();g.moveTo(x+w*.2,y+h);g.lineTo(x+w*.5,y);g.stroke();g.lineWidth=.3;g.beginPath();g.moveTo(x+w*.38,y+h);g.lineTo(x+w*.66,y);g.stroke();
        for(let i=0;i<w*h*.12;i++){g.fillStyle='rgba(170,150,120,0.2)';g.fillRect(x+r()*w,y+h*.55+r()*h*.45,.3+r()*.5,.3);}}
      else{const cx=x+w*(.3+r()*.4),cy=y+h*(.3+r()*.4);g.fillStyle='rgba(110,130,140,0.35)';
        for(let k=0;k<5;k++){const a=r()*6.28;g.beginPath();g.moveTo(x+(r()<.5?0:w),y+r()*h);g.lineTo(cx+Math.cos(a)*w*.2,cy+Math.sin(a)*h*.2);g.lineTo(x+r()*w,y+(r()<.5?0:h));g.fill();}
        g.strokeStyle='rgba(170,190,200,0.6)';g.lineWidth=.25;for(let k=0;k<8;k++){let px=cx,py=cy;const a=r()*6.28;g.beginPath();g.moveTo(px,py);for(let j=0;j<3;j++){px+=Math.cos(a+(r()-.5))*w*.18;py+=Math.sin(a+(r()-.5))*h*.18;g.lineTo(px,py);}g.stroke();}}});};
  // extrude a side profile [[x,z,tag]...] across y0..y1; tags on a point colour the segment that starts there
  V.extY=(prof,y0,y1,col,o={})=>{
    for(let i=0;i<prof.length-1;i++){const a=prof[i],b=prof[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;if(nx+nz<=.05)continue;
      const q=[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],t=a[2],f=.78+.36*Math.max(0,nz)/(Math.max(0,nx)+Math.max(0,nz));
      V.face(q,t==='k'?'#22201d':t==='c'?dk(o.c2,f):dk(col,f));
      if(t==='g'||t==='gb'){const e=.1,yi=Math.min(.9,(y1-y0)*.1);V.glass([[a[0]+dx*e,y0+yi,a[1]+dz*e],[b[0]-dx*e,y0+yi,b[1]-dz*e],[b[0]-dx*e,y1-yi,b[1]-dz*e],[a[0]+dx*e,y1-yi,a[1]+dz*e]],t==='gb'||V.brk());}
      else if(t!=='k'&&o.rust!==0){if(nz>.5)V.fade(q);V.rust(q,(o.rust??V.ra)*(nz>.5?1:.6),nz<=.5);}
      if((t==='g'||t==='gb')&&nx>.4){const zA=a[1]+dz*.82,xA=a[0]+dx*.82;for(const yy of[y0+(y1-y0)*.3,y0+(y1-y0)*.68])V.rod([[xA,yy,zA],[xA-dx*.25,yy-(y1-y0)*.22,zA-dz*.25]],'#2a2724',.3);}}
    const side=prof.map(p=>[p[0],y1,p[1]]),ss=pp(side),[bx,by,bw,bh]=V.bb(ss);
    poly(g,ss,lgrad(g,bx,by,bx,by+bh,[dk(col,1.06),col,dk(col,.86)]),OL,.5);
    if(o.rust!==0){V.rust(side,o.rust??V.ra,1);if(o.patch!==0&&r()<.25*dm){const px=bx;const xs=prof.map(p=>p[0]),xa=Math.min(...xs),xb=Math.max(...xs),zs=prof.map(p=>p[1]),za=Math.min(...zs);const x0=xa+(xb-xa)*(.2+r()*.4),pc=['#7a7a72','#5a6670','#8a6a4a','#6a6e50'][Math.floor(r()*4)];
      V.clip(side,()=>{poly(g,pp([[x0,y1+.01,za],[x0+(xb-xa)*.22,y1+.01,za],[x0+(xb-xa)*.22,y1+.01,za+20],[x0,y1+.01,za+20]]),pc,OL,.35);V.rust([[x0,y1+.01,za],[x0+(xb-xa)*.22,y1+.01,za],[x0+(xb-xa)*.22,y1+.01,za+20],[x0,y1+.01,za+20]],o.rust??V.ra,1);});}}
    const S=(x,z)=>[x,y1+.02,z],pt=a=>a.map(p=>S(p[0],p[1]));
    const part={y0,y1,side,S,
      poly:(a,c,st)=>poly(g,pp(pt(a)),c,st?OL:null,.4),
      win:(a,b)=>V.glass(pt(a),b===undefined?V.brk():b),
      line:(a,c,lw)=>V.line(pt(a),c||'rgba(20,14,10,0.75)',lw||.35),
      seam:(x,z0,z1)=>{V.line([S(x,z0),S(x,z1)],'rgba(15,10,8,0.8)',.35);V.line([S(x+.35,z0),S(x+.35,z1)],'rgba(255,240,220,0.18)',.25);},
      handle:(x,z)=>poly(g,pp(pt([[x-1,z+.35],[x+.6,z+.35],[x+.6,z-.3],[x-1,z-.3]])),'#24211e',null),
      rust:(a,amt)=>V.rust(pt(a),amt??V.ra),
      dirt:(x0,x1,z0,hh)=>{for(let k=0;k<3;k++)poly(g,pp(pt([[x0,z0],[x1,z0],[x1,z0+hh*(1-k*.3)],[x0,z0+hh*(1-k*.3)]])),'rgba(70,50,30,0.16)');},
      holes:(n,x0,x1,z0,z1)=>{for(let k=0;k<n;k++){const p=P(...S(x0+r()*(x1-x0),z0+r()*(z1-z0)));ell(g,p[0],p[1],.42,.42,'#120e0b');ell(g,p[0]-.15,p[1]-.15,.18,.18,'rgba(220,210,190,0.4)');}}};
    return part;};
  // box: visible faces are top, front (+x) and side (+y)
  V.box=(x0,x1,y0,y1,z0,z1,col,o={})=>{const T=[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],F=[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],S=[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];
    V.face(T,dk(col,1.13),o.lw);V.face(F,dk(col,.78),o.lw);V.face(S,col,o.lw);const a=o.rust??V.ra;if(a>0){V.fade(T);V.rust(T,a);V.rust(F,a*.6,1);V.rust(S,a,1);}return{T,F,S};};
  // convex cross-section [[y,z]...] extruded along x (tanks, tarps)
  V.extX=(sec,x0,x1,col,o={})=>{const n=sec.length;
    for(let i=0;i<n;i++){const a=sec[i],b=sec[(i+1)%n],dy=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dy,dz)||1,ny=dz/l,nz=-dy/l;if(ny+nz<=0)continue;
      const f=.8+.34*Math.max(0,nz)-.06*Math.max(0,ny),c=dk(col,f),q=[[x0,a[0],a[1]],[x1,a[0],a[1]],[x1,b[0],b[1]],[x0,b[0],b[1]]];poly(g,pp(q),c,c,.35);if(o.rust!==0)V.rust(q,(o.rust??V.ra)*.8);}
    const cap=sec.map(p=>[x1,p[0],p[1]]);V.face(cap,dk(col,.74));if(o.rust!==0)V.rust(cap,(o.rust??V.ra)*.6);
    // silhouette edges
    for(let i=0;i<n;i++){const a=sec[(i+n-1)%n],b=sec[i],c=sec[(i+1)%n];const v1=(b[1]-a[1])+(a[0]-b[0])*-1,v2=(c[1]-b[1])+(b[0]-c[0])*-1;
      const vis1=((b[1]-a[1])-(b[0]-a[0]))>0,vis2=((c[1]-b[1])-(c[0]-b[0]))>0;if(vis1!==vis2)V.line([[x0,b[0],b[1]],[x1,b[0],b[1]]],OL,.5);}
    return{ring:(x,col2,lw)=>{const pts=[];for(let i=0;i<n;i++){const a=sec[i],b=sec[(i+1)%n];if(((b[1]-a[1])-(b[0]-a[0]))>0){pts.push([x,a[0],a[1]],[x,b[0],b[1]]);}}for(let i=0;i<pts.length;i+=2)V.line([pts[i],pts[i+1]],col2||'rgba(20,14,10,0.7)',lw||.5);}};};
  // wheel in the x-z plane at width y; flat tyres sag, inner tyres for duals
  V.wheel=(x,y,R,o={})=>{
    // stripped: the wheel is gone, the axle hub rests on a cinder block
    if(!o.dual&&(o.miss??(r()<[0,.14,.28,.42][dm]))){V.box(x-1.6,x+1.6,y-2,y,0,R*.46,'#7e786c',{rust:0,lw:.4});V.line([[x-1.5,y+.01,R*.24],[x+1.5,y+.01,R*.24]],'rgba(40,36,30,0.6)',.25);
      const dr=[],hb=[];for(let k=0;k<16;k++){const t=k/16*6.2832;dr.push([x+Math.cos(t)*R*.55,y+.02,R+Math.sin(t)*R*.55]);hb.push([x+Math.cos(t)*R*.22,y+.04,R+Math.sin(t)*R*.22]);}
      V.face(dr,'#5e3a22',.45);V.rust(dr,2.6);V.face(hb,'#2a1a10',.3);for(let k=0;k<5;k++){const t=k/5*6.28,p=P(x+Math.cos(t)*R*.38,y+.05,R+Math.sin(t)*R*.38);g.fillStyle='#8a6a4a';g.fillRect(p[0]-.2,p[1]-.2,.45,.45);}return;}
    const flat=o.flat??(r()<[.08,.25,.5,.8][dm]),zc=flat?R*.84:R,N=24;
    const circ=(rad,yy,clampZ)=>{const a=[];for(let k=0;k<N;k++){const t=k/N*6.2832;let z=zc+Math.sin(t)*rad;if(clampZ&&z<0)z=0;a.push([x+Math.cos(t)*rad,yy,z]);}return a;};
    const th=o.dual?3.4:1.8;
    for(let k=0;k<=4;k++){const yy=y-th+th*k/4;poly(g,pp(circ(R,yy,1)),k===0?'#100e0c':'#1a1816',k===0?OL:null,.5);}
    V.face(circ(R,y,1),'#24221f',.5);
    V.line(circ(R*.86,y+.01,1).concat([circ(R*.86,y+.01,1)[0]]),'rgba(70,64,56,0.6)',.3);
    if(o.dual)V.line(circ(R*.97,y-th*.5,1).slice(N*.45,N*.95),'rgba(70,64,56,0.5)',.35);
    if(!o.nohub){const rim=circ(R*.58,y+.03);V.face(rim,o.rim||'#6e6a62',.35);V.rust(rim,1.3);
      V.fill(circ(R*.4,y+.05),'rgba(0,0,0,0.25)');V.face(circ(R*.2,y+.06),'#3a3632',.25);
      for(let k=0;k<5;k++){const t=k/5*6.28+.3,p=P(x+Math.cos(t)*R*.32,y+.07,zc+Math.sin(t)*R*.32);g.fillStyle='#2a2622';g.fillRect(p[0]-.25,p[1]-.25,.5,.5);}}
    const hl=circ(R*.95,y+.02).slice(Math.round(N*.3),Math.round(N*.45));if(hl.length>1)V.line(hl,'rgba(160,150,135,0.35)',.35);};
  // wheel arch cut into a side part
  V.arch=(part,x,R,flare)=>{const a=[];for(let k=0;k<=14;k++){const t=-.3+k/14*(Math.PI+.6);a.push([x+Math.cos(t)*(R+1.1),part.y1+.02,R+Math.sin(t)*(R+1.1)]);}
    V.clip(part.side,()=>{V.fill(a,'#0c0a08');});
    if(flare){const b=[];for(let k=0;k<=14;k++){const t=k/14*Math.PI;b.push([x+Math.cos(t)*(R+1.6),part.y1+.05,R+Math.sin(t)*(R+1.6)]);}V.line(b,'#1e1c19',1);}};
  // front fascia on the plane x=xf: grille, lamps, bumper
  V.front=(xf,zb,zt,w,o={})=>{const X=xf+.03,gw=o.gw??w-3.6,gz0=zb+(o.gzb??1.4),gz1=zt-(o.gzt??1.2);
    const gr=[[X,-gw,gz0],[X,gw,gz0],[X,gw,gz1],[X,-gw,gz1]];V.face(gr,'#1a1816',.4);
    for(let k=1;k<(o.slats??4);k++){const z=gz0+(gz1-gz0)*k/(o.slats??4);V.line([[X,-gw+.3,z],[X,gw-.3,z]],o.chrome?'#8a8780':'#3a3734',.35);}
    if(o.chrome)V.face(gr,null,.7);
    for(const s of[-1,1]){const yc=s*(w-1.9),hz=o.lz??gz1-.6,hb=r()<V.bp;const lq=[[X,yc-1.1,hz-.75],[X,yc+1.1,hz-.75],[X,yc+1.1,hz+.75],[X,yc-1.1,hz+.75]];
      V.face(lq,hb?'#2a2622':'#d8cfa2',.4);if(!hb)V.fill([[X,yc-.5,hz],[X,yc+.2,hz],[X,yc+.2,hz+.5],[X,yc-.5,hz+.5]],'#fff6d6');
      V.face([[X,yc-1,hz-1.6],[X,yc+1,hz-1.6],[X,yc+1,hz-.95],[X,yc-1,hz-.95]],'#b0702a',.3);}
    if(o.bumper!==0){const bc=o.bc||'#86827a';V.box(xf-.3,xf+1,-w-.2,w+.2,zb-.6,zb+1.3,bc,{rust:V.ra*1.2,lw:.45});if(r()<.75){V.face([[xf+1.02,-1.6,zb-.3],[xf+1.02,1.6,zb-.3],[xf+1.02,1.6,zb+1.1],[xf+1.02,-1.6,zb+1.1]],['#d8d0b4','#e0c870','#c8d0d8'][Math.floor(r()*3)],.3);V.line([[xf+1.03,-1.1,zb+.4],[xf+1.03,1.1,zb+.4]],'#3a3a5a',.35);}}};
  V.mirror=(x,y,z)=>{V.rod([[x,y-.6,z],[x+.4,y+.5,z+.4]],'#3a3632',.35);V.box(x,x+.7,y+.4,y+1.6,z,z+1.6,'#2a2724',{rust:0,lw:.35});};
  V.shadow=(L,W)=>{const h=L/2+1.2,w=W/2+1.2;V.fill([[-h,-w,0],[h,-w,0],[h,w,0],[-h,w,0]],'rgba(0,0,0,0.2)');V.fill([[-h+1.5,-w+1.5,0],[h-1,-w+1.5,0],[h-1,w-.6,0],[-h+1.5,w-.6,0]],'rgba(0,0,0,0.22)');};
  V.tail=(part,x,z0,z1)=>{part.poly([[x,z0],[x+.9,z0],[x+.9,z1],[x,z1]],'#7e2a1e',1);part.poly([[x+.15,z1-.6],[x+.7,z1-.6],[x+.7,z1-.2],[x+.15,z1-.2]],'#c86a4a');};
  return V;}

// generic passenger body: far wheels, underbody, lower shell, arches, fascia, near wheels, cabin, glass
function vBody(V,s){const h=V.L/2,w=V.W/2,col=s.col||V.col,R=s.R,zb=s.zb;
  for(const x of s.wh)V.wheel(x,-w+1.9,R,{dual:s.dual&&x<0,rim:s.rim});
  V.box(-h+2.5,h-2.5,-w+1.6,w-1.6,R*.45,zb+.3,'#1b1916',{rust:0});
  if(s.pre)s.pre();
  const lo=V.extY(s.low,-w,w,s.lcol||col,{c2:s.c2});
  lo.dirt(-h,h,zb,3.2);
  if(s.loDec)s.loDec(lo);
  for(const x of s.wh)V.arch(lo,x,R,s.flare);
  if(s.tailX!==0)V.tail(lo,-h,s.tz0??zb+4,s.tz1??zb+5.6);
  V.front(h,zb,s.fz,w,s.fo||{});
  for(const x of s.wh)V.wheel(x,w-.6,R,{dual:s.dual&&x<0,rim:s.rim});
  if(s.mud)for(const x of s.wh)if(x<0)lo.poly([[x-R-1.4,zb-.2],[x-R-.6,zb-.2],[x-R-.6,.6],[x-R-1.4,.6]],'#1a1816',1);
  let cab=null;
  if(s.cab){cab=V.extY(s.cab,-w+s.ins,w-s.ins,s.ccol||col,{c2:s.c2});for(const p of s.wins||[])cab.win(p);if(s.cabDec)s.cabDec(cab);}
  else for(const p of s.wins||[])lo.win(p);
  if(s.mir)V.mirror(s.mir[0],w-(s.cab?s.ins:0),s.mir[1]);
  if(s.post)s.post(lo,cab);
  return{lo,cab};}
// conventional truck cab (front at x1)
function vTruckCab(V,x0,x1,col,o={}){const w=V.W/2,y=w-.9,R=o.R||4.6,rf=o.roof||21.4,hz=o.hz||14.6,wz=hz+1;
  const prof=[[x0,5],[x0,rf-.8],[x0+.8,rf],[x0+5.2,rf,'g'],[x0+(o.flatWs?5.8:6.8),wz],[x1-1.4,hz],[x1,hz-1.6],[x1,5]];
  const p=V.extY(prof,-y,y,col);p.dirt(x0,x1,5,3);
  V.arch(p,x1-5.8,R,1);
  p.win([[x0+1,wz+.6],[x0+1,rf-.9],[x0+4.8,rf-.9],[x0+(o.flatWs?5.3:6),wz+.6]]);
  p.seam(x0+.6,5.6,rf-1);p.seam(x0+6.6,5.6,wz);p.handle(x0+1.8,wz-1.2);
  p.line([[x0+6.9,wz-.2],[x1-1.6,hz-.4]],'rgba(255,240,220,0.15)',.3);
  for(let k=0;k<4;k++)p.line([[x1-4.6+k*.8,hz-1.4],[x1-4.6+k*.8,hz-3.4]],'rgba(15,10,8,0.6)',.3);
  V.box(x0+.8,x0+6,y,y+1.4,5,6.2,'#2a2724',{rust:.4,lw:.4});// step
  V.front(x1,5,hz-1.6,y,{gw:y-2.6,chrome:o.chrome,slats:6,bc:o.bc});
  V.wheel(x1-5.8,y+.3,R,{rim:o.rim});
  V.mirror(x0+6.2,y,wz+1.6);
  return p;}

const VK={
  sedan:{L:36,W:15,H:17,cols:['maroon','blue','cream','grey','green','tan','sea'],f:V=>{const c=V.cv%2;vBody(V,{zb:3,R:3.6,wh:[-11,11.2],fz:8,
    low:[[-18,3],[-18,8.4],[-17,9.6],[-12.4,10],[7.6,10],[16.4,9.3],[18,8],[18,3]],
    cab:[[-12.4,10],[-8.8,15.2],[2.8,15.2,'g'],[7.6,10]],ins:1.2,
    wins:[[[-11.2,10.7],[-8.4,14.4],[-3.4,14.4],[-3.4,10.7]],[[-2.6,10.7],[-2.6,14.4],[2.4,14.4],[6.2,10.7]]],mir:[6.4,10],
    loDec:p=>{p.line([[-17.6,7.2],[17.6,7.2]],'rgba(20,14,10,0.55)',.4);if(c)p.line([[-17.6,6.6],[17.6,6.6]],'#b8b2a4',.35);for(const x of[-11.8,-3,6.6])p.seam(x,3.8,9.9);p.handle(-4.6,8.6);p.handle(4.8,8.6);if(V.dm)p.holes(V.dm*3,-10,8,5,9.5);}});}},
  hatch:{L:31,W:14.5,H:17,cols:['red','yellow','blue','white','orange','teal'],f:V=>vBody(V,{zb:3,R:3.4,wh:[-9.4,9.8],fz:7.8,
    low:[[-15.5,3],[-15.5,9.4],[-15,10],[6.4,10],[13.8,9.2],[15.5,7.8],[15.5,3]],
    cab:[[-15.2,10],[-13.9,15.6],[2,15.6,'g'],[6.4,10]],ins:1.1,
    wins:[[[-14.1,10.7],[-13,14.8],[-7.8,14.8],[-7.8,10.7]],[[-7,10.7],[-7,14.8],[1.6,14.8],[5.1,10.7]]],mir:[5.4,10],
    loDec:p=>{p.poly([[-15.3,4.2],[15.3,4.2],[15.3,5.4],[-15.3,5.4]],'#2a2724');p.seam(-7.4,4,9.9);p.seam(5.4,4,9.9);p.handle(-6,8.4);},
    cabDec:c=>{V.box(-12,-4,-1,1,15.6,16,'#3a3632',{rust:0,lw:.3});}})},
  wagon:{L:38,W:15,H:17,cols:['cream','tan','blue','green','brown'],f:V=>vBody(V,{zb:3,R:3.6,wh:[-12,12],fz:7.8,
    low:[[-19,3],[-19,9.6],[-18.4,10],[7.6,10],[17.2,9.2],[19,7.8],[19,3]],
    cab:[[-18.8,10],[-18,15.4],[3,15.4,'g'],[7.6,10]],ins:1.2,
    wins:[[[-17.6,10.7],[-17,14.6],[-11.8,14.6],[-11.8,10.7]],[[-11,10.7],[-11,14.6],[-3.4,14.6],[-3.4,10.7]],[[-2.6,10.7],[-2.6,14.6],[2.6,14.6],[6.2,10.7]]],mir:[6.4,10],
    loDec:p=>{p.poly([[-18.6,5],[16.6,5],[16.6,9.2],[-18.6,9.2]],'#6e4a2c',1);
      for(let k=0;k<12;k++){const z=5.4+V.r()*3.4;p.line([[-18.4+V.r()*4,z],[-6+V.r()*22,z+(V.r()-.5)*.3]],'rgba(40,24,12,0.55)',.25);}
      p.poly([[-18.6,8.6],[16.6,8.6],[16.6,9.2],[-18.6,9.2]],'#c2a878');p.poly([[-18.6,5],[16.6,5],[16.6,5.5],[-18.6,5.5]],'#c2a878');
      for(const x of[-11.4,-3])p.seam(x,3.8,9.9);p.handle(-4.6,8.2);p.handle(4.8,8.2);p.rust([[-18.6,5],[16.6,5],[16.6,9.2],[-18.6,9.2]],.6);},
    cabDec:c=>{for(const y of[-4.4,4.4]){V.rod([[-17,y,15.4],[-17,y,16.4],[1,y,16.4],[1,y,15.4]],'#6a665e',.45);}}})},
  coupe:{L:35,W:15,H:15,cols:['red','teal','yellow','black','sea','orange'],f:V=>vBody(V,{zb:2.8,R:3.6,wh:[-10.6,11],fz:7.4,
    low:[[-17.5,2.8],[-17.5,8.2],[-16.8,9.2],[-11.5,9.4],[6.6,9.4],[16,8.8],[17.5,7.4],[17.5,2.8]],
    cab:[[-11.5,9.4],[-4.8,13.8],[1.6,13.8,'g'],[6.6,9.4]],ins:1.3,
    wins:[[[-9.6,10.1],[-4.4,13.2],[1.3,13.2],[5.4,10.1]]],mir:[5.6,9.4],
    loDec:p=>{p.seam(-6.2,3.6,9.3);p.seam(5.8,3.6,9.3);p.handle(-4.8,8);p.line([[-17.2,6.4],[17.2,6.4]],'#c4bfb2',.3);},
    post:()=>{for(const y of[-2.2,1.2])V.fill([[8,y,9.38],[15.6,y,8.86],[15.6,y+1,8.86],[8,y+1,9.38]],'rgba(230,225,210,0.55)');}})},
  muscle:{L:36,W:15.5,H:15,cols:['orange','black','yellow','blue','red'],f:V=>{const sc=V.cv%2?'#e0d8c4':'#1e1c1a';vBody(V,{zb:2.8,R:3.9,wh:[-11,11.4],fz:7.6,flare:1,rim:'#8a8478',
    low:[[-18,2.8],[-18,8.6],[-17.2,9.6],[-10.4,9.8],[5.6,9.8],[16.4,9.2],[18,7.6],[18,2.8]],
    cab:[[-10.4,9.8],[-5.2,14],[1.2,14,'g'],[5.6,9.8]],ins:1.4,
    wins:[[[-9,10.5],[-4.8,13.4],[.9,13.4],[4.4,10.5]]],mir:[4.6,9.8],
    loDec:p=>{p.seam(-6,3.6,9.7);p.seam(5.2,3.6,9.7);p.handle(-4.6,8.4);for(let k=0;k<3;k++)p.line([[7+k*.9,6.6],[8+k*.9,8.4]],'rgba(15,10,8,0.7)',.35);},
    post:(lo,cab)=>{for(const y of[-2.4,.8]){V.fill([[5.8,y,9.78],[16.2,y,9.22],[16.2,y+1.4,9.22],[5.8,y+1.4,9.78]],sc);V.fill([[-5,y,14.02],[1,y,14.02],[1,y+1.4,14.02],[-5,y+1.4,14.02]],sc);V.fill([[-17,y,9.62],[-10.6,y,9.82],[-10.6,y+1.4,9.82],[-17,y+1.4,9.62]],sc);}
      V.box(8.6,12,-1.4,1.4,9.6,10.8,dk(V.col,.9),{lw:.35});V.face([[12.02,-1,9.7],[12.02,1,9.7],[12.02,1,10.6],[12.02,-1,10.6]],'#141210',.3);
      V.box(-18,-16.4,-6.6,6.6,9.6,10.4,'#2a2724',{rust:0,lw:.35});}});}},
  suv:{L:36,W:16,H:20,cols:['green','olive','white','black','maroon','tan'],f:V=>vBody(V,{zb:4,R:4.2,wh:[-11.4,11.4],fz:9.6,flare:1,
    low:[[-18,4],[-18,11],[-17.4,11.8],[8,11.8],[16.6,11.2],[18,9.6],[18,4]],
    cab:[[-17.6,11.8],[-17.2,18.6],[3,18.6,'g'],[8,11.8]],ins:1,
    wins:[[[-16.6,12.5],[-16.4,17.8],[-11.6,17.8],[-11.6,12.5]],[[-10.8,12.5],[-10.8,17.8],[-3.4,17.8],[-3.4,12.5]],[[-2.6,12.5],[-2.6,17.8],[2.6,17.8],[6.8,12.5]]],mir:[7,11.8],
    loDec:p=>{p.poly([[-18,4],[18,4],[18,6.2],[-18,6.2]],'#2a2826',1);p.rust([[-18,4],[18,4],[18,6.2],[-18,6.2]],.5);for(const x of[-11,-3])p.seam(x,6.2,11.7);p.handle(-4.4,10.4);p.handle(4.6,10.4);},
    post:()=>{for(const y of[-5.4,5.4])V.rod([[-15,y,18.6],[-15,y,19.8],[1,y,19.8],[1,y,18.6]],'#4a4640',.5);for(const x of[-12,-6,-1])V.line([[x,-5.4,19.8],[x,5.4,19.8]],'#3a3632',.4);
      if(V.r()<.6){V.box(-11,-5,-3,3,19.8,22,'#5e5a40',{lw:.35});V.line([[-11,0,22],[-5,0,22]],'#2a2620',.3);}
      for(const y of[-6,6])V.rod([[18.6,y*.9,5],[19.6,y*.9,6],[19.6,y*.9,10]],'#3a3632',.6);V.rod([[19.6,-5.4,9.4],[19.6,5.4,9.4]],'#3a3632',.6);}})},
  pickup:{L:38,W:15.5,H:18,cols:['red','blue','brown','white','teal','mustard'],f:V=>{const w=V.W/2;vBody(V,{zb:4,R:4,wh:[-12,12],fz:8.6,flare:1,
    low:[[-19,4],[-19,10.6],[7.4,10.6],[17.4,10],[19,8.6],[19,4]],
    cab:[[-6.2,10.6],[-5.6,17],[2.6,17,'g'],[7.4,10.6]],ins:1.1,
    wins:[[[-5,11.3],[-5,16.2],[2.2,16.2],[6,11.3]]],mir:[6.2,10.6],
    loDec:p=>{p.seam(-6.6,4.6,10.5);p.seam(7,4.6,10.5);p.handle(-4.8,9.4);p.line([[-18.6,9.6],[-6.8,9.6]],'rgba(15,10,8,0.5)',.3);},
    post:()=>{const x0=-18.4,x1=-6.8,ya=-w+.7,yb=w-.7,zt=10.6,zf=6;
      V.clip([[x0,ya,zt],[x1,ya,zt],[x1,yb,zt],[x0,yb,zt]],()=>{V.fill([[x0,ya,zf],[x1,ya,zf],[x1,yb,zf],[x0,yb,zf]],'#26221e');
        for(let y=ya+1;y<yb;y+=1.6)V.line([[x0,y,zf],[x1,y,zf]],'#3a342e',.4);
        V.face([[x0,ya,zf],[x1,ya,zf],[x1,ya,zt],[x0,ya,zt]],dk(V.col,.5),.3);V.face([[x0,ya,zf],[x0,yb,zf],[x0,yb,zt],[x0,ya,zt]],dk(V.col,.62),.3);
        if(V.r()<.7){V.wheel(-13,2.6,3,{flat:1,nohub:0});}if(V.r()<.6)V.box(-11.6,-8,-5,-1.2,zf,zf+3,'#6a5a3a',{lw:.35});});
      for(const y of[ya,yb])V.line([[x0,y,zt],[x1,y,zt]],'#141210',.6);V.line([[x0,ya,zt],[x0,yb,zt]],'#141210',.6);}});}},
  jeep:{L:30,W:14,H:17,cols:['army','tan','olive','red','sea'],f:V=>{const w=V.W/2;vBody(V,{zb:4.4,R:4.2,wh:[-9.4,9.6],fz:8.4,flare:1,mud:0,
    low:[[-15,4.4],[-15,10.2],[3.4,10.2],[13.6,9.8],[15,8.4],[15,4.4]],
    fo:{gw:3.2,slats:7,gzb:1,gzt:.6},
    loDec:p=>{p.line([[-14.6,9.2],[14.6,9.2]],'rgba(15,10,8,0.5)',.35);p.poly([[-6,6.8],[2.6,6.8],[2.6,10.1],[-6,10.1]],'#141210');p.line([[-6,9.2],[2.6,9.2]],'#2a2622',.3);
      for(let k=0;k<4;k++)p.line([[7+k*1.2,8.6],[7+k*1.2,6.2]],'rgba(15,10,8,0.6)',.3);},
    post:()=>{const x0=-14.2,x1=3.2,ya=-w+.8,yb=w-.8,zt=10.2,zf=6;
      V.clip([[x0,ya,zt],[x1,ya,zt],[x1,yb,zt],[x0,yb,zt]],()=>{V.fill([[x0,ya,zf],[x1,ya,zf],[x1,yb,zf],[x0,yb,zf]],'#2a2622');V.face([[x0,ya,zf],[x1,ya,zf],[x1,ya,zt],[x0,ya,zt]],dk(V.col,.5),.3);V.face([[x0,ya,zf],[x0,yb,zf],[x0,yb,zt],[x0,ya,zt]],dk(V.col,.6),.3);
        V.box(-12.6,-7.6,ya+.6,yb-.6,zf,zf+2.6,'#4a3a2a',{rust:0,lw:.35});V.box(-13.4,-12.4,ya+.6,yb-.6,zf,zf+5.4,'#4a3a2a',{rust:0,lw:.35});
        for(const y of[-3.2,.8]){V.box(-3.6,-.6,y,y+2.6,zf,zf+2.6,'#3e3226',{rust:0,lw:.35});V.box(-4.4,-3.6,y,y+2.6,zf,zf+5.6,'#3e3226',{rust:0,lw:.35});}});
      V.box(-14.6,-13.4,-2,2,10.2,12.2,'#24211e',{rust:0,lw:.35});
      V.box(3.2,3.8,-w+.6,w-.6,10.2,15.4,'#2a2724',{rust:.4,lw:.4});V.glass([[3.82,-w+1.2,10.8],[3.82,w-1.2,10.8],[3.82,w-1.2,14.8],[3.82,-w+1.2,14.8]],V.brk());
      for(const y of[-w+1,w-1])V.rod([[-9,y,10.2],[-9,y,15.6],[-7,y,16.2],[-1,y,16.2],[1,y,10.2]],'#5a564e',.55);V.rod([[-8,-w+1,16],[-8,w-1,16]],'#5a564e',.55);
      for(let k=0;k<5;k++)V.line([[6+k*1.4,-3,10.1],[6+k*1.4,3,10.06]],'rgba(15,10,8,0.5)',.3);V.mirror(3.6,w-.6,10.4);}});}},
  van:{L:38,W:16,H:22,cols:['teal','white','brown','mustard','blue','sea'],f:V=>{const tw=V.cv%2;vBody(V,{zb:3.6,R:3.8,wh:[-12,12.4],fz:9.8,
    low:[[-19,3.6],[-19,19.4],[-18.2,20.4],[7.8,20.4,'g'],[12.6,12.2],[17.6,11.4],[19,9.8],[19,3.6]],
    wins:[[[2.6,12.8],[2.6,19.4],[7.4,19.4],[11.3,12.8]]].concat(V.cv%3?[[[-17.6,13.6],[-17.6,18.8],[-13.2,18.8],[-13.2,13.6]]]:[]),mir:[11.6,12],
    loDec:p=>{if(tw)p.poly([[-19,8.6],[19,8.6],[19,11],[-19,11]],'#c4bca8',1);p.line([[-19,7.4],[19,7.4]],'rgba(15,10,8,0.6)',.35);
      p.seam(-9.4,4.2,19.6);p.seam(1.8,4.2,19.6);p.seam(12.2,4.2,12);p.line([[-9.4,17.4],[1.8,17.4]],'#2a2622',.5);p.handle(.4,11);p.handle(10.6,10.4);
      p.poly([[-19,3.6],[19,3.6],[19,5],[-19,5]],'#2a2622');if(V.dm>1)p.holes(6,-16,8,8,16);}});}},
  police:{L:36,W:15,H:19,cols:['black','navy'],f:V=>{const wh='#cfc9bc';vBody(V,{zb:3,R:3.6,wh:[-11,11.2],fz:8,
    low:[[-18,3],[-18,8.4],[-17,9.6],[-12.4,10],[7.6,10],[16.4,9.3],[18,8],[18,3]],
    cab:[[-12.4,10],[-8.8,15.2],[2.8,15.2,'g'],[7.6,10]],ins:1.2,ccol:wh,
    wins:[[[-11.2,10.7],[-8.4,14.4],[-3.4,14.4],[-3.4,10.7]],[[-2.6,10.7],[-2.6,14.4],[2.4,14.4],[6.2,10.7]]],mir:[6.4,10],
    loDec:p=>{p.poly([[-11.8,3.6],[6.6,3.6],[6.6,10],[-11.8,10]],wh,1);p.rust([[-11.8,3.6],[6.6,3.6],[6.6,10],[-11.8,10]]);
      const c=V.P(...p.S(-2.6,7.4));ell(V.g,c[0],c[1],1.3,1.2,'#b08a36',OL,.35);ell(V.g,c[0],c[1],.6,.55,'#e0c060');
      p.line([[-10.6,5.2],[5.4,5.2]],'#2a2a3a',.6);for(const x of[-11.8,-3,6.6])p.seam(x,3.8,9.9);p.handle(-4.6,8.6);p.handle(4.8,8.6);
      if(V.dm)p.holes(2+V.dm*3,-10,8,4.5,9.5);},
    post:()=>{V.box(-4.4,0,-5,5,15.2,15.6,'#2a2a2c',{rust:0,lw:.35});V.box(-4,-.4,-5,0,15.6,16.8,'#8a2a22',{rust:0,lw:.35});V.box(-4,-.4,0,5,15.6,16.8,'#2a4a8a',{rust:0,lw:.35});
      V.line([[-4,-5,16.2],[-.4,-5,16.2]],'rgba(255,255,255,0.3)',.3);
      for(const y of[-4.6,4.6])V.rod([[18.4,y,4],[20,y,5.6],[20,y,9.4]],'#2a2826',.7);V.rod([[20,-4.6,8.6],[20,4.6,8.6]],'#2a2826',.7);V.rod([[20,-4.6,6.4],[20,4.6,6.4]],'#2a2826',.5);
      V.rod([[-14,5.8,10],[-15,6.4,19]],'#2a2826',.25);}});}},
  ambulance:{L:40,W:16,H:23,cols:['white','cream'],f:V=>{const w=V.W/2,red='#a8322a',R=4;
    for(const x of[-13,13])V.wheel(x,-w+1.9,R);V.box(-17,17,-w+1.6,w-1.6,2,4.4,'#1b1916',{rust:0});
    const bx=V.extY([[-20,4],[-20,20],[-19.2,21],[3.8,21],[4.6,20],[4.6,4]],-w,w,V.col);bx.dirt(-20,4.6,4,3);
    bx.poly([[-20,10.4],[4.6,10.4],[4.6,12.4],[-20,12.4]],red);bx.poly([[-20,9.6],[4.6,9.6],[4.6,10],[-20,10]],'#c87a2a');
    bx.poly([[-10.6,14.4],[-8.6,14.4],[-8.6,15.8],[-7.2,15.8],[-7.2,17.8],[-8.6,17.8],[-8.6,19.2],[-10.6,19.2],[-10.6,17.8],[-12,17.8],[-12,15.8],[-10.6,15.8]],red,1);
    bx.seam(-4.8,4.6,19.8);bx.seam(1.4,4.6,19.8);bx.win([[-3.8,14.4],[-3.8,18.6],[.4,18.6],[.4,14.4]]);bx.handle(-3.2,10);
    V.arch(bx,-13,R,1);bx.rust([[-20,4],[4.6,4],[4.6,20],[-20,20]],V.ra*.8);V.wheel(-13,w-.6,R);
    for(const y of[-6.6,5])V.box(2.2,4.4,y,y+1.6,21,22.2,y<0?'#8a2a22':'#c87a2a',{rust:0,lw:.35});V.box(-19,-15,-3,3,21,21.8,'#8a8478',{lw:.35});
    const cab=V.extY([[3,4],[3,17],[8.6,17,'g'],[12.8,11.4],[18.6,10.6],[20,9],[20,4]],-w+.8,w-.8,V.col);cab.dirt(3,20,4,3);
    cab.poly([[3,10.4],[20,10.4],[20,11.2],[3,11.2]],red);cab.win([[4,11.8],[4,16.2],[8.2,16.2],[11.8,11.8]]);cab.seam(12.4,4.6,11.2);cab.handle(5,10);
    V.arch(cab,13,R,1);V.front(20,4,9,w-.8,{slats:5});V.wheel(13,w-.6,R);V.mirror(11.8,w-.8,11.6);}},
  stepvan:{L:38,W:16,H:24,cols:['white','cream','brown','grey'],f:V=>vBody(V,{zb:4,R:4,wh:[-12,12.6],fz:12,
    low:[[-19,4],[-19,21.6],[-18.4,22.4],[10.8,22.4,'g'],[12.2,15.6],[17.4,13.8],[19,12],[19,4]],
    fo:{slats:5},
    loDec:p=>{for(let z=7;z<21;z+=2.2)p.line([[-18.6,z],[5,z]],'rgba(15,10,8,0.35)',.3);
      p.poly([[6,4.6],[10.8,4.6],[10.8,20.6],[6,20.6]],'#141110',1);V.box(6.2,10.6,V.W/2-2,V.W/2-.2,4.6,5.4,'#3a3632',{rust:.5,lw:.35});
      p.poly([[6,4.6],[10.8,4.6],[10.8,5.4],[6,5.4]],'#3a3632');p.line([[5.6,8],[5.6,18]],'#8a867c',.5);
      p.poly([[-18,12],[2,12],[2,14.6],[-18,14.6]],dk(V.col,.8),1);p.poly([[-18,13],[2,13],[2,13.6],[-18,13.6]],'#a8582a');
      p.win([[11.2,15.4],[11.2,20.6],[11.9,20.6],[12.1,15.4]]);}})},
  tractor:{L:30,W:14,H:23,cols:['red','orange','green','mustard'],f:V=>{const w=V.W/2,c=V.col;
    V.wheel(-6,-w+2.2,6.6,{dual:1,rim:dk(c,.9)});V.wheel(10.6,-w+2.8,3.4,{rim:dk(c,.9)});
    V.box(-12,13,-2.6,2.6,2.8,5,'#24211e',{rust:0});
    V.box(-12.6,-2.6,-5.6,5.6,6.8,8,'#2a2724',{rust:.5,lw:.4});
    V.box(-10.4,-9.4,-2.6,2.6,8,13.4,'#3a2e24',{rust:0,lw:.35});V.box(-10.4,-6.8,-2.6,2.6,8,9.4,'#3a2e24',{rust:0,lw:.35});
    const hood=V.extY([[-3,5],[-3,11.4],[-2.4,12],[12.8,11.6],[14,10.6],[14,5]],-3.4,3.4,c);hood.dirt(-3,14,5,2);
    for(let k=0;k<5;k++)hood.line([[1+k*1.6,7],[1+k*1.6,10.4]],'rgba(15,10,8,0.65)',.35);hood.poly([[-2.6,5.4],[13.6,5.4],[13.6,6.2],[-2.6,6.2]],'#2a2622');
    V.face([[14.02,-2.6,5.8],[14.02,2.6,5.8],[14.02,2.6,10.2],[14.02,-2.6,10.2]],'#1a1816',.35);for(let z=6.6;z<10;z+=.9)V.line([[14.03,-2.4,z],[14.03,2.4,z]],'#4a4640',.3);
    V.rod([[10,-1.4,11.8],[10,-1.4,20]],'#1e1c1a',.9);V.line([[10,-1.4,19.6],[10.6,-1.4,20.4]],'#1e1c1a',.6);
    V.rod([[-4,0,11],[-6.2,0,14.6]],'#2a2622',.45);{const p=V.P(-6.4,0,14.8);ell(V.g,p[0],p[1],1.9,.9,null,'#1a1816',.6);}
    if(V.cv%2){for(const[x,y]of[[-12,-w+1],[-12,w-1],[-3,-w+1],[-3,w-1]])V.rod([[x,y,8],[x,y,20.6]],'#2a2622',.5);V.box(-13,-2,-w,w,20.6,21.6,c,{lw:.4});}
    V.box(-12.8,.4,w-3.2,w-.6,13.4,14.2,c,{lw:.4});V.extY([[-12.8,6],[-12.8,13.4],[.4,13.4],[.4,6]],w-3.2,w-3,dk(c,.7),{rust:.6});
    V.wheel(-6,w-.4,6.6,{dual:1,rim:dk(c,.9)});V.wheel(10.6,w-1.4,3.4,{rim:dk(c,.9)});
    for(let k=0;k<12;k++){const t=k/12*3.14;V.line([[-6+Math.cos(t)*6.6,w-.3,6.6+Math.sin(t)*6.6],[-6+Math.cos(t)*7.1,w-.3,6.6+Math.sin(t)*7.1]],'#141210',.6);}}},
  // ---- big ones (3-tile footprint) ----
  bus:{L:58,W:17,H:26,cols:['yellow','mustard','orange'],f:V=>{const h=29;vBody(V,{zb:4,R:4.6,wh:[-17.5,18.6],fz:12.6,mud:1,
    low:[[-h,4],[-h,21.4],[-27.8,22.6],[25.8,22.6,'g'],[27.6,13.4],[29,12.6],[29,4]],
    fo:{slats:3,gw:4.4},
    loDec:p=>{for(const z of[12.4,9.8,6.8])p.poly([[-h,z],[h,z],[h,z+.7],[-h,z+.7]],'#1e1c1a');
      for(let x=-27;x<20;x+=4.9)p.win([[x,14],[x,19.8],[x+4.1,19.8],[x+4.1,14]]);
      p.poly([[21.2,4.8],[25.6,4.8],[25.6,20.4],[21.2,20.4]],'#1e1c1a',1);p.win([[21.6,12.8],[21.6,20],[23.2,20],[23.2,12.8]]);p.win([[23.6,12.8],[23.6,20],[25.2,20],[25.2,12.8]]);
      const sa=[];for(let k=0;k<8;k++){const t=k/8*6.28+.39;sa.push([19.2+Math.cos(t)*1.7,15.2+Math.sin(t)*1.7]);}p.poly(sa,'#b02a22',1);p.poly([[18,15],[20.4,15],[20.4,15.4],[18,15.4]],'#e0d8c8');
      p.dirt(-h,h,4,4);if(V.dm)p.holes(V.dm*4,-24,16,8,13);},
    post:()=>{for(const x of[-14,4])V.box(x,x+3.6,-2,2,22.6,23.4,'#8a7a40',{lw:.35});for(const y of[-7.4,6])V.box(26.8,27.6,y,y+1.4,20.4,21.6,'#c87a2a',{rust:0,lw:.3});V.mirror(27.6,8.5,14);}});}},
  boxtruck:{L:52,W:17,H:27,cols:['white','cream','grey','silver','tan'],f:V=>{const w=V.W/2,R=4.4,cab=['red','blue','white','green','orange'][V.cv%5];
    for(const x of[-17,-12.6])V.wheel(x,-w+2.2,R,{dual:1});V.wheel(20.2,-w+2.4,R);V.box(-24,24,-3.6,3.6,2.4,5,'#1b1916',{rust:0});
    const b=V.extY([[-26,5],[-26,24.4],[-25.4,25],[7.4,25],[8,24.4],[8,5]],-w,w,V.col);b.dirt(-26,8,5,4);
    for(let x=-23;x<8;x+=3.3)b.line([[x,5.6],[x,24.4]],'rgba(15,10,8,0.3)',.3);b.poly([[-26,5],[8,5],[8,6.4],[-26,6.4]],'#3a3632');
    b.poly([[-24,15],[4,15],[4,18.6],[-24,18.6]],VCOL[cab],1);b.poly([[-24,14.2],[4,14.2],[4,14.6],[-24,14.6]],dk(VCOL[cab],.8));
    for(let k=0;k<4;k++)b.rust([[-24+V.r()*24,8],[-21+V.r()*24,8],[-21+V.r()*24,22],[-24+V.r()*24,22]],V.ra*.8);
    for(const x of[-17,-12.6])V.arch(b,x,R);b.poly([[-23.4,1],[-22.4,1],[-22.4,5],[-23.4,5]],'#1a1816');
    for(const x of[-17,-12.6])V.wheel(x,w-.4,R,{dual:1});
    vTruckCab(V,9,26,VCOL[cab]);}},
  tanker:{L:54,W:17,H:23,cols:['silver','white','red','grey'],f:V=>{const w=V.W/2,R=4.4,cab=['blue','red','white','black'][V.cv%4];
    for(const x of[-21,-16.6])V.wheel(x,-w+2.2,R,{dual:1});V.wheel(21.4,-w+2.4,R);V.box(-26,26,-3.6,3.6,2.4,5.6,'#1b1916',{rust:0});
    for(const x of[-22,-8,4])V.box(x,x+2,-5,5,5.6,7.8,'#2a2724',{rust:.6,lw:.35});
    const sec=[];for(let k=0;k<20;k++){const t=k/20*6.2832;sec.push([Math.cos(t)*7.6,13.6+Math.sin(t)*6.4]);}
    const tk=V.extX(sec,-27,10,V.col);for(const x of[-19,-7,4])tk.ring(x,'rgba(20,14,10,0.6)',.6);
    {const c=V.P(10.02,0,13.6);ell(V.g,c[0],c[1]-.1,2.2,2,'#5a5650',OL,.35);}
    V.box(-24,8,-1.4,1.4,20,20.8,'#5a5650',{lw:.35});for(const x of[-18,-6,5])V.box(x,x+2.4,-1.8,1.8,20,21.6,'#7a766e',{lw:.35});
    for(let k=0;k<3;k++){const x=-24+V.r()*30;V.fill([[x,7.4,15+V.r()*4],[x+.8,7.4,14],[x+.8,7.2,8],[x,7.2,8]],'rgba(90,50,20,0.35)');}
    V.line([[-27,7.7,13.6],[10,7.7,13.6]],'rgba(255,240,220,0.18)',.4);
    {const p=V.P(-8,7.8,11.8);ell(V.g,p[0],p[1],3,1.6,'#b8a030',OL,.35);}
    for(const x of[-21,-16.6])V.wheel(x,w-.4,R,{dual:1});
    vTruckCab(V,11,27,VCOL[cab],{chrome:1});}},
  semi:{L:46,W:17,H:32,cols:['red','blue','white','black','green'],f:V=>{const w=V.W/2,R=4.6,c=V.col;
    for(const x of[-18.6,-14])V.wheel(x,-w+2.2,R,{dual:1});V.wheel(17.4,-w+2.4,R);V.box(-23,22,-3.8,3.8,2.6,6,'#1e1c19',{rust:0});
    {const p=V.P(-15,0,6.1);ell(V.g,p[0],p[1],4.4,2.2,'#3a3632',OL,.4);ell(V.g,p[0],p[1],1.2,.6,'#141210');}
    for(const y of[-w+.4,w-1.4])V.box(1.6,2.6,y,y+1,6,31,'#9a968c',{rust:.3,lw:.35});
    const sl=V.extY([[-6,5],[-6,23],[-5,24.6],[1.8,24.6],[1.8,5]],-w+.4,w-.4,c);sl.win([[-4.6,16],[-4.6,19],[-1.2,19],[-1.2,16]]);sl.dirt(-6,1.8,5,3);sl.line([[-6,12],[1.8,12]],'rgba(15,10,8,0.5)',.4);
    const fs=[];for(let k=0;k<14;k++){const t=k/14*6.2832;fs.push([w-2.2+Math.cos(t)*1.9,6.6+Math.sin(t)*1.9]);}V.extX(fs,-5.4,1.4,'#a8a49a',{rust:.3});
    V.extY([[1.8,21.4],[1.8,24.6],[2.6,24.6],[8,21.4]],-w+.9,w-.9,c);
    for(const x of[-18.6,-14])V.wheel(x,w-.4,R,{dual:1});
    V.box(-23,-22.2,-w+1,w-1,4,5.6,'#2a2724',{rust:.5,lw:.35});for(const y of[-w+1.2,w-2.2])V.box(-22.4,-21.8,y,y+1.2,1,5,'#141210',{rust:0,lw:.3});
    vTruckCab(V,2,23,c,{chrome:1,bc:'#a8a49a'});
    for(const y of[-w+.4,w-1.4])V.box(1.6,2.6,y,y+1,21,31,'#a8a49a',{rust:.3,lw:.35});}},
  camper:{L:52,W:17,H:27,cols:['cream','white','tan'],f:V=>{const w=V.W/2,R=4.4,st=['#7a4a2a','#a8582a','#4a6a5a'][V.cv%3];
    for(const x of[-14,16.6])V.wheel(x,-w+2.2,R);V.box(-22,22,-3.6,3.6,2.4,5,'#1b1916',{rust:0});
    const b=V.extY([[-26,5],[-26,22.6],[-25,23.6],[10,23.6],[10,5]],-w,w,V.col);b.dirt(-26,10,5,4);
    b.poly([[-26,9],[10,9],[10,11],[-26,11]],st);b.poly([[-26,11.8],[10,11.8],[10,12.4],[-26,12.4]],dk(st,1.3));
    b.win([[-23,14],[-23,18.6],[-16.4,18.6],[-16.4,14]]);b.win([[-8,14],[-8,18.6],[-2.6,18.6],[-2.6,14]]);
    b.poly([[2,5.6],[6.4,5.6],[6.4,19.4],[2,19.4]],dk(V.col,.92),1);b.win([[3,15],[3,18.4],[5.4,18.4],[5.4,15]]);b.handle(5.4,11.6);
    for(let k=0;k<3;k++)b.line([[-25.6,13+k*.6+V.r()*6],[-10,14+V.r()*6]],'rgba(70,50,30,0.3)',.5);
    V.arch(b,-14,R,1);V.wheel(-14,w-.4,R);
    V.box(-10,-4,-3,3,23.6,25.4,'#a8a498',{lw:.35});V.box(-20,-17,-2,2,23.6,24.2,'#5a5650',{lw:.3});
    const c=V.extY([[9,4.6],[9,17.4],[12,17.4,'g'],[16,12],[24.4,11.2],[26,9.6],[26,4.6]],-w+.9,w-.9,V.col);c.dirt(9,26,4.6,3);c.poly([[9,9],[26,9],[26,10.4],[9,10.4]],st);
    c.win([[10,12.4],[10,16.6],[11.6,16.6],[14.8,12.4]]);c.handle(10.6,10.8);V.arch(c,16.6,R,1);V.front(26,4.6,9.6,w-.9,{slats:5});V.wheel(16.6,w-.4,R);V.mirror(15,w-.9,12.4);
    const bk=V.extY([[9.6,17.6],[9.6,23.6],[13.4,23.6],[15.4,22],[15.4,17.6]],-w,w,V.col);bk.win([[11,18.6],[11,21.8],[14.4,21.8],[14.4,18.6]]);bk.poly([[9.6,17.6],[15.4,17.6],[15.4,18.2],[9.6,18.2]],st);}},
  garbage:{L:52,W:17,H:27,cols:['green','olive','white','teal'],f:V=>{const w=V.W/2,R=4.6,c=V.col,cc=V.cv%2?VCOL.white:c;
    for(const x of[-17,-12.4])V.wheel(x,-w+2.2,R,{dual:1});V.wheel(19,-w+2.4,R);V.box(-24,24,-3.6,3.6,2.4,5,'#1b1916',{rust:0});
    const b=V.extY([[-26,5],[-26,18.4],[-22,24.6],[11.4,24.6],[11.4,5]],-w,w,c);b.dirt(-26,11.4,5,5);
    for(let x=-20;x<11;x+=4)b.poly([[x,5.6],[x+.8,5.6],[x+.8,24],[x,24]],dk(c,.82));
    b.poly([[-26,5],[11.4,5],[11.4,7],[-26,7]],'#2a2724');b.poly([[-25,14],[-19,14],[-19,15],[-25,15]],'#c8a030');
    for(let k=0;k<4;k++)b.line([[-24+V.r()*30,24],[-24+V.r()*30,10+V.r()*8]],'rgba(60,40,20,0.35)',.6);
    for(const x of[-17,-12.4])V.arch(b,x,R);for(const x of[-17,-12.4])V.wheel(x,w-.4,R,{dual:1});
    V.rod([[8,w+.4,6],[8,w+.4,20],[4,w+.4,24]],'#3a3632',1);V.rod([[6,w+.4,8],[6,w+.4,18]],'#6a665e',.5);
    const cab=V.extY([[12,5],[12,21],[12.8,21.8],[24.6,21.8,'g'],[25.8,14],[26,5]],-w+.6,w-.6,cc);cab.dirt(12,26,5,3);
    cab.win([[19,14.6],[19,20.8],[24.4,20.8],[25.2,14.6]]);cab.seam(18.4,6,21);cab.handle(19.6,12.6);cab.poly([[12,10],[26,10],[26,11],[12,11]],'#c87a2a');
    V.arch(cab,19,R,1);V.front(26,5,13.6,w-.6,{slats:6,chrome:1});V.wheel(19,w-.4,R);V.mirror(24.8,w-.6,15);
    V.box(12.6,18,-w+.8,w-.8,21.8,22.6,'#3a3632',{lw:.35});}},
  military:{L:52,W:17,H:25,cols:['army','olive','tan'],f:V=>{const w=V.W/2,R=4.8,c=V.col,tarp=['#6a6a46','#5e5a3e','#7a6e4e'][V.cv%3];
    for(const x of[-18,-12.6])V.wheel(x,-w+2.2,R,{dual:1});V.wheel(19.4,-w+2.4,R);V.box(-24,24,-3.6,3.6,2.4,5.4,'#1b1916',{rust:0});
    const bd=V.box(-26,7,-w,w,5.4,11,dk(c,.95),{lw:.45});for(let x=-23;x<7;x+=3)V.line([[x,w+.02,5.8],[x,w+.02,10.6]],'rgba(15,10,8,0.4)',.35);
    const sec=[];for(let k=0;k<=12;k++){const t=k/12*Math.PI;sec.push([Math.cos(t)*w,11+Math.sin(t)*9.4]);}
    const tp=V.extX(sec,-26,6.6,tarp,{rust:.2});for(let x=-22;x<6;x+=5.4)tp.ring(x,'rgba(30,24,14,0.55)',.6);
    for(let k=0;k<10;k++){const x=-25+V.r()*30;V.line([[x,w+.04,11],[x+(V.r()-.5),w+.04,11.6+V.r()*1.4]],'#3a3424',.35);}
    {const p=V.P(-12,w+.05,8.2);V.g.fillStyle='#d8d0b0';V.g.fillRect(p[0]-1.6,p[1]-1.2,3.2,.5);}
    for(const x of[-18,-12.6])V.wheel(x,w-.4,R,{dual:1});
    const cb=vTruckCab(V,8,26,c,{flatWs:1,R,hz:13.8,roof:20.6});
    {const p=V.P(...cb.S(14.6,9));V.g.fillStyle='#d8d0b0';V.g.beginPath();for(let k=0;k<5;k++){const a=-1.57+k*2.513;V.g.lineTo(p[0]+Math.cos(a)*1.3,p[1]+Math.sin(a)*1.3);}V.g.fill();}
    V.box(24,25.6,-6,-3,14.6,16.6,'#3a3a2a',{lw:.35});}},
  flatbed:{L:52,W:17,H:24,cols:['blue','red','white','mustard','green'],f:V=>{const w=V.W/2,R=4.4;
    for(const x of[-17,-12.6])V.wheel(x,-w+2.2,R,{dual:1});V.wheel(20.2,-w+2.4,R);V.box(-24,24,-3.6,3.6,2.4,5.4,'#1b1916',{rust:0});
    V.box(-26,8,-w,w,5.4,7,'#5a4a36',{lw:.45});for(let y=-w+1.4;y<w;y+=1.7)V.line([[-26,y,7.02],[8,y,7.02]],'#3e3226',.35);
    V.box(-26,8,w-.4,w,4.8,5.6,'#2a2724',{rust:.6,lw:.35});
    for(const x of[-17,-12.6])V.wheel(x,w-.4,R,{dual:1});
    const n=1+Math.floor(V.r()*3);for(let k=0;k<n;k++){const x=-24+k*9+V.r()*2,y=-w+1+V.r()*4;if(V.r()<.5)V.box(x,x+6.6,y,y+6,7,12.6,'#8a7a50',{lw:.4});else{for(let j=0;j<3;j++){const yy=y+j*2.1,sc=[];for(let q=0;q<12;q++){const t=q/12*6.28;sc.push([yy+Math.cos(t)*1,8+Math.sin(t)*1]);}V.extX(sc,x,x+7,'#6a6a64',{rust:1});}}}
    V.box(7.4,8.4,-w+.4,w-.4,7,17,'#2a2724',{rust:.4,lw:.35});for(let z=9;z<17;z+=2)V.line([[8.42,-w+.6,z],[8.42,w-.6,z]],'#5a5650',.4);
    vTruckCab(V,9,26,V.col);}},
  tow:{L:48,W:17,H:27,cols:['yellow','orange','red','white'],f:V=>{const w=V.W/2,R=4.4,c=V.col;
    for(const x of[-14,-9.6])V.wheel(x,-w+2.2,R,{dual:1});V.wheel(17.2,-w+2.4,R);V.box(-22,22,-3.6,3.6,2.4,5.4,'#1b1916',{rust:0});
    V.box(-24,5,-w,w,5.4,7,'#3a3632',{lw:.4});
    V.box(-22,4.4,-w,-w+3.2,7,12.4,c,{lw:.4});V.box(-22,4.4,w-3.2,w,7,12.4,c,{lw:.4});
    for(let x=-20;x<4;x+=6)V.line([[x,w+.02,7.6],[x,w+.02,12]],'rgba(15,10,8,0.6)',.35);for(let x=-18;x<4;x+=6){const p=V.P(x,w+.03,10.4);V.g.fillStyle='#2a2622';V.g.fillRect(p[0]-.6,p[1]-.2,1.2,.5);}
    V.box(-10,-6,-2.4,2.4,7,14.6,'#3a3632',{lw:.4});
    V.rod([[-8,0,14.6],[-21,0,24.6]],'#2a2622',1.6);V.rod([[-8,0,14.6],[-21,0,24.6]],c,1);V.rod([[-21,0,24.6],[-21.6,0,10.6]],'#1a1816',.25);
    {const p=V.P(-21.6,0,10.4);V.g.strokeStyle='#4a4640';V.g.lineWidth=.6;V.g.beginPath();V.g.arc(p[0],p[1]+.6,.8,-1.2,3.4);V.g.stroke();}
    V.rod([[-24,-3,6],[-25.6,-3,4.4],[-25.6,3,4.4],[-24,3,6]],'#2a2622',.6);
    for(const x of[-14,-9.6])V.wheel(x,w-.4,R,{dual:1});
    vTruckCab(V,5,24,c,{chrome:0});V.box(6,10,-4,4,21.4,22.4,'#2a2a2c',{rust:0,lw:.35});V.box(6.4,9.6,-3.6,3.6,22.4,23.2,'#c87a2a',{rust:0,lw:.3});}},
};
const CARK=['sedan','sedan','hatch','hatch','wagon','coupe','muscle','suv','suv','pickup','pickup','jeep','van','van','police','ambulance','stepvan','tractor'];
const TRUCKK=['bus','boxtruck','boxtruck','tanker','semi','camper','garbage','military','flatbed','tow'];
function vehHD(kind,cv,dm,mir){const D=VK[kind],L=D.L,W=D.W,HM=D.H,lw=Math.ceil(L+W+22),lh=Math.ceil(HM+(L+W)/2+16),ay=HM+(L+W)/4+5;
  const c=hdSprite('vh_'+kind+'_'+cv+'_'+dm,lw,lh,g=>{const V=vctx(g,lw/2,ay,mulberry(5000+cv*97+dm*331+kind.charCodeAt(0)*13+kind.length*1009),dm);
    V.L=L;V.W=W;V.cv=cv;V.col=VCOL[D.cols[cv%D.cols.length]];const rr=mulberry(7300+cv*41+dm*7+kind.length*313+kind.charCodeAt(0)*11),tilt=dm>=2&&rr()<.55?(rr()-.5)*.09:0;
    // slumped on a stripped or flat corner: the whole body sits a few degrees off level
    g.save();if(tilt){g.translate(lw/2,ay);g.rotate(tilt);g.translate(-lw/2,-ay);}D.f(V);vehDamage(V,g,L,W,HM,dm,rr);g.restore();vehCentury(V,g,L,W,dm,lw,lh);vehWreck(g,dm,lw,lh,mulberry(6100+cv*53+dm*17+kind.length*131+kind.charCodeAt(1)*7));g.save();g.globalCompositeOperation='destination-over';V.shadow(L,W);g.restore();},mir,1);
  c.ax=c.lw/2;c.ay=ay;return c;}
// v10.81: world vehicles come from the painted atlas (2ga_vehatlas.js); vehHD stays for reference only
function vehFor(o){if(!o.va)o.va=vehPick(o);
  return vehAtlas(o.va,!o.t.endsWith('v'));}
// ---------- v10.78 wreck pass: decades of weather on top of the built car ----------
// Works on the finished sprite: rust washes over the paint, rot-through holes with flaking rims and drip
// streaks, bullet holes, and some heavy wrecks burnt out to blackened metal.
function vehWreck(g,dm,lw,lh,r){const T=g.getTransform(),c=g.canvas,id=g.getImageData(0,0,c.width,c.height).data;
  const al=(x,y)=>{const p=T.transformPoint({x,y}),i=Math.floor(p.x),j=Math.floor(p.y);if(i<0||j<0||i>=c.width||j>=c.height)return 0;return id[(j*c.width+i)*4+3];};
  const spot=(lo)=>{for(let k=0;k<40;k++){const x=lw*(.12+r()*.76),y=lh*(.1+r()*(lo||.7));if(al(x,y)>220&&al(x-1.5,y)>220&&al(x+1.5,y)>220&&al(x,y-1.5)>220&&al(x,y+1.5)>220)return[x,y];}return null;};
  const blob=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();for(let k=0;k<14;k++){const a=k/14*6.283,q=.4+r()*.75;const px=x+Math.cos(a)*rx*q,py=y+Math.sin(a)*ry*q;k?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.fill();};
  g.save();g.globalCompositeOperation='source-atop';
  const burnt=dm===3&&r()<.32;
  if(burnt){g.fillStyle='rgba(22,16,12,0.62)';g.fillRect(0,0,lw,lh);for(let i=0;i<5;i++){const x=lw*r(),y=lh*r(),rr=4+r()*8,gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(8,6,4,0.55)');gr.addColorStop(1,'rgba(8,6,4,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2);}}
  // rust washes: broad orange-brown bloom over the paint
  const nW=[2,3,5,7][dm]+(burnt?5:0);for(let i=0;i<nW;i++){const x=lw*(.1+r()*.8),y=lh*(.15+r()*.7),rr=3+r()*7,gr=g.createRadialGradient(x,y,0,x,y,rr),c0=RUSTC[Math.floor(r()*3)];
    gr.addColorStop(0,c0);gr.addColorStop(.55,c0+'88');gr.addColorStop(1,c0+'00');g.globalAlpha=(burnt?.65:.3+dm*.1)*(.6+r()*.4);g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2);}
  g.globalAlpha=1;
  // flaky rust texture
  for(let i=0;i<lw*lh*.03*dm;i++){const x=r()*lw,y=r()*lh;g.fillStyle=r()<.5?RUSTC[Math.floor(r()*5)]:'rgba(30,14,6,0.6)';g.globalAlpha=.5;g.fillRect(x,y,.3+r()*.5,.25+r()*.3);}
  g.globalAlpha=1;
  // rot-through holes with flaking rims and drips below
  const nH=[1,3,5,8][dm];for(let i=0;i<nH;i++){const p=spot(.7);if(!p)continue;const[x,y]=p,rx=.35+r()*.8,ry=rx*(.45+r()*.4);
    g.globalAlpha=.55;blob(x,y,rx*2.2,ry*2.2,RUSTC[1]);g.globalAlpha=.85;blob(x,y,rx*1.5,ry*1.5,RUSTC[3]);g.globalAlpha=1;blob(x,y,rx,ry,'#140a06');
    for(let k=0;k<6;k++){const a=r()*6.283;g.fillStyle=RUSTC[4];g.fillRect(x+Math.cos(a)*rx*1.7,y+Math.sin(a)*ry*1.7,.3,.3);}
    if(r()<.7){const len=1.5+r()*4,gr=g.createLinearGradient(x,y,x,y+len);gr.addColorStop(0,'rgba(110,52,22,0.75)');gr.addColorStop(1,'rgba(110,52,22,0)');g.fillStyle=gr;g.fillRect(x-.25,y+ry,.5+r()*.3,len);}}
  // bullet holes
  if(r()<.35+dm*.15){const n=2+Math.floor(r()*5),p=spot(.6);if(p)for(let i=0;i<n;i++){const x=p[0]+(r()-.5)*5,y=p[1]+(r()-.5)*3;if(al(x,y)<220)continue;
    g.fillStyle='rgba(225,215,195,0.55)';g.beginPath();g.arc(x,y,.55,0,6.283);g.fill();g.fillStyle='#0a0604';g.beginPath();g.arc(x,y,.32,0,6.283);g.fill();}}
  g.restore();}
// ---------- v10.80 structural damage: built in the car's own 3D space, so it sits on the right faces ----------
// Near-side door torn off (dark cab interior, seat edge, the door lying rusted in the dirt), a crumpled front
// corner, a bumper hanging to the ground, a spare wheel dumped beside it, glass and scrap around the wreck.
function vehDamage(V,g,L,W,H,dm,r){const h=L/2,w=W/2,P=V.P,col=V.col||'#7a7a74';
  // door torn off the near side
  if(r()<[.2,.45,.65,.8][dm]){const x0=-3.5+r()*4,x1=x0+6.2+r()*1.2,z0=3.4,z1=Math.max(z0+4,H*.5);
    const q=[[x0,w+.02,z0],[x1,w+.02,z0],[x1,w+.02,z1],[x0,w+.02,z1]];
    V.clip(q,s=>{const[x,y,ww,hh]=V.bb(s);g.fillStyle='#120d0a';g.fillRect(x-1,y-1,ww+2,hh+2);
      // seat back and cushion catching a little light, torn foam
      const st=V.pp([[x0+1,w-2,z0+.6],[x1-1,w-2,z0+.6],[x1-1.4,w-2.4,z0+3.6],[x0+.8,w-2.4,z0+3.6]]);poly(g,st,'#3e3026');
      for(let k=0;k<4;k++){const p=P(x0+1+r()*(x1-x0-2),w-2,z0+1+r()*2.5);g.fillStyle='#b8a47e';g.fillRect(p[0],p[1],.5+r()*.6,.4);}});
    V.line([[x0,w+.03,z0],[x0,w+.03,z1],[x1,w+.03,z1],[x1,w+.03,z0],[x0,w+.03,z0]],RUSTC[1],.45);
    // hinge stubs
    for(const z of[z0+1,z1-1]){const p=P(x1,w+.1,z);g.fillStyle='#2a2420';g.fillRect(p[0]-.3,p[1]-.5,.7,1);}
    // the door itself, face-up in the dirt in front of the wreck
    const dx=x0+1+r()*3,dy=w+2.4+r()*1.5,dl=x1-x0,dwid=z1-z0,a=(r()-.5)*.5,ca=Math.cos(a),sa=Math.sin(a);
    const pt=(u,v)=>[dx+u*ca-v*sa,dy+u*sa+v*ca,.05];const dq=[pt(0,0),pt(dl,0),pt(dl,dwid*.75),pt(0,dwid*.75)];
    V.fill(dq.map(p=>[p[0]+.5,p[1]+.5,0]),'rgba(0,0,0,0.25)');V.face(dq,dk(col,.78),.45);V.rust(dq,2.6);
    const wq=[pt(dl*.12,dwid*.42),pt(dl*.85,dwid*.42),pt(dl*.8,dwid*.7),pt(dl*.18,dwid*.7)];V.face(wq,'#1a1e22',.3);
    for(let k=0;k<5;k++){const p=P(...pt(dl*(.2+r()*.6),dwid*(.45+r()*.22)));g.fillStyle='rgba(170,190,200,0.6)';g.fillRect(p[0],p[1],.4,.3);}}
  // crumpled front corner: creases, a dent shadow, a sprung panel edge
  if(r()<[.15,.35,.55,.7][dm]){const z1=H*.45;for(let k=0;k<3;k++){const x=h-.6-k*1.3,zz=[2.5,z1*.6,z1];V.line([[x,w+.03,zz[0]],[x-.9,w+.03,(zz[0]+zz[1])/2],[x+.3,w+.03,zz[1]],[x-.6,w+.03,zz[2]]],'rgba(12,8,6,0.75)',.35);
      V.line([[x+.25,w+.03,zz[0]],[x-.65,w+.03,(zz[0]+zz[1])/2],[x+.55,w+.03,zz[1]]],'rgba(240,225,200,0.25)',.25);}
    V.clip([[h-5,w+.02,2],[h,w+.02,2],[h,w+.02,z1],[h-5,w+.02,z1]],s=>{const[x,y,ww,hh]=V.bb(s),gr=g.createRadialGradient(x+ww*.7,y+hh*.5,0,x+ww*.7,y+hh*.5,ww*.7);gr.addColorStop(0,'rgba(10,6,4,0.5)');gr.addColorStop(1,'rgba(10,6,4,0)');g.fillStyle=gr;g.fillRect(x,y,ww,hh);});}
  // bumper torn loose at one end, hanging to the dirt
  if(r()<[.1,.3,.45,.6][dm])V.rod([[h+.4,w-2.2,3.2],[h+1.4,w+.4,1.6],[h+2.2,w+1.8,.1]],'#6a625a',.7);
  // spare wheel dumped on its side
  if(r()<[.05,.15,.25,.35][dm]){const cx=-h*.4+r()*h*.8,cy=w+4.5+r()*2,R=3.2,ring=(rad,z)=>{const a=[];for(let k=0;k<18;k++){const t=k/18*6.283;a.push([cx+Math.cos(t)*rad,cy+Math.sin(t)*rad,z]);}return a;};
    V.fill(ring(R+.4,0).map(p=>[p[0]+.4,p[1]+.4,0]),'rgba(0,0,0,0.25)');V.face(ring(R,1.2),'#1c1a18',.45);V.face(ring(R*.55,1.25),'#5e4a3a',.35);V.rust(ring(R*.55,1.25),2.4);V.face(ring(R*.22,1.3),'#14100c',.25);}
  // glass shards and scrap in the dirt along the near side
  const nG=[4,10,16,24][dm];for(let k=0;k<nG;k++){const p=P(-h+r()*L,w+.8+r()*4.5,0);g.fillStyle=r()<.6?'rgba(180,205,212,0.75)':'rgba(120,150,160,0.7)';g.fillRect(p[0],p[1],.35+r()*.5,.25+r()*.3);}
  const nS=[1,3,5,7][dm];for(let k=0;k<nS;k++){const p=P(-h+r()*L,w+1.2+r()*4,0),s=.6+r()*1.2;poly(g,[[p[0],p[1]],[p[0]+s,p[1]-s*.3],[p[0]+s*1.3,p[1]+s*.2],[p[0]+s*.2,p[1]+s*.4]],r()<.5?RUSTC[Math.floor(r()*3)]:dk(col,.7),OL,.25);}}
