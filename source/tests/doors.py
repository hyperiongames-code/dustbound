from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1920,'height':1080});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/game/dustbound.html');pg.wait_for_timeout(1500)
    for k in ['Enter','Enter','Enter']:pg.keyboard.press(k);pg.wait_for_timeout(450)
    info=pg.evaluate("""(()=>{G.time=.45;let t=null;for(let j=-2;j<=2&&!t;j++)for(let i=-2;i<=2;i++){const n=node(i,j);if(n.town){t=n;break;}}
      const bl=genTown(t.town).blds.filter(b=>b.door&&b.kind==='house'&&b.decay<.5)[0]||genTown(t.town).blds.filter(b=>b.door)[0];const[dx,dy,f]=bl.door;const F=FACE[f];
      P.x=(dx-F[0]*2)*16+8;P.y=(dy-F[1]*2)*16+12;P.fx=F[0]?-F[0]:0;P.fy=F[1]?-F[1]:0;window._b=bl;window._d=[dx,dy,f];return [bl.kind,bl.decay.toFixed(2),dx,dy,f,bl.doorCells.length];})()""")
    print('building',info)
    pg.wait_for_timeout(1500)
    print('door obj',pg.evaluate("(()=>{const o=objW(_d[0],_d[1]);return [o&&o.t,o&&doorOpen(o),solidAt(_d[0],_d[1]),target&&target.label];})()"))
    pg.screenshot(path='/tmp/door_closed.png',clip={'x':660,'y':290,'width':600,'height':450})
    pg.keyboard.press('e');pg.wait_for_timeout(700)
    print('after E',pg.evaluate("(()=>{const o=objW(_d[0],_d[1]);return [doorOpen(o),solidAt(_d[0],_d[1]),target&&target.label];})()"))
    pg.screenshot(path='/tmp/door_open.png',clip={'x':660,'y':290,'width':600,'height':450})
    # walk inside through the door
    pg.evaluate("(()=>{const F=FACE[_d[2]];P.x=(_d[0]-F[0]*2)*16+8;P.y=(_d[1]-F[1]*2)*16+12;})()")
    k={'N':'s','S':'w','E':'a','W':'d'}  # screen keys roughly; use direct velocity instead
    pg.evaluate("(()=>{const F=FACE[_d[2]];for(let i=0;i<60;i++){moveEnt(P,-F[0]*1,-F[1]*1,4);}})()")
    print('inside?',pg.evaluate("[bldAt(...playerTile())===_b,playerTile(),_d]"))
    # close all doors of this building from inside
    pg.evaluate("(()=>{for(const[x,y]of _b.doorCells){const o=objW(x,y);G.doors[o.key]=0;}})()")
    pg.evaluate("(()=>{const F=FACE[_d[2]];const e=mkEnemy('husk',(_d[0]+F[0]*3)*16+8,(_d[1]+F[1]*3)*16+8);e.aggro=1;enemies.push(e);window._e=e;P.hp=100;})()")
    pg.wait_for_timeout(5000)
    print('sealed:',pg.evaluate("[!!SAFEB,inSafeBld(_e.x,_e.y),_e.aggro,P.hp.toFixed(0),Math.hypot(_e.x-P.x,_e.y-P.y).toFixed(0)]"))
    # open the door: enemy should come in
    pg.evaluate("(()=>{for(const[x,y]of _b.doorCells){const o=objW(x,y);G.doors[o.key]=1;}})()")
    pg.wait_for_timeout(5000)
    print('open:',pg.evaluate("[!!SAFEB,inSafeBld(_e.x,_e.y)||bldAt(Math.floor(_e.x/16),Math.floor(_e.y/16))===_b,_e.aggro,P.hp.toFixed(0),Math.hypot(_e.x-P.x,_e.y-P.y).toFixed(0)]"))
    print(errs or 'ok')
    b.close()
