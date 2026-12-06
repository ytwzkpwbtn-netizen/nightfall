"""Level 2 undead roster: skeleton, archer, knight, zombie, ghost, Grave Knight, Necromancer, Lich."""
import numpy as np
from art3 import *

R = lambda c, n=5, **k: ramp(c, n, **k)
BONE = R('#e4dcc0', 5, shadow_hue=0.05, light_hue=-0.02, dark=0.42, light=1.1)
BONED = R('#b8ae92', 5, shadow_hue=0.06, dark=0.4, light=1.15)
DARK = '#1a1022'


def _skull(s, cx, hy, big=1.0, glow=None, jaw=True, helm=None):
    m, h = s.m_ellipse(cx, hy, 5.4 * big, 5.0 * big); s.paint(m, h, BONE)
    if jaw:
        m, h = s.m_ellipse(cx + 0.3, hy + 4.3 * big, 3.5 * big, 2.2 * big); s.paint(m, h, BONED)
        for i in range(3): s.px(cx - 1.4 * big + i * 1.4 * big, hy + 4.4 * big, DARK)
    for ex in (-1.9, 1.9):
        s.solid(s.m_ellipse(cx + ex * big + 0.3, hy - 0.3 * big, 1.35 * big, 1.6 * big)[0], DARK)
        if glow: s.px(cx + ex * big + 0.3, hy - 0.4 * big, glow)
    s.solid(s.m_poly_hard([(cx + 0.2, hy + 1.6 * big), (cx - 0.8, hy + 3.2 * big), (cx + 1.2, hy + 3.2 * big)]), DARK)


def _legs(s, cx, hip, gy, sw, col=BONED, thick=1.5):
    for far in (True, False):
        o = -sw if far else sw
        fx = cx + (-2 if far else 2) + o
        kx = cx + (-1.2 if far else 1.2) + o * 0.5
        m, h = s.m_capsule(cx + (-1.4 if far else 1.4), hip, kx, hip + (gy - hip) * 0.5, thick, thick * 0.9); s.paint(m, h, col, ambient=-0.15 if far else 0)
        m, h = s.m_capsule(kx, hip + (gy - hip) * 0.5, fx, gy - 1.5, thick * 0.9, thick * 0.8); s.paint(m, h, col, ambient=-0.15 if far else 0)
        m, h = s.m_ellipse(fx + 1.2, gy - 0.8, 2.6, 1.4); s.paint(m, h, col, ambient=-0.15 if far else 0)


def _torso(s, cx, top, hip, w=4.8):
    m, h = s.m_ellipse(cx, (top + hip) / 2 - 1, w, (hip - top) / 2); s.paint(m, h, BONE)
    for i in range(3):
        y = top + 3 + i * 2.8
        s.line(cx - w + 1, y, cx + w - 1, y, DARK, 0.7)
    s.line(cx, top + 1, cx, hip + 1, BONED[1], 0.8)
    m, h = s.m_ellipse(cx, hip + 1.5, 4.0, 2.0); s.paint(m, h, BONED)


def skeleton(frame, kind='skel'):
    s = Sprite(40, 50)
    ph = frame / 4 * 2 * np.pi
    cx = 18
    bob = -abs(np.sin(ph)) * 1.3
    sw = np.sin(ph) * 3.4
    gy = 47; hip = gy - 14; top = hip - 12 + bob
    METAL = R('#8a94a6', 5, shadow_hue=0.08, dark=0.32, light=1.6)
    METALD = R('#4c566a', 5, shadow_hue=0.08, dark=0.3, light=1.6)
    RUST = R('#9a5a38', 4, dark=0.4, light=1.3)
    _legs(s, cx, hip, gy, sw)
    if kind == 'knight':
        # kite shield on far arm
        m, h = s.m_capsule(cx - 4, top + 3, cx - 8, top + 9, 1.5, 1.4); s.paint(m, h, BONED)
    else:
        m, h = s.m_capsule(cx - 4, top + 3, cx - 7, top + 10 + np.sin(ph) * 1.5, 1.3, 1.1); s.paint(m, h, BONED, ambient=-0.15)
    _torso(s, cx, top + bob * 0, hip)
    hy = top - 4.2
    _skull(s, cx + 0.5, hy, 1.0, glow='#ff6a4a' if kind != 'archer' else '#7dff9a')
    if kind == 'skel':
        m, h = s.m_capsule(cx + 4, top + 3, cx + 9, top + 9, 1.3, 1.1); s.paint(m, h, BONE)
        s.line(cx + 9, top + 9, cx + 15, top - 6, RUST[3], 1.6); s.line(cx + 8, top + 8, cx + 12, top + 6, RUST[1], 1.4)
        s.px(cx + 15, top - 7, RUST[3])
    elif kind == 'archer':
        # hood + bow
        m, h = s.m_ellipse(cx + 0.5, hy - 1.2, 6.2, 5.6); s.paint(m, h, R('#3a5a3a', 5, dark=0.32, light=1.4))
        _skull(s, cx + 0.6, hy + 0.4, 0.88, glow='#7dff9a')
        m, h = s.m_capsule(cx + 4, top + 3, cx + 11, top + 4, 1.2, 1.1); s.paint(m, h, BONE)
        for t in np.linspace(-1.1, 1.1, 14):
            s.px(cx + 12 + (1 - t * t) * 3.2, top + 4 + t * 8, '#8a6a3a'); s.px(cx + 12.6 + (1 - t * t) * 3.2, top + 4 + t * 8, '#6a4a2a')
        s.line(cx + 12, top - 4, cx + 12, top + 12, '#d8d0b0', 0.5)
        s.line(cx + 6, top + 4, cx + 16, top + 4, '#caa86a', 0.7)
    else:  # knight
        # helmet
        m, h = s.m_ellipse(cx + 0.5, hy - 0.4, 6.4, 6.2); s.paint(m, h, METAL)
        m = s.m_poly_hard([(cx - 4, hy + 5.5), (cx + 5, hy + 5.5), (cx + 4, hy + 1), (cx - 3, hy + 1)]); s.solid(m, METALD[1])
        s.line(cx - 3, hy + 1.8, cx + 4, hy + 1.8, DARK, 1.3)
        s.px(cx - 1.4, hy + 1.8, '#ff5a3a'); s.px(cx + 2.2, hy + 1.8, '#ff5a3a')
        s.line(cx + 0.5, hy - 6.4, cx + 0.5, hy - 0.2, METALD[0], 0.7)
        # breastplate
        m, h = s.m_poly([(cx - 4.6, top + 1), (cx + 4.6, top + 1), (cx + 4.2, hip - 2), (cx - 4.2, hip - 2)], soft=1.4); s.paint(m, h, METAL)
        s.line(cx - 4, top + 4, cx + 4, top + 4, METALD[0], 0.7)
        # shield
        sh = [(cx - 12, top + 2), (cx - 3.5, top + 2), (cx - 3.5, top + 11), (cx - 7.8, top + 18), (cx - 12, top + 11)]
        m, h = s.m_poly(sh, soft=1.4); s.paint(m, h, R('#3a4a7a', 5, dark=0.32, light=1.5))
        s.line(cx - 7.8, top + 4, cx - 7.8, top + 15, '#d8d0b0', 1.0); s.line(cx - 11, top + 8, cx - 4.8, top + 8, '#d8d0b0', 1.0)
        # sword
        m, h = s.m_capsule(cx + 4, top + 3, cx + 9, top + 9, 1.3, 1.1); s.paint(m, h, BONE)
        s.line(cx + 9, top + 9, cx + 15, top - 7, METAL[4], 1.4); s.line(cx + 8, top + 8, cx + 12, top + 6.4, '#8a6a3a', 1.2)
    s.outline(0.3)
    return s


def zombie(frame, kind='zombie'):
    s = Sprite(42, 50)
    ph = frame / 4 * 2 * np.pi
    cx = 19
    bob = -abs(np.sin(ph)) * 1.0
    sw = np.sin(ph) * 2.4
    SK = R('#7f9a6e' if kind == 'zombie' else '#b8b4a0', 5, shadow_hue=0.07, light_hue=-0.03, dark=0.36, light=1.3)
    CL = R('#5a4a7a' if kind == 'zombie' else '#6a4a2a', 5, dark=0.34, light=1.4)
    PT = R('#4a4034', 5, dark=0.34, light=1.4)
    gy = 47; hip = gy - 14; top = hip - 12 + bob
    for far in (True, False):
        o = -sw if far else sw
        fx = cx + (-2 if far else 2) + o
        m, h = s.m_capsule(cx + (-1.6 if far else 1.6), hip, fx, gy - 2, 2.5, 2.1); s.paint(m, h, PT, ambient=-0.15 if far else 0)
        m, h = s.m_ellipse(fx + 1.4, gy - 0.8, 3.2, 1.6); s.paint(m, h, SK, ambient=-0.2 if far else 0)
    # far arm outstretched
    m, h = s.m_capsule(cx - 3, top + 4, cx + 7, top + 5.5 + np.sin(ph) * 0.8, 2.0, 1.6); s.paint(m, h, SK, ambient=-0.2)
    m, h = s.m_poly([(cx - 5, top + 1), (cx + 5, top + 1), (cx + 5.6, hip + 1.5), (cx - 5.6, hip + 1.5)], soft=2.0); s.paint(m, h, CL)
    s.line(cx - 4, top + 8, cx + 3, top + 12, CL[0], 0.9)
    s.solid(s.m_ellipse(cx + 2, top + 12, 1.2, 1.0)[0], '#a8323a')
    # near arm outstretched
    m, h = s.m_capsule(cx + 3.5, top + 4, cx + 13, top + 5 - np.sin(ph) * 0.8, 2.1, 1.7); s.paint(m, h, SK)
    s.solid(s.m_ellipse(cx + 14, top + 5, 1.8, 1.7)[0], SK[3])
    hy = top - 3.8
    m, h = s.m_ellipse(cx + 1.4, hy, 5.2, 5.0); s.paint(m, h, SK)
    s.solid(s.m_ellipse(cx + 3.4, hy - 0.4, 1.1, 1.4)[0], '#f4e66a'); s.solid(s.m_ellipse(cx - 0.2, hy - 0.4, 1.1, 1.4)[0], DARK)
    s.px(cx + 3.4, hy - 0.4, '#ffffff')
    s.line(cx - 0.6, hy + 2.9, cx + 3.6, hy + 3.1, DARK, 1.0)
    s.px(cx + 0.4, hy + 3.1, '#e8e0c8'); s.px(cx + 2.2, hy + 3.1, '#e8e0c8')
    s.line(cx - 3.2, hy - 4, cx + 1, hy - 4.8, R('#3a2a22', 3)[1], 1.2)
    if kind == 'digger':
        HAT = R('#3a3026', 5, dark=0.3, light=1.5)
        m, h = s.m_ellipse(cx + 1.4, hy - 4.6, 8.6, 2.0); s.paint(m, h, HAT)
        m, h = s.m_ellipse(cx + 1.4, hy - 6.6, 4.2, 3.0); s.paint(m, h, HAT)
        # shovel held up in the near hand
        s.line(cx + 14, top + 5, cx + 17, top - 11, '#8a6a3a', 1.3)
        m, h = s.m_poly([(cx + 14, top - 10), (cx + 20, top - 10), (cx + 20, top - 3), (cx + 17, top)], soft=1.0); s.paint(m, h, R('#8a94a6', 5, shadow_hue=0.08, dark=0.32, light=1.6))
        s.px(cx + 12, top + 18, '#3a2a1a')
    s.outline(0.3)
    return s


def ghost(frame):
    s = Sprite(40, 48)
    ph = frame / 4 * 2 * np.pi
    cx = 20
    bob = np.sin(ph) * 1.6
    G = R('#cfe6ff', 5, shadow_hue=0.1, light_hue=-0.04, dark=0.55, light=1.1)
    top = 8 + bob
    pts = [(cx - 9, top + 6), (cx - 6, top), (cx, top - 2), (cx + 6, top), (cx + 9, top + 6)]
    hem = []
    for i in range(7):
        x = cx + 11 - i * 22 / 6
        hem.append((x, 42 + bob + (np.sin(ph * 1.0 + i * 1.3) * 2.0) + (3.5 if i % 2 else 0)))
    m, h = s.m_poly(pts + [(cx + 11, 22 + bob)] + hem + [(cx - 11, 22 + bob)], soft=3.2); s.paint(m, h, G, bump=(noise(s.w, s.h, 3, 5) - 0.5) * 0.15)
    for sgn in (-1, 1):
        m, h = s.m_capsule(cx + sgn * 8, top + 14, cx + sgn * (12 + np.sin(ph) * 1.2), top + 20, 2.2, 1.6); s.paint(m, h, G, ambient=-0.1)
    for ex in (-3.4, 3.4):
        s.solid(s.m_ellipse(cx + ex, top + 9, 1.9, 2.5)[0], '#1a2a4a')
        s.px(cx + ex, top + 8.4, '#9ad8ff')
    s.solid(s.m_ellipse(cx, top + 15, 1.7, 2.3)[0], '#1a2a4a')
    s.outline(0.4)
    return s


def grave_knight(frame):
    s = Sprite(64, 70)
    ph = frame / 4 * 2 * np.pi
    cx = 30
    bob = -abs(np.sin(ph)) * 1.4
    sw = np.sin(ph) * 3.6
    gy = 66; hip = gy - 20; top = hip - 17 + bob
    ARM = R('#4a4e66', 5, shadow_hue=0.1, dark=0.28, light=1.9)
    ARM2 = R('#2a2c3e', 5, shadow_hue=0.1, dark=0.35, light=1.8)
    GOLD = R('#c9a24a', 4, dark=0.45, light=1.3)
    CAPE = R('#5a1a2a', 5, dark=0.3, light=1.5)
    # cape
    m, h = s.m_poly([(cx - 7, top + 2), (cx + 7, top + 2), (cx + 12 + sw * 0.4, gy - 6), (cx - 12 - sw * 0.4, gy - 4)], soft=2.0); s.paint(m, h, CAPE)
    for far in (True, False):
        o = -sw if far else sw
        fx = cx + (-3.5 if far else 3.5) + o
        m, h = s.m_capsule(cx + (-2.4 if far else 2.4), hip, fx, gy - 3, 3.4, 2.8); s.paint(m, h, ARM2 if far else ARM)
        m, h = s.m_ellipse(fx + 1.4, gy - 1.4, 4.4, 2.2); s.paint(m, h, ARM2)
    m, h = s.m_poly([(cx - 8, top + 1), (cx + 8, top + 1), (cx + 7, hip + 2), (cx - 7, hip + 2)], soft=2.0); s.paint(m, h, ARM)
    s.line(cx - 7, hip - 2, cx + 7, hip - 2, GOLD[2], 1.4)
    s.line(cx, top + 2, cx, hip - 3, ARM2[1], 1.0)
    for sgn in (-1, 1):
        m, h = s.m_ellipse(cx + sgn * 9, top + 3, 5.2, 4.0); s.paint(m, h, ARM)
        for i in (-1.4, 0, 1.4): s.px(cx + sgn * 9 + i, top + 0.4, GOLD[3])
    # tower shield (left)
    sh = [(cx - 22, top - 1), (cx - 9, top - 1), (cx - 9, top + 18), (cx - 15.5, top + 27), (cx - 22, top + 18)]
    m, h = s.m_poly(sh, soft=1.8); s.paint(m, h, R('#3a3e58', 5, dark=0.3, light=1.7))
    s.line(cx - 15.5, top + 2, cx - 15.5, top + 22, GOLD[3], 1.4); s.line(cx - 21, top + 9, cx - 10, top + 9, GOLD[3], 1.4)
    # greatsword (right)
    m, h = s.m_capsule(cx + 9, top + 5, cx + 14, top + 11, 2.0, 1.8); s.paint(m, h, ARM)
    s.line(cx + 14, top + 11, cx + 24, top - 16, '#c8d0e0', 2.4); s.line(cx + 14.6, top + 10.4, cx + 24.6, top - 16.6, '#8a96b0', 0.8)
    s.line(cx + 10.5, top + 8.8, cx + 17, top + 6.4, GOLD[3], 1.8)
    # helm with horns
    hy = top - 8
    m, h = s.m_ellipse(cx, hy, 8.2, 8.0); s.paint(m, h, ARM)
    m = s.m_poly_hard([(cx - 6, hy + 8), (cx + 6, hy + 8), (cx + 5.5, hy + 1.4), (cx - 5.5, hy + 1.4)]); s.solid(m, ARM2[1])
    s.line(cx - 5, hy + 2.6, cx + 5, hy + 2.6, DARK, 1.8)
    s.px(cx - 2.6, hy + 2.6, '#ff3a2a'); s.px(cx + 2.6, hy + 2.6, '#ff3a2a'); s.px(cx - 3.4, hy + 2.6, '#ff6a3a'); s.px(cx + 3.4, hy + 2.6, '#ff6a3a')
    for sgn in (-1, 1):
        s.line(cx + sgn * 7, hy - 3, cx + sgn * 12, hy - 11, BONE[3], 2.0)
    s.line(cx, hy - 8.4, cx, hy - 1, ARM2[0], 0.9)
    s.outline(0.3)
    return s


def necromancer(frame):
    s = Sprite(64, 76)
    ph = frame / 4 * 2 * np.pi
    cx = 30
    bob = np.sin(ph) * 1.8
    ROBE = R('#4a2a6e', 5, shadow_hue=0.08, light_hue=-0.03, dark=0.26, light=1.7)
    ROBE2 = R('#241238', 5, shadow_hue=0.08, dark=0.35, light=1.6)
    TRIM = R('#5aff9a', 4, dark=0.5, light=1.2)
    WOOD = R('#5a3a28', 5, dark=0.34, light=1.45)
    top = 18 + bob
    hem = [(cx + 17 - i * 34 / 8, 68 + bob + np.sin(ph + i * 1.2) * 2.2 + (3 if i % 2 else 0)) for i in range(9)]
    m, h = s.m_poly([(cx - 7, top + 4), (cx + 7, top + 4), (cx + 17, 64 + bob)] + hem + [(cx - 17, 64 + bob)], soft=2.6); s.paint(m, h, ROBE, bump=(noise(s.w, s.h, 3, 21) - 0.5) * 0.2)
    for i in range(5): s.px(cx - 14 + i * 7, 66 + bob + (i % 2), TRIM[2])
    s.line(cx - 7, top + 6, cx - 11, 62 + bob, ROBE2[1], 1.2); s.line(cx + 7, top + 6, cx + 11, 62 + bob, ROBE2[1], 1.2)
    s.line(cx - 6, top + 18, cx + 6, top + 18, TRIM[1], 1.2)
    # staff with skull
    sx = cx + 17
    s.line(sx, top - 6, sx - 0.5, 70 + bob, WOOD[2], 1.8)
    m, h = s.m_ellipse(sx, top - 9, 4.4, 4.2); s.paint(m, h, BONE)
    s.solid(s.m_ellipse(sx - 1.6, top - 9.4, 1.1, 1.3)[0], DARK); s.solid(s.m_ellipse(sx + 1.6, top - 9.4, 1.1, 1.3)[0], DARK)
    for i in range(6):
        a = i / 6 * 2 * np.pi + ph
        s.px(sx + np.cos(a) * 6.8, top - 9 + np.sin(a) * 6.8, '#7dffb0')
    s.px(sx, top - 14.5, '#b0ffd0')
    m, h = s.m_capsule(cx + 5, top + 7, sx - 1, top + 10, 2.2, 1.7); s.paint(m, h, ROBE2)
    s.solid(s.m_ellipse(sx, top + 10.4, 1.6, 1.5)[0], BONE[3])
    # other hand with green flame
    m, h = s.m_capsule(cx - 5, top + 7, cx - 14, top + 12 + np.sin(ph) * 1.2, 2.2, 1.7); s.paint(m, h, ROBE2)
    fl = top + 7 + np.sin(ph) * 1.2
    s.solid(s.m_ellipse(cx - 15, fl, 3.2, 3.8)[0], '#2ed87a'); s.solid(s.m_ellipse(cx - 15, fl + 0.6, 1.9, 2.4)[0], '#9affc4'); s.px(cx - 15, fl - 4.2, '#2ed87a')
    # shoulder bones
    for sgn in (-1, 1):
        m, h = s.m_ellipse(cx + sgn * 8, top + 4.4, 4.2, 3.0); s.paint(m, h, BONE)
    # hood and face
    hy = top - 2
    m, h = s.m_ellipse(cx, hy, 9.2, 9.6); s.paint(m, h, ROBE2)
    s.solid(s.m_ellipse(cx + 0.4, hy + 0.6, 5.8, 6.2)[0], '#0d0716')
    for ex in (-2.3, 2.7):
        s.solid(s.m_ellipse(cx + ex, hy + 0.4, 1.2, 1.5)[0], '#5aff9a'); s.px(cx + ex, hy, '#e0ffe8')
    s.line(cx - 3, hy - 7.8, cx + 3.4, hy - 8.6, TRIM[1], 1.0)
    s.outline(0.3)
    return s


def lich(frame):
    s = Sprite(84, 100)
    ph = frame / 4 * 2 * np.pi
    cx = 42
    bob = np.sin(ph) * 2.2
    ROBE = R('#2a3a7a', 5, shadow_hue=0.08, light_hue=-0.04, dark=0.25, light=1.8)
    ROBE2 = R('#141a40', 5, shadow_hue=0.08, dark=0.35, light=1.7)
    ICE = R('#8ae8ff', 5, dark=0.45, light=1.15)
    GOLD = R('#d8b24a', 5, shadow_hue=-0.04, dark=0.42, light=1.3)
    top = 26 + bob
    hem = [(cx + 26 - i * 52 / 10, 92 + bob + np.sin(ph + i * 1.1) * 2.6 + (4 if i % 2 else 0)) for i in range(11)]
    m, h = s.m_poly([(cx - 9, top + 4), (cx + 9, top + 4), (cx + 25, 86 + bob)] + hem + [(cx - 25, 86 + bob)], soft=3.0); s.paint(m, h, ROBE, bump=(noise(s.w, s.h, 3, 25) - 0.5) * 0.2)
    for i in range(7):
        s.line(cx - 22 + i * 7.3, 88 + bob, cx - 22 + i * 7.3 + np.sin(ph + i) * 1.4, 94 + bob + (i % 2) * 2, ROBE2[1], 1.2)
    # inner void with ribs
    m, h = s.m_ellipse(cx, top + 17, 8.4, 12); s.solid(m, '#0a0d22')
    for i in range(4):
        y = top + 9 + i * 4.4
        s.line(cx - 6.4 + abs(i - 1.5) * 0.6, y, cx + 6.4 - abs(i - 1.5) * 0.6, y, BONE[3], 1.0)
    s.line(cx, top + 6, cx, top + 26, BONED[2], 1.0)
    s.solid(s.m_ellipse(cx, top + 19, 2.4, 2.4)[0], '#8ae8ff'); s.solid(s.m_ellipse(cx, top + 19, 1.2, 1.2)[0], '#ffffff')
    # raised arms with ice orbs
    for sgn, ph2 in ((-1, 0), (1, 1.6)):
        ex = cx + sgn * 25; ey = top - 4 + np.sin(ph + ph2) * 2
        m, h = s.m_capsule(cx + sgn * 8, top + 7, ex, ey + 8, 3.0, 2.3); s.paint(m, h, ROBE2)
        m, h = s.m_capsule(ex, ey + 8, ex + sgn * 2, ey, 2.0, 1.7); s.paint(m, h, BONE)
        s.solid(s.m_ellipse(ex + sgn * 2, ey - 4, 5.2, 5.2)[0], ICE[1]); s.solid(s.m_ellipse(ex + sgn * 2, ey - 4.4, 3.6, 3.6)[0], ICE[3]); s.solid(s.m_ellipse(ex + sgn * 1.4, ey - 5.4, 1.5, 1.5)[0], '#ffffff')
        for i in range(5):
            a = i / 5 * 2 * np.pi + ph * sgn
            s.px(ex + sgn * 2 + np.cos(a) * 7.8, ey - 4 + np.sin(a) * 7.8, ICE[4])
    for sgn in (-1, 1):
        m, h = s.m_ellipse(cx + sgn * 11, top + 5, 6.2, 4.2); s.paint(m, h, BONE)
        for i in range(3): s.line(cx + sgn * (11 + i * 2.2 - 2), top + 1.6, cx + sgn * (11 + i * 2.2 - 2), top - 3 - (i == 1), BONE[3], 1.2)
    # skull + crown
    hy = top - 8
    m, h = s.m_ellipse(cx, hy, 8.8, 8.6); s.paint(m, h, BONE)
    m, h = s.m_ellipse(cx + 0.4, hy + 7.4, 5.4, 3.2); s.paint(m, h, BONED)
    for i in range(5): s.line(cx - 3.4 + i * 1.7, hy + 6.2, cx - 3.4 + i * 1.7, hy + 8.8, DARK, 0.7)
    for ex in (-3.4, 3.4):
        s.solid(s.m_ellipse(cx + ex, hy - 0.2, 2.3, 2.7)[0], DARK)
        s.solid(s.m_ellipse(cx + ex, hy - 0.2, 1.2, 1.5)[0], '#6ae0ff'); s.px(cx + ex - 0.4, hy - 0.8, '#ffffff')
    s.solid(s.m_poly_hard([(cx, hy + 2.4), (cx - 1.4, hy + 5), (cx + 1.4, hy + 5)]), DARK)
    pts = [(cx - 9, hy - 5), (cx - 9, hy - 14), (cx - 5, hy - 9), (cx - 2.5, hy - 17), (cx, hy - 10), (cx + 2.5, hy - 17), (cx + 5, hy - 9), (cx + 9, hy - 14), (cx + 9, hy - 5)]
    m, h = s.m_poly(pts, soft=1.0); s.paint(m, h, GOLD)
    for x, c in ((cx - 5, '#ff4a6a'), (cx, '#6ae0ff'), (cx + 5, '#ff4a6a')): s.px(x, hy - 7, c)
    s.outline(0.3)
    return s


def build():
    out = {}
    return out
