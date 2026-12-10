// ================= v10.98 EXPANSION SYSTEMS =================
// Weapon Mods, Radio Tower Relays, Radio Signal Drops, Field Notes & Treasure Maps, Hand-Pulled Salvage Cart.

// ---------- 1. WEAPON MODS ----------
const WMODS={
  barbed:{n:'Barbed Wrap',tag:'BLEED',col:'#d4725a',s:1,c:{scrap:3,tape:2},d:'Spiked wire wrap. Inflicts bleed damage over time on hit.'},
  weighted:{n:'Weighted Head',tag:'HEAVY',col:'#d8b468',s:2,c:{scrap:5,gear:1,tape:2},d:'Bolted steel counterweight. +15% damage and +35% knockback.'},
  grip:{n:'Reinforced Grip',tag:'TOUGH',col:'#8eb87a',s:1,c:{hide:2,cloth:2,tape:2},d:'Wrapped hide & tape handle. Weapon wears 40% slower.'},
  glow:{n:'Glow-Oil Coat',tag:'GLOW',col:'#9cc476',s:2,c:{glowberry:4,chem:2,cloth:1},d:'Bioluminescent oil. Soft light when equipped & +20% damage vs irradiated foes.'}
};
const WMOD_KEYS=Object.keys(WMODS);
function modNow(slot,modKey,st,here){
  const m=WMODS[modKey];if(!m||!slot||!ITEMS[slot.id]||!ITEMS[slot.id].wpn)return false;
  if(slot.mod===modKey){note('Already fitted with '+m.n+'.','#8a7a64');sfx('deny');return false;}
  if((m.s||1)>st){note('Needs a '+STATION[m.s]+'.','#d8453a');sfx('deny');return false;}
  if(!canAfford(m.c,here)){sfx('deny');return false;}
  pay(m.c,here);slot.mod=modKey;sfx('craft');gainXP('mend',1.5);G.stats.crafted++;
  burst(P.x,P.y-10,m.col,12,50);note('Fitted '+m.n+' to '+ITEMS[slot.id].n+'!','#e8c547');return true;
}

// ---------- 2. RADIO TOWER RELAY REPAIR & SIGNAL DROPS ----------
function ensureExpState(){
  if(!G)return;
  if(!G.repairedTowers)G.repairedTowers={};
  if(!G.signals)G.signals=[];
  if(!G.stashes)G.stashes=[];
  if(!G.journal)G.journal=[];
  if(!G.cpMined)G.cpMined={};
  if(G.sigT===undefined)G.sigT=G.wt+HOUR*4;
}
function revealAreaOnMap(tx,ty,R){
  const cx=Math.floor(tx/4),cy=Math.floor(ty/4);
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){
    if(x*x+y*y>R*R+1)continue;
    const k=(cx+x)+','+(cy+y);
    if(!EXP.has(k)){EXP.add(k);EXPC.set(k,cellColor(k));paintCell(cx+x,cy+y,true);}
  }
}
function useRelay(o){
  ensureExpState();
  if(G.repairedTowers[o.key]){
    note('Relay active. Scanning frequencies...','#68c8c0');sfx('ui');
    if(G.signals.length<2&&G.wt>=(G.sigT||0)-HOUR*3){spawnSignal(true);}
    else note('No new distress signals right now.','#9a8a74');
    return;
  }
  const cost={gear:2,elec:2};
  if(!canAfford(cost,true)){note('Broken relay. Needs 2 Gears and 2 Electronics in pack.','#d8453a');sfx('deny');return;}
  pay(cost,true);G.repairedTowers[o.key]=1;sfx('discover');stinger('found');gainXP('scav',2);gainXP('mend',1);
  burst(o.x*16+8,o.y*16-4,'#68d8d0',18,65);
  // reveal up to 5 nearest undiscovered POIs or towns within 220 tiles
  const cand=[];
  const pcx=Math.floor(o.x/PC),pcy=Math.floor(o.y/PC);
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const p=poiCell(pcx+dx,pcy+dy);if(!p||G.found[p.id])continue;
    const cx=Math.round(p.x0+p.w/2),cy=Math.round(p.y0+p.h/2),d=Math.hypot(cx-o.x,cy-o.y);
    if(d>16&&d<240)cand.push({id:p.id,x:cx,y:cy,n:p.name,type:p.type,d});
  }
  const ni=Math.round(o.x/NC),nj=Math.round(o.y/NC);
  for(let j=nj-1;j<=nj+1;j++)for(let i=ni-1;i<=ni+1;i++){
    const n=node(i,j);if(!n.town||G.found[n.town.id])continue;
    const d=Math.hypot(n.x-o.x,n.y-o.y);
    if(d<280)cand.push({id:n.town.id,x:Math.round(n.x),y:Math.round(n.y),n:n.town.name,type:'town',d});
  }
  cand.sort((a,b)=>a.d-b.d);
  let rev=0;
  for(const c of cand.slice(0,5)){G.found[c.id]={x:c.x,y:c.y,n:c.n,type:c.type};revealAreaOnMap(c.x,c.y,2);rev++;}
  banner={t:'Relay Restored',sub:rev?rev+' landmarks charted on map':'Signal boost online',life:3.4};
  note('Relay online! '+rev+' nearby locations marked on your map.','#68d8d0');
  spawnSignal(true);
}
function pickOpenSpot(cx,cy,minR,maxR){
  for(let k=0;k<28;k++){
    const a=Math.random()*6.283,d=rand(minR,maxR);
    const tx=Math.floor(cx+Math.cos(a)*d),ty=Math.floor(cy+Math.sin(a)*d);
    if(Math.hypot(tx,ty)<26||townAt(tx,ty))continue;
    const t=tileAt(tx,ty);if(SOLIDT[t]||t===T.TOXIC||t===T.SLUDGE)continue;
    return[tx,ty];
  }
  return[Math.floor(cx+minR),Math.floor(cy+10)];
}
const SIG_NAMES=['Emergency Supply Drop','Distress Flare Cache','Airdrop Crate','Relay Supply Beacon','Lost Convoy Drop'];
function genBonusLoot(high){
  const items=blankArr(8),add=(id,n)=>addTo(items,8,id,n);
  add(pick(['beans','jerky','cookmeat','stew']),irand(1,high?3:2));
  add(pick(['water','water','soda']),irand(1,high?3:2));
  add(pick(['medkit','bandage','antirad','antibiotics']),irand(1,2));
  add(pick(['scrap','gear','elec','chem','tape','filter']),irand(2,high?5:3));
  if(Math.random()<(high?.75:.45))add(pick(['gear','elec','filter','chem']),irand(1,2));
  if(Math.random()<(high?.45:.25))add(pick(['axe','machete','hatchet','pickaxe','lantern']),1);
  if(Math.random()<(high?.22:.12)){const un=RELICS.filter(r=>!G.relics[r]);if(un.length)add(pick(un),1);}
  if(high&&Math.random()<.16)addTo(items,8,pick(['flak_vest','flight_jacket','hazmat_suit','riot_pads']),1,{c:45+irand(0,45)});
  return items;
}
function spawnSignal(fromTower){
  ensureExpState();
  if(G.signals.length>=2)return;
  const[ptx,pty]=playerTile();
  const[tx,ty]=pickOpenSpot(ptx,pty,55,115);
  const id='sig_'+Math.floor(G.wt)+'_'+irand(10,99);
  const name=pick(SIG_NAMES);
  G.signals.push({id,x:tx*16+8,y:ty*16+12,tx,ty,name,exp:G.wt+DAY_LEN*1.5,items:genBonusLoot(true)});
  G.sigT=G.wt+HOUR*(fromTower?10:14);
  revealAreaOnMap(tx,ty,1);
  note('Radio Signal: '+name+' marked on your map!','#68d8d0');
  sfx('discover');
}
function tickSignals(dt){
  if(!G)return;ensureExpState();
  for(let i=G.signals.length-1;i>=0;i--){
    if(G.wt>=G.signals[i].exp){G.signals.splice(i,1);note('A radio distress beacon went silent.','#8a7a64');}
  }
  const hasRadio=!!G.radio||Object.keys(G.repairedTowers).length>0;
  if(hasRadio&&G.wt>=(G.sigT||0)&&G.signals.length<2){
    if(Math.random()<.45)spawnSignal(false);else G.sigT=G.wt+HOUR*4;
  }
}
function openSignal(sig){
  sfx('openBox');stinger('loot');
  for(const s of sig.items)if(s&&ITEMS[s.id].relic)G.seen[s.id]=1;
  openMenu(new TransferMenu(sig.name,sig.items,8,{onClose:()=>{
    if(!sig.items.some(Boolean)){const i=G.signals.indexOf(sig);if(i>=0)G.signals.splice(i,1);note('Supply beacon cleared.','#8fb83e');}
  }}));
}

// ---------- 3. FIELD NOTES, SURVIVOR LOGS & TREASURE MAPS ----------
const FIELD_NOTES=[
  {id:'n1',t:'Flight 412 Black Box Slip',body:'Cargo manifest intact. Emergency rations and filters dumped east of the dunes before impact.',map:1},
  {id:'n2',t:'Substation Repair Slip',body:'Transformer bank 3 blew during the blackout. We buried our spare lockbox under a tarp past the ridge.',map:1},
  {id:'n3',t:'Relay Tech Log #19',body:'Two gears and two circuit boards will bring the old broadcast mast back online. It still pings the whole valley.'},
  {id:'n4',t:'Pump House Clipboard',body:'Settling basins dried up years ago, but the reserve chemical drums and filters held out.'},
  {id:'n5',t:'Convoy Driver Note',body:'Pile-up blocked the highway at dusk. Stashed my spare kit off-road before the husks closed in.',map:1},
  {id:'n6',t:'Checkpoint Duty Roster',body:'Watch out for the perimeter mines we left outside the sandbags. Never got orders to pull them.'},
  {id:'n7',t:'Substation Fuse Sheet',body:'Copper spools and relays are still good. Watch the dust storms—wrap a bandana or mask before heading out.'},
  {id:'n8',t:'Scavenger\'s Sketch Map',body:'X marks a buried footlocker. Left a clean canteen and tools there in case I had to run light.',map:1},
  {id:'n9',t:'Hiker\'s Damp Journal',body:'Rain soaked right through my coat. Couldn\'t get a spark going until I dried off indoors.'},
  {id:'n10',t:'Hunter\'s Tip',body:'Crouch low when approaching husks. If they don\'t spot you first, one solid strike puts them down twice as fast.'},
  {id:'n11',t:'Tinkerer\'s Bench Notes',body:'Barbed wire bleeds them out, glow-oil eats right through irradiated hide. Always mod your best blade.'},
  {id:'n12',t:'Militia Cache Coordinates',body:'Buried a surplus stash out in the scrub. Marked the bearing on the back of this page.',map:1},
  {id:'n13',t:'Water Runner\'s Note',body:'Built a two-wheel salvage cart at a machinist\'s bench. Hauled three towns\' worth of scrap home in one trip.'},
  {id:'n14',t:'Radio Operator\'s Memo',body:'Keep the shelter radio humming—every so often an old military drop beacon still wakes up and transmits.'},
  {id:'n15',t:'Buried Footlocker Clue',body:'Hid our last meds and spare parts under a canvas tarp out past the dry flats. Take them if you find them.',map:1},
  {id:'n16',t:'Old Park Ranger Entry',body:'Ten relics from the old world still turn up in ruins. Put them on a shelf—reminds you what you\'re fighting for.'},
  {id:'n17',t:'Starlight Motel Ledger',body:'Check rooms 1 through 4 along the breezeway. Left an emergency kit behind the ice machine before the road closed.'},
  {id:'n18',t:'Ridge Lookout Logbook',body:'Spotted smoke from a raider scrap fort past the dry creek. Our fire tower still holds clean water, axes, and ranger gear.'},
  {id:'n19',t:'FEMA Triage Manifest',body:'Decon arch lost power on day four. Sealed the remaining surgical packs inside both red-cross tents before evac.'},
  {id:'n20',t:'Freight Siding Waybill',body:'Boxcar DBX 418 derailed on the spur with alloy bars and crates intact. Tanker car behind it still holds industrial chemicals.'}
];
function maybeFindNote(o){
  ensureExpState();
  if(typeof maybeFindLinkedCode==='function'&&maybeFindLinkedCode(o))return;
  if(Math.random()>0.13)return;
  const unread=FIELD_NOTES.filter(n=>!G.journal.some(j=>j.id===n.id));
  if(!unread.length)return;
  const fn=pick(unread);
  const entry={id:fn.id,t:fn.t,body:fn.body,day:G.day};
  if(fn.map){
    const[tx,ty]=pickOpenSpot(o.x,o.y,38,95);
    const sid='st_'+fn.id;
    G.stashes.push({id:sid,x:tx*16+8,y:ty*16+12,tx,ty,name:'Hidden Stash ('+fn.t.split(' ')[0]+')',items:genBonusLoot(false)});
    revealAreaOnMap(tx,ty,1);
    entry.map=1;
    note('Found Treasure Map: '+fn.t+'! Stash marked on map.','#e8c547');
    sfx('discover');
  }else{
    note('Found Field Note: '+fn.t+' (Pause > Journal)','#cbbd9c');
  }
  G.journal.unshift(entry);
}
function openStash(st){
  sfx('openBox');stinger('loot');
  for(const s of st.items)if(s&&ITEMS[s.id].relic)G.seen[s.id]=1;
  openMenu(new TransferMenu(st.name,st.items,8,{onClose:()=>{
    if(!st.items.some(Boolean)){const i=G.stashes.indexOf(st);if(i>=0)G.stashes.splice(i,1);note('Hidden stash emptied.','#8fb83e');}
  }}));
}
class JournalMenu{constructor(){this.sel=0;}
  update(I){if(I.back){closeMenu();return;}const n=(G.journal&&G.journal.length)||0;if(!n)return;
    if(I.up){this.sel=(this.sel+n-1)%n;sfx('ui');}if(I.down){this.sel=(this.sel+1)%n;sfx('ui');}}
  draw(){ensureExpState();const list=G.journal;panel(14,14,W-28,H-42,'Field Notes & Logs ('+list.length+'/'+FIELD_NOTES.length+')');
    if(!list.length){txt('No field notes found yet. Search containers out in the wastes.',24,36,'#9a8a74');hintBar([['back','Close']]);return;}
    const lw=178;let y=30;const top=Math.max(0,this.sel-8);
    list.slice(top,top+11).forEach((n,j)=>{const i=top+j,sel=i===this.sel;uiRow(20,y,lw,14,sel,n.map?'#e8c547':null,i%2);hot(20,y,lw,14,pickZ(this,i));
      txt(n.t,26,y+4,sel?'#f4d978':'#e9dfc4');y+=15;});
    const cur=list[this.sel];const dx=206;panel(dx,28,W-dx-20,H-64,null,{alpha:.84});
    txt(cur.t,dx+8,36,'#e8c547',1.5);txt('Found Day '+cur.day+(cur.map?'  -  Treasure Map':''),dx+8,50,'#8a7a64');
    uiSeam(dx+8,59,W-dx-36);
    let yy=66;for(const ln of wrap(cur.body,42)){txt(ln,dx+8,yy,'#e9dfc4');yy+=10;}
    if(cur.map){yy+=8;txt('Stash coordinates marked on your World Map.',dx+8,yy,'#8fb83e');}
    hintBar([['move','Browse'],['back','Close']]);}
}

// ---------- 4. HAND-PULLED SALVAGE CART ----------
function placeCart(tx,ty){
  if(G.cart){note('You already have a Salvage Cart out in the world.','#d8453a');sfx('deny');return false;}
  G.cart={x:tx*16+8,y:ty*16+12,hitch:0,dir:0,inv:blankArr(12)};
  note('Salvage Cart deployed! E to hitch/unhitch, X to open cargo.','#e8c547');
  return true;
}
function hitchCart(){
  if(!G||!G.cart)return;
  G.cart.hitch=G.cart.hitch?0:1;
  sfx('ui');
  note(G.cart.hitch?'Hitched Salvage Cart.':'Unhitched Salvage Cart.',G.cart.hitch?'#e8c547':'#cbbd9c');
}
function openCart(){
  if(!G||!G.cart)return;
  if(!Array.isArray(G.cart.inv)||G.cart.inv.length<12)G.cart.inv=blankArr(12);
  sfx('openBox');
  openMenu(new TransferMenu('Salvage Cart',G.cart.inv,12));
}
function tickCart(dt){
  if(!G||!G.cart||!G.cart.hitch)return;
  const c=G.cart,dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy);
  if(d>96){c.hitch=0;note('Salvage Cart unhitched.','#cbbd9c');return;}
  if(d>17){
    const step=Math.min(d-16,130*dt),nx=dx/d*step,ny=dy/d*step;
    if(!blocked(c.x+nx,c.y,4))c.x+=nx;
    if(!blocked(c.x,c.y+ny,4))c.y+=ny;
    c.dir=(nx-ny)<0?1:0;
  }
}

// ---------- 5. CHECKPOINT PERIMETER MINES ----------
function maybeSpawnCheckpointMines(p){
  if(!p||p.type!=='checkpoint')return;
  ensureExpState();
  if(G.cpMined[p.id])return;
  G.cpMined[p.id]=1;
  // place 2 visible perimeter hazards along the checkpoint approach
  const spots=[[p.x0+Math.floor(p.w/2)-2,p.y0+p.h-2,'scrapmine'],[p.x0+Math.floor(p.w/2)+2,p.y0+p.h-2,'jawtrap']];
  for(const[tx,ty,k]of spots){
    if(!solidAt(tx,ty))G.traps.push({k,x:tx*16+8,y:ty*16+12,t:G.wt,next:G.wt+HOUR*2,hp:3,got:0,w:0,m:0,done:0,end:0,cd:0});
  }
}

// ---------- 6. RENDER WORLD ADDITIONS (CART, SIGNAL BEACONS, STASHES) ----------
function drawExpansionWorld(D,toS,lights,mark){
  if(!G)return;ensureExpState();
  // Salvage Cart
  if(G.cart){
    const c=G.cart,[sx,sy]=toS(c.x,c.y);
    if(sx>-40&&sx<W+40&&sy>-40&&sy<H+40){
      D.push({y:c.x+c.y,f:()=>{
        drawLandmark('cart',sx,sy,1,!!(c.dir&1),.95);
        if(c.hitch){const[px,py]=toS(P.x,P.y);ctx.strokeStyle='#6e4d2e';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(sx,sy-4);ctx.lineTo(px,py-4);ctx.stroke();}
        if(target&&target.cart===c)mark(sx,sy-20);
      }});
    }
  }
  // Radio Signal Supply Drops
  for(const sig of G.signals){
    const[sx,sy]=toS(sig.x,sig.y);if(sx<-40||sx>W+40||sy<-40||sy>H+40)continue;
    const on=Math.floor(performance.now()/420)%2===0;
    D.push({y:sig.x+sig.y,f:()=>{
      drawLandmark(on?'beacon_on':'beacon_off',sx,sy,1,false,.95);
      if(on){ctx.fillStyle='rgba(104,216,208,0.28)';ctx.beginPath();ctx.arc(sx-1,sy-22,6,0,7);ctx.fill();}
      if(target&&target.sig===sig)mark(sx,sy-26);
    }});
    lights.push({x:sig.x,y:sig.y,r:on?44:22,col:'rgba(104,216,208,0.28)'});
  }
  // Treasure Map Hidden Stashes
  for(const st of G.stashes){
    const[sx,sy]=toS(st.x,st.y);if(sx<-40||sx>W+40||sy<-40||sy>H+40)continue;
    D.push({y:st.x+st.y,f:()=>{
      drawLandmark('stash',sx,sy,1,false,.95);
      if(target&&target.stash===st)mark(sx,sy-18);
    }});
  }
}
