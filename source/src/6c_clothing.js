// ================= v10.105 CLOTHING PAPER-DOLL SWAP UI =================
// The Long Dark-inspired full-body clothing & gear swap screen with live 3D survivor
// paper-doll preview, 360-degree rotation, live stat comparison deltas, and full
// controller (D-Pad/LS + A/X/LB/RB + Right Stick) + mouse/keyboard support.

const CLOTH_SLOTS=[
  {id:'head',  k:'head',  cat:'HEAD',        label:'Headgear',    x:42,  y:36,  nav:{up:4,down:2,left:6,right:1}},
  {id:'mask',  k:'mask',  cat:'HEAD',        label:'Face / Mask', x:88,  y:36,  nav:{up:4,down:3,left:0,right:5}},
  {id:'cloak', k:'cloak', cat:'TORSO',       label:'Outerwear',   x:42,  y:88,  nav:{up:0,down:4,left:8,right:3}},
  {id:'armor', k:'armor', cat:'TORSO',       label:'Suit / Armour',x:88, y:88,  eqSlot:'suit', nav:{up:1,down:4,left:2,right:7}},
  {id:'gloves',k:'gloves',cat:'HANDS',       label:'Gloves',      x:65,  y:140, nav:{up:2,down:0,left:8,right:7}},
  {id:'belt',  k:'belt',  cat:'ACCESSORIES', label:'Belt',        x:354, y:36,  nav:{up:7,down:7,left:1,right:6}},
  {id:'pack',  k:'pack',  cat:'ACCESSORIES', label:'Backpack',    x:400, y:36,  nav:{up:8,down:8,left:5,right:0}},
  {id:'legs',  k:'legs',  cat:'LEGS',        label:'Trousers',    x:354, y:88,  nav:{up:5,down:5,left:3,right:8}},
  {id:'boots', k:'boots', cat:'FEET',        label:'Boots',       x:400, y:88,  eqSlot:'boots',nav:{up:6,down:6,left:7,right:2}}
];

// Shared top-right Backpack / Clothing icon tab bar (used by both InvMenu and ClothingMenu)
function drawSurvTabs(activeIdx,onSwitch){
  const th=uiTheme();
  const y=5,h=14,w=20,gap=3,rx=W-14;
  const x1=rx-w-14,x0=x1-w-gap;
  // LB / Q badge on left
  drawBtn(x0-16,y+3.5,'tabL');
  // Tab 0: Backpack icon
  const drawTab=(x,idx,kind)=>{
    const on=activeIdx===idx;
    hot(x,y,w,h,{click:()=>{if(!on)onSwitch(idx);}});
    ctx.save();
    uiChamfer(x,y,w,h,1.6);
    if(on){
      ctx.fillStyle='rgba(240,232,214,0.16)';ctx.fill();
      ctx.strokeStyle=th.accHi;ctx.lineWidth=.9;ctx.stroke();
      R(x+2,y+h-1.3,w-4,1.3,th.accHi);
    }else{
      ctx.fillStyle='rgba(16,13,10,0.65)';ctx.fill();
      ctx.strokeStyle='rgba(120,104,84,0.42)';ctx.lineWidth=.65;ctx.stroke();
    }
    const col=on?'#f8f2e4':'#8a7e6c';
    ctx.fillStyle=col;ctx.strokeStyle=col;
    const cx=x+w/2,cy=y+h/2;
    if(kind==='pack'){
      // sleek backpack silhouette
      ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy-3.5,2.2,Math.PI,0);ctx.stroke();
      ctx.fillRect(cx-4,cy-3,8,7.2);
      ctx.fillStyle=on?'#1c1712':'#14110e';
      ctx.fillRect(cx-2.6,cy-.2,5.2,1);ctx.fillRect(cx-2.2,cy+1.6,4.4,1.8);
    }else{
      // sleek jacket/shirt silhouette (matching reference icon)
      ctx.beginPath();
      ctx.moveTo(cx-2.2,cy-4.2);ctx.lineTo(cx+2.2,cy-4.2);
      ctx.lineTo(cx+5.5,cy-1.8);ctx.lineTo(cx+4.5,cy+.8);ctx.lineTo(cx+3,cy);
      ctx.lineTo(cx+3.2,cy+4.4);ctx.lineTo(cx-3.2,cy+4.4);
      ctx.lineTo(cx-3,cy);ctx.lineTo(cx-4.5,cy+.8);ctx.lineTo(cx-5.5,cy-1.8);
      ctx.closePath();ctx.fill();
      ctx.fillStyle=on?'#1c1712':'#14110e';
      ctx.beginPath();ctx.arc(cx,cy-4.2,1.4,0,Math.PI);ctx.fill();
    }
    ctx.restore();
  };
  drawTab(x0,0,'pack');
  drawTab(x1,1,'cloth');
  drawBtn(x1+w+4,y+3.5,'tabR');
}

// Faint empty-slot icon silhouette so unequipped slots still read immediately
function drawEmptySlotGlyph(cx,cy,id){
  ctx.save();
  ctx.fillStyle='rgba(165,152,132,0.18)';ctx.strokeStyle='rgba(165,152,132,0.28)';ctx.lineWidth=1;
  if(id==='head'){
    ctx.beginPath();ctx.arc(cx,cy+1,8,Math.PI,0);ctx.lineTo(cx+10,cy+3);ctx.lineTo(cx-8,cy+3);ctx.closePath();ctx.fill();ctx.stroke();
  }else if(id==='mask'){
    ctx.beginPath();ctx.moveTo(cx-8,cy-3);ctx.lineTo(cx+8,cy-3);ctx.lineTo(cx+6,cy+3);ctx.lineTo(cx,cy+7);ctx.lineTo(cx-6,cy+3);ctx.closePath();ctx.fill();ctx.stroke();
  }else if(id==='cloak'){
    ctx.beginPath();ctx.moveTo(cx-4,cy-8);ctx.lineTo(cx+4,cy-8);ctx.lineTo(cx+9,cy+8);ctx.lineTo(cx-9,cy+8);ctx.closePath();ctx.fill();ctx.stroke();
  }else if(id==='gloves'){
    ctx.beginPath();ctx.roundRect(cx-5,cy-7,10,11,3);ctx.fill();ctx.stroke();ctx.fillRect(cx-4,cy+4,8,4);
  }else if(id==='belt'){
    ctx.beginPath();ctx.ellipse(cx,cy,9,4.5,0,0,7);ctx.stroke();ctx.fillRect(cx-2.5,cy+1,5,5);
  }else{
    ctx.beginPath();ctx.arc(cx,cy,6,0,7);ctx.stroke();
  }
  ctx.restore();
}

// Mini crisp stat icons for bottom-left stats card
function drawClothStatIcon(x,y,kind){
  ctx.save();
  if(kind==='dr'){
    // shield
    ctx.fillStyle='#90b4c8';
    ctx.beginPath();ctx.moveTo(x+4,y);ctx.lineTo(x+8,y+1.6);ctx.lineTo(x+7.4,y+5.4);ctx.lineTo(x+4,y+8);ctx.lineTo(x+.6,y+5.4);ctx.lineTo(x,y+1.6);ctx.closePath();ctx.fill();
  }else if(kind==='rr'){
    // radiation trefoil dot
    ctx.fillStyle='#a8d468';
    for(let i=0;i<3;i++){const a=i*2.094-1.57;ctx.beginPath();ctx.arc(x+4+Math.cos(a)*2.4,y+4+Math.sin(a)*2.4,1.6,0,7);ctx.fill();}
    ctx.fillStyle='#14110e';ctx.beginPath();ctx.arc(x+4,y+4,1.1,0,7);ctx.fill();
  }else if(kind==='rain'){
    // raindrop
    ctx.fillStyle='#72b8dc';
    ctx.beginPath();ctx.moveTo(x+4,y);ctx.quadraticCurveTo(x+7.6,y+4.4,x+7,y+6);ctx.arc(x+4,y+5.5,3,0,Math.PI);ctx.quadraticCurveTo(x+.4,y+4.4,x+4,y);ctx.fill();
  }else{
    // speed chevron / runner
    ctx.fillStyle='#e2c268';
    ctx.beginPath();ctx.moveTo(x+1,y+1.5);ctx.lineTo(x+4.8,y+4);ctx.lineTo(x+1,y+6.5);ctx.lineTo(x+2.4,y+6.5);ctx.lineTo(x+6.4,y+4);ctx.lineTo(x+2.4,y+1.5);ctx.closePath();ctx.fill();
    ctx.fillRect(x+5.8,y+2.4,1.8,3.2);
  }
  ctx.restore();
}

// Build list of all owned/unlocked swap candidates for a clothing slot
function clothOptions(def){
  ensureGearState();
  const out=[];
  const k=def.k,u=UPG[k],maxLv=G.upg[k]||0,curLv=wornTier(k);
  const su=equippedSuit(),bt=equippedBoots();
  const eqItem=def.eqSlot==='suit'?su:def.eqSlot==='boots'?bt:null;

  // 1) Specialized / rare inventory items (and home stash items when at home)
  if(def.eqSlot){
    const addList=(arr,src)=>{
      if(!arr)return;
      for(let i=0;i<arr.length;i++){
        const s=arr[i];
        if(!s||!ITEMS[s.id]||ITEMS[s.id].eqSlot!==def.eqSlot)continue;
        const it=ITEMS[s.id];
        const worn=(src==='inv'&&!!s.eq);
        const ov=def.eqSlot==='suit'?{suitSlot:s}:{bootSlot:s};
        out.push({
          kind:src,idx:i,slot:s,id:s.id,name:it.n,icon:ICON[s.id],
          cond:s.c===undefined?100:s.c,amod:s.amod||null,rare:!!it.rare,
          worn,desc:it.d,sub:(src==='stash'?'STASH':'PACK')+(s.amod&&AMODS[s.amod]?' · '+AMODS[s.amod].tag:''),
          ov
        });
      }
    };
    addList(G.inv,'inv');
    if(typeof atHome==='function'&&atHome())addList(G.stash,'stash');
  }

  // 2) All unlocked UPG tiers (highest first, down to 0)
  for(let lv=maxLv;lv>=0;lv--){
    const t=u.t[lv];
    const worn=(!eqItem&&curLv===lv);
    const ov={};ov[k]=lv;
    if(def.eqSlot==='suit')ov.suitSlot=null;
    if(def.eqSlot==='boots')ov.bootSlot=null;
    let desc=t.desc||'';
    if(!desc){
      if(k==='armor')desc=lv===0?'Basic wasteland rags. No damage protection.':(t.v+'% DR, '+(t.rr||0)+'% Rad Resist.');
      else if(k==='mask')desc=lv===0?'No face protection (vulnerable to dust storms).':('+'+t.v+'% Rad Resist, blocks dust choke.');
      else if(k==='boots')desc='x'+t.v+' movement speed.';
      else if(k==='pack')desc=t.v+' base backpack slots.';
    }
    const isArmBase=(k==='armor'&&lv>0);
    out.push({
      kind:'upg',k,lv,name:t.n,icon:gearTierIcon(k,lv),
      cond:isArmBase?(G.armorC===undefined?100:G.armorC):null,
      amod:isArmBase?(G.armorMod||null):null,
      worn,desc,
      sub:lv===0?(k==='pack'||k==='armor'||k==='boots'||k==='legs'?'BASE':'UNEQUIP'):('TIER '+lv+(isArmBase&&G.armorMod&&AMODS[G.armorMod]?' · '+AMODS[G.armorMod].tag:'')),
      ov
    });
  }
  return out;
}

class ClothingMenu{
  constructor(sel){
    ensureGearState();
    this.sel=sel||0;
    this.picking=false;
    this.psel=0;
    this.ptop=0;
    this.back=false;   // false = front view, true = back view (shows backpack & cloak)
    this.turnCd=0;
    this.dragAcc=0;
  }
  curDef(){return CLOTH_SLOTS[this.sel];}
  openPicker(){
    const opts=clothOptions(this.curDef());
    if(opts.length<=1){
      note('Craft or scavenge more '+this.curDef().label.toLowerCase()+' to swap.','#8a7a64');
      sfx('deny');return;
    }
    this.picking=true;
    const wi=opts.findIndex(o=>o.worn);
    this.psel=wi>=0?wi:0;
    this.ptop=0;
    sfx('ui');
  }
  applyOption(opt){
    if(!opt)return;
    if(opt.kind==='inv'){
      if(!opt.slot.eq)toggleGearEquip(opt.slot);
      else sfx('ui');
    }else if(opt.kind==='stash'){
      equipGearFromStash(opt.idx);
    }else if(opt.kind==='upg'){
      setWornTier(opt.k,opt.lv);
    }
    if(typeof syncHotbar==='function')syncHotbar();
    this.picking=false;
  }
  quickAlt(){
    const def=this.curDef();
    // On Headgear with Miner's Hardhat, X toggles the headlamp!
    if(def.k==='head'&&hasHeadlamp()){
      G.headlampOn=G.headlampOn?0:1;
      sfx('ui');
      note(G.headlampOn?'Hardhat headlamp switched ON.':'Hardhat headlamp switched OFF.','#ffb84a');
      return;
    }
    // Otherwise quick-unequip specialized suit/boots or removable UPG layer
    if(def.eqSlot==='suit'){
      const su=equippedSuit();
      if(su){toggleGearEquip(su);return;}
    }else if(def.eqSlot==='boots'){
      const bt=equippedBoots();
      if(bt){toggleGearEquip(bt);return;}
    }
    if(def.k!=='pack'&&wornTier(def.k)>0){
      setWornTier(def.k,0);
      return;
    }
    sfx('deny');
  }
  switchToBackpack(){
    menus[menus.length-1]=new InvMenu();
    sfx('ui');
  }
  update(I,dt){
    // Right stick flick or mouse-drag flips between high-res Front & Back survivor views
    this.turnCd=Math.max(0,(this.turnCd||0)-(dt||.016));
    if(typeof gpRS!=='undefined'&&Math.abs(gpRS[0])>.55&&this.turnCd<=0){
      this.back=!this.back;this.turnCd=.32;sfx('ui');
    }
    if(typeof MOUSE!=='undefined'&&MOUSE.down&&Math.abs(MOUSE.dx)>0){
      this.dragAcc+=MOUSE.dx;
      if(Math.abs(this.dragAcc)>=28){this.back=!this.back;this.dragAcc=0;sfx('ui');}
    }else this.dragAcc=0;
    if(I.inv||I.cloth){closeMenu();return;}
    if(!this.picking&&(I.tabL||I.tabR)){this.switchToBackpack();return;}
    if(this.picking){
      if(I.back){this.picking=false;sfx('ui');return;}
      const opts=clothOptions(this.curDef());
      if(!opts.length){this.picking=false;return;}
      this.psel=clamp(this.psel,0,opts.length-1);
      if(I.up){this.psel=(this.psel+opts.length-1)%opts.length;sfx('ui');}
      if(I.down){this.psel=(this.psel+1)%opts.length;sfx('ui');}
      if(I.confirm){this.applyOption(opts[this.psel]);return;}
      return;
    }
    if(I.back){closeMenu();return;}
    const nav=this.curDef().nav;
    let ns=this.sel;
    if(I.up)ns=nav.up;
    else if(I.down)ns=nav.down;
    else if(I.left)ns=nav.left;
    else if(I.right)ns=nav.right;
    if(ns!==this.sel){this.sel=ns;sfx('ui');}
    if(I.confirm)this.openPicker();
    if(I.alt)this.quickAlt();
  }
  slotState(def){
    const k=def.k,lv=wornTier(k),u=UPG[k];
    const su=def.eqSlot==='suit'?equippedSuit():null;
    const bt=def.eqSlot==='boots'?equippedBoots():null;
    const eq=su||bt;
    if(eq){
      const it=ITEMS[eq.id];
      return{
        name:it.n,icon:ICON[eq.id],cond:eq.c===undefined?100:eq.c,
        amod:eq.amod||null,rare:!!it.rare,specialized:true,
        tier:null,maxTier:u.t.length-1,desc:it.d,empty:false
      };
    }
    const t=u.t[lv];
    const isEmpty=(lv===0&&k!=='pack'&&k!=='armor'&&k!=='boots'&&k!=='legs');
    let desc=t.desc||'';
    if(!desc){
      if(k==='armor')desc=lv===0?'Basic rags. No armour protection.':(t.v+'% DR, '+(t.rr||0)+'% Rad Resist.');
      else if(k==='mask')desc=lv===0?'Bare face. Vulnerable to dust storms.':('+'+t.v+'% Rad Resist, blocks dust choke.');
      else if(k==='boots')desc='x'+t.v+' movement speed.';
      else if(k==='pack')desc=t.v+' base backpack slots.';
    }
    return{
      name:t.n,icon:gearTierIcon(k,lv),
      cond:(k==='armor'&&lv>0)?(G.armorC===undefined?100:G.armorC):null,
      amod:(k==='armor'&&lv>0)?(G.armorMod||null):null,
      rare:false,specialized:false,tier:lv,maxTier:u.t.length-1,desc,empty:isEmpty
    };
  }
  drawSlotCard(def,idx){
    const th=uiTheme();
    const sel=(idx===this.sel);
    const st=this.slotState(def);
    const opts=clothOptions(def);
    const x=def.x,y=def.y,w=38,h=38;
    hot(x,y,w,h,{
      hover:()=>{if(!this.picking&&this.sel!==idx){this.sel=idx;sfx('ui');}},
      click:()=>{
        if(this.picking){this.picking=false;}
        if(this.sel!==idx){this.sel=idx;sfx('ui');}
        this.openPicker();
      }
    });
    ctx.save();
    // Recessed dark tile matching the reference aesthetic
    R(x+1,y+1.5,w,h,'rgba(0,0,0,0.52)');
    ctx.fillStyle=sel?'rgba(42,36,28,0.92)':'rgba(15,14,13,0.88)';
    ctx.fillRect(x,y,w,h);
    // Subtle inner top sheen
    ctx.fillStyle=sel?'rgba(255,244,218,0.08)':'rgba(255,255,255,0.03)';
    ctx.fillRect(x+1,y+1,w-2,10);
    // Border: crisp glowing frame when selected
    ctx.strokeStyle=sel?'#ebe2cc':'rgba(128,116,98,0.34)';
    ctx.lineWidth=sel?1.25:.65;
    ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    if(sel){
      // subtle outer glow halo
      ctx.strokeStyle='rgba(235,226,204,0.22)';ctx.lineWidth=2.2;
      ctx.strokeRect(x-.5,y-.5,w+1,h+1);
    }
    // Item icon or empty slot silhouette
    if(st.icon){
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(st.icon,x+4,y+2,30,30);
      ctx.imageSmoothingEnabled=false;
    }else{
      drawEmptySlotGlyph(x+w/2,y+17,def.id);
    }
    // Headlamp lit indicator pip on Miner's Hardhat
    if(def.k==='head'&&hasHeadlamp()){
      const on=headlampLit();
      ctx.fillStyle=on?'rgba(152,216,255,0.35)':'rgba(80,80,80,0.3)';
      ctx.beginPath();ctx.arc(x+5.5,y+5.5,3.2,0,7);ctx.fill();
      ctx.fillStyle=on?'#d8f4ff':'#5a5a5a';
      ctx.beginPath();ctx.arc(x+5.5,y+5.5,1.5,0,7);ctx.fill();
    }
    // Option count badge (top-right) when swappable alternatives exist
    if(opts.length>1){
      const nT=String(opts.length),bw=tw(nT)+3;
      R(x+w-bw-1.5,y+1.5,bw,6.5,'rgba(8,7,6,0.78)');
      txt(nT,x+w-bw,y+2,sel?th.accHi:'#9a8e7a');
    }
    // Mod badge (top-left)
    if(st.amod&&AMODS[st.amod]){
      const tg=AMODS[st.amod].tag.slice(0,3);
      R(x+1.5,y+1.5,tw(tg)+2.5,6.5,'rgba(8,7,6,0.82)');
      txt(tg,x+2.6,y+2,AMODS[st.amod].col);
    }
    // Bottom condition % + bar (matching the reference screenshot's sleek bottom bar!)
    if(st.cond!==null){
      const pct=Math.floor(st.cond),f=clamp(pct/100,0,1);
      const col=f>.5?'#64a8cc':f>.25?'#e0b848':'#d8453a';
      txt(pct+'%',x+2.5,y+h-9.2,'#d8d2c4');
      R(x+1.5,y+h-2.8,w-3,1.6,'rgba(0,0,0,0.65)');
      R(x+1.5,y+h-2.8,Math.max(1,(w-3)*f),1.6,col);
    }else if(!st.empty){
      const tag=st.specialized?'EQ':st.tier===0?'BASE':('T'+st.tier);
      txt(tag,x+2.5,y+h-9.2,'#a89e8c');
      const f=st.maxTier>0?clamp(st.tier/st.maxTier,0,1):1;
      R(x+1.5,y+h-2.8,w-3,1.6,'rgba(0,0,0,0.65)');
      if(st.tier>0||st.specialized)R(x+1.5,y+h-2.8,Math.max(2,(w-3)*f),1.6,st.rare?'#e8c547':'#5d8fa8');
    }else{
      txt('EMPTY',x+2.5,y+h-9.2,'#585046');
    }
    ctx.restore();
  }
  drawStatsCard(curStats,prvStats){
    const x=14,y=186,w=144,h=64;
    ctx.save();
    R(x+1.5,y+2,w,h,'rgba(0,0,0,0.48)');
    ctx.fillStyle='rgba(16,15,14,0.86)';ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='rgba(128,116,98,0.28)';ctx.lineWidth=.7;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    const rows=[
      {ic:'dr',  lab:'PROTECTION',v:Math.round(curStats.dr),                 pv:prvStats?Math.round(prvStats.dr):null,                 u:'%'},
      {ic:'rr',  lab:'RAD RESIST',v:Math.round(curStats.rr),                 pv:prvStats?Math.round(prvStats.rr):null,                 u:'%'},
      {ic:'rain',lab:'RAINPROOF', v:Math.round((1-curStats.wetMul)*100),     pv:prvStats?Math.round((1-prvStats.wetMul)*100):null,     u:'%'},
      {ic:'spd', lab:'SPEED',     v:Math.round(curStats.spdMul*100),         pv:prvStats?Math.round(prvStats.spdMul*100):null,         u:'%'}
    ];
    rows.forEach((r,i)=>{
      const ry=y+7+i*14;
      drawClothStatIcon(x+8,ry-1,r.ic);
      txt(r.lab,x+21,ry,'#9e9484');
      if(r.pv!==null&&r.pv!==r.v){
        const diff=r.pv-r.v,dc=diff>0?'#7fd43a':'#e0604c';
        const dStr=(diff>0?'+':'')+diff+r.u;
        const vStr=r.pv+r.u;
        const dw=tw(dStr),vw=tw(vStr);
        txt(dStr,x+w-8-dw,ry,dc);
        txt(vStr,x+w-12-dw-vw,ry,'#f2ead6');
      }else{
        const vStr=r.v+r.u;
        txt(vStr,x+w-8-tw(vStr),ry,'#f2ead6');
      }
    });
    ctx.restore();
  }
  drawInspector(){
    const th=uiTheme();
    const def=this.curDef(),st=this.slotState(def),opts=clothOptions(def);
    const x=316,y=134,w=154,h=116;
    ctx.save();
    R(x+1.5,y+2,w,h,'rgba(0,0,0,0.48)');
    ctx.fillStyle='rgba(16,15,14,0.88)';ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='rgba(136,122,102,0.34)';ctx.lineWidth=.75;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    R(x,y,w,1.2,th.acc);
    txt(def.label.toUpperCase(),x+7,y+6,'#8a7e6c');
    txt(st.name,x+7,y+15,st.rare?'#e8c547':st.specialized?th.accHi:'#f2ead6',1);
    uiSeam(x+6,y+25,w-12);
    let yy=y+30;
    if(st.amod&&AMODS[st.amod]){
      txt('MOD: '+AMODS[st.amod].n,x+7,yy,AMODS[st.amod].col);yy+=9;
    }
    if(st.cond!==null){
      const c=Math.floor(st.cond);
      txt('CONDITION '+c+'%',x+7,yy,c>50?'#7fd43a':c>25?'#e8c547':'#d8453a');yy+=9;
    }else if(st.tier!==null&&st.maxTier>0){
      txt('TIER '+st.tier+' / '+st.maxTier,x+7,yy,'#8fc8ff');
      pips(x+w-10-st.maxTier*5,yy+1,st.tier,st.maxTier);
      yy+=9;
    }
    for(const ln of wrap(st.desc,35)){if(yy>y+h-26)break;txt(ln,x+7,yy,'#c8bda8');yy+=7.5;}
    // Action footer inside inspector
    uiSeam(x+6,y+h-20,w-12);
    if(opts.length>1){
      const bw=w-14,bx=x+7,by=y+h-16;
      hot(bx,by,bw,12,{click:()=>this.openPicker()});
      uiRow(bx,by,bw,12,true);
      txtC('Swap ('+opts.length+' available)',bx+bw/2,by+3.5,th.accHi);
    }else{
      txtC('Craft or find more to swap',x+w/2,y+h-13,'#786e60');
    }
    ctx.restore();
  }
  drawSwapDrawer(opts){
    const th=uiTheme();
    const def=this.curDef();
    const x=312,y=28,w=160,h=222;
    ctx.save();
    R(x+2,y+2.5,w,h,'rgba(0,0,0,0.58)');
    ctx.fillStyle='rgba(15,14,13,0.95)';ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=th.acc;ctx.lineWidth=.9;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    R(x,y,w,15,'rgba(44,36,26,0.92)');
    txt('SWAP '+def.label.toUpperCase(),x+7,y+4.5,th.accHi);
    const cnt=(this.psel+1)+'/'+opts.length;
    txt(cnt,x+w-7-tw(cnt),y+4.5,'#9a8e7a');
    uiSeam(x+4,y+15.5,w-8);

    const rowH=22,VIS=6,listY=y+19;
    if(this.psel<this.ptop)this.ptop=this.psel;
    if(this.psel>=this.ptop+VIS)this.ptop=this.psel-VIS+1;
    const end=Math.min(opts.length,this.ptop+VIS);
    for(let i=this.ptop;i<end;i++){
      const o=opts[i],ry=listY+(i-this.ptop)*rowH,sel=(i===this.psel);
      const rw=opts.length>VIS?w-15:w-10;
      hot(x+5,ry,rw,rowH-2,{
        hover:()=>{if(this.psel!==i){this.psel=i;sfx('ui');}},
        click:()=>{this.psel=i;this.applyOption(o);}
      });
      uiRow(x+5,ry,rw,rowH-2,sel,o.worn?'#7fd43a':o.rare?'#e8c547':null,i%2);
      // icon well
      R(x+8,ry+2,16,16,'rgba(8,7,6,0.75)');
      if(o.icon){
        ctx.imageSmoothingEnabled=true;
        ctx.drawImage(o.icon,x+8,ry+2,16,16);
        ctx.imageSmoothingEnabled=false;
      }else{
        txtC('-',x+16,ry+7,'#6a6054');
      }
      txt(o.name.slice(0,19),x+27,ry+3.5,sel?'#f8f2e4':o.rare?'#e8c547':'#d8ccb4');
      let sub=o.sub;
      if(o.cond!==null)sub=Math.floor(o.cond)+'% · '+sub;
      txt(sub.slice(0,22),x+27,ry+11.5,'#8e8270');
      if(o.worn){
        const wt_='WORN',ww=tw(wt_)+4;
        R(x+5+rw-ww-3,ry+3,ww,7.5,'rgba(24,42,18,0.9)');
        txt(wt_,x+5+rw-ww-1,ry+4,'#7fd43a');
      }
    }
    if(opts.length>VIS)uiScroll(x+w-7,listY,3,VIS*rowH-2,this.ptop,VIS,opts.length);

    // Highlighted candidate description footer
    const cur=opts[this.psel];
    const fy=listY+VIS*rowH+3;
    uiSeam(x+6,fy,w-12);
    if(cur){
      let yy=fy+5;
      for(const ln of wrap(cur.desc,36)){if(yy>y+h-16)break;txt(ln,x+7,yy,'#cbbda4');yy+=7.5;}
      txtC(cur.worn?'Currently equipped':'Press '+TK('E','A')+' to equip',x+w/2,y+h-11,cur.worn?'#7fd43a':th.accHi);
    }
    ctx.restore();
  }
  draw(){
    const th=uiTheme();
    // 1) Full-viewport smoky dark backdrop so HUD elements never peek around edges
    if(MENUOFF){
      const mo=MENUOFF;
      ctx.save();ctx.translate(-mo[0],-mo[1]);
      R(0,0,mo[2],mo[3],'rgba(6,5,4,0.94)');
      ctx.restore();
    }else{
      R(0,0,W,H,'rgba(6,5,4,0.94)');
    }
    ctx.save();
    ctx.globalAlpha=.22;ctx.scale(.5,.5);ctx.fillStyle=uiTex(th.tex);ctx.fillRect(0,0,W*2,H*2);
    ctx.restore();
    const cx=236,cy=134;
    const gr=ctx.createRadialGradient(cx,cy-8,12,cx,cy,142);
    gr.addColorStop(0,'rgba(78,70,58,0.34)');
    gr.addColorStop(.55,'rgba(32,28,24,0.16)');
    gr.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=gr;ctx.fillRect(100,18,272,240);

    // 2) Top header & icon tabs
    txt('CLOTHING',14,8,'#f2ead6',2,'#060504');
    drawSurvTabs(1,idx=>{if(idx===0)this.switchToBackpack();});

    // 3) Preview override (when browsing Swap Drawer)
    const opts=this.picking?clothOptions(this.curDef()):null;
    const curOpt=(this.picking&&opts&&opts[this.psel])?opts[this.psel]:null;
    const previewOv=(curOpt&&!curOpt.worn)?curOpt.ov:null;
    const curStats=gearStats(null);
    const prvStats=previewOv?gearStats(previewOv):null;

    // 4) Center full-body high-detail layered survivor paper-doll
    ctx.save();
    hot(cx-52,30,104,204,{click:()=>{this.back=!this.back;sfx('ui');}});
    ctx.fillStyle='rgba(0,0,0,0.48)';
    ctx.beginPath();ctx.ellipse(cx,232,34,7,0,0,7);ctx.fill();
    const dw=114,dh=206;
    if(!(typeof drawHighResDoll==='function'&&drawHighResDoll(ctx,Math.round(cx-dw/2),30,dw,dh,this.back,previewOv))){
      if(typeof playerDoll==='function'){
        const doll=playerDoll(this.back?8:0,previewOv);
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.drawImage(doll,Math.round(cx-dw/2),33,dw,dh);
        ctx.imageSmoothingEnabled=false;
      }
    }
    if(previewOv){
      const pt='PREVIEW',pw=tw(pt)+8;
      R(cx-pw/2,22,pw,9,'rgba(36,28,16,0.88)');
      ctx.strokeStyle=th.acc;ctx.lineWidth=.6;ctx.strokeRect(cx-pw/2+.5,22.5,pw-1,8);
      txtC(pt,cx,24,th.accHi);
    }
    // Front / Back view toggle under feet
    const ay=238;
    hot(cx-38,ay-2,16,11,{click:()=>{this.back=!this.back;sfx('ui');}});
    hot(cx+22,ay-2,16,11,{click:()=>{this.back=!this.back;sfx('ui');}});
    txt('<',cx-32,ay,'#8a7e6c');
    txtC(this.back?(lastDev==='pad'?'RS BACK':'BACK'):(lastDev==='pad'?'RS FRONT':'FRONT'),cx,ay,'#9a8e7c');
    txt('>',cx+28,ay,'#8a7e6c');
    ctx.restore();

    // 5) Left column category headings & slot cards
    txtC('HEAD',84,28,'#7c7468');
    this.drawSlotCard(CLOTH_SLOTS[0],0);
    this.drawSlotCard(CLOTH_SLOTS[1],1);
    txtC('TORSO',84,80,'#7c7468');
    this.drawSlotCard(CLOTH_SLOTS[2],2);
    this.drawSlotCard(CLOTH_SLOTS[3],3);
    txtC('HANDS',84,132,'#7c7468');
    this.drawSlotCard(CLOTH_SLOTS[4],4);

    // 6) Bottom-left stats card (with live preview diffs!)
    this.drawStatsCard(curStats,prvStats);

    // 7) Right column: either Accessories + Feet + Inspector OR expanded Swap Drawer
    if(this.picking){
      this.drawSwapDrawer(opts);
      hintBar([['confirm','Equip'],['move','Browse'],['back','Cancel']]);
    }else{
      txtC('ACCESSORIES',396,28,'#7c7468');
      this.drawSlotCard(CLOTH_SLOTS[5],5);
      this.drawSlotCard(CLOTH_SLOTS[6],6);
      txtC('LEGS / FEET',396,80,'#7c7468');
      this.drawSlotCard(CLOTH_SLOTS[7],7);
      this.drawSlotCard(CLOTH_SLOTS[8],8);
      this.drawInspector();
      const def=this.curDef();
      const altLab=(def.k==='head'&&hasHeadlamp())?(headlampLit()?'Lamp Off':'Lamp On'):'Unequip';
      hintBar([['confirm','Swap'],['alt',altLab],['tabL','Backpack'],['back','Close']]);
    }
  }
}
