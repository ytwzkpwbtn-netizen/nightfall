import os
from playwright.sync_api import sync_playwright
W,H=390,844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    def shot(n):
        pg.wait_for_timeout(500);pg.screenshot(path=f'/tmp/m3_{n}.png')
    pg.evaluate("__nf.save.ach.first_steps=1;__nf.save.ach.maxed=1;__nf.save.ach.brambles=1;__nf.save.claimed.first_steps=1;__nf.save.stats.kills=420;__nf.save.stats.beasts=60;__nf.save.bes={bat:12,wolf:3,boar:1,archer:2};__nf.save.seen.w={bow:1,axe:1};__nf.save.seen.p={might:1}")
    pg.evaluate("__nf.state='ach'");shot('ach')
    pg.evaluate("__nf.state='codex';__nf.codexTab='g'");shot('gloss')
    pg.evaluate("__nf.codexTab='b'");shot('best')
    pg.mouse.click(70,400);shot('best_tap')
    print(errs);b.close()
