import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("""(()=>{const n=__nf;for(const k of ['passive:hide','passive:tome','passive:clover','passive:regen','passive:haste'])n.save.unl[k]=1;
    n.save.ach.seasoned=1;n.save.seen.p={hide:1,tome:1,clover:1,might:1};n.state='codex';n.codexTab='g';n.setScroll(1500);})()""")
    pg.wait_for_timeout(600);pg.screenshot(path='/tmp/pass_gloss.png')
    pg.evaluate("""(()=>{const n=__nf;n.newGame(false);n.G.passives={};n.G.pending=1;n.openLevelUp();})()""")
    pg.wait_for_timeout(900);pg.screenshot(path='/tmp/pass_lvl.png')
    print(errs);b.close()
