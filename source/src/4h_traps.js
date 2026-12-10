// ================= v10.68 TRAPS =================
// Snare: set it, come back hours later; each game hour after the first two it may have caught something (raw meat, sometimes hide).
// Spike Trap: hurts creatures that step on it, three triggers then it breaks.
function trapBusy(t){return !!(t.got||t.w>=1||t.m||t.done);}
function trapLabel(t){if(t.k==='snare'||t.k==='cagetrap')return t.got?'Collect Catch':ITEMS[t.k].n+' (X: pick up)';
  if(t.k==='waterstill')return t.w>=1?'Collect '+Math.floor(t.w)+' Clean Water':'Solar Still (X: pick up)';
  if(t.k==='scrapmine')return'Scrap Mine (X: pick up)';
  if(t.k==='raincatcher')return t.w>=1?'Collect '+Math.floor(t.w)+' Dirty Water':'Rain Catcher (X: pick up)';
  if(t.k==='dryingrack')return t.done?'Collect '+t.done+' Jerky':t.m?'Drying Rack (drying)':'Load Drying Rack';
  if(t.k==='tinalarm')return'Tin Can Alarm (X: pick up)';return(t.k==='jawtrap'?'Jaw Trap ':'Spike Trap ')+t.hp+'/3 (X: pick up)';}
function trapUse(t){if(t.k==='waterstill'&&t.w>=1){const n=Math.floor(t.w);const left=giveItem('water',n);if(left)note('Pack full.','#d8453a');t.w-=n-left;sfx('pick');if(n-left)note('Collected '+(n-left)+' clean water.','#e8c547');return;}
  if(t.k==='scrapmine'){note('Do not step on it.','#d8453a');return;}
if(t.k==='raincatcher'&&t.w>=1){const n=Math.floor(t.w);const left=giveItem('dirtywater',n);if(left)note('Pack full.','#d8453a');t.w-=n-left;sfx('pick');if(n-left)note('Collected '+(n-left)+' dirty water.','#e8c547');return;}
  if(t.k==='dryingrack'){if(t.done){const left=giveItem('jerky',t.done);t.done=left;if(!left){t.m=0;sfx('pick');note('Collected jerky.','#e8c547');}else note('Pack full.','#d8453a');return;}
    if(!t.m){const n=Math.min(4,countIn(G.inv,'rawmeat'));if(!n){note('Bring raw meat to hang here.','#cbbd9c');sfx('deny');return;}takeFrom(G.inv,'rawmeat',n);t.m=n;t.end=G.wt+HOUR*6;sfx('pick');note('Hung '+n+' raw meat to dry (about 6 hours).','#e8c547');return;}
    note('Still drying.','#cbbd9c');return;}
  if(t.k==='tinalarm'){note('Cans on a string.','#cbbd9c');return;}
  if((t.k==='snare'||t.k==='cagetrap')&&t.got){const it=t.got===2?'hide':'rawmeat',cnt=t.got===2?(t.k==='cagetrap'?2:1):(t.k==='cagetrap'?3:2);const left=giveItem(it,cnt);if(left){note('Pack full.','#d8453a');return;}t.got=0;t.next=G.wt+HOUR*2;sfx('pick');note('Collected '+(it==='hide'?'a hide':'raw meat')+' from the snare.','#e8c547');}
  else{note(t.k==='snare'||t.k==='cagetrap'?'Nothing caught yet.':'The stakes are set.','#cbbd9c');sfx('ui');}}
function tickTraps(dt){if(!G||!G.traps||!G.traps.length)return;
  for(let i=G.traps.length-1;i>=0;i--){const t=G.traps[i];
    if(t.k==='snare'||t.k==='cagetrap'){const cg=t.k==='cagetrap';while(!t.got&&G.wt>=t.next){t.next+=HOUR;if(Math.random()<(cg?.4:.22)+(lvl('scav')-1)*.04){t.got=Math.random()<(cg?.3:.2)?2:1;sfx('ui');note('A '+(cg?'cage trap':'snare')+' has caught something.','#e8c547');}}}
    else if(t.k==='waterstill'){if(!wxRaining()&&darkness()<.35)t.w=Math.min(3,t.w+dt/(HOUR*1.5));}
    else if(t.k==='scrapmine'){for(const e of enemies){if(Math.hypot(e.x-t.x,e.y-t.y)<13){for(const o of enemies){if(Math.hypot(o.x-t.x,o.y-t.y)<42){o.hp-=70;o.flash=.25;o.aggro=1;}}
      if(Math.hypot(P.x-t.x,P.y-t.y)<30){const bm=typeof gearStats==='function'?gearStats().blastMul:1;hurtPlayer(Math.round(25*bm),null,'blast');}burst(t.x,t.y-4,'#ffb84a',24,90);burst(t.x,t.y-4,'#5a554e',14,60);sfx('hit');sfx('hurt');shake=Math.max(shake,5);G.traps.splice(i,1);note('A scrap mine went off!','#e8c547');break;}}}
    else if(t.k==='jawtrap'){if(G.wt>=t.cd)for(const e of enemies){if(Math.hypot(e.x-t.x,(e.y-4)-(t.y-4))<9){t.cd=G.wt+2;e.hp-=30;e.flash=.3;e.aggro=1;e.cd=Math.max(e.cd||0,3);e.kx=0;e.ky=0;burst(t.x,t.y-4,'#c9c4b4',8,40);sfx('hit');t.hp--;break;}}
      if(t.hp<=0){G.traps.splice(i,1);note('A jaw trap snapped shut for good.','#cbbd9c');}}
    else if(t.k==='raincatcher'){if(wxRaining())t.w=Math.min(4,t.w+dt/(HOUR*.4));}
    else if(t.k==='dryingrack'){if(t.m&&G.wt>=t.end){t.done=t.m;t.m=0;note('The meat on a drying rack is ready.','#e8c547');}}
    else if(t.k==='tinalarm'){if(G.wt>=t.cd)for(const e of enemies){if(Math.hypot(e.x-t.x,e.y-t.y)<30){t.cd=G.wt+HOUR*.5;sfx('hit');note('The tin cans rattle close by!','#d8453a');floatText(t.x,t.y-18,'!','#d8453a');break;}}}
    else{for(const e of enemies){if(Math.hypot(e.x-t.x,(e.y-4)-(t.y-4))<9){e.hp-=35;e.flash=.2;e.aggro=1;burst(t.x,t.y-4,'#c8a060',8,40);sfx('hit');t.hp--;break;}}
      if(t.hp<=0){G.traps.splice(i,1);note('A spike trap broke.','#cbbd9c');}}}}
function drawTraps(D,toS){if(!G||!G.traps)return;for(const t of G.traps){const[sx,sy]=toS(t.x,t.y);if(sx<-30||sy<-40||sx>W+30||sy>H+30)continue;
  D.push({y:t.x+t.y,f:()=>{const ic=ICON[t.k];if(ic){ctx.drawImage(ic,RP(sx-8),RP(sy-12),16,16);}
    if(t.got||t.w>=1||t.done){ctx.fillStyle='#e8c547';ctx.fillRect(RP(sx-1),RP(sy-22),2,5);ctx.fillRect(RP(sx-1),RP(sy-15),2,2);}}});}}
