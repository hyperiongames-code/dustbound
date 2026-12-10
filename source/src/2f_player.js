// ================= PLAYER (v8.7) =================
// Full-resolution survivor: 8-frame walk, 8-frame run with lean, 2-frame idle breathing. Faces down-right (front) or up-right (back); mirrored for left.
const PL_SK=['#f2cba4','#d8a87e','#ac7c58'],PL_HAIR=['#5a4034','#3a2a22','#22180f','#7a5e4c'],PL_PANTS=['#b4a494','#8c7c6e','#605448'],PL_BOOT=['#7a5236','#4e3422'],PL_JACK=['#d6a23c','#eec668','#a8741e'],PL_VEST=['#4e3a2c','#352619'];
function plLimb(g,pts,w,cols){g.lineCap='round';g.lineJoin='round';g.strokeStyle=cOL;g.lineWidth=w+1.1;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))g.lineTo(p[0],p[1]);g.stroke();
  const gr=g.createLinearGradient(pts[0][0]-w,pts[0][1],pts[0][0]+w,pts[0][1]);gr.addColorStop(0,cols[0]);gr.addColorStop(1,cols[1]);g.strokeStyle=gr;g.lineWidth=w;g.stroke();}
// swing pose: angle of the tool from the shoulder per frame (raise, raise, top, top, strike, follow-through)
const SWING_A=[-.6,-1.6,-2.35,-2.45,.8,.45],SWING_LEAN=[0,-.4,-.7,-.7,1.4,1];
function drawTool(g,hx,hy,a,kind){const ux=Math.cos(a),uy=Math.sin(a),nx=-uy,ny=ux,ex=hx+ux*9,ey=hy+uy*9;
  plLimb(g,[[hx-ux*3,hy-uy*3],[ex,ey]],1.3,['#a8784a','#6e4c2a']);
  if(kind==='axe'){poly(g,[[ex-ux*1.2,ey-uy*1.2],[ex+nx*3.6-ux*2,ey+ny*3.6-uy*2],[ex+nx*4+ux*1.6,ey+ny*4+uy*1.6],[ex+ux*1.2,ey+uy*1.2],[ex-nx*1,ey-ny*1]],lgrad(g,ex-3,ey-3,ex+3,ey+3,['#d8dcdf','#8e9296','#55595d']),cOL,.6);
    g.strokeStyle='#f4f0e6';g.lineWidth=.45;g.beginPath();g.moveTo(ex+nx*3.6-ux*1.8,ey+ny*3.6-uy*1.8);g.lineTo(ex+nx*3.9+ux*1.4,ey+ny*3.9+uy*1.4);g.stroke();}
  else{g.lineCap='round';g.strokeStyle=cOL;g.lineWidth=2.6;g.beginPath();g.moveTo(ex+nx*4.4-ux*1.4,ey+ny*4.4-uy*1.4);g.quadraticCurveTo(ex+ux*1.2,ey+uy*1.2,ex-nx*4.4-ux*1.4,ey-ny*4.4-uy*1.4);g.stroke();
    g.strokeStyle='#8e9296';g.lineWidth=1.5;g.stroke();g.strokeStyle='rgba(255,255,255,0.4)';g.lineWidth=.4;g.beginPath();g.moveTo(ex+nx*3.6-ux*.6,ey+ny*3.6-uy*.6);g.quadraticCurveTo(ex+ux*1.4,ey+uy*1.4,ex-nx*2,ey-ny*2);g.stroke();}}
function playerBody(g,front,mode,ph,o){const TAU=6.283,run=mode===2,walk=mode===1,swg=mode===3,sf=swg?Math.min(5,Math.round(ph*6)):0;
  const amp=run?1:walk?.75:0,stride=run?4.4:3.2,lift=run?2.4:1.3;
  const bob=swg?(sf===4?.5:0):mode===0?(ph<.5?0:-.25):-(run?1.1:.6)*Math.abs(Math.sin(TAU*ph));
  const lean=swg?SWING_LEAN[sf]:run?1.3:walk?.35:0,fwd=front?1:1,fy=front?.32:-.32;
  const jk=PL_JACK[0],jl=PL_JACK[1],jd=PL_JACK[2],pk=o.pack>=2?'#7a5a36':'#6b5a3a';
  ell(g,12,31.2,6.6,1.8,'rgba(0,0,0,0.35)');
  const hipX=11.6,hipY=19.4+bob;
  const legPos=i=>{const p=ph+i*.5,s=Math.sin(TAU*p),c=Math.cos(TAU*p),f=swg?(i?2.4:-2.2):s*amp*stride,l=swg?0:Math.max(0,c)*lift*amp;
    const hx=hipX+(i?1.6:-1.4),foot=[hx+f*.85*fwd,30.6+f*fy-l],knee=[(hx+foot[0])/2+(front?.9:.5)*(1+l*.6)+lean*.3,(hipY+foot[1])/2-.4-l*.3];return{hx,foot,knee,f};};
  const drawLeg=(i,near)=>{const L=legPos(i);plLimb(g,[[L.hx,hipY],L.knee,L.foot],near?2.6:2.4,near?[PL_PANTS[0],PL_PANTS[1]]:[PL_PANTS[1],PL_PANTS[2]]);
    g.save();g.translate(L.foot[0],L.foot[1]);poly(g,[[-1.8,-1.8],[1.4,-1.8],[front?2.9:1.9,-.4],[front?3:2,1],[-1.8,1]],near?PL_BOOT[0]:PL_BOOT[1],cOL,.6);g.fillStyle=near?'#a88a6a':'#86684e';g.fillRect(-1.6,-1.5,2.9,.55);g.fillRect(-1.6,-.6,2.6,.45);g.fillStyle='rgba(255,230,200,0.18)';g.fillRect(-1.2,-.5,2.4,.4);g.restore();};
  const armPos=(i)=>{const p=ph+i*.5+.5,s=Math.sin(TAU*p),f=s*amp*(run?2.6:2.2);const sx=i?15.4+lean:8.4+lean,sy=12+bob;
    if(run){const el=[sx-f*.6*fwd,sy+3.6+Math.abs(f)*.15],hd=[el[0]+1.8*fwd+f*.4,el[1]+2.6+f*fy*.6];return{sx,sy,el,hd};}
    const hd=[sx+f*.8*fwd,sy+7.6+f*fy*.5],el=[(sx+hd[0])/2-(front?.3:.1),(sy+hd[1])/2];return{sx,sy,el,hd};};
  const swA=SWING_A[sf],shX=12.4+lean,shY=12+bob,grip=[shX+Math.cos(swA)*5.4,shY+Math.sin(swA)*5.4];
  const drawArm=(i,near)=>{const A=swg?(()=>{const sx=i?15.4+lean:8.4+lean,sy=12+bob,hd=[grip[0]+(i?.6:-.6)*Math.cos(swA)*0,grip[1]+(i?0:.4)];return{sx,sy,el:[(sx+hd[0])/2+(front?.4:.2),(sy+hd[1])/2+1.2],hd};})():armPos(i);plLimb(g,[[A.sx,A.sy],A.el,A.hd],near?2.4:2.2,near?[jl,jk]:[jk,jd]);ell(g,A.hd[0],A.hd[1]+.4,1.15,1.1,near?PL_SK[0]:PL_SK[1],cOL,.5);};
  // --- back layer ---
  if(front){if(o.pack){rrect(g,4.6+lean,10.6+bob,4.2,7.6,1.4,lgrad(g,4,10,9,18,[dk(pk,1.1),dk(pk,.7)]),cOL,.7);}drawArm(0,false);}
  else{drawArm(1,false);}
  drawLeg(0,false);drawLeg(1,true);
  // --- torso ---
  g.save();g.translate(lean,bob);
  const T=[[7.4,10.6],[16.6,10.4],[16.4,20.2],[7.8,20.4]];poly(g,T,lgrad(g,7,10,17,14,[jl,jk,jd]),cOL,.9);
  if(front){g.strokeStyle=dk(jk,.55);g.lineWidth=.5;g.beginPath();g.moveTo(12.4,12);g.lineTo(12.6,19.4);g.stroke();
    g.strokeStyle='rgba(120,70,10,0.55)';g.lineWidth=.4;for(const y of[14,16.2]){g.beginPath();g.moveTo(10,y);g.lineTo(14.8,y-.2);g.stroke();}
    poly(g,[[7.4,10.8],[9.8,11.4],[9.4,20.2],[7.8,20.4]],lgrad(g,7,10,10,20,[PL_VEST[0],PL_VEST[1]]),cOL,.5);poly(g,[[14.6,11.2],[16.6,10.6],[16.4,20.2],[14.9,20.2]],lgrad(g,14,10,17,20,[PL_VEST[0],PL_VEST[1]]),cOL,.5);
    poly(g,[[8.2,10.4],[12.4,9.6],[16.4,10.2],[15.2,12],[12.4,12.8],[9.4,12]],lgrad(g,8,9,16,13,[PL_VEST[0],PL_VEST[1]]),cOL,.6);
    if(o.pack){g.fillStyle=dk(pk,.8);g.fillRect(8.8,10.6,1.2,6.2);g.fillRect(14.4,10.6,1.2,6.2);}}
  else{poly(g,[[7.6,10.6],[16.6,10.4],[16.2,19.8],[8,20]],lgrad(g,7,10,17,20,[PL_VEST[0],PL_VEST[1]]),cOL,.6);poly(g,[[8.4,9.4],[16,9.2],[16.4,11.6],[12.2,12.6],[8,11.6]],PL_VEST[0],cOL,.6);}
  g.fillStyle='#3a2a1a';g.fillRect(7.7,18.8,8.8,1.4);g.fillStyle='#b8a060';g.fillRect(11.6,18.9,1.2,1.1);
  if(o.armor>=2){for(const x of[6.6,14.6])rrect(g,x,9.8,3.2,2.8,1,o.armor>=4?'#6a6e72':'#7a5a3a',cOL,.5);}
  if(o.armor>=3){rrect(g,9.2,12,6,5.4,1.2,o.armor>=4?'#7a7e82':'#7a5232',cOL,.5);g.fillStyle='rgba(255,255,255,0.18)';g.fillRect(9.8,12.4,4.6,.8);}
  grime(g,8,11,8,8,10,'rgba(30,20,10,0.22)',7);
  if(!front&&o.pack){const ph2=o.pack;rrect(g,8,9.4,8.6,9+Math.min(2.5,ph2*.7),1.8,lgrad(g,8,9,17,19,[dk(pk,1.18),pk,dk(pk,.68)]),cOL,.8);rrect(g,8.6,8.8,7.4,2.6,1,dk(pk,1.25),cOL,.5);
    g.fillStyle='#c8b070';g.fillRect(12,13.2,1.2,.9);rrect(g,9.2,15.4,6.4,2.4,.8,dk(pk,.8),cOL,.4);if(ph2>=2){rrect(g,8.2,7.2,8.2,2.4,1.2,'#56603e',cOL,.5);}}
  g.restore();
  // --- head ---
  const hx=12.6+lean*1.2,hy=6.2+bob;
  {const sway=mode===2?Math.sin(6.283*ph)*.6:0;poly(g,front?[[hx-3,hy+.4],[hx-5.2,hy+3.4+sway],[hx-6.2,hy+6.2+sway],[hx-4.4,hy+5.4],[hx-3.6,hy+6.8+sway],[hx-2.4,hy+3.6]]:[[hx-3.4,hy+1],[hx-4.6,hy+5.6+sway],[hx-2.6,hy+7.2],[hx-.4,hy+7.6+sway],[hx+1.6,hy+6.6],[hx+3.2,hy+1.6]],lgrad(g,hx-6,hy,hx,hy+7,[PL_HAIR[0],PL_HAIR[1],PL_HAIR[2]]),cOL,.7);}
  g.fillStyle=PL_SK[2];g.fillRect(hx-1.3,hy+3,2.6,1.8);
  ell(g,hx,hy,3.9,4.1,cOL);ell(g,hx,hy,3.45,3.65,lgrad(g,hx-3,hy-3,hx+3,hy+3,[dk(PL_SK[0],1.06),PL_SK[0],PL_SK[1]]));
  const yw=o.yaw===undefined?.6:o.yaw;
  if(front){// face turns with yaw: -0.5 over the shoulder, 0 straight at the camera, 1 full profile
    const fc=hx+yw*3.1,ay=Math.abs(yw),sp=2*(1-.45*ay),ne=fc-sp/2,fe=fc+sp/2;
    if(yw>.12)ell(g,hx-yw*3.2,hy+.6,.75,1.05,PL_SK[1],cOL,.3);else if(yw<-.12)ell(g,hx-yw*3.2,hy+.6,.75,1.05,PL_SK[1],cOL,.3);
    else{ell(g,hx-3.3,hy+.6,.6,1,PL_SK[1],cOL,.3);ell(g,hx+3.3,hy+.6,.6,1,PL_SK[1],cOL,.3);}
    g.fillStyle='rgba(120,70,40,0.18)';g.beginPath();g.ellipse(fc,hy+1.6,1.6,1.1,0,0,7);g.fill();
    g.fillStyle='#22180f';const bw=1.5*(1-.3*ay);
    if(yw<.88||yw<0){g.fillRect(ne-bw/2,hy-.95,bw,.45);ell(g,ne,hy+.2,.62,.9,'#1a1410');g.fillStyle='rgba(255,255,255,0.85)';g.fillRect(ne-.2+yw*.15,hy-.3,.35,.35);}
    if(yw>-.4&&yw<.88||yw>=.88){const fw=yw>.7?.38:.55,ex=yw>=.88?fc+.3:fe;g.fillStyle='#22180f';g.fillRect(ex-bw*.4,hy-1,bw*.8,.4);ell(g,ex,hy+.1,fw*.9,.85,'#1a1410');g.fillStyle='rgba(255,255,255,0.85)';g.fillRect(ex-.15,hy-.35,.3,.3);}
    const nx=fc+yw*.9;g.fillStyle=PL_SK[2];g.fillRect(nx-.3,hy+1.1,.6+ay*.3,.75);
    if(yw>.75){poly(g,[[hx+3.3,hy+.4],[hx+4.3,hy+1.6],[hx+3.4,hy+2]],PL_SK[0],cOL,.3);}else if(yw<-.35){poly(g,[[hx-3.3,hy+.4],[hx-4.1,hy+1.6],[hx-3.4,hy+2]],PL_SK[0],cOL,.3);}
    const mw=1.4*(1-.35*ay),mx=fc+yw*.4;g.strokeStyle='#8a5a44';g.lineWidth=.35;g.beginPath();g.moveTo(mx-mw/2,hy+2.5);g.lineTo(mx+mw/2,hy+2.45);g.stroke();
  }
  else{ell(g,hx-3.3+Math.max(0,yw)*2.6,hy+.4,.75,1.05,PL_SK[1],cOL,.3);if(o.mask>=2){g.fillStyle='#45484b';g.fillRect(hx-3.6,hy+.6,7.2,.8);}}
  // messy hair over the head: big tousled mass with a jagged fringe
  {const hs=0;g.save();const H=front?(()=>{// crown + side lock on the far side of the face + fringe centred on the face
      const fc=hx+yw*3.1,a=[],sl=yw>.2?1:yw<-.2?-1:0,lk=1.3+Math.abs(yw)*1.6;
      if(sl>=0)a.push([hx-4.3,hy+2.4+(sl?.4:0)],[hx-4.4-lk*.4,hy+.4]);else a.push([hx-3.9,hy+.2]);
      a.push([hx-4.9,hy-1.2],[hx-3.8,hy-4.2],[hx-1.4,hy-5.5],[hx+1.6,hy-5.4],[hx+3.8,hy-3.8],[hx+4.6,hy-1.6]);
      if(sl<=0)a.push([hx+4.4+lk*.4,hy+.4],[hx+4.3,hy+2.4+(sl?.4:0)],[hx+3.6,hy+.6]);else a.push([hx+4.1,hy-.4]);
      for(let k=6;k>=0;k--){const x=fc-3.3+k*1.1;if(x>hx+4.2||x<hx-4.2)continue;a.push([x,hy-(k%2?1.7:.1)-Math.abs(x-hx)*.12]);}
      if(sl>=0)a.push([hx-3.4,hy+.8]);return a;})()
      :[[hx-4.4,hy+3],[hx-4.9,hy-1.2],[hx-3.8,hy-4.4],[hx-1.2,hy-5.5],[hx+1.8,hy-5.2],[hx+4,hy-3.4],[hx+4.5,hy+.2],[hx+3.8,hy+3.4],[hx+2.2,hy+4.4],[hx,hy+4.8],[hx-2.4,hy+4.4]];
    poly(g,H,lgrad(g,hx-4,hy-5,hx+4,hy+3,[PL_HAIR[3],PL_HAIR[0],PL_HAIR[1]]),cOL,.75);
    g.strokeStyle=PL_HAIR[3];g.lineWidth=.45;for(const[a,b,c2,d]of[[-2.6,-3.6,-.8,-1.6],[0,-4.6,1.4,-2.4],[2.2,-3.8,3.2,-2],[-3.8,-1.6,-3,.8]]){g.beginPath();g.moveTo(hx+a,hy+b);g.quadraticCurveTo(hx+(a+c2)/2+.6,hy+(b+d)/2,hx+c2,hy+d);g.stroke();}
    g.strokeStyle=PL_HAIR[2];g.lineWidth=.4;for(const[a,b,c2,d]of[[-1.6,-4.4,-.4,-2.6],[1,-4.8,2.2,-3],[-3.2,-2.8,-2.4,-.8]]){g.beginPath();g.moveTo(hx+a,hy+b);g.lineTo(hx+c2,hy+d);g.stroke();}g.restore();}
  if(!front&&yw>.35){const t=(yw-.35)/.65;poly(g,[[hx+3.6,hy-1],[hx+3.5-t*1.6,hy-.6],[hx+2.9-t*1.8,hy+2.6],[hx+3.4,hy+3.2]],PL_SK[1],cOL,.35);if(yw>.8)poly(g,[[hx+3.5,hy+.6],[hx+4.4,hy+1.6],[hx+3.5,hy+2]],PL_SK[1],cOL,.3);}
  else if(!front&&yw<-.35){const t=(-yw-.35)/.65;poly(g,[[hx-3.6,hy-1],[hx-3.5+t*1.6,hy-.6],[hx-2.9+t*1.8,hy+2.6],[hx-3.4,hy+3.2]],PL_SK[1],cOL,.35);}
  if(front){g.save();g.translate((yw-.6)*3.1,0);if(o.mask===1)poly(g,[[hx-1.6,hy+1.4],[hx+3.8,hy+1.2],[hx+3.4,hy+3.8],[hx-1,hy+3.6]],'#8a4a2a',cOL,.45);
    if(o.mask===2){rrect(g,hx-.8,hy+1.1,4.6,2.8,1,'#55595d',cOL,.45);ell(g,hx+3.8,hy+2.7,1.2,1.2,'#6e7a4a',cOL,.45);}
    if(o.mask===3){rrect(g,hx-1.6,hy-1.3,5.6,2.4,1,'#5e8a86',cOL,.45);g.fillStyle='rgba(255,255,255,0.45)';g.fillRect(hx-1,hy-.9,1.6,.6);rrect(g,hx-1,hy+1.3,4.8,2.8,1,'#45484b',cOL,.45);ell(g,hx+3.8,hy+2.9,1.2,1.2,'#6e7a4a',cOL,.45);}g.restore();}
  // --- front layer ---
  if(swg&&o.tool){drawTool(g,grip[0],grip[1],swA,o.tool);}
  if(front)drawArm(1,true);else{drawArm(0,true);}}
function playerHD2(dir,mode,fr,flash,tool,yaw){const u=G.upg,front=dir<2,mir=dir&1;if(yaw===undefined)yaw=.6;
  return hdSprite('pl3_'+(front?'f':'b')+mode+fr+u.armor+u.mask+u.pack+(tool||'')+(flash?'x':'')+'y'+yaw,31.5,35,g=>{g.scale(.875,.875);g.translate(6,7);playerBody(g,front,mode,mode===3?fr/6:fr/(mode?8:2),{armor:u.armor,mask:u.mask,pack:u.pack+1,tool,yaw});if(flash)flashOver(g,36,40);},mir,.5,crispPixels);}

// pixel-art finish: hard alpha edges so the half-resolution sprite reads as clean chunky pixels
function crispPixels(c){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let i=3;i<p.length;i+=4)p[i]=p[i]>100?255:0;g.putImageData(d,0,0);}
