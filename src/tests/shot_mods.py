import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(700)
    pg.evaluate("(()=>{const n=__nf;n.save.unl['mod:nightmare']=1;n.save.unl['mod:glass']=1;n.save.mods={nightmare:true};n.state='levels';})()")
    pg.wait_for_timeout(700);pg.screenshot(path='/tmp/mods.png')
    pg.evaluate("(()=>{const n=__nf;n.save.mods={nightmare:true,glass:true};n.newGame(false);})()")
    pg.wait_for_timeout(300);print(pg.evaluate("JSON.stringify([__nf.G.mods,__nf.G.p.maxHp,__nf.G.p.dmgMul])"),errs);b.close()
