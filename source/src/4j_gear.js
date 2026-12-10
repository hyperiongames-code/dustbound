// ================= v10.104 CLOTHING, ARMOUR & GEAR EXPANSION =================
// Adds:
// - 4 new UPG slots: cloak (Outerwear), head (Headgear), gloves (Gloves/Bracers), belt (Belt/Harness)
// - 6 craftable specialized suits + 3 specialized boots + 5 rare POI-scavenged old-world outfits (equippable inventory items)
// - 6 Armour & Clothing Mods (AMODS) in the Workbench Mods tab
// - Centralized gearStats() aggregator + headlamp toggle + repair/mod helpers

// ---------- ARMOUR & CLOTHING MODS ----------
const AMODS={
  lead_foil:{n:'Lead-Foil Lining',tag:'RAD',col:'#9cc476',s:1,c:{scrap:4,tape:2},d:'Layered lead sheeting. +15% Radiation Resist.'},
  oilskin:{n:'Oilskin Coat',tag:'DRY',col:'#68b0d0',s:1,c:{plastic:4,chem:2,tape:1},d:'Waterproof polymer seal. -50% Wetness buildup in rain and storms.'},
  spikes:{n:'Chitin Spikes',tag:'THORN',col:'#d4725a',s:2,c:{chitin:5,tape:2},d:'Sharpened shell studs. Reflects 5 damage and bleed onto melee attackers.'},
  muffled:{n:'Muffled Seams',tag:'QUIET',col:'#a8a4b8',s:1,c:{cloth:5,hide:3,tape:2},d:'Padded cloth joints. -30% movement noise and -35% limb cripple risk.'},
  pockets:{n:'Cargo Pockets',tag:'PACK',col:'#d8b468',s:1,c:{cloth:6,hide:3,tape:2},d:'Reinforced stitched pouches. +2 Backpack slots.'},
  ceramic:{n:'Splint Plates',tag:'TOUGH',col:'#b8c0c8',s:2,c:{scrap:6,gear:2,tape:2},d:'Riveted scrap backing. +4% Damage Resist and armour wears 45% slower.'}
};
const AMOD_KEYS=Object.keys(AMODS);

// ---------- NEW ITEMS: SPECIALIZED SUITS, SPECIALIZED BOOTS & RARE OLD-WORLD OUTFITS ----------
const GEAR_ITEMS={
  // Craftable specialized suits (eqSlot:'suit')
  hazmat_suit:{n:'CBRN Hazmat Suit',s:1,tool:1,eqSlot:'suit',tier:'legendary',dr:14,rr:65,wetMul:0,acidMul:.25,rigStyle:'hazmat',d:'Sealed pre-war polymer suit. 14% DR, 65% Rad Resist, 100% rainproof, -75% acid/spore pool damage.'},
  stalker_coat:{n:'Ash-Skin Coat',s:1,tool:1,eqSlot:'suit',tier:'rare',dr:22,rr:10,noiseMul:.65,sneakAdd:.25,crouchMul:1.2,rigStyle:'stalker',d:'Cured mutant hide cloak-coat. 22% DR, -35% footstep noise, +25% sneak attack damage, faster crouch.'},
  lineman_suit:{n:'Grounding Lineman Suit',s:1,tool:1,eqSlot:'suit',tier:'rare',dr:24,rr:15,shockMul:.35,wetMul:.2,rigStyle:'lineman',d:'Rubberized substation suit. 24% DR, -65% Security Drone electric shock, 80% rainproof.'},
  carapace_rig:{n:'Ironback Carapace Rig',s:1,tool:1,eqSlot:'suit',tier:'legendary',dr:44,rr:18,noInfect:1,noCripple:1,thorns:4,spdMul:.9,noiseMul:1.25,rigStyle:'carapace',d:'Heavy quarry-beetle plates. 44% DR, immune to infection & cripples, reflects 4 melee damage. -10% speed.'},
  flak_vest:{n:'Militia Flak Vest',s:1,tool:1,eqSlot:'suit',tier:'rare',dr:32,rr:10,projMul:.5,blastMul:.5,rigStyle:'flak',d:'Ballistic vest. 32% DR, -50% acid projectile & mine blast damage. No speed penalty.'},
  scav_overalls:{n:'Scavenger\'s Overalls',s:1,tool:1,eqSlot:'suit',tier:'rare',dr:12,rr:5,extraSlots:4,drainMul:.85,rigStyle:'overalls',d:'Heavy canvas utility rig. 12% DR, +4 backpack slots, -15% hunger & fatigue drain.'},
  // Craftable specialized boots (eqSlot:'boots')
  marsh_waders:{n:'Marsh Waders',s:1,tool:1,eqSlot:'boots',tier:'rare',spd:1.12,noSludge:1,acidMul:.5,wetMul:.65,bootStyle:'waders',d:'High rubber waders. 1.12x speed, ignores Toxic Sludge slowdown, -50% acid pool damage, -35% wetness.'},
  silent_treads:{n:'Silent Moccasins',s:1,tool:1,eqSlot:'boots',tier:'rare',spd:1.18,noiseMul:.55,crouchMul:1.15,bootStyle:'silent',d:'Soft hide treads. 1.18x speed, -45% movement noise (sneak past Mongrels & Lurkers), +15% crouch speed.'},
  steel_boots:{n:'Steel-Toe Work Boots',s:1,tool:1,eqSlot:'boots',tier:'rare',spd:1.15,noLegCripple:1,blastMul:.6,bootStyle:'steel',d:'Reinforced work boots. 1.15x speed, immune to leg cripples, -40% trap & mine damage.'},
  // Rare scavenged Old-World outfits (non-craftable, repairable, POI-specific finds)
  firefighter_coat:{n:'Firefighter Turnout Coat',s:1,tool:1,eqSlot:'suit',rare:1,tier:'legendary',dr:34,rr:15,wetMul:.1,dryMul:3,fireBonus:20,spdMul:.95,rigStyle:'firefighter',d:'Old-world turnout gear. 34% DR, 90% rainproof, +20% fire start, dries 3x faster. -5% speed.'},
  ranger_jacket:{n:'Park Ranger Jacket',s:1,tool:1,eqSlot:'suit',rare:1,tier:'rare',dr:18,rr:10,forageBonus:.15,staMul:1.15,fatMul:.85,rigStyle:'ranger',d:'Old park service jacket. 18% DR, +15% foraging yield & stamina regen, -15% fatigue drain.'},
  bio_scrubs:{n:'Surgical Bio-Coat',s:1,tool:1,eqSlot:'suit',rare:1,tier:'rare',dr:10,rr:20,noInfect:1,healMul:1.3,rigStyle:'bioscrubs',d:'Sealed clinic lab coat. 10% DR, 20% Rad Resist, immune to bite infection, +30% medical healing.'},
  riot_pads:{n:'Police Riot Pads',s:1,tool:1,eqSlot:'suit',rare:1,tier:'legendary',dr:36,rr:10,heavyMul:.5,crippleMul:.4,rigStyle:'riot',d:'Tactical riot armour. 36% DR, -50% damage from Crawlers & heavy strikes, -60% limb cripple risk.'},
  flight_jacket:{n:'Pilot\'s Flight Jacket',s:1,tool:1,eqSlot:'suit',rare:1,tier:'rare',dr:22,rr:10,spdMul:1.08,fatMul:.75,rigStyle:'flight',d:'Shearling leather aviator jacket. 22% DR, +8% move speed, -25% travel fatigue drain.'}
};

// Register new gear items, categories, recipes and craft times
(function initGearData(){
  for(const k in GEAR_ITEMS){
    ITEMS[k]=GEAR_ITEMS[k];
    if(!ORDER.includes(k))ORDER.push(k);
  }
  // Add Clothing & Armour category to CATS right after Survival Gear
  if(!CATS.some(c=>c[0]==='armor')){
    const gi=CATS.findIndex(c=>c[0]==='gear');
    CATS.splice(gi>=0?gi+1:4,0,['armor','Clothing & Armour','#78a8c4']);
  }
  const newRecipes=[
    {o:'scav_overalls',n:1,c:{cloth:8,hide:4,scrap:3,tape:2},m:1,s:1},
    {o:'marsh_waders',n:1,c:{plastic:6,cloth:4,tape:3},m:1,s:1},
    {o:'silent_treads',n:1,c:{hide:6,cloth:6,tape:2},m:2,s:1},
    {o:'steel_boots',n:1,c:{scrap:6,hide:6,tape:2},m:2,s:2},
    {o:'lineman_suit',n:1,c:{plastic:8,hide:6,elec:3,tape:3},m:2,s:2},
    {o:'hazmat_suit',n:1,c:{plastic:8,kevlar:2,core:1,filter:3,chem:4,tape:4},m:3,s:2},
    {o:'stalker_coat',n:1,c:{hide:10,cloth:6,chitin:4,tape:3},m:3,s:2},
    {o:'flak_vest',n:1,c:{scrap:8,kevlar:2,cloth:6,tape:4},m:3,s:2},
    {o:'carapace_rig',n:1,c:{chitin:12,alloy:2,bplate:1,scrap:10,gear:4},m:4,s:3}
  ];
  for(const r of newRecipes){
    RECIPES.push(r);
    CAT_OF[r.o]='armor';
    CRAFT_MIN[r.o]=r.s>=3?120:r.s===2?75:45;
  }
  // Extend UPG with 4 new slots (cloak, head, gloves, belt)
  UPG.cloak={n:'Outerwear',u:'rain/stealth',t:[
    {n:'None',v:0,desc:'No outer layer'},
    {n:'Tarp Poncho',v:50,wetMul:.5,c:{plastic:5,tape:2},m:1,s:1,desc:'-50% wetness in rain & radstorms'},
    {n:'Waxed Duster',v:75,wetMul:.25,dryMul:2,c:{cloth:6,hide:5,chem:2,tape:2},m:2,s:2,desc:'-75% wetness, dries 2x faster'},
    {n:'Ash Ghillie Cape',v:60,wetMul:.4,crouchDetect:.65,c:{cloth:8,hide:6,dustroot:4,tape:3},m:3,s:2,desc:'-60% wetness, -35% crouch detection'}
  ]};
  UPG.head={n:'Headgear',u:'utility/DR',t:[
    {n:'None',v:0,desc:'Bare head'},
    {n:'Canvas Cap',v:15,wetMul:.85,c:{cloth:4,tape:1},m:1,s:1,desc:'-15% wetness in rain'},
    {n:'Miner\'s Hardhat',v:4,dr:4,headlamp:1,c:{plastic:5,scrap:4,elec:2,tape:2},m:2,s:2,desc:'+4% DR, hands-free headlamp (L to toggle)'},
    {n:'Scrap Riot Helmet',v:8,dr:8,crippleMul:.5,c:{scrap:10,plastic:5,hide:4,tape:3},m:3,s:3,desc:'+8% DR, -50% limb cripple trauma'},
    {n:'Insulated Hood',v:6,dr:6,rr:10,shockMul:.55,wetMul:.8,c:{plastic:8,kevlar:1,core:1,elec:3,chem:2},m:4,s:3,desc:'+6% DR, +10% Rad Resist, -45% drone shock'}
  ]};
  UPG.gloves={n:'Gloves',u:'work/combat',t:[
    {n:'Bare Hands',v:0,desc:'No hand protection'},
    {n:'Cloth Hand Wraps',v:10,workMul:.9,staAtkMul:.9,c:{cloth:4,tape:1},m:1,s:1,desc:'+10% forage/harvest speed, -10% swing stamina'},
    {n:'Hide Work Gloves',v:25,workMul:.75,armCrippleMul:.5,c:{hide:5,cloth:3,tape:2},m:2,s:1,desc:'+25% forage/harvest speed, -50% arm cripple'},
    {n:'Chitin Vambraces',v:50,workMul:.75,infectMul:.5,meleeAdd:.1,c:{chitin:6,hide:4,tape:2},m:3,s:2,desc:'-50% bite infection, +10% melee dmg, +25% work speed'},
    {n:'Welder\'s Gauntlets',v:60,workMul:.75,fireBonus:15,wearMul:.75,meleeAdd:.12,armCrippleMul:.4,c:{hide:6,scrap:8,chitin:4,tape:3},m:4,s:3,desc:'+15% fire start, -25% tool/wpn wear, +12% melee dmg'}
  ]};
  UPG.belt={n:'Belt',u:'utility',t:[
    {n:'None',v:0,desc:'No belt or harness'},
    {n:'Rope Sling',v:1,extraSlots:1,staAtkMul:.9,c:{cloth:4,hide:2},m:1,s:1,desc:'+1 pack slot, -10% swing stamina'},
    {n:'Scavenger Toolbelt',v:2,extraSlots:2,cartSpd:.93,workMul:.8,c:{hide:6,scrap:4,tape:3},m:2,s:2,desc:'+2 pack slots, faster cart towing & foraging'},
    {n:'Field Bandolier',v:3,extraSlots:3,cartSpd:.94,healMul:1.2,c:{hide:8,cloth:6,scrap:6,gear:2},m:3,s:2,desc:'+3 pack slots, +20% medical healing, fast cart tow'}
  ]};
  UPG.legs={n:'Trousers',u:'DR/cripple',t:[
    {n:'Cargo Trousers',v:0,desc:'Worn khaki cargo pants. Basic everyday wear.'},
    {n:'Patched Work Pants',v:3,dr:3,legCrippleMul:.85,c:{cloth:5,hide:2,tape:1},m:1,s:1,desc:'+3% DR, -15% leg cripple risk.'},
    {n:'Reinforced Cargo Pants',v:6,dr:6,extraSlots:1,wetMul:.88,legCrippleMul:.75,c:{cloth:6,hide:5,tape:2},m:2,s:1,desc:'+6% DR, +1 pack slot, -12% wetness, -25% leg cripple.'},
    {n:'Chitin Greaves',v:10,dr:10,rr:6,legCrippleMul:.55,acidMul:.85,c:{chitin:8,hide:6,tape:2},m:3,s:2,desc:'+10% DR, +6% Rad Resist, -45% leg cripple, -15% acid.'},
    {n:'Riot Armored Trousers',v:14,dr:14,rr:10,legCrippleMul:.35,blastMul:.8,wetMul:.8,c:{scrap:10,plastic:6,hide:6,gear:2},m:4,s:3,desc:'+14% DR, +10% Rad Resist, -65% leg cripple, -20% blast & wetness.'}
  ]};
})();

// ---------- STATE SAFETY & EQUIP HELPERS ----------
function ensureGearState(){
  if(!G)return;
  if(!G.upg)G.upg={};
  for(const k in UPG)if(G.upg[k]===undefined)G.upg[k]=0;
  if(!G.worn||typeof G.worn!=='object')G.worn={};
  if(G.armorC===undefined)G.armorC=100;
  if(G.headlampOn===undefined)G.headlampOn=1;
}
function wornTier(k){
  if(!G||!G.upg)return 0;
  const maxLv=G.upg[k]||0;
  if(G.worn&&G.worn[k]!==undefined&&G.worn[k]!==null)return clamp(G.worn[k]|0,0,maxLv);
  return maxLv;
}
function resizePackAfterGear(oldCap){
  const newCap=packSize();
  if(newCap>oldCap)normInv();
  else if(newCap<oldCap){
    const overflow=[];
    for(let i=newCap;i<G.inv.length;i++){
      if(G.inv[i]){
        const l=addSlot(G.inv,newCap,G.inv[i]);
        if(l)overflow.push(G.inv[i]);
        G.inv[i]=null;
      }
    }
    G.inv.length=newCap;
    if(overflow.length){
      if(typeof atHome==='function'&&atHome()){
        const rem=[];
        for(const s of overflow){if(addSlot(G.stash,stashSize(),s))rem.push(s);}
        if(rem.length){dropBag(P.x,P.y,rem,false,true);note('Moved overflow to stash & dropped '+rem.length+' item(s).','#e8c547');}
        else note('Moved '+overflow.length+' overflow item(s) to stash.','#8fc8ff');
      }else{
        dropBag(P.x,P.y,overflow,false,true);
        note('Dropped '+overflow.length+' overflow item(s) at your feet.','#e8c547');
      }
    }
  }
}
function setWornTier(k,lv){
  ensureGearState();
  const maxLv=G.upg[k]||0;
  const next=clamp(lv|0,0,maxLv);
  const oldCap=packSize();
  G.worn[k]=next;
  // If switching base armour or boots tier, unequip any overriding specialized suit/boots
  if(k==='armor'||k==='boots'){
    const slot=k==='armor'?'suit':'boots';
    for(const o of G.inv)if(o&&o.eq&&ITEMS[o.id]&&ITEMS[o.id].eqSlot===slot)o.eq=0;
  }
  resizePackAfterGear(oldCap);
  sfx('ui');
  const nm=UPG[k].t[next].n;
  note((next===0&&k!=='pack'&&k!=='armor'&&k!=='boots'&&k!=='legs')?'Removed '+UPG[k].n+'.':'Equipped '+nm+'.','#e9dfc4');
  return true;
}
function equipGearFromStash(stashIdx){
  ensureGearState();
  const st=G.stash&&G.stash[stashIdx];
  const it=st&&ITEMS[st.id];
  if(!it||!it.eqSlot)return false;
  const oldCap=packSize();
  // Try to swap with currently equipped item in that slot (or place in free inv slot)
  const cur=G.inv.findIndex(s=>s&&s.eq&&ITEMS[s.id]&&ITEMS[s.id].eqSlot===it.eqSlot);
  let dst=-1;
  if(cur>=0){
    G.inv[cur].eq=0;
    const prev=G.inv[cur];
    G.inv[cur]=st;
    G.stash[stashIdx]=prev;
    dst=cur;
  }else{
    for(let i=0;i<oldCap;i++)if(!G.inv[i]){dst=i;break;}
    if(dst<0){note('Backpack full! Free a slot to equip from stash.','#d8453a');sfx('deny');return false;}
    G.inv[dst]=st;
    G.stash[stashIdx]=null;
  }
  for(const o of G.inv)if(o&&ITEMS[o.id]&&ITEMS[o.id].eqSlot===it.eqSlot)o.eq=0;
  G.inv[dst].eq=1;
  resizePackAfterGear(oldCap);
  sfx('ui');
  note('Equipped '+it.n+' from stash.','#e8c547');
  return true;
}
function equippedSuit(){
  if(!G||!G.inv)return null;
  return G.inv.find(s=>s&&s.eq&&ITEMS[s.id]&&ITEMS[s.id].eqSlot==='suit')||null;
}
function equippedBoots(){
  if(!G||!G.inv)return null;
  return G.inv.find(s=>s&&s.eq&&ITEMS[s.id]&&ITEMS[s.id].eqSlot==='boots')||null;
}
function hasHeadlamp(){
  ensureGearState();
  return !!(G&&wornTier('head')===2);
}
function headlampLit(){
  return hasHeadlamp()&&!!G.headlampOn;
}
function activeArmorMod(){
  if(!G)return null;
  const su=equippedSuit();
  return su?(su.amod||null):(G.armorMod||null);
}
function armorCondPct(){
  const su=equippedSuit();
  if(su)return su.c===undefined?100:su.c;
  return G.armorC===undefined?100:G.armorC;
}
function activeArmorName(){
  const su=equippedSuit();
  if(su)return ITEMS[su.id].n;
  return UPG.armor.t[wornTier('armor')].n;
}
function activeBootsName(){
  const bt=equippedBoots();
  if(bt)return ITEMS[bt.id].n;
  return UPG.boots.t[wornTier('boots')].n;
}

// ---------- AGGREGATED GEAR STATS ----------
function gearStats(ov){
  ensureGearState();
  const hasOv=!!ov;
  const wt=k=>(hasOv&&ov[k]!==undefined)?ov[k]:wornTier(k);
  const su=(hasOv&&ov.suitSlot!==undefined)?ov.suitSlot:equippedSuit();
  const suIt=su?ITEMS[su.id]:null;
  const bt=(hasOv&&ov.bootSlot!==undefined)?ov.bootSlot:equippedBoots();
  const btIt=bt?ITEMS[bt.id]:null;
  const am=su?(su.amod||null):(G.armorMod||null);
  const cl=UPG.cloak.t[wt('cloak')]||{};
  const hd=UPG.head.t[wt('head')]||{};
  const gl=UPG.gloves.t[wt('gloves')]||{};
  const bl=UPG.belt.t[wt('belt')]||{};
  const lg=(UPG.legs&&UPG.legs.t[wt('legs')])||{};

  const cScale=c=>.4+.6*(c===undefined?100:c)/100;
  const armTier=wt('armor');
  const armBase=suIt?suIt.dr:UPG.armor.t[armTier].v;
  const armRRBase=suIt?(suIt.rr||0):(UPG.armor.t[armTier].rr||0);
  const armCond=su?(su.c===undefined?100:su.c):(G.armorC===undefined?100:G.armorC);
  const armSc=cScale(armCond);
  const btSc=bt?cScale(bt.c):1;

  let dr=armBase*armSc+(hd.dr||0)+(lg.dr||0)+(am==='ceramic'?4:0);
  let rr=(UPG.mask.t[wt('mask')].v||0)+armRRBase*armSc+(hd.rr||0)+(lg.rr||0)+(am==='lead_foil'?15:0);
  dr=Math.min(72,dr);
  rr=Math.min(92,rr);

  let bootSpd=btIt?(1+(btIt.spd-1)*btSc):(UPG.boots.t[wt('boots')].v||1);
  let spdMul=bootSpd*(suIt&&suIt.spdMul?suIt.spdMul:1);

  let wetMul=(cl.wetMul??1)*(hd.wetMul??1)*(lg.wetMul??1)*(suIt&&suIt.wetMul!==undefined?suIt.wetMul:1)*(btIt&&btIt.wetMul!==undefined?btIt.wetMul:1)*(am==='oilskin'?.5:1);
  let dryMul=(cl.dryMul||1)*(suIt&&suIt.dryMul?suIt.dryMul:1);
  let noiseMul=(suIt&&suIt.noiseMul?suIt.noiseMul:1)*(btIt&&btIt.noiseMul?btIt.noiseMul:1)*(am==='muffled'?.7:1);
  let crouchDetect=(cl.crouchDetect||1);
  let crouchMul=(suIt&&suIt.crouchMul?suIt.crouchMul:1)*(btIt&&btIt.crouchMul?btIt.crouchMul:1);
  let sneakAdd=(suIt&&suIt.sneakAdd?suIt.sneakAdd:0);
  let acidMul=(suIt&&suIt.acidMul!==undefined?suIt.acidMul:1)*(btIt&&btIt.acidMul!==undefined?btIt.acidMul:1)*(lg.acidMul??1);
  let shockMul=(suIt&&suIt.shockMul!==undefined?suIt.shockMul:1)*(hd.shockMul??1);
  let projMul=(suIt&&suIt.projMul!==undefined?suIt.projMul:1);
  let blastMul=(suIt&&suIt.blastMul!==undefined?suIt.blastMul:1)*(btIt&&btIt.blastMul!==undefined?btIt.blastMul:1)*(lg.blastMul??1);
  let heavyMul=(suIt&&suIt.heavyMul!==undefined?suIt.heavyMul:1);
  let crippleMul=(hd.crippleMul??1)*(suIt&&suIt.crippleMul!==undefined?suIt.crippleMul:1)*(am==='muffled'?.65:1);
  let armCrippleMul=(gl.armCrippleMul??1)*crippleMul;
  let legCrippleMul=(btIt&&btIt.noLegCripple?0:1)*(lg.legCrippleMul??1)*crippleMul;
  let noCripple=!!(suIt&&suIt.noCripple);
  let noInfect=!!(suIt&&suIt.noInfect);
  let infectMul=noInfect?0:(gl.infectMul??1);
  let noSludge=!!(btIt&&btIt.noSludge);
  let thorns=(suIt&&suIt.thorns?suIt.thorns:0)+(am==='spikes'?5:0);
  let thornBleed=am==='spikes';
  let workMul=(gl.workMul??1)*(bl.workMul??1);
  let meleeAdd=(gl.meleeAdd||0);
  let staAtkMul=(gl.staAtkMul??1)*(bl.staAtkMul??1);
  let wearMul=(gl.wearMul??1);
  let armorWearMul=(am==='ceramic'?.55:1);
  let fireBonus=(gl.fireBonus||0)+(suIt&&suIt.fireBonus?suIt.fireBonus:0);
  let healMul=(bl.healMul||1)*(suIt&&suIt.healMul?suIt.healMul:1);
  let extraSlots=(bl.extraSlots||0)+(lg.extraSlots||0)+(suIt&&suIt.extraSlots?suIt.extraSlots:0)+(am==='pockets'?2:0);
  let cartSpd=bl.cartSpd||.86;
  let forageBonus=(suIt&&suIt.forageBonus?suIt.forageBonus:0);
  let staMul=(suIt&&suIt.staMul?suIt.staMul:1);
  let drainMul=(suIt&&suIt.drainMul?suIt.drainMul:1);
  let fatMul=(suIt&&suIt.fatMul?suIt.fatMul:1)*drainMul;

  return{dr,rr,spdMul,wetMul,dryMul,noiseMul,crouchDetect,crouchMul,sneakAdd,acidMul,shockMul,projMul,blastMul,heavyMul,
    crippleMul,armCrippleMul,legCrippleMul,noCripple,noInfect,infectMul,noSludge,thorns,thornBleed,workMul,meleeAdd,
    staAtkMul,wearMul,armorWearMul,fireBonus,healMul,extraSlots,cartSpd,forageBonus,staMul,drainMul,fatMul,
    suitStyle:suIt?suIt.rigStyle:null,bootStyle:btIt?btIt.bootStyle:null,hasHeadlamp:wt('head')===2};
}

// ---------- EQUIP / UNEQUIP CLOTHING & BOOTS ----------
function toggleGearEquip(s){
  const it=s&&ITEMS[s.id];
  if(!it||!it.eqSlot)return false;
  const was=!!s.eq;
  const oldCap=packSize();
  for(const o of G.inv)if(o&&ITEMS[o.id]&&ITEMS[o.id].eqSlot===it.eqSlot)o.eq=0;
  s.eq=was?0:1;
  resizePackAfterGear(oldCap);
  sfx('ui');
  note(s.eq?'Equipped '+it.n+'.':'Unequipped '+it.n+'.','#e9dfc4');
  return true;
}

// ---------- APPLY ARMOUR MOD ----------
function modArmorNow(target,modKey,st,here){
  const m=AMODS[modKey];if(!m)return false;
  const isSuit=!!(target&&target.slot);
  const curMod=isSuit?target.slot.amod:G.armorMod;
  if(!isSuit&&!(G.upg.armor>0)){note('Craft Padded Jacket or equip an outfit first.','#d8453a');sfx('deny');return false;}
  if(curMod===modKey){note('Already fitted with '+m.n+'.','#8a7a64');sfx('deny');return false;}
  if((m.s||1)>st){note('Needs a '+STATION[m.s]+'.','#d8453a');sfx('deny');return false;}
  if(!canAfford(m.c,here)){sfx('deny');return false;}
  pay(m.c,here);
  if(isSuit)target.slot.amod=modKey;else G.armorMod=modKey;
  normInv();
  sfx('craft');gainXP('mend',1.5);G.stats.crafted++;
  burst(P.x,P.y-10,m.col,12,50);
  const nm=isSuit?ITEMS[target.slot.id].n:UPG.armor.t[G.upg.armor].n;
  note('Fitted '+m.n+' to '+nm+'!','#e8c547');
  return true;
}

// ---------- POI-SPECIFIC RARE OLD-WORLD CLOTHING LOOT ----------
function maybeAddRareClothing(o,items,r,tier){
  const p=typeof poiAt==='function'?poiAt(o.x,o.y):null;
  const b=typeof bldAt==='function'?bldAt(o.x,o.y):null;
  const pt=p?p.type:null,bk=b?b.kind:null;
  let pool=[];
  if(pt==='crash')pool=['flight_jacket','flight_jacket','flak_vest'];
  else if(pt==='substation'||pt==='railyard'||bk==='factory'||o.rich==='factory')pool=['lineman_suit','scav_overalls'];
  else if(pt==='waterplant'||pt==='greenhouse')pool=['hazmat_suit','marsh_waders'];
  else if(pt==='fieldhosp')pool=['bio_scrubs','hazmat_suit'];
  else if(bk==='firestation'||o.rich==='firestation')pool=['firefighter_coat','firefighter_coat','hazmat_suit'];
  else if(pt==='lookout'||bk==='ranger')pool=['ranger_jacket','ranger_jacket'];
  else if(pt==='raidercamp')pool=['flak_vest','riot_pads','scav_overalls'];
  else if(pt==='checkpoint'||bk==='police'||o.rich==='police')pool=['riot_pads','flak_vest'];
  else if(o.bunker||pt==='bunker'||bk==='bunker')pool=['hazmat_suit','riot_pads','flight_jacket','flak_vest'];
  else if(bk==='clinic'||o.rich==='hospital'||o.t==='medcab')pool=['bio_scrubs'];
  else if(pt==='camp'||pt==='farm'||pt==='trailerpark'||o.t==='tent'||o.t==='remains')pool=['ranger_jacket','scav_overalls'];
  else if(bk==='house'||bk==='store'||bk==='motel'||bk==='school'||bk==='church'||o.rich==='market'||o.t==='locker')pool=['firefighter_coat','scav_overalls'];
  if(!pool.length)return;
  const baseChance=(o.bunker||o.rich||pt==='crash'||pt==='substation'||pt==='checkpoint'||pt==='waterplant'||pt==='fieldhosp'||pt==='raidercamp'||pt==='lookout'||pt==='railyard')?0.12:0.045;
  const ch=baseChance*(DF().prem??1)*(1+tier*0.08);
  if(r()<ch){
    const id=pool[Math.floor(r()*pool.length)];
    addTo(items,8,id,1,{c:35+Math.floor(r()*55)});
  }
}
