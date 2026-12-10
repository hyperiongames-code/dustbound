// ================= UI =================
const menus=[];
// click a row once to select it, again to use it; hover-select lists confirm on the first click
const pickZ=(o,i,hov)=>hov?{hover:()=>{if(o.sel!==i){o.sel=i;sfx('ui');}},click:()=>{o.sel=i;INJ.confirm=1;}}:{click:()=>{if(o.sel===i)INJ.confirm=1;else{o.sel=i;sfx('ui');}}};
function openMenu(m){menus.push(m);sfx('ui');}
function closeMenu(){const m=menus.pop();if(m&&m.onClose)m.onClose();sfx('ui');}

// ---- v10.94 multi-theme hand-inked GUI skin system (6 weathered, low-saturation wasteland styles) ----
const HUD_NAMES=['Full','Compact','Minimal','Hidden'];
const UI_THEMES=[
  {name:'Wasteland',style:'metal',tex:'metal',hudA:.80,panelA:.92,ch:[1.2,2,2.6],
    bg:[[40,34,27],[24,20,15],[15,12,9]],hdr:['rgba(72,56,38,0.94)','rgba(48,37,25,0.96)','rgba(33,25,17,0.97)'],
    ink:'#140f0a',rim:'rgba(148,118,80,0.72)',rimH:'rgba(134,106,72,0.58)',br:'#947852',
    acc:'#d6b668',accHi:'#ead49a',title:'#dfc078',riv:'#846d50',rivHi:'#d4be96',
    pat1:'rgba(118,62,28,0.11)',pat2:'rgba(8,5,3,0.22)',hi:'rgba(236,214,176,0.18)',
    selBg:['rgba(92,72,44,0.90)','rgba(64,50,30,0.93)','rgba(46,35,20,0.95)'],selRim:'rgba(214,182,104,0.52)',
    rowA:'rgba(25,20,16,0.78)',rowB:'rgba(33,27,21,0.78)',
    tabOn:['rgba(104,82,52,0.95)','rgba(72,56,35,0.96)','rgba(50,38,24,0.96)'],tabOff:['rgba(38,31,24,0.84)','rgba(24,19,15,0.86)'],
    well:['rgba(15,12,9,0.92)','rgba(23,19,14,0.92)'],wellSel:['rgba(84,66,40,0.93)','rgba(54,42,24,0.95)'],wellRim:'rgba(92,74,54,0.52)',
    scr:['#a88b5e','#806644','#5a462e'],dock:['rgba(23,19,14,0.88)','rgba(13,10,8,0.94)'],
    keyBg:['#e4dbc6','#ccc1a8','#afa38a'],keyLip:'#756a58',keyInk:'#1a140e',keyHi:'rgba(250,245,232,0.68)'},
  {name:'Dusty Amber',style:'crt',tex:'scanA',hudA:.78,panelA:.90,ch:[0.8,1.5,2.2],
    bg:[[36,29,19],[23,18,12],[14,11,7]],hdr:['rgba(72,54,30,0.92)','rgba(48,36,20,0.94)','rgba(31,23,13,0.96)'],
    ink:'#110c07',rim:'rgba(164,126,72,0.68)',rimH:'rgba(148,112,64,0.58)',br:'#b48e54',
    acc:'#cca25c',accHi:'#e2c68c',title:'#d6b06e',riv:'#947448',rivHi:'#d6bc8a',
    pat1:'rgba(148,104,48,0.09)',pat2:'rgba(12,8,4,0.24)',hi:'rgba(226,196,138,0.18)',
    selBg:['rgba(94,70,36,0.88)','rgba(66,48,24,0.91)','rgba(46,33,16,0.94)'],selRim:'rgba(204,162,92,0.62)',
    rowA:'rgba(24,18,12,0.78)',rowB:'rgba(32,25,17,0.78)',
    tabOn:['rgba(96,72,38,0.94)','rgba(64,48,25,0.96)','rgba(44,32,17,0.96)'],tabOff:['rgba(33,26,17,0.84)','rgba(20,15,10,0.88)'],
    well:['rgba(15,11,7,0.92)','rgba(23,18,12,0.92)'],wellSel:['rgba(84,62,32,0.93)','rgba(54,40,20,0.95)'],wellRim:'rgba(134,102,58,0.50)',
    scr:['#b89258','#8c6c3e','#5e4828'],dock:['rgba(24,18,12,0.88)','rgba(13,10,6,0.94)'],
    keyBg:['#382c1d','#271e13','#19130c'],keyLip:'#624d30',keyInk:'#d8ba82',keyHi:'rgba(222,192,136,0.34)'},
  {name:'Olive Drab',style:'tact',tex:'scanG',hudA:.78,panelA:.90,ch:[0.8,1.8,2.4],
    bg:[[33,37,29],[21,24,18],[13,15,11]],hdr:['rgba(54,62,46,0.94)','rgba(37,43,31,0.95)','rgba(24,28,20,0.96)'],
    ink:'#0c0e0a',rim:'rgba(112,126,96,0.68)',rimH:'rgba(98,112,84,0.58)',br:'#80926e',
    acc:'#9cb084',accHi:'#c4d2ae',title:'#b2c298',riv:'#6e7a60',rivHi:'#b8c4a6',
    pat1:'rgba(102,122,78,0.09)',pat2:'rgba(8,10,6,0.24)',hi:'rgba(202,216,184,0.16)',
    selBg:['rgba(68,78,56,0.88)','rgba(48,56,40,0.91)','rgba(33,39,27,0.94)'],selRim:'rgba(156,176,132,0.58)',
    rowA:'rgba(20,23,17,0.78)',rowB:'rgba(27,31,23,0.78)',
    tabOn:['rgba(72,82,60,0.94)','rgba(49,57,41,0.96)','rgba(34,40,28,0.96)'],tabOff:['rgba(28,32,24,0.84)','rgba(17,20,14,0.88)'],
    well:['rgba(13,15,11,0.92)','rgba(21,24,18,0.92)'],wellSel:['rgba(60,70,50,0.93)','rgba(39,46,32,0.95)'],wellRim:'rgba(94,106,80,0.50)',
    scr:['#92a47c','#6c7c5c','#48543e'],dock:['rgba(20,23,17,0.88)','rgba(11,13,9,0.94)'],
    keyBg:['#292f24','#1d2219','#131610'],keyLip:'#4a5440',keyInk:'#c2cea8',keyHi:'rgba(196,210,176,0.32)'},
  {name:'Weathered Slate',style:'vault',tex:'chrome',hudA:.80,panelA:.92,ch:[1.4,2.4,3.2],
    bg:[[35,39,43],[22,25,28],[14,16,18]],hdr:['rgba(54,62,70,0.95)','rgba(38,44,50,0.96)','rgba(25,30,34,0.97)'],
    ink:'#0c0f12',rim:'rgba(114,132,144,0.70)',rimH:'rgba(100,116,128,0.58)',br:'#7e92a0',
    acc:'#9ab0be',accHi:'#c6d6e0',title:'#b2c4d0',riv:'#76848e',rivHi:'#c4d0d8',
    pat1:'rgba(102,126,144,0.09)',pat2:'rgba(8,10,12,0.24)',hi:'rgba(208,220,228,0.18)',
    selBg:['rgba(64,78,88,0.90)','rgba(45,56,64,0.93)','rgba(31,39,45,0.95)'],selRim:'rgba(154,176,190,0.58)',
    rowA:'rgba(21,24,27,0.78)',rowB:'rgba(28,32,36,0.78)',
    tabOn:['rgba(70,84,94,0.95)','rgba(48,58,66,0.96)','rgba(34,41,47,0.96)'],tabOff:['rgba(29,33,37,0.84)','rgba(18,21,24,0.88)'],
    well:['rgba(13,15,17,0.92)','rgba(21,24,27,0.92)'],wellSel:['rgba(56,68,78,0.93)','rgba(37,46,53,0.95)'],wellRim:'rgba(92,106,116,0.52)',
    scr:['#94a8b6','#6c7e8c','#4a5862'],dock:['rgba(21,24,27,0.88)','rgba(12,14,16,0.94)'],
    keyBg:['#cfd6da','#b2bcc2','#909ba2'],keyLip:'#5e6870',keyInk:'#14181c',keyHi:'rgba(238,244,248,0.70)'},
  {name:'Rusted Iron',style:'hazard',tex:'rust',hudA:.83,panelA:.93,ch:[1.0,1.8,2.4],
    bg:[[38,29,25],[24,18,16],[15,11,10]],hdr:['rgba(74,44,35,0.95)','rgba(50,30,24,0.96)','rgba(33,20,16,0.97)'],
    ink:'#120b09',rim:'rgba(148,92,72,0.70)',rimH:'rgba(132,82,64,0.58)',br:'#9e624c',
    acc:'#c28264',accHi:'#deb298',title:'#cf9274',riv:'#7e584a',rivHi:'#cca492',
    pat1:'rgba(136,64,38,0.13)',pat2:'rgba(10,6,5,0.26)',hi:'rgba(232,196,178,0.16)',
    selBg:['rgba(90,52,38,0.90)','rgba(64,36,27,0.93)','rgba(44,25,18,0.95)'],selRim:'rgba(194,130,100,0.56)',
    rowA:'rgba(25,18,16,0.80)',rowB:'rgba(33,24,21,0.80)',
    tabOn:['rgba(94,56,42,0.95)','rgba(66,38,28,0.96)','rgba(45,26,19,0.96)'],tabOff:['rgba(35,26,22,0.86)','rgba(22,16,14,0.88)'],
    well:['rgba(15,11,10,0.92)','rgba(24,18,16,0.92)'],wellSel:['rgba(80,46,34,0.93)','rgba(52,30,22,0.95)'],wellRim:'rgba(116,74,58,0.52)',
    scr:['#b2765c','#845440','#58382a'],dock:['rgba(24,17,15,0.90)','rgba(13,9,8,0.95)'],
    keyBg:['#362823','#251b17','#18110f'],keyLip:'#624236',keyInk:'#d8b49e',keyHi:'rgba(224,184,162,0.32)'},
  {name:'Field Ledger',style:'journal',tex:'paper',hudA:.85,panelA:.94,ch:[0.6,1.2,1.6],
    bg:[[50,40,30],[36,28,21],[24,19,14]],hdr:['rgba(80,63,44,0.96)','rgba(58,45,31,0.97)','rgba(40,31,21,0.97)'],
    ink:'#17110b',rim:'rgba(168,146,112,0.74)',rimH:'rgba(152,130,98,0.64)',br:'#a8926e',
    acc:'#cbb88e',accHi:'#e4d6b4',title:'#d8c69e',riv:'#988260',rivHi:'#dccaa6',
    pat1:'rgba(136,108,70,0.10)',pat2:'rgba(18,12,7,0.20)',hi:'rgba(242,226,196,0.18)',
    selBg:['rgba(96,76,52,0.90)','rgba(70,55,37,0.93)','rgba(49,38,26,0.95)'],selRim:'rgba(203,184,142,0.58)',
    rowA:'rgba(34,27,20,0.78)',rowB:'rgba(43,34,25,0.78)',
    tabOn:['rgba(102,82,56,0.96)','rgba(74,58,39,0.96)','rgba(52,41,27,0.96)'],tabOff:['rgba(44,35,26,0.84)','rgba(29,23,17,0.88)'],
    well:['rgba(22,17,13,0.90)','rgba(32,25,18,0.90)'],wellSel:['rgba(86,68,46,0.93)','rgba(58,45,30,0.95)'],wellRim:'rgba(136,114,84,0.56)',
    scr:['#baa47c','#907c5a','#66563e'],dock:['rgba(35,27,20,0.90)','rgba(21,16,12,0.95)'],
    keyBg:['#e6dcc6','#d2c5aa','#b6a88c'],keyLip:'#7d6e56',keyInk:'#20170f',keyHi:'rgba(248,243,230,0.75)'}
];
function uiTheme(){return UI_THEMES[(SETTINGS.theme|0)%UI_THEMES.length]||UI_THEMES[0];}
const _uiPats={};
function uiTex(kind){
  kind=kind||uiTheme().tex;
  if(_uiPats[kind])return _uiPats[kind];
  const c=mk(128,128,g=>{
    const r=mulberry(9021+kind.charCodeAt(0)*37);
    if(kind==='scanA'||kind==='scanG'){
      const col=kind==='scanA'?'204,162,92':'148,168,122';
      // horizontal CRT scanlines (subtle & dusty)
      for(let y=0;y<128;y+=4){
        g.fillStyle=`rgba(0,0,0,0.16)`;g.fillRect(0,y,128,1.5);
        g.fillStyle=`rgba(${col},0.032)`;g.fillRect(0,y+2,128,1);
      }
      // subtle reticle grid
      g.fillStyle=`rgba(${col},0.04)`;
      for(let i=0;i<128;i+=32){g.fillRect(0,i,128,1);g.fillRect(i,0,1,128);}
      for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){g.fillStyle=`rgba(${col},0.09)`;g.fillRect(x-2,y,5,1);g.fillRect(x,y-2,1,5);}
    }else if(kind==='chrome'){
      // muted brushed steel streaks
      for(let y=0;y<128;y+=2){
        g.fillStyle=r()<.5?`rgba(196,210,220,${0.018+r()*0.026})`:`rgba(8,10,14,${0.025+r()*0.035})`;
        g.fillRect(0,y,128,1);
      }
      g.fillStyle='rgba(140,162,178,0.035)';g.fillRect(0,63,128,1);g.fillRect(63,0,1,128);
      for(let i=0;i<24;i++){const x=r()*128,y=r()*128,l=8+r()*22;g.fillStyle='rgba(206,220,230,0.045)';g.fillRect(x,y,l,.8);}
    }else if(kind==='paper'){
      // warm woven parchment / leather cross-hatch grain
      for(let y=0;y<128;y+=3){g.fillStyle=`rgba(255,238,200,${0.015+r()*0.025})`;g.fillRect(0,y,128,1);}
      for(let x=0;x<128;x+=4){g.fillStyle=`rgba(22,14,8,${0.015+r()*0.025})`;g.fillRect(x,0,1,128);}
      for(let i=0;i<14;i++){const x=r()*128,y=r()*128,rad=10+r()*20;const gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'rgba(176,136,78,0.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2);}
      for(let i=0;i<70;i++){g.fillStyle=r()<.5?'rgba(250,230,188,0.05)':'rgba(24,14,6,0.07)';g.fillRect(r()*128,r()*128,1.5,1);}
    }else{
      // metal & rust: brushed steel grain + cross-seam + rust/grime clouds + scratches
      const rustMode=kind==='rust';
      for(let y=0;y<128;y+=2){
        g.fillStyle=r()<.5?`rgba(255,234,196,${0.015+r()*0.025})`:`rgba(6,4,2,${0.025+r()*0.045})`;
        g.fillRect(0,y,128,1);
      }
      g.fillStyle='rgba(0,0,0,0.065)';g.fillRect(0,63,128,1);g.fillRect(63,0,1,128);
      g.fillStyle='rgba(240,210,160,0.035)';g.fillRect(0,64,128,1);g.fillRect(64,0,1,128);
      for(let i=0;i<(rustMode?26:18);i++){
        const x=r()*128,y=r()*128,rad=8+r()*18;
        const gr=g.createRadialGradient(x,y,0,x,y,rad);
        gr.addColorStop(0,r()<(rustMode?.75:.6)?(rustMode?'rgba(182,66,28,0.12)':'rgba(138,68,28,0.08)'):'rgba(12,8,5,0.12)');
        gr.addColorStop(1,'rgba(0,0,0,0)');
        g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2);
      }
      g.lineWidth=.75;
      for(let i=0;i<(rustMode?48:36);i++){
        const x=r()*128,y=r()*128,l=4+r()*14,a=(r()-.5)*.7;
        g.strokeStyle=r()<.55?'rgba(245,222,178,0.06)':'rgba(8,5,3,0.13)';
        g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();
      }
      for(let i=0;i<90;i++){g.fillStyle=r()<.4?'rgba(235,205,155,0.05)':'rgba(8,5,3,0.11)';g.fillRect(r()*128,r()*128,1.2,1.2);}
    }
  });
  return _uiPats[kind]=ctx.createPattern(c,'repeat');
}
function uiChamfer(x,y,w,h,c){
  c=Math.min(c,w*.25,h*.25);
  ctx.beginPath();
  ctx.moveTo(x+c,y);ctx.lineTo(x+w-c,y);ctx.lineTo(x+w,y+c);ctx.lineTo(x+w,y+h-c);
  ctx.lineTo(x+w-c,y+h);ctx.lineTo(x+c,y+h);ctx.lineTo(x,y+h-c);ctx.lineTo(x,y+c);
  ctx.closePath();
}
function uiRivet(x,y,r,th){
  r=r||1;th=th||uiTheme();
  ctx.fillStyle='rgba(8,5,3,0.78)';ctx.beginPath();ctx.arc(x+.2,y+.25,r+.35,0,7);ctx.fill();
  ctx.fillStyle=th.riv;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  ctx.fillStyle=th.rivHi;ctx.beginPath();ctx.arc(x-r*.3,y-r*.3,r*.42,0,7);ctx.fill();
}
function uiBrackets(x,y,w,h,len,col,th){
  th=th||uiTheme();
  const L=Math.min(len||6,w*.22,h*.28),t=th.style==='crt'||th.style==='tact'?1:1.25;
  ctx.save();ctx.lineCap='butt';ctx.lineJoin='miter';
  const drawC=(cx,cy,dx,dy)=>{
    if(th.style==='crt'||th.style==='tact'){
      // glowing scope/reticle corner brackets
      ctx.strokeStyle=th.ink;ctx.lineWidth=t+1;ctx.beginPath();ctx.moveTo(cx+dx*L,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy+dy*L);ctx.stroke();
      ctx.strokeStyle=col||th.br;ctx.lineWidth=t;ctx.stroke();
      if(th.style==='tact'){ctx.fillStyle=th.accHi;ctx.fillRect(cx+dx*2.2-.4,cy+dy*2.2-.4,.9,.9);}
    }else if(th.style==='journal'){
      // double-ruled corner book-clasp triangle
      ctx.fillStyle=col||th.br;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+dx*L,cy);ctx.lineTo(cx,cy+dy*L);ctx.closePath();ctx.fill();
      ctx.strokeStyle=th.ink;ctx.lineWidth=.65;ctx.stroke();
      ctx.fillStyle=th.accHi;ctx.fillRect(cx+dx*1.4-.4,cy+dy*1.4-.4,.8,.8);
    }else{
      ctx.strokeStyle=th.ink;ctx.lineWidth=t+1.1;ctx.beginPath();
      ctx.moveTo(cx+dx*L,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy+dy*L);ctx.stroke();
      ctx.strokeStyle=col||th.br;ctx.lineWidth=t;ctx.stroke();
      ctx.fillStyle='rgba(255,244,220,0.45)';ctx.fillRect(cx-(dx<0?t*.5:0),cy-(dy<0?t*.5:0),t*.7,t*.7);
    }
  };
  drawC(x+.5,y+.5,1,1);drawC(x+w-.5,y+.5,-1,1);drawC(x+.5,y+h-.5,1,-1);drawC(x+w-.5,y+h-.5,-1,-1);
  ctx.restore();
}
function uiSeam(x,y,w,diamond){
  const th=uiTheme();
  R(x,y,w,.6,'rgba(8,6,4,0.72)');R(x,y+.6,w,.5,th.hi);
  if(diamond&&w>30){const mx=x+w/2;ctx.fillStyle=th.br;ctx.beginPath();ctx.moveTo(mx,y-1.3);ctx.lineTo(mx+2.2,y+.3);ctx.lineTo(mx,y+1.9);ctx.lineTo(mx-2.2,y+.3);ctx.closePath();ctx.fill();ctx.strokeStyle=th.ink;ctx.lineWidth=.45;ctx.stroke();}
}
function uiFrame(x,y,w,h,opt){
  opt=opt||{};const th=uiTheme();
  const a=opt.alpha!==undefined?opt.alpha:(opt.hud?th.hudA:th.panelA),hud=!!opt.hud;
  const c=opt.ch!==undefined?opt.ch:(h<13?th.ch[0]:hud?th.ch[1]:th.ch[2]);
  ctx.save();
  // soft drop shadow
  uiChamfer(x+(hud?1:1.8),y+(hud?1.5:2.4),w,h,c);
  ctx.fillStyle=hud?'rgba(4,3,2,0.42)':'rgba(4,3,2,0.54)';ctx.fill();
  // translucent themed gradient body
  uiChamfer(x,y,w,h,c);
  const a0=clamp(a-.03,0,1),a1=clamp(a+.02,0,1),a2=clamp(a+.05,0,1),B=th.bg;
  ctx.fillStyle=lgrad(ctx,0,y,0,y+h,[`rgba(${B[0][0]},${B[0][1]},${B[0][2]},${a0})`,`rgba(${B[1][0]},${B[1][1]},${B[1][2]},${a1})`,`rgba(${B[2][0]},${B[2][1]},${B[2][2]},${a2})`]);
  ctx.fill();
  // clipped interior texture, corner patina & bevel lighting
  ctx.save();ctx.clip();
  ctx.save();ctx.translate(x,y);ctx.scale(.5,.5);ctx.fillStyle=uiTex(th.tex);ctx.fillRect(0,0,w*2,h*2);ctx.restore();
  ctx.fillStyle=lgrad(ctx,0,y,0,y+Math.min(h*.45,26),['rgba(255,244,220,0.06)','rgba(255,244,220,0)']);
  ctx.fillRect(x,y,w,Math.min(h*.45,26));
  if(w>=36&&h>=16){
    const r1=Math.min(w,h)*.65;
    const g1=ctx.createRadialGradient(x+w-2,y+2,0,x+w-2,y+2,r1);
    g1.addColorStop(0,th.pat1);g1.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g1;ctx.fillRect(x+w-r1,y,r1,r1);
    const g2=ctx.createRadialGradient(x+2,y+h-2,0,x+2,y+h-2,r1);
    g2.addColorStop(0,th.pat2);g2.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g2;ctx.fillRect(x,y+h-r1,r1,r1);
  }
  if(opt.accent){R(x,y,w,1.4,opt.accent);R(x,y,1.4,h,opt.accent);}
  // title header plaque
  if(opt.title){
    const hh=11;
    ctx.fillStyle=lgrad(ctx,0,y,0,y+hh,th.hdr);ctx.fillRect(x,y,w,hh);
    R(x,y+.8,w,.6,th.hi);
    if(th.style==='hazard'){
      // diagonal hazard caution stripes on right end of header
      ctx.save();ctx.beginPath();ctx.rect(x+w-24,y+1,22,hh-1.5);ctx.clip();
      ctx.strokeStyle='rgba(240,152,58,0.28)';ctx.lineWidth=2.2;
      for(let i=-4;i<28;i+=5){ctx.beginPath();ctx.moveTo(x+w-24+i,y+hh);ctx.lineTo(x+w-24+i+6,y);ctx.stroke();}
      ctx.restore();
    }else if(th.style==='crt'||th.style==='tact'){
      // terminal status pips on right end of header
      for(let i=0;i<3;i++)R(x+w-14+i*3.5,y+4.2,2,2.2,i===2?th.acc:'rgba(255,255,255,0.18)');
    }else{
      ctx.strokeStyle=th.hi;ctx.lineWidth=.7;
      for(let i=0;i<3;i++){const hx=x+w-11+i*3;ctx.beginPath();ctx.moveTo(hx,y+2);ctx.lineTo(hx-3,y+hh-2);ctx.stroke();}
    }
    R(x,y+hh,w,.9,th.ink);R(x,y+hh+.9,w,.6,th.rim);
  }
  R(x+c,y+.7,w-c*2,.6,th.hi);
  R(x+.7,y+c,.5,h-c*2,'rgba(255,244,220,0.08)');
  R(x+c,y+h-1.2,w-c*2,.7,'rgba(0,0,0,0.52)');
  R(x+w-1.2,y+c,.7,h-c*2,'rgba(0,0,0,0.42)');
  ctx.restore();
  // inner themed rim + outer hand-inked outline
  uiChamfer(x+.8,y+.8,w-1.6,h-1.6,Math.max(.4,c-.5));
  ctx.strokeStyle=opt.border||(hud?th.rimH:th.rim);
  ctx.lineWidth=th.style==='journal'?.85:.7;ctx.stroke();
  if(th.style==='journal'&&w>=40&&h>=18){
    uiChamfer(x+2.2,y+2.2,w-4.4,h-4.4,.8);ctx.strokeStyle='rgba(235,208,136,0.22)';ctx.lineWidth=.45;ctx.stroke();
  }
  uiChamfer(x,y,w,h,c);
  ctx.strokeStyle=th.ink;ctx.lineWidth=1;ctx.stroke();
  // hardware scaled to plate size & style
  const noRiv=th.style==='crt'||th.style==='tact'||th.style==='journal';
  if(w>=54&&h>=22){
    uiBrackets(x,y,w,h,hud?4.5:6,opt.border||th.br,th);
    if(!noRiv){const pad=hud?3:3.5,rv=hud?.8:1;uiRivet(x+pad,y+pad,rv,th);uiRivet(x+w-pad,y+pad,rv,th);uiRivet(x+pad,y+h-pad,rv,th);uiRivet(x+w-pad,y+h-pad,rv,th);}
  }else if(w>=24&&h>=13){
    if(noRiv){uiBrackets(x,y,w,h,3,opt.border||th.br,th);}
    else{const pad=2.5;uiRivet(x+pad,y+pad,.75,th);uiRivet(x+w-pad,y+pad,.75,th);uiRivet(x+pad,y+h-pad,.75,th);uiRivet(x+w-pad,y+h-pad,.75,th);}
  }else if(w>=20&&h>=9){
    if(noRiv){R(x+1.5,y+2,1.1,h-4,opt.border||th.br);R(x+w-2.6,y+2,1.1,h-4,opt.border||th.br);}
    else{uiRivet(x+2.4,y+h/2,.65,th);uiRivet(x+w-2.4,y+h/2,.65,th);}
  }
  ctx.restore();
  if(opt.title)txt(opt.title,x+7,y+3,th.title,1,th.ink);
}
function panel(x,y,w,h,title,opt){const th=uiTheme();uiFrame(x,y,w,h,Object.assign({alpha:th.panelA,title:title||null},opt));}
function plate(x,y,w,h,opt){const th=uiTheme();uiFrame(x,y,w,h,Object.assign({alpha:th.hudA,hud:1},opt));}
function uiRow(x,y,w,h,sel,acc,alt){
  const th=uiTheme();ctx.save();
  uiChamfer(x,y,w,h,1.2);
  if(sel){
    ctx.fillStyle=lgrad(ctx,0,y,0,y+h,th.selBg);ctx.fill();
    ctx.save();ctx.clip();
    R(x,y+.5,w,.7,th.hi);R(x,y+h-1,w,1,'rgba(8,5,3,0.45)');
    R(x,y,2.5,h,acc||th.acc);R(x+2.5,y,.5,h,th.hi);
    R(x+w-2,y+2.5,1,h-5,th.selRim);
    ctx.restore();
    uiChamfer(x+.5,y+.5,w-1,h-1,.9);ctx.strokeStyle=th.selRim;ctx.lineWidth=.6;ctx.stroke();
    uiChamfer(x,y,w,h,1.2);ctx.strokeStyle=th.ink;ctx.lineWidth=.8;ctx.stroke();
  }else{
    ctx.fillStyle=alt?th.rowB:th.rowA;ctx.fill();
    ctx.save();ctx.clip();
    R(x,y+.5,w,.6,'rgba(0,0,0,0.35)');R(x,y+h-.6,w,.5,'rgba(255,244,220,0.06)');
    if(acc)R(x,y,2,h,acc);
    ctx.restore();
    uiChamfer(x,y,w,h,1.2);ctx.strokeStyle='rgba(10,8,6,0.88)';ctx.lineWidth=.65;ctx.stroke();
  }
  ctx.restore();
}
function uiTab(x,y,w,h,sel){
  const th=uiTheme();ctx.save();
  ctx.beginPath();
  ctx.moveTo(x+2,y);ctx.lineTo(x+w-2,y);ctx.lineTo(x+w,y+2);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.lineTo(x,y+2);ctx.closePath();
  if(sel){
    ctx.fillStyle=lgrad(ctx,0,y,0,y+h,th.tabOn);ctx.fill();
    R(x+2,y+.6,w-4,.7,th.hi);R(x,y+h-1.3,w,1.3,th.acc);
    ctx.strokeStyle=th.ink;ctx.lineWidth=.8;ctx.stroke();
    if(th.style==='metal'||th.style==='vault'||th.style==='hazard'){uiRivet(x+2.4,y+2.5,.55,th);uiRivet(x+w-2.4,y+2.5,.55,th);}
  }else{
    ctx.fillStyle=lgrad(ctx,0,y,0,y+h,th.tabOff);ctx.fill();
    R(x+2,y+.6,w-4,.5,'rgba(255,244,220,0.08)');R(x,y+h-.8,w,.8,'rgba(10,8,5,0.65)');
    ctx.strokeStyle='rgba(12,9,6,0.9)';ctx.lineWidth=.7;ctx.stroke();
  }
  ctx.restore();
}
function uiIconWell(x,y,w,h,sel){
  const th=uiTheme();ctx.save();
  uiChamfer(x,y,w,h,1.5);
  ctx.fillStyle=lgrad(ctx,0,y,0,y+h,sel?th.wellSel:th.well);ctx.fill();
  ctx.save();ctx.clip();
  R(x,y,w,1.2,'rgba(0,0,0,0.52)');R(x,y,1.2,h,'rgba(0,0,0,0.4)');
  R(x,y+h-.7,w,.7,'rgba(255,244,220,0.12)');R(x+w-.7,y,.7,h,'rgba(255,244,220,0.08)');
  ctx.restore();
  uiChamfer(x+.5,y+.5,w-1,h-1,1.1);
  ctx.strokeStyle=sel?th.acc:th.wellRim;ctx.lineWidth=sel?.9:.6;ctx.stroke();
  uiChamfer(x,y,w,h,1.5);ctx.strokeStyle=th.ink;ctx.lineWidth=.75;ctx.stroke();
  if(sel){const l=3.5,c=th.accHi;R(x,y,l,1,c);R(x,y,1,l,c);R(x+w-l,y,l,1,c);R(x+w-1,y,1,l,c);R(x,y+h-1,l,1,c);R(x,y+h-l,1,l,c);R(x+w-l,y+h-1,l,1,c);R(x+w-1,y+h-l,1,l,c);}
  ctx.restore();
}
function uiCatHdr(x,y,w,h,name,col){
  const th=uiTheme();
  ctx.fillStyle=lgrad(ctx,x,y,x+w,y,[th.rowB,th.rowA,'rgba(12,10,8,0.28)']);
  ctx.fillRect(x,y,w,h);
  R(x,y,2,h,col);R(x,y+h-1,w,.9,col);R(x,y,w,.5,th.hi);
  txt(name,x+6,y+2,col);
}
function uiScroll(x,y,w,h,top,vis,tot){
  const th=uiTheme();
  R(x-.5,y-.5,w+1,h+1,th.ink);R(x,y,w,h,'rgba(12,10,8,0.88)');
  const bh=Math.max(8,h*vis/tot),by=y+(h-bh)*top/Math.max(1,tot-vis);
  ctx.fillStyle=lgrad(ctx,x,by,x+w,by,th.scr);ctx.fillRect(x,by,w,bh);
  R(x,by,w,.6,th.hi);R(x,by+bh-.6,w,.6,th.ink);
}
function slotBox(x,y,s,sel,dim){
  const th=uiTheme();
  uiIconWell(x,y,18,18,sel);
  if(s){
    const rc=typeof itemRarity==='function'?itemRarity(s.id):null;
    if(rc&&rc.bg){R(x+1,y+1,16,16,rc.bg);}
    if(rc&&rc.border){ctx.strokeStyle=rc.border;ctx.lineWidth=.9;ctx.strokeRect(x+.7,y+.7,16.6,16.6);}
    ctx.globalAlpha=dim?.4:1;const sm_=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(ICON[s.id],x,y,18,18);ctx.imageSmoothingEnabled=sm_;ctx.globalAlpha=1;
    if(rc&&rc.border&&!s.lit){ctx.fillStyle='#120d09';ctx.fillRect(x+14,y+1,3,3);ctx.fillStyle=rc.col;ctx.fillRect(x+14.5,y+1.5,2,2);}
    if(s.n>1){const t=String(s.n),w=tw(t)+2;R(x+16.5-w,y+11,w,6,'rgba(12,9,6,0.72)');txt(t,x+17-tw(t),y+12,'#f6efe0');}
    if(s.c!==undefined){const c=clamp(s.c/100,0,1),col=c>.5?'#6ec046':c>.25?'#e8c547':'#d8453a';R(x+1.5,y+14.5,15,2.6,'#0e0a07');R(x+2,y+15,Math.max(1,Math.round(14*c)),1.6,col);R(x+2,y+15,Math.max(1,Math.round(14*c)),.5,'rgba(255,250,230,0.32)');}
    if(s.eq){ctx.fillStyle=th.ink;ctx.beginPath();ctx.moveTo(x+3,y+.6);ctx.lineTo(x+5.4,y+3);ctx.lineTo(x+3,y+5.4);ctx.lineTo(x+.6,y+3);ctx.closePath();ctx.fill();ctx.fillStyle=th.acc;ctx.beginPath();ctx.moveTo(x+3,y+1.3);ctx.lineTo(x+4.7,y+3);ctx.lineTo(x+3,y+4.7);ctx.lineTo(x+1.3,y+3);ctx.closePath();ctx.fill();}
    if(s.lit){ctx.fillStyle='rgba(255,160,50,0.32)';ctx.beginPath();ctx.arc(x+15,y+3,2.8,0,7);ctx.fill();R(x+13.5,y+1.5,3,3,'#ffb84a');R(x+14.2,y+2,1.4,1.4,'#fff4cf');}
  }
}
class Grid{constructor(arr,cap,cols,rows){this.arr=arr;this.cap=cap;this.cols=cols;this.rows=rows;this.sel=0;this.top=0;}
  move(I){let s=this.sel,ex=0;if(I.left){if(s%this.cols===0)ex=-1;else s--;}if(I.right){if(s%this.cols===this.cols-1||s+1>=this.cap)ex=1;else s++;}
    if(I.up&&s-this.cols>=0)s-=this.cols;if(I.down&&s+this.cols<this.cap)s+=this.cols;if(s!==this.sel)sfx('ui');this.sel=clamp(s,0,Math.max(0,this.cap-1));
    const r=Math.floor(this.sel/this.cols);if(r<this.top)this.top=r;if(r>=this.top+this.rows)this.top=r-this.rows+1;return ex;}
  draw(x,y,active){const tr=Math.ceil(this.cap/this.cols);for(let r=0;r<Math.min(this.rows,tr);r++)for(let c=0;c<this.cols;c++){const i=(this.top+r)*this.cols+c;if(i>=this.cap)break;slotBox(x+c*19,y+r*19,this.arr[i],active&&i===this.sel);hot(x+c*19,y+r*19,18,18,{click:()=>{if(this.onFocus)this.onFocus();if(active&&this.sel===i)INJ.confirm=1;else{this.sel=i;sfx('ui');}}});}
    if(tr>this.rows)uiScroll(x+this.cols*19,y,2.5,this.rows*19-1,this.top,this.rows,tr);}
  cur(){return this.arr[this.sel];}}
function itemInfo(x,y,w,s){const th=uiTheme();if(!s){txt('Empty slot',x,y,'#7a6a58');return;}const it=ITEMS[s.id],rc=typeof itemRarity==='function'?itemRarity(s.id):RARITY.common;uiIconWell(x-1,y-1,20,20,false);if(rc.bg)R(x,y,18,18,rc.bg);if(rc.border){ctx.strokeStyle=rc.border;ctx.lineWidth=.9;ctx.strokeRect(x-.3,y-.3,18.6,18.6);}{const sm_=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(ICON[s.id],x,y,18,18);ctx.imageSmoothingEnabled=sm_;}txt(it.n,x+23,y+2,rc.k==='common'?th.title:rc.title);const qt='x'+s.n;txt(qt,x+23,y+10,'#b8a888');
  const isLeg=rc.k==='legendary',isRare=rc.k==='rare',rt=rc.n.toUpperCase(),rw=tw(rt)+(isLeg||isRare?12:6),rx=x+23+tw(qt)+5;
  R(rx,y+9,rw,7.2,isLeg?'rgba(242,190,66,0.28)':isRare?'rgba(92,184,228,0.22)':'rgba(184,168,136,0.12)');
  if(rc.border){ctx.strokeStyle=isLeg?'#f2be42':'#5cb8e4';ctx.lineWidth=.8;ctx.strokeRect(rx+.4,y+9.4,rw-.8,6.4);}
  if(isLeg||isRare){ctx.fillStyle=isLeg?'#ffe68a':'#8ce0ff';ctx.beginPath();ctx.moveTo(rx+4,y+11.2);ctx.lineTo(rx+5.5,y+12.7);ctx.lineTo(rx+4,y+14.2);ctx.lineTo(rx+2.5,y+12.7);ctx.closePath();ctx.fill();txt(rt,rx+8,y+10,isLeg?'#fff0a6':'#9ae4ff');}
  else txt(rt,rx+3,y+10,rc.col);
  uiSeam(x,y+21,w-2);
  let yy=y+25;for(const l of wrap(it.d,Math.floor(w/4)))txt(l,x,yy,'#d8ccb0'),yy+=7;yy+=3;
  const st=[];if(it.food)st.push(['FOOD '+(it.food>0?'+':'')+it.food,'#d08a2e']);if(it.water)st.push(['WATER '+(it.water>0?'+':'')+it.water,'#3a8ad0']);if(it.hp)st.push(['HP +'+it.hp,'#c8402e']);if(it.rad)st.push(['RAD '+(it.rad>0?'+':'')+it.rad,'#7fd43a']);
  if(it.wpn)st.push(['DAMAGE '+it.wpn,'#e9dfc4']);
  if(it.eqSlot==='suit'){st.push(['ARMOUR '+it.dr+'% DR'+(it.rr?', '+it.rr+'% RR':''),'#78a8c4']);if(it.rare)st.push(['RARE OLD-WORLD GEAR','#e8c547']);}
  if(it.eqSlot==='boots')st.push(['BOOTS x'+it.spd+' SPEED','#78a8c4']);
  if(s.eq&&it.eqSlot)st.push(['EQUIPPED','#7fd43a']);
  if(s.mod&&typeof WMODS!=='undefined'&&WMODS[s.mod])st.push(['MOD: '+WMODS[s.mod].n,WMODS[s.mod].col]);
  if(s.amod&&typeof AMODS!=='undefined'&&AMODS[s.amod])st.push(['MOD: '+AMODS[s.amod].n,AMODS[s.amod].col]);
  if(s.c!==undefined)st.push(['CONDITION '+Math.floor(s.c)+'%',s.c>50?'#7fd43a':'#e8c547']);if(s.b!==undefined&&it.light)st.push(['BURN TIME '+durStr(s.b),'#ffb84a']);if(it.poison)st.push(['RISK: FOOD POISONING','#d8453a']);
  for(const[a,c]of st){txt(a,x,yy,c);yy+=7;}return yy;}
function hintBar(list){if(MENUOFF){const mo=MENUOFF,w0=W,h0=H;MENUOFF=null;ctx.save();ctx.translate(-mo[0],-mo[1]);W=mo[2];H=mo[3];try{hintBar(list);}finally{W=w0;H=h0;ctx.restore();MENUOFF=mo;}return;}
  const th=uiTheme();
  ctx.fillStyle=lgrad(ctx,0,H-15,0,H,th.dock);ctx.fillRect(0,H-15,W,15);
  ctx.save();ctx.translate(0,H-15);ctx.scale(.5,.5);ctx.fillStyle=uiTex(th.tex);ctx.fillRect(0,0,W*2,30);ctx.restore();
  R(0,H-16,W,1,th.ink);R(0,H-15,W,1,th.rim);R(0,H-14,W,.5,th.hi);
  if(th.style==='crt'||th.style==='tact'){R(3,H-11,1.2,7,th.acc);R(W-4.2,H-11,1.2,7,th.acc);}
  else{uiRivet(3.5,H-7.5,.75,th);uiRivet(W-3.5,H-7.5,.75,th);}
  let x=10;const y=H-11;for(const[a,l]of list)x+=hint(x,y,a,l);}

// ---------- transfer (stash / loot) ----------
class TransferMenu{constructor(title,arr,cap,o){this.title=title;this.o=o||{};normInv();this.L=new Grid(G.inv,packSize(),5,8);this.Rg=new Grid(arr,cap,this.o.stash?8:4,this.o.stash?9:Math.min(4,Math.max(2,Math.ceil(cap/4))));this.side=1;this.onClose=this.o.onClose;this.L.onFocus=()=>{this.side=0;};this.Rg.onFocus=()=>{this.side=1;};}
  update(I){if(I.back||I.inv){closeMenu();return;}const g=this.side?this.Rg:this.L,o=this.side?this.L:this.Rg;
    const ex=g.move(I);if(ex===1&&this.side===0){this.side=1;sfx('ui');}if(ex===-1&&this.side===1){this.side=0;sfx('ui');}
    if(I.tabL){this.side=0;}if(I.tabR){this.side=1;}
    if(I.confirm){const s=g.cur();if(s){if(this.side===0&&s.eq&&ITEMS[s.id].eqSlot)toggleEquip(s);const l=addSlot(o.arr,o.cap,s);if(l===s.n)sfx('deny');else{sfx('pick');if(l)s.n=l;else g.arr[g.sel]=null;this.L.cap=packSize();normInv();}}}
    if(I.alt){let moved=0;for(let i=0;i<g.cap;i++){const s=g.arr[i];if(!s||s.eq||s.lit)continue;const l=addSlot(o.arr,o.cap,s);if(l<s.n)moved++;if(l)s.n=l;else g.arr[i]=null;}sfx(moved?'pick':'deny');}
    if(I.alt2&&this.o.stash){sortArr(G.stash,stashSize());sortArr(G.inv,packSize());sfx('craft');}}
  draw(){const lx=14,rx=this.o.stash?132:132,top=26;
    panel(lx-6,top-16,5*19+12,8*19+24,'Backpack');{const u=packUsed(),n=packSize(),t=u+'/'+n;txt(t,lx-6+5*19+12-6-tw(t),top-13,u>=n?'#c86a4a':'#b8a888');}packBar(lx,top-3,5*19-1,2);this.L.draw(lx,top+2,this.side===0);
    const rw=this.Rg.cols*19+14;panel(rx-6,top-16,rw,this.Rg.rows*19+24,this.title+(this.o.stash?' '+G.stash.filter(Boolean).length+'/'+stashSize():''));this.Rg.draw(rx,top+2,this.side===1);
    const ix=rx+rw+2,iw=W-ix-8;panel(ix,top-16,iw,150,'Item');itemInfo(ix+6,top+2,iw-10,(this.side?this.Rg:this.L).cur());
    if(this.o.stash){txt('Materials in your stash',ix+6,top+120,'#7a6a58');txt('count for crafting.',ix+6,top+127,'#7a6a58');}
    hintBar([['confirm','Move'],['alt',this.side?'Take All':'Store All'],...(this.o.stash?[['alt2','Sort']]:[]),['back','Close']]);}}
function sortArr(arr,cap){const tot={},tools=[];for(const s of arr)if(s){if(ITEMS[s.id].s===1)tools.push(s);else tot[s.id]=(tot[s.id]||0)+s.n;}for(let i=0;i<arr.length;i++)arr[i]=null;tools.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));let i=0;for(const t of tools)arr[i++]=t;for(const id of ORDER)if(tot[id])addTo(arr,cap,id,tot[id]);}

// ---------- inventory ----------
class InvMenu{constructor(){normInv();syncHotbar();this.g=new Grid(G.inv,packSize(),5,6);}
  update(I){if(I.back||I.inv){closeMenu();return;}
    if((I.tabL||I.tabR||I.cloth)&&typeof ClothingMenu==='function'){menus[menus.length-1]=new ClothingMenu();sfx('ui');return;}
    this.g.move(I);const s=this.g.cur();
    for(let i=0;i<HB_N;i++)if(I['d'+(i+1)])pinHotbar(s,i);
    if(I.pinL&&s){const c=G.hotbar.indexOf(s.id);pinHotbar(s,c>=0?(c+HB_N-1)%HB_N:0);}
    if(I.pinR&&s){const c=G.hotbar.indexOf(s.id);pinHotbar(s,c>=0?(c+1)%HB_N:0);}
    if(I.confirm&&s){if(!toggleEquip(s)&&!useItem(s,G.inv,this.g.sel)){if(ITEMS[s.id].seed)note('Plant seeds at a planter outside your shelter.','#8fb83e');else if(ITEMS[s.id].starter)note('Fire starters are used from the fire menu (G).','#ffb84a');else sfx('deny');}this.g.cap=packSize();this.g.sel=clamp(this.g.sel,0,Math.max(0,this.g.cap-1));syncHotbar();}
    if(I.alt&&s){if(s.eq&&ITEMS[s.id].eqSlot)toggleEquip(s);dropBag(P.x+P.fx*10,P.y+P.fy*10,[s],false,true);G.inv[this.g.sel]=null;this.g.cap=packSize();syncHotbar();sfx('ui');}}
  draw(){syncHotbar();this.g.cap=packSize();const th=uiTheme();
    R(0,0,W,22,'rgba(8,7,6,0.72)');
    txt('BACKPACK',14,7,'#f2ead6',2,'#060504');
    if(typeof drawSurvTabs==='function')drawSurvTabs(0,idx=>{if(idx===1){menus[menus.length-1]=new ClothingMenu();sfx('ui');}});
    panel(8,22,5*19+12,6*19+22,'Backpack');{const u=packUsed(),n=packSize(),t=u+'/'+n+'  '+Math.round(u/n*100)+'%';txt(t,8+5*19+12-6-tw(t),25,u>=n?'#c86a4a':'#b8a888');}packBar(14,35,5*19-1,2);this.g.draw(14,40,true);
    // show tiny hotbar slot number badge on backpack items pinned to hotbar
    {const tr=Math.ceil(this.g.cap/this.g.cols);for(let r=0;r<Math.min(this.g.rows,tr);r++)for(let c=0;c<this.g.cols;c++){const i=(this.g.top+r)*this.g.cols+c;if(i>=this.g.cap)break;const sl=this.g.arr[i];if(!sl)continue;const hi=G.hotbar.indexOf(sl.id);if(hi>=0){const bx=14+c*19,by=40+r*19;R(bx+1,by+11,6,6,th.ink);R(bx+1.5,by+11.5,5,5,th.hdr[1]);txt(String(hi+1),bx+2.3,by+11.3,th.title);}}}
    const hasArm=(typeof equippedSuit==='function'&&equippedSuit())||(typeof wornTier==='function'?wornTier('armor'):G.upg.armor)>0;
    const armPct=typeof armorCondPct==='function'?Math.floor(armorCondPct()):Math.floor(G.armorC);
    panel(8,160,5*19+12,90,'Status');const st=[['COND',Math.ceil(P.hp)+'/'+Math.floor(maxHP()),'#c0705a'],['FOOD',Math.ceil(P.food)+'%','#c09a5a'],['WATER',Math.ceil(P.water)+'%','#8aa4b0'],['RAD',Math.floor(P.rad)+'%','#a8b070'],['DAY',G.day+'  '+clockStr(),'#e9dfc4'],['RELICS',relicCount()+'/10','#d8c08a'],['PLACES',Object.keys(G.found).length,'#e9dfc4'],['SLEEP',Math.ceil(P.fat)+'%','#a89aa8'],['ARMOUR',hasArm?armPct+'% COND':'-','#e9dfc4']];
    st.forEach(([a,b,c],i)=>{txt(a,14,173+i*8,'#8a7a64');txt(b,58,173+i*8,c);});
    const s=this.g.cur();
    panel(124,22,170,136,'Item');itemInfo(130,38,160,s);
    if(s&&isHotbarItem(s.id)){
      uiSeam(130,137,158);txt('HOTBAR',130,143,'#8a7a64');
      for(let i=0;i<HB_N;i++){const bx=166+i*20,by=140,on=G.hotbar[i]===s.id;hot(bx,by,17,13,{click:()=>pinHotbar(s,i)});uiRow(bx,by,17,13,on,null,i%2);txtC(String(i+1),bx+8.5,by+4,on?th.accHi:'#cbbd9c');}
    }
    const su=typeof equippedSuit==='function'?equippedSuit():null,bt=typeof equippedBoots==='function'?equippedBoots():null;
    const am=typeof activeArmorMod==='function'?activeArmorMod():null;
    const drT=Math.round(armorDR())+'% DR  '+Math.round(radRes())+'% RR';
    hot(124,160,170,12,{click:()=>{if(typeof ClothingMenu==='function'){menus[menus.length-1]=new ClothingMenu();sfx('ui');}}});
    panel(124,160,170,90,'Gear');txt(drT,290-tw(drT),163,'#78a8c4');let y=173;
    for(const k in UPG){const u=UPG[k],lv=typeof wornTier==='function'?wornTier(k):(G.upg[k]||0),t=u.t[lv];
      let nm=t.n,col='#e9dfc4',ov=false;
      if(k==='armor'&&su){nm=ITEMS[su.id].n;col='#e8c547';ov=true;}
      if(k==='boots'&&bt){nm=ITEMS[bt.id].n;col='#e8c547';ov=true;}
      if(k==='armor'&&am&&AMODS[am])nm=nm.slice(0,14)+' ['+AMODS[am].tag+']';
      txt(u.n.slice(0,9),130,y,'#8a7a64');txt(nm.slice(0,22),169,y,col);
      if(!ov)pips(264,y+1,lv,u.t.length-1);else txt('EQ',278,y,'#7fd43a');
      y+=7.5;}
    const w=equipped(),l=litLight(),hl=typeof headlampLit==='function'&&headlampLit();
    txt('Weapon',130,y,'#8a7a64');txt(w?ITEMS[w.id].n.slice(0,16):'Fists',169,y,'#e9dfc4');y+=7.5;
    txt('Light',130,y,'#8a7a64');txt(l?ITEMS[l.id].n+' '+durStr(l.b):hl?'Headlamp (ON)':'None',169,y,l?'#ffb84a':hl?'#98d8ff':'#6a5a48');
    panel(300,22,172,228,'Skills');let yy=38;for(const k in SK){const L=lvl(k),x=G.xp[k]||0;txt(SK[k].n,306,yy,'#e9dfc4');pips(410,yy+1,L,5);
      const lo=XPL[L-1],hi=XPL[L]||XPL[4];const f=L>=5?1:clamp((x-lo)/(hi-lo),0,1);bar(306,yy+8,100,2.5,f,1,L>=5?'#b89232':'#5b9e30',L>=5?'#f0d060':'#8be248','');txt(L>=5?'MAX':'LV '+L,438,yy,L>=5?'#e8c547':'#8a7a64');
      txt(SK[k].b[L-1],306,yy+13,'#9a8a70');if(yy<220)uiSeam(306,yy+22,160);yy+=26;}
    const it=s&&ITEMS[s.id];const lab=!s?'Use':(it.wpn||it.eqSlot)?(s.eq?'Unequip':'Equip'):it.light?(s.lit?'Put Out':'Light'):it.book?'Read (1h)':it.bedroll?'Sleep / Wait':'Use';
    hintBar([['confirm',lab],['alt','Drop'],['tabR','Clothing'],...(s&&isHotbarItem(s.id)?[['pinR','Hotbar']]:[]),['back','Close']]);}}
// backpack fill bar: muted ochre, amber when nearly full, pulsing red when full
function packBar(x,y,w,h){const u=packUsed(),n=packSize(),f=n?u/n:0,full=u>=n,pul=.5+.5*Math.sin(performance.now()/220);
  const c=full?[dk('#9a4a36',1+pul*.3),'#c06a4e']:f>=.75?['#a8803a','#c8a05a']:['#8a7a52','#a89a6e'];bar(x,y,w,h,u,n,c[0],c[1],'');return full;}
function pips(x,y,v,m){const th=uiTheme();for(let i=0;i<m;i++){const px=x+i*5;R(px,y,4,4,th.ink);R(px+.6,y+.6,2.8,2.8,i<v?th.acc:th.rowB);if(i<v){R(px+.8,y+.8,1.6,1.2,th.accHi);}else R(px+1,y+1,2,.5,'rgba(0,0,0,0.45)');}}

// ---------- workbench ----------
class BenchMenu{constructor(tab,o){o=o||{station:1,home:1};this.st=o.station;this.home=!!o.home;this.tabs=this.home?['Gear','Build','Craft','Mods','Repair']:['Gear','Craft','Mods','Repair'];this.tab=Math.min(tab,this.tabs.length-1);this.sel=0;}
  tn(){return this.tabs[this.tab];}
  rows(){const t=this.tn();if(t==='Gear')return Object.keys(UPG).map(k=>({k,type:'u'}));if(t==='Build')return Object.keys(BUILD).map(k=>({k,type:'b'}));if(t==='Craft')return catRows(RECIPES,r=>({r,type:'c'}));
    if(t==='Mods'){const out=[];
      if(typeof AMODS!=='undefined'){
        if(G.upg.armor>0){const am=G.armorMod;out.push({type:'h',name:'Armour: '+UPG.armor.t[G.upg.armor].n+(am&&AMODS[am]?' ['+AMODS[am].tag+']':''),col:'#78a8c4'});for(const mk of AMOD_KEYS)out.push({target:{slot:null},mk,type:'am'});}
        for(const arr of this.home?[G.inv,G.stash]:[G.inv])for(const s of arr)if(s&&ITEMS[s.id]&&ITEMS[s.id].eqSlot==='suit'){out.push({type:'h',name:ITEMS[s.id].n+(s.amod&&AMODS[s.amod]?' ['+AMODS[s.amod].tag+']':''),col:'#78a8c4'});for(const mk of AMOD_KEYS)out.push({target:{slot:s},mk,type:'am'});}
      }
      for(const arr of this.home?[G.inv,G.stash]:[G.inv])for(const s of arr)if(s&&ITEMS[s.id].wpn){out.push({type:'h',name:ITEMS[s.id].n+(s.mod?' ['+WMODS[s.mod].tag+']':''),col:'#c8a060'});for(const mk of WMOD_KEYS)out.push({s,mk,type:'m'});}return out;}
    const out=[];if(G.upg.armor>0&&G.armorC<100)out.push({s:{armor:1,id:'hide',c:G.armorC},type:'r'});for(const arr of this.home?[G.inv,G.stash]:[G.inv])for(const s of arr)if(s&&s.c!==undefined&&s.c<100&&(ITEMS[s.id].wpn||ITEMS[s.id].eqSlot||s.id==='flint'||s.id==='lantern'))out.push({s,type:'r'});return out;}
  update(I){if(I.back){closeMenu();return;}const n=this.tabs.length;const onCraft=this.tn()==='Craft';if(I.tabL||(I.left&&!onCraft)){this.tab=(this.tab+n-1)%n;this.sel=0;this.top=0;sfx('ui');}else if(I.tabR||(I.right&&!onCraft)){this.tab=(this.tab+1)%n;this.sel=0;this.top=0;sfx('ui');}
    if(this.tn()==='Craft'){if(!this.cat)this.cat=new BuildCatalog('craft',this.st,!this.home,true);this.cat.update(I);return;}
    const rs=this.rows();this.sel=clamp(this.sel,0,Math.max(0,rs.length-1));if(rs[this.sel]&&rs[this.sel].type==='h')this.sel=firstSel(rs);if(rs.length){if(I.up)this.sel=stepSel(rs,this.sel,-1),sfx('ui');if(I.down)this.sel=stepSel(rs,this.sel,1),sfx('ui');}
    const r=rs[this.sel],here=!this.home;if(I.confirm&&r){if(r.type==='u')upgradeNow(r.k,this.st,here);else if(r.type==='b')buildNow(r.k);else if(r.type==='c')startCraft(r.r,this.st,here);else if(r.type==='m')modNow(r.s,r.mk,this.st,here);else if(r.type==='am')modArmorNow(r.target,r.mk,this.st,here);else repairNow(r.s,here);}}
  draw(){panel(8,8,W-16,H-30,null);let x=14;
    this.tabs.forEach((t,i)=>{const w=tw(t)+12;hot(x,12,w,11,{click:()=>{if(this.tab!==i){this.tab=i;this.sel=0;this.top=0;sfx('ui');}}});uiTab(x,12,w,11,i===this.tab);txt(t,x+6,15,i===this.tab?'#e8c547':'#9a8a74');x+=w+3;});
    uiSeam(12,23.5,W-24);
    x+=6;drawBtn(x,14,'tabL');drawBtn(x+(lastDev==='pad'?20:12),14,'tabR');const st=STATION[this.st]+(this.home?'  -  uses stash':'  -  uses backpack');txt(st,W-14-tw(st),15,this.st>=3?'#ffb84a':this.st>=2?'#8fc8ff':'#7a6a58');
    if(this.tn()==='Craft'){if(!this.cat)this.cat=new BuildCatalog('craft',this.st,!this.home,true);this.cat.draw();hintBar([['confirm','Craft'],['move','Move'],['tabR','Tab'],['back','Close']]);return;}
    const rs=this.rows();let y=30;const SC=['','#9a8a70','#8fc8ff','#ffb84a'];const hv=k=>this.home?have(k):haveHere(k);
    const rh=r=>r.type==='h'?14:r.type==='c'?14+9*drawReq(32,0,r.r.c,198,hv,true):14;const avail=H-24-30;
    let top=this.top||0;if(this.sel<top)top=this.sel;while(top<this.sel){let sum=0;for(let i=top;i<=this.sel;i++)sum+=rh(rs[i]);if(sum<=avail)break;top++;}if(top>0&&rs[top-1]&&rs[top-1].type==='h'&&this.sel<=top+1)top--;this.top=top;
    if(!rs.length)txt(this.tn()==='Repair'?'Nothing needs repair.':this.tn()==='Mods'?'No weapons or armour to mod.':'',20,34,'#8a7a64');
    rs.slice(top).forEach((r,j)=>{const i=top+j,sel=i===this.sel;if(y+rh(r)>H-24)return;if(r.type==='h'){uiCatHdr(14,y+3,220,10,r.name,r.col);y+=14;return;}const hh=rh(r)-1;uiRow(14,y,220,hh,sel,null,i%2);hot(14,y,220,hh,pickZ(this,i));
      if(r.type==='u'){const u=UPG[r.k],lv=G.upg[r.k]||0,nx=u.t[lv+1];txt(u.n,20,y+4,sel?'#f4d978':'#e9dfc4');txt(u.t[lv].n.slice(0,18),72,y+4,'#b8a888');pips(178,y+5,lv,u.t.length-1);if(nx&&(nx.s||1)>this.st)R(228,y+5,3,3,SC[nx.s]);else if(nx&&lvl('mend')>=nx.m&&canAfford(nx.c,!this.home))R(228,y+5,3,3,'#6ac442');}
      else if(r.type==='b'){const b=BUILD[r.k],n=G.F[r.k];txt(b.n,20,y+4,sel?'#f4d978':'#e9dfc4');txt(n+'/'+b.max,200,y+4,n>=b.max?'#e8c547':'#b8a888');if(n<b.max&&canAfford(b.cost(n)))R(228,y+5,3,3,'#6ac442');}
      else if(r.type==='c'){const c=r.r,lockS=(c.s||0)>this.st,lock=lockS||(c.m&&lvl('mend')<c.m);ctx.drawImage(ICON[c.o],18,y+1,10,10);txt((c.n>1?c.n+'x ':'')+ITEMS[c.o].n,32,y+4,lock?'#6a5a48':sel?'#f4d978':'#e9dfc4');if(lockS)txt(c.s===3?'FORGE':'BENCH',192,y+4,SC[c.s]);else if(c.m&&lvl('mend')<c.m)txt('MEND '+c.m,186,y+4,'#8a5a40');if(!lock&&canAfford(c.c,!this.home))R(228,y+5,3,3,'#6ac442');drawReq(32,y+13,c.c,198,hv);y+=rh(r)-14;}
      else if(r.type==='m'){const m=WMODS[r.mk],has=r.s.mod===r.mk,lockS=(m.s||1)>this.st;txt(m.n,22,y+4,has?m.col:lockS?'#6a5a48':sel?'#f4d978':'#e9dfc4');if(has)txt('FITTED',188,y+4,m.col);else if(lockS)txt('BENCH',192,y+4,SC[m.s]);else if(canAfford(m.c,!this.home))R(228,y+5,3,3,'#6ac442');}
      else if(r.type==='am'){const m=AMODS[r.mk],curM=r.target.slot?r.target.slot.amod:G.armorMod,has=curM===r.mk,lockS=(m.s||1)>this.st;txt(m.n,22,y+4,has?m.col:lockS?'#6a5a48':sel?'#f4d978':'#e9dfc4');if(has)txt('FITTED',188,y+4,m.col);else if(lockS)txt('BENCH',192,y+4,SC[m.s]);else if(canAfford(m.c,!this.home))R(228,y+5,3,3,'#6ac442');}
      else{const s=r.s;if(s.armor){txt(UPG.armor.t[G.upg.armor].n,20,y+4,sel?'#f4d978':'#e9dfc4');}else{ctx.drawImage(ICON[s.id],18,y+1,10,10);txt(ITEMS[s.id].n,32,y+4,sel?'#f4d978':'#e9dfc4');}txt(Math.floor(s.c)+'%',200,y+4,s.c>50?'#7fd43a':'#e8c547');}
      y+=14;});
    const r=rs[this.sel];const dx=244;panel(dx,28,W-dx-14,H-56,null,{alpha:.84});if(!r||r.type==='h'){hintBar([['tabR','Tab'],['back','Close']]);return;}let yy=34;const here=!this.home;
    let cost=null,title='',lines=[],ok=true,maxed=false;
    const needSt=s=>{if((s||1)>this.st){lines.push(['Needs a '+STATION[s]+(s===3?' (scrapyards, bunkers)':' (gas stations, barns, some houses)'),SC[s]]);ok=false;}};
    if(r.type==='u'){const k=r.k,u=UPG[k],lv=G.upg[k]||0,cur=u.t[lv],nx=u.t[lv+1];title=u.n;const desc=t=>t.desc?t.desc:(k==='armor'?t.v+'% DR, '+t.rr+'% RR':t.v+' '+u.u);lines.push(['Now: '+cur.n,'#b8a888']);lines.push([desc(cur),'#9a8a74']);if(nx){lines.push(['Next: '+nx.n,'#e8c547']);lines.push([desc(nx),'#7fd43a']);needSt(nx.s);lines.push(['Needs Mending '+nx.m+' (you: '+lvl('mend')+')',lvl('mend')>=nx.m?'#7fd43a':'#d8453a']);if(lvl('mend')<nx.m)ok=false;cost=nx.c;}else maxed=true;}
    else if(r.type==='b'){const b=BUILD[r.k],n=G.F[r.k];title=b.n;for(const l of wrap(b.d,48))lines.push([l,'#b8a888']);lines.push(['Owned: '+n+'/'+b.max,'#e9dfc4']);if(n<b.max)cost=b.cost(n);else maxed=true;}
    else if(r.type==='c'){const c=r.r;title=ITEMS[c.o].n+(c.n>1?' x'+c.n:'');for(const l of wrap(ITEMS[c.o].d,48))lines.push([l,'#b8a888']);if(ITEMS[c.o].wpn)lines.push(['Damage '+ITEMS[c.o].wpn,'#e9dfc4']);if(c.s)needSt(c.s);if(c.m){lines.push(['Needs Mending '+c.m+' (you: '+lvl('mend')+')',lvl('mend')>=c.m?'#7fd43a':'#d8453a']);if(lvl('mend')<c.m)ok=false;}cost=c.c;}
    else if(r.type==='m'){const m=WMODS[r.mk];title=m.n;lines.push(['Weapon: '+ITEMS[r.s.id].n,'#e9dfc4']);for(const l of wrap(m.d,48))lines.push([l,m.col]);if(r.s.mod===r.mk){lines.push(['Already fitted to this weapon.','#8fb83e']);maxed=true;}else{needSt(m.s);cost=m.c;}}
    else if(r.type==='am'){const m=AMODS[r.mk],nm=r.target.slot?ITEMS[r.target.slot.id].n:UPG.armor.t[G.upg.armor].n,curM=r.target.slot?r.target.slot.amod:G.armorMod;title=m.n;lines.push(['Armour: '+nm,'#e9dfc4']);for(const l of wrap(m.d,48))lines.push([l,m.col]);if(curM===r.mk){lines.push(['Already fitted to this armour.','#8fb83e']);maxed=true;}else{needSt(m.s);cost=m.c;}}
    else{const s=r.s;title='Repair '+(s.armor?UPG.armor.t[G.upg.armor].n:ITEMS[s.id].n);lines.push(['Condition '+Math.floor(s.c)+'%  >  '+Math.floor(Math.min(100,s.c+25*(1+.1*(lvl('mend')-1))))+'%','#7fd43a']);if(s.armor||(ITEMS[s.id]&&ITEMS[s.id].eqSlot))lines.push(['Worn gear gives less protection.','#b8a888']);lines.push(['Mending XP +1','#b8a888']);cost=repairCost(s);}
    txt(title,dx+6,yy,'#e8c547',2);yy+=14;uiSeam(dx+6,yy,W-dx-26);yy+=4;for(const[l,c]of lines){for(const ln of wrap(l,52)){txt(ln,dx+6,yy,c);yy+=8;}}
    if(maxed){yy+=6;txt(r.type==='m'||r.type==='am'?'Mod fitted!':'Fully upgraded!',dx+6,yy,'#e8c547');}
    if(cost){yy+=5;uiSeam(dx+6,yy,W-dx-26);yy+=4;txt('Requires'+(here?' (from backpack)':' (backpack + stash)'),dx+6,yy,'#8a7a64');yy+=9;for(const[k,v]of Object.entries(cost)){const h=here?haveHere(k):have(k),good=h>=v,rc=typeof itemRarity==='function'?itemRarity(k):null;if(rc&&rc.border){R(dx+4,yy-3,12,12,rc.bg);ctx.strokeStyle=rc.border;ctx.lineWidth=.7;ctx.strokeRect(dx+4.3,yy-2.7,11.4,11.4);}ctx.drawImage(ICON[k],dx+5,yy-2,10,10);txt(ITEMS[k].n,dx+18,yy,good?(rc&&rc.k!=='common'?rc.col:'#e9dfc4'):'#8a7a64');const s2=h+'/'+v;txt(s2,W-30-tw(s2),yy,good?'#7fd43a':'#d8453a');yy+=11;}
      if(ok&&canAfford(cost,here)){yy+=4;txt('Ready!',dx+6,yy,'#7fd43a');}}
    hintBar([['confirm',r.type==='b'?'Build':r.type==='r'?'Repair':r.type==='m'||r.type==='am'?'Fit Mod':'Craft'],['tabR','Tab'],['back','Close']]);}}

// ---------- relics ----------
class RelicMenu{constructor(){this.sel=0;}
  update(I){const n=RELICS.length;if(I.back||I.confirm){closeMenu();return;}if(I.left)this.sel=(this.sel+n-1)%n;if(I.right)this.sel=(this.sel+1)%n;if(I.up)this.sel=(this.sel+n-5)%n;if(I.down)this.sel=(this.sel+5)%n;}
  draw(){const n=RELICS.length,rows=Math.ceil(n/5),x=100,y=rows>2?18:40,w=280,h=70+rows*46;panel(x,y,w,h,'Relic Shelf  '+relicCount()+'/'+n);
    RELICS.forEach((id,i)=>{const cx=x+20+(i%5)*50,cy=y+20+Math.floor(i/5)*44;const got=G.relics[id],sel=i===this.sel;hot(cx,cy,38,38,{hover:()=>{this.sel=i;}});uiIconWell(cx,cy,38,38,sel);
      if(got)ctx.drawImage(ICON[id],cx,cy,38,38);else{ctx.globalAlpha=.15;ctx.drawImage(ICON[id],cx,cy,38,38);ctx.globalAlpha=1;txt('?',cx+17,cy+15,'#8a7a64');}});
    const sy_=y+22+rows*44;
    uiSeam(x+10,sy_,w-20,true);
    const id=RELICS[this.sel]||RELICS[0];const got=G.relics[id];txt(got?ITEMS[id].n:'Unknown relic',x+12,sy_+5,got?'#e8c547':'#8a7a64');txt(got?ITEMS[id].d:(G.seen[id]?'Found but not placed. Bring it here.':'Still out there somewhere...'),x+12,sy_+14,'#b8a888');
    txt('Each relic displayed: +4 max HP ('+(relicCount()*4)+' now)',x+12,sy_+28,'#7fd43a');hintBar([['back','Close']]);}}
class SeedMenu{constructor(i,seeds){this.i=i;this.seeds=seeds;this.sel=0;}
  update(I){if(I.back){closeMenu();return;}if(I.up)this.sel=(this.sel+this.seeds.length-1)%this.seeds.length;if(I.down)this.sel=(this.sel+1)%this.seeds.length;if(I.confirm){plant(this.i,this.seeds[this.sel]);closeMenu();}}
  draw(){const x=160,y=80;panel(x,y,160,30+this.seeds.length*16,'Plant what?');this.seeds.forEach((id,i)=>{const yy=y+16+i*16,sel=i===this.sel;hot(x+6,yy,148,14,pickZ(this,i,1));uiRow(x+6,yy,148,14,sel,null,i%2);ctx.drawImage(ICON[id],x+10,yy+2,10,10);txt(ITEMS[id].n+' x'+countIn(G.inv,id),x+24,yy+5,sel?'#f4d978':'#e9dfc4');const c=CROPS[ITEMS[id].seed];txt(c.t+'d',x+140,yy+5,'#8a7a64');});hintBar([['confirm','Plant'],['back','Cancel']]);}}

// ---------- map ----------
const MAPZ=[.5,1,2,3];
class MapMenu{constructor(){this.ox=0;this.oy=0;this.zi=1;this.full=1;}
  get z(){return MAPZ[this.zi];}
  update(I,dt){if(I.back||I.map||I.inv){closeMenu();return;}if(MOUSE.down&&(MOUSE.dx||MOUSE.dy)){this.ox-=MOUSE.dx/K/this.z;this.oy-=MOUSE.dy/K/this.z;}if(MOUSE.wf){this.zi=clamp(this.zi-Math.sign(MOUSE.wf),0,MAPZ.length-1);sfx('ui');}const sp=140/this.z;this.ox+=I.mx*sp*dt;this.oy+=I.my*sp*dt;if(I.alt){this.zi=(this.zi+1)%MAPZ.length;sfx('ui');}if(I.alt2){this.ox=this.oy=0;}}
  draw(){R(0,0,W,H,'rgba(11,9,7,0.88)');const z=this.z,mw=W-24,mh=H-58,mx=12,my=24;
    panel(mx-5,my-5,mw+10,mh+10,null,{alpha:.92});
    R(mx-1,my-1,mw+2,mh+2,'#0d0a07');R(mx,my,mw,mh,'#14110d');
    const pcx=P.x/16+this.ox,pcy=P.y/16+this.oy,x0=pcx-mw/2/z,y0=pcy-mh/2/z;
    ctx.save();ctx.beginPath();ctx.rect(mx,my,mw,mh);ctx.clip();ctx.imageSmoothingEnabled=z<1;
    for(let ry=Math.floor(y0/MR);ry<=Math.floor((y0+mh/z)/MR);ry++)for(let rx=Math.floor(x0/MR);rx<=Math.floor((x0+mw/z)/MR);rx++){const c=MAPREG.get(rx+','+ry);if(c)ctx.drawImage(c,RP(mx+(rx*MR-x0)*z),RP(my+(ry*MR-y0)*z),MR*z,MR*z);}
    // subtle cartographic edge vignette
    ctx.fillStyle=lgrad(ctx,0,my,0,my+10,['rgba(10,8,5,0.45)','rgba(10,8,5,0)']);ctx.fillRect(mx,my,mw,10);
    ctx.fillStyle=lgrad(ctx,0,my+mh-10,0,my+mh,['rgba(10,8,5,0)','rgba(10,8,5,0.45)']);ctx.fillRect(mx,my+mh-10,mw,10);
    ctx.restore();ctx.imageSmoothingEnabled=false;
    const toS=(wx,wy)=>[mx+(wx/16-x0)*z,my+(wy/16-y0)*z];const inV=(sx,sy)=>sx>=mx&&sy>=my&&sx<mx+mw&&sy<my+mh;
    for(const k in G.found){const f=G.found[k];const[sx,sy]=toS(f.x*16,f.y*16);if(!inV(sx,sy))continue;
      const inf=typeof isInfestedSite==='function'?isInfestedSite(k,f.x,f.y,f.type):null;
      const clr=inf&&G.clearedNests&&G.clearedNests[k];
      if(inf&&!clr){const pul=Math.floor(performance.now()/320)%2;R(sx-3,sy-3,7,7,'#000');R(sx-2,sy-2,5,5,pul?'#9cff3c':'#d8453a');if(z>=1)txt(f.n+' [INFESTED]',sx+5,sy-2,'#9cff3c');}
      else{R(sx-2,sy-2,5,5,'#000');R(sx-1,sy-1,3,3,POI_COL[f.type]);if(z>=1)txt(clr?(f.n+' [CLEARED]'):f.n,sx+4,sy-2,clr?'#8fb83e':'#e9dfc4');}}
    for(const k in G.benches){const b=G.benches[k];const[sx,sy]=toS(b.x*16,b.y*16);if(!inV(sx,sy))continue;const c=b.t==='forge'?'#ffb84a':'#8fc8ff';R(sx-3,sy-3,7,7,'#000');R(sx-2,sy-2,5,5,c);R(sx-1,sy-1,3,1,'#000');if(z>=1)txt(b.t==='forge'?'Forge':'Bench',sx+5,sy-2,c);}
    {const[sx,sy]=toS(0,0);if(inV(sx,sy)){R(sx-3,sy-3,7,7,'#000');R(sx-2,sy-2,5,5,'#e8c547');txt('Home',sx+5,sy-2,'#e8c547');}}
    if(G.cart){const[sx,sy]=toS(G.cart.x,G.cart.y);if(inV(sx,sy)){R(sx-2.5,sy-2.5,6,6,'#000');R(sx-1.5,sy-1.5,4,4,'#d49a4a');txt('Cart',sx+5,sy-2,'#d49a4a');}}
    if(G.signals)for(const sig of G.signals){const[sx,sy]=toS(sig.x,sig.y);if(inV(sx,sy)){const pul=Math.floor(performance.now()/350)%2;R(sx-3,sy-3,7,7,'#000');R(sx-2,sy-2,5,5,pul?'#68d8d0':'#a8f0e8');txt(sig.name,sx+5,sy-2,'#68d8d0');}}
    if(G.stashes)for(const st of G.stashes){const[sx,sy]=toS(st.x,st.y);if(inV(sx,sy)){R(sx-2.5,sy-2.5,6,6,'#000');R(sx-1.5,sy-1.5,4,4,'#e8c547');txt(st.name,sx+5,sy-2,'#e8c547');}}
    if(G.lost){const[sx,sy]=toS(G.lost.x,G.lost.y);if(inV(sx,sy)){R(sx-2,sy-2,5,5,'#000');R(sx-1,sy-1,3,3,'#d8453a');txt('Lost Pack',sx+4,sy-2,'#d8453a');}}
    const[px,py]=toS(P.x,P.y);if(inV(px,py)&&Math.floor(performance.now()/300)%2){R(px-2,py-2,5,5,'#fff');R(px-1,py-1,3,3,'#3a78d8');}
    // compass rose overlay in top-right corner of map
    {const th=uiTheme(),cx=mx+mw-18,cy=my+18;ctx.save();
      ctx.fillStyle=`rgba(${th.bg[2][0]},${th.bg[2][1]},${th.bg[2][2]},0.78)`;ctx.beginPath();ctx.arc(cx,cy,12,0,7);ctx.fill();
      ctx.strokeStyle=th.rim;ctx.lineWidth=.7;ctx.stroke();
      ctx.strokeStyle=th.br;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(cx,cy-8);ctx.lineTo(cx,cy+8);ctx.moveTo(cx-8,cy);ctx.lineTo(cx+8,cy);ctx.stroke();
      ctx.fillStyle=th.acc;ctx.beginPath();ctx.moveTo(cx,cy-9.5);ctx.lineTo(cx+2,cy-2.5);ctx.lineTo(cx-2,cy-2.5);ctx.closePath();ctx.fill();
      txtC('N',cx,cy-15.5,th.title);ctx.restore();}
    // top title & stats ribbon
    plate(7,3,W-14,14,{alpha:.86});
    txt('Map of the Wastes',13,7,uiTheme().title);
    const st='Explored: '+EXP.size*16+' tiles   Places: '+Object.keys(G.found).length;txt(st,W-13-tw(st),7,'#cbbd9c');
    const types=['town','landmark','house','store','gas','camp','farm','yard','mine','rig','bunker'];
    hintBar([['move','Pan'],['alt','Zoom x'+(z<1?'1/2':z)],['alt2','Centre'],['back','Close']]);
    {const lw=types.reduce((w,t)=>w+tw(t)+14,0)+10;const lx=W-7-lw;plate(lx,H-31,lw,12,{alpha:.80});let x=lx+6;for(const t of types){R(x-.5,H-27.5,4,4,'#120d09');R(x,H-27,3,3,POI_COL[t]);txt(t,x+5,H-27.5,'#b8a888');x+=tw(t)+14;}}}}

// ---------- pause / controls / confirm ----------
class ListMenu{constructor(title,items){this.title=title;this.items=items;this.sel=0;}
  update(I){if(I.back||(I.pause&&this.title==='Paused')){closeMenu();return;}if(I.up)this.sel=(this.sel+this.items.length-1)%this.items.length,sfx('ui');if(I.down)this.sel=(this.sel+1)%this.items.length,sfx('ui');if(I.confirm)this.items[this.sel][1]();}
  draw(){const th=uiTheme(),w=174,h=24+this.items.length*16,x=(W-w)/2,y=(H-h)/2;R(0,0,W,H,'rgba(6,4,3,0.52)');panel(x,y,w,h,this.title);
    this.items.forEach(([l],i)=>{const yy=y+16+i*16,s=i===this.sel;hot(x+6,yy,w-12,14,pickZ(this,i,1));uiRow(x+6,yy,w-12,14,s,null,i%2);txtC(l,x+w/2,yy+5,s?th.accHi:'#e9dfc4');});hintBar([['confirm','Select'],['back','Back']]);}}
class PauseMenu extends ListMenu{constructor(){super('Paused',[['Resume',()=>closeMenu()],['Save Game',()=>{note(save()?'Game saved.':'Could not save in this browser.','#8fc8ff');closeMenu();}],['Journal ('+((G&&G.journal&&G.journal.length)||0)+')',()=>openMenu(new JournalMenu())],['Controls',()=>openMenu(new ControlsMenu())],['Rest / Pass Time',()=>{closeMenu();openMenu(new SleepMenu(false));}],['Options',()=>openMenu(new OptionsMenu())],['Save & Quit to Title',()=>{save();menus.length=0;state='title';title.sel=0;refreshTitleSaves();setupDemo();}]]);}
  draw(){super.draw();const x=10,y=10;panel(x,y,120,83,'Survivor');[['Mode',DF().n],['Day',G.day],['Places found',Object.keys(G.found).length],['Relics',relicCount()+'/10'],['Kills',G.stats.kills],['Crafted',G.stats.crafted],['Harvests',G.stats.harvested]].forEach(([a,b],i)=>{txt(a,x+7,y+16+i*9,'#8a7a64');txt(b,x+90,y+16+i*9,'#e9dfc4');});}}
class OptionsMenu extends ListMenu{constructor(){super('Options',[
  ['GUI style: '+uiTheme().name,()=>{SETTINGS.theme=((SETTINGS.theme|0)+1)%UI_THEMES.length;saveSettings();this.items[this.items.findIndex(x=>x[0].startsWith('GUI style'))][0]='GUI style: '+uiTheme().name;sfx('ui');}],
  ['HUD: '+HUD_NAMES[SETTINGS.hud|0],()=>{SETTINGS.hud=((SETTINGS.hud|0)+1)%HUD_NAMES.length;saveSettings();this.items[this.items.findIndex(x=>x[0].startsWith('HUD:'))][0]='HUD: '+HUD_NAMES[SETTINGS.hud];sfx('ui');}],
  ['UI size: '+UI_NAMES[SETTINGS.ui|0],()=>{SETTINGS.ui=((SETTINGS.ui|0)+1)%4;saveSettings();this.items[this.items.findIndex(x=>x[0].startsWith('UI size'))][0]='UI size: '+UI_NAMES[SETTINGS.ui];sfx('ui');}],
  ['Tutorial: '+(tutOn()?'On':'Off'),()=>{const on=!tutOn();setTutorial(on);SETTINGS.tut=on;saveSettings();this.items[this.items.findIndex(x=>x[0].startsWith('Tutorial'))][0]='Tutorial: '+(on?'On':'Off');sfx('ui');}],
  ['Sound: '+(muted?'Off':'On'),()=>{muted=!muted;this.items[this.items.findIndex(x=>x[0].startsWith('Sound'))][0]='Sound: '+(muted?'Off':'On');if(typeof abVolumes==='function')abVolumes();}],
  ['Audio Settings',()=>openMenu(new AudioMenu())],
  ['Right stick look: '+(SETTINGS.look?'On':'Off'),()=>{SETTINGS.look=!SETTINGS.look;saveSettings();this.items[this.items.findIndex(x=>x[0].startsWith('Right stick'))][0]='Right stick look: '+(SETTINGS.look?'On':'Off');sfx('ui');}],
  ['Windowed: '+(isFullscreen()?'Off':'On'),()=>{toggleFullscreen();this.items[this.items.findIndex(x=>x[0].startsWith('Windowed'))][0]='Windowed: '+(isFullscreen()?'Off':'On');sfx('ui');}],
  ['Shadows: '+(SETTINGS.shadows===false?'Off':'On'),()=>{SETTINGS.shadows=SETTINGS.shadows===false?true:false;saveSettings();this.items[this.items.findIndex(x=>x[0].startsWith('Shadows'))][0]='Shadows: '+(SETTINGS.shadows===false?'Off':'On');sfx('ui');}],
  ['Back',()=>closeMenu()]]);}}
class ControlsMenu{update(I){if(I.back||I.confirm)closeMenu();}
  draw(){R(0,0,W,H,'rgba(6,4,3,0.62)');panel(30,10,W-60,H-28,'Controls');const rows=[['Move','WASD / Arrows','Left Stick / D-Pad'],['Sprint','Shift','LT'],['Jump','Space','B'],['Crouch / Sneak (2x hit)','C','L3'],['Attack','Click / J','X / RT'],['Interact / Search','E','A'],['Hotbar (cycle / use)','1 - 6 / Click','D-Pad L/R + A'],['Backpack (pin hotbar)','Tab / I (1-6)','Y (LT / RT)'],['Clothing / Swap outfits','K  (or Tab -> Q/R)','Y -> LB / RB'],['Map','M','View'],['Survival menu: fire & craft','G','D-Pad Down'],['Build mode (parts menu)','B','R3'],['Light / put out torch','T','D-Pad Up'],['Quick heal','Q','LB'],['Quick eat & drink','F','RB'],['Pause','Esc / P','Menu'],['Menus: move / take all','E / X','A / X'],['Menus: sort / tabs','C / Q R','Y / LB RB'],['Back','Esc','B']];
    txt('Action',40,25,'#8a7a64');txt('Keyboard',170,25,'#8a7a64');txt('Controller',300,25,'#8a7a64');uiSeam(38,32,W-76);
    rows.forEach((r,i)=>{const y=36+i*10.0;uiRow(38,y-2,W-76,9.2,false,null,i%2);txt(r[0],42,y,'#e9dfc4');txt(r[1],170,y,'#e8c547');txt(padT(r[2]),300,y,'#8fc8ff');});hintBar([['back','Back']]);}}
class ConfirmMenu{constructor(q,yes){this.q=q;this.yes=yes;this.sel=1;}update(I){if(I.back){closeMenu();return;}if(I.left||I.right||I.up||I.down){this.sel=1-this.sel;sfx('ui');}if(I.confirm){closeMenu();if(this.sel===0)this.yes();}}
  draw(){R(0,0,W,H,'rgba(6,4,3,0.58)');const lines=wrap(this.q,60),w=260,h=52+lines.length*8,x=(W-w)/2,y=(H-h)/2;panel(x,y,w,h,'Are you sure?');let yy=y+18;for(const l of lines)txtC(l,W/2,yy,'#e9dfc4'),yy+=8;
    [['Yes',0],['No',1]].forEach(([l,k])=>{const bw=70,bx=W/2-bw-4+k*(bw+8),by=y+h-20,s=k===this.sel;hot(bx,by,bw,14,{click:()=>{closeMenu();if(k===0)this.yes();},hover:()=>{this.sel=k;}});uiRow(bx,by,bw,14,s);txtC(l,bx+bw/2,by+5,s?'#f4d978':'#e9dfc4');});hintBar([['confirm','Choose'],['move','Switch'],['back','No']]);}}

// ---------- HUD ----------
const HUDI={
  heart:['.ee.ee.','eEEeeee','eEeeeee','eeeeeee','.eeeee.','..eee..','...e...'],
  meat:['..EEEe.','.EEEEEe','.EwEEEe','.eEEEe.','..ee...','.ww....','w..w...'],
  bottle:['..dd..','..gg..','.gLLg.','.g..g.','.gllg.','.gllg.','.gllg.','..gg..'],
  eye:['...qqq...','.qqwwwqq.','qwwpppwwq','qwwpkpwwq','.qqwwwqq.','...qqq...'],
  bolt:['..y','.y.','yyy','.y.','y..'],
  rad:['.yyyyy.','yykykyy','ykkykky','yyykyyy','yykkkyy','yykkkyy','.yyyyy.']};
const HUDP={q:'#c8b8e8',e:'#d8453a',E:'#ff8a7a',w:'#eee8d5',g:'#9aa0a6',L:'#cfe6f0',l:'#3c8ad0',d:'#55595d',k:'#1a1410',p:'#8e5cc2',y:'#e8c547'};
function hudIcon(n,x,y,dim){if(HUDIC[n]){const m=HUDI[n],cx=x+m[0].length/2,cy=y+m.length/2,s=n==='bolt'?8:10;if(dim)ctx.globalAlpha=.4;ctx.drawImage(HUDIC[n],RP(cx-s/2),RP(cy-s/2),s,s);ctx.globalAlpha=1;return;}const m=HUDI[n];for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++){const ch=m[r][c];if(ch==='.')continue;R(x+c+1,y+r+1,1,1,'rgba(0,0,0,0.5)');}for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++){const ch=m[r][c];if(ch==='.')continue;R(x+c,y+r,1,1,dim?'#5a4a38':HUDP[ch]);}}
const mini=mk(64,64);let miniT=0,HUD_RY=4;// HUD_RY: next free y in the top-right column
function bar(x,y,w,h,v,max,col,col2,label){
  const th=uiTheme();
  // recessed themed gauge housing
  R(x-1,y-1,w+2,h+2,th.ink);R(x-1,y+h+1,w+2,.5,th.hi);
  R(x,y,w,h,`rgba(${th.bg[2][0]},${th.bg[2][1]},${th.bg[2][2]},0.95)`);R(x,y,w,.6,'rgba(0,0,0,0.55)');
  const f=(max>0?clamp(v/max,0,1):0)*w;
  if(f>0){
    const fw=RP(f);
    ctx.fillStyle=lgrad(ctx,0,y,0,y+h,[col2,col,dk(col,.55)]);ctx.fillRect(x,y,fw,h);
    // curved glass sheen + bright leading pip
    R(x,y+.25,fw,Math.max(.6,h*.28),'rgba(255,244,218,0.24)');
    R(x,y+h-.5,fw,.5,'rgba(0,0,0,0.32)');
    if(fw>=1.5)R(x+fw-.6,y,.6,h,'rgba(255,246,220,0.48)');
  }
  const seg=w>=48?10:w>=24?5:4;
  for(let i=1;i<seg;i++)R(RP(x+w*i/seg),y,.5,h,'rgba(10,8,5,0.42)');
  // themed end-cap ticks
  R(x-1,y,.6,h,th.rimH);R(x+w+.4,y,.6,h,th.rimH);
  if(label)txt(label,x-tw(label)-3,y+(h-5)/2,'#b8a888');
}
const HUDC={hp:['#7e3426','#a24a36'],food:['#8a6a32','#a8864a'],water:['#465e6a','#62808e'],sleep:['#5e5462','#7a6e7e'],sta:['#8a7e64','#a89a7c'],tex:'#cbbd9c',dim:'#7a6c58',warn:'#c86a4a'};
// v10.21: the HUD is drawn at its own pixel scale, a whole number of device pixels per HUD pixel so it stays crisp.
// UI size: Auto (3/4 of the world scale on big screens), Small (1/2), Medium (3/4), Large (full).
const UI_NAMES=['Auto','Small','Medium','Large'];
function uiK(){const med=Math.max(1,Math.min(K-1,Math.round(K*.75))),small=Math.max(1,Math.min(med-1,Math.round(K*.5)));return [K>=3?med:K,small,med,K][SETTINGS.ui|0];}
function uiScaled(fn){const ku=uiK();if(ku===K)return fn();const u=ku/K,sw=W,sh=H;ctx.save();ctx.scale(u,u);W=Math.floor(sw/u);H=Math.floor(sh/u);try{fn();}finally{W=sw;H=sh;ctx.restore();}}
function drawHUD(dt){
  const th=uiTheme(),hm=SETTINGS.hud|0;
  // Hidden HUD mode: tick transient timers cleanly and skip overlays
  if(hm===3){
    for(let i=notes.length-1;i>=0;i--){notes[i].life-=dt;if(notes[i].life<=0)notes.splice(i,1);}
    if(banner){banner.life-=dt;if(banner.life<=0)banner=null;}
    return;
  }
  // stats
  const resT='DMG RES '+Math.round(armorDR())+'%   RAD RES '+Math.round(radRes())+'%',PW=Math.max(96,46+tw(resT));// plain-language resistances
  const blink=Math.floor(performance.now()/350)%2,pul=.5+.5*Math.sin(performance.now()/260);
  const mh=maxHP(),cap=hpCap(),lowHP=P.hp<mh*.25;
  plate(4,4,PW,54,lowHP?{border:blink?'rgba(214,76,58,0.85)':'rgba(156,64,48,0.7)',accent:'rgba(204,64,46,0.22)'}:null);
  const warnBar=(c,low)=>low?[dk(c[0],1+pul*.35),dk(c[1],1+pul*.35)]:c;
  let c=warnBar(HUDC.hp,lowHP);hudIcon('heart',9,6,lowHP&&blink);bar(24,8,68,4,P.hp,mh,c[0],c[1],'');if(cap<mh){const rw=68*(1-cap/mh);ctx.fillStyle='rgba(70,80,40,0.78)';ctx.fillRect(24+68-rw,8,rw,4);for(let i=0;i<rw;i+=2)R(24+68-rw+i,8,.5,4,'rgba(20,24,10,0.65)');}
  c=warnBar(HUDC.food,P.food<20);hudIcon('meat',9,15,P.food<20&&blink);bar(24,17,68,4,P.food,100,c[0],c[1],'');
  c=warnBar(HUDC.water,P.water<20);hudIcon('bottle',10,24,P.water<20&&blink);bar(24,26,68,4,P.water,100,c[0],c[1],'');
  c=warnBar(HUDC.sleep,P.fat<25);hudIcon('eye',8,34,P.fat<25&&blink);bar(24,35,68,4,P.fat,100,c[0],c[1],'');
  hudIcon('bolt',11,41,false);bar(24,43,68,2,P.sta,100,HUDC.sta[0],HUDC.sta[1],'');
  uiSeam(8,48,PW-8);
  hudIcon('rad',9,49,radIn>0&&blink);txt(Math.floor(P.rad)+'%',19,51,P.rad>50?'#a8b860':P.rad>0?'#8e9a5a':HUDC.dim);txt(resT,40,51,HUDC.dim);
  // v10.16: pack on its own small plate under the condition panel
  {const full=packUsed()>=packSize(),t=packUsed()+'/'+packSize(),pw=60+tw(t);plate(4,60,pw,11,full?{border:'rgba(204,96,68,0.75)',accent:'rgba(200,82,56,0.22)'}:null);if(HUDIC.pack){if(full&&blink)ctx.globalAlpha=.45;ctx.drawImage(HUDIC.pack,7.5,61.5,8,8);ctx.globalAlpha=1;}packBar(18,64.5,38,2.5);txt(t,4+pw-5-tw(t),63,full?'#c86a4a':HUDC.dim);}
  {const af=[];if(P.poison>0)af.push('POISONED');if(P.infect)af.push('INFECTED');if(P.leg)af.push('CRIPPLED LEG');if(P.arm)af.push('CRIPPLED ARM');if(P.fat<=0)af.push('EXHAUSTED');if(P.dustChoke)af.push('DUST CHOKE');if(P.swim)af.push('SWIMMING');else if(P.wade)af.push('WADING');if((P.wet||0)>30)af.push('WET '+Math.floor(P.wet)+'%');if(P.crouch)af.push('SNEAKING');if(G.cart&&G.cart.hitch)af.push('TOWING CART');if(af.length){const t=af.join('  ');const warn=P.poison>0||P.infect||P.leg||P.arm||P.fat<=0||P.dustChoke;plate(4,73,tw(t)+10,11,warn?{border:'rgba(212,90,62,0.82)',accent:'rgba(198,64,42,0.26)'}:null);txt(t,9,76,warn?(blink?'#e08464':HUDC.warn):P.swim?'#8fc8ff':'#b8c8a0');}}
  // clock & weather badge
  const storm=stormNow(),cs='Day '+G.day+'  '+clockStr();const cw=tw(cs)+28;plate(W/2-cw/2,4,cw,13,{border:storm?'rgba(148,176,82,0.75)':null});
  const h=hour(),sx=W/2-cw/2+5;{const cx=sx+3.5,cy=10.5;ctx.save();if(storm){ctx.fillStyle='#5c683d';ctx.beginPath();ctx.ellipse(cx,cy-.4,3.4,1.9,0,0,7);ctx.fill();ctx.strokeStyle='#140e09';ctx.lineWidth=.45;ctx.stroke();ctx.fillStyle='#8c9e56';ctx.beginPath();ctx.ellipse(cx-.5,cy-.9,2.1,1.1,0,0,7);ctx.fill();R(cx-2,cy+1.6,.6,1.8,'#a4c45c');R(cx+.2,cy+1.9,.6,1.6,'#8e9a5a');R(cx+2,cy+1.4,.6,1.8,'#a4c45c');}
  else if(h>=6&&h<19){ctx.strokeStyle='rgba(232,197,71,0.55)';ctx.lineWidth=.55;for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*2.9,cy+Math.sin(a)*2.9);ctx.lineTo(cx+Math.cos(a)*3.9,cy+Math.sin(a)*3.9);ctx.stroke();}ctx.fillStyle='#c49f52';ctx.beginPath();ctx.arc(cx,cy,2.4,0,7);ctx.fill();ctx.strokeStyle='#140e09';ctx.lineWidth=.4;ctx.stroke();ctx.fillStyle='#f0dc9e';ctx.beginPath();ctx.arc(cx-.6,cy-.6,1.1,0,7);ctx.fill();}
  else{ctx.fillStyle='#b8b09e';ctx.beginPath();ctx.arc(cx,cy,2.5,0,7);ctx.fill();ctx.strokeStyle='#140e09';ctx.lineWidth=.4;ctx.stroke();ctx.fillStyle='#201a14';ctx.beginPath();ctx.arc(cx+1.2,cy-.8,2.1,0,7);ctx.fill();}ctx.restore();}
  txt(cs,sx+10,8,HUDC.tex);
  {let wt='',wc='#a8b4bc';if(storm){wt=indoors?'RADSTORM - SHELTERED':'RADSTORM';wc=indoors?'#8a9aa0':(Math.floor(performance.now()/400)%2?'#b2c864':'#7e904c');}else if(WX.kind!=='clear')wt=WX_NAME[WX.kind];
   if(wt){const ww=tw(wt)+12;plate(W/2-ww/2,18.5,ww,9.5,{alpha:.74,border:storm?'rgba(148,176,82,0.72)':null});txtC(wt,W/2,20.8,wc);}}
  // minimap (Full & Compact)
  HUD_RY=4;
  if(hm<2){
    miniT-=dt;if(mini.width!==64*K){mini.width=mini.height=64*K;miniT=0;}if(miniT<=0){miniT=.12;const g=mini.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#14110d';g.fillRect(0,0,mini.width,mini.height);g.imageSmoothingEnabled=K%2!==0;
      const s=K*.5,ptx=P.x/16,pty=P.y/16;for(let ry=Math.floor((pty-64)/MR);ry<=Math.floor((pty+64)/MR);ry++)for(let rx=Math.floor((ptx-64)/MR);rx<=Math.floor((ptx+64)/MR);rx++){const c=MAPREG.get(rx+','+ry);if(c)g.drawImage(c,Math.round(32*K+(rx*MR-ptx)*s),Math.round(32*K+(ry*MR-pty)*s),MR*s,MR*s);}}
    // v10.20: minimap in the bottom right corner, just above the hint bar; the top right holds the tutorial and cooking panels
    const mx=W-70,my=hm===1?H-74:H-88;plate(mx-5,my-5,74,74,{alpha:th.hudA+.04});R(mx-1.2,my-1.2,66.4,66.4,th.ink);ctx.drawImage(mini,mx,my,64,64);
    const toM=(wx,wy)=>[mx+32+(wx-P.x)/32,my+32+(wy-P.y)/32];
    for(const k in G.found){const f=G.found[k];const[a,b]=toM(f.x*16,f.y*16);if(a>mx&&b>my&&a<mx+63&&b<my+63){R(a-1.5,b-1.5,4,4,'rgba(0,0,0,0.75)');R(a-1,b-1,3,3,POI_COL[f.type]);}}
    for(const k in G.benches){const b=G.benches[k];const[a,c]=toM(b.x*16,b.y*16);if(a>mx&&c>my&&a<mx+63&&c<my+63){R(a-1,c-1,3,3,'#000');R(a,c,1,1,b.t==='forge'?'#ffb84a':'#8fc8ff');}}
    const edge=(wx,wy,col)=>{let[a,b]=toM(wx,wy);if(a>mx+2&&b>my+2&&a<mx+61&&b<my+61){R(a-2,b-2,4,4,'#000');R(a-1,b-1,2,2,col);return;}const dx=a-(mx+32),dy=b-(my+32),s=30/Math.max(Math.abs(dx),Math.abs(dy));R(mx+32+dx*s-2,my+32+dy*s-2,4,4,'#000');R(mx+32+dx*s-1,my+32+dy*s-1,2,2,col);};
    edge(0,0,'#e8c547');if(G.lost)edge(G.lost.x,G.lost.y,'#d8453a');if(G.cart)edge(G.cart.x,G.cart.y,'#d49a4a');
    if(G.signals)for(const sig of G.signals)edge(sig.x,sig.y,'#68d8d0');
    if(G.stashes)for(const st of G.stashes)edge(st.x,st.y,'#e8c547');
    R(mx+31,my+31,3,3,'#fff');R(mx+32,my+32,1,1,'#3a78d8');
    // minimap subtle glass edge shadow & themed compass cardinal bezel
    ctx.fillStyle=lgrad(ctx,0,my,0,my+6,['rgba(8,6,4,0.42)','rgba(8,6,4,0)']);ctx.fillRect(mx,my,64,6);
    ctx.fillStyle=lgrad(ctx,0,my+58,0,my+64,['rgba(8,6,4,0)','rgba(8,6,4,0.42)']);ctx.fillRect(mx,my+58,64,6);
    ctx.strokeStyle=th.rimH;ctx.lineWidth=.5;ctx.strokeRect(mx-.5,my-.5,65,65);
    for(const[tx,ty,tw_,th_]of[[mx+31.5,my,1,2.5],[mx+31.5,my+61.5,1,2.5],[mx,my+31.5,2.5,1],[mx+61.5,my+31.5,2.5,1]])R(tx,ty,tw_,th_,th.acc);
    // themed N notch on top bezel
    R(mx+28.5,my-6.5,7,5.5,th.ink);R(mx+29,my-6,6,4.5,th.hdr[1]);R(mx+29,my-6,6,.6,th.br);txtC('N',mx+32,my-6.2,th.title);
    const ln=locationName();{const lw=Math.max(58,tw(ln)+12);plate(mx+32-lw/2,my-18,lw,10,{alpha:th.hudA-.04});txtC(ln,mx+32,my-15.5,HUDC.tex);}
    drawTutorial(dt||.016);
  }
  // goal
  drawCookOverlay();
  if(typeof drawProgressionHUD==='function')drawProgressionHUD();
  // notes
  let ny=88;for(const n of notes){n.life-=dt;const a=clamp(n.life,0,1);const nw=tw(n.t)+10;ctx.globalAlpha=a;
    R(5,ny-1,nw,10,'rgba(6,4,2,0.35)');
    ctx.fillStyle=`rgba(${th.bg[1][0]},${th.bg[1][1]},${th.bg[1][2]},0.84)`;ctx.fillRect(4,ny-2,nw,10);
    R(4,ny-2,2.2,10,n.col||th.acc);R(4,ny-2,nw,.5,th.hi);R(4,ny+7.5,nw,.5,'rgba(0,0,0,0.55)');
    ctx.strokeStyle=th.ink;ctx.lineWidth=.6;ctx.strokeRect(4,ny-2,nw,10);
    txt(n.t,8.5,ny+.3,n.col);ctx.globalAlpha=1;ny+=11.5;}
  for(let i=notes.length-1;i>=0;i--)if(notes[i].life<=0)notes.splice(i,1);
  // bottom dock (Full only)
  if(hm===0){
    plate(4,H-15,W-8,12,{alpha:th.hudA});let bx=9;
    bx+=hint(bx,H-12.5,'inv','Pack '+packUsed()+'/'+packSize(),packUsed()>=packSize()?'#d8453a':'#e9dfc4');bx+=hint(bx,H-12.5,'map','Map');
    bx+=hint(bx,H-12.5,'heal','Heal');bx+=hint(bx,H-12.5,'eat','Eat');bx+=hint(bx,H-12.5,'fire','Craft');bx+=hint(bx,H-12.5,'light','Light');bx+=hint(bx,H-12.5,'build',BM.on?'Building':'Build',BM.on?th.title:'#e9dfc4');
    {const w=equipped(),l=litLight();let rx=W-10;if(l){const t=durStr(l.b);txt(t,rx-tw(t),H-11.5,'#ffb84a');rx-=tw(t)+12;ctx.drawImage(ICON[l.id],rx,H-14.5,10,10);rx-=6;}
     const wn=w?ITEMS[w.id].n+' '+Math.floor(w.c)+'%':'Fists';txt(wn,rx-tw(wn),H-11.5,w&&w.c<25?'#d8453a':'#9a8a74');
     const sepX=rx-tw(wn)-6;if(sepX>bx+2){R(sepX,H-13,.6,8,'rgba(12,8,5,0.65)');R(sepX+.6,H-13,.5,8,th.hi);}}
  }
  // bottom hotbar (6 slots for equippable/usable backpack items; hidden while building)
  if(!BM.on&&!dead){
    syncHotbar();
    if(hbPopT>0)hbPopT=Math.max(0,hbPopT-dt);
    const pad=lastDev==='pad',sw=20,gap=2.5,bw=HB_N*sw+(HB_N-1)*gap+12+(pad?14:0),bh=28,hx=Math.round(W/2-bw/2),hy=hm===0?H-45:H-32;
    plate(hx,hy,bw,bh,{alpha:th.hudA+.04});
    const x0=hx+6+(pad?7:0);
    if(pad){txt('<',hx+4,hy+10.5,th.title);txt('>',hx+bw-8,hy+10.5,th.title);}
    let hovId=null,hovS=null,hovX=0;const _tr=ctx.getTransform(),_mx=(MOUSE.x-_tr.e)/_tr.a,_my=(MOUSE.y-_tr.f)/_tr.d;
    const hSel=G.hbSel|0;
    for(let i=0;i<HB_N;i++){
      if(hbFlash[i]>0)hbFlash[i]=Math.max(0,hbFlash[i]-dt);
      const sx=x0+i*(sw+gap),sy=hy+4,id=G.hotbar[i],f=id?hbFind(id):null,s=f?f.s:null,it=id?ITEMS[id]:null;
      const isCur=pad&&i===hSel,act=!!(s&&(s.eq||s.lit))||hbFlash[i]>0||isCur;
      uiIconWell(sx,sy,sw,sw,act);
      hot(sx,sy,sw,sw,{click:()=>{if(!menus.length&&!P.busy&&!P.carry)useHotbar(i);}});
      if(id&&_mx>=sx&&_mx<sx+sw&&_my>=sy&&_my<sy+sw){hovId=id;hovS=s;hovX=sx+sw/2;}
      if(s&&it){
        ctx.drawImage(ICON[id],sx,sy,20,20);
        const tot=countIn(G.inv,id);
        if(tot>1){const t=String(tot),w=tw(t)+2;R(sx+sw-w-1,sy+12.5,w,6,'rgba(12,9,6,0.78)');txt(t,sx+sw-tw(t)-1.5,sy+13.2,'#f6efe0');}
        if(s.c!==undefined){const c=clamp(s.c/100,0,1),col=c>.5?'#6ec046':c>.25?'#e8c547':'#d8453a';R(sx+1.5,sy+16.5,17,2.4,'#0e0a07');R(sx+2,sy+17,Math.max(1,Math.round(16*c)),1.4,col);}
        else if(it.light&&s.b!==undefined&&it.burn){const c=clamp(s.b/it.burn,0,1);R(sx+1.5,sy+16.5,17,2.4,'#0e0a07');R(sx+2,sy+17,Math.max(1,Math.round(16*c)),1.4,'#ffb84a');}
        if(s.eq){ctx.fillStyle=th.ink;ctx.beginPath();ctx.moveTo(sx+16.5,sy+1);ctx.lineTo(sx+19,sy+3.5);ctx.lineTo(sx+16.5,sy+6);ctx.lineTo(sx+14,sy+3.5);ctx.closePath();ctx.fill();ctx.fillStyle=th.acc;ctx.beginPath();ctx.moveTo(sx+16.5,sy+1.7);ctx.lineTo(sx+18.3,sy+3.5);ctx.lineTo(sx+16.5,sy+5.3);ctx.lineTo(sx+14.7,sy+3.5);ctx.closePath();ctx.fill();}
        if(s.lit){ctx.fillStyle='rgba(255,160,50,0.34)';ctx.beginPath();ctx.arc(sx+16.5,sy+3.5,2.8,0,7);ctx.fill();R(sx+15,sy+2,3,3,'#ffb84a');R(sx+15.7,sy+2.5,1.4,1.4,'#fff4cf');}
      }
      // slot number keycap pip + controller cursor caret
      R(sx+.8,sy+.8,6.2,6.2,th.ink);R(sx+1.2,sy+1.2,5.4,5.4,act?th.acc:th.hdr[1]);
      txt(String(i+1),sx+2.2,sy+1.2,act?th.ink:th.title,1,null);
      if(isCur){ctx.fillStyle=th.accHi;ctx.beginPath();ctx.moveTo(sx+sw/2,sy-1);ctx.lineTo(sx+sw/2-2.6,sy-3.6);ctx.lineTo(sx+sw/2+2.6,sy-3.6);ctx.closePath();ctx.fill();}
    }
    // tooltip on mouse hover or controller D-pad selection
    if(!target&&!P.carry){
      const tid=hovId||(pad&&hbPopT>0?G.hotbar[hSel]:null);
      if(tid){
        const f=hovS?{s:hovS}:hbFind(tid),s=f?f.s:null,it=ITEMS[tid],tot=countIn(G.inv,tid);
        const suf=tot>1?' x'+tot:(s&&s.c!==undefined?' '+Math.floor(s.c)+'%':'');
        const actHint=(pad&&!hovId&&!it.wpn)?'  ['+padT('A')+'] Use':'';
        const lbl=it.n+suf+actHint,cx_=hovId?hovX:x0+hSel*(sw+gap)+sw/2;
        const lw=tw(lbl)+10,lx=clamp(Math.round(cx_-lw/2),4,W-lw-4),ly=hy-13;
        plate(lx,ly,lw,10.5,{alpha:th.hudA+.04});txtC(lbl,lx+lw/2,ly+2.5,th.title);
      }
    }
  }
  // prompt
  const pyP=BM.on?(hm===0?H-38:H-24):(hm===0?H-62:H-49);
  if(P.carry&&!dead){const s=P.carry;const parts=[['interact','Place'],[lastDev==='pad'?'tabL':'heal','Rotate'],['back','Cancel']];let w=12;for(const[a,l]of parts)w+=(lastDev==='pad'?10:tw(KB[a]||a)+7)+tw(l)+10;const x=Math.round(W/2-w/2),y=pyP;plate(x,y,w,14,{alpha:th.hudA+.04});let xx=x+6;
    for(const[a,l]of parts){drawBtn(xx,y+3.5,a);const bw=lastDev==='pad'?10:tw(KB[a]||a)+7;txt(l,xx+bw,y+4.5,a==='interact'&&!s.ok?'#8a6a58':HUDC.tex);hot(xx-2,y,bw+tw(l)+6,14,{click:()=>{INJ[a]=1;}});xx+=bw+tw(l)+10;}}
  if(target&&!dead&&target.f){const l=target.label;const bw=lastDev==='pad'?10:tw(KB.interact)+7,bw2=lastDev==='pad'?10:tw(KB.alt)+7;const w=tw(l)+bw+bw2+tw('Move')+20;const x=Math.round(W/2-w/2),y=pyP;plate(x,y,w,14,{alpha:th.hudA+.04});
    drawBtn(x+6,y+3.5,'interact');txt(l,x+6+bw,y+4.5,HUDC.tex);const x2=x+6+bw+tw(l)+8;drawBtn(x2,y+3.5,'alt');txt('Move',x2+bw2,y+4.5,HUDC.tex);hot(x,y,x2-x-2,14,{click:()=>{INJ.interact=1;}});hot(x2-2,y,w-(x2-x)+2,14,{click:()=>{INJ.alt=1;}});}
  else if(target&&!dead){const l=target.label;const bw=lastDev==='pad'?10:tw(KB.interact)+7;const w=tw(l)+bw+12;const x=Math.round(W/2-w/2),y=pyP;plate(x,y,w,14,{alpha:th.hudA+.04});drawBtn(x+6,y+3.5,'interact');txt(l,x+6+bw,y+4.5,HUDC.tex);hot(x,y,w,14,{click:()=>{INJ.interact=1;}});}
  if(P.busy){const pr=clamp(P.busy.t/P.busy.need,0,1),sx2=RP(isoX(P.x,P.y)-camX)-13,sy2=RP(isoY(P.x,P.y)-camY)-28;plate(sx2-4,sy2-3,34,9,{alpha:.86});bar(sx2,sy2,26,3,pr,1,'#a8864a','#d4b472','');}
  // banner
  if(banner){banner.life-=dt;const a=clamp(Math.min(banner.life,3.2-banner.life)*3,0,1);ctx.globalAlpha=a;const w=Math.round(Math.max(tw(banner.t,2),tw(banner.sub))+46);const by=24,bx=Math.round(W/2-w/2);
    const warn=/radiation/i.test(banner.sub);
    plate(bx,by,w,31,{alpha:.88,border:warn?'rgba(156,178,86,0.82)':th.rim});
    // themed side chevron wing ornaments
    ctx.fillStyle=warn?'#8a9e52':th.br;
    ctx.beginPath();ctx.moveTo(bx-5,by+15.5);ctx.lineTo(bx,by+11.5);ctx.lineTo(bx,by+19.5);ctx.closePath();ctx.fill();ctx.strokeStyle=th.ink;ctx.lineWidth=.7;ctx.stroke();
    ctx.beginPath();ctx.moveTo(bx+w+5,by+15.5);ctx.lineTo(bx+w,by+11.5);ctx.lineTo(bx+w,by+19.5);ctx.closePath();ctx.fill();ctx.stroke();
    const sub=banner.sub.toUpperCase(),sw=tw(sub);txtC(sub,W/2,by+5,warn?'#9cb062':'#a69274');
    const lw1=W/2-sw/2-bx-14;if(lw1>4){uiSeam(bx+10,by+7.5,lw1);uiSeam(W/2+sw/2+4,by+7.5,lw1);}
    txtC(banner.t,W/2,by+14.5,warn?'#b8cc76':th.title,2,'#0e0a07');ctx.globalAlpha=1;if(banner.life<=0)banner=null;}}
