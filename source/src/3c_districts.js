// ================= v10.9 / v10.133 TOWN ARCHETYPES, STREETS & DISTRICTS =================
// Each town rolls a distinct archetype (Quarantine Zone, Highway Crossroads, Industrial Town, Old Suburb,
// Ghost Town, Fortified Garrison) with its own footprint shape, street block size, district mix, civic plaza
// centerpiece, landmark pool, and perimeter style (walled, unwalled, shattered, or garrisoned).
const STREET_S=22;
const TOWN_ARCH={
  quarantine:{label:'Quarantine Zone',wall:1,streetS:22,drop:.06,plaza:.50,lm:['hospital','police','market','firestation'],ax:[.94,1.06],ay:[.94,1.06]},
  crossroads:{label:'Highway Crossroads',wall:0,streetS:20,drop:.22,plaza:.45,lm:['motel','market','firestation','church'],ax:[1.15,1.26],ay:[.72,.84]},
  industrial:{label:'Industrial Town',wall:0,streetS:25,drop:.14,plaza:.65,lm:['factory','firestation','police','market'],ax:[1.04,1.16],ay:[.84,.96]},
  suburban:  {label:'Old Suburb',wall:0,streetS:19,drop:.12,plaza:.80,lm:['school','church','hospital','firestation'],ax:[.94,1.08],ay:[.92,1.06]},
  ghost:     {label:'Ghost Town',wall:2,streetS:22,drop:.28,plaza:.55,lm:['church','motel','school','market'],ax:[.88,1.06],ay:[.88,1.06]},
  garrison:  {label:'Fortified Garrison',wall:3,streetS:23,drop:.08,plaza:.75,lm:['police','hospital','firestation','factory'],ax:[.94,1.06],ay:[.94,1.06]}
};
function townBoxFor(t){
  if(t.box)return t.box;
  const rx=t.rx||Math.max(18,Math.round(t.R*.85)),ry=t.ry||Math.max(18,Math.round(t.R*.85));
  return{x0:Math.round(t.node.x-rx),y0:Math.round(t.node.y-ry),x1:Math.round(t.node.x+rx),y1:Math.round(t.node.y+ry)};
}
function townStreets(t){if(t.streets)return t.streets;const n=t.node,r=mulberry(ihash(n.i,n.j,SEED+451)),A=TOWN_ARCH[t.arch]||TOWN_ARCH.quarantine,S=t.streetS||A.streetS||STREET_S,out=[];
  const bx=townBoxFor(t),rx=Math.max(16,(bx.x1-bx.x0)/2),ry=Math.max(16,(bx.y1-bx.y0)/2);
  const K=Math.ceil(Math.max(rx,ry)/S)+1,ox=n.x+(r()-.5)*S*.6,oy=n.y+(r()-.5)*S*.6;
  // highway polylines through the town, to keep side streets from doubling them
  const hw=[];for(const ln of townLines(n))for(const p of ln.pts)if(Math.hypot(p[0]-n.x,p[1]-n.y)<t.R+8)hw.push(p);
  const nearHw=(x,y)=>hw.some(p=>Math.abs(p[0]-x)<7&&Math.abs(p[1]-y)<7);
  const keys=new Set();t.grid={ox,oy,K,S,keys};
  const drop=A.drop||.06;
  const add=(ax,ay,bx_,by_,key)=>{const mx=(ax+bx_)/2,my=(ay+by_)/2;if(mx<bx.x0+2||mx>bx.x1-2||my<bx.y0+2||my>bx.y1-2)return;if(nearHw(mx,my)&&r()<.85)return;if(r()<drop)return;out.push([ax,ay,bx_,by_,1.6]);keys.add(key);};
  for(let a=-K;a<=K;a++)for(let b=-K;b<K;b++){add(ox+a*S,oy+b*S,ox+a*S,oy+(b+1)*S,'v'+a+','+b);add(ox+b*S,oy+a*S,ox+(b+1)*S,oy+a*S,'h'+b+','+a);}
  // clip streets cleanly inside the town's bounding box
  for(const s of out)for(const e of[0,2]){s[e]=clamp(s[e],bx.x0+2,bx.x1-2);s[e+1]=clamp(s[e+1],bx.y0+2,bx.y1-2);}
  t.streets=out.filter(s=>Math.hypot(s[2]-s[0],s[3]-s[1])>5);return t.streets;}
const DISTRICT={
  downtown:{kinds:[['store',5.5],['clinic',1.3],['workshop',.5],['house',.5],['motel',.45]],w:[7,11],h:[7,10],gap:[1,1]},
  residential:{kinds:[['house',12],['store',1.1],['clinic',.25],['workshop',.25],['church',.22]],w:[7,8],h:[7,9],gap:[1,1]},
  industrial:{kinds:[['workshop',5.2],['store',1.1],['gas',.7],['depot',.8],['house',.4]],w:[8,13],h:[7,10],gap:[1,2]},
  garrison:{kinds:[['bunker',2.4],['workshop',2.6],['store',1.4],['clinic',1.1],['house',1.4]],w:[7,11],h:[7,10],gap:[1,1]}};
function districtAt(t,x,y){
  const arch=t.arch||'quarantine';
  const d=Math.hypot(x-t.node.x,y-t.node.y)/t.R;
  if(arch==='garrison')return d<.42?'garrison':(fbm(x/34,y/34,SEED+457,2)<.5?'garrison':'industrial');
  if(arch==='industrial')return d<.26?'downtown':(fbm(x/36,y/36,SEED+457,2)<.72?'industrial':'residential');
  if(arch==='suburban')return d<.24?'downtown':'residential';
  if(arch==='crossroads'){const rd=roadAt(x,y);if(rd&&rd.e<12&&rd.hw>=2.0)return 'downtown';return d<.35?'downtown':'residential';}
  if(d<(t.small?.32:.42))return 'downtown';if(t.small)return 'residential';
  return fbm(x/38,y/38,SEED+457,2)<.37?'industrial':'residential';}
// fill the town's street blocks with rows of lots facing their streets (rows back onto each other mid-block)
function fillBlocks(t,place,r){const G=t.grid;if(!G)return;const{ox,oy,K,S,keys}=G,n=t.node,E=1.6+1.3;// building front sits right behind the sidewalk
  for(let a=-K;a<K;a++)for(let b=-K;b<K;b++){const X0=ox+a*S,Y0=oy+b*S,X1=X0+S,Y1=Y0+S;if(Math.hypot(X0+S/2-n.x,Y0+S/2-n.y)>t.R+2)continue;
    const N=keys.has('h'+a+','+b),So=keys.has('h'+a+','+(b+1)),W=keys.has('v'+a+','+b),Ea=keys.has('v'+(a+1)+','+b);if(!N&&!So&&!W&&!Ea)continue;
    const ix0=X0+(W?E:1),ix1=X1-(Ea?E:1),iy0=Y0+(N?E:1),iy1=Y1-(So?E:1);
    const horiz=(N||So)&&(!(W||Ea)||r()<.6);// rows run along x (facing N/S) or along y (facing W/E)
    const rows=horiz?[[iy0,'N',N],[iy1,'S',So]]:[[ix0,'W',W],[ix1,'E',Ea]];const depthAll=horiz?iy1-iy0:ix1-ix0,half=Math.floor((depthAll-2)/2);
    for(const[edge,face,has]of rows){if(!has&&depthAll<13)continue;let cur=horiz?ix0:iy0;const end=horiz?ix1:iy1;
      while(cur+6<=end){const mx=horiz?cur+4:(face==='W'?edge+3:edge-3),my=horiz?(face==='N'?edge+3:edge-3):cur+4,Z=DISTRICT[districtAt(t,mx,my)];
        let along=Z.w[0]+Math.floor(r()*(Z.w[1]-Z.w[0]+1));if(cur+along>end)along=Math.floor(end-cur);if(along<6)break;
        const depth=Math.max(6,Math.min(half,Z.h[0]+Math.floor(r()*(Z.h[1]-Z.h[0]+1))));const kind=pickW(r(),Z.kinds);
        let x0,y0,w,h;if(horiz){w=along;h=depth;x0=Math.round(cur);y0=Math.round(face==='N'?edge:edge-depth);}else{w=depth;h=along;y0=Math.round(cur);x0=Math.round(face==='W'?edge:edge-depth);}
        const ok=place(x0,y0,w,h,face,kind==='gas'?'workshop':kind);cur+=ok?along+Z.gap[0]+Math.floor(r()*(Z.gap[1]-Z.gap[0]+1)):1;}}}}

// ================= v10.128 CONTINUOUS RECTILINEAR QUARANTINE TOWNS =================
// Axis-aligned rectilinear town bounding box (t.box), continuous unbroken perimeter fence + 90-degree corners,
// road-anchored quarantine gate checkpoints, unbroken sidewalks, structured infill lots, and narrow back alleys.
const TOWN_RING_W=5;
function inTownBox(t,x,y){const b=t.box;return b?x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1:Math.hypot(x-t.node.x,y-t.node.y)<t.R;}
function townRingAt(tx,ty){const i0=Math.round(tx/NC),j0=Math.round(ty/NC);
  for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){const n=node(i,j);if(!n.town)continue;
    const t=n.town,bx=townBoxFor(t);
    const inCore=tx>=bx.x0&&tx<=bx.x1&&ty>=bx.y0&&ty<=bx.y1;
    if(!inCore&&tx>=bx.x0-TOWN_RING_W&&tx<=bx.x1+TOWN_RING_W&&ty>=bx.y0-TOWN_RING_W&&ty<=bx.y1+TOWN_RING_W)return t;}
  return null;}

function townDoorClear(t){const S=new Set();
  for(const b of t.blds){if(!b.door)continue;const[fx,fy]=FACE[b.door[2]];
    for(const[cx,cy]of b.doorCells){S.add(cx+','+cy);S.add((cx+fx)+','+(cy+fy));S.add((cx+fx*2)+','+(cy+fy*2));
      S.add((cx+fx+(fy?1:0))+','+(cy+fy+(fx?1:0)));S.add((cx+fx-(fy?1:0))+','+(cy+fy-(fx?1:0)));}}
  return S;}

// Continuous rectilinear perimeter wall along t.box, interrupted ONLY by:
//   (1) Main road entry gateways (qgate posts + anchored Jersey barriers/sandbags + jackknifed wreck + qsign + 2-tile breach)
//   (2) 2-3 rare 1-2 tile breach holes flanked by knocked-down fence posts & rubble (qbreach)
function genTownPerimeterAndGates(t,r,doorClear,noBlock){
  const{x0,y0,x1,y1}=t.box,pm=t.pmat||3;
  const A=TOWN_ARCH[t.arch]||TOWN_ARCH.quarantine,wallMode=A.wall|0; // 0=unwalled, 1=quarantine, 2=shattered ghost, 3=fortified garrison
  t.checks=[];
  const free=(x,y)=>{const k=x+','+y;return !t.bmap.has(k)&&!doorClear.has(k)&&!noBlock.has(k)&&!t.feat.has(k)&&(typeof riverInfo!=='function'||riverInfo(x,y).kind===0);};
  const isRoadCell=(x,y)=>{const rd=roadAt(x,y);return !!(rd&&rd.e<0.85);};
  // 4 corners: 0=NW(x0,y0), 1=NE(x1,y0), 2=SE(x1,y1), 3=SW(x0,y1)
  const corners=[[x0,y0,0],[x1,y0,1],[x1,y1,2],[x0,y1,3]];
  const cornerKeys=new Set();
  if(wallMode>=1){
    for(const[cx,cy,qc]of corners){const k=cx+','+cy;cornerKeys.add(k);
      if(wallMode===2&&r()<.45)continue;
      if(!t.bmap.has(k)&&!isRoadCell(cx,cy)&&(typeof riverInfo!=='function'||riverInfo(cx,cy).kind===0)){
        t.feat.set(k,'qcorner');t.qc.set(k,qc);t.fm.set(k,pm);}}
  }
  // Garrison towns get elevated corner watchtowers tucked inside their fortified perimeter!
  if(wallMode===3){
    const wSpots=[[x0+2,y0+2],[x1-4,y0+2],[x1-4,y1-4],[x0+2,y1-4]];
    for(const[wx,wy]of wSpots){
      if(r()<.75&&free(wx,wy)&&free(wx+1,wy)&&free(wx,wy+1)&&free(wx+1,wy+1)&&!isRoadCell(wx,wy)){
        t.feat.set(wx+','+wy,'watchtower');
        noBlock.add((wx+1)+','+wy);noBlock.add(wx+','+(wy+1));noBlock.add((wx+1)+','+(wy+1));
      }
    }
  }
  // 4 straight edges: [horiz, fixedCoord, sStart, sEnd, outDx, outDy]
  const edges=[
    [true, y0, x0+1, x1-1,  0, -1],
    [true, y1, x0+1, x1-1,  0,  1],
    [false,x0, y0+1, y1-1, -1,  0],
    [false,x1, y0+1, y1-1,  1,  0]];
  const pt=(horiz,fc,s)=>horiz?[s,fc]:[fc,s];
  let breachBudget=t.small?2:t.big?4:3;
  for(let ei=0;ei<4;ei++){
    const[horiz,fc,s0,s1,odx,ody]=edges[ei],fenceType=horiz?'fencex':'fencey';
    // 1. Find contiguous road-crossing spans along this straight perimeter edge
    const spans=[];let cur=null;
    for(let s=s0;s<=s1;s++){
      const[x,y]=pt(horiz,fc,s);
      if(isRoadCell(x,y)){if(!cur)cur=[s,s];else cur[1]=s;}
      else if(cur){spans.push(cur);cur=null;}
    }
    if(cur)spans.push(cur);
    const gates=[];
    for(const sp of spans){if(gates.length&&sp[0]-gates[gates.length-1][1]<=2)gates[gates.length-1][1]=sp[1];else gates.push(sp);}
    const skip=new Set();
    // 2. Road entry signs (every town) + quarantine/garrison checkpoints (walled towns only)
    for(const[ga,gb]of gates){
      const mid=Math.round((ga+gb)/2),[mx,my]=pt(horiz,fc,mid);
      // Per-town Welcome sign on the right-hand incoming shoulder, perpendicular to the highway
      const rightDir=horiz?ody:-odx,signOrient=horiz?'u':'v';
      let signPlaced=false;
      for(const side of[rightDir,-rightDir]){
        for(const outD of[2,3,1]){
          for(const latOff of[2,3]){
            const sgnS=side>0?gb+latOff:ga-latOff;
            if(sgnS<s0||sgnS>s1)continue;
            const[sx,sy]=pt(horiz,fc,sgnS),qsx=sx+odx*outD,qsy=sy+ody*outD,qk=qsx+','+qsy;
            if(free(qsx,qsy)&&!isRoadCell(qsx,qsy)){
              t.feat.set(qk,'qsign');
              if(t.qsign)t.qsign.set(qk,{name:t.name,seed:t.seed||ihash(t.node.i,t.node.j,SEED+402),orient:signOrient});
              noBlock.add(qk);signPlaced=true;break;
            }
          }
          if(signPlaced)break;
        }
        if(signPlaced)break;
      }
      if(wallMode===0)continue; // unwalled open towns: road enters cleanly with welcome sign only!
      t.checks.push({x:mx,y:my,tx:mx,ty:my});
      for(const gs of[ga-1,gb+1]){if(gs>=s0&&gs<=s1){const[gx,gy]=pt(horiz,fc,gs),gk=gx+','+gy;
        skip.add(gs);if(!t.bmap.has(gk)&&!doorClear.has(gk)){t.feat.set(gk,'qgate');}}}
      const spanW=gb-ga+1,gap0=spanW>=4?ga+Math.max(1,Math.floor((spanW-2)/2)+(r()<.5?0:1)):ga;
      const gap1=Math.min(gb,gap0+1);
      for(let s=gap0;s<=gap1;s++)for(let d=-2;d<=2;d++){const[bx,by]=pt(horiz,fc,s);noBlock.add((bx+odx*d)+','+(by+ody*d));}
      for(let s=ga;s<=gb;s++){
        skip.add(s);const[bx,by]=pt(horiz,fc,s),bk=bx+','+by;
        if(s>=gap0&&s<=gap1){if(r()<.35&&!t.feat.has(bk))t.feat.set(bk,'rubble');continue;}
        if(!t.bmap.has(bk)&&!doorClear.has(bk))t.feat.set(bk,wallMode===3?'sandbag':(((s-ga)&1)===0?'barricade':'sandbag'));
      }
      const wSide=(gap0-ga)>(gb-gap1)?-1:1,ws=wSide<0?ga:gb-1;
      const[wx0,wy0]=pt(horiz,fc,ws),wx=wx0+odx*2,wy=wy0+ody*2;
      const wreck=r()<.55?(horiz?'truck':'truckv'):(horiz?'car':'carv');
      const ww=wreck==='truck'?3:wreck==='car'?2:1,wh=wreck==='truckv'?3:wreck==='carv'?2:1;
      let wok=true;for(let j=0;j<wh&&wok;j++)for(let i=0;i<ww&&wok;i++)if(!free(wx+i,wy+j))wok=false;
      if(wok){t.feat.set(wx+','+wy,wreck);for(let j=0;j<wh;j++)for(let i=0;i<ww;i++)if(i||j)noBlock.add((wx+i)+','+(wy+j));}
      const[rx0,ry0]=pt(horiz,fc,gap0),rx=rx0-odx*2+(horiz?-1:0),ry=ry0-ody*2+(horiz?0:-1);
      if(free(rx,ry))t.feat.set(rx+','+ry,'remains');
      const[cx0,cy0]=pt(horiz,fc,Math.min(s1,gb+1)),crx=cx0-odx*2,cry=cy0-ody*2;
      if(free(crx,cry)&&!isRoadCell(crx,cry))t.feat.set(crx+','+cry,'crate');
    }
    if(wallMode===0)continue;
    // 3. Breach holes
    if(breachBudget>0&&r()<.75){
      const cands=[];
      for(let s=s0+5;s<=s1-6;s++){
        let ok=true;for(let q=-3;q<=4;q++)if(skip.has(s+q)){ok=false;break;}
        const[x,y]=pt(horiz,fc,s);if(ok&&!t.bmap.has(x+','+y))cands.push(s);}
      if(cands.length){
        const bs=cands[Math.floor(r()*cands.length)],bw=r()<.55?2:1;
        for(let q=0;q<bw;q++){skip.add(bs+q);const[bx,by]=pt(horiz,fc,bs+q);
          for(let d=-1;d<=1;d++)noBlock.add((bx+odx*d)+','+(by+ody*d));
          if(!t.bmap.has(bx+','+by)){t.feat.set(bx+','+by,'qbreach');if(horiz&&t.qbX)t.qbX.add(bx+','+by);}}
        breachBudget--;}}
    // 4. Perimeter fencing (full for quarantine/garrison, shattered fragments for ghost towns)
    for(let s=s0;s<=s1;s++){
      if(skip.has(s))continue;
      const[x,y]=pt(horiz,fc,s),k=x+','+y;
      if(cornerKeys.has(k)||t.bmap.has(k)||doorClear.has(k)||noBlock.has(k))continue;
      if(typeof riverInfo==='function'&&riverInfo(x,y).kind>0)continue;
      if(wallMode===2){
        const n_=fbm(x/7,y/7,SEED+499,2);
        if(n_<.46){if(n_>.38)t.feat.set(k,'rubble');continue;}
      }
      t.feat.set(k,fenceType);t.fm.set(k,wallMode===3?4:pm);}}}

// Civic Plaza / Town Centerpiece generator (runs after buildings & perimeter, inside reserved t.plaza!)
function genTownPlaza(t,r,doorClear,noBlock){
  const pl=t.plaza;if(!pl)return;
  const{x0,y0,w,h}=pl,cx=x0+Math.floor(w/2),cy=y0+Math.floor(h/2),arch=t.arch||'quarantine';
  const put=(x,y,tp)=>{const k=x+','+y,o=OBJ[tp];if(!o)return false;const ow=o.w||1,oh=o.h||1;
    for(let j=0;j<oh;j++)for(let i=0;i<ow;i++){const kk=(x+i)+','+(y+j),rd=roadAt(x+i,y+j);
      if(t.bmap.has(kk)||t.feat.has(kk)||doorClear.has(kk)||noBlock.has(kk)||(rd&&rd.e<0.8))return false;}
    t.feat.set(k,tp);for(let j=0;j<oh;j++)for(let i=0;i<ow;i++)if(i||j)noBlock.add((x+i)+','+(y+j));return true;};
  // Mark plaza tiles in lotKind so tileAt gives them crisp civic paving / park lawn!
  const lk=arch==='suburban'?'plaza_park':arch==='ghost'?'ruin':arch==='industrial'?'scrap':'plaza';
  for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){
    const k=x+','+y,rd=roadAt(x,y);if(t.bmap.has(k)||(rd&&rd.e<0.5))continue;
    t.lotKind.set(k,lk);
  }
  if(arch==='suburban'||arch==='quarantine'){
    // Civic park / memorial square with Gazebo or Bronze Monument, corner lamps, trees & benches
    const useGaz=(arch==='suburban'&&r()<.62)||(arch==='quarantine'&&r()<.25);
    put(cx-1,cy-1,useGaz?'gazebo':'plaza_monument');
    put(x0+1,y0+1,'lamp');put(x0+w-2,y0+1,'lamp');put(x0+1,y0+h-2,'lamp');put(x0+w-2,y0+h-2,'lamp');
    put(cx-3,cy,'chair');put(cx+3,cy,'chair');put(cx,cy+3,'chair');
    if(arch==='suburban'){put(x0+2,y0+2,'deadtree');put(x0+w-3,y0+h-3,'deadtree');put(x0+w-3,y0+2,'bush');put(x0+2,y0+h-3,'bush');}
    else{put(x0+2,y0+h-2,'crate');put(x0+w-3,y0+2,'remains');}
  }else if(arch==='garrison'){
    // Military staging yard: FEMA med tent, generator trailer, sandbags & crates
    put(x0+2,y0+2,'med_tent');put(x0+w-5,y0+2,'gen_trailer');
    put(cx-2,y0+h-2,'sandbag');put(cx,y0+h-2,'sandbag');put(cx+2,y0+h-2,'sandbag');
    put(x0+2,y0+h-3,'glocker');put(x0+3,y0+h-3,'crate');put(x0+w-3,y0+h-3,'barrel');
  }else if(arch==='industrial'){
    // Foundry yard: towering smokestack, transformers, cable spools & working Scrap Forge!
    put(x0+2,y0+2,'smokestack');put(x0+w-4,y0+2,'transformer');put(x0+w-4,y0+5,'transformer');
    put(cx,cy+1,'forge');put(cx+2,cy+1,'toolbox');put(cx-2,cy+2,'spool');put(cx+2,cy+3,'crate');
    put(x0+2,y0+h-2,'scrappile');put(x0+4,y0+h-2,'barrel');
  }else if(arch==='ghost'){
    // Burned-out squatter ruin camp inside the ghost town center
    put(cx,cy,'campfire');put(cx-3,cy-2,'burn_barrel');put(cx+3,cy+2,'burn_barrel');
    put(cx-3,cy+2,'tent');put(cx+2,cy-3,'raider_totem');
    put(cx+1,cy+2,'crate');put(cx-2,cy,'remains');put(x0+1,y0+1,'rubble');put(x0+w-2,y0+h-2,'rubble');
  }else{
    // Crossroads highway plaza: neon motel/diner pylon, monument, vending & parked truck
    put(cx-1,cy-1,'plaza_monument');put(x0+1,y0+h-2,'motel_sign');
    put(x0+w-3,y0+1,'lamp');put(x0+1,y0+1,'lamp');put(x0+w-4,y0+h-3,'truck');put(x0+w-2,y0+3,'crate');
  }
}

// Convert remaining empty pockets inside t.box into structured urban lots (fenced parking, walled scrapyard, ruined foundation)
function genTownLots(t,r,doorClear,noBlock){
  const{x0,y0,x1,y1}=t.box,occ=(x,y)=>{const k=x+','+y,rd=roadAt(x,y);
    return t.bmap.has(k)||doorClear.has(k)||noBlock.has(k)||t.feat.has(k)||(t.lot&&t.lot.has(k))||t.lotKind.has(k)||(rd&&rd.e<1.4)||(typeof riverInfo==='function'&&riverInfo(x,y).kind>0);};
  for(let ly=y0+2;ly<=y1-7;ly+=3)for(let lx=x0+2;lx<=x1-7;lx+=3){
    const lw=6+Math.floor(r()*4),lh=6+Math.floor(r()*4);
    if(lx+lw>x1-1||ly+lh>y1-1)continue;
    let clear=true;for(let y=ly;y<ly+lh&&clear;y++)for(let x=lx;x<lx+lw&&clear;x++)if(occ(x,y))clear=false;
    if(!clear)continue;
    const arch=t.arch||'quarantine',rr_=r();
    const kind=arch==='ghost'?(rr_<.18?'park':rr_<.36?'scrap':'ruin'):arch==='industrial'?(rr_<.25?'park':rr_<.82?'scrap':'ruin'):arch==='suburban'?(rr_<.65?'park':rr_<.8?'ruin':'scrap'):(rr_<.42?'park':rr_<.74?'scrap':'ruin'),fm=kind==='scrap'?4:3;
    const gateSide=Math.floor(r()*4),gatePos=Math.floor(((gateSide<2?lw:lh)-2)/2);
    for(let y=ly;y<ly+lh;y++)for(let x=lx;x<lx+lw;x++){
      const k=x+','+y;t.lotKind.set(k,kind);
      const onN=y===ly,onS=y===ly+lh-1,onW=x===lx,onE=x===lx+lw-1;
      if(kind!=='ruin'&&(onN||onS||onW||onE)){
        const isGate=(gateSide===0&&onN&&x>=lx+gatePos&&x<=lx+gatePos+1)||(gateSide===1&&onS&&x>=lx+gatePos&&x<=lx+gatePos+1)||(gateSide===2&&onW&&y>=ly+gatePos&&y<=ly+gatePos+1)||(gateSide===3&&onE&&y>=ly+gatePos&&y<=ly+gatePos+1);
        if(isGate){
          const isFirst=(gateSide<2&&x===lx+gatePos)||(gateSide>=2&&y===ly+gatePos);
          if(isFirst&&fm===3){t.feat.set(k,'qopen');if(gateSide<2&&t.qbX)t.qbX.add(k);}
          continue;}
        if((onN||onS)&&(onW||onE)){const qc=onN?(onW?0:1):(onW?3:2);t.feat.set(k,'qcorner');t.qc.set(k,qc);t.fm.set(k,fm);}
        else{t.feat.set(k,(onN||onS)?'fencex':'fencey');t.fm.set(k,fm);}}}
    // Populate interior of structured lot
    if(kind==='park'){
      const cx=lx+2,cy=ly+2;if(!t.feat.has(cx+','+cy))t.feat.set(cx+','+cy,r()<.5?'car':'carv');
      if(lw>=8&&!t.feat.has((lx+lw-3)+','+(ly+lh-3)))t.feat.set((lx+lw-3)+','+(ly+lh-3),'lamp');
      const dx=lx+1,dy=ly+1,dk=dx+','+dy;if(r()<.55&&!t.feat.has(dk)){t.feat.set(dk,'decos');if(t.fvar)t.fvar.set(dk,11);}// corner dumpster in parking lot
    }else if(kind==='scrap'){
      for(let q=0;q<4;q++){const px=lx+1+Math.floor(r()*(lw-2)),py=ly+1+Math.floor(r()*(lh-2)),pk=px+','+py;
        if(!t.feat.has(pk)){const p=pick2(r,['scrappile','barrel','tires','crate','decow','decos']);t.feat.set(pk,p);
          if(p==='decow'&&t.fvar)t.fvar.set(pk,9);// pallet
          if(p==='decos'&&t.fvar)t.fvar.set(pk,11);}}// dumpster
    }else{
      for(let q=0;q<4;q++){const px=lx+1+Math.floor(r()*(lw-2)),py=ly+1+Math.floor(r()*(lh-2)),pk=px+','+py;
        if(!t.feat.has(pk))t.feat.set(pk,q<2?'rubble':'weeds');}}}}

function genTownAlleys(t,r,doorClear,noBlock){
  const{x0,y0,x1,y1}=t.box;
  const hasB=(x,y)=>t.bmap.has(x+','+y);
  for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++){
    const key=x+','+y;
    if(t.bmap.has(key)||(t.lot&&t.lot.has(key))||t.lotKind.has(key))continue;
    const rd=roadAt(x,y);if(rd&&rd.e<2.5)continue;
    const bx=(hasB(x-1,y)||hasB(x-2,y))&&(hasB(x+1,y)||hasB(x+2,y));
    const by=(hasB(x,y-1)||hasB(x,y-2))&&(hasB(x,y+1)||hasB(x,y+2));
    if(!bx&&!by)continue;
    t.alley.add(key);
    if(doorClear.has(key)||noBlock.has(key)||t.feat.has(key))continue;
    const hh=hash(x,y,SEED+491);
    const hugN=hasB(x,y-1)&&!hasB(x,y+1)&&!t.feat.has(x+','+(y+1));
    const hugW=hasB(x-1,y)&&!hasB(x+1,y)&&!t.feat.has((x+1)+','+y);
    if((hugN||hugW)&&hh<.13){
      if(hh<.028){t.feat.set(key,'decos');if(t.fvar)t.fvar.set(key,11);}// dumpster
      else if(hh<.058){t.feat.set(key,'barrel');}
      else if(hh<.082){t.feat.set(key,'decow');if(t.fvar)t.fvar.set(key,9);}// pallet
      else if(hh<.102){t.feat.set(key,'crate');}
      else if(hh<.118){t.feat.set(key,'tires');}
      else{t.feat.set(key,'scrappile');}
    }else if(hh>.82){
      t.webs.add(key);
      if(hh>.92)t.feat.set(key,'rubble');}}}

function genTownOutskirts(t,r,noBlock){
  const{x0,y0,x1,y1}=t.box,nWrecks=t.small?2:t.big?5:3;
  for(let i=0;i<nWrecks;i++){const side=Math.floor(r()*4),pad=2+Math.floor(r()*3);
    let x,y;if(side===0){x=x0+Math.floor(r()*(x1-x0));y=y0-pad;}else if(side===1){x=x0+Math.floor(r()*(x1-x0));y=y1+pad;}else if(side===2){x=x0-pad;y=y0+Math.floor(r()*(y1-y0));}else{x=x1+pad;y=y0+Math.floor(r()*(y1-y0));}
    const vert=r()<.5,tp=vert?'carv':'car',ww=vert?1:2,wh=vert?2:1;
    let ok=true;for(let j=0;j<wh&&ok;j++)for(let q=0;q<ww&&ok;q++){const k=(x+q)+','+(y+j),rd=roadAt(x+q,y+j);
      if(t.bmap.has(k)||t.feat.has(k)||noBlock.has(k)||(rd&&rd.e<1.8)||(typeof riverInfo==='function'&&riverInfo(x+q,y+j).kind>0))ok=false;}
    if(ok)t.feat.set(x+','+y,tp);}}

// ================= TOWN SURFACE MASK & CONTEXTUAL PROP PLACEMENT =================
// Strict separation of road vs sidewalk, rule-based intersection stop signs, grid-aligned curb poles/lamps,
// same-sidewalk-run power lines, and contextual clustering (curbside / wall-side / alley & lot).
const TOWN_SURF={ROAD:1,SIDEWALK:2,CURB:4,CORNER:8,WALL:16,ALLEY:32,LOT:64,YARD:128};
// Allowed surface rules per prop type (audited before spawning):
//   road: vehicles, deliberate roadblock barricades/sandbags, flat debris only — NEVER upright furniture
//   sign: sidewalk corner tile immediately adjacent to a 3-way/4-way intersection ONLY
//   pole: outer curb edge of sidewalk, skipping intersection corners & crosswalks
//   lamp: outer curb edge of sidewalk (skipping corners) OR parking lot interior
//   hydrant: outer curb edge of sidewalk (skipping corners)
//   vending / wall trash can / wall crate: tucked against building wall (never on road, never blocking doors)
//   barrel / tires / scrappile / dumpster / pallet: alleys, fenced yards, and lots ONLY
const PROP_SURF={
  sign:     {req:TOWN_SURF.SIDEWALK|TOWN_SURF.CURB|TOWN_SURF.CORNER, forbid:TOWN_SURF.ROAD},
  midSign:  {req:TOWN_SURF.SIDEWALK|TOWN_SURF.CURB, forbid:TOWN_SURF.ROAD|TOWN_SURF.CORNER},
  pole:     {req:TOWN_SURF.SIDEWALK|TOWN_SURF.CURB, forbid:TOWN_SURF.ROAD|TOWN_SURF.CORNER},
  lamp:     {req:TOWN_SURF.SIDEWALK|TOWN_SURF.CURB, forbid:TOWN_SURF.ROAD|TOWN_SURF.CORNER},
  hydrant:  {req:TOWN_SURF.SIDEWALK|TOWN_SURF.CURB, forbid:TOWN_SURF.ROAD|TOWN_SURF.CORNER},
  vending:  {req:TOWN_SURF.WALL, forbid:TOWN_SURF.ROAD|TOWN_SURF.CORNER},
  wallbin:  {req:TOWN_SURF.WALL, forbid:TOWN_SURF.ROAD|TOWN_SURF.CORNER},
  wallcrate:{req:TOWN_SURF.WALL, forbid:TOWN_SURF.ROAD|TOWN_SURF.CORNER},
  barrel:   {any:TOWN_SURF.ALLEY|TOWN_SURF.LOT|TOWN_SURF.YARD, forbid:TOWN_SURF.ROAD|TOWN_SURF.SIDEWALK},
  tires:    {any:TOWN_SURF.ALLEY|TOWN_SURF.LOT|TOWN_SURF.YARD, forbid:TOWN_SURF.ROAD|TOWN_SURF.SIDEWALK},
  scrappile:{any:TOWN_SURF.ALLEY|TOWN_SURF.LOT|TOWN_SURF.YARD, forbid:TOWN_SURF.ROAD|TOWN_SURF.SIDEWALK},
  car:      {any:TOWN_SURF.ROAD|TOWN_SURF.LOT|TOWN_SURF.YARD, forbid:TOWN_SURF.SIDEWALK},
  carv:     {any:TOWN_SURF.ROAD|TOWN_SURF.LOT|TOWN_SURF.YARD, forbid:TOWN_SURF.SIDEWALK},
  truck:    {any:TOWN_SURF.ROAD|TOWN_SURF.LOT|TOWN_SURF.YARD, forbid:TOWN_SURF.SIDEWALK},
  truckv:   {any:TOWN_SURF.ROAD|TOWN_SURF.LOT|TOWN_SURF.YARD, forbid:TOWN_SURF.SIDEWALK},
  barricade:{req:TOWN_SURF.ROAD, forbid:0},
  sandbag:  {req:TOWN_SURF.ROAD, forbid:0}
};

function townIsRoad(t,x,y){
  const k=x+','+y;
  if(t.bmap.has(k)||(t.lot&&t.lot.has(k)))return false;
  const rd=roadAt(x,y);
  return !!(rd&&rd.e<0);
}
function townAdjBld(t,x,y){
  return t.bmap.has((x+1)+','+y)||t.bmap.has((x-1)+','+y)||t.bmap.has(x+','+(y+1))||t.bmap.has(x+','+(y-1));
}
function townSurfMask(t,x,y){
  const k=x+','+y;
  if(t.bmap.has(k))return 0;
  if(t.lot&&t.lot.has(k))return TOWN_SURF.LOT|(townAdjBld(t,x,y)?TOWN_SURF.WALL:0);
  const rd=roadAt(x,y);
  if(rd&&rd.e<0)return TOWN_SURF.ROAD;
  let m=0;
  const adjB=townAdjBld(t,x,y);
  if(adjB)m|=TOWN_SURF.WALL;
  const inBox=inTownBox(t,x,y);
  const isLot=t.lotKind&&t.lotKind.has(k);
  if(isLot)m|=TOWN_SURF.LOT;
  else if(inBox&&rd&&(rd.e<1.25||(adjB&&rd.e<2.5))){
    m|=TOWN_SURF.SIDEWALK;
    if(townIsRoad(t,x+1,y)||townIsRoad(t,x-1,y)||townIsRoad(t,x,y+1)||townIsRoad(t,x,y-1))m|=TOWN_SURF.CURB;
    if(t.corners&&t.corners.has(k))m|=TOWN_SURF.CORNER;
  }else if(t.alley&&t.alley.has(k)){
    m|=TOWN_SURF.ALLEY;
  }else if(inBox){
    m|=TOWN_SURF.YARD;
  }
  return m;
}
function canPlaceTownProp(t,x,y,ruleKey,doorClear,noBlock){
  const k=x+','+y;
  if(x<=t.box.x0||x>=t.box.x1||y<=t.box.y0||y>=t.box.y1)return false;
  if(t.bmap.has(k)||t.feat.has(k)||(doorClear&&doorClear.has(k))||(noBlock&&noBlock.has(k)))return false;
  if(typeof riverInfo==='function'&&riverInfo(x,y).kind>0)return false;
  const rule=PROP_SURF[ruleKey];if(!rule)return false;
  const m=townSurfMask(t,x,y);
  if(rule.forbid&&(m&rule.forbid))return false;
  if(rule.req&&(m&rule.req)!==rule.req)return false;
  if(rule.any&&!(m&rule.any))return false;
  if((ruleKey==='pole'||ruleKey==='lamp'||ruleKey==='hydrant'||ruleKey==='midSign')&&t.nearCorner&&t.nearCorner.has(k))return false;
  return true;
}

// Detect all true 3-way and 4-way road intersection sidewalk corner tiles in t.box,
// and paint weathered crosswalk markings across each incoming road lane right before the intersection box.
function findTownIntersectionCorners(t,noBlock){
  const corners=new Map(),nearCorner=new Set(),crosswalks=t.crosswalks||new Map();
  crosswalks.clear();
  const{x0,y0,x1,y1}=t.box;
  const hasCrossingSegs=(cx,cy)=>{
    const L=roadSegs(Math.floor(cx/RBK),Math.floor(cy/RBK));
    const dirs=[];
    for(const s of L){
      const vx=s[2]-s[0],vy=s[3]-s[1],l2=vx*vx+vy*vy||1;
      let u=((cx+.5-s[0])*vx+(cy+.5-s[1])*vy)/l2;u=u<0?0:u>1?1:u;
      const dx=s[0]+vx*u-(cx+.5),dy=s[1]+vy*u-(cy+.5);
      if(dx*dx+dy*dy<=(s[4]+2.2)*(s[4]+2.2)){
        const l=Math.sqrt(l2);dirs.push([vx/l,vy/l]);
      }
    }
    for(let i=0;i<dirs.length;i++)for(let j=i+1;j<dirs.length;j++){
      if(Math.abs(dirs[i][0]*dirs[j][1]-dirs[i][1]*dirs[j][0])>0.55)return true;
    }
    return false;
  };
  const markCrosswalkStrip=(sx0,sy0,dx,dy,axis,backDx,backDy)=>{
    // Walk across the road arm from the corner tile; must span 2..5 road tiles and land on non-road on the far side
    const strip=[];
    for(let step=1;step<=6;step++){
      const px=sx0+dx*step,py=sy0+dy*step;
      if(px<=x0||px>=x1||py<=y0||py>=y1)return;
      if(townIsRoad(t,px,py))strip.push([px,py]);
      else break;
    }
    if(strip.length<2||strip.length>5)return;
    // Never paint a crosswalk over an existing perimeter roadblock or prop
    if(strip.some(([px,py])=>t.feat.has(px+','+py)))return;
    // Verify road continues behind this crosswalk (incoming approach lane, not dead-end/mid-box)
    const mid=strip[strip.length>>1];
    if(!townIsRoad(t,mid[0]+backDx,mid[1]+backDy))return;
    for(const[px,py]of strip){
      const ck=px+','+py;
      if(!crosswalks.has(ck)){
        crosswalks.set(ck,axis);
        if(noBlock)noBlock.add(ck);// keep all props & vehicles off crosswalk tiles
      }
    }
  };
  for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++){
    const k=x+','+y;
    if(t.bmap.has(k)||(t.lot&&t.lot.has(k))||(t.lotKind&&t.lotKind.has(k)))continue;
    if(townIsRoad(t,x,y))continue;
    const rd=roadAt(x,y);if(!rd||rd.e>=1.25)continue;
    const rE=townIsRoad(t,x+1,y),rW=townIsRoad(t,x-1,y),rS=townIsRoad(t,x,y+1),rN=townIsRoad(t,x,y-1);
    if(rE===rW||rS===rN)continue;// must have exactly 1 horiz & 1 vert road neighbor
    const rx=rE?1:-1,ry=rS?1:-1;
    if(!townIsRoad(t,x+rx,y+ry))continue;// diagonal into intersection must be road
    const cx=x+rx*2,cy=y+ry*2;
    if(!hasCrossingSegs(cx,cy))continue;// reject curved highway stairsteps
    // Mark crosswalk strips across the incoming road arms adjacent to this corner
    markCrosswalkStrip(x,y,rx,0,'v',0,-ry);// crossing N-S road at row y (incoming from -ry)
    markCrosswalkStrip(x,y,0,ry,'h',-rx,0);// crossing E-W road at col x (incoming from -rx)
    // Verify the incoming road arm for right-hand traffic at this corner exists:
    //   NW (rx=+1,ry=+1): right-hand side for Southbound traffic arriving from North
    //   SE (rx=-1,ry=-1): right-hand side for Northbound traffic arriving from South
    //   SW (rx=+1,ry=-1): right-hand side for Eastbound traffic arriving from West
    //   NE (rx=-1,ry=+1): right-hand side for Westbound traffic arriving from East
    let hasIncomingArm=false;
    if(rx===1&&ry===1)hasIncomingArm=townIsRoad(t,x+1,y-3)||townIsRoad(t,x+2,y-3)||townIsRoad(t,x+1,y-2);
    else if(rx===-1&&ry===-1)hasIncomingArm=townIsRoad(t,x-1,y+3)||townIsRoad(t,x-2,y+3)||townIsRoad(t,x-1,y+2);
    else if(rx===1&&ry===-1)hasIncomingArm=townIsRoad(t,x-3,y-1)||townIsRoad(t,x-3,y-2)||townIsRoad(t,x-2,y-1);
    else if(rx===-1&&ry===1)hasIncomingArm=townIsRoad(t,x+3,y+1)||townIsRoad(t,x+3,y+2)||townIsRoad(t,x+2,y+1);
    // Mark 1-tile crosswalk buffer around every true intersection corner (even if no incoming arm)
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)nearCorner.add((x+dx)+','+(y+dy));
    if(hasIncomingArm){
      const mir=(rx<0);
      corners.set(k,{x,y,rx,ry,mir});
    }
  }
  t.corners=corners;t.nearCorner=nearCorner;t.crosswalks=crosswalks;
}

// Snap from a road centerline point (ax,ay) outward along unit normal (nx,ny) to the outer curb sidewalk tile
function snapToCurbTile(t,ax,ay,nx,ny,hw){
  let lastKey=null;
  for(let d=hw;d<=hw+2.4;d+=0.35){
    const fx=Math.floor(ax+nx*d),fy=Math.floor(ay+ny*d),k=fx+','+fy;
    if(k===lastKey)continue;lastKey=k;
    const m=townSurfMask(t,fx,fy);
    if((m&(TOWN_SURF.SIDEWALK|TOWN_SURF.CURB))===(TOWN_SURF.SIDEWALK|TOWN_SURF.CURB))return[fx,fy];
  }
  return null;
}

// Check that the straight wire segment between two points stays strictly off roads and buildings
function wireRunClear(t,x0,y0,x1,y1,allowEndBld){
  const dist=Math.hypot(x1-x0,y1-y0);
  const steps=Math.max(2,Math.ceil(dist*2));
  for(let i=1;i<steps;i++){
    const u=i/steps,px=Math.floor(x0+.5+(x1-x0)*u),py=Math.floor(y0+.5+(y1-y0)*u);
    if(townIsRoad(t,px,py))return false;
    if(!allowEndBld&&t.bmap.has(px+','+py))return false;
  }
  return true;
}

function genTownStreetProps(t,allLines,r,doorClear,noBlock){
  const n=t.node;
  findTownIntersectionCorners(t,noBlock);

  // 1. Rule-based intersection signs: Stop Signs (fvar=0) on right-hand sidewalk corners,
  //    and Street-Name / One-Way Blades (fvar=2) on major downtown intersection corners.
  const placedSigns=[],placedBlades=[];
  for(const[k,c]of t.corners){
    if(!canPlaceTownProp(t,c.x,c.y,'sign',doorClear,noBlock))continue;
    if(placedSigns.some(s=>Math.hypot(s.x-c.x,s.y-c.y)<3))continue;
    const isDowntown=districtAt(t,c.x,c.y)==='downtown';
    const wantBlade=isDowntown&&!placedBlades.some(b=>Math.hypot(b.x-c.x,b.y-c.y)<10)&&r()<.45;
    t.feat.set(k,'sign');
    if(t.fvar)t.fvar.set(k,wantBlade?2:0);
    if(t.fmir)t.fmir.set(k,c.mir);
    placedSigns.push(c);
    if(wantBlade)placedBlades.push(c);
  }

  // 2. Grid-aligned utility poles at regular 7-tile intervals along outer curb edge, skipping corners/crosswalks.
  //    Power lines ONLY connect adjacent poles along the same uninterrupted sidewalk run.
  const poles=[],pr=mulberry(ihash(n.i,n.j,SEED+471)),POLE_IV=7;
  for(const ln of allLines){
    const P=ln.pts;let acc=0,last=null;
    for(let k=0;k<P.length-1;k++){
      const ax=P[k][0],ay=P[k][1],l=Math.hypot(P[k+1][0]-ax,P[k+1][1]-ay)||1,dx=(P[k+1][0]-ax)/l,dy=(P[k+1][1]-ay)/l;
      acc+=l;
      if(Math.hypot(ax-n.x,ay-n.y)>t.R*1.02){last=null;continue;}
      // If we pass through an intersection or off-sidewalk gap, break the current sidewalk run
      const probe=snapToCurbTile(t,ax,ay,dy,-dx,ln.hw);
      if(!probe||t.nearCorner.has(probe[0]+','+probe[1])){
        // Check if we crossed a perpendicular road right here
        if(townIsRoad(t,Math.floor(ax+dy*(ln.hw+1.1)),Math.floor(ay-dx*(ln.hw+1.1))))last=null;
      }
      if(Math.floor(acc/POLE_IV)===Math.floor((acc-l)/POLE_IV))continue;
      let placed=null;
      for(const sh of[0,1,-1]){
        const c=snapToCurbTile(t,ax+dx*sh,ay+dy*sh,dy,-dx,ln.hw);
        if(!c)continue;
        const[fx,fy]=c,key=fx+','+fy;
        if(!canPlaceTownProp(t,fx,fy,'pole',doorClear,noBlock))continue;
        if(poles.some(p=>Math.hypot(p.x-fx,p.y-fy)<4.5))continue;
        placed={x:fx,y:fy,next:null,prev:null,drops:[],cut:pr()<.08};
        t.feat.set(key,'pole');
        break;
      }
      if(!placed)continue;
      if(last){
        const d=Math.hypot(last.x-placed.x,last.y-placed.y);
        if(d>=4&&d<=10.5&&wireRunClear(t,last.x,last.y,placed.x,placed.y,false)){
          last.next=placed;placed.prev=last;
        }
      }
      last=placed;poles.push(placed);TPOLE.set(placed.x+','+placed.y,placed);
    }
  }
  // Service drops from nearest same-side pole to each building (never crossing an asphalt road)
  for(const b of t.blds){
    const cx=b.x0+b.w/2,cy=b.y0+b.h/2;let best=null,bd=1e9;
    for(const p of poles){
      const d=Math.hypot(p.x+.5-cx,p.y+.5-cy);
      if(d<bd&&d<=12){
        const axp=Math.max(b.x0+.3,Math.min(b.x0+b.w-.3,p.x+.5)),ayp=Math.max(b.y0+.3,Math.min(b.y0+b.h-.3,p.y+.5));
        if(wireRunClear(t,p.x,p.y,axp-.5,ayp-.5,true)){bd=d;best=p;}
      }
    }
    if(!best)continue;
    const axp=Math.max(b.x0+.3,Math.min(b.x0+b.w-.3,best.x+.5)),ayp=Math.max(b.y0+.3,Math.min(b.y0+b.h-.3,best.y+.5));
    best.drops.push([axp,ayp,pr()<.18]);
  }

  // 3. Grid-aligned streetlamps at regular 7-tile intervals along outer curb edge (opposite side, offset from poles)
  const lamps=[],LAMP_IV=7;
  for(const ln of allLines){
    const P=ln.pts;let acc=LAMP_IV*.5;
    for(let k=0;k<P.length-1;k++){
      const ax=P[k][0],ay=P[k][1],l=Math.hypot(P[k+1][0]-ax,P[k+1][1]-ay)||1,dx=(P[k+1][0]-ax)/l,dy=(P[k+1][1]-ay)/l;
      acc+=l;
      if(Math.hypot(ax-n.x,ay-n.y)>t.R*1.02)break;
      if(Math.floor(acc/LAMP_IV)===Math.floor((acc-l)/LAMP_IV))continue;
      const side=-1;// opposite curb from utility poles
      for(const sh of[0,1,-1]){
        const c=snapToCurbTile(t,ax+dx*sh,ay+dy*sh,-dy*side,dx*side,ln.hw);
        if(!c)continue;
        const[fx,fy]=c,key=fx+','+fy;
        if(!canPlaceTownProp(t,fx,fy,'lamp',doorClear,noBlock))continue;
        if(lamps.some(p=>Math.hypot(p.x-fx,p.y-fy)<5)||poles.some(p=>Math.hypot(p.x-fx,p.y-fy)<3))continue;
        t.feat.set(key,'lamp');lamps.push({x:fx,y:fy});break;
      }
    }
  }

  // 4. Curbside hydrants: sparse, aligned to road-facing edge of sidewalks, skipping corners
  const hydrants=[];
  for(const ln of allLines){
    const P=ln.pts;let acc=3;
    for(let k=0;k<P.length-1;k++){
      const ax=P[k][0],ay=P[k][1],l=Math.hypot(P[k+1][0]-ax,P[k+1][1]-ay)||1,dx=(P[k+1][0]-ax)/l,dy=(P[k+1][1]-ay)/l;
      acc+=l;
      if(Math.hypot(ax-n.x,ay-n.y)>t.R*1.02)break;
      if(Math.floor(acc/11)===Math.floor((acc-l)/11))continue;
      if(r()>.42)continue;
      const side=r()<.5?1:-1;
      const c=snapToCurbTile(t,ax,ay,-dy*side,dx*side,ln.hw);
      if(!c)continue;
      const[fx,fy]=c,key=fx+','+fy;
      if(!canPlaceTownProp(t,fx,fy,'hydrant',doorClear,noBlock))continue;
      if(hydrants.some(h=>Math.hypot(h.x-fx,h.y-fy)<11))continue;
      t.feat.set(key,'hydrant');hydrants.push({x:fx,y:fy});
    }
  }

  // 4b. Contextual mid-block signs (strictly sidewalk-only, outer curb, never blocking doors or corners):
  //     - Speed Limit / Highway Signs (fvar=1): sparingly along straight main avenues / highways
  //     - Quarantine / Biohazard Warning Signs (fvar=3): approaching perimeter checkpoints & industrial/hazard blocks
  const speedSigns=[],hazardSigns=[];
  const nearCheck=(x,y)=>t.checks&&t.checks.some(ch=>{const d=Math.hypot(ch.x-x,ch.y-y);return d>=3.5&&d<=12;});
  for(const ln of allLines){
    const P=ln.pts,isMain=!ln.street;let acc=5;
    for(let k=0;k<P.length-1;k++){
      const ax=P[k][0],ay=P[k][1],l=Math.hypot(P[k+1][0]-ax,P[k+1][1]-ay)||1,dx=(P[k+1][0]-ax)/l,dy=(P[k+1][1]-ay)/l;
      acc+=l;
      if(Math.hypot(ax-n.x,ay-n.y)>t.R*1.02)break;
      if(Math.floor(acc/9)===Math.floor((acc-l)/9))continue;
      const side=r()<.5?1:-1;
      const c=snapToCurbTile(t,ax,ay,-dy*side,dx*side,ln.hw);
      if(!c)continue;
      const[fx,fy]=c,key=fx+','+fy;
      if(!canPlaceTownProp(t,fx,fy,'midSign',doorClear,noBlock))continue;
      if(poles.some(p=>Math.hypot(p.x-fx,p.y-fy)<3)||lamps.some(p=>Math.hypot(p.x-fx,p.y-fy)<3))continue;
      const isHazZone=nearCheck(fx,fy)||districtAt(t,fx,fy)==='industrial'||(t.decay>.68&&r()<.22);
      if(isHazZone&&!hazardSigns.some(s=>Math.hypot(s.x-fx,s.y-fy)<14)&&r()<.48){
        t.feat.set(key,'sign');
        if(t.fvar)t.fvar.set(key,3);// Quarantine / Biohazard Warning
        if(t.fmir)t.fmir.set(key,side<0);
        hazardSigns.push({x:fx,y:fy});
      }else if(isMain&&!speedSigns.some(s=>Math.hypot(s.x-fx,s.y-fy)<18)&&r()<.42){
        t.feat.set(key,'sign');
        if(t.fvar)t.fvar.set(key,1);// Speed Limit / Highway Sign
        if(t.fmir)t.fmir.set(key,side<0);
        speedSigns.push({x:fx,y:fy});
      }
    }
  }

  // 5. Wall-side props (trash cans, crates, vending machines): tucked against building walls, >=1 tile clear of doorways
  for(const b of t.blds){
    const f=(b.door&&b.door[2])||b.facing;
    const[fx,fy]=FACE[f];
    const cands=[];
    for(let y=b.y0-1;y<=b.y0+b.h;y++)for(let x=b.x0-1;x<=b.x0+b.w;x++){
      const k=x+','+y;
      if(t.bmap.has(k)||doorClear.has(k)||noBlock.has(k)||t.feat.has(k))continue;
      // Must be directly 4-adjacent to THIS building's exterior wall
      const touch=(t.bmap.get((x-fx)+','+(y-fy))===b)||t.bmap.get((x+1)+','+y)===b||t.bmap.get((x-1)+','+y)===b||t.bmap.get(x+','+(y+1))===b||t.bmap.get(x+','+(y-1))===b;
      if(!touch)continue;
      if(!canPlaceTownProp(t,x,y,'wallbin',doorClear,noBlock))continue;
      // Prefer front-facing wall tiles for commercial buildings
      const isFront=t.bmap.get((x-fx)+','+(y-fy))===b;
      cands.push({x,y,k,isFront});
    }
    if(!cands.length)continue;
    const isComm=b.kind==='store'||b.kind==='gas'||b.kind==='clinic'||b.kind==='hospital'||b.kind==='market'||b.kind==='motel'||b.kind==='school'||b.kind==='firestation';
    // At most 1 vending machine tucked against a commercial storefront
    if(isComm&&r()<.38){
      const fc=cands.filter(c=>c.isFront);
      if(fc.length){
        const pick=fc[Math.floor(r()*fc.length)];
        if(canPlaceTownProp(t,pick.x,pick.y,'vending',doorClear,noBlock)){t.feat.set(pick.k,'vending');}
      }
    }
    // 1-2 wall-tucked trash cans or crates per building
    const nProps=r()<.45?1:(r()<.25?2:0);
    for(let q=0;q<nProps;q++){
      const pick=cands[Math.floor(r()*cands.length)];
      if(t.feat.has(pick.k))continue;
      if(r()<.68){
        t.feat.set(pick.k,'decos');
        if(t.fvar)t.fvar.set(pick.k,r()<.55?12:10);// Trash can (12) or Bin (10)
      }else{
        t.feat.set(pick.k,'crate');
      }
    }
  }
}