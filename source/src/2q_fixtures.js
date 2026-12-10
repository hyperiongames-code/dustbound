// ================= v10.6 FIXTURES: bathroom and kitchen pieces the art packs don't have =================
// Built with the vehicle painter (vctx: true 3D boxes projected iso, with its rust, fade and grime), so they share
// the wrecks' weathering. Tile centre = (0,0,0); +y faces the viewer's lower left (the room when backed onto a north wall).
const FIXSZ={toilet:[40,44,30],tub:[52,44,28],basin:[44,46,32],oven:[44,52,36],ksink:[52,50,33]};
const PORC=['#d8d2c0','#cfc8b2','#c8c4b8'],ENAM=['#c8c0a8','#a8b8a8','#c8a890','#b8b0a0'];
function fixHD(t,v){const S=FIXSZ[t],lw=S[0],lh=S[1],ay=S[2];v=v|0;
  const c=hdSprite('fx_'+t+v,lw,lh,g=>{const r=mulberry(8800+v*71+t.length*313),V=vctx(g,lw/2,ay,r,2);V.L=16;V.W=16;const P=V.P;
    const ellP=(cx,cy,rx,ry,z,n)=>{const a=[];for(let k=0;k<(n||20);k++){const q=k/(n||20)*6.2832;a.push([cx+Math.cos(q)*rx,cy+Math.sin(q)*ry,z]);}return a;};
    const shadow=(x0,x1,y0,y1)=>V.fill([[x0-1,y0-1,0],[x1+1,y0-1,0],[x1+1,y1+1,0],[x0-1,y1+1,0]],'rgba(0,0,0,0.28)');
    const stain=(pts,n)=>V.clip(pts,s=>{const[x,y,w,h]=V.bb(s);for(let k=0;k<n;k++){const px=x+r()*w,py=y+r()*h*.5,len=2+r()*h*.6;g.fillStyle=lgrad(g,px,py,px,py+len,['rgba(110,70,30,0.55)','rgba(110,70,30,0)']);g.fillRect(px,py,.5+r()*.6,len);}
      for(let k=0;k<n*2;k++){g.fillStyle=r()<.5?'rgba(40,30,20,0.35)':'rgba(255,250,235,0.25)';g.fillRect(x+r()*w,y+r()*h,.4+r()*.6,.3+r()*.4);}});
    const chips=(pts,n)=>V.clip(pts,s=>{const[x,y,w,h]=V.bb(s);for(let k=0;k<n;k++){const px=x+r()*w,py=y+r()*h,rr=.4+r()*1;ell(g,px,py,rr*1.3,rr*.8,'#2a2a2c');ell(g,px+.1,py+.1,rr*.7,rr*.45,'#6e3a1e');}});
    if(t==='toilet'){const pc=PORC[v%3];shadow(-5,5,-8,6);
      const tk=V.box(-5,5,-8,-4,8,17,pc,{rust:.35,lw:.5});stain(tk.S,3);chips(tk.S,2);
      V.box(-5.5,5.5,-8.4,-3.6,17,18,dk(pc,.95),{rust:.2,lw:.45});
      V.box(-2.4,2.4,-4,2.5,0,6,dk(pc,.92),{rust:.3,lw:.45});
      const rim=ellP(0,1.2,4.4,5.2,7.6),inn=ellP(0,1.4,3.1,3.9,7.7);V.face(ellP(0,1.2,4.4,5.2,5.8),dk(pc,.85),.5);
      for(let k=0;k<rim.length;k++){const a=rim[k],b=rim[(k+1)%rim.length];if(a[0]+a[1]<-1&&b[0]+b[1]<-1)continue;V.fill([[a[0],a[1],5.8],[b[0],b[1],5.8],b,a],dk(pc,.9));}
      V.face(rim,pc,.55);V.fill(inn,'#4a3a26');V.fill(ellP(.2,1.8,2,2.6,7.75),'#2e2418');
      // seat ring cracked and half gone, the lid propped against the tank
      V.line(ellP(0,1.2,3.8,4.6,7.9,16).slice(2,12),'#8a7a5a',.8);
      V.face([[-4,-3.6,8],[4,-3.6,8],[4,-3.2,16],[-4,-3.2,16]],dk('#8a7a5a',.9),.45);
      V.rod([[3,-6,17.2],[3.8,-4.5,18.4]],'#7a6e60',.4);}
    else if(t==='tub'){const pc=PORC[(v+1)%3];shadow(-9,9,-6,6);
      for(const[x,y]of[[-7.4,-4.6],[7.4,-4.6],[-7.4,4.6],[7.4,4.6]]){V.box(x-.9,x+.9,y-.9,y+.9,0,2.6,'#5a4a3a',{rust:.8,lw:.4});}
      const bd=V.box(-9,9,-5.6,5.6,2.4,10,pc,{rust:.45,lw:.55});stain(bd.S,6);stain(bd.F,2);chips(bd.S,3);
      V.box(-9.4,9.4,-6,6,10,10.8,dk(pc,1.02),{rust:.25,lw:.5});
      const inn=[[-7.6,-4.4,10.85],[7.6,-4.4,10.85],[7.6,4.4,10.85],[-7.6,4.4,10.85]];V.fill(inn,lgrad(g,...P(-7,0,11).slice(0,2),...P(7,0,11).slice(0,2),['#5a4a36','#7a6a50','#4a3c2c']));
      V.fill([[-7.6,-4.4,10.86],[7.6,-4.4,10.86],[7.6,-3.4,10.86],[-7.6,-3.4,10.86]],'rgba(0,0,0,0.35)');
      V.fill(ellP(-5.6,0,2.2,1.6,10.9),'#3a2a1a');V.fill(ellP(2,1,3.4,2,10.9),'rgba(140,120,80,0.45)');
      // tap and a long rust streak from it
      V.rod([[-8.6,0,10.8],[-8.6,0,13.6],[-7,0,13.6]],'#6a6458',.5);V.box(-9.4,-8,-1.4,1.4,13.4,14.2,'#7a6e60',{rust:1,lw:.35});
      V.clip(inn,s=>{const p=P(-7.4,0,10.9);g.fillStyle=lgrad(g,p[0],p[1],p[0]+7,p[1]+4,['rgba(130,62,22,0.7)','rgba(130,62,22,0)']);g.beginPath();g.ellipse(p[0]+3,p[1]+1.5,5,1.4,.45,0,6.283);g.fill();});}
    else if(t==='basin'){const wd=['#6a5a44','#5a6a5a','#7a6248'][v%3],pc=PORC[v%3];shadow(-5,5,-7,3);
      const cb=V.box(-5,5,-7,2.6,0,10.4,wd,{rust:.15,lw:.5});
      V.line([[-4.4,2.62,1],[-4.4,2.62,9.6]],'rgba(15,10,8,0.7)',.35);V.line([[0,2.62,1],[0,2.62,9.6]],'rgba(15,10,8,0.8)',.4);V.line([[4.4,2.62,1],[4.4,2.62,9.6]],'rgba(15,10,8,0.7)',.35);
      for(const x of[-1.2,1.2])V.box(x-.35,x+.35,2.6,3.1,6.4,7.4,'#3a2e24',{rust:0,lw:.3});
      // one door hanging off its hinge
      if(r()<.6)V.face([[0.2,2.7,.6],[4.4,4.6,1.4],[4.4,4.6,9.6],[0.2,2.7,9.6]],dk(wd,.8),.45);
      V.fill([[-5,-7,0],[5,-7,0],[5,2.6,0],[-5,2.6,0]],'rgba(0,0,0,0)');stain(cb.S,3);
      V.box(-5.6,5.6,-7.6,3.2,10.4,11.6,pc,{rust:.25,lw:.5});const bw=ellP(0,-1.6,3.4,2.8,11.65);V.fill(bw,'#5a4a36');V.fill(ellP(.3,-1.2,2.2,1.8,11.7),'#3a2c1e');
      V.rod([[0,-6.4,11.6],[0,-6.4,14.2],[0,-4.6,14.2],[0,-4.6,13.2]],'#7a7064',.55);for(const x of[-2.2,2.2])V.box(x-.6,x+.6,-7,-5.8,11.6,12.8,'#8a8070',{rust:.8,lw:.3});}
    else if(t==='oven'){const ec=ENAM[v%4];shadow(-7,7,-8,4);
      const ob=V.box(-7,7,-8,3.6,0,14.6,ec,{rust:.8,lw:.55});stain(ob.S,5);chips(ob.S,4);chips(ob.F,2);
      // oven door with a smoked window and bar handle, a drawer below
      V.face([[-5.6,3.62,3.6],[5.6,3.62,3.6],[5.6,3.62,11.4],[-5.6,3.62,11.4]],dk(ec,.92),.45);
      V.glass([[-4,3.66,6],[4,3.66,6],[4,3.66,10],[-4,3.66,10]],r()<.5);
      V.rod([[-4.6,4.2,12.4],[4.6,4.2,12.4]],'#8a8478',.55);
      V.line([[-6.4,3.63,2.6],[6.4,3.63,2.6]],'rgba(15,10,8,0.7)',.4);
      // hob: four burners, one grate missing; backsplash panel with knobs
      for(const[x,y]of[[-3.4,-5],[3.4,-5],[-3.4,0.4],[3.4,0.4]]){V.fill(ellP(x,y,2.2,2.2,14.62),'#1e1a16');if(r()<.8)V.line(ellP(x,y,1.6,1.6,14.7,10).concat([ellP(x,y,1.6,1.6,14.7,10)[0]]),'#4a4440',.45);}
      V.box(-7,7,-8,-6.8,14.6,20,dk(ec,.95),{rust:.9,lw:.5});for(const x of[-4.8,-1.6,1.6,4.8])V.box(x-.6,x+.6,-6.8,-6.1,16.6,17.8,'#2a2622',{rust:0,lw:.3});
      if(r()<.6)V.box(1.6,5.2,-4.4,-1.2,14.6,16.4,'#4a4440',{rust:1.2,lw:.4});}
    else if(t==='ksink'){const cc=['#7a6a4e','#6a7a6a','#8a6a4a','#a89c86'][v%4],top=['#a89c80','#8a9a8a','#b8a888'][v%3];shadow(-8,8,-8,3.6);
      const cb=V.box(-8,8,-8,3.2,0,11,cc,{rust:.2,lw:.55});stain(cb.S,4);
      for(const x of[-2.8,2.8])V.line([[x,3.22,1],[x,3.22,8.2]],'rgba(15,10,8,0.8)',.4);V.line([[-7.6,3.22,8.6],[7.6,3.22,8.6]],'rgba(15,10,8,0.7)',.35);
      for(const x of[-5.4,0,5.4]){V.box(x-.5,x+.5,3.2,3.7,9.4,10.1,'#3a2e24',{rust:0,lw:.3});V.box(x-.4,x+.4,3.2,3.6,5.4,6.2,'#3a2e24',{rust:0,lw:.3});}
      if(r()<.5){V.fill([[2.9,3.25,1],[7.5,3.25,1],[7.5,3.25,8],[2.9,3.25,8]],'#120e0b');V.face([[2.9,3.3,1],[5.4,6.4,1.4],[5.4,6.4,8],[2.9,3.3,8]],dk(cc,.78),.45);}
      const tp=V.box(-8.6,8.6,-8.6,3.8,11,12.2,top,{rust:.15,lw:.5});
      V.clip(tp.T,s=>{const[x,y,w,h]=V.bb(s);g.strokeStyle='rgba(20,14,10,0.5)';g.lineWidth=.3;g.beginPath();g.moveTo(x+w*.6,y+h*.2);g.lineTo(x+w*.7,y+h*.55);g.lineTo(x+w*.62,y+h*.9);g.stroke();});
      V.fill([[-6.4,-6,12.25],[-0.4,-6,12.25],[-0.4,1.4,12.25],[-6.4,1.4,12.25]],'#5e5e5a');V.fill([[-5.8,-5.4,12.28],[-1,-5.4,12.28],[-1,.8,12.28],[-5.8,.8,12.28]],'#2e2a26');
      V.rod([[-3.4,-7.6,12.2],[-3.4,-7.6,15.8],[-3.4,-5.2,15.8],[-3.4,-5.2,14.8]],'#7a7064',.55);
      // a pot and a cracked plate left on the side
      V.box(2,5.4,-5.6,-2.4,12.2,14.4,'#4a4440',{rust:1,lw:.4});V.fill(ellP(4,1.6,2.2,1.6,12.3),'#c8c0b0');V.line([[3,1.2,12.35],[5,2,12.35]],'#5a5048',.3);}
  },0,1);c.ax=lw/2;c.ay=ay;return c;}
function drawFixture(o,sx,sy,a){const s=fixHD(o.t,o.v%4),sc=.72;if(a<1)ctx.globalAlpha=a;const y=RP(sy-s.ay*sc);ctx.drawImage(s,RP(sx-s.ax*sc),y,s.lw*sc,s.lh*sc);ctx.globalAlpha=1;return{top:y+4};}
