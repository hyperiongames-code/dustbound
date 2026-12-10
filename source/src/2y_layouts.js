// ================= v10.36 PURPOSEFUL SITE LAYOUTS =================
// Nothing at a camp, garage or farm is scattered by dice any more. Each site type lays its objects out the way people
// would have: cars parked in bays on concrete, a workshop corner with its locker, toolbox and crates together,
// fuel drums in a row, tents with a footlocker beside each, tyres stacked by the bay they came from.
// Coordinates are relative to the site's top-left tile; (w,h) is the site size; r is a seeded random for which bays are filled.
// Classify any POI by type + random name keywords into a cohesive architectural tag
function poiTagFor(type,name){
  const nm=(name||'').toLowerCase();
  if(type==='railyard'||/rail|freight|siding|switchyard|boxcar|depot/.test(nm))return 'rail';
  if(type==='substation'||/transformer|substation|power|grid|relay/.test(nm))return 'power';
  if(type==='checkpoint'||type==='tower'||type==='bunker'||type==='fieldhosp'||type==='raidercamp'||/outpost|checkpoint|guard|roadblock|watchtower|fort|bastion|bunker|silo|command/.test(nm))return 'outpost';
  if(type==='yard'||type==='rig'||type==='mine'||type==='waterplant'||type==='store'||type==='gas'||/yard|scrap|wreck|works|plant|crusher|supply|mart|hardware|mill|pit/.test(nm))return 'depot';
  return 'homestead';
}

// Compute multi-zone ground & setpiece metadata (rail track row, transformer plinths, maintenance pit, tire ruts, hazards, ambush anchors)
function buildPoiZones(p,r){
  const w=p.w,h=p.h,tag=poiTagFor(p.type,p.name);
  p.tag=tag;
  p.rutX=Math.max(3,Math.min(w-4,Math.floor(w*0.5)+(Math.floor(r()*5)-2)));
  p.hazards=new Set();
  p.ambush=[];
  if(tag==='rail'){
    p.railY=Math.max(5,h-4);
    p.dock={x0:1,y0:Math.max(1,p.railY-4),x1:Math.min(w-2,10),y1:p.railY-2};
  }
  if(tag==='power'){
    p.plinths=[[3,3],[7,3],[3,7],[7,7]].filter(([x,y])=>x+2<w&&y+2<h);
    p.cableY=Math.min(h-4,9);
  }
  if(tag==='depot'&&w>=16&&h>=12&&p.type!=='waterplant'){
    const px0=Math.max(2,Math.floor(w*0.25)),py0=Math.max(3,Math.floor(h*0.42));
    p.pit={x0:px0,y0:py0,w:4,h:3};
  }
  // Localized sludge/toxic hazard pockets in industrial, power, crash, or marsh POIs
  if(tag==='power'||tag==='depot'||p.type==='crash'||p.type==='waterplant'||p.type==='fieldhosp'||p.bi===4||p.bi===6){
    const nh=(p.bi===4||p.bi===6||p.type==='waterplant')?3:1;
    for(let k=0;k<nh;k++){
      const hx=2+Math.floor(r()*Math.max(1,w-4)),hy=2+Math.floor(r()*Math.max(1,h-4));
      if(p.railY&&Math.abs(hy-p.railY)<=1)continue;
      for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++)if(r()<0.75)p.hazards.add((hx+dx)+','+(hy+dy));
    }
  }
  // 2-3 perimeter/corner creature patrol & ambush anchors (world tile coords)
  const corners=[[2,2],[w-3,2],[2,h-3],[w-3,h-3],[Math.floor(w/2),h-2]];
  for(let k=0;k<3;k++){
    const c=corners[Math.floor(r()*corners.length)];
    p.ambush.push([p.x0+c[0],p.y0+c[1]]);
  }
}

function poiLayout(type,w,h,r,p){
  const L=[],cars=(row,xs,prob)=>{for(const x of xs)if(r()<prob)L.push([x,row,r()<.16?'truck':'car']);};
  const tag=p&&p.tag?p.tag:poiTagFor(type,p&&p.name);
  // Helper: place an anchor-based vignette cluster of 3-6 related props around (ax, ay)
  const addVignette=(kind,ax,ay)=>{
    const cl=kind==='cargo'?[[0,0,'pallet_stack'],[1,0,'crate'],[0,1,'barrel'],[2,0,'tarped_cargo'],[1,1,'scrappile']]
      :kind==='mech'?[[0,0,'mech_wreck'],[2,0,'toolbox'],[2,1,'barrel'],[0,2,'tires'],[1,2,'scrappile']]
      :kind==='barricade'?[[0,0,'jersey'],[2,0,'jersey'],[1,1,'sandbag'],[0,1,'barrel'],[3,1,'crate']]
      :kind==='power'?[[0,0,'cable_box'],[1,0,'spool'],[2,0,'toolbox'],[0,1,'barrel'],[1,1,'crate']]
      :[[0,0,'pallet_stack'],[1,0,'barrel'],[1,1,'crate'],[0,1,'tires']];
    for(const[dx,dy,tp]of cl){
      const lx=ax+dx,ly=ay+dy;
      if(lx>=1&&ly>=1&&lx<w-2&&ly<h-2)L.push([lx,ly,tp]);
    }
  };
  if(type==='mine'){const ml=mineLayout(w,h);ml.push([w-5,h-5,'gantry'],[2,h-5,'pallet_stack'],[w-3,2,'yard_light']);return ml;}
  if(type==='rig'){const rl=rigLayout(w,h);rl.push([Math.floor(w/2),2,'gantry'],[2,2,'yard_light'],[w-4,h-3,'tarped_cargo'],[w-6,h-3,'pallet_stack']);return rl;}
  if(type==='gas'){
    cars(h-2,[2,w-9],.75);cars(h-2,[w-6],.45);
    L.push([10,2,'locker'],[10,4,'toolbox'],[11,3,'crate'],[9,6,'tires'],[10,6,'tires']);
    L.push([w-2,2,'barrel'],[w-2,3,'barrel'],[w-2,4,'barrel'],[w-3,h-2,'yard_light'],[1,h-2,'jersey']);
    addVignette('cargo',11,5);
    return L;}
  if(type==='yard'){
    cars(h-3,[1,4,7,10,13],.75);cars(h-6,[1,4],.7);
    const cx=Math.floor(w/2),cy=Math.floor(h/2);
    L.push([w-5,2,'container'],[2,1,'gantry'],[w-3,h-2,'yard_light']);
    L.push([cx+1,cy,'toolbox'],[cx+2,cy,'locker'],[cx+1,cy-1,'crate'],[cx-2,cy,'barrel'],[cx-2,cy-1,'barrel']);
    addVignette('mech',cx+2,cy+1);
    L.push([w-3,1,'tires'],[w-3,2,'tires'],[1,h-2,'jersey'],[3,h-2,'jersey']);
    return L;}
  if(type==='store'){
    cars(h-1,[2,6,10,14],.6);
    L.push([w-3,h-3,'decos'],[w-2,2,'hydrant'],[1,h-3,'yard_light']);
    addVignette('cargo',w-5,h-4);
    return L;}
  if(type==='house'){
    cars(h-1,[3],.55);
    L.push([1,3,'barrel'],[w-2,2,'decoc'],[1,h-3,'pallet_stack'],[w-2,h-3,'tires']);
    return L;}
  if(type==='farm'){
    L.push([w-11,3,'barrel'],[w-12,6,'decow'],[w-12,7,'toolbox'],[w-11,6,'crate']);
    cars(h-3,[w-13],.7);
    L.push([w-3,h-2,'scrappile'],[w-12,2,'tarped_cargo'],[w-13,4,'pallet_stack']);
    if(r()<.75)L.push([w-6,h-3,'wtower']);
    if(r()<.65)L.push([2+Math.floor(r()*Math.max(1,w-17)),2+Math.floor(r()*Math.max(1,h-6)),r()<.5?'mech_wreck':'car']);
    return L;}
  if(type==='bunker'){
    L.push([w-3,h-2,'crate'],[w-2,h-2,'crate'],[w-3,h-3,'pallet_stack'],[1,h-2,'toxbarrel'],[1,h-3,'toxbarrel'],[w-2,2,'yard_light'],[1,2,'cable_box']);
    addVignette('barricade',2,h-3);
    return L;}
  if(type==='crash'){
    const cy=Math.floor(h/2);
    L.push([w-6,cy-1,'plane_nose'],[3,cy-1,'plane_tail'],[Math.floor(w/2)-1,cy+2,'plane_wing']);
    L.push([8,cy-2,'crate'],[10,cy-2,'pallet_stack'],[11,cy,'locker'],[9,cy+1,'medcab'],[6,cy+2,'remains']);
    L.push([4,cy+2,'toxbarrel'],[5,cy-3,'toxbarrel'],[w-8,cy-3,'tarped_cargo'],[w-4,cy+2,'scrappile']);
    for(const x of[2,7,13,w-3])if(r()<.7)L.push([x,cy+(r()<.5?-3:3),'rubble']);
    return L;}
  if(type==='tower'){
    L.push([4,4,'radiomast'],[4,7,'relay'],[2,6,'cable_box'],[6,6,'pallet_stack'],[3,9,'scrappile'],[w-3,h-3,'yard_light']);
    addVignette('power',2,9);
    for(let x=1;x<w-1;x+=2){if(x<w-8)L.push([x,1,'fencex']);if(Math.abs(x-Math.floor(w/2))>1)L.push([x,h-2,'fencex']);}
    for(let y=2;y<h-2;y+=2)if(y!==Math.floor(h/2))L.push([1,y,'fencey']);
    return L;}
  if(type==='waterplant'){
    L.push([10,2,'pumpbank'],[10,5,'pumpbank'],[10,9,'pumpbank'],[10,12,'pumpbank']);
    L.push([w-4,3,'toxbarrel'],[w-4,10,'toxbarrel'],[w-3,7,'cable_box'],[w-5,7,'toolbox'],[4,h-3,'barrel'],[6,h-3,'pallet_stack'],[2,h-3,'medcab'],[w-3,h-3,'yard_light']);
    L.push([2,h-6,'mech_wreck']);
    return L;}
  if(type==='pileup'){
    const cy=Math.floor(h/2);
    L.push([2,cy-2,'truck'],[7,cy-1,'car'],[11,cy-2,'car'],[15,cy-1,'truck']);
    L.push([4,cy+1,'car'],[9,cy+1,'truck'],[14,cy+2,'car']);
    L.push([6,cy-3,'pallet_stack'],[13,cy-3,'medcab'],[3,cy+3,'remains'],[12,cy+3,'toolbox']);
    L.push([1,cy,'jersey'],[w-2,cy,'jersey'],[8,cy+3,'tires'],[16,cy-3,'tarped_cargo']);
    return L;}
  if(type==='checkpoint'){
    L.push([w-5,2,'watchtower'],[w-6,h-4,'jersey'],[w-4,h-4,'sandbag'],[w-2,h-4,'jersey']);
    L.push([3,h-4,'jersey'],[5,h-4,'sandbag'],[9,2,'sandbag'],[11,2,'sandbag'],[w-3,h-2,'yard_light']);
    L.push([9,4,'locker'],[10,4,'medcab'],[11,4,'pallet_stack'],[w-3,6,'barrel'],[w-3,7,'barrel'],[2,h-2,'car']);
    addVignette('cargo',9,6);
    return L;}
  if(type==='substation'){
    // Multi-part high-voltage transformer bay on raised concrete plinths + switchboards + spools + yard floodlight
    const pl=(p&&p.plinths&&p.plinths.length)?p.plinths:[[3,3],[7,3],[3,7],[7,7]];
    for(const[px,py]of pl)L.push([px,py,'transformer_hv']);
    L.push([4,h-3,'spool'],[7,h-3,'spool'],[10,h-3,'cable_box'],[11,h-3,'pallet_stack'],[w-4,h-3,'yard_light']);
    addVignette('power',2,h-4);
    for(let x=1;x<w-1;x+=2){if(x<w-8)L.push([x,1,'fencex']);if(Math.abs(x-Math.floor(w/2))>1)L.push([x,h-2,'fencex']);}
    for(let y=2;y<h-2;y+=2)if(y!==Math.floor(h/2))L.push([1,y,'fencey']);
    return L;}
  if(type==='motel'){
    L.push([2,h-2,'motel_sign'],[w-3,9,'ice_machine'],[w-2,2,'decos'],[w-2,4,'barrel']);
    L.push([w-7,h-5,'diveboard'],[w-9,h-3,'chair'],[w-9,h-5,'chair']);
    cars(h-2,[6,10],.78);
    L.push([3,10,'vending'],[1,h-4,'pallet_stack']);
    return L;}
  if(type==='church'){
    L.push([12,2,'steeple']);
    for(let gy=3;gy<=h-4;gy+=3)for(let gx=15;gx<=w-3;gx+=3)if(r()<.78)L.push([gx,gy,'gravestone']);
    L.push([w-3,2,'deadtree'],[15,h-3,'deadtree'],[w-4,h-3,'remains'],[13,h-4,'crate']);
    for(let x=14;x<w-1;x+=2){L.push([x,1,'fencex']);if(x!==Math.floor((14+w)/2))L.push([x,h-2,'fencex']);}
    for(let y=2;y<h-2;y+=2)L.push([w-2,y,'fencey']);
    return L;}
  if(type==='trailerpark'){
    L.push([2,2,'trailer_a'],[11,2,'trailer_b'],[2,10,'trailer_b']);
    if(w>=24)L.push([11,10,'trailer_a']);
    L.push([w-4,2,'propane_tank'],[8,7,'campfire'],[6,7,'chair'],[10,7,'chair']);
    L.push([7,5,'pallet_stack'],[10,5,'barrel'],[15,7,'tires'],[16,7,'scrappile'],[w-3,9,'toolbox'],[1,h-2,'yard_light']);
    cars(h-2,[3,9,15],.65);
    return L;}
  if(type==='greenhouse'){
    L.push([2,2,'gh_arch'],[2,9,'gh_arch']);
    L.push([9,3,'plant_bench'],[9,6,'plant_bench'],[9,10,'plant_bench']);
    L.push([w-4,h-4,'rain_cistern'],[w-7,h-3,'barrel'],[w-6,h-3,'pallet_stack'],[w-8,h-3,'toolbox']);
    L.push([7,h-2,'deadcrop'],[8,h-2,'deadcrop'],[10,h-2,'bush']);
    for(let x=1;x<w-1;x+=2){if(x<w-10)L.push([x,1,'fencex']);if(x!==Math.floor(w/2))L.push([x,h-2,'fencex']);}
    for(let y=2;y<h-2;y+=2)L.push([1,y,'fencey']);
    return L;}
  if(type==='lookout'){
    L.push([3,2,'fire_tower'],[w-4,h-3,'ranger_sign'],[2,9,'wood_stack'],[6,10,'campfire']);
    L.push([5,8,'pallet_stack'],[6,8,'crate'],[8,10,'chair'],[4,11,'barrel'],[2,h-3,'deadtree'],[w-2,2,'deadtree']);
    cars(h-2,[9],.8);
    return L;}
  if(type==='fieldhosp'){
    L.push([Math.floor(w/2)-1,h-3,'decon_arch']);
    L.push([2,2,'med_tent'],[11,2,'med_tent']);
    L.push([w-6,8,'gen_trailer'],[w-4,4,'toxbarrel'],[w-4,5,'toxbarrel'],[w-3,4,'toxbarrel'],[w-3,h-3,'yard_light']);
    L.push([2,9,'jersey'],[4,9,'sandbag'],[6,9,'jersey'],[w-5,h-3,'sandbag'],[w-3,h-3,'sandbag']);
    L.push([8,7,'medcab'],[9,7,'pallet_stack'],[10,7,'crate'],[4,11,'remains'],[13,9,'truck']);
    return L;}
  if(type==='raidercamp'){
    L.push([w-5,2,'watchtower'],[Math.floor(w/2),3,'raider_totem']);
    L.push([4,h-4,'burn_barrel'],[w-5,h-4,'burn_barrel'],[Math.floor(w/2),Math.floor(h/2),'campfire']);
    L.push([2,3,'tent'],[2,7,'tent'],[w-6,8,'tent'],[w-7,3,'container']);
    L.push([6,4,'glocker'],[7,4,'pallet_stack'],[8,4,'crate'],[6,8,'toolbox'],[9,5,'remains'],[11,9,'scrappile'],[12,9,'tires']);
    for(let x=1;x<w-1;x++){if(Math.abs(x-Math.floor(w/2))>1)L.push([x,h-2,x%3===0?'jersey':'fencex']);if(x>1&&x<w-2)L.push([x,1,'fencex']);}
    for(let y=2;y<h-2;y++){L.push([1,y,'fencey']);L.push([w-2,y,'fencey']);}
    return L;}
  if(type==='railyard'){
    // Continuous freight siding: boxcar & tankcar aligned directly on p.railY, buffer stop, gantry crane & cargo dock vignettes
    const ry=p&&p.railY?p.railY:(h-4);
    L.push([2,ry-1,'boxcar'],[10,ry-1,'tankcar'],[w-3,ry,'rail_stop'],[w-5,ry+1,'rail_signal']);
    L.push([2,2,'gantry'],[7,2,'container'],[w-3,2,'yard_light']);
    addVignette('cargo',2,Math.max(2,ry-4));
    L.push([8,Math.max(2,ry-4),'cable_box'],[9,Math.max(2,ry-4),'toolbox']);
    return L;}
  // Generic fallback for any custom/keyword-tagged POI
  if(tag==='rail'){const ry=p&&p.railY?p.railY:(h-4);L.push([2,ry-1,'boxcar'],[w-3,ry,'rail_stop']);addVignette('cargo',2,2);}
  else if(tag==='power'){L.push([3,3,'transformer_hv'],[7,3,'transformer_hv'],[4,h-3,'cable_box'],[w-3,h-3,'yard_light']);}
  else if(tag==='depot'){L.push([2,2,'gantry'],[w-5,2,'container'],[w-3,h-3,'yard_light']);addVignette('mech',3,h-5);}
  else if(tag==='outpost'){addVignette('barricade',2,h-4);L.push([w-3,h-3,'yard_light']);}
  return L;}

// ---- towns: the same logic around every building, once the whole street is built (so nothing lands in a neighbour's footprint) ----
function townYards(t,r,doorClear){const wr=mulberry(ihash(t.node.i,t.node.j,SEED+641));
  const free=(x,y)=>{const k=x+','+y;if(t.bmap.has(k)||t.feat.has(k)||(doorClear&&doorClear.has(k)))return false;const rd=roadAt(x,y);if(rd&&rd.e<2.5)return false;return true;};
  const put=(cells,type)=>{if(cells.every(c=>free(c[0],c[1]))){const m=[Math.min(...cells.map(c=>c[0])),Math.min(...cells.map(c=>c[1]))];t.feat.set(m[0]+','+m[1],type);for(const c of cells)if(c[0]!==m[0]||c[1]!==m[1])t.feat.set(c[0]+','+c[1],'_');return true;}return false;};
  const one=(x,y,type,vi)=>{if(free(x,y)){const k=x+','+y;t.feat.set(k,type);if(vi!==undefined&&t.fvar)t.fvar.set(k,vi);return true;}return false;};
  for(const b of t.blds){const f=(b.door&&b.door[2])||b.facing,bx=b.x0,by=b.y0,bw=b.w,bh=b.h;
    // cell at depth d out from the wall on side s, a along it
    const at=(s,d,a)=>s==='N'?[bx+a,by-1-d]:s==='S'?[bx+a,by+bh+d]:s==='W'?[bx-1-d,by+a]:[bx+bw+d,by+a];
    const len=s=>s==='N'||s==='S'?bw:bh,opp={N:'S',S:'N',W:'E',E:'W'}[f],sides=[{N:'W',S:'E',W:'N',E:'S'}[f],{N:'E',S:'W',W:'S',E:'N'}[f]];
    const vert=s=>s==='W'||s==='E';
    const doorA=b.door?(vert(f)?b.door[1]-by:b.door[0]-bx):0;
    const car=(s,a,d)=>{const c1=at(s,d,a),c2=at(s,d,a+1);return put([c1,c2],vert(s)?'carv':'car');};
    const cluster=(s,a0)=>{ // a workshop corner: locker, toolbox and crate together, drums and tyres beside them
      const L=len(s);if(a0+4>L)return false;const c=(d,a)=>at(s,d,a0+a);
      if(!free(...c(0,0))||!free(...c(0,1)))return false;
      one(...c(0,0),'locker');one(...c(0,1),'toolbox');one(...c(0,2),'crate');one(...c(1,0),'barrel');one(...c(1,1),'barrel');if(wr()<.6)one(...c(1,3),'tires');if(wr()<.5)one(...c(0,3),'scrappile');return true;};
    if(b.kind==='house'){
      if(wr()<.45)car(f,Math.max(0,Math.min(len(f)-2,doorA+2+Math.floor(wr()*2))),0)||car(f,Math.max(0,doorA-3),0);
      one(...at(sides[wr()<.5?0:1],0,Math.floor(len(sides[0])*.3)),'barrel');
      if(wr()<.5)one(...at(opp,0,1+Math.floor(wr()*Math.max(1,len(opp)-2))),'decoc');}
    else if(b.kind==='store'){
      one(...at(f,0,Math.max(0,doorA+(wr()<.5?2:-2))),'decos',wr()<.5?12:10);
      if(wr()<.4)car(f,Math.max(0,Math.min(len(f)-2,doorA+3)),1);}
    else if(b.kind==='workshop'){for(const s of[sides[0],sides[1],opp])if(cluster(s,1+Math.floor(wr()*2)))break;}
    else if(b.kind==='gas'){for(const s of[sides[0],sides[1]])if(cluster(s,1))break;car(f,Math.max(0,doorA-4),3);}
    else if(b.kind==='clinic'||b.kind==='hospital'){if(wr()<.5)put([at(f,1,Math.max(0,doorA+2)),at(f,1,Math.max(0,doorA+3)),at(f,1,Math.max(0,doorA+4))],vert(f)?'truckv':'truck');}
    else if(b.kind==='police'){car(f,Math.max(0,doorA-4),1);car(f,Math.min(len(f)-2,doorA+3),1);}
    else if(b.kind==='firestation'){put([at(f,1,Math.max(0,doorA+2)),at(f,1,Math.max(0,doorA+3)),at(f,1,Math.max(0,doorA+4))],vert(f)?'truckv':'truck');one(...at(f,0,Math.max(0,doorA-2)),'hydrant');}
    else if(b.kind==='factory'){one(...at(sides[0],1,2),'smokestack');one(...at(sides[1],1,2),'transformer');for(const s of[opp,sides[1]])if(cluster(s,1))break;}
    else if(b.kind==='church'){one(...at(f,0,Math.max(0,doorA-3)),'steeple');for(let g=1;g<len(sides[0])-1;g+=3)one(...at(sides[0],1,g),'gravestone');}
    else if(b.kind==='motel'){one(...at(f,1,Math.max(0,doorA-3)),'motel_sign');one(...at(f,0,Math.min(len(f)-1,doorA+2)),'ice_machine');car(f,Math.max(0,doorA+3),1);}
    else if(b.kind==='school'){one(...at(f,0,Math.max(0,doorA-2)),'decos',10);one(...at(sides[0],1,2),'deadtree');}
  }
  // '_' cells only reserve the space of two-tile vehicles
  for(const[k,v]of t.feat)if(v==='_')t.feat.delete(k);}
