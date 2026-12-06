"""Level 2 (Haunted Graveyard) environment: ground tile and decor sprites."""
import os, io, base64
import numpy as np
from art3 import *
from env3 import pnoise
from PIL import Image

STONE = ramp('#8a8f9a', 5, shadow_hue=0.08, light_hue=-0.02, dark=0.30, light=1.5)
DSTONE = ramp('#5a5f6c', 5, shadow_hue=0.08, dark=0.32, light=1.5)
DBARK = ramp('#5a4a46', 5, shadow_hue=0.06, dark=0.28, light=1.6)
IRON = ramp('#3a3e4a', 5, shadow_hue=0.08, dark=0.35, light=2.0)
MOSS = ramp('#5a7a4a', 4, shadow_hue=0.05, dark=0.4, light=1.3)
BONE = ramp('#d9d3b8', 5, shadow_hue=0.04, dark=0.45, light=1.12)
WAX = ramp('#e8e0c8', 4, dark=0.55, light=1.1)


def deadtree(seed=11):
    s = Sprite(84, 78)
    cx = 42
    rs = np.random.RandomState(seed)
    tr = [(cx - 5, 50), (cx + 5, 50), (cx + 6.5, 66), (cx + 12, 74), (cx + 5, 72), (cx + 1, 75), (cx - 4, 72), (cx - 12, 74), (cx - 6.5, 66)]
    m, h = s.m_poly(tr, soft=2.0)
    s.paint(m, h, DBARK, bump=np.sin(s.xx * 2.0 + noise(s.w, s.h, 5, 3) * 5) * 0.12 + (noise(s.w, s.h, 1.4, 9) - 0.5) * 0.25)
    # twisting trunk
    pts = [(cx, 52), (cx - 3, 42), (cx + 2, 32), (cx - 1, 22)]
    for (x1, y1), (x2, y2), r1, r2 in zip(pts[:-1], pts[1:], (5.5, 4.2, 3.0), (4.2, 3.0, 2.2)):
        m, h = s.m_capsule(x1, y1, x2, y2, r1, r2); s.paint(m, h, DBARK)
    def branch(x, y, ang, ln, r, depth):
        if depth == 0 or ln < 3: return
        x2, y2 = x + np.cos(ang) * ln, y + np.sin(ang) * ln
        m, h = s.m_capsule(x, y, x2, y2, r, max(0.7, r * 0.7)); s.paint(m, h, DBARK)
        branch(x2, y2, ang + rs.uniform(0.35, 0.8), ln * 0.72, r * 0.7, depth - 1)
        branch(x2, y2, ang - rs.uniform(0.35, 0.8), ln * 0.68, r * 0.65, depth - 1)
    branch(cx - 1, 24, -np.pi / 2 - 0.9, 14, 2.2, 4)
    branch(cx - 1, 24, -np.pi / 2 + 0.7, 15, 2.2, 4)
    branch(cx - 2, 36, -np.pi + 0.35, 14, 2.0, 3)
    branch(cx + 2, 33, -0.35, 15, 2.0, 3)
    s.outline(0.30)
    return s


def gravestone(seed=12, kind=0):
    s = Sprite(24, 30)
    cx = 12
    body = [(4, 28), (4, 12), (6, 6), (12, 3), (18, 6), (20, 12), (20, 28)]
    m, h = s.m_poly(body, soft=2.0)
    n = noise(s.w, s.h, 2.2, seed)
    s.paint(m, h, STONE if kind == 0 else DSTONE, bump=(n - 0.5) * 0.4, contrast=1.2, dither=False)
    base = [(2, 29), (22, 29), (21, 25), (3, 25)]
    m, h = s.m_poly(base, soft=1.5); s.paint(m, h, DSTONE, dither=False)
    # inscription: cross or RIP-like lines
    if kind == 0:
        s.line(12, 8, 12, 17, STONE[0], 1.3); s.line(8.5, 11, 15.5, 11, STONE[0], 1.3)
    else:
        for y in (9, 13, 17): s.line(8, y, 16, y, DSTONE[0], 1.0)
    mm, hh = s.m_ellipse(7, 25, 5, 2.4); s.paint(mm & s.a, hh, MOSS)
    s.line(15, 7, 17, 12, DSTONE[0], 0.8)
    s.outline(0.28)
    return s


def tombcross(seed=13):
    s = Sprite(26, 34)
    cx = 13
    m, h = s.m_poly([(cx - 3, 32), (cx - 3, 12), (cx + 3, 12), (cx + 3, 32)], soft=1.4); s.paint(m, h, STONE, dither=False)
    m, h = s.m_poly([(3, 12), (3, 7), (23, 7), (23, 12)], soft=1.4); s.paint(m, h, STONE, dither=False)
    m, h = s.m_poly([(cx - 3, 12), (cx - 3, 2), (cx + 3, 2), (cx + 3, 12)], soft=1.4); s.paint(m, h, STONE, dither=False)
    base = [(4, 33), (22, 33), (20, 28), (6, 28)]
    m, h = s.m_poly(base, soft=1.2); s.paint(m, h, DSTONE, dither=False)
    mm, hh = s.m_ellipse(11, 30, 4, 2); s.paint(mm & s.a, hh, MOSS)
    s.line(cx - 1, 14, cx - 1, 26, STONE[0], 0.8)
    s.outline(0.28)
    return s


def crypt(seed=14):
    s = Sprite(66, 64)
    # walls
    m, h = s.m_poly([(8, 62), (8, 28), (58, 28), (58, 62)], soft=2.5)
    s.paint(m, h, DSTONE, bump=(noise(s.w, s.h, 2.4, seed) - 0.5) * 0.4, dither=False, contrast=1.1)
    # brick lines
    for y in range(32, 62, 6):
        s.line(9, y, 57, y, DSTONE[0], 0.7)
    for y, off in ((32, 0), (38, 5), (44, 0), (50, 5), (56, 0)):
        for x in range(12 + off, 56, 10): s.line(x, y, x, y + 6, DSTONE[0], 0.7)
    # roof (gabled slab)
    m, h = s.m_poly([(3, 30), (33, 6), (63, 30)], soft=2.0); s.paint(m, h, STONE, dither=False, bump=(noise(s.w, s.h, 2, seed + 2) - 0.5) * 0.3)
    m, h = s.m_poly([(3, 31), (63, 31), (63, 27), (3, 27)], soft=1.0); s.paint(m, h, STONE, dither=False)
    # pillars
    for px in (13, 53):
        m, h = s.m_capsule(px, 33, px, 60, 3.2, 3.2); s.paint(m, h, STONE, dither=False)
    # door
    m, h = s.m_poly([(24, 62), (24, 40), (28, 35), (38, 35), (42, 40), (42, 62)], soft=1.0)
    s.solid(m, '#0f0a16')
    s.line(33, 40, 33, 62, '#241a2e', 0.9)
    # glowing seam
    s.line(32.6, 41, 32.6, 61, '#6a3aa8', 0.5)
    # cross on gable
    s.line(33, 14, 33, 22, STONE[0], 1.2); s.line(30, 17, 36, 17, STONE[0], 1.2)
    mm, hh = s.m_ellipse(14, 31, 6, 2.6); s.paint(mm & s.a, hh, MOSS)
    s.outline(0.28)
    return s


def fence(seed=15):
    s = Sprite(44, 26)
    s.line(1, 22, 43, 22, IRON[1], 1.8)
    s.line(1, 9, 43, 9, IRON[1], 1.6)
    for i, x in enumerate(range(4, 42, 6)):
        m, h = s.m_capsule(x, 24, x, 6, 1.1, 1.1); s.paint(m, h, IRON)
        m, h = s.m_poly([(x - 1.8, 6), (x + 1.8, 6), (x, 1)], soft=0.5); s.paint(m, h, IRON)
    for x in (2, 42):
        m, h = s.m_capsule(x, 25, x, 3, 2.0, 2.0); s.paint(m, h, STONE, dither=False)
    s.outline(0.3)
    return s


def bones(seed=16):
    s = Sprite(30, 14)
    m, h = s.m_ellipse(9, 8, 5.2, 4.6); s.paint(m, h, BONE)
    s.solid(s.m_ellipse(7.2, 7.4, 1.3, 1.5)[0], '#241a2e'); s.solid(s.m_ellipse(11, 7.4, 1.3, 1.5)[0], '#241a2e')
    s.line(9, 9.4, 9, 11.4, '#241a2e', 0.8)
    for i in range(3):
        s.line(18, 5 + i * 2.6, 27, 4 + i * 2.8, BONE[3], 1.2)
    s.line(17, 4, 17, 12, BONE[2], 1.2)
    s.line(14, 12, 28, 12.6, BONE[2], 1.3)
    s.outline(0.4)
    return s


def candles(seed=17):
    s = Sprite(20, 16)
    for (x, hgt) in ((5, 8), (11, 11), (16, 7)):
        m, h = s.m_capsule(x, 15, x, 15 - hgt, 1.8, 1.8); s.paint(m, h, WAX)
        s.px(x, 15 - hgt - 2, '#ffd34d'); s.px(x, 15 - hgt - 1, '#ff9a2a'); s.px(x, 15 - hgt - 3, '#fff2a0')
    m, h = s.m_ellipse(10, 15, 9, 1.6); s.paint(m, h, DSTONE, dither=False)
    s.outline(0.4)
    return s


def ground_grave(n=128):
    base = hex2rgb('#3f4a44'); lite = hex2rgb('#485650'); dark = hex2rgb('#353f3b')
    v = pnoise(n, 32, 31) * 0.6 + pnoise(n, 16, 32) * 0.4
    img = np.zeros((n, n, 3), np.uint8); img[:] = base
    img[v > 0.60] = lite
    img[v < 0.40] = dark
    # bare earth patches
    e = pnoise(n, 32, 41) * 0.7 + pnoise(n, 8, 42) * 0.3
    img[e > 0.70] = hex2rgb('#4a423c')
    img[(e > 0.70) & (pnoise(n, 4, 43) > 0.6)] = hex2rgb('#564c44')
    rs = np.random.RandomState(9)
    T = hex2rgb('#6a7a52'); T2 = hex2rgb('#2c3430'); T3 = hex2rgb('#8a8a6a')
    def put(x, y, c): img[y % n, x % n] = c
    for _ in range(46):
        x, y = rs.randint(0, n), rs.randint(0, n)
        put(x, y, T); put(x + 1, y - 1, T); put(x + 2, y, T); put(x + 1, y, T2)
    for _ in range(40):
        x, y = rs.randint(0, n), rs.randint(0, n)
        put(x, y, T2); put(x + 1, y, T2); put(x + 1, y + 1, T2)
    for _ in range(10):
        x, y = rs.randint(0, n), rs.randint(0, n)
        put(x, y, T3); put(x + 1, y, T3); put(x, y + 1, T2)
    for _ in range(4):  # cracks
        x, y = rs.randint(0, n), rs.randint(0, n)
        for k in range(6): put(x + k, y + (k // 2) * (1 if rs.rand() > 0.3 else 0), T2)
    return Image.fromarray(img)


def ground_grave_b64(n=128):
    im = ground_grave(n)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
