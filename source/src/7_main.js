// ================= RENDER =================
let camX=0,camY=0,demoT=0;const LOOK={x:0,y:0},CAMO={x:0,y:0};
let LC,lg,VIG;function buildScreenBufs(){LC=mk(Math.ceil(W/2),Math.ceil(H/2));lg=LC.getContext('2d');VIG=mk(W,H,g=>{const gr=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,Math.max(W,H)*.62);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,0.5)');g.fillStyle=gr;g.fillRect(0,0,W,H);});}
buildScreenBufs();RESIZE.push(buildScreenBufs);
function drawMenus(){for(const m of menus){if(m.full){m.draw();continue;}const sw=W,sh=H,ox=Math.floor((W-MW)/2),oy=Math.floor((H-MH)/2);if(ox||oy)R(0,0,W,H,'rgba(0,0,0,0.35)');ctx.save();ctx.translate(ox,oy);W=MW;H=MH;MENUOFF=[ox,oy,sw,sh];try{m.draw();}finally{W=sw;H=sh;MENUOFF=null;ctx.restore();}}}
const rain=[];for(let i=0;i<140;i++)rain.push({x:Math.random()*W,y:Math.random()*H,s:rand(140,220)});
const dust=[];for(let i=0;i<40;i++)dust.push({x:Math.random()*W,y:Math.random()*H,vx:rand(4,12),vy:rand(-2,2),p:Math.random()*6});
function objSprite(o){if(o.used&&(o.t==='deadtree'||o.t==='rock'||o.t==='bush'||o.t==='scrappile'||o.t==='deadcrop'))return null;
  const arr=(o.used&&SPR[o.t+'_dim'])?SPR[o.t+'_dim']:SPR[o.t];return arr[o.v%arr.length];}
function drawPlant(x,y,pl){const c=CROPS[pl.c],pr=cropProg(pl);const st=pr>=1?3:Math.floor(pr*3);const cx=x+8,by=y+7;
  if(st===0){R(cx-1,by-2,1,2,c.leaf);R(cx+1,by-3,1,3,c.leaf);return;}
  if(st===1){R(cx,by-6,1,6,c.leaf);R(cx-2,by-4,2,1,c.leaf);R(cx+1,by-5,2,1,c.leaf);return;}
  const hgt=st===3?11:9;R(cx-1,by-hgt,1,hgt,'#18120d');R(cx,by-hgt,1,hgt,c.leaf);for(let i=0;i<3;i++){R(cx-4,by-3-i*3,4,1,c.leaf);R(cx+1,by-4-i*3,4,1,c.leaf);}
  if(st===3){for(const[a,b]of[[-3,-5],[2,-7],[-2,-9],[3,-3]]){R(cx+a-1,by+b-1,3,3,'#18120d');R(cx+a,by+b,2,2,c.col);}if(Math.floor(performance.now()/300)%3===0)R(cx+4,by-hgt-1,1,1,'#fff');}}
function renderScene(dt,demo){
  const lights=[];
  if(!demo){const L=litLight();if(L)lights.push({x:P.x,y:P.y-8,r:ITEMS[L.id].light+Math.sin(performance.now()/90)*2.5,col:'rgba(255,170,80,0.22)'});
    if(typeof headlampLit==='function'&&headlampLit()){const fa=P.faceA===undefined?.785:P.faceA;lights.push({x:P.x+Math.cos(fa)*14,y:P.y-10+Math.sin(fa)*14,r:76,col:'rgba(235,244,255,0.26)'});}
    const wEq=equipped();if(wEq&&wEq.mod==='glow')lights.push({x:P.x,y:P.y-6,r:44+Math.sin(performance.now()/240)*2,col:'rgba(156,196,118,0.22)'});
    for(const[x,y]of[[-3,-3],[3,-3],[0,1]])lights.push({x:x*16+8,y:y*16+8,r:60,col:'rgba(255,190,110,0.12)'});}
  renderWorld(dt,lights);
  const dark=darkness(),storm=stormNow(),h=hour();
  if(!demo&&!storm&&dark<.3){for(const d of dust){d.x+=d.vx*dt;d.y+=d.vy*dt+Math.sin(performance.now()/1000+d.p)*.1;if(d.x>W)d.x=0;if(d.y<0)d.y=H;if(d.y>H)d.y=0;R(Math.round(d.x),Math.round(d.y),1,1,'rgba(230,200,150,0.35)');}}
  {const mk=moonLight(),dk=dark*(1-.5*mk);drawLighting(dk,lights);if(dark>.05&&mk>.05){ctx.globalAlpha=Math.min(1,dark)*mk*.16;R(0,0,W,H,'#5a82c8');ctx.globalAlpha=1;}}if(typeof drawAtmoHaze==='function')drawAtmoHaze(dark,demo);if(typeof drawSunbeams==='function')drawSunbeams(dark,demo);drawHeat(dt,dark,demo);drawWeather(dt,demo,dark);drawFliers(dt,dark,demo);
  if(h>=6&&h<17)R(0,0,W,H,'rgba(255,190,110,0.06)');if(h>=17&&h<20.5)R(0,0,W,H,`rgba(255,110,40,${0.1*Math.sin((h-17)/3.5*Math.PI)})`);
  if(storm){R(0,0,W,H,'rgba(80,255,60,0.07)');const ra=(!demo&&indoors)?0.12:0.35;for(const r of rain){r.y+=r.s*dt;r.x-=r.s*.35*dt;if(r.y>H){r.y=-4;r.x=Math.random()*W+60;}if(r.x<0)r.x+=W;R(Math.round(r.x),Math.round(r.y),1,4,`rgba(170,255,120,${ra})`);}}
  if(flashT>0){flashT-=dt;R(0,0,W,H,`rgba(220,255,210,${flashT*2.5})`);}
  if(!demo&&P.dustChoke){const a=.14+Math.sin(performance.now()/280)*.04;R(0,0,W,H,`rgba(164,126,78,${a})`);}
  if(!demo&&radIn>0){const a=.12+Math.sin(performance.now()/150)*.06;ctx.globalAlpha=a;R(0,0,W,6,'#9cff3c');R(0,H-6,W,6,'#9cff3c');R(0,0,6,H,'#9cff3c');R(W-6,0,6,H,'#9cff3c');ctx.globalAlpha=1;}
  if(hurtFlash>0){hurtFlash-=dt;ctx.globalAlpha=hurtFlash*1.5;R(0,0,W,8,'#c0392b');R(0,H-8,W,8,'#c0392b');R(0,0,8,H,'#c0392b');R(W-8,0,8,H,'#c0392b');ctx.globalAlpha=1;}
  ctx.drawImage(VIG,0,0);}

// ================= TITLE =================
const title={sel:0,hasSave:false,t:0};
function titleItems(){const s=[];if(title.hasSave){s.push(['Continue',()=>{const m=mostRecentSlot();if(!m||!loadSlot(m.id))openMenu(new DiffMenu());}]);s.push(['Load World',()=>openMenu(new LoadMenu())]);}
  s.push(['New World',()=>openMenu(new DiffMenu())]);s.push(['Options',()=>openMenu(new OptionsMenu())]);s.push(['Controls',()=>openMenu(new ControlsMenu())]);s.push(['Quit',()=>openMenu(new ConfirmMenu('Quit Dustbound?',quitGame))]);return s;}
function setupDemo(){enemies=[];parts=[];floats=[];if(typeof PROJ!=='undefined')PROJ=[];if(typeof HAZ!=='undefined')HAZ=[];dead=null;target=null;banner=null;SEED=424242;resetWorldCaches();ROOFA.clear();G={fires:[{x:-24,y:12*16+12,burn:999,pots:[{o:'cookmeat',n:1,t:0,need:9},null]}],carc:[],xp:{},stovePots:[null,null,null],inv:[],time:.79,day:1,wt:0,F:{workbench:1,stove:1,locker:3,crate:1,planter:6,bed:1,purifier:1,collector:1,trophy:1},planters:[{c:'dustroot',t:-9999},{c:'glowberry',t:-9999},{c:'ironcorn',t:-200},null,{c:'dustroot',t:-50},{c:'glowberry',t:-9999},...blankArr(6)],relics:{coin:1,duck:1,globe:1},ground:[],upg:{pack:0,mask:0,armor:0,boots:0,cloak:0,head:0,gloves:0,belt:0},pur:{q:0},col:0,found:{},lost:null,seen:{}};P={x:0,y:0,fx:0,fy:1};}
function updateTitle(dt,I){title.t+=dt;const items=titleItems();if(I.up)title.sel=(title.sel+items.length-1)%items.length,sfx('ui');if(I.down)title.sel=(title.sel+1)%items.length,sfx('ui');title.sel=clamp(title.sel,0,items.length-1);if(I.confirm)items[title.sel][1]();}
function drawTitle(dt){demoT+=dt;const wx=Math.cos(demoT*.05)*90,wy=60+Math.sin(demoT*.05)*70;camX=isoX(wx,wy)-W/2;camY=isoY(wx,wy)-H/2;const oldT=G.time;renderScene(dt,true);
  R(0,0,W,H,'rgba(10,8,6,0.42)');const y=48+Math.sin(title.t*1.5)*1.8;
  // subtle translucent weathered nameplate ribbon behind title
  const th=uiTheme();
  const twT=tw('DUSTBOUND',5),bwT=twT+36;
  plate(W/2-bwT/2,y-6,bwT,52,{alpha:.64,border:th.rim});
  txtC('DUSTBOUND',W/2+2,y+2,'#2a1408',5,null);txtC('DUSTBOUND',W/2,y,'#e07b28',5,'#4e220c');
  uiSeam(W/2-twT/2,y+29,twT,true);
  txtC('scavenge. survive. hoard. repeat.',W/2,y+35.5,'#e9dfc4');
  const items=titleItems(),mwT=126,mhT=items.length*17+10;
  plate(W/2-mwT/2,114,mwT,mhT,{alpha:.72});
  items.forEach(([l],i)=>{const yy=120+i*17,s=i===title.sel,w=112;hot(W/2-w/2,yy,w,14,pickZ(title,i,1));uiRow(W/2-w/2,yy,w,14,s,null,i%2);txtC(l,W/2,yy+4.5,s?th.accHi:'#e9dfc4');});
  txtC(lastDev==='pad'?'Controller ready':'Keyboard: WASD + E   |   Plug in a controller any time',W/2,H-24,'#9a8a74');
  hintBar([['confirm','Select'],['move','Move']]);{const vs='v1.0.0';txt(vs,W-10-tw(vs),H-11,'#8a7a64');}}

// ================= LOOP =================
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;ENB=performance.now()+3;if(typeof musUpdate==='function')musUpdate(dt);if(typeof ambUpdate==='function')ambUpdate(dt);RIGF=(RIGF+1)%4;if(typeof rigWarm==='function'){if(state==='title')rigWarm(8);else if(RIGF===0)rigWarm(0,1);}
  try{mouseFrame();const I=readInput(dt);ctx.setTransform(K,0,0,K,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;
    if(state==='title'){if(!menus.length)updateTitle(dt,I);else menus[menus.length-1].update(I,dt);if(state==='title'){drawTitle(dt);drawMenus();}}
    if(state==='play'){
      syncFloor();if(I.f1)dbgOpen();if(!menus.length){buildTick(I);fireTick(I);}
      if(menus.length)menus[menus.length-1].update(I,dt);else updatePlay(dt,I);if(DEBUG.god&&P&&!dead)P.hp=hpCap();
      if(state==='play'){shake=Math.max(0,shake-dt*12);{const on=SETTINGS.look&&!menus.length&&!dead,lx=on?gpRS[0]*W*.34:0,ly=on?gpRS[1]*H*.36:0,e=1-Math.exp(-dt*(lx||ly?3.2:4.5));LOOK.x+=(lx-LOOK.x)*e;LOOK.y+=(ly-LOOK.y)*e;}
        // camera locked to the survivor on the device-pixel grid (no lag rounding wobble); only the look-around offset is smoothed
        CAMO.x=lerp(CAMO.x,LOOK.x,Math.min(1,dt*8));CAMO.y=lerp(CAMO.y,LOOK.y,Math.min(1,dt*8));camX=RP(isoX(P.x,P.y))+RP(-W/2+CAMO.x);camY=RP(isoY(P.x,P.y))+RP(-14-H/2+CAMO.y);
        const cx=camX,cy=camY;camX=camX+(shake?rand(-shake,shake):0);camY=camY+(shake?rand(-shake,shake):0);
        renderScene(dt,false);uiScaled(()=>{drawHUD(dt);drawBuildHUD();drawPlaceHUD();});camX=cx;camY=cy;
        if(dead){R(0,0,W,H,`rgba(36,6,4,${Math.min(.72,dead.t*.55)})`);if(dead.t>.6){const dw=236,dh=104,dx=Math.round(W/2-dw/2),dy=Math.round(H/2-dh/2);
          panel(dx,dy,dw,dh,null,{alpha:.90,border:'rgba(182,66,52,0.82)',accent:'rgba(192,57,43,0.35)'});
          txtC('YOU DIED',W/2,dy+12,'#c84234',4,'#140806');uiSeam(dx+18,dy+37,dw-36,true);
          txtC(dead.cause+' near '+dead.where,W/2,dy+44,'#e9dfc4');
          txtC('Your backpack was dropped where you fell.',W/2,dy+56,'#b8a888');
          txtC('Your stash and shelter are safe.',W/2,dy+65,'#b8a888');
          if(dead.t>1.2){const bw=104,bx=W/2-bw/2,by=dy+79;hot(bx,by,bw,15,{click:()=>{INJ.confirm=1;}});uiRow(bx,by,bw,15,true,'#c84234');drawBtn(bx+7,by+4,'confirm');txt('Wake up at home',bx+20,by+5,'#f4d978');}}}
        drawMenus();
        if(sleepFade>0){sleepFade-=dt;R(0,0,W,H,`rgba(0,0,0,${clamp(sleepFade,0,1)})`);}}}
  }catch(e){console.error(e);}
  requestAnimationFrame(frame);}
function boot(){genTiles();genSprites();genExtraSprites();genIsoSprites();genWalls();genEdges();genIcons();genIconsHD();applyItemIcons();if(typeof applyClothingIcons==='function')applyClothingIcons();genIsoWalls();importLegacySave();refreshTitleSaves();setupDemo();requestAnimationFrame(frame);}
