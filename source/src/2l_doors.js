// ================= DOORS v9.9 =================
// Every building doorway gets a door (wood on houses, metal elsewhere). Doors open and close with the interact
// button and block movement when shut. While you are inside a building with all its doors shut, creatures
// outside cannot get in, cannot reach you through the walls, and lose interest.
function isDoor(o){return o&&(o.t==='doorh'||o.t==='doorv');}
function doorBld(o){if(o._b===undefined)o._b=bldAt(o.x,o.y)||null;return o._b;}
function doorLockKey(o){const b=doorBld(o);return(b&&b.id)?('dl_'+b.id):o.key;}
function doorLockType(o){const b=doorBld(o);if(!b||!b.lockType||b.lockType==='rubble')return null;if(G&&G.breached&&G.breached[doorLockKey(o)])return null;return b.lockType;}
function doorOpen(o){if(doorLockType(o))return false;const s=G&&G.doors&&G.doors[o.key];if(s!==undefined)return !!s;const b=doorBld(o);return !!(b&&b.decay>.55);}
function doorMetal(o){if(o.metal!==undefined)return!!o.metal;if(doorLockType(o))return true;const b=doorBld(o);return !!b&&b.kind!=='house';}
function doorInward(o){const b=doorBld(o);if(!b||!b.door)return[0,1];const f=FACE[b.door[2]];return[-f[0],-f[1]];}
function toggleDoor(o){
  const lt=doorLockType(o);
  if(lt&&typeof interactLockedDoor==='function'){interactLockedDoor(o,lt);return;}
  const op=doorOpen(o),tx=o.x,ty=o.y;
  if(op){// can't shut a door on something standing in the doorway
    const occ=(x,y)=>Math.floor(x/16)===tx&&Math.floor(y/16)===ty;
    if(occ(P.x,P.y-2)||enemies.some(e=>occ(e.x,e.y))){sfx('deny');note('Something is in the doorway.','#d8453a');return;}}
  G.doors[o.key]=op?0:1;const m=doorMetal(o);sfxAt(m?(op?'doorMetalClose':'doorMetalOpen'):(op?'doorWoodClose':'doorWoodOpen'),tx*16+8,ty*16+8);}
// the building the player has shut themselves into (all doors closed), or null
let SAFEB=null;
function bldSealed(b){if(!b||!b.doorCells||!b.doorCells.length)return false;for(const[x,y]of b.doorCells){const o=objW(x,y);if(!isDoor(o)||doorOpen(o))return false;}return true;}
function updateSafeBld(){SAFEB=null;if(typeof G==='undefined'||!G)return;const[tx,ty]=playerTile();const b=bldAt(tx,ty);if(b&&bldSealed(b))SAFEB=b;}
function inSafeBld(x,y){return SAFEB&&bldAt(Math.floor(x/16),Math.floor(y/16))===SAFEB;}
// ---- drawing: a slab of planks or riveted steel under a lintel, swung inward when open ----
const DOORC=new Map();
function drawDoorHD(o,sx,sy,a){if(o.gate){const open=doorOpen(o);if(a<1)ctx.globalAlpha=a;if(open)ctx.globalAlpha=Math.min(ctx.globalAlpha,.35);if(o.t==='doorh')drawPiece('garden_gate_u',sx-8,sy-4);else drawPiece('garden_gate_v',sx+8,sy-4);ctx.globalAlpha=1;return{top:sy-30};}const open=doorOpen(o),metal=doorMetal(o),along=o.t==='doorh',[ix,iy]=doorInward(o).map(v=>-v);
  const P3=(dx,dy,z)=>[sx+(dx-dy),sy+(dx+dy)/2-z];
  const quad=(pts,fill,stroke)=>{ctx.beginPath();const p0=P3(...pts[0]);ctx.moveTo(p0[0],p0[1]);for(let i=1;i<pts.length;i++){const p=P3(...pts[i]);ctx.lineTo(p[0],p[1]);}ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.5;ctx.stroke();}};
  const box=(x0,x1,y0,y1,z0,z1,cTop,cX,cY)=>{quad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],cY,'#17110c');quad([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],cX,'#17110c');quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],cTop,'#17110c');};
  const C=metal?{top:'#6a5a4c',x:'#3e342c',y:'#54483c'}:{top:'#8a8070',x:'#4a4238',y:'#625a4c'};
  if(a<1)ctx.globalAlpha=a;const H=25,T=1.2;
  // slab corners in local (dx,dy): closed = across the doorway, open = swung 90 degrees inward from the hinge
  let x0,x1,y0,y1;
  if(along){if(!open){x0=-8;x1=8;y0=-T;y1=T;}else{x0=-8;x1=-8+2*T;y0=Math.min(0,iy*15);y1=Math.max(0,iy*15);}}
  else{if(!open){x0=-T;x1=T;y0=-8;y1=8;}else{y0=-8;y1=-8+2*T;x0=Math.min(0,ix*15);x1=Math.max(0,ix*15);}}
  // when open, the doorway shows the dark interior behind the swung door
  if(open){const sh='rgba(14,11,9,0.92)';if(along)quad([[-8,0,0],[8,0,0],[8,0,H],[-8,0,H]],sh);else quad([[0,-8,0],[0,8,0],[0,8,H],[0,-8,H]],sh);}
  box(x0,x1,y0,y1,0,H,C.top,C.x,C.y);
  // hand-painted weathered face, mapped smoothly onto the visible broad side of the slab
  const broadY=(y1-y0)<(x1-x0),b_=doorBld(o),tex=doorTex(metal,ihash(o.x,o.y,SEED+611)&7,b_?b_.kind:'');ctx.save();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  if(broadY){const p=P3(x0,y1,H);ctx.transform(1,.5,0,1,p[0],p[1]);ctx.drawImage(tex,0,0,x1-x0,H);}
  else{const p=P3(x1,y1,H);ctx.transform(1,-.5,0,1,p[0],p[1]);ctx.drawImage(tex,0,0,y1-y0,H);}
  // Draw secure lock overlays directly onto the existing door slab (welded bars, chains/padlock, or blast keypad)
  const lt=doorLockType(o);
  if(lt&&!open){
    const fw=broadY?(x1-x0):(y1-y0);
    if(lt==='welded'){
      ctx.strokeStyle='#14110e';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(1.5,4);ctx.lineTo(fw-1.5,H-4);ctx.moveTo(fw-1.5,4);ctx.lineTo(1.5,H-4);ctx.stroke();
      ctx.strokeStyle='#8c542e';ctx.lineWidth=1.5;ctx.stroke();
      ctx.fillStyle='#d09448';for(const[wx,wy]of[[2,4.5],[fw-2,4.5],[2,H-4.5],[fw-2,H-4.5],[fw*.5,H*.5]]){ctx.beginPath();ctx.arc(wx,wy,1.1,0,7);ctx.fill();}
    }else if(lt==='chained'){
      ctx.strokeStyle='#14110e';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(.8,H*.42);ctx.lineTo(fw-.8,H*.56);ctx.moveTo(.8,H*.56);ctx.lineTo(fw-.8,H*.42);ctx.stroke();
      ctx.strokeStyle='#8a6440';ctx.lineWidth=1.1;ctx.stroke();
      ctx.fillStyle='#14110e';ctx.fillRect(fw*.5-2.1,H*.44,4.2,4.6);
      ctx.fillStyle='#c89e36';ctx.fillRect(fw*.5-1.5,H*.44+.6,3.0,3.4);
    }else if(lt==='blast'){
      // Yellow/black hazard kickplate + electronic keypad terminal with glowing LED
      ctx.fillStyle='#c49a2e';ctx.fillRect(1,H-3.4,fw-2,2.4);
      ctx.fillStyle='#1c1916';for(let k=1;k<fw-2;k+=3)ctx.fillRect(k,H-3.4,1.4,2.4);
      ctx.fillStyle='#1c2024';ctx.fillRect(fw-4.6,H*.38,3.4,5.4);
      ctx.fillStyle='#e84c3c';ctx.fillRect(fw-3.6,H*.38+.8,1.4,1.4);
      ctx.fillStyle='#68d8d0';ctx.fillRect(fw-3.6,H*.38+2.8,1.4,1.6);
    }
  }
  ctx.restore();
  // lintel spanning the doorway at the top of the wall: weathered stone/concrete beam with rusted steel angle & shadow
  box(-8,8,-8,8,H,32,'#4a4138','#4e4338','#605244');
  const lp=along?[P3(-8,8,H+.6),P3(8,8,H+.6)]:[P3(8,-8,H+.6),P3(8,8,H+.6)];ctx.strokeStyle='#5a2e16';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(lp[0][0],lp[0][1]);ctx.lineTo(lp[1][0],lp[1][1]);ctx.stroke();
  ctx.strokeStyle='rgba(170,95,48,0.75)';ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(lp[0][0],lp[0][1]-.45);ctx.lineTo(lp[1][0],lp[1][1]-.45);ctx.stroke();
  ctx.globalAlpha=1;return{top:sy-32};}
// ---- v10.5/v10.90 weathered door faces (16 x 25, flat; mapped onto the slab) ----
function doorTex(metal,v,kind){const bt=typeof bldDoorTex==='function'?bldDoorTex(metal,v,kind):null;if(bt)return bt;const LW=16,LH=25,sc=K*3;return pre('dr'+(metal?'m':'w')+v,Math.round(LW*sc),Math.round(LH*sc),g=>{g.scale(sc,sc);const r=mulberry(6100+v*37+(metal?500:0));
  const blob=(x,y,rr,c0)=>{const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,c0);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2);};
  const drip=(x,y,len,c)=>{g.fillStyle=lgrad(g,x,y,x,y+len,[c,'rgba(0,0,0,0)']);g.fillRect(x-.2,y,.4+r()*.3,len);};
  if(!metal){
    const paint=['#4e6a5a','#7a3a2a','#3e5068','#8a7a4a'][v&3];
    const n=4,pw=LW/n,miss=r()<.55?Math.floor(r()*n):-1,mz0=4+r()*10,mz1=mz0+4+r()*8;
    g.fillStyle='#120e0b';g.fillRect(0,0,LW,LH);
    for(let i=0;i<n;i++){const x=i*pw+.15,w=pw-.3,tone=['#6e665a','#625a4e','#766c5e','#585246'][Math.floor(r()*4)];
      g.fillStyle=lgrad(g,x,0,x+w,0,[dk(tone,1.08),tone,dk(tone,.85)]);g.fillRect(x,0,w,LH);
      g.strokeStyle='rgba(40,32,24,0.45)';g.lineWidth=.18;for(let k=0;k<4;k++){const gx=x+.4+r()*(w-.8);g.beginPath();g.moveTo(gx,0);g.bezierCurveTo(gx+(r()-.5)*.8,LH*.3,gx+(r()-.5)*.8,LH*.7,gx+(r()-.5)*.6,LH);g.stroke();}
      if(r()<.6){const ky=3+r()*19;ell(g,x+w/2,ky,.5,.75,'#4a3e30');ell(g,x+w/2,ky,.25,.4,'#2a2218');}
      if(r()<.5){g.strokeStyle='#1a140e';g.lineWidth=.25;const sx=x+.6+r()*(w-1.2),sy=LH-r()*8;g.beginPath();g.moveTo(sx,LH);g.lineTo(sx+(r()-.5)*.6,sy);g.stroke();}
      // patches of the old paint still clinging on
      for(let k=0;k<2+Math.floor(r()*3);k++){const py=r()*LH,ph=1+r()*5;g.globalAlpha=.45+r()*.3;g.fillStyle=paint;g.beginPath();g.moveTo(x,py);g.lineTo(x+w,py+r()*.8);g.lineTo(x+w,py+ph);g.lineTo(x+r()*w*.5,py+ph+r());g.closePath();g.fill();g.globalAlpha=1;}
      if(i===miss){g.fillStyle='#0e0b09';g.beginPath();g.moveTo(x-.1,mz0);g.lineTo(x+w*.5,mz0-1);g.lineTo(x+w+.1,mz0+.4);g.lineTo(x+w+.1,mz1);g.lineTo(x+w*.4,mz1+1.2);g.lineTo(x-.1,mz1);g.closePath();g.fill();}}
    for(let i=1;i<n;i++){g.fillStyle='rgba(14,10,8,0.85)';g.fillRect(i*pw-.18,0,.36,LH);}
    // Z-brace: two rails and a diagonal, darker and split, held by rusty nails
    const rail=(y)=>{g.fillStyle='#5e5446';g.fillRect(0,y,LW,2);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(0,y+2,LW,.35);g.fillStyle='rgba(230,215,190,0.18)';g.fillRect(0,y,LW,.3);for(let k=0;k<n;k++){ell(g,k*pw+pw/2,y+1,.28,.28,'#5a2e16');drip(k*pw+pw/2,y+1.3,1+r()*2.5,'rgba(110,52,22,0.6)');}};
    rail(3);rail(LH-6);g.save();g.beginPath();g.rect(0,5,LW,LH-11);g.clip();g.strokeStyle='#564c40';g.lineWidth=2;g.beginPath();g.moveTo(1,LH-6);g.lineTo(LW-1,5);g.stroke();g.strokeStyle='rgba(0,0,0,0.35)';g.lineWidth=.3;g.beginPath();g.moveTo(1,LH-5);g.lineTo(LW-1,6);g.stroke();g.restore();
    // strap hinges, rusted, with streaks under them
    for(const y of[4,LH-5]){g.fillStyle='#3a2416';g.beginPath();g.moveTo(0,y-.6);g.lineTo(6,y-.2);g.lineTo(6.6,y);g.lineTo(6,y+.2);g.lineTo(0,y+.6);g.closePath();g.fill();blob(3,y,2.2,'rgba(150,76,30,0.6)');drip(1.6+r()*3,y+.6,3+r()*4,'rgba(120,56,22,0.55)');}
    ell(g,LW-2.6,LH*.52,.8,.8,'#3a2416');ell(g,LW-2.6,LH*.52,.4,.4,'#8a5a32');
    // rot creeping up from the foot, moss in the corner
    g.fillStyle=lgrad(g,0,LH-5,0,LH,['rgba(26,18,10,0)','rgba(26,18,10,0.75)']);g.fillRect(0,LH-5,LW,5);
    blob(r()<.5?1.5:LW-1.5,LH-1,3,'rgba(70,82,34,0.55)');}
  else{
    const paint=['#4a6a64','#5e5e50','#6a3a2c','#3e4a5a','#7a6a3a'][v%5];
    g.fillStyle=lgrad(g,0,0,LW,0,['#6a5a4c','#5a4a3e','#4a3c32']);g.fillRect(0,0,LW,LH);
    // paint layer: mostly gone near the bottom and edges, flaking in islands elsewhere
    for(let k=0;k<26;k++){const px=r()*LW,py=r()*LH*.85,w=1.5+r()*5,h=1+r()*4;if(py>LH*.7&&r()<.6)continue;g.globalAlpha=.7+r()*.3;g.fillStyle=dk(paint,.9+r()*.2);g.beginPath();g.moveTo(px,py);g.lineTo(px+w,py+(r()-.5));g.lineTo(px+w-r(),py+h);g.lineTo(px+r(),py+h+(r()-.5));g.closePath();g.fill();}
    g.globalAlpha=1;g.fillStyle='rgba(225,215,195,0.14)';g.fillRect(0,0,LW,LH*.45);
    // panel seams and rivet rows (z 4, 12, 21 -> y 21, 13, 4)
    for(const y of[4,13,21]){g.fillStyle='rgba(14,10,8,0.7)';g.fillRect(.6,y,LW-1.2,.35);g.fillStyle='rgba(230,220,200,0.18)';g.fillRect(.6,y+.35,LW-1.2,.25);
      for(let x=1.4;x<LW-1;x+=2.6){ell(g,x,y-.7,.3,.3,'#3a2416');ell(g,x-.08,y-.8,.12,.12,'rgba(230,200,160,0.4)');if(r()<.45)drip(x,y-.4,1.5+r()*5,'rgba(130,60,24,0.6)');}}
    g.fillStyle='rgba(14,10,8,0.6)';g.fillRect(LW/2-.15,0,.3,LH);
    // rust blooms, heavier low down
    for(let k=0;k<9;k++){const px=r()*LW,py=LH*(.25+.75*Math.sqrt(r())),rr=1+r()*3;blob(px,py,rr,'rgba(130,60,22,0.85)');g.fillStyle='rgba(170,96,46,0.7)';for(let j=0;j<rr*3;j++)g.fillRect(px+(r()-.5)*rr*1.4,py+(r()-.5)*rr*1.4,.3,.3);}
    // dents: a dark crescent under a light one
    for(let k=0;k<2+Math.floor(r()*3);k++){const px=1.5+r()*(LW-3),py=2+r()*(LH-6),rr=.7+r()*1.3;g.strokeStyle='rgba(235,225,205,0.25)';g.lineWidth=.3;g.beginPath();g.arc(px,py,rr,3.6,5.8);g.stroke();g.strokeStyle='rgba(10,8,6,0.45)';g.beginPath();g.arc(px,py,rr,.5,2.6);g.stroke();}
    // rust-through along the foot
    g.fillStyle=lgrad(g,0,LH-4,0,LH,['rgba(110,50,18,0)','rgba(110,50,18,0.85)']);g.fillRect(0,LH-4,LW,4);
    for(let k=0;k<2+Math.floor(r()*3);k++){const px=1+r()*(LW-2),py=LH-.5-r()*2,rr=.4+r()*.8;g.fillStyle='#0e0a08';g.beginPath();for(let j=0;j<7;j++){const a=j/7*6.283,q=rr*(.6+r()*.6);g.lineTo(px+Math.cos(a)*q,py+Math.sin(a)*q*.8);}g.closePath();g.fill();}
    // push plate / handle and a kick plate, both corroded
    g.fillStyle='#3a3028';g.fillRect(LW-4,LH*.46,2.6,1.2);g.fillStyle='#8a5a32';g.fillRect(LW-3.8,LH*.46+.2,2.2,.4);blob(LW-2.7,LH*.5,1.6,'rgba(150,76,30,0.5)');
    // the odd stencil or scrawl from survivors
    if(r()<.35){g.strokeStyle='rgba(220,210,190,0.55)';g.lineWidth=.35;g.beginPath();const x=3+r()*6,y=7+r()*4;g.moveTo(x,y);g.lineTo(x+3,y+3);g.moveTo(x+3,y);g.lineTo(x,y+3);g.stroke();}
    else if(r()<.3){g.strokeStyle='rgba(160,40,30,0.6)';g.lineWidth=.4;g.beginPath();const x=2+r()*4,y=8+r()*4;g.moveTo(x,y);g.bezierCurveTo(x+3,y-2,x+5,y+3,x+8,y);g.stroke();}}
  // grime: darker edges all round
  g.strokeStyle='rgba(14,10,8,0.5)';g.lineWidth=.6;g.strokeRect(.3,.3,LW-.6,LH-.6);});}
