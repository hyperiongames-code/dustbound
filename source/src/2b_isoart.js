// ================= ISOMETRIC ASSETS (v6) =================
function dk(hex,f){const n=parseInt(hex.slice(1),16);const r=Math.round(((n>>16)&255)*f),g=Math.round(((n>>8)&255)*f),b=Math.round((n&255)*f);return'#'+((1<<24)|(Math.min(255,r)<<16)|(Math.min(255,g)<<8)|Math.min(255,b)).toString(16).slice(1);}
function ispr(cw,ch,fn){return mk(cw,ch,g=>{const ax=Math.floor(cw/2),ay=ch-4;fn(g,(x,y,z)=>[Math.round(ax+x-y),Math.round(ay+(x+y)/2-z)]);});}
function ishadow(g,pr,cx,cy,w,d,pad=2){g.fillStyle='rgba(0,0,0,0.3)';const pts=[[cx-w/2-pad,cy-d/2-pad],[cx+w/2+pad,cy-d/2-pad],[cx+w/2+pad,cy+d/2+pad],[cx-w/2-pad,cy+d/2+pad]].map(([x,y])=>pr(x,y,0));g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fill();}
function iline(g,pr,a,b,c){const n=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))*2)+1;g.fillStyle=c;for(let i=0;i<=n;i++){const t=i/n;const p=pr(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t);g.fillRect(p[0],p[1],1,1);}}
// box: centre (x0,y0), base z0, size w (x), d (y), h (z). dec.L = front (+y) face, dec.R = side (+x) face, dec.T = top. u,v in 0..1 (v up)
function ibox(g,pr,x0,y0,z0,w,d,h,cT,cL,cR,dec,noOut){const X0=x0-w/2,X1=x0+w/2,Y0=y0-d/2,Y1=y0+d/2,Z1=z0+h;dec=dec||{};
  const px=(p,c)=>{g.fillStyle=c;g.fillRect(p[0],p[1],1,1);};
  for(let y=Y0;y<=Y1+.01;y+=.5)for(let z=z0;z<=Z1+.01;z+=.5){const c=(dec.R&&dec.R((y-Y0)/d,(z-z0)/(h||1)))||cR;px(pr(X1,y,z),c);}
  for(let x=X0;x<=X1+.01;x+=.5)for(let z=z0;z<=Z1+.01;z+=.5){const c=(dec.L&&dec.L((x-X0)/w,(z-z0)/(h||1)))||cL;px(pr(x,Y1,z),c);}
  for(let x=X0;x<=X1+.01;x+=.5)for(let y=Y0;y<=Y1+.01;y+=.5){const c=(dec.T&&dec.T((x-X0)/w,(y-Y0)/d))||cT;px(pr(x,y,Z1),c);}
  if(noOut)return;const O='#1c1612',hl=dk(cT,1.15);
  iline(g,pr,[X0,Y1,z0],[X0,Y1,Z1],O);iline(g,pr,[X1,Y0,z0],[X1,Y0,Z1],O);iline(g,pr,[X0,Y1,z0],[X1,Y1,z0],O);iline(g,pr,[X1,Y0,z0],[X1,Y1,z0],O);
  iline(g,pr,[X0,Y0,Z1],[X1,Y0,Z1],O);iline(g,pr,[X0,Y0,Z1],[X0,Y1,Z1],O);iline(g,pr,[X0,Y1,Z1],[X1,Y1,Z1],hl);iline(g,pr,[X1,Y0,Z1],[X1,Y1,Z1],hl);iline(g,pr,[X1,Y1,z0],[X1,Y1,Z1],dk(cL,.8));}
const grain=(base,dark,r)=>(u,v)=>r()<.12?dark:null;
function genIsoSprites(){
  const r=mulberry(4242);
  SPR.crate=[ispr(26,26,(g,pr)=>{ishadow(g,pr,0,0,12,12);const plank=(u,v)=>{if(Math.abs(v-.5)<.07)return'#5e4022';if(Math.abs(u-v)<.07)return'#6e4c2a';if(u<.06||u>.94||v<.08||v>.92)return'#6e4c2a';return null;};ibox(g,pr,0,0,0,12,12,10,'#a87c4a','#8a6236','#6e4c2a',{L:plank,R:plank,T:(u,v)=>(Math.floor(u*4)%2&&v>.05)?'#9a7040':null});})];
  SPR.scrate=[ispr(26,26,(g,pr)=>{ishadow(g,pr,0,0,12,12);const m=(u,v)=>((u<.15||u>.85)&&(v<.2||v>.8))?'#8a9094':Math.abs(v-.5)<.07?'#4e3620':null;ibox(g,pr,0,0,0,12,12,10,'#9a7448','#7a5a36','#5e4428',{L:m,R:m,T:(u,v)=>((u<.15||u>.85)&&(v<.15||v>.85))?'#aab0b4':null});iline(g,pr,[0,6,5],[0,6,6],'#c8b070');})];
  SPR.locker=[ispr(22,34,(g,pr)=>{ishadow(g,pr,0,0,10,7);ibox(g,pr,0,0,0,10,7,21,'#8a9a9e','#6e7e82','#4e5e62',{L:(u,v)=>{if(Math.abs(u-.5)<.05)return'#3e4a4e';if(v>.75&&v<.92&&Math.floor(v*40)%2&&(u<.4||u>.6)&&u>.1&&u<.9)return'#3e4a4e';if(Math.abs(v-.45)<.04&&(Math.abs(u-.38)<.04||Math.abs(u-.62)<.04))return'#c8b070';if(r()<.03)return'#8a4a2a';return null;}});})];
  SPR.fridge=[ispr(22,34,(g,pr)=>{ishadow(g,pr,0,0,10,8);ibox(g,pr,0,0,0,10,8,21,'#e0dac2','#c9c2a8','#a39c84',{L:(u,v)=>{if(Math.abs(v-.62)<.03)return'#a39c84';if(u>.82&&u<.9&&((v>.68&&v<.85)||(v>.3&&v<.55)))return'#55504c';if(r()<.04)return'#8a5a30';return null;}});})];
  SPR.cabinet=[ispr(24,24,(g,pr)=>{ishadow(g,pr,0,0,12,8);ibox(g,pr,0,0,0,12,8,12,'#8a6236','#6e4a2a','#4e341c',{L:(u,v)=>{if(Math.abs(v-.33)<.04||Math.abs(v-.66)<.04)return'#4a301a';if(Math.abs(u-.5)<.06&&(Math.abs(v-.18)<.05||Math.abs(v-.5)<.05||Math.abs(v-.82)<.05))return'#c8b070';return null;}});})];
  SPR.toolbox=[ispr(20,16,(g,pr)=>{ishadow(g,pr,0,0,11,6);ibox(g,pr,0,0,0,11,6,5,'#c85a40','#a83a2a','#7a2418',{L:(u,v)=>Math.abs(u-.5)<.06&&v>.5?'#c8b070':null});iline(g,pr,[-3,0,5],[-3,0,7],'#1c1612');iline(g,pr,[3,0,5],[3,0,7],'#1c1612');iline(g,pr,[-3,0,7],[3,0,7],'#1c1612');})];
  SPR.shelf=[0,1].map(v=>ispr(26,34,(g,pr)=>{const rr=mulberry(300+v);ishadow(g,pr,0,0,14,6);ibox(g,pr,0,0,0,14,6,21,'#7a8084','#5a5f62','#3e4244',{L:(u,vv)=>{for(const s of[.05,.36,.68])if(Math.abs(vv-s)<.04)return'#8a9094';if(u<.06||u>.94)return'#4a4e50';const band=vv<.36?0:vv<.68?1:2,slot=Math.floor(u*5);const h2=hash(slot,band,v+9);if(h2<.65&&((vv-[.05,.36,.68][band])<.22))return['#c0392b','#e8c547','#3c7fd0','#d8d0b8','#5fae3c','#a87c4a'][Math.floor(h2*9)%6];return'#2a2e30';}});}));
  SPR.medcab=[ispr(20,26,(g,pr)=>{ibox(g,pr,0,0,5,10,4,12,'#ece6d4','#d8d2c0','#a8a290',{L:(u,v)=>(Math.abs(u-.5)<.1&&Math.abs(v-.5)<.32)||(Math.abs(v-.5)<.1&&Math.abs(u-.5)<.3)?'#c0392b':null});})];
  SPR.pump=[ispr(20,36,(g,pr)=>{ishadow(g,pr,0,0,7,6);ibox(g,pr,0,0,0,7,6,20,'#c84a3a','#a8322a','#7a2018',{L:(u,v)=>{if(v>.78)return'#d8d0b8';if(v>.55&&v<.72&&u>.2&&u<.8)return u>.4&&u<.6&&v>.6&&v<.67?'#5fae3c':'#2a3a2a';if(Math.abs(v-.4)<.04)return'#e8c547';return null;}});iline(g,pr,[3.5,3,12],[5,5,3],'#1c1612');})];
  const CARC=[['#8a4a2a','#a8603a','#5e311c'],['#4e7672','#6a938e','#33504d'],['#a89a72','#c4b78e','#7a6e50'],['#6a6e72','#8a8e92','#45484b']];
  SPR.car=CARC.map((c,vi)=>ispr(56,40,(g,pr)=>{const rr=mulberry(500+vi);ishadow(g,pr,0,0,30,14,1);
    const rust=()=>rr()<.07?(rr()<.5?'#6a3a1e':'#9a5a32'):null;
    for(const[wx,wy]of[[-9,7],[9,7],[9,-7]]){const p=pr(wx,wy,2);g.fillStyle='#141210';g.fillRect(p[0]-3,p[1]-2,6,5);g.fillStyle='#3a3632';g.fillRect(p[0]-1,p[1],2,2);}
    ibox(g,pr,0,0,2,30,14,7,c[1],c[0],c[2],{L:(u,v)=>{if(Math.abs(u-.45)<.02||Math.abs(u-.72)<.02)return dk(c[0],.75);if(v<.15)return dk(c[0],.7);return rust();},R:(u,v)=>{if(v>.35&&v<.6&&(u<.2||u>.8))return'#d8c88a';return rust();},T:()=>rust()});
    for(const[wx,wy]of[[-9,7],[9,7]]){const p=pr(wx,wy+.5,2);g.fillStyle='#141210';g.fillRect(p[0]-3,p[1]-2,6,4);g.fillStyle='#3a3632';g.fillRect(p[0]-1,p[1]-1,2,2);}
    const win=(u,v)=>v>.15&&v<.92&&u>.08&&u<.92&&Math.abs(u-.5)>.05?(rr()<.08?'#8fa4ae':'#26313a'):null;
    ibox(g,pr,-2,0,9,15,12,6,c[1],c[0],c[2],{L:win,R:(u,v)=>v>.15&&v<.9&&u>.1&&u<.9?'#26313a':null});}));
  SPR.tent=[ispr(46,34,(g,pr)=>{ishadow(g,pr,0,0,28,18,1);const w=28,d=18,h=14;
    for(let y=-d/2;y<=d/2;y+=.5)for(let x=-w/2;x<=w/2;x+=.5){const z=h*(1-Math.abs(y)/(d/2));const p=pr(x,y,z);g.fillStyle=y<0?'#55542e':(Math.abs(x)<1?'#8a8a50':'#6b6a3a');if(y>0&&Math.abs(y-d/2)<.6)g.fillStyle='#1c1612';g.fillRect(p[0],p[1],1,1);}
    for(let y=-d/2;y<=d/2;y+=.5){const zm=h*(1-Math.abs(y)/(d/2));for(let z=0;z<=zm;z+=.5){const p=pr(w/2,y,z);g.fillStyle=(Math.abs(y)<(zm-z)*.35&&z<zm*.7)?'#1e1c12':'#4e4d28';g.fillRect(p[0],p[1],1,1);}}
    iline(g,pr,[-w/2,0,h],[w/2,0,h],'#9a9a5e');iline(g,pr,[w/2,-d/2,0],[w/2,0,h],'#1c1612');iline(g,pr,[w/2,d/2,0],[w/2,0,h],'#1c1612');})];
  SPR.table=[ispr(26,24,(g,pr)=>{ishadow(g,pr,0,0,14,12);for(const[a,b]of[[-6,-5],[6,-5],[-6,5],[6,5]])ibox(g,pr,a,b,0,1.5,1.5,7,'#5e4022','#5e4022','#4a301a',null,1);ibox(g,pr,0,0,7,14,12,2,'#9a7048','#7a5232','#5e4022');const p=pr(-2,-1,9);g.fillStyle='#d8d0c0';g.fillRect(p[0]-2,p[1]-1,4,2);const q=pr(3,2,9);g.fillStyle='#c0392b';g.fillRect(q[0],q[1]-3,2,3);g.fillStyle='#e8c547';g.fillRect(q[0],q[1]-3,2,1);})];
  SPR.chair=[ispr(16,22,(g,pr)=>{ishadow(g,pr,0,0,7,7,1);for(const[a,b]of[[-3,-3],[3,-3],[-3,3],[3,3]])ibox(g,pr,a,b,0,1,1,5,'#5e4022','#5e4022','#4a301a',null,1);ibox(g,pr,0,0,5,7,7,1.5,'#9a7048','#7a5232','#5e4022');ibox(g,pr,0,-3,6.5,7,1,7,'#8a6236','#6a4a2c','#4a301a');})];
  SPR.oldbed=[ispr(30,30,(g,pr)=>{ishadow(g,pr,0,0,12,24);ibox(g,pr,0,0,0,12,24,5,'#a8a088','#55595d','#3a3e42',{T:(u,v)=>{if(v<.18)return u>.1&&u<.9&&v>.04?'#c8c0a8':'#7a7f84';if(v>.5)return(Math.floor(v*20)%3===0)?'#7a6a48':'#6a5a3a';if(Math.abs(u-.5)<.15&&Math.abs(v-.35)<.08)return'#8a7a5a';return null;}});ibox(g,pr,0,-12,0,12,1.5,10,'#7a7f84','#55595d','#3a3e42');})];
  SPR.bed=[ispr(34,34,(g,pr)=>{ishadow(g,pr,0,0,13,28);ibox(g,pr,0,0,0,13,28,5,'#b8a888','#5e4022','#3e2a16',{T:(u,v)=>{if(v<.17)return u>.1&&u<.9&&v>.03?'#ece6d8':'#7a5a36';if(v>.38)return(Math.floor(v*24)%4===0)?'#6e844a':'#5a6e3a';return null;}});ibox(g,pr,0,-14,0,13,2,11,'#8a6236','#6a4a2c','#4a301a');})];
  SPR.couch=[ispr(46,28,(g,pr)=>{ishadow(g,pr,0,0,28,11);ibox(g,pr,0,0,0,28,11,5,'#7a9a72','#5e7a58','#3e5a3a',{L:(u,v)=>Math.abs(u-.5)<.02?'#3e5a3a':null,T:(u,v)=>Math.abs(u-.5)<.02?'#5e7a58':(Math.abs(u-.7)<.05&&Math.abs(v-.5)<.15?'#8a7a5a':null)});ibox(g,pr,0,-4.5,5,28,2.5,7,'#6a8a64','#4e6a4a','#344832');ibox(g,pr,-13,.5,5,2.5,10,3,'#6a8a64','#4e6a4a','#344832');ibox(g,pr,13,.5,5,2.5,10,3,'#6a8a64','#4e6a4a','#344832');})];
  SPR.tv=[ispr(20,20,(g,pr)=>{ishadow(g,pr,0,0,10,8);ibox(g,pr,0,0,0,10,8,8,'#7a756e','#5a5550','#3a3632',{L:(u,v)=>u>.12&&u<.88&&v>.15&&v<.85?((u-.3)*(v-.5)>0.02&&r()<.2?'#8fa4ae':'#1a2228'):null});iline(g,pr,[0,0,8],[-3,-2,13],'#1c1612');iline(g,pr,[0,0,8],[3,-3,12],'#1c1612');})];
  const wb=(g,pr)=>{ishadow(g,pr,0,0,16,10);for(const[a,b]of[[-7,-4],[7,-4],[-7,4],[7,4]])ibox(g,pr,a,b,0,1.5,1.5,8,'#5e4022','#5e4022','#4a301a',null,1);ibox(g,pr,0,0,3,15,9,1,'#6e4c2a','#5e4022','#4a301a',null,1);ibox(g,pr,0,0,8,16,10,2,'#a87c4a','#8a6236','#5e4022');ibox(g,pr,-5,-2,10,4,3,3,'#8a8e92','#6a6e72','#45484b');
    const p=pr(2,1,10);g.fillStyle='#9aa0a6';g.fillRect(p[0],p[1]-1,4,1);g.fillRect(p[0]+3,p[1]-2,1,1);const q=pr(5,-2,10);g.fillStyle='#8a6236';g.fillRect(q[0],q[1]-1,3,1);g.fillStyle='#55595d';g.fillRect(q[0]+2,q[1]-3,2,2);const s=pr(-1,3,10);g.fillStyle='#c0392b';g.fillRect(s[0],s[1]-1,2,1);};
  SPR.workbench=[ispr(30,28,wb)];
  SPR.bench=[ispr(34,36,(g,pr)=>{wb(g,pr);ibox(g,pr,0,-5.5,10,16,1,12,'#7a7f84','#5a5f62','#3e4244',{L:(u,v)=>{if(Math.floor(u*12)%3===0&&Math.floor(v*10)%3===0)return'#2a2e30';if(Math.abs(u-.3)<.03&&v>.3&&v<.8)return'#9aa0a6';if(Math.abs(u-.7)<.05&&v>.4&&v<.7)return'#c0392b';return null;}});})];
  SPR.forge=[ispr(36,40,(g,pr)=>{ishadow(g,pr,0,0,16,14);ibox(g,pr,0,0,0,16,14,9,'#6a6660','#55524c','#3a3836',{L:(u,v)=>{if(u>.3&&u<.7&&v>.2&&v<.75)return v<.45?'#ffb84a':'#e07b28';if(Math.floor(u*8+(Math.floor(v*4)%2)*.5)%2===0&&Math.floor(v*16)%4===0)return'#2e2c28';return null;},T:(u,v)=>Math.abs(u-.5)<.25&&Math.abs(v-.5)<.25?(r()<.3?'#ffb84a':'#3a1a0a'):null});
    ibox(g,pr,4,-4,9,4,4,14,'#45484b','#3a3e42','#26282a');ibox(g,pr,-9,6,0,5,3,6,'#55595d','#45484b','#2e3236');const p=pr(-9,6,6);g.fillStyle='#8a8e92';g.fillRect(p[0]-3,p[1]-1,6,1);})];
  SPR.stove=[ispr(24,36,(g,pr)=>{ishadow(g,pr,0,0,10,10);ibox(g,pr,0,0,0,10,10,11,'#55504c','#3a3532','#24201e',{L:(u,v)=>u>.2&&u<.8&&v>.25&&v<.7?(v>.38&&v<.55?'#e07b28':'#24201e'):null});ibox(g,pr,2,-2,11,3,3,11,'#55504c','#4a4542','#2e2a28');})];
  SPR.planter=[ispr(26,20,(g,pr)=>{ishadow(g,pr,0,0,14,14);ibox(g,pr,0,0,0,14,14,5,'#3f2a19','#8a6236','#6e4a2a',{L:(u,v)=>Math.abs(v-.5)<.1?'#5e4022':null,R:(u,v)=>Math.abs(v-.5)<.1?'#4a301a':null,T:(u,v)=>(u<.08||u>.92||v<.08||v>.92)?'#8a6236':(Math.floor(v*7)%2?'#33220f':null)});})];
  SPR.trophy=[ispr(42,40,(g,pr)=>{for(const z of[1,9,17])ibox(g,pr,0,0,z,28,5,1,'#8a6236','#6e4a2a','#4a301a');ibox(g,pr,-14,0,0,1.5,5,25,'#7a5a36','#5e4022','#3e2a16');ibox(g,pr,14,0,0,1.5,5,25,'#7a5a36','#5e4022','#3e2a16');ibox(g,pr,0,-2.5,0,28,.5,25,'#5e4022','#4a301a','#3e2a16',null,1);})];
  const fence=(ax,brk)=>ispr(26,24,(g,pr)=>{const sw=(a,b)=>ax?[a,b]:[b,a];for(const t of[-7,7]){if(brk&&t===7)continue;const[x,y]=sw(t,0);ibox(g,pr,x,y,0,2,2,11,'#9a7a52','#7a5c3a','#5e4428');}
    for(const z of[4,8]){const len=brk&&z===8?9:16;const off=brk&&z===8?-3.5:0;const[x,y]=sw(off,0);const[w,d]=sw(len,1);ibox(g,pr,x,y,z,w,d,1.5,'#9a7a52','#8a6a44','#6e5232',null,1);}});
  SPR.fencex=[fence(1,0),fence(1,1)];SPR.fencey=[fence(0,0),fence(0,1)];
  SPR.campfire=[ispr(22,18,(g,pr)=>{for(let a=0;a<6.28;a+=.75){const p=pr(Math.cos(a)*6,Math.sin(a)*6,0);g.fillStyle='#1c1612';g.fillRect(p[0]-1,p[1]-1,4,3);g.fillStyle=a%1.5<.75?'#8a867e':'#6a6660';g.fillRect(p[0],p[1]-1,2,2);}const c=pr(0,0,0);g.fillStyle='#2a2622';g.fillRect(c[0]-4,c[1]-2,8,4);iline(g,pr,[-4,-2,1],[4,2,1],'#5e4022');iline(g,pr,[-4,2,1],[4,-2,1],'#6e4c2a');})];
  SPR.ash=[ispr(22,18,(g,pr)=>{for(let a=0;a<6.28;a+=.75){const p=pr(Math.cos(a)*6,Math.sin(a)*6,0);g.fillStyle='#1c1612';g.fillRect(p[0]-1,p[1]-1,4,3);g.fillStyle='#6a6660';g.fillRect(p[0],p[1]-1,2,2);}const c=pr(0,0,0);g.fillStyle='#3a3632';g.fillRect(c[0]-4,c[1]-2,8,4);g.fillStyle='#55504c';g.fillRect(c[0]-2,c[1]-1,4,1);})];
  for(const k of['car','crate','locker','fridge','cabinet','toolbox','shelf','medcab','remains','tent'])SPR[k+'_dim']=SPR[k].map(dimmed);}
// relic slot positions on the iso trophy shelf, relative to its tile-centre anchor
function trophySlot(i){const c=i%4,r=Math.floor(i/4);const x=-10.5+c*7,y=1,z=3+r*8;return[x-y,(x+y)/2-z];}

// ---------- isometric characters ----------
// dir: 0 front-right (SE), 1 front-left (SW), 2 back-right (NE), 3 back-left (NW)
function drawHumanIso(x,y,d,fr,o){x=RP(x);y=RP(y);const fl=o.flash,C=c=>fl?'#ffffff':c;
  ctx.fillStyle='rgba(0,0,0,0.32)';ctx.fillRect(x-5,y-1,10,2);ctx.fillRect(x-3,y-2,6,4);
  ctx.save();if(d&1){ctx.translate(2*x,0);ctx.scale(-1,1);}const back=d>=2,hu=o.zombie?1:0;
  const jk=C(o.jacket),jl=C(o.jacketL),jd=C(dk(o.jacket,.72)),pa=C(o.pants),pd=C(dk(o.pants,.75)),bo=C(o.boots||'#2a2018'),sk=C(o.skin),sd=C(dk(o.skin,.8)),ha=C(o.hair),pk=o.pack||0,pc=C(o.packCol||'#5e5a3a');
  const sw=fr===1?1:fr===3?-1:0;
  if(!back){
    if(pk)oR(x-6,y-12+hu,2,6+Math.min(2,pk),pc);
    if(!o.zombie){oR(x-5,y-10-sw+hu,2,5,jd);fR(x-5,y-6-sw+hu,2,1,sd);}
    oR(x-2,y-5-(sw<0?1:0),2,5,pd);fR(x-2,y-1-(sw<0?1:0),2,1,bo);oR(x+1,y-4-(sw>0?1:0),2,4,pa);fR(x+1,y-1-(sw>0?1:0),3,1,bo);
    oR(x-3,y-11+hu,7,7,jk);fR(x+2,y-11+hu,2,7,jd);fR(x,y-10+hu,1,5,jl);fR(x-3,y-5,7,1,C('#3a2a1a'));if(pk){fR(x-2,y-11+hu,1,4,pc);}
    if(o.zombie){oR(x+3,y-9+hu,5,2,jk);fR(x+7,y-9+hu,1,2,sk);oR(x+1,y-8+hu,5,2,jd);fR(x+5,y-8+hu,1,2,sd);}
    else{oR(x+3,y-10+sw+hu,2,5,jk);fR(x+3,y-6+sw+hu,2,1,sk);}
    oR(x-2,y-17+hu,6,6,sk);fR(x+2,y-17+hu,2,6,sd);fR(x-2,y-17+hu,6,2,ha);fR(x-2,y-15+hu,2,3,ha);fR(x-1,y-14+hu,1,1,sd);
    fR(x+1,y-14+hu,1,1,'#18120d');fR(x+3,y-14+hu,1,1,'#18120d');if(o.glow){fR(x+1,y-14+hu,1,1,'#d4ff8a');fR(x+3,y-14+hu,1,1,'#d4ff8a');}
    if(o.mask===1)fR(x,y-13+hu,4,2,C('#a8603a'));if(o.mask===2){fR(x,y-13+hu,4,2,C('#55595d'));fR(x+2,y-12+hu,2,2,C('#5fae3c'));}
    if(o.mask===3){fR(x-1,y-15+hu,5,2,C('#4fd1c5'));fR(x,y-15+hu,1,1,C('#c6fffa'));fR(x,y-13+hu,4,2,C('#45484b'));fR(x+2,y-12+hu,2,2,C('#5fae3c'));}}
  else{
    if(!o.zombie){oR(x+3,y-10+sw+hu,2,5,jd);}
    oR(x-2,y-5-(sw>0?1:0),2,5,pa);fR(x-2,y-1-(sw>0?1:0),2,1,bo);oR(x+1,y-5-(sw<0?1:0),2,5,pd);fR(x+1,y-1-(sw<0?1:0),2,1,bo);
    oR(x-3,y-11+hu,7,7,jk);fR(x-3,y-11+hu,2,7,jd);fR(x-3,y-5,7,1,C('#3a2a1a'));
    if(o.zombie){oR(x+2,y-10+hu,4,2,jd);}else{oR(x-5,y-10-sw+hu,2,5,jk);fR(x-5,y-6-sw+hu,2,1,sk);}
    oR(x-2,y-17+hu,6,6,ha);fR(x-2,y-14+hu,1,2,sk);fR(x-2,y-17+hu,6,1,C(dk(o.hair,1.2)));
    if(o.mask>=2)fR(x+2,y-13+hu,2,2,C('#45484b'));
    if(pk){oR(x-2,y-12+hu,6,6+Math.min(3,pk),pc);fR(x-2,y-12+hu,6,2,C('#7a7650'));fR(x,y-9+hu,2,1,C('#c8b070'));fR(x+3,y-12+hu,1,6+Math.min(3,pk),C(dk(o.packCol||'#5e5a3a',.7)));}}
  ctx.restore();}
