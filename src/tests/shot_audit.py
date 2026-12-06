import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(1500)
    pg.evaluate("__nf.save.unl.shop=1;__nf.save.ach.first_steps=1;__nf.save.claimed.first_steps=1;__nf.save.gold=640")
    def shot(n,st):
        pg.evaluate(f"__nf.state='{st}'");pg.wait_for_timeout(900);pg.screenshot(path=f'/tmp/au_{n}.png')
    shot('shop','shop')
    pg.evaluate("__nf.newGame(false);const g=__nf.G;g.t=250;g.p.level=8;g.kills=212;g.coins=48;g.hint=0;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.weapons.axe={id:'axe',stage:0,lvl:2,t:0.1,a:0};for(let i=0;i<20;i++)__nf.spawnEnemy(['bat','wolf','boar','archer'][i%4],i*0.6,110+(i%4)*30,1);__nf.state='play'")
    pg.wait_for_timeout(1800);pg.screenshot(path='/tmp/au_play.png')
    pg.evaluate("__nf.openLevelUp()");pg.wait_for_timeout(1200);pg.screenshot(path='/tmp/au_levelup.png')
    pg.evaluate("__nf.state='pause'");pg.wait_for_timeout(800);pg.screenshot(path='/tmp/au_pause.png')
    pg.evaluate("__nf.state='victory'");pg.wait_for_timeout(900);pg.screenshot(path='/tmp/au_victory.png')
    pg.evaluate("__nf.state='play';const g=__nf.G;g.enemies.length=0;g.p.hp=2;const e=__nf.spawnEnemy('boar',0,5,1);e.x=g.p.x;e.y=g.p.y;")
    pg.wait_for_timeout(2600);pg.screenshot(path='/tmp/au_over.png')
    print(errs);b.close()
