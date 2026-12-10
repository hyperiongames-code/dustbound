// ================= v10.38 MULTI-STOREY BUILDINGS =================
// Some houses, shops, clinics, hospitals and police stations have an upper floor reached by an internal staircase. The upper floor has its own
// rooms, walls, furniture and loot. Going upstairs swaps what the building footprint contains (tiles, objects, walls) for the upper floor's, and
// going down swaps it back; from outside, multi-storey buildings stand a floor taller. Nothing here is saved except which building you are in.
const FLR={on:0,b:null,sync:null};
function inFoot(b,tx,ty){return tx>=b.x0&&ty>=b.y0&&tx<b.x0+b.w&&ty<b.y0+b.h;}
// at generation: decide whether this building has a second floor and where the stairs go (against a wall, in front of it a free cell)
function planFloors(b,g,w,h,opt){const k=b.kind;if(opt.intact||b.beheaded||w<7||h<7||!['house','store','clinic','hospital','police','school','firestation'].includes(k)||!b.furn)return;
  if(hash(b.x0,b.y0,SEED+671)>=(k==='house'?.38:k==='school'||k==='firestation'?.68:.55))return;
  const I=(x,y)=>y*w+x,dc=b.doorCells&&b.doorCells[0],cands=[];
  for(let y=1;y<h-3;y++)for(let x=1;x<w-1;x++){if(g[I(x,y)]!==1||g[I(x,y+1)]!==1||g[I(x,y+2)]!==1||g[I(x,y-1)]!==2||g[I(x-1,y)]!==1||g[I(x+1,y)]!==1||g[I(x-1,y+1)]!==1||g[I(x+1,y+1)]!==1)continue;if(dc&&Math.abs(b.x0+x-dc[0])+Math.abs(b.y0+y-dc[1])<4)continue;if(b.bench&&(b.bench===(b.x0+x)+','+(b.y0+y)||b.bench===(b.x0+x)+','+(b.y0+y+1)||b.bench===(b.x0+x)+','+(b.y0+y+2)))continue;cands.push([x,y]);}
  if(!cands.length)return;const c=cands[Math.floor(hash(b.x0,b.y0,SEED+673)*cands.length)],sx=b.x0+c[0],sy=b.y0+c[1];
  for(let q=0;q<3;q++)b.furn.delete(sx+','+(sy+q));b.furn.set(sx+','+sy,'stairs');b.stair={x:sx,y:sy,fx:sx,fy:sy+2};b.floors=2;}
// the upper floor, built the first time someone goes up
function upper(b){if(b.up)return b.up;const w=b.w,h=b.h,I=(x,y)=>y*w+x,rr=mulberry(ihash(b.x0,b.y0,SEED+661));
  const m=new Uint8Array(w*h);for(let i=0;i<w*h;i++)m[i]=b.g[i]?1:0;const g=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!m[I(x,y)])continue;let edge=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h||!m[I(X,Y)])edge=true;}g[I(x,y)]=edge?2:1;}
  const kind=['house','store','clinic'].includes(b.kind)?b.kind:'house',gaps=partitionRooms(g,w,h,kind,rr),sx=b.stair.x-b.x0,sy=b.stair.y-b.y0;
  g[I(sx,sy)]=1;g[I(sx,sy+1)]=1;g[I(sx,sy+2)]=1;
  const pw=new Set(gaps.pw.filter(([x,y])=>g[I(x,y)]===2).map(([x,y])=>(b.x0+x)+','+(b.y0+y)));
  const{rooms,rm}=findRooms(g,w,h,gaps);assignRooms(kind,rooms,null,rr);
  const fl=new Uint8Array(w*h);for(const R of rooms){const f=(R.type==='kitchen'||R.type==='bath')?T.TILE:0;if(f)for(const[x,y]of R.cells)fl[I(x,y)]=f;}
  const occ=furnishBld(b,g,w,h,rooms,rm,gaps,null,null,rr,[sx,Math.min(h-2,sy+2)]);
  const K_=BKIND[b.kind]||BKIND.house,ti=T[K_.wall]===T.BRICK?0:T[K_.wall]===T.CONC?1:2;
  const up={g,fl,pw,list:[],walls:[],o:new Map(),b};
  // objects
  const rans=(DF().ransack??.65);
  const add=(t,x,y)=>{if(!OBJ[t])return;const ow=OBJ[t].w||1,oh=OBJ[t].h||1;for(let q=0;q<oh;q++)for(let p=0;p<ow;p++){const lx=x-b.x0+p,ly=y-b.y0+q;if(lx>=w||ly>=h||g[I(lx,ly)]!==1||up.o.has(I(lx,ly)))return;}
    const key='u'+x+','+y,ob={t,x,y,w:ow,h:oh,key,v:ihash(x,y,SEED+9),used:USED.has(key)};
    if(OBJ[t].cont&&!CONT.has(key)&&hash(x,y,SEED+97)<rans)ob.used=true;
    for(let q=0;q<oh;q++)for(let p=0;p<ow;p++)up.o.set(I(x-b.x0+p,y-b.y0+q),ob);up.list.push(ob);};
  for(const[i,t]of occ){if(t==='X')continue;const x=i%w,y=(i-x)/w;if(x===sx&&y>=sy&&y<=sy+2)continue;add(t,b.x0+x,b.y0+y);}
  add('stairsd',b.stair.x,b.stair.y);
  // walls: the whole ring plus the upper partitions, in the same shape the ground-floor chunks use
  const S_=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&g[I(x,y)]===2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(g[I(x,y)]!==2)continue;const mask=(S_(x,y-1)?1:0)|(S_(x+1,y)?2:0)|(S_(x,y+1)?4:0)|(S_(x-1,y)?8:0),wx=b.x0+x,wy=b.y0+y;
    up.walls.push({kd:b.kind,bv:ihash(b.x0,b.y0,SEED+881),st:b.style|0,paint:b.paint|0,inS:y+1<h&&g[I(x,y+1)]===1,inE:x+1<w&&g[I(x+1,y)]===1,x:wx,y:wy,ti,mask,face:0,eo:(mask&2)?0:1,wo:(mask&8)?0:1,v:ihash(wx,wy,SEED+22)&1,board:false,dec:b.decay,pw:pw.has(wx+','+wy)});}
  return b.up=up;}
// accessors used by tileW / objW while the player is upstairs
function upTile(tx,ty){const b=FLR.b,u=upper(b),i=(ty-b.y0)*b.w+(tx-b.x0),v=u.g[i];if(!v)return-1;const K_=BKIND[b.kind]||BKIND.house;
  if(v===2)return T[K_.wall];return u.fl[i]||T.WOOD;}
function upObj(tx,ty){const b=FLR.b,u=upper(b);return u.o.get((ty-b.y0)*b.w+(tx-b.x0))||null;}
function useStairs(o){const up=o.t==='stairs',b=bldAt(o.x,o.y);if(!b||!b.stair)return;
  if(up){FLR.on=1;FLR.b=b;}else{FLR.on=0;FLR.b=null;}G.flr=FLR.on?{id:b.id}:0;const s=b.stair;P.x=(s.fx+.5)*16;P.y=(s.fy+.5)*16+2;P.vx=P.vy=0;sfx('ui');note(up?'You climb to the upper floor.':'You go back downstairs.','#cbbd9c');}
function syncFloor(){if(FLR.sync===G)return;FLR.sync=G;FLR.on=0;FLR.b=null;
  if(G&&G.flr&&G.flr.id){const[tx,ty]=playerTile(),b=bldAt(tx,ty);if(b&&b.id===G.flr.id&&b.floors>1&&b.stair){FLR.on=1;FLR.b=b;}else G.flr=0;}}
// stair sprites (v10.45): a turned-wood flight with brass balusters, handrails and newel posts topped with dark glass balls.
// Up: treads climb toward the back wall. Down: a railed opening with the treads descending into it.
function stairsHD(down){return hdSprite('stairs3'+(down?'d':'u'),48,80,g=>{const CX=24,CY=66,P=(x,y,z)=>[CX+(x-y),CY+(x+y)/2-z];
  const WD=['#a9835a','#7e5f3e','#52391f'],BR='#c9a24a',BRD='#8a6a24';
  ell(g,CX,CY+3,17,5,'rgba(0,0,0,0.28)');
  const post=(x,y,z0,h)=>{qBox(g,CX,CY,x,y,2.8,2.8,h,[WD[0],WD[1],WD[2]],[z0,z0,z0,z0]);const t=P(x,y,z0+h+1.8);g.fillStyle=OL;g.beginPath();g.arc(t[0],t[1],2.2,0,7);g.fill();g.fillStyle='#2e3a36';g.beginPath();g.arc(t[0],t[1],1.8,0,7);g.fill();g.fillStyle='rgba(190,220,210,0.55)';g.fillRect(t[0]-.8,t[1]-1,.7,.7);};
  const rail=(x,a,b,n)=>{for(let k=0;k<=n;k++){const u=k/n,y=a[0]+(b[0]-a[0])*u,zr=a[1]+(b[1]-a[1])*u,zt=a[2]+(b[2]-a[2])*u,p0=P(x,y,zt),p1=P(x,y,zr);g.strokeStyle=OL;g.lineWidth=1.1;g.beginPath();g.moveTo(p0[0],p0[1]);g.lineTo(p1[0],p1[1]);g.stroke();g.strokeStyle=k%2?BR:BRD;g.lineWidth=.55;g.stroke();}
    mLine(g,P(x,a[0],a[1]),P(x,b[0],b[1]),1.5,WD[0],'rgba(255,230,190,0.4)');};
  if(!down){const N=14,ys=k=>13-k*1.95,zs=k=>1.7*(k+1);
    post(-6.6,14.8,0,10);post(-6.6,-14.8,23.8,10);
    rail(-6.6,[13,9.2,1.7],[-13,31.3,23.8],14);
    for(let k=0;k<N;k++){const y=ys(k),h=zs(k);qBox(g,CX,CY,0,y,12.4,2.1,h,[k%2?'#a2805a':'#b08c62','#6e5236','#4a3622'],[0,0,0,0]);g.strokeStyle='rgba(30,20,12,0.5)';g.lineWidth=.3;const a=P(-6,y-1,h),b=P(6,y-1,h);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
    post(6.6,14.8,0,10);post(6.6,-14.8,23.8,10);
    rail(6.6,[13,9.2,1.7],[-13,31.3,23.8],14);
  }else{const q=[P(-6.6,-14,0),P(6.6,-14,0),P(6.6,14,0),P(-6.6,14,0)];g.fillStyle=OL;g.beginPath();g.moveTo(q[0][0],q[0][1]-.6);g.lineTo(q[1][0]+.6,q[1][1]);g.lineTo(q[2][0],q[2][1]+.6);g.lineTo(q[3][0]-.6,q[3][1]);g.fill();
    g.fillStyle='#120e0a';g.beginPath();g.moveTo(...q[0]);for(let i=1;i<4;i++)g.lineTo(...q[i]);g.fill();
    for(let k=0;k<10;k++){const y=-12.5+k*2.5,a=P(-6.6,y,-k*.9),b=P(6.6,y,-k*.9);g.strokeStyle=['#7e5f3e','#74573a','#6a4f34','#5f452d','#573f2a','#4e3825','#463322','#3b2b1d','#32241a','#261c13'][k];g.lineWidth=1.5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
    post(-6.6,-14.8,0,10);post(6.6,-14.8,0,10);
    rail(-6.6,[-14,9.2,0],[14,9.2,0],14);rail(6.6,[-14,9.2,0],[14,9.2,0],14);
    post(-6.6,14.8,0,10);post(6.6,14.8,0,10);}
  },0,1);}
