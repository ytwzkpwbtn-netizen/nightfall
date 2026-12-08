"""Elites: magically enhanced hunters that appear in any level. Nightstalker, Blood Witch, Iron Revenant."""
import numpy as np
import art3
from art3 import *

R = lambda c, n=5, **k: ramp(c, n, **k)
VOID = '#0a0610'


def nightstalker(frame):
    s = Sprite(60, 64)
    ph = frame / 4 * 2 * np.pi
    cx = 28
    bob = -abs(np.sin(ph)) * 1.2
    sw = np.sin(ph) * 3.0
    gy = 60
    CLOAK = R('#2c1a3e', 5, shadow_hue=0.06, dark=0.3, light=1.9)
    CLOAK2 = R('#160c22', 5, shadow_hue=0.06, dark=0.4, light=1.9)
    LEATH = R('#3a2a30', 5, dark=0.35, light=1.6)
    BLADE = R('#c8c0d8', 4, dark=0.45, light=1.2)
    RED = '#ff2a4a'
    top = 22 + bob
    # tattered cloak trailing behind (left)
    tail = [(cx - 6, top), (cx + 4, top + 2), (cx + 2, gy - 10)]
    for i in range(6):
        tail.append((cx - 2 - i * 3.6, gy - 6 - (i % 2) * 4 + np.sin(ph + i) * 1.6))
    tail.append((cx - 22 + sw * 0.5, top + 14))
    m, h = s.m_poly(tail, soft=1.8); s.paint(m, h, CLOAK2)
    # legs, crouched stance
    for far in (True, False):
        o = -sw if far else sw
        hx = cx + (-2 if far else 2)
        kx = hx + 5 + o * 0.4
        fx = hx + 1 + o
        m, h = s.m_capsule(hx, top + 18, kx, top + 26, 2.4, 2.0); s.paint(m, h, LEATH, ambient=-0.2 if far else 0)
        m, h = s.m_capsule(kx, top + 26, fx, gy - 2, 2.0, 1.7); s.paint(m, h, LEATH, ambient=-0.2 if far else 0)
        m, h = s.m_ellipse(fx + 1.6, gy - 1, 3.0, 1.4); s.paint(m, h, CLOAK2)
    # far arm with reverse-grip dagger
    m, h = s.m_capsule(cx - 1, top + 6, cx - 7, top + 15 + np.sin(ph) * 1.2, 2.0, 1.6); s.paint(m, h, CLOAK2)
    s.line(cx - 7, top + 15, cx - 14, top + 20, BLADE[2], 1.5); s.line(cx - 9, top + 16, cx - 14, top + 20, RED, 0.6)
    # body, leaning forward
    m, h = s.m_poly([(cx - 5, top + 2), (cx + 6, top + 1), (cx + 7, top + 19), (cx - 6, top + 20)], soft=2.0); s.paint(m, h, CLOAK)
    s.line(cx - 5, top + 15, cx + 6, top + 15, '#5a1a2a', 1.2)
    s.line(cx - 4, top + 6, cx + 5, top + 13, LEATH[1], 0.9)
    # near arm thrust forward with dagger
    ay = top + 9 + np.sin(ph + 1) * 1.2
    m, h = s.m_capsule(cx + 3, top + 6, cx + 13, ay, 2.2, 1.7); s.paint(m, h, CLOAK)
    s.solid(s.m_ellipse(cx + 13.5, ay, 1.6, 1.5)[0], LEATH[2])
    s.line(cx + 14, ay, cx + 24, ay - 5, BLADE[3], 1.8); s.line(cx + 15, ay - 0.6, cx + 24, ay - 5, BLADE[1], 0.7)
    s.line(cx + 17, ay - 2.2, cx + 23, ay - 5.2, RED, 0.6)
    # hood with glowing eyes, pointed tip
    hy = top - 4
    m, h = s.m_poly([(cx - 8, hy + 6), (cx - 6, hy - 4), (cx - 2, hy - 9), (cx - 9, hy - 13), (cx + 4, hy - 8), (cx + 8, hy - 1), (cx + 8, hy + 7)], soft=1.6); s.paint(m, h, CLOAK)
    s.solid(s.m_ellipse(cx + 2.4, hy + 1.4, 4.6, 4.4)[0], VOID)
    for ex in (0.6, 4.2):
        s.px(cx + ex, hy + 0.8, RED); s.px(cx + ex + 0.8, hy + 0.8, '#ffb0bc')
    s.line(cx + 0.4, hy + 4.4, cx + 5, hy + 4.4, '#3a0a16', 0.8)
    s.outline(0.3)
    return s


def blood_witch(frame):
    s = Sprite(64, 76)
    ph = frame / 4 * 2 * np.pi
    cx = 30
    bob = np.sin(ph) * 2.0
    ROBE = R('#6a1426', 5, shadow_hue=0.06, light_hue=-0.02, dark=0.28, light=1.7)
    ROBE2 = R('#2a0812', 5, shadow_hue=0.06, dark=0.35, light=1.8)
    HAIR = R('#1e1222', 5, dark=0.4, light=2.2)
    SKIN = R('#d8c8c8', 4, dark=0.55, light=1.08)
    GOLD = R('#c9a24a', 4, dark=0.45, light=1.3)
    BLOOD = '#ff2a3a'
    top = 22 + bob
    # long hair behind
    m, h = s.m_poly([(cx - 8, top - 8), (cx + 8, top - 8), (cx + 10, top + 16), (cx + 4, top + 22), (cx - 4, top + 24), (cx - 11, top + 16)], soft=2.0); s.paint(m, h, HAIR)
    # robe, tattered hem floating
    hem = [(cx + 15 - i * 30 / 8, 66 + bob + np.sin(ph + i * 1.3) * 2.0 + (4 if i % 2 else 0)) for i in range(9)]
    m, h = s.m_poly([(cx - 6, top + 6), (cx + 6, top + 6), (cx + 15, 60 + bob)] + hem + [(cx - 15, 60 + bob)], soft=2.4); s.paint(m, h, ROBE, bump=(noise(s.w, s.h, 3, 31) - 0.5) * 0.2)
    s.line(cx, top + 9, cx, 62 + bob, ROBE2[1], 1.2)
    s.line(cx - 6, top + 15, cx + 6, top + 15, GOLD[2], 1.2)
    s.px(cx, top + 15, BLOOD)
    # arms raised, blood pooling in hands
    for sgn, ph2 in ((-1, 0.0), (1, 1.7)):
        hx = cx + sgn * 16; hy2 = top + 2 + np.sin(ph + ph2) * 2
        m, h = s.m_capsule(cx + sgn * 5, top + 8, hx, hy2 + 3, 2.4, 1.8); s.paint(m, h, ROBE2)
        s.solid(s.m_ellipse(hx, hy2 + 3, 1.6, 1.6)[0], SKIN[2])
        s.solid(s.m_ellipse(hx, hy2 - 1.5, 3.2, 3.2)[0], '#a0101e'); s.solid(s.m_ellipse(hx - 0.5, hy2 - 2.2, 1.6, 1.6)[0], BLOOD); s.px(hx - 1, hy2 - 3, '#ffc0c8')
    # orbiting blood drops
    for i in range(4):
        a = i / 4 * 2 * np.pi + ph * 0.5
        s.px(cx + np.cos(a) * 20, top + 20 + np.sin(a) * 7, BLOOD)
    # face
    hy = top - 2
    m, h = s.m_ellipse(cx + 0.6, hy, 4.6, 5.4); s.paint(m, h, SKIN)
    for ex in (-1.4, 2.4):
        s.px(cx + ex, hy - 0.2, BLOOD); s.px(cx + ex, hy + 0.8, '#6a0010')
    s.line(cx - 0.4, hy + 3.4, cx + 1.8, hy + 3.4, '#7a1020', 0.7)
    # hair fringe and crown of thorns
    m, h = s.m_poly([(cx - 6, hy - 2), (cx - 4, hy - 7), (cx + 2, hy - 8), (cx + 7, hy - 5), (cx + 6, hy - 1), (cx + 3, hy - 4), (cx - 2, hy - 4)], soft=1.2); s.paint(m, h, HAIR)
    for i in range(5):
        x = cx - 5 + i * 2.6
        s.line(x, hy - 7, x + 0.4, hy - 11 - (i % 2) * 1.5, '#3a0a14', 0.9)
    s.px(cx, hy - 12, BLOOD)
    s.outline(0.3)
    return s


def iron_revenant(frame):
    s = Sprite(76, 78)
    ph = frame / 4 * 2 * np.pi
    cx = 34
    bob = -abs(np.sin(ph)) * 1.5
    sw = np.sin(ph) * 3.6
    gy = 74; hip = gy - 22; top = hip - 18 + bob
    IRON = R('#3e4250', 5, shadow_hue=0.08, dark=0.3, light=2.0)
    IRON2 = R('#20222c', 5, shadow_hue=0.08, dark=0.38, light=1.9)
    CAPE = R('#4a0e1a', 5, dark=0.3, light=1.6)
    RUNE = '#c46aff'; RUNE2 = '#f0d0ff'
    EMBER = '#ff7a2a'
    # cape
    m, h = s.m_poly([(cx - 9, top + 2), (cx + 7, top + 2), (cx + 8 + sw * 0.4, gy - 4), (cx - 4, gy - 1), (cx - 16 - sw * 0.4, gy - 6)], soft=2.0); s.paint(m, h, CAPE)
    for i in range(4):
        s.line(cx - 14 + i * 6, gy - 5, cx - 13 + i * 6, gy - 1 - (i % 2) * 2, CAPE[0], 1.0)
    # legs
    for far in (True, False):
        o = -sw if far else sw
        fx = cx + (-4 if far else 4) + o
        m, h = s.m_capsule(cx + (-3 if far else 3), hip, fx, gy - 3, 4.0, 3.2); s.paint(m, h, IRON2 if far else IRON)
        m, h = s.m_ellipse(fx + 1.6, gy - 1.5, 5.0, 2.4); s.paint(m, h, IRON2)
        s.px(fx, hip + 8, EMBER)
    # torso plate with molten crack
    m, h = s.m_poly([(cx - 10, top + 1), (cx + 10, top + 1), (cx + 8, hip + 3), (cx - 8, hip + 3)], soft=2.0); s.paint(m, h, IRON)
    s.line(cx - 2, top + 4, cx + 1, top + 9, EMBER, 1.0); s.line(cx + 1, top + 9, cx - 1, top + 14, EMBER, 1.0); s.line(cx - 1, top + 14, cx + 2, hip - 2, '#ffb060', 0.8)
    s.line(cx - 8, hip - 1, cx + 8, hip - 1, IRON2[1], 2.0)
    for i in (-5, 0, 5): s.px(cx + i, hip - 1, RUNE)
    # pauldrons
    for sgn in (-1, 1):
        m, h = s.m_ellipse(cx + sgn * 11, top + 3, 6.4, 4.8); s.paint(m, h, IRON)
        s.line(cx + sgn * 7, top - 0.5, cx + sgn * 15, top + 0.5, IRON2[0], 1.0)
        s.line(cx + sgn * 14, top - 1, cx + sgn * 18, top - 5, IRON[3], 1.6)
    # greatsword held across, runed blade
    m, h = s.m_capsule(cx + 10, top + 6, cx + 15, top + 14, 2.6, 2.2); s.paint(m, h, IRON)
    s.line(cx + 4, top + 15, cx + 34, top - 18, '#a8aec0', 3.4)
    s.line(cx + 5, top + 14, cx + 34.5, top - 18.5, '#5a6072', 1.0)
    for i in range(5):
        t = 0.25 + i * 0.15
        s.px(cx + 4 + 30 * t, top + 15 - 33 * t, RUNE if (i + frame) % 2 else RUNE2)
    s.line(cx + 9, top + 18, cx + 17, top + 9, '#6a5a3a', 2.0)
    s.line(cx + 12, top + 16.5, cx + 13.5, top + 15, IRON[3], 1.2)
    # helm: great helm with glowing violet visor
    hy = top - 8
    m, h = s.m_poly([(cx - 7, hy + 8), (cx - 7.5, hy - 4), (cx - 4, hy - 8), (cx + 4, hy - 8), (cx + 7.5, hy - 4), (cx + 7, hy + 8)], soft=1.6); s.paint(m, h, IRON)
    s.line(cx - 5.5, hy, cx + 5.5, hy, VOID, 2.0)
    for x in (-3.4, -2.2, 2.2, 3.4): s.px(cx + x, hy, RUNE2 if abs(x) < 3 else RUNE)
    s.line(cx, hy + 2, cx, hy + 7, IRON2[1], 1.0)
    for sgn in (-1, 1): s.line(cx + sgn * 6, hy - 5, cx + sgn * 10, hy - 13, '#2a2a34', 1.8)
    s.outline(0.3)
    return s


def plague_doctor(frame):
    s = Sprite(60, 70)
    ph = frame / 4 * 2 * np.pi
    cx = 28
    bob = -abs(np.sin(ph)) * 1.2
    sw = np.sin(ph) * 2.8
    gy = 66
    COAT = R('#2e3a2a', 5, shadow_hue=0.06, dark=0.3, light=1.8)
    COAT2 = R('#161e16', 5, dark=0.4, light=1.8)
    LEATH = R('#4a3a2a', 5, dark=0.35, light=1.6)
    MASK = R('#cfc8b0', 4, dark=0.5, light=1.15)
    GLOW = '#9aff3a'
    top = 26 + bob
    # long coat with tattered hem
    hem = [(cx + 13 - i * 26 / 7, gy - 3 + np.sin(ph + i * 1.3) * 1.2 + (3 if i % 2 else 0)) for i in range(8)]
    m, h = s.m_poly([(cx - 7, top + 2), (cx + 7, top + 2), (cx + 13, gy - 12)] + hem + [(cx - 13, gy - 12)], soft=2.2); s.paint(m, h, COAT, bump=(noise(s.w, s.h, 3, 41) - 0.5) * 0.2)
    s.line(cx, top + 4, cx, gy - 8, COAT2[1], 1.2)
    for i in range(4): s.px(cx + (-2 if i % 2 else 2), top + 8 + i * 6, LEATH[3])
    # legs peeking
    for far in (True, False):
        o = -sw if far else sw
        fx = cx + (-3 if far else 3) + o
        m, h = s.m_capsule(fx, gy - 8, fx, gy - 1, 2.0, 1.8); s.paint(m, h, COAT2 if far else LEATH)
    # belt of vials
    s.line(cx - 7, top + 15, cx + 7, top + 15, LEATH[2], 1.6)
    for i in range(3):
        s.solid(s.m_ellipse(cx - 4 + i * 4, top + 17.5, 1.3, 1.8)[0], GLOW if (i + frame) % 2 else '#5aa020')
    # far arm
    m, h = s.m_capsule(cx - 5, top + 5, cx - 10, top + 13 + np.sin(ph) * 1.2, 2.0, 1.6); s.paint(m, h, COAT2)
    # near arm holding a glowing vial up
    ay = top + 3 + np.sin(ph + 1) * 1.3
    m, h = s.m_capsule(cx + 5, top + 5, cx + 14, ay, 2.2, 1.7); s.paint(m, h, COAT)
    s.solid(s.m_ellipse(cx + 14.5, ay - 0.5, 1.7, 1.7)[0], LEATH[3])
    s.solid(s.m_ellipse(cx + 15.5, ay - 4.2, 2.6, 3.4)[0], '#2a6a10'); s.solid(s.m_ellipse(cx + 15.5, ay - 3.6, 1.7, 2.4)[0], GLOW)
    s.px(cx + 15.5, ay - 8, '#d0ff90'); s.px(cx + 17.5, ay - 6.5, GLOW)
    # head: wide hat, beaked mask, glowing lenses
    hy = top - 5
    m, h = s.m_ellipse(cx + 0.5, hy + 1, 5.4, 5.8); s.paint(m, h, COAT2)
    m, h = s.m_poly([(cx + 3, hy - 1), (cx + 5, hy + 1), (cx + 15, hy + 7), (cx + 4, hy + 5)], soft=0.8); s.paint(m, h, MASK)
    s.line(cx + 4, hy + 3, cx + 13, hy + 6.4, MASK[1], 0.8)
    for ex in (1.2, 4.2):
        s.solid(s.m_ellipse(cx + ex, hy - 0.4, 1.7, 1.7)[0], '#0a1008'); s.px(cx + ex, hy - 0.6, GLOW); s.px(cx + ex + 0.4, hy - 0.8, '#e8ffc0')
    m, h = s.m_ellipse(cx + 0.5, hy - 4.6, 11, 1.8); s.paint(m, h, COAT2)
    m, h = s.m_poly([(cx - 5, hy - 4.5), (cx + 6, hy - 4.5), (cx + 4, hy - 11), (cx - 3, hy - 11)], soft=0.8); s.paint(m, h, COAT2)
    s.line(cx - 5, hy - 5.8, cx + 6, hy - 5.8, LEATH[2], 1.0)
    s.outline(0.3)
    return s


def shade(frame):
    s = Sprite(56, 72)
    ph = frame / 4 * 2 * np.pi
    cx = 26
    bob = np.sin(ph) * 1.8
    BODY = R('#1c1230', 5, shadow_hue=0.08, dark=0.35, light=2.6)
    BODY2 = R('#0c0818', 5, dark=0.5, light=2.4)
    MIST = R('#5a3a8a', 4, dark=0.5, light=1.5)
    top = 14 + bob
    # wispy tapering body ending in ragged tendrils
    tails = []
    for i in range(7):
        tails.append((cx + 12 - i * 24 / 6, 64 + bob + np.sin(ph * 1.2 + i * 1.5) * 3.2 + (7 if i % 2 else 0)))
    m, h = s.m_poly([(cx - 5, top + 2), (cx + 5, top + 2), (cx + 12, 44 + bob)] + tails + [(cx - 12, 44 + bob)], soft=3.0); s.paint(m, h, BODY, bump=(noise(s.w, s.h, 3, 53) - 0.5) * 0.35)
    for i in range(5):
        x = cx - 8 + i * 4
        s.line(x, 46 + bob, x + np.sin(ph + i) * 2, 62 + bob + (i % 2) * 4, BODY2[1], 1.1)
    # long clawed arms
    for sgn, ph2 in ((-1, 0.0), (1, 1.4)):
        ex = cx + sgn * 18; ey = top + 24 + np.sin(ph + ph2) * 3
        m, h = s.m_capsule(cx + sgn * 5, top + 9, ex, ey, 2.4, 1.2); s.paint(m, h, BODY)
        for k in (-1, 0, 1): s.line(ex, ey, ex + sgn * 4 + k * 0.5, ey + 5 + k * 2, MIST[3], 0.8)
    # hollow head, hood point, glowing eyes
    hy = top + 2
    m, h = s.m_poly([(cx - 7, hy + 9), (cx - 6, hy - 3), (cx, hy - 11), (cx + 6, hy - 3), (cx + 7, hy + 9)], soft=1.8); s.paint(m, h, BODY)
    s.solid(s.m_ellipse(cx, hy + 2.5, 4.6, 5.6)[0], '#05030a')
    for ex in (-1.9, 1.9):
        s.solid(s.m_ellipse(cx + ex, hy + 1.4, 1.2, 1.7)[0], '#e8e0ff'); s.px(cx + ex, hy + 1.2, '#ffffff')
    s.line(cx - 2, hy + 6.4, cx + 2, hy + 6.4, '#3a2a58', 0.8)
    # drifting motes
    for i in range(5):
        a = i / 5 * 2 * np.pi + ph
        s.px(cx + np.cos(a) * 16, top + 28 + np.sin(a) * 18, MIST[3])
    s.outline(0.3)
    return s


def hex_hound(frame):
    import mobs3
    s = mobs3.wolf(frame)
    rgb = s.rgb; a = s.a
    for y in range(s.h):
        for x in range(s.w):
            if not a[y, x]: continue
            r, g, b = rgb[y, x]
            if r > 200 and g > 150 and b < 110:
                rgb[y, x] = hex2rgb('#ff3a6a'); continue
            l = (0.3 * r + 0.59 * g + 0.11 * b) / 255.0
            lo = np.array(hex2rgb('#0a0612')); hi = np.array(hex2rgb('#6a44a8'))
            rgb[y, x] = lo + (hi - lo) * min(1, (l ** 2.2) * 1.5)
    # glowing runes along the body, brightening with the stride
    ph = frame / 4 * 2 * np.pi
    for i, (x, y) in enumerate([(15, 11), (20, 9), (25, 9), (30, 11), (22, 14), (18, 15)]):
        x, y = int(x * art3.K), int(y * art3.K)
        if 0 <= y < s.h and 0 <= x < s.w and a[y, x]: rgb[y, x] = hex2rgb('#d8a8ff' if (i + frame) % 2 else '#a060ff')
    return s
