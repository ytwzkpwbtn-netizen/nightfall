import os
SRC=os.path.dirname(os.path.abspath(__file__))
import numpy as np, base64, io
from art3 import *
from PIL import Image

LEAF = [ramp(c, 6, shadow_hue=0.05, light_hue=-0.02, dark=0.30, light=1.55) for c in ('#2f7d3c', '#3a8a3c', '#2a6e3a')]
BARK = ramp('#7a4a28', 5, shadow_hue=-0.03, dark=0.30, light=1.5)
STONE = ramp('#7d8590', 5, shadow_hue=0.07, light_hue=-0.03, dark=0.35, light=1.5)
MOSS = ramp('#4f8f3e', 4, shadow_hue=0.05, dark=0.4, light=1.4)
BERRY = ramp('#d63a4a', 4, dark=0.45, light=1.3)
CAP = ramp('#d8453c', 5, shadow_hue=-0.03, dark=0.38, light=1.4)
CREAM = ramp('#efe6c8', 4, shadow_hue=-0.07, dark=0.55, light=1.1)
WOOD = ramp('#b98a54', 5, shadow_hue=-0.03, dark=0.38, light=1.35)


def leafy(s, cx, cy, rx, ry, rmp, seed):
    m, h = s.m_ellipse(cx, cy, rx, ry)
    n = noise(s.w, s.h, 1.7, seed)
    n2 = noise(s.w, s.h, 3.4, seed + 7)
    bump = (n - 0.5) * 0.55 + (n2 - 0.5) * 0.35
    s.paint(m, h, rmp, bump=bump, contrast=1.15)
    return m


def tree(seed=1):
    s = Sprite(66, 76)
    cx = 33
    # roots / trunk
    tr = [(cx - 5, 44), (cx + 5, 44), (cx + 6.5, 62), (cx + 11, 71), (cx + 5, 69.5), (cx + 1, 72), (cx - 4, 69.5), (cx - 11, 71), (cx - 6.5, 62)]
    m, h = s.m_poly(tr, soft=2.2)
    bark = np.sin(s.xx * 1.9 + noise(s.w, s.h, 5, 3) * 5) * 0.12 + (noise(s.w, s.h, 1.4, 9) - 0.5) * 0.25
    s.paint(m, h, BARK, bump=bark)
    # canopy (back to front, bottom to top)
    blobs = [(cx - 15, 40, 12, 9), (cx + 15, 40, 12, 9), (cx, 42, 17, 9), (cx - 18, 29, 12, 10), (cx + 18, 30, 12, 10),
             (cx - 8, 24, 15, 12), (cx + 9, 23, 15, 12), (cx, 33, 20, 12), (cx - 10, 13, 13, 10), (cx + 10, 14, 13, 10), (cx, 9, 13, 9)]
    for i, (bx, by, rx, ry) in enumerate(blobs):
        leafy(s, bx, by, rx, ry, LEAF[i % 3], seed + i * 3)
    # dappled highlights + dark leaf pockets
    rs = np.random.RandomState(seed)
    for _ in range(26):
        x, y = rs.randint(12, 54), rs.randint(4, 44)
        if s.has(x, y):
            s.px(x, y, LEAF[0][5]); s.px(x + 1, y, LEAF[0][4])
    for _ in range(16):
        x, y = rs.randint(12, 54), rs.randint(8, 46)
        if s.has(x, y): s.px(x, y, LEAF[0][0])
    s.outline(0.32)
    return s


def bush(seed=2):
    s = Sprite(34, 24)
    for i, (bx, by, rx, ry) in enumerate([(9, 15, 8, 7), (24, 15, 8, 7), (17, 11, 10, 8), (17, 17, 14, 6)]):
        leafy(s, bx, by, rx, ry, LEAF[(i + 1) % 3], seed + i * 5)
    rs = np.random.RandomState(seed)
    for _ in range(6):
        x, y = rs.randint(6, 28), rs.randint(8, 18)
        m, h = s.m_ellipse(x, y, 1.6, 1.6)
        s.paint(m & s.a, h, BERRY)
        s.px(x - 0.6, y - 0.6, '#ffd0d0')
    s.outline(0.32)
    return s


def rock(seed=3):
    s = Sprite(34, 24)
    pts = [(3, 20), (2, 14), (7, 7), (15, 3), (24, 5), (31, 12), (32, 19), (26, 22), (9, 22)]
    m, h = s.m_poly(pts, soft=3.0)
    n = noise(s.w, s.h, 2.5, seed)
    s.paint(m, h, STONE, bump=(n - 0.5) * 0.45, contrast=1.25, dither=False)
    # facet cracks + moss on top
    s.line(10, 9, 15, 15, STONE[0], 1)
    s.line(20, 8, 24, 16, STONE[1], 1)
    mm, hh = s.m_ellipse(12, 6.2, 6, 3.2)
    s.paint(mm & s.a, hh, MOSS)
    mm, hh = s.m_ellipse(25, 8, 3.5, 2.2)
    s.paint(mm & s.a, hh, MOSS)
    s.outline(0.30)
    return s


def stump(seed=4):
    s = Sprite(30, 26)
    body = [(4, 10), (26, 10), (27, 21), (24, 24), (6, 24), (3, 21)]
    m, h = s.m_poly(body, soft=2)
    s.paint(m, h, BARK, bump=np.sin(s.xx * 2.1) * 0.12 + (noise(s.w, s.h, 1.4, seed) - 0.5) * 0.2)
    m, h = s.m_ellipse(15, 10, 12, 5.2)
    s.paint(m, h, WOOD, contrast=0.6, ambient=0.1)
    for r in (3.0, 6.0, 9.0):
        for t in np.linspace(0, 2 * np.pi, 40):
            x, y = 15 + np.cos(t) * r, 10 + np.sin(t) * r * 0.43
            s.px(x, y, WOOD[1])
    s.outline(0.32)
    return s


def shroom(seed=5):
    s = Sprite(22, 16)
    for (cx, cy, r) in [(6.5, 7.0, 5.0), (15.0, 8.5, 4.0)]:
        m, h = s.m_capsule(cx, cy + 1, cx, 14, 1.5, 1.9)
        s.paint(m, h, CREAM)
        m, h = s.m_ellipse(cx, cy, r, r * 0.72)
        m &= (s.yy <= cy + 1.5)
        s.paint(m, h, CAP)
        s.px(cx - 1.5, cy - 1.5, '#fff'); s.px(cx + 1.4, cy - 0.6, '#fff'); s.px(cx - 2.2, cy, '#fff')
    s.outline(0.32)
    return s


def flowers(seed=6):
    s = Sprite(24, 14)
    rs = np.random.RandomState(seed)
    for i in range(7):
        x = 3 + i * 3 + rs.randint(-1, 2); y = rs.randint(5, 11)
        s.line(x, y, x, y + 3, '#2f7d3c', 1)
        s.px(x - 1, y + 2, '#3a8a3c'); s.px(x + 1, y + 1, '#3a8a3c')
        c = ['#f4eed6', '#ffd34d', '#c58bf0', '#ff7a8a'][i % 4]
        s.px(x, y, c); s.px(x - 1, y, c); s.px(x + 1, y, c); s.px(x, y - 1, c)
        s.px(x, y, '#ffe27a')
    s.outline(0.4)
    return s


# ---------------------------------------------------------------- ground
def pnoise(n, gs, seed):
    """Periodic value noise tile n x n with grid cell gs."""
    rs = np.random.RandomState(seed)
    g = rs.rand(n // gs, n // gs)
    x = np.arange(n) / gs; y = np.arange(n) / gs
    xi = np.floor(x).astype(int); yi = np.floor(y).astype(int)
    xf = x - xi; yf = y - yi
    xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf)
    G = g.shape[0]
    a = g[np.ix_(yi % G, xi % G)]; b = g[np.ix_(yi % G, (xi + 1) % G)]
    c = g[np.ix_((yi + 1) % G, xi % G)]; d = g[np.ix_((yi + 1) % G, (xi + 1) % G)]
    top = a + (b - a) * xf[None, :]; bot = c + (d - c) * xf[None, :]
    return top + (bot - top) * yf[:, None]


def ground(n=256):
    GR = [hex2rgb(c) for c in ('#1f3d27', '#25482c', '#2c5532', '#346339', '#3d7140', '#4a8248')]
    low = pnoise(n, 64, 1) * 0.55 + pnoise(n, 32, 2) * 0.3 + pnoise(n, 16, 3) * 0.15
    mid = pnoise(n, 8, 4)
    yy, xx = np.mgrid[0:n, 0:n]
    bayer = BAYER[yy % 4, xx % 4]
    v = (low - 0.25) * 1.3 + (mid - 0.5) * 0.25
    v = np.clip(v, 0, 0.999) * (len(GR) - 1)
    lo = np.floor(v).astype(int); fr = v - lo
    idx = np.clip(lo + (fr > bayer), 0, len(GR) - 1)
    img = np.zeros((n, n, 3), np.uint8)
    for i, c in enumerate(GR): img[idx == i] = c
    rs = np.random.RandomState(42)
    # dirt patches
    dn = pnoise(n, 32, 9) * 0.7 + pnoise(n, 8, 10) * 0.3
    dirt = [hex2rgb(c) for c in ('#4a3a26', '#5a4630', '#6b5439')]
    dm = dn > 0.68
    dv = np.clip((dn - 0.68) / 0.12, 0, 0.999) * 2
    dl = np.floor(dv).astype(int); dfr = dv - dl
    didx = np.clip(dl + (dfr > bayer), 0, 2)
    edge = (dn > 0.64) & (dn <= 0.68) & (bayer < 0.5)
    for i, c in enumerate(dirt): img[dm & (didx == i)] = c
    img[edge] = hex2rgb('#3a3a26')
    # grass tufts
    def put(x, y, c):
        img[y % n, x % n] = hex2rgb(c) if isinstance(c, str) else c
    for _ in range(520):
        x, y = rs.randint(0, n), rs.randint(0, n)
        if dm[y, x]: continue
        h = rs.randint(2, 5)
        base = GR[2]
        for k in range(h):
            col = GR[min(5, 3 + k // 2 + (1 if k == h - 1 else 0))]
            put(x, y - k, col)
            if k >= 1 and rs.rand() < 0.6: put(x + (1 if rs.rand() < 0.5 else -1), y - k, GR[min(5, 3 + k // 2)])
        put(x, y + 1, GR[0])
    # dark shadow specks / mid detail
    for _ in range(700):
        x, y = rs.randint(0, n), rs.randint(0, n)
        put(x, y, GR[0] if rs.rand() < 0.5 else GR[1])
    # leaves
    LV = ['#b5532a', '#d8892f', '#8a3a22', '#c7a23a']
    for _ in range(46):
        x, y = rs.randint(0, n), rs.randint(0, n)
        c = LV[rs.randint(0, 4)]
        put(x, y, c); put(x + 1, y, c); put(x + 1, y + 1, hex2rgb(c) * 0.8 if False else c) if rs.rand() < 0.5 else None
    # pebbles
    for _ in range(18):
        x, y = rs.randint(0, n), rs.randint(0, n)
        put(x, y, '#8a8f98'); put(x + 1, y, '#a6acb4'); put(x, y + 1, '#5a5f6a'); put(x + 1, y + 1, '#6b707a')
    # tiny flowers
    for _ in range(26):
        x, y = rs.randint(0, n), rs.randint(0, n)
        c = ['#f4eed6', '#ffd34d', '#c58bf0', '#ff8aa0', '#8ad0ff'][rs.randint(0, 5)]
        put(x, y, c); put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); put(x, y, '#ffe27a')
    return Image.fromarray(img)


def ground_b64(n=256):
    im = ground(n)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def build_env():
    out = {}
    out['tree'] = pack([tree()])
    out['bush'] = pack([bush()])
    out['rock'] = pack([rock()])
    out['stump'] = pack([stump()])
    out['shroom'] = pack([shroom()])
    out['flowers'] = pack([flowers()])
    return out


if __name__ == '__main__':
    env = build_env()
    ground(256).save(os.path.join(SRC,'ground_preview.png'))
    sc = 5
    ims = []
    for k, sp in env.items():
        im = Image.new('RGB', (sp['w'], sp['h']), (40, 70, 46)); px = im.load()
        for y, r in enumerate(sp['frames'][0]):
            for x, ch in enumerate(r):
                if ch != '.': px[x, y] = hex2rgb(sp['pal'][ch])
        ims.append(im.resize((sp['w'] * sc, sp['h'] * sc), Image.NEAREST))
    W = sum(i.width for i in ims) + 10 * len(ims); Hh = max(i.height for i in ims)
    sheet = Image.new('RGB', (W, Hh), (40, 70, 46)); x = 0
    for i in ims: sheet.paste(i, (x, 0)); x += i.width + 10
    sheet.save(os.path.join(SRC,'env_preview.png'))
    print({k: (v['w'], v['h']) for k, v in env.items()})


def ground_cel(n=128):
    """Flat, readable Vampire-Survivors-like grass: 3 flat tones in soft hard-edged patches + tufts."""
    base = hex2rgb('#37743c'); lite = hex2rgb('#3f8244'); dark = hex2rgb('#2f6535')
    v = pnoise(n, 32, 21) * 0.6 + pnoise(n, 16, 22) * 0.4
    img = np.zeros((n, n, 3), np.uint8); img[:] = base
    img[v > 0.60] = lite
    img[v < 0.40] = dark
    rs = np.random.RandomState(7)
    T = hex2rgb('#4a9650'); T2 = hex2rgb('#2b5a31')
    def put(x, y, c): img[y % n, x % n] = c
    for _ in range(70):
        x, y = rs.randint(0, n), rs.randint(0, n)
        put(x, y, T); put(x + 2, y, T); put(x + 1, y + 1, T); put(x + 1, y, T2)
    for _ in range(40):
        x, y = rs.randint(0, n), rs.randint(0, n)
        put(x, y, T2); put(x + 1, y, T2)
    for _ in range(9):
        x, y = rs.randint(0, n), rs.randint(0, n)
        c = [hex2rgb('#f4eed6'), hex2rgb('#ffd34d'), hex2rgb('#ff8aa0')][rs.randint(0, 3)]
        put(x, y, c); put(x + 1, y, c); put(x, y + 1, hex2rgb('#2b5a31'))
    return Image.fromarray(img)


def ground_cel_b64(n=128):
    im = ground_cel(n)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
