
// ================= GAME DATA =================
const DAY_LEN=1800,HOUR=DAY_LEN/24,REGROW={deadtree:10,bush:7,deadcrop:8,sticks:4};
const RARITY={
  common:{k:'common',n:'Common',col:'#b8a888',title:'#e9dfc4',bg:null,border:null},
  rare:{k:'rare',n:'Rare',col:'#68c4ec',title:'#7ad0f5',bg:'rgba(92,184,228,0.13)',border:'#4a9ec8'},
  legendary:{k:'legendary',n:'Legendary',col:'#f2be42',title:'#ffd25a',bg:'rgba(242,190,66,0.18)',border:'#e8a828'}
};
function itemTier(id){const it=ITEMS[id];if(!it)return'common';if(it.tier)return it.tier;if(it.relic)return'legendary';if(it.rare)return'rare';return'common';}
function itemRarity(id){return RARITY[itemTier(id)]||RARITY.common;}
const ITEMS={
  scrap:{n:'Scrap Metal',s:50,d:'Twisted metal. Weapons, gear and repairs.'},wood:{n:'Firewood',s:30,d:'Split logs. Burns for an hour in a fire.'},
  stick:{n:'Sticks',s:40,d:'Dry branches. Fire fuel (20 min) and torches.'},tinder:{n:'Tinder',s:40,d:'Dry grass and paper. Needed to start a fire.'},
  stone:{n:'Stone',s:30,d:'Flinty rock. Used for Flint & Steel.'},
  cloth:{n:'Cloth',s:50,d:'Rags and fibres. Tinder, torches, bandages, gear.'},plastic:{n:'Plastic',s:50,d:'Old-world polymer scraps.'},
  hide:{n:'Hide',s:30,d:'Tough mutant hide. Packs and armour.'},chitin:{n:'Chitin',s:30,tier:'rare',d:'Scuttler shell plates. Light armour.'},
  gear:{n:'Gears',s:30,tier:'rare',d:'Small machine parts.'},elec:{n:'Electronics',s:30,tier:'rare',d:'Dead circuit boards. Rare salvage.'},
  chem:{n:'Chemicals',s:30,tier:'rare',d:'Volatile. Fire accelerant, lantern fuel, medicine.'},tape:{n:'Duct Tape',s:30,d:'Holds the world together.'},
  filter:{n:'Air Filter',s:20,tier:'rare',d:'For masks and water purifiers.'},
  alloy:{n:'Alloy Plate',s:20,tier:'rare',d:'Pre-war titanium-steel plate. Forged into heavy weapons and armour.'},
  kevlar:{n:'Kevlar Weave',s:20,tier:'rare',d:'Layered ballistic fabric. Used in high-grade suits, packs and vests.'},
  core:{n:'Pre-War Core',s:10,tier:'legendary',d:'Sealed micro-fusion power cell. Still humming. Essential for masterwork gear.'},
  bplate:{n:'Ballistic Plate',s:10,tier:'legendary',d:'Military ceramic-composite trauma plate. Stops what scrap cannot.'},
  match:{n:'Matches',s:50,starter:1,d:'One strike each. Good fire starter.'},
  flint:{n:'Flint & Steel',s:1,tool:1,starter:1,d:'Reusable fire starter. Wears with each strike.'},
  lens:{n:'Magnifying Lens',s:1,tool:1,starter:1,tier:'rare',d:'Starts fires with sunlight. Daytime only.'},
  club:{n:'Spiked Club',s:1,tool:1,wpn:9,wear:1.6,d:'Crude but better than fists.'},pipe:{n:'Lead Pipe',s:1,tool:1,wpn:13,wear:1,d:'Heavy and reliable.'},
  axe:{n:'Fire Axe',s:1,tool:1,wpn:18,wear:.9,axe:1,tier:'rare',d:'Hits hard. Chops trees into firewood fast.'},
  crudeaxe:{n:'Stone Hatchet',s:1,tool:1,wpn:8,wear:2.4,axe:.55,d:'A sharp stone lashed to a stick. Chops trees for wood, slowly. Used from your pack.'},
  hatchet:{n:'Hatchet',s:1,tool:1,wpn:12,wear:1.3,axe:.8,tier:'rare',d:'A proper steel hatchet. Chops trees for plenty of wood. Used from your pack.'},
  crudepick:{n:'Stone Pick',s:1,tool:1,wpn:7,wear:2.6,pick:.55,d:'A pointed stone on a handle. Breaks rocks for more stone. Used from your pack.'},
  pickaxe:{n:'Pickaxe',s:1,tool:1,wpn:15,wear:1,pick:1,tier:'rare',d:'Breaks bedrock, concrete slabs and reinforced ruins for stone and scrap. Used from your pack.'},machete:{n:'Machete',s:1,tool:1,wpn:23,wear:.8,tier:'rare',d:'Sharp and quick.'},
  maul:{n:'Rebar Maul',s:1,tool:1,wpn:32,wear:.7,tier:'legendary',d:'Devastating. Slow to wear down.'},
  spear:{n:'Wooden Spear',s:1,tool:1,wpn:8,wear:1.3,d:'A fire-hardened stick with a stone head. Reach and bite.'},poultice:{n:'Herb Poultice',s:10,hp:14,d:'Crushed glowberries bound in cloth. Restores 14 condition.'},
  jerky:{n:'Dried Jerky',s:10,food:30,tier:'rare',cooked:1,d:'Smoke-dried meat. Keeps well and fills you up.'},snare:{n:'Snare',s:3,place:1,d:'A wire loop on a bent branch. Set it down, check it later for small game.'},spiketrap:{n:'Spike Trap',s:3,place:1,d:'Sharpened stakes under brush. Hurts creatures that walk over it. Three triggers.'},
  stoneknife:{n:'Stone Knife',s:1,tool:1,wpn:6,wear:.8,d:'A flaked stone blade on a wrapped handle. Light and quick.'},brazier:{n:'Brazier',s:3,place:1,d:'An iron bowl on legs. Holds a fire nearly twice as long as a fire pit.'},raincatcher:{n:'Rain Catcher',s:3,place:1,d:'Stretched cloth over a frame. Collects dirty water while it rains.'},dryingrack:{n:'Drying Rack',s:3,place:1,d:'Hang raw meat to dry into jerky, no fire needed. Takes about six hours.'},tinalarm:{n:'Tin Can Alarm',s:3,place:1,d:'Cans on a string. Rattles when something walks into it.'},porridge:{n:'Corn Porridge',s:10,food:42,water:6,cooked:1,d:'Thick, hot and filling.'},broth:{n:'Root Broth',s:10,food:30,water:20,hp:20,tier:'rare',cooked:1,d:'Meat and dustroot simmered down. Warms and mends.'},
  nailbat:{n:'Nail Bat',s:1,tool:1,wpn:11,wear:1.1,d:'A plank studded with nails. Ugly and effective.'},chitinblade:{n:'Chitin Blade',s:1,tool:1,wpn:16,wear:.9,tier:'rare',d:'Honed mutant shell. Light, sharp, and tough.'},
  charcoal:{n:'Activated Charcoal',s:10,cure:1,rad:-8,d:'Burnt wood, ground fine. Cures food poisoning and draws out some radiation.'},tonic:{n:'Glow Tonic',s:10,rad:-18,water:12,tier:'rare',cooked:1,d:'Boiled glowberries. Bitter, but it flushes radiation.'},
  flatbread:{n:'Corn Flatbread',s:10,food:48,cooked:1,d:'Ground ironcorn and mashed root, griddled flat.'},jam:{n:'Glowberry Jam',s:10,food:14,water:16,hp:8,tier:'rare',cooked:1,d:'Sweet and sticky. Eases pain.'},meatpie:{n:'Meat Pie',s:10,food:64,hp:10,tier:'rare',cooked:1,d:'Meat, root and corn in a crust. A real meal.'},
  waterstill:{n:'Solar Still',s:3,place:1,d:'A pit under plastic sheeting. Draws clean water from the ground on sunny days.'},cagetrap:{n:'Cage Trap',s:3,place:1,d:'A wire and plank cage. Catches more than a snare, more often.'},jawtrap:{n:'Jaw Trap',s:3,place:1,d:'Steel jaws on a spring. Bites hard and holds a creature for a moment.'},scrapmine:{n:'Scrap Mine',s:3,place:1,d:'Chemicals and shrapnel in a can. One blast. Stay clear.'},
  cart:{n:'Salvage Cart',s:1,place:1,tier:'rare',d:'Hand-pulled 2-wheel salvage cart with a 12-slot mobile cargo stash.'},
  firepit:{n:'Fire Pit',s:1,place:1,d:'A ring of stones to burn a fire in. Use it, set it down, then light it with a match, flint or lens.'},
  torch:{n:'Torch',s:1,tool:1,light:66,burn:3*HOUR,d:'Burns about 3 hours once lit. Cannot be relit after.'},
  lantern:{n:'Oil Lantern',s:1,tool:1,light:88,burn:5*HOUR,fuel:1,tier:'rare',d:'Bright, lasting light. Refuel with Chemicals.'},
  beans:{n:'Tinned Beans',s:10,food:30,d:'Pre-collapse beans. Still edible. Mostly.'},jerky:{n:'Dried Jerky',s:10,food:22,water:-4,tier:'rare',d:'Mystery meat, heavily salted.'},
  rawmeat:{n:'Raw Meat',s:10,food:10,rad:6,poison:.5,d:'Risky raw. Cook it over a fire.'},cookmeat:{n:'Grilled Meat',s:10,food:36,hp:5,cooked:1,d:'Smoky and filling.'},
  dirtywater:{n:'Dirty Water',s:10,water:22,rad:7,poison:.2,d:'Murky. Boil it over a fire.'},water:{n:'Clean Water',s:10,water:40,tier:'rare',d:'Crystal clear. Liquid gold.'},
  soda:{n:'Fizz Cola',s:10,water:20,food:4,tier:'rare',d:'Flat, warm, wonderful.'},
  spices:{n:'Spice Tin',s:15,food:4,tier:'rare',d:'Sealed pre-collapse seasoning tin. Turns wasteland rations into a feast.'},
  honey:{n:'Wild Honey',s:10,food:24,water:8,hp:12,cure:1,tier:'rare',d:'Thick amber honey in a waxed jar. Never spoils. Soothes wounds and sickness.'},
  mre:{n:'Military MRE',s:5,food:80,water:45,hp:25,rad:-15,tier:'legendary',d:'Vacuum-sealed pre-war ration pack. Hot meal, clean water, zero radiation.'},
  feast:{n:'Old-World Feast',s:5,food:90,water:35,hp:40,rad:-20,cure:1,cooked:1,tier:'legendary',d:'Honey-glazed roast and spiced ironcorn. Restores body and spirit.'},
  elixir:{n:'Wasteland Elixir',s:5,hp:55,rad:-50,water:25,cure:1,cureInf:1,cooked:1,tier:'legendary',d:'Distilled glowberry, wild honey and chemicals. Flushes radiation and cures sickness.'},
  dustroot:{n:'Dustroot',s:20,food:14,d:'A hardy tuber. Better baked.'},glowberry:{n:'Glowberry',s:20,food:6,water:12,d:'Faintly luminous. Brew into tea.'},ironcorn:{n:'Ironcorn',s:20,food:18,d:'Tough husk. Roast it.'},
  bakedroot:{n:'Baked Dustroot',s:20,food:28,cooked:1,d:'Fluffy and warm.'},roastcorn:{n:'Roasted Ironcorn',s:20,food:34,cooked:1,d:'Sweet, smoky kernels.'},
  tea:{n:'Herbal Tea',s:10,water:20,cure:1,cooked:1,d:'Glowberry brew. Cures food poisoning.'},
  dustseed:{n:'Dustroot Seeds',s:20,seed:'dustroot',d:'Plant in a planter. Ready in about a day.'},glowseed:{n:'Glowberry Seeds',s:20,seed:'glowberry',d:'Plant in a planter. Grows fast.'},cornseed:{n:'Ironcorn Seeds',s:20,seed:'ironcorn',d:'Slow grower, big yield.'},
  stew:{n:'Wasteland Stew',s:10,food:60,water:15,hp:15,tier:'rare',cooked:1,d:'A proper meal. Restores health.'},
  bandage:{n:'Bandage',s:10,hp:20,d:'Patches wounds. Restores 20 condition.'},medkit:{n:'Med-Kit',s:5,hp:60,limbs:1,tier:'rare',d:'Field surgery. Restores 60 condition and fixes crippled limbs.'},
  traumakit:{n:'Trauma Auto-Injector',s:3,hp:100,limbs:1,cureInf:1,cure:1,rad:-25,tier:'legendary',d:'Pre-war military auto-injector. Full heal, fixes limbs, cures infection and flushes rads.'},
  splint:{n:'Splint',s:5,splint:1,d:'Fixes one crippled limb (legs first).'},antibiotics:{n:'Antibiotics',s:5,cureInf:1,tier:'rare',d:'Cures infection.'},bedroll:{n:'Bedroll',s:1,tool:1,bedroll:1,d:'Sleep anywhere. Safer indoors.'},antirad:{n:'Anti-Rad Pills',s:10,rad:-40,tier:'rare',d:'Flushes 40 radiation.'},
  book_fire:{n:'Firestarter\'s Handbook',s:5,book:'fire',tier:'rare',d:'Read for 1 hour: Fire Starting XP.'},book_cook:{n:'Wasteland Cookbook',s:5,book:'cook',tier:'rare',d:'Read for 1 hour: Cooking XP.'},
  book_scav:{n:'Scavenger\'s Almanac',s:5,book:'scav',tier:'rare',d:'Read for 1 hour: Scavenging XP.'},book_mend:{n:'Patch & Mend Manual',s:5,book:'mend',tier:'rare',d:'Read for 1 hour: Mending XP.'},
  book_fight:{n:'Street Fighting Guide',s:5,book:'fight',tier:'rare',d:'Read for 1 hour: Fighting XP.'},book_garden:{n:'Ash Gardening',s:5,book:'garden',tier:'rare',d:'Read for 1 hour: Gardening XP.'},book_rad:{n:'Fallout Field Notes',s:5,book:'butch',tier:'rare',d:'Read for 1 hour: Butchery XP.'},
  coin:{n:'Old Coin',s:10,relic:1,tier:'legendary',d:'Relic. Pre-collapse money. Worthless, beautiful.'},robot:{n:'Tin Robot',s:10,relic:1,tier:'legendary',d:'Relic. A wind-up toy. Still walks.'},
  globe:{n:'Snow Globe',s:10,relic:1,tier:'legendary',d:'Relic. A tiny town that never burned.'},record:{n:'Vinyl Record',s:10,relic:1,tier:'legendary',d:'Relic. Label reads "Golden Hits".'},
  comic:{n:'Comic Book',s:10,relic:1,tier:'legendary',d:'Relic. Issue #1. Mint-ish.'},badge:{n:'Ranger Badge',s:10,relic:1,tier:'legendary',d:'Relic. From the old park service.'},
  watch:{n:'Pocket Watch',s:10,relic:1,tier:'legendary',d:'Relic. Stopped at 9:41.'},duck:{n:'Rubber Duck',s:10,relic:1,tier:'legendary',d:'Relic. Squeaks defiantly.'},
  camera:{n:'Old Camera',s:10,relic:1,tier:'legendary',d:'Relic. One photo left on the roll.'},crown:{n:'Bottle-Cap Crown',s:10,relic:1,tier:'legendary',d:'Relic. Fit for a wasteland king.'}};
const ORDER=Object.keys(ITEMS);
const CROPS={dustroot:{t:.5,y:[2,3],seed:'dustseed',sc:.75,col:'#c49a62',leaf:'#6a8a3a'},glowberry:{t:.35,y:[2,4],seed:'glowseed',sc:.7,col:'#9cff3c',leaf:'#3f7a2e'},ironcorn:{t:.75,y:[3,5],seed:'cornseed',sc:.85,col:'#e8c547',leaf:'#7a8a3a'}};
// ---------- skills ----------
const SK={
  fire:{n:'Fire Starting',b:['Base chance','+10% start chance','+20%, faster, tinder kept on fail','+30%, fires burn 25% longer','+40%, accelerant is free']},
  cook:{n:'Cooking',b:['Base','Cook 12% faster','Cooked food +10% nourishment, 24% faster','No poisoning from cooked food, 36% faster','Cooked food +25%, 48% faster']},
  butch:{n:'Butchery',b:['Base','Harvest 15% faster','More hide & chitin','+1 meat per carcass','+1 meat, harvest 60% faster']},
  scav:{n:'Scavenging',b:['Base','Forage yields more','+1 loot roll per container','Better relic odds','+2 loot rolls per container']},
  mend:{n:'Mending',b:['Base: Tier 1 gear','Tier 2 gear, repairs +10%','Tier 3 gear, repairs +20%','Tier 4 gear, weapons wear 30% slower','Repairs +40%, weapons wear 40% slower']},
  fight:{n:'Fighting',b:['Base','+8% damage','+16% damage, swings cost less','+24% damage','+32% damage, swings cost half']},
  garden:{n:'Gardening',b:['Base','Crops grow 10% faster','+1 harvest, 20% faster','More seeds back, 30% faster','+2 harvest, 40% faster']},
  rad:{n:'Rad Tolerance',b:['Base','-6% radiation','-12% radiation','-18% radiation','-24% radiation']}};
const XPL=[0,10,25,50,90];
function lvl(k){const x=(G.xp&&G.xp[k])||0;let l=1;for(let i=1;i<5;i++)if(x>=XPL[i])l=i+1;return l;}
function gainXP(k,a){const b=lvl(k);G.xp[k]=(G.xp[k]||0)+a;const n=lvl(k);if(n>b){banner={t:SK[k].n+' Lv '+n,sub:'Skill increased',life:3.2};sfx('levelup');note(SK[k].n+' '+n+': '+SK[k].b[n-1],'#e8c547');}}
// ---------- gear (tiers gated by Mending) ----------
// s = crafting station: 1 any workbench (home), 2 Machinist's Bench, 3 Scrap Forge
const UPG={
  pack:{n:'Backpack',u:'slots',t:[{n:'Satchel',v:8},{n:'Patched Pack',v:12,c:{cloth:6,tape:2},m:1,s:1},{n:'Hide Rucksack',v:16,c:{hide:6,cloth:6,tape:3},m:2,s:2},{n:'Frame Pack',v:20,c:{hide:8,scrap:8,gear:3,tape:4},m:3,s:2},{n:'Military Pack',v:26,c:{hide:10,kevlar:2,cloth:8,gear:6,tape:6},m:4,s:3}]},
  mask:{n:'Mask',u:'rad resist',t:[{n:'None',v:0},{n:'Bandana',v:20,c:{cloth:4},m:1,s:1},{n:'Filter Mask',v:45,c:{plastic:6,filter:2,tape:2},m:2,s:2},{n:'Sealed Respirator',v:70,c:{plastic:8,filter:5,kevlar:1,core:1,chem:3},m:4,s:3}]},
  armor:{n:'Armour',u:'damage resist',t:[{n:'Rags',v:0,rr:0},{n:'Padded Jacket',v:12,rr:5,c:{cloth:8,tape:2},m:1,s:1},{n:'Hide Coat',v:22,rr:8,c:{hide:8,cloth:4,tape:3},m:2,s:2},{n:'Chitin Plate',v:34,rr:12,c:{chitin:10,hide:6,scrap:6},m:3,s:2},{n:'Lead-Lined Warlord Rig',v:45,rr:25,c:{scrap:20,alloy:3,bplate:1,chitin:6,gear:6,tape:6},m:4,s:3}]},
  boots:{n:'Boots',u:'x speed',t:[{n:'Worn Shoes',v:1},{n:'Wrapped Runners',v:1.1,c:{cloth:5,plastic:3},m:1,s:1},{n:'Hide Boots',v:1.2,c:{hide:6,cloth:3,tape:2},m:2,s:2},{n:'Strider Boots',v:1.32,c:{hide:6,chitin:4,gear:3,tape:3},m:3,s:3}]}};
const STATION=['Field','Workbench','Machinist\'s Bench','Scrap Forge'];
const BUILD={
  locker:{n:'Storage Locker',max:6,d:'+8 stash slots. Hoard responsibly.',cost:n=>({scrap:6+n*4,gear:n})},
  crate:{n:'Big Stash Crate',max:4,d:'+12 stash slots.',cost:n=>({wood:6+n*3,scrap:2+n*2,tape:1})},
  planter:{n:'Planter',max:12,d:'Another plot to grow crops in.',cost:n=>({wood:2+n,scrap:Math.floor(n/2)})},
  bed:{n:'Bed',max:1,d:'Sleep through radstorms, heal, and respawn here.',cost:()=>({wood:8,cloth:8})},
  stove:{n:'Cook Stove',max:1,d:'A fire that never goes out. 3 cooking pots.',cost:()=>({scrap:12,gear:2,stone:4})},
  purifier:{n:'Water Purifier',max:1,d:'Turns dirty water clean over time.',cost:()=>({scrap:10,filter:2,plastic:4,gear:2})},
  collector:{n:'Rain Collector',max:1,d:'Gathers water during radstorms.',cost:()=>({plastic:6,scrap:4})},
  trophy:{n:'Relic Shelf',max:1,d:'Display relics. Each one: +4 max HP.',cost:()=>({wood:6,scrap:6,gear:2})}};
// recipes: f=field (anywhere), m=mending level needed
const RECIPES=[
  {o:'nailbat',n:1,c:{wood:2,scrap:3,cloth:1},f:1},{o:'chitinblade',n:1,c:{chitin:3,cloth:1,tape:1},s:1},{o:'waterstill',n:1,c:{plastic:2,stick:2,stone:2},f:1},{o:'cagetrap',n:1,c:{scrap:6,wood:2,stick:2},f:1},{o:'jawtrap',n:1,c:{scrap:7,tape:1},f:1},{o:'scrapmine',n:1,c:{scrap:4,chem:2},f:1},{o:'charcoal',n:2,c:{stick:3},f:1,k:1},{o:'tonic',n:1,c:{glowberry:2,water:1},f:1,k:1},{o:'flatbread',n:1,c:{ironcorn:2,dustroot:1},f:1,k:1},{o:'jam',n:1,c:{glowberry:3},f:1,k:1},{o:'meatpie',n:1,c:{rawmeat:1,ironcorn:1,dustroot:1},f:1,k:1},
  {o:'tinder',n:2,c:{cloth:1},f:1},{o:'stoneknife',n:1,c:{stone:1,stick:1,cloth:1},f:1},{o:'brazier',n:1,c:{scrap:4,stone:2,wood:2},f:1},{o:'raincatcher',n:1,c:{stick:3,cloth:2,scrap:2},f:1},{o:'dryingrack',n:1,c:{stick:6,cloth:1},f:1},{o:'tinalarm',n:1,c:{scrap:3,stick:1},f:1},{o:'porridge',n:1,c:{ironcorn:2,water:1},f:1,k:1},{o:'broth',n:1,c:{rawmeat:1,dustroot:1,water:1},f:1,k:1},{o:'snare',n:1,c:{scrap:2,stick:2},f:1},{o:'spiketrap',n:1,c:{wood:2,scrap:4},f:1},{o:'cookmeat',n:1,c:{rawmeat:1},f:1,k:1},{o:'jerky',n:2,c:{rawmeat:2},f:1,k:1},{o:'water',n:1,c:{dirtywater:1},f:1,k:1},{o:'bakedroot',n:1,c:{dustroot:1},f:1,k:1},{o:'roastcorn',n:1,c:{ironcorn:1},f:1,k:1},{o:'tea',n:1,c:{glowberry:1,water:1},f:1,k:1},{o:'stew',n:2,c:{dustroot:2,rawmeat:1,water:1},f:1,k:1},{o:'wood',n:1,c:{stick:5},f:1},{o:'spear',n:1,c:{stick:3,stone:1,cloth:1},f:1},{o:'poultice',n:1,c:{cloth:1,glowberry:2},f:1},{o:'firepit',n:1,c:{stone:3,stick:2},f:1},{o:'torch',n:1,c:{stick:1,cloth:1},f:1},{o:'club',n:1,c:{wood:2,scrap:3},f:1},{o:'bandage',n:1,c:{cloth:2},f:1},{o:'splint',n:1,c:{stick:2,cloth:1},f:1},{o:'crudeaxe',n:1,c:{stone:3,stick:3,cloth:2},f:1},{o:'crudepick',n:1,c:{stone:4,stick:3,cloth:2},f:1},
  {o:'flint',n:1,c:{stone:1,scrap:2},f:1},{o:'pipe',n:1,c:{scrap:6,tape:2},s:1},{o:'bedroll',n:1,c:{cloth:6,hide:2},f:1},{o:'medkit',n:1,c:{cloth:2,chem:2,tape:1},s:1},{o:'antirad',n:1,c:{chem:2,glowberry:2},s:1},
  {o:'gear',n:1,c:{scrap:6},s:1},{o:'hatchet',n:1,c:{scrap:7,wood:2,tape:2},s:1},{o:'pickaxe',n:1,c:{scrap:9,wood:2,tape:2,gear:1},s:1},{o:'tape',n:1,c:{cloth:2,plastic:1},s:1},
  {o:'axe',n:1,c:{scrap:10,wood:2,tape:3,gear:1},m:2,s:2},{o:'lantern',n:1,c:{scrap:4,plastic:2,chem:1},m:2,s:2},{o:'filter',n:1,c:{plastic:2,cloth:2,chem:1},s:2},{o:'antibiotics',n:1,c:{chem:2,glowberry:1,water:1},m:2,s:2},{o:'cart',n:1,c:{wood:8,scrap:8,gear:3,tape:4},m:2,s:2},
  {o:'machete',n:1,c:{scrap:8,alloy:2,tape:3,hide:1},m:3,s:3},{o:'maul',n:1,c:{scrap:14,alloy:3,core:1,gear:4,tape:4},m:4,s:3},
  {o:'feast',n:1,c:{rawmeat:2,ironcorn:2,spices:1,honey:1},f:1,k:1},{o:'elixir',n:1,c:{glowberry:3,honey:1,chem:1,water:1},f:1,k:1}];
const CATS=[['tools','Tools','#c8a060'],['light','Fire & Light','#ffb84a'],['weapon','Weapons','#d8453a'],['med','Medical Supplies','#e86a5a'],['gear','Survival Gear','#8fb83e'],['cook','Cooking','#e8a050'],['trap','Traps','#a8c06a'],['mat','Materials','#9aa0a6']];
const CAT_OF={cart:'gear',nailbat:'weapon',chitinblade:'weapon',waterstill:'gear',cagetrap:'trap',jawtrap:'trap',scrapmine:'trap',charcoal:'med',tonic:'med',elixir:'med',traumakit:'med',flatbread:'cook',jam:'cook',meatpie:'cook',feast:'cook',mre:'cook',spices:'cook',honey:'cook',stoneknife:'weapon',brazier:'light',raincatcher:'gear',dryingrack:'gear',tinalarm:'trap',porridge:'cook',broth:'cook',snare:'trap',spiketrap:'trap',cookmeat:'cook',jerky:'cook',water:'cook',bakedroot:'cook',roastcorn:'cook',tea:'cook',stew:'cook',wood:'light',spear:'weapon',poultice:'med',firepit:'light',tinder:'light',torch:'light',flint:'light',lantern:'light',club:'weapon',pipe:'weapon',axe:'tools',crudeaxe:'tools',hatchet:'tools',crudepick:'tools',pickaxe:'tools',machete:'weapon',maul:'weapon',bandage:'med',splint:'med',medkit:'med',antirad:'med',antibiotics:'med',bedroll:'gear',filter:'gear',gear:'mat',tape:'mat',alloy:'mat',kevlar:'mat',core:'mat',bplate:'mat'};
function catRows(list,mk){const out=[];for(const[k,n,c]of CATS){const rs=list.filter(r=>(CAT_OF[r.o]||'mat')===k);if(!rs.length)continue;out.push({type:'h',name:n,col:c});for(const r of rs)out.push(mk(r));}return out;}
function stepSel(rs,sel,d){if(!rs.some(r=>r.type!=='h'))return 0;let i=sel;for(let n=0;n<rs.length;n++){i=(i+d+rs.length)%rs.length;if(rs[i].type!=='h')return i;}return sel;}
function firstSel(rs){const i=rs.findIndex(r=>r.type!=='h');return i<0?0:i;}
const COOK=[{o:'cookmeat',n:1,c:{rawmeat:1},h:.75},{o:'water',n:1,c:{dirtywater:1},h:.5},{o:'bakedroot',n:1,c:{dustroot:1},h:.5},{o:'roastcorn',n:1,c:{ironcorn:1},h:.5},{o:'tea',n:1,c:{glowberry:1,water:1},h:.4},{o:'stew',n:2,c:{dustroot:2,rawmeat:1,water:1},h:1},{o:'feast',n:1,c:{rawmeat:2,ironcorn:2,spices:1,honey:1},h:1.2},{o:'elixir',n:1,c:{glowberry:3,honey:1,chem:1,water:1},h:1}];
const SLOTS=[{k:'workbench',i:0,x:-6,y:-4},{k:'stove',i:0,x:-4,y:-4},
  ...[-2,-1,0,1,2,3].map((x,i)=>({k:'locker',i,x,y:-4})),{k:'trophy',i:0,x:4,y:-4,w:2},{k:'bed',i:0,x:6,y:-4,h:2},{k:'purifier',i:0,x:-6,y:-1},
  ...[[-6,1],[-5,1],[5,1],[6,1]].map(([x,y],i)=>({k:'crate',i,x,y})),{k:'collector',i:0,x:9,y:0},
  ...[[-7,6],[-5,6],[-3,6],[3,6],[5,6],[7,6],[-7,9],[-5,9],[-3,9],[3,9],[5,9],[7,9]].map(([x,y],i)=>({k:'planter',i,x,y}))];
const FURN_LABEL={workbench:'Use Workbench',stove:'Cook on Stove',locker:'Open Stash',crate:'Open Stash',bed:'Sleep',purifier:'Purifier',collector:'Rain Collector',trophy:'Relic Shelf',planter:'Planter'};
const furnMap=new Map();for(const s of SLOTS){s.dx=s.x;s.dy=s.y;s.dw=s.w||1;s.dh=s.h||1;s.id=s.k+s.i;s.w=s.dw;s.h=s.dh;s.r=0;}
// moved furniture lives in G.fpos {id:{x,y,r}}; r=1 is turned a quarter (footprint swapped, sprite mirrored)
let furnFor=null;
function applyFurn(){furnFor=G;furnMap.clear();const fp=(G&&G.fpos)||{};for(const s of SLOTS){if(s.carried)continue;const o=fp[s.id];s.r=o?o.r:0;s.x=o?o.x:s.dx;s.y=o?o.y:s.dy;s.w=s.r?s.dh:s.dw;s.h=s.r?s.dw:s.dh;
  if(!(G&&G.F&&s.i<G.F[s.k]))continue;
  for(let a=0;a<s.w;a++)for(let b=0;b<s.h;b++)furnMap.set((s.x+a)+','+(s.y+b),s);}}
function ensureFurn(){if(furnFor!==G){for(const s of SLOTS)s.carried=false;if(typeof P!=='undefined'&&P)P.carry=null;applyFurn();}}
const HOMEB={x0:-14,x1:14,y0:-6,y1:13};
function furnFits(s){for(let a=0;a<s.w;a++)for(let b=0;b<s.h;b++){const x=s.x+a,y=s.y+b;if(x<HOMEB.x0||x>HOMEB.x1||y<HOMEB.y0||y>HOMEB.y1)return false;
    if(SOLIDT[tileW(x,y)])return false;if(Math.abs(x)<=1&&y>=2&&y<=4)return false;const o=objW(x,y);if(o&&!(o.used&&OBJ[o.t].gone))return false;
    const f=furnMap.get(x+','+y);if(f&&f!==s&&f.i<G.F[f.k])return false;
    const ptx=Math.floor(P.x/16),pty=Math.floor((P.y-2)/16);if(x===ptx&&y===pty)return false;}return true;}
const EN={
  rat:{n:'Rad Rat',hp:14,dmg:5,spd:42,agg:95,r:4,min:0},bug:{n:'Scuttler',hp:30,dmg:9,spd:48,agg:110,r:5,min:.8},
  husk:{n:'Husk',hp:55,dmg:14,spd:31,agg:125,r:4,min:1.6},glower:{n:'Glower',hp:95,dmg:20,spd:35,agg:145,r:5,min:2.6},
  hare:{n:'Ash Hare',hp:10,dmg:0,spd:72,agg:0,r:3,min:0,prey:1},
  stag:{n:'Dustbuck',hp:36,dmg:0,spd:84,agg:0,r:5,min:.3,prey:1},
  mongrel:{n:'Feral Mongrel',hp:34,dmg:10,spd:56,agg:125,r:4.5,min:.5,fearFire:1,noiseMul:1.65},
  lurker:{n:'Ash Lurker',hp:46,dmg:13,spd:52,agg:95,r:5,min:.9,ambush:1},
  spitter:{n:'Bile Spitter',hp:38,dmg:10,spd:38,agg:140,r:5,min:1.0,ranged:1},
  drone:{n:'Security Drone',hp:62,dmg:13,spd:46,agg:135,r:5,min:1.2,mech:1},
  stalker:{n:'Night Stalker',hp:64,dmg:17,spd:58,agg:165,r:4.5,min:1.1,nightOnly:1,fearLight:1},
  crawler:{n:'Ironback Crawler',hp:92,dmg:18,spd:30,agg:115,r:6,min:1.4,armored:1},
  bloater:{n:'Spore Bloater',hp:78,dmg:16,spd:26,agg:120,r:5.5,min:1.5,explode:1}
};
const CARC={
  rat:{n:'Rad Rat',t:2.5,act:'Harvest'},bug:{n:'Scuttler',t:3,act:'Harvest'},husk:{n:'Husk',t:2.5,act:'Search'},glower:{n:'Glower',t:3,act:'Search'},
  hare:{n:'Ash Hare',t:1.6,act:'Harvest'},stag:{n:'Dustbuck',t:3.4,act:'Harvest'},mongrel:{n:'Feral Mongrel',t:2.6,act:'Harvest'},
  lurker:{n:'Ash Lurker',t:2.8,act:'Harvest'},spitter:{n:'Bile Spitter',t:2.8,act:'Harvest'},drone:{n:'Security Drone',t:3.0,act:'Salvage'},
  stalker:{n:'Night Stalker',t:2.8,act:'Harvest'},crawler:{n:'Ironback Crawler',t:3.5,act:'Harvest'},bloater:{n:'Spore Bloater',t:2.6,act:'Search'}
};

// ================= DIFFICULTY =================
const DIFFS={
  pilgrim:{n:'Drifter',c:'#8fb83e',d:'Gentler loot. Few creatures, and rats and scuttlers ignore you unless attacked. Slow hunger, rare and gentle radstorms. Explore at your own pace.',empty:.2,nc:170,town:.75,poi:.45,ransack:.5,lmRansack:.15,lmF:1.3,prem:1.5,rolls:.4,qty:1.15,forage:.85,relic:1.5,cap:.4,dmg:.5,agg:.6,passive:1,drain:.6,rad:.6,storm:.4,kit:[['match',8],['tinder',2],['stick',2],['beans',2],['water',2],['dustseed',3],['bandage',1],['torch',1]],stash:[['wood',2],['scrap',4],['cloth',3],['stone',1]]},
  voyageur:{n:'Scavenger',c:'#e8c547',d:'A balanced survival experience. Scarce loot, moderate creatures, normal hunger and thirst.',empty:.32,nc:220,town:.62,poi:.33,ransack:.65,lmRansack:.3,lmF:1,prem:1,rolls:0,qty:1,forage:.7,relic:1.2,cap:.8,dmg:.85,agg:.9,passive:0,drain:.85,rad:.85,storm:.65,kit:[['match',5],['tinder',1],['stick',1],['beans',1],['dirtywater',1],['dustseed',2]],stash:[['scrap',2],['cloth',2]]},
  stalker:{n:'Hardened',c:'#e07b28',d:'The wastes fight back. Aggressive creatures hit harder, loot is lean, radstorms most nights.',empty:.42,nc:250,town:.55,poi:.28,ransack:.72,lmRansack:.4,lmF:.8,prem:.7,rolls:0,qty:.85,forage:.55,relic:1,cap:1.15,dmg:1.15,agg:1.2,passive:0,drain:1,rad:1,storm:.78,kit:[['match',3],['tinder',1],['beans',1],['dustseed',1]],stash:[['scrap',1],['cloth',1]]},
  interloper:{n:'Deadlands',c:'#d8453a',d:'Brutal. Half of all containers empty, scarce matches, relentless creatures, fast hunger, near-nightly radstorms. You will die.',empty:.52,nc:280,town:.5,poi:.22,ransack:.8,lmRansack:.5,lmF:.6,prem:.45,rolls:0,qty:.72,forage:.42,relic:.8,cap:1.3,dmg:1.3,agg:1.35,passive:0,drain:1.2,rad:1.2,storm:.9,kit:[['match',2],['tinder',1],['dustseed',1]],stash:[]}};
const DIFF_KEYS=Object.keys(DIFFS);
const DF=()=>DIFFS[(G&&G.diff)||'interloper'];

// ================= STATE =================
let G=null,P=null,USED=new Set(),CONT=new Map(),EXP=new Set(),EXPC=new Map();
let enemies=[],parts=[],floats=[],notes=[],banner=null,shake=0,hurtFlash=0,flashT=0,stormTimer=8,sleepFade=0,spawnT=0,expT=0,saveT=0,lastBiome=-1,lastTown=null;
let state='title';
function blankArr(n){return new Array(n).fill(null);}
function newPlayer(x,y){return{x,y,hp:100,food:80,water:80,rad:0,sta:100,fat:90,dir:0,fx:0,fy:1,anim:0,atk:0,atkCd:0,inv:0,busy:null,step:0,poison:0,leg:0,arm:0,infect:0,wet:0,crouch:0,noise:0};}
function newGame(diff){lastTown=null;lastBiome=-1;diff=diff||'voyageur';setSlot(null);const seed=(Math.random()*1e9)|0;SEED=seed;resetWorldCaches();USED=new Set();CONT=new Map();EXP=new Set();EXPC=new Map();enemies=[];parts=[];floats=[];notes=[];ROOFA.clear();
  G={seed,time:0.3,day:1,wt:0,inv:blankArr(8),stash:blankArr(8),upg:{pack:0,mask:0,armor:0,boots:0,cloak:0,head:0,gloves:0,belt:0},F:{workbench:1,stove:0,locker:1,crate:0,planter:2,bed:0,purifier:0,collector:0,trophy:0},
    diff,armorC:100,armorMod:null,headlampOn:1,traps:[],benches:{},regrow:{},planters:blankArr(12),pur:{q:0,t:0,done:0},col:0,relics:{},seen:{},found:{},lost:null,ground:[],doors:{},fires:[],carc:[],stovePots:[null,null,null],xp:{},stats:{kills:0,looted:0,crafted:0,planted:0,harvested:0,fires:0,cooked:0},warned:-1};
  G.tut={on:SETTINGS.tut===false?0:1,step:0,day0:1};NC=DF().nc||230;P=newPlayer(0,-8);
  const D=DIFFS[diff];for(const[id,n]of D.kit)addTo(G.inv,8,id,n);for(const[id,n]of D.stash)addTo(G.stash,8,id,n);
  state='play';menus.length=0;save();openMenu(new TutAskMenu());openMenu(new IntroMenu());}
function loadGame(d){lastTown=null;lastBiome=-1;SEED=d.seed;resetWorldCaches();USED=new Set(d.used||[]);CONT=new Map(d.cont||[]);EXP=new Set(d.exp||[]);EXPC=new Map();enemies=[];parts=[];floats=[];notes=[];ROOFA.clear();
  G=Object.assign({traps:[],fires:[],carc:[],stovePots:[null,null,null],xp:{},ground:[],doors:{},relics:{},seen:{},found:{},benches:{},armorC:100,armorMod:null,headlampOn:1},d.G);if(typeof ensureGearState==='function')ensureGearState();G.carc=G.carc.filter(c=>CARC[c.t]);
  NC=DF().nc||230;P=Object.assign(newPlayer(0,-8),d.P);P.busy=null;normInv();for(const k of EXP){EXPC.set(k,cellColor(k));const[a,b]=k.split(',').map(Number);paintCell(a,b,Math.abs(a*4*16-P.x)<1200&&Math.abs(b*4*16-P.y)<1200);}state='play';menus.length=0;note('Welcome back. Day '+G.day+'.','#e8c547');}
let SAVE_KEY=null;// the slot in play (see 4b_slots.js)
function save(){if(!G)return false;if(!SAVE_KEY)newSlot(G.diff);try{const g=Object.assign({},G);localStorage.setItem(SAVE_KEY,JSON.stringify({ver:SAVE_VER,seed:SEED,G:g,P:{x:P.x,y:P.y,hp:P.hp,food:P.food,water:P.water,rad:P.rad,poison:P.poison,fat:P.fat,leg:P.leg,arm:P.arm,infect:P.infect,wet:P.wet||0},used:[...USED],cont:[...CONT],exp:[...EXP]}));touchSlot();return true;}catch(e){return false;}}
// Save format version. Bump SAVE_VER when the save layout changes and add a step to SAVE_MIGRATE
// that upgrades the previous version in place, so players never lose a run to an update.
const SAVE_VER=1;
const SAVE_MIGRATE={/* 1:d=>{...upgrade a v1 save to v2...} */};
function migrateSave(d){let v=d.ver||0;while(v<SAVE_VER){if(SAVE_MIGRATE[v])SAVE_MIGRATE[v](d);v++;}d.ver=SAVE_VER;return d;}
function loadSave(id){try{const k=id?slotKey(id):(SAVE_KEY||(mostRecentSlot()&&slotKey(mostRecentSlot().id)));if(!k)return null;const s=localStorage.getItem(k);return s?migrateSave(JSON.parse(s)):null;}catch(e){return null;}}

// ================= INVENTORY =================
const packSize=()=>UPG.pack.t[(typeof wornTier==='function'?wornTier('pack'):((G&&G.upg&&G.upg.pack)||0))].v+(typeof gearStats==='function'&&G&&G.inv?gearStats().extraSlots:0), stashSize=()=>G.F.locker*8+G.F.crate*12+(G.bcap||0);
function normInv(){while(G.inv.length<packSize())G.inv.push(null);while(G.stash.length<stashSize())G.stash.push(null);}
function newTool(id,extra){const it=ITEMS[id];const s={id,n:1,c:100};if(it.burn)s.b=it.burn;return Object.assign(s,extra||{});}
function addTo(arr,cap,id,n,extra){const S=ITEMS[id].s;
  if(S===1){for(let i=0;i<cap&&n>0;i++)if(!arr[i]){arr[i]=newTool(id,extra);n--;}return n;}
  for(let i=0;i<cap;i++){const s=arr[i];if(s&&s.id===id&&s.n<S){const k=Math.min(n,S-s.n);s.n+=k;n-=k;if(!n)return 0;}}
  for(let i=0;i<cap;i++){if(!arr[i]){const k=Math.min(n,S);arr[i]={id,n:k};n-=k;if(!n)return 0;}}return n;}
function addSlot(arr,cap,s){if(ITEMS[s.id].relic)G.seen[s.id]=1;if(ITEMS[s.id].s===1){for(let i=0;i<cap;i++)if(!arr[i]){arr[i]=Object.assign({},s,{eq:0,lit:0});return 0;}return 1;}return addTo(arr,cap,s.id,s.n);}
function giveItem(id,n){if(ITEMS[id].relic)G.seen[id]=1;return addTo(G.inv,packSize(),id,n);}
function bestTool(kind){let b=null;for(const s of G.inv)if(s&&ITEMS[s.id][kind]&&(s.c===undefined||s.c>0)&&(!b||ITEMS[s.id][kind]>ITEMS[b.id][kind]))b=s;return b;}
function countIn(arr,id){let c=0;for(const s of arr)if(s&&s.id===id)c+=s.n;return c;}
const have=id=>countIn(G.inv,id)+countIn(G.stash,id);
function takeFrom(arr,id,n){for(let i=arr.length-1;i>=0&&n>0;i--){const s=arr[i];if(s&&s.id===id&&!s.eq&&!s.lit){const k=Math.min(n,s.n);s.n-=k;n-=k;if(!s.n)arr[i]=null;}}
  for(let i=arr.length-1;i>=0&&n>0;i--){const s=arr[i];if(s&&s.id===id){const k=Math.min(n,s.n);s.n-=k;n-=k;if(!s.n)arr[i]=null;}}return n;}
function take(id,n){n=takeFrom(G.inv,id,n);if(n)takeFrom(G.stash,id,n);}
const atHome=()=>{const[tx,ty]=playerTile();return Math.abs(tx)<14&&Math.abs(ty)<14;};
const haveHere=id=>countIn(G.inv,id)+(atHome()?countIn(G.stash,id):0);
const canAfford=(c,here)=>Object.entries(c).every(([k,v])=>(here?haveHere(k):have(k))>=v);
function pay(c,here){for(const[k,v]of Object.entries(c)){if(here){const l=takeFrom(G.inv,k,v);if(l&&atHome())takeFrom(G.stash,k,l);}else take(k,v);}}
function packUsed(){return G.inv.slice(0,packSize()).filter(Boolean).length;}
function dropBag(x,y,items,lost,manual){items=items.filter(Boolean).map(s=>Object.assign({},s,{eq:0,lit:0}));if(!items.length)return;G.ground.push({x,y,items,lost:!!lost,manual:!!manual});}
function takeBag(b){let got=false;for(let j=0;j<b.items.length;j++){const s=b.items[j];if(!s)continue;const n0=s.n,l=addSlot(G.inv,packSize(),s);if(l<n0){got=true;const rc=itemRarity(s.id);floatText(P.x,P.y-22-j*6,'+'+(n0-l)+' '+ITEMS[s.id].n,rc.k==='common'?'#e8c547':rc.col);}if(!l)b.items[j]=null;else s.n=l;}
  b.items=b.items.filter(Boolean);if(got)sfx('pick');else{sfx('deny');note('Your pack is full.','#d8453a');}if(!b.items.length){const i=G.ground.indexOf(b);if(i>=0)G.ground.splice(i,1);}}
const equipped=()=>G.inv.find(s=>s&&s.eq&&ITEMS[s.id].wpn);
const litLight=()=>G.inv.find(s=>s&&s.lit);

// ================= DERIVED =================
const relicCount=()=>Object.keys(G.relics).length;
const maxHP=()=>100+(G.F.trophy?relicCount()*4:0);
const armorDR=()=>typeof gearStats==='function'?gearStats().dr:UPG.armor.t[G.upg.armor].v*(.4+.6*(G.armorC===undefined?100:G.armorC)/100);
const radRes=()=>typeof gearStats==='function'?gearStats().rr:Math.min(90,UPG.mask.t[G.upg.mask].v+(UPG.armor.t[G.upg.armor].rr||0)*(.4+.6*(G.armorC===undefined?100:G.armorC)/100));
const hpCap=()=>Math.max(5,maxHP()*(1-P.rad/100*0.75));
const hour=()=>G.time*24;
const isNight=()=>{const h=hour();return h>=20||h<5.5;};
const stormNight=d=>hash(d,7,SEED+500)<DF().storm;
function stormNow(){const h=hour();if(h>=20)return stormNight(G.day);if(h<5.5)return stormNight(G.day-1);return false;}
function darkness(){const h=hour();if(h>=6.5&&h<=18.5)return 0;if(h>=21||h<4.5)return .9;if(h>18.5)return(h-18.5)/2.5*.9;return(6.5-h)/2*.9;}
function clockStr(){const h=hour(),hh=Math.floor(h),mm=Math.floor((h-hh)*60/10)*10;return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');}
function durStr(sec){const m=Math.max(0,Math.round(sec/HOUR*60));if(m<1)return'<1m';return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m';}
const playerTile=()=>[Math.floor(P.x/16),Math.floor((P.y-2)/16)];
function solidAt(tx,ty){if(SOLIDT[tileW(tx,ty)])return true;const o=objW(tx,ty);if(isDoor(o))return !doorOpen(o);if(o&&OBJ[o.t].solid&&!(o.used&&OBJ[o.t].gone))return true;const f=furnMap.get(tx+','+ty);if(f&&f.i<G.F[f.k])return true;return false;}
function blocked(x,y,r){for(const[px,py]of[[x-r,y-3],[x+r-1,y-3],[x-r,y],[x+r-1,y]])if(solidAt(Math.floor(px/16),Math.floor(py/16)))return true;return false;}
function moveEnt(e,dx,dy,r){let mx=false;if(dx){if(!blocked(e.x+dx,e.y,r)){e.x+=dx;mx=true;}}if(dy){if(!blocked(e.x,e.y+dy,r)){e.y+=dy;mx=true;}}return mx;}
function danger(x,y){const tx=Math.floor(x/16),ty=Math.floor(y/16),d=Math.hypot(tx,ty),b=biomeAt(tx,ty);return d/95+({4:1.5,6:1.1,3:.6,7:.4,8:.3}[b]||0)+(isNight()?.7:0);}
function locationName(){const[tx,ty]=playerTile();if(inShelter(tx,ty))return'Shelter';const p=poiAt(tx,ty);if(p)return p.name;const tw=townAt(tx,ty);if(tw)return tw.name;return BIOME_NAMES[biomeAt(tx,ty)];}
const cookMult=()=>1-.12*(lvl('cook')-1);
function cropNeed(pl){return CROPS[pl.c].t*DAY_LEN*(1-.1*(lvl('garden')-1));}
const cropProg=pl=>(G.wt-pl.t)/cropNeed(pl);

// ================= FX =================
function note(t,col){notes.push({t,col:col||'#e9dfc4',life:5});if(notes.length>6)notes.shift();}
function floatText(x,y,t,col){if(/^\+0(\s|$)/.test(String(t)))return;const near=floats.filter(f=>Math.abs(f.x0-x)<40&&Math.abs(f.y0-y)<40&&f.life>.5).length;floats.push({x,y,x0:x,y0:y,slot:near,t,col:col||'#e9dfc4',life:1.4});}
function burst(x,y,col,n,sp=60){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=rand(.3,1)*sp*.5;parts.push({x,y,z:8,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rand(15,55),life:rand(.3,.7),col,g:140});}}

// ================= ITEM USE =================
function useItem(slot,arr,idx){const it=ITEMS[slot.id];if((it.food||it.water)&&G.stats)G.stats.ate=(G.stats.ate||0)+1;
  if(it.place){PLACE.on=1;PLACE.id=slot.id;menus.length=0;note('E sets the '+it.n+' down, Esc puts it away.','#e8c547');return true;}
  if(it.book)return readBook(slot,arr,idx);
  if(it.bedroll){openMenu(new SleepMenu(false));return true;}
  if(it.splint){if(!P.leg&&!P.arm){note('No crippled limbs.','#8a7a64');return false;}if(P.leg)P.leg=0;else P.arm=0;note('Splinted. Limb fixed.','#8fb83e');slot.n--;if(!slot.n)arr[idx]=null;sfx('craft');return true;}
  if(it.cureInf&&!(it.food||it.water||it.hp||it.rad||it.cure)){if(!P.infect){note('You are not infected.','#8a7a64');return false;}P.infect=0;note('Infection cured.','#8fb83e');slot.n--;if(!slot.n)arr[idx]=null;sfx('eat');return true;}
  if(it.cureInf&&P.infect){P.infect=0;note('Infection cured.','#8fb83e');}
  if(it.limbs&&(P.leg||P.arm)){P.leg=0;P.arm=0;note('Limbs patched up.','#8fb83e');}
  if(!(it.food||it.water||it.hp||it.rad||it.cure))return false;
  let mul=1;if(it.cooked){const l=lvl('cook');mul=l>=5?1.25:l>=3?1.1:1;}
  if(it.food)P.food=clamp(P.food+(it.food>0?it.food*mul:it.food),0,100);if(it.water)P.water=clamp(P.water+it.water,0,100);if(it.rad)P.rad=clamp(P.rad+it.rad,0,100);
  if(it.hp){const hm=(!it.food&&typeof gearStats==='function')?gearStats().healMul:1;P.hp=Math.min(hpCap(),P.hp+it.hp*hm);}
  if(it.cure&&P.poison>0){P.poison=0;note('Food poisoning cured.','#8fb83e');}
  if(it.poison){let ch=it.poison;if(slot.id==='rawmeat')ch=Math.max(.15,ch-(lvl('cook')-1)*.08);if(Math.random()<ch){P.poison=4*HOUR;note('Food poisoning! Drink Herbal Tea to cure it.','#d8453a');sfx('hurt');}}
  slot.n--;if(!slot.n)arr[idx]=null;sfx(it.water&&!it.food?'drink':'eat');floatText(P.x,P.y-22,it.n,'#e9dfc4');return true;}
function readBook(slot,arr,idx){const[tx,ty]=playerTile();const lit=darkness()<.5||litLight()||(typeof headlampLit==='function'&&headlampLit())||inShelter(tx,ty)||nearFire(50);
  if(!lit){note('Too dark to read. Light a torch or fire.','#d8453a');sfx('deny');return false;}
  if(enemies.some(e=>e.aggro)){note('Not safe to read right now.','#d8453a');sfx('deny');return false;}
  const k=ITEMS[slot.id].book;slot.n--;if(!slot.n)arr[idx]=null;passTime(HOUR);sleepFade=.8;note('You read for an hour.','#e9dfc4');gainXP(k,12);return true;}
function passTime(sec,met){met=met===undefined?1:met;G.wt+=sec;G.time+=sec/DAY_LEN;if(G.time>=1){G.time-=1;G.day++;}const DD=DF();P.food=Math.max(0,P.food-sec*100/800*DD.drain*met);P.water=Math.max(0,P.water-sec*100/600*DD.drain*met);for(const c of G.carc)c.life-=sec;advancePurifier(sec);for(const f of G.fires)tickFire(f,sec);tickPots(G.stovePots,sec,true);}
function quickUse(kind){const inv=G.inv;let best=-1,score=-1;
  for(let i=0;i<inv.length;i++){const s=inv[i];if(!s)continue;const it=ITEMS[s.id];let sc=-1;
    if(kind==='heal'&&it.hp&&!it.food){sc=Math.min(it.hp,hpCap()-P.hp)+(it.hp<=hpCap()-P.hp?100:0);}
    if(kind==='eat'&&(it.food||it.water)&&!it.rad){sc=(100-P.food)*(it.food||0)+(100-P.water)*(it.water||0);}
    if(sc>score){score=sc;best=i;}}
  if(best<0){note(kind==='heal'?'No healing items in your pack.':'No safe food or water in your pack.','#d8453a');sfx('deny');return;}
  useItem(inv[best],inv,best);}
function toggleEquip(s){if(ITEMS[s.id].wpn){const was=s.eq;for(const o of G.inv)if(o&&ITEMS[o.id].wpn)o.eq=0;s.eq=was?0:1;sfx('ui');note(s.eq?'Equipped '+ITEMS[s.id].n+'.':'Unequipped.','#e9dfc4');return true;}
  if(ITEMS[s.id].eqSlot&&typeof toggleGearEquip==='function')return toggleGearEquip(s);
  if(ITEMS[s.id].light){lightToggle(s);return true;}return false;}
// ---- v10.95/v10.96 HOTBAR (6 slots, equippable/usable backpack items, KB 1-6 + mouse + controller D-pad L/R & A) ----
const HB_N=6,hbFlash=[0,0,0,0,0,0];let hbPopT=0;
function isHotbarItem(id){const it=ITEMS[id];if(!it||it.relic||it.seed||it.book||it.starter)return false;
  return !!(it.wpn||it.light||it.hp||it.food||it.water||it.splint||it.cureInf||it.cure||(it.rad&&it.rad<0)||it.bedroll||it.place);}
function hbPriority(id){const it=ITEMS[id];if(!it)return 9;if(it.wpn)return 1;if(it.light)return 2;if(it.hp||it.splint||it.cureInf||it.cure||(it.rad&&it.rad<0))return 3;if(it.food||it.water)return 4;return 5;}
function hbFind(id){if(!id||!G||!G.inv)return null;const it=ITEMS[id];let best=null,bi=-1;
  for(let i=0;i<G.inv.length;i++){const s=G.inv[i];if(!s||s.id!==id)continue;
    if(it&&(it.wpn&&s.eq||it.light&&s.lit))return{s,i};
    if(!best||(s.c!==undefined&&best.c!==undefined&&s.c>best.c)){best=s;bi=i;}}
  return best?{s:best,i:bi}:null;}
function syncHotbar(){if(!G||!G.inv)return;if(!Array.isArray(G.hotbar)||G.hotbar.length!==HB_N)G.hotbar=Array(HB_N).fill(null);
  if(G.hbSel===undefined)G.hbSel=0;
  const seen=new Set();
  for(let i=0;i<HB_N;i++){const id=G.hotbar[i];if(!id||!isHotbarItem(id)||!hbFind(id)||seen.has(id))G.hotbar[i]=null;else seen.add(id);}
  // auto-fill empty slots with eligible items from backpack (weapons -> lights -> meds -> food/water -> gear)
  const cand=[];for(const s of G.inv)if(s&&isHotbarItem(s.id)&&!seen.has(s.id)){seen.add(s.id);cand.push(s.id);}
  cand.sort((a,b)=>{const ea=G.inv.some(s=>s&&s.id===a&&s.eq)?0:1,eb=G.inv.some(s=>s&&s.id===b&&s.eq)?0:1;return (ea-eb)||(hbPriority(a)-hbPriority(b));});
  for(const id of cand){const e=G.hotbar.indexOf(null);if(e<0)break;G.hotbar[e]=id;}}
function pinHotbar(slot,idx){if(idx<0||idx>=HB_N)return;syncHotbar();
  if(!slot){G.hotbar[idx]=null;sfx('ui');note('Cleared hotbar slot '+(idx+1)+'.','#8a7a64');return;}
  if(!isHotbarItem(slot.id)){sfx('deny');note(ITEMS[slot.id].n+' cannot go on the hotbar.','#d8453a');return;}
  const cur=G.hotbar.indexOf(slot.id);if(cur===idx){G.hotbar[idx]=null;sfx('ui');note('Removed '+ITEMS[slot.id].n+' from slot '+(idx+1)+'.','#8a7a64');return;}
  if(cur>=0)G.hotbar[cur]=G.hotbar[idx];
  G.hotbar[idx]=slot.id;G.hbSel=idx;hbFlash[idx]=.24;sfx('ui');note(ITEMS[slot.id].n+' -> slot '+(idx+1)+'.','#e8c547');}
function stepHotbar(dir){if(!G)return;syncHotbar();
  G.hbSel=((G.hbSel|0)+dir+HB_N)%HB_N;hbPopT=2.6;hbFlash[G.hbSel]=.18;sfx('ui');
  // auto-equip weapons immediately on controller D-pad cycle so combat swaps are instant
  const id=G.hotbar[G.hbSel],f=id?hbFind(id):null;
  if(f&&ITEMS[id].wpn&&!f.s.eq)toggleEquip(f.s);}
function useHotbar(idx){if(!G||idx<0||idx>=HB_N)return;syncHotbar();G.hbSel=idx;hbPopT=2.0;const id=G.hotbar[idx];if(!id){sfx('deny');return;}
  const f=hbFind(id);if(!f){syncHotbar();sfx('deny');return;}
  hbFlash[idx]=.24;
  if(!toggleEquip(f.s))useItem(f.s,G.inv,f.i);
  syncHotbar();}
function lightToggle(s){if(s.lit){s.lit=0;note(ITEMS[s.id].n+' put out.','#e9dfc4');return;}
  for(const o of G.inv)if(o&&o.lit)o.lit=0;
  if(s.b<=0){if(ITEMS[s.id].fuel&&countIn(G.inv,'chem')>0){takeFrom(G.inv,'chem',1);s.b=ITEMS[s.id].burn;note('Refuelled the lantern.','#ffb84a');}else{note(ITEMS[s.id].fuel?'Lantern empty. Needs Chemicals.':'This torch is spent.','#d8453a');sfx('deny');return;}}
  if(nearFire(40)){s.lit=1;note('Lit from the fire.','#ffb84a');sfx('craft');return;}
  if(countIn(G.inv,'match')>0){takeFrom(G.inv,'match',1);s.lit=1;sfx('craft');note('Struck a match. '+ITEMS[s.id].n+' lit.','#ffb84a');return;}
  const fl=G.inv.find(o=>o&&o.id==='flint');if(fl){fl.c-=2;if(fl.c<=0){G.inv[G.inv.indexOf(fl)]=null;note('Flint & Steel wore out.','#d8453a');}if(Math.random()<.85){s.lit=1;sfx('craft');note(ITEMS[s.id].n+' lit.','#ffb84a');}else{sfx('deny');note('The sparks did not catch. Try again.','#d8453a');}return;}
  const ln=G.inv.find(o=>o&&o.id==='lens');if(ln&&lensWorks()){s.lit=1;ln.c-=1;sfx('craft');note(ITEMS[s.id].n+' lit with the lens.','#ffb84a');return;}
  note('You need matches, flint & steel, or a nearby fire.','#d8453a');sfx('deny');}
function lensWorks(){const h=hour();return h>=7&&h<17.5&&!stormNow();}
function lightKey(){const l=litLight();if(l){lightToggle(l);return;}const c=G.inv.find(s=>s&&s.id==='lantern'&&(s.b>0||countIn(G.inv,'chem')>0))||G.inv.find(s=>s&&s.id==='torch'&&s.b>0);if(typeof hasHeadlamp==='function'&&hasHeadlamp()&&!c){G.headlampOn=G.headlampOn?0:1;sfx('ui');note(G.headlampOn?'Hardhat headlamp switched on.':'Hardhat headlamp switched off.','#ffb84a');return;}if(!c){note('No torch or lantern. Craft a torch: sticks + cloth.','#d8453a');sfx('deny');return;}lightToggle(c);}

// ================= FIRES =================
function nearFire(r){if(G.F.stove&&Math.hypot(P.x-(-4*16+8),P.y-(-4*16+12))<r)return true;return G.fires.some(f=>f.burn>0&&Math.hypot(f.x-P.x,f.y-P.y)<r);}
function fireChance(starter,accel){const base={match:55,flint:45,lens:70}[starter];const fb=typeof gearStats==='function'?gearStats().fireBonus:0;let c=base+(lvl('fire')-1)*10+(accel?25:0)+fb;const[tx,ty]=playerTile();if(stormNow()&&!indoorsAt(tx,ty))c-=20;else if(wxRaining()&&!indoorsAt(tx,ty))c-=12;if((P.wet||0)>30)c-=15;return clamp(c,5,100);}
function fireTime(starter){return{match:1.6,flint:3,lens:5}[starter]*(1-.12*(lvl('fire')-1));}
function indoorsAt(tx,ty){const t=tileW(tx,ty);return inShelter(tx,ty)||t===T.WOOD||t===T.TILE;}
function startFireAttempt(starter,accel,pit){if(haveHere('tinder')<1||(haveHere('stick')<1&&haveHere('wood')<1)){note('Need 1 Tinder and 1 Sticks or Firewood.','#d8453a');sfx('deny');return;}
  if(starter==='lens'&&!lensWorks()){note('The lens needs strong daylight.','#d8453a');sfx('deny');return;}
  P.busy={kind:'fire',t:0,need:fireTime(starter),starter,accel,pit};}
function finishFire(b){const st=b.starter;
  if(st==='match')takeFrom(G.inv,'match',1);else{const t=G.inv.find(o=>o&&o.id===st);if(t){t.c-=st==='flint'?3:1;if(t.c<=0){G.inv[G.inv.indexOf(t)]=null;note(ITEMS[st].n+' wore out.','#d8453a');}}}
  if(b.accel&&lvl('fire')<5)take('chem',1);
  const ok=Math.random()*100<fireChance(st,b.accel);
  if(!ok){if(lvl('fire')<3)take('tinder',1);gainXP('fire',.5);note('The fire failed to catch.','#d8453a');sfx('deny');return;}
  take('tinder',1);let burn;if(haveHere('stick')>0){take('stick',1);burn=HOUR*.5;}else{take('wood',1);burn=HOUR*1.5;}
  if(lvl('fire')>=4)burn*=1.25;
  if(b.pit){b.pit.burn=burn*(b.pit.k==='brazier'?1.8:1);b.pit.embers=0;b.pit.life=DAY_LEN;G.stats.fires++;gainXP('fire',1);sfx('fire');burst(b.pit.x,b.pit.y-6,'#ffb84a',12,40);note('The fire catches! Add fuel to keep it going.','#ffb84a');return;}
  let x=P.x+P.fx*14,y=P.y+P.fy*14;const tx=Math.floor(x/16),ty=Math.floor((y-2)/16);if(solidAt(tx,ty)){x=P.x;y=P.y+2;}
  G.fires.push({x:Math.floor(x/16)*16+8,y:Math.floor((y-2)/16)*16+12,burn,pots:[null,null],life:DAY_LEN});G.stats.fires++;gainXP('fire',1);sfx('fire');burst(x,y-6,'#ffb84a',12,40);note('The fire catches! Add fuel to keep it going.','#ffb84a');}
function tickPots(pots,dt,on){if(!on)return;for(const p of pots)if(p&&p.t<p.need)p.t=Math.min(p.need,p.t+dt);}
function tickFire(f,dt){if(f.burn>0){tickPots(f.pots,Math.min(dt,f.burn),true);f.burn-=dt;if(f.burn<=0){f.burn=0;f.embers=HOUR;}}else if(f.embers>0)f.embers-=dt;else f.life-=dt;}
function potStart(pots,r){const i=pots.indexOf(null);if(i<0){note('All pots are full.','#d8453a');sfx('deny');return false;}if(!canAfford(r.c,true)){sfx('deny');return false;}pay(r.c,true);pots[i]={o:r.o,n:r.n,t:0,need:r.h*HOUR*cookMult()};sfx('eat');return true;}
function potTake(pots,i){const p=pots[i];if(!p||p.t<p.need)return;let l=giveItem(p.o,p.n);if(l&&atHome())l=addTo(G.stash,stashSize(),p.o,l);if(l){p.n=l;note('Pack full!','#d8453a');return;}pots[i]=null;G.stats.cooked++;gainXP('cook',1);sfx('pick');floatText(P.x,P.y-24,'+'+p.n+' '+ITEMS[p.o].n,'#ffb84a');}
function addFuel(f,id){if(f.burn<=0&&!(f.embers>0)){note('The fire is dead. Start a new one.','#d8453a');sfx('deny');return false;}if(!takeFrom(G.inv,id,1)){const was=f.burn<=0;f.burn=Math.min(12*HOUR,Math.max(0,f.burn)+(id==='wood'?HOUR*1.5:HOUR*.25)*(lvl('fire')>=4?1.25:1));f.embers=0;if(was)note('The embers catch again.','#ffb84a');sfx('chop');burst(f.x,f.y-6,'#ffb84a',6,30);return true;}sfx('deny');return false;}

// ================= ACTIONS =================
function forage(o){const gs=typeof gearStats==='function'?gearStats():{forageBonus:0,wearMul:1};const FM=(DF().forage||1)*(1+(gs.forageBonus||0));const add=(id,n)=>{n=Math.floor(n*FM+Math.random()*.999);if(n<=0)return;const l=giveItem(id,n);const rc=itemRarity(id);floatText(o.x*16+8,o.y*16-4,'+'+(n-l)+' '+ITEMS[id].n,rc.k==='common'?'#e8c547':rc.col);if(l){dropBag(o.x*16+8,o.y*16+18,[{id,n:l}]);floatText(o.x*16+8,o.y*16-4,l+' '+ITEMS[id].n+' on ground (pack full)','#c8b48a');}};
  const tier=lootTier(o.x,o.y,false),bonus=lvl('scav')>=2?1:0;
  const tool=o._tool;if(tool&&tool.c!==undefined){tool.c-=ITEMS[tool.id].wear*4*(1-(lvl('mend')>=5?.4:lvl('mend')>=4?.3:0))*(gs.wearMul||1);if(tool.c<=0){const i=G.inv.indexOf(tool);if(i>=0)G.inv[i]=null;note('Your '+ITEMS[tool.id].n+' broke!','#d8453a');sfx('deny');}}o._tool=null;
  if(o.t==='deadtree'){if(!tool)return;if(tool){const q=ITEMS[tool.id].axe;add('wood',1+Math.round(q*2));add('stick',irand(0,2));if(Math.random()<.3)add('tinder',1);burst(o.x*16+8,o.y*16+2,'#8a6236',14,70);}else{add('stick',irand(2,4)+bonus);add('wood',irand(0,1));add('tinder',Math.random()<.4?1:0);}sfx('chop');}
  if(o.t==='sticks'){add('stick',irand(1,2)+(bonus&&Math.random()<.5?1:0));if(Math.random()<.2)add('tinder',1);sfx('pick');}
  if(o.t==='bush'){add('tinder',(Math.random()<.75?1:0)+(bonus&&Math.random()<.5?1:0));if(Math.random()<.5)add('stick',1);if(Math.random()<.12)add('cloth',1);if(Math.random()<.1)add('dustseed',1);{const bb=biomeAt(o.x,o.y);if((bb===4||bb===6)&&Math.random()<.5)add('glowberry',irand(1,2));}}
  if(o.t==='rubble'){add('scrap',irand(0,1)+(bonus&&Math.random()<.5?1:0));add('stone',irand(0,1));if(Math.random()<.15)add('wood',1);if(Math.random()<.08)add('cloth',1);if(Math.random()<.03)add('tape',1);sfx('chop');}
  if(o.t==='rock'){if(tool){const q=ITEMS[tool.id].pick;add('stone',1+Math.round(q*2)+(bonus&&Math.random()<.5?1:0));if(q>=1&&Math.random()<.15)add('scrap',1);burst(o.x*16+8,o.y*16+6,'#9a968e',14,70);}else add('stone',1);}
  if(o.t==='excav'){add('scrap',irand(5,8));add('gear',irand(1,3));add('elec',irand(1,2));if(Math.random()<.45)add('alloy',1);if(Math.random()<.12)add('core',1);if(Math.random()<.25)add('tape',1);sfx('chop');burst(o.x*16+16,o.y*16+12,'#b8963a',16,80);}
  if(o.t==='crusher'){add('scrap',irand(4,7));add('gear',irand(1,2));if(Math.random()<.6)add('elec',1);if(Math.random()<.35)add('alloy',1);sfx('chop');burst(o.x*16+16,o.y*16+12,'#8a8e92',16,80);}
  if(o.t==='drillrig'){add('scrap',irand(3,5));add('gear',irand(1,2));if(Math.random()<.4)add('elec',1);if(Math.random()<.25)add('alloy',1);sfx('chop');burst(o.x*16+8,o.y*16+6,'#8a5a3a',14,70);}
  if(o.t==='orecart'){add('scrap',irand(2,3));if(Math.random()<.35)add('gear',1);sfx('chop');burst(o.x*16+8,o.y*16+6,'#7a7a7a',12,70);}
  if(o.t==='bedrock'){add('stone',irand(2,4));if(Math.random()<.1)add('scrap',1);burst(o.x*16+8,o.y*16+6,'#9a968e',16,80);sfx('chop');}
  if(o.t==='slab'){add('stone',irand(2,4));if(Math.random()<.25)add('scrap',1);burst(o.x*16+8,o.y*16+6,'#b0aba2',14,70);sfx('chop');}
  if(o.t==='ruin'){add('stone',irand(1,2));add('scrap',irand(1,3));if(Math.random()<.08)add('gear',1);if(Math.random()<.08)add('tape',1);burst(o.x*16+8,o.y*16+6,'#a8a39a',16,80);sfx('chop');}
  if(o.t==='scrappile'){add('scrap',irand(1,2)+(bonus&&Math.random()<.5?1:0));if(Math.random()<.25)add('plastic',1);if(Math.random()<.07+tier*.04)add('gear',1);if(Math.random()<.06)add('tape',1);if(Math.random()<.03+tier*.02)add('elec',1);if(tier>=2&&Math.random()<.04+tier*.015)add('alloy',1);}
  if(o.t==='plane_wing'){add('scrap',irand(3,5));add('elec',irand(1,2));if(Math.random()<.55)add('alloy',1);if(Math.random()<.14)add('core',1);if(Math.random()<.6)add('gear',1);if(Math.random()<.4)add('tape',1);sfx('chop');burst(o.x*16+16,o.y*16+8,'#9c998e',14,70);}
  if(o.t==='pumpbank'){add('water',irand(1,2));add('filter',irand(1,2));add('chem',irand(1,2));add('scrap',irand(1,3));sfx('chop');burst(o.x*16+8,o.y*16+6,'#6898b0',12,60);}
  if(o.t==='transformer'){add('elec',irand(2,3));add('gear',irand(1,2));add('scrap',irand(2,4));if(Math.random()<.25)add('alloy',1);if(Math.random()<.12)add('core',1);if(Math.random()<.45)add('tape',1);sfx('chop');burst(o.x*16+8,o.y*16+6,'#c8b058',14,70);}
  if(o.t==='spool'){add('scrap',irand(2,3));add('elec',irand(1,2));if(Math.random()<.5)add('tape',1);sfx('chop');burst(o.x*16+8,o.y*16+6,'#9a653e',10,55);}
  if(o.t==='gh_arch'){add('dustseed',irand(1,2));if(Math.random()<.65)add('cornseed',1);if(Math.random()<.55)add('glowseed',1);if(Math.random()<.45)add('glowberry',irand(1,2));if(Math.random()<.4)add('lens',1);add('plastic',irand(1,2));sfx('pick');burst(o.x*16+16,o.y*16+8,'#6ec46e',12,55);}
  if(o.t==='rain_cistern'){add('water',irand(2,3));add('scrap',irand(1,2));if(Math.random()<.4)add('filter',1);sfx('pick');burst(o.x*16+8,o.y*16+6,'#7aaec4',12,55);}
  if(o.t==='wood_stack'){add('wood',irand(3,5));add('stick',irand(2,4));add('tinder',irand(1,2));sfx('chop');burst(o.x*16+8,o.y*16+6,'#a47a4c',12,60);}
  if(o.t==='propane_tank'){add('scrap',irand(2,4));add('chem',irand(1,2));if(Math.random()<.45)add('pipe',1);sfx('chop');burst(o.x*16+8,o.y*16+6,'#c8b8a4',12,60);}
  if(o.t==='gen_trailer'){add('elec',irand(2,3));add('gear',irand(2,3));add('scrap',irand(2,4));if(Math.random()<.45)add('alloy',1);if(Math.random()<.16)add('core',1);sfx('chop');burst(o.x*16+16,o.y*16+8,'#d0a838',16,75);}
  if(o.t==='tankcar'){add('chem',irand(2,4));add('scrap',irand(3,5));add('filter',irand(1,2));if(Math.random()<.45)add('alloy',1);sfx('chop');burst(o.x*16+24,o.y*16+12,'#6a6e72',16,75);}
  if(o.t==='deadcrop'){if(Math.random()<.65)add('dustseed',irand(1,2));if(Math.random()<.3)add('cornseed',1);if(Math.random()<.25)add('glowseed',1);add('tinder',1);}
  gainXP('scav',.25);if(!bedrockHit(o)){o.used=true;USED.add(o.key);}if(REGROW[o.t]){G.regrow=G.regrow||{};G.regrow[o.key]=G.wt+REGROW[o.t]*DAY_LEN*(.85+Math.random()*.3);}sfx('pick');burst(o.x*16+8,o.y*16+8,'#a08060',8);}
function harvestCarc(c){const L=lvl('butch');const add=(id,n)=>{if(n<=0)return;const l=giveItem(id,n);const rc=itemRarity(id);floatText(c.x,c.y-14,'+'+(n-l)+' '+ITEMS[id].n,rc.k==='common'?'#e8c547':rc.col);if(l){dropBag(c.x,c.y,[{id,n:l}]);floatText(c.x,c.y-14,l+' '+ITEMS[id].n+' on ground (pack full)','#c8b48a');}};
  const meat=(L>=4?1:0)+(L>=5?1:0);
  if(c.t==='rat'){add('rawmeat',1+meat);if(Math.random()<.4+L*.1)add('hide',1);gainXP('butch',1);}
  if(c.t==='bug'){add('rawmeat',1+meat);add('chitin',irand(1,2)+(L>=3?1:0));if(Math.random()<.3)add('chem',1);gainXP('butch',1);}
  if(c.t==='husk'){add('cloth',irand(1,2));if(Math.random()<.5)add('scrap',irand(1,2));if(Math.random()<.2)add('tape',1);if(Math.random()<.15)add('match',irand(2,4));if(Math.random()<.1)add('bandage',1);if(Math.random()<.4)add('hide',1);gainXP('scav',.5);}
  if(c.t==='glower'){add('chem',irand(1,2));if(Math.random()<.4)add('elec',1);if(Math.random()<.15)add('antirad',1);if(Math.random()<.5)add('chitin',1);gainXP('scav',.5);}
  if(c.t==='hare'){add('rawmeat',1+meat);if(Math.random()<.45+L*.1)add('hide',1);gainXP('butch',.8);}
  if(c.t==='stag'){add('rawmeat',irand(2,3)+meat);add('hide',irand(1,2)+(L>=3?1:0));gainXP('butch',1.5);}
  if(c.t==='mongrel'){add('rawmeat',1+meat);add('hide',1);if(Math.random()<.35)add('cloth',1);gainXP('butch',1);}
  if(c.t==='lurker'){add('chitin',irand(1,2)+(L>=3?1:0));add('rawmeat',1+meat);if(Math.random()<.35)add('stone',irand(1,2));gainXP('butch',1.1);}
  if(c.t==='spitter'){add('chem',irand(1,2));add('chitin',1+(L>=3?1:0));add('rawmeat',1);if(Math.random()<.2)add('antirad',1);gainXP('butch',1.1);}
  if(c.t==='bloater'){add('chem',irand(1,2));if(Math.random()<.6)add('cloth',irand(1,2));if(Math.random()<.45)add('chitin',1);if(Math.random()<.25)add('antirad',1);gainXP('scav',.8);}
  if(c.t==='crawler'){add('chitin',irand(2,3)+(L>=3?1:0));add('stone',irand(2,3));if(Math.random()<.6)add('scrap',irand(1,2));add('rawmeat',1+meat);gainXP('butch',1.4);}
  if(c.t==='drone'){add('elec',irand(1,2));add('gear',irand(1,2));add('scrap',irand(2,3));if(Math.random()<.35)add('alloy',1);if(Math.random()<.12)add('core',1);if(Math.random()<.4)add('tape',1);gainXP('scav',1.2);}
  if(c.t==='stalker'){add('hide',irand(1,2));add('chem',1);if(Math.random()<.45)add('chitin',1);if(Math.random()<.25)add('bandage',1);gainXP('butch',1.3);}
  G.carc.splice(G.carc.indexOf(c),1);sfx('pick');burst(c.x,c.y-3,c.t==='drone'?'#a8b0b8':(c.t==='spitter'||c.t==='bloater')?'#8ad448':'#8a2a20',8);}
function openContainer(o){let items=CONT.get(o.key);if(!items){items=genLoot(o);CONT.set(o.key,items);G.stats.looted++;gainXP('scav',1);if(typeof maybeFindNote==='function')maybeFindNote(o);}
  if(!items.some(Boolean)){o.used=true;USED.add(o.key);sfx('step');burst(o.x*16+8,o.y*16+8,'#8a7a64',4,25);return;}
  sfx(/^(car|truck)/.test(o.t)?'openCar':'openBox');
  const hasLeg=items.some(s=>s&&itemTier(s.id)==='legendary');
  if(hasLeg||items.some(s=>s&&(ITEMS[s.id].relic||ITEMS[s.id].tool||itemTier(s.id)==='rare')))stinger('loot');
  if(hasLeg)note('Legendary find!','#f2be42');
  for(const s of items)if(s&&ITEMS[s.id].relic)G.seen[s.id]=1;
  openMenu(new TransferMenu(OBJ[o.t].label.replace('Search ',''),items,8,{onClose:()=>{if(!items.some(Boolean)){o.used=true;USED.add(o.key);}}}));}
const FURN_NAME={workbench:'Workbench',stove:'Cook Stove',locker:'Stash Locker',crate:'Stash Crate',bed:'Bed',purifier:'Water Purifier',collector:'Rain Collector',trophy:'Relic Shelf',planter:'Planter'};
function furnName(s){return FURN_NAME[s.k]||s.k;}
function furnInteract(s){const k=s.k;
  if(k==='workbench')openMenu(new BenchMenu(0,{station:1,home:1}));
  else if(k==='stove')openMenu(new FireMenu(null));
  else if(k==='locker'||k==='crate'){normInv();openMenu(new TransferMenu('Stash',G.stash,stashSize(),{stash:1}));}
  else if(k==='bed')openMenu(new SleepMenu(true));
  else if(k==='purifier'){const pu=G.pur;if(pu.done){const l=giveItem('water',pu.done);floatText(P.x,P.y-24,'+'+(pu.done-l)+' Clean Water','#8fc8ff');pu.done=l;sfx('pick');}
    const room=6-pu.q-pu.done;const dw=Math.min(room,countIn(G.inv,'dirtywater'));if(dw>0){takeFrom(G.inv,'dirtywater',dw);pu.q+=dw;note('Loaded '+dw+' dirty water into the purifier.','#8fc8ff');sfx('craft');}
    else if(!pu.done)note(pu.q?'Purifying... '+pu.q+' in the tank.':'Bring dirty water to purify.','#e9dfc4');}
  else if(k==='collector'){if(G.col>0){const l=giveItem('dirtywater',G.col);floatText(P.x,P.y-24,'+'+(G.col-l)+' Dirty Water','#8fc8ff');G.col=l;sfx('pick');}else note('Empty. It fills up during radstorms.','#e9dfc4');}
  else if(k==='trophy'){let placed=0;for(const id of RELICS){if(!G.relics[id]&&have(id)>0){take(id,1);G.relics[id]=1;placed++;note('Placed '+ITEMS[id].n+' on the shelf! +4 Max HP','#e8c547');}}if(placed){sfx('discover');P.hp=Math.min(hpCap(),P.hp+placed*4);}openMenu(new RelicMenu());}
  else if(k==='planter'){const pl=G.planters[s.i];
    if(!pl){const seeds=['dustseed','glowseed','cornseed'].filter(id=>countIn(G.inv,id)>0);if(!seeds.length){note('You need seeds in your pack to plant.','#d8453a');sfx('deny');return;}
      if(seeds.length===1)plant(s.i,seeds[0]);else openMenu(new SeedMenu(s.i,seeds));}
    else{const pr=cropProg(pl);if(pr<1){note(ITEMS[pl.c].n+' growing: '+Math.floor(pr*100)+'%','#8fb83e');return;}
      const c=CROPS[pl.c],L=lvl('garden'),n=irand(c.y[0],c.y[1])+(L>=3?1:0)+(L>=5?1:0);const l=giveItem(pl.c,n);floatText(P.x,P.y-24,'+'+(n-l)+' '+ITEMS[pl.c].n,'#8fb83e');if(l)dropBag(P.x,P.y,[{id:pl.c,n:l}]);
      if(Math.random()<c.sc+(L>=4?.15:0)){const ns=irand(1,2);const l2=giveItem(c.seed,ns);floatText(P.x,P.y-32,'+'+(ns-l2)+' Seeds','#d9c08c');}
      G.planters[s.i]=null;G.stats.harvested++;gainXP('garden',1);sfx('pick');burst(s.x*16+8,s.y*16+6,c.col,10);}}}
function plant(i,seed){takeFrom(G.inv,seed,1);G.planters[i]={c:ITEMS[seed].seed,t:G.wt};G.stats.planted++;sfx('eat');note('Planted '+ITEMS[seed].n.replace(' Seeds','')+'.','#8fb83e');}
function sleep(){const h=hour();let hrs=h>=19?(24-h+6):(6-h);const secs=hrs/24*DAY_LEN;const day0=G.day;passTime(secs);G.time=6/24;if(h>=19&&G.day===day0)G.day++;
  if(stormNight(G.day-1))G.col=Math.min(8,G.col+3);P.rad=Math.max(0,P.rad-15);P.hp=Math.min(hpCap(),P.hp+50);P.food=Math.max(5,P.food);P.water=Math.max(5,P.water);
  enemies=[];sleepFade=1.6;save();note('You slept until dawn. Day '+G.day+'.','#e8c547');note('Game saved.','#8fc8ff');}
function advancePurifier(dt){const pu=G.pur;if(!(G.F.purifier||G.bpur)||pu.q<=0){pu.t=0;return;}pu.t+=dt;while(pu.t>=45&&pu.q>0){pu.t-=45;pu.q--;pu.done++;}}
function upgradeNow(k,st,here){const u=UPG[k],nx=u.t[G.upg[k]+1];if(!nx)return false;if((nx.s||1)>st){note('Needs a '+STATION[nx.s]+'.','#d8453a');sfx('deny');return false;}if(lvl('mend')<nx.m){note('Needs Mending level '+nx.m+'.','#d8453a');sfx('deny');return false;}if(!canAfford(nx.c,here)){sfx('deny');return false;}pay(nx.c,here);if(k==='armor')G.armorC=100;G.upg[k]++;if(G.worn)G.worn[k]=G.upg[k];normInv();if(k==='armor')P.hp=Math.min(hpCap(),P.hp+20);
  sfx('craft');note('Crafted '+nx.n+'!','#e8c547');burst(P.x,P.y-10,'#e8c547',16);G.stats.crafted++;gainXP('mend',2);save();return true;}
function buildNow(k){const b=BUILD[k],n=G.F[k];if(n>=b.max)return false;const c=b.cost(n);if(!canAfford(c)){sfx('deny');return false;}pay(c);G.F[k]++;applyFurn();normInv();sfx('craft');note('Built '+b.n+'!','#e8c547');G.stats.crafted++;save();return true;}
// Crafting takes game time, like The Long Dark: you work for a while (the bar shows it), the clock moves on, and moving away interrupts it.
const CRAFT_MIN={cart:90,nailbat:25,chitinblade:35,waterstill:30,cagetrap:40,jawtrap:30,scrapmine:30,charcoal:25,tonic:20,elixir:45,flatbread:25,jam:20,meatpie:45,feast:60,stoneknife:15,brazier:40,raincatcher:30,dryingrack:30,tinalarm:15,porridge:25,broth:30,snare:20,spiketrap:30,cookmeat:15,jerky:30,water:10,bakedroot:25,roastcorn:20,tea:10,stew:40,wood:10,spear:20,poultice:10,firepit:15,tinder:5,torch:10,club:20,bandage:10,splint:15,crudeaxe:30,crudepick:30,flint:20,pipe:30,bedroll:45,medkit:30,antirad:30,gear:20,hatchet:45,pickaxe:60,tape:15,axe:60,lantern:45,filter:30,antibiotics:45,machete:75,maul:120};
function nearFire(){return G.fires.some(f=>f.burn>0&&Math.hypot(f.x-P.x,f.y-P.y)<56);}
function craftBlock(r,here,st){if(r.k&&!nearFire())return'Needs a lit fire nearby.';if((r.s||0)>(st||0))return'Needs a '+STATION[r.s]+'.';if(r.m&&lvl('mend')<r.m)return'Needs Mending level '+r.m+'.';if(!canAfford(r.c,here))return'Missing materials.';return null;}
function startCraft(r,st,here){if(P.busy)return;const why=craftBlock(r,here,st);if(why){note(why,'#d8453a');sfx('deny');return;}const min=CRAFT_MIN[r.o]||20;
  P.busy={kind:'craft',r,here,st,min,t:0,need:1.2+min*.06};closeMenu();sfx('ui');note('Crafting '+ITEMS[r.o].n+' ('+min+' min)...','#cbbd9c');}
function finishCraft(b){if(craftNow(b.r,b.here,b.st)){if(ITEMS[b.r.o].place){PLACE.on=1;PLACE.id=b.r.o;note(ITEMS[b.r.o].n+' ready: E sets it down, Esc puts it away.','#e8c547');}if(b.r.k)gainXP('cook',1);const extra=b.min*(DAY_LEN/1440)-b.need;if(extra>0)passTime(extra,.4);}}
function craftNow(r,here,st){if(r.k&&!nearFire()){note('Needs a lit fire nearby.','#d8453a');sfx('deny');return false;}if((r.s||0)>(st||0)){note('Needs a '+STATION[r.s]+'.','#d8453a');sfx('deny');return false;}if(r.m&&lvl('mend')<r.m){note('Needs Mending level '+r.m+'.','#d8453a');sfx('deny');return false;}if(!canAfford(r.c,here)){sfx('deny');return false;}
  pay(r.c,here);let l=giveItem(r.o,r.n);if(l&&atHome())l=addTo(G.stash,stashSize(),r.o,l);if(l)dropBag(P.x,P.y,[{id:r.o,n:l}]);sfx('craft');G.stats.crafted++;if(ITEMS[r.o].tool)gainXP('mend',.5);floatText(P.x,P.y-24,'+'+r.n+' '+ITEMS[r.o].n,'#e8c547');return true;}
function repairCost(s){if(s.armor)return G.upg.armor>=3?{scrap:2,chitin:1,tape:1}:{cloth:2,tape:1};const it=ITEMS[s.id];if(it&&it.eqSlot){if(s.id==='carapace_rig')return{chitin:2,scrap:2,tape:1};if(s.id==='hazmat_suit'||s.id==='lineman_suit'||s.id==='marsh_waders')return{plastic:2,tape:1};if(s.id==='flak_vest'||s.id==='riot_pads'||s.id==='steel_boots')return{scrap:2,cloth:1,tape:1};return{cloth:2,hide:1,tape:1};}return it.wpn?{scrap:2,tape:1}:{scrap:1};}
function repairNow(s,here){if(s.c>=100)return;const c=repairCost(s);if(!canAfford(c,here)){sfx('deny');return;}pay(c,here);if(s.armor){G.armorC=Math.min(100,G.armorC+25*(1+.1*(lvl('mend')-1)));gainXP('mend',1);sfx('craft');note('Armour repaired to '+Math.floor(G.armorC)+'%.','#e8c547');return;}s.c=Math.min(100,s.c+25*(1+.1*(lvl('mend')-1)));gainXP('mend',1);sfx('craft');note('Repaired '+ITEMS[s.id].n+' to '+Math.floor(s.c)+'%.','#e8c547');}

// ================= GOALS =================
const GOALS=[
  {t:'Scavenge wood and scrap, then craft a Spiked Club',d:()=>G.inv.concat(G.stash).some(s=>s&&ITEMS[s.id].wpn)},
  {t:'Search containers for supplies',d:()=>G.stats.looted>=3},
  {t:'Start a campfire (G / D-pad Down)',d:()=>G.stats.fires>=1},
  {t:'Cook or boil something on a fire',d:()=>G.stats.cooked>=1},
  {t:'Plant seeds in a planter outside',d:()=>G.stats.planted>=1},
  {t:'Craft a torch for the night',d:()=>have('torch')>0||have('lantern')>0},
  {t:'Discover 3 places (press map)',d:()=>Object.keys(G.found).length>=3},
  {t:'Build a bed, or craft a bedroll',d:()=>G.F.bed>0||have('bedroll')>0},
  {t:'Harvest a creature carcass',d:()=>(G.xp.butch||0)>=1},
  {t:'Reach Mending 2 for better gear',d:()=>lvl('mend')>=2},
  {t:'Find a Machinist\'s Bench out in the world',d:()=>Object.values(G.benches).some(b=>b.t==='bench')},
  {t:'Find a Scrap Forge (scrapyards, bunkers)',d:()=>Object.values(G.benches).some(b=>b.t==='forge')},
  {t:'Build a Cook Stove',d:()=>G.F.stove>0},
  {t:'Find a relic and build a Relic Shelf',d:()=>relicCount()>=1&&G.F.trophy>0},
  {t:'Get a Filter Mask for the toxic marsh',d:()=>G.upg.mask>=2},
  {t:'Find a bunker deep in the wastes',d:()=>Object.values(G.found).some(f=>f.type==='bunker')},
  {t:'Master a skill (level 5)',d:()=>Object.keys(SK).some(k=>lvl(k)>=5)},
  {t:'Collect all 10 relics',d:()=>relicCount()>=10}];
const curGoal=()=>GOALS.find(g=>!g.d());

// ================= EXPLORATION =================
const MAPC={0:'#7a5e3e',1:'#a8875a',2:'#6e623a',3:'#3a3836',4:'#8a7a40',5:'#8a7a40',6:'#77746e',7:'#5a3f26',8:'#7f7d75',9:'#4f9426',10:'#56602a',11:'#2a1810',12:'#2e2c28',13:'#6e5d4a',14:'#5d6b6e',15:'#1e2426',16:'#4a3220',17:'#a8885e',18:'#5a5854',19:'#5a5854',20:'#b8a27c',21:'#4c4844',22:'#6e655a',23:'#7a7a3a',24:'#4b7882',25:'#22485c'};
// detailed map: one pixel per tile, kept in 64x64-tile region canvases
const MR=64,MAPREG=new Map();
const MAPOBJ={deadtree:'#2a1e14',rock:'#9a968e',bush:'#6e7a42',sticks:'#7a5e3e',car:'#9a5232',carv:'#9a5232',truck:'#8a6a3a',truckv:'#8a6a3a',radio:'#c8b070',doorh:'#8a6a40',doorv:'#8a6a40',barrel:'#4a7aa0',toxbarrel:'#7ac43e',tent:'#7a8650',crate:'#8a7650',scrappile:'#6e6050',lamp:'#222',pole:'#4a3424',rubble:'#8e8a82',locker:'#6a7276',shelf:'#8a8270',fridge:'#a8a8a0',cabinet:'#6e5a40',toolbox:'#a84a32',medcab:'#c8c0b0',bench:'#e8c547',forge:'#ffb84a',campfire:'#ff8a3a',yucca:'#7a8a5a',grass:null,weeds:null,remains:'#a89a80',tires:'#262422',pump:'#c84a3a',sign:'#c8c0a8',hydrant:'#5e5e5a',barricade:'#8a6a40',fencex:'#8a6a40',fencey:'#8a6a40',plane_nose:'#9c998e',plane_tail:'#9c998e',plane_wing:'#8a867e',radiomast:'#c44838',relay:'#68c8c0',pumpbank:'#6898b0',sandbag:'#9c8d6f',watchtower:'#686c54',transformer:'#646e72',spool:'#9a653e',
  motel_sign:'#e07a9a',ice_machine:'#7eb0aa',diveboard:'#a4c0be',steeple:'#cfc6b0',altar:'#8c623c',pew:'#6a4c30',gravestone:'#8e8a80',trailer_a:'#b2b0a2',trailer_b:'#b8a482',propane_tank:'#ccc6b8',gh_arch:'#78b88a',plant_bench:'#8c6a46',rain_cistern:'#8a9490',fire_tower:'#8c6a44',ranger_sign:'#76583a',wood_stack:'#96744c',med_tent:'#768260',gen_trailer:'#c49e38',decon_arch:'#d2a634',raider_totem:'#96422c',burn_barrel:'#ff7a2a',boxcar:'#8a4432',tankcar:'#54585a',rail_signal:'#c4b89c',plaza_monument:'#6a8e80',gazebo:'#b09a78',smokestack:'#8c4a38'};
function mapRegion(rx,ry){const k=rx+','+ry;let c=MAPREG.get(k);if(!c){c=document.createElement('canvas');c.width=MR;c.height=MR;MAPREG.set(k,c);}return c;}
function paintCell(cx,cy,objs){const x0=cx*4,y0=cy*4,rx=Math.floor(x0/MR),ry=Math.floor(y0/MR),g=mapRegion(rx,ry).getContext('2d'),ox=rx*MR,oy=ry*MR;
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){const tx=x0+x,ty=y0+y,t=tileAt(tx,ty);g.fillStyle=MAPC[t]||'#000';g.fillRect(tx-ox,ty-oy,1,1);
    const h=hash(tx,ty,SEED+991);if(!SOLIDT[t]&&h<.45){g.fillStyle=h<.2?'rgba(0,0,0,0.12)':'rgba(255,240,210,0.07)';g.fillRect(tx-ox,ty-oy,1,1);}
    if(SOLIDT[t]&&!SOLIDT[tileAt(tx,ty+1)]){g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(tx-ox,ty-oy,1,1);}
    if(objs){const o=objW(tx,ty);if(o&&MAPOBJ[o.t]&&!(o.used&&OBJ[o.t].gone)){g.fillStyle=MAPOBJ[o.t];g.fillRect(tx-ox,ty-oy,1,1);}}}}
function cellColor(k){const[cx,cy]=k.split(',').map(Number);let wall=false;for(const[a,b]of[[1,1],[3,1],[1,3],[3,3],[2,2]]){const t=tileAt(cx*4+a,cy*4+b);if(SOLIDT[t]){wall=MAPC[t];break;}}return wall||MAPC[tileAt(cx*4+2,cy*4+2)];}
function explore(){const[tx,ty]=playerTile();const cx=Math.floor(tx/4),cy=Math.floor(ty/4),R=4;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){if(x*x+y*y>R*R+1)continue;const k=(cx+x)+','+(cy+y);if(!EXP.has(k)){EXP.add(k);EXPC.set(k,cellColor(k));paintCell(cx+x,cy+y,true);}}
  for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const o=objW(tx+x,ty+y);if(o&&(o.t==='bench'||o.t==='forge')&&!G.benches[o.key]){G.benches[o.key]={x:o.x,y:o.y,t:o.t};note((o.t==='bench'?'Machinist\'s Bench':'Scrap Forge')+' found. Marked on your map.','#e8c547');sfx('discover');}}
  const p=poiAt(tx,ty);if(p&&!G.found[p.id]){G.found[p.id]={x:p.x0+p.w/2,y:p.y0+p.h/2,n:p.name,type:p.type};banner={t:p.name,sub:'Discovered',life:3.2};sfx('discover');stinger('found');if(typeof maybeSpawnCheckpointMines==='function')maybeSpawnCheckpointMines(p);}
  {const lb=bldAt(tx,ty);if(lb&&lb.lm&&!G.found[lb.id]){G.found[lb.id]={x:Math.round(lb.x0+lb.w/2),y:Math.round(lb.y0+lb.h/2),n:lb.name,type:'landmark'};banner={t:lb.name,sub:'Untouched. Worth searching.',life:3.4};sfx('discover');stinger('found');}}
  // towns: pinned to the map the first time, and named on the screen every time you walk into one (with town archetype!)
  const tw=townAt(tx,ty);if(tw&&tw!==lastTown){const al=tw.archLabel||'Ruined Town';if(!G.found[tw.id]){G.found[tw.id]={x:Math.round(tw.node.x),y:Math.round(tw.node.y),n:tw.name,type:'town'};banner={t:tw.name,sub:al+'  •  Discovered',life:3.4};sfx('discover');stinger('found');}
    else{G.found[tw.id].n=tw.name;banner={t:tw.name,sub:al,life:2.6};}}lastTown=tw||null;
  // biomes: no banner (the name stays under the minimap); radiation zones still get a small warning
  const b=biomeAt(tx,ty);if(b!==lastBiome&&lastBiome!==-1&&(b===4||b===6))note('Radiation zone. Mask up.','#b6ff5a');lastBiome=b;}
