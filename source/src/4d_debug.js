
// ================= v10.27 DEBUG / COMMAND MENU (F1) =================
// For testing: spawn items and creatures, change the time and weather, god mode, speed. Not shown in normal menus.
const DEBUG={god:0,speed:1,wx:null,creative:0};
const DBG_WX=[null,'clear','overcast','windy','rain','dust'];
class DbgMenu{constructor(title,rows){this.title=title;this.rows=rows;this.sel=0;this.top=0;}
  list(){return typeof this.rows==='function'?this.rows():this.rows;}
  update(I){const r=this.list(),n=r.length;if(I.back){closeMenu();return;}
    if(I.up){this.sel=(this.sel+n-1)%n;sfx('ui');}if(I.down){this.sel=(this.sel+1)%n;sfx('ui');}
    const row=r[this.sel];if(!row)return;
    if(I.left&&row[2])row[2](-1);else if(I.right&&row[2])row[2](1);
    if(I.confirm&&row[1])row[1]();}
  draw(){const r=this.list(),vis=Math.min(r.length,12),w=236,h=26+vis*12,x=(W-w)/2,y=(H-h)/2;
    if(this.sel<this.top)this.top=this.sel;if(this.sel>=this.top+vis)this.top=this.sel-vis+1;
    R(0,0,W,H,'rgba(6,4,3,0.52)');panel(x,y,w,h,this.title);
    for(let i=0;i<vis;i++){const k=this.top+i,row=r[k];if(!row)break;const yy=y+16+i*12,s=k===this.sel;
      hot(x+6,yy,w-12,11,{click:()=>{this.sel=k;if(row[1])row[1]();},hover:()=>{this.sel=k;}});uiRow(x+6,yy,w-12,11,s,null,i%2);
      txt(row[0],x+11,yy+3,s?'#f4d978':'#e9dfc4');}
    if(r.length>vis)txt((this.top+1)+'-'+(this.top+vis)+' / '+r.length,x+w-60,y+h-9,'#8a7a64');
    hintBar([['confirm','Select'],['move','Move / change'],['back','Back']]);}}
function dbgOpen(){if(!G||state!=='play'||dead)return;
  if(menus.length&&menus[menus.length-1] instanceof DbgMenu){while(menus.length&&menus[menus.length-1] instanceof DbgMenu)menus.pop();sfx('ui');return;}
  if(menus.length)return;openMenu(dbgMain());}
function dbgTeleportTo(tx,ty,label){
  let fx=Math.round(tx),fy=Math.round(ty);
  const ok=(x,y)=>{const t=tileW(x,y);return !SOLIDT[t]&&t!==T.TOXIC&&t!==T.SLUDGE&&!solidAt(x,y);};
  if(!ok(fx,fy)){
    outer:for(let r=1;r<=8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      if(Math.abs(dx)!==r&&Math.abs(dy)!==r)continue;
      if(ok(fx+dx,fy+dy)){fx+=dx;fy+=dy;break outer;}
    }
  }
  if(typeof FLR!=='undefined')FLR.on=0;
  P.x=fx*16+8;P.y=fy*16+12;P.vx=0;P.vy=0;P.busy=null;
  if(G.cart&&G.cart.hitch){G.cart.x=P.x;G.cart.y=P.y+12;}
  enemies.length=0;explore();
  while(menus.length&&menus[menus.length-1] instanceof DbgMenu)menus.pop();
  sfx('discover');note('Teleported to '+label+' ('+fx+', '+fy+')','#8fc8ff');
}
function dbgFindNearestPOI(type){
  const[ptx,pty]=playerTile(),pcx=Math.floor(ptx/PC),pcy=Math.floor(pty/PC);
  let best=null,bd=1e9;
  for(let r=0;r<=16;r++){
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      if(r>0&&Math.abs(dx)!==r&&Math.abs(dy)!==r)continue;
      const p=poiCell(pcx+dx,pcy+dy);
      if(!p||p.type!==type)continue;
      const cx=p.x0+Math.floor(p.w/2),cy=p.y0+p.h+1,d=Math.hypot(cx-ptx,cy-pty);
      if(d<bd){bd=d;best={x:cx,y:cy,n:p.name,d:Math.round(d)};}
    }
    if(best&&r>=3)break;
  }
  return best;
}
function dbgFindNearestTown(){
  const[ptx,pty]=playerTile(),ni=Math.round(ptx/NC),nj=Math.round(pty/NC);
  let best=null,bd=1e9;
  for(let j=nj-3;j<=nj+3;j++)for(let i=ni-3;i<=ni+3;i++){
    const n=node(i,j);if(!n.town)continue;
    const d=Math.hypot(n.x-ptx,n.y-pty);
    if(d<bd){bd=d;best={x:Math.round(n.x),y:Math.round(n.y),n:n.town.name,d:Math.round(d)};}
  }
  return best;
}
function dbgTeleport(){
  const[ptx,pty]=playerTile();
  const rows=[['Home Shelter  ('+Math.round(Math.hypot(ptx,pty))+'t)',()=>dbgTeleportTo(0,-1,'Home Shelter')]];
  // Active world events & cart
  if(G.cart)rows.push(['Salvage Cart  ('+Math.round(Math.hypot(G.cart.x/16-ptx,G.cart.y/16-pty))+'t)',()=>dbgTeleportTo(G.cart.x/16,G.cart.y/16,'Salvage Cart')]);
  if(G.signals)for(const s of G.signals)rows.push(['Signal: '+s.name+'  ('+Math.round(Math.hypot(s.tx-ptx,s.ty-pty))+'t)',()=>dbgTeleportTo(s.tx,s.ty,s.name)]);
  if(G.stashes)for(const s of G.stashes)rows.push(['Stash: '+s.name+'  ('+Math.round(Math.hypot(s.tx-ptx,s.ty-pty))+'t)',()=>dbgTeleportTo(s.tx,s.ty,s.name)]);
  // Nearest of every landmark type (new v10.133 bespoke POIs first)
  const LTYPES=[
    ['motel','Roadside Motel'],['church','Desert Chapel'],['trailerpark','Trailer Park'],
    ['greenhouse','Greenhouse'],['lookout','Fire Lookout'],['fieldhosp','FEMA Field Hospital'],
    ['raidercamp','Raider Outpost'],['railyard','Freight Railyard'],
    ['crash','Crashed Plane'],['tower','Radio Tower'],
    ['waterplant','Water Plant'],['pileup','Convoy Pile-Up'],['checkpoint','Checkpoint'],
    ['substation','Substation'],['bunker','Bunker'],['mine','Quarry Mine'],
    ['rig','Excavation Rig'],['yard','Scrapyard'],['farm','Farm'],
    ['gas','Gas Station'],['store','Store'],['camp','Camp']
  ];
  for(const[ty,lbl]of LTYPES){
    const p=dbgFindNearestPOI(ty);
    if(p)rows.push([lbl+': '+p.n+' ('+p.d+'t)',()=>dbgTeleportTo(p.x,p.y,p.n)]);
  }
  // Nearest towns of distinct archetypes
  const ni=Math.round(ptx/NC),nj=Math.round(pty/NC),byArch={};
  for(let j=nj-4;j<=nj+4;j++)for(let i=ni-4;i<=ni+4;i++){
    const n=node(i,j);if(!n.town)continue;
    const a=n.town.arch||'quarantine',d=Math.hypot(n.x-ptx,n.y-pty);
    if(!byArch[a]||d<byArch[a].d)byArch[a]={x:Math.round(n.x),y:Math.round(n.y),n:n.town.name,al:n.town.archLabel||a,d:Math.round(d)};
  }
  for(const a of Object.keys(byArch)){const tw=byArch[a];rows.push(['Town ('+tw.al+'): '+tw.n+' ('+tw.d+'t)',()=>dbgTeleportTo(tw.x,tw.y,tw.n)]);}
  // Discovered locations
  const found=Object.values(G.found||{}).sort((a,b)=>Math.hypot(a.x-ptx,a.y-pty)-Math.hypot(b.x-ptx,b.y-pty));
  for(const f of found)rows.push(['Found: '+f.n+' ('+Math.round(Math.hypot(f.x-ptx,f.y-pty))+'t)',()=>dbgTeleportTo(f.x,f.y,f.n)]);
  return new DbgMenu('Teleport to landmark',rows);
}
function dbgItems(){let amt=1;const AM=[1,5,10,25,50];
  const ids=Object.keys(ITEMS).sort((a,b)=>ITEMS[a].n.localeCompare(ITEMS[b].n));
  return new DbgMenu('Spawn item',()=>ids.map(id=>[ITEMS[id].n+'  x'+amt,()=>{const left=giveItem(id,amt);note(left?'Pack full: '+(amt-left)+' of '+amt+' added.':'Added '+amt+' '+ITEMS[id].n,'#8fc8ff');sfx('pick');},d=>{amt=AM[clamp(AM.indexOf(amt)+d,0,AM.length-1)];sfx('ui');}]));}
function dbgCreatures(){const nw=['hare','stag','mongrel','lurker','spitter','bloater','crawler','drone','stalker'];
  const rows=[['Spawn all 9 new mobs (circle)',()=>{nw.forEach((t,i)=>{const a=i/nw.length*6.283;enemies.push(mkEnemy(t,P.x+Math.cos(a)*85,P.y+Math.sin(a)*85,1));});sfx('ui');}]];
  for(const t of Object.keys(EN))rows.push([EN[t].n+'  (confirm: 1, left/right: 3)',()=>{const a=Math.random()*6.28;enemies.push(mkEnemy(t,P.x+Math.cos(a)*60,P.y+Math.sin(a)*60,1));sfx('ui');},d=>{for(let i=0;i<3;i++){const a=Math.random()*6.28;enemies.push(mkEnemy(t,P.x+Math.cos(a)*70,P.y+Math.sin(a)*70,1));}sfx('ui');}]);
  return new DbgMenu('Spawn creature',rows);}
function dbgGear(){
  return new DbgMenu('Clothing & Gear',()=>[
    ...Object.keys(UPG).map(k=>[UPG[k].n+': '+UPG[k].t[G.upg[k]||0].n+'  (L/R)',()=>{G.upg[k]=((G.upg[k]||0)+1)%UPG[k].t.length;if(G.worn)G.worn[k]=G.upg[k];normInv();sfx('ui');},d=>{G.upg[k]=((G.upg[k]||0)+d+UPG[k].t.length)%UPG[k].t.length;if(G.worn)G.worn[k]=G.upg[k];normInv();sfx('ui');}]),
    ['Armour Mod: '+(G.armorMod?AMODS[G.armorMod].n:'None')+'  (L/R)',()=>{const ks=[null,...AMOD_KEYS];G.armorMod=ks[(ks.indexOf(G.armorMod||null)+1)%ks.length];normInv();sfx('ui');},d=>{const ks=[null,...AMOD_KEYS];G.armorMod=ks[(ks.indexOf(G.armorMod||null)+d+ks.length)%ks.length];normInv();sfx('ui');}],
    ['Max all 9 gear slots',()=>{for(const k in UPG){G.upg[k]=UPG[k].t.length-1;if(G.worn)G.worn[k]=G.upg[k];}G.armorC=100;normInv();sfx('craft');note('All 9 gear slots maxed!','#8fc8ff');}],
    ['Give all 14 outfits & boots',()=>{let c=0;for(const k in GEAR_ITEMS){if(giveItem(k,1))addTo(G.stash,stashSize(),k,1);c++;}sfx('pick');note('Added '+c+' outfits & boots to pack/stash.','#e8c547');}],
    ['Back',()=>closeMenu()]
  ]);
}
function dbgMain(){const hh=()=>{const h=hour(),H_=Math.floor(h),M=Math.floor((h-H_)*60);return(H_<10?'0':'')+H_+':'+(M<10?'0':'')+M;};
  const setT=d=>{G.time=((Math.floor(hour())+d+24)%24)/24+.001;sfx('ui');};
  return new DbgMenu('Debug (F1)',()=>[
    ['Teleport to landmark...',()=>openMenu(dbgTeleport())],
    ['Clothing & gear...',()=>openMenu(dbgGear())],
    ['God mode: '+(DEBUG.god?'On':'Off'),()=>{DEBUG.god=DEBUG.god?0:1;},()=>{DEBUG.god=DEBUG.god?0:1;}],
    ['Creative build: '+(DEBUG.creative?'On (free, no support rules)':'Off'),()=>{DEBUG.creative=DEBUG.creative?0:1;},()=>{DEBUG.creative=DEBUG.creative?0:1;}],
    ['Speed: x'+DEBUG.speed,()=>{DEBUG.speed=DEBUG.speed>=4?1:DEBUG.speed*2;},d=>{DEBUG.speed=clamp(DEBUG.speed*(d>0?2:.5),.5,8);}],
    ['Heal and fill all needs',()=>{P.hp=hpCap();P.food=100;P.water=100;P.fat=100;P.sta=100;P.rad=0;P.poison=0;P.infect=0;P.leg=0;P.arm=0;note('Restored.','#8fc8ff');sfx('pick');}],
    ['Spawn item...',()=>openMenu(dbgItems())],
    ['Spawn creature...',()=>openMenu(dbgCreatures())],
    ['Kill all creatures',()=>{const n=enemies.length;enemies.length=0;note('Removed '+n+' creatures.','#8fc8ff');}],
    ['Time: '+hh()+'  (left/right: +-1h)',()=>setT(1),setT],
    ['Time: set Dawn / Noon / Dusk / Midnight',()=>{const h=hour();G.time=(h<6?6:h<12?12:h<18.5?18.5:0)/24+.001;},()=>{}],
    ['Next day (day '+G.day+')',()=>{G.day++;note('Day '+G.day,'#8fc8ff');}],
    ['Weather: '+(DEBUG.wx?WX_NAME[DEBUG.wx]:'Auto')+'  (left/right)',()=>{const i=DBG_WX.indexOf(DEBUG.wx);DEBUG.wx=DBG_WX[(i+1)%DBG_WX.length];},d=>{const i=DBG_WX.indexOf(DEBUG.wx);DEBUG.wx=DBG_WX[(i+d+DBG_WX.length)%DBG_WX.length];}],
    ['Release a flock of crows',()=>{for(let i=0;i<4;i++)FL.push({k:'crow',x:camX-20-i*10,y:camY+H*.4+i*6,z:55,vx:40,vy:0,ph:i,life:30});closeMenu();}],
    ['Close',()=>closeMenu()]]);}
