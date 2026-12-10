// ================= v10.6 ROOMS & FURNISHING =================
// Buildings are split into rooms (binary space partition with interior walls and doorway gaps), each room gets a
// role that fits the building (homes: living room, kitchen, bedrooms, bathroom, study, garage; shops: sales floor,
// stock room, office, restroom; hospitals: wards and exam rooms; police: bullpen, cells, armory...), then furnished
// from a recipe with realistic rules: big pieces back onto walls, chairs sit by tables and desks, aisles run in rows,
// doorways stay clear, and every room stays reachable.
const RPAR={house:{rmax:11,min:2},store:{rmax:42},market:{rmax:90},gas:{rmax:14,min:2},clinic:{rmax:20},hospital:{rmax:30},police:{rmax:20},workshop:{rmax:48},bunker:{rmax:24},
  motel:{rmax:14,min:2},church:{rmax:180},nursery:{rmax:34},ranger:{rmax:16,min:2},depot:{rmax:48},firestation:{rmax:36},school:{rmax:24},factory:{rmax:56}};
// local grid helpers: g values 0 outside, 1 floor, 2 wall
function partitionRooms(g,w,h,kind,rr){const I=(x,y)=>y*w+x,P=RPAR[kind]||RPAR.house,MIN=P.min||3,gaps=[],pw=[];gaps.pw=pw;
  const gapSet=new Set();
  // Bespoke motel floorplan: front breezeway corridor along south interior + side-by-side guest suites!
  if(kind==='motel'&&w>=11&&h>=7){
    const hallY=h-3;
    for(let x=1;x<=w-2;x++)if(g[I(x,hallY)]===1){g[I(x,hallY)]=2;pw.push([x,hallY]);}
    const nSuites=Math.max(2,Math.min(4,Math.floor((w-2)/4))),step=Math.floor((w-2)/nSuites);
    for(let s=0;s<nSuites;s++){
      const sx0=1+s*step,sx1=(s===nSuites-1)?w-2:(sx0+step-1);
      if(s>0&&sx0>2&&sx0<w-2){for(let y=1;y<hallY;y++)if(g[I(sx0,y)]===1){g[I(sx0,y)]=2;pw.push([sx0,y]);}}
      const dx=Math.min(sx1-1,Math.max(sx0+1,Math.floor((sx0+sx1)/2)));
      if(g[I(dx,hallY)]===2&&g[I(dx,hallY-1)]===1&&g[I(dx,hallY+1)]===1){g[I(dx,hallY)]=1;gaps.push([dx,hallY]);gapSet.add(I(dx,hallY));}
    }
    gaps.pw=pw.filter(([x,y])=>g[I(x,y)]===2);
    return gaps;
  }
  // Bespoke church floorplan: open cathedral nave with only a small north-east vestry room if wide enough
  if(kind==='church'){
    if(w>=11&&h>=10){
      const vx=w-4,vy=4;
      for(let y=1;y<=vy;y++)if(g[I(vx,y)]===1){g[I(vx,y)]=2;pw.push([vx,y]);}
      for(let x=vx;x<=w-2;x++)if(g[I(x,vy)]===1){g[I(x,vy)]=2;pw.push([x,vy]);}
      if(g[I(vx,2)]===2){g[I(vx,2)]=1;gaps.push([vx,2]);gapSet.add(I(vx,2));}
    }
    gaps.pw=pw.filter(([x,y])=>g[I(x,y)]===2);
    return gaps;
  }
  const nearGap=(x,y)=>gapSet.has(I(x,y))||gapSet.has(I(x+1,y))||gapSet.has(I(x-1,y))||gapSet.has(I(x,y+1))||gapSet.has(I(x,y-1));
  const floorIn=(x0,y0,x1,y1)=>{let n=0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(g[I(x,y)]===1)n++;return n;};
  const split=(x0,y0,x1,y1,d)=>{const W=x1-x0+1,H=y1-y0+1,area=floorIn(x0,y0,x1,y1);
    if(d>5||area<=P.rmax*(.75+rr()*.5))return;
    const canV=W>=2*MIN+1,canH=H>=2*MIN+1;if(!canV&&!canH)return;
    const dirs=canV&&canH?(W>=H?(rr()<.8?[1,0]:[0,1]):(rr()<.2?[1,0]:[0,1])):(canV?[1]:[0]);
    for(const vert of dirs){
      const lo=vert?x0+MIN:y0+MIN,hi=vert?x1-MIN:y1-MIN;
      const cands=[];for(let p=lo;p<=hi;p++)cands.push(p);
      // shuffle candidate split positions so we pick a clean one that never plugs an existing doorway
      for(let i=cands.length-1;i>0;i--){const j=Math.floor(rr()*(i+1));const tmp=cands[i];cands[i]=cands[j];cands[j]=tmp;}
      for(const pos of cands){
        // break the split line into contiguous floor segments (handles L- and U-shaped buildings cleanly)
        const segs=[];let cur=[],blocked=false;
        const loA=vert?y0:x0,hiA=vert?y1:x1;
        for(let t=loA;t<=hiA;t++){
          const cx=vert?pos:t,cy=vert?t:pos;
          if(g[I(cx,cy)]===1){
            if(nearGap(cx,cy)){blocked=true;break;}
            cur.push([cx,cy]);
          }else{if(cur.length){segs.push(cur);cur=[];}}
        }
        if(cur.length)segs.push(cur);
        if(blocked||!segs.length)continue;
        // every contiguous floor segment must have at least one valid doorway cell with floor on both sides
        const segGaps=[];let ok=true;
        for(const seg of segs){
          if(seg.length<2){ok=false;break;}
          const gc=seg.filter(([cx,cy])=>vert?(g[I(cx-1,cy)]===1&&g[I(cx+1,cy)]===1):(g[I(cx,cy-1)]===1&&g[I(cx,cy+1)]===1));
          if(!gc.length){ok=false;break;}
          const mid=gc.length>2?gc.slice(1,-1):gc;
          const idx=Math.floor(rr()*mid.length);
          const pickG=[mid[idx]];
          // wider 2-tile doorway on long walls (>= 6 tiles) so large rooms flow cleanly
          if(seg.length>=6&&mid.length>=2){
            const nb=idx+1<mid.length?mid[idx+1]:mid[idx-1];
            if(Math.abs(nb[0]-mid[idx][0])+Math.abs(nb[1]-mid[idx][1])===1)pickG.push(nb);
          }
          segGaps.push(pickG);
        }
        if(!ok)continue;
        for(const seg of segs)for(const[cx,cy]of seg){g[I(cx,cy)]=2;pw.push([cx,cy]);}
        for(const pg of segGaps)for(const gp of pg){g[I(gp[0],gp[1])]=1;gaps.push(gp);gapSet.add(I(gp[0],gp[1]));}
        if(vert){split(x0,y0,pos-1,y1,d+1);split(pos+1,y0,x1,y1,d+1);}else{split(x0,y0,x1,pos-1,d+1);split(x0,pos+1,x1,y1,d+1);}
        return;
      }
    }};
  split(1,1,w-2,h-2,0);
  // Hard connectivity guarantee: flood-fill floor components and punch clean doorways through any separating partition wall
  const pwSet=new Set(pw.map(([x,y])=>I(x,y)));
  for(let iter=0;iter<24;iter++){
    const comp=new Int16Array(w*h).fill(-1);let nc=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=I(x,y);if(comp[i]>=0||g[i]!==1)continue;
      const cid=nc++,st=[[x,y]];comp[i]=cid;
      while(st.length){const[cx,cy]=st.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=I(nx,ny);if(comp[j]>=0||g[j]!==1)continue;comp[j]=cid;st.push([nx,ny]);}}
    }
    if(nc<=1)break;
    // find partition walls directly separating two different floor components
    const bridges=[];
    for(const idx of pwSet){
      if(g[idx]!==2)continue;
      const cx=idx%w,cy=(idx-cx)/w;
      const lr=cx>0&&cx<w-1&&comp[I(cx-1,cy)]>=0&&comp[I(cx+1,cy)]>=0&&comp[I(cx-1,cy)]!==comp[I(cx+1,cy)];
      const ud=cy>0&&cy<h-1&&comp[I(cx,cy-1)]>=0&&comp[I(cx,cy+1)]>=0&&comp[I(cx,cy-1)]!==comp[I(cx,cy+1)];
      if(lr||ud)bridges.push([cx,cy,nearGap(cx,cy)?1:0]);
    }
    if(!bridges.length)break;
    bridges.sort((a,b)=>a[2]-b[2]);
    const pickB=bridges[Math.floor(rr()*Math.min(bridges.length,3))];
    const bi=I(pickB[0],pickB[1]);
    g[bi]=1;pwSet.delete(bi);gaps.push([pickB[0],pickB[1]]);gapSet.add(bi);
  }
  gaps.pw=pw.filter(([x,y])=>g[I(x,y)]===2);
  return gaps;}
// rooms = floor regions separated by walls (gap cells belong to no room)
function findRooms(g,w,h,gaps){const I=(x,y)=>y*w+x,rm=new Int16Array(w*h).fill(-1),gp=new Set(gaps.map(([x,y])=>I(x,y))),rooms=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=I(x,y);if(rm[i]>=0||gp.has(i)||(g[i]!==1&&g[i]!==4))continue;
    const R={id:rooms.length,cells:[],x0:x,y0:y,x1:x,y1:y};const st=[[x,y]];rm[i]=R.id;
    while(st.length){const[cx,cy]=st.pop();R.cells.push([cx,cy]);R.x0=Math.min(R.x0,cx);R.x1=Math.max(R.x1,cx);R.y0=Math.min(R.y0,cy);R.y1=Math.max(R.y1,cy);
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=I(nx,ny);if(rm[j]>=0||gp.has(j)||(g[j]!==1&&g[j]!==4))continue;rm[j]=R.id;st.push([nx,ny]);}}
    R.area=R.cells.length;R.minD=Math.min(R.x1-R.x0+1,R.y1-R.y0+1);rooms.push(R);}
  return{rooms,rm};}
// give every room a job that suits the building
function assignRooms(kind,rooms,ent,rr){if(!rooms.length)return;ent=ent||rooms.reduce((a,b)=>b.area>a.area?b:a);
  const rest=rooms.filter(R=>R!==ent).sort((a,b)=>b.area-a.area);const take=(f)=>{const i=rest.findIndex(f);return i<0?null:rest.splice(i,1)[0];};
  const smallest=()=>rest.length?rest.splice(rest.length-1,1)[0]:null;
  const fill=(order,dflt)=>{for(let i=0;i<rest.length;i++)rest[i].type=order[i]||dflt;};
  if(kind==='house'){
    if(!rest.length){ent.type='studio';return;}
    let bath=null;if(rest.length>=2)bath=smallest();if(bath)bath.type='bath';
    const gar=rr()<.5?take(R=>R.ext&&R.minD>=3&&R.area>=12):null;if(gar)gar.type='garage';
    if(!rest.length){ent.type=gar||bath?'studio':'living';if(!bath&&!gar)ent.type='studio';return;}
    if(rest.length===1){ent.type='livingk';rest[0].type='bedroom';return;}
    ent.type='living';fill(['kitchen','bedroom','study','bedroom','bedroom'],'bedroom');return;}
  const LIST={store:['shop',['storage','office'],'restroom'],gas:['shop',['storage'],'restroom'],market:['hall',['storage','office','storage'],'restroom'],
    clinic:['waiting',['exam','exam','storage','office'],'restroom'],hospital:['lobby',['ward','ward','exam','office','storage','exam'],'restroom'],
    police:['bullpen',['cells','armory','office','cells'],'restroom'],workshop:['work',['storage','office'],null],bunker:['control',['barracks','storage','barracks'],'restroom'],
    motel:['motel_hall',['motel_office','motel_room','motel_room','motel_room','motel_room'],null],
    church:['nave',['vestry'],null],
    nursery:['nursery_hall',['storage'],null],
    ranger:['ranger_post',['bedroom','storage'],null],
    depot:['depot_hall',['office','storage'],null],
    firestation:['fire_bay',['barracks','kitchen','armory'],'restroom'],
    school:['school_hall',['classroom','classroom','classroom','exam','kitchen'],'restroom'],
    factory:['foundry',['storage','office','work'],null]}[kind]||['storage',['storage'],null];
  ent.type=LIST[0];if(LIST[2]&&rest.length>=2){const s=smallest();s.type=LIST[2];}fill(LIST[1],'storage');}
// [type, where, min, max, chance]. where: N (backs onto the north wall), wall (north or west wall), any, center (clear of walls),
// near (beside each of the previous item), door (near the entrance), aisle (rows of shelving), rowN (a row along the north wall)
const RECIPE={
  living:[['couch','N',1,1,.8],['armchair','any',1,2,.8],['table','center',1,1,.5],['tv','wall',1,1,.4],['hutch','wall',1,1,.4],['woodstove','N',1,1,.3],['hdeco','any',1,3,1]],
  livingk:[['couch','N',1,1,.7],['oven','N',1,1,1],['ksink','N',1,1,1],['fridge','wall',1,1,.7],['dtable','center',1,1,.6],['wchair','near',1,2,1],['armchair','any',1,1,.6],['hdeco','any',1,2,1]],
  kitchen:[['oven','N',1,1,1],['ksink','N',1,1,1],['fridge','wall',1,1,.85],['hutch','wall',1,1,.5],['dtable','center',1,1,.8],['wchair','near',1,3,1],['hdeco','any',0,1,.5]],
  bedroom:[['hbed','N',1,1,1],['wardrobe','wall',1,1,.8],['desk','wall',1,1,.2],['armchair','any',1,1,.3],['hdeco','any',1,2,.9]],
  studio:[['hbed','N',1,1,1],['oven','N',1,1,.8],['ksink','N',1,1,.8],['armchair','any',1,1,.7],['table','center',1,1,.5],['hdeco','any',1,2,1]],
  bath:[['toilet','wall',1,1,1],['tub','N',1,1,.75],['basin','wall',1,1,1],['mirror','wall',1,1,.4]],
  study:[['desk','N',1,1,1],['wchair','near',1,1,1],['hutch','wall',1,2,.7],['armchair','any',1,1,.5],['hdeco','any',1,3,1]],
  garage:[['car','center',1,1,.55],['gbench','N',1,1,1],['gcabinet','wall',1,1,.8],['toolbox','wall',1,1,.5],['tires','wall',1,1,.6],['barrel','wall',1,1,.5],['decow','any',1,2,1]],
  shop:[['aisle','aisle',0,0,1],['checkout','door',1,1,1],['freezer','N',1,2,.8],['vending','wall',1,1,.4],['trolley','any',0,1,.5],['decos','any',1,2,1]],
  hall:[['aisle','aisle',0,0,1],['freezer','N',2,4,1],['checkout','door',2,3,1],['trolley','any',1,3,1],['decos','any',2,3,1]],
  storage:[['crate','wall',2,4,1],['shelf','wall',1,2,.8],['locker','wall',1,1,.4],['decos','any',0,1,.5]],
  office:[['desk','wall',1,2,1],['wchair','near',1,1,1],['cabinet','wall',1,1,.8],['locker','wall',1,1,.3]],
  restroom:[['toilet','wall',1,2,1],['basin','wall',1,2,1],['mirror','wall',1,1,.4]],
  waiting:[['wchair','wall',3,6,1],['counter','door',1,1,.7],['decom','any',1,1,.5],['vending','wall',1,1,.3]],
  lobby:[['wchair','wall',4,8,1],['counter','door',1,1,1],['wheelchair','any',1,1,.6],['decom','any',1,2,1]],
  exam:[['exam','center',1,1,1],['msink','N',1,1,1],['medcab','wall',1,1,1],['mscreen','any',1,1,.6],['monitor','wall',1,1,.5],['ivstand','any',1,1,.5],['wchair','any',1,1,.6]],
  ward:[['mcot','rowN',0,0,1],['ivstand','any',1,3,.8],['medcab','wall',1,2,1],['wheelchair','any',1,1,.6],['mscreen','any',1,2,.6]],
  bullpen:[['desk','center',2,4,1],['wchair','near',1,1,1],['cabinet','wall',1,2,1],['locker','wall',1,2,.6]],
  cells:[['oldbed','rowN',0,0,1],['toilet','wall',1,1,1]],
  armory:[['glocker','wall',2,4,1],['locker','wall',1,2,1],['crate','wall',1,2,.7]],
  work:[['gbench','N',1,2,1],['gcabinet','wall',1,2,1],['toolbox','wall',1,2,1],['tires','wall',1,1,.6],['barrel','wall',1,1,.6],['decow','any',2,3,1]],
  control:[['desk','N',2,3,1],['wchair','near',1,1,1],['locker','wall',2,3,1],['medcab','wall',1,1,.8],['decow','any',1,2,1]],
  barracks:[['oldbed','rowN',0,0,1],['locker','wall',2,4,1],['crate','wall',1,2,.7]],
  // v10.133 bespoke interior recipes for new POIs and town landmarks
  motel_hall:[['vending','wall',1,1,.8],['wchair','wall',1,2,.6],['decos','any',1,2,.7]],
  motel_office:[['counter','door',1,1,1],['desk','N',1,1,1],['cabinet','wall',1,1,1],['tv','wall',1,1,.6]],
  motel_room:[['hbed','N',1,1,1],['wardrobe','wall',1,1,.9],['tv','wall',1,1,.8],['table','center',1,1,.7],['wchair','near',1,1,.8],['mirror','wall',1,1,.7],['hdeco','any',1,1,.7]],
  nave:[['altar','altarN',1,1,1],['pew','pews',0,0,1],['hdeco','wall',1,2,.6]],
  vestry:[['cabinet','wall',1,2,1],['hutch','wall',1,1,.9],['crate','wall',1,2,1],['desk','N',1,1,.8],['wchair','near',1,1,.8]],
  nursery_hall:[['plant_bench','aisle',0,0,1],['shelf','wall',2,3,1],['crate','wall',2,3,1],['toolbox','wall',1,1,.8],['barrel','wall',1,2,.7]],
  ranger_post:[['desk','N',1,1,1],['wchair','near',1,1,1],['woodstove','N',1,1,1],['locker','wall',2,3,1],['glocker','wall',1,1,.7],['medcab','wall',1,1,.8],['hdeco','any',1,2,.8]],
  depot_hall:[['crate','wall',3,5,1],['shelf','wall',2,3,1],['gbench','N',1,1,.9],['toolbox','wall',1,2,1],['locker','wall',1,2,.8],['decow','any',2,3,1]],
  fire_bay:[['gbench','N',1,2,1],['glocker','wall',2,3,1],['gcabinet','wall',2,3,1],['toolbox','wall',2,3,1],['medcab','wall',1,2,1],['tires','wall',1,2,.7],['barrel','wall',1,2,.7],['decow','any',2,3,1]],
  school_hall:[['locker','rowN',0,0,1],['wchair','wall',2,4,.7],['vending','wall',1,1,.6],['decos','any',1,2,.7]],
  classroom:[['desk','class',0,0,1],['wchair','near',1,1,1],['hutch','wall',1,2,1],['cabinet','wall',1,1,.9],['hdeco','any',1,2,.7]],
  foundry:[['gbench','N',1,2,1],['gcabinet','wall',2,3,1],['toolbox','wall',2,3,1],['crate','wall',3,5,1],['locker','wall',1,2,.8],['barrel','wall',2,3,.8],['decow','any',2,4,1]]};
const SOFTF={hdeco:1,decow:1,decos:1,decom:1,wchair:1,trolley:1,mirror:1,chair:1};
// furnish a building: returns Map(local index -> object type); multi-cell pieces (cars) mark their second cell 'X'
function furnishBld(b,g,w,h,rooms,rm,gaps,doorL,benchL,rr,startL){const I=(x,y)=>y*w+x,occ=new Map(),isW=(x,y)=>x<0||y<0||x>=w||y>=h||g[I(x,y)]===2||g[I(x,y)]===3;
  const keep=new Set();const avoid=(x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(Math.abs(dx)+Math.abs(dy)<=1)keep.add(I(x+dx,y+dy));};
  for(const[x,y]of gaps)avoid(x,y);let din=null;if(doorL){const[fx,fy]=FACE[doorL[2]];for(const c of doorL.cells){avoid(c[0],c[1]);avoid(c[0]-fx,c[1]-fy);}din=[doorL.cells[0][0]-fx,doorL.cells[0][1]-fy];}
  else if(startL){avoid(startL[0],startL[1]);din=startL;}
  if(benchL)keep.add(I(benchL[0],benchL[1]));
  const free=(x,y,soft)=>x>=0&&y>=0&&x<w&&y<h&&(g[I(x,y)]===1||(soft&&g[I(x,y)]===4))&&!occ.has(I(x,y))&&!keep.has(I(x,y))&&!isW(x,y+1);
  const wallN=(x,y)=>isW(x,y-1),wallWst=(x,y)=>isW(x-1,y),nearWall=(x,y)=>isW(x,y-1)||isW(x-1,y)||isW(x+1,y)||isW(x,y+1);
  const pick=a=>a[Math.floor(rr()*a.length)];
  for(const R of rooms){const rec=RECIPE[R.type];if(!rec)continue;let prev=[];
    const cells=R.cells;
    for(const[t,where,mn,mx,ch]of rec){if(rr()>ch){if(where!=='near')prev=[];continue;}const soft=!!SOFTF[t];const placed=[];
      if(where==='aisle'){if(R.y1-R.y0<4||R.x1-R.x0<4)continue;for(let y=R.y0+2;y<=R.y1-1;y+=3)for(let x=R.x0+1;x<=R.x1-1;x++){if((x-R.x0)%5===0)continue;if(rm[I(x,y)]===R.id&&free(x,y)&&!wallN(x,y)){occ.set(I(x,y),t);placed.push([x,y]);}}prev=placed;continue;}
      if(where==='altarN'){const mx=Math.floor((R.x0+R.x1)/2);for(const ax of[mx,mx-1,mx+1]){if(rm[I(ax,R.y0)]===R.id&&free(ax,R.y0)){occ.set(I(ax,R.y0),t);placed.push([ax,R.y0]);break;}}prev=placed;continue;}
      if(where==='pews'){const mx=Math.floor((R.x0+R.x1)/2);for(let y=R.y0+2;y<=R.y1-1;y+=2){for(const x of[mx-3,mx-2,mx+2,mx+3]){if(x>=R.x0&&x<=R.x1&&Math.abs(x-mx)>=2&&rm[I(x,y)]===R.id&&free(x,y)&&!occ.has(I(x-1,y))){occ.set(I(x,y),t);placed.push([x,y]);}}}prev=placed;continue;}
      if(where==='class'){for(let y=R.y0+1;y<=R.y1-1;y+=2)for(let x=R.x0+1;x<=R.x1-1;x+=2){if(rm[I(x,y)]===R.id&&free(x,y)){occ.set(I(x,y),t);placed.push([x,y]);}}prev=placed;continue;}
      if(where==='rowN'){for(const[x,y]of cells)if(wallN(x,y)&&(x-R.x0)%2===0&&free(x,y)){occ.set(I(x,y),t);placed.push([x,y]);}
        if(R.y1-R.y0>=6)for(const[x,y]of cells)if(y===R.y0+4&&(x-R.x0)%2===0&&free(x,y)&&!nearWall(x,y)){occ.set(I(x,y),t);placed.push([x,y]);}prev=placed;continue;}
      const n=mn+Math.floor(rr()*(mx-mn+1));
      if(where==='near'){for(const[px,py]of prev){const c=[[px+1,py],[px-1,py],[px,py+1],[px,py-1]].filter(([x,y])=>rm[I(x,y)]===R.id&&free(x,y,1));for(let k=0;k<n&&c.length;k++){const q=c.splice(Math.floor(rr()*c.length),1)[0];occ.set(I(q[0],q[1]),t);}}continue;}
      for(let k=0;k<n;k++){let c=cells.filter(([x,y])=>free(x,y,soft));
        if(where==='N')c=c.filter(([x,y])=>wallN(x,y));else if(where==='wall')c=c.filter(([x,y])=>wallN(x,y)||wallWst(x,y));
        else if(where==='center')c=c.filter(([x,y])=>!nearWall(x,y)&&(t!=='car'||free(x+1,y)&&!nearWall(x+1,y)));
        else if(where==='door'&&din)c=c.filter(([x,y])=>Math.abs(x-din[0])+Math.abs(y-din[1])<=4&&Math.abs(x-din[0])+Math.abs(y-din[1])>=2);
        if(!c.length)break;const q=pick(c);occ.set(I(q[0],q[1]),t);if(t==='car')occ.set(I(q[0]+1,q[1]),'X');placed.push(q);}
      prev=placed;}}
  // reachability: from inside the door every floor cell must be reachable; drop blocking pieces until it is
  if(din){const solid=i=>{const t=occ.get(i);return t&&t!=='X'?!!OBJ[t].solid:t==='X';};
    for(let it=0;it<60;it++){const seen=new Uint8Array(w*h),st=[din];if(din[0]<0||din[1]<0||din[0]>=w||din[1]>=h)break;seen[I(din[0],din[1])]=1;
      while(st.length){const[x,y]=st.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=I(nx,ny);if(seen[j]||(g[j]!==1&&g[j]!==4&&g[j]!==3)||solid(j))continue;seen[j]=1;st.push([nx,ny]);}}
      let bad=-1;for(let y=0;y<h&&bad<0;y++)for(let x=0;x<w;x++){const i=I(x,y);if((g[i]===1||g[i]===4)&&!seen[i]&&!solid(i)){bad=i;break;}}
      if(bad<0)break;
      // remove the solid piece next to the cut-off area that also touches the reachable side (or any next to it)
      const bx=bad%w,by=(bad-bx)/w;let rm_=-1;const q=[[bx,by]],vis=new Set([bad]);
      while(q.length&&rm_<0){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=I(nx,ny);if(vis.has(j))continue;vis.add(j);if(solid(j)){rm_=j;break;}if((g[j]===1||g[j]===4)&&!seen[j])q.push([nx,ny]);}}
      if(rm_<0)break;const t=occ.get(rm_);occ.delete(rm_);if(t==='car'){occ.delete(rm_+1);}if(t==='X'){occ.delete(rm_-1);}}}
  return occ;}
// called by makeBld after doors and decay: partitions were made earlier; set floors, room map and furniture
function roomsForBld(b,g,w,h,gaps,doorL,rr){const{rooms,rm}=findRooms(g,w,h,gaps);const I=(x,y)=>y*w+x;
  for(const R of rooms)R.ext=R.cells.some(([x,y])=>[[0,-1],[0,1],[-1,0],[1,0]].some(([dx,dy])=>{const X=x+dx,Y=y+dy;if(X<=0||Y<=0||X>=w-1||Y>=h-1)return g[I(X,Y)]===2;return false;}));
  let ent=null;if(doorL){const[fx,fy]=FACE[doorL[2]],c=doorL.cells[0],ix=c[0]-fx,iy=c[1]-fy;if(ix>=0&&iy>=0&&ix<w&&iy<h&&rm[I(ix,iy)]>=0)ent=rooms[rm[I(ix,iy)]];}
  assignRooms(b.signk==='farm'?'house':b.kind,rooms,ent,rr);
  // tiled kitchens and bathrooms, bare concrete in the garage
  const fl=new Uint8Array(w*h);let any=false;for(const R of rooms){const f=(R.type==='kitchen'||R.type==='bath')?T.TILE:R.type==='garage'?T.WALK:0;if(f){any=true;for(const[x,y]of R.cells)fl[I(x,y)]=f;}}
  if(any)b.fl=fl;
  let benchL=null;if(b.bench){const[bx,by]=b.bench.split(',').map(Number);benchL=[bx-b.x0,by-b.y0];}
  const occ=furnishBld(b,g,w,h,rooms,rm,gaps,doorL,benchL,rr);
  b.rooms=rooms.map(R=>({type:R.type,x0:R.x0,y0:R.y0,x1:R.x1,y1:R.y1}));
  b.furn=new Map();for(const[i,t]of occ){if(t==='X')continue;const x=i%w,y=(i-x)/w;b.furn.set((b.x0+x)+','+(b.y0+y),t);}}
