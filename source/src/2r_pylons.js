// ================= v10.6 PYLONS: high-voltage lattice towers marching between towns =================
// s: 0 standing (rusted), 1 leaning, 2 collapsed in the dirt, 3 top snapped off. Lines sag between standing towers;
// where a tower is down, the line hangs from the last good one to the ground.
const PYL_STEEL=['#6e6e68','#5a5a54','#4a4a46'],PYL_RUST=['#7a3a18','#9a5226','#b06a34','#5a2a10'];
function pylMember(g,x0,y0,x1,y1,w,r,col){g.strokeStyle=OL;g.lineWidth=w+.55;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle=col||PYL_STEEL[Math.floor(r()*2)];g.lineWidth=w;g.stroke();
  const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/3);for(let k=0;k<n;k++){if(r()>.55)continue;const t=r();g.fillStyle=PYL_RUST[Math.floor(r()*4)];g.fillRect(x0+(x1-x0)*t-.3,y0+(y1-y0)*t-.3,.5+r()*.5,.5+r()*.6);}}
// lattice section between two heights: legs, struts and X bracing. hw0/hw1 = half widths at bottom/top
function pylSection(g,cx,yb,yt,hw0,hw1,r,back){const c=back?['#4a4a46','#3e3e3a']:null;
  if(back){g.globalAlpha=.55;}
  const L0=cx-hw0,R0=cx+hw0,L1=cx-hw1,R1=cx+hw1,lw=back?.45:.65;
  pylMember(g,L0,yb,L1,yt,lw+.25,r,c&&c[0]);pylMember(g,R0,yb,R1,yt,lw+.25,r,c&&c[0]);
  pylMember(g,L1,yt,R1,yt,lw,r,c&&c[1]);
  pylMember(g,L0,yb,R1,yt,lw*.8,r,c&&c[1]);pylMember(g,R0,yb,L1,yt,lw*.8,r,c&&c[1]);g.globalAlpha=1;}
function pylArm(g,cx,y,len,r){// a triangular truss crossarm with insulator strings hanging from both tips
  for(const s of[-1,1]){const tx=cx+s*len;pylMember(g,cx,y,tx,y,.7,r);pylMember(g,cx,y-4,tx,y-.4,.55,r);for(let k=1;k<4;k++){const x=cx+s*len*k/4;pylMember(g,x,y,x-s*len/8,y-4+3.6*k/4,.35,r);}
    for(let k=0;k<4;k++){ell(g,tx,y+1.2+k*1.3,1.2,.45,k%2?'#8a8478':'#a8a090',OL,.3);}g.strokeStyle='#2a2622';g.lineWidth=.35;g.beginPath();g.moveTo(tx,y);g.lineTo(tx,y+6.4);g.stroke();}}
function pylFootings(g,cx,yb,hw,r){for(const s of[-1,1]){const x=cx+s*hw;poly(g,[[x-2.4,yb],[x,yb-1.2],[x+2.4,yb],[x,yb+1.2]],'#6e6a62',OL,.4);poly(g,[[x-2.4,yb],[x,yb+1.2],[x,yb+2.2],[x-2.4,yb+1]],'#4e4a44',OL,.35);poly(g,[[x,yb+1.2],[x+2.4,yb],[x+2.4,yb+1],[x,yb+2.2]],'#5a5650',OL,.35);}}
function pylWeeds(g,x,y,r,n){const C=['#5e5a30','#7a7440','#4a4a28','#8a7c48'];g.lineWidth=.45;for(let k=0;k<n;k++){const bx=x+(r()-.5)*24,h=2+r()*5,l=(r()-.5)*3;g.strokeStyle=C[Math.floor(r()*4)];g.beginPath();g.moveTo(bx,y+(r()-.5)*3);g.quadraticCurveTo(bx+l*.3,y-h*.6,bx+l,y-h);g.stroke();}}
// conductor attachment points relative to the tower base on screen, for the line renderer
const PYL_TIPS=[[-15,-80],[15,-80],[-12,-63],[12,-63],[0,-95]];
function pylTips(s){return PYL_TIPS.map(([x,z])=>s===1?[x-z*.12,z*.99]:[x,z]);}
function pylonHD(s,v){const W=s===2?104:56,H=s===2?60:112,ax=s===2?22:28,ay=s===2?44:104;
  const c=hdSprite('pyl'+s+'_'+v,W,H,g=>{const r=mulberry(9700+s*131+v*17),cx=ax,yb=ay;
    ell(g,cx,yb+1,15,4,'rgba(0,0,0,0.25)');
    if(s===2){// legs buckled at the footings, the whole lattice lying across the dirt
      pylFootings(g,cx,yb,9,r);
      for(const sx of[-9,9]){pylMember(g,cx+sx,yb,cx+sx*.6+3,yb-7,.8,r);}
      g.save();g.translate(cx+2,yb-6);g.rotate(.33);
      g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(0,5,78,5);
      const segs=[[0,8],[14,7],[28,6],[42,4.5],[56,3.5],[68,3]];
      for(let k=0;k<segs.length-1;k++){const[a,h0]=segs[k],[b,h1]=segs[k+1];pylMember(g,a,-h0,b,-h1,.7,r);pylMember(g,a,h0*.4,b,h1*.4,.7,r);pylMember(g,a,-h0,b,h1*.4,.45,r);pylMember(g,a,h0*.4,b,-h1,.45,r);pylMember(g,b,-h1,b,h1*.4,.45,r);}
      // crumpled crossarm at the end, insulators in the dirt
      pylMember(g,62,-10,70,6,.6,r);pylMember(g,66,-8,58,7,.6,r);for(let k=0;k<4;k++)ell(g,72+k*1.4,5+k*.5,1.1,.45,'#a8a090',OL,.3);
      g.restore();pylWeeds(g,cx+20,yb+2,r,16);return;}
    g.save();if(s===1){g.translate(cx,yb);g.rotate(.12);g.translate(-cx,-yb);}
    pylFootings(g,cx,yb,9,r);
    // back legs first (dimmer), then the front lattice
    const LV=[[0,9,7],[12,7,5.6],[24,5.6,4.4],[36,4.4,3.4],[48,3.4,2.8],[60,2.8,2.6],[72,2.6,2.2],[84,2.2,1.4]];
    const top=s===3?48:96;
    for(const[z,a,b]of LV){if(z>=top)break;pylSection(g,cx+1.5,yb-z-1,yb-Math.min(z+12,top)-1,a*.8,b*.8,r,true);}
    for(const[z,a,b]of LV){if(z>=top)break;pylSection(g,cx,yb-z,yb-Math.min(z+12,top),a,b,r,false);}
    if(s===3){// torn members bent outward where the top broke away
      for(const[dx,dy]of[[-5,-5],[4,-7],[-2,-8],[6,-3]]){pylMember(g,cx+dx*.5,yb-top,cx+dx,yb-top+dy,.55,r);}
      g.restore();
      // the fallen top section lying beside the tower
      g.save();g.translate(cx+10,yb-3);g.rotate(-.25);for(let k=0;k<3;k++){pylMember(g,k*8,-3,k*8+8,-2.5,.6,r);pylMember(g,k*8,2,k*8+8,2,.6,r);pylMember(g,k*8,-3,k*8+8,2,.4,r);}pylMember(g,22,-1,30,-9,.6,r);pylMember(g,22,-1,30,6,.6,r);g.restore();
      pylWeeds(g,cx,yb+1,r,12);return;}
    pylArm(g,cx,yb-80,15,r);pylArm(g,cx,yb-63,12,r);
    // earth-wire peak
    pylMember(g,cx-1.4,yb-96,cx,yb-100,.5,r);pylMember(g,cx+1.4,yb-96,cx,yb-100,.5,r);
    // a danger plate on the front leg
    rrect(g,cx-2.2,yb-30,4.4,3.2,.3,'#c8b878',OL,.3);g.fillStyle='#8a2a1a';g.beginPath();g.moveTo(cx,yb-29.6);g.lineTo(cx-.9,yb-28);g.lineTo(cx+.2,yb-28);g.lineTo(cx-.5,yb-27);g.lineTo(cx+.9,yb-28.6);g.lineTo(cx-.1,yb-28.6);g.closePath();g.fill();
    g.restore();pylWeeds(g,cx,yb+1,r,10);},0,1);c.ax=ax;c.ay=ay;return c;}
function drawPylonHD(o,sx,sy,a){const st=PYLM.get(o.key);const s=st?st.s:0,c=pylonHD(s,o.v%3);if(a<1)ctx.globalAlpha=a;const y=RP(sy-c.ay);ctx.drawImage(c,RP(sx-c.ax),y,c.lw,c.lh);ctx.globalAlpha=1;return{top:y+20};}
// power lines between visible towers (and their neighbours just off screen)
function drawPylonLines(list,toS){const done=new Set();ctx.lineWidth=.55;
  const tm=performance.now()/1000,wS=typeof WX!=='undefined'?WX.wind:.35,S=typeof sunState==='function'?sunState():null;
  const base=p=>{const[x,y]=toS(p.x*16+8,p.y*16+8);return[x,y];};
  const link=(p,q,flip)=>{const id=p.x+','+p.y+'>'+q.x+','+q.y;if(done.has(id))return;done.add(id);const A=base(p),B=base(q);const ta=pylTips(p.s),tb=pylTips(q.s);const okA=p.s===0||p.s===1,okB=q.s===0||q.s===1;if(!okA&&!okB)return;
    for(let k=0;k<5;k++){const sag=(14+((p.x*7+k*13)&7))*(k===4?.7:1),sw=Math.sin(tm*(1.5+wS*1.3)+p.x*.2+k*1.1)*(.7+wS*2.6);
      if(okA&&okB&&S&&k<4){const hA=-ta[k][1],hB=-tb[k][1],oxA=-S.len*S.dx*hA,oyA=-S.len*S.dy*hA,oxB=-S.len*S.dx*hB,oyB=-S.len*S.dy*hB;
        ctx.strokeStyle=`rgba(14,18,30,${(S.a*.18).toFixed(3)})`;ctx.beginPath();ctx.moveTo(A[0]+ta[k][0]+oxA,A[1]+oyA);ctx.quadraticCurveTo((A[0]+ta[k][0]+oxA+B[0]+tb[k][0]+oxB)/2+sw*.6,(A[1]+oyA+B[1]+oyB)/2+sag*.45,B[0]+tb[k][0]+oxB,B[1]+oyB);ctx.stroke();}
      ctx.strokeStyle=k===4?'rgba(30,26,22,0.75)':'rgba(18,14,10,0.85)';ctx.beginPath();
      if(okA&&okB){const x0=A[0]+ta[k][0],y0=A[1]+ta[k][1],x1=B[0]+tb[k][0],y1=B[1]+tb[k][1];ctx.moveTo(x0,y0);ctx.quadraticCurveTo((x0+x1)/2+sw,(y0+y1)/2+sag+Math.abs(sw)*.3,x1,y1);}
      else{// snapped: hangs from the good tower down to the ground part way along
        const[G,T,O]=okA?[A,ta,B]:[B,tb,A];const x0=G[0]+T[k][0],y0=G[1]+T[k][1],t=.28+k*.06,gx=G[0]+(O[0]-G[0])*t+T[k][0]*.5,gy=G[1]+(O[1]-G[1])*t;ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x0+(gx-x0)*.3+sw*.6,gy-4,gx,gy);}
      ctx.stroke();}};
  for(const o of list){const st=PYLM.get(o.key);if(!st)continue;const L=st.e.pyl,i=st.idx;if(L[i+1])link(L[i],L[i+1]);if(L[i-1])link(L[i-1],L[i]);}}

// ---------- v10.14 town power lines: pole-to-pole spans and a service drop to every building ----------
// The pole sprite's crossarm insulators sit at screen offsets (-9|-0.5|8, -49) from the pole's ground point.
const TP_TIPS=[[-9,-49],[-.5,-50],[8,-49]];
function drawTownWires(list,toS){if(!list.length)return;const done=new Set();
  const tm=performance.now()/1000,wS=typeof WX!=='undefined'?WX.wind:.35,S=typeof sunState==='function'?sunState():null;
  const base=p=>toS(p.x*16+8,p.y*16+8);
  const span=(p,q)=>{const id=p.x+','+p.y+'>'+q.x+','+q.y;if(done.has(id))return;done.add(id);const A=base(p),B=base(q);
    for(let k=0;k<3;k++){const x0=A[0]+TP_TIPS[k][0],y0=A[1]+TP_TIPS[k][1],x1=B[0]+TP_TIPS[k][0],y1=B[1]+TP_TIPS[k][1];const sw=Math.sin(tm*(1.9+wS*1.5)+p.x*.3+k)*(.5+wS*1.9);
      if(S&&!(p.cut&&k===((p.x+p.y)&1))){const ox=-S.len*S.dx*49,oy=-S.len*S.dy*49;ctx.strokeStyle=`rgba(14,18,30,${(S.a*.2).toFixed(3)})`;ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(A[0]+TP_TIPS[k][0]+ox,A[1]+oy);ctx.quadraticCurveTo((A[0]+B[0])/2+TP_TIPS[k][0]+ox+sw*.6,(A[1]+B[1])/2+oy+4,B[0]+TP_TIPS[k][0]+ox,B[1]+oy);ctx.stroke();}
      ctx.strokeStyle='rgba(18,14,10,0.85)';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(x0,y0);
      if(p.cut&&k===((p.x+p.y)&1)){// a snapped span hanging from one pole to the ground
        const gx=x0+(x1-x0)*.35,gy=A[1]+(B[1]-A[1])*.35;ctx.quadraticCurveTo(x0+(gx-x0)*.2+sw*.5,gy-6,gx,gy);}
      else ctx.quadraticCurveTo((x0+x1)/2+sw,(y0+y1)/2+7+k+Math.abs(sw)*.25,x1,y1);ctx.stroke();}};
  for(const o of list){const p=TPOLE.get(o.key);if(!p)continue;if(p.next)span(p,p.next);if(p.prev)span(p.prev,p);
    const A=base(p),x0=A[0]+TP_TIPS[1][0],y0=A[1]+TP_TIPS[1][1]+3;
    for(const[ax,ay,snap]of p.drops){const B=toS(ax*16,ay*16),x1=B[0],y1=B[1]-30;const sw=Math.sin(tm*(2.1+wS*1.4)+ax*.4)*(.35+wS*1.3);ctx.strokeStyle='rgba(14,10,8,0.9)';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(x0,y0);
      if(snap){const gx=x0+(x1-x0)*.4,gy=A[1]+(B[1]-A[1])*.4;ctx.quadraticCurveTo(x0+(gx-x0)*.15+sw*.5,gy-4,gx,gy);ctx.stroke();continue;}
      ctx.quadraticCurveTo((x0+x1)/2+sw,(y0+y1)/2+4,x1,y1);ctx.stroke();
      // weatherhead bracket where the drop meets the building
      ctx.fillStyle='#2a2420';ctx.fillRect(RP(x1-.6),RP(y1-.6),1.4,2.4);ctx.fillStyle='rgba(140,70,30,0.7)';ctx.fillRect(RP(x1-.4),RP(y1+.4),.8,1);}}}
