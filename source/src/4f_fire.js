// ================= v10.66 FIRE PITS =================
// There is no free "start fire" any more. You craft a Fire Pit, it is put in your hands (PLACE), you set it down where you like, then light it with
// a match, flint or lens (tinder and fuel as before). A cold pit can be picked up again with X.
const PLACE={on:0,id:''};
Object.defineProperty(ICON,'firepit',{configurable:true,get(){if(this._fp)return this._fp;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,72);
  g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,18,50,16,0,0,7);g.fill();
  const r=mulberry(11);for(let i=0;i<11;i++){const a=i/11*6.283,x=Math.cos(a)*40,y=Math.sin(a)*15+8,w=15+r()*6,h=11+r()*4;g.fillStyle='#17110c';g.beginPath();g.ellipse(x,y,w+2,h+2,0,0,7);g.fill();g.fillStyle=['#8a867c','#9a968c','#78746a'][i%3];g.beginPath();g.ellipse(x,y-1,w,h,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,0.18)';g.beginPath();g.ellipse(x-3,y-4,w*.5,h*.4,0,0,7);g.fill();}
  g.fillStyle='#1c130c';g.beginPath();g.ellipse(0,8,32,10,0,0,7);g.fill();
  for(const[a,l]of[[-.5,28],[.6,26],[0.05,24]]){g.save();g.rotate(a);g.fillStyle='#17110c';g.fillRect(-l/2-2,-5,l+4,12);g.fillStyle='#6e4a2c';g.fillRect(-l/2,-4,l,9);g.fillStyle='#8a6240';g.fillRect(-l/2,-4,l,3);g.restore();}
  g.fillStyle='#e07b28';g.beginPath();g.moveTo(-14,4);g.quadraticCurveTo(-10,-28,0,-44);g.quadraticCurveTo(10,-28,14,4);g.closePath();g.fill();g.fillStyle='#ffb84a';g.beginPath();g.moveTo(-8,4);g.quadraticCurveTo(-5,-16,0,-28);g.quadraticCurveTo(5,-16,8,4);g.closePath();g.fill();
  return this._fp=c;}});
Object.defineProperty(ICON,'cart',{configurable:true,get(){if(this._ct)return this._ct;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,68);
  g.fillStyle='rgba(0,0,0,0.28)';g.beginPath();g.ellipse(0,26,46,12,0,0,7);g.fill();
  g.strokeStyle='#17110c';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(24,-6);g.lineTo(50,-16);g.stroke();g.strokeStyle='#7a5838';g.lineWidth=4;g.stroke();
  g.fillStyle='#17110c';g.fillRect(-38,-22,66,34);g.fillStyle='#8a6842';g.fillRect(-34,-18,58,26);g.fillStyle='#6a4e2e';g.fillRect(-34,-6,58,4);g.fillRect(-34,2,58,4);
  g.fillStyle='#5c624a';g.fillRect(-26,-26,40,12);
  g.fillStyle='#17110c';g.beginPath();g.arc(-10,16,18,0,7);g.fill();g.fillStyle='#6e685e';g.beginPath();g.arc(-10,16,13,0,7);g.fill();g.fillStyle='#1f1b18';g.beginPath();g.arc(-10,16,6,0,7);g.fill();
  return this._ct=c;}});
function placeOK(tx,ty){const tt=tileW(tx,ty);if(SOLIDT[tt]||tt===T.TOXIC||tt===T.SLUDGE||tt===T.SHALLOW||tt===T.DEEP)return false;if(objW(tx,ty))return false;
  for(const f of G.fires)if(Math.abs(f.x-(tx*16+8))<14&&Math.abs(f.y-(ty*16+12))<14)return false;
  for(const f of G.traps)if(Math.abs(f.x-(tx*16+8))<10&&Math.abs(f.y-(ty*16+12))<10)return false;
  if(enemies.some(e=>Math.floor(e.x/16)===tx&&Math.floor((e.y-2)/16)===ty))return false;return true;}
function fireTick(I){if(!G||state!=='play'||dead)return;
  // pick a cold, empty pit back up
  if(!PLACE.on&&I.alt&&typeof target!=='undefined'&&target&&target.trap){const t=target.trap;if(trapBusy(t)){note('Empty it first.','#d8453a');sfx('deny');}else if(!giveItem(t.k,1)){G.traps.splice(G.traps.indexOf(t),1);sfx('pick');note('Picked up the '+ITEMS[t.k].n+'.','#cbbd9c');}else note('Pack full.','#d8453a');}
  if(!PLACE.on&&I.alt&&typeof target!=='undefined'&&target&&target.fire&&target.fire.pit){const f=target.fire;if(!(f.burn>0)&&!(f.embers>0)&&!f.pots.some(Boolean)){const l=giveItem(f.k||'firepit',1);if(!l){G.fires.splice(G.fires.indexOf(f),1);sfx('pick');note('Picked up the fire pit.','#cbbd9c');}else note('Pack full.','#d8453a');}else{note('Let it burn out first.','#d8453a');sfx('deny');}}
  if(!PLACE.on)return;
  if(countIn(G.inv,PLACE.id)<1){PLACE.on=0;return;}
  if(I.pause||I.back||I.inv){PLACE.on=0;I.pause=false;I.back=false;I.inv=false;note('Put away.','#cbbd9c');return;}
  const[tx,ty]=buildTarget();
  if(I.interact||I.click){if(placeOK(tx,ty)){if(PLACE.id==='cart'){if(!placeCart(tx,ty)){PLACE.on=0;return;}takeFrom(G.inv,PLACE.id,1);}else{takeFrom(G.inv,PLACE.id,1);if(PLACE.id==='firepit'||PLACE.id==='brazier'){G.fires.push({x:tx*16+8,y:ty*16+12,burn:0,embers:0,pots:[null,null],life:DAY_LEN,pit:1,k:PLACE.id});note(ITEMS[PLACE.id].n+' set down. Use it to light it.','#e8c547');}else{G.traps.push({k:PLACE.id,x:tx*16+8,y:ty*16+12,t:G.wt,next:G.wt+HOUR*2,hp:3,got:0,w:0,m:0,done:0,end:0,cd:0});note(ITEMS[PLACE.id].n+' set.'+(PLACE.id==='snare'?' Check it in a few hours.':''),'#e8c547');}}PLACE.on=0;sfx('chop');burst(tx*16+8,ty*16+8,'#8a867c',8,40);}else{sfx('deny');note('Cannot set it down there.','#d8453a');}}
  I.interact=false;I.click=false;I.alt=false;I.inv=false;I.atkHeld=false;I.confirm=false;I.heal=false;}
function placeGhost(D,toS){if(!PLACE.on||!G||dead)return;const[gx,gy]=buildTarget(),ok=placeOK(gx,gy);
  D.push({y:gx*16+gy*16+400,f:()=>{const[cx,cy]=toS(gx*16+8,gy*16+12),[tx,ty]=toS(gx*16,gy*16);ctx.save();ctx.globalAlpha=.6;if(PLACE.id==='firepit')drawSprHD(fireRingHD(false),cx,cy,11);else if(PLACE.id==='brazier'){ctx.drawImage(ICON.brazier,cx-10,cy-17,20,20);}else{const ic=ICON[PLACE.id];if(ic)ctx.drawImage(ic,cx-9,cy-14,18,18);}ctx.globalAlpha=.9;ctx.strokeStyle=ok?'#9cff3c':'#ff5a4a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+16,ty+8);ctx.lineTo(tx,ty+16);ctx.lineTo(tx-16,ty+8);ctx.closePath();ctx.stroke();ctx.restore();}});}
function drawPlaceHUD(){if(!PLACE.on||!G)return;const t=(ITEMS[PLACE.id]?ITEMS[PLACE.id].n.toUpperCase():'')+'   '+TK('E','A')+' set down   '+TK('Esc','B')+' put away',w=tw(t)+14,x=Math.round((W-w)/2),y=H-34;plate(x,y,w,13);txt(t,x+7,y+4,'#e8c547');}
