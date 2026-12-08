import os
SRC=os.path.dirname(os.path.abspath(__file__))
#!/usr/bin/env python3
"""Source of truth for all pixel art. Writes sprites.js and preview.png."""
import json, sys
from PIL import Image

S = {}  # name -> {w,h,pal,frames}
warn = []

def add(name, pal, frames, w=16, h=16):
    fr = []
    for f in frames:
        rows = []
        for i in range(h):
            r = f[i] if i < len(f) else ''
            if len(r) != w:
                warn.append(f'{name} row {i} len {len(r)} (want {w}): {r!r}')
                r = (r + '.' * w)[:w]
            rows.append(r)
        fr.append(rows)
    S[name] = {'w': w, 'h': h, 'pal': pal, 'frames': fr}

def swap(name, new, pal_changes):
    base = S[name]
    pal = dict(base['pal']); pal.update(pal_changes)
    S[new] = {'w': base['w'], 'h': base['h'], 'pal': pal, 'frames': base['frames']}

# ---------------------------------------------------------------- HUNTRESS
hp = dict(g='#2f7a3e', G='#4fae5a', s='#f2c28a', k='#2a1a12', n='#9a6430', N='#6a3f1c',
          b='#7a4a22', t='#e0d2a8', o='#4a2e1a', W='#d29a52', V='#8c5a28', y='#f4eed6', a='#d8d8d8')
hbody = [
"................",
".....gGGGGg.....",
"....gGGGGGGg....",
"...gGGGGGGGGg...",
"...gGGGsssssg...",
"..nngGGsssksg...",
"..nNgGGsssssg...",
"..nN.ggGGGgg.WV.",
"...N.gGGGGGgsyV.",
"....gGGtttGGsWy.",
"....gGbbbbGGWVy.",
".....gGGGGGgWV..",
".....gGGGGGg.W..",
]
hlA = [
"......gG..Gg....",
"......oo..oo....",
".....ooo..ooo...",
]
hlB = [
".......gGGg.....",
".......oooo.....",
"......oooooo....",
]
add('huntress', hp, [hbody + hlA, hbody + hlB])

# ---------------------------------------------------------------- HEROINE (20x22, young woman with a bow)
def build_heroine(frame):
    W,H=20,22
    g=[['.']*W for _ in range(H)]
    def px(x,y,c):
        if 0<=x<W and 0<=y<H: g[y][x]=c
    def row(y,x,t):
        for i,ch in enumerate(t):
            if ch!=' ': px(x+i,y,ch)
    # ponytail / back hair
    row(4,7,"DhhhH"); row(5,6,"DhhhhH"); row(6,6,"DhhhhH"); row(7,7,"DhhhH")
    row(8,7,"DhhhH"); row(9,6,"bbbH"); row(10,4,"DhhhhH"); row(11,3,"DhhhhH"); row(12,3,"DhhhH"); row(13,3,"DhhhH"); row(14,3,"DhhD"); row(15,4,"hD"); row(16,4,"D")
    # head
    row(1,9,"DDDDDD")
    row(2,8,"DhhHHHhhD")
    row(3,7,"DhhhHHHhhhhD")
    row(4,12,"hhhhD")        # bangs
    row(4,11,"h")
    row(5,11,"hssssD")
    row(6,11,"ssssss")
    row(7,11,"ssssss")
    row(8,11,"sSsssl")
    row(9,12,"SSsS")
    px(14,6,'k'); px(15,6,'k'); px(13,5,'h'); px(14,7,'S')
    px(16,7,'s')
    # neck
    row(10,12,"ss")
    # torso / tunic
    row(11,10,"gGGGGgg")
    row(12,10,"gGGGGgg")
    row(13,11,"gggGg")
    row(14,11,"gggGg")
    row(15,10,"bbybbb")
    # arms: front arm reaching toward bow
    row(11,16,"ss"); row(12,16,"ss"); row(12,18,"s")
    # skirt
    row(16,9,"ggGGGGgg")
    row(17,8,"gggGGGGggg")
    row(18,8,"dddddddddd")
    # strap across the tunic
    for i in range(5): px(11+i,11+i,'b') if g[11+i][11+i] in 'gG' else None
    # bow: arc bulging right, string on the left of it
    for y in range(5,18): 
        if g[y][17]=='.': px(17,y,'y')
    for (x,y) in [(17,4),(18,5),(18,6),(18,7)]+[(19,y) for y in range(8,15)]+[(18,15),(18,16),(18,17),(17,18)]: px(x,y,'w')
    # legs
    if frame==0:
        row(19,10,"tt..tt"); row(20,10,"tt..tt"); row(21,9,"ooo.ooo")
    else:
        row(19,11,"tt.tt"); row(20,11,"tt.tt"); row(21,10,"oooooo")
    return [''.join(r) for r in g]
heroine_pal=dict(h='#b5532a',H='#e0803f',D='#7a3318',s='#f6cfa0',S='#d9a070',k='#2a1a12',l='#c9605a',
    g='#3f9a52',G='#6cc26c',d='#2a6a3a',b='#8a5a2b',y='#f4eed6',t='#d9c08a',o='#5a3a22',w='#d29a52',q='#7a4a22',f='#e0455a')
S['huntress']={'w':20,'h':22,'pal':heroine_pal,'frames':[build_heroine(0),build_heroine(1)]}

# ---------------------------------------------------------------- BAT
bp = dict(p='#4a2f7a', P='#7b57b8', L='#a98be0', e='#ff5050', w='#ffffff')
add('bat', bp, [
[ # wings up
"................",
"................",
"p..............p",
"pp....pppp....pp",
"pPp..pPPPPp..pPp",
"pPPp.pPeePp.pPPp",
"pPLPppPPPPppPLPp",
".pPPPpPwwPpPPPp.",
"..ppPPpPPPpPPpp.",
"....ppp.pp.ppp..",
"................",
"................",
"................",
"................",
"................",
"................"],
[ # wings down
"................",
"................",
"................",
"................",
".....pppppp.....",
"....pPePPePp....",
"..pppPPPPPPppp..",
".pPPPpPwwPpPPPp.",
"pPLPPppPPppPPLPp",
"pPPPp.pppp.pPPPp",
"pPPp........pPPp",
"pPp..........pPp",
"pp............pp",
"p..............p",
"................",
"................"]
])

# ---------------------------------------------------------------- WOLF
wp = dict(g='#8c929c', G='#bcc2cc', d='#5d626b', e='#ffd34d', k='#222222', w='#ffffff', r='#d9556a')
wbody = [
"................",
"................",
"..........dd....",
".........dGGd...",
"..dd.....dGGGdd.",
"..dgd..ddgGGGGGk",
"...dgddgggGeGGGk",
"...dgggggggGGGwG",
"...dggggggggddrd",
"....gGGgggggGGg.",
"....ggggggggg...",
]
wlA = [
"....dg.dg..dg.dg",
"....dg.dg..dg.dg",
"....kk.kk..kk.kk",
]
wlB = [
".....dg.dg.dg.d.",
".....dg.dg.dg.d.",
".....kk.kk.kk.k.",
]
add('wolf', wp, [wbody + wlA + ['']*0, wbody + wlB])

# ---------------------------------------------------------------- BOAR
bop = dict(b='#7a4a2a', B='#a86c3e', d='#3e220f', t='#f5efdc', e='#ffdf6b', s='#e0a898', k='#1a0f08')
bobody = [
"................",
"................",
"................",
"..dd............",
".dBBd..ddddd....",
".dBBBddBBBBBdd..",
"dBBBBBBBBBBBBBd.",
"dBBbBBBBBBBBBeBd",
"dBbbBBBBBBBBBBsd",
"dBbbbBBBBBBBttsd",
".dBbbbBBBBBBBttd",
".dBBbbBbbBBBBdd.",
"..ddBBBBBBBBdd..",
]
bolA = [
"...dB.dB..dB.dB.",
"...dd.dd..dd.dd.",
"................",
]
bolB = [
"....dB.dB.dB.dB.",
"....dd.dd.dd.dd.",
"................",
]
add('boar', bop, [bobody + bolA, bobody + bolB])
swap('boar', 'boar_king', dict(b='#5a1818', B='#8c2a2a', d='#240808', t='#ffd34d', e='#ff3030'))

# ---------------------------------------------------------------- ARCHER
ap = dict(h='#7a5a2a', H='#a98240', s='#f2c28a', k='#2a1a12', c='#4a6a3a', C='#6e9a50',
          o='#4a2e1a', W='#d29a52', V='#8c5a28', y='#f4eed6', q='#d8d8d8', b='#6a4524')
abody = [
"................",
"....hhhhhh......",
"...hHHHHHHh.....",
"..hhhhhhhhhh....",
"....ssssssh.....",
"....sssksss.....",
"....bsssssh.....",
"...ccCCCCcc.WV..",
"..ccCCCCCCcsyV..",
"..ccCCbbbCcsWy..",
"..cCCCCCCCcsWy..",
"...ccCCCCcc.WV..",
"...cCCCCCCc..W..",
]
alA = [
"....co..oc......",
"....oo..oo......",
"...ooo..ooo.....",
]
alB = [
".....coco.......",
".....oooo.......",
"....oooooo......",
]
add('archer', ap, [abody + alA, abody + alB])
swap('archer', 'captain', dict(h='#8c1f1f', H='#c43a3a', c='#7a1818', C='#b02a2a', b='#ffd34d'))

# ---------------------------------------------------------------- POACHER
pp = dict(r='#b03a3a', R='#d65a4a', s='#f2c28a', k='#2a1a12', v='#5a3a2a', V='#7a5238',
          t='#cdbb98', o='#3a2415', m='#8a8a96', M='#c4c4d0', w='#8c5a28')
pbody = [
"................",
"................",
".....rrrrr......",
"....rRRRRRr.....",
"....sssssss.....",
"....sskssss.....",
"....sssssss.....",
"...vvvVVVvvv.M..",
"..vvVVvvVVvvsMM.",
"..vVVvvvvvVvsMm.",
"..vvVtttttVvsw..",
"...vVvvvvvVv.w..",
"...vvvvvvvvv.w..",
]
plA = [
"....oo....oo....",
"....oo....oo....",
"...ooo....ooo...",
]
plB = [
".....oo..oo.....",
".....oo..oo.....",
"....ooo..ooo....",
]
add('poacher', pp, [pbody + plA, pbody + plB])

# ---------------------------------------------------------------- WISP
wip = dict(w='#7fe0ff', W='#d4f8ff', c='#2a9ad0', e='#10304a', C='#1b6aa0')
add('wisp', wip, [
[
"................",
"........c.......",
".......cw.......",
"......cww.......",
".....cwWww......",
"....cwWWWwc.....",
"...cwWeWeWwc....",
"...cwWeWeWwc....",
"...cwwWWWwwc....",
"....cwwwwwc.c...",
"...c.cwwwc.cw...",
"....c.cwc...c...",
".....c.c.c......",
"................",
"................",
"................"],
[
"................",
"................",
"........c.......",
".......cw.......",
"......cwwc......",
".....cwWwwc.....",
"....cwWWWwwc....",
"...cwWeWeWwc....",
"...cwWeWeWwc....",
"...cwwWWWwwc.c..",
"....cwwwwwc.cw..",
".....cwwwc.c.c..",
"....c.cwc.c.....",
".......c........",
"................",
"................"]
])

# ---------------------------------------------------------------- TREANT
tp = dict(t='#6a4a2a', T='#8a6a3a', d='#3e2a14', l='#3f8f3a', L='#6bbf4a', e='#ffe36b', m='#1a1008')
tbody = [
"................",
"...lLLl..lLLl...",
"..lLLLLllLLLLl..",
".lLLlLLLLlLLLLl.",
".lLLLLLLLLLLLLl.",
"..lLLLTTTTLLLl..",
"...lLTTTTTTLl...",
"...ttTeTTeTTt...",
"...tTTTTTTTTt...",
"..ttTTmmmmTTtt..",
"..tTTTTmmTTTTt..",
"..ttTTTTTTTTtt..",
"..tdttTTTTttdt..",
]
tlA = [
"...dd..dd..dd...",
"..dd...dd...dd..",
"................",
]
tlB = [
"...dd..dd..dd...",
"...dd.dd.dd.dd..",
"................",
]
add('treant', tp, [tbody + tlA, tbody + tlB])

# ---------------------------------------------------------------- ELDER STAG (boss)
sp = dict(w='#cfe9ff', W='#ffffff', c='#7fb6e8', C='#3f78b8', g='#ffd36b', G='#ff9f43', e='#ff4d4d', d='#27406a')
sbody = [
"..g.g....g.g....",
"..gGg.gg.gGg....",
"...gGggGggGg.g..",
"....gGGGGGg.gg..",
".....gGGGg.gG...",
"......WWWcc.g...",
".....WWeWWccg...",
"....wWWWWWWccc..",
"..wwWWWWWWWccd..",
".wwwwwWWWWWWcd..",
"wwwwwwwWWWWcc...",
"wwcwwwwwcccc....",
".cwwwwwwwcc.....",
]
slA = [
"..cc.cc..cc.cc..",
"..cc.cc..cc.cc..",
"..dd.dd..dd.dd..",
]
slB = [
"..cc..cc.cc..cc.",
"..cc..cc.cc..cc.",
"..dd..dd.dd..dd.",
]
add('stag', sp, [sbody + slA, sbody + slB])

# ---------------------------------------------------------------- DECOR
add('tree', dict(l='#2f6a34', L='#3f8f3a', M='#5fb44a', t='#6a4a2a', T='#8a6a3a', d='#3e2a14'), [[
"................",
"....lLLLLLl.....",
"..lLLLMMLLLLl...",
".lLLMMMLLLLLLl..",
".lLMMLLLLLLLLl..",
"lLLLLLLLLLLLLLl.",
"lLLLLLLLLLLLLLl.",
".lLLLLLLLLLLLl..",
"..lllLLLLLLll...",
".....lltTll.....",
"......tTTt......",
"......tTTt......",
".....dtTTtd.....",
"....ddddddd.....",
"................",
"................"]])
add('bush', dict(l='#2f6a34', L='#3f8f3a', M='#5fb44a', r='#e0455a'), [[
"................",
"................",
"................",
"................",
"................",
".....lLLLl......",
"...lLLMMLLLl....",
"..lLMMLLrLLLl...",
".lLLLLLLLLMLLl..",
".lLLrLLLLLLLLl..",
"..llLLLLLLLll...",
"....lllllll.....",
"................",
"................",
"................",
"................"]])
add('rock', dict(g='#7a808a', G='#a4aab4', d='#4a4e56', m='#5f9a4a'), [[
"................",
"................",
"................",
"................",
"................",
"................",
".....dddd.......",
"...ddGGGGgd.....",
"..dGGGGGgggd....",
"..dGGGgggggdm...",
".dGGgggggggdd...",
".dgggggggddd....",
"..dddddddd......",
"................",
"................",
"................"]])
add('stump', dict(t='#6a4a2a', T='#9a7a48', d='#3e2a14', r='#c8a870'), [[
"................",
"................",
"................",
"................",
"................",
"................",
"................",
"....rrrrrrr.....",
"...rTTTTTTTr....",
"...rTrrrrrTr....",
"...tTTTTTTTt....",
"...ttTTTTTtt....",
"..dttttttttd....",
"..dddddddddd....",
"................",
"................"]])
add('shroom', dict(r='#d63a3a', R='#ff6a6a', w='#f4eed6', s='#d9cfae'), [[
"................",
"................",
"................",
"................",
"................",
"................",
"................",
"................",
"....rrr...rr....",
"...rRwRr.rwRr...",
"..rrrrrrrrrrrr..",
"....s....s......",
"....s....s......",
"................",
"................",
"................"]])

# ---------------------------------------------------------------- ITEMS
add('coin', dict(y='#ffd34d', Y='#fff1a8', o='#c88a10'), [[
"..oooo..",
".oYyyyo.",
"oYyyyyyo",
"oyyooyyo",
"oyyooyyo",
"oyyyyyyo",
".oyyyyo.",
"..oooo.."],[
"...oo...",
"..oYyo..",
"..oYyo..",
"..oyyo..",
"..oyyo..",
"..oyyo..",
"..oyyo..",
"...oo..."]], 8, 8)
add('meat', dict(m='#c4553a', M='#e0805a', b='#f4eed6', d='#7a2a18'), [[
"........",
"..ddddd.",
".dMMMmmd",
".dMMmmmd",
".dmmmmd.",
"..dddd..",
"...bb...",
"..bbb..."]], 8, 8)
add('chest', dict(w='#8a5a2b', W='#b07a3c', d='#4a2e12', g='#ffd34d', G='#fff1a8'), [[
"................",
"................",
"................",
"................",
"...dddddddddd...",
"..dWWWWWWWWWWd..",
"..dWwwwwwwwwwd..",
"..dddddggddddd..",
"..dWWWWgGgWWWd..",
"..dwwwwggwwwwd..",
"..dwwwwwwwwwwd..",
"..dddddddddddd..",
"................",
"................",
"................",
"................"]])

# ---------------------------------------------------------------- ICONS (8x8)
def icon(name, pal, rows):
    add('ic_' + name, pal, [rows], 8, 8)
icon('bow', dict(V='#c8864a', y='#f4eed6', a='#ffffff'), [
"..VV....",
".V..y...",
"V...y.a.",
"V...yaaa",
"V...y.a.",
".V..y...",
"..VV....",
"........"])
icon('axe', dict(g='#aab0ba', G='#e4e8f0', w='#a86c3e'), [
"..ggg...",
".gGGGg..",
".gGGgw..",
"..ggw...",
"....w...",
"...w....",
"..w.....",
".w......"])
icon('thorn', dict(g='#2f7a3e', G='#6bbf4a', r='#e0455a'), [
"G..G..G.",
"gG.gG.gG",
".gggggg.",
"gg.gg.gg",
".gggggg.",
"gG.gG.gG",
"G..r..G.",
"........"])
icon('wisp', dict(w='#7fe0ff', W='#ffffff', c='#2a9ad0'), [
"...c....",
"..cwc...",
".cwWwc..",
".cwWwc..",
".cwwwc..",
"..cwc.c.",
"...c.c..",
"........"])
icon('star', dict(y='#ffd34d', Y='#fff1a8'), [
"...yy...",
"...yy...",
"yyyYYyyy",
".yYYYYy.",
"..yYYy..",
".yyy.yy.",
".y....y.",
"........"])
icon('might', dict(r='#e0455a', R='#ff8a8a', y='#ffd34d'), [
"......rr",
".....rRr",
"....rRr.",
"...rRr..",
".y.rr...",
"..yr....",
".yy.....",
"y......."])
icon('haste', dict(y='#ffd34d', Y='#fff1a8'), [
"....yy..",
"...yY...",
"..yY....",
".yyyyy..",
"...yY...",
"..yY....",
".yY.....",
"y......."])
icon('boots', dict(b='#8a5a2b', B='#c88a4a', d='#4a2e12'), [
"..bb....",
"..bB....",
"..bB....",
"..bBb...",
"..bBBbb.",
".bBBBBBb",
".bbbbbbb",
"........"])
icon('heart', dict(r='#e0455a', R='#ff8a8a'), [
"........",
".rr..rr.",
"rRRrrrrr",
"rRrrrrrr",
".rrrrrr.",
"..rrrr..",
"...rr...",
"........"])
icon('magnet', dict(r='#e0455a', b='#5a7aff', w='#e4e8f0'), [
"........",
".rr..bb.",
".rr..bb.",
".rr..bb.",
".rrrbbb.",
"..rrbb..",
"..wwww..",
"........"])
icon('regen', dict(r='#e0455a', R='#ff8a8a', g='#4fae5a'), [
"...g....",
"..gg....",
"..rr....",
".rRrr...",
".rRrr...",
".rrrr...",
"..rr....",
"........"])
icon('lock', dict(g='#aab0ba', y='#ffd34d', d='#6a5a20'), [
"..gggg..",
".g....g.",
".g....g.",
"yyyyyyyy",
"yyydyyyy",
"yyydyyyy",
"yyyyyyyy",
"........"])
icon('coin', dict(y='#ffd34d', o='#c88a10'), [
"..oooo..",
".oyyyyo.",
"oyyooyyo",
"oyyooyyo",
"oyyyyyyo",
".oyyyyo.",
"..oooo..",
"........"])
icon('skull', dict(w='#e4e8f0', d='#40445a'), [
"..wwww..",
".wwwwww.",
"wwdwwdww",
"wwdwwdww",
".wwwwww.",
"..wddw..",
"..w..w..",
"........"])

# ---------------------------------------------------------------- V4 CHUNKY ART (overrides)
# ---- batch 2 pickup icons
icon('bolt', dict(p='#4a2f78', P='#8a62c8', c='#7fe0ff', w='#ffffff'), [
"..pppp..",
".pPPppp.",
"pPPcwPpp",
"pPPcwpp.",
"ppPwcpPp",
".pPwcpp.",
".pppcpp.",
"..pppp.."])
icon('shield', dict(d='#1c2a44', B='#4a7ae0', g='#ffd34d'), [
".dddddd.",
"dBBBBBBd",
"dBBgBBBd",
"dBgggBBd",
"dBBgBBBd",
".dBgBBd.",
"..dBBd..",
"...dd..."])
icon('tonic', dict(d='#6a4a28', w='#e4e8f0', G='#3ad07a', g='#1f8f4a'), [
"...dd...",
"...dd...",
"..wwww..",
"..wGGw..",
".wGGGGw.",
".wGgGGw.",
".wGGGgw.",
"..wwww.."])
# ---- batch 18 flask weapon icons
icon('flask', dict(d='#1a2418', g='#7bd04a', G='#c8ff8a', b='#4a8a2a', w='#e8f0e0', c='#8a6a3a'), [
"...cc...",
"...dd...",
"..dwwd..",
"..dGgd..",
".dGggbd.",
"dgGggbbd",
"dggbbbbd",
".dddddd."])
icon('tarpit', dict(d='#14100c', k='#2a2420', K='#463c34', o='#ff8a2a', y='#ffd34d', r='#e0452a'), [
".o.yy.o.",
"..oyyo..",
".dkkkkd.",
"dKkooKkd",
"dkoyyokd",
"dkkooKkd",
".dkkkkd.",
"..d..d.."])
# ---- batch 18 passive icons
icon('ring', dict(y='#ffd34d', o='#c8841e', p='#8ae0ff'), [
"...pp...",
"..yppy..",
".yooooy.",
"yo....oy",
"yo....oy",
".yooooy.",
"..yyyy..",
"........"])
icon('twin', dict(y='#ffd34d', Y='#fff1a8'), [
"........",
"yy..YY..",
".yy..YY.",
"..yy..YY",
"..yy..YY",
".yy..YY.",
"yy..YY..",
"........"])
icon('hourglass', dict(d='#b08a58', s='#ffd88a', g='#f0e6d0'), [
"dddddddd",
".dssssd.",
"..dssd..",
"...dd...",
"..dgsd..",
".dgssgd.",
"dddddddd",
"........"])
icon('ember', dict(o='#ff8a2a', y='#ffd34d', Y='#fff6c8'), [
"...oo...",
"..ooy...",
".ooyyo..",
".oyyyoo.",
"ooyYYyoo",
"ooyYYyoo",
".ooyyoo.",
"..oooo.."])
icon('frost', dict(w='#d8f4ff', c='#5ab8ff'), [
"...ww...",
".w.cc.w.",
"..wcew..".replace('e','c'),
"wccccccw",
"wccccccw",
"..wccw..",
".w.cc.w.",
"...ww..."])
icon('wrath', dict(r='#c8302a', k='#101010', w='#f0f0e0'), [
"r......r",
"rr....rr",
"rrrrrrrr",
"rkkrrkkr",
"rkkrrkkr",
"rrrrrrrr",
".rwrrwr.",
"..rrrr.."])
# ---- batch 16 passive icons
icon('eye', dict(d='#1c1830', w='#f4eed6', r='#e2403a', k='#101020'), [
"..dddd..",
".dwwwwd.",
"dwrrrrwd",
"dwrkkrwd",
"dwrkkrwd",
"dwrrrrwd",
".dwwwwd.",
"..dddd.."])
icon('spikes', dict(d='#2a2a38', s='#aab4c8', S='#e8f0ff'), [
"..s..s..",
".s.ss.s.",
"s.dddd.s",
"..dSsd..",
"s.dssd.s",
".s.dd.s.",
"..s..s..",
"........"])
icon('vial', dict(d='#3a0e18', r='#d02a3c', R='#ff6a78', w='#ffffff'), [
"...dd...",
"..dRrd..",
".dRwrrd.",
".drrrrd.",
".drrrrd.",
"..drrd..",
"...dd...",
"........"])
icon('feather', dict(d='#5a1a0a', o='#ff8a2a', y='#ffd34d', Y='#fff1a8'), [
"......dd",
".....dyd",
"....doyd",
"...doYod",
"..doyoyd",
".dooyod.",
"dd.dd...",
"d......."])
# ---- batch 3 weapon icons
icon('lantern', dict(d='#3a2a18', y='#ffd34d', Y='#fff1a8', o='#ff8a3a'), [
"...dd...",
"..d..d..",
".dddddd.",
".dyYYyd.",
".dyYoyd.",
".dyooyd.",
".dddddd.",
"..d..d.."])
icon('moon', dict(w='#e8f0ff', c='#8aa4f0'), [
"..cwww..",
".cww....",
"cww.....",
"cw......",
"cww.....",
".cww....",
"..cwww..",
"........"])
icon('storm', dict(g='#8a96b0', G='#d4dcf0', y='#ffe86a'), [
".gGGGg..",
"gGGGGGg.",
"gggyggg.",
"...yy...",
"..yy....",
"...yy...",
"..y.....",
"........"])
icon('book', dict(c='#1e5f63', C='#4ca6a9', w='#f4eed6', s='#a89f80'), [
"cccccccc",
"cwwCCwwc",
"cswCCswc",
"cwwCCwwc",
"cswCCswc",
"cwwCCwwc",
"cswCCswc",
"cccccccc"])
icon('hide', dict(b='#7a4a2a', B='#a8703e', d='#4a2a16', s='#d9c9a0'), [
".bbbbbb.",
"bBBBBBBb",
"bBsBBsBb",
"bBBBBBBb",
"bBsBBsBb",
"bBBBBBBb",
".bBBBBb.",
"..dddd.."])
icon('tome', dict(p='#6a3a8c', P='#a06ad0', w='#f4eed6', g='#ffd34d'), [
".pppppp.",
"pPPPPPPp",
"pPPggPPp",
"pPgPPgPp",
"pPPggPPp",
"pPPPPPPp",
"pwwwwwwp",
".pppppp."])
icon('clover', dict(g='#3fae52', G='#7be08a', d='#1f6a2e'), [
"..gg.gg.",
".gGGgGGg",
".gGGgGGg",
"..gggg..",
".gGGgGGg",
".gGGgGGg",
"..gg.gd.",
"......d."])
icon('firefly', dict(y='#ffe066', Y='#fff6b0', w='#bfe8ff', d='#2a3a30', g='#7fe0a0'), [
"........",
".w....w.",
"wwy..yww",
".wyYYyw.",
"..yYYy..",
"...dd...",
"....g...",
"........"])
icon('spore', dict(g='#6bbf4a', G='#a8e86a', d='#2a6a32', p='#e070c0', P='#ffb0e8'), [
"..GGG...",
".GggGG..",
"GgggggG.",
"GgpgggGp",
".gggpgG.",
"..ggg.pP",
".p..dd..",
"........"])
icon('paw', dict(p='#ff8a78', d='#a84036'), [
"........",
".pp..pp.",
".pp..pp.",
"p..pp..p",
"..pppp..",
".pppppp.",
".pppppp.",
"..pdpd.."])
import evo_icons
evo_icons.add_all(add)
import tier_icons
tier_icons.add_all(add)
sys.path.insert(0, SRC)
import chunky, env3, env4
for _k, _v in chunky.build_all().items():
    S[_k] = _v
GROUND = env3.ground_cel_b64(128)
GROUND2 = env4.ground_grave_b64(128)

# ---------------------------------------------------------------- OUTPUT
# ---- batch 26 icons
icon('snare', dict(d='#14161c', s='#8a94a6', S='#e8eef8'), [
"d.d..d.d",
"dsd..dsd",
"dsddddsd",
"dsSsSsSd",
"dSsSsSsd",
".dsssssd",
"..dddd..",
"........"])
icon('ironmaw', dict(d='#14161c', s='#8a94a6', S='#e8eef8', r='#e0452a', y='#ffd34d'), [
"y.y..y.y",
"ydy..ydy",
"ydrddrdy",
"dsSrrSsd",
"dSsrrsSd",
".dsssssd",
"..dyydd.",
"........"])
icon('fang', dict(w='#8a8470', W='#f0ead0', r='#c8483a'), [
"wWWwwWWw",
"wWWwwWWw",
"wWWwwWWw",
".wWw.wWw",
".wWw.wWw",
"..wr.wr.",
"..r...r.",
"........"])
icon('target', dict(r='#e0452a', y='#ffd34d'), [
"...rr...",
"..r..r..",
".r.yy.r.",
"rrryyrrr",
"rrryyrrr",
".r.yy.r.",
"..r..r..",
"...rr..."])
icon('mark', dict(r='#e0452a', y='#ffd34d', w='#ffe9b0'), [
"......rr",
".....rrr",
"....rrrr",
"...yrwrr",
"..y..rr.",
".y......",
"y.......",
"........"])


icon('shield', dict(s='#3c4c7a', S='#a8c0f0', w='#e8f0ff'), [
"ssssssss",
"sSSssSSs",
"sSwssSSs",
"sSSSSSSs",
".sSSSSs.",
".sSSSSs.",
"..sSSs..",
"...ss..."])
icon('clover', dict(g='#2e7a3a', G='#6ad060', s='#7a5a2a'), [
".gg..gg.",
"gGGggGGg",
"gGGGGGGg",
".ggGGgg.",
"gGGGGGGg",
"gGGggGGg",
".gg.sg..",
"....s..."])
import hero_b
hero_b.add(S)
with open(os.path.join(SRC,'sprites.js'), 'w') as f:
    f.write('window.SPRITES=' + json.dumps(S, separators=(',', ':'), default=int) + ';\n')
    f.write('window.GROUND=' + json.dumps(GROUND) + ';\n')
    f.write('window.GROUND2=' + json.dumps(GROUND2) + ';\n')

def render(sprite, scale=8, bg=(34, 58, 38)):
    imgs = []
    for fr in sprite['frames']:
        w, h = sprite['w'], sprite['h']
        im = Image.new('RGB', (w + 2, h + 2), bg)
        px = im.load()
        # outline
        for y in range(h):
            for x in range(w):
                if sprite.get('ol', 1) and fr[y][x] != '.':
                    for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        nx, ny = x+dx, y+dy
                        if not (0 <= nx < w and 0 <= ny < h and fr[ny][nx] != '.'):
                            px[nx+1, ny+1] = (26, 18, 32)
        for y in range(h):
            for x in range(w):
                c = fr[y][x]
                if c != '.':
                    hx = sprite['pal'][c].lstrip('#')
                    px[x+1, y+1] = tuple(int(hx[i:i+2], 16) for i in (0, 2, 4))
        imgs.append(im.resize(((w+2)*scale, (h+2)*scale), Image.NEAREST))
    return imgs


names = list(S.keys())
cols = 8
cell = 10 * 8 + 24
rows = (sum(len(S[n]['frames']) for n in names) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (18*5+6), rows * (18*5+6)), (34, 58, 38))
i = 0
for n in names:
    for im in render(S[n], 5):
        sheet.paste(im, ((i % cols) * (18*5+6), (i // cols) * (18*5+6)))
        i += 1
sheet.save(os.path.join(SRC,'preview.png'))
print('sprites:', len(S), 'warnings:', len(warn))
for w in warn: print(' ', w)
print(' '.join(names))
