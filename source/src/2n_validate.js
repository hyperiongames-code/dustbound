// ================= DATA CHECK =================
// validateData() returns a list of problems in the game's data tables (empty = all good).
// The test suite runs it on every build, so a typo in an item id, recipe or loot table is caught
// before it reaches the player. Add new tables here when you add new kinds of content.
function validateData(){
  const bad=[],has=k=>Object.prototype.hasOwnProperty.call(ITEMS,k);
  const chk=(k,where)=>{if(!has(k))bad.push('unknown item "'+k+'" in '+where);};
  for(const k in ITEMS){const it=ITEMS[k];if(!it.n)bad.push('item '+k+' has no name');if(!it.d)bad.push('item '+k+' has no description');
    if(!(typeof ICON!=='undefined'&&ICON[k]))bad.push('item '+k+' has no icon');else if(ICON[k].width<128)bad.push('item '+k+' is not using a pack icon');}
  for(const r of RECIPES){chk(r.o,'recipe output');for(const k in r.c)chk(k,'recipe '+r.o);}
  for(const c of COOK){chk(c.o,'cook output');for(const k in c.c)chk(k,'cook '+c.o);}
  for(const b in BUILD){const c=BUILD[b].cost(0);for(const k in c)chk(k,'build '+b);}
  for(const u in UPG)for(const t of UPG[u].t)if(t.c)for(const k in t.c)chk(k,'upgrade '+u+' '+t.n);
  for(const t in LOOT)for(const e of LOOT[t])chk(e[0],'loot '+t);
  return bad;}
