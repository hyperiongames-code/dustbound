// ================= AUDIO v9.7: buses, positional sound, ambience, body sounds, shelter radio =================
// Everything here is synthesised in code (no extra files): wind, rain, crickets, toxic hum, fire crackle,
// distant world sounds, creature voices, heartbeat, breathing, stomach growls, coughs and an old tinny radio.
const AB={};
// volume settings 0..10 (defaults match the previous mix)
const AVOL={sfx:7,amb:5,foot:5};
(function(){try{if(SETTINGS.steps&&SETTINGS.v_foot===undefined)SETTINGS.v_foot=SETTINGS.steps==='off'?0:SETTINGS.steps==='normal'?8:5;}catch(e){}})();
function avol(k){const v=SETTINGS['v_'+k];return v===undefined?AVOL[k]:v;}
function busGain(k){const v=avol(k);return Math.pow(v/AVOL[k],1.6);}
function roomIR(sec){const n=Math.floor(AC.sampleRate*sec),b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)*(i<AC.sampleRate*.004?0:1);}return b;}
function abInit(){if(AB.ok||!AC)return;AB.ok=1;
  AB.master=AC.createGain();AB.master.connect(AC.destination);
  AB.room=AC.createConvolver();AB.room.buffer=roomIR(.5);AB.roomWet=AC.createGain();AB.roomWet.gain.value=0;AB.room.connect(AB.roomWet);AB.roomWet.connect(AB.master);
  AB.world=AC.createGain();AB.world.connect(AB.master);AB.world.connect(AB.room);
  AB.sfx=AC.createGain();AB.sfx.connect(AB.world);AB.foot=AC.createGain();AB.foot.connect(AB.world);
  AB.ambLP=AC.createBiquadFilter();AB.ambLP.type='lowpass';AB.ambLP.frequency.value=14000;AB.ambLP.connect(AB.master);
  AB.amb=AC.createGain();AB.amb.connect(AB.ambLP);
  // distant echo send: lowpassed feedback delay, used for far-away sounds
  AB.echo=AC.createDelay(1);AB.echo.delayTime.value=.31;AB.echoFb=AC.createGain();AB.echoFb.gain.value=.38;AB.echoLP=AC.createBiquadFilter();AB.echoLP.type='lowpass';AB.echoLP.frequency.value=1400;
  AB.echo.connect(AB.echoLP);AB.echoLP.connect(AB.echoFb);AB.echoFb.connect(AB.echo);AB.echoLP.connect(AB.amb);
  abVolumes();}
function abus(k){abInit();return AB[k]||AC.destination;}
function abVolumes(){if(!AB.ok)return;const t=AC.currentTime;AB.sfx.gain.setTargetAtTime(busGain('sfx'),t,.05);AB.foot.gain.setTargetAtTime(busGain('foot'),t,.05);AB.amb.gain.setTargetAtTime(busGain('amb'),t,.05);AB.master.gain.setTargetAtTime(muted?0:1,t,.05);}
// positional effect: stereo pan from screen offset, falloff with distance
function sfxAt(n,x,y,vol){if(!AC||muted)return;const d=Math.hypot(x-P.x,y-P.y);if(d>460)return;const att=1/(1+Math.pow(d/150,2)),pan=Math.max(-.9,Math.min(.9,(isoX(x,y)-isoX(P.x,P.y))/170));
  if(typeof sfxSample==='function'&&sfxSample(n,(vol||1)*att,pan))return;sfx(n);}
// ---- small synth helpers ----
const R_=(a,b)=>a+Math.random()*(b-a);
function vOut(pan,dest){let node=dest||abus('amb');if(pan){const p=AC.createStereoPanner();p.pan.value=pan;p.connect(node);node=p;}return node;}
function nBurst(t,dur,type,f,q,vol,out,rate,attack,sweep){const s=AC.createBufferSource();s.buffer=noiseBuf();s.playbackRate.value=rate||1;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(sweep)fl.frequency.exponentialRampToValueAtTime(sweep,t+dur);fl.Q.value=q;
  const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+(attack||.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random()*.7);s.stop(t+dur+.05);}
function oTone(t,type,f0,f1,dur,vol,out,attack,filt){const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+(attack||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  let n=o;if(filt){const f=AC.createBiquadFilter();f.type=filt[0];f.frequency.value=filt[1];f.Q.value=filt[2]||.7;o.connect(f);n=f;}n.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);return o;}

// ---------- persistent ambience layers ----------
const AMB={t:0,next:{distant:12,growl:30,cough:40},beat:0,breath:0,crick:[0,0,0],fireN:null,radio:null};
function ambLoop(f,type,q,gain){const s=AC.createBufferSource();s.buffer=noiseBuf();s.loop=true;s.playbackRate.value=R_(.8,1);const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=gain||0;s.connect(fl);fl.connect(g);g.connect(abus('amb'));s.start();return{s,fl,g};}
function ambBuild(){if(AMB.ok)return;AMB.ok=1;
  AMB.wind=ambLoop(400,'bandpass',.7,0);AMB.howl=ambLoop(600,'bandpass',9,0);
  AMB.rain=ambLoop(3000,'bandpass',.35,0);AMB.rainLP=AC.createBiquadFilter();AMB.rainLP.type='lowpass';AMB.rainLP.frequency.value=9000;AMB.rain.fl.disconnect();AMB.rain.fl.connect(AMB.rainLP);AMB.rainLP.connect(AMB.rain.g);
  AMB.fireRum=ambLoop(320,'lowpass',.6,0);
  // toxic hum: two low detuned tones and a buzzy band of noise
  AMB.tox=AC.createGain();AMB.tox.gain.value=0;AMB.tox.connect(abus('amb'));for(const f of[57,86.5]){const o=AC.createOscillator();o.type='sine';o.frequency.value=f;const g=AC.createGain();g.gain.value=.5;o.connect(g);g.connect(AMB.tox);o.start();}
  {const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=114;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=230;f.Q.value=3;const g=AC.createGain();g.gain.value=.12;o.connect(f);f.connect(g);g.connect(AMB.tox);o.start();}}
const sTo=(p,v,t)=>p.setTargetAtTime(v,AC.currentTime,t||.4);
function ambUpdate(dt){if(!AC||AC.state!=='running'||muted)return;abInit();ambBuild();AMB.t+=dt;const T=AMB.t,now=AC.currentTime;
  const play=state==='play'&&!dead&&typeof G!=='undefined'&&G,[tx,ty]=play?playerTile():[0,0];
  const home=play&&inShelter(tx,ty),inside=play&&(indoors||home),storm=play&&stormNow(),night=play?isNight():false,biome=play?biomeAt(tx,ty):0;
  // indoor acoustics: room echo on effects, muffled outdoor ambience
  sTo(AB.roomWet.gain,inside?.32:0,.3);sTo(AB.ambLP.frequency,inside?520:14000,.3);
  // 1 wind: gusty in the open, calmer in towns, howling in radstorms
  const gust=.55+.45*Math.sin(T*.13)*Math.sin(T*.37+1.3);let W=state==='title'?.6:biome===3?.32:.6;if(storm)W=1.15;else W*=.6+.55*WX.wind;if(inside)W*=.6;
  sTo(AMB.wind.g.gain,.07*W*(.45+.55*gust),.6);sTo(AMB.wind.fl.frequency,260+520*gust*W,.8);
  sTo(AMB.howl.g.gain,(storm?.05:.008*W)*gust*gust,.8);sTo(AMB.howl.fl.frequency,420+380*Math.sin(T*.21)+120*Math.sin(T*.9),.5);
  // 12 rain during radstorms (drums on the roof when indoors)
  sTo(AMB.rain.g.gain,storm?(inside?.05:.07):WX.rain*(inside?.035:.055),1.2);sTo(AMB.rainLP.frequency,inside?1300:9000,.4);
  if((storm||WX.rain>.5)&&!inside&&Math.random()<dt*14*(storm?1:WX.rain))nBurst(now+.01,.025,'highpass',R_(3500,6500),.8,R_(.006,.018),vOut(R_(-.8,.8)),1,.002);
  // 5 toxic hum grows with incoming radiation
  sTo(AMB.tox.gain,play?Math.min(.05,radIn*.025):0,.5);
  // 3 crickets at night, outdoors, not in storms
  if(night&&!storm&&play&&!home){for(let i=0;i<3;i++){AMB.crick[i]-=dt;if(AMB.crick[i]<=0){AMB.crick[i]=R_(.7,2.4);const f=R_(4100,5300),pn=R_(-.85,.85),n=3+(Math.random()*3|0),v=(inside?.004:.012)*R_(.5,1);for(let k=0;k<n;k++)oTone(now+.02+k*.055,'sine',f,f*.98,.035,v,vOut(pn),.004);}}}
  // 7 campfire crackle from the nearest burning fire
  let fd=1e9,ff=null;if(play)for(const f of G.fires)if(f.burn>0){const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<fd){fd=d;ff=f;}}
  const fa=ff&&fd<260?1/(1+Math.pow(fd/90,2)):0;sTo(AMB.fireRum.g.gain,.05*fa,.3);
  if(fa>0&&Math.random()<dt*9){const pn=Math.max(-.9,Math.min(.9,(isoX(ff.x,ff.y)-isoX(P.x,P.y))/170));nBurst(now+.005,R_(.008,.03),'bandpass',R_(1600,4800),R_(.8,2),.06*fa*R_(.4,1),vOut(pn,abus('sfx')),1,.001);}
  if(!play){radioUpdate(false,0,0);return;}
  // 2 distant world sounds now and then
  if(!home){AMB.next.distant-=dt;if(AMB.next.distant<=0){AMB.next.distant=R_(18,45);distantSound(night,inside);}}
  // 8 creature voices
  for(const e of enemies){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d>320)continue;e._snd=(e._snd===undefined?R_(1,4):e._snd)-dt;if(e._snd>0)continue;e._snd=e.aggro?R_(1.6,3.2):R_(3.5,8);creatureVoice(e,d);}
  // 9 heartbeat when badly hurt
  const hr=P.hp/Math.max(1,hpCap());if(hr<.3){AMB.beat-=dt;if(AMB.beat<=0){AMB.beat=.55+hr*2.2;const o=abus('sfx'),v=.16*(1-hr/.3*.5);oTone(now+.01,'sine',62,44,.14,v,o,.006);oTone(now+.2,'sine',55,40,.12,v*.7,o,.006);}}else AMB.beat=0;
  // 10 breathing when winded, stomach growls when hungry, coughs when parched, sick or irradiated
  if(P.sta<18){AMB.breath-=dt;if(AMB.breath<=0){AMB.breath=P.sprinting?.75:1.05;const o=abus('sfx');nBurst(now+.01,.35,'bandpass',800,1.2,.035,o,1,.12,1300);nBurst(now+.42,.4,'bandpass',900,1.1,.03,o,1,.05,500);}}
  AMB.next.growl-=dt;if(P.food<15&&AMB.next.growl<=0){AMB.next.growl=R_(40,90);const o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=R_(65,85);l.frequency.value=R_(7,13);lg.gain.value=25;l.connect(lg);lg.connect(o.frequency);f.type='lowpass';f.frequency.value=240;f.Q.value=4;
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.07,now+.2);g.gain.exponentialRampToValueAtTime(.0001,now+1.3);o.connect(f);f.connect(g);g.connect(abus('sfx'));o.start(now);l.start(now);o.stop(now+1.4);l.stop(now+1.4);}
  AMB.next.cough-=dt;if((P.water<15||P.rad>60||P.infect||P.poison>0)&&AMB.next.cough<=0){AMB.next.cough=R_(45,100);const o=abus('sfx');for(let k=0;k<2+(Math.random()*2|0);k++){nBurst(now+k*.32,.22,'bandpass',R_(550,800),1.6,.09,o,1,.01,350);nBurst(now+k*.32,.12,'lowpass',300,1,.05,o,1,.005);}}
  // 13 shelter radio
  radioUpdate(!!G.radio,(4*16+8),(-2*16+10));}

// 2 distant sounds: dog howl, metal creak, tin rattle, far explosion, far gunshot (echoing)
function distantSound(night,inside){const now=AC.currentTime+.02,pn=R_(-.85,.85),o=vOut(pn),send=AB.echo,k=Math.random(),m=inside?.4:1;
  const both=(fn)=>{fn(o);fn(send);};
  if(k<(night?.35:.15)){both(out=>{let t=now;for(let i=0;i<2;i++){const f=R_(520,640);const os=oTone(t,'sine',f*.8,f,1.4,.012*m,out,.25,['lowpass',1200]);const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.5;lg.gain.value=12;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+1.5);t+=1.7;}});}
  else if(k<.45){both(out=>{const f0=R_(90,160);oTone(now,'sawtooth',f0,f0*R_(.6,1.4),R_(.9,1.6),.008*m,out,.15,['bandpass',R_(700,1300),6]);});}
  else if(k<.65){for(let i=0;i<10;i++)nBurst(now+i*R_(.03,.08),.05,'bandpass',R_(1800,3200),3,.012*m,o,1,.002);}
  else if(k<.82){if(!(typeof sfxSample==='function'&&sfxSample('thunder',.35*m,pn)))both(out=>nBurst(now,1.6,'lowpass',260,.8,.05*m,out,.5,.02,90));}
  else{both(out=>{nBurst(now,.18,'lowpass',1100,.9,.05*m,out,1,.002,300);});}}
// 8 creature voices, positioned
function creatureVoice(e,d){const now=AC.currentTime+.01,att=1/(1+Math.pow(d/150,2)),pn=Math.max(-.9,Math.min(.9,(isoX(e.x,e.y)-isoX(P.x,P.y))/170)),o=vOut(pn,abus('sfx')),v=att*(e.aggro?1.25:.8),z=e.sz||1;
  if(e.t==='rat'){const n=2+(Math.random()*3|0);for(let i=0;i<n;i++){const f=R_(2600,3800)/z;oTone(now+i*.09,'sine',f,f*R_(1.15,1.4),.06,.03*v,o,.006);}}
  else if(e.t==='bug'){const n=6+(Math.random()*8|0);for(let i=0;i<n;i++)nBurst(now+i*R_(.018,.035),.012,'highpass',R_(2500,4500),1.2,.05*v,o,1,.001);}
  else{const f0=R_(85,120)/z,dur=R_(.8,1.5),src=AC.createOscillator();src.type='sawtooth';src.frequency.setValueAtTime(f0,now);src.frequency.linearRampToValueAtTime(f0*R_(.75,.9),now+dur);
    const f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();f1.type='bandpass';f1.frequency.value=R_(450,650);f1.Q.value=5;f2.type='bandpass';f2.frequency.value=R_(900,1200);f2.Q.value=6;
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.05*v,now+.25);g.gain.exponentialRampToValueAtTime(.0001,now+dur);src.connect(f1);src.connect(f2);f1.connect(g);f2.connect(g);g.connect(o);src.start(now);src.stop(now+dur+.05);
    if(e.t==='glower')oTone(now+.1,'sine',R_(1300,1700),R_(900,1200),dur,.008*v,o,.2);}}

// ---------- 13 shelter radio: atmospheric static receiver ----------
const RADIO={on:false,g:null};
function radioUpdate(on,rx,ry){if(!AC)return;
  if(!RADIO.g){RADIO.g=AC.createGain();RADIO.g.gain.value=0;RADIO.pan=AC.createStereoPanner();RADIO.bp=AC.createBiquadFilter();RADIO.bp.type='bandpass';RADIO.bp.frequency.value=1300;RADIO.bp.Q.value=.55;
    RADIO.bp.connect(RADIO.g);RADIO.g.connect(RADIO.pan);RADIO.pan.connect(abus('sfx'));
    RADIO.st=ambLoop(1800,'bandpass',.6,0);RADIO.st.g.disconnect();RADIO.st.g.connect(RADIO.bp);}
  const d=on?Math.hypot(rx-P.x,ry-P.y):1e9,att=on?1/(1+Math.pow(d/110,2)):0,home=state==='play'&&typeof G!=='undefined'&&G&&inShelter(...playerTile());
  sTo(RADIO.g.gain,on?.08*att*(home?1:.35):0,.25);sTo(RADIO.pan.pan,on?Math.max(-.8,Math.min(.8,(isoX(rx,ry)-isoX(P.x,P.y))/150)):0,.2);
  sTo(RADIO.st.g.gain,.06+.05*Math.max(0,Math.sin(AMB.t*2.3)*Math.sin(AMB.t*.7)),.1);}
function radioHD(){return hdSprite('radio1',20,20,g=>{ell(g,10,17.6,7,1.8,'rgba(0,0,0,0.3)');rrect(g,4,9.5,12,7.5,1.2,lgrad(g,4,9,16,17,['#7a5a3a','#5a3e26','#3e2a18']),OL,.6);
    rrect(g,5.2,10.8,5.6,4.6,.8,'#2a2622',OL,.4);for(let i=0;i<4;i++){g.fillStyle='#4a443c';g.fillRect(5.8,11.4+i*1,4.4,.45);}
    rrect(g,11.6,10.8,3.4,1.6,.4,'#c8b070',OL,.3);g.fillStyle='#8a2a1e';g.fillRect(12.8,11,.35,1.2);ell(g,12.4,14.4,.9,.9,'#3a3632',OL,.3);ell(g,14.4,14.4,.9,.9,'#3a3632',OL,.3);
    g.strokeStyle=OL;g.lineWidth=.7;g.beginPath();g.moveTo(14,9.6);g.lineTo(17.4,3.2);g.stroke();g.strokeStyle='#9a968c';g.lineWidth=.35;g.stroke();});}

// ---------- 14 audio settings menu ----------
class AudioMenu{constructor(){this.sel=0;this.rows=[['sfx','Effects'],['amb','Ambience'],['foot','Footsteps']];}
  set(i,v){const k=this.rows[i][0];SETTINGS['v_'+k]=Math.max(0,Math.min(10,v));saveSettings();abVolumes();if(k==='foot')footstep(T.DIRT,false);else if(k==='sfx')sfx('pick');}
  update(I){if(I.back||I.confirm&&this.sel===this.rows.length){closeMenu();return;}if(I.up){this.sel=(this.sel+this.rows.length)%(this.rows.length+1);sfx('ui');}if(I.down){this.sel=(this.sel+1)%(this.rows.length+1);sfx('ui');}
    if(this.sel<this.rows.length){if(I.left)this.set(this.sel,avol(this.rows[this.sel][0])-1);if(I.right)this.set(this.sel,avol(this.rows[this.sel][0])+1);}}
  draw(){const w=220,h=40+this.rows.length*18+18,x=(W-w)/2,y=(H-h)/2;R(0,0,W,H,'rgba(6,4,3,0.52)');panel(x,y,w,h,'Audio');
    this.rows.forEach(([k,l],i)=>{const yy=y+18+i*18,s=i===this.sel,v=avol(k);uiRow(x+6,yy,w-12,15,s,null,i%2);txt(l,x+12,yy+5,s?'#f4d978':'#e9dfc4');
      const bx=x+86;hot(bx-12,yy,10,15,{hover:()=>{this.sel=i;},click:()=>this.set(i,v-1)});txt('<',bx-9,yy+5,'#cbbd9c');
      for(let n=0;n<10;n++){const sx=bx+n*10;R(sx-.5,yy+3.5,9,8,'#120d09');R(sx,yy+4,8,7,n<v?(s?'#e0ba42':'#b09452'):'#241e17');if(n<v)R(sx,yy+4,8,1.5,'rgba(255,246,210,0.35)');}hot(bx,yy,100,15,{hover:()=>{this.sel=i;},click:()=>{const t=ctx.getTransform();this.set(i,Math.round(((MOUSE.x-t.e)/t.a-bx)/10+.5));}});
      hot(bx+102,yy,10,15,{hover:()=>{this.sel=i;},click:()=>this.set(i,v+1)});txt('>',bx+104,yy+5,'#cbbd9c');txt(v===0?'OFF':String(v),bx+116,yy+5,'#8a7a64');});
    const yy=y+18+this.rows.length*18,s=this.sel===this.rows.length;hot(x+6,yy,w-12,15,{hover:()=>{this.sel=this.rows.length;},click:()=>closeMenu()});uiRow(x+6,yy,w-12,15,s);txtC('Back',x+w/2,yy+5,s?'#f4d978':'#e9dfc4');
    hintBar([['move','Choose / adjust'],['back','Back']]);}}
