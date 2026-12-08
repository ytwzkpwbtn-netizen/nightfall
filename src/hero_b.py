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
    # tag the eye pixels so they survive every shift and the half-size pass
    for (x,y) in((24,13),(24,14)):g[y][x]=(251,250,249)
    for (x,y) in((25,13),(26,13),(25,14),(26,14)):g[y][x]=(1,2,3)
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
def line(g,x0,y0,x1,y1,c,empty=False):
    n=max(abs(x1-x0),abs(y1-y0),1)
    for i in range(n+1):
        x=round(x0+(x1-x0)*i/n);y=round(y0+(y1-y0)*i/n)
        if 0<=y<len(g) and 0<=x<len(g[0]) and (not empty or g[y][x] is None):g[y][x]=c
def pose(base,kind):
    g=[r[:] for r in base]
    skin=(238,176,132);dark=(38,24,26);wood=(112,76,48);pale=(222,216,190);steel=(190,196,206);sleeve=(94,126,60)
    if kind=='draw':
        # string drawn back to the chin, arrow nocked, pulling arm bent
        line(g,21,1,12,14,pale,True);line(g,12,14,21,27,pale,True)
        line(g,12,14,22,14,wood);g[13][12]=pale;g[15][12]=pale;g[14][23]=steel
        line(g,8,10,11,14,sleeve);g[14][11]=skin;g[14][10]=skin;g[13][10]=dark
    else:
        # released: string snaps straight, pulling hand flung back
        line(g,20,1,20,27,pale)
        line(g,8,10,6,13,sleeve);g[13][6]=skin;g[14][6]=skin;g[14][5]=skin
    return g
def lean(g,dx):
    n=[[None]*len(g[0]) for _ in g]
    for y in range(len(g)):
        for x in range(len(g[0])):
            if g[y][x]:
                nx=x+(dx if y<22 and x<17 else 0)
                if 0<=nx<len(g[0]):n[y][nx]=g[y][x]
    return n
def add(S):
    F=build();L=[ds(g) for g in F]
    L[6]=pose(L[0],'draw');L[7]=pose(L[0],'rel')
    L=quant(L,16)
    cols=[]
    for g in L:
        for row in g:
            for c in row:
                if c and c not in cols:cols.append(c)
    chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    pal={chars[i]:'#%02x%02x%02x'%c for i,c in enumerate(cols)}
    cm={c:chars[i] for i,c in enumerate(cols)}
    fr=[[''.join(cm[c] if c else '.' for c in row) for row in g] for g in L]
    S['huntress']={'w':W//2,'h':H//2,'pal':pal,'frames':fr}
if __name__=='__main__':
    F=build();sheet=Image.new('RGBA',(W*len(F)+len(F)*2,H),(90,110,90,255))
    for i,g in enumerate(F):
        for y in range(H):
            for x in range(W):
                if g[y][x]:sheet.putpixel((i*(W+2)+x,y),g[y][x]+(255,))
    sheet.resize((sheet.width*4,sheet.height*4),Image.NEAREST).save('/tmp/hb_sheet.png')

# ---- low-res version: half size, chunkier, so animation reads cleanly ----
def ds(g):
    h2,w2=H//2,W//2
    g=[r[:] for r in g]
    ix=iy=n=0
    SK=(240,182,144)
    for y in range(H):
        for x in range(W):
            c=g[y][x]
            if c==(1,2,3):ix+=x;iy+=y;n+=1;g[y][x]=SK
            elif c==(251,250,249):g[y][x]=SK
    out=[[None]*w2 for _ in range(h2)]
    for y in range(h2):
        for x in range(w2):
            px=[g[2*y+j][2*x+i] for j in (0,1) for i in (0,1) if g[2*y+j][2*x+i]]
            if len(px)>=2:
                dk=min(px,key=lambda c:sum(c))
                avg=tuple(sum(c[k] for c in px)//len(px) for k in range(3))
                out[y][x]=dk if sum(dk)<110 and len(px)<4 else avg
    if n:
        ex,ey=int(ix/n/2),int(iy/n/2)
        out[ey][ex]=(26,44,32)
        if out[ey][ex-1]:out[ey][ex-1]=(240,234,214)
    return out
def quant(frames,ncol=15):
    cols=[]
    must=[(26,44,32),(240,234,214)]
    for g in frames:
        for row in g:
            for c in row:
                if c:cols.append(c)
    from collections import Counter
    cnt=Counter(cols)
    pal=list(must)
    for c,_ in cnt.most_common():
        if all(sum(abs(c[k]-q[k]) for k in range(3))>34 for q in pal):pal.append(c)
        if len(pal)>=ncol:break
    def near(c):return min(pal,key=lambda q:sum((c[k]-q[k])**2 for k in range(3)))
    return [[[near(c) if c else None for c in row] for row in g] for g in frames]
