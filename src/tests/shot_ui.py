import os,sys
from playwright.sync_api import sync_playwright
names=sys.argv[1:] or ['menu','levels','settings','stats']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(1500)
    pg.evaluate("__nf.save.unl.shop=1;__nf.save.ach.first_steps=1;__nf.save.claimed.first_steps=1;__nf.save.ach.veteran=1;__nf.save.gold=640;__nf.save.runs=13;__nf.save.best=252;__nf.save.stats.kills=1840;__nf.save.unl['mod:swarm']=1")
    for n in names:
        st={'menu':'menu','levels':'levels','settings':'settings','stats':'stats','shop':'shop','ach':'ach'}.get(n,n)
        if n in('gloss','best'):
            pg.evaluate(f"__nf.codexTab='{'g' if n=='gloss' else 'b'}';__nf.state='codex'")
        else: pg.evaluate(f"__nf.state='{st}'")
        pg.wait_for_timeout(1300);pg.screenshot(path=f'/tmp/ui_{n}.png')
    print(errs);b.close()
