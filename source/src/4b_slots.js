// ================= v10.12 SAVE SLOTS: many worlds, any difficulty =================
// Every world lives in its own localStorage entry (dustbound_slot_<id>); a small index (dustbound_slots) lists them
// with difficulty, name, day, places found and when they were last played. SAVE_KEY always points at the slot in play.
// The pre-v10.12 single save (dustbound_save_v6) is imported once as its own world and left untouched, so older
// versions in the launcher still find it.
const LEGACY_SAVE_KEY='dustbound_save_v6',SLOT_INDEX='dustbound_slots',SLOT_IMPORTED='dustbound_slots_imported',MAX_SLOTS=24;
let CUR_SLOT=null;
const slotKey=id=>'dustbound_slot_'+id;
function slotList(){try{const L=JSON.parse(localStorage.getItem(SLOT_INDEX)||'[]');return Array.isArray(L)?L:[];}catch(e){return[];}}
function writeSlotList(L){try{localStorage.setItem(SLOT_INDEX,JSON.stringify(L));}catch(e){}}
const WORLD_SUFFIX=['Wastes','Reach','Expanse','Badlands','Barrens','Flats','Drift','Hollows','Dustlands','Territory','Frontier','Scar'];
function worldName(){const r=Math.random;return PNAME.pre[Math.floor(r()*PNAME.pre.length)]+' '+WORLD_SUFFIX[Math.floor(r()*WORLD_SUFFIX.length)];}
function setSlot(id){CUR_SLOT=id;SAVE_KEY=id?slotKey(id):null;}
function newSlot(diff){const id=Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);const L=slotList();
  L.push({id,diff:diff||'voyageur',name:worldName(),day:1,places:0,t:Date.now(),created:Date.now()});writeSlotList(L);setSlot(id);return id;}
function touchSlot(){if(!CUR_SLOT||!G)return;const L=slotList(),s=L.find(q=>q.id===CUR_SLOT);if(!s)return;s.day=G.day;s.places=Object.keys(G.found||{}).length;s.diff=G.diff||s.diff;s.t=Date.now();writeSlotList(L);}
function mostRecentSlot(){const L=slotList();let best=null;for(const s of L)if(!best||s.t>best.t)best=s;return best;}
function deleteSlot(id){try{localStorage.removeItem(slotKey(id));}catch(e){}writeSlotList(slotList().filter(s=>s.id!==id));if(CUR_SLOT===id)setSlot(null);}
function loadSlot(id){const d=loadSave(id);if(!d){note('That world could not be read.','#d8453a');return false;}setSlot(id);loadGame(d);touchSlot();return true;}
// one-off import of the old single save
function importLegacySave(){try{if(localStorage.getItem(SLOT_IMPORTED))return;const raw=localStorage.getItem(LEGACY_SAVE_KEY);localStorage.setItem(SLOT_IMPORTED,'1');if(!raw)return;
    const d=JSON.parse(raw),id='legacy'+Date.now().toString(36),G_=d.G||{};localStorage.setItem(slotKey(id),raw);
    const L=slotList();L.push({id,diff:G_.diff||'voyageur',name:'Your first world',day:G_.day||1,places:Object.keys(G_.found||{}).length,t:Date.now()-1,created:Date.now()-1});writeSlotList(L);}catch(e){}}
function refreshTitleSaves(){title.hasSave=slotList().length>0;}
function agoStr(t){const m=(Date.now()-t)/60000;if(m<2)return 'just now';if(m<60)return Math.round(m)+' min ago';const h=m/60;if(h<24)return Math.round(h)+' h ago';const d=h/24;return Math.round(d)+(Math.round(d)===1?' day ago':' days ago');}
// ---- Load World: every saved world, grouped by difficulty, most recent first within each ----
class LoadMenu{constructor(){this.sel=0;this.top=0;this.refresh();}
  refresh(){const order=k=>DIFF_KEYS.indexOf(k);this.rows=slotList().sort((a,b)=>(order(a.diff)-order(b.diff))||(b.t-a.t));this.sel=clamp(this.sel,0,Math.max(0,this.rows.length-1));}
  update(I){if(I.back){closeMenu();return;}if(!this.rows.length){if(I.confirm)closeMenu();return;}const n=this.rows.length;
    if(I.up)this.sel=(this.sel+n-1)%n,sfx('ui');if(I.down)this.sel=(this.sel+1)%n,sfx('ui');
    if(I.confirm){const s=this.rows[this.sel];closeMenu();loadSlot(s.id);return;}
    if(I.alt){const s=this.rows[this.sel];openMenu(new ConfirmMenu('Delete '+s.name+' ('+(DIFFS[s.diff]||DIFFS.voyageur).n+', day '+s.day+')? This cannot be undone.',()=>{deleteSlot(s.id);this.refresh();refreshTitleSaves();sfx('step');if(!this.rows.length)closeMenu();}));}}
  draw(){R(0,0,W,H,'rgba(6,4,3,0.56)');const x=36,y=20,w=W-72,h=H-46;panel(x,y,w,h,'Load World');
    if(!this.rows.length){txtC('No saved worlds yet.',W/2,y+40,'#8a7a64');hintBar([['back','Back']]);return;}
    const VIS=Math.floor((h-24)/16);if(this.sel<this.top)this.top=this.sel;if(this.sel>=this.top+VIS)this.top=this.sel-VIS+1;
    txt('World',x+30,y+14,'#8a7a64');txt('Day',x+w-170,y+14,'#8a7a64');txt('Places',x+w-130,y+14,'#8a7a64');txt('Last played',x+w-82,y+14,'#8a7a64');uiSeam(x+6,y+21.5,w-12);
    for(let i=this.top;i<Math.min(this.rows.length,this.top+VIS);i++){const s=this.rows[i],D=DIFFS[s.diff]||DIFFS.voyageur,yy=y+24+(i-this.top)*16,sel=i===this.sel;
      hot(x+6,yy,w-12,14,pickZ(this,i,1));uiRow(x+6,yy,w-12,14,sel,D.c,i%2);
      txt(D.n,x+12,yy+5,D.c);txt(s.name,x+62,yy+5,sel?'#f4d978':'#e9dfc4');txt(String(s.day),x+w-170,yy+5,'#e9dfc4');txt(String(s.places||0),x+w-130,yy+5,'#e9dfc4');txt(agoStr(s.t),x+w-82,yy+5,'#b8a888');}
    if(this.rows.length>VIS)txt((this.top+1)+'-'+Math.min(this.rows.length,this.top+VIS)+' of '+this.rows.length,x+w-60,y+h-10,'#8a7a64');
    hintBar([['confirm','Load'],['alt','Delete'],['back','Back']]);}}
