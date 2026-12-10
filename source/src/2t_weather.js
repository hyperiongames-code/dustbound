// ================= v10.26 WEATHER & WIND =================
// Daytime weather is deterministic from the day and the 4-hour block (nothing extra to save), so sleeping or
// reloading always agrees. Radstorms (night) keep their own rules and just push the wind up.
// WX holds the smoothed state the renderer and audio read: wind (0..1.6), rain, dust, cloud (0..1).
const WX_NAME={clear:'Clear',overcast:'Overcast',windy:'Windy',rain:'Rain',dust:'Dust storm'};
const WX_SET={clear:{wind:.35,rain:0,dust:0,cloud:.1},overcast:{wind:.5,rain:0,dust:0,cloud:.7},windy:{wind:1,rain:0,dust:.25,cloud:.3},
  rain:{wind:.7,rain:1,dust:0,cloud:.9},dust:{wind:1.45,rain:0,dust:1,cloud:.5},rad:{wind:1.6,rain:0,dust:0,cloud:.6}};
const WX={wind:.35,rain:0,dust:0,cloud:.1,kind:'clear',snap:1};
function wxKind(){if(!G||G.time===undefined)return'clear';if(typeof DEBUG!=='undefined'&&DEBUG.wx)return DEBUG.wx;if(typeof stormNow==='function'&&stormNow())return'rad';
  const b=Math.floor(hour()/4),r=hash(G.day,b,SEED+900);return r<.46?'clear':r<.66?'overcast':r<.8?'windy':r<.92?'rain':'dust';}
function wxUpdate(dt){const k=wxKind(),t=WX_SET[k];WX.kind=k;const f=WX.snap?1:clamp(dt*.18,0,1);WX.snap=0;
  for(const n of['wind','rain','dust','cloud'])WX[n]+=(t[n]-WX[n])*f;}
function wxRaining(){return WX.rain>.5;}
// lean of a plant at world position (x,y): -0.3..1.6 times its own amplitude; a travelling gust plus flutter
// v10.86: lean grows faster than the wind itself, gusts roll through quicker and harder, and leaves flutter in
// strong wind, so a windy day or a dust storm visibly whips the plants and trees; calm days barely stir them
function windAt(x,y,v){const T=performance.now()/1000,w=WX.wind,st=Math.max(0,w-.35)/.65;
  const g=Math.sin(T*(1.15+st*.9)-(x+y)*.012)*(.55+st*.35)+Math.sin(T*(2.6+st*2.2)-x*.02+(v&255)*.1)*.3*(.5+w*.5)+(st>0?Math.sin(T*(8+(v&7))+x*.3)*.16*st:0);
  return w*(.6+st*1.1)*(.75+g);}
const SWAY={grass:1.9,bush:1.5,yucca:1.7,weeds:1.8,deadcrop:1.5,deadtree:.9,sticks:0};
// v10.30 interactive vegetation: plants bend away from you (and creatures) as you pass, and stay trampled for a moment
let ACTF=0;const ACT={f:-1,l:[]};
function actors(){if(ACT.f===ACTF)return ACT.l;ACT.f=ACTF;const l=ACT.l;l.length=0;if(typeof P!=='undefined'&&P&&state==='play'&&!dead)l.push([P.x,P.y,(P.spd||0)>6]);for(const e of enemies)if(!e.dead)l.push([e.x,e.y,true]);return l;}
const PLANT_LEAF={grass:'#9a9650',bush:'#6f7e3e',yucca:'#7a8a4a',weeds:'#8a7a48',deadcrop:'#8a7448'};
function plantPush(o){const T_=performance.now()/1000,cx=o.x*16+8,cy=o.y*16+8;let lean=0,t=0,dir=0;
  for(const[ax,ay,mv]of actors()){const dx=cx-ax,dy=cy-ay;if(dx>15||dx<-15||dy>15||dy<-15)continue;const d=Math.hypot(dx,dy);if(d>14)continue;const s=1-d/14,sd=(dx-dy)>=0?1:-1;lean+=sd*s*3.4;if(mv&&d<10&&s>t){t=s;dir=sd;}}
  let v=o.pv?o.pv*Math.exp(-(T_-o.pt)/1.5):0;
  if(t>v){if(v<.25&&t>.5&&parts.length<260&&Math.random()<.7)for(let q=0;q<2;q++)parts.push({x:cx+rand(-4,4),y:cy+rand(-4,4),z:5,vx:rand(-14,14),vy:rand(-14,14),vz:rand(16,32),life:rand(.35,.7),col:PLANT_LEAF[o.t]||'#8a8a4a',g:90});v=t;o.pd=dir;}
  o.pv=v;o.pt=T_;return[lean+v*(o.pd||0)*1.6,1-.38*v];}
function drawSway(s,x,y,am,o){if(SHMODE){ctx.drawImage(s,x,y,s.lw,s.lh);return;}
  let ex=0,sq=1;if(o.t!=='deadtree'){const r=plantPush(o);ex=r[0];sq=r[1];}
  const k=clamp((windAt(o.x,o.y,o.v)*am+ex)/s.lh,-.75,.75);
  if(Math.abs(k)<.004&&sq>.995){ctx.drawImage(s,x,y,s.lw,s.lh);return;}
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.translate(x,y+s.lh);ctx.transform(1,0,-k,sq,0,0);ctx.drawImage(s,0,-s.lh,s.lw,s.lh);ctx.restore();}

// ---- screen effects ----
const WXP=[];for(let i=0;i<360;i++)WXP.push({x:Math.random(),y:Math.random(),s:rand(120,260),l:rand(2,6),i:0});
const WXP_FG=[];for(let i=0;i<30;i++)WXP_FG.push({x:Math.random(),y:Math.random(),s:rand(190,340),r:rand(1.2,2.6),p:Math.random()*6.28});
let WXP_LCX=null,WXP_LCY=null;
const CLOUDS=[];for(let i=0;i<7;i++)CLOUDS.push({x:Math.random()*900,y:Math.random()*520,s:rand(.7,1.5),a:rand(.6,1)});
let CLOUDSPR=null,WEEDSPR=null;
function cloudSpr(){if(CLOUDSPR)return CLOUDSPR;const c=document.createElement('canvas');c.width=180;c.height=80;const g=c.getContext('2d');g.translate(90,40);g.scale(1,.44);
  const gr=g.createRadialGradient(0,0,4,0,0,88);gr.addColorStop(0,'rgba(8,10,16,.55)');gr.addColorStop(.6,'rgba(8,10,16,.3)');gr.addColorStop(1,'rgba(8,10,16,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,88,0,7);g.fill();return CLOUDSPR=c;}
function weedSpr(){if(WEEDSPR)return WEEDSPR;const c=document.createElement('canvas');c.width=c.height=11;const g=c.getContext('2d');g.translate(5.5,5.5);
  const r=mulberry(77);g.strokeStyle='#7a5a32';g.lineWidth=.7;for(let i=0;i<9;i++){g.beginPath();g.ellipse(0,0,2+r()*3,1.5+r()*3.4,r()*3.14,0,7);g.stroke();}
  g.strokeStyle='#a07a48';for(let i=0;i<4;i++){g.beginPath();g.ellipse(0,0,1.5+r()*2,1+r()*3,r()*3.14,0,7);g.stroke();}return WEEDSPR=c;}
const TUMBLE=[];
function drawWeather(dt,demo,dark){
  wxUpdate(dt);const T=performance.now()/1000;const cnt=Math.min(WXP.length,Math.round(W*H/900));if(WXP.w!==W||WXP.h!==H){WXP.w=W;WXP.h=H;for(const r of WXP){r.x=Math.random()*W;r.y=Math.random()*H;}}
  const px=demo?0:(P.x-P.y),py=demo?0:((P.x+P.y)/2);
  // drifting cloud shadows over the ground by day
  if(dark<.4&&WX.kind!=='rad'){const cs=cloudSpr(),sp=6+WX.wind*10,vis=WX.kind==='clear'?.16:WX.kind==='overcast'?.5:WX.kind==='rain'?.55:.3;
    const A=(1-dark/.4)*vis*(WX.kind==='clear'?1:1);ctx.save();
    for(const c of CLOUDS){const ox=((c.x+T*sp*c.a-px)%(W+360)+W+360)%(W+360)-180,oy=((c.y+T*sp*.3*c.a-py)%(H+200)+H+200)%(H+200)-100;
      ctx.globalAlpha=Math.min(1,A*c.a*(WX.kind==='overcast'||WX.kind==='rain'?1.6:1));ctx.drawImage(cs,ox-90*c.s,oy-40*c.s,180*c.s*1.6,80*c.s*1.6);}ctx.restore();}
  // overcast / rain grey wash
  if(WX.cloud>.2&&WX.kind!=='rad'&&dark<.5){ctx.globalAlpha=Math.min(1,WX.cloud*.2*(1-dark));R(0,0,W,H,'#1c2430');ctx.globalAlpha=1;}
  // wind-blown rain (the radstorm keeps its own green rain in renderScene)
  if(WX.rain>.03&&WX.kind!=='rad'){const n=Math.floor(cnt*WX.rain),ra=((!demo&&indoors)?.12:.5)*Math.min(1,WX.rain);const slant=.2+WX.wind*.25;
    for(let i=0;i<n;i++){const r=WXP[i];r.y+=r.s*dt*1.3;r.x-=r.s*slant*dt;if(r.y>H){r.y=-5;r.x=Math.random()*(W+80);}if(r.x<-4)r.x+=W+8;
      R(Math.round(r.x),Math.round(r.y),1,5,`rgba(165,190,220,${ra})`);if(r.y>H-3&&Math.random()<.3)R(Math.round(r.x),Math.round(r.y),2,1,`rgba(170,190,215,${ra*.6})`);}}
  // dust storm: tan haze, blown streaks
  if(WX.dust>.03){ctx.globalAlpha=Math.min(1,WX.dust*.3);R(0,0,W,H,'#c08a4a');ctx.globalAlpha=1;
    const n=Math.floor(cnt*Math.min(1,WX.dust*1.1));for(let i=0;i<n;i++){const r=WXP[i];r.x+=r.s*dt*(.5+WX.wind*1.4);r.y+=Math.sin(T*2+i)*.2;if(r.x>W+8){r.x=-8;r.y=Math.random()*H;}
      R(Math.round(r.x),Math.round(r.y),Math.round(r.l+WX.wind*3),1,`rgba(230,190,125,${.35+.25*WX.dust})`);}}
  // gentle wind specks on breezy days
  else if(WX.wind>.8&&WX.kind!=='rad'){for(let i=0;i<Math.round(cnt/6);i++){const r=WXP[i];r.x+=r.s*dt*WX.wind;if(r.x>W+4){r.x=-4;r.y=Math.random()*H;}R(Math.round(r.x),Math.round(r.y),2,1,'rgba(220,196,150,0.3)');}}
  // tumbleweeds roll across on windy days
  if(!demo||true){if(WX.wind>.85&&dark<.6&&TUMBLE.length<2&&Math.random()<dt*.12)TUMBLE.push({x:-12,y:rand(H*.35,H-20),vx:rand(40,70)*WX.wind,p:Math.random()*6,r:0});
    const ws=weedSpr();for(let i=TUMBLE.length-1;i>=0;i--){const t=TUMBLE[i];t.x+=t.vx*dt;t.r+=t.vx*dt*.22;t.p+=dt*5;const by=Math.abs(Math.sin(t.p))*5;
      if(t.x>W+14||WX.wind<.5){TUMBLE.splice(i,1);continue;}
      R(Math.round(t.x)-3,Math.round(t.y)+4,7,1,'rgba(0,0,0,0.25)');ctx.save();ctx.translate(Math.round(t.x),Math.round(t.y-by));ctx.rotate(t.r);ctx.drawImage(ws,-5.5,-5.5);ctx.restore();}}
  // foreground camera-plane parallax layer (moves faster than world camera for 3D depth)
  if(WXP_FG.w!==W||WXP_FG.h!==H){WXP_FG.w=W;WXP_FG.h=H;for(const f of WXP_FG){f.x=Math.random()*W;f.y=Math.random()*H;}}
  const dcx=(WXP_LCX===null||typeof camX==='undefined')?0:clamp(camX-WXP_LCX,-40,40);
  const dcy=(WXP_LCY===null||typeof camY==='undefined')?0:clamp(camY-WXP_LCY,-40,40);
  if(typeof camX!=='undefined'){WXP_LCX=camX;WXP_LCY=camY;}
  const fgRain=WX.rain>.1&&WX.kind!=='rad',fgDust=WX.dust>.08,fgRad=WX.kind==='rad';
  const fgN=fgRain?26:fgDust?30:fgRad?20:14;
  ctx.save();
  for(let i=0;i<fgN;i++){const f=WXP_FG[i];
    if(fgRain){const sl=.24+WX.wind*.28;f.y+=f.s*dt*1.55-dcy*1.35;f.x-=f.s*sl*dt+dcx*1.35;
      if(f.y>H+12){f.y=-12;f.x=Math.random()*(W+80);}if(f.x<-12)f.x+=W+24;if(f.x>W+12)f.x-=W+24;
      const ra=((!demo&&indoors)?.05:.22)*Math.min(1,WX.rain);
      ctx.strokeStyle=`rgba(180,205,232,${ra.toFixed(3)})`;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x-sl*10,f.y+10);ctx.stroke();}
    else if(fgDust){f.x+=f.s*dt*(.65+WX.wind*1.5)-dcx*1.35;f.y+=Math.sin(T*1.6+f.p)*10*dt-dcy*1.35;
      if(f.x>W+18){f.x=-18;f.y=Math.random()*H;}if(f.x<-18)f.x=W+18;if(f.y<-12)f.y=H+12;if(f.y>H+12)f.y=-12;
      ctx.fillStyle=`rgba(232,196,136,${(.14+.14*WX.dust).toFixed(3)})`;ctx.fillRect(f.x,f.y,6+f.r*4,1.3);}
    else if(fgRad){f.x+=f.s*dt*.5-dcx*1.3;f.y+=Math.sin(T*1.8+f.p)*16*dt-dcy*1.3;
      if(f.x>W+10){f.x=-10;f.y=Math.random()*H;}if(f.x<-10)f.x=W+10;if(f.y<-10)f.y=H+10;if(f.y>H+10)f.y=-10;
      ctx.fillStyle='rgba(170,248,118,0.22)';ctx.beginPath();ctx.arc(f.x,f.y,f.r*.9,0,7);ctx.fill();}
    else{f.x+=(12+WX.wind*26)*dt-dcx*1.35;f.y+=Math.sin(T*.9+f.p)*6*dt-dcy*1.35;
      if(f.x>W+10){f.x=-10;f.y=Math.random()*H;}if(f.x<-10)f.x=W+10;if(f.y<-10)f.y=H+10;if(f.y>H+10)f.y=-10;
      const a=(dark>.5?.08:.16)*(.6+.4*Math.sin(T*1.2+f.p));
      ctx.fillStyle=`rgba(235,212,170,${a.toFixed(3)})`;ctx.beginPath();ctx.arc(f.x,f.y,f.r*.75,0,7);ctx.fill();}}
  ctx.restore();
}
