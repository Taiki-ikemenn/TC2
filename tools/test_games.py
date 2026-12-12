from playwright.sync_api import sync_playwright
import sys
ids=sys.argv[1].split(',')
mode=sys.argv[2] if len(sys.argv)>2 else 'npc'
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1600,'height':900})
    errs=[]
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append(m.type+' '+m.text) if m.type=='error' and 'fonts' not in m.text else None)
    pg.goto('http://localhost:8765/?noboot');pg.wait_for_timeout(800)
    pg.evaluate("""()=>{const u=TC2.newUser('テスト',0);u.coins=99999;TC2.saveUser(u,true);TC2.login(u.id);for(const g of TC2_CATALOG)u.owned[g.id]=1;TC2.touch()}""")
    pg.wait_for_timeout(2000)
    for gid in ids:
        errs.clear()
        pg.evaluate(f"TC2.runGame(TC2.byId('{gid}'),{{mode:'{mode}',level:2}})")
        pg.wait_for_timeout(1500)
        for k in range(int(sys.argv[3]) if len(sys.argv)>3 else 6):
            for key in ['ArrowRight','ArrowDown','Enter','ArrowLeft','Enter','ArrowUp','Enter']:
                pg.keyboard.press(key);pg.wait_for_timeout(60)
            pg.wait_for_timeout(900)
        pg.screenshot(path=f'/home/claude/shots/g_{gid}.png')
        print(gid, 'ERRORS:' , errs[:6])
        pg.evaluate("TC2.curGame&&TC2.curGame.quit(true)");pg.evaluate("document.querySelectorAll('.modalBack').forEach(m=>m.remove());TC2.layers.splice(1)")
        pg.wait_for_timeout(300)
    b.close()
