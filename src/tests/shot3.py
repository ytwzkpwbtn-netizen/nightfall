import sys
from playwright.sync_api import sync_playwright
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
tag=f'{W}x{H}'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2)
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    def shot(n):
        pg.wait_for_timeout(250);pg.screenshot(path=f'/tmp/{tag}_{n}.png')
    shot('menu')
    pg.evaluate("Object.assign(__nf.save.unl,{shop:1,evo:1,'weapon:axe':1,'weapon:thorn':1,'weapon:wisp':1});__nf.save.gold=640;__nf.save.shop.hp=[1,2];__nf.save.shop.dmg=[0,5];__nf.save.wins=1;__nf.save.ach.first_steps=1;__nf.save.ach.forest_clear=1;__nf.save.ach.brambles=1")
    for st in ('levels','ach','shop'):
        pg.evaluate(f"__nf.state='{st}'");shot(st)
    pg.evaluate("""__nf.state='menu'""");shot('menu2')
    pg.evaluate("""__nf.newGame(false);const g=__nf.G;g.t=380;g.p.hp=g.p.maxHp=9999;g.p.xpNext=1e9;g.hint=0;g.bossIdx=1;
      g.weapons.axe={id:'axe',stage:0,lvl:3,t:0,a:0};g.weapons.thorn={id:'thorn',stage:0,lvl:3,t:0,a:0};g.weapons.wisp={id:'wisp',stage:0,lvl:3,t:0,a:0};g.weapons.bow.lvl=4;
      g.passives.might=2;g.passives.heart=1;g.p.level=11;g.coins=14;g.kills=312;g.banner={text:'SWARM!',t:5,col:'#c9a0ff'};""")
    pg.keyboard.down('d');pg.wait_for_timeout(6500);pg.keyboard.up('d')
    shot('play')
    # pickup pop animation frames
    pg.evaluate("""const g=__nf.G;g.enemies.length=0;g.gems.length=0;for(let i=0;i<6;i++)g.gems.push({x:g.p.x+30+i*8,y:g.p.y+20-i*6,v:1,t:0,mag:false});g.t=380;""")
    pg.wait_for_timeout(120);shot('pop1');pg.wait_for_timeout(60);shot('pop2')
    pg.evaluate("const g=__nf.G;g.p.xpNext=1e9;g.pending=1;__nf.openLevelUp();g.lvlDelay=0")
    shot('levelup')
    pg.evaluate("const g=__nf.G;g.opts=[{kind:'evo',key:'bow'},{kind:'w',key:'axe',lvl:4},{kind:'p',key:'regen',lvl:1}];g.weapons.bow.lvl=6;")
    shot('levelup_evo')
    pg.evaluate("__nf.state='pause'");shot('pause')
    pg.evaluate("const g=__nf.G;g.won=true;__nf.state='victory'");shot('victory')
    pg.evaluate("__nf.state='play';const g=__nf.G;g.t=500;g.kills=999;g.coins=47;__nf.endRun(false)");shot('over')
    print(tag,errs)
    b.close()
