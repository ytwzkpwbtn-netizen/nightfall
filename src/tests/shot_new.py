import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("""(()=>{const n=__nf;n.newGame(false);const g=n.G;g.t=600;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.nextCycle=1e9;g.p.hp=g.p.maxHp=1e9;g.spawnAcc=-1e9;
    const mk=(k,x,y)=>{const e=n.spawnEnemy(k,0,1,1);e.x=g.p.x+x;e.y=g.p.y+y;e.sp=0;return e;};
    mk('spider',-90,-120);mk('trapper',0,-130);mk('druid',90,-120);mk('spider',-40,-70);
    const q=mk('spider_queen',-70,90);q.sp=0;mk('hound_master',70,100);
    g.traps=[{x:g.p.x-50,y:g.p.y+20,t:16,arm:0,dmg:10},{x:g.p.x+55,y:g.p.y+30,t:16,arm:0.5,dmg:10}];
    g.cine=0;n.state='play';})()""")
    pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/new_enemies.png')
    print(errs);b.close()
