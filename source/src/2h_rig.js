// ================= PLAYER v10.109: realistic-proportion 3D painterly rig =================
// Realistic adult anatomical proportions matching the Clothing paper-doll survivor:
// 16 facings, planted-foot 2-bone IK walk/run cycles, 8-frame melee combos, tool swings,
// continuous smooth painterly shading + specular + micro-grain + all clothing/gear visuals.
const RIG={S:.52,LW:36,LH:41,AX:18,AY:35,DIRS:16,cap:6,eq:''};
const RCACHE=new Map();
// material palettes: [light, mid, dark] (gritty weathered Dustbound tones matching paper-doll)
const RMAT=[
  ['#e2b890','#c4926a','#8c6244'], // 0 weathered skin
  ['#5a4232','#3c2a1e','#221610'], // 1 dark brown hair
  ['#b6ad9e','#948b7c','#665f54'], // 2 starter faded henley shirt
  ['#564434','#3e3024','#281e16'], // 3 dark vest / trim
  ['#9a825e','#7a6446','#50402c'], // 4 khaki-brown cargo trousers
  ['#5e4634','#443022','#2a1c14'], // 5 scuffed dark brown boots
  ['#9e8868','#7c684c','#544632'], // 6 boot wrap / laces
  ['#7a684a','#5e4e34','#3e3422'], // 7 pack
  ['#56422c','#40301e','#2a1e12'], // 8 strap
  ['#483624','#362618','#22160e'], // 9 belt / boot sole
  ['#1c1612','#14100c','#0c0a08'], // 10 eye
  ['#946450','#7e503e','#5e3a2c'], // 11 mouth
  ['#707a50','#545e3a','#384026'], // 12 bedroll
  ['#886442','#6a4a2e','#46301c'], // 13 leather armour
  ['#94989c','#6e7276','#484c50'], // 14 metal armour
  ['#9e4e32','#7e3c24','#562616'], // 15 bandana
  ['#666c70','#4c5054','#323638'], // 16 respirator
  ['#8cb8b4','#547e7a','#324e4c'], // 17 goggle / visor lens
  ['#a87c52','#805c3a','#543a24'], // 18 handle
  ['#d4d8dc','#9ca0a4','#64686c'], // 19 steel
  ['#d8be6e','#b09650','#786230'], // 20 buckle
  ['#847c6e','#665f54','#464038'], // 21 cuff / seams
  ['#b84230','#8a2c1e','#5a1a12'], // 22 fire-axe crimson
  ['#b8c88c','#8a9a60','#58643c'], // 23 chitin blade
  ['#9a9488','#746e64','#4c4840'], // 24 stone / concrete head
];
const RMATC=RMAT.map(b=>b.map(h=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}));
const ROL=[23,17,12];
const MCC=new Map();
const hex3=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];};
// inline material from three hex shades (or one, auto-shaded); em = emissive (glows, ignores lighting)
function MC(a,b,c,em){const k=a+b+c+(em?'e':'');let m=MCC.get(k);if(!m){m=b?[hex3(a),hex3(b),hex3(c||b)]:[hex3(dk(a,1.18)),hex3(a),hex3(dk(a,.7))];if(em)m.em=1;MCC.set(k,m);}return m;}
// ---- tiny vector helpers (arrays) ----
const v3=(x,y,z)=>[x,y,z],vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vmul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vlen=a=>Math.hypot(a[0],a[1],a[2]),vnorm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},
  vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// primitives: cap (capsule), box (oriented rounded box), sph, hair (head-relative)
function pCap(a,b,r,m,det){return{k:0,a,b,r,m,det,ba:vsub(b,a),bb:vdot(vsub(b,a),vsub(b,a)),bc:vmul(vadd(a,b),.5),br:vlen(vsub(b,a))/2+r};}
function pBox(c,u,v,w,h,r,m,det){return{k:1,c,u,v,w,h,r,m,det,bc:c,br:Math.hypot(h[0],h[1],h[2])+r};}
function pSph(c,r,m,det){return{k:2,c,r,m,det,bc:c,br:r};}
// ellipsoid with axes u,v,w and radii h (approximate distance, fine for marching)
function pEll(c,u,v,w,h,m,det){return{k:4,c,u,v,w,h,m,det,bc:c,br:Math.max(h[0],h[1],h[2])};}
function primD(q,x,y,z){
  if(q.k===2){return Math.hypot(x-q.c[0],y-q.c[1],z-q.c[2])-q.r;}
  if(q.k===0){const px=x-q.a[0],py=y-q.a[1],pz=z-q.a[2];let h=(px*q.ba[0]+py*q.ba[1]+pz*q.ba[2])/q.bb;h=h<0?0:h>1?1:h;return Math.hypot(px-q.ba[0]*h,py-q.ba[1]*h,pz-q.ba[2]*h)-q.r;}
  if(q.k===4){const px=x-q.c[0],py=y-q.c[1],pz=z-q.c[2],a=(px*q.u[0]+py*q.u[1]+pz*q.u[2])/q.h[0],b=(px*q.v[0]+py*q.v[1]+pz*q.v[2])/q.h[1],c=(px*q.w[0]+py*q.w[1]+pz*q.w[2])/q.h[2];
    const k0=Math.sqrt(a*a+b*b+c*c),k1=Math.sqrt(a*a/(q.h[0]*q.h[0])+b*b/(q.h[1]*q.h[1])+c*c/(q.h[2]*q.h[2]))||1e-6;return k0*(k0-1)/k1;}
  if(q.k===1){const px=x-q.c[0],py=y-q.c[1],pz=z-q.c[2];const a=Math.abs(px*q.u[0]+py*q.u[1]+pz*q.u[2])-q.h[0]+q.r,b=Math.abs(px*q.v[0]+py*q.v[1]+pz*q.v[2])-q.h[1]+q.r,c=Math.abs(px*q.w[0]+py*q.w[1]+pz*q.w[2])-q.h[2]+q.r;
    return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0))+Math.min(Math.max(a,b,c),0)-q.r;}
  // hair: tousled cap around the head, scaled to H.R so realistic adult head proportions fit snugly
  const H=q.H,sc=H.R/3.45,px=x-H.c[0],py=y-H.c[1],pz=z-H.c[2];const la=px*H.f[0]+py*H.f[1],lb=px*H.r[0]+py*H.r[1],lc=pz;
  const ox=px+H.f[0]*.32*sc,oy=py+H.f[1]*.32*sc,oz=pz-.42*sc,l=Math.hypot(ox,oy,oz)||1;
  const tous=(.28*Math.sin(ox/l*7.1+oz/l*3.3)*Math.sin(oy/l*6.3-oz/l*5.1)+.16*Math.sin((ox+oy)/l*11+oz/l*9))*sc;
  const ds=l-(H.R+.26*sc+tous);
  const fr=(1.15+.45*Math.abs(Math.sin(lb/sc*2.3+.6))-Math.max(0,Math.abs(lb/sc)-2.2)*.75)*sc;
  const g1=fr-lc,g2=la+.55*sc,g3=-(lc+2.6*sc+Math.max(0,-la)*.2);
  return Math.max(ds,Math.min(g1,g2)*.8,g3);}
let RHIT=-1;
const RCAND=new Int16Array(64);let RCN=0;
function rigSDFc(P,x,y,z){let d=1e9,hi=-1;for(let k=0;k<RCN;k++){const i=RCAND[k],q=P[i];const e=primD(q,x,y,z);if(e<d){d=e;hi=i;}}RHIT=hi;return d;}
function rigSDF(P,x,y,z){let d=1e9,hi=-1;for(let i=0;i<P.length;i++){const q=P[i];const bx=x-q.bc[0],by=y-q.bc[1],bz=z-q.bc[2];if(Math.sqrt(bx*bx+by*by+bz*bz)-q.br-.8>d)continue;const e=primD(q,x,y,z);if(e<d){d=e;hi=i;}}RHIT=hi;return d;}

// ---- 3D equipped weapon geometry attached to grip along axis `dir` ----
function rigWeapon(P,grip,dir,perp,wpn){
  if(!wpn||wpn==='fists')return;
  const dn=vnorm(dir),pn=vnorm(vsub(perp,vmul(dn,vdot(perp,dn)))),sn=vnorm(vcross(dn,pn));
  if(wpn==='spear'){
    P.push(pCap(vadd(grip,vmul(dn,-6.2)),vadd(grip,vmul(dn,12.5)),.42,18,null));
    P.push(pBox(vadd(grip,vmul(dn,13.8)),dn,pn,sn,[2.1,.85,.35],.15,24,null));
  }else if(wpn==='maul'){
    P.push(pCap(vadd(grip,vmul(dn,-2.8)),vadd(grip,vmul(dn,10.5)),.42,19,null));
    P.push(pBox(vadd(grip,vmul(dn,10.2)),dn,pn,sn,[1.7,2.6,1.6],.35,24,null));
  }else if(wpn==='axe'||wpn==='hatchet'||wpn==='crudeaxe'){
    const L=wpn==='axe'?10.5:7.6,hm=wpn==='crudeaxe'?24:wpn==='axe'?22:19;
    P.push(pCap(vadd(grip,vmul(dn,-2.2)),vadd(grip,vmul(dn,L)),.44,18,null));
    P.push(pBox(vadd(vadd(grip,vmul(dn,L-.8)),vmul(pn,1.35)),dn,pn,sn,[wpn==='axe'?1.3:1.0,wpn==='axe'?2.15:1.65,.32],.18,hm,(p)=>wpn==='axe'&&vdot(vsub(p,vadd(grip,vmul(dn,L-.8))),pn)>2.2?19:hm));
  }else if(wpn==='pickaxe'||wpn==='crudepick'){
    const L=wpn==='pickaxe'?10.2:7.8,hm=wpn==='crudepick'?24:19;
    P.push(pCap(vadd(grip,vmul(dn,-2.2)),vadd(grip,vmul(dn,L)),.44,18,null));
    P.push(pCap(vadd(vadd(grip,vmul(dn,L-.4)),vmul(pn,-3.6)),vadd(vadd(grip,vmul(dn,L-.4)),vmul(pn,3.8)),.5,hm,null));
  }else if(wpn==='machete'||wpn==='chitinblade'||wpn==='stoneknife'){
    const L=wpn==='stoneknife'?5.4:wpn==='chitinblade'?8.8:9.8,bm=wpn==='chitinblade'?23:wpn==='stoneknife'?24:19;
    P.push(pCap(vadd(grip,vmul(dn,-1.5)),vadd(grip,vmul(dn,1.8)),.46,9,null));
    P.push(pBox(vadd(grip,vmul(dn,1.8+L*.5)),dn,pn,sn,[L*.5,wpn==='stoneknife'?.62:.92,.22],.12,bm,null));
  }else if(wpn==='pipe'){
    P.push(pCap(vadd(grip,vmul(dn,-1.8)),vadd(grip,vmul(dn,9.2)),.55,19,null));
    P.push(pCap(vadd(grip,vmul(dn,8.8)),vadd(vadd(grip,vmul(dn,9.2)),vmul(pn,1.8)),.62,14,null));
  }else{ // club / nailbat
    P.push(pCap(vadd(grip,vmul(dn,-1.8)),vadd(grip,vmul(dn,8.8)),.56,18,null));
    P.push(pCap(vadd(grip,vmul(dn,5.2)),vadd(grip,vmul(dn,9.2)),.88,18,null));
    for(const[t,sd]of[[6.4,1],[7.6,-1],[8.5,1]])P.push(pCap(vadd(grip,vmul(dn,t)),vadd(vadd(grip,vmul(dn,t)),vmul(pn,sd*1.6)),.24,19,null));
  }
}
function wpnStyle(w){if(!w||w==='fists')return'punch';if(w==='spear')return'thrust';if(w==='axe'||w==='maul'||w==='pickaxe'||w==='crudepick')return'heavy';return'slash';}

// ---- pose ----
// theta: facing angle in world space; mode 0 idle,1 walk,2 run,3 tool swing,4 combat A,5 combat B; ph 0..1;
// o: equipment {armor,mask,pack,cloak,head,gloves,belt,suit,boot,hlOn,tool,look,wpn}
const SUIT_PAL={
  hazmat:{j:MC('#e2be52','#c6a034','#8c6c1c'),v:MC('#c6a034','#9e7c24','#6c5216'),c:MC('#4c5054','#363a3e','#202428'),pl:14,hd:1},
  stalker:{j:MC('#56525a','#3c3a3e','#242226'),v:MC('#3c3a3e','#2a282c','#18161a'),c:MC('#7a746c','#5c564e','#3c3832'),pl:13},
  lineman:{j:MC('#62829c','#456076','#2c3e4e'),v:MC('#456076','#32485a','#1e2c38'),c:MC('#e4c048','#c89a34','#8c681c'),pl:14},
  carapace:{j:MC('#787e64','#585c4a','#383a30'),v:MC('#585c4a','#404436','#282a22'),c:MC('#a8aeb4','#7a7e82','#52565a'),pl:MC('#9ca288','#787e64','#4c503e'),heavy:1},
  flak:{j:MC('#707e56','#546040','#363e28'),v:MC('#4a5438','#38402a','#24281a'),c:MC('#8a9470','#687052','#464c36'),pl:MC('#5c6648','#424a34','#2a3020'),chest:1},
  overalls:{j:MC('#667c96','#4a5c72','#2e3c4c'),v:MC('#8a6840','#6e5030','#4a341e'),c:MC('#e0c270','#b89a4c','#80682c')},
  firefighter:{j:MC('#a63c30','#7e2c24','#521a14'),v:MC('#8a3026','#68221a','#42140e'),c:MC('#f0d458','#d8b648','#9a7e24'),chest:1,pl:MC('#7e2c24','#5e1e18','#3a120e')},
  ranger:{j:MC('#627e50','#485e3a','#2c3c24'),v:MC('#485e3a','#36482c','#202c1a'),c:MC('#b89258','#9a7846','#6a502c')},
  bioscrubs:{j:MC('#8eb0ae','#6a8c8a','#46605e'),v:MC('#dce4e2','#b8c4c2','#889492'),c:MC('#c8442c','#9a301e','#661e12')},
  riot:{j:MC('#4c5462','#323842','#1c2026'),v:MC('#323842','#22262e','#12151a'),c:MC('#7c8696','#5c6676','#3a424e'),pl:MC('#5c6676','#3e4652','#242a32'),heavy:1},
  flight:{j:MC('#8e5e3c','#6e462c','#482c1a'),v:MC('#e6dac0','#c8bba0','#968a70'),c:MC('#c88e3a','#a06e26','#6c4816')}
};
function rigPose(theta,mode,ph,o){const TAU=6.2832;const P=[];
  const sp=o.suit?SUIT_PAL[o.suit]:null;
  // Base armour tiers get distinct authentic wasteland palettes (Rags=henley, Padded=ochre, Hide=leather, Chitin=olive, Warlord=steel)
  const baseArmP=[null,
    {j:MC('#c89848','#a47630','#6c4c1c'),v:MC('#765232','#583c22','#382414'),c:MC('#8a623c','#6a482a','#462e1a')},
    {j:MC('#825c3c','#62442a','#3e2a18'),v:MC('#563c26','#3e2a1a','#26180e'),c:MC('#9e7a48','#7c5e34','#523c1e')},
    {j:MC('#869062','#667048','#424a2c'),v:MC('#6a4a2e','#4e341e','#322012'),c:MC('#a4ae7a','#828c5c','#565e3a')},
    {j:MC('#6a7076','#4e545a','#303438'),v:MC('#464a4e','#32363a','#1e2024'),c:MC('#8e949a','#6c7278','#484c50')}
  ][o.armor||0];
  const jM=sp?sp.j:(baseArmP?baseArmP.j:2),vM=sp?sp.v:(baseArmP?baseArmP.v:3),cM=sp?sp.c:(baseArmP?baseArmP.c:21);
  const bM=o.boot==='waders'?MC('#688462','#4a6246','#2e3e2c'):o.boot==='silent'?MC('#9c7c5e','#7a5e44','#523e2a'):o.boot==='steel'?MC('#5e5852','#423e3a','#282522'):5;
  const bwM=o.boot==='waders'?MC('#e0b848','#c8a03c','#8a6c22'):o.boot==='steel'?19:6;
  const legM=[4,MC('#7488a6','#4e6078','#2e3a4a'),MC('#788864','#566446','#343e2a'),MC('#706658','#50483e','#302a24'),MC('#4e5864','#363e48','#1e242a')][o.legs||0]||4;
  const legPl=o.legs>=4?MC('#646e7c','#464e5a','#282e36'):MC('#9ca86c','#78824e','#4a522e');
  const handM=o.gloves>=4?MC('#7c8288','#5a6066','#383c40'):o.gloves===3?MC('#929e68','#707c4a','#48502e'):o.gloves===2?13:o.gloves===1?MC('#d4cab0','#b4a68a','#82765e'):0;
  const f=[Math.cos(theta),Math.sin(theta),0],r=[-Math.sin(theta),Math.cos(theta),0],Z=[0,0,1];
  const B=(a,b,c)=>[f[0]*a+r[0]*b,f[1]*a+r[1]*b,c];
  const run=mode===2,walk=mode===1,swg=mode===3,atk=mode===4||mode===5,alt=mode===5;
  const wDrop=mode===6,wIdle=mode===7,wSwim=mode===8,wFast=mode===9,inWater=mode>=6&&mode<=9,jmp=mode===10;
  const sf=swg?Math.min(5,Math.round(ph*6)):0,af=atk?Math.min(7,Math.floor(ph*8)):0;
  const wst=atk?wpnStyle(o.wpn):null;
  // gait & combat torso dynamics (grounded planted-foot IK) + 3D water drop-in & swimming kinematics
  const A=run?6.8:walk?5.2:0,lift=run?3.2:walk?1.6:0,bobA=run?0:walk?.65:0;
  const SWB=[.55,1.45,2.15,2.25,-.6,-.38],SWL=[0,-.06,-.1,-.1,.32,.24];
  const AL_H=[-.12,-.22,-.18,.22,.40,.36,.18,.04],AT_H=[-.28,-.42,-.36,.18,.44,.42,.20,.05];
  const AL_S=[-.08,-.10,.16,.30,.28,.20,.10,.02],AT_S=[-.56,-.64,.08,.64,.72,.52,.24,.06];
  const AL_P=[-.06,-.08,.20,.32,.26,.16,.06,.0],AT_P=[-.42,-.48,.22,.56,.48,.28,.12,.02];
  const AL_T=[-.14,-.20,.14,.38,.36,.24,.12,.02],AT_T=[-.46,-.52,.05,.38,.34,.20,.10,.02];
  const sgn=alt?-1:1;
  let lean=swg?SWL[sf]:atk?(wst==='heavy'?AL_H[af]:wst==='thrust'?AL_T[af]:wst==='punch'?AL_P[af]:AL_S[af]):run?.26:walk?.06:0;
  const s2=Math.sin(TAU*ph);
  // Realistic adult leg height (hip at z=17.8)
  let hipC=run?17.1+.75*Math.abs(Math.cos(TAU*ph)):swg?17.3:atk?(17.3-(af>=2&&af<=4?.6:0)):17.8-bobA*Math.abs(s2);
  if(mode===0)hipC=17.8-(ph<.5?0:.1);
  let fwdOff=run?.6:atk?(af>=2&&af<=4?1.35:af<=1?-.5:.4):0;
  let tw=atk?(wst==='heavy'?AT_H[af]:wst==='thrust'?AT_T[af]:wst==='punch'?AT_P[af]*sgn:AT_S[af]*sgn):(walk?.15:run?.22:0)*Math.sin(TAU*ph);
  if(wDrop){
    if(ph<.22){const u=ph/.22;hipC=17.6-u*4.4;lean=.12+u*.46;fwdOff=-.8+u*1.2;}
    else if(ph<.56){const u=(ph-.22)/.34;const arc=4*u*(1-u);hipC=13.2*(1-u)+8.2*u+arc*9.2;lean=.58+Math.sin(u*Math.PI)*.42-u*.1;fwdOff=.4+u*3.0;}
    else if(ph<.78){const u=(ph-.56)/.22;hipC=8.2-Math.sin(u*Math.PI*.65)*3.4;lean=.48+u*.18;fwdOff=3.4-u*1.6;}
    else{const u=(ph-.78)/.22;hipC=5.1+u*3.6;lean=.66+u*.22;fwdOff=1.8-u*1.8;}
    tw=0;
  }else if(wIdle){
    hipC=6.6+Math.sin(TAU*ph)*.65;lean=.28+.05*Math.sin(TAU*ph);fwdOff=0;tw=.10*Math.sin(TAU*ph);
  }else if(wSwim){
    hipC=8.4+Math.sin(TAU*ph-.8)*.75;lean=1.12+.08*Math.sin(TAU*ph);fwdOff=-1.2;tw=0;
  }else if(wFast){
    hipC=8.9+Math.sin(TAU*ph*2)*.42;lean=1.22;fwdOff=-1.4;tw=.42*Math.sin(TAU*ph);
  }else if(jmp){
    if(ph<.14){const u=ph/.14;hipC=17.8-u*4.2;lean=.10+u*.34;fwdOff=-.6+u*.9;tw=-.06*u;}
    else if(ph<.48){const u=(ph-.14)/.34;hipC=13.6+Math.sin(u*Math.PI*.5)*4.6;lean=.44-u*.30;fwdOff=.3+Math.sin(u*Math.PI)*1.1;tw=.14*Math.sin(u*Math.PI);}
    else if(ph<.74){const u=(ph-.48)/.26;hipC=18.2-Math.sin(u*Math.PI)*1.1;lean=.14+u*.12;fwdOff=.3;tw=.08*Math.cos(u*Math.PI);}
    else if(ph<.88){const u=(ph-.74)/.14;hipC=18.2-u*.8;lean=.26+u*.10;fwdOff=.3+u*.3;tw=-.04*u;}
    else{const u=(ph-.88)/.12,cp=Math.sin(u*Math.PI);hipC=17.4-cp*3.6+u*.4;lean=.36-u*.26+cp*.14;fwdOff=.6*(1-u);tw=0;}
  }
  const sway=walk?.28*Math.sin(TAU*ph):run?.22*Math.sin(TAU*ph):0;
  const breath=mode===0?(Math.sin(TAU*ph)*.14):0;
  const up=vnorm([f[0]*Math.sin(lean),f[1]*Math.sin(lean),Math.cos(lean)]);
  const pelvis=vadd(B(fwdOff,sway,0),[0,0,hipC+.4]);
  const rt=[r[0]*Math.cos(tw)-f[0]*Math.sin(tw),r[1]*Math.cos(tw)-f[1]*Math.sin(tw),0],ft=[f[0]*Math.cos(tw)+r[0]*Math.sin(tw),f[1]*Math.cos(tw)+r[1]*Math.sin(tw),0];
  const ftU=vnorm(vsub(ft,vmul(up,vdot(ft,up))));const at=(base,u,a,b)=>vadd(vadd(vadd(base,vmul(up,u)),vmul(ft,a)),vmul(rt,b));
  // ---- legs (realistic slender 2-bone IK, planted feet at z=0 or swimming kicks) ----
  const L1=8.8,L2=8.5;
  const showPlate=(sp&&(sp.heavy||sp.chest))||(!sp&&o.armor>=3);
  const plMat=(sp&&sp.pl)?sp.pl:(o.armor>=4?14:13);
  const pocketM=MC('#866e4e','#6a563c','#443624');
  for(let i=0;i<2;i++){const sd=i?1:-1;let fa,fl,lat=sd*(mode?1.7:1.85)+sway*.35,az=null,kBias=f;
    if(wDrop){
      if(ph<.22){fa=i?1.6:-1.8;fl=0;}
      else if(ph<.56){const u=(ph-.22)/.34;fa=i?(1.6+Math.sin(u*Math.PI)*3.0-u*2.8):(-1.8-Math.sin(u*Math.PI)*3.4-u*1.2);az=Math.max(.8,hipC-12.5+Math.sin(u*Math.PI)*(i?4.8:2.2));}
      else{const u=(ph-.56)/.44;fa=-2.6-u*3.2+(i?1.1:-1.1)*Math.sin(u*6.28);az=Math.max(.5,hipC-10.5+u*2.5);}
    }else if(wIdle){
      const phi=ph+(i?.5:0);fa=-1.4+3.4*Math.sin(TAU*phi);az=Math.max(.5,hipC-10.8+Math.cos(TAU*phi)*2.2);
    }else if(wSwim){
      const kph=(ph+.15)%1;
      if(kph<.38){const u=kph/.38;const s_=Math.sin(u*Math.PI);fa=-6.8-u*1.2;lat=sd*(1.6+s_*2.9);az=Math.max(.5,hipC-4.6+u*1.2);kBias=vnorm(vadd(vmul(r,sd*.8),vmul(Z,-.6)));}
      else{const u=(kph-.38)/.62;fa=-8.0-Math.sin(u*Math.PI*.5)*6.2;lat=sd*(1.6-.3*Math.sin(u*Math.PI));az=Math.max(.5,hipC-3.4+Math.sin(u*Math.PI)*2.4);kBias=vnorm(vadd(vmul(Z,-.85),vmul(f,.3)));}
    }else if(wFast){
      const kph=ph*2+(i?.5:0);fa=-13.8;lat=sd*1.45;az=Math.max(.5,hipC-1.8+Math.sin(TAU*kph)*2.7);kBias=vnorm(vadd(vmul(Z,-.9),vmul(f,.2)));
    }else if(jmp){
      if(ph<.14){fa=i?1.5:-1.5;fl=0;}
      else if(ph<.48){const u=(ph-.14)/.34;fa=i?(1.5+Math.sin(u*Math.PI*.7)*3.8):(-1.5-Math.sin(u*Math.PI*.7)*3.6);az=1.0+Math.sin(u*Math.PI*(i?.65:.55))*(i?6.2:3.2);}
      else if(ph<.74){const u=(ph-.48)/.26;fa=i?(3.6-u*1.4):(-3.4+u*2.2);az=(i?6.4:4.2)+Math.sin(u*Math.PI)*1.6;}
      else if(ph<.88){const u=(ph-.74)/.14;fa=i?(2.2-u*.8):(-1.2-u*.4);az=(i?5.2:3.8)*(1-u)+.95;}
      else{fa=i?1.4:-1.6;fl=0;}
    }else if(swg){fa=i?-2.1:2.6;fl=0;}
    else if(atk){const lunge=af>=2&&af<=4?1.6:af<=1?-.4:.5;fa=(i?(alt?3.2+lunge:-2.6):(alt?-2.6:3.2+lunge));fl=0;}
    else{const phi=ph+(i?.5:0),s=Math.sin(TAU*phi),c=Math.cos(TAU*phi);fa=A*s;fl=lift*Math.max(0,c)*(run?1:Math.max(0,c));if(run&&c<-.2)fl+=.5;}
    const hip=vadd(pelvis,vadd(vmul(r,sd*1.55),[0,0,-.5]));
    let ank=vadd(B(fa,lat,0),[0,0,az!==null?az:(.95+fl)]);
    let v=vsub(ank,hip),d=vlen(v);if(d>L1+L2-.05){ank=vadd(hip,vmul(v,(L1+L2-.05)/d));v=vsub(ank,hip);d=L1+L2-.05;}
    const dn=vmul(v,1/d),x=(d*d+L1*L1-L2*L2)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-x*x));let bend=vsub(kBias,vmul(dn,vdot(kBias,dn)));bend=vnorm(bend);
    const knee=vadd(vadd(hip,vmul(dn,x)),vmul(bend,h));
    P.push(pCap(hip,knee,1.38,legM,(p)=>{const q=vsub(p,knee);if(vlen(q)<1.65&&(showPlate||o.legs>=2))return o.legs>=3?legPl:plMat;if(vdot(vsub(p,hip),r)*sd>.9&&p[2]>10&&p[2]<15)return pocketM;return legM;}));
    P.push(pCap(knee,ank,1.12,legM,(p)=>o.legs>=3&&vdot(vsub(p,knee),f)>.5?legPl:legM));
    P.push(pCap(vadd(ank,[0,0,.15]),vadd(ank,[0,0,o.boot==='waders'?4.2:2.6]),1.22,bwM,(p)=>(Math.floor(p[2]*2.2+.3)&1)?bwM:bM));
    const pitch=fl>.3?Math.min(.5,fl*.12):0,fu=vnorm([f[0]*Math.cos(pitch),f[1]*Math.cos(pitch),-Math.sin(pitch)]),fw=vnorm(vcross(fu,r));
    const bw=fw[2]<0?vmul(fw,-1):fw;
    const bootC=vadd(ank,vadd(vmul(fu,.8),vmul(bw,-.15)));
    P.push(pBox(bootC,fu,r,bw,[2.05,1.02,.76],.48,bM,(p)=>p[2]<.4+Math.max(0,fl-.2)*.6?9:(o.boot==='steel'&&vdot(vsub(p,bootC),fu)>.95?19:bM)));}
  // ---- torso (tapered athletic adult chest & waist) ----
  const waistC=at(pelvis,2.5,0,0),chestC=at(pelvis,7.0+breath,0,0);
  const stName=o.suit||'';
  const refBand=MC('#f4dc62','#dec042','#9e821c'),medRed=MC('#d84a36','#b23424','#741c12');
  const tdet=(c,hu,isChest)=>(p,n)=>{const q=vsub(p,c),la=vdot(q,ftU),lb=vdot(q,rt),lc=vdot(q,up);
    if(!isChest&&lc<-1.6)return Math.abs(lb)<.48&&la>0?20:9;
    if(stName==='firefighter'||stName==='lineman'){
      if(!isChest&&lc>-.4&&lc<.25)return refBand;
      if(isChest&&lc>-1.3&&lc<-.6)return refBand;
    }
    if(stName==='overalls'&&la>0&&isChest&&Math.abs(Math.abs(lb)-1.35)<.36)return vM;
    if(stName==='bioscrubs'&&isChest&&la>.7&&lb>-.1&&lb<1.4&&lc>-.1&&lc<1.0&&(Math.abs(lb-.65)<.22||Math.abs(lc-.45)<.22))return medRed;
    if(stName==='ranger'&&isChest&&la>.7&&lb>.5&&lb<1.3&&lc>.1&&lc<.9)return 20;
    if(stName==='flight'&&isChest&&lc>1.1&&la>-.5)return vM;
    if(!sp&&!o.armor&&isChest&&la>.8&&Math.abs(lb)<.25&&lc>.5)return 21; // henley neckline placket
    if((sp||o.armor>=1)&&la>0&&Math.abs(lb)<.14)return cM;
    if((sp||o.armor>=1)&&isChest&&la>0&&lc>-1.1&&lc<-.7&&Math.abs(lb)>.65)return cM;
    if(!isChest&&la>.5&&Math.abs(lb)>1.0&&Math.abs(lb)<1.95&&lc>-1.0&&lc<.25&&(sp||o.armor>=1))return vM;
    return jM;};
  P.push(pBox(waistC,ftU,rt,up,[1.52,2.68,2.35],.75,jM,tdet(waistC,2.35,false)));
  P.push(pBox(chestC,ftU,rt,up,[1.85,3.45,2.45],.92,jM,tdet(chestC,2.45,true)));
  if(sp||o.armor>=1)P.push(pCap(at(pelvis,9.4,-.4,-1.55),at(pelvis,9.4,-.4,1.55),.62,stName==='flight'?vM:cM,null));
  if(showPlate)P.push(pBox(at(pelvis,6.9,1.65,0),ftU,rt,up,[.48,2.35,2.25],.35,plMat,(p)=>{
    const q=vsub(p,at(pelvis,6.9,1.65,0)),lb=vdot(q,rt),lc=vdot(q,up);
    if(Math.abs(lb)>1.7&&Math.abs(lc)>1.5)return 20;
    if(!sp&&o.armor>=4&&lc>-1.1&&lc<-.48)return refBand;
    return plMat;}));
  // Belt / Harness pouches & bandolier
  if(o.belt>=1){
    if(o.belt>=3)P.push(pCap(at(pelvis,9.2,1.85,-2.3),at(pelvis,1.6,1.75,2.35),.42,13,null));
    else if(o.belt===1)P.push(pCap(at(pelvis,9.0,1.75,-2.2),at(pelvis,2.0,1.65,2.2),.32,6,null));
    if(o.belt>=2){for(const s of[-1,1])P.push(pBox(at(pelvis,1.6,.3,s*2.95),ftU,rt,up,[.78,.58,.88],.22,13,null));}
  }
  // Outerwear / Cloak mantle & draped cape
  if(o.cloak>=1){
    const clM=o.cloak===3?MC('#7c7868','#5e5a4e','#3e3c34'):o.cloak===2?MC('#846648','#644c34','#40301e'):MC('#6e8078','#54645e','#36423c');
    P.push(pBox(at(pelvis,8.9,-1.05,0),ftU,rt,up,[1.45,4.1,1.35],.65,clM,null));
    P.push(pBox(at(pelvis,4.6,-2.1,0),ftU,rt,up,[.68,3.35,3.25],.48,clM,null));
  }
  // ---- head (realistic adult oval cranium 1:7 proportion, subtle eyes, weathered beard/stubble) ----
  const headLift=(wSwim||wFast)?1.5:(wDrop&&ph>.78)?(ph-.78)/.22*1.0:0;
  const neckB=at(pelvis,9.6,0,0),neckT=vadd(at(pelvis,11.1,.1,0),[0,0,headLift*.6]);P.push(pCap(neckB,neckT,.92,0,null));
  const hc=vadd(at(pelvis,13.65,.22,0),[0,0,headLift]),HR=2.42,hy=(wFast?Math.sin(TAU*ph)*.28:0)+(o.look||0);
  const hf=[ft[0]*Math.cos(hy)+rt[0]*Math.sin(hy),ft[1]*Math.cos(hy)+rt[1]*Math.sin(hy),0],hr=[-hf[1],hf[0],0];
  const beardM=MC('#564030','#3c2c20','#241812');
  const headDet=(p)=>{const q=vsub(p,hc),l=vlen(q)||1,na=vdot(q,hf)/l,nb=vdot(q,hr)/l,nc=q[2]/l;
    if(sp&&sp.hd&&na>.25&&nc>-.1&&nc<.48)return 17;
    if(o.mask===1&&na>.15&&nc<-.10)return 15;
    if(o.mask>=3&&nc>-.04&&nc<.32)return na>.58&&Math.abs(nb)>.12&&Math.abs(nb)<.62?17:16;
    for(const s of[-1,1]){const e=(na*.89+nb*s*.36+nc*.09)/.965;if(e>.989&&na>.58)return 10;const bw=(na*.84+nb*s*.36+nc*.34)/.974;if(bw>.984&&nc>.22&&nc<.40)return 1;}
    if(na>.82&&Math.abs(nb)<.20&&nc>-.50&&nc<-.38)return 11;
    // Rugged short beard & jawline stubble matching Image 2 survivor
    if(na>.18&&nc<-.24&&Math.abs(nb)<.78)return beardM;
    return 0;};
  P.push(pEll(hc,hf,hr,Z,[2.32,2.14,2.64],0,headDet));
  P.push(pSph(vadd(hc,vadd(vmul(hf,2.28),[0,0,-.22])),.44,0,null));
  for(const s of[-1,1])P.push(pSph(vadd(hc,vadd(vmul(hr,s*2.08),vmul(hf,-.18))),.56,0,null));
  if(!(o.head>=2||(sp&&sp.hd))){
    P.push({k:3,m:1,H:{c:hc,f:hf,r:hr,R:HR},bc:hc,br:HR+1.1,det:null});
  }
  // Headgear scaled to realistic adult head
  if(o.head===1){
    const capM=MC('#8e7e62','#6e6048','#4a402e');
    P.push(pEll(vadd(hc,[0,0,1.25]),hf,hr,[0,0,1],[2.65,2.55,1.65],capM,null));
    P.push(pBox(vadd(hc,vadd(vmul(hf,2.35),[0,0,.78])),hf,hr,[0,0,1],[1.25,1.85,.24],.12,capM,null));
  }else if(o.head===2){
    const hatM=MC('#ebc64a','#ca9e28','#8e6e16');
    P.push(pEll(vadd(hc,[0,0,1.35]),hf,hr,[0,0,1],[2.85,2.72,1.85],hatM,null));
    P.push(pBox(vadd(hc,vadd(vmul(hf,2.05),[0,0,.55])),hf,hr,[0,0,1],[1.05,2.15,.22],.12,hatM,null));
    const lampM=o.hlOn?MC('#ffffff','#d8f4ff','#98d8ff',1):16;
    P.push(pSph(vadd(hc,vadd(vmul(hf,2.75),[0,0,1.5])),.68,lampM,null));
  }else if(o.head===3){
    const rhM=MC('#76808a','#565e68','#363c44');
    P.push(pEll(vadd(hc,[0,0,.95]),hf,hr,[0,0,1],[2.9,2.8,2.25],rhM,null));
    P.push(pBox(vadd(hc,vadd(vmul(hf,2.35),[0,0,.52])),hf,hr,[0,0,1],[.52,1.95,.72],.18,17,null));
  }else if(o.head===4||(sp&&sp.hd)){
    const hoodM=(sp&&sp.hd)?sp.j:MC('#5c7c96','#405a70','#283a4a');
    P.push(pEll(vadd(hc,vadd(vmul(hf,-.3),[0,0,.7])),hf,hr,[0,0,1],[2.9,2.85,2.6],hoodM,null));
  }
  if(o.mask===2||o.mask===3){const mc=vadd(hc,vadd(vmul(hf,2.2),[0,0,-1.15]));P.push(pBox(mc,hf,hr,[0,0,1],[.58,.98,.68],.32,16,null));P.push(pCap(vadd(mc,vmul(hr,.7)),vadd(vadd(mc,vmul(hr,1.45)),vmul(hf,.38)),.52,14,null));}
  // ---- pack ----
  const pk=o.pack||1,ph_=Math.min(2.4,pk*.55);
  const packC=at(pelvis,6.7+ph_*.2,-(1.95+1.35),0);
  P.push(pBox(packC,ftU,rt,up,[1.4,2.75,3.2+ph_*.4],.65,7,(p)=>{const q=vsub(p,packC),la=vdot(q,ftU),lb=vdot(q,rt),lc=vdot(q,up);
    if(lc>2.0+ph_*.4)return 8;if(la<-1.0&&lc<-.5&&lc>-2.2&&Math.abs(lb)<1.8)return 8;if(la<-1.0&&Math.abs(lb)<.32&&lc>-.5&&lc<.5)return 20;return 7;}));
  if(pk>=2)P.push(pCap(at(pelvis,10.5+ph_*.45,-3.2,-3.0),at(pelvis,10.5+ph_*.45,-3.2,3.0),.98,12,(p)=>{const q=vsub(p,at(pelvis,10.5+ph_*.45,-3.2,0));return Math.abs(vdot(q,rt))>1.9&&Math.abs(vdot(q,rt))<2.35?8:12;}));
  for(const s of[-1,1])P.push(pCap(at(pelvis,9.2,1.35,s*2.15),at(pelvis,3.7,1.85,s*2.25),.36,8,null));
  // ---- arms (realistic athletic shoulder width & slim sleeves) ----
  const shoulder=s=>at(pelvis,8.9,0,s*3.75);
  const showPauld=(sp&&sp.heavy)||(!sp&&o.armor>=2);
  if(showPauld)for(const s of[-1,1])P.push(pSph(vadd(shoulder(s),vmul(up,.45)),(sp&&sp.heavy)?1.7:1.45,plMat,null));
  const U1=5.3,U2=4.9;
  const foreDet=(hand)=>(p)=>vlen(vsub(p,hand))<(o.gloves>=3?2.3:1.25)?(o.gloves>=3?handM:cM):jM;
  if(inWater){
    const drawSwimArm=(S,hand,elOff)=>{
      const v=vsub(hand,S),d=vlen(v)||1,maxL=U1+U2-.05;
      const h2=d>maxL?vadd(S,vmul(v,maxL/d)):hand;
      const mid=vmul(vadd(S,h2),.5),el=vadd(mid,elOff);
      P.push(pCap(S,el,1.10,jM,null));P.push(pCap(el,h2,.94,jM,foreDet(h2)));P.push(pSph(h2,.88,handM,null));
    };
    for(let i=0;i<2;i++){
      const s=i?1:-1,S=shoulder(s);
      let hand,elOff;
      if(wDrop){
        if(ph<.22){
          const u=ph/.22;
          hand=vadd(vadd(vadd(S,vmul(f,-2.5-u*2.8)),vmul(r,s*(1.4+u*.6))),vmul(Z,-4.8+u*1.2));
          elOff=vadd(vmul(f,-1.6),vmul(r,s*1.2));
        }else if(ph<.56){
          const u=(ph-.22)/.34;
          hand=vadd(vadd(vadd(S,vmul(f,4.2+Math.sin(u*Math.PI)*3.8)),vmul(r,s*(1.8+u*1.6))),vmul(Z,3.0-u*7.8));
          elOff=vadd(vmul(Z,1.4-u*1.8),vmul(r,s*1.6));
        }else if(ph<.78){
          const u=(ph-.56)/.22;
          hand=vadd(vadd(vadd(S,vmul(f,3.2-u*1.4)),vmul(r,s*(4.2+Math.sin(u*Math.PI)*2.8))),vmul(Z,-3.8+u*1.4));
          elOff=vadd(vmul(Z,-1.2),vmul(r,s*2.0));
        }else{
          const u=(ph-.78)/.22;
          hand=vadd(vadd(vadd(S,vmul(f,1.8+u*2.6)),vmul(r,s*(4.2-u*1.2))),vmul(Z,-2.4+u*.8));
          elOff=vadd(vmul(Z,-1.4),vmul(r,s*1.6));
        }
      }else if(wIdle){
        const a=TAU*ph;
        hand=vadd(vadd(vadd(S,vmul(f,3.0+Math.sin(a)*2.2)),vmul(r,s*(3.4+Math.cos(a)*2.4))),vmul(Z,-3.0+Math.sin(a*2)*.9));
        elOff=vadd(vmul(Z,-1.6),vmul(r,s*1.8));
      }else if(wSwim){
        if(ph<.32){
          const u=ph/.32;
          hand=vadd(vadd(vadd(S,vmul(f,3.4+u*5.8)),vmul(r,s*(1.0+u*.6))),vmul(Z,-1.0+u*.3));
          elOff=vadd(vmul(Z,-.9),vmul(r,s*1.3));
        }else if(ph<.68){
          const u=(ph-.32)/.36,sw_=Math.sin(u*Math.PI);
          hand=vadd(vadd(vadd(S,vmul(f,9.2-u*11.6)),vmul(r,s*(1.6+sw_*5.2))),vmul(Z,-.7-sw_*2.6));
          elOff=vadd(vmul(Z,-1.3),vmul(r,s*2.2));
        }else{
          const u=(ph-.68)/.32;
          hand=vadd(vadd(vadd(S,vmul(f,-2.4+u*5.8)),vmul(r,s*(1.6-u*.6))),vmul(Z,-2.4+u*1.4));
          elOff=vadd(vmul(Z,-1.5),vmul(r,s*1.2));
        }
      }else{
        // Front crawl (mode 9): alternating underwater pull + high-elbow over-water recovery
        const phi=(ph+(i?.5:0))%1;
        if(phi<.5){
          const u=phi/.5,dip=Math.sin(u*Math.PI);
          hand=vadd(vadd(vadd(S,vmul(f,9.0-u*14.6)),vmul(r,s*(1.2+dip*1.8))),vmul(Z,-.4-dip*4.6));
          elOff=vadd(vmul(Z,-2.2),vmul(r,s*1.6));
        }else{
          const u=(phi-.5)/.5,arch=Math.sin(u*Math.PI);
          hand=vadd(vadd(vadd(S,vmul(f,-5.6+u*14.6)),vmul(r,s*(2.2+arch*2.4))),vmul(Z,.2+arch*4.8));
          elOff=vadd(vmul(Z,3.0*arch+.6),vmul(r,s*2.4));
        }
      }
      drawSwimArm(S,hand,elOff);
    }
  }
  else if(jmp){
    const drawJmpArm=(S,hand,elOff)=>{
      const v=vsub(hand,S),d=vlen(v)||1,maxL=U1+U2-.05;
      const h2=d>maxL?vadd(S,vmul(v,maxL/d)):hand;
      const mid=vmul(vadd(S,h2),.5),el=vadd(mid,elOff);
      P.push(pCap(S,el,1.10,jM,null));P.push(pCap(el,h2,.94,jM,foreDet(h2)));P.push(pSph(h2,.88,handM,null));
      return h2;
    };
    for(let i=0;i<2;i++){
      const s=i?1:-1,S=shoulder(s);
      let hand,elOff;
      if(ph<.14){
        const u=ph/.14;
        hand=vadd(vadd(vadd(S,vmul(f,-2.2-u*3.2)),vmul(r,s*(1.4+u*.8))),vmul(Z,-5.4+u*1.2));
        elOff=vadd(vmul(f,-1.5),vmul(r,s*1.2));
      }else if(ph<.48){
        const u=(ph-.14)/.34,sw_=Math.sin(u*Math.PI*.75);
        const asym=i?1:-1;
        hand=vadd(vadd(vadd(S,vmul(f,-5.0+u*9.8+asym*1.2*sw_)),vmul(r,s*(2.2+sw_*1.6))),vmul(Z,-4.2+sw_*7.4));
        elOff=vadd(vmul(Z,-1.0+sw_*1.2),vmul(r,s*1.6));
      }else if(ph<.74){
        const u=(ph-.48)/.26;
        hand=vadd(vadd(vadd(S,vmul(f,4.2-u*1.8)),vmul(r,s*(3.4+Math.sin(u*Math.PI)*1.2))),vmul(Z,1.4-u*2.6));
        elOff=vadd(vmul(Z,-1.2),vmul(r,s*1.8));
      }else if(ph<.88){
        const u=(ph-.74)/.14;
        hand=vadd(vadd(vadd(S,vmul(f,2.4+u*1.6)),vmul(r,s*(3.4-u*1.0))),vmul(Z,-1.2-u*2.8));
        elOff=vadd(vmul(Z,-1.4),vmul(r,s*1.4));
      }else{
        const u=(ph-.88)/.12,cp=Math.sin(u*Math.PI);
        hand=vadd(vadd(vadd(S,vmul(f,4.0*(1-u)+cp*1.4)),vmul(r,s*(2.4-u*1.2))),vmul(Z,-4.0-cp*1.6-u*2.8));
        elOff=vadd(vmul(Z,-1.6),vmul(r,s*1.2));
      }
      const h2=drawJmpArm(S,hand,elOff);
      if(i===1&&o.wpn&&o.wpn!=='fists'){const wd=vnorm(vadd(vmul(ftU,.75),vmul(up,-.28)));rigWeapon(P,h2,wd,up,o.wpn);}
    }
  }
  else if(swg){const beta=SWB[sf],dir=vnorm(vadd(vmul(ftU,Math.cos(beta)),vmul(up,Math.sin(beta)))),sc=at(pelvis,8.9,0,0),grip=vadd(sc,vmul(dir,6.2));
    for(const s of[-1,1]){const S=shoulder(s),hand=vadd(grip,vmul(dir,s*.7)),mid=vmul(vadd(S,hand),.5),el=vadd(vadd(mid,vmul(up,-1.1)),vmul(rt,s*1.0));
      P.push(pCap(S,el,1.10,jM,null));P.push(pCap(el,hand,.94,jM,foreDet(hand)));P.push(pSph(hand,.88,handM,null));}
    const tk=o.tool,a0=vadd(grip,vmul(dir,-2.2)),a1=vadd(grip,vmul(dir,9.4));P.push(pCap(a0,a1,.42,18,null));
    const vv=vnorm(vsub(vmul(ftU,Math.sin(beta)),vmul(up,Math.cos(beta))));
    if(tk==='axe')P.push(pBox(vadd(a1,vmul(vv,1.3)),dir,vv,vnorm(vcross(dir,vv)),[.95,1.9,.32],.2,19,(p)=>vdot(vsub(p,a1),vv)>2.4?19:19));
    else{P.push(pCap(vadd(a1,vmul(vv,-3.6)),vadd(a1,vmul(vv,3.9)),.5,19,null));}}
  else if(atk){
    const drawArm=(S,hand,elOff)=>{const mid=vmul(vadd(S,hand),.5),el=vadd(mid,elOff);
      P.push(pCap(S,el,1.12,jM,null));P.push(pCap(el,hand,.94,jM,foreDet(hand)));P.push(pSph(hand,.90,handM,null));};
    if(wst==='punch'){
      const ext=[-.8,-1.2,4.8,8.8,8.2,5.0,2.2,.6][af],sideOff=[.8,1.1,.2,-1.1,-.9,-.2,.3,.6][af];
      const zOff=[-1.0,-.8,.2,.9,.7,.1,-.4,-.8][af];
      for(const s of[-1,1]){const S=shoulder(s),active=(s===sgn);
        if(active){const hand=vadd(vadd(vadd(S,vmul(f,ext)),vmul(r,s*sideOff)),vmul(Z,zOff));
          drawArm(S,hand,vadd(vmul(Z,-1.3),vmul(r,s*1.4)));}
        else{const hand=vadd(vadd(vadd(S,vmul(f,3.2)),vmul(r,-s*1.4)),vmul(Z,-.4));
          drawArm(S,hand,vadd(vmul(Z,-2.2),vmul(r,s*1.1)));}}
    }else if(wst==='heavy'){
      const beta=[1.15,2.05,2.38,.75,-.58,-.74,-.42,.12][af];
      const yaw=[-.22,-.34,-.28,.08,.34,.38,.22,.05][af];
      const f2=vnorm(vadd(vmul(ftU,Math.cos(yaw)),vmul(rt,Math.sin(yaw))));
      const dir=vnorm(vadd(vmul(f2,Math.cos(beta)),vmul(up,Math.sin(beta))));
      const sc=at(pelvis,8.9,0,0),grip=vadd(sc,vmul(dir,6.5));
      for(const s of[-1,1]){const S=shoulder(s),hand=vadd(grip,vmul(dir,s*.85));
        drawArm(S,hand,vadd(vmul(up,-1.2),vmul(rt,s*1.2)));}
      const perp=vnorm(vsub(vmul(f2,Math.sin(beta)),vmul(up,Math.cos(beta))));
      rigWeapon(P,grip,dir,perp,o.wpn);
    }else if(wst==='thrust'){
      const push=[-3.2,-4.0,3.2,8.4,7.8,4.6,1.8,0][af];
      const backH=at(pelvis,6.4,push-2.0,2.6),frontH=at(pelvis,7.2,push+4.2,-1.5);
      drawArm(shoulder(1),backH,vadd(vmul(up,-1.8),vmul(rt,2.0)));
      drawArm(shoulder(-1),frontH,vadd(vmul(up,-1.8),vmul(rt,-1.6)));
      const dir=vnorm(vsub(frontH,backH));
      rigWeapon(P,frontH,dir,up,o.wpn);
    }else{
      const swAng=[1.15,1.38,.22,-.92,-1.24,-1.06,-.55,-.10][af]*sgn;
      const elev=[.32,.42,.08,-.22,-.32,-.26,-.12,0][af];
      const swingDir=vnorm(vadd(vadd(vmul(f,Math.cos(swAng)),vmul(r,Math.sin(swAng))),vmul(Z,elev)));
      const S=shoulder(1),hand=vadd(S,vmul(swingDir,8.2));
      drawArm(S,hand,vadd(vmul(Z,-1.1),vmul(r,1.1*sgn)));
      const offH=vadd(vadd(vadd(shoulder(-1),vmul(f,2.0)),vmul(r,-1.6)),vmul(Z,-2.2));
      drawArm(shoulder(-1),offH,vadd(vmul(Z,-1.8),vmul(r,-1.4)));
      const wDir=vnorm(vadd(vmul(swingDir,.85),vmul(Z,elev*.5+.15)));
      rigWeapon(P,hand,wDir,Z,o.wpn);
    }
  }
  else{const amp=run?.78:walk?.46:0,elb=run?1.45:walk?.20:.08;
    for(let i=0;i<2;i++){const s=i?1:-1,S=shoulder(s),phi=ph+(i?0:.5),al=-amp*Math.sin(TAU*phi)*(i?1:1);
      const d1=vnorm(vadd(vadd(vmul(up,-Math.cos(al)),vmul(ftU,Math.sin(al))),vmul(rt,s*.14))),el=vadd(S,vmul(d1,U1));
      const a2=al+elb+(run?.25*Math.max(0,Math.sin(TAU*phi)):0),d2=vnorm(vadd(vadd(vmul(up,-Math.cos(a2)),vmul(ftU,Math.sin(a2))),vmul(rt,s*.04))),hand=vadd(el,vmul(d2,U2));
      P.push(pCap(S,el,1.10,jM,null));P.push(pCap(el,hand,.94,jM,foreDet(hand)));P.push(pSph(vadd(hand,vmul(d2,.3)),.86,handM,null));
      if(i===1&&o.wpn&&o.wpn!=='fists'){const wd=vnorm(vadd(vmul(ftU,.78),vmul(up,-.36)));rigWeapon(P,vadd(hand,vmul(d2,.3)),wd,up,o.wpn);}}}
  return P;}

// ---- renderer (v10.106 high-detail smooth painterly shading + micro-grain + specular + AA ink + 3D waterline) ----
function rigWaterZ(mode,ph){
  if(mode===6){if(ph<.44)return -99;if(ph<.56)return 4+(ph-.44)/.12*8.6;if(ph<.78)return 12.8;return 12.8-(ph-.78)/.22*.8;}
  if(mode===7)return 12.2;
  if(mode===8||mode===9)return 12.0;
  return -99;
}
function rigRender(P,flash,cfg,waterZ){cfg=cfg||RIG;const hasW=waterZ!==undefined&&waterZ>-50;const s=Math.max(2,Math.min(cfg.cap||6,K*1.2)),W_=Math.ceil(cfg.LW*s),H_=Math.ceil(cfg.LH*s),S=cfg.S,R3=Math.sqrt(3),d=1/R3;
  const c=document.createElement('canvas');c.width=W_;c.height=H_;const g=c.getContext('2d'),img=g.createImageData(W_,H_),px=img.data;
  const N=W_*H_,dep=new Float32Array(N).fill(-1e9),mat=new Int16Array(N).fill(-1),lit=new Float32Array(N),spec=new Float32Array(N),grn=new Float32Array(N),hz=hasW?new Float32Array(N):null,MT=RMATC.slice();const mid=m=>{if(typeof m==='number')return m;let i=MT.indexOf(m);if(i<0){MT.push(m);i=MT.length-1;}return i;};
  // screen bounds of the body
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const prj=(p)=>[cfg.AX+S*(p[0]-p[1]),cfg.AY+S*((p[0]+p[1])/2-p[2])];
  for(const q of P){const c_=prj(q.bc),rr=(q.br+.8)*S*1.15;x0=Math.min(x0,c_[0]-rr);x1=Math.max(x1,c_[0]+rr);y0=Math.min(y0,c_[1]-rr);y1=Math.max(y1,c_[1]+rr);}
  const i0=Math.max(0,Math.floor(x0*s)),i1=Math.min(W_-1,Math.ceil(x1*s)),j0=Math.max(0,Math.floor(y0*s)),j1=Math.min(H_-1,Math.ceil(y1*s));
  const L=vnorm([-.35,.85,1.25]),V=[d,d,d],HV=vnorm([L[0]+V[0],L[1]+V[1],L[2]+V[2]]);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=((i+.5)/s-cfg.AX)/S,v=((j+.5)/s-cfg.AY)/S;const ox=v+u/2,oy=v-u/2;
    RCN=0;let ta=1e9,tb=-1e9;
    for(let q_=0;q_<P.length;q_++){const q=P[q_],cx=q.bc[0]-ox,cy=q.bc[1]-oy,cz=q.bc[2],tc=(cx+cy+cz)*d,dx=cx-tc*d,dy=cy-tc*d,dz=cz-tc*d,rr=q.br+.25,h2=rr*rr-(dx*dx+dy*dy+dz*dz);
      if(h2<=0)continue;const h=Math.sqrt(h2);RCAND[RCN++]=q_;if(tc+h>tb)tb=tc+h;if(tc-h<ta)ta=tc-h;}
    if(!RCN)continue;
    let t=tb,hit=false;for(let k=0;k<52&&t>ta;k++){const x=ox+t*d,y=oy+t*d,z=t*d;const e=rigSDFc(P,x,y,z);if(e<.035){hit=true;break;}t-=Math.max(e,.028);}
    if(!hit)continue;const x=ox+t*d,y=oy+t*d,z=t*d;rigSDFc(P,x,y,z);const hi=RHIT;if(hi<0)continue;
    const q=P[hi],ee=.11;const n=vnorm([primD(q,x+ee,y,z)-primD(q,x-ee,y,z),primD(q,x,y+ee,z)-primD(q,x,y-ee,z),primD(q,x,y,z+ee)-primD(q,x,y,z-ee)]);
    let m=q.m;if(q.det){const mm=q.det([x,y,z],n);if(mm!==undefined&&mm!==null)m=mm;}
    const ndl=vdot(n,L),hemi=n[2]*.14+.1,rim=Math.pow(1-Math.max(0,vdot(n,V)),2.4)*.24;
    const shade=Math.max(0,Math.min(1,.46+ndl*.46+hemi+rim));
    const nh=Math.max(0,vdot(n,HV));
    const spc=(m===14||m===17||m===19||m===20||m===23)?Math.pow(nh,14)*.55:Math.pow(nh,10)*.14;
    const gn=Math.sin(x*5.7+y*4.3)*Math.cos(z*6.1-x*3.1)*.045;
    const idx=j*W_+i;dep[idx]=t;mat[idx]=mid(m);lit[idx]=shade;spec[idx]=spc;grn[idx]=gn;if(hz)hz[idx]=z;}
  // smooth painterly shade + crease AO + crisp dark ink silhouette + 3D waterline submersion
  for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const idx=j*W_+i,o4=idx*4,m=mat[idx];
    if(m<0){let nb=0;if(i>0&&mat[idx-1]>=0)nb++;if(i<W_-1&&mat[idx+1]>=0)nb++;if(j>0&&mat[idx-W_]>=0)nb++;if(j<H_-1&&mat[idx+W_]>=0)nb++;
      if(nb){let oa=nb>=2?245:195;if(hz){const nz=(i>0&&mat[idx-1]>=0)?hz[idx-1]:(i<W_-1&&mat[idx+1]>=0)?hz[idx+1]:(j>0&&mat[idx-W_]>=0)?hz[idx-W_]:hz[idx+W_];if(nz<waterZ){const sub=waterZ-nz;oa=Math.max(25,Math.round(oa*Math.max(.18,1-sub*.14)));}}px[o4]=ROL[0];px[o4+1]=ROL[1];px[o4+2]=ROL[2];px[o4+3]=oa;}continue;}
    const t=dep[idx];let br=0;const nb=k=>{if(mat[k]>=0){const dd=dep[k]-t;if(dd>br)br=dd;}};if(i>0)nb(idx-1);if(i<W_-1)nb(idx+1);if(j>0)nb(idx-W_);if(j<H_-1)nb(idx+W_);
    const mm=MT[m];let r_,g_,b_,al=255;
    if(mm.em){const c0=mm[0];r_=c0[0];g_=c0[1];b_=c0[2];}
    else if(br>3.4){r_=ROL[0];g_=ROL[1];b_=ROL[2];}
    else{
      const ao=br>1.1?Math.max(.52,1-(br-1.1)*.18):1;
      const u=Math.max(0,Math.min(1,(lit[idx]+grn[idx])*ao));
      let cA,cB,f;
      if(u<.5){cA=mm[2];cB=mm[1];f=u*2;}else{cA=mm[1];cB=mm[0];f=(u-.5)*2;}
      const sp_=spec[idx]*ao;
      r_=Math.min(255,cA[0]+(cB[0]-cA[0])*f+sp_*220);
      g_=Math.min(255,cA[1]+(cB[1]-cA[1])*f+sp_*210);
      b_=Math.min(255,cA[2]+(cB[2]-cA[2])*f+sp_*190);
    }
    if(hz&&hz[idx]<waterZ){
      const sub=waterZ-hz[idx];
      if(sub<.75){const fm=.48*(1-sub/.75);r_=r_*(1-fm)+206*fm;g_=g_*(1-fm)+236*fm;b_=b_*(1-fm)+244*fm;}
      else{const wt=Math.min(.78,.34+sub*.085);r_=r_*(1-wt)+26*wt;g_=g_*(1-wt)+64*wt;b_=b_*(1-wt)+78*wt;al=Math.max(52,Math.round(255-sub*26));}
    }
    px[o4]=r_|0;px[o4+1]=g_|0;px[o4+2]=b_|0;px[o4+3]=al;}
  g.putImageData(img,0,0);
  if(flash){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,245,230,0.8)';g.fillRect(0,0,W_,H_);g.globalCompositeOperation='source-over';}
  c.lw=cfg.LW;c.lh=cfg.LH;return c;}
function rigFrames(mode){return mode===10?10:mode===6?10:mode===7?8:mode===8||mode===9?12:mode===4||mode===5?8:mode===3?6:mode===0?4:mode===2?24:12;}
function rigEqObj(ov){
  const u=G.upg||{};
  const wt=k=>(ov&&ov[k]!==undefined)?ov[k]:(typeof wornTier==='function'?wornTier(k):(u[k]||0));
  const su=(ov&&ov.suitSlot!==undefined)?ov.suitSlot:(typeof equippedSuit==='function'?equippedSuit():null);
  const bt=(ov&&ov.bootSlot!==undefined)?ov.bootSlot:(typeof equippedBoots==='function'?equippedBoots():null);
  const suit=su&&ITEMS[su.id]?ITEMS[su.id].rigStyle:'';
  const boot=bt&&ITEMS[bt.id]?ITEMS[bt.id].bootStyle:'';
  const head=wt('head');
  const hl=(head===2&&!!(G&&G.headlampOn))?1:0;
  return{armor:wt('armor'),mask:wt('mask'),pack:wt('pack')+1,cloak:wt('cloak'),head,gloves:wt('gloves'),belt:wt('belt'),legs:wt('legs'),suit,boot,hlOn:hl};
}
function playerRig(di,mode,fr,flash,tool,look,wpn){const lk=look||0,wp=wpn||'';
  const eqo=rigEqObj(null);
  const eq=eqo.armor+'_'+eqo.mask+'_'+eqo.pack+'_'+eqo.cloak+'_'+eqo.head+'_'+eqo.gloves+'_'+eqo.belt+'_'+eqo.legs+'_'+eqo.suit+'_'+eqo.boot+'_'+eqo.hlOn+'_'+K;
  if(eq!==RIG.eq){RIG.eq=eq;RCACHE.clear();RIGQ=null;}const key=di+'|'+mode+'|'+fr+'|'+(tool||'')+'|'+lk+'|'+wp;
  let c=RCACHE.get(key);
  if(!c){if(RCACHE.size>2600)RCACHE.clear();const th=di/RIG.DIRS*6.2832,ph_=fr/rigFrames(mode);c=rigRender(rigPose(th,mode,ph_,Object.assign({},eqo,{tool,look:lk*.38,wpn:wp})),false,null,rigWaterZ(mode,ph_));RCACHE.set(key,c);}
  if(!flash)return c;let fc=c._fl;if(!fc){fc=document.createElement('canvas');fc.width=c.width;fc.height=c.height;const g=fc.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,245,230,0.8)';g.fillRect(0,0,fc.width,fc.height);fc.lw=c.lw;fc.lh=c.lh;c._fl=fc;}return fc;}
// ---- v10.105 full-body straight-on 3D paper-doll renderer for Clothing UI ----
const DCACHE=new Map();
function rigRenderFront(P,W_,H_,S,AX,AY){
  const c=document.createElement('canvas');c.width=W_;c.height=H_;
  const g=c.getContext('2d'),img=g.createImageData(W_,H_),px=img.data;
  const N=W_*H_,dep=new Float32Array(N).fill(-1e9),mat=new Int16Array(N).fill(-1),band=new Int8Array(N),MT=RMATC.slice();
  const mid=m=>{if(typeof m==='number')return m;let i=MT.indexOf(m);if(i<0){MT.push(m);i=MT.length-1;}return i;};
  let i0=W_-1,i1=0,j0=H_-1,j1=0;
  for(const q of P){
    const rr=(q.br+.8)*S*1.12,cx=AX+q.bc[1]*S,cy=AY-q.bc[2]*S;
    i0=Math.min(i0,Math.floor(cx-rr));i1=Math.max(i1,Math.ceil(cx+rr));
    j0=Math.min(j0,Math.floor(cy-rr));j1=Math.max(j1,Math.ceil(cy+rr));
  }
  i0=Math.max(0,i0);i1=Math.min(W_-1,i1);j0=Math.max(0,j0);j1=Math.min(H_-1,j1);
  const L=vnorm([.78,-.42,.68]);
  for(let j=j0;j<=j1;j++){
    const z=(AY-(j+.5))/S;
    for(let i=i0;i<=i1;i++){
      const y=((i+.5)-AX)/S;
      RCN=0;let ta=1e9,tb=-1e9;
      for(let q_=0;q_<P.length;q_++){
        const q=P[q_],dy=y-q.bc[1],dz=z-q.bc[2],rr=q.br+.25,h2=rr*rr-(dy*dy+dz*dz);
        if(h2<=0)continue;
        const h=Math.sqrt(h2);RCAND[RCN++]=q_;
        if(q.bc[0]+h>tb)tb=q.bc[0]+h;
        if(q.bc[0]-h<ta)ta=q.bc[0]-h;
      }
      if(!RCN)continue;
      let x=tb,hit=false;
      for(let k=0;k<52&&x>ta;k++){
        const e=rigSDFc(P,x,y,z);
        if(e<.035){hit=true;break;}
        x-=Math.max(e,.03);
      }
      if(!hit)continue;
      rigSDFc(P,x,y,z);const hi=RHIT;if(hi<0)continue;
      const q=P[hi],ee=.11;
      const n=vnorm([primD(q,x+ee,y,z)-primD(q,x-ee,y,z),primD(q,x,y+ee,z)-primD(q,x,y-ee,z),primD(q,x,y,z+ee)-primD(q,x,y,z-ee)]);
      let m=q.m;if(q.det){const mm=q.det([x,y,z],n);if(mm!==undefined&&mm!==null)m=mm;}
      const l=vdot(n,L),rim=Math.abs(n[1])>.65&&n[0]>.1;
      const b=l>.48||(rim&&l>.12)?0:l>-.08?1:2;
      const idx=j*W_+i;dep[idx]=x;mat[idx]=mid(m);band[idx]=b;
    }
  }
  for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){
    const idx=j*W_+i,o4=idx*4,m=mat[idx];
    if(m<0){
      let edge=false;
      if(i>0&&mat[idx-1]>=0)edge=true;else if(i<W_-1&&mat[idx+1]>=0)edge=true;
      else if(j>0&&mat[idx-W_]>=0)edge=true;else if(j<H_-1&&mat[idx+W_]>=0)edge=true;
      if(edge){px[o4]=ROL[0];px[o4+1]=ROL[1];px[o4+2]=ROL[2];px[o4+3]=235;}
      continue;
    }
    const t=dep[idx];let br=0;
    const nb=k=>{if(mat[k]>=0){const dd=dep[k]-t;if(dd>br)br=dd;}};
    if(i>0)nb(idx-1);if(i<W_-1)nb(idx+1);if(j>0)nb(idx-W_);if(j<H_-1)nb(idx+W_);
    let col;const mm=MT[m];
    if(mm.em)col=mm[band[idx]===2?1:0];
    else if(br>2.8)col=ROL;
    else{const bnd=Math.min(2,band[idx]+(br>1.4?1:0));col=mm[bnd];}
    px[o4]=col[0];px[o4+1]=col[1];px[o4+2]=col[2];px[o4+3]=255;
  }
  g.putImageData(img,0,0);
  return c;
}
function playerDoll(yawIdx,ov){
  const eqo=rigEqObj(ov);eqo.doll=1;
  const yi=((yawIdx|0)%16+16)%16;
  const key=eqo.armor+'_'+eqo.mask+'_'+eqo.pack+'_'+eqo.cloak+'_'+eqo.head+'_'+eqo.gloves+'_'+eqo.belt+'_'+eqo.legs+'_'+eqo.suit+'_'+eqo.boot+'_'+eqo.hlOn+'_'+yi;
  let c=DCACHE.get(key);
  if(!c){
    if(DCACHE.size>64)DCACHE.clear();
    const th=(yi/16)*6.2832;
    c=rigRenderFront(rigPose(th,0,0,eqo),124,224,5.45,62,208);
    DCACHE.set(key,c);
  }
  return c;
}
// background warm-up: a few poses per frame so new directions never hitch
let RIGQ=null;
let RIGF=0;
function rigWarm(budget,max){if(typeof G==='undefined'||!G||!G.upg)return;if(!RIGQ){RIGQ=[];const order=[1,0,2,3];for(const m of order)for(let f=0;f<rigFrames(m);f++)for(let di=0;di<RIG.DIRS;di++){if(m===3){RIGQ.push([di,m,f,'axe']);RIGQ.push([di,m,f,'pick']);}else RIGQ.push([di,m,f]);}}
  const t0=performance.now();let n=0;while(RIGQ&&RIGQ.length&&(max?n++<max:performance.now()-t0<budget)){const[di,m,f,tl]=RIGQ.shift();playerRig(di,m,f,false,tl,0);}}
