import os
from playwright.sync_api import sync_playwright
W,H=390,844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("""(()=>{const n=__nf;n.save.unl={shop:1,evo:1,'weapon:axe':1,'weapon:thorn':1,'weapon:wisp':1,'weapon:lantern':1,'weapon:crescent':1,'weapon:storm':1};
    n.save.seen.w={bow:1,axe:1,thorn:1,wisp:1,lantern:1,crescent:1,storm:1,stormbow:1,skyfall:1,hatchets:1,briar:1,choir:1,sunbeacon:1,moonstorm:1,tempest:1};
    n.state='codex';n.codexTab='g';n.setScroll(300);})()""")
    pg.wait_for_timeout(600);pg.screenshot(path='/tmp/ev_gloss.png')
    pg.evaluate("""(()=>{const n=__nf;n.newGame(false);const g=n.G;g.weapons={};
    g.weapons.bow={id:'bow',stage:1,lvl:4,t:0.1,a:0,evo:'stormbow'};g.weapons.axe={id:'axe',stage:1,lvl:4,t:0.1,a:0,evo:'hatchets'};
    g.weapons.thorn={id:'thorn',stage:1,lvl:4,t:0.1,a:0,evo:'briar'};g.weapons.crescent={id:'crescent',stage:1,lvl:4,t:0.1,a:0,evo:'moonstorm'};
    g.t=200;g.nextEvent=1e9;g.bossIdx=99;g.nextCycle=1e9;g.nextSwarm=1e9;g.p.hp=g.p.maxHp=1e9;n.state='play';})()""")
    pg.wait_for_timeout(5500);pg.screenshot(path='/tmp/ev_play.png')
    print(errs);b.close()
