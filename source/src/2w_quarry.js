// ================= v10.35 QUARRY STONE SOURCES =================
// Bulk stone only comes from three things: bedrock outcrops, intact concrete slabs and reinforced ruins. All need a Pickaxe.
const QSRC={bedrock:1,slab:1,ruin:1};
function havePickaxe(){const t=bestTool('pick');return t&&ITEMS[t.id].pick>=1?t:null;}
function bedrockHit(o){if(o.t!=='bedrock')return false;G.qh=G.qh||{};const left=(G.qh[o.key]??3)-1;if(left>0){G.qh[o.key]=left;return true;}delete G.qh[o.key];return false;}
// concrete helpers: a box with per-corner base heights, same look as the rubble sprites
function qBox(g,CX,CY,x,y,a,b,h,c,zs){const P=(px,py,pz)=>[CX+(px-py),CY+(px+py)/2-pz];zs=zs||[0,0,0,0];const X0=x-a/2,X1=x+a/2,Y0=y-b/2,Y1=y+b/2;
  const B=[[X0,Y0,zs[0]],[X1,Y0,zs[1]],[X1,Y1,zs[2]],[X0,Y1,zs[3]]],T=B.map(([px,py,pz])=>P(px,py,pz+h)),S=B.map(([px,py,pz])=>P(px,py,pz));
  poly(g,[S[1],S[2],T[2],T[1]],c[2],OL,.5);poly(g,[S[3],S[2],T[2],T[3]],c[1],OL,.5);poly(g,T,c[0],OL,.5);return T;}
const QCONC=['#b4afa6','#8c877e','#5e5a54'];
function qRebar(g,x,y,h,r){g.strokeStyle=OL;g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(r()-.5)*3,y-h*.6,x+(r()-.3)*4,y-h);g.stroke();g.strokeStyle='#8a4a2a';g.lineWidth=.5;g.stroke();}
// an intact slab: flat, thick, cracked, with weeds in the seams and rebar stubs at a broken corner
function slabHD(v){return hdSprite('qslab'+v,32,22,g=>{const r=mulberry(3100+v*29),CX=16,CY=14;ell(g,CX,CY+3,13,3,'rgba(0,0,0,0.3)');
  const T=qBox(g,CX,CY,0,0,9+r()*2,7+r()*2,2.6,QCONC,[0,0,0,0]);
  g.strokeStyle='rgba(30,26,22,0.6)';g.lineWidth=.4;for(let k=0;k<3;k++){const a=T[0],b=T[2],t0=.15+r()*.5;g.beginPath();g.moveTo(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0);g.lineTo(a[0]+(b[0]-a[0])*(t0+.3)+(r()-.5)*4,a[1]+(b[1]-a[1])*(t0+.3)+(r()-.5)*2);g.stroke();}
  for(let k=0;k<26;k++){g.fillStyle=['rgba(60,54,48,0.45)','rgba(215,208,194,0.4)'][k%2];g.fillRect(CX-8+r()*16,CY-6+r()*8,.5,.4);}
  for(let k=0;k<3;k++){const x=CX-9+r()*18,y=CY-2+r()*7;g.strokeStyle='#6a7a3a';g.lineWidth=.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*2,y-2.4);g.stroke();}
  qRebar(g,CX+5,CY-1,5,r);qRebar(g,CX+7,CY+1,4,r);});}
// a reinforced ruin: a standing slab of wall, broken top, with the steel mesh sticking out
function ruinHD(v){return hdSprite('qruin'+v,32,34,g=>{const r=mulberry(3300+v*31),CX=16,CY=26;ell(g,CX,CY+2,12,3,'rgba(0,0,0,0.3)');
  qBox(g,CX-4,CY-2,0,0,5,2.6,11+r()*4,QCONC,[0,0,0,0]);
  qBox(g,CX+1,CY+1,0,0,3.4,2.2,6+r()*3,['#aaa59c','#827d74','#56524c'],[0,0,0,0]);
  for(let k=0;k<5;k++)qRebar(g,CX-8+r()*13,CY-12-r()*3,5+r()*5,r);
  for(let k=0;k<4;k++){const x=CX-10+r()*20,y=CY+r()*3;poly(g,[[x,y],[x+2.4,y-.8],[x+3,y+.6],[x+.6,y+1.4]],QCONC[1],OL,.4);}
  g.strokeStyle='rgba(30,26,22,0.55)';g.lineWidth=.4;g.beginPath();g.moveTo(CX-5,CY-8);g.lineTo(CX-3,CY-3);g.lineTo(CX-5,CY+1);g.stroke();
  for(let k=0;k<30;k++){g.fillStyle=['rgba(60,54,48,0.4)','rgba(215,208,194,0.35)'][k%2];g.fillRect(CX-8+r()*12,CY-14+r()*14,.5,.4);}
  g.strokeStyle='#8a4a2a';g.lineWidth=.35;for(let k=0;k<3;k++){const x=CX-6+r()*8;g.beginPath();g.moveTo(x,CY-12);g.lineTo(x+.5,CY-3);g.stroke();}});}
// placement: quarries are full of them; elsewhere they are rare finds
function quarryObj(b,tx,ty,hh){const F=(DF().forage??.7)/.7;
  if(b===9){const qf=fbm(tx/6,ty/6,SEED+181,2);if(hh<.13)return qf>.58?'bedrock':null;return null;}
  if(b===8){const f=fbm(tx/8,ty/8,SEED+171,2);if(f>.64&&hh<.004*F)return'bedrock';}
  if(b===0)return null;
  return null;}
