from playwright.sync_api import sync_playwright
errs=[]
sizes=[(1920,1080,1),(2560,1080,1),(1280,800,1),(1366,768,1),(800,600,1),(1440,900,2),(3840,2160,1)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    for (w,h,d) in sizes:
        pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=d)
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto('file:///home/claude/game/dustbound.html');pg.wait_for_timeout(1500)
        pg.keyboard.press('Enter');pg.wait_for_timeout(200);pg.keyboard.press('Enter');pg.wait_for_timeout(400);pg.keyboard.press('Enter');pg.wait_for_timeout(300)
        info=pg.evaluate("({W,H,K,canvas:[cv.width,cv.height],css:[cv.style.width,cv.style.height]})")
        print(w,h,'@',d,info)
        pg.evaluate("notes.length=0");pg.screenshot(path=f'shots/v7res_{w}x{h}.png')
        if (w,h)==(2560,1080):
            pg.keyboard.press('Tab');pg.wait_for_timeout(250);pg.screenshot(path='shots/v7res_ultrawide_inv.png')
        pg.close()
    b.close()
print(errs or 'NO ERRORS')
