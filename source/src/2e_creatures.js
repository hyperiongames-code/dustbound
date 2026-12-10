// ================= CREATURES (v8.5) =================
// Full-resolution painted creatures: three looks per type, four-frame walk cycles. All facing right; mirrored for left.
const cOL='#120c08';
function fur(g,cx,cy,rx,ry,n,cols,seed,ang){const r=mulberry(seed);g.lineCap='round';for(let i=0;i<n;i++){const t=r()*6.283,d=Math.sqrt(r()),x=cx+Math.cos(t)*rx*d*.92,y=cy+Math.sin(t)*ry*d*.9,a=(ang||0)+(r()-.5)*.6,l=.9+r()*1.4;
  g.strokeStyle=cols[i%cols.length];g.lineWidth=.35+r()*.25;g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.cos(a)*l,y-Math.sin(a)*l*.6+.3);g.stroke();}}
function glowDot(g,x,y,r,col){const gr=g.createRadialGradient(x,y,0,x,y,r*3);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(150,255,80,0)');g.fillStyle=gr;g.fillRect(x-r*3,y-r*3,r*6,r*6);ell(g,x,y,r,r,'#e6ff9a',cOL,.3);}
function flashOver(g,w,h){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,245,230,0.85)';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';}
// ---------- rad rat ----------
const RATV=[{fur:['#8a6e56','#6a5240','#46342a'],lit:'#a88a6e',belly:'#b49a7e',skin:'#d89a94',eye:'#ff3a2a'},
  {fur:['#8e8a84','#6a6660','#46423e'],lit:'#aaa69e',belly:'#a8a49a',skin:'#c88a84',eye:'#ffb02a'},
  {fur:['#d6cec2','#ada392','#7e7464'],lit:'#ece6dc',belly:'#e4dcd0',skin:'#e8a8a4',eye:'#ff2a3a'}];
function ratHD2(v,fr,flash,mir){return hdSprite('rat2_'+v+fr+(flash?'f':''),32,20,g=>{const C=RATV[v],bob=[0,-.5,0,-.4][fr],lf=[-1.4,.6,1.4,-.6][fr];
    ell(g,15,18.4,10,1.7,'rgba(0,0,0,0.32)');
    // tail
    const sw=[0,1,0,-1][fr];g.strokeStyle=cOL;g.lineWidth=2;g.beginPath();g.moveTo(8,13+bob);g.bezierCurveTo(4,13,2,15+sw,.8,11+sw);g.stroke();
    g.strokeStyle=C.skin;g.lineWidth=1.2;g.stroke();g.strokeStyle='rgba(120,60,60,0.5)';g.lineWidth=.3;for(let k=0;k<6;k++){const t=k/6,x=8-t*7,y=13+t*1.5+sw*t;g.beginPath();g.moveTo(x,y-.6);g.lineTo(x,y+.6);g.stroke();}
    // far legs
    const leg=(x,y,dx,col)=>{g.strokeStyle=cOL;g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*.5,y+2.4);g.lineTo(x+dx,18);g.stroke();g.strokeStyle=col;g.lineWidth=.9;g.stroke();g.strokeStyle=C.skin;g.lineWidth=.5;g.beginPath();g.moveTo(x+dx-.6,18);g.lineTo(x+dx+.9,18.2);g.stroke();};
    leg(10,14+bob,-lf*.8,C.fur[2]);leg(20,14+bob,lf*.8,C.fur[2]);
    // body
    g.save();g.translate(0,bob);
    ell(g,14,11.6,9,5.4,cOL);ell(g,9.5,12.4,4.6,4.2,cOL);
    ell(g,14,11.6,8.4,4.8,lgrad(g,6,6,20,17,[C.lit,C.fur[0],C.fur[1],C.fur[2]]));ell(g,9.5,12.4,4,3.6,lgrad(g,6,9,13,16,[C.fur[0],C.fur[1]]));
    ell(g,15,14.6,5.5,1.6,C.belly);
    fur(g,13,11,8,4.4,70,[C.fur[2],C.lit,C.fur[1]],v*31+7,-.15);
    if(v===1){for(const[x,y,rx]of[[12,8.6,2],[17,9.4,1.4],[8,11,1.2]])ell(g,x,y,rx,rx*.6,C.skin,'rgba(90,40,40,0.6)',.3);g.strokeStyle='#5a2a24';g.lineWidth=.35;g.beginPath();g.moveTo(14,12.5);g.lineTo(18,10.5);g.moveTo(15,13.3);g.lineTo(18.6,11.4);g.stroke();}
    if(v===2){glowDot(g,11,8.4,1.1,'rgba(160,255,80,0.6)');glowDot(g,16.5,8.8,.8,'rgba(160,255,80,0.55)');glowDot(g,8.5,11,.7,'rgba(160,255,80,0.5)');}
    // head
    g.save();g.translate(22.5,10.6);g.rotate(.12);
    poly(g,[[-3.4,-3.2],[1,-3.6],[5.4,-1],[7.4,1.2],[6.6,2.4],[2,3.2],[-3.4,2.8]],cOL);
    poly(g,[[-3,-2.7],[1,-3],[5,-.8],[6.9,1.1],[6.2,1.9],[2,2.6],[-3,2.3]],lgrad(g,-3,-3,6,3,[C.lit,C.fur[0],C.fur[1]]));
    fur(g,0,-.3,3,2,22,[C.fur[2],C.lit],v*17+3,0);
    ell(g,7,1.3,.8,.7,C.skin,cOL,.3);// nose
    g.fillStyle='#e8d8a0';g.fillRect(5.6,2.2,.6,1.4);g.fillRect(6.3,2.2,.5,1.2);// incisors
    ell(g,-.8,-3.4,1.8,2,cOL);ell(g,-.8,-3.4,1.4,1.6,C.fur[1]);ell(g,-.6,-3.2,.8,1,C.skin);// ear
    ell(g,2.6,-.9,1,.9,cOL);ell(g,2.6,-.9,.75,.7,C.eye);ell(g,2.3,-1.2,.25,.25,'#fff');
    g.strokeStyle='rgba(230,225,210,0.7)';g.lineWidth=.22;for(const a of[-.25,0,.3]){g.beginPath();g.moveTo(6,1.4);g.lineTo(9.5,1.4+a*4);g.stroke();}
    g.restore();g.restore();
    // near legs
    leg(9,14.5+bob,lf,C.fur[1]);leg(19.5,14.5+bob,-lf,C.fur[1]);
    if(flash)flashOver(g,32,20);},mir,1);}
// ---------- scuttler ----------
const BUGV=[{c:['#d0a060','#a87438','#6e4418','#3a2008'],leg:'#5a3a1a'},{c:['#8e9a76','#68745a','#424c36','#20261a'],leg:'#3a4030'},{c:['#c8664a','#a0442c','#6e2a18','#3a1408'],leg:'#4a2416'}];
function bugHD2(v,fr,flash,mir){return hdSprite('bug2_'+v+fr+(flash?'f':''),36,22,g=>{const C=BUGV[v],c=C.c;ell(g,17,20.2,12,1.9,'rgba(0,0,0,0.32)');
    const ph=fr%2,bob=ph?-.4:0;
    const leg=(ax,ay,kx,ky,fx,fy,col,w)=>{g.strokeStyle=cOL;g.lineWidth=w+.9;g.beginPath();g.moveTo(ax,ay);g.lineTo(kx,ky);g.lineTo(fx,fy);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke();g.fillStyle=cOL;g.fillRect(fx-.4,fy-.2,.9,.5);};
    const X=[11,17,22];
    // far legs (tripod gait: alternate pairs lift)
    X.forEach((x,i)=>{const up=(i+ph)%2?1.2:0,sw=(i+ph)%2?1.4:-1;leg(x,13+bob,x+(i-1)*2+sw*.5,8-up,x+(i-1)*3.4+sw,19-up*.3,dk(C.leg,.75),.8);});
    g.save();g.translate(0,bob);
    // abdomen
    ell(g,12,12.2,9.6,6.2,cOL);ell(g,12,12.2,9,5.6,lgrad(g,4,6,20,18,[c[0],c[1],c[2],c[3]]));
    g.strokeStyle='rgba(20,10,4,0.55)';g.lineWidth=.45;for(let k=1;k<5;k++){g.beginPath();g.ellipse(12+k*.6,12.2,9-k*1.6,5.6,0,-1.35,1.35);g.stroke();}
    g.beginPath();g.moveTo(3.4,11.6);g.quadraticCurveTo(12,6.2,21,10.2);g.stroke();
    g.fillStyle='rgba(255,245,220,0.35)';g.beginPath();g.ellipse(9.5,8.6,4.2,1.3,-.25,0,7);g.fill();g.fillStyle='rgba(255,255,255,0.5)';g.beginPath();g.ellipse(8.6,8.3,1.6,.45,-.25,0,7);g.fill();
    if(v===1)for(const[x,y]of[[7,7.6],[11,6.6],[15,7.2],[18.5,8.6]])poly(g,[[x-1.1,y+1],[x,y-2.6],[x+1.1,y+1]],lgrad(g,x,y-3,x,y+1,[c[0],c[2]]),cOL,.4);
    if(v===2)for(const[x,y,s]of[[8,10,1.2],[12.5,9,1],[15.5,12,1.1],[10,14,.8],[6,13,.7]])ell(g,x,y,s,s*.7,'#e8c8a0',null);
    // thorax + head
    ell(g,22.5,11.6,5.4,4.4,cOL);ell(g,22.5,11.6,4.9,3.9,lgrad(g,18,8,27,15,[c[0],c[1],c[3]]));g.fillStyle='rgba(255,245,220,0.35)';g.beginPath();g.ellipse(21.5,9.4,2.4,.8,0,0,7);g.fill();
    ell(g,28,12.2,3.6,3.1,cOL);ell(g,28,12.2,3.1,2.6,lgrad(g,25,10,31,15,[c[1],c[2],c[3]]));
    ell(g,29,11,1,.9,'#0a0604');ell(g,28.7,10.7,.35,.3,'rgba(255,255,255,0.8)');
    // mandibles open/close
    const op=[.5,.15,.5,.85][fr]*(v===2?1.4:1);g.save();g.translate(30.6,13.2);
    for(const s of[-1,1]){g.save();g.rotate(s*op*.5);poly(g,[[0,-.6*s],[2.8,-.2*s],[4.4,1.2*s],[3,1.1*s],[1.4,.6*s]],lgrad(g,0,0,4,0,[c[2],c[3]]),cOL,.4);g.restore();}g.restore();
    // antennae
    const aw=[0,.6,0,-.6][fr];g.strokeStyle=cOL;g.lineWidth=.6;for(const[ex,ey]of[[35,3+aw],[33,1.6-aw]]){g.beginPath();g.moveTo(29,9.8);g.quadraticCurveTo(31,4,ex,ey);g.stroke();}
    g.restore();
    // near legs
    X.forEach((x,i)=>{const up=(i+ph+1)%2?1.2:0,sw=(i+ph+1)%2?1.4:-1;leg(x+.6,14+bob,x+(i-1)*2+sw*.5+.8,10-up,x+(i-1)*3.6+sw+1,20-up*.3,C.leg,1);});
    if(flash)flashOver(g,36,22);},mir,1);}
// ---------- husk & glower ----------
const HUSKV=[{skin:['#9aa282','#7a8466','#56604a'],top:['#56708a','#3e566e','#2a3a4c'],pants:'#3e566e',kind:'overalls'},
  {skin:['#a69a86','#857a68','#5e5446'],top:['#7a5e3e','#5e462c','#3e2e1c'],pants:'#3a3530',kind:'coat'},
  {skin:['#8e9a86','#6e7a68','#4e584a'],top:null,pants:'#4a4438',kind:'bare'}];
const GLOWV=[{skin:['#9cd862','#6eae3e','#3e7024'],top:['#2e4a22','#22381a','#162410'],pants:'#24341a',kind:'veins'},
  {skin:['#8ec462','#62983e','#3a6424'],top:['#3e3a30','#2e2a22','#1e1c16'],pants:'#2a281e',kind:'crystal'},
  {skin:['#a8e070','#74b448','#44782a'],top:['#4a4a3a','#36362a','#24241c'],pants:'#2e2e24',kind:'hood'}];
function huskBody(g,V,front,fr,glow){const sk=V.skin,bob=[0,.6,0,.4][fr],st=[0,1.6,0,-1.6][fr],arm=[0,.8,1.2,.6][fr];
  ell(g,13,32.2,7.5,1.7,'rgba(0,0,0,0.35)');
  if(glow){const gr=g.createRadialGradient(14,16,1,14,16,15);gr.addColorStop(0,'rgba(170,255,90,0.35)');gr.addColorStop(1,'rgba(170,255,90,0)');g.fillStyle=gr;g.fillRect(-2,0,30,34);}
  const limb=(pts,w,col)=>{g.strokeStyle=cOL;g.lineWidth=w+1.1;g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke();};
  const P=V.pants;
  // legs: one drags
  limb([[11,21],[10.4+st*.4,26.5],[10+st,31.5]],2.2,dk(P,.8));poly(g,[[9+st,30.6],[12+st,30.8],[12.4+st,32.2],[8.6+st,32.2]],'#2a2018',cOL,.5);
  limb([[15,21],[16.2-st*.3,26.6],[15.6-st*.7,31.6]],2.3,P);poly(g,[[14.4-st*.7,30.8],[17.8-st*.7,31],[18.2-st*.7,32.4],[14-st*.7,32.4]],'#3a2a1e',cOL,.5);
  if(V.kind==='overalls'||V.kind==='veins'){g.strokeStyle='rgba(20,15,10,0.6)';g.lineWidth=.35;for(const x of[10.5,16])for(let k=0;k<3;k++){g.beginPath();g.moveTo(x-1+k*.7,29);g.lineTo(x-.6+k*.7,30.5);g.stroke();}}
  // far arm
  if(front)limb([[16.5,12.5+bob],[19.5,16.5+arm],[23,17.6+arm]],1.5,sk[2]);else limb([[9,12.5+bob],[6.5,17+arm],[6,20.5+arm]],1.5,sk[2]);
  // torso (hunched, leaning toward facing)
  g.save();g.translate(0,bob);
  const T=[[7.6,12.2],[16.6,10.8],[17.6,15],[16,22.2],[9,22.4],[7.2,17]];
  if(V.kind==='bare'){poly(g,T,lgrad(g,7,10,18,22,[sk[0],sk[1],sk[2]]),cOL,.8);g.strokeStyle='rgba(40,40,30,0.6)';g.lineWidth=.45;for(let k=0;k<4;k++){g.beginPath();g.moveTo(9.4,14.2+k*1.7);g.quadraticCurveTo(12.5,13.4+k*1.7,15.6,14+k*1.7);g.stroke();}
    poly(g,[[7.4,18.4],[16.6,17.6],[16.4,19.6],[7.6,20.6]],'#c8bc9a',cOL,.4);g.strokeStyle='rgba(120,90,60,0.6)';g.lineWidth=.3;g.beginPath();g.moveTo(8,19.5);g.lineTo(16,18.6);g.stroke();
    poly(g,[[8.6,21],[16,20.6],[16.4,23.2],[13,22.4],[11,23.6],[8.4,22.6]],dk(P,1.1),cOL,.5);}
  else{const tp=V.top;poly(g,T,lgrad(g,7,10,18,22,[tp[0],tp[1],tp[2]]),cOL,.8);
    if(V.kind==='overalls'||V.kind==='veins'){poly(g,[[9.6,12],[11,12],[10.8,19.5],[9.4,19.5]],dk(tp[1],.8));poly(g,[[13.6,11.4],[15,11.2],[15,19],[13.6,19.2]],dk(tp[1],.8));ell(g,10.2,13.4,.5,.5,'#c8b070');ell(g,14.3,12.8,.5,.5,'#c8b070');poly(g,[[9.2,15],[15.4,14.4],[15.6,18.6],[9.4,19.2]],dk(tp[0],.92),null);}
    if(V.kind==='coat'||V.kind==='crystal'){poly(g,[[7.4,17],[16.2,16],[17.8,25.6],[16,24.6],[14.6,26.4],[12.6,24.8],[10.6,26.2],[8.8,24.4],[6.6,25.4]],lgrad(g,7,16,18,26,[tp[1],tp[2]]),cOL,.7);g.strokeStyle=dk(tp[2],.7);g.lineWidth=.5;g.beginPath();g.moveTo(12,12);g.lineTo(12.4,24.6);g.stroke();
      poly(g,[[11,11.6],[13.4,11.2],[12.4,15.4]],sk[2]);}
    if(V.kind==='hood'){poly(g,[[6.6,12],[17.4,10.4],[18.6,16],[17,24.4],[7.6,24.6],[6.2,17.6]],lgrad(g,6,10,19,24,[tp[0],tp[1],tp[2]]),cOL,.8);}
    // tears and stains
    g.fillStyle='rgba(20,14,8,0.45)';for(const[x,y]of[[11,17],[14.5,20],[9,14.6]]){g.beginPath();g.moveTo(x,y);g.lineTo(x+1.4,y+.5);g.lineTo(x+.4,y+1.6);g.fill();}
    if(V.kind!=='hood')ell(g,13.8,15.6,1.3,.9,sk[1]);}
  if(V.kind==='veins'){g.strokeStyle='#d4ff8a';g.lineWidth=.45;g.shadowColor='#b6ff5a';g.shadowBlur=2;for(const[a,b,c2,d]of[[9,13,12,16],[12,16,11,19],[15,12.6,13.6,15.6]]){g.beginPath();g.moveTo(a,b);g.lineTo(c2,d);g.stroke();}g.shadowBlur=0;}
  if(V.kind==='crystal'){for(const[x,y,h,a]of[[9,11,4.4,-.4],[11.2,10.4,5.6,-.1],[13.6,10.4,3.8,.3],[8,13.4,3,-.7]]){g.save();g.translate(x,y);g.rotate(a);poly(g,[[-1,0],[0,-h],[1,0],[0,.8]],lgrad(g,-1,-h,1,0,['#e8ffb0','#9cff3c','#3f7a1e']),cOL,.4);g.restore();}glowDot(g,11.2,8,1,'rgba(170,255,90,0.5)');}
  g.restore();
  // head, thrust forward
  const hx=front?18.2:15.6,hy=7.8+bob;g.fillStyle=sk[2];g.fillRect(hx-3,hy+2.2,2.4,2.6);
  if(V.kind==='hood'){ell(g,hx,hy,4.6,5,cOL);ell(g,hx-.4,hy-.2,4.1,4.5,lgrad(g,hx-4,hy-4,hx+4,hy+4,[V.top[0],V.top[1],V.top[2]]));
    if(front){ell(g,hx+1.2,hy+.8,2.4,2.8,'#0a0806');glowDot(g,hx+.6,hy+.4,.55,'rgba(200,255,120,0.9)');glowDot(g,hx+2.2,hy+.3,.5,'rgba(200,255,120,0.9)');}}
  else{ell(g,hx,hy,3.9,4.4,cOL);ell(g,hx,hy,3.4,3.9,lgrad(g,hx-3,hy-4,hx+3,hy+4,[sk[0],sk[1],sk[2]]));
    // mottling and hair tufts
    g.fillStyle='rgba(50,40,30,0.35)';for(const[x,y,s]of[[-1.6,-1.8,.9],[1.2,1.6,.7],[-2.2,1,.6]]){g.beginPath();g.ellipse(hx+x,hy+y,s,s*.7,0,0,7);g.fill();}
    g.strokeStyle='#3a3426';g.lineWidth=.4;for(const[x,y]of[[-2.6,-2.4],[-1.4,-3.4],[0,-3.8],[-3.2,-.8]]){g.beginPath();g.moveTo(hx+x,hy+y);g.lineTo(hx+x-.6,hy+y-1.2);g.stroke();}
    if(front){const ec=glow?'#e6ff9a':'#d8d0a8';ell(g,hx+.4,hy-.4,1.1,1,'#1a120c');ell(g,hx+2.5,hy-.6,.9,.9,'#1a120c');ell(g,hx+.5,hy-.3,.35,.35,ec);ell(g,hx+2.5,hy-.5,.3,.3,ec);
      if(glow){glowDot(g,hx+.5,hy-.3,.4,'rgba(200,255,120,0.9)');glowDot(g,hx+2.5,hy-.5,.35,'rgba(200,255,120,0.9)');}
      const jaw=[1.2,1.6,1.2,.9][fr];poly(g,[[hx,hy+1.6],[hx+3.2,hy+1.4],[hx+2.8,hy+1.6+jaw],[hx+.4,hy+1.8+jaw]],'#2a0e0a',cOL,.35);g.fillStyle='#d8d0a8';for(let k=0;k<3;k++)g.fillRect(hx+.6+k*.8,hy+1.6,.4,.4);
      ell(g,hx-2.8,hy+.2,.8,1.2,sk[2],cOL,.3);}
    else{g.strokeStyle='rgba(30,25,18,0.6)';g.lineWidth=.4;g.beginPath();g.moveTo(hx-1,hy+3);g.lineTo(hx-1.4,hy+4.6);g.stroke();}}
  // near arm, reaching
  if(front)limb([[13.4,12.8+bob],[17.4,17.2+arm*.6],[22,19.4+arm*.6]],1.7,sk[1]);else limb([[13.5,12.8+bob],[16.6,17.4+arm],[18.6,20.4+arm]],1.7,sk[1]);
  const hxx=front?22:18.6,hyy=front?19.4+arm*.6:20.4+arm;g.strokeStyle=cOL;g.lineWidth=.9;for(const a of[-.4,0,.4]){g.beginPath();g.moveTo(hxx,hyy);g.lineTo(hxx+Math.cos(a)*1.8,hyy+Math.sin(a)*1.8+.6);g.stroke();}
  g.strokeStyle=sk[0];g.lineWidth=.45;for(const a of[-.4,0,.4]){g.beginPath();g.moveTo(hxx,hyy);g.lineTo(hxx+Math.cos(a)*1.6,hyy+Math.sin(a)*1.6+.6);g.stroke();}}
function huskHD2(t,v,dir,fr,flash){const front=dir<2,mir=dir&1,V=(t==='glower'?GLOWV:HUSKV)[v];
  return hdSprite('hk2_'+t+v+(front?'f':'b')+fr+(flash?'x':''),26,34,g=>{huskBody(g,V,front,fr,t==='glower');if(flash)flashOver(g,26,34);},mir,1);}
// carcasses keep the creature's look
function carcHD2(t,v){v=v||0;return hdSprite('cc2_'+t+v,32,16,g=>{const r=mulberry(77+v);ell(g,16,11,12,3,'rgba(90,10,6,0.55)');
    if(t==='rat'){const C=RATV[v];g.strokeStyle=cOL;g.lineWidth=1.8;g.beginPath();g.moveTo(9,9.5);g.bezierCurveTo(5,11,4,8,2.5,10);g.stroke();g.strokeStyle=C.skin;g.lineWidth=1;g.stroke();
      ell(g,15,9,7.4,3.6,cOL);ell(g,15,9,6.8,3.1,lgrad(g,8,6,22,12,[C.lit,C.fur[1],C.fur[2]]));ell(g,15,10.6,4.6,1.2,C.belly);fur(g,15,8.4,6,2.4,40,[C.fur[2],C.lit],v+5,0);
      ell(g,22.8,9.6,3,2.2,cOL);ell(g,22.8,9.6,2.6,1.8,C.fur[0]);g.strokeStyle=cOL;g.lineWidth=.5;g.beginPath();g.moveTo(22,9);g.lineTo(23,10);g.moveTo(23,9);g.lineTo(22,10);g.stroke();
      for(const x of[12,15,18]){g.strokeStyle=cOL;g.lineWidth=1.2;g.beginPath();g.moveTo(x,6.4);g.lineTo(x+.6,3.6);g.stroke();g.strokeStyle=C.fur[2];g.lineWidth=.6;g.stroke();}}
    else if(t==='bug'){const c=BUGV[v].c;ell(g,16,8.6,9,4.6,cOL);ell(g,16,8.6,8.4,4,lgrad(g,8,4,24,13,[c[1],c[2],c[3]]));g.strokeStyle='rgba(20,10,4,0.55)';g.lineWidth=.4;for(let k=1;k<4;k++){g.beginPath();g.ellipse(16,8.6,8.4-k*2,4,0,0,7);g.stroke();}
      for(let k=0;k<6;k++){const x=10+k*2.4;g.strokeStyle=cOL;g.lineWidth=1;g.beginPath();g.moveTo(x,6);g.lineTo(x+(k%2?1.5:-1.5),2.6);g.lineTo(x+(k%2?2.6:-2.2),3.4);g.stroke();}ell(g,17,10,2,1,'#8fd43a');}
    else{const V=(t==='glower'?GLOWV:HUSKV)[v],sk=V.skin,tp=V.top||V.skin;poly(g,[[6,6],[20,5],[21,10],[7,11]],lgrad(g,6,5,21,11,[tp[0],tp[1],tp[2]]),cOL,.7);ell(g,24,8,3,2.7,cOL);ell(g,24,8,2.6,2.3,sk[1]);
      g.strokeStyle=cOL;g.lineWidth=2.4;g.beginPath();g.moveTo(6.5,8);g.lineTo(1.5,9.5);g.moveTo(7,9.5);g.lineTo(2,12);g.stroke();g.strokeStyle=V.pants;g.lineWidth=1.6;g.stroke();
      g.strokeStyle=cOL;g.lineWidth=1.6;g.beginPath();g.moveTo(14,5.4);g.lineTo(17,2);g.stroke();g.strokeStyle=sk[1];g.lineWidth=1;g.stroke();
      if(t==='glower')glowDot(g,13,8,1.1,'rgba(170,255,90,0.6)');ell(g,15,10.5,2,1,'#6a1a12');}});}
