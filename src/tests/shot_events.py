import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("""(()=>{const n=__nf;n.newGame(false);const g=n.G;g.t=300;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.nextCycle=1e9;g.p.hp=g.p.maxHp=1e9;
    n.startEvent('moon');const gb=n.spawnEnemy('goblin',0,90,1);gb.sp=0;g.cine=0;n.state='play';})()""")
    pg.wait_for_timeout(1200);pg.screenshot(path='/tmp/ev_moon.png')
    pg.evaluate("(()=>{const g=__nf.G;g.moon=0;__nf.startEvent('fog');})()")
    pg.wait_for_timeout(3500);pg.screenshot(path='/tmp/ev_fog.png')
    print(errs);b.close()
