import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("__nf.save.unl.level2=1;__nf.save.unl.shop=1;__nf.save.ach.first_steps=1;__nf.save.claimed.first_steps=1;__nf.save.lv2.wins=1;__nf.state='levels'")
    pg.wait_for_timeout(700);pg.screenshot(path='/tmp/l2_select.png')
    def setup(t,spawn,boss=None,extra=''):
        pg.evaluate("""([t,spawn,boss,extra])=>{const n=__nf;n.newGame(false,2);const g=n.G;g.t=t;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.p.hp=g.p.maxHp=1e9;g.hint=0;g.cine=0;n.state='play';
          g.weapons={bow:{id:'bow',stage:0,lvl:4,t:0.1,a:0},axe:{id:'axe',stage:0,lvl:3,t:0.1,a:0}};
          let i=0;for(const [k,c] of spawn){for(let j=0;j<c;j++){n.spawnEnemy(k,(i++)*0.7,110+(i%5)*35,1);}}
          if(boss){const e=n.spawnEnemy(boss,1.0,150,1);e.boss=true;e.bossKey=null;}
          }""",[t,spawn,boss,extra])
    setup(200,[('skeleton',8),('zombie',9),('ghost',3),('skeleton_archer',3),('skeleton_knight',2)])
    pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/l2_play.png')
    pg.evaluate("__nf.G.enemies.length=0")
    setup(100,[]);pg.evaluate("__nf.spawnBoss('grave_knight');__nf.G.cine=0");pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/l2_gk.png')
    for name,boss in (('necro','necromancer'),('lich','lich')):
        setup(300,[])
        pg.evaluate("(b)=>{const n=__nf;n.spawnBoss(b);n.G.cine=0;}",boss)
        pg.wait_for_timeout(4800);pg.screenshot(path=f'/tmp/l2_{name}.png')
    # bestiary
    pg.evaluate("__nf.save.bes={skeleton:12,zombie:30,ghost:2,skeleton_archer:5,skeleton_knight:1,grave_knight:1,necromancer:1,lich:1};__nf.state='codex';__nf.codexTab='b';__nf.setScroll(1300)")
    pg.wait_for_timeout(900);pg.screenshot(path='/tmp/l2_best.png')
    print(sorted(set(errs))[:6]);b.close()
