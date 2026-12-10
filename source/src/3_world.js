// ================= WORLD GENERATION (v8: noise biomes, spline roads, organic towns) =================
let SEED=1;
const BIOME_NAMES=['Home','Dust Flats','Dead Scrub','Ruined Town','Toxic Marsh','Dry Lakebed','Irradiated Scrub','Ash Dunes','Rocky Ridges','Stone Quarry'];
const SH={x0:-7,x1:7,y0:-5,y1:3};
const inShelter=(tx,ty)=>tx>SH.x0&&tx<SH.x1&&ty>SH.y0&&ty<SH.y1;
const PC=44,RBK=32;let NC=230;// v10.8: road-node spacing (and so town spacing) is set per difficulty in newGame/loadGame (DIFFS.nc)
let pcache=new Map(),chunks=new Map(),ncache=new Map(),ecache=new Map(),rcache=new Map(),bcache=new Map(),tncache=new Map(),PYLM=new Map(),TPOLE=new Map();
function resetWorldCaches(){WX.snap=1;TZ.clear();if(typeof resetRiverCache==='function')resetRiverCache();if(typeof DECALS!=='undefined')DECALS.length=0;if(typeof SMOKE!=='undefined')SMOKE.length=0;if(typeof PROJ!=='undefined')PROJ.length=0;if(typeof HAZ!=='undefined')HAZ.length=0;if(typeof MAPREG!=='undefined')MAPREG.clear();pcache=new Map();chunks=new Map();ncache=new Map();ecache=new Map();rcache=new Map();bcache=new Map();tncache=new Map();PYLM=new Map();TPOLE=new Map();}
// ---------- biomes: elevation + moisture + radiation layers ----------
function biomeRaw(tx,ty){const d=Math.hypot(tx,ty);if(d<22)return 0;const near=Math.max(0,(110-d)/380);
  const e=fbm(tx/150,ty/150,SEED+37,4),m=fbm(tx/115,ty/115,SEED+11,3),rr=fbm(tx/95,ty/95,SEED+23,3);
  if(e>0.635+near)return fbm(tx/55,ty/55,SEED+177,3)>.6?9:8;
  if(e<0.385-near*.5&&m>0.53)return 4;
  if(e<0.405-near*.5&&m<0.47)return 5;
  if(rr>0.665+near)return 6;
  if(m<0.37&&e>0.47)return 7;
  return m>0.54?2:1;}
function biomeAt(tx,ty){if(townAt(tx,ty))return 3;return biomeRaw(tx,ty);}
// ---------- road network: one jittered node per region, cubic spline roads between neighbours ----------
const PNAME={pre:['Rusty','Dead Man\'s','Old','Silent','Broken','Lucky','Red Rock','Dry Creek','Cinder','Hollow','Bleak','Copper','Lonely','Twisted','Sunken','Iron','Ashen','Crow\'s','Vulture','Blister','Last Chance','Gravel','Dusty','Bone'],
  house:['Homestead','Shack','Cottage','Bungalow','Place'],store:['Mart','Grocery','Supply Co.','Hardware','Pharmacy'],gas:['Fuel Stop','Gas & Go','Service Station','Truck Stop'],camp:['Camp','Hideout','Outpost','Squat'],farm:['Farm','Acres','Ranch','Orchard'],yard:['Scrapyard','Junkyard','Wreck Yard','Car Lot'],mine:['Mining Camp','Quarry Camp','Dig Site','Stone Camp'],rig:['Excavation','Crusher Plant','Rock Works','Pit Machinery'],bunker:['Bunker','Silo','Shelter 9','Command Post'],
  crash:['Flight 412','Cargo Wreck','Downed Freighter','Crash Site'],tower:['Relay Tower','Broadcast Mast','Signal Peak','Radio Post'],waterplant:['Water Works','Treatment Plant','Filter Basins','Pump Station'],pileup:['Convoy Wreck','Highway Pile-Up','Stalled Convoy','Gridlock'],checkpoint:['Checkpoint','Guard Post','Roadblock','Watchtower'],substation:['Substation','Transformer Yard','Grid Relay','Power Yard'],
  motel:['Starlight Motel','Sunset Inn','Highway Lodge','Desert Sands Motel','Cactus Motor Inn'],church:['Chapel','Parish Church','Desert Chapel','St. Jude Mission','Bell Church'],trailerpark:['Trailer Court','Mobile Estates','Sunbelt Park','Dusty Acres Court'],greenhouse:['Botanical Nursery','Glasshouse','Seed Conservatory','Old Greenhouse'],lookout:['Fire Lookout','Ranger Station','Ridge Watch','Forestry Post'],fieldhosp:['Triage Camp','FEMA Field Unit','Med Evac Camp','Quarantine Triage'],raidercamp:['Scrap Fort','Raider Outpost','Iron Bastion','Bone Camp'],railyard:['Freight Siding','Rail Depot','Switchyard','Boxcar Yard'],
  town:['Springs','Junction','Creek','Falls','Gulch','Crossing','Wells','Bend','Flats','Station','Ridge','Corners','Hollow','Mesa','Fork','Canyon','Butte','Heights','Valley','Point','Grove','Plains','Mills','Depot']};
// v10.13: towns get names from a wider set of patterns (founders, saints, forts, -villes, old place words)
const TOWN_FOUND=['Harlan','Mercer','Delgado','Bishop','Corbin','Whitlock','Ames','Calloway','Reyes','Hollis','Granger','Pruitt','Vance','Ludlow','Talbot','Easton','Marlow','Cutter','Bramble','Kessler','Doyle','Winslow','Abbott','Garrison','Holloway','Quincy','Barlow','Fenton','Ridley','Cassidy','Haskell','Thorne','Merritt','Odell','Prescott','Sutter'];
const TOWN_PAT=[[3,(a,b,c)=>a+' '+c],[1.2,(a,b,c)=>b+'ville'],[1,(a,b,c)=>b+'burg'],[1,(a,b,c)=>'Fort '+b],[.8,(a,b,c)=>'New '+b],[.8,(a,b,c)=>'Saint '+b],[.9,(a,b,c)=>b+' City'],[.7,(a,b,c)=>'Port '+b],[.7,(a,b,c)=>'Mount '+b],[1.2,(a,b,c)=>b+' '+c],[.6,(a,b,c)=>b+'\'s '+['Rest','Folly','Landing','Hope','Reach'][b.length%5]]];
function townName(r){const a=PNAME.pre[Math.floor(r()*PNAME.pre.length)],b=TOWN_FOUND[Math.floor(r()*TOWN_FOUND.length)],c=PNAME.town[Math.floor(r()*PNAME.town.length)];let t=0;for(const p of TOWN_PAT)t+=p[0];let x=r()*t;for(const p of TOWN_PAT){x-=p[0];if(x<0)return p[1](a,b,c);}return a+' '+c;}
function pname(type,r){const p=PNAME.pre[Math.floor(r()*PNAME.pre.length)],s=PNAME[type];return p+' '+s[Math.floor(r()*s.length)];}
const POI_COL={house:'#c87a4a',store:'#9aa0a6',gas:'#c84a3a',camp:'#e8c547',farm:'#8fb83e',yard:'#a8603a',mine:'#d8a04a',rig:'#c87a2a',bunker:'#4fd1c5',town:'#e9dfc4',crash:'#d48a54',tower:'#68c8c0',waterplant:'#6898b0',pileup:'#b8864a',checkpoint:'#8e9a5a',substation:'#c8b058',
  motel:'#e07a9a',church:'#dcd0b0',trailerpark:'#b89a64',greenhouse:'#6ec46e',lookout:'#a4b85a',fieldhosp:'#e06050',raidercamp:'#d05434',railyard:'#9a7a5c'};
function pickTownArch(r,bi,small,big){
  const w=[['quarantine',2.0],['crossroads',small?3.2:1.8],['industrial',bi===8||bi===9?3.6:1.7],['suburban',small?2.4:2.1],['ghost',bi===6||bi===7?3.4:1.4],['garrison',big?2.2:1.1]];
  return pickW(r(),w);
}
function node(i,j){const k=i+','+j;let n=ncache.get(k);if(n)return n;const r=mulberry(ihash(i,j,SEED+401));
  let x=i*NC+(r()-.5)*NC*.56,y=j*NC+(r()-.5)*NC*.56;const home=i===0&&j===0;if(home){x=0;y=19;}
  n={i,j,x,y,home,town:null};const tr=r(),big=r()<.35,nr=r(),dec=r();
  // v10.3 / v10.133: settlements with distinct archetypes, varied footprints & street grids
  const small=!big&&nr<.4,TR=big?56:small?26:40;
  const bi=biomeRaw(Math.floor(x),Math.floor(y));
  if(!home&&Math.hypot(x,y)>TR+75&&tr<(DF().town||.62)&&bi!==4){
    const tseed=ihash(i,j,SEED+402),ar=mulberry(ihash(i,j,SEED+409));
    const arch=pickTownArch(ar,bi,small,big);
    const A=(typeof TOWN_ARCH!=='undefined'&&TOWN_ARCH[arch])||{label:'Ruined Town',streetS:22,ax:[.95,1.05],ay:[.95,1.05]};
    let ax=A.ax[0]+ar()*(A.ax[1]-A.ax[0]),ay=A.ay[0]+ar()*(A.ay[1]-A.ay[0]);
    if(ar()<.5){const tmp=ax;ax=ay;ay=tmp;}
    const rx=Math.min(TR-1,Math.max(16,Math.round(TR*.85*ax))),ry=Math.min(TR-1,Math.max(16,Math.round(TR*.85*ay)));
    const streetS=(A.streetS||22)+(Math.floor(ar()*3)-1)*2;
    const decay=arch==='ghost'?(.76+dec*.20):arch==='suburban'?(.34+dec*.32):(.42+dec*.45);
    n.town={R:TR,rx,ry,arch,archLabel:A.label||'Ruined Town',streetS,big,small,name:townName(mulberry(tseed)),seed:tseed,id:'t'+k,decay,node:n};}
  ncache.set(k,n);return n;}
const EDIRS=[[1,0],[0,1],[1,1],[1,-1]];
function hasEdge(i,j,d){const a=node(i,j),b=node(i+EDIRS[d][0],j+EDIRS[d][1]);
  if(a.home&&d===3)return false;if(b.home&&(d===1||d===3))return false;// nothing runs through the shelter from the north
  if(d===2)return hash(i,j,SEED+411)<.17;
  if(d===3)return hash(i,j-1,SEED+411)>=.17&&hash(i,j,SEED+417)<.12;
  if(a.home||b.home)return true;
  return hash(i,j,SEED+413+d)<(a.town||b.town?.88:.55);}
function edgePts(i,j,d){const k=i+','+j+','+d;let e=ecache.get(k);if(e!==undefined)return e;
  if(!hasEdge(i,j,d)){ecache.set(k,null);return null;}
  const a=node(i,j),b=node(i+EDIRS[d][0],j+EDIRS[d][1]),r=mulberry(ihash(i*7+d,j,SEED+421));
  const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
  const o1=a.home?0:(r()-.5)*L*.3,o2=b.home?0:(r()-.5)*L*.3;
  const p1x=a.x+dx/3+nx*o1,p1y=a.y+dy/3+ny*o1,p2x=a.x+2*dx/3+nx*o2,p2y=a.y+2*dy/3+ny*o2;
  const N=Math.ceil(L/3),pts=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let s=0;s<=N;s++){const t=s/N,u=1-t,x=u*u*u*a.x+3*u*u*t*p1x+3*u*t*t*p2x+t*t*t*b.x,y=u*u*u*a.y+3*u*u*t*p1y+3*u*t*t*p2y+t*t*t*b.y;pts.push([x,y]);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  const hw=(a.town&&b.town)?2.5:(a.town||b.town||a.home||b.home)?2.2:1.7;
  // Orthogonal bridge/ford span generation + dry-land road approach rerouting
  const bridges=[];
  if(typeof planBridgeSpan==='function'&&typeof riverFieldRaw==='function'){
    const inSafe=(x,y)=>Math.hypot(x,y)<21||(a.town&&Math.hypot(x-a.x,y-a.y)<a.town.R+18)||(b.town&&Math.hypot(x-b.x,y-b.y)<b.town.R+18);
    const isWet=(x,y)=>!inSafe(x,y)&&riverFieldRaw(x,y)<1.06;
    const rawPts=pts.slice();
    // 1. Detect contiguous river-crossing intervals along the planned spline
    const intervals=[];
    let s=1;
    while(s<rawPts.length-1){
      if(!isWet(rawPts[s][0],rawPts[s][1])){s++;continue;}
      let s0=s,s1=s;
      while(s1+1<rawPts.length-1&&isWet(rawPts[s1+1][0],rawPts[s1+1][1]))s1++;
      // Merge closely spaced intervals separated by <= 3 samples on the same river bend
      if(intervals.length&&s0-intervals[intervals.length-1][1]<=3){intervals[intervals.length-1][1]=s1;}
      else intervals.push([s0,s1]);
      s=s1+1;
    }
    // 2. Snap genuine river crossings to orthogonal grid spans & build mandatory dry-land abutment waypoints
    const wbs=[];
    const overlapsBridge=(br)=>bridges.some(o=>br.x0<=o.x1+3&&br.x1>=o.x0-3&&br.y0<=o.y1+3&&br.y1>=o.y0-3);
    for(const[s0,s1]of intervals){
      const pre=rawPts[Math.max(0,s0-2)],post=rawPts[Math.min(rawPts.length-1,s1+2)];
      const cdx=post[0]-pre[0],cdy=post[1]-pre[1];
      let bestK=(s0+s1)>>1,bestD=9;
      for(let k=s0;k<=s1;k++){const dv=riverFieldRaw(rawPts[k][0],rawPts[k][1]);if(dv<bestD){bestD=dv;bestK=k;}}
      const mid=rawPts[bestK];
      const br=planBridgeSpan(mid[0],mid[1],cdx,cdy,hw,(i*31+j*17+d*7+s0)|0,inSafe);
      if(!br||overlapsBridge(br))continue;
      // Skip bank grazes where road enters & exits on the same side of the channel (reroute on dry land instead)
      if(br.alongX){
        const midX=(br.x0+br.x1+1)*0.5;
        if((pre[0]-midX)*(post[0]-midX)>0&&Math.min(Math.abs(pre[0]-midX),Math.abs(post[0]-midX))>1.5)continue;
      }else{
        const midY=(br.y0+br.y1+1)*0.5;
        if((pre[1]-midY)*(post[1]-midY)>0&&Math.min(Math.abs(pre[1]-midY),Math.abs(post[1]-midY))>1.5)continue;
      }
      bridges.push(br);
      const abutPad=br.variant==='ford'?0.5:1.5;
      const dryApp=(bx,by,dx_,dy_)=>{let d_=0;for(const step of[1,2,3,3.5]){const nx=bx+dx_*step,ny=by+dy_*step;if(inSafe(nx,ny)||riverFieldRaw(nx,ny)>=1.05)d_=step;else break;}return[bx+dx_*d_,by+dy_*d_];};
      if(br.alongX){
        const cy=(br.y0+br.y1+1)*0.5,dirSign=cdx>=0?1:-1;
        const xIn=dirSign>0?(br.x0-abutPad):(br.x1+1+abutPad);
        const xOut=dirSign>0?(br.x1+1+abutPad):(br.x0-abutPad);
        wbs.push({br,entryApp:dryApp(xIn,cy,-dirSign,0),entryAbut:[xIn,cy],exitAbut:[xOut,cy],exitApp:dryApp(xOut,cy,dirSign,0),tanIn:[dirSign,0],tanOut:[dirSign,0]});
      }else{
        const cx=(br.x0+br.x1+1)*0.5,dirSign=cdy>=0?1:-1;
        const yIn=dirSign>0?(br.y0-abutPad):(br.y1+1+abutPad);
        const yOut=dirSign>0?(br.y1+1+abutPad):(br.y0-abutPad);
        wbs.push({br,entryApp:dryApp(cx,yIn,0,-dirSign),entryAbut:[cx,yIn],exitAbut:[cx,yOut],exitApp:dryApp(cx,yOut,0,dirSign),tanIn:[0,dirSign],tanOut:[0,dirSign]});
      }
    }
    const inAnyBridge=(x,y)=>bridges.some(br=>{const px=br.alongX?1.5:0.5,py=br.alongX?0.5:1.5;return x>=br.x0-px&&x<=br.x1+1+px&&y>=br.y0-py&&y<=br.y1+1+py;});
    const minDry=1.16+hw*0.24;
    // Coarse dry-land A* fallback (infinite/high cost on water outside designated bridge spans)
    const astarDry=(p0,p1)=>{
      const step=3,pad=28;
      const gx0=Math.floor((Math.min(p0[0],p1[0])-pad)/step),gy0=Math.floor((Math.min(p0[1],p1[1])-pad)/step);
      const gx1=Math.ceil((Math.max(p0[0],p1[0])+pad)/step),gy1=Math.ceil((Math.max(p0[1],p1[1])+pad)/step);
      const gw=gx1-gx0+1,gh=gy1-gy0+1;if(gw*gh>16000)return null;
      const sx=Math.round(p0[0]/step)-gx0,sy=Math.round(p0[1]/step)-gy0;
      const ex=Math.round(p1[0]/step)-gx0,ey=Math.round(p1[1]/step)-gy0;
      const idx=(x,y)=>y*gw+x,nCells=gw*gh;
      const gScore=new Float32Array(nCells).fill(1e9),came=new Int32Array(nCells).fill(-1),closed=new Uint8Array(nCells);
      const sIdx=idx(sx,sy),eIdx=idx(ex,ey);gScore[sIdx]=0;
      const open=[[sIdx,Math.hypot(ex-sx,ey-sy)*step]];
      const dirs=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
      let iters=0;
      while(open.length&&iters<2400){
        iters++;
        let bi=0;for(let q=1;q<open.length;q++)if(open[q][1]<open[bi][1])bi=q;
        const cur=open[bi][0];open[bi]=open[open.length-1];open.pop();
        if(closed[cur])continue;closed[cur]=1;
        if(cur===eIdx)break;
        const cx=cur%gw,cy=(cur/gw)|0;
        for(const[ddx,ddy,dc]of dirs){
          const nx=cx+ddx,ny=cy+ddy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;
          const ni=idx(nx,ny);if(closed[ni])continue;
          const wx=(nx+gx0)*step,wy=(ny+gy0)*step;
          let pen=0;
          if(!inSafe(wx,wy)&&!inAnyBridge(wx,wy)){
            const dv=riverFieldRaw(wx,wy);
            if(dv<1.12)pen=1e5;
            else if(dv<minDry)pen=(minDry-dv)*22;
          }
          const ng=gScore[cur]+dc*step+pen;
          if(ng<gScore[ni]){gScore[ni]=ng;came[ni]=cur;open.push([ni,ng+Math.hypot(ex-nx,ey-ny)*step]);}
        }
      }
      if(came[eIdx]===-1&&eIdx!==sIdx)return null;
      const path=[];let c=eIdx;
      while(c!==-1&&c!==sIdx){path.push([(c%gw+gx0)*step,(((c/gw)|0)+gy0)*step]);c=came[c];}
      path.push([p0[0],p0[1]]);path.reverse();path[path.length-1]=[p1[0],p1[1]];
      // Smooth interior A* vertices while keeping them dry
      for(let pass=0;pass<2;pass++){
        for(let k=1;k<path.length-1;k++){
          const nx=(path[k-1][0]+path[k][0]*2+path[k+1][0])*0.25,ny=(path[k-1][1]+path[k][1]*2+path[k+1][1])*0.25;
          if(inSafe(nx,ny)||inAnyBridge(nx,ny)||riverFieldRaw(nx,ny)>=1.12){path[k][0]=nx;path[k][1]=ny;}
        }
      }
      return path;
    };
    // Smooth dry-land Hermite segment with gradient water-repulsion + A* fallback
    const routeDrySegment=(p0,t0,p1,t1)=>{
      const dist=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
      const nSeg=Math.max(2,Math.ceil(dist/3));
      const mScale=Math.min(dist*0.38,24);
      const m0x=(t0?t0[0]:(p1[0]-p0[0])/(dist||1))*mScale,m0y=(t0?t0[1]:(p1[1]-p0[1])/(dist||1))*mScale;
      const m1x=(t1?t1[0]:(p1[0]-p0[0])/(dist||1))*mScale,m1y=(t1?t1[1]:(p1[1]-p0[1])/(dist||1))*mScale;
      const seg=[];
      for(let k=0;k<=nSeg;k++){
        const t=k/nSeg,t2=t*t,t3=t2*t;
        const h00=2*t3-3*t2+1,h10=t3-2*t2+t,h01=-2*t3+3*t2,h11=t3-t2;
        seg.push([h00*p0[0]+h10*m0x+h01*p1[0]+h11*m1x,h00*p0[1]+h10*m0y+h01*p1[1]+h11*m1y]);
      }
      // Push any water-encroaching interior points out along +grad(riverFieldRaw) onto dry banks
      for(let it=0;it<10;it++){
        let anyWet=false;
        for(let k=1;k<seg.length-1;k++){
          const q=seg[k];if(inSafe(q[0],q[1])||inAnyBridge(q[0],q[1]))continue;
          const dv=riverFieldRaw(q[0],q[1]);
          if(dv<minDry){
            anyWet=true;
            const gx=riverFieldRaw(q[0]+1,q[1])-riverFieldRaw(q[0]-1,q[1]);
            const gy=riverFieldRaw(q[0],q[1]+1)-riverFieldRaw(q[0],q[1]-1);
            const gl=Math.hypot(gx,gy);
            if(gl>1e-4){const push=(minDry-dv)*2.2+0.55;q[0]+=(gx/gl)*push;q[1]+=(gy/gl)*push;}
          }
        }
        if(!anyWet)break;
      }
      // Gentle Laplacian smoothing preserving dryness
      for(let pass=0;pass<2;pass++){
        for(let k=1;k<seg.length-1;k++){
          const nx=(seg[k-1][0]+seg[k][0]*2+seg[k+1][0])*0.25,ny=(seg[k-1][1]+seg[k][1]*2+seg[k+1][1])*0.25;
          if(inSafe(nx,ny)||inAnyBridge(nx,ny)||riverFieldRaw(nx,ny)>=1.12){seg[k][0]=nx;seg[k][1]=ny;}
        }
      }
      // If any interior point is still wet after gradient repulsion, invoke dry-land A*
      let stillWet=false;
      for(let k=1;k<seg.length-1;k++){
        const q=seg[k];if(!inSafe(q[0],q[1])&&!inAnyBridge(q[0],q[1])&&riverFieldRaw(q[0],q[1])<1.02){stillWet=true;break;}
      }
      if(stillWet){const ap=astarDry(p0,p1);if(ap)return ap;}
      return seg;
    };
    const appendLine=(dst,p0,p1)=>{
      const d_=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),ns=Math.max(1,Math.ceil(d_/3));
      for(let k=1;k<=ns;k++)dst.push([p0[0]+(p1[0]-p0[0])*k/ns,p0[1]+(p1[1]-p0[1])*k/ns]);
    };
    if(wbs.length){
      const out=[[a.x,a.y]];
      let curPt=[a.x,a.y],curTan=null;
      for(const wb of wbs){
        const seg=routeDrySegment(curPt,curTan,wb.entryApp,wb.tanIn);
        for(let k=1;k<seg.length;k++)out.push(seg[k]);
        appendLine(out,wb.entryApp,wb.entryAbut);
        appendLine(out,wb.entryAbut,wb.exitAbut);
        appendLine(out,wb.exitAbut,wb.exitApp);
        curPt=wb.exitApp;curTan=wb.tanOut;
      }
      const tail=routeDrySegment(curPt,curTan,[b.x,b.y],null);
      for(let k=1;k<tail.length;k++)out.push(tail[k]);
      pts.length=0;for(const p of out)pts.push(p);
    }else if(intervals.length){
      // Only bank grazes were found: gently push road points away from water onto dry ground
      for(let it=0;it<8;it++){
        for(let k=1;k<pts.length-1;k++){
          const q=pts[k];if(inSafe(q[0],q[1]))continue;
          const dv=riverFieldRaw(q[0],q[1]);
          if(dv<minDry){
            const gx=riverFieldRaw(q[0]+1,q[1])-riverFieldRaw(q[0]-1,q[1]);
            const gy=riverFieldRaw(q[0],q[1]+1)-riverFieldRaw(q[0],q[1]-1);
            const gl=Math.hypot(gx,gy);
            if(gl>1e-4){const push=(minDry-dv)*2.0+0.5;q[0]+=(gx/gl)*push;q[1]+=(gy/gl)*push;}
          }
        }
      }
    }
    if(wbs.length||intervals.length){
      x0=1e9;y0=1e9;x1=-1e9;y1=-1e9;
      for(const p of pts){if(p[0]<x0)x0=p[0];if(p[1]<y0)y0=p[1];if(p[0]>x1)x1=p[0];if(p[1]>y1)y1=p[1];}
    }
  }
  e={pts,hw,x0,y0,x1,y1,a,b,bridges};ecache.set(k,e);if(a.town&&b.town)genPylons(e,i,j,d);return e;}
// v10.6: a high-voltage line runs beside every town-to-town road, set back from the verge on one side
function genPylons(e,i,j,d){const r=mulberry(ihash(i*7+d,j,SEED+701)),side=r()<.5?1:-1,off=e.hw+7,P=e.pts;e.pyl=[];let acc=0,next=6+r()*6;
  for(let k=0;k<P.length-1;k++){const ax=P[k][0],ay=P[k][1],l=Math.hypot(P[k+1][0]-ax,P[k+1][1]-ay)||1,dx=(P[k+1][0]-ax)/l,dy=(P[k+1][1]-ay)/l;
    while(acc+l>=next){const t=(next-acc)/l,x=ax+dx*l*t-dy*side*off,y=ay+dy*l*t+dx*side*off;next+=17;
      if(Math.hypot(x-e.a.x,y-e.a.y)<e.a.town.R+5||Math.hypot(x-e.b.x,y-e.b.y)<e.b.town.R+5)continue;
      const q=r(),s=q<.6?0:q<.76?1:q<.9?3:2,tx=Math.floor(x),ty=Math.floor(y);
      if(typeof riverFieldRaw==='function'&&riverFieldRaw(tx+.5,ty+.5)<1.25)continue;
      const p={x:tx,y:ty,s,e,idx:e.pyl.length};e.pyl.push(p);PYLM.set(tx+','+ty,p);}
    acc+=l;}}
function roadSegs(bx,by){const k=bx+','+by;let L=rcache.get(k);if(L)return L;L=[];
  const x0=bx*RBK,y0=by*RBK,x1=x0+RBK,y1=y0+RBK,i0=Math.floor(x0/NC),j0=Math.floor(y0/NC);
  for(let j=j0-2;j<=j0+2;j++)for(let i=i0-2;i<=i0+2;i++)for(let d=0;d<4;d++){const e=edgePts(i,j,d);if(!e)continue;const m=e.hw+3;if(e.x1<x0-m||e.x0>x1+m||e.y1<y0-m||e.y0>y1+m)continue;
    for(let s=0;s<e.pts.length-1;s++){const a=e.pts[s],b=e.pts[s+1];if(Math.max(a[0],b[0])<x0-m||Math.min(a[0],b[0])>x1+m||Math.max(a[1],b[1])<y0-m||Math.min(a[1],b[1])>y1+m)continue;L.push([a[0],a[1],b[0],b[1],e.hw]);}}
  for(let j=j0-1;j<=j0+2;j++)for(let i=i0-1;i<=i0+2;i++){const n=node(i,j);if(!n.town)continue;const M=n.town.R+5;if(n.x+M<x0||n.x-M>x1||n.y+M<y0||n.y-M>y1)continue;
    for(const s of townStreets(n.town)){const m=s[4]+3;if(Math.max(s[0],s[2])<x0-m||Math.min(s[0],s[2])>x1+m||Math.max(s[1],s[3])<y0-m||Math.min(s[1],s[3])>y1+m)continue;L.push(s);}}
  rcache.set(k,L);return L;}
// nearest road: e = distance past the road edge (<0 means on the road), q = vector to the centre line, v = road direction
function roadAt(tx,ty){const L=roadSegs(Math.floor(tx/RBK),Math.floor(ty/RBK));if(!L.length)return null;const px=tx+.5,py=ty+.5;let best=1e9,R=null;
  for(const s of L){const vx=s[2]-s[0],vy=s[3]-s[1],l2=vx*vx+vy*vy||1;let t=((px-s[0])*vx+(py-s[1])*vy)/l2;t=t<0?0:t>1?1:t;const qx=s[0]+vx*t-px,qy=s[1]+vy*t-py,d=Math.sqrt(qx*qx+qy*qy);
    if(d-s[4]<best){best=d-s[4];R={e:best,d,hw:s[4],vx,vy,qx,qy};}}
  return R;}
// Cached orthogonal bridge spans per RBK block
function bridgeSegs(bx,by){const k=bx+','+by;let L=bcache.get(k);if(L)return L;L=[];
  const x0=bx*RBK-4,y0=by*RBK-4,x1=(bx+1)*RBK+4,y1=(by+1)*RBK+4,i0=Math.floor(x0/NC),j0=Math.floor(y0/NC);
  for(let j=j0-2;j<=j0+2;j++)for(let i=i0-2;i<=i0+2;i++)for(let d=0;d<4;d++){
    const e=edgePts(i,j,d);if(!e||!e.bridges||!e.bridges.length)continue;
    if(e.x1<x0-6||e.x0>x1+6||e.y1<y0-6||e.y0>y1+6)continue;
    for(const br of e.bridges){if(br.x1+2<x0||br.x0-2>x1||br.y1+2<y0||br.y0-2>y1)continue;L.push(br);}
  }
  bcache.set(k,L);return L;}
function crossingAt(tx,ty){const L=bridgeSegs(Math.floor(tx/RBK),Math.floor(ty/RBK));if(!L.length)return null;
  for(const b of L){
    if(tx>=b.x0&&tx<=b.x1&&ty>=b.y0&&ty<=b.y1){
      const lane=b.alongX?(ty-b.y0):(tx-b.x0),spanIdx=b.alongX?(tx-b.x0):(ty-b.y0),spanLen=b.alongX?(b.x1-b.x0+1):(b.y1-b.y0+1);
      const pos=b.alongX?tx:ty;
      if(b.variant==='ford'){
        return{kind:'ford',alongX:b.alongX,main:b.main,w:b.w,lane,isBackEdge:lane===0,isFrontEdge:lane===b.w-1,spanIdx,spanLen,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,b};
      }
      if(b.variant==='collapsed'&&pos>=b.gap0&&pos<=b.gap1){
        return{kind:'gap',alongX:b.alongX,main:b.main,w:b.w,lane,isBackEdge:lane===0,isFrontEdge:lane===b.w-1,spanIdx,spanLen,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,b};
      }
      const brokenStart=b.variant==='collapsed'&&pos===b.gap1+1;
      const brokenEnd=b.variant==='collapsed'&&pos===b.gap0-1;
      return{kind:'deck',alongX:b.alongX,main:b.main,w:b.w,lane,isBackEdge:lane===0,isFrontEdge:lane===b.w-1,spanIdx,spanLen,brokenStart,brokenEnd,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,b};
    }
    if(b.variant==='ford')continue;
    if(b.alongX&&ty>=b.y0&&ty<=b.y1&&(tx===b.x0-1||tx===b.x1+1)){
      const lane=ty-b.y0;
      return{kind:'abut',alongX:true,main:b.main,w:b.w,lane,isBackEdge:lane===0,isFrontEdge:lane===b.w-1,endSide:tx===b.x0-1?-1:1,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,b};
    }
    if(!b.alongX&&tx>=b.x0&&tx<=b.x1&&(ty===b.y0-1||ty===b.y1+1)){
      const lane=tx-b.x0;
      return{kind:'abut',alongX:false,main:b.main,w:b.w,lane,isBackEdge:lane===0,isFrontEdge:lane===b.w-1,endSide:ty===b.y0-1?-1:1,x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,b};
    }
  }
  return null;}
function bridgeAt(tx,ty){const c=crossingAt(tx,ty);return(c&&(c.kind==='deck'||c.kind==='abut'))?c:null;}
function nearBridge(tx,ty,pad){const p=pad===undefined?2:pad,L=bridgeSegs(Math.floor(tx/RBK),Math.floor(ty/RBK));
  for(const b of L){
    const ab=b.variant==='ford'?0:1;
    const ax0=b.alongX?b.x0-ab:b.x0,ax1=b.alongX?b.x1+ab:b.x1,ay0=b.alongX?b.y0:b.y0-ab,ay1=b.alongX?b.y1:b.y1+ab;
    if(tx>=ax0-p&&tx<=ax1+p&&ty>=ay0-p&&ty<=ay1+p)return true;
  }
  return false;}
function nearAbutment(tx,ty){const L=bridgeSegs(Math.floor(tx/RBK),Math.floor(ty/RBK));
  for(const b of L){
    if(b.variant==='ford')continue;
    if(b.alongX){
      if((Math.abs(tx-(b.x0-1))<=1||Math.abs(tx-(b.x1+1))<=1)&&ty>=b.y0-2&&ty<=b.y1+2)return true;
    } else {
      if((Math.abs(ty-(b.y0-1))<=1||Math.abs(ty-(b.y1+1))<=1)&&tx>=b.x0-2&&tx<=b.x1+2)return true;
    }
  }
  return false;}
// ---------- towns ----------
function townAt(tx,ty){const i0=Math.round(tx/NC),j0=Math.round(ty/NC);for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){const n=node(i,j);if(n.town){const dx=tx-n.x,dy=ty-n.y;if(dx*dx+dy*dy<n.town.R*n.town.R)return n.town;}}return null;}
function townsNear(tx,ty){const k=Math.floor(tx/16)+','+Math.floor(ty/16);let L=tncache.get(k);if(L)return L;L=[];const cx=Math.floor(tx/16)*16+8,cy=Math.floor(ty/16)*16+8;
  const i0=Math.round(cx/NC),j0=Math.round(cy/NC);for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){const n=node(i,j);if(n.town){const m=n.town.R+30;if(Math.abs(cx-n.x)<m&&Math.abs(cy-n.y)<m)L.push(genTown(n.town));}}
  tncache.set(k,L);return L;}
const BKIND={house:{wall:'BRICK',floor:'WOOD'},store:{wall:'CONC',floor:'TILE'},gas:{wall:'CONC',floor:'TILE'},clinic:{wall:'CONC',floor:'TILE'},workshop:{wall:'SWALL',floor:'SFLOOR'},bunker:{wall:'CONC',floor:'TILE'},
  hospital:{wall:'CONC',floor:'TILE'},market:{wall:'CONC',floor:'TILE'},police:{wall:'BRICK',floor:'TILE'},
  motel:{wall:'CONC',floor:'SFLOOR'},church:{wall:'BRICK',floor:'WOOD'},nursery:{wall:'CONC',floor:'TILE'},ranger:{wall:'BRICK',floor:'WOOD'},depot:{wall:'BRICK',floor:'SFLOOR'},
  firestation:{wall:'BRICK',floor:'SFLOOR'},school:{wall:'BRICK',floor:'TILE'},factory:{wall:'SWALL',floor:'SFLOOR'}};
// rare landmark buildings: big, sturdier, and the scavengers never cleaned them out
const LANDMARK={hospital:{n:['St. Jude Hospital','Mercy General','County Hospital','Memorial Hospital','Good Shepherd Hospital','Valley Medical Center'],w:[15,18],h:[12,14]},
  market:{n:['Food Giant','SuperMart','Big Basket','Valu-Mart','Thriftway','Sav-Mor','Fresh Fare'],w:[15,18],h:[11,13]},
  police:{n:['Police Dept','Sheriff','Precinct 9','County Sheriff','State Patrol'],w:[11,13],h:[9,11]},
  firestation:{n:['Engine Co. 4','County Fire Dept','Station 7 Firehouse','Hook & Ladder 3','Red Rock Fire Dept'],w:[13,15],h:[10,12]},
  school:{n:['Oakridge Elementary','Valley High School','Lincoln Academy','Mesa Public School','Harlan Middle School'],w:[16,18],h:[11,13]},
  factory:{n:['Apex Foundry','Redrock Ironworks','Cinder Mill Works','Dustbelt Steel Co.','Pacific Smelting'],w:[15,18],h:[11,13]},
  church:{n:['St. Mark\'s Chapel','First Parish Church','Grace Desert Chapel','Old Stone Church','Holy Cross Mission'],w:[11,13],h:[11,13]},
  motel:{n:['Starlight Motor Inn','Sunset Highway Motel','Desert Palms Lodge','Cactus Sands Motel'],w:[14,17],h:[8,9]}};
// shop signs for every non-home building in town (homes never get one)
const SIGNN={store:['Hardware','General Store','Pharmacy','Liquor','Pawn Shop','Drugs','Diner','Laundromat','Bait & Tackle','Five & Dime','Grocery','Feed & Seed','Hotel','Motel','Bar & Grill','Cafe',
    'Barber','Bank','Post Office','Cinema','Bakery','Butcher','Tailor','Radio Repair','Books','Toys','Gun Shop','Shoe Repair','Insurance','Realty','Arcade','Bowling','Dry Cleaning','Pizza','Hobby Shop','Appliances','Furniture','Electronics','Sporting Goods','Thrift Store','Florist','Jeweler','Music','TV Repair','Dentures','Locksmith','Video Rental','Pet Store'],
  gas:['Gas','Fuel','Gas N Go','Petro King','Road Star Fuel','Service Station','Truck Stop'],clinic:['Clinic','Doctor','Dentist','Medical','Urgent Care','Vet Clinic','Pharmacy'],
  workshop:['Garage','Auto Repair','Machine Shop','Welding','Tires','Body Shop','Radiators'],bunker:['Fallout Shelter','Civil Defense','Authorized Only'],
  motel:['Starlight Motel','Sunset Inn','Highway Motel','Desert Lodge'],church:['Parish Chapel','Grace Church','St. Jude Mission'],
  depot:['Freight Depot','Rail Cargo','Switchyard Office'],nursery:['Seed Nursery','Botanical Supply'],ranger:['Forestry Station','Ranger Post']};
const SIGNOWN=['Joe\'s','Mae\'s','Ray\'s','Hank\'s','Dot\'s','Bud\'s','Lou\'s','Earl\'s','Vern\'s','Ida\'s','Gus\'s','Pop\'s'];
function signName(kind,seed){const L=SIGNN[kind];if(!L)return null;const r=mulberry(seed);const n=L[Math.floor(r()*L.length)];return((kind==='store'||kind==='workshop'||kind==='gas')&&r()<.4?SIGNOWN[Math.floor(r()*SIGNOWN.length)]+' '+n:n).toUpperCase();}
POI_COL.landmark='#e05a8a';
const FACE={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]};
// modular floorplan + decay pass. g: 0 outside, 1 floor, 2 wall, 3 breach rubble, 4 overgrown floor
function makeBld(x0,y0,w,h,kind,facing,decay,r,opt){opt=opt||{};const g=new Uint8Array(w*h),ins=new Uint8Array(w*h).fill(1),I=(x,y)=>y*w+x,inb=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
  const shape=opt.rect?0:pickW(r(),[[0,3],[1,3],[2,2],[3,3]]);
  const opp={N:'S',S:'N',W:'E',E:'W'};
  if(shape===1&&w>=7&&h>=7){const cs=[[0,0,'N','W'],[1,0,'N','E'],[0,1,'S','W'],[1,1,'S','E']].filter(c=>c[2]!==facing&&c[3]!==facing);const c=cs[Math.floor(r()*cs.length)];
    const cw=Math.floor(w*(.35+r()*.2)),ch=Math.floor(h*(.35+r()*.2));for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)ins[I(c[0]?w-1-x:x,c[1]?h-1-y:y)]=0;}
  if(shape===2&&w>=8&&h>=8){const side=opp[facing],horiz=side==='N'||side==='S',len=horiz?w:h,oth=horiz?h:w,nw=Math.max(2,Math.floor(len*(.3+r()*.15))),nd=Math.max(2,Math.floor(oth*(.3+r()*.2))),st=Math.floor((len-nw)/2);
    for(let a=0;a<nw;a++)for(let b=0;b<nd;b++){const x=horiz?st+a:(side==='W'?b:w-1-b),y=horiz?(side==='N'?b:h-1-b):st+a;ins[I(x,y)]=0;}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!ins[I(x,y)])continue;let edge=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(!inb(X,Y)||!ins[I(X,Y)])edge=true;}g[I(x,y)]=edge?2:1;}
  // v10.6: rooms (see 3b_rooms.js). Separate RNG so room layout never shifts the rest of the building
  const rr=mulberry(ihash(x0,y0,SEED+601)),gaps=partitionRooms(g,w,h,kind,rr);
  // door on the side facing the road
  const exterior=(x,y,f)=>{const[fx,fy]=FACE[f];const X=x+fx,Y=y+fy,Xi=x-fx,Yi=y-fy;if(g[I(x,y)]!==2)return false;if(inb(X,Y)&&ins[I(X,Y)])return false;if(!inb(Xi,Yi)||g[I(Xi,Yi)]!==1)return false;
    const ax=fy?1:0,ay=fx?1:0;return inb(x+ax,y+ay)&&inb(x-ax,y-ay)&&g[I(x+ax,y+ay)]===2&&g[I(x-ax,y-ay)]===2;};
  let door=null;for(const f of[facing,'S','E','W','N']){const c=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(exterior(x,y,f))c.push([x,y]);if(c.length){door=c[Math.floor(c.length/2+(r()-.5)*c.length*.5)];door.push(f);break;}}
  const doorCells=[];if(door){g[I(door[0],door[1])]=1;doorCells.push([door[0],door[1]]);const[fx,fy]=FACE[door[2]];const nx=door[0]+(fy?1:0),ny=door[1]+(fx?1:0);if(exterior(nx,ny,door[2])&&r()<.6){g[I(nx,ny)]=1;doorCells.push([nx,ny]);}}
  const roof=new Uint8Array(w*h);for(let i=0;i<w*h;i++)roof[i]=g[i]?1:0;
  const feats=[],X=x=>x0+x,Y=y=>y0+y;
  if(!opt.intact){
    // breaches
    const ext=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const f of['N','S','E','W'])if(exterior(x,y,f))ext.push([x,y,f]);
    const nb=Math.round(decay*ext.length/7);const brk=[];
    for(let k=0;k<nb&&ext.length;k++){const[x,y,f]=ext[Math.floor(r()*ext.length)];const[fx,fy]=FACE[f],ax=fy?1:0,ay=fx?1:0,len=1+Math.floor(r()*3);
      for(let s=0;s<len;s++){const cx=x+ax*s,cy=y+ay*s;if(!inb(cx,cy)||g[I(cx,cy)]!==2)break;if(!inb(cx-fx,cy-fy)||g[I(cx-fx,cy-fy)]===2)break;g[I(cx,cy)]=3;brk.push([cx,cy,fx,fy]);}}
    // collapsed roof
    const nh=decay>.3?1+Math.floor(r()*decay*4):0;const holes=[];
    for(let k=0;k<nh;k++){const cx=Math.floor(r()*w),cy=Math.floor(r()*h);if(!g[I(cx,cy)])continue;const rad=1+r()*2.2;holes.push([cx,cy,rad]);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dd=Math.hypot(x-cx,y-cy)+(hash(X(x),Y(y),SEED+433)-.5)*1.4;if(dd<rad)roof[I(x,y)]=0;}}
    // weeds creep in through breaches and under holes
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(g[I(x,y)]!==1)continue;let near=!roof[I(x,y)];for(const b of brk)if(Math.abs(b[0]-x)+Math.abs(b[1]-y)<=2)near=true;if(near&&r()<.55)g[I(x,y)]=4;}
    // debris outside breaches, weeds against walls
    for(const[cx,cy,fx,fy]of brk){if(r()<.75)feats.push([X(cx+fx),Y(cy+fy),'rubble']);if(r()<.35)feats.push([X(cx+fx*2+(r()<.5?1:-1)*(fy?1:0)),Y(cy+fy*2+(r()<.5?1:-1)*(fx?1:0)),'rubble']);if(r()<.4)feats.push([X(cx-fx),Y(cy-fy),'rubble']);}
    for(const[x,y,f]of ext){const[fx,fy]=FACE[f];if(r()<.05+decay*.08)feats.push([X(x+fx),Y(y+fy),r()<.6?'weeds':'rubble']);}
    // barricaded door
    if(door&&r()<.15+decay*.6){const[fx,fy]=FACE[door[2]];feats.push([X(door[0]+fx*2),Y(door[1]+fy*2),'barricade']);}}
  const b={x0,y0,w,h,kind,g,roof,facing,decay,boardP:opt.intact?0:.2+decay*.65,feats,door:door&&[X(door[0]),Y(door[1]),door[2]],doorCells:doorCells.map(([x,y])=>[X(x),Y(y)])};
  // workbench spot: floor with a wall directly behind (north)
  if(kind==='workshop'||kind==='factory'||kind==='firestation'||kind==='depot'||opt.bench||r()<.22){const c=[];for(let y=1;y<h;y++)for(let x=0;x<w;x++)if(g[I(x,y)]===1&&g[I(x,y-1)]===2)c.push([x,y]);if(c.length){const p=c[Math.floor(r()*c.length)];b.bench=X(p[0])+','+Y(p[1]);}}
  b.pw=new Set(gaps.pw.filter(([x,y])=>g[I(x,y)]===2).map(([x,y])=>X(x)+','+Y(y)));
  assignStyle(b,roof,g,w,h,opt);
  roomsForBld(b,g,w,h,gaps,door?Object.assign([door[0],door[1],door[2]],{cells:doorCells}):null,rr);
  planFloors(b,g,w,h,opt);
  return b;}
function bldTile(b,tx,ty){const lx=tx-b.x0,ly=ty-b.y0;if(lx<0||ly<0||lx>=b.w||ly>=b.h)return -1;const v=b.g[ly*b.w+lx];if(!v)return -1;const K_=BKIND[b.kind];
  if(v===1)return b.fl&&b.fl[ly*b.w+lx]?b.fl[ly*b.w+lx]:T[K_.floor];if(v===2)return T[K_.wall];if(v===3)return T.RUBBLE;return hash(tx,ty,SEED+435)<.55?T.GRASS:T.DIRT;}
function rectClear(x0,y0,w,h,pad){for(let y=y0-pad;y<y0+h+pad;y++)for(let x=x0-pad;x<x0+w+pad;x++){if(y>y0-pad&&y<y0+h+pad-1&&x>x0-pad&&x<x0+w+pad-1&&(x-x0)%3&&(y-y0)%3)continue;const rd=roadAt(x,y);if(rd&&rd.e<.6)return false;}return true;}
function townLines(n){const L=[];const add=(i,j,d,rev)=>{const e=edgePts(i,j,d);if(!e)return;const pts=rev?e.pts.slice().reverse():e.pts;L.push({pts,hw:e.hw});};
  add(n.i,n.j,0,0);add(n.i-1,n.j,0,1);add(n.i,n.j,1,0);add(n.i,n.j-1,1,1);add(n.i,n.j,2,0);add(n.i-1,n.j-1,2,1);add(n.i,n.j,3,0);add(n.i-1,n.j+1,3,1);return L;}
function genTown(t){if(t.blds)return t;const n=t.node,r=mulberry(ihash(n.i,n.j,SEED+431));t.blds=[];t.bmap=new Map();t.feat=new Map();t.fvar=new Map();t.fmir=new Map();t.crosswalks=new Map();t.alley=new Set();t.webs=new Set();t.fm=new Map();t.qc=new Map();t.qbX=new Set();t.qsign=new Map();t.lotKind=new Map();t.checks=[];const rects=[];
  t.box=typeof townBoxFor==='function'?townBoxFor(t):{x0:Math.round(n.x-Math.max(18,Math.round(t.R*.85))),y0:Math.round(n.y-Math.max(18,Math.round(t.R*.85))),x1:Math.round(n.x+Math.max(18,Math.round(t.R*.85))),y1:Math.round(n.y+Math.max(18,Math.round(t.R*.85)))};t.pmat=r()<.85?3:4;
  const A=(typeof TOWN_ARCH!=='undefined'&&TOWN_ARCH[t.arch])||{plaza:.4,lm:['hospital','market','police','firestation','school','factory','church','motel']};
  const overlaps=(x0,y0,w,h)=>rects.some(q=>x0<q[0]+q[2]+1&&x0+w+1>q[0]&&y0<q[1]+q[3]+1&&y0+h+1>q[1]);
  const F=t._f={home:0,far:0,ovl:0,road:0,ok:0};
  const place=(x0,y0,w,h,facing,kind,lm)=>{if(Math.hypot(x0+w/2,y0+h/2)<34){F.home++;return false;}if(x0<t.box.x0+2||y0<t.box.y0+2||x0+w>t.box.x1-1||y0+h>t.box.y1-1){F.far++;return false;}if(overlaps(x0,y0,w,h)){F.ovl++;return false;}if(!rectClear(x0,y0,w,h,1)){F.road++;return false;}F.ok++;
    const b=makeBld(x0,y0,w,h,kind,facing,lm?Math.min(.5,t.decay*.6):Math.min(.95,t.decay*(.55+r()*.9)),r,{bench:false,rect:!!lm||kind==='motel'||kind==='church'});b.id=t.id+'_'+t.blds.length;rects.push([x0,y0,w,h]);t.blds.push(b);
    if(lm){const L=LANDMARK[kind];b.lm=1;b.name=L.n[Math.floor(r()*L.n.length)];b.sign=b.name.toUpperCase();}
    else if(kind!=='house')b.sign=signName(kind,ihash(x0,y0,SEED+555));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(b.g[y*w+x])t.bmap.set((x0+x)+','+(y0+y),b);
    for(const f of b.feats){
      if(f[2]==='barricade')continue;// barricades in towns belong only at deliberate quarantine roadblocks
      const fk=f[0]+','+f[1],rd=roadAt(f[0],f[1]);
      if(t.bmap.has(fk)||(rd&&rd.e<0))continue;// never dump building debris onto asphalt road tiles
      t.feat.set(fk,f[2]);}
    if(kind==='gas'&&b.door){const[fx,fy]=FACE[b.door[2]];for(const s of[-2,2]){const px=b.door[0]+fx*4+(fy?s:0),py=b.door[1]+fy*4+(fx?s:0),pk=px+','+py,rd=roadAt(px,py);if(!t.bmap.has(pk)&&!(rd&&rd.e<0.8))t.feat.set(pk,'pump');}}
    return true;};
  const lines=townLines(n);
  // Reserve a central Civic Plaza / Park / Foundry Yard / Garrison Yard on qualifying towns so every town has a memorable heart!
  if(!t.small&&r()<(A.plaza||.45)){
    const pw=11+Math.floor(r()*3),ph=11+Math.floor(r()*3);
    for(let att=0;att<10;att++){
      const px0=Math.round(n.x-pw/2+(r()-.5)*18),py0=Math.round(n.y-ph/2+(r()-.5)*18);
      if(px0<t.box.x0+4||py0<t.box.y0+4||px0+pw>t.box.x1-4||py0+ph>t.box.y1-4)continue;
      if(Math.hypot(px0+pw/2,py0+ph/2)<38||!rectClear(px0,py0,pw,ph,1))continue;
      t.plaza={x0:px0,y0:py0,w:pw,h:ph};rects.push([px0,py0,pw,ph]);break;
    }
  }
  // Archetype-weighted landmark buildings (up to 1 in medium towns, up to 2 in big towns!)
  const lmTarget=t.big?(r()<.55?2:1):(!t.small&&r()<.62*(DF().lmF||1)?1:(t.small&&r()<.18?1:0));
  const usedLm=new Set();
  for(let li=0;li<lmTarget;li++){
    const pool=(A.lm||['hospital','market','police']).filter(k=>LANDMARK[k]&&!usedLm.has(k));
    if(!pool.length)break;
    const kind=pool[Math.floor(r()*pool.length)],L=LANDMARK[kind];let done=false;
    for(const ln of lines){if(done)break;const P=ln.pts;for(let k=1;k<P.length-1&&!done;k++){const p=P[k],q=P[k+1],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,dx=(q[0]-p[0])/l,dy=(q[1]-p[1])/l;
      if(Math.hypot(p[0]-n.x,p[1]-n.y)>t.R*.7)break;
      for(const side of[1,-1]){const w=L.w[0]+Math.floor(r()*(L.w[1]-L.w[0]+1)),h=L.h[0]+Math.floor(r()*(L.h[1]-L.h[0]+1)),nx=-dy*side,ny=dx*side,horiz=Math.abs(nx)>Math.abs(ny);
        const LOT=kind==='market'?8:0,set=ln.hw+2.2+LOT,cx=p[0]+nx*set+(horiz?Math.sign(nx)*w/2:0),cy=p[1]+ny*set+(horiz?0:Math.sign(ny)*h/2),facing=horiz?(nx>0?'W':'E'):(ny>0?'N':'S');
        if(place(Math.round(cx-w/2),Math.round(cy-h/2),w,h,facing,kind,1)){done=true;usedLm.add(kind);
          // supermarket parking lot between the store front and the road: cracked asphalt, rows of dead cars, strewn trolleys
          if(LOT){const b=t.blds[t.blds.length-1],bx0=b.x0,by0=b.y0,lr=mulberry(ihash(bx0,by0,SEED+611));let lx0,ly0,lw,lh;
            if(facing==='W'){lx0=bx0-LOT;ly0=by0;lw=LOT;lh=h;}else if(facing==='E'){lx0=bx0+w;ly0=by0;lw=LOT;lh=h;}else if(facing==='N'){lx0=bx0;ly0=by0-LOT;lw=w;lh=LOT;}else{lx0=bx0;ly0=by0+h;lw=w;lh=LOT;}
            t.lot=t.lot||new Set();for(let y=ly0;y<ly0+lh;y++)for(let x=lx0;x<lx0+lw;x++)t.lot.add(x+','+y);rects.push([lx0,ly0,lw,lh]);
            // cell at depth d from the store front and position a along it
            const at=(d,a)=>facing==='W'?[bx0-1-d,by0+a]:facing==='E'?[bx0+w+d,by0+a]:facing==='N'?[bx0+a,by0-1-d]:[bx0+a,by0+h+d];
            const along=facing==='W'||facing==='E'?h:w,doorA=b.door?(facing==='W'||facing==='E'?b.door[1]-by0:b.door[0]-bx0):-9,vert=facing==='N'||facing==='S';
            for(const d of[1,4])for(let a=1;a<along-1;a+=2){if(Math.abs(a-doorA)<=1||lr()>.5)continue;const c1=at(d,a),c2=at(d+1,a),c=[Math.min(c1[0],c2[0]),Math.min(c1[1],c2[1])];t.feat.set(c[0]+','+c[1],vert?'carv':'car');}
            for(let k=0;k<4+Math.floor(lr()*4);k++){const c=at(Math.floor(lr()*LOT),Math.floor(lr()*along));const key=c[0]+','+c[1];if(!t.feat.has(key))t.feat.set(key,'trolley');}
            for(const a of[Math.floor(along*.25),Math.floor(along*.75)]){const c=at(3,a);t.feat.set(c[0]+','+c[1],'lamp');}}
          // Gate high-tier town landmarks using the building's existing door + vault locker, and dress infested landmarks with hive props
          {const b=t.blds[t.blds.length-1];
            const vx=b.x0+2,vy=b.y0+2;
            if(b.g[(vy-b.y0)*b.w+(vx-b.x0)]===1)t.feat.set(vx+','+vy,'sec_locker');
            if(b.door&&(kind==='police'||kind==='factory'||kind==='hospital'||kind==='firestation')){
              b.lockType=kind==='factory'?'welded':kind==='hospital'?'blast':kind==='police'?'chained':'rubble';
            }
            if(typeof isInfestedSite==='function'&&isInfestedSite(b.id,b.x0+b.w/2,b.y0+b.h/2,kind)){
              b.infested=1;t.infested=1;
              const cx=b.x0+(b.w>>1),cy=b.y0+b.h+1;
              if(!t.bmap.has(cx+','+cy))t.feat.set(cx+','+cy,'nest_core');
              for(const[dx,dy,tp]of[[-2,1,'spore_sac'],[2,1,'spore_sac'],[-1,2,'chitin_mound'],[2,2,'chitin_mound']]){
                const hx=cx+dx,hy=cy+dy;if(!t.bmap.has(hx+','+hy)&&!t.feat.has(hx+','+hy))t.feat.set(hx+','+hy,tp);
              }
            }
          }
          break;}}}}}
  // v10.9: buildings line the highways and every side street, packed tight (one-tile alleys), sized and chosen by district
  const streets=townStreets(t).map(s=>{const L=Math.hypot(s[2]-s[0],s[3]-s[1]),N=Math.max(1,Math.ceil(L/3)),pts=[];for(let q=0;q<=N;q++)pts.push([s[0]+(s[2]-s[0])*q/N,s[1]+(s[3]-s[1])*q/N]);return{pts,hw:s[4],street:1};});
  const allLines=lines.concat(streets);let gasN=0;
  const front=ln=>{let s=ln.street?1.2:2+r()*3;const P=ln.pts;let acc=0,k=0;
    const at=(S)=>{while(k<P.length-1){const l=Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1]);if(acc+l>=S){const u=(S-acc)/l;return[P[k][0]+(P[k+1][0]-P[k][0])*u,P[k][1]+(P[k+1][1]-P[k][1])*u,(P[k+1][0]-P[k][0])/l,(P[k+1][1]-P[k][1])/l];}acc+=l;k++;}return null;};
    while(true){const p=at(s);if(!p||Math.hypot(p[0]-n.x,p[1]-n.y)>t.R+4)break;let step=1;
      for(const side of[-1,1]){if(r()<(ln.street?.06:.08))continue;const dist=districtAt(t,p[0],p[1]),Z=DISTRICT[dist];
        let kind=pickW(r(),Z.kinds);if(kind==='gas'&&gasN>=2)kind='store';if(!ln.street&&!gasN&&r()<.3)kind='gas';
        let w=Z.w[0]+Math.floor(r()*(Z.w[1]-Z.w[0]+1)),h=Z.h[0]+Math.floor(r()*(Z.h[1]-Z.h[0]+1));if(kind==='gas'){w=Math.max(w,8);h=Math.max(h,7);}
        const nx=-p[3]*side,ny=p[2]*side,horiz=Math.abs(nx)>Math.abs(ny);
        if(ln.street){const maxD=Math.floor(STREET_S/2-ln.hw-1.8);if(horiz)w=Math.min(w,maxD);else h=Math.min(h,maxD);}
        const set=ln.hw+1.3+r()*(ln.street?.2:.8),facing=horiz?(nx>0?'W':'E'):(ny>0?'N':'S');
        // full size first, then the smallest plot this district allows
        let ok=false;for(const[ww,hh]of[[w,h],[Math.max(6,Math.min(w,Z.w[0])),Math.max(6,Math.min(h,Z.h[0]))]]){w=ww;h=hh;const cx=p[0]+nx*set+(horiz?Math.sign(nx)*w/2:0),cy=p[1]+ny*set+(horiz?0:Math.sign(ny)*h/2);if(place(Math.round(cx-w/2),Math.round(cy-h/2),w,h,facing,kind)){ok=true;break;}}
        if(ok){if(kind==='gas')gasN++;step=Math.max(step,(horiz?h:w)+Z.gap[0]+Math.floor(r()*(Z.gap[1]-Z.gap[0]+1)));}}
      s+=step+r()*.6;}};
  for(const ln of lines)front(ln);fillBlocks(t,place,r);for(const ln of streets)front(ln);
  // dense urban infill so blocks pack tightly inside t.box
  for(let a=0;a<Math.round(t.R*t.R/32);a++){const x=t.box.x0+2+r()*(t.box.x1-t.box.x0-4),y=t.box.y0+2+r()*(t.box.y1-t.box.y0-4),Z=DISTRICT[districtAt(t,x,y)],w=Z.w[0]+Math.floor(r()*(Z.w[1]-Z.w[0]+1)),h=Z.h[0]+Math.floor(r()*(Z.h[1]-Z.h[0]+1)),x0=Math.round(x-w/2),y0=Math.round(y-h/2);
    const rd=roadAt(x0+(w>>1),y0+(h>>1));let facing='S';if(rd){facing=Math.abs(rd.qx)>Math.abs(rd.qy)?(rd.qx>0?'E':'W'):(rd.qy>0?'S':'N');}place(x0,y0,w,h,facing,pickW(r(),Z.kinds));}
  const doorClear=typeof townDoorClear==='function'?townDoorClear(t):new Set(),noBlock=new Set();
  // Remove any building debris that landed inside doorway clearance
  for(const dk of doorClear)if(t.feat.has(dk))t.feat.delete(dk);
  townYards(t,r,doorClear);
  // continuous rectilinear perimeter wall (or welcome signs for unwalled archetypes) + civic plaza centerpiece
  if(typeof genTownPerimeterAndGates==='function')genTownPerimeterAndGates(t,r,doorClear,noBlock);
  if(typeof genTownPlaza==='function')genTownPlaza(t,r,doorClear,noBlock);
  // structured lots & back alleys before street props so surface masks know every lot/alley cell
  if(typeof genTownLots==='function')genTownLots(t,r,doorClear,noBlock);
  if(typeof genTownAlleys==='function')genTownAlleys(t,r,doorClear,noBlock);
  // rule-based street furniture: intersection stop signs, grid-aligned curb poles/lamps, same-run wires, hydrants, wall props
  if(typeof genTownStreetProps==='function')genTownStreetProps(t,allLines,r,doorClear,noBlock);
  // parked cars & stalled traffic: strictly on asphalt road tiles (never clipping sidewalks or doorways)
  const carOk=(fx,fy,tp)=>{const w=OBJ[tp].w||1,h=OBJ[tp].h||1;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=fx+i,y=fy+j,k=x+','+y,rd=roadAt(x,y);
      if(x<=t.box.x0+1||x>=t.box.x1-1||y<=t.box.y0+1||y>=t.box.y1-1)return false;
      if(!(rd&&rd.e<0)||t.bmap.has(k)||doorClear.has(k)||noBlock.has(k)||t.feat.has(k))return false;}
    return true;};
  const placeCar=(fx,fy,tp)=>{if(!carOk(fx,fy,tp))return false;const w=OBJ[tp].w||1,h=OBJ[tp].h||1;
    t.feat.set(fx+','+fy,tp);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(i||j)noBlock.add((fx+i)+','+(fy+j));return true;};
  for(const ln of allLines){const P=ln.pts;let acc=0;for(let k=0;k<P.length-1;k++){const ax=P[k][0],ay=P[k][1],l=Math.hypot(P[k+1][0]-ax,P[k+1][1]-ay),dx=(P[k+1][0]-ax)/l,dy=(P[k+1][1]-ay)/l;acc+=l;if(Math.hypot(ax-n.x,ay-n.y)>t.R*1.02)break;
    if(Math.floor(acc/7)===Math.floor((acc-l)/7))continue;const vert=Math.abs(dy)>Math.abs(dx);
    for(const side of[-1,1]){if(r()<.55)continue;const fx=Math.floor(ax-dy*side*ln.hw*.6),fy=Math.floor(ay+dx*side*ln.hw*.6);
      const bx=Math.floor(ax-dy*side*(ln.hw+3)),by=Math.floor(ay+dx*side*(ln.hw+3));
      if(!t.bmap.has(bx+','+by))continue;
      placeCar(fx,fy,r()<.12?(vert?'truckv':'truck'):(vert?'carv':'car'));}}}
  for(const ln of lines){const P=ln.pts;if(P.length<6||r()<.25)continue;const k0=2+Math.floor(r()*Math.min(P.length-4,Math.floor(t.R*.85/3)));const p=P[k0],q=P[k0+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dy=(q[1]-p[1])/l;
    const n_=2+Math.floor(r()*3),vert=Math.abs(dy)>Math.abs(dx);for(let c=0;c<n_;c++){const lane=(c%2?1:-1)*ln.hw*.42,ax=p[0]+dx*c*3.4-dy*lane,ay=p[1]+dy*c*3.4+dx*lane;const fx=Math.floor(ax),fy=Math.floor(ay);
      placeCar(fx,fy,r()<.2?(vert?'truckv':'truck'):(vert?'carv':'car'));}}
  if(typeof genTownOutskirts==='function')genTownOutskirts(t,r,noBlock);
  return t;}
function pick2(r,a){return a[Math.floor(r()*a.length)];}
function bldAt(tx,ty){for(const t of townsNear(tx,ty)){const b=t.bmap.get(tx+','+ty);if(b)return b;}const p=poiAt(tx,ty);if(p){const bs=p.blds||(p.b?[p.b]:null);if(bs)for(const b of bs){const lx=tx-b.x0,ly=ty-b.y0;if(lx>=0&&ly>=0&&lx<b.w&&ly<b.h&&b.g[ly*b.w+lx])return b;}}return null;}
function roofOver(tx,ty){if(BANY&&bsRoofOver(tx,ty))return true;const b=bldAt(tx,ty);if(!b)return false;return !!b.roof[(ty-b.y0)*b.w+(tx-b.x0)];}
function featAt(tx,ty){const k=tx+','+ty;for(const t of townsNear(tx,ty)){const f=t.feat.get(k);if(f)return f;}const p=poiAt(tx,ty);if(p&&p.feat)return p.feat.get(k)||null;return null;}
// ---------- isolated points of interest (v10.133: 23 POI types, higher density, multi-attempt & roadside placement) ----------
const ROADSIDE_POI={motel:1,gas:1,store:1,pileup:1,checkpoint:1,railyard:1};
function poiCell(cx,cy){const k=cx+','+cy;if(pcache.has(k))return pcache.get(k);let p=null;const r=mulberry(ihash(cx,cy,SEED+301));
  const ccx=cx*PC+PC/2,ccy=cy*PC+PC/2,bi=biomeRaw(Math.floor(ccx),Math.floor(ccy)),q9=bi===9;
  const prob=q9?.82:Math.min(.86,(DF().poi||.33)*1.85);
  if(r()<prob){const d=Math.hypot(ccx,ccy);
    if(d>34&&!townAt(Math.floor(ccx),Math.floor(ccy))){
      // Rich biome-specific POI pools so every landscape feels full of distinct destinations
      let types=['motel','church','trailerpark','greenhouse','lookout','fieldhosp','raidercamp','railyard','gas','camp','farm','yard','store','pileup','checkpoint','tower','substation','house'];
      if(bi===4||bi===6)types=['fieldhosp','raidercamp','crash','waterplant','bunker','yard','camp','railyard','church'];
      if(bi===2)types=['lookout','greenhouse','church','farm','trailerpark','camp','tower','motel','raidercamp','checkpoint','house'];
      if(bi===5||bi===7)types=['crash','raidercamp','trailerpark','railyard','motel','fieldhosp','bunker','waterplant','gas','yard','camp'];
      if(bi===8)types=['lookout','lookout','raidercamp','tower','substation','bunker','railyard','checkpoint','church','camp'];
      if(bi===9)types=['mine','rig','rig','mine','railyard','substation','raidercamp'];
      if(d>95&&bi!==9)types.push('bunker','crash','fieldhosp','raidercamp','railyard');
      // Check if a road passes through this cell; if so, boost roadside destinations!
      const nearRd=roadAt(Math.floor(ccx),Math.floor(ccy));
      if(nearRd&&nearRd.e<18&&bi!==9&&r()<.48)types=['motel','gas','pileup','checkpoint','railyard','trailerpark','fieldhosp','store'];
      const type=types[Math.floor(r()*types.length)];
      const S={house:[12,11],store:[16,13],gas:[18,13],camp:[13,11],farm:[22,15],yard:[16,13],bunker:[14,12],mine:[24,17],rig:[28,21],crash:[22,15],tower:[15,13],waterplant:[22,16],pileup:[20,12],checkpoint:[18,14],substation:[18,14],
        motel:[22,16],church:[24,16],trailerpark:[24,18],greenhouse:[22,16],lookout:[20,16],fieldhosp:[24,16],raidercamp:[22,16],railyard:[24,16]}[type];
      const w=S[0]+Math.floor(r()*3),h=S[1]+Math.floor(r()*2);
      const maxX=Math.max(1,PC-4-w),maxY=Math.max(1,PC-4-h);
      const wantsRoad=!!ROADSIDE_POI[type];
      let best=null,bestScore=-1e9;
      // Try up to 10 placements in the cell so roads & town margins don't silently wipe out POIs!
      for(let att=0;att<10;att++){
        const x0=cx*PC+2+Math.floor(r()*maxX),y0=cy*PC+2+Math.floor(r()*maxY);
        if(Math.hypot(x0+w/2,y0+h/2)<36)continue;
        if(townsNear(x0,y0).some(t=>Math.hypot(x0+w/2-t.node.x,y0+h/2-t.node.y)<t.R+Math.max(w,h)*.6+8))continue;
        let clear=true,minRd=99;
        for(let y=y0;y<y0+h&&clear;y+=2)for(let x=x0;x<x0+w;x+=2){
          const rd=roadAt(x,y);if(rd){if(rd.e<1.3){clear=false;break;}if(rd.e<minRd)minRd=rd.e;}
        }
        if(!clear)continue;
        // Avoid spawning squarely in the middle of a river channel
        if(typeof riverFieldRaw==='function'&&riverFieldRaw(x0+w/2,y0+h/2)<1.15)continue;
        const score=wantsRoad?(minRd<14?(20-minRd):0):0;
        if(score>bestScore){bestScore=score;best={x0,y0};if(!wantsRoad||minRd<7)break;}
      }
      if(best){const x0=best.x0,y0=best.y0;p={type,x0,y0,w,h,id:k,name:pname(type,r),bi};const dec=.38+r()*.38;
        if(typeof buildPoiZones==='function')buildPoiZones(p,r);
        if(type==='house'||type==='store')p.b=makeBld(x0+2,y0+2,w-4,h-4,type,'S',dec,r,{bench:hash(x0,y0,SEED+61)<.33});
        if(type==='bunker')p.b=makeBld(x0+2,y0+2,w-4,h-4,'bunker','S',0,r,{rect:1,intact:1});
        if(type==='mine')p.b=makeBld(x0+w-10,y0+2,8,7,'house','S',dec,r,{bench:1});
        if(type==='gas')p.b=makeBld(x0+1,y0+1,8,7,'gas','S',dec,r,{bench:1});
        if(type==='farm')p.b=makeBld(x0+w-10,y0+2,8,9,'house','S',dec,r,{bench:1});
        if(type==='tower')p.b=makeBld(x0+w-8,y0+2,6,6,'workshop','S',dec*.7,r,{rect:1});
        if(type==='waterplant')p.b=makeBld(x0+1,y0+1,8,7,'workshop','S',dec*.75,r,{bench:1});
        if(type==='checkpoint')p.b=makeBld(x0+1,y0+1,7,6,'bunker','S',dec*.55,r,{rect:1});
        if(type==='substation')p.b=makeBld(x0+w-8,y0+1,7,7,'workshop','S',dec*.65,r,{bench:1});
        if(type==='motel')p.b=makeBld(x0+1,y0+1,w-4,8,'motel','S',dec*.8,r,{rect:1});
        if(type==='church')p.b=makeBld(x0+1,y0+2,11,h-4,'church','S',dec*.75,r,{rect:1});
        if(type==='trailerpark')p.b=makeBld(x0+w-8,y0+h-7,7,6,'store','S',dec*.85,r,{rect:1,bench:1});
        if(type==='greenhouse')p.b=makeBld(x0+w-9,y0+2,8,7,'nursery','S',dec*.65,r,{bench:1});
        if(type==='lookout')p.b=makeBld(x0+w-9,y0+2,8,7,'ranger','S',dec*.6,r,{bench:1});
        if(type==='railyard')p.b=makeBld(x0+w-10,y0+2,9,7,'depot','S',dec*.75,r,{bench:1});
        p.blds=p.b?[p.b]:[];
        // Attach a secondary annex / tool shed / guard shack on larger compounds for multi-part silhouettes
        if(p.b&&w>=18&&h>=13&&type!=='motel'&&type!=='church'&&type!=='trailerpark'&&type!=='bunker'){
          const aw=5,ah=5;
          const cands=[[x0+1,y0+1],[x0+w-aw-1,y0+1],[x0+1,y0+h-ah-2],[x0+w-aw-1,y0+h-ah-2]];
          for(const[ax,ay]of cands){
            const ov=ax<p.b.x0+p.b.w+1&&ax+aw+1>p.b.x0&&ay<p.b.y0+p.b.h+1&&ay+ah+1>p.b.y0;
            if(ov)continue;
            if(p.railY!==undefined&&ay+ah>=y0+p.railY-1&&ay<=y0+p.railY+1)continue;
            if(p.plinths&&p.plinths.some(([px,py])=>x0+px>=ax-1&&x0+px<=ax+aw&&y0+py>=ay-1&&y0+py<=ay+ah))continue;
            const annex=makeBld(ax,ay,aw,ah,'workshop','S',Math.min(.85,dec+.12),r,{rect:1});
            annex.id='p'+k+'_a';p.b2=annex;p.blds.push(annex);break;
          }
        }
        p.feat=new Map();
        if(p.b){p.b.id='p'+k;if(type!=='house'){p.b.sign=p.name.toUpperCase();p.b.signk=type;}if(type==='mine'||type==='tower'||type==='waterplant'||type==='substation')p.b.signk='workshop';if(type==='checkpoint')p.b.signk='bunker';}
        for(const b of p.blds)for(const f of b.feats)p.feat.set(f[0]+','+f[1],f[2]);
        {const r2=mulberry(ihash(x0,y0,SEED+311));
          const inBld=(fx,fy,ow,oh)=>p.blds.some(bb=>fx<bb.x0+bb.w&&fx+ow>bb.x0&&fy<bb.y0+bb.h&&fy+oh>bb.y0);
          const nearDoor=(fx,fy)=>p.blds.some(bb=>bb.door&&Math.abs(fx-bb.door[0])<=1&&fy>=bb.door[1]&&fy-bb.door[1]<=3);
          for(const[lx,ly,ty_]of poiLayout(type,w,h,r2,p)){const fx=x0+lx,fy=y0+ly;const ow=(OBJ[ty_]&&OBJ[ty_].w)||1,oh=(OBJ[ty_]&&OBJ[ty_].h)||1;
            if(nearDoor(fx,fy)||inBld(fx,fy,ow,oh))continue;if(!p.feat.has(fx+','+fy))p.feat.set(fx+','+fy,ty_);}}
        // Gate high-tier wilderness POIs on the building's existing doorway + place electronic security vault inside
        if(p.b&&(type==='bunker'||type==='checkpoint'||type==='substation'||type==='tower'||type==='mine'||type==='railyard'||type==='waterplant'||type==='fieldhosp')){
          const vx=p.b.x0+2,vy=p.b.y0+2;
          if(p.b.g[(vy-p.b.y0)*p.b.w+(vx-p.b.x0)]===1)p.feat.set(vx+','+vy,'sec_locker');
          if(p.b.door){
            p.b.lockType=(type==='bunker'||type==='checkpoint'||type==='substation'||type==='tower')?'blast'
              :(type==='mine')?'rubble':(type==='railyard'||type==='waterplant')?'welded':'chained';
          }
        }
        // Dress Infested wilderness POIs with central Nest Core & organic hive props
        if(typeof isInfestedSite==='function'&&isInfestedSite(p.id,x0+w/2,y0+h/2,type)){
          p.infested=1;
          const cx=x0+(w>>1),cy=y0+(h>>1);
          const freeCell=(ax,ay)=>!p.blds.some(bb=>ax>=bb.x0&&ax<bb.x0+bb.w&&ay>=bb.y0&&ay<bb.y0+bb.h);
          if(freeCell(cx,cy))p.feat.set(cx+','+cy,'nest_core');
          else p.feat.set((x0+3)+','+(y0+h-3),'nest_core');
          for(const[dx,dy,tp]of[[-2,1,'spore_sac'],[2,1,'spore_sac'],[-1,-2,'chitin_mound'],[2,-1,'chitin_mound'],[0,2,'spore_sac']]){
            const hx=cx+dx,hy=cy+dy;if(hx>x0&&hx<x0+w-1&&hy>y0&&hy<y0+h-1&&freeCell(hx,hy)&&!p.feat.has(hx+','+hy))p.feat.set(hx+','+hy,tp);
          }
        }
}}}
  pcache.set(k,p);return p;}
function poiAt(tx,ty){const p=poiCell(Math.floor(tx/PC),Math.floor(ty/PC));return(p&&tx>=p.x0&&tx<p.x0+p.w&&ty>=p.y0&&ty<p.y0+p.h)?p:null;}
function groundTile(b,tx,ty){const n=fbm(tx/10,ty/10,SEED+3,2);
  switch(b){case 0:return n>0.62?T.GRASS:T.DIRT;
  case 1:return n>0.6?T.SAND:n<0.34?T.GRASS:T.DIRT;
  case 2:return n>0.66?T.DIRT:T.GRASS;
  case 4:return fbm(tx/7,ty/7,SEED+51,2)>0.6?T.SLUDGE:T.TOXIC;
  case 5:return n>0.64?T.SAND:n<0.3?T.DIRT:T.CRACK;
  case 6:return n>0.63?T.TOXIC:n<0.36?T.GRASS:T.IRR;
  case 7:{const dn=fbm(tx/18+ty/40,ty/9,SEED+57,2);return dn>0.6?T.SAND:n<0.3?T.DIRT:T.ASH;}
  case 8:return n>0.6?T.DIRT:n<0.33?T.GRASS:T.ROCKY;
  case 9:return n>0.42?T.ROCKY:T.DIRT;
  default:return hash(tx,ty,SEED+9)<0.3?T.RUBBLE:(n>0.55?T.GRASS:T.DIRT);}}
function poiTile(p,tx,ty){
  const bs=p.blds||(p.b?[p.b]:null);
  if(bs)for(const b of bs){const t=bldTile(b,tx,ty);if(t>=0)return t;}
  const lx=tx-p.x0,ly=ty-p.y0,h=hash(tx,ty,SEED+15),h2=hash(tx,ty,SEED+19);
  // Multi-zone ground overrides: continuous rail ballast, transformer concrete plinths, maintenance pit, sludge hazards
  if(p.railY!==undefined&&Math.abs(ly-p.railY)<=1)return ly===p.railY?(h<.65?T.ROCKY:T.RUBBLE):(h<.4?T.ROCKY:T.DIRT);
  if(p.plinths&&p.plinths.some(([px,py])=>Math.abs(lx-px)<=1&&Math.abs(ly-py)<=1))return(lx%2===0||ly%2===0)?T.WALK:T.ROCKY;
  if(p.pit&&lx>=p.pit.x0&&lx<p.pit.x0+p.pit.w&&ly>=p.pit.y0&&ly<p.pit.y0+p.pit.h)return h<.35?T.SLUDGE:T.ASPH;
  if(p.hazards&&p.hazards.has(lx+','+ly))return h<.45?T.SLUDGE:T.TOXIC;
  // Organic edge feathering on outer 1-2 tiles so no POI reads as a hard rectangular concrete slab
  const edgeD=Math.min(lx,ly,p.w-1-lx,p.h-1-ly);
  if(edgeD===0&&h2<.72)return h<.26?T.RUBBLE:h<.52?T.DIRT:groundTile(p.bi,tx,ty);
  if(edgeD===1&&h2<.28)return h<.42?T.RUBBLE:h<.75?T.CRACK:T.DIRT;
  // Worn entrance tire-rut lane leading into the compound from the south
  if(p.rutX!==undefined&&Math.abs(lx-p.rutX)<=1&&ly>=p.h-5&&h<.45)return T.DIRT;
  switch(p.type){
  case 'gas':return h<.14?T.CRACK:h<.22?T.RUBBLE:T.WALK;
  case 'farm':return(lx>=1&&lx<p.w-11&&ly>=1&&ly<p.h-1)?(ly%2?T.DIRT:T.SOIL):T.GRASS;
  case 'yard':return ly>=Math.floor(p.h/2)-1?(h<.16?T.RUBBLE:T.ASPH):(h<0.24?T.RUBBLE:T.DIRT);
  case 'store':return ly>=p.h-4?(h<.15?T.CRACK:T.WALK):groundTile(p.bi,tx,ty);
  case 'house':return(lx>=2&&lx<=6&&ly>=p.h-3)?T.WALK:groundTile(p.bi,tx,ty);
  case 'mine':return fbm(tx/4,ty/4,SEED+63,2)>0.5?T.ROCKY:T.DIRT;
  case 'rig':return h<0.4?T.ROCKY:T.DIRT;
  case 'camp':{const dx=lx-p.w/2,dy=ly-p.h/2;if(dx*dx/(p.w*p.w/4)+dy*dy/(p.h*p.h/4)>1)return groundTile(p.bi,tx,ty);return fbm(tx/4,ty/4,SEED+61,2)>0.58?T.SAND:T.DIRT;}
  case 'crash':return(ly>=Math.floor(p.h/2)-2&&ly<=Math.floor(p.h/2)+2)?(h<.45?T.ASH:T.RUBBLE):(h<.18?T.ASH:groundTile(p.bi,tx,ty));
  case 'tower':return(lx>=2&&lx<p.w-2&&ly>=2&&ly<p.h-2)?(h<.22?T.RUBBLE:T.WALK):groundTile(p.bi,tx,ty);
  case 'waterplant':{const bx=lx>=11&&lx<p.w-2,by1=ly>=2&&ly<=6,by2=ly>=9&&ly<=p.h-3;if(bx&&(by1||by2))return h<.4?T.SLUDGE:T.CRACK;return(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(h<.14?T.CRACK:T.WALK):groundTile(p.bi,tx,ty);}
  case 'pileup':return(ly>=2&&ly<p.h-2)?(ly===Math.floor(p.h/2)?T.LINEH:(h<.12?T.RUBBLE:T.ASPH)):(h<.35?T.RUBBLE:groundTile(p.bi,tx,ty));
  case 'checkpoint':return(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(ly>=p.h-5?(h<.14?T.RUBBLE:T.ASPH):(h<.16?T.CRACK:T.WALK)):groundTile(p.bi,tx,ty);
  case 'substation':return(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(h<.52?T.ROCKY:T.WALK):groundTile(p.bi,tx,ty);
  case 'motel':{if(lx>=p.w-8&&lx<=p.w-3&&ly>=p.h-6&&ly<=p.h-2){const edge=lx===p.w-8||lx===p.w-3||ly===p.h-6||ly===p.h-2;return edge?T.WALK:T.CRACK;}
    if(ly>=9&&ly<=10&&lx>=1&&lx<p.w-2)return T.WALK;
    if(ly>=11&&lx>=1&&lx<p.w-1)return h<.14?T.RUBBLE:T.ASPH;
    return groundTile(p.bi,tx,ty);}
  case 'church':return(lx>=14&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(h<.22?T.DIRT:T.GRASS):(lx>=4&&lx<=8&&ly>=p.h-3)?T.WALK:groundTile(p.bi,tx,ty);
  case 'trailerpark':return(ly>=p.h-4&&lx>=1&&lx<p.w-1)?(h<.25?T.DIRT:T.ASPH):(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(h<.3?T.ROCKY:T.DIRT):groundTile(p.bi,tx,ty);
  case 'greenhouse':return(lx>=2&&lx<p.w-10&&ly>=2&&ly<p.h-2)?((lx===7||ly===7)?T.WALK:(ly%2?T.SOIL:T.GRASS)):(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?T.GRASS:groundTile(p.bi,tx,ty);
  case 'lookout':return(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(h<.35?T.ROCKY:T.DIRT):groundTile(p.bi,tx,ty);
  case 'fieldhosp':return(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(ly>=p.h-4?T.ASPH:(h<.15?T.CRACK:T.WALK)):groundTile(p.bi,tx,ty);
  case 'raidercamp':return(lx>=1&&lx<p.w-1&&ly>=1&&ly<p.h-1)?(h<.28?T.ASH:h<.55?T.RUBBLE:T.DIRT):groundTile(p.bi,tx,ty);
  case 'railyard':return(ly>=1&&ly<p.h-5&&lx>=1&&lx<p.w-1)?(h<.18?T.CRACK:T.WALK):groundTile(p.bi,tx,ty);
  default:{const b=p.b;if(b&&tx>=b.x0-1&&tx<b.x0+b.w+1&&ty>=b.y0-1&&ty<b.y0+b.h+1&&h<0.35)return T.RUBBLE;return groundTile(p.bi,tx,ty);}}}
function nearNode(tx,ty,r){const i0=Math.round(tx/NC),j0=Math.round(ty/NC);for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){const n=node(i,j);if((tx-n.x)**2+(ty-n.y)**2<r*r)return true;}return false;}
function roadTile(rd,tx,ty,town){
  if(rd.hw>2.1&&rd.d<.62&&!nearNode(tx,ty,11)){const hor=Math.abs(rd.vx)>Math.abs(rd.vy);return hor?T.LINEH:T.LINEV;}
  const h=hash(tx,ty,SEED+437);if(h<(town?.05:.1)&&rd.e<-.6)return T.RUBBLE;
  // a century without repairs: the asphalt edge has crumbled back into dirt
  if(rd.e>-.55&&hash(tx,ty,SEED+438)<(town?.12:.38))return T.DIRT;return T.ASPH;}
function tileAt(tx,ty){
  if(tx>=SH.x0&&tx<=SH.x1&&ty>=SH.y0&&ty<=SH.y1){if(tx===SH.x0||tx===SH.x1||ty===SH.y0||(ty===SH.y1&&Math.abs(tx)>1))return T.SWALL;return T.SFLOOR;}
  if(Math.abs(tx)<=1&&ty>SH.y1&&ty<17)return T.WALK;
  const k=tx+','+ty;for(const t of townsNear(tx,ty)){const b=t.bmap.get(k);if(b){const v=bldTile(b,tx,ty);if(v>=0)return v;}if(t.lot&&t.lot.has(k)){const h=hash(tx,ty,SEED+613);return h<.07?T.RUBBLE:h<.17?T.DIRT:h<.2?T.GRASS:T.ASPH;}}
  const rd=roadAt(tx,ty),town=townAt(tx,ty);
  const cr=!town&&typeof crossingAt==='function'?crossingAt(tx,ty):null;
  if(cr){
    if(cr.kind==='deck')return T.WOOD;
    if(cr.kind==='abut')return T.WALK;
    if(cr.kind==='ford')return T.SHALLOW;
    if(cr.kind==='gap'){const rv=typeof riverInfo==='function'?riverInfo(tx,ty):null;return(rv&&rv.kind===2)?T.DEEP:T.SHALLOW;}
  }
  if(rd&&rd.e<0){if(!town&&typeof riverInfo==='function'&&riverInfo(tx,ty).kind>0){const rv=riverInfo(tx,ty);return rv.kind===2?T.DEEP:T.SHALLOW;}return roadTile(rd,tx,ty,town);}
  const p=poiAt(tx,ty);if(p)return poiTile(p,tx,ty);
  if(!town&&typeof riverInfo==='function'){const rv=riverInfo(tx,ty);if(rv.kind===2)return T.DEEP;if(rv.kind===1)return T.SHALLOW;}
  const raw=biomeRaw(tx,ty);
  const inBox=town&&(typeof inTownBox!=='function'||inTownBox(town,tx,ty));
  if(town&&inBox){
    // clean, unbroken 1-tile concrete sidewalk hugging every road edge (zero checkerboard rubble holes)
    if(rd&&rd.e<1.25)return T.WALK;
    // clean concrete wrap around building foundations facing roads
    if(town.bmap&&(town.bmap.has((tx+1)+','+ty)||town.bmap.has((tx-1)+','+ty)||town.bmap.has(tx+','+(ty+1))||town.bmap.has(tx+','+(ty-1)))){
      if(rd&&rd.e<2.5)return T.WALK;}
    // structured infill lots (fenced parking lots, walled scrapyards, ruined foundations)
    const lk=town.lotKind&&town.lotKind.get(k);
    if(lk==='park')return T.ASPH;
    if(lk==='plaza')return hash(tx,ty,SEED+45)<.72?T.WALK:T.TILE;
    if(lk==='plaza_park')return((tx+ty)&3)===0&&hash(tx,ty,SEED+45)<.25?T.WALK:T.GRASS;
    if(lk==='scrap')return hash(tx,ty,SEED+45)<.55?T.RUBBLE:T.DIRT;
    if(lk==='ruin')return hash(tx,ty,SEED+45)<.65?T.WALK:T.TILE;
    // narrow back alleys: stained asphalt & concrete
    if(town.alley&&town.alley.has(k))return hash(tx,ty,SEED+45)<.52?T.ASPH:T.WALK;
    return groundTile(raw===4?1:raw,tx,ty);}
  // 5-tile suburban transition ring outside t.box: subtle cracked earth & rubble fading into wasteland (no checkerboard)
  const ring=typeof townRingAt==='function'?townRingAt(tx,ty):null;
  if(ring){
    if(rd&&rd.e<1.25)return T.RUBBLE;
    const bx=ring.box||{x0:ring.node.x-ring.R*.85,y0:ring.node.y-ring.R*.85,x1:ring.node.x+ring.R*.85,y1:ring.node.y+ring.R*.85};
    const dx=Math.max(bx.x0-tx,0,tx-bx.x1),dy=Math.max(bx.y0-ty,0,ty-bx.y1),u=clamp(Math.max(dx,dy)/TOWN_RING_W,0,1);
    const h=hash(tx,ty,SEED+46);
    if(u<.4&&h<(.28*(1-u)))return T.CRACK;
    if(h<(.14*(1-u)))return T.RUBBLE;}
  if(rd&&rd.e<1.25){if(hash(tx,ty,SEED+41)<.6)return T.RUBBLE;}
  if(Math.hypot(tx,ty)>16&&raw!==4&&raw!==8){const n=fbm(tx/46,ty/46,SEED+71,2);if(Math.abs(n-.5)<.008)return T.TRAIL;}
  return groundTile(raw,tx,ty);}


// ---------- objects ----------
const OBJ={
  rock:{gone:1,act:'forage',label:'Gather Stones'},bfurn:{solid:1,act:'bfurn',label:'Use'},bseat:{},bpillar:{solid:1},bramp:{solid:1,h:3,act:'bstairs',label:'Climb Ramp'},brampd:{solid:1,h:3,act:'bstairs',label:'Go Down'},bstairs:{solid:1,h:2,act:'bstairs',label:'Climb Stairs'},bstairsd:{solid:1,h:2,act:'bstairs',label:'Go Downstairs'},stairs:{solid:1,h:2,act:'stairs',label:'Climb Stairs'},stairsd:{solid:1,h:2,act:'stairs',label:'Go Downstairs'},excav:{solid:1,w:2,h:2,act:'forage',label:'Strip Excavator for Parts'},crusher:{solid:1,w:2,h:2,act:'forage',label:'Strip Crusher for Parts'},orecart:{solid:1,act:'forage',label:'Strip Ore Cart for Parts'},drillrig:{solid:1,act:'forage',label:'Strip Drill Rig for Parts'},bedrock:{solid:1,gone:1,act:'forage',label:'Mine Bedrock'},slab:{gone:1,act:'forage',label:'Break Concrete Slab'},ruin:{solid:1,gone:1,act:'forage',label:'Break Reinforced Ruin'},deadtree:{solid:1,gone:1,act:'chop',label:'Gather Wood'},bush:{act:'forage',label:'Forage'},scrappile:{act:'forage',label:'Scavenge'},deadcrop:{act:'forage',label:'Gather Seeds'},
  car:{solid:1,w:2,act:'loot',cont:'trunk',label:'Search Car'},barrel:{solid:1},toxbarrel:{solid:1},
  crate:{solid:1,act:'loot',cont:'crate',label:'Search Crate'},locker:{solid:1,act:'loot',cont:'locker',label:'Search Locker'},fridge:{solid:1,act:'loot',cont:'fridge',label:'Search Fridge'},
  cabinet:{solid:1,act:'loot',cont:'cabinet',label:'Search Cabinet'},toolbox:{solid:1,act:'loot',cont:'toolbox',label:'Search Toolbox'},shelf:{solid:1,act:'loot',cont:'shelf',label:'Search Shelf'},
  medcab:{solid:1,act:'loot',cont:'medcab',label:'Search Med Cabinet'},remains:{act:'loot',cont:'remains',label:'Search Remains'},tires:{solid:1},pump:{solid:1},
  tent:{solid:1,w:2,act:'loot',cont:'tent',label:'Search Tent'},campfire:{solid:1},lamp:{solid:1},
  wtower:{solid:1},table:{solid:1},chair:{},oldbed:{solid:1},couch:{solid:1,w:2},tv:{solid:1},pole:{solid:1},hydrant:{solid:1},sign:{solid:1},fencex:{solid:1},fencey:{solid:1},bench:{solid:1,act:'bench',label:'Use Machinist\'s Bench'},forge:{solid:1,act:'forge',label:'Use Scrap Forge'},decoh:{},decos:{},decow:{},decoc:{},decom:{},carv:{solid:1,h:2,act:'loot',cont:'trunk',label:'Search Car'},truck:{solid:1,w:3,act:'loot',cont:'trunk',label:'Search Truck'},truckv:{solid:1,h:3,act:'loot',cont:'trunk',label:'Search Truck'},rubble:{act:'forage',label:'Search Rubble'},weeds:{},grass:{},yucca:{},sticks:{act:'forage',label:'Gather Sticks'},barricade:{solid:1},radio:{solid:1,act:'radio',label:'Radio'},doorh:{act:'door',label:'Door'},doorv:{act:'door',label:'Door'},pylon:{solid:1},
  // v10.6 room furniture (loot uses the existing container tables)
  hbed:{solid:1},wardrobe:{solid:1,act:'loot',cont:'cabinet',label:'Search Wardrobe'},woodstove:{solid:1},dtable:{solid:1},armchair:{solid:1},hutch:{solid:1,act:'loot',cont:'cabinet',label:'Search Cupboard'},
  counter:{solid:1},desk:{solid:1,act:'loot',cont:'cabinet',label:'Search Desk'},wchair:{},hdeco:{},gcabinet:{solid:1,act:'loot',cont:'toolbox',label:'Search Tool Cabinet'},gbench:{solid:1},
  aisle:{solid:1,act:'loot',cont:'shelf',label:'Search Shelf'},freezer:{solid:1,act:'loot',cont:'fridge',label:'Search Freezer'},checkout:{solid:1},vending:{solid:1,act:'loot',cont:'fridge',label:'Search Vending Machine'},trolley:{},
  mcot:{solid:1},exam:{solid:1},mscreen:{solid:1},ivstand:{solid:1},wheelchair:{solid:1},monitor:{solid:1},msink:{solid:1,act:'loot',cont:'medcab',label:'Search Sink Cabinet'},glocker:{solid:1,act:'loot',cont:'locker',label:'Search Gun Locker'},mirror:{},
  toilet:{solid:1},tub:{solid:1},basin:{solid:1,act:'loot',cont:'medcab',label:'Search Bathroom Cabinet'},oven:{solid:1},ksink:{solid:1,act:'loot',cont:'cabinet',label:'Search Cupboards'},
  // v10.98 new landmark set-pieces
  plane_nose:{solid:1,w:2,h:2,act:'loot',cont:'locker',label:'Search Cockpit'},plane_tail:{solid:1,w:2,h:2,act:'loot',cont:'crate',label:'Search Cargo Hold'},plane_wing:{solid:1,w:2,act:'forage',label:'Salvage Wing'},
  radiomast:{solid:1},relay:{solid:1,act:'relay',label:'Radio Relay Terminal'},pumpbank:{solid:1,act:'forage',label:'Salvage Pump Manifold'},
  sandbag:{solid:1},watchtower:{solid:1,w:2,h:2,act:'loot',cont:'locker',label:'Search Watchtower'},
  transformer:{solid:1,act:'forage',label:'Strip Transformer'},spool:{solid:1,act:'forage',label:'Salvage Cable Spool'},
  // v10.133 new hand-inked POI & town landmark set-pieces
  motel_sign:{solid:1},ice_machine:{solid:1,act:'loot',cont:'fridge',label:'Search Ice Machine'},diveboard:{solid:1},
  steeple:{solid:1},altar:{solid:1,act:'loot',cont:'altar',label:'Search Altar'},pew:{solid:1},gravestone:{solid:1},
  trailer_a:{solid:1,w:3,h:2,act:'loot',cont:'house_trailer',label:'Search Mobile Home'},trailer_b:{solid:1,w:3,h:2,act:'loot',cont:'house_trailer',label:'Search Mobile Home'},
  propane_tank:{solid:1,act:'forage',label:'Salvage Propane Tank'},
  gh_arch:{solid:1,w:2,h:2,act:'forage',label:'Forage Greenhouse'},plant_bench:{solid:1,act:'loot',cont:'nursery',label:'Search Potting Bench'},rain_cistern:{solid:1,act:'forage',label:'Collect Cistern Water'},
  fire_tower:{solid:1,w:2,h:2,act:'loot',cont:'ranger',label:'Search Lookout Tower'},ranger_sign:{solid:1},wood_stack:{solid:1,act:'forage',label:'Gather Firewood'},
  med_tent:{solid:1,w:2,h:2,act:'loot',cont:'medcab',label:'Search Medical Tent'},gen_trailer:{solid:1,w:2,act:'forage',label:'Strip Generator Trailer'},decon_arch:{},
  raider_totem:{solid:1},burn_barrel:{solid:1},
  boxcar:{solid:1,w:3,h:2,act:'loot',cont:'freight',label:'Search Freight Boxcar'},tankcar:{solid:1,w:3,h:2,act:'forage',label:'Salvage Tanker Car'},rail_signal:{solid:1},
  plaza_monument:{solid:1,w:2,h:2},gazebo:{solid:1,w:2,h:2},smokestack:{solid:1},
  transformer_hv:{solid:1,act:'forage',label:'Strip HV Transformer'},
  container:{solid:1,w:3,h:2,act:'loot',cont:'freight',label:'Search Shipping Container'},
  gantry:{solid:1,w:2,h:2,act:'forage',label:'Salvage Gantry Hoist'},
  jersey:{solid:1},
  pallet_stack:{solid:1,act:'loot',cont:'crate',label:'Search Pallet Stack'},
  tarped_cargo:{solid:1,w:2,act:'loot',cont:'crate',label:'Search Tarped Cargo'},
  mech_wreck:{solid:1,w:2,h:2,act:'forage',label:'Salvage Machinery Wreck'},
  rail_stop:{solid:1},
  yard_light:{solid:1},
  cable_box:{solid:1,act:'forage',label:'Strip Switchboard'},
  door_welded:{solid:1,gone:1,act:'obstacle',label:'Cut Welded Steel Door (Blowtorch)'},
  door_chained:{solid:1,gone:1,act:'obstacle',label:'Pry Chained Gate (Crowbar)'},
  rubble_block:{solid:1,gone:1,act:'obstacle',label:'Blast Rubble Blockade (Scrap Charge)'},
  door_blast:{solid:1,gone:1,act:'obstacle',label:'Unlock Electronic Blast Door'},
  sec_locker:{solid:1,act:'obstacle',label:'Unlock Security Vault'},
  nest_core:{solid:1,gone:1,act:'obstacle',label:'Destroy Hive Nest Core'},
  spore_sac:{solid:1},
  chitin_mound:{solid:1},
  reeds:{},riverrock:{},driftwood:{},
  qcorner:{solid:1},qgate:{solid:1},qsign:{solid:1},qbreach:{},qopen:{}};
const CONT_BY={house:[['cabinet',3],['fridge',2],['crate',2],['locker',1],['toolbox',1],['shelf',1]],store:[['shelf',5],['crate',2],['medcab',1],['locker',1]],gas:[['shelf',3],['toolbox',2],['locker',1],['fridge',1]],farm:[['crate',4],['toolbox',1],['cabinet',1]],bunker:[['locker',4],['medcab',2],['toolbox',1],['crate',1]],clinic:[['medcab',4],['cabinet',1],['locker',1],['shelf',1]],workshop:[['toolbox',4],['crate',2],['locker',1],['cabinet',1]],
  hospital:[['medcab',6],['cabinet',2],['locker',2],['shelf',1]],market:[['shelf',7],['fridge',2],['crate',2]],police:[['locker',6],['cabinet',2],['toolbox',1],['crate',1]],
  motel:[['cabinet',4],['fridge',2],['locker',2],['crate',1]],church:[['cabinet',3],['crate',2],['medcab',1]],nursery:[['crate',4],['shelf',3],['toolbox',2]],ranger:[['locker',4],['medcab',2],['crate',2],['toolbox',1]],depot:[['crate',5],['toolbox',3],['locker',2]],
  firestation:[['glocker',3],['locker',4],['toolbox',3],['medcab',2]],school:[['locker',5],['cabinet',4],['shelf',2],['medcab',1]],factory:[['crate',4],['toolbox',4],['locker',3]]};
function pickW(h,list){let t=0;for(const e of list)t+=e[1];let x=h*t;for(const e of list){x-=e[1];if(x<0)return e[0];}return list[0][0];}
function objFor(tx,ty,t,get){
  if(tx===4&&ty===-2)return 'radio';
  if(tx>=-10&&tx<=11&&ty>=-7&&ty<=13)return null;
  const h=hash(tx,ty,SEED+5),h2=hash(tx,ty,SEED+6),p=poiAt(tx,ty),key=tx+','+ty;
  const f=featAt(tx,ty);if(f)return f;
  const bl=SOLIDT[t]?null:bldAt(tx,ty);
  if(bl&&bl.door&&bl.doorCells.some(c=>c[0]===tx&&c[1]===ty)){if(bl.lockType==='rubble')return 'rubble_block';return(bl.door[2]==='N'||bl.door[2]==='S')?'doorh':'doorv';}
  if(bl&&bl.bench===key)return (bl.kind==='bunker'||bl.kind==='factory')?'forge':'bench';
  if(!SOLIDT[t]){if(p&&p.type==='bunker'&&p.b&&tx===p.b.x0+1&&ty===p.b.y0+1)return 'forge';
    if(p&&p.type==='yard'&&tx===p.x0+Math.floor(p.w/2)&&ty===p.y0+Math.floor(p.h/2))return 'forge';
    if(p&&p.type==='raidercamp'&&tx===p.x0+Math.floor(p.w/2)+3&&ty===p.y0+Math.floor(p.h/2)+1)return 'forge';}
  const isWall=v=>v===T.BRICK||v===T.CONC||v===T.SWALL;
  if(bl&&bl.furn){const fu=bl.furn.get(key);if(fu)return fu;if(t===T.WOOD||t===T.TILE||t===T.SFLOOR||t===T.WALK){if(!isWall(get(0,-1))&&h>0.5&&h<0.5+bl.decay*.09)return 'rubble';return null;}}
  if(bl&&(t===T.WOOD||t===T.TILE||t===T.SFLOOR)){const wallUp=isWall(get(0,-1));
    const kind=p&&p.type==='farm'?'farm':bl.kind;
    if(isWall(get(0,1)))return null;
    if(bl.doorCells.some(c=>Math.abs(c[0]-tx)+Math.abs(c[1]-ty)<=1))return null;
    // containers stand against the back wall; ordinary buildings were stripped long ago, landmarks still hold a lot
    if(wallUp&&h<(kind==='bunker'?0.6:bl.lm?0.55:0.24))return pickW(h2,CONT_BY[kind]||CONT_BY.house);
    if(!wallUp&&h<0.012&&!bl.lm)return 'crate';
    if(!wallUp&&h>0.92){if(!isWall(get(1,0)))return kind==='house'||kind==='farm'?'decoh':kind==='workshop'||kind==='bunker'?'decow':kind==='clinic'||kind==='hospital'?'decom':'decos';}
    if(!wallUp&&kind!=='bunker'&&kind!=='workshop'&&h<0.075){const below2=get(0,1);if(below2!==t)return null;const dl=kind==='house'||kind==='farm'?[['table',2],['chair',3],['oldbed',1],['couch',1],['tv',1]]:kind==='clinic'||kind==='hospital'?[['oldbed',3],['chair',1],['table',1]]:kind==='police'?[['table',3],['chair',3]]:[['table',2],['chair',2],['tv',1]];const d=pickW(h2,dl);if(d==='couch'&&get(1,0)!==t)return 'chair';return d;}
    // fallen plaster and ceiling debris, worse where the building has rotted most
    if(!wallUp&&h>0.5&&h<0.5+bl.decay*.09)return 'rubble';
    return null;}
  if(bl&&(t===T.GRASS||t===T.DIRT)){if(h<.22)return 'weeds';if(h<.3)return 'rubble';return null;}
  if(bl&&t===T.RUBBLE)return h<.3?'rubble':null;
  if(p){const lx=tx-p.x0,ly=ty-p.y0;switch(p.type){
    case 'gas':if(ly===p.h-4&&(lx===p.w-7||lx===p.w-4))return 'pump';return null;
    case 'camp':{const cx=p.x0+Math.floor(p.w/2),cy=p.y0+Math.floor(p.h/2);if(tx===cx&&ty===cy)return 'campfire';if(ty===cy-3&&(tx===cx-4||tx===cx+2))return 'tent';if(ty===cy+3&&tx===cx-1)return 'tent';
      if((ty===cy-3&&(tx===cx-2||tx===cx+4))||(ty===cy+3&&tx===cx+1))return 'crate';if(ty===cy&&(tx===cx-2||tx===cx+2))return 'chair';if(ty===cy+1&&tx===cx+3)return 'barrel';return null;}
    case 'farm':if((lx===0||ly===0||lx===p.w-1||ly===p.h-1)&&!(ly===p.h-1&&Math.abs(lx-p.w/2)<2)&&h2>0.15)return(ly===0||ly===p.h-1)?'fencex':'fencey';if(t===T.SOIL&&h<0.35)return 'deadcrop';return null;
    case 'yard':return null;
    case 'greenhouse':if(t===T.SOIL&&h<0.32)return 'deadcrop';return null;
    case 'mine':case 'rig':case 'crash':case 'tower':case 'waterplant':case 'pileup':case 'checkpoint':case 'substation':case 'motel':case 'church':case 'trailerpark':case 'lookout':case 'fieldhosp':case 'raidercamp':case 'railyard':return null; // purposeful site layouts
    case 'bunker':return null;
    default:if(h<0.02)return 'bush';return null;}}
  const b=biomeAt(tx,ty);
  const nb2=typeof nearBridge==='function'&&nearBridge(tx,ty,2);
  if(typeof crossingAt==='function'&&crossingAt(tx,ty))return null;
  const rd=roadAt(tx,ty);
  // Strict road separation: on road tiles (including crumbled road dirt/rubble), allow ONLY vehicles or sparse flat debris (never on crosswalks)
  if(t===T.ASPH||t===T.LINEH||t===T.LINEV||(rd&&rd.e<0)){if(b===3){const tn=townAt(tx,ty);if(tn&&tn.crosswalks&&tn.crosswalks.has(key))return null;return h<.008?'rubble':null;}if(nb2)return null;const vert=rd&&Math.abs(rd.vy)>Math.abs(rd.vx);const n=get(1,0);
    if(h<0.0035){const big=h<0.0009;if(vert)return big?'truckv':'carv';if(n===T.ASPH||n===T.LINEH||n===T.LINEV)return big?'truck':'car';}return null;}
  if(t===T.SHALLOW){if(nb2)return null;const edge=!isWaterTile(get(1,0))||!isWaterTile(get(-1,0))||!isWaterTile(get(0,1))||!isWaterTile(get(0,-1));
    if(edge){if(h<.22)return 'reeds';if(h<.28)return 'riverrock';return null;}
    if(h<.08)return 'riverrock';if(h<.11)return 'driftwood';if(h<.15)return 'reeds';return null;}
  if(t===T.DEEP){if(nb2)return null;if(h<.05)return 'riverrock';if(h<.075)return 'driftwood';return null;}
  if(t===T.WOOD&&typeof isRiverBridge==='function'&&isRiverBridge(tx,ty))return null;
  if(PYLM.has(key)&&b!==3&&!townAt(tx,ty)&&!(rd&&rd.e<1))return 'pylon';
  if(!nb2&&(b===1||b===2||b===5||b===7)&&t!==T.WALK&&rd&&rd.hw<2.2&&rd.e>.8&&rd.e<1.8&&pmod(Math.floor(rd.vx>0?tx:ty),11)===0&&h<.5)return 'pole';
  // old highway lamps along the bigger roads, a few still standing, most bent, snapped or down
  if(!nb2&&b!==3&&t!==T.WALK&&rd&&rd.hw>=2.2&&rd.e>.5&&rd.e<1.5&&pmod(Math.floor(Math.abs(rd.vx)>Math.abs(rd.vy)?tx:ty),14)===0&&h2<.75)return 'lamp';
  if(t===T.TRAIL)return null;
  if(!nb2&&typeof isWaterTile==='function'&&(isWaterTile(get(1,0))||isWaterTile(get(-1,0))||isWaterTile(get(0,1))||isWaterTile(get(0,-1)))){if(h<.24)return 'reeds';}
  // Keep a clean 2-tile buffer around bridges free of boulders, trees, scrub & aquatic props
  if(nb2)return null;
  // suburban transition ring outskirts: overgrown scrub, weeds, scattered rubble & debris
  if(b!==3&&typeof townRingAt==='function'&&townRingAt(tx,ty)){
    if(h<.045)return 'rubble';if(h<.062)return 'scrappile';if(h<.072)return 'tires';if(h<.18)return 'weeds';if(h<.28)return 'grass';if(h<.33)return 'bush';return null;}
  // v10.4: nothing man-made or lootable out in the open; scavenging happens in towns, camps and other ruins
  // vegetation grows in patches; stones are sparser
  const vf=Math.max(.2,Math.min(1.9,(fbm(tx/13,ty/13,SEED+81,2)-.32)*3.4));
  const pk=L=>{let acc=0;for(const[k,p,veg]of L){acc+=veg?p*vf:p;if(h<acc)return k;}return null;};
  // old dumping grounds: leaking drums sit together in a few spots, not scattered one by one
  const dump=(b===4||b===6)&&fbm(tx/22,ty/22,SEED+93,2)>.68;
  {const rp=rockChance(b,tx,ty);if(rp>0&&hash(tx,ty,SEED+173)<rp)return 'rock';}
  {const q=quarryObj(b,tx,ty,hash(tx,ty,SEED+183));if(q)return q;}
  switch(b){
  case 0:return pk([['bush',.03,1],['grass',.09,1]]);
  case 1:return pk([['bush',.05,1],['deadtree',.01,1],['sticks',0.0060,1],['yucca',.014,1],['grass',.5,1]]);
  case 2:return pk([['deadtree',.055,1],['sticks',0.0333,1],['bush',.1,1],['grass',.15,1]]);
  case 3:{if(t===T.WALK){if(h<.008)return 'rubble';if(h<.08)return 'weeds';if(h<.11)return 'grass';return null;}
    // in town, debris piles up against ruined walls; open yards are just weeds and the odd wreck of a life (barrels live in alleys/lots)
    let nb=false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=get(dx,dy);if(v===T.BRICK||v===T.CONC||v===T.SWALL){nb=true;break;}}
    if(nb)return pk([['rubble',.05],['weeds',.16]]);
    return pk([['weeds',.07],['grass',.09,1],['bush',.018,1],['deadtree',.006,1],['remains',.0025],['rubble',.006]]);}
  case 5:return pk([['grass',.18,1],['yucca',.005,1]]);
  case 6:return pk([['bush',.06,1],['deadtree',.07,1],['sticks',0.0424,1],['grass',.13,1],['toxbarrel',dump?.06:0]]);
  case 7:return pk([['deadtree',.016,1],['sticks',0.0097,1],['grass',.26,1],['yucca',.006,1],['bush',.008,1]]);
  case 8:return pk([['deadtree',.04,1],['sticks',0.0242,1],['bush',.05,1],['grass',.09,1],['yucca',.012,1]]);
  case 9:return pk([['deadtree',.005,1],['sticks',.004,1],['grass',.03,1],['bush',.008,1]]);
  case 4:if(t===T.SLUDGE)return null;return pk([['toxbarrel',dump?.07:0],['deadtree',.045,1],['sticks',0.0272,1],['grass',.14,1],['bush',.015,1]]);}
  return null;}

// v10.33: stone is scarce and lies where stone would: in outcrops (patches where the bedrock breaks the surface, thickest at the core),
// plentiful only in rocky ridges, with a rare stray stone elsewhere and a little more around the starting shelter
function rockChance(b,tx,ty){if(b===3)return 0;const f=fbm(tx/8,ty/8,SEED+171,2),d=Math.hypot(tx,ty);
  const ER={8:[.55,.06],1:[.64,.022],5:[.64,.02],2:[.68,.016],7:[.68,.016],4:[.66,.016],6:[.66,.016],9:[.6,.03],0:[.95,0]}[b]||[.66,.016];
  let p=f>ER[0]?ER[1]*Math.min(1,(f-ER[0])*12+.3):0;p+=d<45?.0014:b===8?.0012:.0003;
  return p*((DF().forage??.7)/.7);}
function genChunk(cx,cy){const bx=cx*CS,by=cy*CS,B=CS+2,tb=new Uint8Array(B*B);
  for(let y=0;y<B;y++)for(let x=0;x<B;x++)tb[y*B+x]=tileAt(bx+x-1,by+y-1);
  const t=new Uint8Array(CS*CS),o=new Array(CS*CS).fill(null),list=[];
  for(let y=0;y<CS;y++)for(let x=0;x<CS;x++)t[y*CS+x]=tb[(y+1)*B+x+1];
  for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const i=y*CS+x;if(o[i])continue;const tt=t[i];if(SOLIDT[tt]||tt===T.SLUDGE)continue;
    if(G&&G.clr&&G.clr[(bx+x)+','+(by+y)])continue;const get=(dx,dy)=>tb[(y+1+dy)*B+x+1+dx];const ty_=objFor(bx+x,by+y,tt,get);if(!ty_)continue;const w=OBJ[ty_].w||1,h=OBJ[ty_].h||1;
    if(w>1||h>1){if(x+w>CS||y+h>CS)continue;let ok=true;for(let b=0;b<h;b++)for(let k=0;k<w;k++){if(!b&&!k)continue;const j=i+b*CS+k;if(o[j]||SOLIDT[t[j]]||t[j]===T.SLUDGE||t[j]===T.SHALLOW||t[j]===T.DEEP)ok=false;}if(!ok)continue;}
    const ob={t:ty_,x:bx+x,y:by+y,w,h,key:(bx+x)+','+(by+y),v:ihash(bx+x,by+y,SEED+8)};
    for(const tn of townsNear(ob.x,ob.y)){
      if(ty_==='fencex'||ty_==='fencey'||ty_==='qcorner'||ty_==='qbreach'||ty_==='qopen'){if(tn.fm&&tn.fm.has(ob.key))ob.fm=tn.fm.get(ob.key);if(tn.qc&&tn.qc.has(ob.key))ob.qc=tn.qc.get(ob.key);if(tn.qbX&&tn.qbX.has(ob.key))ob.qbX=1;}
      if(ty_==='qsign'&&tn.qsign&&tn.qsign.has(ob.key)){const qs=tn.qsign.get(ob.key);ob.tname=qs.name;ob.tseed=qs.seed;ob.qorient=qs.orient;}
      if(tn.fvar&&tn.fvar.has(ob.key))ob.fvar=tn.fvar.get(ob.key);
      if(tn.fmir&&tn.fmir.has(ob.key))ob.fmir=tn.fmir.get(ob.key);
    }
    const p=poiAt(ob.x,ob.y);if(p&&p.type==='bunker')ob.bunker=1;if(p&&(ty_==='fencex'||ty_==='fencey')&&ob.fm===undefined){ob.fm=p.type==='raidercamp'?4:(p.type==='church'||p.type==='substation'||p.type==='tower')?2:0;}ob.used=USED.has(ob.key);
    // a hundred years of scavengers: most containers were emptied long before you got here
    if(OBJ[ty_].cont){const ob_=bldAt(ob.x,ob.y);const isSet=ty_==='med_tent'||ty_==='fire_tower'||ty_==='boxcar'||ty_==='container'||ty_==='altar'||ty_==='trailer_a'||ty_==='trailer_b'||ty_==='plant_bench'||ty_==='ice_machine';
      if(ob_&&ob_.lm){ob.rich=ob_.kind;if(!CONT.has(ob.key)&&hash(ob.x,ob.y,SEED+97)<(DF().lmRansack??.3))ob.used=true;}
      else if(isSet){if(ty_==='med_tent')ob.rich='hospital';if(ty_==='fire_tower')ob.rich='police';if(ty_==='boxcar'||ty_==='container')ob.rich='factory';if(ty_==='altar')ob.rich='church';if(!CONT.has(ob.key)&&hash(ob.x,ob.y,SEED+97)<(DF().lmRansack??.25))ob.used=true;}
      else if(!ob.bunker&&!CONT.has(ob.key)&&(!p&&!ob_&&!townAt(ob.x,ob.y)||hash(ob.x,ob.y,SEED+97)<(ob_?(DF().ransack??.65):ty_==='remains'?.4:(DF().ransack??.65))))ob.used=true;}
    for(let b=0;b<h;b++)for(let k=0;k<w;k++)o[i+b*CS+k]=ob;list.push(ob);}
  // Post-placement bridge prop & foliage cleanup pass (1-to-2-tile buffer around bridge decks, railings & pilings)
  const BRIDGE_CLEAN_PROPS={reeds:1,riverrock:1,driftwood:1,rock:1,deadtree:1,bush:1,yucca:1,sticks:1,slab:1,bedrock:1,ruin:1,grass:1,weeds:1};
  for(let idx=list.length-1;idx>=0;idx--){
    const ob=list[idx];
    let remove=false;
    for(let dy=0;dy<ob.h&&!remove;dy++){
      for(let dx=0;dx<ob.w&&!remove;dx++){
        const ox=ob.x+dx,oy=ob.y+dy;
        if(crossingAt(ox,oy)||(BRIDGE_CLEAN_PROPS[ob.t]&&nearBridge(ox,oy,2)))remove=true;
      }
    }
    if(remove){
      for(let dy=0;dy<ob.h;dy++)for(let dx=0;dx<ob.w;dx++){const lx=ob.x+dx-bx,ly=ob.y+dy-by;if(lx>=0&&lx<CS&&ly>=0&&ly<CS)o[ly*CS+lx]=null;}
      list.splice(idx,1);
    }
  }
  const walls=[];for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const tt=t[y*CS+x];if(!SOLIDT[tt])continue;const ti=tt===T.BRICK?0:tt===T.CONC?1:2;
    const S_=(dx,dy)=>SOLIDT[tb[(y+1+dy)*B+x+1+dx]];const mask=(S_(0,-1)?1:0)|(S_(1,0)?2:0)|(S_(0,1)?4:0)|(S_(-1,0)?8:0);
    let face=-1;const wx=bx+x,wy=by+y;if(!(mask&4)){const hh=hash(wx,wy,SEED+21);face=((mask&2)&&(mask&8))?(hh<.22?1:hh<.32?2:0):0;if(ti===2)face=(wy===SH.y1&&Math.abs(wx)===4)?1:0;}
    const bw=bldAt(wx,wy),inside=(dx,dy)=>(!!bw&&!SOLIDT[tb[(y+1+dy)*B+x+1+dx]]&&bldAt(wx+dx,wy+dy)===bw)||(ti===2&&inShelter(wx+dx,wy+dy));// face looks into this building's own floor
    walls.push({kd:bw?bw.kind:(ti===2?'shelter':0),bv:bw?ihash(bw.x0,bw.y0,SEED+881):(ti===2?42:0),fl2:bw&&bw.floors>1?bw.id:0,st:bw?bw.style|0:0,paint:bw?bw.paint|0:0,inS:inside(0,1),inE:inside(1,0),x:wx,y:wy,ti,mask,face,eo:(mask&2)?0:1,wo:(mask&8)?0:1,v:ihash(wx,wy,SEED+22)&1,board:bw&&!(bw.pw&&bw.pw.has(wx+','+wy))?hash(wx,wy,SEED+29)<bw.boardP:false,dec:bw?bw.decay:0,pw:!!(bw&&bw.pw&&bw.pw.has(wx+','+wy))});}
  return{cx,cy,t,o,list,walls,cv:null};}
function getChunk(cx,cy){const k=cx+','+cy;let c=chunks.get(k);if(!c){c=genChunk(cx,cy);chunks.set(k,c);}return c;}
function tileW(tx,ty){if(FLR.on&&inFoot(FLR.b,tx,ty)){const v=upTile(tx,ty);if(v>=0)return v;}if(BANY){const e=LY[BLV].M.get(bk(tx,ty));if(e){const v=bsTile(e);if(v>=0)return v;}}return getChunk(Math.floor(tx/CS),Math.floor(ty/CS)).t[pmod(ty,CS)*CS+pmod(tx,CS)];}
function objW(tx,ty){if(FLR.on&&inFoot(FLR.b,tx,ty)&&FLR.b.up.g[(ty-FLR.b.y0)*FLR.b.w+(tx-FLR.b.x0)])return upObj(tx,ty);if(BANY){if(BSDIRTY)bsRebuild();const o=LY[BLV].O.get(bk(tx,ty));if(o)return o;}return getChunk(Math.floor(tx/CS),Math.floor(ty/CS)).o[pmod(ty,CS)*CS+pmod(tx,CS)];}
function chunkCanvas(c){if(c.cv)return c.cv;
  const P_=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  c.cv=mk(CS*16,CS*16,g=>{const bx=c.cx*CS,by=c.cy*CS;const TT=(x,y)=>(x>=0&&x<CS&&y>=0&&y<CS)?c.t[y*CS+x]:tileAt(bx+x,by+y);
    for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const id=c.t[y*CS+x];g.drawImage(TILEIMG[SOLIDT[id]?T.RUBBLE:id][ihash(bx+x,by+y,SEED+1)&3],x*16,y*16);}
    for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const id=c.t[y*CS+x],p=GROUNDP[id];if(p===undefined)continue;
      for(const[dx,dy,d]of[[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]]){const n=TT(x+dx,y+dy),pn=GROUNDP[n];if(pn!==undefined&&pn>p)g.drawImage(EDGE[n][d],x*16,y*16);}}
    for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const id=c.t[y*CS+x];if(SOLIDT[id])continue;const h=hash(bx+x,by+y,SEED+31);drawDecal(g,id,x*16,y*16,h,0);
      if(id===T.WOOD&&h>.97&&TT(x+1,y)===T.WOOD&&TT(x,y+1)===T.WOOD&&TT(x+1,y+1)===T.WOOD&&!c.o[y*CS+x])drawRug(g,x*16+3,y*16+6,ihash(bx+x,by+y,SEED+32));}
    for(let y=0;y<CS;y++)for(let x=0;x<CS;x++){const id=c.t[y*CS+x];if(SOLIDT[id])continue;
      if(SOLIDT[TT(x,y-1)]){g.fillStyle='rgba(0,0,0,0.32)';g.fillRect(x*16,y*16,16,4);g.fillStyle='rgba(0,0,0,0.15)';g.fillRect(x*16,y*16+4,16,3);}
      if(SOLIDT[TT(x-1,y)]){g.fillStyle='rgba(0,0,0,0.22)';g.fillRect(x*16,y*16,4,16);}
      if(id===T.ASPH||id===T.LINEV||id===T.LINEH||id===T.CROSSV||id===T.CROSSH){if(TT(x,y-1)===T.WALK){P_(g,'#a8a59c',x*16,y*16,16,2);P_(g,'rgba(0,0,0,0.4)',x*16,y*16+2,16,2);}if(TT(x,y+1)===T.WALK){P_(g,'#2a2826',x*16,y*16+14,16,1);P_(g,'#8a877f',x*16,y*16+15,16,1);}if(TT(x-1,y)===T.WALK){P_(g,'#a8a59c',x*16,y*16,2,16);P_(g,'rgba(0,0,0,0.35)',x*16+2,y*16,1,16);}if(TT(x+1,y)===T.WALK){P_(g,'#8a877f',x*16+14,y*16,2,16);}}
      if(id===T.SLUDGE){for(const[dx,dy,s]of[[0,-1,0],[0,1,1],[-1,0,2],[1,0,3]]){if(TT(x+dx,y+dy)!==T.SLUDGE){g.fillStyle='#24461a';if(s===0)g.fillRect(x*16,y*16,16,2);if(s===1)g.fillRect(x*16,y*16+14,16,2);if(s===2)g.fillRect(x*16,y*16,2,16);if(s===3)g.fillRect(x*16+14,y*16,2,16);}}}}});
  return c.cv;}

// ---------- loot ----------
const LOOT={
  crate:[['wood',3,1,3],['scrap',3,1,3],['cloth',2,1,2],['tape',1,1,1],['plastic',2,1,2],['beans',1,1,1],['dustseed',1,1,1],['gear',1,1,1],['tinder',1.5,1,3],['stick',1.5,1,3],['alloy',.18,1,1]],
  trunk:[['scrap',4,1,4],['gear',2,1,2],['plastic',2,1,2],['tape',2,1,1],['cloth',1,1,2],['elec',1,1,1],['soda',1,1,1],['filter',.5,1,1],['chem',1,1,1],['pipe',.25,1,1],['alloy',.35,1,1],['kevlar',.2,1,1]],
  locker:[['cloth',3,1,3],['tape',2,1,2],['bandage',2,1,1],['filter',1,1,1],['match',2,2,6],['jerky',1,1,1],['soda',1,1,1],['antirad',.6,1,1],['book_fight',.3,1,1],['book_mend',.3,1,1],['torch',.4,1,1],['kevlar',.4,1,1],['alloy',.25,1,1]],
  fridge:[['beans',2,1,2],['soda',3,1,2],['water',2,1,1],['dirtywater',2,1,2],['jerky',1,1,1],['spices',.45,1,1],['honey',.35,1,1]],
  cabinet:[['cloth',3,1,3],['tinder',2,1,3],['match',2,2,5],['chem',2,1,1],['bandage',2,1,1],['beans',2,1,1],['tape',1,1,1],['glowseed',.5,1,1],['lens',.15,1,1],['book_cook',.35,1,1],['book_fire',.35,1,1],['book_garden',.3,1,1],['spices',.5,1,1],['honey',.35,1,1]],
  toolbox:[['scrap',3,2,4],['gear',3,1,3],['tape',2,1,2],['elec',1,1,2],['chem',1,1,1],['flint',.3,1,1],['pipe',.3,1,1],['axe',.12,1,1],['alloy',.55,1,1]],
  shelf:[['beans',3,1,2],['soda',2,1,2],['plastic',2,1,2],['chem',1,1,2],['match',2,2,6],['dustseed',1,1,2],['cornseed',.6,1,1],['glowseed',.6,1,1],['jerky',1.5,1,1],['water',1,1,1],['book_scav',.3,1,1],['book_rad',.25,1,1],['lens',.1,1,1],['spices',.45,1,1],['honey',.3,1,1]],
  medcab:[['bandage',3,1,2],['medkit',1.5,1,1],['antirad',2,1,1],['chem',2,1,2],['tea',.5,1,1],['antibiotics',1,1,1],['splint',1,1,1],['honey',.3,1,1]],
  remains:[['cloth',2,1,2],['beans',1,1,1],['bandage',1,1,1],['jerky',1,1,1],['dustseed',1,1,1],['cornseed',1,1,1],['tape',1,1,1],['match',1.5,1,4],['antirad',.5,1,1],['medkit',.4,1,1],['club',.3,1,1],['machete',.08,1,1],['book_fire',.2,1,1],['kevlar',.25,1,1],['mre',.12,1,1]],
  tent:[['cloth',3,1,3],['jerky',2,1,2],['dirtywater',2,1,2],['bandage',1,1,1],['wood',2,1,3],['stick',2,2,4],['tinder',2,1,3],['match',1.5,2,5],['glowseed',.8,1,1],['flint',.25,1,1],['lantern',.08,1,1],['bedroll',.15,1,1],['honey',.35,1,1],['spices',.25,1,1]],
  house_trailer:[['beans',3,1,2],['soda',2,1,2],['cloth',3,1,3],['tape',2,1,2],['match',2,2,5],['bandage',1.5,1,2],['jerky',1.5,1,2],['scrap',2,1,3],['elec',1,1,1],['honey',.45,1,1],['spices',.45,1,1],['lantern',.18,1,1],['book_cook',.35,1,1]],
  freight:[['scrap',4,2,5],['gear',3,1,3],['alloy',1.2,1,2],['elec',2,1,2],['pipe',.8,1,1],['wood',3,2,4],['tape',2,1,2],['chem',1.5,1,2],['beans',1.5,1,2],['kevlar',.5,1,1],['mre',.45,1,1]],
  ranger:[['jerky',3,1,2],['water',2.5,1,2],['bandage',2,1,2],['medkit',1.2,1,1],['lantern',.9,1,1],['axe',.55,1,1],['flint',.6,1,1],['match',2,3,6],['bedroll',.4,1,1],['book_fire',.6,1,1],['book_scav',.5,1,1],['honey',.6,1,1]],
  altar:[['cloth',2,1,3],['honey',1.5,1,2],['bandage',2,1,2],['medkit',1.1,1,1],['lantern',.7,1,1],['match',2,3,6],['spices',1,1,2],['tea',1.2,1,2],['book_mend',.6,1,1],['book_rad',.5,1,1]],
  nursery:[['dustseed',3,1,3],['cornseed',2.5,1,2],['glowseed',2.5,1,2],['honey',1.2,1,2],['spices',1.2,1,2],['tea',1.2,1,2],['chem',1.5,1,2],['plastic',2,1,2],['lens',.45,1,1],['book_garden',.9,1,1]]};
const RELICS=['coin','robot','globe','record','comic','badge','watch','duck','camera','crown'];
LOOT.lm_hospital=[['medkit',3,1,1],['antibiotics',3,1,2],['antirad',3,1,2],['bandage',3,2,3],['splint',2,1,1],['tea',1,1,2],['chem',1,1,2],['filter',1,1,1],['traumakit',.45,1,1]];
LOOT.lm_market=[['beans',4,2,3],['soda',3,1,3],['water',3,1,2],['jerky',3,1,2],['match',2,4,8],['cornseed',1,1,2],['glowseed',1,1,1],['plastic',1,1,2],['lens',.4,1,1],['spices',1.6,1,2],['honey',1.3,1,1],['mre',.35,1,1]];
LOOT.lm_police=[['machete',1.2,1,1],['club',1.5,1,1],['bandage',2,1,2],['medkit',1,1,1],['filter',2,1,1],['torch',1.5,1,1],['lantern',.8,1,1],['tape',2,1,2],['elec',1,1,1],['book_fight',.8,1,1],['kevlar',1.4,1,2],['alloy',1.2,1,2],['bplate',.45,1,1],['mre',.55,1,1]];
LOOT.lm_firestation=[['axe',1.6,1,1],['hatchet',1.4,1,1],['medkit',2,1,1],['filter',2.2,1,2],['lantern',1.3,1,1],['torch',1.5,1,1],['kevlar',1.4,1,2],['alloy',1.2,1,2],['tape',2,1,2],['traumakit',.4,1,1],['bplate',.4,1,1]];
LOOT.lm_school=[['book_cook',1.4,1,1],['book_fire',1.4,1,1],['book_scav',1.4,1,1],['book_mend',1.4,1,1],['book_fight',1.2,1,1],['book_garden',1.2,1,1],['book_rad',1.2,1,1],['beans',2,1,2],['water',2,1,2],['lens',.8,1,1],['medkit',1,1,1],['cloth',2,1,3]];
LOOT.lm_factory=[['alloy',2.8,1,2],['gear',3,2,4],['elec',2.5,1,3],['scrap',4,2,5],['pipe',1.4,1,1],['chem',1.8,1,2],['filter',1.4,1,1],['core',.35,1,1],['bplate',.35,1,1]];
LOOT.lm_church=[['medkit',1.8,1,1],['bandage',2.5,1,2],['honey',2.2,1,2],['tea',1.8,1,2],['spices',1.6,1,2],['lantern',1,1,1],['cloth',2.5,1,3],['book_mend',.8,1,1],['mre',.4,1,1]];
LOOT.lm_motel=[['jerky',2.5,1,2],['soda',2.5,1,2],['water',2,1,2],['cloth',2.5,1,3],['bandage',2,1,2],['match',2,3,6],['lens',.6,1,1],['honey',1,1,1],['torch',1,1,1],['kevlar',.6,1,1]];
function lootTier(x,y,bunker){const d=Math.hypot(x,y);let t=Math.min(4,Math.floor(d/80));{const bb=biomeAt(x,y);if(bb===4||bb===6)t++;}if(bunker)t+=2;return Math.min(5,t);}
function genLoot(o){const r=mulberry(ihash(o.x,o.y,SEED+77));const tier=Math.min(5,lootTier(o.x,o.y,o.bunker)+(o.rich?1:0));const tab=LOOT[OBJ[o.t].cont];const items=new Array(8).fill(null);
  const D=DF();if(r()<(o.bunker?0.1:o.rich?Math.min(.7,D.empty*.8+.1):Math.min(.9,D.empty+.25)))return items;
  const add=(id,n)=>{const it=ITEMS[id];if(it.s===1)addTo(items,8,id,1,{c:20+Math.floor(r()*65),b:it.burn?it.burn*(.4+r()*.6):undefined});else addTo(items,8,id,n);};
  const SL=lvl('scav');const n=1+(r()<.3?1:0)+Math.floor(tier/3)+(SL>=3?1:0)+(SL>=5?1:0)+Math.floor(D.rolls+(r()<D.rolls%1?1:0));
  for(let i=0;i<n;i++){let tot=0;for(const e of tab)tot+=e[1];let x=r()*tot,e=tab[0];for(const q of tab){x-=q[1];if(x<0){e=q;break;}}
    add(e[0],Math.max(1,Math.round((e[2]+(r()<.3?Math.floor(r()*(e[3]-e[2]+1)):0)+(r()<.2?Math.floor(r()*tier*.4):0))*D.qty)));}
  // landmark buildings: their own valuables, on top of the container's usual contents
  if(o.rich&&LOOT['lm_'+o.rich]){const L=LOOT['lm_'+o.rich];const pm=DF().prem??1,nb=(r()<.55*pm?1:0)+(r()<.15*pm?1:0);for(let i=0;i<nb;i++){let tot=0;for(const e of L)tot+=e[1];let x=r()*tot,e=L[0];for(const q of L){x-=q[1];if(x<0){e=q;break;}}add(e[0],e[2]+Math.floor(r()*(e[3]-e[2]+1)));}}
  // rare tier bonus roll
  if(tier>=2&&r()<0.06*tier*(DF().prem??1)*(SL>=4?1.2:1))add(['elec','gear','filter','alloy','kevlar','spices','honey','medkit','antirad','chem','book_mend','axe'][Math.floor(r()*12)],1);
  // legendary tier bonus roll (deep zones, bunkers, landmarks)
  const legChance=(o.bunker?0.24:o.rich?0.12:tier>=3?0.035*(tier-1):0)*(DF().prem??1)*(SL>=4?1.35:1);
  if(legChance>0&&r()<legChance){const lp=['core','bplate','mre','traumakit'];add(lp[Math.floor(r()*lp.length)],1);}
  let rc=(0.025+tier*0.012)*(lvl('scav')>=4?1.5:1)*D.relic;if(o.t==='remains'||o.bunker)rc*=2;
  if(r()<rc){const missing=RELICS.filter(k=>!G.seen[k]);const id=(missing.length&&r()<0.7)?missing[Math.floor(r()*missing.length)]:RELICS[Math.floor(r()*RELICS.length)];add(id,1);}
  if(typeof maybeAddRareClothing==='function')maybeAddRareClothing(o,items,r,tier);
  return items;}
