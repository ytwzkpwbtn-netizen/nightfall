import os
from playwright.sync_api import sync_playwright
HTML='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(HTML+'?safe=1');pg.wait_for_timeout(400)
    pg.evaluate("""__nf.newGame(false);const g=__nf.G;g.t=300;g.p.hp=g.p.maxHp=9999;g.p.xpNext=1e9;g.hint=0;g.nextEvent=1e9;g.bossIdx=99;g.nextCycle=1e9;g.nextSwarm=1e9;
      g.weapons.axe={id:'axe',stage:0,lvl:3,t:0,a:0};g.weapons.bow.lvl=4;g.p.shield=5;g.p.haste=8;g.frenzy=10;g.p.magnet=1;""")
    pg.wait_for_timeout(300)
    pg.evaluate("""const g=__nf.G,p=g.p;g.enemies.length=0;
      const mk=(k,el,dx,dy)=>{const e=__nf.spawnEnemy(k,0,1,1);e.x=p.x+dx;e.y=p.y+dy;e.age=1;if(el)__nf.makeElite(e,el);return e;};
      mk('wolf','swift',-90,-70);mk('boar','brute',80,-60);mk('archer','savage',-70,70);mk('poacher','gilded',75,75);mk('bat',null,0,-110);
      for(let i=0;i<4;i++)g.gems.push({x:p.x-60+i*40,y:p.y+110,v:0,t:4+i,mag:false,mt:0,z:0});
""")
    pg.wait_for_timeout(120);pg.screenshot(path='/tmp/b2_play.png')
    pg.evaluate("Object.assign(__nf.save.elites,{swift:3,gilded:1});Object.assign(__nf.save.seen.k,{coin:1,magnet:1});__nf.state='codex';__nf.codexTab='g'");pg.wait_for_timeout(900)
    pg.evaluate("__nf.scroll&&0");pg.screenshot(path='/tmp/b2_gloss.png')
    pg.evaluate("__nf.codexTab='b'");pg.wait_for_timeout(700)
    pg.mouse.wheel(0,2000);pg.wait_for_timeout(100)
    pg.evaluate("__nf.setScroll(9999)");pg.wait_for_timeout(500);pg.screenshot(path='/tmp/b2_best.png')
    print(errs);b.close()
from PIL import Image
o=Image.new('RGB',(1170,844))
for i,x in enumerate(['play','gloss','best']):o.paste(Image.open(f'/tmp/b2_{x}.png').resize((390,844)),(i*390,0))
o.save('/tmp/b2_all.png')
