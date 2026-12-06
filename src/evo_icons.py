import os
SRC=os.path.dirname(os.path.abspath(__file__))
"""12x12 evolution icons: visibly upgraded versions of the 8x8 base weapon icons (gold trim, glow, extra parts)."""
N=12
class G:
    def __init__(s): s.g=[['.']*N for _ in range(N)]
    def p(s,x,y,c):
        x=int(round(x));y=int(round(y))
        if 0<=x<N and 0<=y<N: s.g[y][x]=c
    def line(s,x0,y0,x1,y1,c):
        n=int(max(abs(x1-x0),abs(y1-y0))*2)+1
        for i in range(n+1):
            t=i/n;s.p(x0+(x1-x0)*t,y0+(y1-y0)*t,c)
    def disc(s,cx,cy,r,c):
        for y in range(N):
            for x in range(N):
                if (x-cx)**2+(y-cy)**2<=r*r: s.p(x,y,c)
    def arc(s,cx,cy,r,a0,a1,c):
        import math
        n=60
        for i in range(n+1):
            a=math.radians(a0+(a1-a0)*i/n);s.p(cx+math.cos(a)*r,cy+math.sin(a)*r,c)
    def rows(s): return [''.join(r) for r in s.g]

def stormbow():
    g=G();pal=dict(V='#c8864a',g='#ffd34d',y='#f4eed6',c='#7fe0ff',w='#ffffff',s='#cfd8e0')
    g.arc(6.5,5.5,5.5,125,235,'V');g.arc(6.1,5.5,5.5,125,235,'V')
    g.p(3,1,'g');g.p(3,10,'g');g.p(2,2,'g');g.p(2,9,'g')
    g.line(3.4,1.5,3.4,9.5,'y')
    for (x1,y1) in [(11,2),(11,5.5),(11,9)]:
        g.line(4,5.5,x1-1,y1,'s');g.p(x1,y1,'w');g.p(x1-1,y1,'c')
    g.p(8,0,'c');g.p(9,1,'w');g.p(8,10,'c');g.p(9,11,'w');g.p(6,3,'c');g.p(6,8,'c')
    return pal,g.rows()
def skyfall():
    g=G();pal=dict(g='#ffd34d',G='#fff1a8',s='#cfd8e0',w='#ffffff',b='#8a5a2b',c='#7fe0ff')
    for (x,y) in [(1,0),(5,0),(1,5)]:
        g.line(x,y,x+4,y+4,'b');g.p(x-1,y,'g');g.p(x,y-1,'g');g.p(x+5,y+5,'w');g.p(x+4,y+5,'s');g.p(x+5,y+4,'s')
    g.arc(8.5,8.5,3,0,360,'g');g.p(11,2,'G');g.p(10,1,'c');g.p(0,10,'G');g.p(2,11,'c')
    return pal,g.rows()
def hatchets():
    pal=dict(s='#aab0ba',S='#e4e8f0',d='#5a6270',w='#c88a4a',b='#8a5a2b',g='#ffd34d')
    rows=[".....ss.ss..","....sSSsSSs.","...sSSSdSSSs","...sSSSdSSS.","....sSSdSS..",".....sSdb...","......db....",".....db.....","....db...g..","...db...g...","..db...g....",".db.........",]
    return pal,rows
def briar():
    g=G();pal=dict(g='#2f7a3e',G='#6bbf4a',r='#e0455a',R='#ff8a8a',d='#1c4a26',y='#ffd34d')
    for x,h in [(1,5),(3,8),(5.5,10),(8,8),(10,5)]:
        g.line(x,11,x+(0 if x<6 else 0),11-h,'g');g.p(x-1,11-h+1,'G');g.p(x+1,11-h+1,'G');g.p(x,11-h,'G')
    g.line(0,9,11,9,'d');g.disc(5.5,8,3,'g');g.p(5,7,'G');g.p(6,8,'G')
    for (x,y) in [(3,5),(8,4),(5,2)]:
        g.disc(x,y,1,'r');g.p(x,y,'y');g.p(x-1,y-1,'R')
    return pal,g.rows()
def choir():
    g=G();pal=dict(w='#7fe0ff',W='#ffffff',c='#2a9ad0',g='#ffd34d',G='#fff1a8')
    for (x,y,tx,ty) in [(5.5,1.8,0,-1.5),(9.2,5.5,1.5,0),(5.5,9.2,0,1.5),(1.8,5.5,-1.5,0)]:
        g.disc(x,y,1.5,'w');g.p(x,y,'W');g.p(x+tx,y+ty,'c')
    g.disc(5.5,5.5,1.7,'g');g.p(5,5,'G');g.p(6,5,'G');g.p(5.5,5.5,'W')
    g.arc(5.5,5.5,4.2,20,70,'g');g.arc(5.5,5.5,4.2,200,250,'g')
    return pal,g.rows()
def sunbeacon():
    g=G();pal=dict(d='#3a2a18',y='#ffd34d',Y='#fff1a8',o='#ff8a3a',r='#ff5a3a')
    for a in range(0,360,45):
        import math
        g.line(5.5+math.cos(math.radians(a))*4.2,5.5+math.sin(math.radians(a))*4.2,5.5+math.cos(math.radians(a))*5.8,5.5+math.sin(math.radians(a))*5.8,'y')
    g.disc(5.5,5.5,3.6,'d');g.disc(5.5,5.5,2.7,'o');g.disc(5.5,5.5,1.7,'y');g.p(5,5,'Y');g.p(6,5,'Y')
    return pal,g.rows()
def moonstorm():
    g=G();pal=dict(w='#eef4ff',c='#8aa4f0',g='#ffd34d')
    def cres(cx,cy,r,off,c):
        for y in range(N):
            for x in range(N):
                if (x-cx)**2+(y-cy)**2<=r*r and (x-cx-off)**2+(y-cy)**2>(r-0.6)**2: g.p(x,y,c)
    cres(4.5,6,5,2.2,'w');g.arc(4.5,6,5.3,110,250,'c')
    cres(9.5,2.2,2.3,1.2,'w');cres(9,9.5,2.3,1.2,'w')
    g.p(11,5,'g');g.p(7,0,'g');g.p(11,7,'c');g.p(8,6,'g')
    return pal,g.rows()
def tempest():
    g=G();pal=dict(g='#6a5a90',G='#b8a8e0',p='#d8c8ff',y='#ffe86a',Y='#ffffff',d='#3a2e5a')
    g.disc(3.5,3,2.4,'g');g.disc(6.5,2.5,3,'g');g.disc(9,3.5,2.2,'g');g.line(1,5,11,5,'g');g.line(1,4,11,4,'g')
    g.p(5,1,'G');g.p(7,1,'G');g.p(2,3,'G')
    g.line(4,5,2.5,7.5,'y');g.line(2.5,7.5,4.5,7.5,'y');g.line(4.5,7.5,2.5,11,'y');g.p(2,10,'Y')
    g.line(8,5,6.5,7.5,'y');g.line(6.5,7.5,8.5,7.5,'y');g.line(8.5,7.5,7,11,'y');g.p(7,10,'Y')
    g.p(10,8,'p');g.p(11,10,'p');g.p(10,6,'p')
    return pal,g.rows()
def lightswarm():
    g=G();pal=dict(y='#ffe066',Y='#fff6b0',c='#7fe0ff',w='#ffffff',d='#2a3a30',t='#2fb8a0')
    for (x,y) in [(3,3),(8,5),(4,8)]:
        g.disc(x,y,1.6,'y');g.p(x,y,'Y');g.p(x-2,y-1,'c');g.p(x+2,y-1,'c');g.p(x-2,y,'w');g.p(x+2,y,'w')
        g.p(x,y+2,'d')
    g.p(0,0,'t');g.p(11,1,'t');g.p(10,10,'t');g.p(1,11,'t');g.p(6,1,'Y');g.p(10,7,'Y');g.p(1,6,'Y')
    g.arc(5.5,5.5,5.2,200,250,'t');g.arc(5.5,5.5,5.2,20,70,'t')
    return pal,g.rows()
def plaguebloom():
    g=G();pal=dict(g='#6bbf4a',G='#a8e86a',d='#2a6a32',p='#e070c0',P='#ffb0e8',y='#ffd34d')
    import math
    for a in range(0,360,60):
        g.disc(5.5+math.cos(math.radians(a))*3.3,5.5+math.sin(math.radians(a))*3.3,1.7,'p')
    g.disc(5.5,5.5,2.6,'g');g.disc(5.5,5.5,1.6,'y');g.p(5,5,'P')
    for (x,y) in [(0,1),(11,0),(0,10),(11,11),(5,0),(5,11)]:
        g.p(x,y,'G')
    g.p(1,5,'d');g.p(10,5,'d')
    return pal,g.rows()
ICONS={'stormbow':stormbow,'skyfall':skyfall,'hatchets':hatchets,'briar':briar,'choir':choir,'sunbeacon':sunbeacon,'moonstorm':moonstorm,'tempest':tempest,'lightswarm':lightswarm,'plaguebloom':plaguebloom}
def add_all(add):
    for k,f in ICONS.items():
        pal,rows=f();add('ic_'+k,pal,[rows],12,12)
if __name__=='__main__':
    from PIL import Image
    sheet=Image.new("RGB",(len(ICONS)*128+16,12*10+16),(30,50,34))
    for i,(k,f) in enumerate(ICONS.items()):
        pal,rows=f()
        for y,r in enumerate(rows):
            for x,ch in enumerate(r):
                if ch!='.':
                    c=pal[ch].lstrip('#');rgb=tuple(int(c[j:j+2],16) for j in (0,2,4))
                    for dy in range(10):
                        for dx in range(10):sheet.putpixel((8+i*(120+8)+x*10+dx,8+y*10+dy),rgb)
    sheet.save('/tmp/evo_icons.png')
