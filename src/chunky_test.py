import os
SRC=os.path.dirname(os.path.abspath(__file__))
import sys
sys.path.insert(0,SRC)
import art3, hero3, mobs3, env3
from PIL import Image
art3.CEL=True
def sheet(items, sc=6, fn=os.path.join(SRC,'chunky_preview.png')):
    ims=[]
    for name,sp in items:
        fr=sp['frames'][0]
        im=Image.new('RGB',(sp['w'],sp['h']),(60,110,62)); px=im.load()
        for y,r in enumerate(fr):
            for x,ch in enumerate(r):
                if ch!='.': px[x,y]=art3.hex2rgb(sp['pal'][ch])
        ims.append(im.resize((sp['w']*sc,sp['h']*sc),Image.NEAREST))
        print(name,sp['w'],sp['h'],len(sp['pal']))
    W=sum(i.width+8 for i in ims); H=max(i.height for i in ims)
    out=Image.new('RGB',(W,H),(60,110,62)); x=0
    for im in ims: out.paste(im,(x,0)); x+=im.width+8
    out.save(fn)
items=[]
art3.K=0.55; items.append(('hero',hero3.build()))
art3.K=0.5
items.append(('bat',art3.pack([mobs3.bat(i) for i in range(4)])))
items.append(('wolf',art3.pack([mobs3.wolf(i) for i in range(4)])))
items.append(('boar',art3.pack([mobs3.boar(i) for i in range(4)])))
art3.K=0.62
for kind in ('archer','poacher'):
    items.append((kind,art3.pack([mobs3.human(i,kind) for i in range(4)])))
art3.K=0.5
items.append(('wisp',art3.pack([mobs3.wisp(i) for i in range(4)])))
items.append(('treant',art3.pack([mobs3.treant(i) for i in range(4)])))
sheet(items)
