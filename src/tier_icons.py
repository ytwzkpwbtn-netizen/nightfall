"""Weapon form icons. Tier 1 of the original weapons keeps its 8x8 icon; tiers 2-3 (and all tiers of the
starter weapons) are drawn here on a 10x10 grid so each form reads as a new object, not a recolour."""
import math
N=10
class G:
    def __init__(s,n=N): s.n=n;s.g=[['.']*n for _ in range(n)]
    def p(s,x,y,c):
        x=int(round(x));y=int(round(y))
        if 0<=x<s.n and 0<=y<s.n: s.g[y][x]=c
    def line(s,x0,y0,x1,y1,c):
        n=int(max(abs(x1-x0),abs(y1-y0))*2)+1
        for i in range(n+1):
            t=i/n;s.p(x0+(x1-x0)*t,y0+(y1-y0)*t,c)
    def disc(s,cx,cy,r,c):
        for y in range(s.n):
            for x in range(s.n):
                if (x-cx)**2+(y-cy)**2<=r*r: s.p(x,y,c)
    def arc(s,cx,cy,r,a0,a1,c):
        k=80
        for i in range(k+1):
            a=math.radians(a0+(a1-a0)*i/k);s.p(cx+math.cos(a)*r,cy+math.sin(a)*r,c)
    def rows(s): return [''.join(r) for r in s.g]

# ---------------- bow: Short Bow (base) -> Longbow -> War Bow
def bow2():
    g=G();pal=dict(V='#7a4a22',v='#a8703a',w='#e0c890',y='#f4eed6',s='#cfd8e0',r='#d8483c')
    g.arc(7.2,4.5,6.2,120,240,'V');g.arc(7.6,4.5,6.2,128,232,'v')
    g.p(1,4,'w');g.p(1,5,'w');g.line(4,0,4,9,'y')
    g.line(2,4.5,8,4.5,'s');g.p(9,4.5,'s');g.p(8,3.5,'s');g.p(8,5.5,'s');g.p(1,3,'r');g.p(1,6,'r')
    return pal,g.rows()
def bow3():
    g=G();pal=dict(V='#6a1e22',v='#a83a32',g='#ffd34d',y='#f4eed6',a='#ffe58a',w='#ffffff')
    g.arc(6.8,4.5,5.4,125,235,'V');g.arc(7.1,4.5,5.4,135,225,'v')
    g.p(3,0,'g');g.p(4,0,'g');g.p(3,9,'g');g.p(4,9,'g');g.p(1,4,'g');g.p(1,5,'g')
    g.line(3.6,0.6,3.6,8.4,'y')
    g.line(2,4.5,8,4.5,'a');g.p(9,4.5,'w');g.p(8,3.5,'g');g.p(8,5.5,'g')
    return pal,g.rows()
# ---------------- axe: Woodsman's Axe -> Throwing Axes -> Battle Axes
def axe2():
    g=G();pal=dict(d='#4a5060',s='#9aa4b4',S='#e4e8f0',w='#7a4a22',W='#a8703a')
    g.line(2,9,7,2,'w');g.line(2.5,9,7.5,2,'W')
    g.disc(6.2,2.6,2.4,'s');g.p(7,1,'S');g.p(8,2,'S');g.p(8,3,'S');g.p(5,2,'d');g.p(5,3,'d')
    g.line(0,6,3,3,'s');g.p(0,6,'S');g.p(1,5,'S')
    return pal,g.rows()
def axe3():
    g=G();pal=dict(d='#3a3e4a',s='#aab0ba',S='#ffffff',g='#ffd34d',w='#5a2a1e',r='#c03a30')
    g.line(1,9,6,3,'w');g.p(3,7,'r');g.p(4,6,'r')
    g.disc(6,3,3,'s');g.disc(4.2,2.6,1.3,'.');g.p(8,1,'S');g.p(9,2,'S');g.p(9,3,'S');g.p(8,5,'S');g.p(7,6,'s')
    g.arc(6,3,3.1,-80,60,'g');g.p(6,3,'d')
    return pal,g.rows()
# ---------------- thorn: Thorn Seeds -> Thornfield -> Bramble Thicket
def thorn2():
    g=G();pal=dict(g='#2f7a3e',G='#6bbf4a',d='#1c4a26',r='#e0455a',R='#ff9aa8')
    for x in (1,4,7):
        g.line(x+0.5,9,x+0.5,2,'g');g.p(x-0.5,4,'G');g.p(x+1.5,5,'G');g.p(x+0.5,1,'G')
    g.line(0,7,9,7,'d');g.line(0,8,9,8,'g')
    for (x,y) in [(2.5,3),(6,2),(8.5,4)]:g.p(x,y,'r')
    g.p(6,1,'R')
    return pal,g.rows()
def thorn3():
    g=G();pal=dict(g='#3a5a2a',G='#7ad05a',d='#1a2a14',p='#8a2a5a',r='#e0455a',R='#ffb0c0',y='#ffd34d')
    g.arc(4.5,9,6,200,340,'g');g.arc(4.5,9,4.5,200,340,'d')
    for (x,y) in [(0,4),(2,1),(5,0),(8,1),(9,4)]:g.p(x,y,'G')
    for (x,y) in [(2,5),(5,3),(7,5)]:
        g.disc(x,y,1,'r');g.p(x,y,'y');g.p(x-1,y-1,'R')
    g.line(0,9,9,9,'p')
    return pal,g.rows()
# ---------------- wisp: Lone Wisp -> Wisp Guard -> Wisp Host
def wisp2():
    g=G();pal=dict(w='#7fe0ff',W='#ffffff',c='#2a9ad0')
    for (x,y) in [(3,3.5),(6.5,6)]:
        g.disc(x,y,1.8,'c');g.disc(x,y,1.2,'w');g.p(x,y,'W')
    g.p(4,6,'c');g.p(3,7,'c');g.p(6,2,'c');g.p(7,3,'c');g.p(1,1,'w');g.p(9,8,'w')
    return pal,g.rows()
def wisp3():
    g=G();pal=dict(w='#9ff0ff',W='#ffffff',c='#2a9ad0',g='#ffd34d',G='#fff1a8')
    g.arc(4.5,4.5,3.6,0,360,'c')
    for a in (270,30,150):
        x=4.5+math.cos(math.radians(a))*3.6;y=4.5+math.sin(math.radians(a))*3.6
        g.disc(x,y,1.3,'w');g.p(x,y,'W')
    g.disc(4.5,4.5,1.2,'g');g.p(4.5,4.5,'G')
    return pal,g.rows()
# ---------------- lantern: Tin Lantern -> Ember Lantern -> Blaze Lantern
def lantern2():
    g=G();pal=dict(d='#5a3a18',b='#c8983a',y='#ffd34d',Y='#fff1a8',o='#ff8a3a',r='#d8481c')
    g.p(4,0,'b');g.p(5,0,'b');g.line(3,1,6,1,'d')
    for y in range(2,8):g.p(2,y,'b');g.p(7,y,'b')
    g.line(2,2,7,2,'b');g.line(2,8,7,8,'b');g.line(3,9,6,9,'d')
    for y in range(3,8):
        for x in range(3,7):g.p(x,y,'y')
    g.p(4,4,'Y');g.p(5,4,'Y');g.p(4,5,'o');g.p(5,6,'o');g.p(4,6,'r');g.p(5,5,'Y')
    return pal,g.rows()
def lantern3():
    g=G();pal=dict(d='#2a1a0a',g='#ffd34d',Y='#ffffff',y='#fff1a8',o='#ffb040',r='#ff6a2a')
    for (x,y) in [(0,1),(9,1),(0,8),(9,8),(4.5,0)]:g.p(x,y,'o')
    g.line(3,1,6,1,'g')
    for y in range(2,8):g.p(2,y,'g');g.p(7,y,'g')
    g.line(2,2,7,2,'d');g.line(2,8,7,8,'g');g.line(3,9,6,9,'g')
    for y in range(3,8):
        for x in range(3,7):g.p(x,y,'y')
    g.p(4,4,'Y');g.p(5,4,'Y');g.p(4,5,'Y');g.p(5,5,'Y');g.p(4,6,'o');g.p(5,7,'r');g.p(4,7,'o')
    g.p(1,4,'r');g.p(8,5,'r')
    return pal,g.rows()
# ---------------- crescent: Sickle Blade -> Crescent Blades -> Lunar Blades
def moon2():
    g=G();pal=dict(w='#e8f0ff',c='#8aa4f0',d='#4a5aa0')
    g.arc(4,4,3.6,100,260,'w');g.arc(4.6,4,3.2,110,250,'c')
    g.arc(6,6,3,-80,80,'w');g.arc(5.4,6,2.6,-70,70,'c');g.p(9,6,'d')
    return pal,g.rows()
def moon3():
    g=G();pal=dict(w='#ffffff',W='#e8f0ff',c='#8aa4f0',g='#ffd34d',G='#fff1a8')
    g.disc(4.5,4.5,4,'c');g.disc(4.5,4.5,3.3,'W');g.disc(6,3.6,3.2,'.')
    g.arc(4.5,4.5,4.2,95,265,'g');g.p(4,1,'G');g.p(4,8,'G');g.p(1,4,'w')
    g.p(8,7,'G');g.p(7,8,'g')
    return pal,g.rows()
# ---------------- firefly: Glow Jar -> Firefly Swarm -> Ember Swarm
def firefly2():
    g=G();pal=dict(y='#ffe066',Y='#fff6b0',w='#bfe8ff',d='#2a3a30')
    for (x,y) in [(2,2),(7,3),(4,7)]:
        g.p(x,y,'Y');g.p(x+1,y,'y');g.p(x-1,y,'y');g.p(x,y-1,'w');g.p(x,y+1,'d')
    g.p(0,5,'y');g.p(9,7,'y');g.p(5,0,'y')
    return pal,g.rows()
def firefly3():
    g=G();pal=dict(o='#ff8a3a',y='#ffd34d',Y='#ffffff',r='#d8481c')
    for (x,y) in [(2,2),(7,3),(4,7)]:
        g.disc(x,y,1.2,'o');g.p(x,y,'Y');g.p(x-1,y+1,'r');g.p(x-2,y+2,'r')
    for (x,y) in [(0,8),(9,7),(5,0),(9,0)]:g.p(x,y,'y')
    return pal,g.rows()
# ---------------- spore: Puffball -> Spore Cloud -> Toxic Cloud
def spore2():
    g=G();pal=dict(g='#6bbf4a',G='#a8e86a',d='#2a6a32',p='#e070c0',P='#ffb0e8')
    g.disc(3.5,4.5,2.6,'g');g.disc(6.5,4,2.4,'g');g.disc(5,6,2.4,'g');g.p(3,3,'G');g.p(6,3,'G');g.p(5,5,'G')
    for (x,y) in [(1,1),(8,1),(0,7),(9,8),(5,9)]:g.p(x,y,'p')
    g.p(2,6,'d');g.p(7,6,'d');g.p(8,0,'P')
    return pal,g.rows()
def spore3():
    g=G();pal=dict(g='#7a3aa0',G='#c070e8',d='#3a1a50',y='#c8ff6a',Y='#efffb0')
    g.disc(3,5,2.8,'g');g.disc(6.5,4.5,2.8,'g');g.disc(5,6.5,2.5,'g');g.p(3,4,'G');g.p(6,3,'G')
    g.p(4,5,'d');g.p(6,5,'d');g.p(5,7,'d')
    for (x,y) in [(0,1),(9,1),(1,9),(8,9),(5,0)]:g.p(x,y,'y')
    g.p(2,2,'Y');g.p(8,7,'Y')
    return pal,g.rows()
# ---------------- flask: Clay Flask -> Bog Flask -> Brimstone Flask
def flask2():
    g=G();pal=dict(d='#1a2418',g='#7bd04a',G='#c8ff8a',b='#4a8a2a',w='#e8f0e0',c='#8a6a3a')
    g.line(4,0,5,0,'c');g.line(4,1,5,1,'d');g.line(3,2,6,2,'d')
    g.disc(4.5,6,3.4,'d');g.disc(4.5,6,2.6,'g');g.line(2,6,7,6,'b');g.disc(4.5,7.3,1.6,'b')
    g.p(3,4,'G');g.p(4,4,'w');g.p(6,3,'G');g.p(7,1,'G');g.p(8,0,'G')
    return pal,g.rows()
def flask3():
    g=G();pal=dict(d='#2a1208',o='#ff8a3a',O='#ffd34d',r='#c03020',g='#ffd34d',w='#fff1a8')
    g.line(4,0,5,0,'g');g.line(4,1,5,1,'g');g.line(3,2,6,2,'d')
    g.disc(4.5,6,3.4,'d');g.disc(4.5,6,2.6,'o');g.disc(4.5,7.3,1.6,'r')
    g.p(3,4,'O');g.p(4,4,'w');g.p(7,2,'r');g.p(8,1,'o');g.p(1,2,'o');g.arc(4.5,6,3.5,200,340,'g')
    return pal,g.rows()
# ---------------- storm: Static Charm -> Storm Charm -> Thunder Charm
def storm2():
    g=G();pal=dict(g='#8a96b0',G='#d4dcf0',y='#ffe86a',Y='#ffffff')
    g.disc(3,2.5,2,'g');g.disc(6,2,2.2,'g');g.disc(4.5,3,1.8,'G');g.line(1,3.5,8,3.5,'g')
    g.line(3,5,2,7,'y');g.line(2,7,3,7,'y');g.line(3,7,2,9,'y')
    g.line(6.5,5,5.5,7,'y');g.line(5.5,7,6.5,7,'y');g.line(6.5,7,5.5,9,'Y')
    return pal,g.rows()
def storm3():
    g=G();pal=dict(g='#4a5070',G='#8a96b0',y='#ffe86a',Y='#ffffff',o='#ffd34d')
    g.disc(2.5,2.5,2.2,'g');g.disc(6.5,2.2,2.4,'g');g.disc(4.5,3,2,'G');g.line(0,4,9,4,'g')
    g.line(5,4,3,6.5,'y');g.line(3,6.5,5.5,6.5,'Y');g.line(5.5,6.5,3.5,9,'y')
    g.p(0,7,'o');g.p(9,6,'o');g.p(8,8,'o');g.p(1,9,'o')
    return pal,g.rows()
# ---------------- snare: Rope Snare -> Hunter's Snare -> Bear Trap
def snare2():
    g=G();pal=dict(d='#14161c',s='#8a94a6',S='#e8eef8',w='#7a4a22')
    g.arc(4.5,4.5,4,200,340,'s');g.arc(4.5,4.5,4,20,160,'s')
    for x in (2,4,6):g.p(x+0.5,2,'S');g.p(x+0.5,7,'S')
    g.p(1,3,'S');g.p(8,3,'S');g.p(1,6,'S');g.p(8,6,'S')
    g.line(0,4.5,9,4.5,'d');g.disc(4.5,4.5,1,'s');g.line(4.5,9,4.5,8,'w');g.p(5.5,9,'w')
    return pal,g.rows()

def snare3():
    g=G();pal=dict(d='#14161c',s='#6a7486',S='#ffffff',g='#ffd34d',r='#a02a2a')
    g.arc(4.5,4.5,4.4,195,345,'s');g.arc(4.5,4.5,4.4,15,165,'s')
    for x in (1.5,3,4.5,6,7.5):g.line(x,1.4,x,2.4,'S');g.line(x,6.6,x,7.6,'S')
    g.line(0,4.5,9,4.5,'g');g.disc(4.5,4.5,1.3,'g');g.p(4.5,4.5,'r')
    g.p(0,1,'r');g.p(9,8,'r')
    return pal,g.rows()

def spear1():
    g=G();pal=dict(w='#8a5a2b',W='#c8935a',t='#e8c890')
    g.line(0,9,7,2,'w');g.line(1,9,7.5,2.5,'W');g.line(7,2,9,0,'t');g.p(8,0,'t');g.p(9,1,'t')
    return pal,g.rows()
def spear2():
    g=G();pal=dict(w='#7a4a22',W='#a8703a',s='#9aa4b4',S='#e4e8f0',d='#4a5060')
    g.line(0,9,6,3,'w');g.line(0.6,9,6.4,3.4,'W')
    g.line(6,3,9,0,'s');g.p(7,1,'S');g.p(8,1,'S');g.p(6,2,'s');g.p(7,3,'s');g.p(6,4,'d');g.p(5,3,'d')
    return pal,g.rows()
def spear3():
    g=G();pal=dict(w='#3a2a1e',r='#c03a30',R='#ff6a5a',s='#cfd8e0',S='#ffffff',g='#ffd34d')
    g.line(0,9,5,4,'w');g.p(2,7,'g');g.p(4,5,'g')
    g.disc(7,2,1.5,'s');g.line(6,3,9,0,'S');g.p(8,1,'S');g.p(5,4,'g');g.p(6,5,'r');g.p(5,6,'r');g.p(6,6,'R');g.p(4,6,'r')
    return pal,g.rows()
# ---------------- NEW: knives: Rusty Knife -> Throwing Knives -> Assassin's Knives
def knife1():
    g=G();pal=dict(b='#8a7a6a',B='#c8b098',h='#5a3a1e',H='#8a5a2b',r='#a06a3a')
    g.line(0,9,2,7,'h');g.line(0.6,9.4,2.6,7.4,'H')
    g.line(2,6,4,8,'r')
    g.disc(5.5,4,2,'b');g.line(3,6,8,1,'B');g.p(9,0,'B');g.p(4,4,'b');g.p(6,6,'.');g.p(7,5,'.')
    return pal,g.rows()

def knife2():
    g=G();pal=dict(s='#9aa4b4',S='#f0f4f8',h='#5a3a1e',r='#a83a32')
    g.line(1,8,2,7,'h');g.line(3,6,8,1,'S');g.line(3.5,6.5,8.5,1.5,'s');g.p(2,6,'r');g.p(3,7,'r')
    g.line(8,8,7,7,'h');g.line(6,6,1,1,'S');g.line(5.5,6.5,0.5,1.5,'s');g.p(7,6,'r');g.p(6,7,'r')
    return pal,g.rows()
def knife3():
    g=G();pal=dict(d='#20222a',s='#5a6070',S='#c8d0e0',g='#ffd34d',p='#8a3ab0')
    for (x,y) in [(0,9),(3,9),(6,9)]:
        g.line(x,y,x+1,y-1,'g');g.line(x+1.5,y-1.5,x+3.5,y-6,'d');g.line(x+2,y-1.5,x+3.8,y-5.8,'s');g.p(x+3.6,y-6.5,'S')
    g.p(9,1,'p');g.p(8,0,'p')
    return pal,g.rows()
# ---------------- NEW: sling: Leather Sling -> Shepherd's Sling -> War Sling
def sling1():
    g=G();pal=dict(l='#8a5a2b',L='#c8935a',c='#5a3a1e',s='#9a9aa4',S='#d0d0d8')
    g.line(0,0,4,5,'c');g.line(9,0,5,5,'c');g.disc(4.5,6.5,2,'l');g.p(3,6,'L');g.disc(4.5,6.5,1,'s');g.p(4,6,'S')
    return pal,g.rows()
def sling2():
    g=G();pal=dict(l='#6a4a8a',L='#a07ac8',c='#e0c890',s='#8a8a94',S='#e0e0e8')
    g.line(0,0,4,5,'c');g.line(9,0,5,5,'c');g.p(1,1,'L');g.p(8,1,'L');g.disc(4.5,6.5,2.2,'l');g.p(3,5,'L')
    g.disc(4.5,6.5,1.3,'s');g.p(4,6,'S');g.p(8,8,'s');g.p(9,9,'S')
    return pal,g.rows()
def sling3():
    g=G();pal=dict(l='#5a1e1e',r='#c03a30',d='#2a2a32',s='#6a7080',S='#ffffff',g='#ffd34d')
    g.line(0,0,4,5,'r');g.line(9,0,5,5,'r');g.p(0,0,'g');g.p(9,0,'g');g.disc(4.5,6.5,2.4,'l')
    g.disc(4.5,6.5,1.6,'d');g.p(4,6,'s');g.p(3.5,5.5,'S');g.p(6,8,'s');g.p(4.5,9,'g')
    return pal,g.rows()
# ---------------- NEW evolutions (12x12, like the other evolution icons)
def impaler():
    g=G(12);pal=dict(w='#3a2a1e',s='#e4e8f0',S='#ffffff',g='#ffd34d',G='#fff1a8',c='#7fe0ff')
    g.line(0,11,7,4,'w');g.line(0.6,11,7.6,4,'g')
    g.disc(8.8,3.2,1.8,'s');g.line(7.5,4.5,11,1,'S');g.line(10,0,11,1,'S');g.p(7,5,'g');g.p(6,4,'g');g.p(8,6,'g')
    g.p(4,4,'c');g.p(9,8,'c');g.p(11,5,'G');g.p(2,6,'G')
    return pal,g.rows()
def bladestorm():
    g=G(12);pal=dict(s='#9aa4b4',S='#ffffff',g='#ffd34d',d='#20222a',c='#7fe0ff')
    for a in range(0,360,45):
        r=math.radians(a);x0=5.5+math.cos(r)*2.2;y0=5.5+math.sin(r)*2.2;x1=5.5+math.cos(r)*5.4;y1=5.5+math.sin(r)*5.4
        g.line(x0,y0,x1,y1,'s');g.p(x1,y1,'S')
    g.disc(5.5,5.5,1.6,'g');g.p(5.5,5.5,'d');g.arc(5.5,5.5,3.6,10,40,'c');g.arc(5.5,5.5,3.6,190,220,'c')
    return pal,g.rows()
def meteor():
    g=G(12);pal=dict(r='#d8481c',o='#ff8a3a',y='#ffd34d',Y='#fff1a8',d='#3a2a2a',s='#6a6070')
    g.line(0,0,6,6,'r');g.line(1,0,6,5,'o');g.line(0,1,5,6,'o');g.line(2,0,6,4,'y');g.line(0,2,4,6,'y')
    g.disc(7.5,7.5,3,'d');g.disc(7.2,7.2,2.2,'s');g.p(6,6,'Y');g.p(7,6,'y');g.p(9,9,'r');g.p(10,7,'o')
    return pal,g.rows()

ICONS={'bow2':bow2,'bow3':bow3,'axe2':axe2,'axe3':axe3,'thorn2':thorn2,'thorn3':thorn3,'wisp2':wisp2,'wisp3':wisp3,
 'lantern2':lantern2,'lantern3':lantern3,'moon2':moon2,'moon3':moon3,'firefly2':firefly2,'firefly3':firefly3,
 'spore2':spore2,'spore3':spore3,'flask2':flask2,'flask3':flask3,'storm2':storm2,'storm3':storm3,'snare2':snare2,'snare3':snare3,
 'spear':spear1,'spear2':spear2,'spear3':spear3,'knife':knife1,'knife2':knife2,'knife3':knife3,'sling':sling1,'sling2':sling2,'sling3':sling3,
 'impaler':impaler,'bladestorm':bladestorm,'meteor':meteor}
def add_all(add):
    for k,f in ICONS.items():
        pal,rows=f();n=len(rows);add('ic_'+k,pal,[rows],n,n)
if __name__=='__main__':
    from PIL import Image
    cols=8;sz=12*9+12;ks=list(ICONS)
    sheet=Image.new("RGB",(cols*sz,((len(ks)+cols-1)//cols)*sz),(30,40,46))
    for i,k in enumerate(ks):
        pal,rows=ICONS[k]();n=len(rows);sc=9*12//n
        for y,r in enumerate(rows):
            for x,ch in enumerate(r):
                if ch!='.':
                    c=pal[ch].lstrip('#');rgb=tuple(int(c[j:j+2],16) for j in (0,2,4))
                    for dy in range(sc):
                        for dx in range(sc):sheet.putpixel(((i%cols)*sz+6+x*sc+dx,(i//cols)*sz+6+y*sc+dy),rgb)
    sheet.save('/tmp/tier_icons.png')
