// ================= v10.47-51 BASE BUILDING =================
// B toggles build mode. A ghost shows the piece snapped to a tile: under the mouse (within reach) or, with keys/pad, the tile in front of you.
// Pieces come in categories (Floor, Walls, Doors, Roof, Stairs); most have material options (M cycles, or click a swatch). R rotates, V switches
// level, E / left click places, X / right click removes, U undoes the last placement. Same piece in another material upgrades it in place.
// Data: G.bs (level 0) and G.bs1 (level 1): "tx,ty" -> {f:1 floor,fm:floor material, s:0|1 wall|2 door|3 stairs top|4 stairs foot|5 half wall|6 window wall|
// 7 fence|8 gate, m:material, r:rotation, ro:1 roof, rm:roof material}. G.blv = the level you stand on.
const BM={on:0,sel:0,rot:0,lvl:0,manual:0,mat:{}};let BLV=0,BANY=0;
const MATW=[{n:'Timber',st:1,paint:0,sw:'#9a7a52',c:{wood:3}},{n:'Whitewash',st:1,paint:2,sw:'#b8b2a2',c:{wood:3}},{n:'Barn red',st:1,paint:3,sw:'#8e5a48',c:{wood:3}},{n:'Scrap metal',st:0,paint:0,sw:'#5a7a9a',c:{scrap:3}},{n:'Stone block',st:5,paint:0,sw:'#78808a',c:{stone:3}}];
const half=c=>{const o={};for(const k in c)o[k]=Math.max(1,Math.ceil(c[k]/2));return o;};
const plus=(c,k,n)=>{const o=Object.assign({},c);o[k]=(o[k]||0)+n;return o;};
const FLOORM=[{n:'Timber',t:'WOOD',sw:'#a8845a',c:{wood:2}},{n:'Tile',t:'TILE',sw:'#8a8a82',c:{stone:2}},{n:'Concrete',t:'WALK',sw:'#9a9690',c:{stone:2}},{n:'Metal plate',t:'SFLOOR',sw:'#6a7078',c:{scrap:3}}];
const ROOFM=[{n:'Timber',m:'timber',sw:'#7a5238',c:{wood:2}},{n:'Clay tile',m:'tile',sw:'#8a5a44',c:{stone:2}},{n:'Stone slab',m:'stone',sw:'#78746c',c:{stone:3}},{n:'Paving',m:'paving',sw:'#8a8680',c:{stone:2}}];
const dv=(prop,names,c,sw)=>names.map((n,vi)=>({n,prop,vi,sw:sw||'#8a7a5a',c}));
let BPIECES=[
  {k:'f',n:'Foundation',cat:0,mats:FLOORM,d:'A floor to build on. Pick a material with M.'},
  {k:'w',n:'Wall',cat:1,mats:MATW,d:'A full wall. It joins its neighbours.'},
  {k:'h',n:'Half wall',cat:1,mats:MATW.map(m=>({...m,c:half(m.c)})),d:'A waist-high wall. Blocks movement, not the view.'},
  {k:'win',n:'Window',cat:1,addon:1,mats:[{n:'Window',sw:'#9ab0c0',wn:1,c:{wood:1,plastic:2}},{n:'Boarded window',sw:'#8a6a44',wn:2,c:{wood:3}}],d:'Fits into a wall you have built. Walls start solid.'},
  {k:'pil',n:'Pillar',cat:1,mats:[{n:'Timber post',sw:'#9a7a52',c:{wood:3}},{n:'Whitewash post',sw:'#b8b2a2',c:{wood:3}},{n:'Metal pillar',sw:'#6a7078',c:{scrap:3}},{n:'Stone pillar',sw:'#78808a',c:{stone:3}}],d:'A free-standing support post. Solid.'},
  {k:'n',n:'Fence',cat:1,rot:1,mats:[{n:'Garden',sw:'#9a7a52',c:{wood:2}},{n:'White picket',sw:'#d8d2c0',c:{wood:3}},{n:'Barbed wire',sw:'#7a7468',c:{wood:1,scrap:2}},{n:'Chain link',sw:'#8a9298',c:{scrap:3}},{n:'Scrap sheet',sw:'#8a5a3a',c:{scrap:4}}],d:'A fence. R turns it; it follows neighbours.'},
  {k:'d',n:'Door',cat:2,rot:1,mats:[{n:'Timber',sw:'#8a6236',metal:0,c:{wood:4,scrap:2}},{n:'Steel',sw:'#6a7078',metal:1,c:{scrap:6}}],d:'A door you open and close. R turns it.'},
  {k:'g',n:'Gate',cat:2,rot:1,mats:[{n:'Timber',sw:'#9a7a52',c:{wood:3,scrap:1}}],d:'A fence gate. Opens and closes like a door.'},
  {k:'r',n:'Roof',cat:3,mats:ROOFM,d:'A roof over a floor or wall. It fades when you are under it.'},
  {k:'s',n:'Stairs',cat:4,mats:[{n:'Timber',sw:'#a9835a',c:{wood:6,scrap:2}}],only0:1,d:'A two-tile stair up. Needs an upper floor tile past its top.'},
  {k:'rmp',n:'Ramp',cat:4,len:3,mats:[{n:'Timber ramp',sw:'#a9835a',c:{wood:7,scrap:1}},{n:'Metal ramp',sw:'#6a7078',c:{scrap:9}},{n:'Stone ramp',sw:'#78808a',c:{stone:6}}],only0:1,d:'A gentle three-tile ramp up. Needs an upper floor tile past its top.'},
  // furniture (cat 5), workshop (6), storage (7): each material is a different piece of art from the sprite packs
  {k:'bed',n:'Bed',cat:5,rot:1,furn:1,kind:'bed',mats:[{n:'Camp bed',prop:'oldbed',sw:'#6a7a9a',c:{wood:5,cloth:4}},{n:'Ivy bed',prop:'hbed',sw:'#6a8a5a',c:{wood:6,cloth:5}},{n:'Cot',prop:'bed',sw:'#8a7a5a',c:{wood:4,cloth:3}}],d:'Sleep to heal and pass the night. R mirrors it.'},
  {k:'tbl',n:'Table',cat:5,rot:1,furn:1,mats:[{n:'Dining table',prop:'dtable',vi:0,sw:'#8a6a44',c:{wood:5}},{n:'Terrace table',prop:'dtable',vi:1,sw:'#9a8a64',c:{wood:4}},{n:'Side table',prop:'table',vi:0,sw:'#7a5a3a',c:{wood:3}},{n:'Camp table',prop:'table',vi:1,sw:'#8a7a5a',c:{wood:3}}],d:'A table for the room.'},
  {k:'chr',n:'Seat',cat:5,rot:1,furn:1,seat:1,mats:[{n:'Wooden chair',prop:'wchair',vi:0,sw:'#8a6a44',c:{wood:2}},{n:'Stool',prop:'wchair',vi:1,sw:'#7a5a3a',c:{wood:1}},{n:'Garden chair',prop:'wchair',vi:2,sw:'#9a8a64',c:{wood:2}},{n:'Barrel stool',prop:'wchair',vi:3,sw:'#6a5a4a',c:{wood:1,scrap:1}},{n:'Office chair',prop:'chair',sw:'#4a4a4e',c:{scrap:3}}],d:'Somewhere to sit. You can walk through it.'},
  {k:'cch',n:'Sofa',cat:5,rot:1,furn:1,mats:[{n:'Couch',prop:'couch',sw:'#4a4e52',c:{wood:4,cloth:6}},{n:'Armchair',prop:'armchair',vi:0,sw:'#6a5a4a',c:{wood:3,cloth:4}},{n:'Patched armchair',prop:'armchair',vi:1,sw:'#7a6a4a',c:{wood:3,cloth:4}}],d:'Soft seating.'},
  {k:'wrd',n:'Cabinet',cat:5,rot:1,furn:1,mats:[{n:'Wardrobe',prop:'wardrobe',sw:'#7a5a3a',c:{wood:7}},{n:'Cabinet',prop:'cabinet',vi:0,sw:'#8a6a44',c:{wood:5}},{n:'Dresser',prop:'cabinet',vi:1,sw:'#6a4a2a',c:{wood:5}},{n:'Hutch',prop:'hutch',vi:0,sw:'#9a7a52',c:{wood:6}},{n:'Pastry hutch',prop:'hutch',vi:1,sw:'#a88a62',c:{wood:6}}],d:'Display or furniture cabinet.'},
  {k:'shf',n:'Shelf',cat:5,rot:1,furn:1,mats:[{n:'Metal shelf',prop:'shelf',sw:'#7a8084',c:{scrap:5}},{n:'Display shelf',prop:'aisle',vi:0,sw:'#8a6a44',c:{wood:4,scrap:1}},{n:'Donation shelf',prop:'aisle',vi:1,sw:'#9a7a52',c:{wood:4}}],d:'Shelving for the walls.'},
  {k:'dsk',n:'Desk',cat:5,rot:1,furn:1,mats:[{n:'Desk',prop:'desk',sw:'#5a5e62',c:{wood:3,scrap:3}}],d:'A desk with a terminal.'},
  {k:'wbn',n:'Workbench',cat:6,rot:1,furn:1,kind:'workbench',mats:[{n:'Salvage workbench',prop:'workbench',sw:'#8a6a44',c:{wood:8,scrap:4}}],d:'Craft tools, weapons and gear.'},
  {k:'mbn',n:"Machinist's bench",cat:6,rot:1,furn:1,kind:'mbench',mats:[{n:'Machinist bench',prop:'bench',sw:'#7a8084',c:{scrap:10,gear:2}}],d:'Advanced crafting.'},
  {k:'frg',n:'Scrap forge',cat:6,rot:1,furn:1,kind:'forge',mats:[{n:'Barrel forge',prop:'forge',sw:'#6a5a4a',c:{scrap:14,gear:2}}],d:'Smelt and forge heavy gear.'},
  {k:'stv',n:'Stove',cat:6,rot:1,furn:1,kind:'stove',mats:[{n:'Wood stove',prop:'stove',sw:'#5a5048',c:{scrap:8,wood:2}},{n:'Cast iron stove',prop:'woodstove',sw:'#4a4642',c:{scrap:10,wood:2}}],d:'Cook food and boil water indoors.'},
  {k:'gbn',n:'Tool bench',cat:6,rot:1,furn:1,kind:'workbench',mats:[{n:'Garage bench',prop:'gbench',vi:0,sw:'#8a8e92',c:{wood:6,scrap:4}},{n:'Repair bench',prop:'gbench',vi:1,sw:'#9a7a52',c:{wood:6,scrap:3}}],d:'A bench for tools and repairs.'},
  {k:'pur',n:'Water purifier',cat:6,rot:1,furn:1,kind:'purifier',cnt:'bpur',mats:[{n:'Purifier',prop:'purifier',sw:'#3a6a9a',c:{scrap:6,plastic:4,gear:1}}],d:'Turns dirty water into clean water.'},
  {k:'col',n:'Rain collector',cat:6,rot:1,furn:1,kind:'collector',cnt:'bcol',mats:[{n:'Rain collector',prop:'collector',sw:'#55656e',c:{plastic:6,scrap:4}}],d:'Gathers water while it rains.'},
  {k:'rel',n:'Relic shelf',cat:6,rot:1,furn:1,kind:'trophy',mats:[{n:'Relic shelf',prop:'trophy',sw:'#7a8084',c:{wood:6,scrap:6,gear:2}}],d:'Display relics for max HP.'},
  {k:'lck',n:'Locker',cat:7,rot:1,furn:1,kind:'storage',cap:8,mats:[{n:'Metal locker',prop:'locker',sw:'#7a8890',c:{scrap:8}},{n:'Secure locker',prop:'glocker',sw:'#5a6a60',c:{scrap:10}}],d:'Stash space (+8 slots). Opens your stash.'},
  {k:'crt',n:'Crate',cat:7,rot:1,furn:1,kind:'storage',cap:8,mats:[{n:'Wooden crate',prop:'crate',vi:0,sw:'#8a6236',c:{wood:6}},{n:'Supply crate',prop:'crate',vi:1,sw:'#6a6a46',c:{wood:6,scrap:1}},{n:'Ammo box',prop:'crate',vi:2,sw:'#5a6a3a',c:{scrap:5}},{n:'Metal container',prop:'crate',vi:3,sw:'#6a6e72',c:{scrap:7}}],d:'Stash space (+8 slots). Opens your stash.'},
  {k:'cht',n:'Chest',cat:7,rot:1,furn:1,kind:'storage',cap:12,mats:[{n:'Locked chest',prop:'scrate',vi:0,sw:'#6a4a2a',c:{wood:8,scrap:2}},{n:'Old chest',prop:'scrate',vi:1,sw:'#7a5a36',c:{wood:8,scrap:2}}],d:'Stash space (+12 slots). Opens your stash.'}];
BPIECES.push(
  {k:'dh',n:'Home decor',cat:8,rot:1,furn:1,seat:1,mats:dv('hdeco',['Books','Slippers','Folded clothes','Family portrait','Cat basket','Firewood basket','Soup pot','Water bucket','Cushion','Patchwork quilt','Radio','Reading lamp','Book basket','Guitar stand','Wall clock','Shoes'],{wood:1,cloth:1},'#9a8a6a'),d:'Small touches that make a room feel lived in.'},
  {k:'dg',n:'Household',cat:8,rot:1,furn:1,seat:1,mats:dv('decoh',['Patched rug','Book stack','Boots','Canned food','Jerrycan','Map board','Poncho stand','Sleeping bag','Blanket','Cooking pot','Mailbox','Office chair'],{cloth:2},'#8a7a5a'),d:'Everyday things for the home.'},
  {k:'dc',n:'Camp gear',cat:8,rot:1,furn:1,seat:1,mats:dv('decoc',['Sandbags','Wooden barricade','Firewood pile','Sleeping mat','Solar panel','Rope bundle','Wash bucket','Fuel can','Camping chair','Rusty bicycle','Portable battery'],{wood:2,scrap:1},'#7a7a5a'),d:'Gear for a camp.'},
  {k:'dw',n:'Workshop clutter',cat:8,rot:1,furn:1,seat:1,mats:dv('decow',['Drill press','Generator','Floor jack','Bench vise','Welding cylinder','Battery bank','Work light','Broken fan','Wheelbarrow','Pallet','Chain coil','Cable spool','Tool tray','Bolt jar','Welding mask','Generator (orange)','Wire spool','Fuse box','Electronics'],{scrap:2},'#7a8084'),d:'Tools and gear for a workshop.'},
  {k:'ds',n:'Shop & street',cat:8,rot:1,furn:1,seat:1,mats:dv('decos',['Checkout counter','Shopping trolley','Basket','Carton pile','Bottle crate','Mop bucket','Mop stand','Water crate','Food cans','Bench','Bin','Dumpster','Trash can','Traffic cone'],{scrap:2,wood:1},'#8a8a7a'),d:'Shop fittings and street clutter.'},
  {k:'dm',n:'Medical',cat:8,rot:1,furn:1,seat:1,mats:dv('decom',['Wheelchair','IV stand','Folding screen','Sink station','Exam bench','Waste bin','Surgical tray','Wash bucket','Blanket'],{scrap:3,cloth:1},'#9aa8a8'),d:'Clinic equipment.'},
  {k:'dr',n:'Rugs & mirrors',cat:8,rot:1,furn:1,seat:1,mats:[{n:'Patched rug',prop:'rug',vi:0,sw:'#8a5a3a',c:{cloth:3}},{n:'Cracked mirror',prop:'mirror',vi:0,sw:'#8aa0a8',c:{scrap:2,plastic:1}}],d:'Cover the floor, or hang a mirror.'},
  {k:'lt1',n:'Lantern',cat:9,rot:1,furn:1,seat:1,kind:'light',mats:[{n:'Camp lantern',prop:'lantern_deco',sw:'#d8a050',light:{r:62,col:'rgba(255,190,110,0.30)'},c:{scrap:3}}],d:'A warm light. Shines at night.'},
  {k:'lt2',n:'Reading lamp',cat:9,rot:1,furn:1,seat:1,kind:'light',mats:[{n:'Solar reading lamp',prop:'hdeco',vi:11,sw:'#e8d098',light:{r:44,col:'rgba(255,235,190,0.30)'},c:{scrap:2,elec:1}}],d:'A small, steady light.'},
  {k:'lt3',n:'Work light',cat:9,rot:1,furn:1,seat:1,kind:'light',mats:[{n:'Portable work light',prop:'decow',vi:6,sw:'#f0e0b0',light:{r:74,col:'rgba(255,240,200,0.34)'},c:{scrap:4,elec:1}}],d:'A bright light for a workshop.'},
  {k:'lt4',n:'Street lamp',cat:9,rot:1,furn:1,kind:'light',mats:[{n:'Street lamp',ot:'lamp',sw:'#9a9a8a',light:{r:96,col:'rgba(255,225,170,0.30)'},c:{scrap:8,elec:1}}],d:'A tall lamp that lights a wide area.'},
  {k:'lt5',n:'Fire pit',cat:9,rot:1,furn:1,kind:'firepit',mats:[{n:'Fire pit',ot:'campfire',sw:'#e07b28',c:{wood:3,scrap:1}}],d:'A burning fire pit. Light and warmth.'});

const BP=k=>BPIECES.find(p=>p.k===k);
const BCATS=['Floor','Walls','Doors','Roof','Stairs','Furniture','Workshop','Storage','Decor','Lighting'];
const CRAFTCAT=-1,CRAFT_OUT=['crudeaxe','crudepick','hatchet','pickaxe','axe','gear','tape','tinder'];
const SCODE={w:1,h:5,x:6,n:7,d:2,g:8,s:3,pil:9,rmp:41,bed:11,tbl:12,chr:13,cch:14,wrd:15,shf:16,dsk:17,wbn:18,mbn:19,frg:20,stv:21,gbn:22,lck:23,crt:24,cht:25,pur:26,col:27,rel:28,dh:29,dg:30,dc:31,dw:32,ds:33,dm:34,dr:35,lt1:36,lt2:37,lt3:38,lt4:39,lt5:40};
const mkLy=()=>({M:new Map(),O:new Map(),walls:[],doors:[],roofs:[],pseudo:null});
const LY=[mkLy(),mkLy()];let BSDIRTY=1,BSG=null;const BUNDO=[];
const bk=(tx,ty)=>(tx+200000)*500000+(ty+200000);
const gkey=l=>l?'bs1':'bs';
const curMat=pc=>Math.min(BM.mat[pc.k]|0,pc.mats.length-1);
const pcCost=(pc,mi)=>pc.mats[mi===undefined?curMat(pc):mi].c;
function syncBuild(){if(BSG===G)return;BSG=G;BM.on=0;BM.lvl=0;BUNDO.length=0;for(const l of[0,1]){LY[l].M.clear();LY[l].O.clear();if(G&&G[gkey(l)])for(const k in G[gkey(l)]){const[tx,ty]=k.split(',').map(Number);LY[l].M.set(bk(tx,ty),G[gkey(l)][k]);}}
  BLV=(G&&G.blv)|0;BANY=LY[0].M.size+LY[1].M.size;BSDIRTY=1;}
function bsSet(l,tx,ty,e){G[gkey(l)]=G[gkey(l)]||{};const k=tx+','+ty;if(e&&(e.f||e.s||e.ro)){G[gkey(l)][k]=e;LY[l].M.set(bk(tx,ty),e);}else{delete G[gkey(l)][k];LY[l].M.delete(bk(tx,ty));}BANY=LY[0].M.size+LY[1].M.size;BSDIRTY=1;}
const bsAt=(l,tx,ty)=>LY[l].M.get(bk(tx,ty));
const isWallS=s=>s===1||s===5||s===6;
function bsTile(e){if(isWallS(e.s))return T.SWALL;if(e.f)return T[FLOORM[e.fm|0].t];return-1;}
function bsEntry(tx,ty,mask,e){const bm=(e&&e.m)|0,m=MATW[bm]||MATW[0],lowS=!!(e&&e.s===5);return{bsw:1,bm,st:m.st,paint:m.paint,low:lowS,nw:true,win:!!(e&&(e.s===6||e.wn)),inS:false,inE:false,x:tx,y:ty,ti:2,mask,face:0,eo:(mask&2)?0:1,wo:(mask&8)?0:1,v:ihash(tx,ty,SEED+22)&1,board:!!(e&&e.wn===2),dec:0,pw:false,fl2:0};}
function bsMask(l,tx,ty,low){const w=(x,y)=>{const e=bsAt(l,x,y);return!!e&&isWallS(e.s)&&(e.s===5)===low;};return(w(tx,ty-1)?1:0)|(w(tx+1,ty)?2:0)|(w(tx,ty+1)?4:0)|(w(tx-1,ty)?8:0);}
function bsRebuild(){for(const l of[0,1]){const L=LY[l];L.walls=[];L.doors=[];L.roofs=[];L.O.clear();
    for(const[k0,e]of L.M){const tx=Math.floor(k0/500000)-200000,ty=k0%500000-200000,key='b'+l+':'+tx+','+ty,v=ihash(tx,ty,SEED+9);
      if(isWallS(e.s))L.walls.push(bsEntry(tx,ty,bsMask(l,tx,ty,e.s===5),e));
      else if(e.s===2){const o={t:e.r?'doorv':'doorh',x:tx,y:ty,w:1,h:1,key,v,used:false,metal:BP('d').mats[Math.min(e.m|0,1)].metal};L.doors.push(o);L.O.set(k0,o);}
      else if(e.s===8){const o={t:e.r?'doorv':'doorh',x:tx,y:ty,w:1,h:1,key,v,used:false,gate:1};L.doors.push(o);L.O.set(k0,o);}
      else if(e.s===7){const o={t:e.r?'fencey':'fencex',x:tx,y:ty,w:1,h:1,key,v,used:false,fm:e.m|0};L.doors.push(o);L.O.set(k0,o);}
      else if(e.s>=11&&e.s<41){const pc=BPIECES.find(p=>SCODE[p.k]===e.s),m=pc&&pc.mats[Math.min(e.m|0,pc.mats.length-1)];if(pc){const t=m.ot||(pc.kind==='mbench'?'bench':pc.kind==='forge'?'forge':pc.seat?'bseat':'bfurn');const o={t,x:tx,y:ty,w:1,h:1,key,v,used:false,prop:m.prop,vi:m.vi||0,r:e.r?1:0,light:m.light,kind:pc.kind||'',label:pc.kind==='storage'?'Open Stash':pc.kind==='bed'?'Sleep':pc.kind==='workbench'?'Use Workbench':pc.kind==='stove'?'Cook on Stove':pc.n};L.doors.push(o);L.O.set(k0,o);}}
      else if(e.s===9){const pc=BP('pil'),o={t:'bpillar',x:tx,y:ty,w:1,h:1,key,v,used:false,pm:Math.min(e.m|0,pc.mats.length-1)};L.doors.push(o);L.O.set(k0,o);}
      else if(e.s===41&&l===0){const o={t:'bramp',x:tx,y:ty,w:1,h:3,key:'br'+tx+','+ty,v,used:false,pm:e.m|0};L.doors.push(o);for(let q=0;q<3;q++)L.O.set(bk(tx,ty+q),o);
        const o2={t:'brampd',x:tx,y:ty,w:1,h:3,key:'brd'+tx+','+ty,v,used:false,pm:e.m|0};for(let q=0;q<3;q++)LY[1].O.set(bk(tx,ty+q),o2);LY[1].doors.push(o2);}
      else if(e.s===3&&l===0){const o={t:'bstairs',x:tx,y:ty,w:1,h:2,key:'bs'+tx+','+ty,v,used:false};L.doors.push(o);L.O.set(k0,o);L.O.set(bk(tx,ty+1),o);
        const o2={t:'bstairsd',x:tx,y:ty,w:1,h:2,key:'bsd'+tx+','+ty,v,used:false};LY[1].O.set(k0,o2);LY[1].O.set(bk(tx,ty+1),o2);LY[1].doors.push(o2);}
      if(e.ro)L.roofs.push([tx,ty]);}}
  for(const l of[0,1])LY[l].pseudo={list:LY[l].doors,walls:LY[l].walls,up:1};BSDIRTY=0;}
function buildPseudo(){if(!G||!BANY)return null;if(BSDIRTY)bsRebuild();return LY[BLV].pseudo;}
// ---- targeting: mouse tile within reach, else the tile in front of the player ----
function screenToTile(){const sx=MOUSE.x/K+camX,sy=MOUSE.y/K+camY;let z=0,wx=0,wy=0;for(let i=0;i<3;i++){const A=sx,B=2*(sy+z);wx=(A+B)/2;wy=(B-A)/2;z=terrainZ(wx,wy);}return[Math.floor(wx/16),Math.floor(wy/16)];}
let BMOUSE=0;
function buildTarget(){const[px,py]=playerTile();
  if(BMOUSE&&MOUSE.x>=0){const[tx,ty]=screenToTile();if(Math.hypot(tx-px,ty-py)<=6.5)return[tx,ty];}
  const a=P.faceA===undefined?.785:P.faceA,dx=Math.cos(a),dy=Math.sin(a);return Math.abs(dx)>Math.abs(dy)?[px+(dx>0?1:-1),py]:[px,py+(dy>0?1:-1)];}
const costOK=c=>DEBUG.creative||Object.keys(c).every(id=>countIn(G.inv,id)>=c[id]);
// orientation follows neighbours unless you turned it yourself
function autoRot(l,tx,ty){const nb=(x,y)=>{const e=bsAt(l,x,y);return e&&(isWallS(e.s)||e.s===7||e.s===8||e.s===2)?1:0;};const xs=nb(tx-1,ty)+nb(tx+1,ty),ys=nb(tx,ty-1)+nb(tx,ty+1);if(xs>ys)return 0;if(ys>xs)return 1;return null;}
const useRot=(l,tx,ty)=>{if(BM.manual)return BM.rot;const a=autoRot(l,tx,ty);return a===null?BM.rot:a;};
function buildCheck(tx,ty,pc,l){const[px,py]=playerTile(),mi=curMat(pc),cost=pcCost(pc,mi),e=bsAt(l,tx,ty),e0=bsAt(0,tx,ty);
  if(pc.k==='win'){if(!(e&&e.s===1))return'A window needs a wall to go in.';if(e.wn===pc.mats[mi].wn)return'Already fitted.';if(!costOK(cost))return'Not enough materials.';return null;}
  const here=l===BLV&&tx===px&&ty===py,solidK=['w','h','x','n','s','pil','rmp'].includes(pc.k)||(pc.furn&&!pc.seat),wallK=['w','h','x'].includes(pc.k);
  const same=e&&e.s===SCODE[pc.k]&&(e.m|0)===mi;
  if(DEBUG.creative){if(here&&solidK)return'You are standing there.';
    if(pc.k==='f'&&e&&e.f&&(e.fm|0)===mi)return'Already built.';if(pc.k==='r'&&e&&e.ro&&(e.rm|0)===mi)return'Already built.';
    if(same)return'Already built.';
    if(e&&e.s&&e.s!==SCODE[pc.k]&&pc.k!=='f'&&pc.k!=='r')return'Something is already built here.';
    if(pc.k==='win')return(e&&e.s===1)?null:'A window needs a wall to go in.';
    if((pc.k==='s'||pc.k==='rmp')&&[0,1,2].slice(0,pc.len||2).some(q=>bsAt(0,tx,ty+q)))return'Something is already built here.';return null;}
  if(l===1&&!(e0&&(e0.f||isWallS(e0.s)||e0.s===2||e0.s===8)))return'The upper floor needs a floor or wall under it.';
  if(pc.k==='f'){if(e&&e.f&&(e.fm|0)===mi)return'Already built.';}
  else if(pc.k==='r'){if(!e||!(e.f||isWallS(e.s)||e.s===2))return'A roof needs a floor or wall under it.';if(e.ro&&(e.rm|0)===mi)return'Already roofed.';}
  else if(pc.k==='s'||pc.k==='rmp'){const n=pc.len||2;if(l!==0)return'Stairs go on the ground floor.';const up=bsAt(1,tx,ty-1);if(e)return'Something is already built here.';for(let q=1;q<n;q++)if(bsAt(0,tx,ty+q))return'Something is already built here.';if(!(up&&up.f))return'Build an upper floor tile just past the top first.';}
  else{if(e&&e.s&&e.s!==SCODE[pc.k])return'Something is already built here.';if(same)return'Already built.';}
  if(l===0&&pc.k!=='r'){if(!e){const tt=tileW(tx,ty);if(SOLIDT[tt]||tt===T.TOXIC||tt===T.SLUDGE)return'You cannot build here.';if(pc.k!=='f'&&objW(tx,ty))return'Something is in the way.';if(bldAt(tx,ty))return'Not inside an existing building.';}
    else if(pc.k!=='f'&&objW(tx,ty)&&!LY[0].O.has(bk(tx,ty)))return'Something is in the way.';}
  if(here&&solidK)return'You are standing there.';
  if(pc.k==='s'||pc.k==='rmp'){for(let q=1;q<(pc.len||2);q++){const tt=tileW(tx,ty+q);if(SOLIDT[tt]||objW(tx,ty+q)||bldAt(tx,ty+q))return'Not enough room.';}}
  if(enemies.some(en=>Math.floor(en.x/16)===tx&&Math.floor((en.y-2)/16)===ty))return'A creature is in the way.';
  if(!costOK(cost))return'Not enough materials.';return null;}
// placing a foundation clears whatever natural object stands on the tile; the cleared tile is remembered so it does not come back
function clearTile(tx,ty){if(LY[0].O.has(bk(tx,ty)))return false;const c=getChunk(Math.floor(tx/CS),Math.floor(ty/CS)),i=pmod(ty,CS)*CS+pmod(tx,CS),o=c.o[i];if(!o)return false;
  G.clr=G.clr||{};G.clr[o.x+','+o.y]=1;for(let q=0;q<c.o.length;q++)if(c.o[q]===o)c.o[q]=null;const li=c.list.indexOf(o);if(li>=0)c.list.splice(li,1);burst(tx*16+8,ty*16+8,'#8a7a5a',6,40);return true;}
const bpay=(c,sign)=>{if(DEBUG.creative)return;for(const id in c){if(sign<0)takeFrom(G.inv,id,c[id]);else giveItem(id,c[id]);}};
function placePiece(pc,tx,ty,l){const mi=curMat(pc),prev=bsAt(l,tx,ty),snap=prev?JSON.parse(JSON.stringify(prev)):null,e=prev||{f:0,s:0,r:0,ro:0};let refund=null;
  // upgrading in place refunds half of what the old piece cost
  if(pc.k==='win'&&e.wn)refund=half(BP('win').mats[e.wn-1].c);
  else if(pc.k==='f'&&e.f)refund=half(FLOORM[e.fm|0].c);else if(pc.k==='r'&&e.ro)refund=half(ROOFM[e.rm|0].c);
  else if(e.s&&e.s===SCODE[pc.k]){const old=pc.mats[Math.min(e.m|0,pc.mats.length-1)].c;refund=half(old);}
  bpay(pcCost(pc,mi),-1);if(refund)bpay(refund,1);
  if(pc.k==='f'){e.f=1;e.fm=mi;}else if(pc.k==='r'){e.ro=1;e.rm=mi;}
  else if(pc.k==='s'){e.s=3;bsSet(0,tx,ty+1,{f:0,s:4,r:0,ro:0,ak:[tx,ty]});}
  else if(pc.k==='rmp'){e.s=41;e.m=mi;bsSet(0,tx,ty+1,{f:0,s:4,r:0,ro:0,ak:[tx,ty]});bsSet(0,tx,ty+2,{f:0,s:4,r:0,ro:0,ak:[tx,ty]});}
  else if(pc.k==='win'){e.wn=pc.mats[mi].wn;}
  else if(pc.k==='win'){}
  else{e.s=SCODE[pc.k];e.m=mi;e.r=pc.furn?(BM.rot?1:0):(['d','g','n'].includes(pc.k)?useRot(l,tx,ty):0);if(pc.cap&&!(prev&&prev.s===e.s))G.bcap=(G.bcap||0)+pc.cap;if(pc.cnt&&!(prev&&prev.s===e.s))G[pc.cnt]=(G[pc.cnt]||0)+1;}
  if(pc.k==='f'&&l===0&&clearTile(tx,ty))note('Cleared the ground.','#cbbd9c');
  bsSet(l,tx,ty,e);BUNDO.push({l,tx,ty,snap,cost:pcCost(pc,mi),k:pc.k});if(BUNDO.length>30)BUNDO.shift();sfx('chop');burst(tx*16+8,ty*16+8,'#a8845a',8,50);}
function removeAt(l,tx,ty){const e=bsAt(l,tx,ty);if(!e){sfx('deny');return;}let c;
  if(e.ro){c=ROOFM[e.rm|0].c;e.ro=0;}
  else if(e.wn){c=BP('win').mats[e.wn-1].c;e.wn=0;}
  else if(e.s===4){const ak=e.ak||[tx,ty-1],a=bsAt(0,ak[0],ak[1]);if(a&&(a.s===3||a.s===41)){const isR=a.s===41;a.s=0;bsSet(0,ak[0],ak[1],a.f||a.ro?a:null);for(let q=1;q<(isR?3:2);q++){const t=bsAt(0,ak[0],ak[1]+q);if(t&&t.s===4&&!(ak[0]===tx&&ak[1]+q===ty))bsSet(0,ak[0],ak[1]+q,t.f||t.ro?(t.s=0,t):null);}if(isR&&!(false))c=BP('rmp').mats[a.m|0].c;}if(!c)c=BP('s').mats[0].c;e.s=0;}
  else if(e.s===3){c=BP('s').mats[0].c;e.s=0;bsSet(0,tx,ty+1,null);}
  else if(e.s===41){c=BP('rmp').mats[e.m|0].c;e.s=0;bsSet(0,tx,ty+1,null);bsSet(0,tx,ty+2,null);}
  else if(e.s){const pc=BPIECES.find(p=>SCODE[p.k]===e.s)||BP('w');c=pc.mats[Math.min(e.m|0,pc.mats.length-1)].c;if(pc.cap)G.bcap=Math.max(0,(G.bcap||0)-pc.cap);if(pc.cnt)G[pc.cnt]=Math.max(0,(G[pc.cnt]||0)-1);e.s=0;if(G.doors)delete G.doors['b'+l+':'+tx+','+ty];}
  else{c=FLOORM[e.fm|0].c;e.f=0;}
  bpay(half(c),1);bsSet(l,tx,ty,e.f||e.s||e.ro?e:null);sfx('chop');}
function undoLast(){const u=BUNDO.pop();if(!u){sfx('deny');return;}{const pu=BPIECES.find(p=>p.k===u.k);if(pu&&pu.cap&&!(u.snap&&u.snap.s===SCODE[u.k]))G.bcap=Math.max(0,(G.bcap||0)-pu.cap);if(pu&&pu.cnt&&!(u.snap&&u.snap.s===SCODE[u.k]))G[pu.cnt]=Math.max(0,(G[pu.cnt]||0)-1);}if(u.snap)bsSet(u.l,u.tx,u.ty,u.snap);else bsSet(u.l,u.tx,u.ty,null);
  if(u.k==='s')bsSet(0,u.tx,u.ty+1,null);bpay(u.cost,1);if(G.doors)delete G.doors['b'+u.l+':'+u.tx+','+u.ty];sfx('ui');note('Undone.','#cbbd9c');}
function buildTick(I){syncBuild();if(!G||state!=='play'||dead)return;
  if(BLV===1){const[tx,ty]=playerTile(),e=bsAt(1,tx,ty);if(!(e&&(e.f||e.s===2||e.s===8))){BLV=0;G.blv=0;note('You drop to the ground floor.','#cbbd9c');BSDIRTY=1;}}
  if(!BM.on){if(I.build&&!menus.length){BM.on=1;sfx('ui');openMenu(new BuildCatalog());I.build=false;I.interact=false;I.confirm=false;}return;}
  if(I.build||I.pause){BM.on=0;I.pause=false;sfx('ui');return;}
  if(MOUSE.moved||I.click)BMOUSE=1;if(I.mx||I.my)BMOUSE=0;
  const pcs=BPIECES,N=pcs.length,shift=keys.ShiftLeft||keys.ShiftRight,wh=MOUSE.wf||0;
  const step=d=>{BM.sel=(BM.sel+d+N)%N;sfx('ui');};
  if(I.bnext)step(shift?-1:1);if(I.bprev)step(-1);
  if(wh&&!shift){step(wh>0?1:-1);}
  if(I.bcat){openMenu(new BuildCatalog());I.bcat=false;I.build=false;I.interact=false;I.confirm=false;return;}
  for(let i=0;i<9;i++)if(I['d'+(i+1)])BM.sel=i;
  if(I.lvl){BM.lvl=1-BM.lvl;sfx('ui');}if(BLV===1)BM.lvl=1;
  const pc=pcs[BM.sel];if(pc.only0)BM.lvl=BLV?1:0;
  if(pc.mats.length>1){if(I.mat){BM.mat[pc.k]=(curMat(pc)+1)%pc.mats.length;sfx('ui');}if(wh&&shift){BM.mat[pc.k]=(curMat(pc)+(wh>0?1:pc.mats.length-1))%pc.mats.length;sfx('ui');}}
  if(I.rot&&pc.rot){BM.rot=1-BM.rot;BM.manual=1;sfx('ui');}
  if(I.undo)undoLast();
  const l=pc.only0?0:BM.lvl,[tx,ty]=buildTarget();
  if(I.interact||I.click){const err=buildCheck(tx,ty,pc,l);if(err){sfx('deny');note(err,'#d8453a');}else placePiece(pc,tx,ty,l);}
  if(I.alt)removeAt(l,tx,ty);
  I.interact=false;I.click=false;I.alt=false;I.inv=false;I.heal=false;I.atkHeld=false;I.confirm=false;I.alt2=false;I.light=false;}
// stairs between the levels
function useBStairs(o){if(o.t==='bstairs'||o.t==='bramp'){const up=bsAt(1,o.x,o.y-1);if(!(up&&up.f)){sfx('deny');note('Nothing to climb to.','#d8453a');return;}BLV=1;G.blv=1;P.x=(o.x+.5)*16;P.y=(o.y-1+.5)*16+2;note('You climb to the upper floor.','#cbbd9c');}
  else{BLV=0;G.blv=0;P.x=(o.x+.5)*16;P.y=(o.y+(o.h||2)+.5)*16+2;note('You go back down.','#cbbd9c');}
  P.vx=P.vy=0;BSDIRTY=1;sfx('ui');}
function bsRoofOver(tx,ty){if(!BANY)return false;const e=bsAt(BLV,tx,ty);if(e&&e.ro)return true;if(BLV===0){const u=bsAt(1,tx,ty);if(u&&(u.f||u.ro))return true;}return false;}
// ---- drawing ----
let BFADE=1,BFGROUP=null,BFKEY='';
function overheadList(){const out=[];if(BLV===0){for(const[k0,e]of LY[0].M){if(e.ro)out.push([Math.floor(k0/500000)-200000,k0%500000-200000,32,e.rm|0]);}
    for(const[k0,e]of LY[1].M){const tx=Math.floor(k0/500000)-200000,ty=k0%500000-200000;if(e.f)out.push([tx,ty,32,0,1]);if(e.ro)out.push([tx,ty,64,e.rm|0]);}}
  else for(const[k0,e]of LY[1].M)if(e.ro)out.push([Math.floor(k0/500000)-200000,k0%500000-200000,32,e.rm|0]);return out;}
function drawRoofTile(tx,ty,elev,a,top,has,mi,floorTop){const[X,Y0]=top,Y=Y0-elev;ctx.save();ctx.globalAlpha=a;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const bk=floorTop?'F_WOOD0':['H_s00','H_t00','R_bunk0','R_flat0'][mi|0]||'H_s00',bm=IMG.bld&&typeof BLDA!=='undefined'&&BLDA[bk];
  if(bm)ctx.drawImage(IMG.bld,bm[0],bm[1],bm[2],bm[3],X-16.25,Y-.25,32.5,16.5);
  else{const name=floorTop?'floor_timber_aged':'floor_'+ROOFM[mi|0].m+'_aged',t=TILEMETA[name]||TILEMETA.floor_timber_aged;ctx.drawImage(IMG.tiles,t[0]+1,t[1]+129,130,66,X-16.25,Y-.25,32.5,16.5);}
  ctx.fillStyle='rgba(16,11,8,0.14)';ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+16,Y+8);ctx.lineTo(X,Y+16);ctx.lineTo(X-16,Y+8);ctx.fill();
  if(!has(tx,ty+1)){ctx.fillStyle='#4e3626';ctx.beginPath();ctx.moveTo(X-16,Y+8);ctx.lineTo(X,Y+16);ctx.lineTo(X,Y+20);ctx.lineTo(X-16,Y+12);ctx.fill();}
  if(!has(tx+1,ty)){ctx.fillStyle='#3a281c';ctx.beginPath();ctx.moveTo(X,Y+16);ctx.lineTo(X+16,Y+8);ctx.lineTo(X+16,Y+12);ctx.lineTo(X,Y+20);ctx.fill();}
  ctx.restore();}
function buildOverhead(D,toS,dt){if(!G||!BANY)return;if(BSDIRTY)bsRebuild();const ov=overheadList(),set=new Set(ov.map(o=>bk(o[0],o[1])));
  const[px,py]=playerTile(),pk=bk(px,py);let grp=null;if(set.has(pk)){const key=pk+'|'+ov.length+'|'+BLV;if(BFKEY!==key){BFKEY=key;BFGROUP=new Set([pk]);const q=[[px,py]];while(q.length&&BFGROUP.size<600){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=bk(x+dx,y+dy);if(set.has(k)&&!BFGROUP.has(k)){BFGROUP.add(k);q.push([x+dx,y+dy]);}}}}grp=BFGROUP;}else BFKEY='';
  BFADE+=((grp?0:1)-BFADE)*Math.min(1,dt*7);const has=(x,y)=>set.has(bk(x,y));
  for(const[tx,ty,el,mi,ft]of ov){const[sx,sy]=toS(tx*16,ty*16),inG=grp&&grp.has(bk(tx,ty));D.push({y:tx*16+ty*16+16+200+el,f:()=>{const a=inG?BFADE:1;if(a>.03)drawRoofTile(tx,ty,el,a,[sx,sy],has,mi,ft);}});}
  if(BLV===0)for(const w of LY[1].walls){const[sx,sy]=toS(w.x*16,w.y*16);D.push({y:w.x*16+w.y*16+16+.4,f:()=>{const a=grp?BFADE*.8+.2:1;drawWallHD(w,sx,sy-WALLHD,a);}});}}
function buildGhost(D,toS){if(!BM.on||!G||dead)return;const pc=BPIECES[BM.sel],l=pc.only0?0:BM.lvl,[gx,gy]=buildTarget(),err=buildCheck(gx,gy,pc,l),el=(l===1&&BLV===0)?WALLHD:0,mi=curMat(pc);
  D.push({y:gx*16+gy*16+400,f:()=>{const ok=!err,[tx,ty0]=toS(gx*16,gy*16),[cx,cy0]=toS(gx*16+8,gy*16+8),ty=ty0-el,cy=cy0-el,rot=useRot(l,gx,gy);ctx.save();ctx.globalAlpha=.55;
    if(['w','h','x'].includes(pc.k)){drawWallHD(bsEntry(gx,gy,0,{s:SCODE[pc.k],m:mi}),tx,ty,.55);}
    else if(pc.k==='d'||pc.k==='g'){drawDoorHD({t:rot?'doorv':'doorh',x:gx,y:gy,key:'bg',w:1,h:1,gate:pc.k==='g'?1:0,metal:pc.k==='d'?BP('d').mats[mi].metal:0},cx,cy,.6);}
    else if(pc.furn&&m_ot(pc,mi)==='lamp'){const c=lampHD(0);ctx.drawImage(c,RP(cx-c.lw/2+2),RP(cy+4-c.lh+2.4),c.lw,c.lh);}
    else if(pc.furn&&m_ot(pc,mi)==='campfire'){const c=propImg('campfire',0);if(c)ctx.drawImage(c,RP(cx-c.lw/2),RP(cy+4-c.lh+c.pad),c.lw,c.lh);}
    else if(pc.furn){const m=pc.mats[mi],c=propImg(m.prop,m.vi||0);if(c){ctx.save();const x=RP(cx-c.lw/2),y=RP(cy+4-c.lh+c.pad);if(BM.rot){ctx.translate(x+c.lw,y);ctx.scale(-1,1);ctx.drawImage(c,0,0,c.lw,c.lh);}else ctx.drawImage(c,x,y,c.lw,c.lh);ctx.restore();}}
    else if(pc.k==='n'){drawFenceMat(mi,!rot,cx,cy,.6);}
    else if(pc.k==='pil'){drawPillar(mi,cx,cy+4,.6);}
    else if(pc.k==='rmp'){const sp=rampHD(mi);ctx.drawImage(sp,RP(cx-sp.lw/2),RP(cy-sp.lh+26),sp.lw,sp.lh);}
    else if(pc.k==='win'){const e={s:1,m:0,wn:pc.mats[mi].wn},ex=bsAt(l,gx,gy);if(ex&&ex.s===1)e.m=ex.m|0;drawWallHD(bsEntry(gx,gy,bsMask(l,gx,gy,false),e),tx,ty,.6);}
    else if(pc.k==='s'){const s=stairsHD(0);ctx.drawImage(s,RP(cx-s.lw/2),RP(cy+8-s.lh+12),s.lw,s.lh);}
    else if(pc.k==='r'){drawRoofTile(gx,gy,el+WALLHD,.6,[tx,ty0],()=>false,mi);}
    else{ctx.fillStyle=FLOORM[mi].sw;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+16,ty+8);ctx.lineTo(tx,ty+16);ctx.lineTo(tx-16,ty+8);ctx.fill();}
    ctx.globalAlpha=.9;ctx.strokeStyle=ok?'#9cff3c':'#ff5a4a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+16,ty+8);ctx.lineTo(tx,ty+16);ctx.lineTo(tx-16,ty+8);ctx.closePath();ctx.stroke();
    // the snap grid: dots at the corners of nearby tiles
    ctx.globalAlpha=.35;ctx.fillStyle='#e9dfc4';for(let dx=-2;dx<=3;dx++)for(let dy=-2;dy<=3;dy++){const[qx,qy]=toS((gx+dx)*16,(gy+dy)*16);ctx.fillRect(qx-.5,qy-el-.5,1,1);}
    ctx.restore();}});}
// ---- Valheim-style build panel: category tabs, piece slots, material swatches, requirements ----
const shade=(h,f)=>{const n=parseInt(h.slice(1),16);const c=v=>Math.max(0,Math.min(255,Math.round(v*f)));return'rgb('+c(n>>16&255)+','+c(n>>8&255)+','+c(n&255)+')';};
function bGlyph(k,x,y,sw,sc){const o=OL;ctx.save();ctx.translate(x,y);if(sc)ctx.scale(sc,sc);
  const dia=c=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(8,3);ctx.lineTo(15,7);ctx.lineTo(8,11);ctx.lineTo(1,7);ctx.fill();ctx.strokeStyle=o;ctx.lineWidth=.7;ctx.stroke();};
  const box=(h,top,l,r,yy)=>{ctx.fillStyle=l;ctx.beginPath();ctx.moveTo(2,yy-h+3);ctx.lineTo(8,yy-h+6);ctx.lineTo(8,yy+6);ctx.lineTo(2,yy+3);ctx.fill();ctx.fillStyle=r;ctx.beginPath();ctx.moveTo(8,yy-h+6);ctx.lineTo(14,yy-h+3);ctx.lineTo(14,yy+3);ctx.lineTo(8,yy+6);ctx.fill();ctx.fillStyle=top;ctx.beginPath();ctx.moveTo(2,yy-h+3);ctx.lineTo(8,yy-h);ctx.lineTo(14,yy-h+3);ctx.lineTo(8,yy-h+6);ctx.fill();ctx.strokeStyle=o;ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(2,yy-h+3);ctx.lineTo(8,yy-h);ctx.lineTo(14,yy-h+3);ctx.lineTo(14,yy+3);ctx.lineTo(8,yy+6);ctx.lineTo(2,yy+3);ctx.closePath();ctx.stroke();};
  const T1=sw?shade(sw,1.2):'#c4a074',L1=sw?shade(sw,.72):'#7e5f3e',R1=sw?shade(sw,.95):'#a9835a';
  if(k==='f')dia(sw||'#a8845a');
  else if(k==='w')box(11,T1,L1,R1,9);
  else if(k==='h')box(5,T1,L1,R1,9);
  else if(k==='x'){box(11,T1,L1,R1,9);ctx.fillStyle='#14110e';ctx.fillRect(9.5,6.5,3,3.5);ctx.strokeStyle='#d2c8b2';ctx.lineWidth=.5;ctx.strokeRect(9.5,6.5,3,3.5);}
  else if(k==='n'){ctx.strokeStyle=o;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(1,11);ctx.lineTo(15,4);ctx.stroke();ctx.strokeStyle=sw||'#9a7a52';ctx.lineWidth=1.4;ctx.stroke();for(const t of[.1,.5,.9]){const px=1+14*t,py=11-7*t;ctx.fillStyle='#7e5f3e';ctx.fillRect(px-.8,py-5,1.6,6);}ctx.strokeStyle='#b08c62';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(1,7.5);ctx.lineTo(15,.5);ctx.stroke();}
  else if(k==='d'){ctx.fillStyle=sw?shade(sw,.7):'#6e4c2a';ctx.fillRect(4,2,8,13);ctx.strokeStyle=o;ctx.lineWidth=.7;ctx.strokeRect(4,2,8,13);ctx.fillStyle=sw||'#8a6236';ctx.fillRect(5,3,6,11);ctx.fillStyle='#d8c08a';ctx.fillRect(9.5,8,1.3,1.3);}
  else if(k==='g'){ctx.strokeStyle=o;ctx.lineWidth=.7;ctx.fillStyle='#9a7a52';ctx.fillRect(3,4,10,9);ctx.strokeRect(3,4,10,9);ctx.fillStyle='#14110e';for(const xx of[5,8,11])ctx.fillRect(xx,5,.8,7);ctx.fillStyle='#d8c08a';ctx.fillRect(11,8,1.2,1.2);}
  else if(k==='r'){ctx.fillStyle=sw?shade(sw,.8):'#5a3a26';ctx.beginPath();ctx.moveTo(1,9);ctx.lineTo(8,2);ctx.lineTo(15,9);ctx.lineTo(8,13);ctx.fill();ctx.fillStyle=sw?shade(sw,1.05):'#7a5238';ctx.beginPath();ctx.moveTo(8,2);ctx.lineTo(15,9);ctx.lineTo(8,13);ctx.lineTo(8,7);ctx.fill();ctx.strokeStyle=o;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(1,9);ctx.lineTo(8,2);ctx.lineTo(15,9);ctx.lineTo(8,13);ctx.closePath();ctx.stroke();}
  else{for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#a2805a':'#b08c62';ctx.fillRect(2+i*2.4,12-i*2.2,3,3+i*2.2);}ctx.strokeStyle=o;ctx.lineWidth=.6;ctx.strokeRect(2,2,12,13);ctx.strokeStyle='#c9a24a';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(2,12);ctx.lineTo(14,3);ctx.stroke();}
  ctx.restore();}
// the strip you see while placing: the current part, its requirements and the keys
// the real in-game art for a part, centred on (cx,cy): walls, floors, doors, roofs and fences through their own renderers, furniture from the sprite packs
const BART_SC={f:1.9,w:.85,h:1.35,x:.85,n:1.7,d:1.1,g:1.5,r:1.9,s:.4,pil:.8,rmp:.28,win:.85};
function bPartArt(p,mi,cx,cy,mul,al){const m=p.mats[mi],k=p.k;ctx.save();ctx.globalAlpha=al===undefined?1:al;ctx.translate(cx,cy);
  try{if(m.ot==='lamp'){const c=lampHD(0);const sc=Math.min(2.2,34/Math.max(c.lw,c.lh))*(mul||1);ctx.scale(sc,sc);ctx.drawImage(c,RP(-c.lw/2),RP(-c.lh+10),c.lw,c.lh);}
  else if(m.ot==='campfire'){const c=propImg('campfire',0);if(c){const sc=Math.min(2.4,30/Math.max(c.lw,c.lh))*(mul||1);ctx.scale(sc,sc);ctx.drawImage(c,RP(-c.lw/2),RP(-c.lh+c.pad+8),c.lw,c.lh);drawFlames(0,4,0);}}
  else if(m.prop){const c=propImg(m.prop,m.vi||0);if(c){const sc=Math.min(2.4,36/Math.max(c.lw,c.lh))*(mul||1);ctx.scale(sc,sc);ctx.drawImage(c,RP(-c.lw/2),RP(-c.lh+c.pad+8),c.lw,c.lh);}}
  else{const sc=(BART_SC[k]||1)*(mul||1);ctx.scale(sc,sc);
    if(k==='w'||k==='h'||k==='x')drawWallHD(bsEntry(7,7,0,{s:SCODE[k],m:mi}),0,8,1);
    else if(k==='f'){const g0=groundImg('DIRT0',0),c=groundImg(TNAME[T[m.t]]+'0',0);if(c&&g0)ctx.drawImage(c,-16.25,-8.25,g0.width/K,g0.height/K);}
    else if(k==='r')drawRoofTile(0,0,0,1,[0,-8],()=>false,mi);
    else if(k==='d'||k==='g')drawDoorHD({t:'doorh',x:0,y:0,key:'bgx',w:1,h:1,gate:k==='g'?1:0,metal:k==='d'?m.metal:0},0,6,1);
    else if(k==='n')drawFenceMat(mi,true,0,6,1);
    else if(k==='s'){const sp=stairsHD(0);ctx.drawImage(sp,-sp.lw/2,-sp.lh+14,sp.lw,sp.lh);}
    else if(k==='pil')drawPillar(mi,0,8,1);
    else if(k==='rmp'){const sp=rampHD(mi);ctx.drawImage(sp,-sp.lw/2,-sp.lh+30,sp.lw,sp.lh);}
    else if(k==='win')drawWallHD(bsEntry(7,7,0,{s:1,m:0,wn:m.wn}),0,8,1);}}catch(e){}
  ctx.restore();}
function drawBuildHUD(){if(!BM.on||!G)return;const pc=BPIECES[BM.sel],l=pc.only0?0:BM.lvl,mi=curMat(pc),cost=pcCost(pc,mi),m=pc.mats[mi];
  const ids=Object.keys(cost),PW=Math.max(256,74+ids.length*41+tw(m.n+' '+pc.n)),PH=41,x=Math.round((W-PW)/2),y=H-PH-19;
  plate(x,y-11.5,PW,11.5,{alpha:.86});txt('BUILD'+(DEBUG.creative?' (CREATIVE)':''),x+6,y-8.5,'#e8c547');const lv='LEVEL '+(l+1);txt(lv,x+PW-6-tw(lv),y-8.5,l?'#8fc8ff':HUDC.dim);
  plate(x,y,PW,PH,{alpha:.84});hot(x,y,PW,PH,{click:()=>openMenu(new BuildCatalog())});
  uiIconWell(x+5,y+4.5,26,26,true);bPartArt(pc,mi,x+18,y+19.5,.5);
  txt((pc.furn?m.n:m.n+' '+pc.n).toUpperCase(),x+37,y+4.5,'#e8c547');
  let rx=x+37;for(const id of ids){const have=countIn(G.inv,id),need=cost[id],ok=DEBUG.creative||have>=need,t=DEBUG.creative?'free':have+'/'+need;
    uiRow(rx,y+14.5,38,12.5,false,ok?'#6a9a4a':'#c0503a',0);
    const ic=ICON[id];if(ic)ctx.drawImage(ic,rx+3,y+15.5,10,10);txt(t,rx+14,y+18,ok?'#d8ccb0':'#d8453a');rx+=41;}
  uiSeam(x+6,y+PH-10.5,PW-12);
  txtC(TK('Tab','D-pad R')+' parts   '+TK('Q','LB')+'/wheel next   '+TK('M','D-pad L')+' material   '+(pc.rot?TK('R','Y')+' rotate   ':'')+TK('V','L3')+' level   '+TK('E','A')+' place   '+TK('X','X')+' remove   '+TK('U','Back')+' undo',x+PW/2,y+PH-8,'#9a8a72');}
// the parts catalog: category tabs across the top, a grid of parts (each material is its own tile), pick one and you are back placing it
const BT_W=34,BT_H=34,BT_G=3,BT_PANEL=134;
let BREQ=2; // requirement display mode under review: 0 chips, 1 text strip, 2 side panel, 3 floating card, 4 named chips
function nearStation(){let st=0;if(typeof atHome==='function'&&atHome()&&G.F&&G.F.workbench)st=1;for(const o of LY[BLV].doors){if(!o.kind)continue;if(Math.hypot(o.x*16+8-P.x,o.y*16+8-P.y)>7*16)continue;const q=o.kind==='workbench'?1:o.kind==='mbench'?2:o.kind==='forge'?3:0;st=Math.max(st,q);}return st;}
const recOK=(r,st)=>(r.s||0)<=st&&(!r.m||lvl('mend')>=r.m)&&canAfford(r.c,typeof atHome==='function'&&atHome());
// One catalog for building and crafting: category tabs across the top, small icon slots, details and requirements in a side panel.
// mode 'craft' lists recipes (tabs are the craft categories plus Fire and Rest); mode 'build' lists base parts.
class BuildCatalog{constructor(mode,st,here,emb){this.emb=!!emb;this.mode=mode||'build';this.st0=st;this.here0=here;this.cat=this.mode==='craft'?0:BPIECES[BM.sel].cat;this.scroll=0;this.items=this.list();
    const cur=this.mode==='craft'?0:this.items.findIndex(t=>t.p&&BPIECES.indexOf(t.p)===BM.sel&&t.mi===curMat(t.p));this.sel=Math.max(0,cur);}
  tabs(){return this.mode==='craft'?(this.emb?CATS.slice():CATS.concat([['fire','Fire'],['rest','Rest']])).map(c=>c[1]):BCATS;}
  station(){return this.st0!==undefined?this.st0:nearStation();}
  list(){const o=[];if(this.mode==='craft'){if(this.cat<CATS.length){const k=CATS[this.cat][0];for(const r of RECIPES)if((CAT_OF[r.o]||'mat')===k)o.push({r});}return o;}
    BPIECES.forEach((p,i)=>{if(p.cat===this.cat)p.mats.forEach((m,mi)=>o.push({p,i,mi,m}));});return o;}
  setCat(c){const n=this.tabs().length;c=(c+n)%n;
    if(this.mode==='craft'&&c>=CATS.length){closeMenu();const m=new SurvivalMenu();m.tab=c===CATS.length?0:2;openMenu(m);sfx('ui');return;}
    this.cat=c;this.items=this.list();this.sel=0;this.scroll=0;sfx('ui');}
  pick(t){if(t.r){startCraft(t.r,this.station(),this.here0===undefined?true:this.here0);return;}BM.sel=t.i;BM.mat[t.p.k]=t.mi;if(t.p.only0)BM.lvl=0;closeMenu();sfx('ui');}
  geo(){if(this.emb)return{pw:W-16,ph:H-48,px:8,py:26};const pw=Math.min(W-16,Math.max(330,Math.round(W*.66))),ph=Math.min(H-40,Math.max(230,Math.round(H*.7))),px=Math.round((W-pw)/2),py=Math.round((H-ph)/2)-8;return{pw,ph,px,py};}
  cols(){return Math.max(3,Math.min(12,Math.floor((this.geo().pw-20-BT_PANEL+BT_G)/(BT_W+BT_G))));}
  rows_(t){const cost=t.r?t.r.c:pcCost(t.p,t.mi);return Object.keys(cost).map(id=>({id,name:ITEMS[id].n,need:cost[id],have:countIn(G.inv,id),ok:DEBUG.creative||countIn(G.inv,id)>=cost[id]}));}
  state(t,st){if(t.r){const lock=(t.r.s||0)>st||(t.r.k&&!nearFire()),low=t.r.m&&lvl('mend')<t.r.m,miss=!canAfford(t.r.c,true);return{ok:!lock&&!low&&!miss,lock,low,miss};}const ok=costOK(pcCost(t.p,t.mi));return{ok,lock:false,low:false,miss:!ok};}
  update(I){if(this.emb){// inside a bench window: the bench owns Back and its own tabs (Q/R, LB/RB); categories go on Tab and LT/RT
      if(I.bcat)this.setCat(this.cat+1);if(gpP(6))this.setCat(this.cat-1);if(gpP(7))this.setCat(this.cat+1);I.ctabL=I.ctabR=false;}
    else if(I.back||I.build||(I.bcat&&!gpH(15))){if(this.mode==='build')BM.on=I.build?0:BM.on;closeMenu();return;}
    const n=this.items.length,c=this.nc||this.cols();// nc: the column count the last draw used (menus draw at a fixed logical size, so cols() here can differ from what is on screen)
    if(I.ctabL)this.setCat(this.cat-1);if(I.ctabR)this.setCat(this.cat+1);
    if(n){const vert=I.up||I.down;if(I.left&&!vert){this.sel=(this.sel+n-1)%n;sfx('ui');}if(I.right&&!vert){this.sel=(this.sel+1)%n;sfx('ui');}
      if(I.up){if(this.sel-c>=0)this.sel-=c;else{const col=this.sel%c;let k=Math.floor((n-1)/c)*c+col;if(k>=n)k-=c;this.sel=Math.max(0,k);}sfx('ui');}
      if(I.down){if(this.sel+c<n)this.sel+=c;else if(Math.floor(this.sel/c)<Math.floor((n-1)/c))this.sel=n-1;else this.sel=this.sel%c;sfx('ui');}
      if(I.confirm||I.interact)this.pick(this.items[this.sel]);}}
  tabArt(i,x,y,sel){const tabs=this.tabs();
    if(this.mode==='craft'){let ic;if(i<CATS.length){const r=RECIPES.find(q=>(CAT_OF[q.o]||'mat')===CATS[i][0]);ic=r&&ICON[r.o];}else ic=i===CATS.length?ICON.match:ICON.bedroll;if(ic)ctx.drawImage(ic,x+6,y+5,14,14);return;}
    const first=BPIECES.find(p=>p.cat===i);bPartArt(first,0,x+13,y+12,.36,sel?1:.85);}
  draw(){const{pw,ph,px,py}=this.geo(),cols=this.nc=this.cols(),TW=BT_W,TH=BT_H,gap=BT_G,gx=px+10,top=py+64,st=this.station(),tabs=this.tabs();
    if(!this.emb){R(0,0,W,H,'rgba(8,6,4,0.34)');panel(px,py,pw,ph,null,{alpha:.88});}
    const tabW=26,tx0=Math.round(px+pw/2-tabs.length*(tabW+3)/2);
    if(!this.emb){txt(TK('Q','LT'),tx0-14,py+11,'#e9dfc4');txt(TK('R','RT'),tx0+tabs.length*(tabW+3)+4,py+11,'#e9dfc4');}else if(lastDev==='pad'){txt('LT',tx0-14,py+11,'#8a7a64');txt('RT',tx0+tabs.length*(tabW+3)+4,py+11,'#8a7a64');}
    tabs.forEach((c,i)=>{const x=tx0+i*(tabW+3),sel=i===this.cat;hot(x,py+5,tabW,22,{click:()=>this.setCat(i)});uiTab(x,py+5,tabW,22,sel);this.tabArt(i,x,py+5,sel);});
    uiSeam(px+10,py+28,pw-20,true);
    txtC((tabs[this.cat]||'').toUpperCase(),px+pw/2,py+32,'#e9dfc4',2,'#140e09');
    const cur=this.items[this.sel];txtC(cur?(cur.r?ITEMS[cur.r.o].n:cur.m.n).toUpperCase().slice(0,60):'',px+pw/2,py+48,'#e8c547');
    uiSeam(gx-4,top-4,cols*(TW+gap)-gap+8);uiSeam(gx-4,py+ph-8,cols*(TW+gap)-gap+8);
    const gw=cols*(TW+gap)-gap,rows=Math.ceil(this.items.length/cols),vis=Math.max(1,Math.floor((py+ph-12-top)/(TH+gap))),selRow=Math.floor(this.sel/cols);
    if(selRow<this.scroll)this.scroll=selRow;if(selRow>=this.scroll+vis)this.scroll=selRow-vis+1;
    this.items.forEach((t,i)=>{const r=Math.floor(i/cols)-this.scroll;if(r<0||r>=vis)return;const x=gx+(i%cols)*(TW+gap),y=top+r*(TH+gap),sel=i===this.sel,S=this.state(t,st);
      hot(x,y,TW,TH,{click:()=>{this.sel=i;this.pick(t);},hover:()=>{this.sel=i;}});
      uiIconWell(x,y,TW,TH,sel);
      if(t.r){const rc=typeof itemRarity==='function'?itemRarity(t.r.o):null;if(rc&&rc.bg)R(x+1,y+1,TW-2,TH-2,rc.bg);if(rc&&rc.border){ctx.strokeStyle=rc.border;ctx.lineWidth=.9;ctx.strokeRect(x+.8,y+.8,TW-1.6,TH-1.6);}const ic=ICON[t.r.o];ctx.globalAlpha=S.lock||S.low?.4:S.miss?.7:1;if(ic)ctx.drawImage(ic,x+TW/2-12,y+TH/2-12,24,24);ctx.globalAlpha=1;
        if(S.lock)txt(t.r.k?'C':['','W','M','F'][t.r.s],x+3,y+TH-8,t.r.k?'#ffb84a':['','#c8a060','#8fc8ff','#ffb84a'][t.r.s]);}
      else bPartArt(t.p,t.mi,x+TW/2,y+TH/2+5,.62,S.ok?1:.4);
      // riveted indicator LED pip
      R(x+TW-6.5,y+2.5,4,4,'#120d09');R(x+TW-6,y+3,3,3,S.ok?'#6ec046':'#c84c38');R(x+TW-5.7,y+3.3,1.2,1.2,'rgba(255,255,255,0.45)');});
    this.detail(st,px,py,pw,ph,top);
    if(rows>vis)uiScroll(gx+gw+2,top,2.5,vis*(TH+gap)-gap,this.scroll,vis,rows);
    if(!this.emb)hintBar([['confirm',this.mode==='craft'?'Craft':'Select Part'],['move','Move'],['back','Go Back']]);}
  detail(st,px,py,pw,ph,top){const t=this.items[this.sel],x=px+pw-BT_PANEL+4,y=top-4,w=BT_PANEL-10,h=py+ph-8-y;
    plate(x,y,w,h,{alpha:.76});if(!t)return;
    const rows=this.rows_(t),name=t.r?ITEMS[t.r.o].n:(t.p.furn?t.m.n:t.p.mats.length>1?t.m.n+' '+t.p.n:t.p.n),desc=t.r?(ITEMS[t.r.o].d||''):t.p.d;
    const icon=(id,xx,yy,s)=>{const ic=ICON[id];if(ic){const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(ic,xx,yy,s,s);ctx.imageSmoothingEnabled=sm;}};
    const rc0=t.r&&typeof itemRarity==='function'?itemRarity(t.r.o):null;
    const hasBadge=rc0&&rc0.k!=='common';
    txtC(name.toUpperCase().slice(0,24),x+w/2,y+4,hasBadge?rc0.title:'#e8c547');
    let by=y+12;
    if(hasBadge){
      const isLeg=rc0.k==='legendary',bt=rc0.n.toUpperCase(),bw=tw(bt)+18,bx=Math.round(x+w/2-bw/2);
      R(bx,by+1,bw,8.5,isLeg?'rgba(242,190,66,0.26)':'rgba(92,184,228,0.22)');
      ctx.strokeStyle=isLeg?'#f2be42':'#5cb8e4';ctx.lineWidth=.9;ctx.strokeRect(bx+.4,by+1.4,bw-.8,7.7);
      // flanking diamond pips
      ctx.fillStyle=isLeg?'#ffe68a':'#8ce0ff';
      for(const dx of[bx+4.5,bx+bw-4.5]){ctx.beginPath();ctx.moveTo(dx,by+3.4);ctx.lineTo(dx+1.8,by+5.2);ctx.lineTo(dx,by+7);ctx.lineTo(dx-1.8,by+5.2);ctx.closePath();ctx.fill();}
      txtC(bt,x+w/2,by+2.5,isLeg?'#fff0a6':'#9ae4ff');
      by+=11.5;
    }
    uiSeam(x+6,by,w-12);
    const descLines=wrap(desc,Math.floor((w-10)/3.4)).slice(0,3);
    descLines.forEach((L,i)=>txt(L,x+5,by+2.5+i*7,HUDC.tex));
    let yy=by+4.5+descLines.length*7;
    if(t.r){const S=this.state(t,st),tag=S.lock?((t.r.s||0)>st?'Needs '+STATION[t.r.s]:'Needs a lit fire nearby'):S.low?'Needs Mending '+t.r.m:(CRAFT_MIN[t.r.o]||20)+' min';
      txt(tag.toUpperCase(),x+5,yy,S.lock?(t.r.k?'#d8824a':t.r.s>=3?'#d8824a':t.r.s>=2?'#8fc8ff':'#c8a060'):S.low?'#d8453a':'#9aa890');yy+=9.5;}
    uiSeam(x+6,yy-1.5,w-12);txt('REQUIRES',x+5,yy+1,'#9a8a70');yy+=9;
    const availH=y+h-yy-2,rStep=rows.length?Math.min(23,Math.max(15,Math.floor(availH/rows.length))):23,icS=rStep<19?12:15;
    for(const r of rows){if(yy+icS+2>y+h)break;const rcr=typeof itemRarity==='function'?itemRarity(r.id):null;uiIconWell(x+4.5,yy-.5,icS+1,icS+1,false);if(rcr&&rcr.bg)R(x+5,yy,icS,icS,rcr.bg);if(rcr&&rcr.border){ctx.strokeStyle=rcr.border;ctx.lineWidth=.8;ctx.strokeRect(x+4.8,yy-.2,icS+.4,icS+.4);}icon(r.id,x+5,yy,icS);txt(r.name.toUpperCase().slice(0,14),x+icS+8,yy,r.ok?(rcr&&rcr.k!=='common'?rcr.col:'#e9dfc4'):'#d8453a');const cnt=r.have+' / '+r.need;if(rStep<19)txt(cnt,x+w-5-tw(cnt),yy,r.ok?'#9cc060':'#d8453a');else txt(cnt,x+icS+8,yy+7.5,r.ok?'#9cc060':'#d8453a');
      bar(x+5.5,yy+icS+2,w-11,2,r.have,r.need,r.ok?'#5c943e':'#a83c2c',r.ok?'#88cc58':'#d85844','');yy+=rStep;}}}
// ---- fence looks: garden (pack art), white picket, barbed wire, chain link, scrap sheet ----
function drawFenceMat(mi,alongX,sx,sy,a){if(mi===0){if(a<1)ctx.globalAlpha=a;if(alongX)drawPiece('garden_fence_u',sx-8,sy-4);else drawPiece('garden_fence_v',sx+8,sy-4);ctx.globalAlpha=1;return;}
  const x0=alongX?sx-8:sx+8,y0=sy-4,x1=alongX?sx+8:sx-8,y1=sy+4,P=(t,z)=>[x0+(x1-x0)*t,y0+(y1-y0)*t-z],r=mulberry(Math.floor(sx*7+sy*13)+mi);ctx.save();ctx.globalAlpha=a;ctx.lineCap='butt';
  const line=(p,q,w,col)=>{ctx.strokeStyle=OL;ctx.lineWidth=w+.7;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();};
  const post=(t,h,col,w)=>line(P(t,0),P(t,h),w||1.6,col);
  if(mi===1){ // white picket: pointed boards between two rails, painted and a little peeled
    for(const z of[3.5,8.5])line(P(0,z),P(1,z),1,'#b8b2a2');
    for(let i=0;i<=7;i++){const t=.05+i*.127,h=11+(i%3===1?.8:0),p=P(t,0),q=P(t,h);ctx.fillStyle='#e0dac8';ctx.strokeStyle=OL;ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(p[0]-.9,p[1]);ctx.lineTo(q[0]-.9,q[1]);ctx.lineTo(q[0],q[1]-1.4);ctx.lineTo(q[0]+.9,q[1]);ctx.lineTo(p[0]+.9,p[1]);ctx.closePath();ctx.fill();ctx.stroke();if(r()<.3){ctx.fillStyle='rgba(120,100,70,0.5)';ctx.fillRect(p[0]-.6,p[1]-4-r()*5,1.2,2);}}
    post(0,12.5,'#c8c2b0',1.8);post(1,12.5,'#c8c2b0',1.8);}
  else if(mi===2){ // barbed wire on dark posts
    post(0,13,'#4a3a2a');post(.5,12,'#4a3a2a');post(1,13,'#4a3a2a');
    for(const z of[4,8,12]){const p=P(0,z),q=P(1,z);ctx.strokeStyle='#8a8a84';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=1;i<=8;i++){const t=i/8,m=P(t,z);ctx.lineTo(m[0],m[1]+(i%2?.5:-.5));}ctx.stroke();
      ctx.strokeStyle='#3a3a38';ctx.lineWidth=.35;for(let i=1;i<8;i++){const m=P(i/8,z);ctx.beginPath();ctx.moveTo(m[0]-.7,m[1]-.7);ctx.lineTo(m[0]+.7,m[1]+.7);ctx.stroke();}}}
  else if(mi===3){ // tall perimeter chain link: thickened steel posts, diamond mesh, 45-deg barbed-wire outriggers
    const top=19,armZ=23.2,armDx=alongX?-2.2:2.2,armDy=-1.0;
    const p0=P(0,top),p1=P(1,top);
    // soft 3px multiply ground-contact shadow along rail & around post bases
    if(typeof SHMODE==='undefined'||!SHMODE){
      ctx.save();ctx.globalCompositeOperation='multiply';ctx.strokeStyle='rgba(16,12,10,0.34)';ctx.lineWidth=3.0;
      ctx.beginPath();ctx.moveTo(x0,y0+1.1);ctx.lineTo(x1,y1+1.1);ctx.stroke();
      ctx.fillStyle='rgba(16,12,10,0.44)';
      for(const t of[0,1]){const b=P(t,0);ctx.beginPath();ctx.ellipse(b[0],b[1]+1.1,3.0,1.4,0,0,7);ctx.fill();}
      ctx.restore();
    }
    // translucent chain-link panel backing + denser diamond mesh
    ctx.fillStyle='rgba(145,156,164,0.14)';ctx.beginPath();ctx.moveTo(P(0,1)[0],P(0,1)[1]);ctx.lineTo(P(1,1)[0],P(1,1)[1]);ctx.lineTo(p1[0],p1[1]);ctx.lineTo(p0[0],p0[1]);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(168,178,186,0.72)';ctx.lineWidth=.36;
    for(let i=0;i<=8;i++){const t=i/8;ctx.beginPath();
      const a1=P(t,1),a2=P(Math.min(1,t+.18),Math.min(top,1+(1-t)/.18*(top-1)));ctx.moveTo(a1[0],a1[1]);ctx.lineTo(a2[0],a2[1]);
      const b1=P(t,top),b2=P(Math.min(1,t+.18),Math.max(1,top-(1-t)/.18*(top-1)));ctx.moveTo(b1[0],b1[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke();}
    for(let row=1;row<=2;row++){const z=1+(top-1)*row/3;const a1=P(0,z),a2=P(Math.min(1,(top-z)/(top-1)*.18),top),b1=P(0,z),b2=P(Math.min(1,(z-1)/(top-1)*.18),1);
      ctx.beginPath();ctx.moveTo(a1[0],a1[1]);ctx.lineTo(a2[0],a2[1]);ctx.moveTo(b1[0],b1[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke();}
    // bottom & top steel rails
    line(P(0,1.2),P(1,1.2),.7,'#5c646a');
    line(p0,p1,1.15,'#7e868c');
    // thickened vertical support posts with 1px top-left highlight
    for(const t of[0,1]){
      const b=P(t,0),tp=P(t,top+1.2);
      line(b,tp,2.2,'#666e74');
      ctx.strokeStyle='rgba(224,234,242,0.45)';ctx.lineWidth=.75;
      ctx.beginPath();ctx.moveTo(b[0]-.7,b[1]-.4);ctx.lineTo(tp[0]-.7,tp[1]+.3);ctx.stroke();
      // 45-degree barbed-wire top outrigger arm
      const tip=[tp[0]+armDx,tp[1]-(armZ-(top+1.2))+armDy];
      line(tp,tip,1.1,'#6e767c');
    }
    // 3 thin dark-ink barbed-wire strands with tiny barb ticks
    for(const f of[.36,.68,1]){
      const s0=[P(0,top+1.2)[0]+armDx*f,P(0,top+1.2)[1]-(armZ-(top+1.2))*f+armDy*f];
      const s1=[P(1,top+1.2)[0]+armDx*f,P(1,top+1.2)[1]-(armZ-(top+1.2))*f+armDy*f];
      ctx.strokeStyle='#17110c';ctx.lineWidth=.42;
      ctx.beginPath();ctx.moveTo(s0[0],s0[1]);ctx.lineTo(s1[0],s1[1]);ctx.stroke();
      ctx.strokeStyle='#2c2620';ctx.lineWidth=.38;
      for(let k=1;k<=4;k++){const u=k/5,mx=s0[0]+(s1[0]-s0[0])*u,my=s0[1]+(s1[1]-s0[1])*u;
        ctx.beginPath();ctx.moveTo(mx-.7,my-.7);ctx.lineTo(mx+.7,my+.7);ctx.moveTo(mx+.6,my-.6);ctx.lineTo(mx-.6,my+.6);ctx.stroke();}
    }}
  else{ // tall corrugated scrap sheet between thickened posts, rusted + barbed-wire top
    const h=19.5,armZ=23.2,armDx=alongX?-2.0:2.0,armDy=-.9;
    const a0=P(0,1),a1=P(1,1),b1=P(1,h),b0=P(0,h);
    if(typeof SHMODE==='undefined'||!SHMODE){
      ctx.save();ctx.globalCompositeOperation='multiply';ctx.strokeStyle='rgba(16,12,10,0.38)';ctx.lineWidth=3.2;
      ctx.beginPath();ctx.moveTo(x0,y0+1.1);ctx.lineTo(x1,y1+1.1);ctx.stroke();
      ctx.fillStyle='rgba(16,12,10,0.44)';
      for(const t of[0,1]){const b=P(t,0);ctx.beginPath();ctx.ellipse(b[0],b[1]+1.1,3.0,1.4,0,0,7);ctx.fill();}
      ctx.restore();
    }
    ctx.fillStyle='#7a5a42';ctx.beginPath();ctx.moveTo(a0[0],a0[1]);ctx.lineTo(a1[0],a1[1]);ctx.lineTo(b1[0],b1[1]);ctx.lineTo(b0[0],b0[1]);ctx.closePath();ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=.55;ctx.stroke();
    for(let i=1;i<10;i++){const t=i/10,p=P(t,1),q=P(t,h);ctx.strokeStyle=i%2?'rgba(40,24,16,0.45)':'rgba(220,170,120,0.25)';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();}
    for(let k=0;k<10;k++){const t=r(),z=2+r()*15.5,p=P(t,z);ctx.fillStyle=r()<.5?'rgba(150,70,30,0.6)':'rgba(90,100,110,0.5)';ctx.fillRect(p[0],p[1],1+r()*2,.8+r());}
    line(b0,b1,1.0,'#4a3a2a');
    for(const t of[0,1]){
      const b=P(t,0),tp=P(t,h+1.2);
      line(b,tp,2.2,'#3a2e24');
      ctx.strokeStyle='rgba(218,196,170,0.34)';ctx.lineWidth=.7;
      ctx.beginPath();ctx.moveTo(b[0]-.7,b[1]-.4);ctx.lineTo(tp[0]-.7,tp[1]+.3);ctx.stroke();
      const tip=[tp[0]+armDx,tp[1]-(armZ-(h+1.2))+armDy];
      line(tp,tip,1.0,'#4a3e34');
    }
    for(const f of[.45,.92]){
      const s0=[P(0,h+1.2)[0]+armDx*f,P(0,h+1.2)[1]-(armZ-(h+1.2))*f+armDy*f];
      const s1=[P(1,h+1.2)[0]+armDx*f,P(1,h+1.2)[1]-(armZ-(h+1.2))*f+armDy*f];
      ctx.strokeStyle='#17110c';ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(s0[0],s0[1]);ctx.lineTo(s1[0],s1[1]);ctx.stroke();
      for(let k=1;k<=3;k++){const u=k/4,mx=s0[0]+(s1[0]-s0[0])*u,my=s0[1]+(s1[1]-s0[1])*u;
        ctx.beginPath();ctx.moveTo(mx-.6,my-.6);ctx.lineTo(mx+.6,my+.6);ctx.stroke();}
    }}
  ctx.restore();}

// using the furniture you built
function bfurnUse(o){const k=o.kind;
  if(k==='workbench')openMenu(new BenchMenu(0,{station:1,home:0}));
  else if(k==='stove')openMenu(new FireMenu(null));
  else if(k==='storage'){normInv();openMenu(new TransferMenu('Stash',G.stash,stashSize(),{stash:1}));}
  else if(k==='bed')openMenu(new SleepMenu(true));
  else if(k==='purifier'||k==='collector'||k==='trophy')furnInteract({k,i:0});}

const m_ot=(pc,mi)=>pc.mats[mi].ot;

// a free-standing pillar, and a three-tile ramp
function drawPillar(mi,sx,sy,a){const pc=BP('pil'),m=pc.mats[Math.min(mi|0,pc.mats.length-1)],H=34,P=(dx,dy,z)=>[sx+(dx-dy),sy+(dx+dy)/2-z];
  ctx.save();ctx.globalAlpha=a===undefined?1:a;const face=(pts,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=.5;ctx.stroke();};
  const box=(h,z0,z1,c)=>{const A=[P(-h,-h,z0),P(h,-h,z0),P(h,h,z0),P(-h,h,z0)],T=[P(-h,-h,z1),P(h,-h,z1),P(h,h,z1),P(-h,h,z1)];face([A[3],A[2],T[2],T[3]],shade(c,.72));face([A[2],A[1],T[1],T[2]],shade(c,.95));face(T,shade(c,1.18));};
  box(4.6,0,3,m.sw);box(3.4,3,H-4,m.sw);box(4.6,H-4,H,m.sw);
  ctx.strokeStyle='rgba(20,14,8,0.35)';ctx.lineWidth=.4;for(let i=0;i<4;i++){const z=6+i*5.5,l=P(-3.4,3.4,z),r=P(3.4,3.4,z),r2=P(3.4,-3.4,z);ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(r[0],r[1]);ctx.lineTo(r2[0],r2[1]);ctx.stroke();}
  ctx.restore();}
function rampHD(mi){const pc=BP('rmp'),m=pc.mats[Math.min(mi|0,pc.mats.length-1)];return hdSprite('ramp3'+mi,64,104,g=>{const CX=32,CY=90,P=(x,y,z)=>[CX+(x-y),CY+(x+y)/2-z],L=23,H0=1.5,H1=26,W=6.6;
  ell(g,CX,CY+4,22,6,'rgba(0,0,0,0.28)');
  const poly4=(a,b,c,d,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();g.strokeStyle=OL;g.lineWidth=.5;g.stroke();};
  // side walls, then the sloping deck, then the near rail
  poly4(P(-W,L,0),P(-W,-L,0),P(-W,-L,H1),P(-W,L,H0),shade(m.sw,.62));
  poly4(P(-W,L,H0),P(-W,-L,H1),P(W,-L,H1),P(W,L,H0),shade(m.sw,1.05));
  for(let i=1;i<14;i++){const t=i/14,y=L-2*L*t,z=H0+(H1-H0)*t,a=P(-W,y,z),b=P(W,y,z);g.strokeStyle='rgba(30,20,12,0.45)';g.lineWidth=.4;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();if(i%3===0){g.strokeStyle='rgba(255,235,200,0.25)';g.beginPath();g.moveTo(a[0]+.5,a[1]-.5);g.lineTo(b[0]+.5,b[1]-.5);g.stroke();}}
  poly4(P(W,L,0),P(W,-L,0),P(W,-L,H1),P(W,L,H0),shade(m.sw,.88));
  g.strokeStyle=shade(m.sw,1.3);g.lineWidth=.7;const a=P(W,L,H0+.2),b=P(W,-L,H1+.2);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();},0,1);}
