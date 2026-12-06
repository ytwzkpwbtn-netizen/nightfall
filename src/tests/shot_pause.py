import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("""(()=>{const n=__nf;n.save.unl={shop:1,evo:1,'weapon:axe':1};n.newGame(false);const g=n.G;g.weapons.bow={id:'bow',stage:1,lvl:3,t:1,a:0};g.weapons.axe={id:'axe',stage:0,lvl:7,t:1,a:0};
    g.passives={might:3,boots:1,heart:5};g.t=412;g.kills=388;g.p.level=14;n.state='pause';})()""")
    pg.wait_for_timeout(700);pg.screenshot(path='/tmp/pause.png')
    pg.evaluate("(()=>{const n=__nf;n.G.newAch=[];n.endRun(false);})()")
    pg.wait_for_timeout(2600);pg.screenshot(path='/tmp/over.png')
    print(errs);b.close()
