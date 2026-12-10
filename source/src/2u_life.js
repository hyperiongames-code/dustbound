// ================= v10.27 LIVING WORLD: pools, birds, bats, moths, swinging signs, heat shimmer =================
// All ambient: nothing here is saved or interacts with the player.

// ---- animated toxic pools (called per ground tile from drawGround) ----
// (sx,sy) is the tile's top corner; the tile centre is (sx, sy+8)
function poolFx(id,h,sx,sy){const tm=performance.now()/1000,cx=sx+((h>>6)%12)-6,cy=sy+8+((h>>10)%5)-2,k=h&15;
  if(id===T.IRR){if(k===3||k===11){ctx.globalAlpha=.1+.09*Math.sin(tm*1.3+h);ctx.fillStyle='#9cff3c';ctx.fillRect(cx-1,cy,2,1);ctx.globalAlpha=1;}return;}
  const sl=id===T.SLUDGE;
  // spreading ripple rings
  if((k&3)===0){const ph=(tm*(sl?.3:.42)+((h>>5)&15)/16)%1,r=1+ph*(sl?5:7);ctx.globalAlpha=(1-ph)*.7;ctx.strokeStyle=sl?'#d0ff80':'#e0ffa8';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(cx,cy,r,r*.48,0,0,7);ctx.stroke();ctx.globalAlpha=1;}
  // glints on the surface
  if(k===1||k===9){const a=Math.max(0,Math.sin(tm*2.2+h));if(a>.4){ctx.globalAlpha=a*.7;ctx.fillStyle='#e4ffb0';ctx.fillRect(Math.round(cx),Math.round(cy),1,1);ctx.globalAlpha=1;}}
  // bubbles that swell and pop
  if(k===2||(sl&&(k===6||k===10))){const ph=(tm*.33+((h>>4)&15)/15)%1;if(ph<.75){const r=.4+ph*1.5;ctx.globalAlpha=.55;ctx.fillStyle='#a6e84a';ctx.beginPath();ctx.ellipse(cx,cy-r*.3,r,r*.7,0,0,7);ctx.fill();ctx.fillStyle='#e8ffc0';ctx.fillRect(Math.round(cx-r*.4),Math.round(cy-r*.9),1,1);ctx.globalAlpha=1;}
    else{const q=(ph-.75)*4;ctx.globalAlpha=(1-q)*.5;ctx.strokeStyle='#d8ffa0';ctx.lineWidth=.5;ctx.beginPath();ctx.ellipse(cx,cy,1+q*3,.5+q*1.4,0,0,7);ctx.stroke();ctx.globalAlpha=1;}}}

// ---- swinging / rattling signs ----
function signSway(LW,LH,seed,pivotTop){const T_=performance.now()/1000,loose=(seed&3)===0?1:.25,ph=(seed>>>4&255)*.1,w=WX.wind;
  const a=loose*(w*.05*Math.sin(T_*3.1+ph)*(.6+.4*Math.sin(T_*.7+ph*2))+w*.018+.004*Math.sin(T_*1.3+ph));
  if(Math.abs(a)<.0005)return;const py=pivotTop?0:LH;ctx.translate(LW/2,py);ctx.rotate(a);ctx.translate(-LW/2,-py);}

// ---- heat shimmer over hot ground ----
let HEAT=0,HSNAP=null,HSG=null;
function heatTarget(dark){if(!G||G.time===undefined||typeof P==='undefined')return 0;const b=biomeRaw(Math.floor(P.x/16),Math.floor(P.y/16));
  const hot=b===5||b===7?1:b===1?.45:b===0?.3:0;if(!hot)return 0;const h=hour(),sun=h<8.5||h>17.5?0:Math.sin(Math.PI*(h-8.5)/9);
  const wk=WX.kind==='clear'?1:WX.kind==='windy'?.7:WX.kind==='overcast'?.25:0;return hot*sun*wk;}
function drawHeat(dt,dark,demo){HEAT=clamp(HEAT+((demo?0:heatTarget(dark))-HEAT)*clamp(dt*.6,0,1),0,1);if(HEAT<.06)return;
  // rising, wobbling ribbons of warm light plus a faint glare: cheap (no pixel readback) but reads as shimmering air
  const tm=performance.now()/1000,n=Math.round(5+HEAT*5);ctx.save();ctx.globalAlpha=HEAT*.5;R(0,0,W,H,'rgba(255,230,170,0.05)');ctx.lineCap='round';
  for(let b=0;b<n;b++){const by=H-((b*61+tm*(7+b%3*3))%(H+40))+10,amp=1.2+(b%3)*.5,ph=b*1.9,x0=((b*137)%W);ctx.globalAlpha=HEAT*(.06+(b%3)*.02);ctx.strokeStyle='#fff0cc';ctx.lineWidth=2.2;ctx.beginPath();
    for(let x=-10;x<=70;x+=8){const px=x0+x*2.2,py=by+Math.sin(x*.18+tm*3.4+ph)*amp;if(x===-10)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();}
  ctx.restore();}

// ---- birds, bats and moths ----
const FSP={};
function fSpr(key,rows,col){if(FSP[key])return FSP[key];const c=mk(rows[0].length,rows.length,g=>{rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const ch=r[x];if(ch==='.')continue;g.fillStyle=ch==='='?'#c89a48':ch==='o'?'#3a3a42':col;g.fillRect(x,y,1,1);}});});return FSP[key]=c;}
const BF=[['#.....#','.#o.o#.','..###..','...##=.'],['.......','#######','..###..','...##=.'],['.......','..###..','.#####.','##.#.##'],['.......','#######','..###..','...##=.']];
let MGLOW=null;function mothGlow(){return MGLOW||(MGLOW=mk(24,24,g=>{const r=g.createRadialGradient(12,12,0,12,12,12);r.addColorStop(0,'rgba(170,255,80,.8)');r.addColorStop(.35,'rgba(130,230,60,.3)');r.addColorStop(1,'rgba(100,200,40,0)');g.fillStyle=r;g.fillRect(0,0,24,24);}));}
const FL=[],FLT={crow:6,bat:8};
function flapIdx(tm,ph,sp){return Math.floor((tm*sp+ph)%4);}
function drawFliers(dt,dark,demo){const tm=performance.now()/1000;if(typeof camX==='undefined')return;
  const day=dark<.25&&WX.kind!=='rad'&&WX.kind!=='dust'&&WX.kind!=='rain',night=dark>.5&&WX.kind!=='rad';
  if(!demo){
    FLT.crow-=dt;if(FLT.crow<=0){FLT.crow=rand(16,38);if(day){const dir=Math.random()<.5?1:-1,n=irand(1,3),y0=rand(10,H-30);for(let i=0;i<n;i++)FL.push({k:'crow',x:camX+(dir>0?-14-i*9:W+14+i*9),y:camY+y0+i*5+rand(-4,4),z:rand(40,70),vx:dir*rand(30,44),vy:rand(-5,5),ph:Math.random()*4,life:30});}}
    FLT.bat-=dt;if(FLT.bat<=0){FLT.bat=rand(9,22);if(night&&WX.kind!=='rain'){const n=irand(1,2),dir=Math.random()<.5?1:-1;for(let i=0;i<n;i++)FL.push({k:'bat',x:camX+(dir>0?-10:W+10),y:camY+rand(30,H-40),z:rand(30,60),vx:dir*rand(40,60),vy:0,ph:Math.random()*4,life:20,t:Math.random()*9});}}
    const b=biomeRaw(Math.floor(P.x/16),Math.floor(P.y/16));let mc=0;for(const f of FL)if(f.k==='moth')mc++;
    if((b===4||b===6)&&dark>.3&&mc<10&&Math.random()<dt*1.2)FL.push({k:'moth',x:camX+rand(0,W),y:camY+rand(20,H),z:rand(4,18),vx:0,vy:0,ph:Math.random()*9,life:rand(14,26),t:Math.random()*9,a:0});}
  // update
  for(let i=FL.length-1;i>=0;i--){const f=FL[i];f.life-=dt;
    if(f.k==='moth'){f.t+=dt;f.x+=Math.sin(f.t*1.7+f.ph)*14*dt+Math.sin(f.t*.5)*5*dt;f.y+=Math.cos(f.t*1.3+f.ph)*8*dt;f.z+=Math.sin(f.t*2.1)*3*dt;f.a=Math.min(1,f.a+dt*.8,f.life*.5);}
    else if(f.k==='bat'){f.t+=dt;f.vy=Math.sin(f.t*3+f.ph)*34;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=Math.sin(f.t*5)*10*dt;}
    else{f.x+=f.vx*dt;f.y+=f.vy*dt+Math.sin(tm*2+f.ph)*.15;}
    if(f.life<=0||f.x<camX-60||f.x>camX+W+60||f.y<camY-80||f.y>camY+H+80){FL.splice(i,1);}}
  const sh=(sx,sy,w,a)=>{ctx.globalAlpha=a;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(sx,sy,w,w*.4,0,0,7);ctx.fill();ctx.globalAlpha=1;};
  const bird=(spr,sx,sy,sc,ang)=>{const w=(spr.lw||spr.width)*sc,h=(spr.lh||spr.height)*sc;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.translate(sx,sy);ctx.rotate(ang);ctx.drawImage(spr,-w/2,-h/2,w,h);ctx.restore();};
  const sa=day?.18:.1;
  for(const f of FL){if(f.k==='moth')continue;const sx=f.x-camX,sy=f.y-camY-f.z;
    const isBat=f.k==='bat',nfr=BIRD_NFR;
    // crows alternate smooth wingbeats with brief natural glides
    let fi;
    if(isBat)fi=Math.floor((tm*22+f.ph*4)%nfr);
    else{const cyc=(tm*1.45+f.ph)%3.2;fi=cyc<2.1?Math.floor((cyc*2.2*nfr)%nfr):3;}
    const ang=Math.atan2(f.vy||0,f.vx||1);
    const spr=birdHD(isBat?'bat':'crow',fi);
    if(!isBat)sh(sx,f.y-camY+2,3.4,sa);
    bird(spr,sx,sy,isBat?.92:.90,ang);}
  // high-altitude wasteland hawks/ravens soaring smoothly in wide thermals (replaces choppy brown birds!)
  if(day&&!demo){const CELL=420,c0x=Math.floor(camX/CELL),c0y=Math.floor(camY/CELL);
    for(let cx=c0x-1;cx<=c0x+2;cx++)for(let cy=c0y-1;cy<=c0y+2;cy++){if(hash(cx,cy,SEED+950)>.26)continue;
      const ox=(cx+.2+hash(cx,cy,SEED+951)*.6)*CELL,oy=(cy+.2+hash(cx,cy,SEED+952)*.6)*CELL,dir=hash(cx,cy,SEED+953)<.5?1:-1,n=1+(hash(cx,cy,SEED+954)>.65?1:0);
      for(let i=0;i<n;i++){const sp=.24*dir,a=tm*sp+hash(cx,cy,SEED+955+i)*6.283,r=48+i*18;
        const vx=ox+Math.cos(a)*r,vy=oy+Math.sin(a)*r*.52,z=68+i*9+Math.sin(tm*.65+i)*3.5,sx=vx-camX,sy=vy-camY-z;
        if(sx<-26||sx>W+26||sy<-26||sy>H+26)continue;
        // exact tangent heading along the elliptical thermal arc so the bird banks smoothly instead of flipping!
        const tvx=-Math.sin(a)*r*sp,tvy=Math.cos(a)*r*.52*sp,ang=Math.atan2(tvy,tvx);
        sh(sx,vy-camY+2,4.4,.14);
        // long graceful soaring glide with an occasional smooth 16-frame wingbeat
        const cyc=(tm*.42+i*.41)%4.0,fi=cyc<1.0?Math.floor(cyc*BIRD_NFR)%BIRD_NFR:3;
        bird(birdHD('hawk',fi),sx,sy,.88,ang);}}}
  // glowing moths (additive)
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const f of FL){if(f.k!=='moth')continue;const sx=Math.round(f.x-camX),sy=Math.round(f.y-camY-f.z),fl=.55+.45*Math.sin(tm*14+f.ph*3),a=f.a*fl;
    ctx.globalAlpha=a*.55;ctx.drawImage(mothGlow(),sx-6,sy-6,12,12);ctx.globalAlpha=a*.9;ctx.fillStyle='#e8ffb0';const wf=Math.sin(tm*30+f.ph)>0;ctx.fillRect(sx-(wf?2:1),sy,wf?2:1,1);ctx.fillRect(sx+1,sy,wf?2:1,1);ctx.fillRect(sx,sy,1,1);}
  ctx.restore();ctx.globalAlpha=1;}

// ---- v10.91 high-detail animated birds: 16-frame articulated wingbeats, sleek charcoal/slate plumage ----
// Facing +X (right) on canvas; drawn rotated smoothly along flight heading vector (vx, vy) at 1.5x supersampling.
const BIRD_NFR=16;
const BIRDK={
  crow:{lw:20,lh:20,body:['#343844','#1c1e26','#0d0e14'],wing:['#2c303b','#171922','#0a0b10'],sec:'#484f60',sheen:'rgba(140,165,215,0.30)',span:8.2,chord:4.6,fing:5,head:'#161820',beak:'#5a544a',tail:1},
  hawk:{lw:28,lh:28,body:['#464a52','#282b32','#121418'],wing:['#3a3e46','#20232a','#0e1014'],sec:'#9ea4a8',sheen:'rgba(205,212,218,0.28)',span:12.2,chord:5.8,fing:6,head:'#2e323a',beak:'#d2be84',tail:1},
  bat: {lw:17,lh:16,body:['#483c44','#2c2228','#140e12'],wing:['rgba(68,54,64,0.94)','rgba(42,32,40,0.94)','#120c10'],span:7.0,chord:3.6,bat:1,head:'#2c2228'}
};
function birdHD(k,fr){const B=BIRDK[k]||BIRDK.crow;return hdSprite('bird2_'+k+fr,B.lw,B.lh,g=>{
    const cx=B.lw/2,cy=B.lh/2,ph=(fr/BIRD_NFR)*6.2832;
    // biomechanical flap curve: power downstroke (spread wide), articulated tucked upstroke recovery
    const stroke=Math.sin(ph),up=Math.max(0,stroke),dn=Math.max(0,-stroke);
    const armF=1-up*.46-dn*.18;                 // inner wing foreshortening
    const tipF=1-up*.66-dn*.22;                 // outer primaries fold back on upstroke
    const sweepBack=up*2.6-dn*.75;              // wingtips sweep aft during upstroke, forward on power stroke
    const sp=B.span*tipF,wristY=B.span*.48*armF;
    const bodyBob=-stroke*.45;

    const wing=(side)=>{
      const y0=cy+side*.85+bodyBob*.25;
      const wx=cx+1.2-sweepBack*.45,wy=cy+side*(wristY+.9);
      const tx=cx-1.2-sweepBack,ty=cy+side*(sp+1.0);
      const bx=cx-B.chord*.85;

      g.beginPath();
      g.moveTo(cx+1.4,y0);
      g.quadraticCurveTo(wx+.8,wy-side*.3,tx+1.0,ty-side*.35);
      if(B.bat){
        for(let i=1;i<=4;i++){const f=i/4,fx=tx-f*B.chord*.92,fy=ty-side*f*sp*.58;g.quadraticCurveTo((fx+tx)/2+.7,(fy+ty)/2-side*.55*f,fx,fy);}
        g.lineTo(bx+.6,y0);
      } else {
        // articulated fanned primary wingtip slots!
        const n=B.fing;
        for(let i=0;i<n;i++){const f=i/(n-1),fx=tx-f*2.2-.15,fy=ty-side*f*2.1;g.lineTo(fx-1.15,fy+side*.18);g.lineTo(fx-.25,fy-side*.52);}
        // smooth cambered trailing secondary feathers
        for(let i=1;i<=4;i++){const f=i/4,ex=tx-2.3-(B.chord-.5)*f,ey=ty-side*(2.1+(sp-2.1)*f);g.lineTo(ex,ey+side*.28);g.lineTo(ex+.35,ey-side*.12);}
        g.lineTo(bx,y0);
      }
      g.closePath();
      g.lineWidth=.85;g.strokeStyle='#17110c';g.stroke();
      const gr=g.createLinearGradient(cx,y0,tx,ty);gr.addColorStop(0,B.wing[0]);gr.addColorStop(.55,B.wing[1]);gr.addColorStop(1,B.wing[2]);
      g.fillStyle=gr;g.fill();
      g.save();g.clip();
      if(B.bat){
        g.strokeStyle='rgba(20,12,16,0.88)';g.lineWidth=.38;
        for(let i=0;i<4;i++){const f=(i+.4)/4;g.beginPath();g.moveTo(wx,wy);g.lineTo(tx-f*B.chord*.92,ty-side*f*sp*.58);g.stroke();}
        g.fillStyle='rgba(155,115,125,0.22)';g.fillRect(cx-B.chord,y0+(side>0?0:-sp),B.chord+1.2,sp);
      } else {
        // pale silver-grey flight-feather band on hawks & covert sheen on crows
        if(B.sec){g.fillStyle=B.sec;g.globalAlpha=k==='hawk'?.42:.22;g.beginPath();g.ellipse(cx-B.chord*.45-sweepBack*.25,y0+side*sp*.52,B.chord*.32,sp*.34,side*.2,0,7);g.fill();g.globalAlpha=1;}
        // individual feather shaft ink lines
        g.strokeStyle='rgba(12,10,14,0.52)';g.lineWidth=.26;
        for(let i=0;i<10;i++){const f=i/9,x=cx-.2-f*B.chord*.92,y=y0+side*(sp*(.16+.55*f));g.beginPath();g.moveTo(x+.7,y0+side*.5);g.lineTo(x-.7-sweepBack*.2,y+side*sp*.3);g.stroke();}
        // leading-edge sunlit wing sheen
        g.fillStyle=B.sheen;g.beginPath();g.ellipse(wx-.2,y0+side*wristY*.55,1.4,wristY*.45,0,0,7);g.fill();
      }
      g.restore();
    };

    wing(-1);
    if(B.tail&&!B.bat){
      const tl=k==='hawk'?6.8:5.4,tw_=k==='hawk'?2.5:1.85;
      g.beginPath();g.moveTo(cx-2.6,cy-.8);g.lineTo(cx-tl,cy-tw_);g.lineTo(cx-tl-.7,cy);g.lineTo(cx-tl,cy+tw_);g.lineTo(cx-2.6,cy+.8);g.closePath();
      g.fillStyle=B.wing[1];g.fill();g.strokeStyle='#17110c';g.lineWidth=.65;g.stroke();
      // crisp pale terminal tail band on hawks + individual tail feather lines
      if(k==='hawk'){g.strokeStyle='rgba(205,210,214,0.45)';g.lineWidth=.55;g.beginPath();g.moveTo(cx-tl+.7,cy-tw_*.8);g.lineTo(cx-tl+.3,cy+tw_*.8);g.stroke();}
      g.strokeStyle='rgba(10,10,14,0.55)';g.lineWidth=.24;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(cx-2.9,cy+i*.35);g.lineTo(cx-tl,cy+i*tw_*.65);g.stroke();}
    }
    const bl=k==='hawk'?4.5:k==='bat'?2.4:3.6,bw=k==='hawk'?1.85:k==='bat'?1.35:1.4;
    ell(g,cx-.3,cy,bl,bw,lgrad(g,cx,cy-bw,cx,cy+bw,B.body),'#17110c',.65);
    if(k==='hawk'){
      ell(g,cx+4.2,cy,1.45,1.15,B.head,'#17110c',.5);
      poly(g,[[cx+5.3,cy-.45],[cx+7.2,cy+.08],[cx+5.3,cy+.48]],B.beak,'#17110c',.35);
      g.fillStyle='rgba(215,220,224,0.45)';g.fillRect(cx+3.6,cy-.7,1.0,.35);
    } else if(k==='bat'){
      ell(g,cx+2.0,cy,1.15,1.0,B.head,'#17110c',.45);
      poly(g,[[cx+1.6,cy-.8],[cx+2.3,cy-2.1],[cx+2.5,cy-.7]],B.head,'#17110c',.32);
      poly(g,[[cx+1.6,cy+.8],[cx+2.3,cy+2.1],[cx+2.5,cy+.7]],B.head,'#17110c',.32);
      g.fillStyle='#ff6a4a';g.fillRect(cx+2.4,cy-.42,.35,.28);g.fillRect(cx+2.4,cy+.18,.35,.28);
    } else {
      ell(g,cx+3.4,cy,1.35,1.1,B.head,'#17110c',.48);
      poly(g,[[cx+4.4,cy-.4],[cx+6.4,cy+.04],[cx+4.4,cy+.42]],B.beak,'#17110c',.32);
      g.fillStyle='rgba(155,175,225,0.42)';g.fillRect(cx+2.8,cy-.75,1.0,.32);
      g.fillStyle='#d8c070';g.fillRect(cx+3.9,cy-.52,.3,.3);
    }
    wing(1);
  },false,1.5);}
