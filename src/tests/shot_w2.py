import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    for tag,st in (('base',0),('evo',1)):
        pg.evaluate("""(st)=>{const n=__nf;n.newGame(false);const g=n.G;g.weapons={};
        g.weapons.firefly={id:'firefly',stage:st,lvl:st?2:7,t:0.1,a:0};g.weapons.spore={id:'spore',stage:st,lvl:st?2:7,t:0.1,a:0};
        g.t=200;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.p.hp=g.p.maxHp=1e9;g.cine=0;
        for(let i=0;i<24;i++){const e=n.spawnEnemy('wolf',i/24*6.28,110+(i%3)*30,1);e.sp=20;}n.state='play';}""",st)
        pg.wait_for_timeout(2200);pg.screenshot(path=f'/tmp/w2_{tag}.png')
    print(errs);b.close()
