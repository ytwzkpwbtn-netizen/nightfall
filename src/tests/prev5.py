import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
import art3,mobs5
from PIL import Image
art3.CEL=True
items=[('skel',0.62,lambda i:mobs5.skeleton(i,'skel')),('arch',0.62,lambda i:mobs5.skeleton(i,'archer')),('knight',0.62,lambda i:mobs5.skeleton(i,'knight')),('zombie',0.62,mobs5.zombie),('ghost',0.5,mobs5.ghost),('gk',0.55,mobs5.grave_knight),('necro',0.5,mobs5.necromancer),('lich',0.5,mobs5.lich)]
ims=[]
for n,k,f in items:
    art3.K=k;sp=art3.pack([f(i) for i in range(4)])
    print(n,sp['w'],sp['h'])
    im=Image.new('RGB',(sp['w'],sp['h']),(61,74,68));px=im.load()
    for y,r in enumerate(sp['frames'][0]):
        for x,ch in enumerate(r):
            if ch!='.':px[x,y]=art3.hex2rgb(sp['pal'][ch])
    ims.append(im.resize((sp['w']*8,sp['h']*8),Image.NEAREST))
W=sum(i.width+10 for i in ims);H=max(i.height for i in ims)
sh=Image.new('RGB',(W,H),(61,74,68));x=0
for i in ims:sh.paste(i,(x,H-i.height));x+=i.width+10
sh.save('/tmp/mobs5.png');print(sh.size)
