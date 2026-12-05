import sys
from playwright.sync_api import sync_playwright
W,H=390,844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    def shot(n):
        pg.wait_for_timeout(250);pg.screenshot(path=f'/tmp/cx_{n}.png')
    # earned but unclaimed
    pg.evaluate("__nf.save.ach.first_steps=1;__nf.save.ach.maxed=1;__nf.save.ach.brambles=1;__nf.save.bes={bat:12,wolf:3,boar:1,archer:2};__nf.save.seen.w={bow:1,axe:1};__nf.save.seen.p={might:1}")
    shot('menu')
    pg.evaluate("__nf.state='ach'");shot('ach')
    pg.evaluate("__nf.claimAch(__nf.ACH?0:0)") if False else None
    pg.evaluate("__nf.state='codex';__nf.codexTab='g'");shot('gloss')
    pg.evaluate("__nf.codexTab='b'");shot('best')
    # tap an unfound visible-ach entry & a found one via dexSel
    pg.evaluate("__nf.codexTab='b'");pg.mouse.click(195,420);pg.wait_for_timeout(100)
    shot('best_tap')
    print(errs);b.close()
