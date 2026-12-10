// v10.67 menu for lighting a placed fire pit: needs strip (tinder / fuel), then one card per fire starter with its odds
class LightMenu{constructor(f){this.f=f;this.sel=0;this.rows=[];
    const st=[];if(countIn(G.inv,'match')>0)st.push('match');if(G.inv.some(s=>s&&s.id==='flint'))st.push('flint');if(G.inv.some(s=>s&&s.id==='lens'))st.push('lens');
    for(const s of st){const day=s==='lens'&&!lensWorks();this.rows.push({s,day,n:s==='match'?'Matches x'+countIn(G.inv,'match'):ITEMS[s].n,ch:fireChance(s,false)});}}
  ready(){return haveHere('tinder')>=1&&(haveHere('stick')>=1||haveHere('wood')>=1);}
  go(i){const r=this.rows[i];if(!r)return;if(r.day){sfx('deny');note('The lens needs daylight.','#d8453a');return;}if(!this.ready()){sfx('deny');note('Needs 1 Tinder and 1 Sticks or Firewood.','#d8453a');return;}closeMenu();startFireAttempt(r.s,false,this.f);}
  update(I){if(I.back){closeMenu();return;}const n=this.rows.length;if(n){if(I.up){this.sel=(this.sel+n-1)%n;sfx('ui');}if(I.down){this.sel=(this.sel+1)%n;sfx('ui');}}
    if(I.confirm){if(n)this.go(this.sel);else closeMenu();}}
  draw(){const w=210,n=Math.max(1,this.rows.length),h=62+n*30,x=Math.round((W-w)/2),y=Math.round((H-h)/2);R(0,0,W,H,'rgba(6,4,3,0.52)');panel(x,y,w,h,'Light Fire Pit');
    const need=[['tinder','Tinder',haveHere('tinder')],['stick','Fuel',haveHere('stick')+haveHere('wood')]];
    need.forEach(([id,l,have],i)=>{const bw=(w-20)/2,bx=x+8+i*(bw+4),ok=have>=1;uiRow(bx,y+17,bw,17,false,ok?'#8fb83e':'#d8453a',0);R(bx,y+32.5,bw,1.5,ok?'#8fb83e':'#d8453a');
      const ic=ICON[id];if(ic)ctx.drawImage(ic,bx+4,y+18,14,14);txt(l,bx+21,y+20,'#cbbd9c');txt(ok?'Ready':'Missing',bx+21,y+27,ok?'#8fb83e':'#d8453a');});
    uiSeam(x+8,y+37.5,w-16);txt('FIRE STARTER',x+8,y+40,'#9a8a70');
    if(!this.rows.length){uiRow(x+8,y+49,w-16,24,false,'#d8453a',0);txtC('No fire starter in your pack',x+w/2,y+54,'#d8453a');txtC('Find matches, or craft Flint & Steel',x+w/2,y+63,'#cbbd9c');}
    this.rows.forEach((r,i)=>{const yy=y+49+i*30,s=i===this.sel,off=r.day;hot(x+8,yy,w-16,27,{click:()=>{this.sel=i;this.go(i);},hover:()=>{this.sel=i;}});
      uiRow(x+8,yy,w-16,27,s,null,i%2);
      uiIconWell(x+13,yy+3,20,20,s);const ic=ICON[r.s];if(ic)ctx.drawImage(ic,x+14,yy+4,18,18);
      txt(r.n,x+38,yy+4,s?'#f4d978':'#e9dfc4');
      const bw=w-16-38-44,col=off?'#5a5040':r.ch>=65?'#6ea034':r.ch>=45?'#c89c32':'#c06e28',col2=off?'#726654':r.ch>=65?'#9cd452':r.ch>=45?'#f0d060':'#e89a48';
      bar(x+38,yy+15.5,bw,5,off?0:r.ch,100,col,col2,'');
      txt(off?'Daylight only':r.ch+'%',x+38+bw+5,yy+15,off?'#d8453a':'#e9dfc4');});
    hintBar([['confirm','Light'],['back','Back']]);}}
