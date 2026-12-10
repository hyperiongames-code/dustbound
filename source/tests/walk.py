from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1280,'height':720})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/game/dustbound.html');pg.wait_for_timeout(1800)
    pg.keyboard.press('Enter');pg.wait_for_timeout(200);pg.keyboard.press('Enter');pg.wait_for_timeout(400);pg.keyboard.press('Enter');pg.wait_for_timeout(400)
    pg.evaluate("""(()=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const n=node(i,j);if(n.town){const t=genTown(n.town);const b=t.blds[0];P.x=(b.door[0])*16+8;P.y=(b.door[1])*16+8;return;}}})()""")
    for k in ['w','a','s','d']:
        pg.keyboard.down(k);pg.wait_for_timeout(1500);pg.keyboard.up(k);pg.keyboard.press('e');pg.wait_for_timeout(300);pg.keyboard.press('Escape')
    pg.evaluate("G.time=0.5;stormTimer=0");pg.wait_for_timeout(1500)
    pg.keyboard.press('m');pg.wait_for_timeout(500);pg.screenshot(path='shots/v8_map.png');pg.keyboard.press('Escape')
    b.close()
print(errs or 'walk ok')
