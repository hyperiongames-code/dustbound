// ================= v10.90 REMASTERED ARCHITECTURAL BUILDING RENDERER =================
// Uses high-resolution hand-inked textures from assets/bld.webp (BLDA, BLDPROPS, BLD_GRES in 2zb_bldmeta.js).
//   walls: 9 rich materials at 224px (4 weathered clapboards, brick, stucco-over-brick, reinforced concrete,
//          cinder block, 4 corrugated steel shifts), drawn smoothly onto iso faces with foundation plinths,
//          under-eave shadows, corner pilasters, building-specific windows, awnings & wall-mounted facade accents
//   doors: hand-inked wood (teal Z-brace, brown panel), industrial steel push-bar & bunker blast doors
//   roofs: full 260x132 sloped (shingles, rusted teal corrugated, terracotta tiles) & flat (tar, metal, bunker)
//          with painted brick/stovepipe chimneys, 3D ridge caps, parapet coping & high-res rooftop gear
//   floors: 8 crisp 260x132 interior floors (wood planks, cracked plaster, checker, clinic green, carpet,
//           oil-stained garage concrete, metal drainage grate, bunker steel tread-plate)

const BLDFAM={
  house:['brick','stucco','block','conc'],
  store:['stucco','brick','block','corr'],
  gas:['corr','block','stucco','conc'],
  workshop:['corr','corr','block','brick'],
  clinic:['conc','stucco','block'],
  hospital:['conc','brick','stucco'],
  police:['brick','conc','block'],
  bunker:['conc','conc'],
  shelter:['corr','conc'],
  motel:['stucco','block','conc'],
  church:['brick','stucco'],
  nursery:['stucco','brick','corr'],
  ranger:['brick','stucco'],
  depot:['brick','corr','block'],
  firestation:['brick','brick','conc'],
  school:['brick','brick','stucco'],
  factory:['corr','brick','block']
};
const BLDN={wood:4,brick:2,stucco:2,conc:2,block:2,corr:4};
const BSW_WALL=['W_wood3','W_wood0','W_wood1','W_corr0','W_block0'];

function bldOn(w){return !!(IMG.bld&&(w.kd||w.bsw));}

// Load-time top-left micro-emboss cache for 224px wall strips & 260x132 roof tiles (zero per-frame CPU cost)
const BLD_EMB=new Map();
let BLD_EMB_OK=true;
function bldEmbossed(key,strength){
  const m=BLDA[key];if(!m||!IMG.bld)return null;
  if(!BLD_EMB_OK)return{img:IMG.bld,sx:m[0],sy:m[1],sw:m[2],sh:m[3]};
  let e=BLD_EMB.get(key);
  if(e)return e;
  const sw=m[2],sh=m[3],c=document.createElement('canvas');
  c.width=sw;c.height=sh;
  const g=c.getContext('2d');
  g.drawImage(IMG.bld,m[0],m[1],sw,sh,0,0,sw,sh);
  try{
    const id=g.getImageData(0,0,sw,sh),d=id.data;
    const lum=new Uint8Array(sw*sh);
    for(let i=0,p=0;p<lum.length;p++,i+=4)lum[p]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;
    const k=strength||0.22,lim=18;
    for(let y=1;y<sh;y++){
      const row=y*sw,prow=row-sw;
      for(let x=1;x<sw;x++){
        const p=row+x,i=p<<2;
        if(d[i+3]<200)continue;
        const ptl=prow+x-1,itl=ptl<<2;
        if(d[itl+3]<200)continue;
        const diff=lum[p]-lum[ptl];
        if(diff>-3&&diff<3)continue;
        let dv=diff*k;
        if(dv>lim)dv=lim;else if(dv<-lim)dv=-lim;
        dv=dv>0?dv*0.9:dv*1.15;
        const r=d[i]+dv,gr_=d[i+1]+dv,b=d[i+2]+dv;
        d[i]=r<0?0:r>255?255:r;
        d[i+1]=gr_<0?0:gr_>255?255:gr_;
        d[i+2]=b<0?0:b>255?255:b;
      }
    }
    g.putImageData(id,0,0);
    e={img:c,sx:0,sy:0,sw,sh};
  }catch(_){
    BLD_EMB_OK=false;
    e={img:IMG.bld,sx:m[0],sy:m[1],sw,sh};
  }
  BLD_EMB.set(key,e);
  return e;
}

// Live sun/moon lighting helper reading 2v_shadows.js sunState() + darkness()
let CUR_WLIGHT=null;
function calcWallLight(){
  const S=typeof sunState==='function'?sunState():null;
  const dk_=typeof darkness==='function'?darkness():0;
  const night=dk_>0.42;
  if(!S)return{dx:0.35,dy:0.25,str:night?0.25:0.42,elev:0.45,night};
  const str=Math.min(1,S.a/(night?0.45:0.65));
  const elev=Math.min(1,Math.max(0,S.dy*2));
  return{dx:S.dx,dy:S.dy,str,elev,night};
}
function wallLightState(){return CUR_WLIGHT||calcWallLight();}

function bldWallKey(w){
  if(w.bsw)return BSW_WALL[Math.min(w.bm|0,BSW_WALL.length-1)];
  if(w.st===1)return 'W_wood'+((w.paint|0)&3);
  const L=BLDFAM[w.kd]||BLDFAM.store,fam=L[(w.bv>>>2)%L.length],n=BLDN[fam]||2;
  return 'W_'+fam+((w.bv>>>5)%n);
}

function bldWinKey(w){
  const h=ihash(w.x,w.y,SEED+883);
  if(w.bsw)return w.board?'N_house1':'N_house0';
  if(w.kd==='bunker')return 'N_bunk0';
  if(w.kd==='workshop'||w.kd==='gas'||w.kd==='shelter'||w.kd==='factory'||w.kd==='depot'||w.kd==='firestation')return (w.board&&(h&1))?'N_store1':'N_ind0';
  if(w.kd==='store'||w.kd==='motel'||w.kd==='nursery')return (w.board||(h%3===0))?'N_store1':'N_store0';
  if(w.kd==='clinic'||w.kd==='hospital'||w.kd==='police'||w.kd==='school'||w.kd==='church')return (h&1)?'N_ind0':'N_store1';
  // house: shuttered broken sash or boarded planks
  return (w.board||((w.dec||0)>.5&&(h%3===0)))?'N_house1':'N_house0';
}

function bldWallFace(w,fx,fy,dir,win,H){
  const wk=bldWallKey(w),eb=bldEmbossed(wk,0.22);if(!eb)return false;
  const sx=eb.sx,sy=eb.sy,sw=eb.sw,sh=eb.sh;
  const slw=Math.round(sh*17.9/WALLHD),along=dir>0?w.x:w.y;
  const span=Math.max(1,sw-slw),off=((along*slw)%span+span)%span;
  const inFace=dir>0?w.inS:w.inE,ext=!w.pw&&!inFace;
  const isWood=wk.startsWith('W_wood');

  ctx.save();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.transform(16*dir/slw,8/slw,0,H/sh,fx,fy-H);

  // 1. Main high-res micro-embossed wall strip (cropped vertically for half-height walls)
  const srcH=w.low?Math.round(sh*.55):sh,srcY=w.low?sy+sh-srcH:sy;
  ctx.drawImage(eb.img,sx+off,srcY,slw,srcH,0,0,slw,sh);

  // 2. Concrete/stone foundation plinth along the bottom of exterior ground-floor walls
  if(ext&&!w.low){
    const ph=Math.round(sh*.095),py=sh-ph;
    ctx.fillStyle=isWood?'rgba(62,56,48,0.88)':'rgba(48,44,40,0.62)';
    ctx.fillRect(0,py,slw,ph);
    ctx.fillStyle='rgba(23,17,12,0.72)';ctx.fillRect(0,py,slw,Math.max(2,sh*.014));
    ctx.fillStyle='rgba(235,222,198,0.16)';ctx.fillRect(0,py+Math.max(2,sh*.014),slw,Math.max(1.5,sh*.01));
  }

  // 3. Crisp 2px dark multiply eave overhang shadow + soft penumbra at top of exterior walls
  if(ext&&!w.low){
    const eave2=sh*(2.0/H),eaveFade=sh*(5.0/H);
    ctx.save();
    ctx.globalCompositeOperation='multiply';
    ctx.fillStyle='rgba(24,20,26,0.58)';
    ctx.fillRect(0,0,slw,eave2);
    const eg=ctx.createLinearGradient(0,eave2,0,eaveFade);
    eg.addColorStop(0,'rgba(24,20,26,0.34)');eg.addColorStop(1,'rgba(24,20,26,0)');
    ctx.fillStyle=eg;ctx.fillRect(0,eave2,slw,eaveFade-eave2);
    ctx.restore();
    ctx.fillStyle='rgba(20,15,11,0.52)';ctx.fillRect(0,0,slw,Math.max(2,sh*.012));
  }

  // 4. Corner pilasters / vertical trim boards at exposed exterior building corners
  if(ext&&!w.low){
    const cLeft=dir>0?!(w.mask&8):!(w.mask&1);
    const cRight=dir>0?!(w.mask&2):!(w.mask&4);
    const tw=Math.max(4,Math.round(slw*.065));
    const trimCol=isWood?'rgba(56,44,32,0.72)':'rgba(34,28,22,0.42)';
    if(cLeft){ctx.fillStyle=trimCol;ctx.fillRect(0,0,tw,sh);ctx.fillStyle='rgba(23,17,12,0.65)';ctx.fillRect(tw,0,1.6,sh);}
    if(cRight){ctx.fillStyle=trimCol;ctx.fillRect(slw-tw,0,tw,sh);ctx.fillStyle='rgba(23,17,12,0.65)';ctx.fillRect(slw-tw-1.6,0,1.6,sh);}
  }

  // 5. Building-specific windows (with soft drop shadow + top-left recessed multiply bevel)
  if(win){
    const nk=bldWinKey(w),N=BLDA[nk];
    if(N){
      const isStore=(nk==='N_store0'||nk==='N_store1'),isBunk=(nk==='N_bunk0');
      const dw=isStore?slw*.80:isBunk?slw*.66:slw*.60;
      const dh=Math.min(sh*.62,dw*(N[3]/N[2])*(sh/slw)*(17.9/WALLHD)*(WALLHD/H));
      const wx=(slw-dw)/2,wy=isBunk?sh*.26:isStore?sh*.22:sh*.20;
      ctx.fillStyle='rgba(14,10,7,0.34)';ctx.fillRect(wx+3,wy+4,dw,dh);
      ctx.drawImage(IMG.bld,N[0],N[1],N[2],N[3],wx,wy,dw,dh);
      // 1-2px dark multiply inner bevel aligned to baked top-left light (accounting for dir X flip)
      const lipH=Math.max(4,sh*(1.5/H)),lipW=Math.max(4,slw*(1.4/16));
      const leftX=dir>0?wx:(wx+dw-lipW),rightX=dir>0?(wx+dw-lipW*.45):wx;
      ctx.save();
      ctx.globalCompositeOperation='multiply';
      ctx.fillStyle='rgba(26,20,18,0.56)';ctx.fillRect(wx,wy,dw,lipH);
      ctx.fillStyle='rgba(26,20,18,0.48)';ctx.fillRect(leftX,wy+lipH,lipW,Math.max(0,dh-lipH));
      ctx.restore();
      // Subtle lower-right recessed sill catchlight
      ctx.fillStyle='rgba(240,226,198,0.20)';
      ctx.fillRect(wx,wy+dh-Math.max(2,sh*(.6/H)),dw,Math.max(2,sh*(.6/H)));
      ctx.fillRect(rightX,wy,lipW*.45,dh);
    }
  }
  // 6. Wall-mounted architectural facade accents (downspouts, AC units, breaker boxes, vents, painted signs)
  else if(ext&&!w.low&&!w.bsw){
    const h1=ihash(w.x,w.y,SEED+889),h2=ihash(w.x,w.y,SEED+893);
    const cRight=dir>0?!(w.mask&2):!(w.mask&4);
    // Rainwater downspout tucked neatly at an outer building corner
    if(cRight&&(h2%3===0)&&BLDA.A_pipe){
      const P=BLDA.A_pipe,pw=slw*.14,ph=sh*.96;
      ctx.fillStyle='rgba(14,10,7,0.28)';ctx.fillRect(slw-pw-4,sh*.02,pw,ph);
      ctx.drawImage(IMG.bld,P[0],P[1],P[2],P[3],slw-pw-7,sh*.02,pw,ph);
    }
    const sk=w.kd==='store'?'S_store':(w.kd==='workshop'||w.kd==='gas')?'S_repair':null;
    if(sk&&h1%14===0&&BLDA[sk]){
      const S=BLDA[sk],dw=slw*.76,dh=dw*(S[3]/S[2])*(sh/slw)*(17.9/WALLHD)*(WALLHD/H);
      ctx.fillStyle='rgba(14,10,7,0.26)';ctx.fillRect(slw*.12+2,sh*.60-dh+3,dw,dh);
      ctx.drawImage(IMG.bld,S[0],S[1],S[2],S[3],slw*.12,sh*.60-dh,dw,dh);
    } else if(h1%11===2&&w.kd!=='bunker'&&BLDA.A_ac){
      const A=BLDA.A_ac,dw=slw*.44,dh=dw*(A[3]/A[2])*(sh/slw)*(17.9/WALLHD)*(WALLHD/H);
      ctx.fillStyle='rgba(14,10,7,0.32)';ctx.fillRect(slw*.28+3,sh*.36+3,dw,dh*.84);
      ctx.drawImage(IMG.bld,A[0],A[1],A[2],A[3],slw*.28,sh*.36,dw,dh);
    } else if(h1%13===5&&w.kd!=='bunker'&&BLDA.A_box){
      const B=BLDA.A_box,dw=slw*.26,dh=dw*(B[3]/B[2])*(sh/slw)*(17.9/WALLHD)*(WALLHD/H);
      ctx.fillStyle='rgba(14,10,7,0.28)';ctx.fillRect(slw*.36+2,sh*.38+3,dw,dh);
      ctx.drawImage(IMG.bld,B[0],B[1],B[2],B[3],slw*.36,sh*.38,dw,dh);
    } else if(h1%11===8&&(w.kd==='workshop'||w.kd==='gas'||w.kd==='store'||w.kd==='bunker'||w.kd==='clinic')&&BLDA.A_vent){
      const V=BLDA.A_vent,dw=slw*.30,dh=dw*(V[3]/V[2])*(sh/slw)*(17.9/WALLHD)*(WALLHD/H);
      ctx.drawImage(IMG.bld,V[0],V[1],V[2],V[3],slw*.35,sh*.22,dw,dh);
    }
  }

  // 7. Dynamic sun/moon _u vs _v wall-plane shading + top-down noon balance + 3-5px multiply ground-contact AO
  const WL=wallLightState();
  const facing=dir*WL.dx; // >0 lit face, <0 shaded face, ~0 noon balanced
  // Subtle top-down gradient (keeps _u and _v balanced at noon while leaving roofs brightest)
  ctx.save();
  ctx.globalCompositeOperation='multiply';
  const tdA=(0.08+0.09*WL.elev)*(0.5+0.5*WL.str);
  const tdg=ctx.createLinearGradient(0,0,0,sh);
  tdg.addColorStop(0,'rgba(110,124,152,0)');
  tdg.addColorStop(1,`rgba(82,98,132,${tdA.toFixed(3)})`);
  ctx.fillStyle=tdg;ctx.fillRect(0,0,slw,sh);
  // Cool slate multiply on shaded plane; gentle separation at exact noon
  if(facing<-0.02){
    const shA=Math.min(0.46,(0.09+(-facing)*0.34)*(0.45+0.55*WL.str));
    ctx.fillStyle=WL.night?`rgba(62,76,112,${shA.toFixed(3)})`:`rgba(84,102,138,${shA.toFixed(3)})`;
    ctx.fillRect(0,0,slw,sh);
  } else if(dir<0&&Math.abs(WL.dx)<0.18){
    const sepA=0.05*(1-Math.abs(WL.dx)/0.18);
    ctx.fillStyle=`rgba(90,106,138,${sepA.toFixed(3)})`;
    ctx.fillRect(0,0,slw,sh);
  }
  ctx.restore();
  // Warm sunlit (or cool moonlit) lift on the light-facing plane
  if(facing>0.02&&WL.str>0.05){
    const liftA=Math.min(0.14,facing*0.13*WL.str);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    ctx.fillStyle=WL.night?`rgba(155,192,235,${(liftA*.65).toFixed(3)})`:`rgba(255,222,165,${liftA.toFixed(3)})`;
    ctx.fillRect(0,0,slw,sh);
    ctx.restore();
  }
  // Rising ground grime
  const gr=ctx.createLinearGradient(0,sh*.74,0,sh);
  gr.addColorStop(0,'rgba(36,26,16,0)');gr.addColorStop(1,'rgba(36,26,16,0.28)');
  ctx.fillStyle=gr;ctx.fillRect(0,sh*.74,slw,sh*.26);
  // 3-5px soft multiply ground-contact AO along base of wall plinth (both exterior & interior)
  const aoH=sh*((w.low?3.4:4.4)/H);
  ctx.save();
  ctx.globalCompositeOperation='multiply';
  const aog=ctx.createLinearGradient(0,sh-aoH,0,sh);
  aog.addColorStop(0,'rgba(22,18,22,0)');
  aog.addColorStop(0.55,`rgba(22,18,22,${ext?'0.28':'0.20'})`);
  aog.addColorStop(1,`rgba(16,13,18,${ext?'0.54':'0.38'})`);
  ctx.fillStyle=aog;ctx.fillRect(0,sh-aoH,slw,aoH);
  ctx.restore();
  // Crisp corner seam line between _u and _v faces
  if(dir<0){ctx.fillStyle='rgba(23,17,12,0.50)';ctx.fillRect(0,0,1.6,sh);}
  ctx.restore();
  return true;
}

// ---- Floors: crisp 260x132 hand-inked diamonds cached at device resolution ----
function bldGround(name,flip){
  const m=BLDA['F_'+name];if(!m||!IMG.bld)return null;
  return pre('gb'+name+(flip?'f':''),Math.round(32.5*K),Math.round(16.5*K),(g,w,h)=>{
    if(flip){g.translate(w,0);g.scale(-1,1);}
    g.drawImage(IMG.bld,m[0],m[1],m[2],m[3],0,0,w,h);
  });
}

// ---- Roofs: 3 sloped materials (shingles 's', corrugated 'c', terracotta 't') + flat tar/metal/bunker ----
function bldPitched(b){return b.kind==='house'||b.kind==='store'||b.kind==='workshop'||b.kind==='church'||b.kind==='ranger'||b.kind==='depot'||b.kind==='nursery';}
function bldRoofMat(kind,style,hb){
  if(kind==='house'||kind==='ranger'){
    if(style===1)return (hb%5===0)?'t':(hb%4===0)?'c':'s';
    return (hb%3===0)?'t':(hb%3===1)?'s':'c';
  }
  if(kind==='church')return (hb&1)?'s':'t';
  if(kind==='store'||kind==='nursery')return (hb%4===0)?'s':(hb%4===1)?'t':'c';
  return 'c';
}

// Wall tops show matching micro-embossed roofing texture smoothly
function bldCap(w,sx,cy){
  if(!IMG.bld||!(w.kd||w.bsw))return false;
  const v=ihash(w.x,w.y,SEED+895)&3;
  let rk;
  if(w.bsw){
    rk=(w.bm===3)?'R_metal'+(v&1):(w.bm===4)?'R_bunk'+(v&1):'H_s'+((w.x+w.y)&1?0:2)+v;
  } else {
    const pit=w.kd==='house'||w.kd==='store'||w.kd==='workshop'||w.kd==='church'||w.kd==='ranger'||w.kd==='depot'||w.kd==='nursery';
    rk=pit?'H_'+bldRoofMat(w.kd,w.st,w.bv)+((w.x+w.y)&1?0:2)+v:(w.kd==='bunker'?'R_bunk'+(v&1):w.kd==='shelter'?'R_metal'+(v&1):'R_flat'+v);
  }
  const eb=bldEmbossed(rk,0.18);if(!eb)return false;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(eb.img,eb.sx,eb.sy,eb.sw,eb.sh,sx-16.25,cy-.25,32.5,16.5);
  capPath(sx,cy);ctx.fillStyle='rgba(12,9,7,0.22)';ctx.fill();
  ctx.restore();
  return true;
}

function bldRoofKey(style,hv,b,i,j){
  if(!IMG.bld)return null;
  if(bldPitched(b)){
    const mat=bldRoofMat(b.kind,b.style,ihash(b.x0,b.y0,SEED+881)),along=b.w>=b.h,mid=((along?b.h:b.w)-1)/2,s=(along?j:i)-mid;
    const o=along?(s<0?1:0):(s<0?3:2);
    const k='H_'+mat+o+(hv&3);
    return BLDA[k]?k:null;
  }
  if(b.kind==='bunker'){const k='R_bunk'+(hv&1);return BLDA[k]?k:null;}
  const k=style==='metal'?'R_metal'+(hv&1):'R_flat'+(hv&3);
  return BLDA[k]?k:null;
}

function bldRoofCell(style,hv,b,i,j){
  const k=bldRoofKey(style,hv,b,i,j);
  return k?BLDA[k]:null;
}

function bldRoofTile(style,hv,b,i,j){
  const k=bldRoofKey(style,hv,b,i,j);
  return k?bldEmbossed(k,0.18):null;
}

// Painted brick / metal chimneys drawn onto cached roofs (with layered multiply contact AO collar)
function bldRoofChimney(g,b,X,Y){
  if(!IMG.bld)return false;
  const isPipe=b.kind==='workshop'||(b.style===1&&(ihash(b.x0,b.y0,SEED+897)&3)===0);
  const m=BLDA[isPipe?'CH_pipe':'CH_brick'];if(!m)return false;
  const res=typeof BLD_GRES==='number'?BLD_GRES:6,lw=m[2]/res,lh=m[3]/res;
  g.save();
  g.globalCompositeOperation='multiply';
  g.fillStyle='rgba(20,16,22,0.34)';g.beginPath();g.ellipse(X+1.2,Y+1.2,lw*.66,lw*.32,0,0,7);g.fill();
  g.fillStyle='rgba(14,10,12,0.52)';g.beginPath();g.ellipse(X+.6,Y+.8,lw*.48,lw*.22,0,0,7);g.fill();
  g.restore();
  g.drawImage(IMG.bld,m[0],m[1],m[2],m[3],X-lw/2,Y+lw*.22-lh,lw,lh);
  return true;
}

// Merge high-res ruins & farm water tower into PROPMETA
for(const k in BLDPROPS){
  const L=BLDPROPS[k];
  if(['ruin','wtower'].includes(k))PROPMETA[k]=L;
  else PROPMETA[k]=(PROPMETA[k]||[]).concat(L);
}

// Rich per-building interior floors (clean seamless base tiles + rare 1-in-8 damaged/stained accents!)
const BLDFC=new Map();
function bldFloorImg(id,h,tx,ty){
  if(!IMG.bld||(id!==T.TILE&&id!==T.SFLOOR&&id!==T.WOOD))return null;
  const key=tx+','+ty;let nm=BLDFC.get(key);
  if(nm===undefined){
    const b=typeof bldAt==='function'?bldAt(tx,ty):null,k=b?b.kind:'',hb=b?ihash(b.x0,b.y0,SEED+887):0,dmg=((h>>>4)%9===0);nm=null;
    if(id===T.TILE){const isG=(k==='clinic'||k==='hospital'||k==='school')&&(hb&1);nm=isG?(dmg?'green_dmg':'green'):(dmg?'checker_dmg':'checker');}
    else if(id===T.SFLOOR){
      if(k==='bunker')nm=(h%8===0)?'grate':'steel';
      else if(k==='workshop'||k==='gas'||k==='factory'||k==='firestation'||k==='depot')nm=(h%7===0)?'grate':(dmg?'garage_dmg':'garage');
      else if(!b&&typeof inShelter==='function'&&inShelter(tx,ty))nm=(h%11===0)?'grate':(dmg?'garage_dmg':'garage');
      else if((k==='store'||k==='motel')&&(hb&2))nm=dmg?'carpet_dmg':'carpet';
      else nm=dmg?'plaster_dmg':'SFLOOR'+(h&3);
    } else if(id===T.WOOD)nm=dmg?'wood_dmg':'WOOD'+(h&3);
    if(BLDFC.size>40000)BLDFC.clear();BLDFC.set(key,nm);
  }
  return nm?bldGround(nm,0):null;
}

// Hand-inked doors (both wooden house doors and heavy steel / bunker blast doors, with recessed top-left inner bevel)
function bldDoorTex(metal,v,kind){
  if(!IMG.bld)return null;
  let dk_;
  if(!metal)dk_='D_wood'+(v&1);
  else dk_=(kind==='bunker'||(v&3)===3)?'D_1':'D_0';
  const m=BLDA[dk_];if(!m)return null;
  const sc=K*3;
  return pre('drb_'+dk_,Math.round(16*sc),Math.round(25*sc),(g,w,h)=>{
    g.drawImage(IMG.bld,m[0],m[1],m[2],m[3],0,0,w,h);
    // 1.5px dark multiply inner bevel lip on top and left edges to match baked top-left light
    const lip=Math.max(1.5,1.4*sc);
    g.save();
    g.globalCompositeOperation='multiply';
    g.fillStyle='rgba(24,18,16,0.56)';g.fillRect(0,0,w,lip);
    g.fillStyle='rgba(24,18,16,0.46)';g.fillRect(0,lip,lip,Math.max(0,h-lip));
    g.restore();
  });
}

// High-res rooftop gear on flat and metal roofs (AC units, ducts, solar panels, dishes, skylights, vents, water tanks)
const BLDGEAR=['ac','ac','ac','duct','duct','vent','vent','solar','solar','dish','sky','sky','tank'];
function bldRoofGear(g,b,style){
  if(style==='house'||bldPitched(b)||!IMG.bld)return;
  const r=mulberry(ihash(b.x0,b.y0,SEED+891)),w=b.w,h=b.h,cells=[];
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++)if(i+j>=2&&roofCell(b,i,j)&&roofCell(b,i+1,j)&&roofCell(b,i,j+1)&&roofCell(b,i-1,j)&&roofCell(b,i,j-1))cells.push([i,j]);
  const n=Math.min(cells.length,7,Math.max(1,Math.round(w*h/10))),pick=[];
  for(let k=0;k<n;k++)pick.push(cells.splice(Math.floor(r()*cells.length),1)[0]);
  pick.sort((a,c)=>(a[0]+a[1])-(c[0]+c[1]));
  const res=typeof BLD_GRES==='number'?BLD_GRES:6;
  for(const[i,j]of pick){
    const m=BLDA['G_'+BLDGEAR[Math.floor(r()*BLDGEAR.length)]];if(!m)continue;
    const lw=m[2]/res,lh=m[3]/res,X=(i-j+h)*16+(r()-.5)*5,Y=(i+j)*8+8+(r()-.5)*2.5;
    g.fillStyle='rgba(0,0,0,0.30)';g.beginPath();g.ellipse(X+1.2,Y+lw*.12,lw*.5,lw*.22,0,0,7);g.fill();
    g.drawImage(IMG.bld,m[0],m[1],m[2],m[3],X-lw/2,Y+lw*.22-lh,lw,lh);
  }
}
