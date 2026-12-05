from playwright.sync_api import sync_playwright
W,H=390,844
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(250)
    def shot(n,w=120):
        pg.wait_for_timeout(w);pg.screenshot(path=f'/tmp/pl_{n}.png')
    shot('menu_a',0)
    pg.wait_for_timeout(500);shot('menu_b',0)
    pg.evaluate("__nf.save.ach.first_steps=1;__nf.save.ach.maxed=1;__nf.state='ach'");shot('ach',250)
    pg.evaluate("""__nf.state='menu'""")
    pg.evaluate("""__nf.newGame(false);const g=__nf.G;g.t=380;g.p.hp=g.p.maxHp=9999;g.p.xpNext=1e9;g.hint=0;g.bossIdx=1;g.banner={text:'SWARM!',t:5,col:'#c9a0ff'};""")
    pg.keyboard.down('d');pg.wait_for_timeout(5000)
    pg.evaluate("const g=__nf.G;g.p.inv=0.55;g.hurtT=0.35;g.p.hp=g.p.maxHp*0.2;g.fx.push({k:'ring',x:g.p.x,y:g.p.y,r0:8,r1:64,t:0.3,max:0.45,c:'#ffd86b',w:3});g.p.lvT=0.3;g.p.xf=0.1;")
    shot('play',30)
    pg.keyboard.up('d')
    pg.evaluate("const g=__nf.G;g.pending=1;__nf.openLevelUp()");shot('lvl_a',150)
    pg.wait_for_timeout(600);shot('lvl_b',0)
    pg.evaluate("const g=__nf.G;g.p.hp=100;g.p.maxHp=100;__nf.state='play';g.newAch=[{name:'Into the Woods',rwt:'Unlocks the Shop'}];g.t=222;g.kills=137;g.result={win:false,gold:84,newBest:true};__nf.state='over'")
    shot('over_a',450);shot('over_b',500);shot('over_c',1200)
    print(errs);b.close()
