// ================= ITEM ICONS (v10) =================
// Every inventory item uses a painted icon from the "640 post-apo survival loot icons" pack
// (axe and machete from the "Wasteland Survival 24" pack). Icons live in assets/items.webp,
// a 10-column atlas of 128px cells, in the order of ITEMIC_IDS. New items: add a pack icon to
// the atlas and append the id here.
const ITEMIC_IDS=["scrap", "wood", "stick", "tinder", "stone", "cloth", "plastic", "hide", "chitin", "gear", "elec", "chem", "tape", "filter", "match", "flint", "lens", "club", "pipe", "axe", "crudeaxe", "hatchet", "crudepick", "pickaxe", "machete", "maul", "torch", "lantern", "beans", "jerky", "rawmeat", "cookmeat", "dirtywater", "water", "soda", "dustroot", "glowberry", "ironcorn", "bakedroot", "roastcorn", "tea", "dustseed", "glowseed", "cornseed", "stew", "bandage", "medkit", "splint", "antibiotics", "bedroll", "antirad", "book_fire", "book_cook", "book_scav", "book_mend", "book_fight", "book_garden", "book_rad", "coin", "robot", "globe", "record", "comic", "badge", "watch", "duck", "camera", "crown"];
const ITEMIC_C=128,ITEMIC_COLS=10;
function applyItemIcons(){const A=IMG.items;if(!A)return;
  ITEMIC_IDS.forEach((id,i)=>{const c=document.createElement('canvas');c.width=c.height=ITEMIC_C;const g=c.getContext('2d');
    g.drawImage(A,(i%ITEMIC_COLS)*ITEMIC_C,Math.floor(i/ITEMIC_COLS)*ITEMIC_C,ITEMIC_C,ITEMIC_C,0,0,ITEMIC_C,ITEMIC_C);c.hd=1;ICON[id]=c;});}
