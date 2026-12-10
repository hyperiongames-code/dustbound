// ================= v10.40 TERRAIN HEIGHT =================
// A smooth height map lifts the world: gentle rolling ground everywhere, real hills and ridges where the rock breaks through (the same field
// that decides where Rocky Ridges and quarries are). The home shelter, towns and sites stay level so their buildings and roofs line up.
// Heights are screen pixels; everything that positions through isoY (objects, creatures, the player, shadows, lights) rises with the ground.
const TZ=new Map();
const tzs=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function tzLattice(i,j){const k=i*65536+j;let v=TZ.get(k);if(v!==undefined)return v;
  const e=fbm(i/150,j/150,SEED+37,4),f=fbm(i/60,j/60,SEED+193,3),bump=fbm(i/12,j/12,SEED+197,2);
  const hill=fbm(i/52,j/52,SEED+199,3);let h=Math.max(0,f-.42)*16+Math.min(30,Math.max(0,(e-.54)*240))+Math.max(0,hill-.46)*70+(bump-.5)*2.5;if(h<0)h=0;if(h>52)h=52;
  // flat where people built: the shelter, towns, sites
  const d=Math.hypot(i,j);let fl=tzs((d-30)/40);
  if(fl>0){const i0=Math.round(i/NC),j0=Math.round(j/NC);for(let jj=j0-1;jj<=j0+1&&fl>0;jj++)for(let ii=i0-1;ii<=i0+1;ii++){const n=node(ii,jj);if(n.town){const dd=Math.hypot(i-n.x,j-n.y)-n.town.R;if(dd<44){fl=Math.min(fl,tzs(dd/44));if(fl<=0)break;}}}}
  if(fl>0){const cx=Math.floor(i/PC),cy=Math.floor(j/PC);for(let y=cy-1;y<=cy+1&&fl>0;y++)for(let x=cx-1;x<=cx+1;x++){const p=poiCell(x,y);if(!p)continue;const dx=Math.max(p.x0-i,0,i-(p.x0+p.w)),dy=Math.max(p.y0-j,0,j-(p.y0+p.h));fl=Math.min(fl,tzs(Math.hypot(dx,dy)/18));if(fl<=0)break;}}
  v=h*fl;
  if(typeof riverValleyD==='function'&&d>=19){const rfd=riverValleyD(i+.5,j+.5);if(rfd<7.5){const b=tzs((rfd-1.35)/6.15);v=v*b;}}
  if(TZ.size>400000)TZ.clear();TZ.set(k,v);return v;}
const BRIDGE_Z=4;
function bridgeZ(wx,wy){if(typeof bridgeAt!=='function')return 0;const fx=wx/16,fy=wy/16,tx=Math.floor(fx),ty=Math.floor(fy),br=bridgeAt(tx,ty);if(!br)return 0;if(br.kind==='deck')return BRIDGE_Z;const f=br.alongX?(fx-tx):(fy-ty),t=br.endSide<0?f:(1-f);return BRIDGE_Z*(t<0?0:t>1?1:t);}
function terrainZ(wx,wy){const u=wx/16-.5,v=wy/16-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  const h00=tzLattice(i,j),h10=tzLattice(i+1,j),h01=tzLattice(i,j+1),h11=tzLattice(i+1,j+1);
  return h00*(1-a)*(1-b)+h10*a*(1-b)+h01*(1-a)*b+h11*a*b+bridgeZ(wx,wy);}
// light from the upper left: slopes facing it brighten, slopes facing away darken
function terrainShade(tx,ty){return tzLattice(tx-1,ty-1)-tzLattice(tx+1,ty+1);}
