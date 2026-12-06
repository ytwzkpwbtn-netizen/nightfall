import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("(()=>{const n=__nf;n.save.stats.kills=1234;n.save.runs=9;n.save.bes={bat:300,wolf:80};n.save.wused={bow:9,axe:4};n.state='menu';})()")
    pg.wait_for_timeout(900);pg.screenshot(path='/tmp/s_menu.png')
    pg.evaluate("__nf.state='settings'");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/s_set.png')
    pg.evaluate("__nf.state='stats'");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/s_stats.png')
    print(errs);b.close()
