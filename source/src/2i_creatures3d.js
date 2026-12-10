// ================= CREATURES v9.5: 3D bodies rendered like the survivor =================
// Husk and Glower share a shambling humanoid rig; the Rad Rat trots on four legs with a swishing
// tail; the Scuttler walks a six-legged tripod gait. 16 facings, walk + attack-lunge cycles,
// three looks per type and a few size steps. Sprites are cached and built within a per-frame budget.
const ECFG={husk:{S:.54,LW:30,LH:38,AX:15,AY:33,cap:5},rat:{S:.54,LW:36,LH:22,AX:18,AY:17,cap:5},bug:{S:.54,LW:38,LH:26,AX:19,AY:19,cap:5}};
const ECACHE=new Map();let ENB=0;
const hnoise=(x,y,z)=>Math.sin(x*1.7+z*2.3)*Math.sin(y*1.9-z*1.3)+.5*Math.sin((x+y)*3.1+z*2.7);
function frameB(theta){const f=[Math.cos(theta),Math.sin(theta),0],r=[-Math.sin(theta),Math.cos(theta),0];return{f,r,B:(a,b,c)=>[f[0]*a+r[0]*b,f[1]*a+r[1]*b,c]};}
function ik2(hip,ank,L1,L2,fwd){let v=vsub(ank,hip),d=vlen(v);if(d>L1+L2-.05){ank=vadd(hip,vmul(v,(L1+L2-.05)/d));v=vsub(ank,hip);d=L1+L2-.05;}
  const dn=vmul(v,1/d),x=(d*d+L1*L1-L2*L2)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-x*x)),bend=vnorm(vsub(fwd,vmul(dn,vdot(fwd,dn))));return[vadd(vadd(hip,vmul(dn,x)),vmul(bend,h)),ank];}

// ---------- Husk / Glower ----------
function huskPose(theta,mode,ph,V,glow,vi){const TAU=6.2832,P=[],{f,r,B}=frameB(theta),Z=[0,0,1];
  const atk=mode===4,lunge=atk?Math.sin(Math.PI*Math.min(1,ph*1.35)):0,swipe=atk&&ph>.5;
  const sk=MC(V.skin[0],V.skin[1],V.skin[2]),top=V.top?MC(V.top[0],V.top[1],V.top[2]):sk,pants=MC(V.pants),shoe=MC('#3a2e22','#2a2018','#1a140e');
  const eye=glow?MC('#f4ffb0','#c8ff60',null,1):MC('#f0e0a0','#d8c070',null,1),veins=MC('#e8ff9a','#b4ff50',null,1),dark=MC('#2a1e16','#1e140e','#120c08');
  const s2=Math.sin(TAU*ph),lean=.34+(atk?.38*lunge:0),fwd=atk?lunge*2.4:0,sway=atk?0:.75*Math.sin(TAU*ph);
  const hipC=13.9-(atk?.3:.55*Math.abs(s2));
  const up=vnorm([f[0]*Math.sin(lean)+r[0]*.07,f[1]*Math.sin(lean)+r[1]*.07,Math.cos(lean)]);
  const pelvis=vadd(B(fwd,sway,0),[0,0,hipC+.6]);
  const tw=atk?0:.2*Math.sin(TAU*ph),rt=[r[0]*Math.cos(tw)-f[0]*Math.sin(tw),r[1]*Math.cos(tw)-f[1]*Math.sin(tw),0],ft=[f[0]*Math.cos(tw)+r[0]*Math.sin(tw),f[1]*Math.cos(tw)+r[1]*Math.sin(tw),0];
  const ftU=vnorm(vsub(ft,vmul(up,vdot(ft,up)))),at=(u,a,b)=>vadd(vadd(vadd(pelvis,vmul(up,u)),vmul(ftU,a)),vmul(rt,b));
  const ragged=(base,skin)=>(p)=>hnoise(p[0]*1.3,p[1]*1.3,p[2]*1.1)>1.05?skin:base;
  // legs: the right one drags
  for(let i=0;i<2;i++){const sd=i?1:-1,phi=ph+(i?.5:0),c=Math.cos(TAU*phi);let fa=atk?(i?-2.6:2.2+fwd*.6):3.4*Math.sin(TAU*phi),fl=atk?0:(i?.3:1.5)*Math.max(0,c);
    const hip=vadd(pelvis,vadd(vmul(r,sd*1.7),[0,0,-.6])),[knee,ank]=ik2(hip,vadd(B(fa,sd*(i?2.6:2.1),0),[0,0,1+fl]),7.2,6.9,f);
    P.push(pCap(hip,knee,1.45,pants,ragged(pants,sk)));P.push(pCap(knee,ank,1.25,pants,ragged(pants,sk)));
    const toe=vnorm(vadd(f,vmul(r,i?.45:0)));P.push(pBox(vadd(ank,vadd(vmul(toe,.8),[0,0,-.25])),toe,vnorm(vcross([0,0,1],toe)),[0,0,1],[1.9,1.05,.75],.5,shoe,null));}
  // torso by outfit
  const waistC=at(2.4,0,0),chestC=at(6.6,0,0),kind=V.kind;
  const chestDet=(p)=>{const q=vsub(p,chestC),la=vdot(q,ftU),lb=vdot(q,rt),lc=vdot(q,up);
    if(kind==='overalls')return(la>-.2&&Math.abs(lb)<2.3&&lc<1.4)||(la>-.2&&Math.abs(Math.abs(lb)-1.6)<.45)||(la<-.3&&lc<.6)?top:sk;
    if(kind==='bare'){return Math.sin(lc*3.4)>.75&&la>0&&Math.abs(lb)>.8?dark:sk;}
    if(kind==='veins'&&hnoise(p[0]*2.2,p[1]*2.2,p[2]*2)>1.15)return veins;
    if(kind==='veins'&&la>0&&Math.abs(lb)<1.3&&lc>.2)return sk;
    return hnoise(p[0]*1.3,p[1]*1.3,p[2]*1.1)>1.1?sk:top;};
  P.push(pBox(waistC,ftU,rt,up,[1.75,3,2.4],.9,top,ragged(top,sk)));
  P.push(pBox(chestC,ftU,rt,up,[2,3.7,2.3],1.1,top,chestDet));
  if(kind==='coat'){const sc=at(-1.6,-.2,0);P.push(pBox(sc,ftU,rt,up,[2.3,3.4,3.1],.6,top,(p)=>{const q=vsub(p,sc);return vdot(q,up)<-2.2&&Math.sin(vdot(q,rt)*4.1)>.2?null:top;}));}
  if(kind==='crystal')for(const[u,a,b,rr]of[[8.6,-1.2,-2.6,1.1],[9.4,-1.8,1.4,1.3],[7,-2.4,.4,1],[10.2,-.6,-.6,.8]]){const c=at(u,a,b);P.push(pBox(c,up,ftU,rt,[rr*1.4,rr*.55,rr*.55],.2,veins,null));}
  // head: drooping forward and tipped to one side
  P.push(pCap(at(9.1,.4,0),at(10.4,1.2,.2),1,sk,null));
  const hc=at(12.6,1.8,.55),HR=3.2,hf=ft,hr=rt;
  P.push(pSph(hc,HR,sk,(p)=>{const q=vsub(p,hc),l=vlen(q)||1,na=vdot(q,hf)/l,nb=vdot(q,hr)/l,nc=q[2]/l;
    for(const s of[-1,1]){if((na*.85+nb*s*.42+nc*.12)/.956>.968&&na>.5)return eye;}
    if(na>.72&&Math.abs(nb)<.34&&nc>-.68&&nc<-.36)return dark;
    if(glow&&hnoise(q[0]*2,q[1]*2,q[2]*2)>1.2)return veins;
    return hnoise(q[0]*1.6,q[1]*1.6,q[2]*1.6)>1.05?MC(V.skin[2]):sk;}));
  if(kind==='hood'){P.push(pSph(vadd(hc,vadd(vmul(hf,-.9),[0,0,.35])),HR+.55,top,(p)=>{const q=vsub(p,hc);return vdot(q,hf)>.9?null:top;}));}
  if(kind==='coat')P.push({k:3,m:MC('#5a5650','#3e3a36','#26241f'),H:{c:hc,f:hf,r:hr,R:HR},bc:hc,br:HR+1.4,det:null});
  // arms: reaching, one reaching, or limp; attack raises both then claws down
  const reach=vi%3===0?[1,1]:vi%3===1?[1,0]:[0,0];
  for(let i=0;i<2;i++){const s=i?1:-1,S=at(8.2,0,s*4),phi=ph+(i?0:.5);let al,elb;
    if(atk){al=swipe?.55+.9*(1-ph):.9+1.2*lunge;elb=.15;}
    else if(reach[i]){al=1.2+.18*Math.sin(TAU*phi);elb=.12;}
    else{al=.2+.35*Math.sin(TAU*phi);elb=.25;}
    const d1=vnorm(vadd(vadd(vmul(up,-Math.cos(al)),vmul(ftU,Math.sin(al))),vmul(rt,s*.18))),el=vadd(S,vmul(d1,4.8));
    const d2=vnorm(vadd(vadd(vmul(up,-Math.cos(al+elb)),vmul(ftU,Math.sin(al+elb))),vmul(rt,s*.05))),hand=vadd(el,vmul(d2,4.4));
    const sleeve=kind==='coat'||kind==='hood'||kind==='crystal'?top:sk;
    P.push(pCap(S,el,1.15,sleeve,kind==='veins'?(p)=>hnoise(p[0]*2.2,p[1]*2.2,p[2]*2)>1.15?veins:sk:null));P.push(pCap(el,hand,1,sk,kind==='veins'?(p)=>hnoise(p[0]*2.2,p[1]*2.2,p[2]*2)>1.15?veins:sk:null));
    P.push(pSph(hand,.95,sk,null));for(const k of[-1,1])P.push(pCap(hand,vadd(hand,vadd(vmul(d2,1.4),vmul(rt,k*.45))),.28,MC(V.skin[2]),null));}
  return P;}

// ---------- Rad Rat ----------
function ratPose(theta,mode,ph,V,vi){const TAU=6.2832,P=[],{f,r,B}=frameB(theta);
  const atk=mode===4,lunge=atk?Math.sin(Math.PI*Math.min(1,ph*1.3)):0;
  const fur=MC(V.fur[0],V.fur[1],V.fur[2]),furD=MC(V.fur[1],V.fur[2],dk(V.fur[2],.7)),belly=MC(V.belly),skin=MC(V.skin),eye=MC(V.eye,V.eye,null,1);
  const furDet=(p)=>Math.sin(p[0]*4.3+p[2]*5.1)*Math.sin(p[1]*4.7-p[2]*3.3)>.45?furD:fur;
  const bob=atk?0:.45*Math.abs(Math.sin(TAU*ph)),bob2=atk?0:.45*Math.abs(Math.cos(TAU*ph)),L=atk?lunge*2.6:0,rear=atk?lunge*1.6:0;
  const rump=B(-3.2+L*.4,0,4.3+bob),sh=B(2.7+L,0,4.1+bob2+rear);
  P.push(pCap(rump,sh,2.75,fur,furDet));P.push(pSph(B(-.3+L*.6,0,5.4+(bob+bob2)/2+rear*.4),2.7,fur,furDet));
  P.push(pCap(vadd(rump,[0,0,-.9]),vadd(sh,[0,0,-.8]),2.1,belly,null));
  for(const s of[-1,1])P.push(pSph(B(-3.4+L*.4,s*1.7,3.5+bob),1.9,fur,furDet));
  // head, snout, nose, ears, eyes, teeth
  const dip=atk?(ph<.5?-.8:.6):0,hc=B(5.6+L,0,4.7+bob2+rear+dip);P.push(pSph(hc,2,fur,furDet));
  const tip=vadd(hc,B(2.8,0,-.8));P.push(pCap(hc,tip,1.05,fur,furDet));P.push(pSph(tip,.55,skin,null));
  for(const s of[-1,1]){P.push(pSph(vadd(hc,B(-.6,s*1.45,1.5)),1,skin,(p)=>vdot(vsub(p,vadd(hc,B(-.6,s*1.45,1.5))),f)>.25?skin:fur));P.push(pSph(vadd(hc,B(1,s*1.15,.55)),.42,eye,null));}
  if(atk&&ph>.2)P.push(pBox(vadd(tip,B(-.3,0,-.75)),f,r,[0,0,1],[.5,.45,.35],.1,MC('#f4efe0'),null));
  // legs: trot (diagonal pairs)
  for(const[a0,s,back,pp]of[[3,-1,0,0],[3,1,0,.5],[-3.4,-1,1,.5],[-3.4,1,1,0]]){const phi=ph+pp,c=Math.cos(TAU*phi);
    const att=vadd(B(a0+(back?L*.4:L),s*1.5,back?3.2+bob:3+bob2+rear),[0,0,0]);
    let fa=atk?(back?a0-.6:a0+1.4+L):a0+2.1*Math.sin(TAU*phi),lift=atk?(back?0:2.2*lunge):.9*Math.max(0,c);
    const paw=B(fa+(back?0:L*0),s*1.9,.45+lift),knee=vadd(vmul(vadd(att,paw),.5),B(back?-.9:.5,0,back?.6:.2));
    P.push(pCap(att,knee,.7,fur,null));P.push(pCap(knee,paw,.5,fur,null));P.push(pSph(paw,.55,skin,null));}
  // tail: tapering chain that swishes
  let prev=B(-5.6+L*.4,0,3.6+bob);for(let k=1;k<=6;k++){const a=-5.6-k*1.7+L*.4,sw=Math.sin(TAU*ph+k*.7)*(.5+k*.32),z=Math.max(.5,3.6-k*.75+(k>4?(k-4)*.5:0));const nx=B(a,sw,z);P.push(pCap(prev,nx,.72-k*.08,skin,null));prev=nx;}
  return P;}

// ---------- Scuttler ----------
function bugPose(theta,mode,ph,V,vi){const TAU=6.2832,P=[],{f,r,B}=frameB(theta),C=V.c;
  const atk=mode===4,lunge=atk?Math.sin(Math.PI*Math.min(1,ph*1.3)):0,rear=atk?lunge*2.6:0;
  const shell=MC(C[0],C[1],C[2]),shellD=MC(C[2],C[3],C[3]),leg=MC(V.leg),eye=MC('#5a3a2a','#2a1a10','#140a06');
  const bob=atk?0:.25*Math.abs(Math.sin(TAU*ph*2));
  const ab=B(-3.6,0,4.4+bob),hl=MC(dk(C[0],1.25));P.push(pEll(ab,f,r,[0,0,1],[4.9,3.4,2.6],shell,(p,n)=>{const q=vsub(p,ab),a=vdot(q,f),b=vdot(q,r);
    if(Math.abs(b)<.16&&q[2]>.4)return shellD;if(Math.abs(((a+20)%2.1)-1.05)<.12&&q[2]>-.4)return shellD;if(n[2]>.82&&n[0]+n[1]>.15)return hl;return shell;}));
  const th=B(1.4+lunge*.8,0,4.6+bob+rear*.6);P.push(pEll(th,f,r,[0,0,1],[2.1,2.7,1.9],shell,(p,n)=>Math.abs(vdot(vsub(p,th),r))<.16?shellD:n[2]>.82&&n[0]+n[1]>.15?hl:shell));
  const hc=B(3.9+lunge*1.6,0,4+bob+rear);P.push(pSph(hc,1.65,shellD,null));
  for(const s of[-1,1]){P.push(pSph(vadd(hc,B(.6,s*1.05,.45)),.72,eye,null));
    const open=atk?.9:.2+.15*Math.sin(TAU*ph*2),m0=vadd(hc,B(1,s*.7,-.5)),m1=vadd(hc,B(2.3,s*(.25+open),-.8));P.push(pCap(m0,m1,.32,leg,null));
    const wv=Math.sin(TAU*ph+s)*.6,a1=vadd(hc,B(.9,s*.6,1.2)),a2=vadd(hc,B(3.2,s*(1.7+wv*.3),3.4+wv)),a3=vadd(hc,B(5.6,s*(2.8+wv*.4),4.4+wv*1.2));P.push(pCap(a1,a2,.18,leg,null));P.push(pCap(a2,a3,.14,leg,null));}
  // tripod gait: L-front, R-mid, L-rear move together
  const LEGS=[[2.2,-1,0],[2.2,1,.5],[.9,-1,.5],[.9,1,0],[-.5,-1,0],[-.5,1,.5]];
  LEGS.forEach(([a0,s,pp],i)=>{const phi=ph+pp,c=Math.cos(TAU*phi),front=i<2;let st=atk?0:1.9*Math.sin(TAU*phi),lift=atk?0:.95*Math.max(0,c);
    const att=vadd(th,B(a0-1.2,s*2.2,-.7+(front?0:0))),splay=[1.6,.2,-1.6][i>>1];
    let foot=B(a0+splay*1.3+st,s*5.9,.25+lift);if(atk&&front)foot=vadd(hc,B(1.8,s*2.4,1+lunge*1.4));
    const knee=vadd(att,B((foot[0]-att[0])*0+splay*.4+st*.3,s*2.6,2.8));
    P.push(pCap(att,knee,.5,leg,null));P.push(pCap(knee,foot,.36,leg,null));P.push(pSph(knee,.55,leg,null));});
  return P;}

// ---------- cache + budgeted access ----------
function eSizeBucket(sz){return Math.max(.75,Math.min(1.5,Math.round((sz||1)*5)/5));}
function enemyRig(e){const t=e.t,base=(typeof EN!=='undefined'&&EN[t]&&EN[t].baseRig)?EN[t].baseRig:(t==='glower'?'husk':t),cfg0=ECFG[base];if(!cfg0)return null;
  const sb=eSizeBucket(e.sz),v=(e.v||0)%3,st=6.2832/RIG.DIRS,di=((Math.round((e.faceA||0)/st)%RIG.DIRS)+RIG.DIRS)%RIG.DIRS;
  const atk=(e.atk||0)>0,burr=t==='lurker'&&e.burrowed,mode=burr?2:atk?4:1,nf=burr?4:atk?4:8,fr=atk?Math.min(3,Math.floor((1-e.atk/.45)*4)):((Math.floor((e.ph||0)*nf)%nf)+nf)%nf;
  const rad=e.rad?1:0,pre=t+'|'+v+'|'+rad+'|'+sb+'|'+K+'|',key=pre+di+'|'+mode+'|'+fr;let c=ECACHE.get(key);
  if(!c){if(performance.now()>ENB){// over budget this frame: reuse the nearest pose we already have
      for(let k=1;k<nf&&!c;k++)c=ECACHE.get(pre+di+'|'+mode+'|'+((fr+k)%nf));
      for(let k=1;k<=RIG.DIRS/2&&!c;k++)c=ECACHE.get(pre+((di+k)%RIG.DIRS)+'|'+mode+'|'+fr)||ECACHE.get(pre+((di-k+RIG.DIRS)%RIG.DIRS)+'|'+mode+'|'+fr);
      if(c)return c;}
    const cfg={...cfg0,S:cfg0.S*sb,LW:Math.ceil(cfg0.LW*sb),LH:Math.ceil(cfg0.LH*sb),AX:Math.ceil(cfg0.LW*sb)/2,AY:Math.round(cfg0.AY*sb)};
    const th=di*st,ph=fr/nf;let P;
    if(base==='husk')P=huskPose(th,mode,ph,(t==='glower'?GLOWV:HUSKV)[v],t==='glower',v);
    else if(base==='rat')P=ratPose(th,mode,ph,RATV[v],v);
    else if(base==='bug')P=bugPose(th,mode,ph,BUGV[v],v);
    else if(typeof newMobPose==='function')P=newMobPose(base,th,mode,ph,v);
    if(!P)return null;
    if(t!=='drone')P=creatureDetail(P,base,v,rad);
    ENB=0;c=rigRender(P,false,cfg);
    // Apply distinct Apex Variant shader tint onto cached 3D SDF sprite
    if(typeof EN!=='undefined'&&EN[t]&&EN[t].apex){
      const ag=c.getContext('2d');ag.save();ag.globalCompositeOperation='source-atop';
      ag.fillStyle=t==='matriarch'?'rgba(148,255,64,0.26)':t==='juggernaut'?'rgba(255,130,36,0.24)':'rgba(165,78,255,0.28)';
      ag.fillRect(0,0,c.width,c.height);ag.restore();
    }
    c.ax=cfg.AX;c.ay=cfg.AY;c.hgt=(base==='husk'?17:base==='rat'?7:base==='bug'?8:(typeof newMobHgt==='function'?newMobHgt(base):10))*sb;ECACHE.set(key,c);if(ECACHE.size>5000)ECACHE.clear();}
  if(e.flash>0){let fc=c._fl;if(!fc){fc=document.createElement('canvas');fc.width=c.width;fc.height=c.height;const g=fc.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,245,230,0.8)';g.fillRect(0,0,fc.width,fc.height);fc.lw=c.lw;fc.lh=c.lh;fc.ax=c.ax;fc.ay=c.ay;fc.hgt=c.hgt;c._fl=fc;}return fc;}
  return c;}

// ---------- corpses (v10.77) ----------
// The living body is posed, then laid down as one rigid piece: husks and glowers fall face-down with limp arms,
// rats roll onto their side, scuttlers flip onto their backs with legs curled up. Same renderer, same palettes,
// so a corpse matches what you just killed. Cached per type, look, size step, facing and pixel scale.
const CCFG={husk:{S:.54,LW:40,LH:26,AX:20,AY:15,cap:3},rat:{S:.54,LW:30,LH:18,AX:15,AY:10,cap:3},bug:{S:.54,LW:34,LH:20,AX:17,AY:11,cap:3}};
const CCACHE=new Map();
function rodr(k,a){const c=Math.cos(a),s=Math.sin(a);return v=>{const kv=vdot(k,v),x=vcross(k,v);return[v[0]*c+x[0]*s+k[0]*kv*(1-c),v[1]*c+x[1]*s+k[1]*kv*(1-c),v[2]*c+x[2]*s+k[2]*kv*(1-c)];};}
// rigidly move a pose: p' = R(p) + t; detail lookups are evaluated back in the original frame
function poseXform(P,R,Ri,t){const fp=p=>vadd(R(p),t),ip=p=>Ri(vsub(p,t)),wd=det=>det?(p,n)=>det(ip(p),n&&Ri(n)):null;
  return P.map(q=>{if(q.k===0)return pCap(fp(q.a),fp(q.b),q.r,q.m,wd(q.det));if(q.k===1)return pBox(fp(q.c),R(q.u),R(q.v),R(q.w),q.h,q.r,q.m,wd(q.det));
    if(q.k===2)return pSph(fp(q.c),q.r,q.m,wd(q.det));if(q.k===4)return pEll(fp(q.c),R(q.u),R(q.v),R(q.w),q.h,q.m,wd(q.det));
    return pSph(fp(q.H.c),q.H.R+.45,q.m,null);});}
function primLow(q){if(q.k===0)return Math.min(q.a[2],q.b[2])-q.r;if(q.k===2)return q.c[2]-q.r;return q.c[2]-q.br*.8;}
function corpseRig(c){const t=c.t,base=(typeof EN!=='undefined'&&EN[t]&&EN[t].baseRig)?EN[t].baseRig:(t==='glower'?'husk':t),cfg0=CCFG[base];if(!cfg0)return null;
  const sb=eSizeBucket(c.sz),v=(c.v||0)%3,st=6.2832/RIG.DIRS,fa=c.fa!==undefined?c.fa:((c.x*7+c.y*13)%16)*st,di=((Math.round(fa/st)%RIG.DIRS)+RIG.DIRS)%RIG.DIRS;
  const rad=c.rad?1:0,key=t+'|'+v+'|'+rad+'|'+sb+'|'+K+'|'+di;let cv_=CCACHE.get(key);if(cv_)return cv_;
  const th=di*st,f=[Math.cos(th),Math.sin(th),0],r=[-Math.sin(th),Math.cos(th),0],Z=[0,0,1];let P,R,Ri;
  if(base==='husk'){// limp arms (look 2), legs mid-stride; tip forward onto the face, then roll a little to one side
    P=huskPose(th,1,.12,(t==='glower'?GLOWV:HUSKV)[v],t==='glower',2);
    let a=Math.PI/2;if(vdot(rodr(r,a)(Z),f)<0)a=-a;const r1=rodr(r,a),r1i=rodr(r,-a),roll=(v-1)*.35,r2=rodr(f,roll),r2i=rodr(f,-roll);
    R=p=>r2(r1(p));Ri=p=>r1i(r2i(p));}
  else if(base==='rat'){P=ratPose(th,1,.25,RATV[v],v);const s=v&1?1:-1,r1=rodr(f,s*1.45),r1i=rodr(f,-s*1.45);R=r1;Ri=r1i;}
  else if(base==='bug'){P=bugPose(th,1,.25,BUGV[v],v);const r1=rodr(f,Math.PI*.92),r1i=rodr(f,-Math.PI*.92);R=r1;Ri=r1i;}
  else if(typeof newMobCorpse==='function'){const mc=newMobCorpse(base,th,v,f,r,Z);if(!mc)return null;P=mc.P;R=mc.R;Ri=mc.Ri;}
  else return null;
  if(t!=='drone')P=creatureDetail(P,base,v,rad);
  // centre the body on the corpse spot, resting on the ground
  let Q=poseXform(P,R,Ri,[0,0,0]),lo=1e9,cx=0,cy=0;for(const q of Q){lo=Math.min(lo,primLow(q));cx+=q.bc[0];cy+=q.bc[1];}cx/=Q.length;cy/=Q.length;
  Q=poseXform(P,R,Ri,[-cx,-cy,-lo-.15]);
  const cfg={...cfg0,S:cfg0.S*sb,LW:Math.ceil(cfg0.LW*sb),LH:Math.ceil(cfg0.LH*sb),AX:Math.ceil(cfg0.LW*sb)/2,AY:Math.round(cfg0.AY*sb)};
  cv_=rigRender(Q,false,cfg);cv_.ax=cfg.AX;cv_.ay=cfg.AY;
  // how high the body reaches above its spot, for the interaction marker
  let hi=0;for(const q of Q)hi=Math.max(hi,q.bc[2]+q.br*.5);cv_.hgt=hi*cfg.S+3;
  CCACHE.set(key,cv_);if(CCACHE.size>600)CCACHE.clear();return cv_;}
// pool under the body: blood for rats and husks, ichor for scuttlers, glowing ooze for glowers
const CPOOL={rat:['rgba(92,14,8,0.6)','rgba(60,8,4,0.55)'],husk:['rgba(84,16,10,0.55)','rgba(52,10,6,0.5)'],bug:['rgba(120,128,40,0.5)','rgba(70,74,20,0.5)'],glower:['rgba(120,200,60,0.42)','rgba(60,110,30,0.45)']};
function drawCorpse(c,sx,sy){const z=c.sz||1,rr=mulberry(((c.x*73856093)^(c.y*19349663))>>>0),col=CPOOL[c.t]||CPOOL.husk,big=c.t==='husk'||c.t==='glower'||c.t==='bloater'||c.t==='stag'||c.t==='crawler'||c.t==='stalker'||c.t==='drone',sp=(big?6:4)*z;
  for(let i=0;i<4;i++){const ox=(rr()-.5)*sp*1.1,oy=(rr()-.5)*sp*.5,rx=sp*(.45+rr()*.4),ry=rx*.42;ctx.fillStyle=col[i&1];ctx.beginPath();ctx.ellipse(sx+ox,sy+oy+.5,rx,ry,0,0,7);ctx.fill();}
  if(c.rad)radAura(sx,sy+2,c.sz||1,6,(c.x+c.y)%7);
  const s=corpseRig(c);if(!s)return sy-8;const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(s,RP(sx-s.ax),RP(sy-s.ay),s.lw,s.lh);ctx.imageSmoothingEnabled=sm;const top=sy-s.hgt;lootMark(sx,top-2,c.x+c.y);return top-9;}
// bobbing pouch above anything that can still be looted, with a glint; brighter when you are close
function lootMark(sx,y,seed){const t=performance.now()/1000,b=Math.sin(t*3+seed)*1.2,d=Math.hypot(sx-W/2,y-H/2),near=d<60?1:.7,yy=RP(y-4+b);
  ctx.save();ctx.globalAlpha=near;ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(sx,yy,0,sx,yy,6);gr.addColorStop(0,'rgba(255,214,110,0.45)');gr.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=gr;ctx.fillRect(sx-6,yy-6,12,12);ctx.restore();
  ctx.save();ctx.globalAlpha=near;ctx.fillStyle='#120c08';ctx.beginPath();ctx.ellipse(sx,yy+.6,3,2.5,0,0,7);ctx.fill();ctx.fillRect(sx-1.6,yy-3.2,3.2,1.6);
  ctx.fillStyle='#c8964a';ctx.beginPath();ctx.ellipse(sx,yy+.6,2.3,1.9,0,0,7);ctx.fill();ctx.fillStyle='#e8c070';ctx.beginPath();ctx.ellipse(sx-.6,yy,1,.8,0,0,7);ctx.fill();
  ctx.fillStyle='#8a5a2a';ctx.fillRect(sx-1,yy-2.6,2,1);ctx.fillStyle='#5a3a1a';ctx.fillRect(sx-1.3,yy-1.6,2.6,.5);
  const gl=(t*.7+seed*.31)%1;if(gl<.18){const a=Math.sin(gl/.18*3.14);ctx.globalAlpha=a;ctx.fillStyle='#fff6d8';ctx.fillRect(sx+1.2,yy-2.4,.5,2.4);ctx.fillRect(sx+.25,yy-1.45,2.4,.5);}ctx.restore();}

// ---------- extra surface detail + radiation (v10.78) ----------
// Every creature gets grime, blood and scars painted into its body; type extras: torn cloth and bruising on
// husks, mange and pink scars on rats, cracked and chipped shells on scuttlers. Irradiated ones (most of them)
// also grow glowing sores and a few luminous pustules.
const DK3=new Map();function dk3(m,f){if(typeof m==='number')return m;let w=DK3.get(m);if(!w){w=new Map();DK3.set(m,w);}let o=w.get(f);if(!o){o=m.map(c=>c.map(x=>Math.round(x*f)));if(m.em)o.em=1;w.set(f,o);}return o;}
const MBLOOD=MC('#7a2218','#561410','#300806'),MSCAR=MC('#c8867a','#a0645a','#6e4038'),MRADG=MC('#d8ff8a','#9cff3c',null,1),MRADD=MC('#6aa83a','#4a7e28','#2e5418');
function creatureDetail(P,base,v,rad){const r=mulberry(9100+v*31+(rad?7:0)+base.length*101),o1=r()*9,o2=r()*9,o3=r()*9;
  const out=P.map(q=>{if(q.m&&q.m.em)return q;const od=q.det;
    const det=(p,n)=>{const m0=od?od(p,n):undefined,m=(m0===undefined||m0===null)?q.m:m0;if(m&&m.em)return m;
      const h1=hnoise(p[0]*3.1+o1,p[1]*3.1-o1,p[2]*2.9+o1),h2=hnoise(p[0]*1.6+o2,p[1]*1.7,p[2]*1.5-o2),h3=hnoise(p[0]*4.4-o3,p[1]*4.2+o3,p[2]*4.6);
      if(rad&&h2>1.06)return h2>1.26?MRADG:MRADD;
      if(base==='husk'||base==='bloater'||base==='stalker'){if(h1>1.16)return MBLOOD;if(h3>1.22)return MSCAR;if(h2<-.85)return dk3(m,.62);}
      else if(base==='rat'||base==='mongrel'||base==='stag'||base==='hare'){if(h1>1.16)return MSCAR;if(h3>1.2)return MBLOOD;if(h2<-.9)return dk3(m,.6);}
      else{const cr=Math.abs(Math.sin(p[0]*5.3+p[1]*3.7+p[2]*6.1+o3));if(cr<.07)return dk3(m,.45);if(h1>1.32)return dk3(m,1.25);if(h3>1.34)return MBLOOD;}
      if(p[2]<2.2&&h3>.3)return dk3(m,.8);// dust and grime low down
      return m0;};
    return Object.assign({},q,{det});});
  if(rad){// luminous pustules on the trunk and head
    const big=out.filter(q=>q.k!==0||q.r>1.1);for(let i=0;i<(base==='rat'?3:4)&&big.length;i++){const q=big[Math.floor(r()*big.length)],a=r()*6.283,b=r()*3.14,d=[Math.cos(a)*Math.sin(b),Math.sin(a)*Math.sin(b),Math.abs(Math.cos(b))];
      let c=q.bc,rr=q.k===0||q.k===2?q.r:q.h?Math.min(...q.h):q.br*.6;if(q.k===0){const t=r();c=vadd(q.a,vmul(q.ba,t));}
      out.push(pSph(vadd(c,vmul(d,rr*.92)),.42+r()*.35,MRADG,null));}}
  return out;}
// soft desaturated uranium-sage aura + bioluminescent nodes & drifting motes behind an irradiated body
function radAura(sx,sy,z,h,seed){const t=performance.now()/1000,p=.76+.24*Math.sin(t*2.1+seed),rr=(h*.72+4.5)*z;
  ctx.save();ctx.globalCompositeOperation='lighter';
  // ground mist pool
  const g0=ctx.createRadialGradient(sx,sy+1,0,sx,sy+1,rr*.95);
  g0.addColorStop(0,'rgba(146,196,104,'+(.13*p)+')');g0.addColorStop(1,'rgba(104,148,74,0)');
  ctx.save();ctx.translate(sx,sy+1);ctx.scale(1.1,.38);ctx.fillStyle=g0;ctx.beginPath();ctx.arc(0,0,rr*.95,0,7);ctx.fill();ctx.restore();
  // vertical halo
  const cy=sy-h*.46*z,gr=ctx.createRadialGradient(sx,cy,0,sx,cy,rr);
  gr.addColorStop(0,'rgba(164,212,122,'+(.17*p)+')');gr.addColorStop(.55,'rgba(122,168,88,'+(.07*p)+')');gr.addColorStop(1,'rgba(92,132,66,0)');
  ctx.fillStyle=gr;ctx.fillRect(sx-rr,cy-rr,rr*2,rr*2);
  // drifting desaturated spore motes
  for(let i=0;i<4;i++){const k=(((t*.32+i*.25+seed*.13)%1)+1)%1,mx=sx+Math.sin(seed*3+i*2.1+t*.9)*rr*.55,my=sy-h*z*(.15+k*.95),sz=i&1?.65:.95;
    ctx.globalAlpha=Math.sin(k*3.14)*.72;ctx.fillStyle=i&1?'#d4e6b2':'#a6cc82';ctx.fillRect(mx,my,sz,sz);}
  ctx.restore();}
