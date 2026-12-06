import os,sys
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 400
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(800)
    r=pg.evaluate("""(N)=>{const n=__nf;n.newGame(false);const g=n.G;g.t=420;g.nextEvent=1e9;g.nextSwarm=1e9;g.bossIdx=99;g.p.hp=g.p.maxHp=1e9;n.state='play';
      const ty=['bat','wolf','boar','archer','spider','druid'];
      g.weapons={};for(const w of ['bow','axe','wisp','firefly','spore','thorn']){g.weapons[w]={id:w,stage:0,lvl:7,t:0.1,a:0};}
      for(let i=0;i<N;i++){n.spawnEnemy(ty[i%ty.length],i/N*6.28,120+(i%9)*40,1);}
      const out={};
      let t0=performance.now();for(let i=0;i<120;i++)n.update(0.016);out.update=(performance.now()-t0)/120;
      const ctx=document.getElementById('c').getContext('2d');
      t0=performance.now();for(let i=0;i<60;i++){ctx.setTransform(2,0,0,2,0,0);n.renderWorld();n.renderHUD();}out.render=(performance.now()-t0)/60;
      out.enemies=g.enemies?g.enemies.length:-1;out.parts=g.parts.length;return out;}""",N)
    print(N,r,errs);b.close()
