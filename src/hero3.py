import os
SRC=os.path.dirname(os.path.abspath(__file__))
import numpy as np
from art3 import *

W, H = 44, 54

PAL = dict(
    skin=ramp('#f1b58a', 5, shadow_hue=-0.03, light_hue=0.02, dark=0.60, light=1.12),
    hair=ramp('#6a4128', 5, shadow_hue=-0.04, light_hue=0.02, dark=0.34, light=1.7),
    tunic=ramp('#3f9a52', 5, shadow_hue=0.06, light_hue=0.0, dark=0.36, light=1.45),
    tunic2=ramp('#2f7a46', 5, shadow_hue=0.06, light_hue=0.0, dark=0.34, light=1.3),
    leather=ramp('#8a5a2b', 5, shadow_hue=-0.03, dark=0.40, light=1.4),
    boot=ramp('#6a4426', 5, shadow_hue=-0.03, dark=0.36, light=1.4),
    cream=ramp('#e8dcb4', 5, shadow_hue=-0.07, dark=0.50, light=1.1),
    wood=ramp('#a8703a', 5, shadow_hue=-0.03, dark=0.38, light=1.45),
    scarf=ramp('#2a8f86', 5, shadow_hue=0.04, dark=0.36, light=1.4),
    gold=ramp('#f0c040', 4, shadow_hue=-0.04, dark=0.5, light=1.15),
    red=ramp('#d8463c', 4, shadow_hue=-0.03, dark=0.45, light=1.2),
)


def hero(frame, nf=4, pose='walk'):
    s = Sprite(W, H)
    ph = frame / nf * 2 * np.pi
    moving = pose == 'walk'
    bob = (abs(np.sin(ph)) * -1.2) if moving else (np.sin(ph) * 0.0)
    sway = np.sin(ph - 0.8) * (2.2 if moving else 1.0)
    cx = 19.0
    gy = 50.0  # ground line
    oy = bob

    def shift(y): return y + oy

    # ---------- scarf tail (behind) ----------
    sc = []
    sc = [(cx - 4, shift(17.5)), (cx + 1, shift(16.5)), (cx - 6 - sway * 1.2, shift(23)), (cx - 10 - sway * 1.8, shift(27 + sway * 0.4)),
          (cx - 7 - sway * 1.4, shift(28)), (cx - 4, shift(22))]
    m, h = s.m_poly(sc, soft=1.4)
    s.paint(m, h, PAL['scarf'])

    # ---------- long hair (behind) ----------
    for (x1, y1, x2, y2, r1, r2) in [(cx - 2, shift(8), cx - 8 - sway * 0.4, shift(15), 4.6, 4.4),
                                      (cx - 8 - sway * 0.4, shift(15), cx - 10 - sway * 0.9, shift(25), 4.2, 3.8),
                                      (cx - 10 - sway * 0.9, shift(25), cx - 9 - sway * 1.4, shift(34), 3.6, 1.6)]:
        m, h = s.m_capsule(x1, y1, x2, y2, r1, r2)
        bump = np.sin((s.yy * 1.7 + s.xx * 0.8)) * 0.07
        s.paint(m, h, PAL['hair'], bump=bump)
    m, h = s.m_ellipse(cx - 9.5 - sway * 0.6, shift(16.5), 2.6, 1.2, 0.3)
    s.paint(m, h, PAL['red'])

    # ---------- quiver (on back) ----------
    m, h = s.m_capsule(cx - 3.5, shift(17), cx + 0.5, shift(30), 2.0, 1.8)
    s.paint(m, h, PAL['leather'])
    # arrow tails sticking out
    for i, (ax, ay) in enumerate([(cx - 8, shift(12)), (cx - 6, shift(11.5)), (cx - 4, shift(12.5))]):
        s.line(ax + 1.5, ay + 4.5, ax + 4, ay + 8, '#cfc3a0', 1.0)
        s.px(ax + 1, ay + 3.6, '#e8483c' if i != 1 else '#f4eed6')
        s.px(ax + 0.6, ay + 4.5, '#e8483c' if i != 1 else '#f4eed6')
        s.px(ax + 2, ay + 3.4, '#fff' if i == 1 else '#f08070')

    # ---------- back leg ----------
    sw = np.sin(ph) * (3.2 if moving else 0.4)
    lift_b = max(0, -np.cos(ph)) * 1.6 if moving else 0
    lift_f = max(0, np.cos(ph)) * 1.6 if moving else 0
    bx = cx - 1.5 - sw
    m, h = s.m_capsule(cx - 1.2, shift(33), bx, gy - 8 - lift_b, 2.0, 1.7)
    s.paint(m, h, PAL['skin'], ambient=-0.18)
    m, h = s.m_capsule(bx, gy - 8.5 - lift_b, bx - 0.2, gy - 2.5 - lift_b, 2.8, 2.5)
    s.paint(m, h, PAL['boot'], ambient=-0.12)
    m, h = s.m_ellipse(bx + 1.6, gy - 1.8 - lift_b, 3.8, 2.1)
    s.paint(m, h, PAL['boot'], ambient=-0.12)
    s.solid(s.m_ellipse(bx, gy - 8.2 - lift_b, 3.0, 0.9)[0], PAL['cream'][3])

    # ---------- front leg ----------
    fx = cx + 2.5 + sw
    m, h = s.m_capsule(cx + 1.8, shift(33), fx, gy - 8 - lift_f, 2.1, 1.8)
    s.paint(m, h, PAL['skin'])
    m, h = s.m_capsule(fx, gy - 8.8 - lift_f, fx + 0.2, gy - 2.5 - lift_f, 3.0, 2.7)
    s.paint(m, h, PAL['boot'])
    m, h = s.m_ellipse(fx + 2.0, gy - 1.8 - lift_f, 4.1, 2.2)
    s.paint(m, h, PAL['boot'])
    s.solid(s.m_ellipse(fx, gy - 8.6, 3.3, 1.0)[0], PAL['cream'][3])
    s.px(fx + 1, gy - 6, PAL['boot'][4]); s.px(fx + 1, gy - 5, PAL['boot'][4])

    # ---------- tunic (torso + skirt) ----------
    t = [(cx - 3.4, shift(17)), (cx + 3.6, shift(17)), (cx + 3.2, shift(25)), (cx + 3.4, shift(29)),
         (cx + 8.6, shift(36)), (cx + 5.8, shift(34.6)), (cx + 4.2, shift(37.2)), (cx + 1.5, shift(35)),
         (cx - 1.5, shift(37.4)), (cx - 4.4, shift(35)), (cx - 7.6, shift(36.4)), (cx - 3.4, shift(29)), (cx - 3.0, shift(25))]
    m, h = s.m_poly(t, soft=2.6)
    n = noise(s.w, s.h, 3.0, 4)
    bump = (n - 0.5) * 0.18 + np.sin((s.xx - cx) * 1.1) * 0.05
    s.paint(m, h, PAL['tunic'], bump=bump)
    # fold shadows on skirt
    for fxo in (-3.0, 1.0, 4.4):
        s.line(cx + fxo, shift(31.5), cx + fxo - 0.4, shift(35.5), PAL['tunic'][1], 1.0)
    # trim along hem (cream), top neckline
    for i in range(len(t) - 3):
        pass
    s.line(cx - 2.8, shift(18), cx + 3.0, shift(18), PAL['cream'][3], 1.0)
    # chest strap (quiver strap)
    s.line(cx - 2.6, shift(17.5), cx + 3.2, shift(27), PAL['leather'][2], 1.0)
    s.px(cx + 0.5, shift(22.5), PAL['gold'][3])
    # belt
    bm = s.m_poly_hard([(cx - 3.8, shift(27.6)), (cx + 3.8, shift(27.6)), (cx + 4.0, shift(29.8)), (cx - 4.0, shift(29.8))])
    s.paint(bm, np.ones_like(s.xx) * 0.6, PAL['leather'], flat=True, ambient=0.1)
    s.solid(s.m_poly_hard([(cx + 0.8, shift(27.2)), (cx + 2.6, shift(27.2)), (cx + 2.6, shift(30.2)), (cx + 0.8, shift(30.2))]), PAL['gold'][2])
    s.px(cx + 1.6, shift(28.6), PAL['gold'][3])

    # ---------- far arm (bow arm), extended ----------
    ax2, ay2 = cx + 12.5, shift(21.0)
    m, h = s.m_capsule(cx + 3.2, shift(19.5), ax2, ay2, 1.9, 1.6)
    s.paint(m, h, PAL['skin'])
    m, h = s.m_capsule(cx + 9.5, shift(20.6), ax2 + 0.5, ay2 + 0.2, 2.1, 1.9)  # bracer
    s.paint(m, h, PAL['leather'])
    m, h = s.m_ellipse(ax2 + 1.8, ay2 + 0.2, 1.9, 1.9)
    s.paint(m, h, PAL['skin'])

    # ---------- bow ----------
    bxc = cx + 15.0
    top, bot = shift(7.5), shift(36.5)
    pts = []
    for i in range(0, 21):
        t_ = i / 20
        yy_ = top + (bot - top) * t_
        xx_ = bxc + 3.6 * np.sin(np.pi * t_) ** 0.9 - 1.4 * (1 - abs(2 * t_ - 1)) * 0
        pts.append((xx_, yy_))
    for (x1, y1), (x2, y2) in zip(pts[:-1], pts[1:]):
        m, h = s.m_capsule(x1, y1, x2, y2, 1.0, 1.0)
        s.paint(m, h, PAL['wood'], contrast=1.0)
    # tips + grip
    s.px(pts[0][0] - 0.5, pts[0][1] - 0.5, PAL['cream'][3]); s.px(pts[-1][0] - 0.5, pts[-1][1] + 0.5, PAL['cream'][3])
    m, h = s.m_capsule(bxc + 3.4, shift(19), bxc + 3.4, shift(24), 1.9, 1.9)
    s.paint(m, h, PAL['leather'])
    # string
    s.line(pts[0][0], pts[0][1], bxc - 4.5, shift(21.5), '#efe6c8', 0.9)
    s.line(pts[-1][0], pts[-1][1], bxc - 4.5, shift(21.5), '#efe6c8', 0.9)
    # nocked arrow
    s.line(bxc - 4.5, shift(21.5), bxc + 7.0, shift(21.5), PAL['cream'][3], 0.9)
    s.solid(s.m_poly_hard([(bxc + 7.0, shift(20.2)), (bxc + 9.4, shift(21.5)), (bxc + 7.0, shift(22.8))]), '#cfd6dc')
    s.px(bxc - 4.6, shift(20.4), '#e8483c'); s.px(bxc - 3.6, shift(20.4), '#e8483c')
    s.px(bxc - 4.6, shift(22.6), '#e8483c'); s.px(bxc - 3.6, shift(22.6), '#e8483c')

    # ---------- near arm (draw hand) ----------
    elx, ely = cx + 3.6, shift(25.5)
    hx, hy = bxc - 4.2, shift(21.6)
    m, h = s.m_capsule(cx + 1.5, shift(19.6), elx, ely, 1.9, 1.7)
    s.paint(m, h, PAL['skin'])
    m, h = s.m_capsule(elx, ely, hx, hy, 1.7, 1.5)
    s.paint(m, h, PAL['skin'])
    m, h = s.m_capsule(elx + 3.0, ely - 1.8, elx + 5.0, ely - 3.0, 2.0, 1.8)
    s.paint(m, h, PAL['leather'])
    m, h = s.m_ellipse(hx, hy, 1.7, 1.7)
    s.paint(m, h, PAL['skin'])
    # sleeve shoulder
    m, h = s.m_ellipse(cx + 1.0, shift(19.3), 2.5, 2.3)
    s.paint(m, h, PAL['tunic'])

    # ---------- neck + head ----------
    m, h = s.m_capsule(cx + 0.5, shift(15.5), cx + 0.5, shift(18.5), 2.3, 2.5)
    s.paint(m, h, PAL['skin'], ambient=-0.20)
    hxc, hyc = cx + 1.2, shift(11.0)
    face_m, face_h = s.m_ellipse(hxc, hyc, 5.9, 6.4)
    # jaw taper: cut the lower corners
    face_m = face_m & ~((s.yy > hyc + 3.8) & (np.abs(s.xx - (hxc + 1.0)) > 5.0 - (s.yy - hyc - 3.8) * 1.6))
    s.paint(face_m, face_h, PAL['skin'])
    # ear
    m, h = s.m_ellipse(hxc - 2.6, hyc + 0.8, 1.2, 1.8)
    s.paint(m, h, PAL['skin'], ambient=-0.1)

    # ---------- hair ----------
    hm, hh = s.m_ellipse(hxc - 0.8, hyc - 1.0, 7.5, 7.4)
    face_clear = s.m_ellipse(hxc + 2.7, hyc + 3.0, 5.4, 6.0)[0]
    lower_cut = s.yy > hyc + 0.6 - (s.xx - hxc) * 0.1
    side_hair = hm & ~face_clear
    cap = side_hair & ((s.yy < hyc + 0.5) | (s.xx < hxc - 2.5))
    n2 = noise(s.w, s.h, 2.0, 11)
    strands = np.sin((s.xx * 0.9 - s.yy * 0.55) * 2.2) * 0.08 + (n2 - 0.5) * 0.2
    s.paint(cap, hh, PAL['hair'], bump=strands)
    # fringe sweeping across the forehead
    fr = [(hxc - 4.5, hyc - 5.8), (hxc + 4.5, hyc - 5.5), (hxc + 6.6, hyc - 2.4), (hxc + 4.6, hyc - 2.3), (hxc + 3.0, hyc - 3.6),
          (hxc + 1.4, hyc - 2.0), (hxc - 1.0, hyc - 3.4), (hxc - 4, hyc - 2)]
    m, hgt = s.m_poly(fr, soft=1.6)
    s.paint(m, hgt, PAL['hair'], bump=strands + 0.05)
    # highlight sheen
    for i in range(5):
        s.px(hxc - 2.5 + i * 1.3, hyc - 5.6 + abs(i - 2) * 0.55, PAL['hair'][4])
    # headband
    hb = s.m_poly_hard([(hxc - 6.4, hyc - 3.1), (hxc + 4.6, hyc - 3.6), (hxc + 4.8, hyc - 2.1), (hxc - 6.4, hyc - 1.6)])
    s.paint(hb, np.ones_like(s.xx) * 0.7, PAL['scarf'], flat=True, ambient=0.1)
    s.line(hxc - 6.2, hyc - 2.8, hxc + 4.0, hyc - 3.3, PAL['scarf'][4], 0.8)
    # ---------- face details ----------
    ex, ey = hxc + 3.0, hyc + 1.2
    s.solid(s.m_ellipse(ex, ey, 1.35, 2.1)[0], '#2b1a14')
    s.px(ex - 0.2, ey - 0.8, '#ffffff')
    s.px(ex + 0.4, ey + 0.9, '#6a8fb0')
    s.line(ex - 1.4, ey - 3.0, ex + 1.5, ey - 3.3, PAL['hair'][2], 0.7)       # soft brow
    s.px(ex + 1.5, ey - 1.4, '#2b1a14')                                         # lash flick
    s.px(hxc + 2.4, hyc + 4.6, '#e0607a'); s.px(hxc + 3.4, hyc + 4.6, '#e0607a')  # lips
    s.px(hxc + 4.2, hyc + 2.6, '#e8907a'); s.px(hxc + 1.6, hyc + 3.0, '#e8907a')  # blush
    s.px(hxc + 5.6, hyc + 2.2, PAL['skin'][1])                                  # nose shadow

    # ---------- finish ----------
    s.outline(0.34)
    return s


def build():
    nf = 4
    frames = [hero(i, nf, 'walk') for i in range(nf)]
    return pack(frames)


if __name__ == '__main__':
    import os, art3
    art3.K = float(os.environ.get('K', 1)); art3.CEL = bool(os.environ.get('CEL'))
    sp = build()
    from PIL import Image
    import json
    sc = int(10 / max(art3.K, 0.3) / 2)
    ims = []
    for fr in sp['frames']:
        im = Image.new('RGB', (sp['w'], sp['h']), (46, 82, 50))
        px = im.load()
        for y, r in enumerate(fr):
            for x, ch in enumerate(r):
                if ch != '.':
                    px[x, y] = hex2rgb(sp['pal'][ch])
        ims.append(im.resize((sp['w'] * sc, sp['h'] * sc), Image.NEAREST))
    sheet = Image.new('RGB', (sum(i.width for i in ims), ims[0].height))
    x = 0
    for i in ims: sheet.paste(i, (x, 0)); x += i.width
    sheet.save(os.path.join(SRC,'hero_preview.png'))
    print(sp['w'], sp['h'], len(sp['pal']))
