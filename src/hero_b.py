"""Huntress from the approved SpriteCook base (huntress_base.png, 48x64). Frames are derived by moving parts of that base.
0 stand, 1 walk A, 2 walk pass, 3 walk B, 4 idle breathe, 5 hurt, 6 bow drawn, 7 release"""
import os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
W,H=48,64
def load():
    im=Image.open(os.path.join(HERE,'huntress_base.png')).convert('RGBA')
    g=[[None]*W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            r,gg,b,a=im.getpixel((x,y))
            if a>=128:g[y][x]=(r,gg,b)
    return g
def copy(g):return [r[:] for r in g]
def region(g,x0,x1,y0,y1):
    return {(x,y):g[y][x] for y in range(y0,y1) for x in range(x0,x1) if g[y][x]}
def clear(g,x0,x1,y0,y1):
    for y in range(y0,y1):
        for x in range(x0,x1):g[y][x]=None
def paste(g,pix,dx,dy,under=False,over=True):
    for (x,y),c in pix.items():
        nx,ny=x+dx,y+dy
        if 0<=nx<W and 0<=ny<H and (over or g[ny][nx] is None):g[ny][nx]=c
def move(g,x0,x1,y0,y1,dx,dy,keep_under=False):
    pix=region(g,x0,x1,y0,y1);clear(g,x0,x1,y0,y1);paste(g,pix,dx,dy,over=not keep_under)
def shift_all(g,dx,dy):
    pix=region(g,0,W,0,H);n=[[None]*W for _ in range(H)];paste(n,pix,dx,dy);return n
def shear(g,lean):
    n=[[None]*W for _ in range(H)]
    for y in range(H):
        dx=round(lean*max(0,57-y)/57)
        for x in range(W):
            if g[y][x]:
                nx=x+dx
                if 0<=nx<W:n[y][nx]=g[y][x]
    return n
def walk(base,front_dx,back_dx,front_lift,back_lift,sway):
    g=copy(base)
    move(g,0,36,50,57,sway,0)   # cloak hem sways
    move(g,8,21,57,64,back_dx,-back_lift,keep_under=True)
    move(g,21,36,57,64,front_dx,-front_lift,keep_under=True)
    return g
def build():
    b=load()
    F=[b]
    F.append(walk(b,2,-2,0,1,-1))
    p=walk(b,-1,1,1,0,0); F.append(p)
    F.append(walk(b,-2,2,1,0,1))
    br=copy(b);move(br,0,34,0,30,0,1);F.append(br)       # breathe
    F.append(shift_all(b,-2,0))                            # hurt
    d=shear(b,-2);move(d,0,34,0,40,-1,0)                       # lean back, arrow nocked
    for x in range(26,48):
        d[31][x]=(123,89,65)
    for x in range(26,30):d[31][x]=(229,223,183)
    d[31][47]=(192,190,176);d[31][46]=(192,190,176);d[30][26]=(229,223,183);d[32][26]=(229,223,183)
    F.append(d)
    r=shift_all(b,1,0);F.append(r)                         # release
    import math
    # 8-13: run cycle (leaning in, long strides, cloak streaming back, body bob)
    for i in range(6):
        ph=i/6*2*math.pi;s_=math.sin(ph);c_=math.cos(ph)
        g=walk(b,round(4*s_),-round(4*s_),max(0,round(2.4*-s_)),max(0,round(2.4*s_)),-2+round(1.4*math.sin(ph+1)))
        g=shear(g,2)
        g=shift_all(g,1,-round(abs(c_)*1.6))
        F.append(g)
    # 14-15: idle sway (cloak hem and hair drift, shoulders settle)
    for sw_ in (1,-1):
        g=copy(b);move(g,0,36,50,57,sw_,0);move(g,0,34,0,24,0,0);move(g,12,34,0,18,sw_ if sw_>0 else 0,0)
        F.append(g)
    return F
def add(S):
    F=build();cols=[]
    for g in F:
        for row in g:
            for c in row:
                if c and c not in cols:cols.append(c)
    chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    pal={chars[i]:'#%02x%02x%02x'%c for i,c in enumerate(cols)}
    cm={c:chars[i] for i,c in enumerate(cols)}
    fr=[[''.join(cm[c] if c else '.' for c in row) for row in g] for g in F]
    S['huntress']={'w':W,'h':H,'pal':pal,'frames':fr}
if __name__=='__main__':
    F=build();sheet=Image.new('RGBA',(W*len(F)+len(F)*2,H),(90,110,90,255))
    for i,g in enumerate(F):
        for y in range(H):
            for x in range(W):
                if g[y][x]:sheet.putpixel((i*(W+2)+x,y),g[y][x]+(255,))
    sheet.resize((sheet.width*4,sheet.height*4),Image.NEAREST).save('/tmp/hb_sheet.png')
