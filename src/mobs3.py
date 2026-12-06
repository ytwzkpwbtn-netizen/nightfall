import os
SRC=os.path.dirname(os.path.abspath(__file__))
import numpy as np
from art3 import *

R = lambda c, n=5, **k: ramp(c, n, **k)


def fur_bump(s, seed, sc=1.6, amp=0.3, ang=0.0):
    n = noise(s.w, s.h, sc, seed)
    return (n - 0.5) * amp + np.sin((s.xx * np.cos(ang) + s.yy * np.sin(ang)) * 2.2) * 0.04


def tri(s, p1, p2, p3, rmp, soft=0.9, bump=None):
    m, h = s.m_poly([p1, p2, p3], soft=soft)
    s.paint(m, h, rmp, bump=bump)


# ================================================================= BAT
def bat(frame, nf=4):
    s = Sprite(40, 30)
    cx = 20
    tipy = [3.0, 9.0, 18.0, 9.0][frame % 4]
    by = 16 + [0, 0.8, 1.4, 0.8][frame % 4]
    MEM = R('#7a52c0', 5, shadow_hue=0.05, dark=0.34, light=1.5)
    BOD = R('#4a3470', 5, shadow_hue=0.05, dark=0.3, light=1.7)
    for sgn in (-1, 1):
        pts = [(cx + sgn * 2.5, by - 3), (cx + sgn * 18, tipy), (cx + sgn * 14.5, tipy + 6.5), (cx + sgn * 11, by + 1.5),
               (cx + sgn * 8.5, by + 6), (cx + sgn * 4.5, by + 3.4), (cx + sgn * 2.5, by + 5)]
        m, h = s.m_poly(pts, soft=2.2)
        s.paint(m, h, MEM)
        s.line(cx + sgn * 3, by - 2, cx + sgn * 17, tipy + 0.5, MEM[0], 1.0)
    m, h = s.m_ellipse(cx, by, 5.0, 6.0)
    s.paint(m, h, BOD)
    m, h = s.m_ellipse(cx, by - 6.5, 5.0, 4.6)
    s.paint(m, h, BOD)
    for sgn in (-1, 1):
        tri(s, (cx + sgn * 1.2, by - 9.0), (cx + sgn * 5.4, by - 9.0), (cx + sgn * 5.0, by - 14.5), BOD)
        s.solid(s.m_ellipse(cx + sgn * 2.5, by - 6.6, 1.3, 1.5)[0], '#ff4a4a')
    s.px(cx - 0.8, by - 3.4, '#ffffff'); s.px(cx + 0.8, by - 3.4, '#ffffff')
    s.outline(0.3)
    return s


# ================================================================= WOLF
def wolf(frame, nf=4):
    s = Sprite(52, 34)
    ph = frame / 4 * 2 * np.pi
    FUR = R('#8e96a2', 6, shadow_hue=0.07, light_hue=-0.02, dark=0.30, light=1.5)
    BEL = R('#c8ccd4', 5, shadow_hue=0.06, dark=0.5, light=1.1)
    DRK = R('#4a505c', 5, shadow_hue=0.07, dark=0.3, light=1.6)
    bob = -abs(np.sin(ph)) * 1.4
    by = 17 + bob
    sw = np.sin(ph) * 5.0
    # legs: far pair first (darker)
    def leg(x0, y0, x1, y1, far=False):
        m, h = s.m_capsule(x0, y0, x1, y1 - 1.5, 2.8, 1.9)
        s.paint(m, h, FUR, ambient=-0.18 if far else 0.0, bump=fur_bump(s, 8, 1.4, 0.2))
        m, h = s.m_ellipse(x1 + 0.9, y1 - 0.8, 2.6, 1.6)
        s.paint(m, h, DRK, ambient=-0.1 if far else 0.0)
    leg(33, by + 5, 33 + sw * 0.8, 29.5 - max(0, np.cos(ph)) * 3, True)
    leg(14, by + 5, 14 - sw * 0.8, 29.5 - max(0, -np.cos(ph)) * 3, True)
    # tail
    for (x1, y1, x2, y2, r1, r2) in [(9, by - 1, 4, by - 4 - np.sin(ph) * 0.8, 3.2, 2.6), (4, by - 4 - np.sin(ph) * 0.8, 1.5, by - 1, 2.5, 1.2)]:
        m, h = s.m_capsule(x1, y1, x2, y2, r1, r2)
        s.paint(m, h, FUR, bump=fur_bump(s, 9, 1.4, 0.3))
    # body
    m, h = s.m_ellipse(21, by, 13.5, 7.2)
    s.paint(m, h, FUR, bump=fur_bump(s, 5, 1.7, 0.35, 0.3))
    m, h = s.m_ellipse(29, by - 0.5, 8.5, 7.4)
    s.paint(m, h, FUR, bump=fur_bump(s, 6, 1.7, 0.35, 0.3))
    belly = s.m_ellipse(22, by + 5.2, 11, 3.0)[0] & s.a
    s.solid(belly & (s.yy > by + 4.4), BEL[2])
    # back ridge
    m, h = s.m_ellipse(22, by - 5.6, 11, 2.2)
    s.paint(m & s.a, h, DRK, bump=fur_bump(s, 7, 1.2, 0.3))
    # near legs
    leg(31, by + 5, 31 - sw, 30.5 - max(0, -np.cos(ph)) * 3.2)
    leg(15, by + 5, 15 + sw, 30.5 - max(0, np.cos(ph)) * 3.2)
    # head
    hx, hy = 38, by - 3.5
    m, h = s.m_ellipse(hx, hy, 6.2, 5.4)
    s.paint(m, h, FUR, bump=fur_bump(s, 11, 1.4, 0.3))
    m, h = s.m_capsule(hx + 2.5, hy + 1.6, hx + 9.2, hy + 2.6, 3.0, 2.0)
    s.paint(m, h, FUR, bump=fur_bump(s, 12, 1.4, 0.2))
    m, h = s.m_capsule(hx + 2.5, hy + 3.4, hx + 8.5, hy + 3.8, 1.5, 1.2)
    s.paint(m & s.a | m, h, BEL)
    s.solid(s.m_ellipse(hx + 10.3, hy + 2.2, 1.3, 1.1)[0], '#1a1520')
    s.px(hx + 9.6, hy + 1.2, '#7a8090')
    # ears
    tri(s, (hx - 3.5, hy - 3.2), (hx - 0.3, hy - 4.6), (hx - 2.8, hy - 9.5), DRK)
    tri(s, (hx + 0.6, hy - 4.2), (hx + 3.4, hy - 3.4), (hx + 2.8, hy - 8.6), FUR)
    s.px(hx + 2.4, hy - 6.2, '#d89a9a')
    # eye + mouth
    s.line(hx + 2.4, hy - 0.4, hx + 5.6, hy + 0.4, '#1a1520', 1.0)
    s.solid(s.m_ellipse(hx + 3.8, hy + 0.2, 1.1, 0.85)[0], '#ffcf3a'); s.px(hx + 4.2, hy + 0.1, '#1a1520')
    s.line(hx + 4.0, hy + 4.3, hx + 8.8, hy + 4.2, '#2a1a22', 0.8)
    s.px(hx + 8.0, hy + 5.0, '#ffffff'); s.px(hx + 6.0, hy + 5.0, '#ffffff')
    s.outline(0.3)
    return s


# ================================================================= BOAR (and king)
def boar(frame, nf=4, king=False):
    s = Sprite(52, 38)
    ph = frame / 4 * 2 * np.pi
    if king:
        FUR = R('#7a2c2c', 6, shadow_hue=0.04, light_hue=0.0, dark=0.26, light=1.55)
        DRK = R('#3a1414', 5, dark=0.3, light=1.7)
        TUSK = R('#ffd34d', 4, dark=0.5, light=1.2)
    else:
        FUR = R('#8e5a30', 6, shadow_hue=-0.02, dark=0.28, light=1.55)
        DRK = R('#4a2c18', 5, dark=0.3, light=1.7)
        TUSK = R('#efe6c8', 4, dark=0.55, light=1.1)
    SNT = R('#c88a78', 4, dark=0.5, light=1.2)
    bob = -abs(np.sin(ph)) * 1.0
    by = 21 + bob
    sw = np.sin(ph) * 3.4

    def leg(x0, y0, x1, y1, far=False):
        m, h = s.m_capsule(x0, y0, x1, y1 - 1.4, 3.1, 2.4)
        s.paint(m, h, DRK, ambient=-0.15 if far else 0.0)
        m, h = s.m_ellipse(x1 + 0.6, y1 - 0.7, 2.8, 1.6)
        s.paint(m, h, R('#2a1a14', 4), ambient=-0.1 if far else 0.0)
    leg(34, by + 6, 34 + sw, 34.5 - max(0, np.cos(ph)) * 2.4, True)
    leg(14, by + 6, 14 - sw, 34.5 - max(0, -np.cos(ph)) * 2.4, True)
    m, h = s.m_ellipse(10, by - 2, 2.2, 1.6, 0.6)  # tail tuft
    s.paint(m, h, DRK)
    m, h = s.m_ellipse(21, by, 15.5, 9.4)
    s.paint(m, h, FUR, bump=fur_bump(s, 21, 1.5, 0.4, 1.2))
    m, h = s.m_ellipse(30, by - 1.5, 10.5, 9.4)
    s.paint(m, h, FUR, bump=fur_bump(s, 22, 1.5, 0.4, 1.2))
    # bristle crest
    cr = [(12, by - 6), (16, by - 11), (19, by - 7.5), (23, by - 12.8), (26, by - 8.2), (30, by - 12.6), (33, by - 7.6), (35, by - 11), (36, by - 5)]
    m, h = s.m_poly(cr, soft=0.8)
    s.paint(m & ~(s.m_ellipse(21, by + 1, 14, 8)[0] & (s.yy > by - 4.5)), h, DRK)
    leg(32, by + 6, 32 - sw, 35.5 - max(0, -np.cos(ph)) * 2.6)
    leg(15, by + 6, 15 + sw, 35.5 - max(0, np.cos(ph)) * 2.6)
    # head
    hx, hy = 39, by + 1.2
    m, h = s.m_ellipse(hx, hy, 7.2, 6.4)
    s.paint(m, h, FUR, bump=fur_bump(s, 23, 1.3, 0.3))
    m, h = s.m_capsule(hx + 3.6, hy + 1.6, hx + 9.4, hy + 2.6, 3.8, 3.2)
    s.paint(m, h, SNT)
    s.solid(s.m_ellipse(hx + 12.2, hy + 2.2, 1.2, 1.7)[0], '#2a1020')
    s.px(hx + 11.8, hy + 1.2, '#7a5060')
    # tusks
    tu = [(hx + 6.0, hy + 4.4), (hx + 9.6, hy + 5.2), (hx + 11.4, hy + 2.0), (hx + 10.2, hy + 1.6), (hx + 8.6, hy + 3.6)]
    m, h = s.m_poly(tu, soft=0.6)
    s.paint(m, h, TUSK)
    # ear
    tri(s, (hx - 3.4, hy - 4.6), (hx + 0.8, hy - 5.6), (hx - 1.4, hy - 10.4), DRK)
    # eye
    s.solid(s.m_ellipse(hx + 3.0, hy - 0.8, 1.2, 1.1)[0], '#ff4a3a' if king else '#1a1010'); s.px(hx + 3.4, hy - 1.2, '#ffffff')
    s.line(hx + 1.2, hy - 2.6, hx + 4.8, hy - 1.8, '#1a1010', 1.0)
    if king:  # scar and spiked shoulder plate
        s.line(hx + 1, hy - 4, hx + 5, hy + 1.6, '#e8d0b0', 0.8)
        for i, (px_, py_) in enumerate([(24, by - 7.5), (29, by - 8.5), (34, by - 6.5)]):
            tri(s, (px_ - 2.2, py_ + 2.4), (px_ + 2.2, py_ + 2.4), (px_ + 0.4, py_ - 4), R('#9aa0aa', 5, shadow_hue=0.07))
    s.outline(0.3)
    return s


# ================================================================= HUMANOID HUNTERS
def human(frame, kind='archer', nf=4):
    big = kind in ('captain', 'master')
    DW, DH = (40, 50) if big else (34, 44)
    s = Sprite(DW, DH)
    ph = frame / 4 * 2 * np.pi
    SK = R('#e8b184', 5, shadow_hue=-0.03, dark=0.58, light=1.12)
    if kind == 'archer':
        CL = R('#5e8a3a', 5, shadow_hue=0.06, dark=0.34, light=1.45); CL2 = R('#8a6a3a', 5, dark=0.4, light=1.4)
        HAT = R('#7a5a30', 5, dark=0.34, light=1.5); PANT = R('#5a4430', 5, dark=0.34, light=1.4)
    elif kind == 'poacher':
        CL = R('#6a4a34', 5, dark=0.34, light=1.45); CL2 = R('#3a2a22', 5, dark=0.4, light=1.5)
        HAT = R('#c0342f', 5, shadow_hue=-0.03, dark=0.34, light=1.4); PANT = R('#3a3a42', 5, shadow_hue=0.06, dark=0.34, light=1.5)
    elif kind == 'trapper':
        CL = R('#5a6a4a', 5, shadow_hue=0.06, dark=0.34, light=1.45); CL2 = R('#3a3a30', 5, dark=0.4, light=1.5)
        HAT = R('#8a6a46', 5, dark=0.34, light=1.5); PANT = R('#4a4a3c', 5, dark=0.34, light=1.4)
    elif kind == 'master':
        CL = R('#8a5a30', 5, shadow_hue=0.02, dark=0.30, light=1.5); CL2 = R('#4a2a18', 5, dark=0.35, light=1.5)
        HAT = R('#6a6a72', 5, shadow_hue=0.06, dark=0.30, light=1.5); PANT = R('#3a2a22', 5, dark=0.34, light=1.5)
    else:
        CL = R('#b02a2a', 5, shadow_hue=-0.02, dark=0.30, light=1.5); CL2 = R('#7a1818', 5, dark=0.35, light=1.5)
        HAT = R('#c8ccd4', 5, shadow_hue=0.06, dark=0.30, light=1.5); PANT = R('#3a2a30', 5, dark=0.34, light=1.5)
    GOLD = R('#f0c040', 4, shadow_hue=-0.04, dark=0.5, light=1.15)
    LEA = R('#6a4426', 5, dark=0.34, light=1.4)
    k = 1.15 if big else 1.0
    cx = 17 * k + 1
    gy = DH - 3.0
    bob = -abs(np.sin(ph)) * 1.0
    sw = np.sin(ph) * 3.0
    hip = gy - 17 * k
    top = hip - 14 * k + bob

    # cape for captain
    if big:
        m, h = s.m_poly([(cx - 4, top + 2), (cx + 1, top + 1), (cx - 8 - sw * 0.4, hip + 14), (cx - 13 - sw * 0.6, hip + 11)], soft=1.6)
        s.paint(m, h, CL2)
    # legs
    for far in (True, False):
        o = -sw if far else sw
        fx = cx + (-1.6 if far else 1.6) + o
        m, h = s.m_capsule(cx + (-1.2 if far else 1.2), hip, fx, gy - 4 - max(0, (np.cos(ph) if not far else -np.cos(ph))) * 1.6, 2.6 * k, 2.2 * k)
        s.paint(m, h, PANT, ambient=-0.15 if far else 0)
        m, h = s.m_ellipse(fx + 1.5, gy - 1.6 - max(0, (np.cos(ph) if not far else -np.cos(ph))) * 1.6, 3.8 * k, 2.1)
        s.paint(m, h, LEA, ambient=-0.15 if far else 0)
    # torso
    t = [(cx - 5 * k, top + 2), (cx + 5 * k, top + 2), (cx + 5.8 * k, hip + 1), (cx - 5.8 * k, hip + 1)]
    m, h = s.m_poly(t, soft=2.4)
    s.paint(m, h, CL, bump=(noise(s.w, s.h, 3, 12) - 0.5) * 0.2)
    s.line(cx - 5.4 * k, hip - 1.2, cx + 5.4 * k, hip - 1.2, LEA[2], 1.6)
    s.px(cx + 1, hip - 1.2, GOLD[3])
    if kind == 'archer':
        m, h = s.m_capsule(cx - 5, top + 3, cx - 1, hip - 2, 2.0, 1.8)  # quiver strap area / quiver
        s.paint(m, h, LEA, ambient=-0.1)
        s.line(cx - 4, top + 2, cx + 4.5, hip - 2, LEA[3], 1.0)
    if kind == 'poacher':
        s.line(cx - 4, top + 2, cx + 4.5, hip - 2, GOLD[2], 1.0)
        for i in range(3): s.px(cx - 3 + i * 3, top + 7, CL[1]); s.px(cx - 2 + i * 3, top + 9, CL[3])
    if big:
        for i in (-1, 1): m, h = s.m_ellipse(cx + i * 5.8, top + 3.4, 3.3, 2.6); s.paint(m, h, HAT)  # pauldrons
        s.line(cx - 5, top + 3.2, cx + 5, top + 3.2, GOLD[3], 1.0)
    # head
    hy = top - 4.4 * k
    m, h = s.m_ellipse(cx + 0.6, hy, 4.9 * k, 5.2 * k)
    s.paint(m, h, SK)
    # face
    s.solid(s.m_ellipse(cx + 3.0, hy + 0.2, 0.9, 1.3)[0], '#2b1a14'); s.px(cx + 2.8, hy - 0.4, '#ffffff')
    s.line(cx + 1.4, hy - 1.9, cx + 4.6, hy - 1.5, '#3a2a20', 0.9)
    s.px(cx + 3.0, hy + 3.2, '#b0584a'); s.px(cx + 4.0, hy + 3.2, '#b0584a')
    if kind == 'poacher':
        for i in range(5): s.px(cx - 1 + i, hy + 3.8, '#6a4a3a')
        # bandana
        m, h = s.m_poly([(cx - 4.8, hy - 2.8), (cx + 5.6, hy - 3.4), (cx + 5.8, hy - 0.8), (cx - 4.8, hy - 0.6)], soft=1)
        s.paint(m, h, HAT)
        tri(s, (cx - 4.4, hy - 2), (cx - 8.8 - sw * 0.2, hy - 1), (cx - 6.2, hy + 2.8), HAT)
    elif kind == 'trapper':
        FURC = R('#b49a74', 5, dark=0.4, light=1.2)
        m, h = s.m_ellipse(cx + 0.2, hy - 1.0, 6.6, 6.2); s.paint(m, h, HAT)
        m, h = s.m_ellipse(cx + 1.6, hy + 0.6, 4.2, 4.0); s.paint(m, h, SK)
        for i in range(6): s.px(cx - 4 + i * 2, hy - 5.4 + (i % 2), FURC[3])
        s.solid(s.m_ellipse(cx + 3.2, hy + 0.2, 0.9, 1.2)[0], '#2b1a14')
    elif kind == 'master':
        m, h = s.m_ellipse(cx + 0.4, hy - 2.4, 5.4, 3.0); s.paint(m, h, HAT)
        s.line(cx - 5, hy - 2.2, cx + 6, hy - 2.2, HAT[0], 1.0)
        s.solid(s.m_ellipse(cx + 3.0, hy + 0.4, 0.9, 1.2)[0], '#2b1a14')
        for i in range(6): s.px(cx - 1 + i, hy + 3.8, '#6a4a3a')
    elif kind == 'archer':
        m, h = s.m_ellipse(cx + 0.4, hy - 3.0, 8.4, 2.2)
        s.paint(m, h, HAT)
        m, h = s.m_ellipse(cx + 0.4, hy - 4.8, 4.7, 3.7)
        s.paint(m, h, HAT)
        s.line(cx - 4, hy - 3.6, cx + 5, hy - 3.9, '#c0342f', 0.9)
        s.line(cx + 4, hy - 5, cx + 8.6, hy - 9.6, '#e8d8a0', 1.0); s.px(cx + 8.8, hy - 10, '#e8483c')
    else:  # captain helm with plume
        m, h = s.m_ellipse(cx + 0.4, hy - 1.6, 5.9, 5.3)
        m &= (s.yy < hy + 1.2)
        s.paint(m, h, HAT)
        s.line(cx - 5.6, hy + 0.6, cx + 5.4, hy + 0.6, HAT[0], 1.0)
        s.line(cx + 3.4, hy - 6, cx + 3.4, hy + 0.6, HAT[1], 0.9)
        tri(s, (cx - 2.4, hy - 6.4), (cx + 2.4, hy - 6.6), (cx - 6.6 - sw * 0.3, hy - 11.5 + sw * 0.4), R('#c43a3a', 5))
        s.solid(s.m_ellipse(cx + 3.0, hy + 2.2, 0.9, 1.0)[0], '#2b1a14')
    # arms + weapon
    hx_, hy_ = cx + 7.5 * k, top + 8.5 * k
    if kind == 'archer':
        m, h = s.m_capsule(cx + 3, top + 4, hx_ + 1, top + 8, 2.0, 1.8); s.paint(m, h, CL)
        m, h = s.m_ellipse(hx_ + 1.4, top + 8, 1.9, 1.9); s.paint(m, h, SK)
        pts = [(hx_ + 2.6 + 3.0 * np.sin(np.pi * t_ / 20) ** 0.9, top + 0 + 16 * t_ / 20) for t_ in range(21)]
        for (x1, y1), (x2, y2) in zip(pts[:-1], pts[1:]):
            m, h = s.m_capsule(x1, y1, x2, y2, 0.9, 0.9); s.paint(m, h, R('#a8703a', 4))
        s.line(pts[0][0], pts[0][1], pts[-1][0], pts[-1][1], '#efe6c8', 0.7)
    elif kind == 'trapper':
        m, h = s.m_capsule(cx + 3, top + 4, hx_ + 1, top + 9, 2.2, 1.9); s.paint(m, h, CL)
        m, h = s.m_ellipse(hx_ + 1.4, top + 9.2, 2.0, 2.0); s.paint(m, h, SK)
        TR = R('#8a909c', 5, shadow_hue=0.06)
        m, h = s.m_ellipse(hx_ + 3.0, top + 12.6, 5.4, 3.2); s.paint(m, h, TR)
        for i in range(5): s.px(hx_ - 0.6 + i * 1.8, top + 10.0, '#e8e8f0')
        s.line(hx_ - 2, top + 12.6, hx_ + 8, top + 12.6, '#3a3e48', 0.8)
    elif kind == 'master':
        m, h = s.m_capsule(cx + 3, top + 4, hx_ + 1, top + 9, 2.4, 2.1); s.paint(m, h, CL)
        m, h = s.m_ellipse(hx_ + 1.4, top + 9.2, 2.2, 2.2); s.paint(m, h, SK)
        s.line(hx_ + 1.4, top + 9.2, hx_ + 9, top + 14 + np.sin(ph) * 1.5, '#6a4a2a', 1.2)
        s.line(hx_ + 9, top + 14 + np.sin(ph) * 1.5, hx_ + 6, top + 20, '#6a4a2a', 1.0)
        m, h = s.m_capsule(hx_ + 1, top + 3, hx_ + 6, top - 1, 1.6, 1.6); s.paint(m, h, GOLD)
    elif kind == 'poacher':
        m, h = s.m_capsule(cx + 3, top + 4, hx_ + 1, top + 8.5, 2.2, 1.9); s.paint(m, h, CL)
        m, h = s.m_ellipse(hx_ + 1.2, top + 8.6, 2.0, 2.0); s.paint(m, h, SK)
        a = -0.5 + np.sin(ph) * 0.25
        x2, y2 = hx_ + 1.2 + np.sin(a) * 9, top + 8.6 - np.cos(a) * 9
        s.line(hx_ + 1.2, top + 8.6, x2, y2, R('#8a6a3a', 4)[2], 1.4)
        m, h = s.m_poly([(x2 - 2.5, y2 + 1.6), (x2 + 3.4, y2 - 0.6), (x2 + 3.8, y2 + 3.6), (x2 - 1, y2 + 3.6)], soft=0.7)
        s.paint(m, h, R('#9aa0aa', 5, shadow_hue=0.07))
    else:
        m, h = s.m_capsule(cx + 3, top + 4, hx_ + 1, top + 9, 2.4, 2.1); s.paint(m, h, CL)
        m, h = s.m_ellipse(hx_ + 1.4, top + 9.2, 2.2, 2.2); s.paint(m, h, SK)
        s.line(hx_ + 1.4, top + 9.2, hx_ + 1.4 + 10, top + 2.5, R('#c8ccd4', 5, shadow_hue=0.06)[3], 1.5)
        s.line(hx_ - 0.6, top + 9.6, hx_ + 3.8, top + 6.6, GOLD[2], 1.4)
    # back arm
    m, h = s.m_capsule(cx - 3.2, top + 4, cx - 4.8, top + 11, 2.0, 1.7); s.paint(m, h, CL, ambient=-0.2)
    s.outline(0.3)
    return s


# ================================================================= WISP
def wisp(frame, nf=4):
    s = Sprite(30, 38)
    ph = frame / 4 * 2 * np.pi
    cx = 15
    tipx = cx + np.sin(ph) * 1.8
    GL = R('#4fb8ff', 7, shadow_hue=0.1, light_hue=-0.06, dark=0.20, light=1.7)
    m, h = s.m_ellipse(cx, 24, 8.8, 9.2)
    s.paint(m, h, GL, radial=True, contrast=1.05)
    pts = [(cx - 7, 21), (cx - 3.6, 13), (tipx - 0.5 + np.sin(ph + 1) * 0.5, 4), (tipx + 1, 12), (cx + 3.8, 14), (cx + 7, 21)]
    m, h = s.m_poly(pts, soft=2.0)
    s.paint(m, h, GL, radial=True, contrast=0.95)
    core = s.m_ellipse(cx, 25, 5.2, 5.6)[0]
    s.solid(core & (s.yy > 20), (200, 245, 255))
    s.solid(s.m_ellipse(cx, 24.5, 3.6, 4.0)[0], (235, 252, 255))
    # face
    s.solid(s.m_ellipse(cx - 2.2, 24, 0.9, 1.5)[0], '#16346a'); s.solid(s.m_ellipse(cx + 2.4, 24, 0.9, 1.5)[0], '#16346a')
    s.px(cx - 2.2, 23.2, '#ffffff'); s.px(cx + 2.4, 23.2, '#ffffff')
    s.px(cx, 27.2, '#16346a')
    s.outline(0.28, )
    return s


# ================================================================= TREANT
def treant(frame, nf=4):
    s = Sprite(56, 64)
    ph = frame / 4 * 2 * np.pi
    cx = 28
    B = R('#7a4a28', 6, shadow_hue=-0.03, dark=0.26, light=1.55)
    LF = R('#3a8a3c', 6, shadow_hue=0.05, dark=0.28, light=1.6)
    sway = np.sin(ph) * 1.6
    # roots / legs
    for sg in (-1, 1):
        m, h = s.m_capsule(cx + sg * 6, 46, cx + sg * 10 + sg * np.cos(ph + (0 if sg > 0 else 3.14)) * 1.5, 60, 5, 4.2)
        s.paint(m, h, B, bump=np.sin(s.xx * 1.8) * 0.12 + (noise(s.w, s.h, 1.4, 31) - 0.5) * 0.2)
        m, h = s.m_ellipse(cx + sg * 11, 61, 6, 2.6)
        s.paint(m, h, B)
    # arms (behind)
    for sg in (-1, 1):
        ax = cx + sg * 17; ay = 30 + sg * sway
        m, h = s.m_capsule(cx + sg * 8, 27, ax, ay, 4.4, 3.2)
        s.paint(m, h, B, bump=(noise(s.w, s.h, 1.5, 33) - 0.5) * 0.3)
        for (dx, dy) in ((3, -4), (5, 0), (3, 4)):
            m, h = s.m_capsule(ax, ay, ax + sg * dx, ay + dy + 2, 1.5, 0.8); s.paint(m, h, B)
    # trunk
    tr = [(cx - 10, 18), (cx + 10, 18), (cx + 12, 36), (cx + 11.5, 52), (cx + 6, 54), (cx, 52), (cx - 6, 54), (cx - 11.5, 52), (cx - 12, 36)]
    m, h = s.m_poly(tr, soft=3.4)
    bark = np.sin(s.xx * 1.7 + noise(s.w, s.h, 6, 35) * 6) * 0.14 + (noise(s.w, s.h, 1.4, 36) - 0.5) * 0.28
    s.paint(m, h, B, bump=bark)
    # moss
    mm, hh = s.m_ellipse(cx - 6, 21, 6, 3)
    s.paint(mm & s.a, hh, R('#4f8f3e', 4))
    # face
    for sg in (-1, 1):
        s.solid(s.m_poly_hard([(cx + sg * 5 - 2.6, 28), (cx + sg * 5 + 2.6, 28 + sg * 0.6 + 0.0), (cx + sg * 5 + 1.6, 33.6), (cx + sg * 5 - 1.6, 33.6)]), '#1a0e08')
        s.solid(s.m_ellipse(cx + sg * 5, 31, 1.3, 1.6)[0], '#ffcf3a'); s.px(cx + sg * 5 - 0.4, 30.4, '#ffffff')
    s.line(cx - 8, 26.4, cx - 2, 28.4, '#2a160c', 1.2); s.line(cx + 8, 26.4, cx + 2, 28.4, '#2a160c', 1.2)
    s.solid(s.m_poly_hard([(cx - 4.5, 39), (cx + 4.5, 39), (cx + 3.2, 43), (cx - 3.2, 43)]), '#1a0e08')
    s.px(cx - 2, 39.6, '#d8c8a0'); s.px(cx + 2, 39.6, '#d8c8a0')
    # crown
    for i, (bx, by, rx, ry) in enumerate([(cx - 13, 16, 9, 7), (cx + 13, 16, 9, 7), (cx - 5, 9, 11, 8), (cx + 7, 9, 10, 8), (cx, 15, 15, 7), (cx, 4.5, 8, 5.5)]):
        m, h = s.m_ellipse(bx + sway * 0.5, by, rx, ry)
        s.paint(m, h, LF, bump=(noise(s.w, s.h, 1.7, 40 + i) - 0.5) * 0.5, contrast=1.15)
    rs = np.random.RandomState(3)
    for _ in range(14):
        x, y = rs.randint(8, 48), rs.randint(0, 20)
        if s.has(x, y): s.px(x, y, LF[5]); s.px(x + 1, y, LF[4])
    s.outline(0.3)
    return s


# ================================================================= ELDER STAG (spirit boss)
def stag(frame, nf=4):
    s = Sprite(80, 76)
    ph = frame / 4 * 2 * np.pi
    FUR = R('#d4e6f4', 6, shadow_hue=0.09, light_hue=-0.02, dark=0.46, light=1.12)
    FUR2 = R('#9bc4ee', 6, shadow_hue=0.09, dark=0.40, light=1.2)
    ANT = R('#f0c05a', 5, shadow_hue=-0.05, light_hue=0.02, dark=0.38, light=1.3)
    bob = np.sin(ph) * 0.9
    by = 40 + bob
    sw = np.sin(ph) * 5
    def leg(x0, y0, x1, y1, far=False):
        m, h = s.m_capsule(x0, y0, x1, y1 - 2, 3.4, 2.2)
        s.paint(m, h, FUR2 if far else FUR, ambient=-0.2 if far else 0, bump=fur_bump(s, 50, 1.4, 0.15))
        m, h = s.m_ellipse(x1 + 0.6, y1 - 1, 2.6, 1.7); s.paint(m, h, R('#6a7a9a', 4))
    leg(48, by + 8, 48 + sw, 72 - max(0, np.cos(ph)) * 3, True)
    leg(25, by + 8, 25 - sw, 72 - max(0, -np.cos(ph)) * 3, True)
    m, h = s.m_ellipse(34, by, 21, 11.5)
    s.paint(m, h, FUR, bump=fur_bump(s, 51, 1.7, 0.3, 1.2))
    leg(46, by + 8, 46 - sw, 73 - max(0, -np.cos(ph)) * 3)
    leg(24, by + 8, 24 + sw, 73 - max(0, np.cos(ph)) * 3)
    # neck + mane
    m, h = s.m_capsule(46, by - 3, 54, by - 18, 7, 5.2)
    s.paint(m, h, FUR, bump=fur_bump(s, 52, 1.6, 0.3))
    for i in range(7):
        t = i / 6
        m, h = s.m_ellipse(46 + 9 * t - 3, by - 3 - 15 * t + 3, 3.2, 3.6, 0.4)
        s.paint(m, h, FUR2, bump=fur_bump(s, 53 + i, 1.5, 0.25))
    # head
    hx, hy = 58, by - 22
    m, h = s.m_ellipse(hx, hy, 7, 5.6, 0.4)
    s.paint(m, h, FUR, bump=fur_bump(s, 60, 1.4, 0.2))
    m, h = s.m_capsule(hx + 3, hy + 1.6, hx + 11, hy + 3.8, 3.8, 2.4)
    s.paint(m, h, FUR)
    s.solid(s.m_ellipse(hx + 13, hy + 4.2, 1.5, 1.2)[0], '#3a4a6a')
    s.solid(s.m_ellipse(hx + 2.4, hy - 0.4, 1.4, 1.3)[0], '#ffe27a'); s.px(hx + 2.8, hy - 0.8, '#ffffff')
    tri(s, (hx - 4, hy - 3), (hx - 0.5, hy - 4.6), (hx - 6.8, hy - 8.4), FUR2)
    # antlers (glowing gold, branching)
    def branch(x, y, ang, ln, r, depth):
        x2, y2 = x + np.cos(ang) * ln, y + np.sin(ang) * ln
        m, h = s.m_capsule(x, y, x2, y2, r, r * 0.75)
        s.paint(m, h, ANT, contrast=1.05)
        if depth > 0:
            branch(x2, y2, ang - 0.55, ln * 0.62, r * 0.78, depth - 1)
            branch(x2, y2, ang + 0.42, ln * 0.7, r * 0.78, depth - 1)
            if depth == 2:
                branch(x + (x2 - x) * 0.5, y + (y2 - y) * 0.5, ang + 0.95, ln * 0.45, r * 0.7, depth - 2)
    branch(hx - 1, hy - 4, -2.2 + np.sin(ph) * 0.03, 11, 1.7, 2)
    branch(hx + 2, hy - 4.5, -1.55, 12, 1.6, 2)
    # tail
    tri(s, (14, by - 4), (14, by + 2), (6, by - 2 + np.sin(ph)), FUR)
    # spirit glow specks
    rs = np.random.RandomState(5)
    for _ in range(12):
        x, y = rs.randint(10, 70), rs.randint(8, 70)
        if s.has(x, y): s.px(x, y, '#ffffff')
    s.outline(0.34)
    return s


def build_mobs():
    out = {}
    out['bat'] = pack([bat(i) for i in range(4)])
    out['wolf'] = pack([wolf(i) for i in range(4)])
    out['boar'] = pack([boar(i) for i in range(4)])
    out['boar_king'] = pack([boar(i, king=True) for i in range(4)])
    out['archer'] = pack([human(i, 'archer') for i in range(4)])
    out['poacher'] = pack([human(i, 'poacher') for i in range(4)])
    out['captain'] = pack([human(i, 'captain') for i in range(4)])
    out['wisp'] = pack([wisp(i) for i in range(4)])
    out['treant'] = pack([treant(i) for i in range(4)])
    out['stag'] = pack([stag(i) for i in range(4)])
    return out


if __name__ == '__main__':
    from PIL import Image
    mobs = build_mobs()
    sc = 5
    ims = []
    for k, sp in mobs.items():
        for fi in (0, 2):
            im = Image.new('RGB', (sp['w'], sp['h']), (40, 70, 46)); px = im.load()
            for y, r in enumerate(sp['frames'][fi]):
                for x, ch in enumerate(r):
                    if ch != '.': px[x, y] = hex2rgb(sp['pal'][ch])
            ims.append(im.resize((sp['w'] * sc, sp['h'] * sc), Image.NEAREST))
        print(k, sp['w'], sp['h'])
    # layout in rows
    rows = [[], [], []]
    for i, im in enumerate(ims): rows[0 if i < 8 else 1 if i < 14 else 2].append(im)
    Wd = max(sum(i.width + 8 for i in r) for r in rows); Hd = sum(max(i.height for i in r) + 8 for r in rows)
    sheet = Image.new('RGB', (Wd, Hd), (40, 70, 46)); y = 0
    for r in rows:
        x = 0
        for im in r: sheet.paste(im, (x, y)); x += im.width + 8
        y += max(i.height for i in r) + 8
    sheet.save(os.path.join(SRC,'mobs_preview.png'))
