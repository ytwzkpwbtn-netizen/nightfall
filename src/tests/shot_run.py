import os,sys,json
from playwright.sync_api import sync_playwright
LV=int(os.environ.get('LV','1'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(1500)
    pg.evaluate("""for(const k of ['shop','evo','level2','weapon:axe','weapon:thorn','weapon:wisp','weapon:lantern','weapon:crescent','weapon:storm','weapon:firefly','weapon:spore','weapon:flask','passive:regen','passive:haste','passive:hide','passive:tome','passive:ring','passive:twin','passive:frost'])__nf.save.unl[k]=1;
    __nf.newGame(false,%d);const g=__nf.G;g.hint=0;g.p.maxHp=1e7;g.p.hp=1e7;
    __nf.setBot({x:0,y:0});
    window.__adv=(sec)=>{const g=__nf.G;const n=Math.round(sec*30);let t0=performance.now();
      for(let i=0;i<n;i++){
        // flee-ish bot
        let fx=0,fy=0;for(const e of g.enemies){const dx=g.p.x-e.x,dy=g.p.y-e.y,d2=dx*dx+dy*dy;if(d2<200*200){fx+=dx/(d2+1);fy+=dy/(d2+1);}}
        const m=Math.hypot(fx,fy);__nf.setBot(m>0?{x:fx/m,y:fy/m}:{x:Math.sin(g.t),y:Math.cos(g.t*0.7)});
        g.p.hp=g.p.maxHp;
        if(__nf.state==='levelup'){__nf.choose(g.opts[Math.floor(Math.random()*g.opts.length)]);if(__nf.state==='levelup')__nf.state='play';}
        if(__nf.state==='victory'){__nf.state='play';}
        if(__nf.state!=='play')__nf.state='play';
        __nf.update(1/30);
      }
      return performance.now()-t0;};
    """ % LV)
    for T in [int(x) for x in os.environ.get('TS','45,200,420,640,800').split(',')]:
        cur=pg.evaluate("__nf.G.t")
        pg.evaluate(f"__adv({T}-__nf.G.t)")
        pg.evaluate("__nf.state='play'");pg.wait_for_timeout(250)
        rt=pg.evaluate("(()=>{const t=performance.now();for(let i=0;i<20;i++){__nf.renderWorld();__nf.renderHUD();}return (performance.now()-t)/20})()")
        info=pg.evaluate("JSON.stringify({t:Math.round(__nf.G.t),en:__nf.G.enemies.length,lvl:__nf.G.p.level,w:Object.keys(__nf.G.weapons).join(','),parts:__nf.G.parts.length})")
        print(T,info,'render ms',round(rt,1))
        pg.screenshot(path=f'/tmp/aud/run{LV}_{T}.png')
    print(errs[:5]);b.close()
