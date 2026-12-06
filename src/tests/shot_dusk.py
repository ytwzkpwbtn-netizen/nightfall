import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(900)
    for t in (5,240,520,860):
        pg.evaluate("""(t)=>{const n=__nf;n.newGame(false);const g=n.G;g.t=t;g.hint=0;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.p.hp=g.p.maxHp=1e9;g.p.xp=0;for(let i=0;i<22;i++)n.spawnEnemy(['bat','wolf','boar','archer'][i%4],i*0.6,100+(i%5)*30,1);n.state='play';}""",t)
        pg.wait_for_timeout(1100);pg.screenshot(path=f'/tmp/dusk_{t}.png')
    print(errs);b.close()
