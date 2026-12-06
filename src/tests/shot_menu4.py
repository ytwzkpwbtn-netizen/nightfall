import os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))+'?safe=1');pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/m4_a.png')
    best=0
    for i in range(14):
        pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/m4_s{i}.png',clip={'x':40,'y':70,'width':310,'height':100})
    pg.wait_for_timeout(2000);pg.screenshot(path='/tmp/m4_b.png')
    print(errs);b.close()
ims=[Image.open(f'/tmp/m4_s{i}.png').convert('L') for i in range(14)]
ds=[sum(ImageChops.difference(ims[i],ims[0]).point(lambda v:255 if v>40 else 0).getdata())//255 for i in range(14)]
print(ds); k=max(range(14),key=lambda i:ds[i]);print(k)
