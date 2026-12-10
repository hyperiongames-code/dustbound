// v10.81/v10.83 painted vehicle atlas (assets/vehicles.webp): id -> [pool c|t, x, y, w, h, lw, lh, ax, ay, L, W]
const VEHA={"bus":["t",0,361,450,285,75,47.5,37.5,28.25,58,17],"bus_burnt":["t",2466,0,450,296,75,49.33,37.5,30.08,58,17],"fire":["t",416,0,414,356,69,59.33,34.5,41.58,52,17],"fire_rear":["t",0,0,414,359,69,59.83,34.5,42.08,52,17],"semi":["t",2086,0,378,312,63,52.0,31.5,35.75,46,17],"semi_rear":["t",1278,0,378,335,63,55.83,31.5,39.58,46,17],"amb":["c",1732,361,336,245,56,40.83,28.0,26.33,40,16],"amb2":["c",2336,361,336,234,56,39.0,28.0,24.5,40,16],"amb_rear":["c",1128,361,336,255,56,42.5,28.0,28.0,40,16],"amb_burnt":["c",0,648,336,226,56,37.67,28.0,23.17,40,16],"amb_burnt2":["c",604,648,336,209,56,34.83,28.0,20.33,40,16],"jeep":["c",1486,648,264,205,44,34.17,22.0,22.67,30,14],"jeep_burnt":["c",1220,648,264,206,44,34.33,22.0,22.83,30,14],"jeep_rear":["c",338,648,264,210,44,35.0,22.0,23.5,30,14],"tractor":["f",1466,361,264,251,44,41.83,22.0,30.33,30,14],"tractor_rear":["f",2070,361,264,236,44,39.33,22.0,27.83,30,14],"pickup":["c",1752,648,321,205,53.5,34.17,26.75,20.29,38,15.5],"police":["c",2661,648,306,174,51,29.0,25.5,15.75,36,15],"stepvan":["c",452,361,324,284,54,47.33,27.0,33.33,38,16],"muscle":["c",2350,648,309,187,51.5,31.17,25.75,17.79,36,15.5],"compact":["c",2075,648,273,195,45.5,32.5,22.75,20.62,31,14.5],"van_side":["c",778,361,348,271,58,45.17,29.0,30.17,38,20],"suv_burnt":["c",2674,361,312,228,52,38.0,26.0,24.5,36,16],"tanker_burnt":["t",1658,0,426,333,71,55.5,35.5,37.25,54,17],"fire_side":["t",832,0,444,345,74,57.5,37.0,38.5,52,22],"tractor_flip":["f",942,648,276,207,46,34.5,23.0,22.5,30,16]};
// Painted wrecks replace the procedural ones. Every painting shares one iso axis (long side running down-left
// on screen = the world's +y, the 'carv'/'truckv' layout); 'car'/'truck' objects use the mirror image.
// Each is scaled so its screen width is L+W of the matching old kind, keeping the footprint the world expects,
// and gets a soft contact shadow under its wheels.
const VEHP={c:['pickup','pickup','police','police','muscle','muscle','stepvan','stepvan','jeep','jeep_burnt','jeep_rear','amb','amb2','amb_rear','amb_burnt','amb_burnt2'],
  t:['bus','bus_burnt','fire','fire_rear','semi','semi_rear'],
  // v10.83 burnt-out shells, half of all wrecks; the compact turns up most
  cN:['compact','compact','compact','compact','compact','suv_burnt','suv_burnt','van_side'],tN:['tanker_burnt','tanker_burnt','fire_side'],
  // farm machinery: only on farm plots, never in towns or on the open road
  f:['tractor','tractor_rear','tractor_flip']};
function vehPick(o){const tr=o.t[0]==='t',p=typeof poiAt==='function'?poiAt(o.x,o.y):null,farm=p&&p.type==='farm';
  let pool;if(farm&&!tr&&((o.v>>>5)%10)<7)pool=VEHP.f;else{const burnt=(o.v>>>11)&1;pool=tr?(burnt?VEHP.tN:VEHP.t):(burnt?VEHP.cN:VEHP.c);}
  return pool[(o.v>>>3)%pool.length];}
const VEHS=.85;// overall size of the painted wrecks against the world
function vehAtlas(id,mir){const m=VEHA[id],[pool,x,y,w,h,lw0,lh0,ax0,ay0,L0,W0]=m,lw=lw0*VEHS,lh=lh0*VEHS,ax=ax0*VEHS,ay=ay0*VEHS,L=L0*VEHS,W=W0*VEHS;
  const c=hdSprite('va_'+id,lw,lh,g=>{g.imageSmoothingQuality='high';
    // contact shadow: the L x W footprint projected iso, softened
    const P=(u,v)=>[ax+u-v,ay+(u+v)/2],cs=[P(-W/2,-L/2),P(W/2,-L/2),P(W/2,L/2),P(-W/2,L/2)];
    g.save();g.filter='blur(1.2px)';g.fillStyle='rgba(0,0,0,0.28)';g.beginPath();g.moveTo(cs[0][0],cs[0][1]+.6);for(const q of cs)g.lineTo(q[0],q[1]+.6);g.closePath();g.fill();g.restore();
    g.drawImage(IMG.vehicles,x,y,w,h,0,0,lw,lh);},mir,1);
  c.ax=mir?c.lw-ax:ax;c.ay=ay;return c;}
