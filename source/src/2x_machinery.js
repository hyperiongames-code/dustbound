// ================= v10.36 ABANDONED QUARRY MACHINERY =================
// Excavator, rock crusher with conveyor, ore cart on rails and a drill rig, drawn in the same weathered style as the rubble.
const MYEL=['#b8963a','#8a6e24','#5e4a18'],MRST=['#8a5a3a','#6a4228','#472a18'],MGRY=['#7e8286','#5a5e62','#3c3f42'],MDRK=['#4a4c50','#34363a','#222426'];
function mDust(g,r,x0,y0,w,h,n){for(let k=0;k<n;k++){g.fillStyle=['rgba(60,50,40,0.4)','rgba(220,205,180,0.3)','rgba(150,70,30,0.4)'][k%3];g.fillRect(x0+r()*w,y0+r()*h,.6,.45);}}
function mRust(g,r,x0,y0,w,h,n){for(let k=0;k<n;k++){const x=x0+r()*w,y=y0+r()*h;g.fillStyle=r()<.5?'rgba(150,76,34,0.55)':'rgba(110,56,28,0.5)';g.fillRect(x,y,1+r()*1.6,.6+r()*.8);}}
function mLine(g,a,b,w,col,hl){g.strokeStyle=OL;g.lineWidth=w+.9;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke();if(hl){g.strokeStyle=hl;g.lineWidth=w*.3;g.beginPath();g.moveTo(a[0],a[1]-w*.25);g.lineTo(b[0],b[1]-w*.25);g.stroke();}}
// 2x2 tiles: a hydraulic excavator, dead where it stopped, bucket on the ground
function excavHD(v){return hdSprite('mexc2_'+v,64,48,g=>{const r=mulberry(4100+v*17),CX=32,CY=40,P=(x,y,z)=>[CX+(x-y),CY+(x+y)/2-z],col=(v&1)?MRST:MYEL,st=v&2;
  ell(g,CX,CY+2,27,6.5,'rgba(0,0,0,0.32)');
  ell(g,CX+4,CY+2.5,14,3.8,'rgba(18,16,14,0.36)'); // leaked hydraulic oil stain
  qBox(g,CX,CY,0,-6,18,4.6,3.6,MDRK);
  qBox(g,CX,CY,0,6,18,4.6,3.6,MDRK);
  for(let k=0;k<6;k++){const a=P(-7.5+k*3.0,6,3.8),b=P(-7.5+k*3.0,6,.4);g.strokeStyle='rgba(0,0,0,0.58)';g.lineWidth=.45;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
  // Track drive sprockets
  for(const sx of[-7.2,7.2]){const sp=P(sx,8.2,1.8);ell(g,sp[0],sp[1],2.1,1.7,'#22201e',OL,.45);ell(g,sp[0],sp[1],.8,.65,'#64605a');}
  // Slewing ring & counterweight hull with hazard stripes
  qBox(g,CX,CY,-1,0,10.5,10.2,2.6,col,[3.6,3.6,3.6,3.6]);
  qBox(g,CX,CY,-5.5,0,3.2,9.8,3.8,MDRK,[4.2,4.2,4.2,4.2]);
  if(!st){qBox(g,CX,CY,-3.2,-.6,5.2,5.2,5.6,col,[6.2,6.2,6.2,6.2]);
  // Exhaust stack & air filter housing behind cab
  mLine(g,P(-5.6,-3.2,8.0),P(-5.6,-3.2,14.8),1.2,'#444240','#74706a');
  const w=P(-1,-.6,9.8);g.fillStyle='rgba(30,40,46,0.85)';poly(g,[[w[0]-1.2,w[1]-1.6],[w[0]+2.4,w[1]+.2],[w[0]+2.4,w[1]+2.3],[w[0]-1.2,w[1]+.4]],'rgba(46,58,64,0.9)',OL,.35);
  g.fillStyle='rgba(200,224,232,0.32)';g.fillRect(w[0]-.4,w[1]-.7,1.2,.55);
  // Boom, hydraulic cylinder piston, stick & toothed bucket resting on ground
  const b0=P(2.5,0,9),b1=P(8,0,15.5),b2=P(13.5,0,10),b3=P(15,0,2.4);
  mLine(g,P(3.2,1.4,6.4),P(7.5,1.4,13.0),1.0,'#9a9e9e','#dcded8'); // chrome hydraulic ram
  mLine(g,b0,b1,2.3,col[1],col[0]);mLine(g,b1,b2,1.8,col[1],col[0]);mLine(g,b2,b3,1.2,'#4a4c50');
  poly(g,[[b3[0]-3.4,b3[1]-1],[b3[0]+3.2,b3[1]-1.6],[b3[0]+3.8,b3[1]+2.6],[b3[0]-2.8,b3[1]+3]],'#6a6258',OL,.55);poly(g,[[b3[0]-3.4,b3[1]-1],[b3[0]+3.2,b3[1]-1.6],[b3[0]+2.6,b3[1]-.2],[b3[0]-2.6,b3[1]+.4]],'#8a8276',null);
  for(let k=0;k<4;k++)g.fillRect(b3[0]-3+k*1.9,b3[1]+2.4,.85,1.35);}
  mRust(g,r,CX-10,CY-12,18,13,20);mDust(g,r,CX-16,CY-8,28,14,36);
  g.fillStyle='rgba(120,100,70,0.18)';g.beginPath();g.ellipse(CX+3,CY+3,16,4,0,0,7);g.fill();});}
// 2x2 tiles: a crusher with its hopper, and an inclined conveyor trailing off to a gravel heap
function crusherHD(v){return hdSprite('mcru2_'+v,64,56,g=>{const st=v&2,r=mulberry(4300+v*19),CX=30,CY=48,P=(x,y,z)=>[CX+(x-y),CY+(x+y)/2-z];
  ell(g,CX,CY+2,27,6.5,'rgba(0,0,0,0.32)');
  // legs, cross-bracing & main housing with flywheel
  for(const[x,y]of[[-6,-4],[-6,4],[2,-4],[2,4]])qBox(g,CX,CY,x,y,1.8,1.8,7,MDRK);
  mLine(g,P(-6,4,1.5),P(2,4,6.5),.8,MDRK[0]);mLine(g,P(2,4,1.5),P(-6,4,6.5),.8,MDRK[0]);
  qBox(g,CX,CY,-2,0,10,9,6,MGRY,[7,7,7,7]);
  qBox(g,CX,CY,-2,0,10.6,9.6,1.2,MRST,[11.6,11.6,11.6,11.6]);
  // Heavy cast-iron flywheel on front flank
  const fw=P(-2,5.2,9.8);ell(g,fw[0],fw[1],3.0,3.2,'#3c3e42',OL,.55);ell(g,fw[0],fw[1],1.2,1.3,'#8a6a38');
  if(!st){
  // hopper
  const t=[P(-6,-4,19),P(2,-4,19),P(2,4,19),P(-6,4,19)],bt=[P(-5,-2.4,12.8),P(1,-2.4,12.8),P(1,2.4,12.8),P(-5,2.4,12.8)];
  poly(g,[bt[1],bt[2],t[2],t[1]],MRST[2],OL,.5);poly(g,[bt[3],bt[2],t[2],t[3]],MRST[1],OL,.5);poly(g,t,'#3a2a20',OL,.5);
  for(let k=0;k<12;k++){g.fillStyle=['#6a665e','#8a867c','#56524a'][k%3];const x=t[0][0]+r()*(t[1][0]-t[0][0])+r()*3,y=t[0][1]+r()*5+2;g.fillRect(x,y,1+r(),.8);}
  // conveyor: inclined belt on a trestle, running off in +x
  const c0=P(4,0,6),c1=P(17,0,21);
  for(const x of[6,10,14]){const a=P(x,0,6+(x-4)*15/13),b=P(x,0,0);mLine(g,a,b,.9,MDRK[0]);}
  g.strokeStyle=OL;g.lineWidth=3.6;g.beginPath();g.moveTo(c0[0],c0[1]);g.lineTo(c1[0],c1[1]);g.stroke();g.strokeStyle='#26272a';g.lineWidth=2.6;g.stroke();g.strokeStyle='#4e4a44';g.lineWidth=.5;g.setLineDash([1,1.4]);g.stroke();g.setLineDash([]);
  }
  // gravel heap under the belt's end
  const h0=P(17,0,0);for(let k=0;k<26;k++){const a=r()*6.28,d=Math.sqrt(r()),x=h0[0]+Math.cos(a)*d*8,y=h0[1]+4+Math.sin(a)*d*3-(1-d)*3;g.fillStyle=['#8a867c','#6a665e','#a09a8e'][k%3];g.fillRect(x,y,1.2,1);}
  mRust(g,r,CX-12,CY-14,16,12,18);mDust(g,r,CX-16,CY-12,32,16,40);});}
// one tile: an ore cart on a stub of rail, half full of spilled gravel
function orecartHD(v){return hdSprite('mcar'+v,24,20,g=>{const r=mulberry(4500+v*23),CX=12,CY=14,P=(x,y,z)=>[CX+(x-y),CY+(x+y)/2-z];
  ell(g,CX,CY+2.4,10,2.6,'rgba(0,0,0,0.28)');
  for(const y of[-2.4,2.4]){const a=P(-9,y,0),b=P(9,y,0);mLine(g,a,b,.7,'#6a4a32');}
  for(let k=-3;k<=3;k++){const a=P(k*2.6,-3.6,0),b=P(k*2.6,3.6,0);g.strokeStyle='rgba(60,40,26,0.7)';g.lineWidth=.8;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
  if(!(v&2))for(const y of[-2.4,2.4])for(const x of[-3,3]){const p=P(x,y,1.2);g.fillStyle='#26272a';g.beginPath();g.arc(p[0],p[1],1.3,0,7);g.fill();}
  const T=qBox(g,CX,CY,0,0,10,6,4,v?MRST:MGRY,[1.4,1.4,1.4,1.4]);
  g.fillStyle='#5a5448';poly(g,[T[0],T[1],T[2],T[3]],'#4a443a',null);
  for(let k=0;k<18;k++){const x=T[3][0]+r()*(T[1][0]-T[3][0]),y=T[0][1]+r()*(T[2][1]-T[0][1])-1.4;g.fillStyle=['#8a867c','#6a665e','#a09a8e'][k%3];g.fillRect(x,y,1,.9);}
  mRust(g,r,CX-6,CY-6,12,6,7);mDust(g,r,CX-9,CY-4,18,8,12);});}
// one tile: a drill rig, its lattice mast leaning a little
function drillrigHD(v){return hdSprite('mdrl'+v,28,52,g=>{const r=mulberry(4700+v*29),CX=14,CY=44,P=(x,y,z)=>[CX+(x-y),CY+(x+y)/2-z],lean=(r()-.5)*2;
  ell(g,CX,CY+2.4,11,2.8,'rgba(0,0,0,0.28)');
  qBox(g,CX,CY,0,0,10,10,2,MGRY);
  const L=P(-3,-3,2),R_=P(3,3,2),Tp=P(0,0,40);Tp[0]+=lean;if(!(v&2)){
  mLine(g,L,Tp,1.1,MRST[0]);mLine(g,R_,Tp,1.1,MRST[1]);
  for(let k=1;k<7;k++){const z=2+k*5.2,f=(z-2)/38,a=[L[0]+(Tp[0]-L[0])*f,L[1]+(Tp[1]-L[1])*f],b=[R_[0]+(Tp[0]-R_[0])*f,R_[1]+(Tp[1]-R_[1])*f];g.strokeStyle='rgba(30,22,16,0.8)';g.lineWidth=.5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);if(k<6){const f2=(z+5.2-2)/38,a2=[L[0]+(Tp[0]-L[0])*f2,L[1]+(Tp[1]-L[1])*f2];g.lineTo(a2[0],a2[1]);}g.stroke();}
  const m=P(0,0,2);mLine(g,m,[Tp[0],Tp[1]+2],.9,'#3a3c40');
  g.fillStyle='#2a2c30';g.beginPath();g.arc(Tp[0],Tp[1]-1,1.8,0,7);g.fill();g.strokeStyle=OL;g.lineWidth=.4;g.stroke();}
  qBox(g,CX,CY,4,-2,5,4,5,MYEL,[2,2,2,2]);
  mRust(g,r,CX-6,CY-30,12,30,22);mDust(g,r,CX-10,CY-8,20,10,20);});}

const MACH={excav:1,crusher:1,orecart:1,drillrig:1};
// Camp and site layouts. Nothing is scattered: every object stands where someone would have put it.
// mine camp (24+ x 17+): tents along the west side each with a footlocker, seats round the fire, a water barrel,
// a workshop corner (generators, tools, fuel drums, scrap pile) and a stacked supply store beside the bunkhouse,
// with the ore carts waiting on their rail at the pit edge (south)
function mineLayout(w,h){const L=[];
  for(const ty of[3,7,11]){L.push([2,ty,'tent']);L.push([4,ty,'crate']);}
  L.push([9,8,'campfire']);for(const[x,y]of[[7,8],[11,8],[9,10],[9,6]])L.push([x,y,'chair']);L.push([12,6,'barrel']);
  L.push([13,12,'decow'],[15,12,'decow'],[14,14,'toolbox'],[16,13,'scrappile'],[17,12,'barrel'],[17,13,'barrel']);
  for(const[x,y]of[[w-4,11],[w-3,11],[w-4,12],[w-3,12]])L.push([x,y,'crate']);
  L.push([3,h-3,'orecart'],[8,h-3,'orecart'],[5,h-3,'rubble'],[6,h-2,'rubble'],[10,h-3,'rubble']);
  return L;}
// machinery site (28+ x 21+): the excavator with its fuel drums, generator and parts pile; a haul truck parked at the loading spot
// with a stack of spare tyres; the crusher at the far end with spoil under its conveyor; a drill rig at the pit edge with drums and
// a toolbox; ore carts on the rail
function rigLayout(w,h){return[[4,4,'excav'],[7,4,'decow'],[7,6,'toolbox'],[2,8,'barrel'],[3,8,'barrel'],[2,10,'scrappile'],
  [8,9,'truck'],[12,9,'tires'],[12,10,'tires'],
  [w-9,3,'crusher'],[w-4,4,'rubble'],[w-3,5,'rubble'],[w-4,6,'rubble'],
  [w-6,h-7,'drillrig'],[w-8,h-6,'barrel'],[w-8,h-5,'barrel'],[w-9,h-7,'toolbox'],
  [4,h-5,'orecart'],[9,h-5,'orecart'],[6,h-5,'rubble'],[7,h-4,'rubble']];}
