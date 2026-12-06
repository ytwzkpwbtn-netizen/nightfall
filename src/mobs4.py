"""Batch 7 forest enemies: Dire Spider, Druid, (Trapper / Hound Master use mobs3.human)."""
import numpy as np
from art3 import *

R = lambda c, n=5, **k: ramp(c, n, **k)


def spider(frame, queen=False, nf=4):
    W, H = (66, 44) if queen else (46, 32)
    s = Sprite(W, H)
    ph = frame / 4 * 2 * np.pi
    k = 1.45 if queen else 1.0
    cx, cy = W / 2, H * 0.52
    BOD = R('#7a3a90' if queen else '#5a4a6c', 5, shadow_hue=0.08, dark=0.30, light=1.7)
    LEG = R('#3a2848' if queen else '#322a40', 5, shadow_hue=0.08, dark=0.35, light=1.9)
    MARK = R('#e0334a', 4, dark=0.5, light=1.2)
    # legs: 4 per side, two segments
    for sgn in (-1, 1):
        for i in range(4):
            a = (-0.55 + i * 0.38) * (1 if sgn > 0 else 1)
            sw = np.sin(ph + i * 1.6 + (0 if sgn > 0 else np.pi)) * 2.2 * k
            hx, hy = cx + sgn * 5 * k, cy - 3 * k + i * 1.8 * k
            kx, ky = cx + sgn * (14 + i * 1.2) * k, cy - (10 - i * 2.2) * k + sw * 0.5
            fx, fy = cx + sgn * (21 + i * 1.4 - (i > 1) * 1.0) * k + sw * 0.6, cy + (3 + i * 2.2) * k + abs(sw) * 0.2
            for (x1, y1, x2, y2, r1, r2) in ((hx, hy, kx, ky, 1.5 * k, 1.1 * k), (kx, ky, fx, fy, 1.1 * k, 0.7 * k)):
                m, h = s.m_capsule(x1, y1, x2, y2, r1, r2)
                s.paint(m, h, LEG)
    # abdomen + cephalothorax
    m, h = s.m_ellipse(cx - 1.0 * k, cy + 2.5 * k, 8.5 * k, 8.0 * k)
    s.paint(m, h, BOD)
    # hourglass mark
    tri_pts = [(cx - 3.0 * k, cy - 0.5 * k), (cx + 1.0 * k, cy - 0.5 * k), (cx - 1.0 * k, cy + 3.5 * k)]
    m, h = s.m_poly(tri_pts, soft=0.5); s.paint(m, h, MARK)
    tri_pts = [(cx - 3.0 * k, cy + 8 * k), (cx + 1.0 * k, cy + 8 * k), (cx - 1.0 * k, cy + 3.5 * k)]
    m, h = s.m_poly(tri_pts, soft=0.5); s.paint(m, h, MARK)
    m, h = s.m_ellipse(cx + 1.0 * k, cy - 4.5 * k, 5.6 * k, 5.0 * k)
    s.paint(m, h, BOD)
    # eyes
    for ex, ey in ((-2.2, -6.2), (2.2, -6.2), (-3.6, -4.4), (3.6, -4.4)):
        s.solid(s.m_ellipse(cx + 1.0 * k + ex * k * 0.8, cy + ey * k, 0.9 * k, 0.9 * k)[0], '#ff4a5a')
    # fangs
    for sgn in (-1, 1):
        s.line(cx + 1.0 * k + sgn * 1.8 * k, cy - 0.2 * k, cx + 1.0 * k + sgn * 1.2 * k, cy + 2.4 * k, '#e8e0d0', 0.8)
    if queen:
        gold = R('#f0c040', 4, shadow_hue=-0.04, dark=0.5, light=1.15)
        for i in range(5):
            x = cx + 1.0 * k + (i - 2) * 2.6
            s.line(x, cy - 9.2 * k, x, cy - (13 - (i % 2) * 2.4) * k, gold[2], 1.1)
    s.outline(0.3)
    return s


def druid(frame, nf=4):
    s = Sprite(38, 52)
    ph = frame / 4 * 2 * np.pi
    cx = 19
    bob = np.sin(ph) * 1.4
    ROBE = R('#3e7a48', 5, shadow_hue=0.08, light_hue=-0.03, dark=0.30, light=1.55)
    ROBE2 = R('#27503a', 5, shadow_hue=0.1, dark=0.32, light=1.5)
    WOOD = R('#7a5230', 5, dark=0.34, light=1.45)
    GL = R('#8affb0', 5, dark=0.45, light=1.2)
    top = 12 + bob
    # robe body (flared, wavy hem)
    pts = [(cx - 5, top + 4), (cx + 5, top + 4), (cx + 11, 44 + bob), (cx + 6, 46 + np.sin(ph + 1) * 1.2 + bob),
           (cx, 44.5 + bob), (cx - 6, 46 + np.sin(ph + 2) * 1.2 + bob), (cx - 11, 44 + bob)]
    m, h = s.m_poly(pts, soft=2.0)
    s.paint(m, h, ROBE, bump=(noise(s.w, s.h, 3, 21) - 0.5) * 0.2)
    s.line(cx - 6, top + 14, cx + 6, top + 14, ROBE2[1], 1.4)
    # leaf trim
    for i in range(5):
        s.px(cx - 8 + i * 4, 43 + bob + (i % 2), ROBE2[2])
    # staff + orb
    sx = cx + 10
    s.line(sx, top + 2, sx + 0.5, 46 + bob, WOOD[2], 1.5)
    m, h = s.m_ellipse(sx, top - 1.5, 3.3, 3.3); s.paint(m, h, GL, radial=True)
    s.px(sx - 1, top - 2.5, '#ffffff')
    # arm
    m, h = s.m_capsule(cx + 4, top + 6, sx - 0.5, top + 9, 1.9, 1.6); s.paint(m, h, ROBE2)
    # hood + face
    m, h = s.m_ellipse(cx, top - 1, 7.2, 7.6); s.paint(m, h, ROBE2)
    m, h = s.m_ellipse(cx + 0.5, top, 4.6, 4.8); s.solid(m, '#16221a')
    s.solid(s.m_ellipse(cx - 1.2, top - 0.5, 0.9, 1.2)[0], '#9affc0'); s.solid(s.m_ellipse(cx + 2.2, top - 0.5, 0.9, 1.2)[0], '#9affc0')
    # antlers
    for sgn in (-1, 1):
        bx = cx + sgn * 4.5
        s.line(bx, top - 5, bx + sgn * 3, top - 11, WOOD[3], 1.2)
        s.line(bx + sgn * 1.4, top - 8, bx + sgn * 5.4, top - 9.4, WOOD[3], 1.0)
        s.line(bx + sgn * 3, top - 11, bx + sgn * 2, top - 14.5, WOOD[3], 1.0)
    s.outline(0.3)
    return s


def goblin(frame, nf=4):
    s = Sprite(34, 40)
    ph = frame / 4 * 2 * np.pi
    cx = 15
    bob = -abs(np.sin(ph)) * 1.3
    SK = R('#7fcf5a', 5, shadow_hue=0.08, light_hue=-0.03, dark=0.38, light=1.3)
    CL = R('#8a5a3a', 5, dark=0.34, light=1.45)
    GOLD = R('#f0c040', 5, shadow_hue=-0.04, dark=0.5, light=1.2)
    sw = np.sin(ph) * 3.2
    gy = 36
    hip = gy - 11
    top = hip - 11 + bob
    for far in (True, False):
        o = -sw if far else sw
        fx = cx + (-1.5 if far else 1.5) + o
        m, h = s.m_capsule(cx + (-1 if far else 1), hip, fx, gy - 2, 2.1, 1.7); s.paint(m, h, SK, ambient=-0.15 if far else 0)
        m, h = s.m_ellipse(fx + 1.2, gy - 0.6, 3.0, 1.6); s.paint(m, h, CL, ambient=-0.15 if far else 0)
    # sack on back
    m, h = s.m_ellipse(cx - 6, top + 5.5, 6.2, 7.0); s.paint(m, h, R('#b99a62', 5, dark=0.4, light=1.3))
    s.line(cx - 8.5, top - 1, cx - 3.5, top - 1, R('#6a4a2a', 4)[2], 1.4)
    for i in range(4): s.px(cx - 9 + i * 1.8, top + 3 + (i % 2) * 2.4, GOLD[3])
    # torso
    m, h = s.m_poly([(cx - 4, top + 2), (cx + 4, top + 2), (cx + 4.6, hip + 1), (cx - 4.6, hip + 1)], soft=2.0); s.paint(m, h, CL)
    # head with ears
    hy = top - 3.6
    for sgn in (-1, 1):
        m, h = s.m_poly([(cx + 0.6 + sgn * 3.4, hy - 0.6), (cx + 0.6 + sgn * 11, hy - 4.6 - sw * 0.0), (cx + 0.6 + sgn * 4.2, hy + 2.6)], soft=0.6); s.paint(m, h, SK)
    m, h = s.m_ellipse(cx + 0.6, hy, 5.2, 4.8); s.paint(m, h, SK)
    s.solid(s.m_ellipse(cx + 2.8, hy - 0.4, 1.0, 1.3)[0], '#2a1a10'); s.solid(s.m_ellipse(cx - 1.4, hy - 0.4, 1.0, 1.3)[0], '#2a1a10')
    s.px(cx + 3.0, hy - 0.9, '#ffffff'); s.px(cx - 1.2, hy - 0.9, '#ffffff')
    s.line(cx - 1.4, hy + 2.6, cx + 3.2, hy + 2.6, '#f4f0d8', 0.9)
    # arm holding coin
    m, h = s.m_capsule(cx + 3, top + 4, cx + 7.5, top + 8, 1.7, 1.5); s.paint(m, h, SK)
    s.solid(s.m_ellipse(cx + 8.5, top + 8.6, 1.9, 1.9)[0], GOLD[3])
    s.outline(0.3)
    return s


def build_extra():
    return {}
