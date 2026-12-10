// ================= v10.5 SIGNS: weathered business signs over every non-home building =================
// board, paint, frame and emblem per kind. Painted lettering in the UI typeface, faded, with letters lost to the years.
const SIGNST={hospital:{bd:'#c8c2b0',tx:'#8a2a22',fr:'#4a4440',em:'cross'},market:{bd:'#9a3a2a',tx:'#ecdcaa',fr:'#3a2a22',em:'stripe'},police:{bd:'#2e3e58',tx:'#dcd4bc',fr:'#1e2430',em:'star'},
  store:{bd:'#c8b88a',tx:'#5a2a1e',fr:'#3a3028'},gas:{bd:'#b8b0a0',tx:'#a8321e',fr:'#3a3430',em:'drop'},clinic:{bd:'#d0ccbe',tx:'#2a6a4a',fr:'#4a4440',em:'cross2'},
  workshop:{bd:'#c8a02a',tx:'#1e1a16',fr:'#2a2420',em:'gear'},bunker:{bd:'#5a6038',tx:'#e0d8a0',fr:'#2a2e1c'},farm:{bd:'#7a6a52',tx:'#e8e0cc',fr:'#3a2e22',wood:1},
  yard:{bd:'#6a6a64',tx:'#e8e2d0',fr:'#2a2826'},
  motel:{bd:'#3e6c68',tx:'#f0dec0',fr:'#283e3c',em:'star'},church:{bd:'#dcd4c0',tx:'#4a3628',fr:'#3a2c22',wood:1,em:'cross2'},
  nursery:{bd:'#6e8458',tx:'#ece4cc',fr:'#324028',wood:1},ranger:{bd:'#5e442c',tx:'#e8d6a8',fr:'#2c1e14',wood:1,em:'star'},
  depot:{bd:'#8a4a34',tx:'#ece0c2',fr:'#342018',em:'stripe'},firestation:{bd:'#9e3226',tx:'#f2e2b8',fr:'#3a1c18',em:'star'},
  school:{bd:'#b8a888',tx:'#2c384a',fr:'#343028',em:'stripe'},factory:{bd:'#5a5c58',tx:'#e0b848',fr:'#242624',em:'gear'},
  trailerpark:{bd:'#a88c58',tx:'#2e2218',fr:'#382c20'},fieldhosp:{bd:'#c8c4b4',tx:'#982820',fr:'#3a3630',em:'cross'},
  raidercamp:{bd:'#4a3428',tx:'#d86a42',fr:'#1e1410'},railyard:{bd:'#784432',tx:'#e8dcc0',fr:'#2c1c14',em:'stripe'}};
function signTex(text,kind,LW,LH,seed){const S=SIGNST[kind]||SIGNST.store,sc=K*3;
  return pre('sg'+kind+'|'+text+'|'+LW+'|'+(UIF?1:0),Math.round(LW*sc),Math.round(LH*sc),g=>{g.scale(sc,sc);const r=mulberry(seed);
    // board: sheet metal panels (or planks), inside a darker frame
    rrect(g,.4,.4,LW-.8,LH-.8,.6,S.fr);rrect(g,1.2,1.2,LW-2.4,LH-2.4,.3,lgrad(g,0,0,0,LH,[dk(S.bd,1.08),S.bd,dk(S.bd,.82)]));
    if(S.wood){g.strokeStyle='rgba(30,20,12,0.55)';g.lineWidth=.3;for(let y=1.2+(LH-2.4)/3;y<LH-1.5;y+=(LH-2.4)/3){g.beginPath();g.moveTo(1.2,y);g.lineTo(LW-1.2,y);g.stroke();}
      g.strokeStyle='rgba(40,28,18,0.25)';for(let k=0;k<14;k++){const y=1.5+r()*(LH-3);g.beginPath();g.moveTo(1.2+r()*4,y);g.lineTo(LW-1.2-r()*4,y+(r()-.5)*.4);g.stroke();}}
    else{g.strokeStyle='rgba(20,14,10,0.35)';g.lineWidth=.25;for(let x=LW/3;x<LW-2;x+=LW/3){g.beginPath();g.moveTo(x,1.2);g.lineTo(x,LH-1.2);g.stroke();}}
    // emblem on the left, lettering in the rest
    let tx0=2.6;const ecx=2.4+LH*.38,ecy=LH/2,er=LH*.3;
    if(S.em){tx0=ecx+er+1.2;
      if(S.em==='cross'||S.em==='cross2'){g.fillStyle=S.em==='cross'?'#a82a22':'#2a6a4a';g.fillRect(ecx-er*.3,ecy-er,er*.6,er*2);g.fillRect(ecx-er,ecy-er*.3,er*2,er*.6);}
      else if(S.em==='star'){g.fillStyle='#c8a040';g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?er*.45:er;g.lineTo(ecx+Math.cos(a)*rr,ecy+Math.sin(a)*rr);}g.closePath();g.fill();g.strokeStyle='#5a4018';g.lineWidth=.25;g.stroke();}
      else if(S.em==='drop'){g.fillStyle='#a8321e';g.beginPath();g.moveTo(ecx,ecy-er);g.quadraticCurveTo(ecx+er,ecy+er*.2,ecx,ecy+er);g.quadraticCurveTo(ecx-er,ecy+er*.2,ecx,ecy-er);g.fill();}
      else if(S.em==='gear'){ell(g,ecx,ecy,er*.8,er*.8,'#1e1a16');g.fillStyle='#1e1a16';for(let k=0;k<8;k++){const a=k*Math.PI/4;g.fillRect(ecx+Math.cos(a)*er*.8-.4,ecy+Math.sin(a)*er*.8-.4,.8,.8);}ell(g,ecx,ecy,er*.32,er*.32,S.bd);}
      else if(S.em==='stripe'){tx0=2.6;g.fillStyle='#d8a838';g.fillRect(1.2,LH-3.2,LW-2.4,1.1);}}
    // lettering: squeezed to fit and faded; a letter or two gone (a ghost left behind), one hanging askew
    const fs=LH*.58;g.font='bold '+fs.toFixed(2)+'px '+(UIF?'DBUI':'sans-serif');g.textBaseline='middle';
    const avail=LW-tx0-2.4,wd=g.measureText(text).width,sx=Math.min(1,avail/wd);let x=tx0+(avail-wd*sx)/2;
    const lost=1+Math.floor(r()*(text.length-1)),hang=Math.floor(r()*text.length),lose2=r()<.15?1+Math.floor(r()*(text.length-1)):-1,ty=LH/2+(S.em==='stripe'?-.6:0);
    for(let i=0;i<text.length;i++){const ch=text[i],cw=g.measureText(ch).width*sx;
      g.save();g.translate(x,ty);g.scale(sx,1);
      if((i===lost||i===lose2)&&ch!==' '){g.fillStyle='rgba(0,0,0,0.12)';g.fillText(ch,0,0);}
      else{if(i===hang&&ch!==' '){g.translate(0,1);g.rotate(.4);}g.globalAlpha=.72+r()*.28;g.fillStyle='rgba(0,0,0,0.3)';g.fillText(ch,.25,.25);g.fillStyle=S.tx;g.fillText(ch,0,0);}
      g.restore();x+=cw;}
    g.globalAlpha=1;
    // weather: sun-fade, peeled paint, rust blooms and drips, bullet holes, grime along the bottom
    g.fillStyle='rgba(225,210,180,0.12)';g.fillRect(1.2,1.2,LW-2.4,LH*.5);
    for(let k=0;k<2+Math.floor(r()*2);k++){const px=2+r()*(LW-4),py=r()<.6?LH-2.6-r()*1.2:1.4+r()*1.2,w=1.2+r()*3.5,h=.6+r()*1.4;g.fillStyle=S.wood?'#5a4a38':'#6e6c66';g.beginPath();g.moveTo(px,py);g.lineTo(px+w,py+r()*.6);g.lineTo(px+w*.8,py+h);g.lineTo(px+.4,py+h*.7);g.closePath();g.fill();
      if(!S.wood){g.fillStyle='rgba(140,70,30,0.6)';g.fillRect(px+w*.3,py+h*.3,w*.4,h*.4);}}
    for(let k=0;k<5+Math.floor(r()*5);k++){const px=1+r()*(LW-2),py=(r()<.6?LH-1-r()*3:r()*LH),rr=.8+r()*2.2,gr=g.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,S.wood?'rgba(40,26,14,0.7)':'rgba(120,56,22,0.85)');gr.addColorStop(1,'rgba(120,56,22,0)');g.fillStyle=gr;g.fillRect(px-rr,py-rr,rr*2,rr*2);}
    if(!S.wood)for(let k=0;k<4;k++){const px=2+r()*(LW-4),py=1.5+r()*(LH*.5),len=2+r()*(LH-py);g.fillStyle=lgrad(g,px,py,px,py+len,['rgba(140,64,24,0.6)','rgba(140,64,24,0)']);g.fillRect(px,py,.35,len);}
    for(let k=0;k<Math.floor(r()*4);k++){const px=3+r()*(LW-6),py=2+r()*(LH-4);ell(g,px,py,.42,.42,'#120e0b');ell(g,px+.15,py+.1,.62,.62,null,'rgba(220,210,190,0.35)',.2);}
    g.fillStyle=lgrad(g,0,LH-3,0,LH,['rgba(30,20,12,0)','rgba(30,20,12,0.4)']);g.fillRect(1.2,LH-3,LW-2.4,1.8);
    for(const[bx,by]of[[2,2],[LW-2,2],[2,LH-2],[LW-2,LH-2]]){ell(g,bx,by,.5,.5,'#5a3a22');ell(g,bx-.12,by-.12,.2,.2,'rgba(220,180,140,0.4)');}
    // one corner bent or broken away
    if(r()<.35){const c=r()<.5;g.globalCompositeOperation='destination-out';g.beginPath();if(c){g.moveTo(LW,LH);g.lineTo(LW-2.5-r()*3,LH);g.lineTo(LW,LH-2-r()*3);}else{g.moveTo(0,0);g.lineTo(2.5+r()*3,0);g.lineTo(0,2+r()*3);}g.fill();g.globalCompositeOperation='source-over';}});}
// map the flat sign onto the facade over the door. Facing S/E: on the wall above the door; N/W: standing on the roof edge.
function drawBldSign(b,toS){const f=b.door[2],cs=b.doorCells;let cx=0,cy=0;for(const c of cs){cx+=c[0];cy+=c[1];}cx=cx/cs.length*16+8;cy=cy/cs.length*16+8;
  const span=(f==='N'||f==='S'?b.w:b.h)*16,LW=Math.round(Math.min(b.lm?54:40,span*.8)),LH=b.lm?13:10.5,zt=(f==='S'||f==='E')?(b.lm?43:40):(b.lm?47:44);
  // anchored to the wall the door is actually in (L and U shaped buildings have recessed doors)
  const d0=b.door;let wx,wy,ux,uy;if(f==='S'||f==='N'){wy=f==='S'?(d0[1]+1)*16+.6:d0[1]*16-.6;wx=cx-LW/2;ux=1;uy=.5;}else{wx=f==='E'?(d0[0]+1)*16+.6:d0[0]*16-.6;wy=cy+LW/2;ux=1;uy=-.5;}
  const[ox,oy0]=toS(wx,wy),oy=oy0-zt;const tex=signTex(b.sign,b.signk||b.kind,LW,LH,ihash(b.x0,b.y0,SEED+557));
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.transform(ux,uy,0,1,ox,oy);
  // two rusty brackets down to the wall top
  ctx.fillStyle='#2a2420';for(const bx of[LW*.18,LW*.82])ctx.fillRect(bx-.5,LH-1,1,Math.max(2,zt-32-LH+3));
  ctx.save();signSway(LW,LH,ihash(b.x0,b.y0,SEED+557),false);ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(1,1.4,LW,LH);ctx.drawImage(tex,0,0,LW,LH);ctx.restore();ctx.restore();}
// a scrapyard has no building: its name hangs on a gate sign over two posts at the front edge
function drawYardSign(p,toS){const LW=44,LH=11,zt=34,wx=(p.x0+p.w/2)*16-LW/2,wy=(p.y0+p.h)*16-8;const[ox,oy0]=toS(wx,wy),oy=oy0-zt;const tex=signTex(p.name.toUpperCase(),SIGNST[p.type]?p.type:'yard',LW,LH,ihash(p.x0,p.y0,SEED+559));
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.transform(1,.5,0,1,ox,oy);for(const bx of[2,LW-2]){ctx.fillStyle=OL;ctx.fillRect(bx-1.3,0,2.6,zt+1);ctx.fillStyle='#5a4a3a';ctx.fillRect(bx-.9,0,1.8,zt+.6);ctx.fillStyle='rgba(140,70,30,0.6)';ctx.fillRect(bx-.9,LH,1.8,3);}
  ctx.save();signSway(LW,LH,ihash(p.x0,p.y0,SEED+559),true);ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(1,1.4,LW,LH);ctx.drawImage(tex,0,0,LW,LH);ctx.restore();ctx.restore();}
