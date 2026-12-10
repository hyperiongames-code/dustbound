// ================= PLAY UPDATE =================
let target=null,radIn=0,dead=null,indoors=false;
let PROJ=[],HAZ=[];
function findTarget(){const px=P.x+P.fx*8,py=P.y-5+P.fy*8;const tx=Math.floor(px/16),ty=Math.floor(py/16);let best=null,bd=17;
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const ax=tx+x,ay=ty+y;
    const o=objW(ax,ay);if(o&&OBJ[o.t].act&&(!o.used||o.t==='radio')){const cx=o.x*16+o.w*8,cy=o.y*16+(o.h||1)*8+1;const d=Math.hypot(cx-px,cy-py);if(d<bd){bd=d;let lb=o.label||OBJ[o.t].label;if(o.t==='deadtree'){const tl=bestTool('axe');lb=tl?'Chop Tree ('+ITEMS[tl.id].n+')':'Tree (needs a hatchet)';}if(o.t==='radio')lb=G.radio?'Switch Radio Off':'Switch Radio On';if(isDoor(o)){const lt=typeof doorLockType==='function'?doorLockType(o):null;lb=lt==='welded'?'Cut Welded Door (Blowtorch)':lt==='chained'?'Pry Chained Door (Crowbar)':lt==='blast'?'Unlock Electronic Door':doorOpen(o)?'Close Door':'Open Door';}if(o.t==='rock'){const tl=bestTool('pick');lb=tl?'Mine Rock ('+ITEMS[tl.id].n+')':'Gather Stones';}if(QSRC[o.t])lb=havePickaxe()?OBJ[o.t].label+' (Pickaxe)':OBJ[o.t].label+' (needs a pickaxe)';best={o,label:lb};}}
    const f=furnMap.get(ax+','+ay);if(f&&f.i<G.F[f.k]){const cx=(f.x+(f.w||1)/2)*16,cy=(f.y+(f.h||1)/2)*16+2;const d=Math.hypot(cx-px,cy-py);if(d<bd){bd=d;best={f,label:furnLabel(f)};}}}
  for(const fi of G.fires){if(!fi.pit&&!(fi.burn>0)&&!(fi.embers>0)&&!fi.pots.some(Boolean))continue;const d=Math.hypot(fi.x-px,fi.y-4-py);if(d<bd+2){bd=d;best={fire:fi,label:(fi.pit&&!(fi.burn>0)&&!(fi.embers>0))?'Light '+(fi.k==='brazier'?'Brazier':'Fire Pit')+' (X: pick up)':fi.burn>0?'Tend Fire ('+durStr(fi.burn)+')':fi.embers>0?'Embers ('+durStr(fi.embers)+') - add fuel':(fi.pots.some(Boolean)?'Take from Ashes':'Ashes')};}}
  for(const t of G.traps){const d=Math.hypot(t.x-px,t.y-4-py);if(d<bd+2){bd=d;best={trap:t,label:trapLabel(t)};}}
  for(const c of G.carc){const d=Math.hypot(c.x-px,c.y-3-py)-4;if(d<bd){bd=d;best={carc:c,label:CARC[c.t].act+' '+CARC[c.t].n};}}
  for(const b of G.ground){if(!b.manual)continue;const d=Math.hypot(b.x-px,b.y-3-py);if(d<bd+2&&d<22){bd=d;const it=b.items[0];best={bag:b,label:'Pick Up '+(it?ITEMS[it.id].n+(it.n>1?' x'+it.n:''):'Items')+(b.items.length>1?' +'+(b.items.length-1):'')};}}
  if(G.cart){const d=Math.hypot(G.cart.x-px,G.cart.y-4-py);if(d<bd+4&&d<24){bd=d;best={cart:G.cart,label:(G.cart.hitch?'Unhitch':'Hitch')+' Cart (X: Cargo)'};}}
  if(G.signals)for(const sig of G.signals){const d=Math.hypot(sig.x-px,sig.y-4-py);if(d<bd+4&&d<24){bd=d;best={sig,label:'Open '+sig.name};}}
  if(G.stashes)for(const st of G.stashes){const d=Math.hypot(st.x-px,st.y-4-py);if(d<bd+4&&d<24){bd=d;best={stash:st,label:'Open '+st.name};}}
  if(!best&&!P.swim&&!(P.waterDrop>0)&&typeof nearRiverWater==='function'&&nearRiverWater(...playerTile()))best={river:1,label:'Gather Dirty Water'};
  return best;}
function furnLabel(f){if(f.k==='planter'){const pl=G.planters[f.i];if(!pl)return'Plant Seeds';const pr=cropProg(pl);return pr>=1?'Harvest '+ITEMS[pl.c].n:ITEMS[pl.c].n+' '+Math.floor(pr*100)+'%';}
  if(f.k==='purifier'){const pu=G.pur;return pu.done?'Collect '+pu.done+' Clean Water':pu.q?'Purifying ('+pu.q+')':'Load Dirty Water';}
  if(f.k==='collector')return G.col?'Take '+G.col+' Dirty Water':'Rain Collector (empty)';
  if(f.k==='bed')return'Sleep / Rest (saves)';
  return FURN_LABEL[f.k];}
function updatePlay(dt,I){
  if(dead){dead.t+=dt;if(dead.t>1.2&&(I.confirm||I.interact||I.attack))respawn();return;}
  if(I.pause){openMenu(new PauseMenu());return;}
  if(I.inv){openMenu(new InvMenu());return;}
  if(I.cloth&&typeof ClothingMenu==='function'){openMenu(new ClothingMenu());return;}
  if(I.map){openMenu(new MapMenu());return;}
  if(I.help&&tutOn()){G.tut.show=!G.tut.show;sfx('ui');}
  if(I.fire){openMenu(new BuildCatalog('craft'));return;}
  if(I.light)lightKey();
  // time
  G.time+=dt/DAY_LEN;if(G.time>=1){G.time-=1;G.day++;note('Day '+G.day+' begins.','#e8c547');}
  G.wt+=dt;advancePurifier(dt);
  const h=hour();if(h>=18.5&&h<20&&G.warned!==G.day&&stormNight(G.day)){G.warned=G.day;note('Radstorm rolling in at 20:00. Get home or inside any building!','#9cff3c');banner={t:'Radstorm Warning',sub:'Find shelter',life:2.6};}
  const storm=stormNow();
  // fires & pots & expansion ticks
  tickTraps(dt);if(typeof tickSignals==='function')tickSignals(dt);if(typeof tickCart==='function')tickCart(dt);
  for(const f of G.fires){const wasAlive=f.pit||f.burn>0||f.life>0||f.pots.some(Boolean);tickFire(f,dt);if(wasAlive&&!(f.pit||f.burn>0||f.life>0||f.pots.some(Boolean))&&typeof addDecal==='function')addDecal('scorch',f.x,f.y,{r:8.5,life:90});}G.fires=G.fires.filter(f=>f.pit||f.burn>0||f.life>0||f.pots.some(Boolean));
  tickPots(G.stovePots,dt,G.F.stove>0);
  for(const c of G.carc)c.life-=dt;G.carc=G.carc.filter(c=>c.life>0);
  // lights
  const L=litLight();if(L){L.b-=dt;if(L.b<=0){L.lit=0;L.b=0;if(L.id==='torch'){G.inv[G.inv.indexOf(L)]=null;note('Your torch burnt out.','#d8453a');}else note('The lantern ran out of fuel.','#d8453a');}}
  // movement & stealth crouch & river swimming / drop-into-water
  const[tx,ty]=playerTile();const tile=tileW(tx,ty);const sheltered=inShelter(tx,ty);
  const inDeep=tile===T.DEEP,inShallow=tile===T.SHALLOW;
  P.wade=inShallow?1:0;
  P.waterClimb=Math.max(0,(P.waterClimb||0)-dt);
  if((P.dripT||0)>0){P.dripT=Math.max(0,P.dripT-dt);if(Math.random()<dt*7)parts.push({x:P.x+rand(-3,3),y:P.y+rand(-1,2),z:rand(5,12),vx:rand(-4,4),vy:rand(-4,4),vz:-4,life:.32,col:'#b8dce8',g:95});}
  // Trigger detailed drop-into-water transition when entering deep water from land/shallows
  if(inDeep&&!P.swim&&!(P.waterDrop>0)&&!((P.z||0)>2.5)){
    P.swim=1;P.crouch=0;P.busy=null;P.carry=null;P.jumpT=0;P.z=0;P.jumpSprint=false;
    P.waterDropDur=.54;P.waterDrop=P.waterDropDur;P.dropSplashed=false;
    P.dropVx=(P.fx||0)*18;P.dropVy=(P.fy||0)*18;
    if(G.cart&&G.cart.hitch){G.cart.hitch=0;note('Left the cart on the riverbank.','#cbbd9c');}
    const litL=litLight();if(litL&&litL.id==='torch'){litL.lit=0;note('Your torch went out in the river.','#8fc8ff');}
  }
  // Climb back out onto land / shallow bank when swimming out of deep water
  if(P.swim&&!inDeep&&!(P.waterDrop>0)){
    P.swim=0;P.waterClimb=.30;P.dripT=3.5;
    if(typeof sfxWaterClimb==='function')sfxWaterClimb();
    if(typeof addWaterSplash==='function')addWaterSplash(P.x,P.y,false);
  }
  P.jumpCd=Math.max(0,(P.jumpCd||0)-dt);
  if(I.crouch&&!P.busy&&!P.carry&&!P.swim&&!(P.waterDrop>0)&&!(P.jumpT>0)){P.crouch=P.crouch?0:1;sfx('ui');}
  P.noise=Math.max(0,(P.noise||0)-95*dt);
  const gs=typeof gearStats==='function'?gearStats():{spdMul:UPG.boots.t[G.upg.boots].v,wetMul:1,dryMul:1,noiseMul:1,crouchDetect:1,crouchMul:1,sneakAdd:0,acidMul:1,shockMul:1,projMul:1,blastMul:1,heavyMul:1,crippleMul:1,armCrippleMul:1,legCrippleMul:1,noCripple:false,noInfect:false,infectMul:1,noSludge:false,thorns:0,thornBleed:false,workMul:1,meleeAdd:0,staAtkMul:1,wearMul:1,armorWearMul:1,cartSpd:.86,staMul:1,drainMul:1,fatMul:1};
  const moving=Math.abs(I.mx)+Math.abs(I.my)>0.1;const exh=P.fat<=0;
  const wetSlow=(P.wet||0)>30?.65:1;
  const staRegen=(P.poison>0||exh?.5:1)*(nearFire(36)?2:1)*wetSlow*gs.staMul;
  let spd=P.swim?(38*(gs.spdMul>1?1+(gs.spdMul-1)*.5:gs.spdMul)):(58*gs.spdMul);
  if(P.leg&&!P.swim)spd*=.7;if(P.carry)spd*=.8;if(exh)spd*=.85;if(G.cart&&G.cart.hitch)spd*=gs.cartSpd;
  const sprint=I.sprint&&P.sta>1&&moving&&(!P.leg||P.swim)&&!exh&&!(P.waterDrop>0);
  // Trigger animated jump (Space / Controller B)
  if(I.jump&&!(P.jumpT>0)&&P.jumpCd<=0&&!P.swim&&!(P.waterDrop>0)&&!P.busy&&!P.carry&&!(G.cart&&G.cart.hitch)&&P.sta>=8){
    P.crouch=0;
    P.jumpSprint=!!(sprint&&moving);
    P.jumpDur=P.jumpSprint?.62:.56;
    P.jumpT=P.jumpDur;
    P.jumpMaxH=(P.jumpSprint?15.5:12.5)*(P.leg?.72:1);
    P.jumpLifted=false;P.jumpLanded=false;
    P.sta=Math.max(0,P.sta-(P.leg?11:8));
    if(moving){P.vx=(P.vx||0)*1.18;P.vy=(P.vy||0)*1.18;}
  }
  // Update jump parabolic arc, takeoff/landing VFX & SFX
  if((P.jumpT||0)>0){
    P.jumpT=Math.max(0,P.jumpT-dt);
    const jp=1-P.jumpT/(P.jumpDur||.56);
    if(jp<.14){
      P.z=0;
    }else if(jp<.86){
      const u=(jp-.14)/.72;
      P.z=4*u*(1-u)*(P.jumpMaxH||12.5);
      if(!P.jumpLifted){
        P.jumpLifted=true;
        if(typeof sfxJump==='function')sfxJump();
        if(inShallow&&typeof addWaterSplash==='function')addWaterSplash(P.x,P.y,false);
        else{const dc=tile===T.ASH?'#8a8478':tile===T.SAND||tile===T.CRACK?'#c8b48a':'#9a8466';
          for(let n=0;n<5;n++){const a=Math.random()*6.283;parts.push({x:P.x+rand(-2,2),y:P.y+rand(-1,1),z:1,vx:Math.cos(a)*rand(8,18),vy:Math.sin(a)*rand(8,18),vz:rand(6,16),life:rand(.25,.42),col:dc,g:42});}}
      }
    }else{
      P.z=0;
      if(!P.jumpLanded){
        P.jumpLanded=true;P.jumpCd=.08;
        P.noise=Math.max(P.noise||0,(P.jumpSprint?90:62)*gs.noiseMul);
        shake=Math.max(shake,P.jumpSprint?.75:.35);
        if(typeof sfxLand==='function')sfxLand(tile,P.jumpSprint);
        if(inShallow&&typeof addWaterSplash==='function'){addWaterSplash(P.x,P.y,false);}
        else if(!inDeep){
          const dc=tile===T.ASH?'#8a8478':tile===T.SAND||tile===T.CRACK?'#c8b48a':tile===T.WOOD?'#8a7052':'#9a8466';
          for(let n=0;n<(P.jumpSprint?8:6);n++){const a=(n/6)*6.283+rand(-.25,.25);parts.push({x:P.x+Math.cos(a)*2.2,y:P.y+Math.sin(a)*1.6,z:1,vx:Math.cos(a)*rand(12,26),vy:Math.sin(a)*rand(12,26),vz:rand(8,18),life:rand(.28,.48),col:dc,g:48});}
        }
      }
    }
    if(P.jumpT<=0){P.z=0;P.jumpSprint=false;}
  }else{P.z=0;}
  const airborne=(P.z||0)>1.2;
  if(P.waterDrop>0){
    P.waterDrop=Math.max(0,P.waterDrop-dt);
    const dp=1-P.waterDrop/(P.waterDropDur||.54);
    if(dp>=.18&&dp<=.54)moveEnt(P,(P.dropVx||0)*dt,(P.dropVy||0)*dt,4);
    if(dp>=.48&&!P.dropSplashed){
      P.dropSplashed=true;P.wet=100;P.noise=Math.max(P.noise||0,120*gs.noiseMul);
      shake=Math.max(shake,1.5);
      if(typeof sfxWaterPlunge==='function')sfxWaterPlunge();
      if(typeof addWaterSplash==='function')addWaterSplash(P.x,P.y,true);
    }
    P.vx=P.vy=0;P.spd=0;P.anim=0;P.sprinting=false;
  }else{
    if(P.swim){
      P.crouch=0;
      if(sprint){spd*=1.42;P.sta=Math.max(0,P.sta-18*dt);P.noise=Math.max(P.noise,85*gs.noiseMul);}
      else if(moving){P.sta=Math.max(0,P.sta-3.5*dt);}
      else{P.sta=Math.min(100,P.sta+10*staRegen*dt);}
    }else if(sprint){P.crouch=0;spd*=1.55;P.sta=Math.max(0,P.sta-24*dt);P.noise=Math.max(P.noise,110*gs.noiseMul);}
    else{if(P.crouch)spd*=.62*gs.crouchMul;P.sta=Math.min(100,P.sta+(moving?14:22)*staRegen*dt);}
    if(tile===T.SLUDGE&&!gs.noSludge&&!airborne)spd*=.6;
    if(inShallow&&!gs.noSludge&&!airborne)spd*=.84;
    if(airborne)spd*=P.jumpSprint?1.18:1.12;
    if(P.food<=0||P.water<=0)spd*=.85;if(P.busy)spd=0;spd*=DEBUG.speed;
    // momentum: quick ramp up on land, buoyant fluid inertia when swimming, smooth carry in mid-air
    let tvx=0,tvy=0;if(moving&&!P.busy){const m=Math.min(1,Math.hypot(I.mx,I.my));let wx=I.my+I.mx/2,wy=I.my-I.mx/2;const wl=Math.hypot(wx,wy)||1;wx=wx/wl;wy=wy/wl;P.fx=wx;P.fy=wy;tvx=wx*m*spd;tvy=wy*m*spd;{const ta=Math.atan2(wy,wx);if(P.faceA===undefined)P.faceA=ta;let da=ta-P.faceA;da=Math.atan2(Math.sin(da),Math.cos(da));const mx=dt*(P.swim?7.5:airborne?9:P.sprinting?16:12);P.faceA+=Math.abs(da)<mx?da:Math.sign(da)*mx;}
      {const rt=Math.abs(I.mx)>.15?I.mx>0:!(P.dir&1),bk=Math.abs(I.my)>.15?I.my<0:P.dir>=2;P.dir=(bk?2:0)+(rt?0:1);}}
    P.vx=P.vx||0;P.vy=P.vy||0;{const rate=P.swim?(moving?5.5:4.2):airborne?4.5:(moving&&!P.busy?13:18);const k=1-Math.exp(-dt*rate);P.vx+=(tvx-P.vx)*k;P.vy+=(tvy-P.vy)*k;}
    if(P.busy){P.vx=P.vy=0;}
    const vsp=Math.hypot(P.vx,P.vy);P.spd=vsp;
    if(P.swim){
      P.swimT=(P.swimT||0)+dt;
      const[rfx,rfy]=typeof riverFlowAt==='function'?riverFlowAt(P.x,P.y):[0,0];
      const dx=(P.vx+rfx*6.5)*dt,dy=(P.vy+rfy*6.5)*dt;
      if(Math.hypot(dx,dy)>.01)moveEnt(P,dx,dy,4);
      if(vsp>2.5){
        P.sprinting=sprint&&vsp>spd*.55;
        const prev=P.swimPhase||0;
        P.swimPhase=(prev+dt*(P.sprinting?1.55:.92))%1;
        const beat=P.sprinting?(Math.floor(prev*2)!==Math.floor(P.swimPhase*2)):(prev<.35&&P.swimPhase>=.35);
        if(beat){
          if(typeof sfxSwimStroke==='function')sfxSwimStroke(P.sprinting);
          if(typeof addWaterRipple==='function')addWaterRipple(P.x-P.fx*3,P.y-P.fy*3,2.0,P.sprinting?11.5:9.5,.75,'#d4eef6',.9);
          if(typeof addWaterFoam==='function'){for(let k=0;k<(P.sprinting?3:2);k++)addWaterFoam(P.x-P.fx*4+rand(-3,3),P.y-P.fy*4+rand(-2,2),-P.fx*5+rand(-4,4),-P.fy*5+rand(-4,4),rand(1.0,1.8),.55);}
          if(P.sprinting){for(let n=0;n<4;n++)parts.push({x:P.x+rand(-3,3),y:P.y+rand(-2,2),z:2,vx:-P.vx*.2+rand(-14,14),vy:-P.vy*.2+rand(-14,14),vz:rand(14,28),life:.32,col:n%2?'#eef9ff':'#a4d4e4',g:120});}
        }
        P.anim=1;
      }else{
        P.anim=0;P.sprinting=false;
        P._treadRip=(P._treadRip||0)-dt;
        if(P._treadRip<=0){P._treadRip=.85;if(typeof addWaterRipple==='function')addWaterRipple(P.x,P.y,3.5,9.5,.95,'#c8e6f0',.65);}
      }
    }else if(vsp>.6){const ox=P.x,oy=P.y,dx=P.vx*dt,dy=P.vy*dt;moveEnt(P,dx,dy,4);
      // slip around corners instead of snagging on them
      if(Math.abs(P.x-ox)<Math.abs(dx)*.5&&Math.abs(dx)>Math.abs(dy)*.5){for(let k=1;k<=6;k++){let done=false;for(const s of[1,-1])if(!blocked(ox+dx,oy+s*k,4)&&!blocked(ox,oy+s*Math.min(k,2),4)){P.y+=s*Math.min(k,Math.abs(dx)+.4);done=true;break;}if(done)break;}}
      if(Math.abs(P.y-oy)<Math.abs(dy)*.5&&Math.abs(dy)>Math.abs(dx)*.5){for(let k=1;k<=6;k++){let done=false;for(const s of[1,-1])if(!blocked(ox+s*k,oy+dy,4)&&!blocked(ox+s*Math.min(k,2),oy,4)){P.x+=s*Math.min(k,Math.abs(dy)+.4);done=true;break;}if(done)break;}}
      const moved=Math.hypot(P.x-ox,P.y-oy);P.sprinting=sprint&&vsp>spd*.6;const strideLen=P.sprinting?24:17;const prev=P.phase||0;P.phase=(prev+moved/strideLen)%1;
      if(!airborne&&Math.floor(prev*2)!==Math.floor(P.phase*2)){footstep(tile,P.sprinting);
        if(inShallow){
          if(typeof addWaterRipple==='function')addWaterRipple(P.x,P.y,1.4,P.sprinting?8.5:6.5,.55,'#d0ebf4',.75);
          for(let n=0;n<(P.sprinting?4:2);n++)parts.push({x:P.x+rand(-2,2),y:P.y+rand(-1,1),z:1,vx:rand(-12,12),vy:rand(-12,12),vz:rand(12,24),life:.28,col:'#d8f0f8',g:120});
        }else if(typeof addDecal==='function'){if(tile===T.SLUDGE||tile===T.TOXIC)P._sludgeSteps=6;const isSludge=(P._sludgeSteps||0)>0;if(isSludge)P._sludgeSteps--;
          const wetStep=(typeof WETNESS!=='undefined'&&WETNESS>.25)||(P.wet||0)>25;
          const dusty=tile===T.DIRT||tile===T.SAND||tile===T.ASH||tile===T.CRACK||tile===T.TRAIL||tile===T.SOIL||tile===T.GRASS||tile===T.IRR;
          if(isSludge||wetStep||dusty){const side=(Math.floor(P.phase*2)&1)?1:-1,perp=Math.atan2(P.fy||0,P.fx||1)+1.5708;
            const col=isSludge?'#3f6e24':wetStep?'#161b24':tile===T.ASH?'#4a4640':'#3c3022';
            addDecal('step',P.x+Math.cos(perp)*side*1.8,P.y+Math.sin(perp)*side*1.8,{a:Math.atan2((P.fx+P.fy)*.5,P.fx-P.fy),col,life:isSludge?16:12});}}
        if(!inShallow&&(P.sprinting||tile===T.SAND||tile===T.ASH||tile===T.CRACK)){const dc=tile===T.ASH?'#8a8478':tile===T.SAND||tile===T.CRACK?'#c8b48a':'#9a8466';for(let n=0;n<(P.sprinting?4:2);n++)parts.push({x:P.x+rand(-3,3),y:P.y+rand(-1,2),z:1,vx:-P.vx*.15+rand(-8,8),vy:-P.vy*.15+rand(-8,8),vz:rand(6,16),life:rand(.3,.55),col:dc,g:30});}}
      P.anim=1;}
    else{P.anim=0;P.sprinting=false;}
  }
  P.idleT=(P.idleT||0)+dt;
  if(P.busy&&moving&&Math.hypot(I.mx,I.my)>.5){if(P.busy.kind==='craft')note('Crafting interrupted.','#d8453a');P.busy=null;}
  P.atk=Math.max(0,P.atk-dt);P.atkCd-=dt;P.inv-=dt;
  // carrying furniture around the base
  ensureFurn();
  if(P.carry){const s=P.carry;I.atkHeld=false;const rot=I.heal||I.tabL||I.tabR;I.heal=I.eat=false;
    if(rot){s.r^=1;const t=s.w;s.w=s.h;s.h=t;sfx('ui');}
    const px=P.x+P.fx*18,py=P.y-4+P.fy*18;s.x=Math.floor(px/16)-((s.w-1)>>1);s.y=Math.floor(py/16)-((s.h-1)>>1);s.ok=furnFits(s);
    if(I.interact||I.alt){if(s.ok){G.fpos=G.fpos||{};G.fpos[s.id]={x:s.x,y:s.y,r:s.r};s.carried=false;P.carry=null;applyFurn();sfx('craft');}else{sfx('deny');note('No room there.','#c86a4a');}I.interact=I.alt=false;}
    else if(I.back){const o=s.orig;s.carried=false;P.carry=null;G.fpos=G.fpos||{};if(o.saved)G.fpos[s.id]=o.saved;else delete G.fpos[s.id];applyFurn();sfx('ui');I.back=false;}}
  // attack
  const FL=lvl('fight');
  if(I.atkHeld&&P.atkCd<=0&&P.sta>=4&&!P.busy&&!P.swim&&!(P.waterDrop>0)){const w=equipped(),wid=w?w.id:'fists',heavy=!!(w&&/maul|axe|pickaxe|crudepick/i.test(wid));
    P.atkMax=heavy?.34:w?.28:.24;P.atk=P.atkMax;P.atkC=((P.atkC||0)+1)&1;P.atkW=wid;
    if(P.fx||P.fy)P.faceA=Math.atan2(P.fy,P.fx);
    if(G.cart&&G.cart.hitch){G.cart.hitch=0;note('Dropped cart handles to fight!','#cbbd9c');}
    P.noise=Math.max(P.noise||0,125*gs.noiseMul);
    P.atkCd=(heavy?.52:w?.44:.34)*(P.arm?1.3:1);P.sta-=6*(FL>=5?.5:FL>=3?.8:1)*(P.arm?1.4:1)*gs.staAtkMul;sfx(w?'swingH':'swing');
    const mod=w&&w.mod;
    const baseDmg=(w?ITEMS[w.id].wpn:5)*(1+.08*(FL-1)+gs.meleeAdd)*(P.arm?.6:1)*(mod==='weighted'?1.15:1);let hit=false,hitT=null;
    for(const e of enemies){const def=e.def||EN[e.t],dx=e.x-P.x,dy=(e.y-4)-(P.y-6),d=Math.hypot(dx,dy);if(d<25&&(d<10||(dx*P.fx+dy*P.fy)/d>0.28)){
      const sneak=!!(P.crouch&&!e.aggro),radMul=(mod==='glow'&&(e.rad||e.t==='glower'||e.t==='spitter'||e.t==='bloater'))?1.2:1,kb=mod==='weighted'?190:140;
      const blunt=!!(w&&/pipe|maul|pickaxe|crudepick|club|nailbat|crowbar/i.test(wid)),ap=!!(w&&(/pickaxe|crudepick|maul|apex_cleaver/i.test(wid)||mod==='weighted'));
      let armMul=1;
      if(def.mech&&blunt)armMul=1.45;
      else if(def.armored){
        // Ironback Juggernaut frontal armor plating: heavily resists frontal melee unless flanked or armor-piercing
        const frontHit=e.t==='juggernaut'&&((dx/d)*Math.cos(e.faceA||0)+(dy/d)*Math.sin(e.faceA||0))<-0.35;
        armMul=ap?1.55:(frontHit?0.35:0.55);
        if(!ap&&!e._armHint){e._armHint=1;floatText(e.x,e.y-20,frontHit?'FLANK IT!':'ARMORED','#a8acb0');}else if(ap)floatText(e.x,e.y-20,'CRACK!','#ffb84a');
      }
      const snkMul=2+gs.sneakAdd+(wid==='apex_blade'?0.5:0);
      const dealt=baseDmg*(sneak?snkMul:1)*radMul*armMul*rand(.85,1.15);
      e.hp-=dealt;e.flash=.12;e.kx=P.fx*kb*(def.armored?.55:1);e.ky=P.fy*kb*(def.armored?.55:1);e.aggro=1;e.prov=1;e.fleeT=def.prey?5:0;hit=true;hitT=e.t;
      if(e.burrowed){e.burrowed=0;burst(e.x,e.y-2,'#9a8a74',10,60);}
      if(mod==='barbed'&&!def.mech)e.bleed=4.5;
      if(sneak){P.crouch=0;floatText(e.x,e.y-18,'SNEAK! '+snkMul.toFixed(snkMul%1?2:0)+'x','#e8c547');burst(e.x,e.y-6,'#e8c547',8,65);}
      const bCol=def.mech?'#88dcff':(e.t==='spitter'||e.t==='bloater'||e.t==='glower')?'#8ad448':'#c0392b';
      burst(e.x,e.y-5,bCol,5,50);if(typeof addDecal==='function')addDecal('blood',e.x+rand(-3,3),e.y+rand(-2,2),{col:def.mech?'#20242a':(e.t==='glower'||e.t==='bug'||e.t==='spitter'||e.t==='bloater'||e.t==='lurker'||e.t==='crawler')?'#4e8c2a':'#5e1614',r:2.2,life:42});gainXP('fight',.1);
      if(e.hp<=0)killEnemy(e);}}
    if(hit){const bl=w&&/knife|blade|machete|axe|spear/i.test(w.id+ITEMS[w.id].n);sfx((hitT==='bug'||hitT==='drone'||hitT==='crawler'||hitT==='lurker'||hitT==='spitter')?'hitShell':(hitT==='rat'||hitT==='hare')?(bl?'hitB':'hitSmall'):bl?'hitB':'hit');shake=Math.max(shake,2);rumble(.3,.5,80);
      if(w){w.c-=ITEMS[w.id].wear*(1-(lvl('mend')>=5?.4:lvl('mend')>=4?.3:0))*(mod==='grip'?.6:1)*gs.wearMul;if(w.c<=0){G.inv[G.inv.indexOf(w)]=null;note('Your '+ITEMS[w.id].n+' broke!','#d8453a');sfx('deny');}}}}
  // interact
  target=P.busy?null:findTarget();
  if(P.carry)target=null;
  if(I.alt&&target&&target.cart&&!P.busy&&!P.carry){openCart();I.alt=false;}
  if(I.alt&&target&&target.f&&!P.busy&&!P.carry){const s=target.f;s.orig={saved:G.fpos&&G.fpos[s.id]?{...G.fpos[s.id]}:null};s.carried=true;P.carry=s;applyFurn();target=null;sfx('pick');note('Carrying '+furnName(s)+'. '+(lastDev==='pad'?padT('LB')+'/'+padT('RB'):'Q')+' to rotate, '+(lastDev==='pad'?padT('A'):'E')+' to place.','#cbbd9c');}
  if(I.interact&&target&&!P.busy){
    if(target.o){const o=target.o,a=OBJ[o.t].act;if(a==='obstacle'&&typeof interactObstacle==='function')interactObstacle(o);else if(a==='door')toggleDoor(o);else if(a==='stairs')useStairs(o);else if(a==='bstairs')useBStairs(o);else if(a==='bfurn')bfurnUse(o);else if(a==='relay')useRelay(o);else if(a==='radio'){G.radio=!G.radio;sfx('ui');note(G.radio?'You switch the radio on. Static, then an old tune.':'The radio clicks off.','#cbbd9c');}else if(a==='loot')openContainer(o);else if(a==='bench'||a==='forge'){G.benches[o.key]={x:o.x,y:o.y,t:o.t};openMenu(new BenchMenu(0,{station:a==='bench'?2:3}));}else if(QSRC[o.t]&&!havePickaxe()){sfx('deny');note('You need a Pickaxe to break this. Craft one at a workbench (scrap, wood, tape, gear).','#c86a4a');}else if(o.t==='deadtree'&&!bestTool('axe')){sfx('deny');note('You need a hatchet to chop this tree. Craft a Stone Hatchet (field craft: 3 stone, 3 sticks, 2 cloth).','#c86a4a');}
          else{const tk=o.t==='deadtree'?'axe':(o.t==='rock'||QSRC[o.t])?'pick':null,tl=tk?bestTool(tk):null;o._tool=tl;
          const need=(tl?(tk==='axe'?2.6:2.4)/(.45+ITEMS[tl.id][tk]*.55):a==='chop'?1.6:(o.t==='rock'?1.2:MACH[o.t]?3.4:.6))*gs.workMul;P.busy={kind:'forage',o,t:0,need,swing:tl?tk:null,sw:0};
          {const dx=isoX(o.x*16+8,o.y*16+8)-isoX(P.x,P.y),dy=isoY(o.x*16+8,o.y*16+8)-isoY(P.x,P.y);P.dir=(dy<-2?2:0)+(dx<0?1:0);P.faceA=Math.atan2(o.y*16+(o.h||1)*8-P.y,o.x*16+(o.w||1)*8-P.x);}}}
    else if(target.f)furnInteract(target.f);
    else if(target.fire){const f=target.fire;if(f.pit&&!(f.burn>0)&&!(f.embers>0))openMenu(new LightMenu(f));else openMenu(new FireMenu(f));}
    else if(target.bag)takeBag(target.bag);
    else if(target.trap)trapUse(target.trap);
    else if(target.cart)hitchCart();
    else if(target.sig)openSignal(target.sig);
    else if(target.stash)openStash(target.stash);
    else if(target.river){if(!giveItem('dirtywater',1)){if(typeof sfxWadeStep==='function')sfxWadeStep(false);if(typeof addWaterSplash==='function')addWaterSplash(P.x+P.fx*8,P.y+P.fy*8,false);floatText(P.x,P.y-18,'+1 Dirty Water','#8fc8ff');}else{sfx('deny');note('Pack full.','#d8453a');}}
    else if(target.carc){const c=target.carc;P.busy={kind:'carc',c,t:0,need:CARC[c.t].t*(1-.15*(lvl('butch')-1))*gs.workMul};}}
  if(P.busy&&P.busy.swing){const b=P.busy,per=.62,prev=b.sw;b.sw=(b.sw+dt/per);if(Math.floor(prev+.42)!==Math.floor(b.sw+.42)){const o=b.o,ax=b.swing==='axe';P.noise=Math.max(P.noise||0,105);o.shakeT=performance.now();shake=Math.max(shake,1.2);sfx(ax?'chopW':'chopS');rumble&&rumble(.25,.15,60);
      for(let n=0;n<7;n++)parts.push({x:o.x*16+8+rand(-4,4),y:o.y*16+8+rand(-3,3),z:ax?rand(6,14):rand(2,6),vx:rand(-40,40),vy:rand(-30,30),vz:rand(20,50),life:rand(.35,.6),col:ax?pick(['#a8784a','#d8b078','#6e4c2a']):pick(['#a8a39a','#7a766e','#e8d090']),g:140});}}
  if(P.busy){P.busy.t+=dt;if(P.busy.t>=P.busy.need){const b=P.busy;P.busy=null;if(b.kind==='forage')forage(b.o);else if(b.kind==='carc'){if(G.carc.includes(b.c))harvestCarc(b.c);}else if(b.kind==='fire')finishFire(b);else if(b.kind==='craft')finishCraft(b);}}
  if(I.heal)quickUse('heal');if(I.eat)quickUse('eat');
  if(!BM.on&&!PLACE.on&&!P.busy&&!P.carry&&!dead){
    for(let i=0;i<6;i++)if(I['d'+(i+1)])useHotbar(i);
    if(I.hbPrev)stepHotbar(-1);if(I.hbNext)stepHotbar(1);
    if(lastDev==='pad'&&I.interact&&!target)useHotbar(G.hbSel|0);
  }
  // ground bags
  for(let i=G.ground.length-1;i>=0;i--){const b=G.ground[i];if(!b.manual&&Math.hypot(b.x-P.x,b.y-P.y)<12){let got=false;for(let j=0;j<b.items.length;j++){const s=b.items[j];if(!s)continue;const n0=s.n;const l=addSlot(G.inv,packSize(),s);if(l<n0){got=true;floatText(P.x,P.y-22-j*6,'+'+(n0-l)+' '+ITEMS[s.id].n,'#e8c547');}if(!l)b.items[j]=null;else s.n=l;}
      b.items=b.items.filter(Boolean);if(got)sfx('pick');if(!b.items.length){if(b.lost){G.lost=null;note('Recovered your lost pack!','#e8c547');}G.ground.splice(i,1);}else if(got)note('Pack full! Some items left behind.','#d8453a');}}
  // survival
  const DD=DF();const pz=P.poison>0;P.food-=dt*100/800*(pz?1.5:1)*DD.drain*gs.drainMul;P.water-=dt*100/600*DD.drain*gs.drainMul;
  if(pz){P.poison-=dt;P.hp-=.15*dt;if(P.poison<=0){P.poison=0;note('The food poisoning has passed.','#8fb83e');}}
  const fw=P.fat;P.fat=Math.max(0,P.fat-dt*100/(20*HOUR)*(sprint?2:1)*(P.infect?1.5:1)*(P.rad>50?1.3:1)*gs.fatMul);if(fw>25&&P.fat<=25)note('You are getting tired. Find somewhere to sleep.','#b58fe0');if(fw>0&&P.fat<=0)note('Exhausted! You are slower and losing condition.','#d8453a');
  if(exh)P.hp-=.08*dt;if(P.infect)P.hp-=.05*dt;
  const wasIn=indoors;indoors=sheltered||((tile===T.WOOD||tile===T.TILE||tile===T.SFLOOR)&&roofOver(tx,ty));if(storm&&indoors&&!wasIn&&!sheltered)note('Sheltered from the radstorm.','#8fc8ff');
  // Wetness & Dust-Storm Hazards
  if(P.swim){P.wet=100;}
  else if(inShallow){P.wet=Math.min(100,(P.wet||0)+14*gs.wetMul*dt);}
  else if(!indoors&&(wxRaining()||storm)){P.wet=Math.min(100,(P.wet||0)+(storm?5.5:3.8)*gs.wetMul*dt);}
  else{const dry=(nearFire(44)?18:indoors?5.5:2.2)*gs.dryMul*dt;P.wet=Math.max(0,(P.wet||0)-dry);}
  P.dustChoke=!indoors&&typeof WX!=='undefined'&&WX.kind==='dust'&&(typeof wornTier==='function'?wornTier('mask'):G.upg.mask)===0;
  if(P.dustChoke){P.sta=Math.max(0,P.sta-6*dt);P.hp-=.22*dt;}
  radIn=0;if(!sheltered){if(!((P.z||0)>3)){if(tile===T.TOXIC)radIn+=1.3;if(tile===T.SLUDGE)radIn+=4;if(tile===T.IRR)radIn+=.5;}if((P.swim||(inShallow&&!airborne))&&(biomeRaw(tx,ty)===4||biomeRaw(tx,ty)===6))radIn+=1.2;if(storm&&!indoors)radIn+=1.0;}
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const o=objW(tx+x,ty+y);if(o&&o.t==='toxbarrel'&&Math.hypot(o.x*16+8-P.x,o.y*16+8-P.y)<28)radIn+=1.4;}
  for(const e of enemies)if((e.t==='glower'||e.t==='bloater')&&Math.hypot(e.x-P.x,e.y-P.y)<(e.t==='bloater'?34:44))radIn+=e.t==='bloater'?1.1:2;
  for(const hz of HAZ)if(Math.hypot(hz.x-P.x,hz.y-P.y)<hz.r)radIn+=hz.k==='spore'?2.4:1.8;
  if(typeof tickHazardZone==='function')radIn+=tickHazardZone(dt,tx,ty,gs);
  radIn*=(1-radRes()/100)*(1-.06*(lvl('rad')-1))*DD.rad;
  if(radIn>0&&!P._rz&&radIn>=.5)stinger('rad');P._rz=radIn>0;{const inS=inShelter(tx,ty);if(inS&&!P._inS&&(P._awayT||0)>60)stinger('home');if(!inS)P._awayT=(P._awayT||0)+dt;else P._awayT=0;P._inS=inS;}
  if(radIn>0){P.rad=Math.min(100,P.rad+radIn*dt);gainXP('rad',radIn*dt*.08);if(Math.random()<radIn*dt*4)sfx('tick');}else P.rad=Math.max(0,P.rad-.03*dt);
  if(P.food<=0){P.food=0;P.hp-=.6*dt;}if(P.water<=0){P.water=0;P.hp-=.9*dt;}if(P.rad>=100)P.hp-=2*dt;
  if(P.food>25&&P.water>25&&P.rad<100&&!pz&&!P.infect&&!exh)P.hp+=(nearFire(36)?.4:.12)*dt;
  P.hp=Math.min(P.hp,hpCap());
  if(P.hp<=0){die();return;}
  if((storm||wxRaining())&&(G.F.collector||G.bcol)){G.colT=(G.colT||0)+dt;if(G.colT>(storm?25:40)){G.colT=0;G.col=Math.min(8,G.col+1);}}
  if(storm){stormTimer-=dt;if(stormTimer<=0){stormTimer=rand(7,16);flashT=.18;setTimeout(thunder,rand(200,900));}}
  updateEnemies(dt,storm);
  tickProjAndHaz(dt);
  expT-=dt;if(expT<=0){expT=.25;explore();}
  G.rgT=(G.rgT||0)-dt;if(G.rgT<=0&&G.regrow){G.rgT=5;for(const k in G.regrow){if(G.wt<G.regrow[k])continue;const[x,y]=k.split(',').map(Number);if(Math.hypot(x*16+8-P.x,y*16+8-P.y)<260)continue;USED.delete(k);const o=objW(x,y);if(o&&o.key===k)o.used=false;delete G.regrow[k];}}
  saveT+=dt;if(saveT>45){saveT=0;save();}tutTick();}
function mkEnemy(t,x,y,hpMul,extra){const R=Math.random();
  const sz=t==='rat'?(R<.08?1.45+Math.random()*.2:.78+Math.random()*.45):t==='bug'?.85+Math.random()*.55:t==='hare'?.86+Math.random()*.2:t==='stag'?.92+Math.random()*.18:t==='drone'?.95+Math.random()*.1:t==='crawler'?.96+Math.random()*.2:.9+Math.random()*.22;
  const b=EN[t],def={...b,hp:b.hp*sz,dmg:b.dmg*(.7+.3*sz),spd:b.spd*(1.18-.18*sz),r:b.r*sz};const hp=def.hp*(hpMul||1);
  const rad=(t==='drone'||t==='stag'||t==='hare')?0:(t==='glower'||t==='spitter'||t==='bloater')?1:(Math.random()<(t==='mongrel'||t==='crawler'?.25:.7)?1:0);
  const o={t,x,y,hp,mh:hp,def,sz,v:Math.floor(Math.random()*3),rad,dir:0,anim:0,wx:0,wy:0,wt:0,cd:0,flash:0,kx:0,ky:0,aggro:0,hx:x,hy:y,faceA:Math.random()*6.283};
  if(t==='lurker')o.burrowed=1;
  return Object.assign(o,extra||{});}
function killEnemy(e){e.dead=1;G.stats.kills++;gainXP('fight',EN[e.t]&&EN[e.t].prey?.4:1);
  const isShell=e.t==='bug'||e.t==='drone'||e.t==='crawler'||e.t==='lurker'||e.t==='spitter';
  sfxAt(isShell?'killShell':'kill',e.x,e.y);
  const bCol=e.t==='drone'?'#88dcff':(e.t==='glower'||e.t==='spitter'||e.t==='bloater')?'#9cff3c':'#8a2a20';
  burst(e.x,e.y-4,bCol,e.t==='bloater'?24:14,e.t==='bloater'?105:80);
  if(e.t==='drone')burst(e.x,e.y-10,'#ffb84a',12,75);
  if(typeof addDecal==='function')addDecal('blood',e.x,e.y,{col:e.t==='drone'?'#1c2026':(e.t==='glower'||e.t==='bug'||e.t==='spitter'||e.t==='bloater'||e.t==='lurker'||e.t==='crawler')?'#589e2e':'#561412',r:e.t==='bloater'?5.4:3.6,life:55});
  if(e.t==='bloater'){// Spore Bloater ruptures into a lingering toxic spore cloud!
    HAZ.push({k:'spore',x:e.x,y:e.y,r:26,life:7.5,maxLife:7.5,tick:0});
    shake=Math.max(shake,3.5);
    if(!dead&&Math.hypot(P.x-e.x,P.y-e.y)<26){P.rad=Math.min(100,P.rad+12*(1-radRes()/100));hurtPlayer(Math.round(11*DF().dmg),null);note('Caught in a Spore Bloater rupture!','#9cff3c');}
  }
  if(e.def&&e.def.apex&&typeof onApexKilled==='function')onApexKilled(e);
  G.carc.push({x:Math.round(e.x),y:Math.round(e.y),t:e.t,v:e.v||0,sz:e.sz||1,fa:e.faceA||0,rad:e.rad||0,life:DAY_LEN});}
function pickBiomeMob(tx,ty,ed,wantPrey){
  const b=biomeAt(tx,ty),night=isNight()||stormNow();
  let pool;
  if(b===4||b===6)pool=['spitter','spitter','bloater','bug','glower','rat'];
  else if(b===5||b===7)pool=['lurker','lurker','bug','mongrel','hare','spitter'];
  else if(b===8||b===9)pool=['crawler','crawler','stag','bug','mongrel','husk'];
  else if(b===3){pool=['husk','mongrel','bloater','drone','rat','glower'];
    const tw=typeof townAt==='function'?townAt(tx,ty):null;
    if(tw&&tw.alley&&tw.alley.has(tx+','+ty))pool=['rat','rat','rat','bug','bug','bug','husk'];
    else if(tw&&tw.checks&&tw.checks.some(c=>Math.hypot(c.x-tx,c.y-ty)<11))pool=['husk','husk','husk','bloater','glower','mongrel'];}
  else if(b===2)pool=['stag','hare','mongrel','rat','bug'];
  else pool=['hare','rat','mongrel','stag','bug'];
  // technical landmarks attract Security Drones
  const pc=typeof poiCell==='function'?poiCell(Math.floor(tx/PC),Math.floor(ty/PC)):null;
  if(pc&&(pc.tag==='power'||pc.tag==='rail'||pc.tag==='outpost'||pc.type==='substation'||pc.type==='tower'||pc.type==='waterplant'||pc.type==='checkpoint'||pc.type==='bunker'||pc.type==='railyard'||pc.type==='fieldhosp'))pool.push('drone','drone','drone');
  if(pc&&(pc.type==='raidercamp'||pc.tag==='depot'))pool.push('husk','mongrel','mongrel');
  if(night)pool.push('stalker','stalker');
  const want=wantPrey===undefined?null:!!wantPrey;
  const match=k=>EN[k]&&EN[k].min<=ed&&(!EN[k].nightOnly||night)&&(want===null||(!!EN[k].prey)===want);
  const ok=pool.filter(match);
  if(ok.length)return pick(ok);
  if(want===true)return null;
  const fb=Object.keys(EN).filter(match);
  return fb.length?pick(fb):'rat';}
// creatures never enter buildings (world buildings incl. doorways, the home shelter, roofed player builds)
function enemyNoGo(x,y){const tx=Math.floor(x/16),ty=Math.floor(y/16);return inShelter(tx,ty)||!!bldAt(tx,ty)||(BANY&&bsRoofOver(tx,ty));}
function canSpawnAt(x,y){
  const tx=Math.floor(x/16),ty=Math.floor(y/16);
  if(Math.hypot(tx,ty)<=24)return false;
  if(inShelter(tx,ty)||inSafeBld(x,y)||bldAt(tx,ty)||roofOver(tx,ty))return false;
  const tw=tileW(tx,ty);if(tw===T.DEEP||tw===T.SHALLOW)return false;
  if(solidAt(tx,ty)||solidAt(tx,ty-1))return false;
  return true;}
function spawnDistForAngle(a){
  const ca=Math.cos(a),sa=Math.sin(a);
  const dx=Math.abs(ca-sa),dy=Math.abs(ca+sa)*.5;
  const ex=(W*.5+24)/Math.max(dx,.001),ey=(H*.5+24)/Math.max(dy,.001);
  return Math.max(195,Math.min(ex,ey));}
function tickProjAndHaz(dt){
  const gs=typeof gearStats==='function'?gearStats():{acidMul:1,projMul:1};
  for(let i=PROJ.length-1;i>=0;i--){const p=PROJ[i];p.life-=dt;p.vz-=140*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    if(Math.random()<.55)parts.push({x:p.x,y:p.y,z:Math.max(1,p.z),vx:rand(-8,8),vy:rand(-8,8),vz:rand(4,12),life:.25,col:'#b4ff58',g:40});
    const hitP=!dead&&Math.hypot(p.x-P.x,p.y-P.y)<10&&p.z<14;
    const hitW=SOLIDT[tileW(Math.floor(p.x/16),Math.floor(p.y/16))];
    if(p.z<=0||p.life<=0||hitP||hitW){
      burst(p.x,p.y-2,'#9cff3c',10,65);
      if(typeof addDecal==='function')addDecal('blood',p.x,p.y,{col:'#58a228',r:3.2,life:24});
      HAZ.push({k:'acid',x:p.x,y:p.y,r:13,life:5.5,maxLife:5.5,tick:0});
      if(hitP){P.rad=Math.min(100,P.rad+6*(1-radRes()/100));hurtPlayer(Math.max(1,Math.round(p.dmg*DF().dmg*gs.projMul)),null,'proj');}
      PROJ.splice(i,1);}}
  for(let i=HAZ.length-1;i>=0;i--){const hz=HAZ[i];hz.life-=dt;hz.tick=(hz.tick||0)-dt;
    if(hz.life<=0){HAZ.splice(i,1);continue;}
    if(Math.random()<dt*(hz.k==='spore'?14:7))parts.push({x:hz.x+rand(-hz.r*.7,hz.r*.7),y:hz.y+rand(-hz.r*.7,hz.r*.7),z:hz.k==='spore'?rand(2,12):1,vx:rand(-6,6),vy:rand(-6,6),vz:hz.k==='spore'?rand(8,18):rand(4,10),life:.45,col:hz.k==='spore'?'#c8ff78':'#9cff3c',g:-8});
    if(!dead&&hz.tick<=0&&Math.hypot(P.x-hz.x,P.y-hz.y)<hz.r&&!(hz.k==='acid'&&(P.z||0)>3)){hz.tick=.85;const hdmg=(hz.k==='spore'?2.4:1.8)*gs.acidMul;P.hp-=hdmg;if(hdmg>.3)hurtFlash=Math.max(hurtFlash,.14);if(P.hp<=0)die();}}
}
function updateEnemies(dt,storm){
  updateSafeBld();
  spawnT-=dt;const dg=danger(P.x,P.y);const[ptx,pty]=playerTile();
  if(typeof maybeSpawnApexNearPlayer==='function')maybeSpawnApexNearPlayer(ptx,pty);
  const DD=DF();
  const hostileCap=Math.max(2,Math.round(Math.min(15,5+Math.floor(dg*2.6))*DD.cap));
  const preyCap=Math.max(2,Math.round(3*clamp(DD.cap,.7,1.2)));
  if(spawnT<=0){spawnT=rand(.9,1.8);
    let nH=0,nP=0;for(const e of enemies){if(e.def&&e.def.prey)nP++;else nH++;}
    const needH=nH<hostileCap&&!(dg<.35&&Math.random()<.25),needP=nP<preyCap;
    if(needH||needP){
      const wantPrey=needH&&needP?(Math.random()<.25):!needH;
      const moving=Math.hypot(P.vx||0,P.vy||0)>8,moveA=moving?Math.atan2(P.vy,P.vx):0;
      for(let tries=0;tries<6;tries++){
        let x,y;
        if(!wantPrey&&tries===0&&typeof poiCell==='function'){
          const pc0=poiCell(Math.floor(ptx/PC),Math.floor(pty/PC));
          if(pc0&&pc0.ambush&&pc0.ambush.length){
            const an=pc0.ambush[Math.floor(Math.random()*pc0.ambush.length)];
            const ax=an[0]*16+8,ay=an[1]*16+8,ad=Math.hypot(ax-P.x,ay-P.y);
            if(ad>=190&&ad<=360){x=ax;y=ay;}
          }
        }
        if(x===undefined){
          const a=(moving&&Math.random()<.65)?(moveA+rand(-1.3,1.3)):(Math.random()*6.283);
          const d=spawnDistForAngle(a)+rand(18,72);x=P.x+Math.cos(a)*d;y=P.y+Math.sin(a)*d;
        }
        if(!canSpawnAt(x,y))continue;
        const tx=Math.floor(x/16),ty=Math.floor(y/16);
        if(!wantPrey&&typeof isSitePacified==='function'&&isSitePacified(tx,ty)&&Math.random()<0.85)continue;
        const ed=danger(x,y),t=pickBiomeMob(tx,ty,ed,wantPrey);
        if(!t)break;
        const hm=1+Math.max(0,ed-1)*.15;
        enemies.push(mkEnemy(t,x,y,hm));
        if((t==='mongrel'&&Math.random()<.55)||(t==='hare'&&Math.random()<.45)){
          const bx=x+rand(-28,28),by=y+rand(-28,28);
          if(canSpawnAt(bx,by))enemies.push(mkEnemy(t,bx,by,hm));}
        break;}}}
  const pIn0=inShelter(ptx,pty);const fires=G.fires.filter(f=>f.burn>0);const pLight=litLight();const hlOn=typeof headlampLit==='function'&&headlampLit();const pLightR=Math.max(pLight?ITEMS[pLight.id].light:0,hlOn?72:0);
  const gs=typeof gearStats==='function'?gearStats():{crouchDetect:1,shockMul:1,heavyMul:1};
  const despawnR=Math.max(430,W*.65+140);
  for(const e of enemies){const def=e.def||EN[e.t];const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||.01;const pIn=pIn0||(SAFEB&&!inSafeBld(e.x,e.y));
    if(d>(e.aggro?despawnR+120:despawnR)){e.dead=1;continue;}
    let vx=0,vy=0;
    const noiseD=(P.noise||0)*(def.noiseMul||1);
    const agg=Math.max(def.agg*(isNight()?1.3:1)*DD.agg*(P.crouch?.45*gs.crouchDetect:1),noiseD);
    const passive=(DD.passive&&(e.t==='rat'||e.t==='bug')&&!e.prov)||!!def.prey;
    if(e.def&&e.def.apex&&typeof tickApexBehaviors==='function')tickApexBehaviors(e,dt,dx,dy,d,pIn);
    if(e.bleed>0&&!def.mech){e.bleed-=dt;e.hp-=3.2*dt;if(Math.random()<dt*4)parts.push({x:e.x+rand(-2,2),y:e.y-4,z:5,vx:rand(-8,8),vy:rand(-8,8),vz:10,life:.35,col:'#a83226',g:60});if(e.hp<=0){killEnemy(e);continue;}}
    e.zapT=Math.max(0,(e.zapT||0)-dt);e.fleeT=Math.max(0,(e.fleeT||0)-dt);e.chgT=Math.max(0,(e.chgT||0)-dt);e.chgWind=Math.max(0,(e.chgWind||0)-dt);e.chgCd=Math.max(0,(e.chgCd||0)-dt);e.dashT=Math.max(0,(e.dashT||0)-dt);
    let fear=null;
    if(!def.mech){for(const f of fires){const fd=Math.hypot(e.x-f.x,e.y-f.y);if(fd<(def.fearFire||def.fearLight?78:70)){fear=f;break;}}}
    // ---- Per-archetype AI ----
    if(def.prey){
      const spooked=(!pIn&&!dead&&(d<(P.crouch?26*gs.crouchDetect:98)||(P.noise>45&&d<135)))||e.fleeT>0;
      if(spooked){vx=-dx/d*def.spd;vy=-dy/d*def.spd;e.aggro=0;if(d<110)e.fleeT=Math.max(e.fleeT,2.2);}
      else{e.wt-=dt;if(e.wt<=0){e.wt=rand(2,5);const a=Math.random()*6.28,m=Math.random()<.45?0:def.spd*.28;e.wx=Math.cos(a)*m;e.wy=Math.sin(a)*m;}vx=e.wx;vy=e.wy;}
    }else if(e.burrowed){
      e.ph=((e.ph||0)+dt*.45)%1;
      const trig=!pIn&&!dead&&(d<(P.crouch?22*gs.crouchDetect:56)||(P.noise>90&&d<76));
      if(trig){e.burrowed=0;e.aggro=1;e.dashT=.55;e.faceA=Math.atan2(dy,dx);burst(e.x,e.y-2,'#9a8a74',12,65);sfxAt('escuttle',e.x,e.y);if(MUS.combatT<=0)stinger('ambush');}
    }else if(fear){
      const fx=e.x-fear.x,fy=e.y-fear.y,fd=Math.hypot(fx,fy)||1;vx=fx/fd*def.spd;vy=fy/fd*def.spd;e.aggro=0;
    }else if(def.fearFire&&pLight&&!e.prov&&d<58&&!pIn){
      vx=-dx/d*def.spd*.9;vy=-dy/d*def.spd*.9;e.aggro=0;
    }else if(def.fearLight&&!isNight()&&!storm){
      vx=-dx/d*def.spd*1.1;vy=-dy/d*def.spd*1.1;e.aggro=0;if(d>280)e.dead=1;
    }else if(def.fearLight&&(pLight||hlOn)&&d<pLightR+20&&!pIn&&!dead&&!e.flash){
      // Night Stalker circles menacingly around the rim of the player's light!
      const orbit=(e.v&1?1:-1),push=d<pLightR+4?-0.85:0.15;
      vx=(dx/d*push-dy/d*orbit*.85)*def.spd;vy=(dy/d*push+dx/d*orbit*.85)*def.spd;e.aggro=1;
    }else if(def.mech){
      const fa=e.faceA||0,coneDot=(dx/d)*Math.cos(fa)+(dy/d)*Math.sin(fa);
      const detR=P.crouch?84*gs.crouchDetect:84;
      const spotted=!pIn&&!dead&&((d<detR&&coneDot>.76)||(P.noise>85&&d<115)||(d<34*gs.crouchDetect));
      if(spotted||e.aggro){if(!e.aggro){sfxAt('ui',e.x,e.y);}e.aggro=1;
        if(d>42){vx=dx/d*def.spd;vy=dy/d*def.spd;}else if(d<28){vx=-dx/d*def.spd*.5;vy=-dy/d*def.spd*.5;}
        else{const st=(e.v&1?1:-1);vx=-dy/d*def.spd*.45*st;vy=dx/d*def.spd*.45*st;}
        if(d>240||pIn)e.aggro=0;
      }else{
        e.wt-=dt;if(e.wt<=0){e.wt=rand(2,4.5);const a=Math.random()*6.28,rad=rand(24,72);const tx=e.hx+Math.cos(a)*rad,ty=e.hy+Math.sin(a)*rad;const dd=Math.hypot(tx-e.x,ty-e.y)||1;e.wx=(tx-e.x)/dd*def.spd*.42;e.wy=(ty-e.y)/dd*def.spd*.42;}
        vx=e.wx;vy=e.wy;
      }
    }else if(def.ranged&&!passive&&(d<agg||e.aggro)&&!pIn&&!dead){
      if(!e.aggro)stinger('ambush');e.aggro=1;
      if(d>106){vx=dx/d*def.spd;vy=dy/d*def.spd;}
      else if(d<46){vx=-dx/d*def.spd*.8;vy=-dy/d*def.spd*.8;}
      else{const st=(e.v&1?1:-1);vx=-dy/d*def.spd*.45*st;vy=dx/d*def.spd*.45*st;}
      if(e.cd<=0&&d<138&&d>26){
        e.cd=2.35;e.atk=.45;e.faceA=Math.atan2(dy,dx);sfxAt('escuttle',e.x,e.y);
        const tof=clamp(d/115,.35,.95);
        PROJ.push({k:'acid',x:e.x,y:e.y,z:8,vx:(dx+P.vx*tof*.35)/tof,vy:(dy+P.vy*tof*.35)/tof,vz:70*tof,dmg:def.dmg,life:tof+.35});
      }
    }else if(!passive&&(d<agg||e.aggro)&&!pIn&&!dead&&d>1){
      if(!e.aggro&&d<agg*1.6)stinger('ambush');e.aggro=1;
      if(def.armored&&e.chgWind>0){vx=0;vy=0;e.faceA=Math.atan2(dy,dx);if(e.chgWind-dt<=0){e.chgT=.65;e.chgDx=dx/d;e.chgDy=dy/d;sfxAt('escuttle',e.x,e.y);}}
      else if(def.armored&&e.chgT>0){vx=e.chgDx*def.spd*2.2;vy=e.chgDy*def.spd*2.2;if(Math.random()<.5)parts.push({x:e.x+rand(-3,3),y:e.y+rand(-2,2),z:1,vx:rand(-12,12),vy:rand(-12,12),vz:rand(8,18),life:.35,col:'#9a9284',g:60});}
      else{
        let spM=e.dashT>0?1.55:1;
        if(def.armored&&e.chgCd<=0&&d>38&&d<96){e.chgWind=.45;e.chgCd=4.5;burst(e.x,e.y-2,'#c8b48a',5,35);}
        if(e.t==='mongrel'&&d>24&&d<62){const flk=Math.sin(G.wt*3.2+e.v*2)*.42;vx=(dx/d-dy/d*flk)*def.spd*spM;vy=(dy/d+dx/d*flk)*def.spd*spM;}
        else{vx=dx/d*def.spd*spM;vy=dy/d*def.spd*spM;}
      }
    }else{e.aggro=0;e.wt-=dt;if(e.wt<=0){e.wt=rand(1.5,4);const a=Math.random()*6.28;const m=Math.random()<.35?0:def.spd*.4;e.wx=Math.cos(a)*m;e.wy=Math.sin(a)*m;}vx=e.wx;vy=e.wy;}
    const mvx=vx,mvy=vy;vx+=e.kx;vy+=e.ky;e.kx*=Math.pow(.002,dt);e.ky*=Math.pow(.002,dt);
    let ddx=vx*dt,ddy=vy*dt;
    if(!enemyNoGo(e.x,e.y)){// outside: never step into a building
      if(ddx&&enemyNoGo(e.x+ddx,e.y))ddx=0;
      if(ddy&&enemyNoGo(e.x+ddx,e.y+ddy))ddy=0;
      if(!ddx&&!ddy&&(vx||vy)){e.wx=-e.wx;e.wy=-e.wy;}}// wandering ones turn away from the wall
    if(SAFEB&&!inSafeBld(e.x,e.y)&&inSafeBld(e.x+ddx,e.y+ddy)){ddx=0;ddy=0;}
    const nx=e.x+ddx,ny=e.y+ddy;
    if(!ddx&&!ddy){}
    else if(def.mech){if(!solidAt(Math.floor(nx/16),Math.floor(ny/16))){e.x=nx;e.y=ny;}}
    else{const nt=tileW(Math.floor(nx/16),Math.floor(ny/16));if(nt===T.DEEP){e.wx=-e.wx;e.wy=-e.wy;vx=0;vy=0;}else moveEnt(e,ddx*(nt===T.SHALLOW?.75:1),ddy*(nt===T.SHALLOW?.75:1),def.r);}
    if(Math.abs(vx)>2||Math.abs(vy)>2){e.anim+=dt*10;const sx=vx-vy,sy=(vx+vy)/2;e.dir=(sy<0?2:0)+(sx<0?1:0);}
    {const sp=Math.hypot(mvx,mvy);
      if(e.t==='drone'){e.ph=((e.ph||0)+dt*2.8)%1;if(e.aggro){const ta=Math.atan2(dy,dx);let da=ta-(e.faceA||0);da=Math.atan2(Math.sin(da),Math.cos(da));e.faceA=(e.faceA||0)+clamp(da,-dt*6,dt*6);}else if(sp>2){const ta=Math.atan2(mvy,mvx);let da=ta-(e.faceA||0);da=Math.atan2(Math.sin(da),Math.cos(da));e.faceA=(e.faceA||0)+clamp(da,-dt*3.5,dt*3.5);}else{e.faceA=(e.faceA||0)+dt*.9;}}
      else if(sp>2&&!e.burrowed){const ta=Math.atan2(mvy,mvx);if(e.faceA===undefined)e.faceA=ta;let da=ta-e.faceA;da=Math.atan2(Math.sin(da),Math.cos(da));const turn=({rat:11,bug:11,hare:12,mongrel:10,stalker:10,stag:8,lurker:9,spitter:8,crawler:5,bloater:4})[e.t]||5;e.faceA+=Math.abs(da)<dt*turn?da:Math.sign(da)*dt*turn;
        const stride=({rat:10,bug:9,husk:15,glower:16,hare:12,stag:18,mongrel:14,lurker:11,spitter:10,bloater:16,crawler:12,stalker:15})[e.t]||12;
        e.ph=((e.ph||0)+sp*dt/(stride*(e.sz||1)))%1;}
      e.atk=Math.max(0,(e.atk||0)-dt);}
    e.cd-=dt;e.flash-=dt;
    // Security Drone electric arc zap
    if(def.mech&&e.aggro&&d<56&&e.cd<=0&&!dead&&!pIn){
      e.cd=1.55;e.atk=.45;e.zapT=.28;e.faceA=Math.atan2(dy,dx);sfxAt('hitShell',e.x,e.y);burst(P.x,P.y-8,'#88e8ff',8,55);
      hurtPlayer(Math.max(1,Math.round(def.dmg*DD.dmg*gs.shockMul)),e,'shock');
    }
    // Melee attack (skip prey, burrowed lurkers, and ranged/mech)
    else if(!def.prey&&!def.mech&&!e.burrowed&&d<(def.armored?16:13)&&e.cd<=0&&!dead&&!pIn&&!fear&&!passive){
      e.cd=e.t==='bloater'?1.45:e.t==='stalker'?.85:1.1;e.atk=.45;e.faceA=Math.atan2(dy,dx);
      sfxAt((e.t==='rat'||e.t==='mongrel')?'ebite':(e.t==='bug'||e.t==='spitter'||e.t==='lurker'||e.t==='crawler')?'escuttle':'eclaw',e.x,e.y);
      const hm=(def.armored||e.t==='glower'||e.t==='bloater')?gs.heavyMul:1;
      hurtPlayer(Math.max(1,Math.round(def.dmg*DD.dmg*hm)),e,'melee');}}
  enemies=enemies.filter(e=>!e.dead);}
function hurtPlayer(dmg,e,kind){if(P.inv>0||DEBUG.god)return;
  const gs=typeof gearStats==='function'?gearStats():{armorWearMul:1,noCripple:false,legCrippleMul:1,armCrippleMul:1,noInfect:false,infectMul:1,thorns:0,thornBleed:false,heavyMul:1};
  dmg=dmg*(1-armorDR()/100);
  const wear=3*(1-.1*(lvl('mend')-1))*gs.armorWearMul;
  const su=typeof equippedSuit==='function'?equippedSuit():null;
  if(su)su.c=Math.max(0,(su.c===undefined?100:su.c)-wear);
  else if((typeof wornTier==='function'?wornTier('armor'):G.upg.armor)>0)G.armorC=Math.max(0,G.armorC-wear);
  const bt=typeof equippedBoots==='function'?equippedBoots():null;
  if(bt)bt.c=Math.max(0,(bt.c===undefined?100:bt.c)-wear*.4);
  P.hp-=dmg;
  if(!gs.noCripple&&dmg>=8){
    if(Math.random()<.5){if(!P.leg&&Math.random()<.18*gs.legCrippleMul){P.leg=1;note('Your leg is crippled! Use a splint or med-kit.','#d8453a');}}
    else{if(!P.arm&&Math.random()<.18*gs.armCrippleMul){P.arm=1;note('Your arm is crippled! Attacks are weaker.','#d8453a');}}
  }
  if(!gs.noInfect&&e&&e.t!=='glower'&&e.t!=='drone'&&e.t!=='bloater'&&!P.infect&&Math.random()<.12*gs.infectMul){P.infect=1;note('The bite got infected. Find antibiotics.','#d8453a');}
  // Thorns / Chitin Spikes melee retaliation
  if(e&&kind==='melee'&&gs.thorns>0&&!e.dead){
    e.hp-=gs.thorns;e.flash=.12;
    if(gs.thornBleed&&!(e.def&&e.def.mech))e.bleed=Math.max(e.bleed||0,3);
    floatText(e.x,e.y-16,'SPIKE -'+gs.thorns,'#d4725a');
    if(e.hp<=0)killEnemy(e);
  }
  P.inv=.5;hurtFlash=.35;shake=4;sfx('hurt');rumble(.7,.4,160);burst(P.x,P.y-8,'#c0392b',6);if(typeof addDecal==='function')addDecal('blood',P.x+rand(-2,2),P.y+rand(-2,2),{col:'#6a1816',r:2.4,life:38});P.busy=null;
  if(e){const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;const kbPush=(e.def&&e.def.armored)?6*gs.heavyMul:6;moveEnt(P,dx/d*kbPush,dy/d*kbPush,4);}
  if(P.hp<=0)die();}
function die(){if(dead)return;stinger('death');const items=G.inv.filter(Boolean).map(s=>Object.assign({},s,{eq:0,lit:0}));G.inv=blankArr(packSize());
  G.ground=G.ground.filter(b=>!b.lost);if(items.length){dropBag(P.x,P.y,items,true);G.lost={x:P.x,y:P.y};}
  dead={t:0,where:locationName(),cause:P.rad>=100?'Radiation poisoning':P.food<=0||P.water<=0?'Starvation and thirst':P.fat<=0?'Exhaustion':P.infect?'Infection':P.poison>0?'Sickness and wounds':'Mauled in the wastes'};sfx('hurt');rumble(1,1,500);}
function respawn(){dead=null;P.leg=0;P.arm=0;P.infect=0;P.swim=0;P.wade=0;P.waterDrop=0;P.waterClimb=0;P.dripT=0;P.z=0;P.jumpT=0;P.jumpCd=0;P.jumpSprint=false;P.fat=Math.max(P.fat,60);const h=hour();const s=((h<6?6-h:30-h)/24)*DAY_LEN;G.wt+=s;if(h>=6)G.day++;G.time=6/24;
  if(G.F.bed){P.x=88;P.y=-24;}else{P.x=0;P.y=-8;}P.food=Math.max(P.food,40);P.water=Math.max(P.water,40);P.rad=Math.max(0,P.rad-50);P.poison=0;P.hp=hpCap()*.6;
  enemies=[];sleepFade=1.6;note(G.lost?'Your pack lies where you fell. Find it on the map.':'You came to in your shelter.','#d8453a');save();}
