// ================= v10.7 FLORA REPAINT =================
// Every plant is now painted at full device resolution (res 1, was half), with fine tapered blades, hundreds of tiny
// leaves, twig networks, seed heads and thin outlines, so it stays sharp next to the PtDesigns props.
// These replace the older grassHD/bushHD/yuccaHD/treeHD/weedHD/sticksHD/deadcropHD in 2c_hdart.js (later declarations win).
const OLA='rgba(23,17,12,0.72)';
// a tapered, curved blade or leaf: base (x0,y0) -> tip (x1,y1) bending through (cx,cy), width w at the base
function blade(g,x0,y0,cx,cy,x1,y1,w,cBase,cTip,outline){const N=7,L=[],R=[];
  for(let k=0;k<=N;k++){const t=k/N,u=1-t,x=u*u*x0+2*u*t*cx+t*t*x1,y=u*u*y0+2*u*t*cy+t*t*y1,dx=2*u*(cx-x0)+2*t*(x1-cx),dy=2*u*(cy-y0)+2*t*(y1-cy),l=Math.hypot(dx,dy)||1,hw=w*(1-t*.92)/2;
    L.push([x-dy/l*hw,y+dx/l*hw]);R.push([x+dy/l*hw,y-dx/l*hw]);}
  const pts=L.concat(R.reverse());g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts)g.lineTo(p[0],p[1]);g.closePath();
  if(outline){g.strokeStyle=OLA;g.lineWidth=outline;g.stroke();}g.fillStyle=lgrad(g,x0,y0,x1,y1,[cBase,cTip]);g.fill();}
const GRASS2=[// base, mid, tip, seed
  ['#6e6234','#a89a58','#d4c482','#bca468'],['#4e5a26','#7a8a3e','#a8b45e','#c8c07a'],['#3e4a20','#6e7a3a','#9aa452','#5e4022'],['#5a564e','#8a8478','#b4ae9e','#a8a090'],['#5e6a1e','#a8b44a','#d4e070','#d4ff8a']];
function grassHD(v,kind){return hdSprite('gv2_'+kind+'_'+v,26,22,g=>{const r=mulberry(1500+v*17+kind*101),C=GRASS2[kind],BY=19.5;
    ell(g,13,BY+.2,8,1.6,'rgba(0,0,0,0.2)');
    const tufts=kind===2?2+(r()<.5?1:0):2+Math.floor(r()*3),B=[];
    for(let t=0;t<tufts;t++){const cx=5+r()*16,cy=BY+(r()-.5)*1.4,n=kind===2?11+Math.floor(r()*6):14+Math.floor(r()*12),hgt=kind===2?13+r()*3:5+r()*7;
      ell(g,cx,cy,2.2,.7,'rgba(40,30,18,0.45)');
      for(let k=0;k<n;k++){const a=-Math.PI/2+(r()-.5)*(kind===2?.6:1.8),l=hgt*(.4+r()*.7),bend=(r()-.5)*(kind===2?1.5:3.5),x2=cx+Math.cos(a)*l+bend,y2=cy+Math.sin(a)*l*(.85+r()*.2);
        B.push({cx:cx+(r()-.5)*1.4,cy,mx:cx+(x2-cx)*.2,my:cy+(y2-cy)*.62,x2,y2,w:.55+r()*.45,back:r()<.4,dry:r()<(kind===0||kind===3?.4:.15),tall:l>hgt*.8});}}
    B.sort((a,b)=>(b.back-a.back)||(a.cy-b.cy));
    for(const b of B){const dim=b.back?.72:1,cb=dk(C[0],dim),ct=dk(b.dry?'#c8b47a':C[b.back?1:2],dim*(.9+r()*.2));blade(g,b.cx,b.cy,b.mx,b.my,b.x2,b.y2,b.w,cb,ct,.3);
      if(!b.back&&r()<.5){g.strokeStyle='rgba(255,250,220,0.28)';g.lineWidth=.18;g.beginPath();g.moveTo(b.mx,b.my);g.lineTo(b.x2,b.y2);g.stroke();}}
    // seed heads on the tallest stems: oat-like spikelets, cattails in the marsh, glowing specks on irradiated grass
    for(const b of B){if(!b.tall||b.back)continue;
      if(kind===2){if(r()<.35){g.strokeStyle=OLA;g.lineWidth=.9;g.beginPath();g.moveTo(b.x2,b.y2+4);g.lineTo(b.x2+.3,b.y2-3.5);g.stroke();g.strokeStyle='#6e7a3a';g.lineWidth=.45;g.stroke();rrect(g,b.x2-.65,b.y2-2.6,1.3,3.4,.6,lgrad(g,b.x2-.6,0,b.x2+.6,0,['#7a5232','#5e3a1e','#3e2412']),OLA,.3);}}
      else if(kind===4){if(r()<.5){ell(g,b.x2,b.y2,.55,.55,'#d4ff8a');ell(g,b.x2,b.y2,1.4,1.4,'rgba(200,255,120,0.18)');}}
      else if(r()<.25){for(let q=0;q<5;q++){const t=q/5,x=b.x2+(b.mx-b.x2)*t*.3+(q%2?.55:-.55),y=b.y2+(b.my-b.y2)*t*.3;g.fillStyle=q%2?C[3]:dk(C[3],.85);g.beginPath();g.ellipse(x,y,.32,.6,q%2?.5:-.5,0,7);g.fill();}}}
    // a few dead blades lying flat at the foot
    for(let k=0;k<3;k++){const x=4+r()*18,y=BY+(r()-.3)*1.2,l=2+r()*3,s=r()<.5?-1:1;blade(g,x,y,x+s*l*.5,y-.6,x+s*l,y-.2,.5,'#6e5a3a','#a8946a',.25);}},0,1.5);}
// ---------- bushes: 0 dead scrub, 1 sagebrush, 2 thorn bush with berries, 3 tumbleweed ----------
function twig(g,x,y,a,l,w,d,r,col,out,ends){const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;
  if(out){g.strokeStyle=OLA;g.lineWidth=w+.45;}else{g.strokeStyle=col[Math.min(col.length-1,3-Math.min(3,d))];g.lineWidth=w;}
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2+(r()-.5)*l*.2,(y+y2)/2+(r()-.5)*l*.2,x2,y2);g.stroke();
  if(d<=0||w<.22){if(ends)ends.push([x2,y2]);return;}const n=1+(r()<.7?1:0)+(d>2&&r()<.4?1:0);
  for(let i=0;i<n;i++)twig(g,x2,y2,a+(r()-.5)*1.1+(i-(n-1)/2)*.55,l*(.62+r()*.2),w*.66,d-1,r,col,out,ends);}
function bushHD(v){return hdSprite('bv2_'+v,30,26,g=>{const kind=v%4,BX=15,BY=23;ell(g,BX,BY+.3,8.5,2,'rgba(0,0,0,0.28)');
    if(kind===0){// dead scrub: a dense, fine twig network with a few clinging dry leaves
      const col=['#4e3a26','#6e5638','#8a7048','#a08860'],stems=[];for(let k=0;k<7;k++)stems.push([BX+(k-3)*.5,BY,-Math.PI*(.15+.7*k/6)+(mulberry(v*7+k)()-.5)*.2,4+mulberry(v*11+k)()*3,1.3]);
      for(const pass of[1,0]){const r=mulberry(80+v*13),ends=pass?null:[];for(const s of stems)twig(g,s[0],s[1],s[2],s[3],s[4],4,r,col,pass,ends);
        if(!pass)for(const[x,y]of ends)if(r()<.35){g.fillStyle=['#9a8a4a','#7a8a3a','#b09858','#8a6e3a'][Math.floor(r()*4)];g.beginPath();g.ellipse(x,y,.6,.38,r()*3,0,7);g.fill();}}
      const r=mulberry(81+v);for(let k=0;k<6;k++){g.fillStyle=k%2?'#8a7a52':'#6e6444';g.fillRect(BX-7+r()*14,BY-.3+r()*1.2,.7,.35);}}
    else if(kind===1){// sagebrush: woody stems and a domed crown of hundreds of tiny silver-green leaves
      const r=mulberry(80+v*13),col=['#3e2e1e','#5a4630','#6e5638','#8a7050'];
      for(const pass of[1,0]){const rr=mulberry(90+v);for(let k=0;k<6;k++)twig(g,BX+(k-2.5)*.45,BY,-Math.PI*(.2+.6*k/5)+(rr()-.5)*.2,3.5+rr()*2,1.2,2,rr,col,pass,null);}
      const C=[];for(let k=0;k<26;k++){const a=-Math.PI*(.06+.88*r()),d=2.5+r()*7;C.push([BX+Math.cos(a)*d*1.1,BY-4.5+Math.sin(a)*d*.85,1.2+r()*1.3]);}C.sort((p,q)=>p[1]-q[1]);
      for(const[x,y,c]of C)ell(g,x,y+.25,c*1.3+.35,c+.35,'rgba(23,17,12,0.6)');
      for(const[x,y,c]of C){ell(g,x,y+.35,c*1.25,c*.95,'#3e4a32');
        for(let k=0;k<22;k++){const a=r()*6.283,d=Math.sqrt(r())*c,lx=x+Math.cos(a)*d*1.2,ly=y+Math.sin(a)*d*.9-.25,lit=(ly<y)?1:0;g.fillStyle=lit?['#949e76','#a2aa86','#b0b694'][Math.floor(r()*3)]:['#6e7c58','#7e8a66','#8e9a74'][Math.floor(r()*3)];
          g.beginPath();g.ellipse(lx,ly,.42,.2,a,0,7);g.fill();}
        g.fillStyle='rgba(235,240,220,0.18)';g.beginPath();g.ellipse(x-c*.35,y-c*.5,c*.45,c*.22,-.3,0,7);g.fill();}
      for(let k=0;k<1+(v%3);k++){const x=BX-5+r()*10,y=BY-11-r()*3,h=2+r()*1.6;g.strokeStyle=OLA;g.lineWidth=.7;g.beginPath();g.moveTo(x,y+2);g.lineTo(x+.3,y-h);g.stroke();g.strokeStyle='#8a7a4a';g.lineWidth=.3;g.stroke();
        for(let q=0;q<5;q++){g.fillStyle=q%2?'#d4b450':'#a88a38';g.beginPath();g.ellipse(x+(q%2?.35:-.35),y-h+q*.55,.32,.26,0,0,7);g.fill();}}
      for(let k=0;k<7;k++){g.fillStyle=k%2?'#8a7a52':'#6e6444';g.fillRect(BX-7+r()*14,BY-.3+r()*1.2,.6,.3);}}
    else if(kind===2){// thorn bush: wiry branches, clusters of small olive leaves, thorns and shrivelled berries
      const col=['#3a2a1a','#4e3a26','#5e4a32','#6e5a3e'],ends=[];
      for(const pass of[1,0]){const r=mulberry(70+v*5);for(let k=0;k<6;k++)twig(g,BX+(k-2.5)*.4,BY,-Math.PI*(.12+.76*k/5)+(r()-.5)*.25,4+r()*2.5,1.1,3,r,col,pass,pass?null:ends);}
      const r=mulberry(71+v);for(const[x,y]of ends){for(let k=0;k<4;k++){const a=r()*6.283,lx=x+Math.cos(a)*.9,ly=y+Math.sin(a)*.7;g.fillStyle=['#5e6a32','#6e7a3a','#7e8a44','#4e5a2a'][k];g.beginPath();g.ellipse(lx,ly,.75,.4,a,0,7);g.fill();}
        if(r()<.3){ell(g,x+.6,y+.6,.6,.6,'#7a2a1e',OLA,.25);ell(g,x+.45,y+.45,.18,.18,'rgba(255,200,180,0.6)');}
        if(r()<.5){g.strokeStyle='#2a1e12';g.lineWidth=.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*1.6,y-.8);g.stroke();}}}
    else{// tumbleweed: a see-through ball of fine tangled, curling twigs
      const r=mulberry(80+v*13),cx=BX,cy=BY-7,R=7.4;
      g.fillStyle='rgba(120,92,54,0.18)';g.beginPath();g.ellipse(cx,cy,R*.92,R*.84,0,0,7);g.fill();
      const tw=[];for(let k=0;k<110;k++){const a=r()*6.283,rr=R*(.3+r()*.7),b=a+.5+r()*2,rr2=R*(.3+r()*.7),c=(a+b)/2+(r()-.5)*.9,rc=R*r()*.95;tw.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.88,cx+Math.cos(c)*rc,cy+Math.sin(c)*rc*.88,cx+Math.cos(b)*rr2,cy+Math.sin(b)*rr2*.88,k]);}
      const draw=(t,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(t[0],t[1]);g.quadraticCurveTo(t[2],t[3],t[4],t[5]);g.stroke();};
      for(const t of tw)if(t[6]%2)draw(t,.3,'#4e3a22');
      for(const t of tw)if(!(t[6]%2)){draw(t,.62,'rgba(23,17,12,0.55)');draw(t,.32,['#a88a58','#c4a670','#8a6e44','#b89a62'][t[6]%4]);}
      for(let k=0;k<20;k++){const a=r()*6.283,x=cx+Math.cos(a)*R*.95,y=cy+Math.sin(a)*R*.85;g.strokeStyle='#b49660';g.lineWidth=.25;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*1.4,y+Math.sin(a)*1.2);g.stroke();}
      g.fillStyle='rgba(255,240,200,0.15)';g.beginPath();g.ellipse(cx-2.4,cy-3,3,1.8,-.4,0,7);g.fill();}},0,1);}
// ---------- yucca / agave: a dense spiky rosette with midribs, frayed tips and drooping dead leaves ----------
function yuccaHD(v){return hdSprite('yv2_'+v,28,32,g=>{const r=mulberry(1700+v*23),BX=14,BY=28.5,col=v%2?['#56603e','#7a8a5a','#a6b484']:['#606040','#8a8a5e','#b4b488'];
    ell(g,BX,BY+.3,7,1.7,'rgba(0,0,0,0.28)');
    // dead leaves hanging down around the base
    for(let k=0;k<7;k++){const s=k%2?1:-1,a=Math.PI*(s>0?.05+r()*.2:.75+r()*.2),l=4+r()*3,x2=BX+Math.cos(a)*l*1.2,y2=BY-1+Math.sin(a)*l*.3+1.2;blade(g,BX,BY-1.2,BX+(x2-BX)*.6,BY-3,x2,y2,1.3,'#6e5a3a','#a8946a',.35);}
    if(v%3===0){g.strokeStyle=OLA;g.lineWidth=1.6;g.beginPath();g.moveTo(BX,BY-4);g.quadraticCurveTo(BX+.4,BY-15,BX+1,2.5);g.stroke();g.strokeStyle='#8a6a42';g.lineWidth=.9;g.stroke();g.strokeStyle='rgba(255,230,190,0.3)';g.lineWidth=.25;g.beginPath();g.moveTo(BX-.25,BY-5);g.quadraticCurveTo(BX+.15,BY-15,BX+.75,3);g.stroke();
      for(let k=0;k<7;k++){const y=3+k*1.5,s=k%2?1:-1;g.strokeStyle='#6a5032';g.lineWidth=.3;g.beginPath();g.moveTo(BX+1,y+.5);g.lineTo(BX+1+s*1.4,y+1);g.stroke();ell(g,BX+1+s*1.7,y+1.1,.75,.55,['#c8b48a','#a8946a'][k%2],OLA,.25);}}
    const n=18+Math.floor(r()*7),leaves=[];for(let k=0;k<n;k++){const a=-Math.PI*(.03+.94*(k/(n-1)))+(r()-.5)*.18,l=7+r()*5;leaves.push([a,l,r()]);}
    leaves.sort((p,q)=>Math.abs(q[0]+1.57)-Math.abs(p[0]+1.57));
    for(const[a,l,q]of leaves){const x2=BX+Math.cos(a)*l*1.05,y2=BY-1+Math.sin(a)*l*.98,mx=BX+Math.cos(a)*l*.5+(q-.5),my=BY-1+Math.sin(a)*l*.45;
      blade(g,BX+(q-.5)*1.2,BY-1,mx,my,x2,y2,1.9,col[0],col[q<.3?1:2],.4);
      g.strokeStyle='rgba(230,235,200,0.35)';g.lineWidth=.18;g.beginPath();g.moveTo(BX,BY-1.5);g.quadraticCurveTo(mx,my,x2,y2);g.stroke();
      if(q<.4){g.strokeStyle='#4a3a22';g.lineWidth=.35;g.beginPath();g.moveTo(x2,y2);g.lineTo(x2+Math.cos(a)*.9,y2+Math.sin(a)*.9);g.stroke();}
      if(q>.7){g.strokeStyle='rgba(235,225,200,0.6)';g.lineWidth=.12;g.beginPath();g.moveTo(x2-.6,y2+.6);g.quadraticCurveTo(x2+1.2,y2+.2,x2+.6,y2+1.6);g.stroke();}}
    ell(g,BX,BY-.6,2.2,.8,'#4a4a2e');},0,1);}
// ---------- weeds: broadleaf rosettes, thin stems and tiny flowers ----------
function weedHD(v){return hdSprite('wv2_'+v,22,16,g=>{const r=mulberry(1400+v*7),BY=13.5;ell(g,11,BY+.2,6.5,1.5,'rgba(0,0,0,0.2)');
    for(let t=0;t<3;t++){const cx=5+t*5.5+(r()-.5)*2,cy=BY+(r()-.5);
      if((v+t)%2===0){for(let k=0;k<7;k++){const a=-Math.PI*(.05+.9*k/6)+(r()-.5)*.2,l=2+r()*2.2;blade(g,cx,cy,cx+Math.cos(a)*l*.5,cy+Math.sin(a)*l*.4-.3,cx+Math.cos(a)*l*1.2,cy+Math.sin(a)*l*.55,1.6,'#4e5a26',['#7a8a3e','#8a9a48','#a0a85a'][k%3],.3);}}
      else{for(let k=0;k<6;k++){const a=-Math.PI/2+(r()-.5)*1.3,l=3+r()*4,x2=cx+Math.cos(a)*l,y2=cy+Math.sin(a)*l;blade(g,cx,cy,cx+(x2-cx)*.3,cy+(y2-cy)*.6,x2,y2,.6,'#5e6a2e',['#8a8a3a','#a89a58','#b4a466'][k%3],.25);
        if(r()<.5){const c=['#e8d070','#e8e0d0','#c8a0c8'][Math.floor(r()*3)];for(let q=0;q<5;q++){const qa=q/5*6.283;ell(g,x2+Math.cos(qa)*.5,y2+Math.sin(qa)*.4,.35,.3,c);}ell(g,x2,y2,.25,.25,'#8a6a2a');}}}}},0,1.5);}
// ---------- fallen sticks: bark grain, broken ends, twigs and leaf litter ----------
function sticksHD(v){return hdSprite('sv2_'+v,26,16,g=>{const r=mulberry(5200+v*29);ell(g,13,12.4,9,1.8,'rgba(0,0,0,0.25)');g.lineCap='round';
    const n=2+Math.floor(r()*3),cols=[['#8a6a46','#5e4630','#a8865a'],['#9a7a52','#6a4e34','#b8966a'],['#7a5e40','#4e3824','#987a58']];
    for(let k=0;k<n;k++){const a=(r()-.5)*.9+(k%2?.25:-.25),l=9+r()*7,cx=13+(r()-.5)*5,cy=10.5+(r()-.5)*2.4,x0=cx-Math.cos(a)*l/2,y0=cy-Math.sin(a)*l/4,x1=cx+Math.cos(a)*l/2,y1=cy+Math.sin(a)*l/4,c=cols[k%3],w=.9+r()*.6;
      g.strokeStyle=OLA;g.lineWidth=w+.6;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle=c[0];g.lineWidth=w;g.stroke();
      g.strokeStyle=c[1];g.lineWidth=.18;for(let q=0;q<3;q++){const o=(q-1)*w*.28;g.beginPath();g.moveTo(x0,y0+o);g.lineTo(x1,y1+o);g.stroke();}
      g.strokeStyle='rgba(255,235,200,0.35)';g.lineWidth=.2;g.beginPath();g.moveTo(x0,y0-w*.35);g.lineTo(x1,y1-w*.35);g.stroke();
      ell(g,x1,y1,w*.45,w*.5,c[2],OLA,.2);ell(g,x1,y1,w*.2,w*.22,c[1]);
      for(let t=0;t<2+Math.floor(r()*2);t++){const u=.2+r()*.6,bx=x0+(x1-x0)*u,by=y0+(y1-y0)*u,ba=a+(r()<.5?-1:1)*(.6+r()*.5),bl=1.8+r()*1.6;g.strokeStyle=OLA;g.lineWidth=.8;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(ba)*bl,by+Math.sin(ba)*bl*.5-.5);g.stroke();g.strokeStyle=c[1];g.lineWidth=.4;g.stroke();}}
    for(let k=0;k<6;k++){const x=5+r()*16,y=10+r()*3.5;g.fillStyle=['#a88a4a','#8a6e3a','#b49a5a','#7a6a3a'][k%4];g.beginPath();g.ellipse(x,y,.9,.42,r()*3,0,7);g.fill();g.strokeStyle='rgba(60,40,20,0.5)';g.lineWidth=.12;g.beginPath();g.moveTo(x-.7,y);g.lineTo(x+.7,y);g.stroke();}},0,1);}
// ---------- dead crops: withered stalks with drooping leaves and a dry seed head ----------
function deadcropHD(v){return hdSprite('dv2_'+v,18,20,g=>{const r=mulberry(150+v),BY=18.5;ell(g,9,BY+.2,6,1.3,'rgba(0,0,0,0.2)');
    for(let i=0;i<3;i++){const x=4+i*5+(r()-.5),dx=(r()-.5)*3,top=5+r()*4;g.strokeStyle=OLA;g.lineWidth=1.1;g.beginPath();g.moveTo(x,BY);g.quadraticCurveTo(x,top+4,x+dx,top);g.stroke();g.strokeStyle=['#a8984a','#8a7a3a','#b8a45a'][i];g.lineWidth=.55;g.stroke();
      for(let k=0;k<3;k++){const y=BY-3-k*3.2,s=(k+i)%2?1:-1;blade(g,x+dx*(1-y/BY)*.3,y,x+s*2,y-1,x+s*3.4,y+1.2,1.1,'#7a6a3a','#c4b06a',.3);}
      for(let q=0;q<4;q++){g.fillStyle=q%2?'#d8c078':'#a8904a';g.beginPath();g.ellipse(x+dx+(q%2?.4:-.4),top-.4+q*.8,.45,.7,q%2?.4:-.4,0,7);g.fill();}}},0,1);}
// ---------- trees: same silhouettes as v8.9.3, repainted with fine twigs, thinner outlines and finer bark ----------
function treeHD(v){return hdSprite('tv2_'+v,60,62,g=>{const r=mulberry(4100+v*97),C=TREEC[v%4],kind=Math.floor(v/4)%4;g.lineCap='round';g.lineJoin='round';
    const BX=30,BY=57,lean=[(r()-.5)*.1,(r()-.5)*.08,(r()<.5?-1:1)*(.13+r()*.08),(r()-.5)*.06][kind];
    {const gr=g.createRadialGradient(BX,BY,1,BX,BY,14);gr.addColorStop(0,'rgba(34,24,14,0.65)');gr.addColorStop(.55,'rgba(60,44,28,0.35)');gr.addColorStop(1,'rgba(60,44,28,0)');g.fillStyle=gr;g.save();g.translate(BX,BY);g.scale(1,.4);g.beginPath();g.arc(0,0,14,0,7);g.fill();g.restore();}
    for(let k=0;k<22;k++){const a=r()*6.283,d=5+r()*8;g.fillStyle=k%3?'rgba(80,62,44,0.55)':'rgba(170,150,120,0.45)';g.fillRect(BX+Math.cos(a)*d,BY+Math.sin(a)*d*.4,.5+r()*.5,.35);}
    const segs=[],tips=[];const seg=(x,y,x2,y2,w,w2)=>segs.push([x,y,x2,y2,w,w2]);
    const H=kind===3?14+r()*6:26+r()*8,topX=BX+lean*H*1.5,topY=BY-H,w0=kind===3?6.4:5.4,w1=kind===3?4.6:2.1;
    const tr=(t,sd)=>{const x=BX+(topX-BX)*t+Math.sin(t*3)*lean*4,y=BY-1.5+(topY-BY+1.5)*t,w=w0*(1-t)+w1*t+(t<.14?(0.14-t)*20:0);return[x+sd*w/2,y,w];};
    const nR=4+Math.floor(r()*2);const roots=[];for(let k=0;k<nR;k++)roots.push([Math.PI*(.06+.88*k/(nR-1))+(r()-.5)*.2,6.5+r()*5.5]);
    for(const[a,l]of roots){const ex=BX+Math.cos(a)*l*1.15,ey=BY+Math.sin(a)*l*.36+.2,nx=-Math.sin(a),ny=Math.cos(a)*.4;
      const p0=[BX+nx*2.6,BY-1.8+ny*2.6],p1=[BX-nx*2.6,BY-1.8-ny*2.6];
      poly(g,[p0,[ex+nx*.3,ey+ny*.3],[ex-nx*.3,ey-ny*.3],p1],lgrad(g,BX,BY-2,ex,ey,[C[0],C[1],C[2]]),OLA,.5);
      g.strokeStyle=C[3];g.lineWidth=.3;g.beginPath();g.moveTo(BX,BY-2);g.lineTo(ex-Math.cos(a)*1.2,ey-.5);g.stroke();
      const sg=g.createRadialGradient(ex,ey,0,ex,ey,2.6);sg.addColorStop(0,'rgba(70,52,34,0.95)');sg.addColorStop(1,'rgba(70,52,34,0)');g.fillStyle=sg;g.fillRect(ex-3,ey-2,6,4);}
    const L=[],Rr=[];for(let k=0;k<=12;k++){const t=k/12;const a=tr(t,-1),b=tr(t,1);L.push([a[0],a[1]]);Rr.push([b[0],b[1]]);}
    poly(g,[...L,...Rr.reverse()],lgrad(g,BX-7,0,BX+7,0,[C[3],C[0],C[1],C[2]]),OLA,.7);
    const br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l-l*.06,w2=w*.62;seg(x,y,x2,y2,w,w2);if(d<=0||w<.7){tips.push([x2,y2,a,l,w2]);return;}
      const n=d>2?2:1+(r()<.55?1:0);for(let i=0;i<n;i++)br(x2,y2,a+(r()-.5)*.8+(i?.45:-.45),l*(.62+r()*.16),w2,d-1);};
    if(kind===3){const a=tr(1,-1),b=tr(1,1),cx=(a[0]+b[0])/2;poly(g,[[a[0],a[1]],[a[0]+.8,a[1]-3.2],[a[0]+2,a[1]-.9],[cx,a[1]-4.2],[b[0]-1.4,a[1]-.6],[b[0],a[1]-2.4],[b[0],b[1]]],C[3],OLA,.5);const m=tr(.6,1);br(m[0],m[1],-.45,4,1.2,0);}
    else{const c=tr(1,0);const nb=kind===1?2:3;for(let i=0;i<nb;i++)br(c[0],c[1],-Math.PI/2+lean*2+(i-(nb-1)/2)*(.62+r()*.3),7+r()*4,2,kind===1?2:3);
      for(let i=0;i<(kind===2?3:2);i++){const t=.45+r()*.35,sd=r()<.5?-1:1,p=tr(t,sd*.85);br(p[0],p[1],-Math.PI/2+sd*(.85+r()*.4),4+r()*4,1.4,kind===1?1:2);}}
    const quad=(s_,grow)=>{const[x,y,x2,y2,w,w2]=s_,dx=x2-x,dy=y2-y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,a=(w+grow)/2,b=(w2+grow)/2;return[[x+nx*a,y+ny*a],[x2+nx*b,y2+ny*b],[x2-nx*b,y2-ny*b],[x-nx*a,y-ny*a]];};
    // fine twigs fanning out of every branch tip (drawn under the branches' outline pass so joints stay clean)
    const twigs=[];for(const[x,y,a,l,w]of tips){const n=2+Math.floor(r()*3);for(let i=0;i<n;i++){const ta=a+(r()-.5)*1.4,tl=l*(.35+r()*.35);const x2=x+Math.cos(ta)*tl,y2=y+Math.sin(ta)*tl;twigs.push([x,y,x2,y2]);if(r()<.6){const ta2=ta+(r()-.5)*1.2,tl2=tl*.55;twigs.push([x2,y2,x2+Math.cos(ta2)*tl2,y2+Math.sin(ta2)*tl2]);}}}
    g.strokeStyle=OLA;g.lineWidth=.7;for(const t of twigs){g.beginPath();g.moveTo(t[0],t[1]);g.lineTo(t[2],t[3]);g.stroke();}
    g.strokeStyle=C[1];g.lineWidth=.32;for(const t of twigs){g.beginPath();g.moveTo(t[0],t[1]);g.lineTo(t[2],t[3]);g.stroke();}
    g.fillStyle=OLA;for(const s_ of segs){g.beginPath();const q=quad(s_,.75);g.moveTo(...q[0]);for(const p of q.slice(1))g.lineTo(...p);g.closePath();g.fill();g.beginPath();g.arc(s_[2],s_[3],(s_[5]+.75)/2,0,7);g.fill();g.beginPath();g.arc(s_[0],s_[1],(s_[4]+.75)/2,0,7);g.fill();}
    for(const s_ of segs){g.fillStyle=C[1];g.beginPath();const q=quad(s_,0);g.moveTo(...q[0]);for(const p of q.slice(1))g.lineTo(...p);g.closePath();g.fill();g.beginPath();g.arc(s_[2],s_[3],s_[5]/2,0,7);g.fill();g.beginPath();g.arc(s_[0],s_[1],s_[4]/2,0,7);g.fill();}
    for(const s_ of segs){g.strokeStyle=C[3];g.lineWidth=Math.max(.2,s_[4]*.22);g.beginPath();g.moveTo(s_[0]-s_[4]*.2,s_[1]-s_[4]*.12);g.lineTo(s_[2]-s_[5]*.2,s_[3]-s_[5]*.12);g.stroke();
      if(s_[4]>1.1){g.strokeStyle=C[2];g.lineWidth=s_[4]*.16;g.beginPath();g.moveTo(s_[0]+s_[4]*.22,s_[1]+s_[4]*.1);g.lineTo(s_[2]+s_[5]*.22,s_[3]+s_[5]*.1);g.stroke();}}
    {const a=tr(.9,-1),b=tr(.9,1),c=tr(1,-1),d=tr(1,1);poly(g,[[a[0],a[1]],[c[0],c[1]],[d[0],d[1]],[b[0],b[1]]],lgrad(g,BX-5,0,BX+5,0,[C[3],C[0],C[1]]));}
    // finer bark: many thin grooves with breaks, cracks across them, knots, bleached streaks, lichen
    g.lineWidth=.3;for(let k=0;k<9;k++){const off=-.8+k*.2;g.strokeStyle=k%2?'rgba(20,12,6,0.55)':'rgba(20,12,6,0.35)';g.beginPath();let on=false;for(let s2=0;s2<=14;s2++){const t=.04+s2/14*.86,p=tr(t,off),jx=(r()-.5)*.5;if(r()<.12){on=false;continue;}on?g.lineTo(p[0]+jx,p[1]):g.moveTo(p[0]+jx,p[1]);on=true;}g.stroke();}
    g.strokeStyle='rgba(20,12,6,0.4)';g.lineWidth=.22;for(let k=0;k<7;k++){const t=.1+r()*.75,p=tr(t,-.6+r()*.4),q=tr(t+.01,.2+r()*.5);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]+(r()-.5)*.6);g.stroke();}
    g.strokeStyle='rgba(255,240,215,0.22)';g.lineWidth=.3;for(let k=0;k<3;k++){const off=-.75+k*.12;g.beginPath();for(let s2=0;s2<=8;s2++){const p=tr(.06+s2/8*.8,off);s2?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);}g.stroke();}
    for(let k=0;k<2+(kind===3?1:0);k++){const p=tr(.25+r()*.55,(r()-.5)*.6);ell(g,p[0],p[1],1,1.4,C[2],OLA,.35);ell(g,p[0]+.2,p[1]+.2,.45,.7,'#120a06');g.strokeStyle=C[3];g.lineWidth=.2;g.beginPath();g.ellipse(p[0],p[1],1.3,1.8,0,0,7);g.stroke();}
    if(kind===1){g.fillStyle='rgba(230,225,210,0.25)';for(let k=0;k<5;k++){const p=tr(.15+r()*.65,-.5);g.fillRect(p[0],p[1],.9,2+r()*3);}}
    for(let k=0;k<10;k++){const p=tr(.05+r()*.5,(r()-.5)*.9);g.fillStyle=['rgba(140,150,90,0.6)','rgba(170,170,120,0.5)','rgba(110,120,70,0.55)'][k%3];g.beginPath();g.ellipse(p[0],p[1],.4+r()*.5,.3+r()*.35,r()*3,0,7);g.fill();}
    // a few dead leaves still clinging to the twig tips on some trees
    if(kind===0||kind===2)for(const t of twigs)if(r()<.12){g.fillStyle=['#8a6a3a','#6e5430','#a8864a'][Math.floor(r()*3)];g.beginPath();g.ellipse(t[2],t[3]+.4,.55,.32,r()*3,0,7);g.fill();}
    g.fillStyle='rgba(78,58,38,0.85)';g.beginPath();g.ellipse(BX,BY+.4,5.2,1.4,0,0,Math.PI);g.fill();
    for(let k=0;k<5+Math.floor(r()*3);k++){const cx=BX+(r()-.5)*20,cy=BY+(r()-.1)*3.4;for(let j=0;j<8;j++){const a=-Math.PI/2+(r()-.5)*1.4,l=1.8+r()*3.2,x2=cx+Math.cos(a)*l,y2=cy+Math.sin(a)*l;blade(g,cx,cy,cx+(x2-cx)*.25,cy+(y2-cy)*.6,x2,y2,.55,'#5e5a2a',['#8a8a3a','#a89a58','#6e7a2e'][j%3],.25);}}
  },false,1);}
