// v10.67 procedural icons for field-crafted items that the icon pack has no art for
function lazyIcon(id,draw){Object.defineProperty(ICON,id,{configurable:true,get(){const k='_'+id;if(this[k])return this[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');draw(g);return this[k]=c;}});}
lazyIcon('spear',g=>{g.translate(64,64);g.rotate(-.78);g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(-58,10,116,10);
  g.fillStyle='#17110c';g.fillRect(-60,-6,104,12);g.fillStyle='#8a6240';g.fillRect(-58,-4,100,8);g.fillStyle='#b08560';g.fillRect(-58,-4,100,3);g.fillStyle='#5a3e26';for(let x=-40;x<30;x+=22)g.fillRect(x,-4,3,8);
  g.fillStyle='#e8dcc0';g.fillRect(24,-7,10,14);g.fillStyle='#6a4a30';g.fillRect(26,-7,3,14);
  g.fillStyle='#17110c';g.beginPath();g.moveTo(36,-14);g.lineTo(62,0);g.lineTo(36,14);g.closePath();g.fill();g.fillStyle='#9a968c';g.beginPath();g.moveTo(38,-10);g.lineTo(57,0);g.lineTo(38,10);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,0.3)';g.beginPath();g.moveTo(38,-10);g.lineTo(57,0);g.lineTo(40,-2);g.closePath();g.fill();});
lazyIcon('poultice',g=>{g.translate(64,68);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,26,40,11,0,0,7);g.fill();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,6,40,26,0,0,7);g.fill();g.fillStyle='#cdbf9c';g.beginPath();g.ellipse(0,5,37,23,0,0,7);g.fill();g.fillStyle='#e2d6b6';g.beginPath();g.ellipse(-4,0,28,15,0,0,7);g.fill();
  g.fillStyle='#3d6b2a';for(const[x,y,r]of[[-12,-2,7],[6,2,8],[-2,10,6],[14,-6,5]]){g.beginPath();g.ellipse(x,y,r,r*.7,.5,0,7);g.fill();}
  g.fillStyle='#8fe05a';for(const[x,y]of[[-14,-4],[4,0],[-4,8],[12,-8]]){g.beginPath();g.arc(x,y,2.6,0,7);g.fill();}
  g.strokeStyle='#8a7a58';g.lineWidth=3;g.beginPath();g.moveTo(-34,8);g.lineTo(34,2);g.stroke();});
lazyIcon('snare',g=>{g.translate(64,70);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,24,44,12,0,0,7);g.fill();
  g.strokeStyle='#17110c';g.lineWidth=14;g.beginPath();g.moveTo(-36,24);g.quadraticCurveTo(-40,-30,10,-50);g.stroke();g.strokeStyle='#8a6240';g.lineWidth=9;g.stroke();
  g.fillStyle='#17110c';g.fillRect(-48,20,28,12);g.fillStyle='#6e4a2c';g.fillRect(-46,22,24,8);
  g.strokeStyle='#17110c';g.lineWidth=6;g.beginPath();g.ellipse(18,16,26,12,0,0,7);g.stroke();g.strokeStyle='#c9c4b4';g.lineWidth=3;g.stroke();
  g.strokeStyle='#c9c4b4';g.lineWidth=2.5;g.beginPath();g.moveTo(10,-48);g.lineTo(18,4);g.stroke();});
lazyIcon('spiketrap',g=>{g.translate(64,70);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,22,52,15,0,0,7);g.fill();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,12,50,20,0,0,7);g.fill();g.fillStyle='#5a4630';g.beginPath();g.ellipse(0,10,46,17,0,0,7);g.fill();
  for(const[x,y,h]of[[-24,8,36],[-8,16,42],[10,10,40],[26,16,34],[0,2,38],[-16,-2,32],[18,0,30]]){g.fillStyle='#17110c';g.beginPath();g.moveTo(x-8,y+2);g.lineTo(x,y-h-2);g.lineTo(x+8,y+2);g.closePath();g.fill();g.fillStyle='#b99a6a';g.beginPath();g.moveTo(x-5,y);g.lineTo(x,y-h);g.lineTo(x+5,y);g.closePath();g.fill();g.fillStyle='#e6cf9c';g.beginPath();g.moveTo(x-5,y);g.lineTo(x,y-h);g.lineTo(x-1,y);g.closePath();g.fill();}});
lazyIcon('stoneknife',g=>{g.translate(64,64);g.rotate(-.7);g.fillStyle='rgba(0,0,0,0.3)';g.fillRect(-50,12,100,9);
  g.fillStyle='#17110c';g.fillRect(-56,-8,46,16);g.fillStyle='#7a5535';g.fillRect(-54,-6,42,12);g.fillStyle='#e8dcc0';for(let x=-50;x<-14;x+=9)g.fillRect(x,-6,4,12);
  g.fillStyle='#17110c';g.beginPath();g.moveTo(-12,-16);g.lineTo(44,-3);g.lineTo(52,6);g.lineTo(-12,16);g.closePath();g.fill();
  g.fillStyle='#a9a498';g.beginPath();g.moveTo(-10,-12);g.lineTo(42,-1);g.lineTo(48,5);g.lineTo(-10,12);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,0.3)';g.beginPath();g.moveTo(-10,-12);g.lineTo(42,-1);g.lineTo(-10,0);g.closePath();g.fill();});
lazyIcon('brazier',g=>{g.translate(64,72);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,30,40,11,0,0,7);g.fill();
  g.strokeStyle='#17110c';g.lineWidth=11;g.lineCap='round';for(const[x,y]of[[-28,30],[0,34],[28,30]]){g.beginPath();g.moveTo(x*.5,2);g.lineTo(x,y);g.stroke();}
  g.strokeStyle='#4a4640';g.lineWidth=6;for(const[x,y]of[[-28,30],[0,34],[28,30]]){g.beginPath();g.moveTo(x*.5,2);g.lineTo(x,y);g.stroke();}
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,0,46,18,0,0,7);g.fill();g.beginPath();g.moveTo(-46,0);g.quadraticCurveTo(-40,28,0,30);g.quadraticCurveTo(40,28,46,0);g.fill();
  g.fillStyle='#5a554e';g.beginPath();g.moveTo(-43,1);g.quadraticCurveTo(-37,25,0,27);g.quadraticCurveTo(37,25,43,1);g.fill();g.fillStyle='#3a3630';g.beginPath();g.ellipse(0,0,43,15,0,0,7);g.fill();
  g.fillStyle='#e07b28';g.beginPath();g.moveTo(-18,0);g.quadraticCurveTo(-14,-30,0,-52);g.quadraticCurveTo(14,-30,18,0);g.closePath();g.fill();g.fillStyle='#ffb84a';g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(-6,-18,0,-32);g.quadraticCurveTo(6,-18,9,0);g.closePath();g.fill();});
lazyIcon('raincatcher',g=>{g.translate(64,68);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,30,44,11,0,0,7);g.fill();
  g.strokeStyle='#17110c';g.lineWidth=11;g.lineCap='round';for(const x of[-34,34]){g.beginPath();g.moveTo(x,-34);g.lineTo(x*1.1,32);g.stroke();}g.strokeStyle='#8a6240';g.lineWidth=6;for(const x of[-34,34]){g.beginPath();g.moveTo(x,-34);g.lineTo(x*1.1,32);g.stroke();}
  g.fillStyle='#17110c';g.beginPath();g.moveTo(-42,-30);g.lineTo(42,-30);g.lineTo(18,2);g.lineTo(-18,2);g.closePath();g.fill();g.fillStyle='#bdb59a';g.beginPath();g.moveTo(-39,-28);g.lineTo(39,-28);g.lineTo(16,0);g.lineTo(-16,0);g.closePath();g.fill();g.fillStyle='rgba(60,50,30,0.35)';g.fillRect(-20,-24,10,18);
  g.fillStyle='#17110c';g.fillRect(-14,4,28,26);g.fillStyle='#6a8a96';g.fillRect(-12,6,24,22);g.fillStyle='#a8c4d0';g.fillRect(-12,6,24,6);});
lazyIcon('dryingrack',g=>{g.translate(64,68);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,30,50,11,0,0,7);g.fill();
  g.strokeStyle='#17110c';g.lineWidth=11;g.lineCap='round';for(const x of[-42,42]){g.beginPath();g.moveTo(x,-36);g.lineTo(x,32);g.stroke();}g.beginPath();g.moveTo(-46,-30);g.lineTo(46,-30);g.stroke();
  g.strokeStyle='#8a6240';g.lineWidth=6;for(const x of[-42,42]){g.beginPath();g.moveTo(x,-36);g.lineTo(x,32);g.stroke();}g.beginPath();g.moveTo(-46,-30);g.lineTo(46,-30);g.stroke();
  for(const x of[-24,0,24]){g.strokeStyle='#17110c';g.lineWidth=5;g.beginPath();g.moveTo(x,-30);g.lineTo(x,-18);g.stroke();g.fillStyle='#17110c';g.beginPath();g.ellipse(x,0,11,22,0,0,7);g.fill();g.fillStyle='#9a4a38';g.beginPath();g.ellipse(x,0,9,20,0,0,7);g.fill();g.fillStyle='#c0705a';g.beginPath();g.ellipse(x-2,-5,4,11,0,0,7);g.fill();}});
lazyIcon('tinalarm',g=>{g.translate(64,68);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,30,46,11,0,0,7);g.fill();
  g.strokeStyle='#17110c';g.lineWidth=11;g.lineCap='round';for(const x of[-40,40]){g.beginPath();g.moveTo(x,-26);g.lineTo(x,32);g.stroke();}g.strokeStyle='#8a6240';g.lineWidth=6;for(const x of[-40,40]){g.beginPath();g.moveTo(x,-26);g.lineTo(x,32);g.stroke();}
  g.strokeStyle='#c9c4b4';g.lineWidth=2.5;g.beginPath();g.moveTo(-40,-22);g.quadraticCurveTo(0,-4,40,-22);g.stroke();
  for(const[x,y]of[[-22,-8],[0,-3],[22,-9]]){g.strokeStyle='#c9c4b4';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+14);g.stroke();g.fillStyle='#17110c';g.fillRect(x-9,y+12,18,26);g.fillStyle='#a8a498';g.fillRect(x-7,y+14,14,22);g.fillStyle='#c8442c';g.fillRect(x-7,y+22,14,8);g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(x-7,y+14,4,22);}});
function bowl(g,col,hi){g.translate(64,70);g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,28,46,12,0,0,7);g.fill();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,0,48,20,0,0,7);g.fill();g.beginPath();g.moveTo(-48,0);g.quadraticCurveTo(-40,34,0,36);g.quadraticCurveTo(40,34,48,0);g.fill();
  g.fillStyle='#8a7a64';g.beginPath();g.moveTo(-45,1);g.quadraticCurveTo(-37,31,0,33);g.quadraticCurveTo(37,31,45,1);g.fill();g.fillStyle='#a8987e';g.beginPath();g.ellipse(0,0,45,17,0,0,7);g.fill();
  g.fillStyle=col;g.beginPath();g.ellipse(0,1,39,13,0,0,7);g.fill();g.fillStyle=hi;for(const[x,y]of[[-14,-1],[8,3],[18,-3],[-4,5]]){g.beginPath();g.ellipse(x,y,5,2.6,0,0,7);g.fill();}
  g.strokeStyle='rgba(255,255,255,0.45)';g.lineWidth=2.5;g.lineCap='round';for(const x of[-10,6,20]){g.beginPath();g.moveTo(x,-12);g.quadraticCurveTo(x+5,-26,x,-40);g.stroke();}}
lazyIcon('porridge',g=>bowl(g,'#d9b45a','#f0d98a'));
lazyIcon('broth',g=>bowl(g,'#8a5a2c','#c08a4a'));
// v10.74 icons: nail bat, chitin blade, charcoal, tonic, flatbread, jam, meat pie, solar still, cage trap, jaw trap, scrap mine
function ishadow(g,y,rx){g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(0,y,rx,rx*.26,0,0,7);g.fill();}
lazyIcon('nailbat',g=>{g.translate(64,64);g.rotate(-.75);ishadow(g,34,56);g.lineCap='round';
  g.strokeStyle='#17110c';g.lineWidth=26;g.beginPath();g.moveTo(-50,0);g.lineTo(46,0);g.stroke();g.strokeStyle='#8a6240';g.lineWidth=20;g.beginPath();g.moveTo(-50,0);g.lineTo(46,0);g.stroke();
  g.strokeStyle='#a87a50';g.lineWidth=7;g.beginPath();g.moveTo(-50,-4);g.lineTo(46,-4);g.stroke();
  g.strokeStyle='#17110c';g.lineWidth=11;g.beginPath();g.moveTo(-60,0);g.lineTo(-40,0);g.stroke();g.strokeStyle='#cbbd9c';g.lineWidth=6;g.beginPath();g.moveTo(-60,0);g.lineTo(-40,0);g.stroke();
  for(const[x,y]of[[8,-12],[24,10],[38,-11],[14,11],[30,-3]]){g.strokeStyle='#17110c';g.lineWidth=7;g.beginPath();g.moveTo(x,y*.6);g.lineTo(x,y*1.7);g.stroke();g.strokeStyle='#c9c4b4';g.lineWidth=3;g.beginPath();g.moveTo(x,y*.6);g.lineTo(x,y*1.7);g.stroke();}});
lazyIcon('chitinblade',g=>{g.translate(64,64);g.rotate(-.7);ishadow(g,34,56);
  g.fillStyle='#17110c';g.beginPath();g.moveTo(-6,-16);g.quadraticCurveTo(30,-26,64,0);g.quadraticCurveTo(30,12,-6,14);g.closePath();g.fill();
  g.fillStyle='#8a5a30';g.beginPath();g.moveTo(-4,-13);g.quadraticCurveTo(28,-22,58,0);g.quadraticCurveTo(28,9,-4,11);g.closePath();g.fill();
  g.fillStyle='#d9a860';g.beginPath();g.moveTo(-4,-13);g.quadraticCurveTo(28,-22,58,0);g.quadraticCurveTo(28,-8,-4,-4);g.closePath();g.fill();
  g.fillStyle='#17110c';g.fillRect(-14,-20,12,34);g.fillStyle='#6a4a2c';g.fillRect(-12,-18,8,30);
  g.strokeStyle='#17110c';g.lineWidth=18;g.lineCap='round';g.beginPath();g.moveTo(-18,-2);g.lineTo(-52,-2);g.stroke();g.strokeStyle='#cbbd9c';g.lineWidth=12;g.beginPath();g.moveTo(-18,-2);g.lineTo(-52,-2);g.stroke();
  g.strokeStyle='#8a7a64';g.lineWidth=2.5;for(let x=-46;x<-22;x+=7){g.beginPath();g.moveTo(x,-8);g.lineTo(x+4,4);g.stroke();}});
lazyIcon('charcoal',g=>{g.translate(64,68);ishadow(g,28,44);
  for(const[x,y,r,a]of[[-22,8,18,.3],[14,10,20,-.4],[-4,-8,17,.8],[30,-4,13,0],[-34,-6,12,.5]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#17110c';g.fillRect(-r-3,-r*.55-3,2*r+6,r*1.1+6);g.fillStyle='#2e2a28';g.fillRect(-r,-r*.55,2*r,r*1.1);g.fillStyle='#4a4644';g.fillRect(-r,-r*.55,2*r,r*.3);g.strokeStyle='#17110c';g.lineWidth=1.5;g.beginPath();g.moveTo(-r*.3,-r*.5);g.lineTo(-r*.1,r*.5);g.moveTo(r*.4,-r*.5);g.lineTo(r*.3,r*.5);g.stroke();g.restore();}});
function flask(g,col,hi){g.translate(64,68);ishadow(g,34,40);
  g.fillStyle='#17110c';g.beginPath();g.moveTo(-14,-40);g.lineTo(14,-40);g.lineTo(14,-18);g.quadraticCurveTo(44,0,40,22);g.quadraticCurveTo(36,36,0,36);g.quadraticCurveTo(-36,36,-40,22);g.quadraticCurveTo(-44,0,-14,-18);g.closePath();g.fill();
  g.fillStyle='#9ec0c8';g.beginPath();g.moveTo(-10,-38);g.lineTo(10,-38);g.lineTo(10,-16);g.quadraticCurveTo(38,0,36,21);g.quadraticCurveTo(32,32,0,32);g.quadraticCurveTo(-32,32,-36,21);g.quadraticCurveTo(-38,0,-10,-16);g.closePath();g.fill();
  g.fillStyle=col;g.beginPath();g.moveTo(-26,4);g.quadraticCurveTo(0,-4,26,4);g.quadraticCurveTo(36,12,34,22);g.quadraticCurveTo(30,30,0,30);g.quadraticCurveTo(-30,30,-34,22);g.quadraticCurveTo(-36,12,-26,4);g.fill();
  g.fillStyle=hi;g.fillRect(-24,10,6,16);g.fillStyle='#8a6240';g.fillRect(-12,-46,24,10);g.fillStyle='#a87a50';g.fillRect(-12,-46,24,4);}
lazyIcon('tonic',g=>flask(g,'#6ad04a','#c8ff9a'));
lazyIcon('flatbread',g=>{g.translate(64,68);ishadow(g,26,52);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,0,56,26,0,0,7);g.fill();g.fillStyle='#b8873c';g.beginPath();g.ellipse(0,-1,52,22,0,0,7);g.fill();g.fillStyle='#d9ab5a';g.beginPath();g.ellipse(-3,-4,44,16,0,0,7);g.fill();
  g.fillStyle='#6a4218';for(const[x,y,r]of[[-24,-4,6],[6,-10,7],[26,0,6],[-6,6,5],[14,8,5],[-34,6,4]]){g.beginPath();g.ellipse(x,y,r,r*.55,0,0,7);g.fill();}
  g.strokeStyle='rgba(255,255,255,0.4)';g.lineWidth=2.5;g.lineCap='round';for(const x of[-14,4,20]){g.beginPath();g.moveTo(x,-26);g.quadraticCurveTo(x+5,-38,x,-50);g.stroke();}});
lazyIcon('jam',g=>{g.translate(64,70);ishadow(g,32,38);
  g.fillStyle='#17110c';g.fillRect(-34,-30,68,66);g.beginPath();g.ellipse(0,36,34,8,0,0,7);g.fill();
  g.fillStyle='#b0c8cc';g.fillRect(-31,-27,62,60);g.fillStyle='#7a2a8a';g.fillRect(-29,-12,58,44);g.fillStyle='#b05ac8';g.fillRect(-29,-12,58,10);g.fillStyle='#d9a0ec';g.fillRect(-24,-4,6,22);
  g.fillStyle='#17110c';g.fillRect(-38,-44,76,18);g.fillStyle='#c8442c';g.fillRect(-35,-41,70,12);g.fillStyle='#e8644c';g.fillRect(-35,-41,70,4);
  g.fillStyle='#e9dfc4';g.fillRect(-16,-4,32,22);g.fillStyle='#8fb83e';g.beginPath();g.arc(0,7,6,0,7);g.fill();});
lazyIcon('meatpie',g=>{g.translate(64,70);ishadow(g,28,52);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,6,54,26,0,0,7);g.fill();g.beginPath();g.moveTo(-54,6);g.lineTo(-50,24);g.quadraticCurveTo(0,44,50,24);g.lineTo(54,6);g.fill();
  g.fillStyle='#8a5a28';g.beginPath();g.moveTo(-51,8);g.lineTo(-47,23);g.quadraticCurveTo(0,40,47,23);g.lineTo(51,8);g.fill();
  g.fillStyle='#c8903c';g.beginPath();g.ellipse(0,4,51,23,0,0,7);g.fill();g.fillStyle='#e0ac58';g.beginPath();g.ellipse(-4,0,40,15,0,0,7);g.fill();
  g.strokeStyle='#8a5a28';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(-22,-4);g.lineTo(-8,4);g.moveTo(6,-8);g.lineTo(22,0);g.moveTo(-6,8);g.lineTo(10,12);g.stroke();
  g.strokeStyle='rgba(255,255,255,0.4)';g.lineWidth=2.5;for(const x of[-14,6,22]){g.beginPath();g.moveTo(x,-20);g.quadraticCurveTo(x+5,-32,x,-46);g.stroke();}});
lazyIcon('waterstill',g=>{g.translate(64,70);ishadow(g,30,52);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,12,54,24,0,0,7);g.fill();g.fillStyle='#5a4a32';g.beginPath();g.ellipse(0,12,50,20,0,0,7);g.fill();g.fillStyle='#3a2e1e';g.beginPath();g.ellipse(0,14,38,14,0,0,7);g.fill();
  g.fillStyle='#17110c';g.fillRect(-12,0,24,22);g.fillStyle='#6a8a96';g.fillRect(-9,3,18,17);g.fillStyle='#a8c4d0';g.fillRect(-9,3,18,5);
  g.fillStyle='rgba(17,17,12,0.9)';g.beginPath();g.moveTo(-58,16);g.lineTo(0,-40);g.lineTo(58,16);g.lineTo(0,34);g.closePath();g.fill();
  g.fillStyle='rgba(200,225,235,0.6)';g.beginPath();g.moveTo(-54,15);g.lineTo(0,-34);g.lineTo(54,15);g.lineTo(0,30);g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,0.45)';g.beginPath();g.moveTo(-40,10);g.lineTo(-6,-22);g.lineTo(-2,-10);g.lineTo(-30,14);g.closePath();g.fill();
  g.fillStyle='#17110c';g.beginPath();g.arc(0,-38,7,0,7);g.fill();g.fillStyle='#8a6240';g.beginPath();g.arc(0,-38,4,0,7);g.fill();});
lazyIcon('cagetrap',g=>{g.translate(64,70);ishadow(g,30,52);
  g.fillStyle='#17110c';g.fillRect(-52,-26,104,60);g.fillStyle='#4a4640';g.fillRect(-48,-22,96,52);
  g.fillStyle='#1c1814';g.fillRect(-44,-18,88,44);
  g.strokeStyle='#9aa0a6';g.lineWidth=3;for(let x=-40;x<=40;x+=16){g.beginPath();g.moveTo(x,-22);g.lineTo(x,30);g.stroke();}for(let y=-10;y<=22;y+=16){g.beginPath();g.moveTo(-48,y);g.lineTo(48,y);g.stroke();}
  g.fillStyle='#17110c';g.fillRect(-56,-36,112,14);g.fillStyle='#8a6240';g.fillRect(-53,-34,106,10);g.fillStyle='#a87a50';g.fillRect(-53,-34,106,3);
  g.fillStyle='#17110c';g.fillRect(-56,28,112,12);g.fillStyle='#6a4a2c';g.fillRect(-53,30,106,8);
  g.fillStyle='#c8442c';g.beginPath();g.arc(0,8,7,0,7);g.fill();});
lazyIcon('jawtrap',g=>{g.translate(64,72);ishadow(g,26,52);g.lineCap='round';
  g.fillStyle='#17110c';g.fillRect(-52,12,104,18);g.fillStyle='#6a665e';g.fillRect(-49,14,98,12);g.fillStyle='#8a867c';g.fillRect(-49,14,98,4);
  g.strokeStyle='#17110c';g.lineWidth=16;g.beginPath();g.moveTo(-46,12);g.quadraticCurveTo(0,-62,46,12);g.stroke();
  g.strokeStyle='#8a867c';g.lineWidth=9;g.beginPath();g.moveTo(-46,12);g.quadraticCurveTo(0,-62,46,12);g.stroke();
  g.fillStyle='#17110c';for(let x=-34;x<=34;x+=17){const y=-24+Math.abs(x)*.62;g.beginPath();g.moveTo(x-7,y-8);g.lineTo(x,y+14);g.lineTo(x+7,y-8);g.fill();}
  g.fillStyle='#c9c4b4';for(let x=-34;x<=34;x+=17){const y=-24+Math.abs(x)*.62;g.beginPath();g.moveTo(x-4,y-6);g.lineTo(x,y+10);g.lineTo(x+4,y-6);g.fill();}
  g.fillStyle='#17110c';g.beginPath();g.arc(0,20,12,0,7);g.fill();g.fillStyle='#8a5a30';g.beginPath();g.arc(0,20,7,0,7);g.fill();});
lazyIcon('scrapmine',g=>{g.translate(64,72);ishadow(g,26,48);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,6,50,24,0,0,7);g.fill();g.fillRect(-50,6,100,14);g.beginPath();g.ellipse(0,20,50,22,0,0,7);g.fill();
  g.fillStyle='#4a4a3a';g.fillRect(-47,6,94,12);g.beginPath();g.ellipse(0,18,47,19,0,0,7);g.fill();g.fillStyle='#6a6a52';g.beginPath();g.ellipse(0,5,47,19,0,0,7);g.fill();
  g.fillStyle='#d8873a';g.fillRect(-47,8,94,5);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,3,22,9,0,0,7);g.fill();g.fillStyle='#c8442c';g.beginPath();g.ellipse(0,2,17,6.5,0,0,7);g.fill();
  g.strokeStyle='#17110c';g.lineWidth=6;g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(14,-30,34,-34);g.stroke();g.strokeStyle='#d8453a';g.lineWidth=3;g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(14,-30,34,-34);g.stroke();
  g.fillStyle='#c9c4b4';for(const[x,y]of[[-36,12],[-20,18],[22,18],[38,10]]){g.beginPath();g.arc(x,y,3,0,7);g.fill();}});

// v10.104 icons: specialized suits, boots & rare old-world clothing
function drawCoatIcon(g,body,hi,trim,extra){
  g.translate(64,66);ishadow(g,44,44);
  g.fillStyle='#17110c';
  g.beginPath();g.moveTo(-22,-46);g.lineTo(22,-46);g.lineTo(50,-24);g.lineTo(42,6);g.lineTo(28,0);g.lineTo(32,42);g.lineTo(-32,42);g.lineTo(-28,0);g.lineTo(-42,6);g.lineTo(-50,-24);g.closePath();g.fill();
  g.fillStyle=body;
  g.beginPath();g.moveTo(-19,-42);g.lineTo(19,-42);g.lineTo(45,-22);g.lineTo(39,1);g.lineTo(24,-5);g.lineTo(28,38);g.lineTo(-28,38);g.lineTo(-24,-5);g.lineTo(-39,1);g.lineTo(-45,-22);g.closePath();g.fill();
  g.fillStyle=hi;
  g.beginPath();g.moveTo(-18,-40);g.lineTo(-4,-40);g.lineTo(-6,36);g.lineTo(-25,36);g.lineTo(-22,-6);g.lineTo(-42,-20);g.closePath();g.fill();
  g.fillStyle=trim;g.fillRect(-3,-42,6,80);
  g.fillStyle='#17110c';g.fillRect(-10,-46,20,10);g.fillStyle=trim;g.fillRect(-8,-44,16,6);
  if(extra)extra(g);
}
function drawBootIcon(g,body,hi,sole,extra){
  g.translate(64,68);ishadow(g,36,48);
  g.fillStyle='#17110c';
  g.beginPath();g.moveTo(-26,-44);g.lineTo(14,-44);g.lineTo(14,2);g.quadraticCurveTo(46,4,48,24);g.lineTo(48,36);g.lineTo(-32,36);g.lineTo(-26,-44);g.closePath();g.fill();
  g.fillStyle=body;
  g.beginPath();g.moveTo(-22,-40);g.lineTo(10,-40);g.lineTo(10,6);g.quadraticCurveTo(40,8,43,24);g.lineTo(43,28);g.lineTo(-28,28);g.closePath();g.fill();
  g.fillStyle=hi;g.fillRect(-18,-36,10,58);
  g.fillStyle=sole;g.fillRect(-29,26,73,8);
  if(extra)extra(g);
}
lazyIcon('hazmat_suit',g=>drawCoatIcon(g,'#c6a034','#e2be52','#464a4c',g=>{
  g.fillStyle='#17110c';g.beginPath();g.arc(0,-38,16,0,7);g.fill();
  g.fillStyle='#6fa8a6';g.beginPath();g.ellipse(0,-36,11,7,0,0,7);g.fill();
  g.fillStyle='#222';g.fillRect(-26,4,52,5);g.fillStyle='#c8442c';g.fillRect(-16,-14,10,10);
}));
lazyIcon('stalker_coat',g=>drawCoatIcon(g,'#3c3a3e','#56525a','#242226',g=>{
  g.fillStyle='#2a282c';g.beginPath();g.moveTo(-28,-40);g.lineTo(0,-54);g.lineTo(28,-40);g.lineTo(18,-22);g.lineTo(-18,-22);g.closePath();g.fill();
  g.strokeStyle='#7a746c';g.lineWidth=3;g.beginPath();g.moveTo(-20,-10);g.lineTo(20,16);g.moveTo(20,-10);g.lineTo(-20,16);g.stroke();
}));
lazyIcon('lineman_suit',g=>drawCoatIcon(g,'#456076','#62829c','#c89a34',g=>{
  g.fillStyle='#d8b044';g.fillRect(-25,10,50,6);g.fillRect(-25,22,50,5);
  g.fillStyle='#e8e070';g.beginPath();g.moveTo(4,-26);g.lineTo(-8,-6);g.lineTo(2,-6);g.lineTo(-4,12);g.lineTo(12,-10);g.lineTo(2,-10);g.closePath();g.fill();
}));
lazyIcon('carapace_rig',g=>drawCoatIcon(g,'#585c4a','#787e64','#383a30',g=>{
  for(const y of[-24,-8,8,24]){g.fillStyle='#17110c';g.fillRect(-26,y,52,11);g.fillStyle='#8c9278';g.fillRect(-23,y+2,46,6);}
  g.fillStyle='#a8aeb4';g.beginPath();g.arc(-34,-20,10,0,7);g.arc(34,-20,10,0,7);g.fill();
}));
lazyIcon('flak_vest',g=>drawCoatIcon(g,'#546040','#707e56','#363c2a',g=>{
  g.fillStyle='#3a422c';g.fillRect(-22,-22,44,44);
  for(const y of[-14,0,14]){g.fillStyle='#24281c';g.fillRect(-18,y,36,7);g.fillStyle='#8a9470';g.fillRect(-16,y+1,12,4);g.fillRect(4,y+1,12,4);}
}));
lazyIcon('scav_overalls',g=>drawCoatIcon(g,'#4a5c72','#667c96','#8a6840',g=>{
  g.fillStyle='#8a6840';g.fillRect(-20,-42,8,34);g.fillRect(12,-42,8,34);
  g.fillStyle='#e0c270';g.beginPath();g.arc(-16,-14,4,0,7);g.arc(16,-14,4,0,7);g.fill();
  g.fillStyle='#344252';g.fillRect(-16,-6,32,16);g.fillRect(-24,14,16,18);g.fillRect(8,14,16,18);
}));
lazyIcon('marsh_waders',g=>drawBootIcon(g,'#4a6246','#688462','#282a24',g=>{
  g.fillStyle='#c8a03c';g.fillRect(-23,-36,34,7);g.fillRect(-20,4,30,5);
}));
lazyIcon('silent_treads',g=>drawBootIcon(g,'#7a5e44','#9c7c5e','#3e2c1e',g=>{
  g.strokeStyle='#d4c4a0';g.lineWidth=3;for(let y=-28;y<12;y+=10){g.beginPath();g.moveTo(-20,y);g.lineTo(8,y+4);g.stroke();}
}));
lazyIcon('steel_boots',g=>drawBootIcon(g,'#4c4640','#6a625a','#22201e',g=>{
  g.fillStyle='#9ea4aa';g.beginPath();g.arc(32,20,12,Math.PI,0);g.fill();
  g.fillStyle='#d0d6dc';g.beginPath();g.arc(29,17,5,0,7);g.fill();
}));
lazyIcon('firefighter_coat',g=>drawCoatIcon(g,'#7e2c24','#a63c30','#d8b648',g=>{
  g.fillStyle='#e4c64c';g.fillRect(-26,12,52,6);g.fillRect(-28,26,56,6);
  g.fillStyle='#e4c64c';g.fillRect(-44,-14,14,5);g.fillRect(30,-14,14,5);
}));
lazyIcon('ranger_jacket',g=>drawCoatIcon(g,'#485e3a','#627e50','#9a7846',g=>{
  g.fillStyle='#e4c254';g.beginPath();g.arc(13,-16,6,0,7);g.fill();
  g.fillStyle='#36482c';g.fillRect(-22,6,16,14);g.fillRect(6,6,16,14);
}));
lazyIcon('bio_scrubs',g=>drawCoatIcon(g,'#6a8c8a','#8eb0ae','#dce4e2',g=>{
  g.fillStyle='#c8442c';g.fillRect(10,-20,10,4);g.fillRect(13,-23,4,10);
  g.fillStyle='#4e6e6c';g.fillRect(-22,12,16,16);g.fillRect(6,12,16,16);
}));
lazyIcon('riot_pads',g=>drawCoatIcon(g,'#323842','#4c5462','#1c2026',g=>{
  g.fillStyle='#5c6676';g.fillRect(-22,-22,44,18);g.fillRect(-20,0,40,14);
  g.fillStyle='#8c96a4';g.fillRect(-16,-18,32,4);g.fillRect(-14,4,28,3);
  g.fillStyle='#444c58';g.beginPath();g.arc(-34,-20,10,0,7);g.arc(34,-20,10,0,7);g.fill();
}));
lazyIcon('flight_jacket',g=>drawCoatIcon(g,'#6e462c','#8e5e3c','#d8ccb0',g=>{
  g.fillStyle='#e6dac0';g.beginPath();g.ellipse(0,-40,20,9,0,0,7);g.fill();
  g.fillStyle='#c88e3a';g.fillRect(10,-18,10,8);
  g.fillStyle='#4e321e';g.fillRect(-22,8,16,14);g.fillRect(6,8,16,14);
}));

// v10.105 procedural 128px icons for all UPG clothing & gear tiers (used by the Clothing UI)
function drawCapIcon(g,body,hi,brim,extra){
  g.translate(64,68);ishadow(g,30,44);
  g.fillStyle='#17110c';g.beginPath();g.arc(-4,0,38,Math.PI,0);g.lineTo(48,14);g.quadraticCurveTo(30,24,-42,14);g.closePath();g.fill();
  g.fillStyle=body;g.beginPath();g.arc(-4,2,34,Math.PI,0);g.lineTo(30,10);g.lineTo(-38,10);g.closePath();g.fill();
  g.fillStyle=hi;g.beginPath();g.arc(-10,-4,24,Math.PI*1.1,Math.PI*1.85);g.lineTo(-8,8);g.closePath();g.fill();
  g.fillStyle=brim;g.beginPath();g.moveTo(-36,8);g.quadraticCurveTo(10,16,44,12);g.quadraticCurveTo(22,20,-38,14);g.closePath();g.fill();
  if(extra)extra(g);
}
lazyIcon('upg_head_1',g=>drawCapIcon(g,'#74644c','#948266','#4e4232',g=>{
  g.strokeStyle='#3a3022';g.lineWidth=3;g.beginPath();g.moveTo(-4,-32);g.lineTo(-4,10);g.stroke();
}));
lazyIcon('upg_head_2',g=>drawCapIcon(g,'#d4ad30','#f2d054','#987818',g=>{
  g.fillStyle='#17110c';g.fillRect(-10,-36,12,26);g.fillStyle='#e8c448';g.fillRect(-7,-33,6,20);
  g.fillStyle='#17110c';g.beginPath();g.arc(24,-10,13,0,7);g.fill();
  g.fillStyle='#98d8ff';g.beginPath();g.arc(24,-10,9,0,7);g.fill();
  g.fillStyle='#ffffff';g.beginPath();g.arc(22,-12,4,0,7);g.fill();
}));
lazyIcon('upg_head_3',g=>{g.translate(64,66);ishadow(g,36,42);
  g.fillStyle='#17110c';g.beginPath();g.arc(0,-4,40,Math.PI*.88,Math.PI*.12);g.lineTo(34,26);g.lineTo(-34,26);g.closePath();g.fill();
  g.fillStyle='#5e6670';g.beginPath();g.arc(0,-4,36,Math.PI*.9,Math.PI*.1);g.lineTo(30,22);g.lineTo(-30,22);g.closePath();g.fill();
  g.fillStyle='#808a94';g.beginPath();g.arc(-6,-10,24,Math.PI*1.05,Math.PI*1.85);g.closePath();g.fill();
  g.fillStyle='#17110c';g.fillRect(-28,-4,56,22);g.fillStyle='#5e8a86';g.fillRect(-24,-1,48,16);
  g.fillStyle='#9ac8c2';g.fillRect(-20,2,20,5);
});
lazyIcon('upg_head_4',g=>{g.translate(64,66);ishadow(g,40,42);
  g.fillStyle='#17110c';g.beginPath();g.moveTo(0,-46);g.quadraticCurveTo(40,-38,42,10);g.lineTo(36,36);g.lineTo(-36,36);g.lineTo(-42,10);g.quadraticCurveTo(-40,-38,0,-46);g.closePath();g.fill();
  g.fillStyle='#456076';g.beginPath();g.moveTo(0,-42);g.quadraticCurveTo(36,-34,37,10);g.lineTo(32,32);g.lineTo(-32,32);g.lineTo(-37,10);g.quadraticCurveTo(-36,-34,0,-42);g.closePath();g.fill();
  g.fillStyle='#62829c';g.beginPath();g.moveTo(-4,-38);g.quadraticCurveTo(-32,-28,-32,10);g.lineTo(-14,28);g.lineTo(-6,-16);g.closePath();g.fill();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,-4,22,22,0,0,7);g.fill();
  g.fillStyle='#2c3e4e';g.beginPath();g.ellipse(0,-4,17,17,0,0,7);g.fill();
  g.fillStyle='#d8b044';g.fillRect(-28,22,56,5);
});

lazyIcon('upg_mask_1',g=>{g.translate(64,66);ishadow(g,34,42);
  g.fillStyle='#17110c';g.beginPath();g.moveTo(-46,-18);g.lineTo(46,-18);g.lineTo(40,6);g.lineTo(0,36);g.lineTo(-40,6);g.closePath();g.fill();
  g.fillStyle='#8a4a2a';g.beginPath();g.moveTo(-42,-14);g.lineTo(42,-14);g.lineTo(36,4);g.lineTo(0,31);g.lineTo(-36,4);g.closePath();g.fill();
  g.fillStyle='#a85a3a';g.beginPath();g.moveTo(-38,-12);g.lineTo(10,-12);g.lineTo(-4,24);g.lineTo(-34,2);g.closePath();g.fill();
  g.strokeStyle='#e0c898';g.lineWidth=3;g.beginPath();g.moveTo(-26,-4);g.lineTo(26,-4);g.moveTo(-16,8);g.lineTo(16,8);g.stroke();
});
lazyIcon('upg_mask_2',g=>{g.translate(64,66);ishadow(g,34,40);
  g.strokeStyle='#17110c';g.lineWidth=10;g.beginPath();g.moveTo(-42,-12);g.quadraticCurveTo(0,-24,42,-12);g.stroke();
  g.strokeStyle='#44484c';g.lineWidth=5;g.stroke();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,4,30,26,0,0,7);g.fill();
  g.fillStyle='#55595d';g.beginPath();g.ellipse(0,4,26,22,0,0,7);g.fill();
  g.fillStyle='#70767a';g.beginPath();g.ellipse(-5,-2,16,13,0,0,7);g.fill();
  g.fillStyle='#17110c';g.beginPath();g.arc(24,14,15,0,7);g.fill();g.fillStyle='#7a7e82';g.beginPath();g.arc(24,14,11,0,7);g.fill();
  g.fillStyle='#c8a040';g.fillRect(15,12,18,4);
});
lazyIcon('upg_mask_3',g=>{g.translate(64,66);ishadow(g,36,44);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,-4,36,36,0,0,7);g.fill();
  g.fillStyle='#464a4e';g.beginPath();g.ellipse(0,-4,32,32,0,0,7);g.fill();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(-13,-12,12,10,0,0,7);g.ellipse(13,-12,12,10,0,0,7);g.fill();
  g.fillStyle='#5e8a86';g.beginPath();g.ellipse(-13,-12,9,7,0,0,7);g.ellipse(13,-12,9,7,0,0,7);g.fill();
  g.fillStyle='#9ac8c2';g.beginPath();g.ellipse(-15,-14,4,2.5,0,0,7);g.ellipse(11,-14,4,2.5,0,0,7);g.fill();
  for(const s of[-1,1]){g.fillStyle='#17110c';g.beginPath();g.arc(s*24,18,14,0,7);g.fill();g.fillStyle='#6c7276';g.beginPath();g.arc(s*24,18,10,0,7);g.fill();}
  g.fillStyle='#2a2e32';g.beginPath();g.arc(0,14,10,0,7);g.fill();
});

function drawCloakIcon(g,body,hi,trim,extra){
  g.translate(64,66);ishadow(g,44,44);
  g.fillStyle='#17110c';g.beginPath();g.moveTo(-20,-44);g.lineTo(20,-44);g.lineTo(46,36);g.quadraticCurveTo(0,44,-46,36);g.closePath();g.fill();
  g.fillStyle=body;g.beginPath();g.moveTo(-17,-40);g.lineTo(17,-40);g.lineTo(41,32);g.quadraticCurveTo(0,39,-41,32);g.closePath();g.fill();
  g.fillStyle=hi;g.beginPath();g.moveTo(-15,-38);g.lineTo(-2,-38);g.lineTo(-14,34);g.lineTo(-37,30);g.closePath();g.fill();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,-38,18,8,0,0,7);g.fill();
  g.fillStyle=trim;g.beginPath();g.ellipse(0,-38,13,5,0,0,7);g.fill();
  if(extra)extra(g);
}
lazyIcon('upg_cloak_1',g=>drawCloakIcon(g,'#5e706a','#7a8e86','#3e4c46',g=>{
  g.strokeStyle='#3e4c46';g.lineWidth=3;g.beginPath();g.moveTo(-28,12);g.lineTo(28,12);g.stroke();
}));
lazyIcon('upg_cloak_2',g=>drawCloakIcon(g,'#72563c','#927252','#4c3824',g=>{
  g.fillStyle='#4c3824';g.fillRect(-3,-32,6,68);
  g.fillStyle='#d8b868';for(const y of[-18,-2,14])g.fillRect(-2,y,4,4);
}));
lazyIcon('upg_cloak_3',g=>drawCloakIcon(g,'#6a6658','#888474','#46443a',g=>{
  g.fillStyle='#4e5a3e';for(const[x,y]of[[-18,-12],[12,-18],[-24,14],[6,4],[20,18],[-6,22]]){g.beginPath();g.ellipse(x,y,9,4,.4,0,7);g.fill();}
}));

lazyIcon('upg_armor_0',g=>drawCoatIcon(g,'#9a8a74','#b8a88e','#5e5244',g=>{
  g.fillStyle='#3a3026';g.fillRect(-18,12,12,6);g.fillRect(8,-12,10,5);
}));
lazyIcon('upg_armor_1',g=>drawCoatIcon(g,'#a87e3c','#d6a23c','#5e4628',g=>{
  g.strokeStyle='#6e4e24';g.lineWidth=3;for(const y of[-16,0,16]){g.beginPath();g.moveTo(-22,y);g.lineTo(22,y);g.stroke();}
}));
lazyIcon('upg_armor_2',g=>drawCoatIcon(g,'#7a5a3a','#94704a','#4a3420',g=>{
  g.fillStyle='#54402a';g.fillRect(-20,-24,40,14);g.fillStyle='#d8b868';g.fillRect(-4,-6,8,6);
}));
lazyIcon('upg_armor_3',g=>drawCoatIcon(g,'#6e7852','#94a46a','#3e442c',g=>{
  for(const y of[-22,-6,10]){g.fillStyle='#17110c';g.fillRect(-24,y,48,10);g.fillStyle='#b8c488';g.fillRect(-21,y+2,42,6);}
}));
lazyIcon('upg_armor_4',g=>drawCoatIcon(g,'#54585c','#7a7e82','#2e3236',g=>{
  g.fillStyle='#a0a4a8';g.fillRect(-22,-24,44,20);g.fillRect(-18,2,36,16);
  g.fillStyle='#d8a840';g.fillRect(-16,-14,32,4);
  g.fillStyle='#7a7e82';g.beginPath();g.arc(-34,-20,10,0,7);g.arc(34,-20,10,0,7);g.fill();
}));

function drawGloveIcon(g,body,hi,cuff,extra){
  g.translate(64,66);ishadow(g,40,36);
  g.fillStyle='#17110c';g.beginPath();g.roundRect(-26,-36,52,52,14);g.fill();g.fillRect(-22,8,44,28);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(-28,-4,14,18,-.5,0,7);g.fill();
  g.fillStyle=body;g.beginPath();g.roundRect(-22,-32,44,46,11);g.fill();g.fillRect(-18,8,36,24);
  g.fillStyle=body;g.beginPath();g.ellipse(-26,-4,10,14,-.5,0,7);g.fill();
  g.fillStyle=hi;g.fillRect(-16,-28,12,34);
  g.fillStyle=cuff;g.fillRect(-20,12,40,18);
  if(extra)extra(g);
}
lazyIcon('upg_gloves_1',g=>drawGloveIcon(g,'#c0b294','#ddd2b8','#8a7e64',g=>{
  g.strokeStyle='#7a6e56';g.lineWidth=3;for(const y of[-14,0,16]){g.beginPath();g.moveTo(-20,y);g.lineTo(20,y+4);g.stroke();}
}));
lazyIcon('upg_gloves_2',g=>drawGloveIcon(g,'#7a5a3a','#94704a','#54402a',g=>{
  g.fillStyle='#c8a050';g.fillRect(-14,18,28,4);
}));
lazyIcon('upg_gloves_3',g=>drawGloveIcon(g,'#788450','#9ca870','#4e5632',g=>{
  g.fillStyle='#b8c488';g.fillRect(-16,-22,32,8);g.fillRect(-16,-8,32,8);
}));
lazyIcon('upg_gloves_4',g=>drawGloveIcon(g,'#646a70','#888e94','#404448',g=>{
  g.fillStyle='#c8a040';g.fillRect(-18,-20,36,6);g.fillStyle='#b8c0c8';g.fillRect(-14,16,28,8);
}));

function drawBeltIcon(g,body,hi,buckle,extra){
  g.translate(64,66);ishadow(g,28,48);
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,0,48,22,0,0,7);g.fill();
  g.fillStyle=body;g.beginPath();g.ellipse(0,0,44,18,0,0,7);g.fill();
  g.fillStyle='#17110c';g.beginPath();g.ellipse(0,-2,30,10,0,0,7);g.fill();
  g.fillStyle=hi;g.fillRect(-38,6,76,5);
  g.fillStyle='#17110c';g.fillRect(-14,4,28,20);g.fillStyle=buckle;g.fillRect(-11,7,22,14);g.fillStyle='#17110c';g.fillRect(-6,10,12,8);
  if(extra)extra(g);
}
lazyIcon('upg_belt_1',g=>drawBeltIcon(g,'#a08664','#c0a482','#76603e',g=>{
  g.strokeStyle='#5a462c';g.lineWidth=3;for(let x=-30;x<=30;x+=10){g.beginPath();g.moveTo(x,4);g.lineTo(x+5,18);g.stroke();}
}));
lazyIcon('upg_belt_2',g=>drawBeltIcon(g,'#6e4a2c','#8a6040','#d8b868',g=>{
  for(const x of[-34,20]){g.fillStyle='#17110c';g.fillRect(x,4,16,22);g.fillStyle='#7a5a3a';g.fillRect(x+2,6,12,18);}
}));
lazyIcon('upg_belt_3',g=>drawBeltIcon(g,'#54402a','#7a5a3a','#e0c270',g=>{
  for(const x of[-36,-22,12,26]){g.fillStyle='#17110c';g.fillRect(x,-2,12,24);g.fillStyle='#8a6440';g.fillRect(x+2,0,8,20);g.fillStyle='#e0c270';g.fillRect(x+3,4,6,4);}
}));

function drawPackIcon(g,body,hi,strap,bedroll){
  g.translate(64,66);ishadow(g,44,40);
  if(bedroll){g.fillStyle='#17110c';g.beginPath();g.roundRect(-36,-48,72,20,9);g.fill();g.fillStyle='#5e6a3e';g.beginPath();g.roundRect(-33,-45,66,14,7);g.fill();g.fillStyle='#7a8456';g.fillRect(-30,-44,60,5);}
  g.fillStyle='#17110c';g.beginPath();g.roundRect(-36,-32,72,72,14);g.fill();
  g.fillStyle=body;g.beginPath();g.roundRect(-32,-28,64,64,11);g.fill();
  g.fillStyle=hi;g.beginPath();g.roundRect(-32,-28,64,26,10);g.fill();
  g.fillStyle=strap;g.fillRect(-20,-28,8,64);g.fillRect(12,-28,8,64);
  g.fillStyle='#e0c270';g.fillRect(-20,-4,8,6);g.fillRect(12,-4,8,6);
  g.fillStyle='#17110c';g.fillRect(-22,8,44,24);g.fillStyle=body;g.fillRect(-19,11,38,18);
}
lazyIcon('upg_pack_0',g=>drawPackIcon(g,'#7a684a','#988260','#4e3e28',false));
lazyIcon('upg_pack_1',g=>drawPackIcon(g,'#6b5a3a','#86704c','#46361f',false));
lazyIcon('upg_pack_2',g=>drawPackIcon(g,'#7a5a3a','#94704a','#4a3420',true));
lazyIcon('upg_pack_3',g=>drawPackIcon(g,'#5e6a50','#7a8a68','#3e4636',true));
lazyIcon('upg_pack_4',g=>drawPackIcon(g,'#4a5442','#66745a','#2c3228',true));

lazyIcon('upg_boots_0',g=>drawBootIcon(g,'#6e5a46','#8a725a','#2e241c'));
lazyIcon('upg_boots_1',g=>drawBootIcon(g,'#7a664c','#9a8264','#382c22',g=>{
  g.strokeStyle='#cbbd9c';g.lineWidth=4;for(const y of[-24,-10,4]){g.beginPath();g.moveTo(-20,y);g.lineTo(10,y+4);g.stroke();}
}));
lazyIcon('upg_boots_2',g=>drawBootIcon(g,'#6e4a30','#8a6040','#2a1c12',g=>{
  g.fillStyle='#a08664';g.fillRect(-22,-36,32,8);
}));
lazyIcon('upg_boots_3',g=>drawBootIcon(g,'#5a6448','#788460','#24281e',g=>{
  g.fillStyle='#9ea4aa';g.fillRect(-22,-34,32,6);g.fillRect(14,16,28,6);
}));

function gearTierIcon(k,lv){
  if(lv<=0&&k!=='pack'&&k!=='armor'&&k!=='boots')return null;
  return ICON['upg_'+k+'_'+lv]||null;
}

// ================= v10.132 HIGH-DETAIL RARE & LEGENDARY LOOT ICONS =================
// 1. Alloy Plate (Rare): beveled titanium-steel plate with brushed grain, recessed hex bolts, machined slots & subtle wear
lazyIcon('alloy',g=>{
  g.translate(64,66);ishadow(g,36,52);
  g.save();g.rotate(-0.14);
  // 3D plate thickness (bottom-right bevel)
  g.fillStyle='#14100d';
  g.beginPath();g.moveTo(-48,-24);g.lineTo(38,-34);g.lineTo(52,-20);g.lineTo(52,22);g.lineTo(-34,34);g.lineTo(-50,18);g.closePath();g.fill();
  g.fillStyle='#3c464e';
  g.beginPath();g.moveTo(-46,16);g.lineTo(-32,30);g.lineTo(48,20);g.lineTo(48,12);g.lineTo(-34,22);g.closePath();g.fill();
  // Main top face with metallic brushed gradient
  const mg=g.createLinearGradient(-46,-30,48,24);
  mg.addColorStop(0,'#8ea4b2');mg.addColorStop(0.28,'#c6d6df');mg.addColorStop(0.5,'#7a8e9c');mg.addColorStop(0.75,'#a8bcc8');mg.addColorStop(1,'#5b6c78');
  g.fillStyle=mg;
  g.beginPath();g.moveTo(-44,-22);g.lineTo(36,-30);g.lineTo(48,-18);g.lineTo(46,14);g.lineTo(-34,24);g.lineTo(-46,12);g.closePath();g.fill();
  // Inner recessed panel
  const ig=g.createLinearGradient(-32,-16,34,12);
  ig.addColorStop(0,'#536470');ig.addColorStop(0.5,'#7f94a2');ig.addColorStop(1,'#9ab0be');
  g.fillStyle=ig;
  g.beginPath();g.moveTo(-34,-14);g.lineTo(28,-20);g.lineTo(36,-12);g.lineTo(34,6);g.lineTo(-26,14);g.lineTo(-34,6);g.closePath();g.fill();
  // Brushed metal streaks
  g.strokeStyle='rgba(255,255,255,0.22)';g.lineWidth=1.4;
  for(let i=-22;i<=12;i+=4){g.beginPath();g.moveTo(-34,i);g.lineTo(36,i-5);g.stroke();}
  // Machined lightening ribs
  for(const x of[-14,2,18]){
    g.fillStyle='#242c32';g.beginPath();g.roundRect(x,-10,8,16,3);g.fill();
    g.fillStyle='#a8bcc8';g.fillRect(x+6,-9,1.5,14);
  }
  // Corner hex bolts with specular glint
  for(const[bx,by]of[[-36,-16],[30,-22],[38,8],[-28,16]]){
    g.fillStyle='#1c2226';g.beginPath();g.arc(bx,by,5.2,0,7);g.fill();
    g.fillStyle='#9eb2be';g.beginPath();g.arc(bx,by,3.8,0,7);g.fill();
    g.fillStyle='#3c464e';g.beginPath();g.arc(bx+0.6,by+0.6,1.6,0,7);g.fill();
    g.fillStyle='#eef6fa';g.beginPath();g.arc(bx-1.4,by-1.4,1.1,0,7);g.fill();
  }
  // Subtle wasteland scratches & rust fleck
  g.strokeStyle='rgba(240,250,255,0.55)';g.lineWidth=1.5;
  g.beginPath();g.moveTo(-40,-20);g.lineTo(34,-28);g.stroke();
  g.strokeStyle='rgba(40,26,18,0.45)';g.lineWidth=1.2;
  g.beginPath();g.moveTo(-22,2);g.lineTo(-8,-6);g.moveTo(12,8);g.lineTo(26,4);g.stroke();
  g.fillStyle='rgba(150,82,42,0.35)';g.beginPath();g.ellipse(28,-16,6,3,.2,0,7);g.fill();
  g.restore();
});

// 2. Kevlar Weave (Rare): folded ballistic aramid cloth bolt with crisp diagonal weave, stitching & tactical spec tag
lazyIcon('kevlar',g=>{
  g.translate(64,66);ishadow(g,36,48);
  // Bottom folded layer
  g.fillStyle='#14100d';g.beginPath();g.roundRect(-48,-10,96,44,10);g.fill();
  g.fillStyle='#3b4238';g.beginPath();g.roundRect(-44,-6,88,36,8);g.fill();
  // Fold crease shadow
  g.fillStyle='#1f241d';g.fillRect(-44,-6,88,10);
  // Top folded ballistic bolt
  g.fillStyle='#14100d';g.beginPath();g.roundRect(-46,-38,92,46,10);g.fill();
  const kg=g.createLinearGradient(-42,-36,42,8);
  kg.addColorStop(0,'#6d7a64');kg.addColorStop(0.45,'#55614e');kg.addColorStop(1,'#3a4335');
  g.fillStyle=kg;g.beginPath();g.roundRect(-42,-34,84,38,8);g.fill();
  // Crisp diagonal aramid cross-hatch weave (clipped to top bolt)
  g.save();g.beginPath();g.roundRect(-40,-32,80,34,6);g.clip();
  g.strokeStyle='rgba(218,204,152,0.28)';g.lineWidth=2.4;
  for(let i=-80;i<=80;i+=9){g.beginPath();g.moveTo(i,-36);g.lineTo(i+40,8);g.stroke();}
  g.strokeStyle='rgba(20,24,18,0.42)';g.lineWidth=2.2;
  for(let i=-80;i<=80;i+=9){g.beginPath();g.moveTo(i+40,-36);g.lineTo(i,8);g.stroke();}
  // Specular fold sheen
  const sg=g.createLinearGradient(-40,-34,-40,4);
  sg.addColorStop(0,'rgba(255,250,220,0.22)');sg.addColorStop(0.35,'rgba(255,250,220,0.03)');sg.addColorStop(1,'rgba(0,0,0,0.28)');
  g.fillStyle=sg;g.fillRect(-42,-34,84,38);
  g.restore();
  // Reinforced double hem stitching
  g.strokeStyle='#cbb874';g.lineWidth=1.8;g.setLineDash([4,3]);
  g.strokeRect(-38,-30,76,30);g.setLineDash([]);
  // Heavy nylon binding straps holding the bolt
  for(const sx of[-24,18]){
    g.fillStyle='#14100d';g.fillRect(sx-2,-39,12,73);
    g.fillStyle='#2a2e28';g.fillRect(sx,-37,8,69);
    g.fillStyle='#4a5046';g.fillRect(sx+1,-37,2.5,69);
  }
  // Tactical gold/amber spec tag pinned on front
  g.fillStyle='#14100d';g.beginPath();g.roundRect(4,-22,30,18,3);g.fill();
  g.fillStyle='#d8a83c';g.beginPath();g.roundRect(6,-20,26,14,2);g.fill();
  g.fillStyle='#221c12';g.fillRect(9,-16,14,2.5);g.fillRect(9,-11,20,2.2);
});

// 3. Pre-War Core (Legendary): heavy cylindrical micro-fusion cell with glowing plasma sight glass, copper endcaps & hazard band
lazyIcon('core',g=>{
  g.translate(64,66);ishadow(g,42,40);
  // Subtle ambient golden-cyan energy halo
  const halo=g.createRadialGradient(0,-2,6,0,-2,48);
  halo.addColorStop(0,'rgba(255,212,92,0.34)');halo.addColorStop(0.55,'rgba(84,218,238,0.14)');halo.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=halo;g.beginPath();g.arc(0,-2,48,0,7);g.fill();
  // Outer silhouette
  g.fillStyle='#120e0b';g.beginPath();g.roundRect(-30,-48,60,92,12);g.fill();
  // Copper-bronze top & bottom endcaps
  const cg=g.createLinearGradient(-28,0,28,0);
  cg.addColorStop(0,'#6e421e');cg.addColorStop(0.32,'#d49552');cg.addColorStop(0.65,'#9a5e2c');cg.addColorStop(1,'#4a2a12');
  g.fillStyle=cg;
  g.beginPath();g.roundRect(-26,-44,52,18,7);g.fill();
  g.beginPath();g.roundRect(-26,22,52,18,7);g.fill();
  // Top terminal dome
  g.fillStyle='#120e0b';g.beginPath();g.roundRect(-14,-54,28,12,4);g.fill();
  g.fillStyle='#e2b464';g.beginPath();g.roundRect(-11,-51,22,7,3);g.fill();
  // Gunmetal housing cylinder
  const bg=g.createLinearGradient(-26,0,26,0);
  bg.addColorStop(0,'#283036');bg.addColorStop(0.3,'#586670');bg.addColorStop(0.7,'#38424a');bg.addColorStop(1,'#1c2226');
  g.fillStyle=bg;g.fillRect(-26,-26,52,48);
  // Cooling ribs along sides
  g.fillStyle='#181e22';
  for(let y=-22;y<=16;y+=7){g.fillRect(-26,y,8,3.2);g.fillRect(18,y,8,3.2);}
  // Glowing plasma sight-glass window
  g.fillStyle='#10181c';g.beginPath();g.roundRect(-15,-21,30,38,6);g.fill();
  const pg=g.createRadialGradient(0,-2,2,0,-2,20);
  pg.addColorStop(0,'#fffbe0');pg.addColorStop(0.38,'#ffd44a');pg.addColorStop(0.75,'#3cd4e8');pg.addColorStop(1,'#145c72');
  g.fillStyle=pg;g.beginPath();g.roundRect(-12,-18,24,32,4);g.fill();
  // Plasma core rings inside glass
  g.strokeStyle='rgba(255,255,255,0.65)';g.lineWidth=1.8;
  g.beginPath();g.moveTo(-10,-6);g.lineTo(10,-6);g.moveTo(-10,4);g.lineTo(10,4);g.stroke();
  // Specular glass streak
  g.fillStyle='rgba(255,255,255,0.55)';g.beginPath();g.roundRect(-9,-15,4,26,2);g.fill();
  // Yellow-black hazard band on bottom cap
  g.save();g.beginPath();g.rect(-24,25,48,7);g.clip();
  g.fillStyle='#e8b838';g.fillRect(-24,25,48,7);
  g.fillStyle='#181410';for(let x=-28;x<30;x+=10){g.beginPath();g.moveTo(x,25);g.lineTo(x+5,25);g.lineTo(x+2,32);g.lineTo(x-3,32);g.fill();}
  g.restore();
  // Corner rivets
  g.fillStyle='#f0d08a';
  for(const[rx,ry]of[[-20,-36],[20,-36],[-20,35],[20,35]]){g.beginPath();g.arc(rx,ry,2.2,0,7);g.fill();}
});

// 4. Ballistic Plate (Legendary): shooter's-cut ceramic-composite SAPI armor plate with chamfered edges & stenciled markings
lazyIcon('bplate',g=>{
  g.translate(64,66);ishadow(g,44,40);
  const path=(s)=>{
    g.beginPath();g.moveTo(-22*s,-46*s);g.lineTo(22*s,-46*s);g.lineTo(38*s,-22*s);g.lineTo(38*s,34*s);
    g.quadraticCurveTo(38*s,44*s,28*s,44*s);g.lineTo(-28*s,44*s);g.quadraticCurveTo(-38*s,44*s,-38*s,34*s);
    g.lineTo(-38*s,-22*s);g.closePath();
  };
  // Outer silhouette + cordura nylon wrap
  g.fillStyle='#120e0b';path(1.06);g.fill();
  g.fillStyle='#2a2e2c';path(1.0);g.fill();
  // Chamfered ceramic composite face
  const fg=g.createLinearGradient(-34,-42,34,42);
  fg.addColorStop(0,'#586266');fg.addColorStop(0.35,'#434b4f');fg.addColorStop(0.75,'#32383c');fg.addColorStop(1,'#22262a');
  g.fillStyle=fg;path(0.9);g.fill();
  // Top highlight bevel
  g.strokeStyle='rgba(200,220,232,0.35)';g.lineWidth=2;
  g.beginPath();g.moveTo(-19,-40);g.lineTo(19,-40);g.lineTo(33,-19);g.stroke();
  // Composite trauma grid lines
  g.strokeStyle='rgba(15,18,20,0.45)';g.lineWidth=1.5;
  g.beginPath();g.moveTo(-32,-12);g.lineTo(32,-12);g.moveTo(-32,18);g.lineTo(32,18);g.stroke();
  // Gold military emblem & stenciled stripe
  g.fillStyle='#e8b838';g.fillRect(-26,-22,52,4);
  // Stenciled chevron shield icon in center
  g.strokeStyle='#e8b838';g.lineWidth=3.2;g.lineJoin='round';
  g.beginPath();g.moveTo(-12,-4);g.lineTo(0,-12);g.lineTo(12,-4);g.lineTo(12,8);g.lineTo(0,15);g.lineTo(-12,8);g.closePath();g.stroke();
  g.fillStyle='#f4d474';g.beginPath();g.arc(0,2,3.5,0,7);g.fill();
  // Stencil serial bars at bottom
  g.fillStyle='rgba(232,184,56,0.75)';g.fillRect(-20,24,18,3);g.fillRect(2,24,18,3);g.fillRect(-14,30,28,2.5);
  // Subtle impact scuff mark
  g.strokeStyle='rgba(220,230,238,0.45)';g.lineWidth=1.8;
  g.beginPath();g.moveTo(14,-6);g.lineTo(24,-10);g.moveTo(18,-2);g.lineTo(26,-5);g.stroke();
});

// 5. Spice Tin (Rare): vintage embossed crimson-and-cream enamel spice tin with brass sifter lid & botanical emblem
lazyIcon('spices',g=>{
  g.translate(64,66);ishadow(g,42,36);
  // Tin silhouette
  g.fillStyle='#160f0b';g.beginPath();g.roundRect(-34,-44,68,86,8);g.fill();
  // Tin body (vintage crimson-rust enamel gradient)
  const tg=g.createLinearGradient(-30,0,30,0);
  tg.addColorStop(0,'#7e2418');tg.addColorStop(0.28,'#c8422c');tg.addColorStop(0.72,'#a43020');tg.addColorStop(1,'#5e1810');
  g.fillStyle=tg;g.beginPath();g.roundRect(-30,-28,60,66,5);g.fill();
  // Brass embossed lid
  const lg=g.createLinearGradient(-32,0,32,0);
  lg.addColorStop(0,'#8a6828');lg.addColorStop(0.35,'#e8c86a');lg.addColorStop(0.7,'#b8923c');lg.addColorStop(1,'#6a4e1c');
  g.fillStyle=lg;g.beginPath();g.roundRect(-32,-41,64,15,5);g.fill();
  g.fillStyle='#f8e4a4';g.fillRect(-28,-39,56,3);
  // Top sifter cap knob
  g.fillStyle='#160f0b';g.beginPath();g.roundRect(-14,-48,28,9,3);g.fill();
  g.fillStyle='#d8b454';g.beginPath();g.roundRect(-11,-46,22,5,2);g.fill();
  // Vintage cream paper/enamel label with gold border
  g.fillStyle='#e6d6b0';g.beginPath();g.roundRect(-23,-18,46,46,4);g.fill();
  g.strokeStyle='#c89e40';g.lineWidth=2.4;g.strokeRect(-20,-15,40,40);
  // Botanical leaf/pepper emblem
  g.fillStyle='#4a7a2e';
  g.beginPath();g.ellipse(-6,2,7,3.5,-0.5,0,7);g.fill();
  g.beginPath();g.ellipse(6,2,7,3.5,0.5,0,7);g.fill();
  g.fillStyle='#c83c24';g.beginPath();g.arc(0,-4,5.5,0,7);g.fill();
  g.fillStyle='#f07850';g.beginPath();g.arc(-1.5,-5.5,2,0,7);g.fill();
  // Label text lines
  g.fillStyle='#4a2c1c';g.fillRect(-14,12,28,3);g.fillRect(-10,18,20,2.5);
  // Subtle paint chip & vertical specular highlight
  g.fillStyle='rgba(255,248,220,0.28)';g.fillRect(-26,-26,6,62);
  g.fillStyle='#7e7a74';g.beginPath();g.arc(24,28,3.5,0,7);g.fill();
});

// 6. Wild Honey (Rare): faceted glass mason jar filled with glowing amber honey, submerged honeycomb & waxed twine lid
lazyIcon('honey',g=>{
  g.translate(64,68);ishadow(g,38,38);
  // Outer silhouette
  g.fillStyle='#160f0b';
  g.beginPath();g.roundRect(-34,-26,68,66,14);g.fill();
  g.beginPath();g.roundRect(-24,-42,48,20,6);g.fill();
  // Glass outer rim
  g.fillStyle='#b8d0d4';g.beginPath();g.roundRect(-30,-23,60,60,12);g.fill();
  // Rich golden-amber honey body
  const hg=g.createRadialGradient(-6,4,4,0,8,34);
  hg.addColorStop(0,'#ffe478');hg.addColorStop(0.45,'#e89c22');hg.addColorStop(0.85,'#b86410');hg.addColorStop(1,'#7c3c08');
  g.fillStyle=hg;g.beginPath();g.roundRect(-27,-16,54,50,10);g.fill();
  // Honey meniscus surface shine
  g.fillStyle='#ffd862';g.beginPath();g.ellipse(0,-15,24,5,0,0,7);g.fill();
  // Submerged honeycomb hex cells visible inside
  g.strokeStyle='rgba(120,58,8,0.45)';g.lineWidth=1.8;
  for(const[hx,hy]of[[-10,6],[2,12],[12,4],[-2,20]]){
    g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;const px=hx+Math.cos(a)*6.5,py=hy+Math.sin(a)*6.5;i?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.stroke();
  }
  // Parchment label on jar
  g.fillStyle='#efe2be';g.beginPath();g.roundRect(-18,-4,36,22,3);g.fill();
  g.strokeStyle='#b88428';g.lineWidth=1.6;g.strokeRect(-16,-2,32,18);
  g.fillStyle='#d88c1a';g.beginPath();g.arc(0,5,5,0,7);g.fill();
  g.fillStyle='#5c3a14';g.fillRect(-10,12,20,2);
  // Crisp glass specular reflections
  g.fillStyle='rgba(255,255,240,0.55)';g.beginPath();g.roundRect(-24,-12,5,36,2.5);g.fill();
  g.fillStyle='rgba(255,255,240,0.3)';g.beginPath();g.roundRect(18,-10,3.5,28,2);g.fill();
  // Waxed cloth lid + tied twine bow
  g.fillStyle='#160f0b';g.beginPath();g.roundRect(-28,-46,56,22,8);g.fill();
  g.fillStyle='#cbb88c';g.beginPath();g.roundRect(-25,-43,50,16,6);g.fill();
  g.fillStyle='#e6d8b4';g.beginPath();g.roundRect(-22,-42,44,6,3);g.fill();
  g.strokeStyle='#8a5828';g.lineWidth=3.5;g.beginPath();g.moveTo(-26,-28);g.lineTo(26,-28);g.stroke();
  g.fillStyle='#a87038';g.beginPath();g.arc(0,-28,4,0,7);g.fill();
});

// 7. Military MRE (Legendary): vacuum-sealed olive-tan foil ration pouch with crimped edges, tear notch & stenciled military label
lazyIcon('mre',g=>{
  g.translate(64,66);ishadow(g,42,44);
  g.save();g.rotate(-0.06);
  // Outer silhouette
  g.fillStyle='#14100c';g.beginPath();g.roundRect(-40,-48,80,94,7);g.fill();
  // Heavy foil olive-tan body gradient
  const mg=g.createLinearGradient(-36,-44,36,42);
  mg.addColorStop(0,'#9e8c62');mg.addColorStop(0.3,'#b6a476');mg.addColorStop(0.65,'#82724c');mg.addColorStop(1,'#5c5034');
  g.fillStyle=mg;g.beginPath();g.roundRect(-36,-44,72,86,5);g.fill();
  // Crimped heat-seal ridges top & bottom
  g.fillStyle='#5c5034';g.fillRect(-36,-44,72,9);g.fillRect(-36,33,72,9);
  g.strokeStyle='rgba(20,16,12,0.45)';g.lineWidth=1.5;
  for(let x=-32;x<=32;x+=5){g.beginPath();g.moveTo(x,-44);g.lineTo(x,-35);g.moveTo(x,33);g.lineTo(x,42);g.stroke();}
  // Tear notch on top-right
  g.fillStyle='#14100c';g.beginPath();g.moveTo(36,-33);g.lineTo(30,-29);g.lineTo(36,-25);g.closePath();g.fill();
  // Vacuum-molded inner tray bulge shading
  g.fillStyle='rgba(255,248,215,0.22)';g.beginPath();g.roundRect(-28,-28,56,52,6);g.fill();
  g.strokeStyle='rgba(40,34,20,0.4)';g.lineWidth=2;g.strokeRect(-28,-28,56,52);
  // Dark military stencil header bar
  g.fillStyle='#2a2c20';g.fillRect(-24,-22,48,12);
  // Crisp gold star + stencil bars
  g.fillStyle='#f2be42';
  g.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5,b=a+Math.PI/5;g.lineTo(Math.cos(a)*4.5-15,Math.sin(a)*4.5-16);g.lineTo(Math.cos(b)*2-15,Math.sin(b)*2-16);}g.closePath();g.fill();
  g.fillStyle='#e8dfc0';g.fillRect(-6,-19,24,2.8);g.fillRect(-6,-14,16,2.2);
  // Menu stencil lines
  g.fillStyle='#2a2c20';
  g.fillRect(-22,-4,44,3);g.fillRect(-22,3,34,2.5);g.fillRect(-22,10,40,2.5);
  // Olive-gold ration seal badge
  g.fillStyle='#3c462c';g.beginPath();g.roundRect(-22,16,44,7,2);g.fill();
  g.fillStyle='#f2be42';g.fillRect(-18,18.5,36,2);
  // Diagonal foil sheen
  g.fillStyle='rgba(255,255,235,0.18)';
  g.beginPath();g.moveTo(-34,-34);g.lineTo(-10,-34);g.lineTo(-34,12);g.closePath();g.fill();
  g.restore();
});

// 8. Old-World Feast (Legendary): cast-iron platter piled with honey-glazed roast, golden ironcorn, spiced roots, herbs & steam
lazyIcon('feast',g=>{
  g.translate(64,72);ishadow(g,30,54);
  // Cast-iron / enamel platter
  g.fillStyle='#160f0b';g.beginPath();g.ellipse(0,8,56,28,0,0,7);g.fill();
  const pg=g.createLinearGradient(-52,0,52,20);
  pg.addColorStop(0,'#7e7a72');pg.addColorStop(0.5,'#c6c0b2');pg.addColorStop(1,'#5a564e');
  g.fillStyle=pg;g.beginPath();g.ellipse(0,6,52,24,0,0,7);g.fill();
  g.fillStyle='#3c3630';g.beginPath();g.ellipse(0,5,44,18,0,0,7);g.fill();
  // Warm gravy pool
  g.fillStyle='#6e3414';g.beginPath();g.ellipse(0,6,39,15,0,0,7);g.fill();
  // Honey-glazed herb-crusted roast centerpiece
  g.fillStyle='#160f0b';g.beginPath();g.ellipse(-4,-4,30,20,0,0,7);g.fill();
  const rg=g.createRadialGradient(-10,-10,4,-4,-4,30);
  rg.addColorStop(0,'#f2a842');rg.addColorStop(0.45,'#b85420');rg.addColorStop(0.85,'#6e280e');rg.addColorStop(1,'#3e1406');
  g.fillStyle=rg;g.beginPath();g.ellipse(-4,-5,27,17,0,0,7);g.fill();
  // Roast score lines & honey glaze highlight
  g.strokeStyle='#4a1a08';g.lineWidth=2;
  g.beginPath();g.moveTo(-16,-14);g.lineTo(-8,-1);g.moveTo(-4,-16);g.lineTo(4,-2);g.moveTo(8,-14);g.lineTo(14,-3);g.stroke();
  g.fillStyle='rgba(255,235,160,0.55)';g.beginPath();g.ellipse(-12,-11,10,4,-0.25,0,7);g.fill();
  // Roasted golden ironcorn cob on right
  g.fillStyle='#160f0b';g.beginPath();g.ellipse(26,4,15,8,0.35,0,7);g.fill();
  g.fillStyle='#eab832';g.beginPath();g.ellipse(26,4,12.5,6,0.35,0,7);g.fill();
  g.fillStyle='#fff09a';g.beginPath();g.ellipse(24,2,8,2.4,0.35,0,7);g.fill();
  // Spiced dustroot wedges on left
  for(const[rx,ry]of[[-28,6],[-18,12],[6,13]]){
    g.fillStyle='#160f0b';g.beginPath();g.ellipse(rx,ry,9,5.5,0,0,7);g.fill();
    g.fillStyle='#d88c42';g.beginPath();g.ellipse(rx,ry,7,4,0,0,7);g.fill();
    g.fillStyle='#f4be74';g.beginPath();g.ellipse(rx-1.5,ry-1,3.5,1.8,0,0,7);g.fill();
  }
  // Fresh green herb garnish
  g.fillStyle='#5ca832';
  for(const[gx,gy]of[[-6,-14],[6,-10],[14,6],[-20,0]]){g.beginPath();g.ellipse(gx,gy,5,2.5,0.4,0,7);g.fill();}
  // Golden rising steam wisps
  g.strokeStyle='rgba(255,244,200,0.55)';g.lineWidth=2.6;g.lineCap='round';
  for(const sx of[-14,0,16]){g.beginPath();g.moveTo(sx,-22);g.quadraticCurveTo(sx+6,-36,sx-2,-50);g.stroke();}
});

// 9. Wasteland Elixir (Legendary): faceted apothecary decanter with luminous golden-emerald elixir, brass collar & wax seal
lazyIcon('elixir',g=>{
  g.translate(64,68);ishadow(g,36,40);
  // Subtle radiant glow
  const gl=g.createRadialGradient(0,8,4,0,8,44);
  gl.addColorStop(0,'rgba(128,242,118,0.32)');gl.addColorStop(0.6,'rgba(242,190,66,0.16)');gl.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gl;g.beginPath();g.arc(0,8,44,0,7);g.fill();
  // Faceted decanter silhouette
  g.fillStyle='#120e0b';
  g.beginPath();g.moveTo(-14,-44);g.lineTo(14,-44);g.lineTo(14,-20);g.lineTo(38,-4);g.lineTo(34,26);g.lineTo(20,38);g.lineTo(-20,38);g.lineTo(-34,26);g.lineTo(-38,-4);g.lineTo(-14,-20);g.closePath();g.fill();
  // Glass body
  g.fillStyle='#a8ccd2';
  g.beginPath();g.moveTo(-10,-40);g.lineTo(10,-40);g.lineTo(10,-18);g.lineTo(34,-2);g.lineTo(30,24);g.lineTo(18,34);g.lineTo(-18,34);g.lineTo(-30,24);g.lineTo(-34,-2);g.lineTo(-10,-18);g.closePath();g.fill();
  // Glowing golden-emerald liquid inside
  const lg=g.createRadialGradient(-4,10,3,0,14,32);
  lg.addColorStop(0,'#f4ff9c');lg.addColorStop(0.45,'#72e054');lg.addColorStop(0.8,'#2c9c4a');lg.addColorStop(1,'#185432');
  g.fillStyle=lg;
  g.beginPath();g.moveTo(-29,4);g.quadraticCurveTo(0,-2,29,4);g.lineTo(28,23);g.lineTo(17,32);g.lineTo(-17,32);g.lineTo(-28,23);g.closePath();g.fill();
  // Rising luminous bubbles
  g.fillStyle='rgba(255,255,220,0.75)';
  for(const[bx,by,br]of[[-10,18,3.2],[6,22,2.5],[12,10,2.2],[-2,8,2.8],[4,15,1.8]]){g.beginPath();g.arc(bx,by,br,0,7);g.fill();}
  // Faceted glass highlights
  g.fillStyle='rgba(255,255,255,0.5)';
  g.beginPath();g.moveTo(-28,0);g.lineTo(-18,-10);g.lineTo(-14,22);g.lineTo(-24,20);g.closePath();g.fill();
  // Brass neck collar & wax-sealed cork
  g.fillStyle='#d8a83c';g.fillRect(-13,-24,26,7);g.fillStyle='#f8df88';g.fillRect(-13,-24,26,2.5);
  g.fillStyle='#8a5830';g.beginPath();g.roundRect(-10,-50,20,11,3);g.fill();
  g.fillStyle='#c83424';g.beginPath();g.roundRect(-12,-46,24,7,3);g.fill();
  g.beginPath();g.arc(-6,-37,4,0,7);g.arc(8,-39,3,0,7);g.fill();
});

// 10. Trauma Auto-Injector (Legendary): pre-war military medical auto-injector with luminous amber-gold serum, dosage ticks & red cross
lazyIcon('traumakit',g=>{
  g.translate(64,64);g.rotate(-0.74);ishadow(g,32,54);
  // Outer silhouette
  g.fillStyle='#120e0b';
  g.beginPath();g.roundRect(-56,-18,96,36,8);g.fill();
  g.beginPath();g.roundRect(36,-11,22,22,4);g.fill();
  g.beginPath();g.roundRect(-64,-12,12,24,4);g.fill();
  // Plunger cap (crimson-gold safety end)
  g.fillStyle='#c83628';g.beginPath();g.roundRect(-61,-9,10,18,3);g.fill();
  g.fillStyle='#f06452';g.fillRect(-60,-8,8,5);
  // Main brushed white-steel housing
  const hg=g.createLinearGradient(0,-15,0,15);
  hg.addColorStop(0,'#e8e6dc');hg.addColorStop(0.45,'#c8c4b8');hg.addColorStop(1,'#7a7870');
  g.fillStyle=hg;g.beginPath();g.roundRect(-52,-14,88,28,5);g.fill();
  // Knurled grip collar on left
  g.fillStyle='#3c4246';g.fillRect(-46,-14,18,28);
  g.strokeStyle='#6e767c';g.lineWidth=1.8;
  for(let x=-43;x<=-30;x+=4){g.beginPath();g.moveTo(x,-13);g.lineTo(x,13);g.stroke();}
  // Clear serum window with glowing amber-gold trauma serum
  g.fillStyle='#181410';g.beginPath();g.roundRect(-22,-10,36,20,4);g.fill();
  const sg=g.createLinearGradient(0,-8,0,8);
  sg.addColorStop(0,'#fff098');sg.addColorStop(0.5,'#f2ae28');sg.addColorStop(1,'#b86a10');
  g.fillStyle=sg;g.beginPath();g.roundRect(-19,-7,30,14,3);g.fill();
  // Graduation tick marks across serum glass
  g.strokeStyle='rgba(20,16,12,0.55)';g.lineWidth=1.5;
  for(let x=-12;x<=6;x+=6){g.beginPath();g.moveTo(x,-7);g.lineTo(x,-1);g.stroke();}
  g.fillStyle='rgba(255,255,255,0.55)';g.fillRect(-18,-6,28,3);
  // Red medical cross emblem on housing
  g.fillStyle='#c83226';g.fillRect(19,-7,10,14);g.fillRect(17,-5,14,10);
  g.fillStyle='#ffffff';g.fillRect(22.5,-5,3,10);g.fillRect(19,-1.5,10,3);
  // Front metallic needle shroud & gold safety ring
  g.fillStyle='#d8a83c';g.fillRect(34,-12,5,24);
  const ng=g.createLinearGradient(0,-8,0,8);
  ng.addColorStop(0,'#c6d0d6');ng.addColorStop(0.5,'#7e8a92');ng.addColorStop(1,'#464e54');
  g.fillStyle=ng;g.beginPath();g.roundRect(39,-8,16,16,3);g.fill();
  // Needle tip glint
  g.fillStyle='#eef4f8';g.fillRect(55,-1.5,7,3);
});
