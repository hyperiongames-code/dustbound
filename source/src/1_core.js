'use strict';
// ================= CORE =================
let W=480,H=270;const TS=16,CS=32,MW=480,MH=270;const RESIZE=[];
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
let K=1;const RP=v=>Math.round(v*K)/K;
function fit(){const dpr=window.devicePixelRatio||1,dw=Math.max(1,Math.floor(innerWidth*dpr)),dh=Math.max(1,Math.floor(innerHeight*dpr));
  let k=Math.max(1,Math.round(dh/300));while(k>1&&(dw/k<MW||dh/k<MH))k--;let w=Math.floor(dw/k),h=Math.floor(dh/k);
  if(w<MW||h<MH){w=Math.max(MW,w);h=Math.max(MH,h);}
  if(w!==W||h!==H||k!==K||cv.width!==w*k){W=w;H=h;K=k;cv.width=W*K;cv.height=H*K;for(const f of RESIZE)f();}
  const s=Math.min(dw/(W*K),dh/(H*K),1),cw=W*K*s/dpr,ch=H*K*s/dpr;cv.style.width=cw+'px';cv.style.height=ch+'px';cv.style.left=((innerWidth-cw)/2)+'px';cv.style.top=((innerHeight-ch)/2)+'px';}
addEventListener('resize',fit);fit();

const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, pmod=(a,m)=>((a%m)+m)%m;
const rand=(a,b)=>a+Math.random()*(b-a), irand=(a,b)=>Math.floor(a+Math.random()*(b-a+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
function ihash(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return h>>>0;}
function hash(x,y,s){return ihash(x,y,s)/4294967296;}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,y,s,o=3){let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){t+=vnoise(x*f,y*f,s+i*101)*a;n+=a;a*=.5;f*=2.03;}return t/n;}
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;fn&&fn(g,w,h);return c;}
let MENUOFF=null;function R(x,y,w,h,c){ctx.fillStyle=c;if(MENUOFF&&x===0&&y===0&&w===W&&h===H){ctx.fillRect(-MENUOFF[0],-MENUOFF[1],MENUOFF[2],MENUOFF[3]);return;}ctx.fillRect(x,y,w,h);}

// ---------- pixel font (3x5) ----------
const FONT={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
'0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',
'.':'000000000000010',',':'000000000010100',':':'000010000010000','!':'010010010000010','?':'110001010000010','-':'000000111000000','+':'000010111010000','/':'001001010100100','(':'010100100100010',')':'010001001001010',"'":'010010000000000','%':'101001010100101','>':'100010001010100','<':'001010100010001','[':'110100100100110',']':'011001001001011','#':'101111101111101','*':'101010101000000','=':'000111000111000','&':'010101010101011','_':'000000000000111','"':'101101000000000','^':'010101000000000','~':'000011110000000'};
const glyphCache={};
function glyph(ch,col){const k=col+ch;let g=glyphCache[k];if(!g){const d=FONT[ch];g=mk(3,5,gc=>{if(d){gc.fillStyle=col;for(let i=0;i<15;i++)if(d[i]==='1')gc.fillRect(i%3,(i/3)|0,1,1);}});glyphCache[k]=g;}return g;}
function drawS(s,x,y,col,sc){let cx=x;for(const ch of s){if(ch!==' ')ctx.drawImage(glyph(ch,col),cx,y,3*sc,5*sc);cx+=4*sc;}}
// UI text: embedded Barlow Condensed, drawn at full screen resolution (crisp at any size); the original
// 3x5 pixel font is only used for the first instant before the typeface has loaded
let UIF=false;const TWC=new Map();
(function(){try{if(typeof UIFONT_B64==='undefined'||typeof FontFace==='undefined')return;const b=atob(UIFONT_B64),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  const ff=new FontFace('DBUI',u.buffer);ff.load().then(f=>{document.fonts.add(f);UIF=true;TWC.clear();}).catch(()=>{});}catch(e){}})();
const uiFont=sc=>(7.3*sc).toFixed(2)+'px DBUI';
function txtPx(s,x,y,col,sc,sh){x=Math.round(x);y=Math.round(y);if(sh)drawS(s,x+sc,y+sc,sh,sc);drawS(s,x,y,col,sc);}
function txt(s,x,y,col='#e9dfc4',sc=1,sh='#120d08'){s=String(s).toUpperCase();if(!UIF)return txtPx(s,x,y,col,sc,sh);
  ctx.font=uiFont(sc);ctx.textBaseline='alphabetic';ctx.textAlign='left';try{ctx.letterSpacing=(.28*sc)+'px';}catch(e){}const by=Math.round(y)+5*sc;x=Math.round(x);
  if(sh){ctx.fillStyle=sh;ctx.fillText(s,x+.55*sc,by+.6*sc);}ctx.fillStyle=col;ctx.fillText(s,x,by);}
function tw(s,sc=1){s=String(s).toUpperCase();if(!UIF)return s.length*4*sc-sc;const k=sc+'|'+s;let w=TWC.get(k);
  if(w===undefined){ctx.font=uiFont(sc);try{ctx.letterSpacing=(.28*sc)+'px';}catch(e){}w=ctx.measureText(s).width-.28*sc;if(TWC.size>4000)TWC.clear();TWC.set(k,w);}return w;}
function txtC(s,cx,y,col,sc=1,sh){txt(s,cx-tw(s,sc)/2,y,col,sc,sh);}
function wrap(s,n){const out=[];let line='';for(const w of String(s).split(' ')){if((line+' '+w).trim().length>n){out.push(line.trim());line=w;}else line+=' '+w;}if(line.trim())out.push(line.trim());return out;}

// ---------- audio ----------
let AC=null,muted=false;
function audioInit(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}if(AC){setTimeout(loadSteps,0);setTimeout(()=>{if(typeof loadSfx==='function')loadSfx();},0);}}
const SFX={pick:['square',660,990,.07,.05],hit:['sawtooth',220,60,.12,.08],swing:['triangle',380,140,.09,.05],hurt:['sawtooth',140,45,.22,.1],craft:['square',523,1046,.18,.05],ui:['square',520,520,.025,.03],deny:['square',170,120,.14,.05],eat:['triangle',220,340,.12,.07],tick:['square',1800,1800,.008,.03],discover:['triangle',392,784,.4,.07],kill:['sawtooth',300,40,.25,.07],step:['triangle',90,60,.03,.02],chop:['square',130,90,.07,.06]};
function sfx(n){if(!AC||muted)return;if(typeof sfxSample==='function'&&sfxSample(n))return;try{const p=SFX[n];if(!p)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=p[0];o.frequency.setValueAtTime(p[1],t);o.frequency.exponentialRampToValueAtTime(Math.max(20,p[2]),t+p[3]);g.gain.setValueAtTime(p[4],t);g.gain.exponentialRampToValueAtTime(0.0001,t+p[3]+0.02);o.connect(g);g.connect(abus('sfx'));o.start(t);o.stop(t+p[3]+0.05);if(n==='discover'){setTimeout(()=>sfxTone(988,.3,.05),140);}}catch(e){}}
function sfxTone(f,d,v){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(abus('sfx'));o.start(t);o.stop(t+d+.05);}catch(e){}}
// ---------- footsteps: filtered-noise bursts, shaped per surface, randomised so no two steps match ----------
let NOISEB=null,lastStepT=0,stepN=0;
function noiseBuf(){if(NOISEB&&NOISEB.sampleRate===AC.sampleRate)return NOISEB;const n=AC.sampleRate|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISEB=b;}
// kind: dirt, sand, grass, gravel, hard (road/pavement/concrete), wood, tile, mud
const STEPK={}; 
function stepKind(t){if(!STEPK.init)stepInit();return STEPK[t]||'dirt';}
function stepInit(){STEPK.init=1;const m=(k,l)=>l.forEach(x=>STEPK[T[x]]=k);m('dirt',['DIRT','SOIL','TRAIL','IRR']);m('sand',['SAND','ASH']);m('grass',['GRASS']);m('gravel',['CRACK','ROCKY','RUBBLE']);
  m('hard',['ASPH','LINEV','LINEH','CROSSV','CROSSH','WALK','CONC','BRICK']);m('wood',['WOOD']);m('tile',['TILE']);m('metal',['SFLOOR','SWALL']);m('mud',['SLUDGE','TOXIC']);m('water',['SHALLOW','DEEP']);}
function noiseHit(t,dur,type,f,q,vol,rate,attack,sweepTo){const s=AC.createBufferSource();s.buffer=noiseBuf();s.playbackRate.value=rate;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(sweepTo)fl.frequency.exponentialRampToValueAtTime(sweepTo,t+dur);fl.Q.value=q;
  const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(attack||.004));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(abus('foot'));s.start(t,Math.random()*.8);s.stop(t+dur+.02);}
function toneHit(t,f0,f1,dur,vol,type){const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(abus('foot'));o.start(t);o.stop(t+dur+.02);}
// soft, noise-only steps (no tones); volume comes from the Footsteps setting: off / quiet / normal
function footstepSynth(tile,sprint){if(!AC||muted)return;const lvl='quiet';try{const now=AC.currentTime;if(now-lastStepT<.11)return;lastStepT=now;
  const t=now+.001,k=stepKind(tile),R=(a,b)=>a+Math.random()*(b-a),foot=(stepN++)&1,V=(lvl==='normal'?1.2:.6)*(sprint?1.25:1)*R(.7,1.1)*(foot?.88:1),P=R(.9,1.1);
  switch(k){
    case 'dirt':noiseHit(t,.09,'lowpass',R(320,420)*P,.5,.05*V,P*.7,.014);break;
    case 'sand':noiseHit(t,.14,'lowpass',R(700,900)*P,.4,.03*V,P*.8,.03,350);break;
    case 'grass':noiseHit(t,.13,'bandpass',R(1100,1500)*P,.5,.022*V,P*.8,.03,600);noiseHit(t,.07,'lowpass',300,.5,.02*V,.7,.012);break;
    case 'gravel':noiseHit(t,.08,'lowpass',R(900,1200)*P,.6,.035*V,P*.8,.008);for(let i=0;i<2;i++)noiseHit(t+R(.01,.04),.02,'bandpass',R(1600,2400),1,.008*V,1,.003);break;
    case 'hard':noiseHit(t,.06,'lowpass',R(500,650)*P,.7,.05*V,P*.8,.006);break;
    case 'wood':noiseHit(t,.09,'lowpass',R(380,460)*P,3.5,.045*V,P*.7,.008);break;
    case 'tile':noiseHit(t,.05,'lowpass',R(900,1100)*P,.8,.035*V,P*.8,.005);break;
    case 'mud':noiseHit(t,.17,'lowpass',R(260,340)*P,1.4,.06*V,P*.6,.03,160);break;}
}catch(e){}}
// recorded footsteps (Toolbox SFX by Arcade UI Forge), decoded once; each surface picks a set,
// a random take that is never the same twice in a row, a small pitch shift and its own filter
const STEPBUF={};let stepLoad=false,stepLast='';
function loadSteps(){if(stepLoad||!AC||typeof STEPSND==='undefined')return;stepLoad=true;
  for(const k in STEPSND){try{const b=atob(STEPSND[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    AC.decodeAudioData(u.buffer).then(buf=>{const g=k.split('_')[0];(STEPBUF[g]=STEPBUF[g]||[]).push(buf);}).catch(()=>{});}catch(e){}}}
// surface -> [sample set, playback rate, lowpass Hz, gain, highpass Hz]; highpass strips the low 'drum' thump,
// a short fade-in softens the hit, so steps read as light scuffs rather than stomps
const STEPMAP={dirt:['snow',.82,900,.95,110],sand:['snow',.95,1300,.85,140],grass:['grass',.97,1450,.85,130],gravel:['gravel',.9,1150,.65,130],
  hard:['stone',1.05,1250,.5,240],wood:['wood',1.05,1400,.5,220],tile:['stone',1.12,1400,.42,280],metal:['metal',1.04,1500,.32,280],mud:['snow',.7,650,.9,90]};
function footstep(tile,sprint){if(!AC||muted)return;if(typeof avol==='function'&&avol('foot')<=0)return;const lvl='quiet';loadSteps();
  const k=stepKind(tile);if(k==='water'){if(typeof sfxWadeStep==='function')sfxWadeStep(sprint);return;}const m=STEPMAP[k]||STEPMAP.dirt,set=STEPBUF[m[0]];if(!set||set.length<2)return;
  try{const now=AC.currentTime;if(now-lastStepT<.1)return;lastStepT=now;
    let n=Math.floor(Math.random()*set.length);if(m[0]+n===stepLast)n=(n+1)%set.length;stepLast=m[0]+n;
    const src=AC.createBufferSource();src.buffer=set[n];src.playbackRate.value=m[1]*(.95+Math.random()*.1);
    const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=m[4];hp.Q.value=.6;
    const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=m[2];lp.Q.value=.5;
    const vol=(lvl==='normal'?.075:.032)*m[3]*(sprint?1.1:1)*(.85+Math.random()*.2)*((stepN++)&1?.9:1),g=AC.createGain(),t=now+.001;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.014);
    src.connect(hp);hp.connect(lp);lp.connect(g);g.connect(abus('foot'));src.start(t);}catch(e){}}
function thunder(){if(!AC||muted)return;if(typeof sfxSample==='function'&&sfxSample('thunder'))return;try{const t=AC.currentTime,len=AC.sampleRate*1.6,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<len;i++){v=v*0.985+(Math.random()*2-1)*0.06;d[i]=v*(1-i/len);}const s=AC.createBufferSource();s.buffer=b;const g=AC.createGain();g.gain.value=1.6;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=380;s.connect(f);f.connect(g);g.connect(abus('sfx'));s.start(t);}catch(e){}}

// ---------- input ----------
const keys={},kp={};let lastDev='kb';
addEventListener('keydown',e=>{if(e.code==='F1'){e.preventDefault();}if(e.code==='F11'&&window.dbFullscreen){e.preventDefault();toggleFullscreen();return;}audioInit();if(!keys[e.code])kp[e.code]=1;keys[e.code]=1;lastDev='kb';if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Backspace'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=0;});
let mouseClick=0;const MOUSE={x:-1,y:-1,moved:0,down:0,ddx:0,ddy:0,dx:0,dy:0,wheel:0,wf:0,r:0};
const mpos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
let mRaw=[-1,-1];
cv.addEventListener('mousemove',e=>{if(Math.abs(e.clientX-mRaw[0])+Math.abs(e.clientY-mRaw[1])<3)return;mRaw=[e.clientX,e.clientY];const[x,y]=mpos(e);if(MOUSE.down){MOUSE.ddx+=x-MOUSE.x;MOUSE.ddy+=y-MOUSE.y;}MOUSE.x=x;MOUSE.y=y;MOUSE.moved=1;lastDev='kb';});
cv.addEventListener('mousedown',e=>{const[x,y]=mpos(e);MOUSE.x=x;MOUSE.y=y;audioInit();lastDev='kb';if(e.button===2){MOUSE.r=1;return;}if(e.button!==0)return;mouseClick=1;MOUSE.down=1;});
window.addEventListener('mouseup',()=>{MOUSE.down=0;});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{MOUSE.wheel+=Math.sign(e.deltaY);e.preventDefault();},{passive:false});
// clickable zones: registered while drawing, tested against the mouse at the start of the next frame
let INJ={},HOT=[],HOTP=[];
function hot(x,y,w,h,o){const t=ctx.getTransform();HOT.push({x:x*t.a+t.e,y:y*t.d+t.f,w:w*t.a,h:h*t.d,c:o.click,hv:o.hover});}
function mouseFrame(){HOTP=HOT;HOT=[];let z=null;for(let i=HOTP.length-1;i>=0;i--){const q=HOTP[i];if(MOUSE.x>=q.x&&MOUSE.y>=q.y&&MOUSE.x<q.x+q.w&&MOUSE.y<q.y+q.h){z=q;break;}}
  const ui=menus.length||state!=='play';cv.style.cursor=z?'pointer':'default';
  if(z&&MOUSE.moved&&z.hv)z.hv();
  if(mouseClick&&z){if(z.c)z.c();mouseClick=0;}else if(mouseClick&&ui&&state!=='title')mouseClick=0;
  MOUSE.moved=0;if(MOUSE.r){if(ui)INJ.back=1;else if(typeof BM!=='undefined'&&BM.on)INJ.alt=1;MOUSE.r=0;}
  MOUSE.wf=MOUSE.wheel;if(MOUSE.wheel&&ui&&!(menus.length&&menus[menus.length-1] instanceof MapMenu))INJ[MOUSE.wheel>0?'down':'up']=1;MOUSE.wheel=0;
  MOUSE.dx=MOUSE.ddx;MOUSE.dy=MOUSE.ddy;MOUSE.ddx=MOUSE.ddy=0;}
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
let gpPrev=[],gpNow=[],gpAx=[0,0],gpRS=[0,0],curPad=null;
const SETTINGS=(()=>{try{return Object.assign({look:true,ui:0,theme:0,hud:0},JSON.parse(localStorage.getItem('dustbound_settings')||'{}'));}catch(e){return{look:true,ui:0,theme:0,hud:0};}})();
// fullscreen: the Windows app has a native toggle (dbFullscreen); a browser uses the HTML fullscreen API
let FS_ON=!!window.dbStartFS;
function isFullscreen(){return window.dbFullscreen?FS_ON:!!document.fullscreenElement;}
function quitGame(){try{if(window.dbQuit)window.dbQuit();else window.close();}catch(e){}}
function toggleFullscreen(){try{if(window.dbFullscreen){FS_ON=!FS_ON;window.dbFullscreen(FS_ON);}else if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen();}catch(e){}}
function saveSettings(){try{localStorage.setItem('dustbound_settings',JSON.stringify(SETTINGS));}catch(e){}}
// v10.23: Xbox and PlayStation pads share the browser's standard button layout (0 bottom face, 1 right, 2 left, 3 top, 4/5 shoulders,
// 6/7 triggers, 8 View/Share, 9 Menu/Options, 10/11 sticks, 12-15 D-pad), so input is identical; only the on-screen names differ.
let PADTYPE='xbox';
const padKind=id=>/054c|dualshock|dualsense|playstation|sony|wireless controller|ps[345]\b/i.test(id||'')?'ps':'xbox';
const PADNAME={ps:'PlayStation controller',xbox:'Xbox controller'};
// text for a pad button given in Xbox names (A, B, X, Y, LB, RB, LT, RT, View, Menu): translated when a PlayStation pad is in use
const PSNAMES={A:'Cross',B:'Circle',X:'Square',Y:'Triangle',LB:'L1',RB:'R1',LT:'L2',RT:'R2',View:'Share',Menu:'Options'};
function padT(s){return PADTYPE==='ps'?String(s).replace(/\b(A|B|X|Y|LB|RB|LT|RT|View|Menu)\b/g,m=>PSNAMES[m]):s;}
addEventListener('gamepadconnected',e=>{lastDev='pad';PADTYPE=padKind(e.gamepad.id);if(typeof note==='function')note('Controller connected: '+PADNAME[PADTYPE],'#8fc8ff');});
function pollPad(){let gp=null;try{const pads=navigator.getGamepads?navigator.getGamepads():[];for(const p of pads)if(p&&p.connected){gp=p;break;}}catch(e){}
  gpPrev=gpNow;gpNow=[];gpAx=[0,0];gpRS=[0,0];if(!gp)return null;PADTYPE=padKind(gp.id);
  for(let i=0;i<gp.buttons.length;i++){const b=gp.buttons[i];gpNow[i]=!!(b&&(b.pressed||b.value>0.5));}
  let ax=gp.axes[0]||0,ay=gp.axes[1]||0;const m=Math.hypot(ax,ay);if(m<0.22){ax=ay=0;}else{const k=Math.min(1,(m-0.22)/0.7)/m;ax*=k;ay*=k;}gpAx=[ax,ay];
  {let rx=gp.axes[2]||0,ry=gp.axes[3]||0;const rm=Math.hypot(rx,ry);if(rm<0.2){rx=ry=0;}else{const k=Math.min(1,(rm-0.2)/0.72)/rm;rx*=k;ry*=k;}gpRS=[rx,ry];}
  if(gpNow.some(Boolean)||m>0.5){if(lastDev!=='pad')lastDev='pad';audioInit();}
  return gp;}
const gpP=i=>gpNow[i]&&!gpPrev[i], gpH=i=>!!gpNow[i];
function rumble(s,w,ms){try{if(curPad&&curPad.vibrationActuator)curPad.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w});}catch(e){}}
const rep={};
function dirPressed(n,held,dt){const r=rep[n]||(rep[n]={h:0,t:0});if(held){if(!r.h){r.h=1;r.t=.3;return true;}r.t-=dt;if(r.t<=0){r.t=.08;return true;}return false;}r.h=0;return false;}
function readInput(dt){
  curPad=pollPad();
  const k=c=>!!keys[c],p=c=>!!kp[c];
  let mx=(k('KeyD')||k('ArrowRight')?1:0)-(k('KeyA')||k('ArrowLeft')?1:0),my=(k('KeyS')||k('ArrowDown')?1:0)-(k('KeyW')||k('ArrowUp')?1:0);
  if(gpAx[0]||gpAx[1]){mx=gpAx[0];my=gpAx[1];}
  const inPlay=state==='play'&&!menus.length;
  if(!inPlay&&(gpH(12)||gpH(13)||gpH(14)||gpH(15))){mx=(gpH(15)?1:0)-(gpH(14)?1:0);my=(gpH(13)?1:0)-(gpH(12)?1:0);}
  const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m;}
  const I={mx,my,sprint:k('ShiftLeft')||k('ShiftRight')||gpH(6)||gpH(10),atkHeld:k('KeyJ')||gpH(2)||gpH(7)||mouseClick};
  // menu stick direction: the thumb must reach the rim, then only the clearly dominant axis counts (a swing through a diagonal no longer fires a stray sideways step)
  const smag=Math.hypot(gpAx[0],gpAx[1]),sdir=smag>.65&&Math.abs(gpAx[1])>Math.abs(gpAx[0])*1.3?Math.sign(gpAx[1]):0,sdirx=smag>.65&&Math.abs(gpAx[0])>Math.abs(gpAx[1])*1.3?Math.sign(gpAx[0]):0;
  I.up=dirPressed('u',k('KeyW')||k('ArrowUp')||gpH(12)||sdir<0,dt)||p('KeyW')||p('ArrowUp');
  I.down=dirPressed('d',k('KeyS')||k('ArrowDown')||gpH(13)||sdir>0,dt)||p('KeyS')||p('ArrowDown');
  I.left=dirPressed('l',k('KeyA')||k('ArrowLeft')||gpH(14)||sdirx<0,dt)||p('KeyA')||p('ArrowLeft');
  I.right=dirPressed('r',k('KeyD')||k('ArrowRight')||gpH(15)||sdirx>0,dt)||p('KeyD')||p('ArrowRight');
  I.confirm=p('KeyE')||p('Enter')||p('Space')||gpP(0);
  I.interact=p('KeyE')||p('Enter')||gpP(0);
  I.back=p('Escape')||p('Backspace')||gpP(1);
  I.alt=p('KeyX')||gpP(2);I.alt2=p('KeyC')||gpP(3);
  I.tabL=p('KeyQ')||gpP(4);I.tabR=p('KeyR')||gpP(5);I.ctabL=p('KeyQ')||gpP(6);I.ctabR=p('KeyR')||gpP(7);
  I.inv=p('Tab')||p('KeyI')||gpP(3);I.cloth=p('KeyK');I.pinL=gpP(6);I.pinR=gpP(7);I.map=p('KeyM')||gpP(8);
  I.build=p('KeyB')||(inPlay&&gpP(11));I.rot=p('KeyR')||gpP(3);I.bnext=p('KeyQ')||gpP(5);I.bprev=gpP(4);I.bcat=p('Tab')||gpP(15);I.d1=p('Digit1')||p('Numpad1');I.d2=p('Digit2')||p('Numpad2');I.d3=p('Digit3')||p('Numpad3');I.d4=p('Digit4')||p('Numpad4');I.d5=p('Digit5')||p('Numpad5');I.d6=p('Digit6')||p('Numpad6');I.d7=p('Digit7')||p('Numpad7');I.d8=p('Digit8')||p('Numpad8');I.d9=p('Digit9')||p('Numpad9');I.mat=p('KeyM')||(inPlay&&gpP(14));I.undo=p('KeyU')||(typeof BM!=='undefined'&&BM.on&&gpP(8));I.click=!!mouseClick;I.lvl=p('KeyV')||(inPlay&&gpP(10));I.f1=p('F1');I.pause=p('Escape')||p('KeyP')||gpP(9);
  I.heal=p('KeyQ')||gpP(4);I.eat=p('KeyF')||gpP(5);
  I.help=p('KeyH')||(inPlay&&gpH(6)&&gpP(14));I.fire=p('KeyG')||(inPlay&&gpP(13));I.light=p('KeyT')||(inPlay&&gpP(12));
  I.hbPrev=inPlay&&!gpH(6)&&gpP(14);I.hbNext=inPlay&&!gpH(6)&&gpP(15);
  I.crouch=p('KeyC')||(inPlay&&!(typeof BM!=='undefined'&&BM.on)&&gpP(10));
  I.jump=p('Space')||(inPlay&&!(typeof BM!=='undefined'&&BM.on)&&gpP(1));
  for(const q in INJ)I[q]=true;
  I.any=Object.keys(kp).length>0||gpNow.some((b,i)=>b&&!gpPrev[i])||mouseClick||Object.keys(INJ).length>0;INJ={};
  for(const c in kp)delete kp[c];mouseClick=0;
  return I;}
const KB={build:'B',fire:'G',light:'T',confirm:'E',back:'ESC',alt:'X',alt2:'C',tabL:'Q',tabR:'R',pinL:'1-6',pinR:'1-6',inv:'TAB',cloth:'K',map:'M',pause:'ESC',heal:'Q',eat:'F',attack:'CLICK',jump:'SPACE',interact:'E',sprint:'SHIFT',crouch:'C',move:'WASD'};
const PAD={build:'R3',fire:'DOWN',light:'UP',confirm:'A',back:'B',alt:'X',alt2:'Y',tabL:'LB',tabR:'RB',pinL:'LT',pinR:'RT',inv:'Y',cloth:'Y',map:'VIEW',pause:'MENU',heal:'LB',eat:'RB',attack:'X',jump:'B',interact:'A',sprint:'LT',crouch:'L3',move:'LS'};
const PADCOL={A:'#4caf3a',B:'#d8453a',X:'#3a78d8',Y:'#dcae22'};
const PADPS={build:'R3',fire:'DOWN',light:'UP',confirm:'CROSS',back:'CIRCLE',alt:'SQUARE',alt2:'TRIANGLE',tabL:'L1',tabR:'R1',pinL:'L2',pinR:'R2',inv:'TRIANGLE',cloth:'TRIANGLE',map:'SHARE',pause:'OPTIONS',heal:'L1',eat:'R1',attack:'SQUARE',jump:'CIRCLE',interact:'CROSS',sprint:'L2',move:'LS'};
const PSCOL={CROSS:'#7aa4e8',CIRCLE:'#e85a4a',SQUARE:'#e08fc0',TRIANGLE:'#3fc4a0'};
function psGlyph(x,y,l){ctx.save();ctx.fillStyle='rgba(0,0,0,0.4)';ctx.beginPath();ctx.arc(x+4,y+4.2,3.8,0,7);ctx.fill();
  ctx.fillStyle='#1b1611';ctx.beginPath();ctx.arc(x+3.5,y+3.5,3.7,0,7);ctx.fill();
  ctx.strokeStyle='#5c4a36';ctx.lineWidth=.5;ctx.stroke();
  ctx.fillStyle='rgba(255,240,210,0.12)';ctx.beginPath();ctx.arc(x+3.5,y+2.6,2.4,Math.PI,0);ctx.fill();
  ctx.strokeStyle=PSCOL[l];ctx.lineWidth=.95;ctx.lineCap='round';ctx.beginPath();
  if(l==='CROSS'){ctx.moveTo(x+2,y+2);ctx.lineTo(x+5,y+5);ctx.moveTo(x+5,y+2);ctx.lineTo(x+2,y+5);}
  else if(l==='CIRCLE')ctx.arc(x+3.5,y+3.5,1.85,0,7);
  else if(l==='SQUARE')ctx.rect(x+1.9,y+1.9,3.2,3.2);
  else{ctx.moveTo(x+3.5,y+1.55);ctx.lineTo(x+5.35,y+4.95);ctx.lineTo(x+1.65,y+4.95);ctx.closePath();}
  ctx.stroke();ctx.restore();}
function drawBtn(x,y,a){const pad=lastDev==='pad',ps=pad&&PADTYPE==='ps',l=(ps?PADPS:pad?PAD:KB)[a]||a;x=Math.round(x);y=Math.round(y);
  if(ps&&PSCOL[l]){psGlyph(x,y,l);return 8;}
  if(pad&&PADCOL[l]){ctx.save();ctx.fillStyle='rgba(0,0,0,0.42)';ctx.beginPath();ctx.arc(x+4,y+4.2,3.8,0,7);ctx.fill();
    ctx.fillStyle='#14100c';ctx.beginPath();ctx.arc(x+3.5,y+3.5,3.8,0,7);ctx.fill();
    ctx.fillStyle=PADCOL[l];ctx.beginPath();ctx.arc(x+3.5,y+3.4,3.1,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.22)';ctx.beginPath();ctx.arc(x+3.5,y+2.4,2.1,Math.PI,0);ctx.fill();
    ctx.restore();txt(l,x+2,y+1,'#fff',1,'rgba(0,0,0,0.55)');return 8;}
  const w=tw(l)+4,th=typeof uiTheme==='function'?uiTheme():null;
  R(x+.5,y+1,w,7,'rgba(0,0,0,0.42)');
  R(x-.5,y-.5,w+1,8,th?th.ink:'#15100b');
  ctx.fillStyle=lgrad(ctx,0,y,0,y+6,th?th.keyBg:['#efe6cf','#d7ccb0','#b8aa8c']);ctx.fillRect(x,y,w,6);
  R(x,y+6,w,1,th?th.keyLip:'#7d715c');R(x,y,w,.6,th?th.keyHi:'rgba(255,252,240,0.75)');
  R(x,y,.5,6,'rgba(255,250,235,0.22)');R(x+w-.5,y,.5,6,'rgba(40,30,20,0.28)');
  txt(l,x+2,y+.8,th?th.keyInk:'#1a130d',1,null);return w+1;}
function hint(x,y,a,label,col){const w=drawBtn(x,y,a);txt(label,x+w+2,y+1,col||'#e9dfc4');const ww=w+2+tw(label)+8;if(a!=='move')hot(x-2,y-3,ww-4,11,{click:()=>{INJ[a]=1;}});return ww;}
