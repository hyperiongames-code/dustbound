// ================= AUDIO: recorded sound effects (Toolbox SFX) =================
// Effects: Toolbox SFX by Arcade UI Forge (embedded).
const SFXBUF={};let sfxLoad=false;
function loadSfx(){if(sfxLoad||!AC||typeof SFXSND==='undefined')return;sfxLoad=true;
  for(const k in SFXSND){try{const b=atob(SFXSND[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);AC.decodeAudioData(u.buffer).then(buf=>{SFXBUF[k]=buf;}).catch(()=>{});}catch(e){}}}
// game sound name -> [sample names (random pick), volume, playback rate, rate jitter, lowpass Hz]
const SFXMAP={
  ui:[['ui_click_01','ui_click_02'],.22,1,.06],deny:[['ui_error_01'],.2,1,0],craft:[['unlock'],.28,1,.03],pick:[['pickup_item'],.26,1,.06],
  swing:[['combat_swing_light_01','combat_swing_light_02','combat_swing_light_03'],.3,1,.08],swingH:[['combat_swing_heavy_01','combat_swing_heavy_02'],.32,1,.06],
  hit:[['combat_punch_01','combat_punch_02','combat_punch_03','combat_punch_04'],.4,1,.08],hitB:[['combat_sword_hit_01','combat_sword_hit_02'],.36,1,.06],
  hurt:[['combat_punch_03','combat_punch_04'],.5,.78,.05,1800],kill:[['combat_sword_hit_01','combat_sword_hit_02'],.42,.7,.05,2400],
  chopW:[['wood_break_01','wood_break_02'],.34,1.05,.08,3200],chopS:[['combat_shield_block_01'],.32,.85,.08,2600],
  levelup:[['level_up'],.24,1,0],openCar:[['door_metal_open'],.24,1.05,.04,3000],openBox:[['chest_open'],.24,1.1,.05,3500],
  fire:[['fire_whoosh'],.3,1,.05],drink:[['water_splash_01'],.18,1.25,.05,2600],thunder:[['explosion_distant'],.45,.8,.05,700],
  hitShell:[['combat_shield_block_01'],.36,1.35,.08,4200],hitSmall:[['combat_punch_01','combat_punch_02'],.3,1.35,.08],killShell:[['combat_shield_block_01'],.4,.9,.05,2600],
  doorWoodOpen:[['door_wood_open'],.3,1,.05,4000],doorWoodClose:[['door_wood_close'],.32,1,.05,4000],doorMetalOpen:[['door_metal_open'],.26,1.05,.04,3500],doorMetalClose:[['door_metal_close'],.28,1.05,.04,3500],
  ebite:[['combat_swing_light_01','combat_swing_light_02'],.22,1.45,.08,3000],eclaw:[['combat_swing_heavy_01','combat_swing_heavy_02'],.26,.82,.05,2200],escuttle:[['combat_swing_light_03'],.22,1.25,.08,2600]};
let sfxLast={};
function sfxSample(n,vol,pan){const m=SFXMAP[n];if(!m||!AC)return false;const names=m[0].filter(x=>SFXBUF[x]);if(!names.length)return false;
  try{let k=names[Math.floor(Math.random()*names.length)];if(names.length>1&&k===sfxLast[n])k=names[(names.indexOf(k)+1)%names.length];sfxLast[n]=k;
    const src=AC.createBufferSource();src.buffer=SFXBUF[k];src.playbackRate.value=m[2]*(1+(Math.random()*2-1)*m[3]);
    const g=AC.createGain();g.gain.value=m[1]*(vol===undefined?1:vol);let node=src;
    if(m[4]){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=m[4];node.connect(f);node=f;}
    node.connect(g);g.connect(typeof vOut==='function'?vOut(pan,abus('sfx')):AC.destination);src.start();}catch(e){}return true;}
function musUpdate(){}
function stinger(){}
