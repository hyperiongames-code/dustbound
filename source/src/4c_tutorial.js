// ================= v10.17 TUTORIAL =================
// An optional guided start for new players: from nothing to a weapon, fire, safe water, food and a night's sleep.
// One step at a time in a small panel under the minimap. Each step finishes itself when the player does the thing
// (steps already done are skipped). On by default for new worlds; toggle it when starting a world (X) or any time
// from the pause menu. State lives in the save as G.tut = {on, step, done}.
const TK=(kb,pad)=>lastDev==='pad'?padT(pad):kb;
const TUT=[
  {t:'Your shelter',b:()=>'You start with almost nothing. This shelter is home: creatures cannot get in, and the lockers keep your things safe. Step outside to start scavenging.',d:()=>{const[tx,ty]=playerTile();return !inShelter(tx,ty);}},
  {t:'Gather sticks',b:()=>'Fallen sticks lie in piles near dead trees. Walk up to one and press '+TK('E','A')+' to gather. Collect 3.',d:()=>have('stick')>=3},
  {t:'Gather stones',b:()=>'Stone is scarce. Look for small stones lying around, and for rocky outcrops where they collect. Gather 3 with '+TK('E','A')+'.',d:()=>have('stone')>=3},
  {t:'Scavenge the ruins',b:()=>'Search cabinets, crates and car trunks with '+TK('E','A')+' for cloth, scrap and food. A century of scavengers emptied most of them, so keep looking. Search 3 containers.',d:()=>G.stats.looted>=3},
  {t:'Make a Stone Hatchet',b:()=>'Open the survival menu with '+TK('G','D-pad Down')+', go to the Craft tab and craft a Stone Hatchet (3 stone, 3 sticks, 2 cloth); it takes a few minutes. Better tools need a workbench. Cloth also comes from searching and from husks.',d:()=>have('crudeaxe')+have('hatchet')+have('axe')>0},
  {t:'Chop wood',b:()=>'With a hatchet in your pack, walk up to a dead tree and press '+TK('E','A')+' to chop it. Get 2 wood.',d:()=>have('wood')>=2},
  {t:'Find scrap',b:()=>'Scrap comes from scrap piles, rubble and containers in towns. Collect 3.',d:()=>have('scrap')>=3},
  {t:'Arm yourself',b:()=>'Craft a Spiked Club in the Craft tab (2 wood, 3 scrap). Attack with '+TK('Space','X')+'. Creatures roam the wastes, and more come out at night.',d:()=>G.inv.concat(G.stash).some(s=>s&&ITEMS[s.id].wpn)},
  {t:'Light a fire',b:()=>'Fire cooks food and boils water. Craft a Fire Pit in the Craft tab ('+TK('G','D-pad Down')+'), set it down with '+TK('E','A')+', then use it to light it. You need matches, tinder and sticks or firewood.',d:()=>G.stats.fires>=1},
  {t:'Make water safe',b:()=>'Dirty water makes you sick. Walk up to your fire and put Dirty Water on to boil, or cook Raw Meat from a kill.',d:()=>G.stats.cooked>=1},
  {t:'Eat and drink',b:()=>'Keep an eye on the hunger and thirst bars. Press '+TK('F','RB')+' to eat and drink from your pack, or use items from the backpack ('+TK('Tab','Y')+').',d:()=>(G.stats.ate||0)>=1},
  {t:'Home before dark',b:()=>'Nights bring radstorms and more creatures. Head back to your shelter and put spare loot in a locker.',d:()=>{const[tx,ty]=playerTile();return inShelter(tx,ty);}},
  {t:'Rest',b:()=>'Sleep in your shelter ('+TK('G','D-pad Down')+', Rest) to recover and save your game. You know the basics now: good luck out there.',d:()=>G.day>(G.tut.day0||1)}];
// short objective shown in the slim strip; the full text above shows for a few seconds when a step begins
const TUT_O=[()=>'Step outside your shelter',()=>'Gather 3 sticks ['+TK('E','A')+']',()=>'Gather 3 stones ['+TK('E','A')+']',()=>'Search 3 containers ['+TK('E','A')+']',
  ()=>'Craft a Stone Hatchet ['+TK('G','D-pad')+']',()=>'Chop 2 wood from a dead tree',()=>'Find 3 scrap',()=>'Craft a Spiked Club ['+TK('G','D-pad')+']',
  ()=>'Craft and light a Fire Pit',()=>'Boil water or cook meat',()=>'Eat or drink ['+TK('F','RB')+']',()=>'Return to your shelter',()=>'Sleep until morning ['+TK('G','D-pad')+']'];
function tutOn(){return !!(G&&G.tut&&G.tut.on&&!G.tut.done);}
function tutTick(){if(!tutOn())return;const T=G.tut;let moved=false;if(T.show===undefined)T.show=true;
  while(T.step<TUT.length&&TUT[T.step].d()){T.step++;moved=true;}
  if(moved){if(T.step>=TUT.length){T.done=1;note('Tutorial complete. You are on your own now.','#e8c547');sfx('discover');}else{sfx('ui');T.flash=1;T.show=true;}}}
// strip (step + objective) and, while open, the explanation right under it: same width, same edges.
// The explanation opens on every new step and stays until the player closes it (H / D-pad Left / click).
function drawTutorial(dt){if(!tutOn())return;const T=G.tut,s=TUT[T.step];if(!s)return;
  const obj=TUT_O[T.step](),key=TK('H','LT+D-pad L'),head='TUTORIAL '+(T.step+1)+'/'+TUT.length,w=Math.max(154,tw(obj)+12,tw(head)+tw(key)+64),x=W-w-4,y=HUD_RY;
  hot(x,y,w,20,{click:()=>{T.show=!T.show;sfx('ui');}});
  plate(x,y,w,20,{alpha:.82,accent:'rgba(232,197,71,0.55)'});if(T.flash>0){T.flash-=dt;ctx.globalAlpha=Math.min(.28,T.flash*.28);R(x+1,y+1,w-2,18,'#e8c547');ctx.globalAlpha=1;}
  txt(head,x+6,y+3.5,HUDC.dim);const pw=30,px=x+tw(head)+11;bar(px,y+4.5,pw,2.4,T.step,TUT.length,'#a88636','#e8c547','');
  const kh=key+(T.show?' hide':' info');txt(kh,x+w-6-tw(kh),y+3.5,HUDC.dim);
  txt(obj,x+6,y+11.5,'#e8c547');
  HUD_RY=y+24;if(T.show){const lines=wrap(s.b(),Math.floor((w-12)/3.6)),by=y+21,bh=7+lines.length*8;hot(x,by,w,bh,{click:()=>{T.show=false;sfx('ui');}});plate(x,by,w,bh,{alpha:.78});let yy=by+4.5;for(const l of lines){txt(l,x+6,yy,HUDC.tex);yy+=8;}HUD_RY=by+bh+4;}}
function setTutorial(on){if(!G)return;G.tut=G.tut||{step:0};G.tut.on=on?1:0;if(on&&G.tut.done){G.tut.done=0;G.tut.step=0;}if(G.tut.day0===undefined)G.tut.day0=G.day;G.tut.show=true;}
// asked at the start of every new world
class TutAskMenu{constructor(){this.sel=SETTINGS.tut===false?1:0;}
  pick(yes){closeMenu();setTutorial(yes);SETTINGS.tut=yes;saveSettings();sfx('ui');}
  update(I){if(I.back){this.pick(false);return;}if(I.up||I.down||I.left||I.right){this.sel=1-this.sel;sfx('ui');}if(I.confirm)this.pick(this.sel===0);}
  draw(){R(0,0,W,H,'rgba(8,6,4,0.62)');const w=250,x=(W-w)/2,y=56,lines=wrap('New to the wastes? The tutorial guides you through your first day, one step at a time: gathering, scavenging, crafting a hatchet and a weapon, lighting a fire, making water safe, eating, and getting home before dark.',58),h=58+lines.length*8;
    panel(x,y,w,h,'Tutorial');let yy=y+16;for(const l of lines){txtC(l,W/2,yy,'#d8ccb0');yy+=8;}txtC('You can switch it on or off later from the pause menu.',W/2,yy+2,'#8a7a64');
    [['Yes, guide me',0],['No thanks',1]].forEach(([l,i])=>{const bw=90,bx=W/2-bw-4+i*(bw+8),by=y+h-20,s=i===this.sel;hot(bx,by,bw,14,{click:()=>this.pick(i===0),hover:()=>{this.sel=i;}});uiRow(bx,by,bw,14,s);txtC(l,bx+bw/2,by+5,s?'#f4d978':'#e9dfc4');});
    hintBar([['confirm','Choose'],['move','Switch']]);}}