import os
from playwright.sync_api import sync_playwright
W,H=390,844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("__nf.state='codex';__nf.codexTab='g'");pg.wait_for_timeout(500)
    # flick: fast drag up
    pg.mouse.move(200,600);pg.mouse.down()
    for i in range(8):
        pg.mouse.move(200,600-i*30);pg.wait_for_timeout(16)
    pg.mouse.up()
    ys=[]
    for i in range(10):
        pg.wait_for_timeout(100);ys.append(pg.evaluate("__nf.scrollY?__nf.scrollY:0"))
    print('scroll samples',ys)
    pg.screenshot(path='/tmp/m3_scrolled.png')
    pg.evaluate("__nf.state='ach'");pg.wait_for_timeout(300);pg.screenshot(path='/tmp/m3_ach2.png')
    print(errs);b.close()
