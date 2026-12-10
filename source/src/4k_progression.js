// ================= v10.134 PROGRESSION: GATED ZONES, HAZARD CHAMBERS & APEX NESTS =================
// Feature 1: Breachable Obstacles (Welded Doors, Chained Gates, Rubble Blockades),
//            Electronic Blast Doors & Security Lockers (Keycards + Procedurally Linked 4-Digit Passcodes),
//            and Lethal Hazard Pockets (Irradiated Core Rooms & Toxic Spore Chambers).
// Feature 2: Infested Landmarks/Towns, 3 Apex Boss Variants (Spore Matriarch, Ironback Juggernaut,
//            Alpha Stalker), and Permanent Nest Core Clearing with Trophy Relics & Top-Tier Gear.

(function initProgressionData(){
  // 1. Register breach tools, keycards, Apex trophies (also Relics!) & top-tier Apex crafted gear
  const NEW_ITEMS={
    crowbar:{n:'Heavy Crowbar',s:1,tool:1,wpn:14,wear:.85,tier:'rare',d:'Forged pry bar. Breaks Chained Security Gates and jammed locks. Solid backup weapon.'},
    blowtorch:{n:'Acetylene Blowtorch',s:1,tool:1,fuel:1,burn:100,tier:'rare',d:'High-heat cutter. Slices through Welded Steel Doors (35% fuel per cut). Refuel with Chemicals.'},
    scrapcharge:{n:'Scrap Charge',s:5,tier:'rare',d:'Improvised explosive satchel. Blasts Collapsed Rubble Blockades. Very loud.'},
    keycard_ind:{n:'Industrial Keycard',s:5,tier:'rare',d:'Magnetic stripe card. Unlocks Substation, Foundry and Railyard electronic blast doors.'},
    keycard_med:{n:'Medical Keycard',s:5,tier:'rare',d:'Hospital staff access badge. Unlocks Hospital, Clinic and Field Triage security vaults.'},
    keycard_mil:{n:'Military Access Card',s:5,tier:'legendary',d:'Encrypted defence pass. Unlocks Military Checkpoint, Bunker and Radio Tower blast doors.'},
    trophy_matriarch:{n:'Matriarch Spore Gland',s:5,relic:1,tier:'legendary',d:'Apex Trophy. Bioluminescent organ from a Spore Matriarch. Display on Relic Shelf (+4 HP) or craft Panacea.'},
    trophy_juggernaut:{n:'Juggernaut Carapace Core',s:5,relic:1,tier:'legendary',d:'Apex Trophy. Dense metallic chitin from an Ironback Juggernaut. Display on Relic Shelf or forge Cleaver.'},
    trophy_alpha:{n:'Alpha Stalker Fang',s:5,relic:1,tier:'legendary',d:'Apex Trophy. Razor-sharp obsidian fang from an Alpha Stalker. Display on Relic Shelf or forge Shadowfang.'},
    apex_cleaver:{n:'Juggernaut Cleaver',s:1,tool:1,wpn:38,wear:.55,tier:'legendary',d:'Armor-piercing heavy cleaver forged from Juggernaut chitin. Shatters armoured hides.'},
    apex_blade:{n:'Shadowfang Blade',s:1,tool:1,wpn:30,wear:.5,tier:'legendary',d:'Whisper-light obsidian fang blade. +50% sneak strike lethality and minimal wear.'},
    apex_serum:{n:'Mutagenic Panacea',s:5,hp:100,rad:-60,food:30,water:30,cure:1,cureInf:1,limbs:1,tier:'legendary',d:'Refined from Matriarch glands. Full heal, flushes 60 radiation, cures infection & limbs.'}
  };
  for(const k in NEW_ITEMS){
    ITEMS[k]=NEW_ITEMS[k];
    if(!ORDER.includes(k))ORDER.push(k);
  }
  for(const tid of['trophy_matriarch','trophy_juggernaut','trophy_alpha']){
    if(typeof RELICS!=='undefined'&&!RELICS.includes(tid))RELICS.push(tid);
  }

  // Recipes for breach tools & Apex masterwork gear
  const NEW_RECIPES=[
    {o:'crowbar',n:1,c:{scrap:8,alloy:1,tape:2},m:1,s:1},
    {o:'blowtorch',n:1,c:{scrap:6,gear:2,chem:3,tape:2},m:2,s:2},
    {o:'scrapcharge',n:1,c:{scrap:5,chem:3,tape:2,elec:1},m:2,s:1},
    {o:'apex_cleaver',n:1,c:{trophy_juggernaut:1,alloy:3,core:1,scrap:10},m:3,s:3},
    {o:'apex_blade',n:1,c:{trophy_alpha:1,alloy:2,chitin:6,tape:3},m:3,s:3},
    {o:'apex_serum',n:2,c:{trophy_matriarch:1,elixir:1,chem:2},m:2,s:2}
  ];
  for(const r of NEW_RECIPES){
    RECIPES.push(r);
    CAT_OF[r.o]=r.o==='apex_serum'?'med':(r.o==='apex_cleaver'||r.o==='apex_blade')?'weapon':'tools';
    if(typeof CRAFT_MIN!=='undefined')CRAFT_MIN[r.o]=r.s>=3?120:r.s===2?60:35;
  }

  // Add keycards & breach tools to appropriate container loot pools
  if(typeof LOOT!=='undefined'){
    LOOT.toolbox.push(['crowbar',.32,1,1],['blowtorch',.18,1,1]);
    LOOT.locker.push(['crowbar',.22,1,1],['keycard_ind',.16,1,1]);
    LOOT.medcab.push(['keycard_med',.24,1,1]);
    LOOT.lm_police.push(['keycard_mil',.55,1,1],['crowbar',.65,1,1],['scrapcharge',.4,1,1]);
    LOOT.lm_hospital.push(['keycard_med',.75,1,1]);
    LOOT.lm_factory.push(['keycard_ind',.75,1,1],['blowtorch',.6,1,1],['crowbar',.6,1,1]);
    LOOT.lm_firestation.push(['crowbar',.75,1,1],['blowtorch',.45,1,1]);
    LOOT.freight.push(['keycard_ind',.45,1,1],['crowbar',.45,1,1],['scrapcharge',.35,1,1]);
  }

  // Register 3 Apex Creature Variants built on existing 3D SDF rigs
  EN.matriarch={n:'Spore Matriarch',hp:260,dmg:24,spd:27,agg:175,r:8,min:0,explode:1,apex:1,baseRig:'bloater',trophy:'trophy_matriarch',auraCol:'#9cff3c'};
  EN.juggernaut={n:'Ironback Juggernaut',hp:320,dmg:28,spd:31,agg:170,r:9,min:0,armored:1,apex:1,baseRig:'crawler',trophy:'trophy_juggernaut',auraCol:'#ff9a38'};
  EN.alpha_stalker={n:'Alpha Stalker',hp:240,dmg:26,spd:55,agg:185,r:6.5,min:0,apex:1,baseRig:'stalker',trophy:'trophy_alpha',auraCol:'#c878ff'};
  CARC.matriarch={n:'Spore Matriarch',t:3.5,act:'Harvest'};
  CARC.juggernaut={n:'Ironback Juggernaut',t:4.0,act:'Harvest'};
  CARC.alpha_stalker={n:'Alpha Stalker',t:3.5,act:'Harvest'};

  // Procedural 128px icons for all 12 new progression items
  const drawCard=(g,bg,stripe,acc)=>{
    g.translate(64,64);if(typeof ishadow==='function')ishadow(g,36,28);
    g.fillStyle='#14110e';g.beginPath();g.roundRect(-42,-28,84,56,8);g.fill();
    g.fillStyle=bg;g.beginPath();g.roundRect(-38,-24,76,48,6);g.fill();
    g.fillStyle=stripe;g.fillRect(-38,-14,76,12);
    g.fillStyle='#d8c468';g.fillRect(-28,4,16,12);
    g.fillStyle=acc;g.fillRect(-4,6,30,4);g.fillRect(-4,13,22,3);
  };
  lazyIcon('crowbar',g=>{g.translate(64,64);g.rotate(-.72);if(typeof ishadow==='function')ishadow(g,38,48);
    g.strokeStyle='#14110e';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(-42,0);g.lineTo(30,0);g.quadraticCurveTo(46,0,46,-16);g.stroke();
    g.strokeStyle='#a8382c';g.lineWidth=8;g.stroke();
    g.strokeStyle='#c8ccd0';g.lineWidth=7;g.beginPath();g.moveTo(26,0);g.quadraticCurveTo(44,0,44,-16);g.stroke();
    g.beginPath();g.moveTo(-44,0);g.lineTo(-30,0);g.stroke();});
  lazyIcon('blowtorch',g=>{g.translate(64,68);if(typeof ishadow==='function')ishadow(g,34,42);
    g.fillStyle='#14110e';g.beginPath();g.roundRect(-22,-18,34,54,8);g.fill();
    g.fillStyle='#4a6e82';g.beginPath();g.roundRect(-18,-14,26,46,6);g.fill();
    g.strokeStyle='#14110e';g.lineWidth=10;g.beginPath();g.moveTo(-5,-14);g.lineTo(-5,-32);g.lineTo(26,-32);g.stroke();
    g.strokeStyle='#c89a42';g.lineWidth=5;g.stroke();
    g.fillStyle='#ff9a2e';g.beginPath();g.moveTo(28,-32);g.lineTo(48,-38);g.lineTo(44,-26);g.closePath();g.fill();
    g.fillStyle='#fff0a8';g.beginPath();g.arc(33,-32,4,0,7);g.fill();});
  lazyIcon('scrapcharge',g=>{g.translate(64,66);if(typeof ishadow==='function')ishadow(g,36,40);
    g.fillStyle='#14110e';g.beginPath();g.roundRect(-30,-22,60,46,8);g.fill();
    g.fillStyle='#8a5836';g.beginPath();g.roundRect(-26,-18,52,38,6);g.fill();
    g.fillStyle='#b83828';g.fillRect(-26,-4,52,10);
    g.fillStyle='#3a3c40';g.fillRect(-10,-14,20,16);
    g.fillStyle='#ff4838';g.beginPath();g.arc(0,-6,4,0,7);g.fill();
    g.strokeStyle='#d4c498';g.lineWidth=4;g.beginPath();g.moveTo(0,-22);g.quadraticCurveTo(10,-38,24,-34);g.stroke();});
  lazyIcon('keycard_ind',g=>drawCard(g,'#c49a34','#28241e','#464034'));
  lazyIcon('keycard_med',g=>drawCard(g,'#d8dcd6','#b8362a','#4c7a74'));
  lazyIcon('keycard_mil',g=>drawCard(g,'#4e5a42','#1e221a','#d8b448'));
  lazyIcon('trophy_matriarch',g=>{g.translate(64,64);if(typeof ishadow==='function')ishadow(g,36,38);
    g.fillStyle='#14110e';g.beginPath();g.arc(0,0,34,0,7);g.fill();
    g.fillStyle='#5c8a2c';g.beginPath();g.arc(0,0,29,0,7);g.fill();
    g.fillStyle='#a8f048';g.beginPath();g.arc(-6,-6,17,0,7);g.fill();
    g.fillStyle='#e6ffa8';g.beginPath();g.arc(-10,-10,7,0,7);g.fill();});
  lazyIcon('trophy_juggernaut',g=>{g.translate(64,64);if(typeof ishadow==='function')ishadow(g,36,38);
    g.fillStyle='#14110e';g.beginPath();g.moveTo(0,-36);g.lineTo(32,-12);g.lineTo(24,30);g.lineTo(-24,30);g.lineTo(-32,-12);g.closePath();g.fill();
    g.fillStyle='#5c5650';g.beginPath();g.moveTo(0,-30);g.lineTo(26,-10);g.lineTo(19,25);g.lineTo(-19,25);g.lineTo(-26,-10);g.closePath();g.fill();
    g.strokeStyle='#ff9a38';g.lineWidth=4;g.beginPath();g.moveTo(0,-24);g.lineTo(0,20);g.moveTo(-18,-4);g.lineTo(18,-4);g.stroke();});
  lazyIcon('trophy_alpha',g=>{g.translate(64,64);if(typeof ishadow==='function')ishadow(g,32,40);
    g.fillStyle='#14110e';g.beginPath();g.moveTo(-14,-36);g.quadraticCurveTo(28,-10,20,38);g.quadraticCurveTo(-24,14,-14,-36);g.fill();
    g.fillStyle='#3c3648';g.beginPath();g.moveTo(-10,-30);g.quadraticCurveTo(22,-8,16,32);g.quadraticCurveTo(-18,10,-10,-30);g.fill();
    g.strokeStyle='#c888ff';g.lineWidth=3.5;g.beginPath();g.moveTo(-4,-20);g.quadraticCurveTo(10,0,11,22);g.stroke();});
  lazyIcon('apex_cleaver',g=>{g.translate(64,64);g.rotate(-.72);if(typeof ishadow==='function')ishadow(g,38,48);
    g.fillStyle='#14110e';g.fillRect(-46,-8,34,16);g.beginPath();g.moveTo(-14,-22);g.lineTo(44,-16);g.lineTo(40,22);g.lineTo(-14,16);g.closePath();g.fill();
    g.fillStyle='#6c5238';g.fillRect(-42,-5,28,10);
    g.fillStyle='#72767a';g.beginPath();g.moveTo(-10,-18);g.lineTo(39,-12);g.lineTo(36,16);g.lineTo(-10,12);g.closePath();g.fill();
    g.fillStyle='#ff9a38';g.fillRect(-4,-6,34,4);});
  lazyIcon('apex_blade',g=>{g.translate(64,64);g.rotate(-.72);if(typeof ishadow==='function')ishadow(g,36,48);
    g.fillStyle='#14110e';g.fillRect(-46,-7,26,14);g.beginPath();g.moveTo(-20,-12);g.lineTo(48,-2);g.lineTo(-20,12);g.closePath();g.fill();
    g.fillStyle='#5c4a38';g.fillRect(-42,-4,22,8);
    g.fillStyle='#4a4458';g.beginPath();g.moveTo(-18,-8);g.lineTo(40,-2);g.lineTo(-18,8);g.closePath();g.fill();
    g.strokeStyle='#d4a0ff';g.lineWidth=3;g.beginPath();g.moveTo(-14,0);g.lineTo(36,-2);g.stroke();});
  lazyIcon('apex_serum',g=>{g.translate(64,64);if(typeof ishadow==='function')ishadow(g,32,42);
    g.fillStyle='#14110e';g.beginPath();g.roundRect(-18,-30,36,64,12);g.fill();
    g.fillStyle='#5ea834';g.beginPath();g.roundRect(-14,-20,28,50,8);g.fill();
    g.fillStyle='#c4ff72';g.fillRect(-9,-12,8,34);
    g.fillStyle='#c8a040';g.fillRect(-10,-34,20,10);});
})();

// ---------- STATE SAFETY ----------
function ensureProgState(){
  if(!G)return;
  if(!G.breached)G.breached={};
  if(!G.codes)G.codes={};
  if(!G.clearedNests)G.clearedNests={};
  if(!G.killedApex)G.killedApex={};
}

// ---------- DETERMINISTIC PASSCODES & LOCK METADATA ----------
function passcodeFor(siteId){
  let h=SEED*37+911;
  const s=String(siteId||'vault');
  for(let i=0;i<s.length;i++)h=((h*31)^s.charCodeAt(i))>>>0;
  return String(1000+(h%9000));
}

function lockMetaFor(o){
  const p=poiAt(o.x,o.y),b=bldAt(o.x,o.y);
  const siteId=(p&&p.id)||(b&&b.id)||o.key;
  const siteName=(p&&p.name)||(b&&b.name)||'Security Vault';
  const kind=(p&&p.type)||(b&&b.kind)||'bunker';
  const code=passcodeFor(siteId);
  let card=null,mode='code';
  if(kind==='hospital'||kind==='clinic'||kind==='fieldhosp'){card='keycard_med';mode='card_or_code';}
  else if(kind==='substation'||kind==='railyard'||kind==='factory'||kind==='waterplant'){card='keycard_ind';mode='card_or_code';}
  else if(kind==='bunker'||kind==='checkpoint'||kind==='police'||kind==='tower'){card='keycard_mil';mode='card_or_code';}
  return{siteId,siteName,kind,code,card,mode};
}

function isObstacleBreached(o){
  return!!(G&&G.breached&&G.breached[o.key]);
}

function genVaultLoot(tx,ty,siteKind){
  const items=blankArr(8),r=mulberry(ihash(tx,ty,SEED+777));
  const pool=siteKind==='hospital'||siteKind==='fieldhosp'
    ?['traumakit','medkit','antibiotics','antirad','elixir','bio_scrubs','mre']
    :siteKind==='police'||siteKind==='checkpoint'||siteKind==='bunker'
    ?['bplate','core','mre','traumakit','maul','machete','riot_pads','flak_vest','scrapcharge']
    :['core','alloy','kevlar','bplate','blowtorch','crowbar','hazmat_suit','mre','lantern'];
  const n=3+Math.floor(r()*3);
  for(let i=0;i<n;i++){
    const id=pool[Math.floor(r()*pool.length)];
    if(!ITEMS[id])continue;
    const it=ITEMS[id];
    addTo(items,8,id,it.s===1?1:(1+Math.floor(r()*2)),it.s===1?{c:70+Math.floor(r()*30),b:it.burn||undefined}:undefined);
  }
  // Guarantee at least one Legendary item
  const legs=['core','bplate','mre','traumakit'];
  const lid=legs[Math.floor(r()*legs.length)];
  addTo(items,8,lid,1);
  return items;
}

function openVaultLocker(o){
  ensureProgState();
  const meta=lockMetaFor(o);
  let items=CONT.get(o.key);
  if(!items){items=genVaultLoot(o.x,o.y,meta.kind);CONT.set(o.key,items);G.stats.looted++;}
  sfx('openBox');stinger('loot');
  openMenu(new TransferMenu(meta.siteName+' Vault',items,8,{onClose:()=>{
    o.used=!items.some(Boolean);if(o.used)USED.add(o.key);
  }}));
}

// ---------- INTERACTION WITH BREACHABLE OBSTACLES & ELECTRONIC LOCKS ----------
function interactObstacle(o){
  ensureProgState();
  if(o.t==='nest_core'){interactNestCore(o);return;}
  if(o.t==='sec_locker'&&isObstacleBreached(o)){openVaultLocker(o);return;}
  if(isObstacleBreached(o))return;

  if(o.t==='door_chained'){
    const cb=G.inv.find(s=>s&&s.id==='crowbar');
    if(!cb){sfx('deny');note('Chained gate. Needs a Heavy Crowbar to pry open.','#e8c547');return;}
    cb.c=Math.max(1,(cb.c===undefined?100:cb.c)-12);
    G.breached[o.key]=1;o.used=true;USED.add(o.key);
    sfxAt('doorMetalOpen',o.x*16+8,o.y*16+8);
    burst(o.x*16+8,o.y*16+4,'#c8a060',12,65);
    P.noise=Math.max(P.noise||0,120);
    note('Pried open the Chained Security Gate!','#8fb83e');
    return;
  }
  if(o.t==='door_welded'){
    const bt=G.inv.find(s=>s&&s.id==='blowtorch');
    if(!bt){sfx('deny');note('Welded steel door. Needs an Acetylene Blowtorch to cut through.','#e8c547');return;}
    const fuel=bt.b===undefined?100:bt.b;
    if(fuel<35){
      if(have('chem')>0){takeFrom(G.inv,'chem',1);bt.b=100;note('Refueled Blowtorch with Chemicals.','#8fc8ff');}
      else{sfx('deny');note('Blowtorch fuel too low! Need Chemicals to refuel.','#d8453a');return;}
    }
    bt.b=Math.max(0,(bt.b===undefined?100:bt.b)-35);
    G.breached[o.key]=1;o.used=true;USED.add(o.key);
    sfxAt('chopS',o.x*16+8,o.y*16+8);
    burst(o.x*16+8,o.y*16+2,'#ffaa38',20,90);
    P.noise=Math.max(P.noise||0,145);
    note('Cut through the Welded Steel Door!','#ffb84a');
    return;
  }
  if(o.t==='rubble_block'){
    if(have('scrapcharge')<=0){sfx('deny');note('Collapsed rubble blockade. Craft a Scrap Charge to blast it clear.','#e8c547');return;}
    takeFrom(G.inv,'scrapcharge',1);
    G.breached[o.key]=1;o.used=true;USED.add(o.key);
    sfxAt('kill',o.x*16+8,o.y*16+8);
    shake=Math.max(shake,5.0);
    burst(o.x*16+8,o.y*16+4,'#ff9838',26,130);
    burst(o.x*16+8,o.y*16+4,'#9a8e7c',20,95);
    P.noise=Math.max(P.noise||0,260);
    // Loud blast alerts nearby creatures
    for(const e of enemies)if(Math.hypot(e.x-o.x*16,e.y-o.y*16)<260&&!(e.def&&e.def.prey))e.aggro=1;
    note('Blasted the Collapsed Rubble Blockade! The noise echoed far...','#ffb84a');
    return;
  }
  if(o.t==='door_blast'||o.t==='sec_locker'){
    const meta=lockMetaFor(o);
    // Check if an active Infested Nest Core is still locking this site
    const inf=infestedSiteAt(o.x,o.y);
    if(inf&&!G.clearedNests[inf.id]){
      sfx('deny');note('Bio-lock active! Destroy the Nest Core at '+inf.name+' first.','#9cff3c');return;
    }
    if(meta.card&&have(meta.card)>0){
      takeFrom(G.inv,meta.card,1);
      G.breached[o.key]=1;
      if(o.t==='door_blast'){o.used=true;USED.add(o.key);}
      sfxAt('discover',o.x*16+8,o.y*16+8);
      note('Unlocked with '+ITEMS[meta.card].n+'!','#68d8d0');
      if(o.t==='sec_locker')openVaultLocker(o);
      return;
    }
    openMenu(new KeypadMenu(o,meta));
  }
}

function interactLockedDoor(o,lt){
  ensureProgState();
  const lkey=typeof doorLockKey==='function'?doorLockKey(o):o.key;
  const openAll=()=>{
    G.breached[lkey]=1;
    const b=typeof doorBld==='function'?doorBld(o):null;
    if(b&&b.doorCells)for(const[dx,dy]of b.doorCells)G.doors[dx+','+dy]=1;
    else G.doors[o.key]=1;
  };
  if(lt==='chained'){
    const cb=G.inv.find(s=>s&&s.id==='crowbar');
    if(!cb){sfx('deny');note('Chained door. Needs a Heavy Crowbar to pry open.','#e8c547');return;}
    cb.c=Math.max(1,(cb.c===undefined?100:cb.c)-12);
    openAll();sfxAt('doorMetalOpen',o.x*16+8,o.y*16+8);
    burst(o.x*16+8,o.y*16+4,'#c8a060',12,65);
    P.noise=Math.max(P.noise||0,120);
    note('Pried open the Chained Security Door!','#8fb83e');
    return;
  }
  if(lt==='welded'){
    const bt=G.inv.find(s=>s&&s.id==='blowtorch');
    if(!bt){sfx('deny');note('Welded steel door. Needs an Acetylene Blowtorch to cut through.','#e8c547');return;}
    const fuel=bt.b===undefined?100:bt.b;
    if(fuel<35){
      if(have('chem')>0){takeFrom(G.inv,'chem',1);bt.b=100;note('Refueled Blowtorch with Chemicals.','#8fc8ff');}
      else{sfx('deny');note('Blowtorch fuel too low! Need Chemicals to refuel.','#d8453a');return;}
    }
    bt.b=Math.max(0,(bt.b===undefined?100:bt.b)-35);
    openAll();sfxAt('chopS',o.x*16+8,o.y*16+8);
    burst(o.x*16+8,o.y*16+2,'#ffaa38',20,90);
    P.noise=Math.max(P.noise||0,145);
    note('Cut through the Welded Steel Door!','#ffb84a');
    return;
  }
  if(lt==='blast'){
    const meta=lockMetaFor(o);
    const inf=infestedSiteAt(o.x,o.y);
    if(inf&&!G.clearedNests[inf.id]){
      sfx('deny');note('Bio-lock active! Destroy the Nest Core at '+inf.name+' first.','#9cff3c');return;
    }
    if(meta.card&&have(meta.card)>0){
      takeFrom(G.inv,meta.card,1);
      openAll();sfxAt('discover',o.x*16+8,o.y*16+8);
      note('Unlocked with '+ITEMS[meta.card].n+'!','#68d8d0');
      return;
    }
    openMenu(new KeypadMenu(o,meta,lkey,openAll));
  }
}

// ---------- 4-DIGIT ELECTRONIC KEYPAD MENU ----------
class KeypadMenu{
  constructor(o,meta,lkey,onUnlock){this.o=o;this.meta=meta;this.lkey=lkey||o.key;this.onUnlock=onUnlock||null;this.val='';this.sel=0;this.err='';}
  press(ch){
    if(ch==='CLR'){this.val='';this.err='';sfx('ui');return;}
    if(ch==='OK'){
      if(this.val===this.meta.code){
        ensureProgState();
        if(this.onUnlock)this.onUnlock();
        else{
          G.breached[this.lkey]=1;
          if(this.o.t==='door_blast'){this.o.used=true;USED.add(this.o.key);}
        }
        sfx('discover');
        note('Passcode accepted! '+this.meta.siteName+' unlocked.','#68d8d0');
        closeMenu();
        if(this.o.t==='sec_locker')openVaultLocker(this.o);
      }else{
        sfx('deny');this.err='ACCESS DENIED';this.val='';
      }
      return;
    }
    if(this.val.length<4){this.val+=ch;this.err='';sfx('ui');}
  }
  update(I){
    if(I.back){closeMenu();return;}
    const keys=['1','2','3','4','5','6','7','8','9','CLR','0','OK'];
    if(I.left){this.sel=(this.sel+11)%12;sfx('ui');}
    if(I.right){this.sel=(this.sel+1)%12;sfx('ui');}
    if(I.up){this.sel=(this.sel+9)%12;sfx('ui');}
    if(I.down){this.sel=(this.sel+3)%12;sfx('ui');}
    if(I.confirm)this.press(keys[this.sel]);
    // Direct logged-code shortcut via alt key
    const logged=G&&G.codes&&G.codes[this.meta.siteId];
    if(I.alt&&logged){this.val=logged;this.press('OK');}
  }
  draw(){
    R(0,0,W,H,'rgba(6,4,3,0.58)');
    const w=196,h=176,x=(W-w)/2,y=(H-h)/2;
    panel(x,y,w,h,'Electronic Security Terminal');
    txt(this.meta.siteName,x+10,y+18,'#68d8d0');
    if(this.meta.card)txt('Accepts: '+ITEMS[this.meta.card].n+' or 4-Digit Code',x+10,y+28,'#9a8a74');
    // LED display
    R(x+28,y+40,w-56,22,'#0c1210');
    const disp=this.val.padEnd(4,'-').split('').join(' ');
    txtC(this.err||disp,x+w/2,y+47,this.err?'#e84c3c':'#78f0d8',2);
    const logged=G&&G.codes&&G.codes[this.meta.siteId];
    if(logged){
      hot(x+18,y+65,w-36,12,{click:()=>{this.val=logged;this.press('OK');}});
      txtC('Logged Code: '+logged+' (Click / X to Enter)',x+w/2,y+68,'#e8c547');
    }
    const keys=['1','2','3','4','5','6','7','8','9','CLR','0','OK'];
    const gy0=y+82;
    keys.forEach((k,i)=>{
      const col=i%3,row=(i/3)|0,bx=x+36+col*42,by=gy0+row*20,s=i===this.sel;
      hot(bx,by,36,16,{click:()=>{this.sel=i;this.press(k);}});
      uiRow(bx,by,36,16,s,k==='OK'?'#68d8d0':k==='CLR'?'#d8453a':null,row%2);
      txtC(k,bx+18,by+5,s?'#f4d978':'#e9dfc4');
    });
    hintBar([['move','Pad'],['confirm','Press'],['back','Cancel']]);
  }
}

// ---------- PROCEDURALLY LINKED PASSCODE FIELD NOTES ----------
function maybeFindLinkedCode(o){
  ensureProgState();
  if(typeof ensureExpState==='function')ensureExpState();
  if(Math.random()>0.22)return false;
  // Scan nearby gated POIs within 260 tiles that don't have a logged code yet
  const pcx=Math.floor(o.x/PC),pcy=Math.floor(o.y/PC);
  const cands=[];
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const p=poiCell(pcx+dx,pcy+dy);
    if(!p||G.codes[p.id])continue;
    if(p.type==='bunker'||p.type==='checkpoint'||p.type==='substation'||p.type==='tower'||p.type==='railyard'||p.type==='fieldhosp'||p.type==='waterplant'){
      const dist=Math.hypot(p.x0+p.w/2-o.x,p.y0+p.h/2-o.y);
      if(dist>24&&dist<280)cands.push({id:p.id,name:p.name,x:p.x0+p.w/2,y:p.y0+p.h/2,dist});
    }
  }
  if(!cands.length)return false;
  cands.sort((a,b)=>a.dist-b.dist);
  const tgt=cands[0];
  const code=passcodeFor(tgt.id);
  G.codes[tgt.id]=code;
  const ang=Math.atan2(tgt.y-o.y,tgt.x-o.x);
  const dirs=['E','SE','S','SW','W','NW','N','NE'];
  const bearing=dirs[((Math.round(ang/(Math.PI/4))%8)+8)%8];
  const meters=Math.round(tgt.dist*2);
  const title='Access Code: '+tgt.name;
  const body='Security override memo recovered from local logs. Electronic blast door & vault passcode for '+tgt.name+' ('+meters+'m '+bearing+'): [ '+code+' ]. Marked location on map.';
  if(G.journal&&!G.journal.some(j=>j.id==='code_'+tgt.id)){
    G.journal.unshift({id:'code_'+tgt.id,t:title,body,day:G.day,map:1});
  }
  if(typeof revealAreaOnMap==='function')revealAreaOnMap(Math.floor(tgt.x),Math.floor(tgt.y),2);
  if(!G.found[tgt.id])G.found[tgt.id]={x:tgt.x,y:tgt.y,n:tgt.name,type:'bunker'};
  note('Found Passcode for '+tgt.name+': '+code+' (Logged in Journal)','#68d8d0');
  sfx('discover');
  return true;
}

// ---------- LETHAL HAZARD POCKETS (GEAR-CHECK ZONES) ----------
function hazardZoneAt(tx,ty){
  const p=poiAt(tx,ty);
  if(p){
    const lx=tx-p.x0,ly=ty-p.y0;
    const inInner=lx>=2&&lx<p.w-2&&ly>=2&&ly<p.h-2;
    if(!inInner)return null;
    if(p.type==='substation'||p.type==='bunker'||p.type==='crash'){
      if(p.b&&tx>=p.b.x0+1&&tx<p.b.x0+p.b.w-1&&ty>=p.b.y0+1&&ty<p.b.y0+p.b.h-1){
        return{kind:'rad_core',label:'EXTREME RADIATION CORE',radRate:11.5,hpRate:0};
      }
    }
    if(p.type==='waterplant'||(p.type==='fieldhosp'&&(p.bi===4||p.bi===6))){
      if(p.b&&tx>=p.b.x0+1&&tx<p.b.x0+p.b.w-1&&ty>=p.b.y0+1&&ty<p.b.y0+p.b.h-1){
        return{kind:'spore_chamber',label:'TOXIC SPORE CHAMBER',radRate:8.0,hpRate:4.2};
      }
    }
  }
  const inf=infestedSiteAt(tx,ty);
  if(inf&&!(G&&G.clearedNests&&G.clearedNests[inf.id])){
    if(Math.hypot(tx-inf.tx,ty-inf.ty)<4.5){
      return{kind:'spore_chamber',label:'INFESTED SPORE CHAMBER',radRate:7.5,hpRate:3.4};
    }
  }
  return null;
}

let CUR_HAZARD=null;
function tickHazardZone(dt,tx,ty,gs){
  CUR_HAZARD=hazardZoneAt(tx,ty);
  if(!CUR_HAZARD)return 0;
  // Spawn visual hazard warning particles
  if(Math.random()<dt*10){
    const col=CUR_HAZARD.kind==='rad_core'?'#9cff3c':'#78d848';
    parts.push({x:P.x+rand(-20,20),y:P.y+rand(-14,14),z:rand(2,14),vx:rand(-5,5),vy:rand(-5,5),vz:rand(4,12),life:.65,col,g:-6});
  }
  // Toxic spore HP burn: heavily mitigated by Hazmat Suit, Bio-Coat, Marsh Waders & Mask
  if(CUR_HAZARD.hpRate>0){
    const rr=radRes()/100;
    const maskT=typeof wornTier==='function'?wornTier('mask'):G.upg.mask;
    const prot=Math.min(0.95,rr*0.65+(maskT>=2?0.25:0)+(1-(gs.acidMul||1))*0.6);
    const dmg=CUR_HAZARD.hpRate*(1-prot)*dt;
    if(dmg>0.01){P.hp-=dmg;if(Math.random()<dt*2)hurtFlash=Math.max(hurtFlash,.12);}
  }
  return CUR_HAZARD.radRate;
}

// ---------- INFESTED LANDMARKS / TOWNS & APEX CREATURE HUNTS ----------
function isInfestedSite(id,tx,ty,kind){
  if(Math.hypot(tx,ty)<95)return null;
  const eligible=kind==='railyard'||kind==='waterplant'||kind==='substation'||kind==='fieldhosp'||kind==='factory'||kind==='hospital'||kind==='market';
  if(!eligible)return null;
  let h=SEED*13+409;
  const s=String(id);
  for(let i=0;i<s.length;i++)h=((h*31)^s.charCodeAt(i))>>>0;
  if((h%100)>=36)return null;
  const apexType=(kind==='hospital'||kind==='waterplant'||kind==='fieldhosp')?'matriarch'
    :(kind==='factory'||kind==='railyard'||kind==='substation')?'juggernaut':'alpha_stalker';
  return{id,apexType,kind};
}

function infestedSiteAt(tx,ty){
  const p=poiAt(tx,ty);
  if(p){
    const info=isInfestedSite(p.id,p.x0+p.w/2,p.y0+p.h/2,p.type);
    if(info)return Object.assign(info,{name:p.name,tx:Math.floor(p.x0+p.w/2),ty:Math.floor(p.y0+p.h/2)});
  }
  const t=townAt(tx,ty);
  if(t&&t.blds){
    for(const b of t.blds){
      if(!b.lm)continue;
      const info=isInfestedSite(b.id,b.x0+b.w/2,b.y0+b.h/2,b.kind);
      if(info&&Math.hypot(tx-(b.x0+b.w/2),ty-(b.y0+b.h/2))<16){
        return Object.assign(info,{name:b.name||t.name,tx:Math.floor(b.x0+b.w/2),ty:Math.floor(b.y0+b.h/2)});
      }
    }
  }
  return null;
}

function isSitePacified(tx,ty){
  if(!G||!G.clearedNests)return false;
  const inf=infestedSiteAt(tx,ty);
  return!!(inf&&G.clearedNests[inf.id]);
}

function maybeSpawnApexNearPlayer(ptx,pty){
  ensureProgState();
  const inf=infestedSiteAt(ptx,pty);
  if(!inf||G.clearedNests[inf.id]||G.killedApex[inf.id])return;
  if(enemies.some(e=>e.apexSite===inf.id&&!e.dead))return;
  const ax=inf.tx*16+8,ay=(inf.ty+3)*16+8;
  const e=mkEnemy(inf.apexType,ax,ay,1,{sz:inf.apexType==='juggernaut'?1.52:inf.apexType==='matriarch'?1.48:1.42,apexSite:inf.id,apexName:EN[inf.apexType].n,aggro:1});
  enemies.push(e);
  banner={t:EN[inf.apexType].n,sub:'Apex Guardian of '+inf.name,life:3.4};
  stinger('ambush');
}

function tickApexBehaviors(e,dt,dx,dy,d,pIn){
  if(!(e.def&&e.def.apex)||pIn||dead)return;
  e._apexCd=(e._apexCd||2.5)-dt;
  if(e._apexCd>0)return;
  if(e.t==='matriarch'&&d<155){
    e._apexCd=6.5;
    HAZ.push({k:'spore',x:e.x+dx*0.35,y:e.y+dy*0.35,r:24,life:8.0,maxLife:8.0,tick:0});
    burst(e.x,e.y-6,'#9cff3c',14,75);
    // Summon 1-2 Rad Rats / Scuttlers if minion count is low
    const minions=enemies.filter(m=>m._minion&&!m.dead).length;
    if(minions<3){
      const mt=Math.random()<.5?'rat':'bug';
      const mx=e.x+rand(-24,24),my=e.y+rand(-20,20);
      if(!enemyNoGo(mx,my))enemies.push(mkEnemy(mt,mx,my,.8,{aggro:1,_minion:1}));
    }
    floatText(e.x,e.y-24,'SPORE SURGE!','#9cff3c');
  }else if(e.t==='juggernaut'&&d>30&&d<130){
    e._apexCd=5.0;
    e.chgWind=.45;e.chgCd=4.0;
    burst(e.x,e.y-4,'#ff9a38',12,60);
    floatText(e.x,e.y-24,'JUGGERNAUT CHARGE!','#ff9a38');
  }else if(e.t==='alpha_stalker'&&d>24&&d<140){
    e._apexCd=4.2;
    e.dashT=.8;
    burst(e.x,e.y-6,'#c878ff',10,65);
    floatText(e.x,e.y-24,'SHADOW LUNGE!','#c878ff');
  }
}

function onApexKilled(e){
  ensureProgState();
  if(e.apexSite)G.killedApex[e.apexSite]=1;
  const trophy=e.def&&e.def.trophy;
  const drops=[];
  if(trophy&&ITEMS[trophy]){drops.push({id:trophy,n:1});G.seen[trophy]=1;}
  drops.push({id:'core',n:1},{id:'alloy',n:2});
  G.ground.push({x:e.x,y:e.y,items:drops,manual:1});
  shake=Math.max(shake,4.5);
  banner={t:(e.def?e.def.n:'Apex')+' Slain!',sub:'Destroy the Nest Core to pacify this zone',life:3.6};
  sfx('levelup');
  note('Dropped '+ITEMS[trophy].n+'! Display on Relic Shelf or craft at Scrap Forge.','#f2be42');
}

function interactNestCore(o){
  ensureProgState();
  const inf=infestedSiteAt(o.x,o.y);
  const sid=(inf&&inf.id)||o.key;
  if(G.clearedNests[sid]){note('This nest has already been purged.','#8fb83e');return;}
  if(inf&&!G.killedApex[inf.id]&&enemies.some(e=>e.apexSite===inf.id&&!e.dead)){
    sfx('deny');note('Defeat the '+EN[inf.apexType].n+' guarding the Nest Core first!','#d8453a');return;
  }
  G.clearedNests[sid]=1;
  G.breached[o.key]=1;o.used=true;USED.add(o.key);
  sfxAt('kill',o.x*16+8,o.y*16+8);
  shake=Math.max(shake,4.5);
  burst(o.x*16+8,o.y*16+4,'#9cff3c',30,110);
  // Drop a Legendary Vault Cache & permanently pacify this landmark
  G.ground.push({x:o.x*16+8,y:o.y*16+14,items:genVaultLoot(o.x,o.y,inf?inf.kind:'factory'),manual:1});
  banner={t:'Nest Purged!',sub:(inf?inf.name:'Landmark')+' permanently pacified',life:3.8};
  sfx('levelup');
  note((inf?inf.name:'Landmark')+' pacified! Hostile spawns reduced & sealed vaults unlocked.','#8fb83e');
}

// ---------- BOSS HEALTH BAR & HAZARD CHAMBER HUD ----------
function drawProgressionHUD(){
  if(state!=='play'||dead)return;
  // Active Apex Boss Health Bar at top-center
  const boss=enemies.find(e=>!e.dead&&e.def&&e.def.apex&&Math.hypot(e.x-P.x,e.y-P.y)<240);
  if(boss){
    const bw=170,bx=(W-bw)/2,by=6;
    plate(bx-6,by-2,bw+12,20,{alpha:.88});
    txtC(boss.def.n.toUpperCase(),W/2,by+1,boss.def.auraCol||'#f2be42');
    bar(bx,by+10,bw,5,Math.max(0,boss.hp),boss.mh,'#8a2018',boss.def.auraCol||'#e85038','');
  }
  // Lethal Hazard Chamber Warning Pill
  if(CUR_HAZARD){
    const pul=Math.floor(performance.now()/300)%2;
    const msg='! '+CUR_HAZARD.label+' — PROTECTIVE GEAR ADVISED !';
    const mw=tw(msg)+16,mx=(W-mw)/2,my=boss?30:8;
    plate(mx,my,mw,13,{alpha:.88});
    txtC(msg,W/2,my+3.5,pul?'#9cff3c':'#ffb84a');
  }
}
