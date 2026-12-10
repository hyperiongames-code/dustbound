// ================= SURVIVAL MENUS =================
function drawReq(x,y,c,maxW,hv,dry){hv=hv||haveHere;maxW=maxW||999;const x0=x+tw('Requires:')+5;if(!dry)txt('Requires:',x,y,'#8a7a64');let nx=x0,ln=1;for(const[k,v]of Object.entries(c)){const h=hv(k),ok=h>=v;const l=ITEMS[k].n+' '+h+'/'+v;const wd=12+tw(l);if(nx>x0&&nx+wd>x+maxW){nx=x0;y+=9;ln++;}if(!dry){ctx.drawImage(ICON[k],nx,y-3,10,10);txt(l,nx+12,y,ok?'#7fd43a':'#d8453a');}nx+=wd+8;}return ln;}
class SurvivalMenu{constructor(){this.tab=0;this.sel=0;this.accel=false;}
  restOpen(){closeMenu();openMenu(new SleepMenu(false));}
  starters(){const o=[];if(countIn(G.inv,'match')>0)o.push('match');if(G.inv.some(s=>s&&s.id==='flint'))o.push('flint');if(G.inv.some(s=>s&&s.id==='lens'))o.push('lens');return o;}
  rows(){if(this.tab===0){const st=this.starters();const r=st.map(s=>({k:'start',s}));if(haveHere('chem')>0||lvl('fire')>=5)r.push({k:'accel'});return r;}return catRows(RECIPES,r=>({k:'craft',r}));}
  update(I){if(I.back||I.fire){closeMenu();return;}if(I.tabL||I.left){this.tab=(this.tab+2)%3;this.sel=0;sfx('ui');}if(I.tabR||I.right){this.tab=(this.tab+1)%3;this.sel=0;sfx('ui');}if(this.tab===1){closeMenu();openMenu(new BuildCatalog('craft'));return;}if(this.tab===2){if(I.confirm)this.restOpen();return;}
    const rs=this.rows();this.sel=clamp(this.sel,0,Math.max(0,rs.length-1));if(rs[this.sel]&&rs[this.sel].type==='h')this.sel=firstSel(rs);if(rs.length){if(I.up)this.sel=stepSel(rs,this.sel,-1),sfx('ui');if(I.down)this.sel=stepSel(rs,this.sel,1),sfx('ui');}
    const r=rs[this.sel];if(I.confirm&&r&&r.type!=='h'){if(r.k==='accel'){this.accel=!this.accel;sfx('ui');}else if(r.k==='start'){startFireAttempt(r.s,this.accel&&(haveHere('chem')>0||lvl('fire')>=5));if(P.busy)closeMenu();}else startCraft(r.r,nearStation(),true);}}
  draw(){const x=60,y=20,w=W-120,h=H-50;panel(x,y,w,h,null);let tx=x+6;['Start Fire','Craft','Rest'].forEach((t,i)=>{const tw_=tw(t)+12;hot(tx,y+4,tw_,11,{click:()=>{if(i===1){closeMenu();openMenu(new BuildCatalog('craft'));return;}if(this.tab!==i){this.tab=i;this.sel=0;sfx('ui');}}});uiTab(tx,y+4,tw_,11,i===this.tab);txt(t,tx+6,y+7,i===this.tab?'#e8c547':'#9a8a74');tx+=tw_+3;});
    uiSeam(x+6,y+15.5,w-12);
    txt('Fire Starting Lv '+lvl('fire'),x+w-90,y+7,'#ffb84a');
    if(this.tab===2){let yy=y+28;for(const l of['Sleep to restore your Sleep meter and condition.','Use your bed at home, or a bedroll anywhere.','Pass Time to wait for fires, cooking, crops or daylight.','','Sleep: '+Math.ceil(P.fat)+'%   Bedroll: '+(have('bedroll')?'yes':'no (craft at a workbench)')]){txt(l,x+8,yy,'#d8ccb0');yy+=9;}hintBar([['confirm','Open'],['tabR','Tab'],['back','Close']]);return;}
    const rs=this.rows();let yy=y+24;
    if(this.tab===0){const need=[['tinder',1],[haveHere('stick')>0?'stick':'wood',1]];txt('Needs:',x+8,yy,'#8a7a64');let nx=x+40;for(const[k,v]of need){const ok=haveHere(k)>=v;ctx.drawImage(ICON[k],nx,yy-3,10,10);txt(ITEMS[k].n+' '+haveHere(k),nx+12,yy,ok?'#e9dfc4':'#d8453a');nx+=tw(ITEMS[k].n)+40;}yy+=12;
      if(!rs.length){txt('No fire starter! Find matches, or craft Flint & Steel',x+8,yy+4,'#d8453a');txt('(stone + scrap) at your workbench.',x+8,yy+12,'#d8453a');yy+=26;}
      rs.forEach((r,i)=>{const s=i===this.sel;uiRow(x+6,yy,w-12,16,s,null,i%2);hot(x+6,yy,w-12,16,pickZ(this,i));
        if(r.k==='start'){ctx.drawImage(ICON[r.s],x+10,yy+3,10,10);const nm=r.s==='match'?'Matches x'+countIn(G.inv,'match'):ITEMS[r.s].n+' '+Math.floor(G.inv.find(o=>o&&o.id===r.s).c)+'%';txt(nm,x+24,yy+6,s?'#f4d978':'#e9dfc4');
          const ch=r.s==='lens'&&!lensWorks()?0:fireChance(r.s,this.accel);const c=r.s==='lens'&&!lensWorks()?'Needs daylight':ch+'% chance  '+fireTime(r.s).toFixed(1)+'s';txt(c,x+w-12-tw(c),yy+6,ch>=60?'#7fd43a':ch>=35?'#e8c547':'#d8453a');}
        else{ctx.drawImage(ICON.chem,x+10,yy+3,10,10);txt('Use accelerant: '+(this.accel?'YES':'NO'),x+24,yy+6,this.accel?'#ffb84a':'#8a7a64');txt(lvl('fire')>=5?'free at Lv 5':'+25%, uses 1 Chemicals',x+w-12-tw(lvl('fire')>=5?'free at Lv 5':'+25%, uses 1 Chemicals'),yy+6,'#8a7a64');}
        yy+=18;});
      yy+=6;for(const l of['Lit with sticks a fire lasts 30 min, with firewood 1h 30m. Add more fuel (up to 12h).','Burnt-out fires leave embers for an hour: add fuel to relight without a match.','Fires cook food, boil water, light torches and scare off creatures.','Failed attempts still use your starter.',stormNow()&&!indoorsAt(...playerTile())?'Radstorm outside: -20% chance. Try indoors.':''])if(l){for(const ln of wrap(l,86)){txt(ln,x+8,yy,'#9a8a70');yy+=7;}yy+=2;}}
    else{const st=nearStation(),rh=r=>r.type==='h'?14:24,avail=y+h-yy-20;let top=this.top||0;if(this.sel<top)top=this.sel;while(top<this.sel){let sum=0;for(let i=top;i<=this.sel;i++)sum+=rh(rs[i]);if(sum<=avail)break;top++;}if(top>0&&rs[top-1]&&rs[top-1].type==='h'&&this.sel<=top+1)top--;this.top=top;
      rs.slice(top).forEach((r,j)=>{const i=top+j;if(yy+rh(r)>y+h-18)return;if(r.type==='h'){uiCatHdr(x+6,yy+2,w-12,10,r.name,r.col);yy+=14;return;}
        const s=i===this.sel,c=r.r,locked=(c.s||0)>st,lowM=c.m&&lvl('mend')<c.m,dim=locked||lowM;uiRow(x+6,yy,w-12,22,s,null,i%2);hot(x+6,yy,w-12,22,pickZ(this,i));
        ctx.globalAlpha=dim?.45:1;ctx.drawImage(ICON[c.o],x+10,yy+2,10,10);txt((c.n>1?c.n+'x ':'')+ITEMS[c.o].n,x+24,yy+4,s?'#f4d978':'#e9dfc4');drawReq(x+24,yy+13,c.c);ctx.globalAlpha=1;
        const tag=locked?STATION[c.s].toUpperCase():lowM?'MENDING '+c.m:(CRAFT_MIN[c.o]||20)+' MIN';txt(tag,x+w-12-tw(tag),yy+4,locked?(c.s>=3?'#ffb84a':c.s>=2?'#8fc8ff':'#c8a060'):lowM?'#d8453a':'#7a6a58');
        if(!locked&&!lowM&&!canAfford(c.c,true))txt('MISSING',x+w-12-tw('MISSING'),yy+13,'#d8453a');yy+=24;});
      txt('Basic crafts work anywhere. Tools, medicine and gear need a workbench: stand at yours or one you built.',x+8,y+h-14,'#9a8a70');}
    const r=rs[this.sel];hintBar([['confirm',!r||r.type==='h'?'-':r.k==='accel'?'Toggle':r.k==='start'?'Start Fire':'Craft'],['tabR','Tab'],['back','Close']]);}}

class FireMenu{constructor(f){this.f=f;this.sel=0;}
  pots(){return this.f?this.f.pots:G.stovePots;}
  rows(){const r=[],f=this.f,on=!f||f.burn>0;const pots=this.pots();
    pots.forEach((p,i)=>{if(p)r.push({k:'pot',i,p});});
    if(f&&(f.burn>0||f.embers>0)){r.push({k:'fuel',id:'stick'});r.push({k:'fuel',id:'wood'});}
    if(on){for(const c of COOK)r.push({k:'cook',c});
      if(G.inv.some(s=>s&&ITEMS[s.id].light&&!s.lit&&(s.b>0||ITEMS[s.id].fuel)))r.push({k:'torch'});}
    return r;}
  update(I){if(I.back||I.interact&&false){closeMenu();return;}const rs=this.rows();if(!rs.length){if(I.confirm||I.back)closeMenu();return;}
    if(I.up)this.sel=(this.sel+rs.length-1)%rs.length,sfx('ui');if(I.down)this.sel=(this.sel+1)%rs.length,sfx('ui');this.sel=clamp(this.sel,0,rs.length-1);
    const r=rs[this.sel];if(I.confirm){if(r.k==='pot')potTake(this.pots(),r.i);else if(r.k==='cook')potStart(this.pots(),r.c);else if(r.k==='fuel')addFuel(this.f,r.id);else if(r.k==='torch'){const t=G.inv.find(s=>s&&ITEMS[s.id].light&&!s.lit&&(s.b>0||ITEMS[s.id].fuel));lightToggle(t);}}}
  draw(){const f=this.f,x=70,y=16,w=W-140,h=H-40;panel(x,y,w,h,f?(f.burn>0?'Campfire':f.embers>0?'Embers':'Ashes'):'Cook Stove');
    const info=f?(f.burn>0?'Burns for '+durStr(f.burn)+' (max 12h)':f.embers>0?'Embers for '+durStr(f.embers)+': add fuel to relight':'The fire is out'):'Always lit';txt(info,x+w-8-tw(info),y+3,f&&f.burn<HOUR*.25?'#d8453a':'#ffb84a');
    const rs=this.rows();let yy=y+16;const top=Math.max(0,this.sel-8);
    rs.slice(top,top+9).forEach((r,j)=>{const i=top+j,s=i===this.sel,rh=r.k==='cook'?22:15;uiRow(x+6,yy,w-12,rh,s,null,i%2);hot(x+6,yy,w-12,rh,pickZ(this,i));
      if(r.k==='pot'){const p=r.p,done=p.t>=p.need;ctx.drawImage(ICON[p.o],x+10,yy+2,10,10);txt((done?'Take ':'Cooking ')+(p.n>1?p.n+'x ':'')+ITEMS[p.o].n,x+24,yy+5,done?'#7fd43a':s?'#f4d978':'#e9dfc4');
        if(!done){bar(x+w-70,yy+6,56,3,p.t,p.need,'#c48628','#ffb84a','');}else txt('READY',x+w-12-tw('READY'),yy+5,'#7fd43a');}
      else if(r.k==='cook'){const c=r.c,ok=canAfford(c.c,true);ctx.drawImage(ICON[c.o],x+10,yy+2,10,10);txt((c.o==='water'?'Boil ':'Cook ')+(c.n>1?c.n+'x ':'')+ITEMS[c.o].n,x+24,yy+5,ok?(s?'#f4d978':'#e9dfc4'):'#6a5a48');
        drawReq(x+24,yy+14,c.c);const t=durStr(c.h*HOUR*cookMult());txt(t,x+w-12-tw(t),yy+5,'#8a7a64');yy+=7;}
      else if(r.k==='fuel'){const n=countIn(G.inv,r.id);ctx.drawImage(ICON[r.id],x+10,yy+2,10,10);txt((f&&f.burn<=0?'Relight with ':'Add ')+ITEMS[r.id].n+' (+'+(r.id==='wood'?'1h 30m':'15m')+')',x+24,yy+5,n?(s?'#f4d978':'#e9dfc4'):'#6a5a48');txt('have '+n,x+w-12-tw('have '+n),yy+5,'#8a7a64');}
      else{txt('Light torch / lantern from the fire',x+24,yy+5,'#ffb84a');ctx.drawImage(ICON.torch,x+10,yy+2,10,10);}
      yy+=16;});
    if(!rs.length)txt('Nothing left here.',x+10,yy+4,'#8a7a64');
    uiSeam(x+8,y+h-15,w-16);
    const pots=this.pots();txt('Pots: '+pots.filter(Boolean).length+'/'+pots.length+'   Cooking Lv '+lvl('cook')+' ('+Math.round((1-cookMult())*100)+'% faster)',x+8,y+h-12,'#9a8a70');
    hintBar([['confirm','Select'],['back','Close']]);}}

class DiffMenu{constructor(){this.sel=1;}
  update(I){if(I.back){closeMenu();return;}if(I.up)this.sel=(this.sel+3)%4,sfx('ui');if(I.down)this.sel=(this.sel+1)%4,sfx('ui');
    if(I.confirm){const k=DIFF_KEYS[this.sel];closeMenu();newGame(k);}}// v10.12: every new world gets its own save slot
  draw(){R(0,0,W,H,'rgba(6,4,3,0.56)');const x=40,y=24,w=W-80,h=H-52;panel(x,y,w,h,'Choose your experience');
    DIFF_KEYS.forEach((k,i)=>{const D=DIFFS[k],s=i===this.sel,yy=y+18+i*20;hot(x+8,yy,130,17,pickZ(this,i,1));uiRow(x+8,yy,130,17,s,D.c,i%2);txt(D.n,x+16,yy+6,s?D.c:'#b8a888');for(let p=0;p<4;p++){R(x+99.5+p*7,yy+6.5,6,5,'#120d09');R(x+100+p*7,yy+7,5,4,p<=i?D.c:'#32261a');}});
    const D=DIFFS[DIFF_KEYS[this.sel]],dx=x+148;plate(dx-5,y+16,w-151,h-24,{alpha:.72});txt(D.n,dx,y+20,D.c,2,'#140e09');uiSeam(dx,y+34,w-162);let yy=y+38;for(const l of wrap(D.d,64)){txt(l,dx,yy,'#d8ccb0');yy+=8;}yy+=6;
    const pct=v=>Math.round(v*100)+'%';const rows=[['Empty containers',pct(D.empty)],['Loot quantity','x'+D.qty],['Creatures','x'+D.cap],['Creature damage','x'+D.dmg],['Hunger & thirst','x'+D.drain],['Radiation','x'+D.rad],['Radstorm nights',pct(D.storm)],['Starting matches',D.kit.find(k=>k[0]==='match')[1]]];
    if(D.passive)rows.push(['Rats & scuttlers','Passive']);
    for(const[a,b]of rows){txt(a,dx,yy,'#8a7a64');txt(b,dx+120,yy,'#e9dfc4');yy+=9;}
    {const n=slotList().filter(s=>s.diff===DIFF_KEYS[this.sel]).length;txt(n?n+' saved '+D.n+' world'+(n>1?'s':'')+' (kept, see Load World)':'Starts a new save. Your other worlds are kept.',dx,y+h-16,'#8a7a64');}
    hintBar([['confirm','Start'],['back','Back']]);}}

// ================= REST (sleep / pass time) =================
class SleepMenu{constructor(bed){this.bed=bed;this.canSleep=bed||have('bedroll')>0;this.mode=this.canSleep?0:1;this.h=this.canSleep?8:1;}
  update(I){if(I.back){closeMenu();return;}if(I.up||I.down||I.tabL||I.tabR){if(this.canSleep){this.mode=1-this.mode;sfx('ui');}}
    if(I.left)this.h=Math.max(1,this.h-1),sfx('ui');if(I.right)this.h=Math.min(12,this.h+1),sfx('ui');
    if(I.confirm){if(enemies.some(e=>e.aggro&&Math.hypot(e.x-P.x,e.y-P.y)<220)){note('You cannot rest with enemies nearby.','#d8453a');sfx('deny');return;}closeMenu();doRest(this.h,this.mode===0,this.bed);}}
  draw(){const x=130,y=60,w=220,h=130;R(0,0,W,H,'rgba(6,4,3,0.52)');panel(x,y,w,h,this.bed?'Bed':this.canSleep?'Bedroll':'Pass Time');
    ['Sleep','Pass Time'].forEach((t,i)=>{const dis=i===0&&!this.canSleep,s=i===this.mode;if(!dis)hot(x+8+i*104,y+16,100,14,{click:()=>{if(this.mode!==i){this.mode=i;sfx('ui');}}});uiTab(x+8+i*104,y+16,100,14,s);txtC(t,x+58+i*104,y+20.5,dis?'#5a4a38':s?'#f4d978':'#b8a888');});
    uiSeam(x+8,y+31,w-16);
    uiRow(x+32,y+37,w-64,20,false,null,0);
    txtC(this.h+(this.h>1?' hours':' hour'),x+w/2,y+42,'#e9dfc4',2);txt('<',x+40,y+44,'#cbbd9c',2);txt('>',x+w-50,y+44,'#cbbd9c',2);hot(x+30,y+38,24,18,{click:()=>{INJ.left=1;}});hot(x+w-60,y+38,24,18,{click:()=>{INJ.right=1;}});
    const[tx,ty]=playerTile();const inside=indoorsAt(tx,ty);let yy=y+66;
    const ln=[];if(this.mode===0){ln.push(['Restores sleep and condition (if fed and watered).','#b8a888']);if(!this.bed&&!inside)ln.push(['Sleeping outdoors is risky: creatures may find you.','#e8c547']);}else ln.push(['Wait for fires, cooking, crops or daylight.','#b8a888']);
    if(stormNow()&&!inside)ln.push(['Radstorm outside! You will absorb radiation.','#9cff3c']);if(!this.canSleep&&this.mode===1)ln.push(['Craft a bedroll (workbench) to sleep anywhere.','#8a7a64']);
    for(const[l,c]of ln){for(const s of wrap(l,52)){txt(s,x+10,yy,c);yy+=8;}}
    uiSeam(x+8,y+h-17,w-16);
    txt('Wake at '+(()=>{const hh=(hour()+this.h)%24;return String(Math.floor(hh)).padStart(2,'0')+':'+String(Math.floor((hh%1)*6)*10).padStart(2,'0');})(),x+10,y+h-14,'#a8987e');
    hintBar([['confirm',this.mode===0?'Sleep':'Wait'],['left','-1h'],['right','+1h'],['tabR','Sleep/Wait'],['back','Cancel']]);}}
KB.left='A';KB.right='D';PAD.left='LS';PAD.right='LS';
function doRest(hours,sleeping,bed){const[tx,ty]=playerTile();const inside=indoorsAt(tx,ty);let done=0,woke=null;
  for(let i=0;i<hours;i++){const st=stormNow();passTime(HOUR,sleeping?.35:.7);done++;
    if(sleeping){P.fat=Math.min(100,P.fat+(bed?13:10));if(P.food>0&&P.water>0&&!P.infect&&!(P.poison>0))P.hp=Math.min(hpCap(),P.hp+maxHP()*(bed?.08:.05));}
    else P.fat=Math.max(0,P.fat-2.5);
    if(P.poison>0)P.poison=Math.max(0,P.poison-HOUR);
    if(st&&!inside)P.rad=Math.min(100,P.rad+6*(1-radRes()/100)*DF().rad);
    if(P.food<=0)P.hp-=4;if(P.water<=0)P.hp-=6;if(P.infect)P.hp-=2;P.hp=Math.min(P.hp,hpCap());
    if(P.hp<=maxHP()*.15){woke='You wake up feeling terrible.';break;}
    if(!inside&&!bed&&danger(P.x,P.y)>1&&Math.random()<.07*DF().cap){woke='Something woke you!';const a=Math.random()*6.28,t=danger(P.x,P.y)>1.6?'husk':'rat',sx=P.x+Math.cos(a)*60,sy=P.y+Math.sin(a)*60;if(!enemyNoGo(sx,sy))enemies.push(mkEnemy(t,sx,sy,1,{cd:1,aggro:1}));break;}}
  if(sleeping&&!woke)enemies=enemies.filter(e=>e.aggro);
  sleepFade=1.4;note((sleeping?'Slept ':'Waited ')+done+(done>1?' hours.':' hour.')+(woke?' '+woke:''),woke?'#d8453a':'#e8c547');
  if(sleeping){gainXP('rad',0);if(bed){save();note('Game saved.','#8fc8ff');}}}

// ================= COOKING / FIRE OVERLAY =================
function drawCookOverlay(){const rows=[];const add=(pots)=>pots.forEach(p=>{if(p)rows.push(p);});
  if(G.F.stove)add(G.stovePots);
  const fs=G.fires.filter(f=>f.burn>0||f.embers>0||f.pots.some(Boolean)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,3);
  for(const f of fs)add(f.pots);
  if(!rows.length&&!fs.length)return;
  const w=110,x=W-w-4;let y=HUD_RY;const h=17+fs.length*10+rows.length*15.5+(fs.length&&rows.length?3:0);
  plate(x,y,w,h,{alpha:.82,title:'Fires & Cooking'});y+=15;
  for(const f of fs){const t=f.burn>0?'Fire: '+durStr(f.burn)+' left':f.embers>0?'Embers: '+durStr(f.embers):'Ashes';const c=f.burn>0?(f.burn<HOUR*.25?'#d8453a':'#ffb84a'):f.embers>0?'#e07b28':'#6a6660';
    R(x+5.5,y,3.2,5,c);R(x+6.5,y-1.2,1.4,1.6,'#ffe29a');txt(t,x+11,y,f.burn>0&&f.burn<HOUR*.25?'#d8453a':'#e9dfc4');y+=10;}
  if(fs.length&&rows.length){uiSeam(x+6,y-1.5,w-12);y+=2;}
  for(const p of rows){const done=p.t>=p.need;ctx.drawImage(ICON[p.o],x+4,y-2.5,10,10);txt(ITEMS[p.o].n.slice(0,12),x+16,y,'#d8ccb0');const tl=done?'READY':durStr(p.need-p.t);txt(tl,x+w-5-tw(tl),y,done?(Math.floor(performance.now()/400)%2?'#7fd43a':'#e8c547'):'#ffb84a');
    bar(x+16,y+7.5,w-22,2.2,p.t,p.need,done?'#5c9e32':'#c88424',done?'#8be248':'#ffb84a','');y+=15;}}

// ================= INTRO =================
class IntroMenu{constructor(){this.t=0;}
  update(I,dt){this.t+=dt||.016;if(this.t>.4&&(I.confirm||I.back||I.interact))closeMenu();}
  draw(){R(0,0,W,H,'rgba(8,6,4,0.78)');const x=58,y=14,w=W-116,h=H-28;panel(x,y,w,h,null);
    txtC('THE WASTES',W/2,y+10,'#e07b28',3,'#3a1608');txtC(DF().n+' world',W/2,y+30,DF().c);uiSeam(x+24,y+39,w-48,true);
    const L=[
      ['There is no goal. There is no ending. Only surviving one more day.','#e9dfc4'],
      ['',''],
      ['SURVIVE & ADAPT: Manage hunger, thirst, fatigue, radiation & limb injuries.','#b8a888'],
      ['SCAVENGE & EXPLORE: Loot towns, rivers & landmarks. Shelter from night radstorms.','#9cff3c'],
      ['BASE BUILDING [B]: Construct walls, roofs, workbenches, purifiers, planters & traps.','#e8c547'],
      ['CRAFT & GEAR UP [K]: Cook over fires, equip 9 clothing slots & mod weapons/armour.','#b8a888'],
      ['BREACH & HUNT: Cut, pry, blast or unlock vaults; purge Hive Nests & Apex beasts.','#68c4ec'],
      ['MOVE & GROW: Crouch [C], jump [Space], swim rivers & level 8 survival skills.','#b8a888']
    ];
    let yy=y+45;for(const[l,c]of L){if(!l){yy+=3;continue;}for(const s of wrap(l,82)){txtC(s,W/2,yy,c);yy+=9;}}
    if(this.t>.4){const lbl='Begin';const bw=(lastDev==='pad'?8:tw(KB.confirm)+5)+tw(lbl)+16;const bx=W/2-bw/2;hot(bx,y+h-21,bw,15,{click:()=>{INJ.confirm=1;}});uiRow(bx,y+h-21,bw,15,true);drawBtn(bx+6,y+h-17,'confirm');txt(lbl,bx+bw-tw(lbl)-6,y+h-16,'#f4d978');}}}
