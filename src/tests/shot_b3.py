import os
from playwright.sync_api import sync_playwright
HTML='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(HTML+'?safe=1');pg.wait_for_timeout(400)
    pg.evaluate("Object.assign(__nf.save.unl,{shop:1,evo:1,'weapon:lantern':1,'weapon:crescent':1,'weapon:storm':1});Object.assign(__nf.save.seen.w,{bow:1,lantern:1,crescent:1,storm:1,sunbeacon:1,tempest:1})")
    def setup(wid,stage,lvl):
        pg.evaluate(f"""__nf.newGame(false);const g=__nf.G;g.weapons={{}};g.weapons['{wid}']={{id:'{wid}',stage:{stage},lvl:{lvl},t:0.05,a:0}};g.t=240;g.p.hp=g.p.maxHp=1e9;g.hint=0;g.nextEvent=1e9;g.bossIdx=99;g.nextCycle=1e9;g.nextSwarm=1e9;g.p.xpNext=1e9;""")
    for wid,stage,lvl,wait in [('lantern',1,4,230),('crescent',1,4,420),('storm',1,4,330)]:
        setup(wid,stage,lvl)
        pg.evaluate("""const g=__nf.G,p=g.p;for(let i=0;i<22;i++){const a=i/22*6.28,d=60+Math.random()*110;const e=__nf.spawnEnemy(['wolf','boar','bat','archer'][i%4],a,d,1);e.age=1;e.sp=8;}""")
        pg.wait_for_timeout(wait);pg.screenshot(path=f'/tmp/b3_{wid}.png')
    pg.evaluate("__nf.state='codex';__nf.codexTab='g'");pg.wait_for_timeout(800);pg.screenshot(path='/tmp/b3_gloss.png')
    print(errs);b.close()
from PIL import Image
o=Image.new('RGB',(1560,844))
for i,x in enumerate(['lantern','crescent','storm','gloss']):o.paste(Image.open(f'/tmp/b3_{x}.png').resize((390,844)),(i*390,0))
o.save('/tmp/b3_all.png')
