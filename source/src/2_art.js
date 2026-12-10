// ================= PIXEL ART =================
const T={DIRT:0,SAND:1,GRASS:2,ASPH:3,LINEV:4,LINEH:5,WALK:6,WOOD:7,TILE:8,SLUDGE:9,TOXIC:10,BRICK:11,CONC:12,RUBBLE:13,SFLOOR:14,SWALL:15,SOIL:16,TRAIL:17,CROSSV:18,CROSSH:19,CRACK:20,ASH:21,ROCKY:22,IRR:23,SHALLOW:24,DEEP:25};
const SOLIDT=[];SOLIDT[T.BRICK]=SOLIDT[T.CONC]=SOLIDT[T.SWALL]=true;
const O_='#1c1612';
const P_=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
function line(g,c,x0,y0,x1,y1){x0|=0;y0|=0;x1|=0;y1|=0;let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(let n=0;n<200;n++){P_(g,c,x0,y0);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
function shadow(g,cx,cy,rx,ry){g.fillStyle='rgba(0,0,0,0.3)';for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if(x*x/(rx*rx)+y*y/(ry*ry)<=1)g.fillRect(cx+x,cy+y,1,1);}
function sblob(g,cx,cy,rx,ry,base,light,dark,out=O_){for(let y=-ry-1;y<=ry+1;y++)for(let x=-rx-1;x<=rx+1;x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry),d2=(x*x)/((rx+1)*(rx+1))+(y*y)/((ry+1)*(ry+1));if(d<=1){let c=base;const s=(x/rx)*.45+(y/ry);if(s<-.45)c=light;else if(s>.6)c=dark;P_(g,c,cx+x,cy+y);}else if(d2<=1&&out)P_(g,out,cx+x,cy+y);}}
function box(g,x,y,w,h,base,light,dark,out=O_){if(out)P_(g,out,x-1,y-1,w+2,h+2);P_(g,base,x,y,w,h);P_(g,light,x,y,w,1);P_(g,light,x,y,1,h);P_(g,dark,x,y+h-1,w,1);P_(g,dark,x+w-1,y,1,h);}
function speck(g,r,cols,n,w=16,h=16){for(let i=0;i<n;i++){g.fillStyle=cols[Math.floor(r()*cols.length)];g.fillRect(Math.floor(r()*w),Math.floor(r()*h),1,1);}}
function crack(g,r,c){let x=Math.floor(r()*16),y=Math.floor(r()*16);for(let i=0;i<7;i++){P_(g,c,x,y);x+=Math.floor(r()*3)-1;y+=r()<.6?1:0;if(x<0||x>15||y>15)break;}}

const TILEIMG=[];
function drawTile(g,id,r,v){
  const F=c=>P_(g,c,0,0,16,16);
  switch(id){
  case T.DIRT:F('#8a6a45');for(let i=0;i<3;i++){P_(g,['#82633f','#93724c','#7a5d3c'][i],Math.floor(r()*10),Math.floor(r()*12),4+Math.floor(r()*5),2+Math.floor(r()*2));}speck(g,r,['#7c5e3c','#977552','#6e5436','#a07e58','#b08a60','#5e4a32'],56);for(let i=0;i<2;i++){const x=Math.floor(r()*14),y=Math.floor(r()*14);P_(g,'#5e4a32',x,y+1,2,1);P_(g,'#a8a090',x,y,1,1);}if(r()<.6){P_(g,'#6b5a48',Math.floor(r()*13)+1,Math.floor(r()*13)+1,2,1);}break;
  case T.SAND:F('#b39062');for(let i=0;i<3;i++){const y=Math.floor(r()*14);P_(g,'#c4a272',Math.floor(r()*6),y,6+Math.floor(r()*6),1);P_(g,'#9e7e54',Math.floor(r()*6)+2,y+1,5,1);}speck(g,r,['#a5845a','#c29f6f','#bb996b','#d0b080','#987850'],50);for(let i=0;i<2;i++){P_(g,'#a2835a',Math.floor(r()*10),Math.floor(r()*14),5,1);}break;
  case T.GRASS:F('#7a6b3e');speck(g,r,['#6c5e35','#86764a','#73663a','#5e5530'],40);for(let i=0;i<14;i++){const x=Math.floor(r()*16),y=Math.floor(r()*14),hh=2+Math.floor(r()*3);P_(g,'#4e4628',x,y+hh,1,1);P_(g,['#9a8a50','#5f6a2e','#8b7c45','#a39252','#b0a060','#6a7a3a'][i%6],x,y,1,hh);if(r()<.3)P_(g,'#c8b870',x,y,1,1);}break;
  case T.ASPH:F('#3c3a38');speck(g,r,['#343230','#46433f','#2f2d2b','#4b4843'],55);if(r()<.55)crack(g,r,'#262422');break;
  case T.LINEV:drawTile(g,T.ASPH,r,v);P_(g,'#b8933a',7,1,2,8);P_(g,'#8a7030',7,5,1,1);P_(g,'#c8a850',8,2,1,2);break;
  case T.LINEH:drawTile(g,T.ASPH,r,v);P_(g,'#b8933a',1,7,8,2);P_(g,'#8a7030',5,7,1,1);P_(g,'#c8a850',2,8,2,1);break;
  case T.WALK:F('#86837c');speck(g,r,['#7b7871','#918e87','#6f6c66'],40);P_(g,'#6f6c66',0,0,16,1);P_(g,'#6f6c66',0,0,1,16);P_(g,'#9a978f',1,1,15,1);if(r()<.5)crack(g,r,'#5e5b55');break;
  case T.WOOD:for(let y=0;y<16;y+=4){P_(g,((y/4+v)%2)?'#6a4a2c':'#5d4127',0,y,16,4);P_(g,'#3e2a17',0,y+3,16,1);P_(g,'#7a5836',0,y,16,1);P_(g,'#3e2a17',Math.floor(r()*16),y,1,3);}speck(g,r,['#4e3620','#735030'],12);if(r()<.3){P_(g,'#24170d',Math.floor(r()*11)+2,Math.floor(r()*3)*4,4,3);}break;
  case T.TILE:for(let y=0;y<2;y++)for(let x=0;x<2;x++)P_(g,(x+y)%2?'#85837a':'#9b998f',x*8,y*8,8,8);P_(g,'#6f6d64',0,0,16,1);P_(g,'#6f6d64',0,0,1,16);P_(g,'#6f6d64',8,0,1,16);P_(g,'#6f6d64',0,8,16,1);speck(g,r,['#6f6d64','#7a6a50','#aaa89e'],22);if(r()<.5)crack(g,r,'#5a5850');break;
  case T.SLUDGE:F('#2f5e17');for(let i=0;i<5;i++){const x=Math.floor(r()*12),y=Math.floor(r()*12);P_(g,'#3f7a1e',x,y,4+Math.floor(r()*3),2);}speck(g,r,['#4f9426','#5fae2c'],22);speck(g,r,['#9cff3c','#c6ff7a'],4);{const x=Math.floor(r()*11)+2,y=Math.floor(r()*11)+2;P_(g,'#7fd43a',x,y-1,2,1);P_(g,'#7fd43a',x-1,y,1,1);P_(g,'#7fd43a',x+2,y,1,1);P_(g,'#7fd43a',x,y+1,2,1);}break;
  case T.TOXIC:F('#5b5a2b');speck(g,r,['#4c4b22','#6a6a32','#626030'],44);speck(g,r,['#77913a','#8fb83e'],7);break;
  case T.BRICK:F('#4a2a1e');for(let y=0;y<16;y+=4){const off=((y/4)%2)?4:0;for(let x=-off;x<16;x+=8)P_(g,['#86452e','#7a3e2a','#8f4f34','#723a27'][Math.floor(r()*4)],x+1,y+1,7,3);}P_(g,'#a5674a',0,0,16,2);P_(g,'#bb7a5a',0,0,16,1);P_(g,'#2e1a12',0,15,16,1);speck(g,r,['#5e3222','#9a5a3e'],10);break;
  case T.CONC:F('#6d6b65');speck(g,r,['#63615b','#77756f','#5a5853'],40);P_(g,'#5a5853',0,0,1,16);P_(g,'#5a5853',8,2,1,14);P_(g,'#8a8882',0,0,16,2);P_(g,'#9a9892',0,0,16,1);P_(g,'#3e3c38',0,15,16,1);if(r()<.6)P_(g,'#5a5448',Math.floor(r()*12),4+Math.floor(r()*6),3,4);break;
  case T.RUBBLE:F('#7a6650');speck(g,r,['#6e5c48','#857058'],30);for(let i=0;i<6;i++){const c=['#8d8a83','#7a3e2a','#5b5751','#9a958c','#6d6b65'][Math.floor(r()*5)];const x=Math.floor(r()*14),y=Math.floor(r()*14);P_(g,'#3a3028',x,y+1,3,2);P_(g,c,x,y,2+Math.floor(r()*2),2);}break;
  case T.SFLOOR:F('#4b5557');for(let y=0;y<16;y+=2)for(let x=(y/2)%2;x<16;x+=4)P_(g,'#55605f',x,y,2,1);P_(g,'#3a4244',0,0,16,1);P_(g,'#3a4244',0,0,1,16);for(const[a,b]of[[2,2],[13,2],[2,13],[13,13]])P_(g,'#7c888a',a,b,1,1);break;
  case T.SWALL:for(let x=0;x<16;x++)P_(g,(x%4<2)?'#62717a':'#4a565c',x,0,1,16);speck(g,r,['#8a4a2a','#a05a32','#6e3a22'],14);P_(g,'#7d8c92',0,0,16,2);P_(g,'#9aa8ae',0,0,16,1);P_(g,'#2c3336',0,15,16,1);for(let x=2;x<16;x+=6)P_(g,'#aab4b8',x,3,1,1);break;
  case T.SOIL:F('#4f3520');for(let y=1;y<16;y+=4)P_(g,'#3f2a19',0,y,16,2);speck(g,r,['#5e4128','#3a2616'],24);break;
  case T.TRAIL:F('#9a7a52');for(let i=0;i<4;i++)P_(g,['#a8885e','#8e7049','#b09068','#927450'][i],Math.floor(r()*10),Math.floor(r()*12),3+Math.floor(r()*6),2+Math.floor(r()*3));speck(g,r,['#8a6c48','#a8885e','#b4946a','#7e6242'],50);for(let i=0;i<2;i++){const x=2+Math.floor(r()*11),y=1+Math.floor(r()*11);P_(g,'#7a5e3c',x,y,2,3);P_(g,'#7a5e3c',x+(i?1:0),y+3,1,1);}break;
  case T.CROSSV:drawTile(g,T.ASPH,r,v);for(let y=1;y<16;y+=5)P_(g,'#c8c4b8',2,y,12,3),P_(g,'#8a8780',2+Math.floor(r()*10),y+1,2,1);break;
  case T.CROSSH:drawTile(g,T.ASPH,r,v);for(let x=1;x<16;x+=5)P_(g,'#c8c4b8',x,2,3,12),P_(g,'#8a8780',x+1,2+Math.floor(r()*10),1,2);break;}}
function genTiles(){for(let id=0;id<=19;id++){TILEIMG[id]=[];for(let v=0;v<4;v++){const r=mulberry(id*131+v*17+3);TILEIMG[id][v]=mk(16,16,g=>drawTile(g,id,r,v));}}}

// ---------- object sprites ----------
const SPR={};
function dimmed(c){return mk(c.width,c.height,g=>{g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(10,8,6,0.45)';g.fillRect(0,0,c.width,c.height);});}
function genSprites(){
  SPR.rock=[0,1,2].map(v=>mk(16,14,g=>{shadow(g,8,11,7,2);const rx=[4,5,6][v],ry=[3,3,4][v];sblob(g,8,10-ry,rx,ry,'#77726a','#9b968d','#57534c');if(v===2){sblob(g,4,8,2,2,'#6e6a63','#8f8a82','#4f4b45');}P_(g,'#aaa59c',8-1,10-ry*2+1,2,1);}));
  const trees=[[[10,15,4,8],[4,8,2,4],[11,13,17,7],[17,7,17,3],[10,10,12,2],[14,10,17,10],[6,11,3,11]],[[10,14,3,7],[3,7,1,3],[10,12,16,5],[16,5,18,2],[10,10,9,2],[6,10,4,9],[13,8,15,8]]];
  SPR.deadtree=trees.map(br=>mk(20,30,g=>{shadow(g,10,27,6,2);const tc='#4e3a28',tl='#6b5038';
    for(const b of br){line(g,O_,b[0]+1,b[1],b[2]+1,b[3]);line(g,O_,b[0],b[1]+1,b[2],b[3]+1);line(g,O_,b[0]-1,b[1],b[2]-1,b[3]);}
    P_(g,O_,8,9,5,19);P_(g,O_,7,25,7,3);P_(g,tc,9,10,3,18);P_(g,tl,9,10,1,18);P_(g,tc,8,26,5,1);P_(g,'#3a2a1c',11,14,1,8);
    for(const b of br)line(g,tc,b[0],b[1],b[2],b[3]);}));
  SPR.stump=[mk(12,9,g=>{shadow(g,6,7,5,2);box(g,3,3,6,4,'#5a4330','#7a5c42','#3e2c1e');P_(g,'#8a6a4a',4,3,4,1);P_(g,'#6b5038',5,3,2,1);})];
  SPR.bush=[0,1].map(v=>mk(16,14,g=>{shadow(g,8,12,6,2);const r=mulberry(70+v),L=[];for(let i=0;i<15;i++){const a=-Math.PI*(.08+.84*r()),l=4+r()*6;L.push([Math.round(8+Math.cos(a)*l),Math.round(12+Math.sin(a)*l*.95)]);}
    for(const p of L)line(g,'#2a2016',8,12,p[0],p[1]+1);L.forEach((p,i)=>line(g,['#7a6440','#8f784c','#5e4c30'][i%3],8,12,p[0],p[1]));for(const p of L)if(r()<.5)P_(g,v?'#8a8a4a':'#9a7a4a',p[0],p[1]);}));
  const CARC=[['#8a4a2a','#a8603a','#5e311c'],['#4e7672','#6a938e','#33504d'],['#a89a72','#c4b78e','#7a6e50'],['#6a6e72','#8a8e92','#45484b']];
  SPR.car=CARC.map((c,v)=>mk(34,22,g=>{shadow(g,17,18,15,3);
    P_(g,O_,1,8,32,10);P_(g,c[0],2,9,30,8);P_(g,c[1],2,9,30,2);P_(g,c[2],2,15,30,2);
    P_(g,O_,8,2,17,8);P_(g,c[0],9,3,15,6);P_(g,c[1],9,3,15,1);
    P_(g,'#26313a',10,4,6,4);P_(g,'#26313a',17,4,6,4);P_(g,'#5f7682',11,4,2,1);P_(g,'#5f7682',18,5,1,1);line(g,'#8fa4ae',19,4,21,6);line(g,'#8fa4ae',21,6,20,7);
    P_(g,O_,4,15,7,5);P_(g,'#2a2624',5,16,5,3);P_(g,'#55504c',6,17,2,1);P_(g,O_,23,15,7,5);P_(g,'#2a2624',24,16,5,3);P_(g,'#55504c',25,17,2,1);
    P_(g,'#d8c88a',2,11,1,2);P_(g,'#8a2a20',31,11,1,2);P_(g,c[2],16,9,1,6);
    const r=mulberry(90+v);for(let i=0;i<16;i++)P_(g,r()<.5?'#6a3a1e':'#9a5a32',2+Math.floor(r()*30),9+Math.floor(r()*8));}));
  const barrel=(b,l,d,band,tox)=>mk(12,17,g=>{shadow(g,6,15,5,2);P_(g,O_,1,2,10,14);P_(g,b,2,3,8,12);P_(g,l,3,3,2,12);P_(g,d,8,3,2,12);P_(g,band,2,6,8,1);P_(g,band,2,11,8,1);P_(g,l,2,2,8,1);P_(g,O_,2,1,8,1);
    if(tox){P_(g,'#9cff3c',3,1,6,2);P_(g,'#9cff3c',4,3,1,4);P_(g,'#9cff3c',7,3,1,2);P_(g,'#d4ff8a',5,1,2,1);}else{P_(g,'#1c1612',5,8,2,2);P_(g,'#d8b84a',5,8,1,1);}});
  SPR.barrel=[barrel('#a07a2a','#c49a44','#6e5420','#5e4818'),barrel('#7a3a2a','#9a5040','#55261b','#3e1c14'),barrel('#3a5a7a','#527494','#263e56','#1c2e40')];
  SPR.toxbarrel=[barrel('#4a6a2a','#62883a','#30461c','#24341a',1)];
  SPR.crate=[mk(16,15,g=>{shadow(g,8,13,7,2);box(g,2,3,12,10,'#8a6236','#a87c4a','#5e4022');P_(g,'#5e4022',2,7,12,1);line(g,'#6e4c2a',3,4,12,11);P_(g,'#c49a62',3,3,10,1);P_(g,'#4a301a',3,12,10,1);})];
  SPR.scrate=[mk(16,15,g=>{shadow(g,8,13,7,2);box(g,2,3,12,10,'#7a5a36','#9a7448','#4e3620');P_(g,'#4e3620',2,7,12,1);for(const[a,b]of[[2,3],[12,3],[2,11],[12,11]]){P_(g,'#8a9094',a,b,2,2);}P_(g,'#c8b070',7,7,2,2);})];
  SPR.locker=[mk(12,21,g=>{shadow(g,6,19,5,2);box(g,1,1,10,18,'#5e6e72','#7a8c90','#3e4a4e');P_(g,'#3e4a4e',6,2,1,16);for(const y of[3,5,7]){P_(g,'#3e4a4e',2,y,3,1);P_(g,'#3e4a4e',7,y,3,1);}P_(g,'#c8b070',4,10,1,2);P_(g,'#c8b070',8,10,1,2);P_(g,'#8a4a2a',3,15,1,1);P_(g,'#8a4a2a',9,13,1,2);})];
  SPR.fridge=[mk(12,21,g=>{shadow(g,6,19,5,2);box(g,1,1,10,18,'#c9c2a8','#e0dac2','#a39c84');P_(g,'#a39c84',1,7,10,1);P_(g,'#55504c',9,3,1,3);P_(g,'#55504c',9,9,1,4);P_(g,'#8a5a30',3,14,2,1);P_(g,'#8a5a30',6,16,1,2);P_(g,'#8a5a30',2,4,1,1);})];
  SPR.cabinet=[mk(16,16,g=>{shadow(g,8,14,7,2);box(g,2,2,12,12,'#6e4a2a','#8a6236','#4a301a');P_(g,'#4a301a',2,6,12,1);P_(g,'#4a301a',2,10,12,1);for(const y of[4,8,12])P_(g,'#c8b070',7,y,2,1);})];
  SPR.toolbox=[mk(14,10,g=>{shadow(g,7,8,6,2);box(g,2,3,10,5,'#a83a2a','#c85a40','#7a2418');P_(g,O_,4,1,6,1);P_(g,O_,4,1,1,2);P_(g,O_,9,1,1,2);P_(g,'#c8b070',6,4,2,1);})];
  SPR.shelf=[0,1].map(v=>mk(16,22,g=>{shadow(g,8,20,7,2);const r=mulberry(120+v);box(g,1,1,2,19,'#5a5f62','#7a8084','#3e4244');box(g,13,1,2,19,'#5a5f62','#7a8084','#3e4244');
    for(const y of[6,12,18]){P_(g,O_,1,y-1,14,3);P_(g,'#6e7478',1,y,14,1);}for(const y of[6,12,18])for(let x=3;x<13;x+=3)if(r()<.6){const c=['#c0392b','#e8c547','#3c7fd0','#d8d0b8','#5fae3c','#a87c4a'][Math.floor(r()*6)];P_(g,O_,x,y-4,3,4);P_(g,c,x,y-3,2,3);}}));
  SPR.medcab=[mk(12,15,g=>{shadow(g,6,13,5,2);box(g,1,1,10,11,'#d8d2c0','#ece6d4','#a8a290');P_(g,'#c0392b',5,3,2,7);P_(g,'#c0392b',3,5,6,2);})];
  SPR.remains=[mk(16,10,g=>{shadow(g,8,8,7,2);P_(g,'#4e4a2e',6,4,8,4);P_(g,'#5e5a3a',6,4,8,1);P_(g,O_,1,2,6,5);P_(g,'#d8d0b8',2,3,4,3);P_(g,O_,3,4,1,1);P_(g,O_,5,4,1,1);for(const x of[8,10,12])P_(g,'#d8d0b8',x,5,1,3);P_(g,'#cfc6ab',8,8,7,1);P_(g,'#cfc6ab',14,7,1,2);})];
  SPR.scrappile=[0,1].map(v=>mk(16,12,g=>{shadow(g,8,10,7,2);box(g,2,6,5,4,'#7a7f84','#9aa0a6','#55595d');box(g,7,4,6,6,v?'#4e7672':'#8a4a2a',v?'#6a938e':'#a8603a',v?'#33504d':'#5e311c');box(g,10,7,4,3,'#6a6e72','#8a8e92','#45484b');line(g,O_,3,6,9,2);line(g,'#9aa0a6',3,5,9,1);P_(g,'#c8b070',5,8,1,1);}));
  SPR.tires=[mk(16,11,g=>{shadow(g,8,9,7,2);sblob(g,8,7,6,2,'#2a2624','#3e3a36','#1a1816');P_(g,'#0e0c0a',6,7,4,1);sblob(g,8,4,6,2,'#2a2624','#3e3a36','#1a1816');P_(g,'#0e0c0a',6,4,4,1);})];
  SPR.pump=[mk(12,24,g=>{shadow(g,6,22,5,2);box(g,2,5,8,16,'#a8322a','#c84a3a','#7a2018');box(g,2,1,8,4,'#d8d0b8','#ece6d4','#a8a290');P_(g,'#2a3a2a',4,7,4,3);P_(g,'#5fae3c',5,8,2,1);line(g,O_,10,9,11,17);P_(g,'#55595d',1,20,10,2);P_(g,'#e8c547',4,13,4,1);})];
  SPR.tent=[mk(32,22,g=>{shadow(g,16,19,14,3);for(let y=0;y<16;y++){const h=Math.round(y*.95)+1;for(let x=-h;x<=h;x++){let c=x<0?'#6b6a3a':'#55542e';if(Math.abs(x)===h)c=O_;if(x===0)c='#8a8a50';P_(g,c,16+x,3+y);}}P_(g,O_,0,19,32,1);for(let y=8;y<16;y++){const h=Math.floor((y-8)*.6);P_(g,'#1e1c12',16-h,3+y,h*2+1,1);}P_(g,O_,16,1,1,2);line(g,'#9a9070',2,19,6,12);line(g,'#9a9070',30,19,26,12);})];
  SPR.campfire=[mk(16,11,g=>{shadow(g,8,8,7,2);P_(g,'#3a3632',4,5,8,3);for(const[a,b]of[[2,6],[5,8],[9,8],[13,6],[5,4],[11,4]])sblob(g,a,b,1,1,'#7a7670','#9a968e','#55524c');line(g,'#5e4022',4,7,11,4);line(g,'#6e4c2a',4,4,11,7);})];
  SPR.lamp=[mk(12,36,g=>{P_(g,'rgba(0,0,0,.3)',3,33,6,2);P_(g,O_,4,4,3,30);P_(g,'#3a3f42',5,4,1,30);P_(g,O_,5,3,6,2);P_(g,'#4a5054',5,3,5,1);P_(g,O_,8,4,4,3);P_(g,'#2a2e30',9,5,2,1);P_(g,'#6a6040',9,6,1,1);P_(g,O_,3,32,5,3);P_(g,'#4a5054',4,32,3,2);})];
  SPR.deadcrop=[0,1].map(v=>mk(12,14,g=>{const r=mulberry(150+v);for(let i=0;i<3;i++){const x=2+i*4;line(g,O_,x+1,13,x+1,5);line(g,i%2?'#9a8a4a':'#7a6a3a',x,13,x,5);const dx=r()<.5?-1:1;line(g,'#b8a058',x,5,x+dx*2,7);P_(g,'#c8b068',x+dx*2,8);}}));
  // furniture
  SPR.workbench=[mk(20,18,g=>{shadow(g,10,16,9,2);P_(g,O_,2,8,3,8);P_(g,O_,15,8,3,8);P_(g,'#5e4022',3,9,1,7);P_(g,'#5e4022',16,9,1,7);P_(g,'#4a301a',3,12,14,1);box(g,1,5,18,4,'#8a6236','#a87c4a','#5e4022');box(g,2,2,4,3,'#6a6e72','#8a8e92','#45484b');line(g,'#9aa0a6',8,4,11,2);P_(g,'#9aa0a6',11,1,2,1);line(g,'#8a6236',13,4,15,1);P_(g,'#55595d',14,0,3,2);P_(g,'#c0392b',7,4,2,1);})];
  SPR.stove=[mk(14,24,g=>{shadow(g,7,22,6,2);P_(g,O_,9,0,4,10);P_(g,'#4a4542',10,0,2,10);box(g,1,9,12,12,'#3a3532','#55504c','#24201e');P_(g,'#24201e',3,13,8,6);P_(g,'#e07b28',4,15,6,2);P_(g,'#ffb84a',5,15,4,1);P_(g,O_,2,21,2,2);P_(g,O_,10,21,2,2);P_(g,'#6a6560',1,9,12,1);})];
  SPR.bed=[mk(16,32,g=>{shadow(g,8,30,7,2);box(g,1,1,14,28,'#5e4022','#7a5a36','#3e2a16');P_(g,'#b8a888',2,2,12,26);box(g,3,3,10,4,'#d8d0c0','#ece6d8','#a8a090',null);P_(g,'#5a6e3a',2,10,12,18);for(let y=13;y<28;y+=4)P_(g,'#6e844a',2,y,12,1);P_(g,'#46582c',2,10,12,1);P_(g,'#7a9450',2,11,12,1);})];
  SPR.purifier=[mk(14,24,g=>{shadow(g,7,22,6,2);box(g,2,5,10,15,'#3a6a9a','#5a8aba','#24486e');P_(g,'#24486e',2,9,10,1);P_(g,'#24486e',2,15,10,1);P_(g,O_,6,0,2,5);P_(g,'#9aa0a6',6,1,1,4);P_(g,'#9aa0a6',6,1,5,1);P_(g,'#d8d0c0',4,11,3,3);P_(g,'#c0392b',5,12,1,1);P_(g,'#55595d',1,20,12,2);P_(g,'#8fc8ff',10,20,1,2);})];
  SPR.collector=[mk(16,24,g=>{shadow(g,8,22,6,2);box(g,3,10,10,11,'#55656e','#6e8088','#3a464c');P_(g,'#3a464c',3,14,10,1);for(let y=2;y<10;y++){const h=7-Math.floor((y-2)*.6);P_(g,O_,8-h-1,y,h*2+2,1);P_(g,'#7a8a92',8-h,y,h*2,1);}P_(g,'#3a8ad0',5,3,6,1);P_(g,'#8fc8ff',6,3,2,1);})];
  SPR.planter=[mk(16,12,g=>{shadow(g,8,10,7,2);box(g,1,3,14,7,'#6e4a2a','#8a6236','#4a301a');P_(g,'#3f2a19',2,3,12,3);P_(g,'#2e1e10',2,5,12,1);P_(g,'#4a301a',1,7,14,1);})];
  SPR.trophy=[mk(32,26,g=>{box(g,1,1,30,23,'#5e4022','#7a5a36','#3e2a16');for(const y of[9,17,24]){P_(g,O_,1,y-1,30,2);P_(g,'#8a6236',1,y,30,1);}P_(g,'#c8b070',14,2,4,1);})];
  SPR.bag=[mk(12,11,g=>{shadow(g,6,9,5,2);sblob(g,6,6,4,3,'#8a7a4a','#a8985e','#5e5230');P_(g,O_,5,1,3,2);P_(g,'#a8985e',5,2,2,1);P_(g,'#5e5230',4,5,4,1);})];
  SPR.lostbag=[mk(12,11,g=>{shadow(g,6,9,5,2);sblob(g,6,6,4,3,'#a83a2a','#c85a40','#7a2418');P_(g,O_,5,1,3,2);P_(g,'#e8c547',5,5,2,2);})];
  for(const k of['car','crate','locker','fridge','cabinet','toolbox','shelf','medcab','remains','tent'])SPR[k+'_dim']=SPR[k].map(dimmed);
}

// ---------- item icons (8x8) ----------
const PAL={M:'#8a9a50',h:'#3e2a17',a:'#5a5550',q:'#d8d0b8',f:'#ffb84a',F:'#fff0a0',i:'#55595d',m:'#6a7a3a',z:'#24486e',k:'#1a1410',g:'#8a8f96',G:'#c4c8cc',d:'#4b4f55',r:'#a0522d',R:'#d2804a',b:'#6b4423',B:'#9c6b3c',w:'#eee8d5',y:'#e8c547',o:'#e07b28',e:'#c0392b',E:'#e86a5a',n:'#5fae3c',N:'#9cff3c',l:'#3c7fd0',L:'#8fc8ff',p:'#8e5cc2',c:'#4fd1c5',t:'#d9c08c',s:'#e0ac7a'};
const ICON_SRC={
scrap:['........','..gG....','.gGGgd..','.dgGGgg.','gGgdggGd','.gddgGd.','..dgd...','........'],
wood:['........','.....bBb','....bBBb','...bBBb.','..bBBb..','.bBBb...','bBBb....','.bb.....'],
cloth:['........','.eEEEe..','eEEEEEe.','eEeEEEEe','.eEEEeEe','..eEEEEe','...eEEe.','........'],
plastic:['........','..yyyy..','.yywwyy.','.y....y.','.yyyyyy.','.yywwyy.','..yyyy..','........'],
gear:['...gg...','.g.gg.g.','..gGGg..','ggGddGgg','ggGddGgg','..gGGg..','.g.gg.g.','...gg...'],
elec:['........','.nnnnnn.','.nyNnyn.','.nnkknn.','.nykknN.','.nnnynn.','.n.n.n..','........'],
chem:['...ww...','...ww...','...gg...','..gNNg..','.gNNNNg.','.gNwNNg.','.gggggg.','........'],
tape:['........','..gggg..','.gGGGGg.','.gGddGg.','.gGddGg.','.gGGGGg.','..gggg..','........'],
filter:['........','..dddd..','.dggggd.','.dyyyyd.','.dggggd.','.dyyyyd.','.dggggd.','..dddd..'],
beans:['........','..GGGG..','.gGGGGg.','.eeeeee.','.eyyyye.','.eeeeee.','.gGGGGg.','..gggg..'],
jerky:['........','....rr..','...rRr..','..rRr...','.rRr....','.rr.....','........','........'],
rawmeat:['........','..EEEe..','.EEwEEe.','.EEEEEe.','.eEEEEe.','..eeee..','...ww...','........'],
cookmeat:['........','..BBBb..','.BBwBBb.','.BBBBBb.','.bBBBBb.','..bbbb..','...ww...','........'],
dirtywater:['...dd...','...gg...','..btBb..','.bttttb.','.bBtttb.','.btttBb.','.bttttb.','..bbbb..'],
water:['...ll...','...gg...','..lLwl..','.lLLLLl.','.lwLLLl.','.lLLLLl.','.lLLLLl.','..llll..'],
soda:['...gg...','..eeee..','..ewwe..','..eeee..','..ewwe..','..eeee..','..eeee..','...gg...'],
dustroot:['........','...bB...','..bBtB..','.bBtBBb.','.bBBBtb.','..bBBb..','...bb...','........'],
glowberry:['...n....','..nn....','.NN.NN..','NNNNNNN.','NNwNNNN.','.NNNNN..','..NNN...','........'],
ironcorn:['.....n..','....yn..','...yyn..','..yyyn..','.yyyn...','.yyn....','.nn.....','n.......'],
dustseed:['........','.tttttt.','.tttttt.','.ttBBtt.','.ttBBtt.','.tttttt.','.tbbbbt.','........'],
glowseed:['........','.tttttt.','.tttttt.','.ttNNtt.','.ttNNtt.','.tttttt.','.tbbbbt.','........'],
cornseed:['........','.tttttt.','.tttttt.','.ttyytt.','.ttyytt.','.tttttt.','.tbbbbt.','........'],
stew:['........','.o.o....','..o.o...','.BBBBBB.','bBoeoBBb','.bBBBBb.','..bbbb..','........'],
bandage:['........','.wwwwww.','.wEwwww.','.wwwwww.','.wwwwEw.','.wwwwww.','........','........'],
medkit:['........','..dddd..','.wwwwww.','.wwEEww.','.wEEEEw.','.wwEEww.','.wwwwww.','........'],
antirad:['...ww...','..oooo..','..owwo..','..oyyo..','..owwo..','..oooo..','..oooo..','........'],
coin:['........','..oooo..','.oyyyyo.','.oywyyo.','.oyyyyo.','.oyyyyo.','..oooo..','........'],
robot:['...e....','..gggg..','..gLgL..','..gggg..','.dgGGgd.','..gGGg..','..d..d..','........'],
globe:['..LLLL..','.LwLLLL.','.LLwnnL.','.LLnnnL.','..LLLL..','..bBBb..','.bbbbbb.','........'],
record:['..kkkk..','.kdkkdk.','kkkeekkk','kdkewkdk','kkkeekkk','.kdkkdk.','..kkkk..','........'],
comic:['........','.yyyyyy.','.ylllly.','.ylwely.','.ylllly.','.ykkkky.','.yyyyyy.','........'],
badge:['...yy...','...yy...','yyyyyyyy','.yyooyy.','..yyyy..','.yy..yy.','.y....y.','........'],
watch:['...yy...','..y..y..','.yyyyyy.','yywwwwyy','ywwkwwwy','yywwkwyy','.ywwwwy.','..yyyy..'],
duck:['........','...yy...','..yykyo.','..yyyy..','.yyyyyy.','.yyyyyy.','..yyyy..','........'],
camera:['........','..kk....','.kkkkkk.','.kgLLgk.','.kLwLLk.','.kgLLgk.','.kkkkkk.','........'],
tinder:['........','...t.t..','..tqtqt.','.tqtttq.','.ttqtqt.','..tttt..','...bb...','........'],
stick:['........','......bh','.....bh.','....bh..','..bbh...','.bh.bh..','bh......','h.......'],
stone:['........','........','...gG...','..gGGg..','.gGggdg.','.gggddg.','..dddd..','........'],
match:['........','.....ee.','....ee..','...tt...','..tt....','.tt.....','tt......','........'],
flint:['........','.ddd....','dgGgd...','dGGgd.ii','.dgd.iGi','.....iGi','......ii','........'],
lens:['..gggg..','.gLLLLg.','gLwLLLLg','gLLLLLLg','.gLLLLg.','..gggg..','...bb...','...bb...'],
hide:['........','.B.BB.B.','BBBtBBBB','.BtBBBB.','.BBBBtB.','BBBBBBBB','.B.BB.B.','........'],
chitin:['........','..hBBh..','.hBtBBh.','hBBhBBBh','hBhBBhBh','.hBBBBh.','..hhhh..','........'],
tea:['........','..w.w...','...w.w..','.gggggg.','.gNnNng.','.gnNnNgg','..gggg..','........'],
bakedroot:['........','...bB...','..BtBo..','.bBoBBb.','.bBBoBb.','..bBBb..','...hh...','........'],
roastcorn:['.....h..','....oh..','...oyh..','..oyoh..','.oyoh...','.yoh....','.hh.....','h.......'],
club:['......g.','.....bGg','....bBg.','...bBh..','..bBh...','.bBh....','bBh.....','hh......'],
pipe:['......gG','.....gGg','....gGg.','...gGg..','..gGg...','.gGg....','gGg.....','gg......'],
axe:['....eee.','...eGGee','...eGGe.','...bh...','..bh....','.bh.....','bh......','h.......'],
machete:['.......G','......GG','.....GGg','....GGg.','...GGg..','..bh....','.bh.....','h.......'],
maul:['...dddd.','..dgGGgd','..dgGgd.','...dbd..','...bh...','..bh....','.bh.....','bh......'],
torch:['...F....','..fFf...','..ofo...','...e....','...b....','...bh...','...bh...','...hh...'],
lantern:['...ii...','..i..i..','.iiiiii.','.iLfFLi.','.iLFfLi.','.iiiiii.','..iiii..','........'],
splint:['.b....b.','.bw..wb.','.bwwwwb.','.b....b.','.bwwwwb.','.bw..wb.','.b....b.','........'],
antibiotics:['...gg...','..wwww..','..wllw..','..wwww..','..weew..','..wwww..','..wwww..','........'],
bedroll:['........','........','.mmmmmm.','mmMmmmMm','mmmmmmmm','.mhmmhm.','..h..h..','........'],
crown:['........','.y.y.y..','.y.y.y..','.yyyyy..','.yeyly..','.yyyyy..','........','........'],
};
const ICON={};
function genIcons(){const BK=['........','.XXXXXw.','.XqqqXw.','.XXXXXw.','.XXXXXw.','.XyyyXw.','.XXXXXw.','........'];for(const[k,c]of[['book_fire','e'],['book_cook','o'],['book_scav','y'],['book_mend','l'],['book_fight','p'],['book_garden','n'],['book_rad','N']])ICON_SRC[k]=BK.map(r=>r.replace(/X/g,c));
  for(const k in ICON_SRC){const s=ICON_SRC[k];ICON[k]=mk(10,10,g=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=s[y][x];if(c!=='.'){P_(g,'rgba(0,0,0,0.55)',x+2,y+2);}}for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=s[y][x];if(c!=='.')P_(g,PAL[c],x+1,y+1);}});}}

// ---------- characters (drawn live) ----------
function oR(x,y,w,h,col){ctx.fillStyle='#18120d';ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillStyle=col;ctx.fillRect(x,y,w,h);}
function fR(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h);}
function drawHuman(x,y,dir,fr,o){
  x=Math.round(x);y=Math.round(y);
  const fl=o.flash;const C=c=>fl?'#ffffff':c;
  ctx.fillStyle='rgba(0,0,0,0.32)';ctx.fillRect(x-5,y-1,10,2);ctx.fillRect(x-4,y-2,8,4);
  ctx.save();if(dir===2){ctx.translate(2*x,0);ctx.scale(-1,1);dir=3;}
  const la=fr===1?-1:fr===3?1:0, hunch=o.zombie?1:0;
  const jk=C(o.jacket),jl=C(o.jacketL),pa=C(o.pants),bo=C(o.boots||'#2a2018'),sk=C(o.skin),ha=C(o.hair);
  const pk=o.pack||0,pc=C(o.packCol||'#5e5a3a');
  if(dir===3){
    if(pk){oR(x-5-Math.floor(pk/2),y-12+hunch,3+Math.floor(pk/2),7+Math.min(2,pk),pc);fR(x-5-Math.floor(pk/2),y-12+hunch,3,1,C('#7a7650'));}
    oR(x-2+la,y-5,2,5,pa);fR(x-2+la,y-1,3,1,bo);oR(x,y-5,2,5-(la?1:0),pa);fR(x,y-1-(la?1:0),3,1,bo);
    oR(x-3,y-11+hunch,6,7,jk);fR(x+1,y-10+hunch,1,5,jl);fR(x-3,y-5,6,1,C('#3a2a1a'));
    const ay=o.zombie?-9:-10+(fr===1?1:fr===3?-1:0);
    if(o.zombie){oR(x,y+ay+hunch,6,2,jk);fR(x+5,y+ay+hunch,1,2,sk);}else{oR(x-1,y+ay+hunch,2,5,jk);fR(x-1,y+ay+4+hunch,2,1,sk);}
    oR(x-3,y-17+hunch,6,6,sk);fR(x-3,y-17+hunch,6,2,ha);fR(x-3,y-17+hunch,3,4,ha);fR(x+1,y-14+hunch,1,1,'#18120d');
    if(o.mask===1)fR(x-1,y-13+hunch,4,2,C('#a8603a'));
    if(o.mask===2){fR(x-1,y-13+hunch,4,2,C('#55595d'));fR(x+2,y-13+hunch,2,2,C('#5fae3c'));}
    if(o.mask===3){fR(x-1,y-15+hunch,4,2,C('#4fd1c5'));fR(x-1,y-13+hunch,4,2,C('#45484b'));fR(x+2,y-13+hunch,2,2,C('#5fae3c'));}
  } else {
    oR(x-3,y-5,2,5-(la<0?1:0),pa);fR(x-3,y-1-(la<0?1:0),2,1,bo);oR(x+1,y-5,2,5-(la>0?1:0),pa);fR(x+1,y-1-(la>0?1:0),2,1,bo);
    const as=fr===1?1:fr===3?-1:0;
    if(o.zombie){oR(x-5,y-10+hunch,2,4,jk);oR(x+3,y-10+hunch,2,4,jk);fR(x-5,y-7+hunch,2,1,sk);fR(x+3,y-7+hunch,2,1,sk);}
    else{oR(x-6,y-10+as,2,5,jk);fR(x-6,y-6+as,2,1,sk);oR(x+4,y-10-as,2,5,jk);fR(x+4,y-6-as,2,1,sk);}
    oR(x-4,y-11+hunch,8,7,jk);fR(x-4,y-5,8,1,C('#3a2a1a'));
    if(dir===0){fR(x-1,y-10+hunch,2,5,jl);if(pk){fR(x-3,y-11+hunch,1,5,pc);fR(x+2,y-11+hunch,1,5,pc);}}
    else{if(pk){oR(x-3,y-12+hunch,6,6+Math.min(3,pk),pc);fR(x-3,y-12+hunch,6,2,C('#7a7650'));fR(x-1,y-9+hunch,2,1,C('#c8b070'));}}
    oR(x-3,y-17+hunch,6,6,sk);fR(x-3,y-17+hunch,6,2,ha);fR(x-3,y-15+hunch,1,2,ha);fR(x+2,y-15+hunch,1,2,ha);
    if(dir===1){fR(x-3,y-17+hunch,6,6,ha);}
    else{fR(x-2,y-14+hunch,1,1,'#18120d');fR(x+1,y-14+hunch,1,1,'#18120d');if(o.glow){fR(x-2,y-14+hunch,1,1,'#d4ff8a');fR(x+1,y-14+hunch,1,1,'#d4ff8a');}
      if(o.mask===1)fR(x-3,y-13+hunch,6,2,C('#a8603a'));
      if(o.mask===2){fR(x-3,y-13+hunch,6,2,C('#55595d'));fR(x-1,y-12+hunch,2,2,C('#5fae3c'));}
      if(o.mask===3){fR(x-3,y-15+hunch,6,2,C('#4fd1c5'));fR(x-2,y-15+hunch,1,1,C('#c6fffa'));fR(x-3,y-13+hunch,6,2,C('#45484b'));fR(x-1,y-12+hunch,2,2,C('#5fae3c'));}}
  }
  ctx.restore();
}
function drawRat(x,y,dir,fr,fl){x=RP(x);y=RP(y);const C=c=>fl?'#fff':c;ctx.save();if(dir&1){ctx.translate(2*x,0);ctx.scale(-1,1);}
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x-5,y-1,10,2);
  const t=fr%2;fR(x-9,y-3-t,4,1,C('#c88a8a'));fR(x-11,y-4+t,2,1,C('#c88a8a'));
  oR(x-5,y-5,9,4,C('#6e5e52'));fR(x-5,y-5,9,1,C('#8a7a6a'));oR(x+3,y-6,3,3,C('#6e5e52'));fR(x+4,y-7,1,1,C('#c88a8a'));fR(x+5,y-5,1,1,C('#e03a2a'));fR(x+6,y-4,1,1,C('#c88a8a'));
  fR(x-4+(t?1:0),y-1,1,1,'#18120d');fR(x+1-(t?1:0),y-1,1,1,'#18120d');ctx.restore();}
function drawBug(x,y,dir,fr,fl){x=RP(x);y=RP(y);const C=c=>fl?'#fff':c;ctx.save();if(dir&1){ctx.translate(2*x,0);ctx.scale(-1,1);}
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x-7,y-1,14,2);const t=fr%2;
  for(let i=0;i<3;i++){const lx=x-4+i*4;fR(lx-1,y-2+(i+t)%2,1,2,'#18120d');fR(lx+1,y-2+(i+t+1)%2,1,2,'#18120d');fR(lx-2,y-(i+t)%2,1,1,'#18120d');}
  oR(x-6,y-7,11,5,C('#5a3a22'));fR(x-6,y-7,11,1,C('#8a5a32'));fR(x-3,y-7,1,5,C('#3a2414'));fR(x+1,y-7,1,5,C('#3a2414'));fR(x-5,y-6,3,1,C('#a87444'));
  oR(x+5,y-6,3,3,C('#4a2e1a'));fR(x+7,y-6,1,1,C('#e8c547'));fR(x+8,y-8-t,1,2,'#18120d');fR(x+9,y-9,1,1,'#18120d');ctx.restore();}

// ================= DEPTH / DETAIL PASS =================
const WH=14;
const WALLPAL=[{cap:'#8a4e36',capL:'#b0704e',capD:'#5e3020',mortar:'#4a2a1e',face:['#86452e','#7a3e2a','#8f4f34','#723a27']},
  {cap:'#85837c',capL:'#a8a6a0',capD:'#5a5853'},{cap:'#6e7c82',capL:'#9aa8ae',capD:'#465258'}];
const WCAP=[[],[],[]],WFACE=[[],[],[]];
function genWalls(){
  for(let ti=0;ti<3;ti++){const p=WALLPAL[ti];
    for(let m=0;m<16;m++){WCAP[ti][m]=[0,1].map(v=>mk(16,16,g=>{const r=mulberry(ti*977+m*31+v*7+5);P_(g,p.cap,0,0,16,16);
      if(ti===0){for(let y=0;y<16;y+=4)for(let x=((y/4)%2)*4-4;x<16;x+=8){P_(g,p.capL,x+1,y,6,1);P_(g,p.capD,x,y+3,8,1);}speck(g,r,['#6e3826','#a5674a','#5a2e20'],14);if(r()<.5){const x=Math.floor(r()*10)+2;P_(g,'#3a2018',x,Math.floor(r()*10)+2,3,2);}}
      else if(ti===1){speck(g,r,['#7a7872','#9a9892','#6e6c66','#8f8d86'],40);P_(g,'#6e6c66',0,8,16,1);if(r()<.4)P_(g,'#5a6040',Math.floor(r()*12),Math.floor(r()*12),3,2);}
      else{for(let y=1;y<16;y+=3)P_(g,'#62707a',0,y,16,1);for(const[a,b]of[[3,3],[12,3],[3,12],[12,12]])P_(g,'#aab4b8',a,b,1,1);speck(g,r,['#8a4a2a','#a05a32'],6);}
      if(!(m&1)){P_(g,O_,0,0,16,1);P_(g,p.capL,0,1,16,1);}
      if(!(m&4)){P_(g,p.capD,0,14,16,1);P_(g,O_,0,15,16,1);}
      if(!(m&8)){P_(g,O_,0,0,1,16);P_(g,p.capL,1,1,1,14);}
      if(!(m&2)){P_(g,p.capD,14,1,1,14);P_(g,O_,15,0,1,16);}}));}
    for(let v=0;v<3;v++){WFACE[ti][v]=[];for(let eo=0;eo<2;eo++){WFACE[ti][v][eo]=[];for(let wo=0;wo<2;wo++)WFACE[ti][v][eo][wo]=mk(16,WH,g=>{const r=mulberry(ti*313+v*41+eo*7+wo*3+11);
      if(ti===0){P_(g,p.mortar,0,0,16,WH);for(let y=0;y<WH;y+=4){const off=((y/4)%2)?4:0;for(let x=-off;x<16;x+=8){P_(g,p.face[Math.floor(r()*4)],x+1,y+1,7,Math.min(3,WH-y-1));P_(g,'#a05a3e',x+1,y+1,6,1);}}}
      else if(ti===1){P_(g,'#77756f',0,0,16,WH);speck(g,r,['#6a6862','#84827c','#5e5c56'],40,16,WH);P_(g,'#5e5c56',8,0,1,WH);P_(g,'#8a8882',0,WH-4,16,1);if(r()<.6)P_(g,'#5e5848',Math.floor(r()*12),6,2,WH-6);}
      else{for(let x=0;x<16;x++)P_(g,x%4<2?'#62717a':'#4a565c',x,0,1,WH);for(let x=1;x<16;x+=4)P_(g,'#7d8c92',x,0,1,WH);speck(g,r,['#8a4a2a','#a05a32','#6e3a22'],12,16,WH);}
      if(v===1){if(ti===0){P_(g,'#3a2418',3,2,10,9);P_(g,'#141a1e',4,3,8,7);P_(g,'#3a4a52',5,4,2,1);P_(g,'#5f7682',10,4,1,2);line(g,'#5f7682',8,6,10,9);P_(g,'#3a2418',7,3,1,7);P_(g,'#c8b8a0',3,11,10,1);}
        else if(ti===1){P_(g,'#2a2e30',3,2,10,8);P_(g,'#141618',4,3,8,6);for(let x=4;x<13;x+=2)P_(g,'#8a9094',x,2,1,8);P_(g,'#9a9892',3,10,10,1);}
        else{P_(g,'#2c3336',3,2,10,8);P_(g,'#e8c547',4,3,8,6);P_(g,'#fff0a0',5,4,3,2);P_(g,'#2c3336',7,3,1,6);P_(g,'#2c3336',4,6,8,1);P_(g,'#9aa8ae',3,10,10,1);}}
      if(v===2){if(ti===0){P_(g,'#141a1e',3,2,10,9);for(const y of[3,6,9])P_(g,'#8a6236',2,y,12,2),P_(g,'#5e4022',2,y+1,12,1);P_(g,'#c8b070',4,4,1,1);P_(g,'#c8b070',11,7,1,1);}
        else if(ti===1){line(g,'#4a4844',3,1,6,6);line(g,'#4a4844',6,6,5,11);line(g,'#4a4844',6,6,10,9);P_(g,'#8a3a2a',9,2,4,3);}
        else{P_(g,'#2c3336',5,3,6,5);for(let y=4;y<8;y+=2)P_(g,'#7d8c92',5,y,6,1);P_(g,'#8a4a2a',2,9,3,3);}}
      P_(g,'rgba(0,0,0,0.4)',0,0,16,2);P_(g,'rgba(0,0,0,0.25)',0,WH-3,16,3);
      if(eo){P_(g,'rgba(0,0,0,0.35)',12,0,4,WH);P_(g,O_,15,0,1,WH);}
      if(wo){P_(g,'rgba(255,240,200,0.10)',0,0,3,WH);P_(g,O_,0,0,1,WH);}});}}}}
// ground transitions
const GROUNDP=[];GROUNDP[T.TRAIL]=6;GROUNDP[T.RUBBLE]=1;GROUNDP[T.DIRT]=2;GROUNDP[T.TOXIC]=3;GROUNDP[T.GRASS]=4;GROUNDP[T.SAND]=5;
const EDGE=[];
function genEdges(){for(const id of[T.RUBBLE,T.DIRT,T.TOXIC,T.GRASS,T.SAND,T.TRAIL]){EDGE[id]=[];for(let d=0;d<4;d++){const r=mulberry(id*71+d*13+9);
  const mask=mk(16,16,g=>{const th=[];for(let i=0;i<16;i++)th.push(3+Math.floor(r()*3)+(i>0&&r()<.5?0:0));for(let i=1;i<15;i++)th[i]=Math.round((th[i-1]+th[i]+th[i+1])/3);
    for(let i=0;i<16;i++)for(let dd=0;dd<8;dd++){const inc=dd<th[i]-1||(dd<th[i]+1&&r()<.45);if(!inc)continue;let x,y;if(d===0){x=i;y=dd;}else if(d===1){x=15-dd;y=i;}else if(d===2){x=i;y=15-dd;}else{x=dd;y=i;}P_(g,'#000',x,y);}});
  EDGE[id][d]=mk(16,16,g=>{g.drawImage(TILEIMG[id][d],0,0);g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);});}}}
function drawDecal(g,id,X,Y,h,h2){const r=mulberry(Math.floor(h*1e9));const nat=GROUNDP[id]!==undefined;
  if(nat){if(h<.05){for(let i=0;i<3;i++){const x=X+2+Math.floor(r()*11),y=Y+2+Math.floor(r()*11);P_(g,'#3a3028',x,y+1,2,1);P_(g,['#9a958c','#7a766e','#8d8a83'][i],x,y,2,1);}}
    else if(h<.085&&id!==T.SAND){for(let i=0;i<4;i++){const x=X+4+Math.floor(r()*8),y=Y+10;P_(g,id===T.TOXIC?'#7fae3a':['#8a8a4a','#6a7a3a','#a39252'][i%3],x+i-2,y-2-Math.floor(r()*3),1,2+Math.floor(r()*3));}}
    else if(h<.095){const x=X+3+Math.floor(r()*8),y=Y+4+Math.floor(r()*8);P_(g,'#d8d0b8',x,y,5,1);P_(g,'#d8d0b8',x-1,y-1,1,3);P_(g,'#d8d0b8',x+5,y-1,1,3);}
    else if(h<.105){const x=X+3+Math.floor(r()*8),y=Y+4+Math.floor(r()*8);P_(g,'#a83a2a',x,y,2,3);P_(g,'#d8d0b8',x+1,y,1,1);P_(g,'#c8c0a8',x+4,y+2,3,2);}
    else if(h<.115&&id===T.DIRT){const x=X+8,y=Y+9;for(let yy=-2;yy<=2;yy++)for(let xx=-5;xx<=5;xx++)if(xx*xx/25+yy*yy/4<=1)P_(g,(yy<0)?'#4a3a28':'#3e3022',x+xx,y+yy);P_(g,'#7a8a92',x-2,y-1,3,1);}}
  else if(id===T.ASPH||id===T.LINEV||id===T.LINEH||id===T.CROSSV||id===T.CROSSH){if(h<.06){g.fillStyle='rgba(20,18,16,0.45)';for(let yy=-3;yy<=3;yy++)for(let xx=-6;xx<=6;xx++)if(xx*xx/36+yy*yy/9<=1)g.fillRect(X+8+xx,Y+8+yy,1,1);P_(g,'#4a3a5a',X+6,Y+7,2,1);}
    else if(h<.085){P_(g,'#1c1a18',X+4,Y+5,7,5);P_(g,'#55524c',X+4,Y+10,7,1);P_(g,'#2a2826',X+5,Y+6,5,3);}
    else if(h<.09){P_(g,'#55595d',X+4,Y+4,8,8);P_(g,'#3a3e42',X+5,Y+5,6,6);for(let i=5;i<11;i+=2)P_(g,'#55595d',X+i,Y+5,1,6);}}
  else if(id===T.WALK){if(h<.07){for(let i=0;i<3;i++)P_(g,'#7a8a3a',X+6+i*2,Y+12-i,1,3);}}
  else if(id===T.WOOD||id===T.TILE){if(h<.08){P_(g,'#d8d0b8',X+3+Math.floor(r()*8),Y+3+Math.floor(r()*8),4,3);P_(g,'#c8c0a8',X+5+Math.floor(r()*6),Y+6+Math.floor(r()*6),3,2);}
    else if(h<.11){for(let i=0;i<4;i++)P_(g,i%2?'#cfe6f0':'#8fa4ae',X+3+Math.floor(r()*10),Y+3+Math.floor(r()*10),1,1);}}}
function drawRug(g,X,Y,v){const cols=[['#7a2a22','#a8483a','#d8b870'],['#2a4a6a','#4a6a8a','#c8b880'],['#4a5a2a','#6a7a3a','#d8c890']][v%3];
  P_(g,'rgba(0,0,0,0.3)',X+1,Y+1,26,18);P_(g,cols[0],X,Y,26,18);P_(g,cols[1],X+2,Y+2,22,14);P_(g,cols[0],X+4,Y+4,18,10);P_(g,cols[2],X+12,Y+7,2,4);P_(g,cols[2],X+10,Y+8,6,2);
  for(let i=0;i<18;i+=2){P_(g,cols[2],X-1,Y+i,1,1);P_(g,cols[2],X+26,Y+i,1,1);}P_(g,'rgba(40,30,20,0.4)',X+15,Y+3,6,4);}
// procedural dead trees
function treeSpr(seed){const r=mulberry(seed);return mk(28,40,g=>{shadow(g,14,37,7,2);const segs=[];
  function br(x,y,a,l,d){const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;segs.push([x,y,x2,y2,d]);if(d<=0)return;const n=d>2?2:1+(r()<.5?1:0);for(let i=0;i<n;i++)br(x2,y2,a+(r()-.5)*1.4+(i?.5:-.5),l*(.55+r()*.25),d-1);}
  const lean=(r()-.5)*.3;br(14,37,-Math.PI/2+lean,11+r()*5,3);
  for(const s of segs){const w=s[4]>=3?3:s[4]>=2?2:1;for(let o=-1;o<=w;o++){line(g,O_,s[0]+o,s[1],s[2]+o,s[3]);}line(g,O_,s[0],s[1]-1,s[2],s[3]-1);}
  for(const s of segs){const w=s[4]>=3?3:s[4]>=2?2:1;for(let o=0;o<w;o++)line(g,o===0&&w>1?'#6b5038':'#4e3a28',s[0]+o,s[1],s[2]+o,s[3]);}
  P_(g,'#3a2a1c',14,30,1,5);for(let i=0;i<3;i++)P_(g,'#4e3a28',11+i*3,36,2,2);});}
function genExtraSprites(){
  SPR.carc_rat=[mk(16,10,g=>{shadow(g,8,8,7,2);P_(g,O_,3,3,10,5);P_(g,'#6e5e52',4,4,8,3);P_(g,'#8a7a6a',4,4,8,1);P_(g,'#8a2a20',7,5,3,2);P_(g,'#c88a8a',1,6,3,1);P_(g,'#c88a8a',12,4,2,1);P_(g,O_,10,7,1,2);P_(g,O_,6,7,1,2);})];
  SPR.carc_bug=[mk(16,11,g=>{shadow(g,8,9,7,2);sblob(g,8,6,5,3,'#5a3a22','#8a5a32','#3a2414');for(let i=0;i<3;i++){P_(g,O_,5+i*3,1,1,3);}P_(g,'#7fd43a',7,7,2,1);})];
  SPR.carc_husk=[mk(22,10,g=>{shadow(g,11,8,10,2);P_(g,O_,2,3,18,5);P_(g,'#4a4436',7,4,9,3);P_(g,'#7a8a5a',3,4,4,3);P_(g,'#3a3a32',16,4,3,3);P_(g,'#7a8a5a',9,2,3,2);P_(g,'#8a2a20',10,5,3,1);})];
  SPR.carc_glower=[mk(22,10,g=>{shadow(g,11,8,10,2);P_(g,O_,2,3,18,5);P_(g,'#2e4a22',7,4,9,3);P_(g,'#9cff3c',3,4,4,3);P_(g,'#24341a',16,4,3,3);P_(g,'#c6ff7a',4,5,1,1);})];
  SPR.ash=[mk(16,11,g=>{P_(g,'#3a3632',4,5,8,3);for(const[a,b]of[[2,6],[5,8],[9,8],[13,6],[5,4],[11,4]])sblob(g,a,b,1,1,'#6a6660','#8a867e','#4a4640');P_(g,'#55504c',6,6,4,1);P_(g,'#8a3a1a',7,5,1,1);})];
  SPR.deadtree=[11,23,37,58,71].map(treeSpr);
  SPR.table=[mk(18,16,g=>{shadow(g,9,14,8,2);P_(g,O_,2,7,2,7);P_(g,O_,14,7,2,7);P_(g,'#5e4022',3,8,1,6);P_(g,'#5e4022',14,8,1,6);box(g,1,3,16,5,'#7a5232','#9a7048','#5e4022');P_(g,'#d8d0c0',4,3,4,1);P_(g,'#c0392b',11,2,2,2);P_(g,'#e8c547',11,1,2,1);})];
  SPR.chair=[mk(10,15,g=>{shadow(g,5,13,4,1);box(g,2,1,6,6,'#6a4a2c','#8a6236','#4a301a');box(g,1,7,8,3,'#7a5232','#9a7048','#5e4022');P_(g,O_,1,10,1,4);P_(g,O_,8,10,1,4);})];
  SPR.oldbed=[mk(16,26,g=>{shadow(g,8,24,7,2);box(g,1,1,14,22,'#55595d','#7a7f84','#3a3e42');P_(g,'#a8a088',2,2,12,20);P_(g,'#8a7a5a',5,9,6,5);P_(g,'#c8c0a8',3,3,10,3);P_(g,'#6a5a3a',2,15,12,7);P_(g,'#7a6a48',2,15,12,1);})];
  SPR.couch=[mk(32,18,g=>{shadow(g,16,15,15,2);box(g,1,2,30,8,'#4e6a4a','#6a8a64','#344832');box(g,1,8,30,6,'#5e7a58','#7a9a72','#3e5a3a');box(g,0,5,3,9,'#4e6a4a','#6a8a64','#344832');box(g,29,5,3,9,'#4e6a4a','#6a8a64','#344832');P_(g,'#3e5a3a',15,9,1,5);P_(g,'#c8b070',8,10,2,1);P_(g,'#8a7a5a',20,4,4,3);})];
  SPR.tv=[mk(14,14,g=>{shadow(g,7,12,6,2);box(g,1,2,12,9,'#5a5550','#7a756e','#3a3632');P_(g,'#1a2228',3,4,7,5);P_(g,'#3a4a52',4,5,2,1);line(g,'#8fa4ae',6,5,8,8);P_(g,'#c8b070',11,5,1,1);P_(g,'#c8b070',11,7,1,1);line(g,O_,5,1,3,-1);line(g,O_,8,1,10,-1);})];
  SPR.pole=[mk(20,48,g=>{P_(g,'rgba(0,0,0,.3)',6,45,8,2);P_(g,O_,8,4,4,43);P_(g,'#5a4330',9,4,2,42);P_(g,'#7a5c42',9,4,1,42);P_(g,O_,1,6,18,3);P_(g,'#5a4330',2,7,16,1);for(const x of[2,9,16]){P_(g,O_,x,3,3,4);P_(g,'#7fb0a0',x+1,4,1,2);}P_(g,'#c8b070',9,20,2,1);})];
  SPR.hydrant=[mk(10,13,g=>{shadow(g,5,11,4,1);P_(g,O_,2,2,6,10);P_(g,'#b83a2a',3,3,4,8);P_(g,'#d85a40',3,3,1,8);P_(g,O_,1,5,8,3);P_(g,'#b83a2a',2,6,6,1);P_(g,O_,3,1,4,2);P_(g,'#d85a40',4,1,2,1);})];
  SPR.sign=[0,1].map(v=>mk(14,26,g=>{P_(g,'rgba(0,0,0,.3)',4,23,6,2);P_(g,O_,6,9,3,16);P_(g,'#8a9094',7,9,1,16);if(v){for(let y=0;y<10;y++){const w=y<5?y:9-y;P_(g,O_,6-w-1,y,w*2+3,1);}for(let y=1;y<9;y++){const w=y<5?y-1:8-y;P_(g,'#d8a830',7-w-1,y,w*2+1,1);}P_(g,O_,7,3,1,3);P_(g,O_,7,7,1,1);}else{box(g,2,1,10,8,'#a83a2a','#c85a40','#7a2418');P_(g,'#e9dfc4',4,4,6,2);P_(g,'#8a4a2a',9,2,2,2);}}));
  SPR.fence=[0,1].map(v=>mk(16,14,g=>{P_(g,'rgba(0,0,0,.25)',0,12,16,2);for(const x of[1,12])if(!(v&&x===12)){P_(g,O_,x,1,3,12);P_(g,'#7a5c3a',x+1,2,1,10);P_(g,'#9a7a52',x+1,2,1,1);}P_(g,O_,0,4,16,3);P_(g,'#8a6a44',0,5,v?9:16,1);P_(g,O_,0,8,16,3);P_(g,'#7a5c3a',0,9,16,1);if(v){line(g,'#8a6a44',10,5,14,8);}}));
}

// ---------- roofs ----------
const ROOFC=new Map(),ROOFA=new Map();
function roofCanvas(b,key,style){let c=ROOFC.get(key);if(c)return c;const w=b.w*16+4,h=b.h*16+2;const r=mulberry(ihash(b.x0,b.y0,991));
  c=mk(w,h,g=>{
    if(style==='house'){const mid=Math.floor(h*.46);const pal=[['#7a4430','#6a3a2a','#84503a','#5e3424'],['#5a3022','#4e2a1e','#62362a','#44241a']];const alt=r()<.4;
      for(let y=0;y<h;y+=4){const top=y<mid;const P2=pal[top?0:1];for(let x=-((y/4)%2)*3;x<w;x+=6){let col=P2[Math.floor(r()*4)];if(alt)col=top?['#5e5a4e','#6a665a','#54504a','#726e62'][Math.floor(r()*4)]:['#44423a','#4c4a42','#3c3a34','#504e46'][Math.floor(r()*4)];P_(g,col,x,y,5,3);P_(g,top?'rgba(255,220,180,0.12)':'rgba(0,0,0,0.15)',x,y,5,1);P_(g,'rgba(0,0,0,0.35)',x,y+3,6,1);}}
      P_(g,'rgba(0,0,0,0.25)',0,mid,w,h-mid);P_(g,O_,0,mid-1,w,2);P_(g,alt?'#8a867a':'#a5674a',0,mid-2,w,1);
      if(r()<.8){const cx=4+Math.floor(r()*(w-16)),cy=mid-12;box(g,cx,cy,8,10,'#7a3e2a','#9a5a3e','#55261b');P_(g,'#2a1810',cx+1,cy,6,2);}
      for(let i=0;i<4;i++){P_(g,'#6a7a3a',Math.floor(r()*w),Math.floor(r()*h),2,1);}}
    else if(style==='flat'){P_(g,'#5e5c56',0,0,w,h);speck(g,r,['#6e6a62','#54524c','#76726a','#4a4844'],w*h/6,w,h);for(let i=0;i<3;i++){const x=Math.floor(r()*(w-30)),y=Math.floor(r()*(h-20));P_(g,'#3a3836',x,y,10+Math.floor(r()*20),6+Math.floor(r()*10));}
      for(let i=0;i<2;i++){const x=6+Math.floor(r()*(w-24)),y=6+Math.floor(r()*(h-24));box(g,x,y,12,9,'#7a7f84','#9aa0a6','#55595d');for(let k=1;k<8;k+=2)P_(g,'#45484b',x+2,y+k,8,1);P_(g,'rgba(0,0,0,0.3)',x+1,y+9,12,3);}
      if(r()<.6){const x=Math.floor(r()*(w-20)),y=Math.floor(r()*(h-12));P_(g,'#3a4a52',x,y,14,5);P_(g,'#5f7682',x+2,y+1,6,1);}
      P_(g,'#8a8882',0,0,w,4);P_(g,'#8a8882',0,0,4,h);P_(g,'#8a8882',w-4,0,4,h);P_(g,'#6e6c66',0,h-4,w,4);P_(g,'#a8a6a0',0,0,w,1);P_(g,'rgba(0,0,0,0.25)',4,4,w-8,2);}
    else{for(let x=0;x<w;x++)P_(g,x%4<2?'#6a7880':'#56646a',x,0,1,h);for(let y=8;y<h;y+=24)P_(g,'#3e4a50',0,y,w,1);for(let y=10;y<h;y+=24)for(let x=3;x<w;x+=8)P_(g,'#aab4b8',x,y,1,1);speck(g,r,['#8a4a2a','#a05a32','#6e3a22'],60,w,h);
      sblob(g,w-30,24,10,7,'#55656e','#6e8088','#3a464c');P_(g,'#3a8ad0',w-34,22,8,2);box(g,20,h-40,24,14,'#4a5054','#6a7074','#2e3236');for(let x=22;x<44;x+=3)P_(g,'#2e3236',x,h-38,1,10);}
    if(style!=='metal'&&!b.bunker){for(let ty=1;ty<b.h-1;ty++)for(let tx=1;tx<b.w-1;tx++){if(hash(b.x0+tx,b.y0+ty,777)<.11){const x=tx*16+2,y=ty*16;g.clearRect(x+2,y+2,12,12);for(let k=0;k<14;k++){g.clearRect(x+1+Math.floor(r()*14),y+1+Math.floor(r()*14),2,2);}
      g.fillStyle='rgba(30,18,10,0.9)';for(const[a,bb,cw,ch]of[[x,y,16,1],[x,y+15,16,1],[x,y,1,16],[x+15,y,1,16]])g.fillRect(a,bb,cw,ch);if(style==='house'){P_(g,'#3e2a17',x+3,y+6,10,1);P_(g,'#3e2a17',x+7,y+2,1,12);}}}}
    P_(g,O_,0,0,w,1);P_(g,O_,0,0,1,h);P_(g,O_,w-1,0,1,h);P_(g,O_,0,h-1,w,1);P_(g,'rgba(0,0,0,0.45)',1,h-3,w-2,2);});
  ROOFC.set(key,c);return c;}
