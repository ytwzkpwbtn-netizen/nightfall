import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(1500)
    pg.evaluate("__nf.save.unl.shop=1;for(const a of __nf.ACH.slice(0,9)){__nf.save.ach[a.id]=1;}for(const a of __nf.ACH.slice(0,5)){__nf.save.claimed[a.id]=1;}__nf.save.stats.beasts=60;__nf.markSeen('w','bow');__nf.markSeen('w','axe');for(const k of ['wolf','bat'])__nf.save.bes[k]=12;__nf.save.gold=500")
    pg.evaluate("__nf.state='ach'");pg.wait_for_timeout(900)
    pg.mouse.click(98,392);pg.wait_for_timeout(600);pg.screenshot(path='/tmp/pop_ach.png')
    pg.mouse.click(195,40);pg.wait_for_timeout(300)
    pg.evaluate("__nf.codexTab='g';__nf.state='codex'");pg.wait_for_timeout(700)
    pg.mouse.click(195,228);pg.wait_for_timeout(600);pg.screenshot(path='/tmp/pop_gloss.png')
    pg.mouse.click(195,300);pg.wait_for_timeout(300)
    pg.evaluate("__nf.codexTab='b';__nf.state='codex'");pg.wait_for_timeout(700)
    pg.mouse.click(98,250);pg.wait_for_timeout(600);pg.screenshot(path='/tmp/pop_best.png')
    pg.mouse.click(195,300);pg.wait_for_timeout(200)
    # buy something in the shop
    pg.evaluate("__nf.state='shop'");pg.wait_for_timeout(700)
    g0=pg.evaluate("__nf.save.gold");pg.mouse.click(100,300);pg.wait_for_timeout(300);g1=pg.evaluate("__nf.save.gold");pg.screenshot(path='/tmp/shopbuy.png')
    print('gold',g0,g1,errs);b.close()
