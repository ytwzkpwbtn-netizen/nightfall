import os
SRC=os.path.dirname(os.path.abspath(__file__))
"""Chunky huntress: big head, long brunette hair, simple dress, bow. Designed for K~0.6, CEL mode."""
import numpy as np
from art3 import *
import art3

PAL = dict(
    skin=ramp('#f4c29a', 5, shadow_hue=-0.03, light_hue=0.02, dark=0.62, light=1.1),
    hair=ramp('#6a4128', 5, shadow_hue=-0.04, light_hue=0.02, dark=0.34, light=1.75),
    dress=ramp('#3fa058', 5, shadow_hue=0.06, dark=0.38, light=1.5),
    boot=ramp('#8a5a30', 5, shadow_hue=-0.03, dark=0.38, light=1.45),
    cream=ramp('#f0e6c4', 5, shadow_hue=-0.07, dark=0.55, light=1.1),
    wood=ramp('#b27a40', 5, shadow_hue=-0.03, dark=0.4, light=1.4),
    red=ramp('#e0504a', 4, dark=0.5, light=1.2),
    teal=ramp('#34a8a0', 4, dark=0.45, light=1.3),
)


def hero(frame, nf=4):
    W, H = 40, 52
    s = Sprite(W, H)
    ph = frame / nf * 2 * np.pi
    bob = -abs(np.sin(ph)) * 1.4
    sway = np.sin(ph - 0.8) * 2.0
    cx, gy = 18.0, 49.0
    oy = bob
    sh = lambda y: y + oy
    # ---- long hair behind
    for (x1, y1, x2, y2, r1, r2) in [(cx - 1, sh(11), cx - 7 - sway * 0.3, sh(19), 6.2, 5.2),
                                      (cx - 7 - sway * 0.3, sh(19), cx - 9 - sway * 0.8, sh(30), 5.0, 4.4),
                                      (cx - 9 - sway * 0.8, sh(30), cx - 8 - sway * 1.3, sh(38), 4.0, 1.8)]:
        m, h = s.m_capsule(x1, y1, x2, y2, r1, r2)
        s.paint(m, h, PAL['hair'])
    # ---- legs
    sw = np.sin(ph) * 3.0 if True else 0
    lb = max(0, -np.cos(ph)) * 1.8; lf = max(0, np.cos(ph)) * 1.8
    for (lx, dx, lift, amb) in [(cx - 1.2, -sw, lb, -0.18), (cx + 2.2, sw, lf, 0.0)]:
        m, h = s.m_capsule(lx, sh(36), lx + dx, gy - 6 - lift, 2.2, 1.9)
        s.paint(m, h, PAL['skin'], ambient=amb)
        m, h = s.m_capsule(lx + dx, gy - 8 - lift, lx + dx, gy - 3 - lift, 2.9, 2.6)
        s.paint(m, h, PAL['boot'], ambient=amb)
        m, h = s.m_ellipse(lx + dx + 1.6, gy - 2.2 - lift, 3.8, 2.3)
        s.paint(m, h, PAL['boot'], ambient=amb)
        s.solid(s.m_ellipse(lx + dx, gy - 8.5 - lift, 3.0, 0.9)[0], PAL['cream'][3])
    # ---- dress
    t = [(cx - 3.6, sh(19)), (cx + 4.0, sh(19)), (cx + 3.4, sh(29)), (cx + 8.8, sh(38)), (cx + 4, sh(37.4)), (cx + 1, sh(39)),
         (cx - 2.5, sh(37.4)), (cx - 7.8, sh(38)), (cx - 3.4, sh(29))]
    m, h = s.m_poly(t, soft=2.6)
    s.paint(m, h, PAL['dress'])
    s.line(cx - 7.5, sh(37.6), cx + 8.4, sh(37.8), PAL['cream'][3], 1.4)          # cream hem
    s.line(cx - 3.2, sh(28.2), cx + 3.4, sh(28.2), PAL['boot'][2], 1.6)            # belt
    s.px(cx + 1.2, sh(28.2), '#ffd34d')
    # ---- far arm + bow
    bxc = cx + 14.5
    ax, ay = cx + 11.5, sh(22.5)
    m, h = s.m_capsule(cx + 3, sh(21), ax, ay, 1.9, 1.7)
    s.paint(m, h, PAL['skin'])
    top, bot = sh(8.0), sh(38.0)
    pts = [(bxc + 3.4 * np.sin(np.pi * i / 16) ** 0.9, top + (bot - top) * i / 16) for i in range(17)]
    for (x1, y1), (x2, y2) in zip(pts[:-1], pts[1:]):
        m, h = s.m_capsule(x1, y1, x2, y2, 1.0, 1.0)
        s.paint(m, h, PAL['wood'])
    s.line(pts[0][0], pts[0][1], bxc - 6.0, sh(23), '#b8c4cc', 0.6)
    s.line(pts[-1][0], pts[-1][1], bxc - 6.0, sh(23), '#b8c4cc', 0.6)
    s.line(bxc - 6.0, sh(23), bxc + 6.5, sh(23), PAL['cream'][3], 0.9)              # arrow
    s.solid(s.m_poly_hard([(bxc + 6.5, sh(21.8)), (bxc + 9.0, sh(23)), (bxc + 6.5, sh(24.2))]), '#d6dde4')
    m, h = s.m_ellipse(ax + 1.4, ay, 1.9, 1.9); s.paint(m, h, PAL['skin'])
    # ---- draw arm
    m, h = s.m_capsule(cx + 1.5, sh(20.5), cx + 4.5, sh(26), 1.9, 1.7); s.paint(m, h, PAL['skin'])
    m, h = s.m_capsule(cx + 4.5, sh(26), bxc - 6.0, sh(23.2), 1.7, 1.5); s.paint(m, h, PAL['skin'])
    # ---- head (big)
    hxc, hyc = cx + 1.4, sh(11.0)
    m, h = s.m_ellipse(hxc, hyc, 6.8, 7.0)
    m &= ~((s.yy > hyc + 4.4) & (np.abs(s.xx - (hxc + 1.2)) > 5.6 - (s.yy - hyc - 4.4) * 1.9))
    s.paint(m, h, PAL['skin'])
    # hair cap + fringe + side lock
    hm, hh = s.m_ellipse(hxc - 0.8, hyc - 1.4, 8.0, 7.6)
    face_clear = s.m_ellipse(hxc + 3.0, hyc + 3.0, 5.2, 5.6)[0]
    cap = hm & ~face_clear & ((s.yy < hyc + 0.6) | (s.xx < hxc - 3.0))
    s.paint(cap, hh, PAL['hair'])
    fr = [(hxc - 5, hyc - 6.8), (hxc + 5, hyc - 6.4), (hxc + 7.4, hyc - 2.8), (hxc + 5.0, hyc - 3.0), (hxc + 3.2, hyc - 4.4),
          (hxc + 1.2, hyc - 2.6), (hxc - 1.6, hyc - 4.0), (hxc - 5, hyc - 2)]
    m, hgt = s.m_poly(fr, soft=1.6)
    s.paint(m, hgt, PAL['hair'])
    # side lock hanging in front of ear
    m, hgt = s.m_capsule(hxc - 3.6, hyc - 1, hxc - 4.2, hyc + 6.6, 2.0, 1.3)
    s.paint(m, hgt, PAL['hair'])
    # ribbon at back of head
    m, hgt = s.m_ellipse(hxc - 6.4, hyc - 3.6, 2.6, 2.0, -0.4); s.paint(m, hgt, PAL['red'])
    tri = s.m_poly([(hxc - 6.2, hyc - 3.4), (hxc - 10, hyc - 1.2), (hxc - 8, hyc - 5.6)], soft=0.8); s.paint(tri[0], tri[1], PAL['red'])
    # face
    ex, ey = hxc + 3.4, hyc + 1.4
    s.solid(s.m_ellipse(ex, ey, 1.6, 2.5)[0], '#2b1a14')
    s.px(ex - 0.3, ey - 1.0, '#ffffff'); s.px(ex + 0.3, ey + 0.9, '#7ab0d8')
    s.line(ex - 1.6, ey - 2.8, ex + 1.8, ey - 3.2, '#2b1a14', 0.8)                   # lash line
    s.px(ex + 1.9, ey - 2.2, '#2b1a14')                                              # lash flick
    s.px(ex + 0.6, hyc + 5.2, '#e0607a'); s.px(ex - 0.4, hyc + 5.2, '#e0607a')       # lips
    s.px(ex + 2.0, hyc + 3.2, '#ee9a8a'); s.px(ex - 3.2, hyc + 3.2, '#ee9a8a')       # blush
    s.outline(0.3)
    return s


def build():
    return pack([hero(i) for i in range(4)])


if __name__ == '__main__':
    import os
    from PIL import Image
    art3.K = float(os.environ.get('K', 0.6)); art3.CEL = True
    sp = build(); sc = 14
    ims = []
    for fr in sp['frames']:
        im = Image.new('RGB', (sp['w'], sp['h']), (55, 116, 60)); px = im.load()
        for y, r in enumerate(fr):
            for x, ch in enumerate(r):
                if ch != '.': px[x, y] = hex2rgb(sp['pal'][ch])
        ims.append(im.resize((sp['w'] * sc, sp['h'] * sc), Image.NEAREST))
    out = Image.new('RGB', (sum(i.width for i in ims), ims[0].height)); x = 0
    for i in ims: out.paste(i, (x, 0)); x += i.width
    out.save(os.path.join(SRC,'hero_chunky.png')); print(sp['w'], sp['h'], len(sp['pal']))
