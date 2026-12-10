from playwright.sync_api import sync_playwright
import sys
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('file:///home/claude/game/dustbound.html');pg.wait_for_timeout(1800)
    pg.keyboard.press('Enter');pg.wait_for_timeout(200);pg.keyboard.press('Enter');pg.wait_for_timeout(400);pg.keyboard.press('Enter');pg.wait_for_timeout(400)
    info=pg.evaluate("""(()=>{const r={towns:[],biomes:{}};for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const n=node(i,j);if(n.town){const t=genTown(n.town);r.towns.push([t.name,Math.round(n.x),Math.round(n.y),t.blds.length,t.R]);}}
      for(let k=0;k<4000;k++){const x=Math.floor(Math.random()*1200-600),y=Math.floor(Math.random()*1200-600);const b=biomeAt(x,y);r.biomes[BIOME_NAMES[b]]=(r.biomes[BIOME_NAMES[b]]||0)+1;}
      const bs={};for(let k=0;k<6000&&Object.keys(bs).length<9;k++){const x=Math.floor(Math.random()*1600-800),y=Math.floor(Math.random()*1600-800);const b=biomeRaw(x,y);if(!bs[b]&&!townAt(x,y)){const rd=roadAt(x,y);if(!rd||rd.e>6)bs[b]=[x,y];}}r.bs=bs;
      const rds=[];for(let k=0;k<4000&&rds.length<2;k++){const x=Math.floor(Math.random()*800-400),y=Math.floor(Math.random()*800-400);const rd=roadAt(x,y);if(rd&&rd.e<0&&!townAt(x,y)&&Math.hypot(x,y)>60)rds.push([x,y]);}r.rds=rds;return r;})()""")
    print(info['towns']);print(info['biomes'])
    shots=[]
    for t in info['towns'][:3]: shots.append(('town_'+t[0].replace(' ','_').replace("'",''),t[1],t[2]+6))
    for k,v in info['bs'].items(): shots.append(('biome_'+k,v[0],v[1]))
    for i,v in enumerate(info['rds']): shots.append(('road%d'%i,v[0],v[1]))
    for name,x,y in shots:
        pg.evaluate(f"P.x={x}*16+8;P.y={y}*16+8;G.time=0.45;enemies.length=0")
        pg.wait_for_timeout(450);pg.evaluate("notes.length=0;banner=null");pg.wait_for_timeout(60);pg.screenshot(path=f'shots/v8_{name}.png')
    print([s[0] for s in shots])
    print('render ms',pg.evaluate("""(()=>{let t=0;for(let i=0;i<40;i++){const a=performance.now();renderScene(1/60,false);t+=performance.now()-a;}return t/40;})()"""))
    b.close()
print(errs[:10] or 'NO ERRORS')
