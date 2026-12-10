# Data tables are consistent, every item has a pack icon, and old saves still load.
import json,sys
from playwright.sync_api import sync_playwright
errs=[];fail=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1280,'height':720})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/game/dustbound.html');pg.wait_for_timeout(1500)
    bad=pg.evaluate("validateData()")
    if bad:fail+=bad
    pg.keyboard.press('Enter');pg.wait_for_timeout(200);pg.keyboard.press('Enter');pg.wait_for_timeout(400);pg.keyboard.press('Enter');pg.wait_for_timeout(400)
    # save -> reload -> continue
    pg.evaluate("save()");raw=pg.evaluate("localStorage.getItem(SAVE_KEY)");d=json.loads(raw)
    if d.get('ver')!=pg.evaluate("SAVE_VER"):fail.append('save has no version')
    # an unversioned (pre-v10.1) save must still load
    del d['ver'];pg.evaluate("s=>localStorage.setItem(SAVE_KEY,s)",json.dumps(d))
    ok=pg.evaluate("(()=>{const s=loadSave();return !!s&&s.ver===SAVE_VER&&!!s.G&&!!s.P})()")
    if not ok:fail.append('old save failed to load')
    pg.evaluate("loadGame(loadSave())");pg.wait_for_timeout(500)
    # short scripted playthrough: walk, open inventory, open crafting, sprint
    for k in ['d','d','s','s','a','w']:
        pg.keyboard.down(k);pg.wait_for_timeout(300);pg.keyboard.up(k)
    pg.keyboard.press('Tab');pg.wait_for_timeout(300);pg.keyboard.press('Escape');pg.wait_for_timeout(300)
    pg.evaluate("openMenu(new BenchMenu(2,{station:3,home:1}))");pg.wait_for_timeout(300);pg.keyboard.press('Escape')
    b.close()
fail+=errs
print('FAIL:',fail) if fail else print('data_and_saves OK')
sys.exit(1 if fail else 0)
