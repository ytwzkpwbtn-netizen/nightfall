import os
SRC=os.path.dirname(os.path.abspath(__file__))
#!/usr/bin/env python3
"""Procedural shaded pixel-art engine (v3).
Draw parts (ellipses, capsules, polygons) with lit dome shading, hue-shifted ramps,
ordered dithering, rim light and coloured outlines. Output: sprite dicts
{w,h,pal,frames,ol:0} compatible with the runtime (chars -> hex palette)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import colorsys

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0
LIGHT = np.array([-0.55, -0.65, 0.52]); LIGHT = LIGHT / np.linalg.norm(LIGHT)


def hex2rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgb2hex(c): return '#%02x%02x%02x' % tuple(int(max(0, min(255, round(v)))) for v in c)


def ramp(base, n=5, shadow_hue=-0.06, light_hue=0.03, dark=0.42, light=1.45, sat_dark=1.05):
    """Hue-shifted ramp dark->light around `base` (hex)."""
    r, g, b = [v / 255 for v in hex2rgb(base)]
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    out = []
    for i in range(n):
        t = i / (n - 1)  # 0 dark .. 1 light
        k = (t - 0.5) * 2  # -1..1
        if k < 0:
            hh = (h + shadow_hue * -k) % 1.0
            vv = v * (1 + (dark - 1) * -k)
            ss = min(1, s * (1 + (sat_dark - 1) * -k + 0.1 * -k))
        else:
            hh = (h + light_hue * k) % 1.0
            vv = min(1, v * (1 + (light - 1) * k))
            ss = s * (1 - 0.30 * k)
        rr, gg, bb = colorsys.hsv_to_rgb(hh, max(0, min(1, ss)), max(0, min(1, vv)))
        out.append((rr * 255, gg * 255, bb * 255))
    return out


K = 1.0      # design-space -> canvas scale (0.5 = chunky sprites)
CEL = False  # flat 3-tone cel shading, no dither/bump


class Sprite:
    def __init__(self, w, h):
        self.k = K
        w, h = int(np.ceil(w * K)), int(np.ceil(h * K))
        self.w, self.h = w, h
        self.rgb = np.zeros((h, w, 3), float)
        self.a = np.zeros((h, w), bool)
        self.part = np.zeros((h, w), int) - 1
        self.ramps = []
        self.iy, self.ix = np.mgrid[0:h, 0:w]
        self.yy, self.xx = np.mgrid[0:h, 0:w].astype(float)
        self.xx = (self.xx + 0.5) / self.k; self.yy = (self.yy + 0.5) / self.k

    # ---- masks ---------------------------------------------------------
    def m_ellipse(self, cx, cy, rx, ry, rot=0):
        c, s = np.cos(rot), np.sin(rot)
        dx, dy = self.xx - cx, self.yy - cy
        u = (dx * c + dy * s) / rx; v = (-dx * s + dy * c) / ry
        d2 = u * u + v * v
        return d2 <= 1, np.sqrt(np.clip(1 - d2, 0, 1))

    def m_capsule(self, x1, y1, x2, y2, r1, r2=None):
        r2 = r1 if r2 is None else r2
        px, py = self.xx - x1, self.yy - y1
        vx, vy = x2 - x1, y2 - y1
        L2 = vx * vx + vy * vy + 1e-9
        t = np.clip((px * vx + py * vy) / L2, 0, 1)
        qx, qy = px - t * vx, py - t * vy
        d = np.sqrt(qx * qx + qy * qy)
        r = r1 + (r2 - r1) * t
        dd = d / r
        return dd <= 1, np.sqrt(np.clip(1 - dd * dd, 0, 1))

    def m_poly(self, pts, soft=2.2):
        S = 4
        im = Image.new('L', (self.w * S, self.h * S), 0)
        ImageDraw.Draw(im).polygon([(x * S * self.k, y * S * self.k) for x, y in pts], fill=255)
        small = im.resize((self.w, self.h), Image.BOX)
        arr = np.array(small, float) / 255
        mask = arr >= 0.5
        # dome from blurred mask
        bl = np.array(Image.fromarray((np.array(im.resize((self.w, self.h), Image.BOX)) ).astype(np.uint8)).filter(ImageFilter.GaussianBlur(soft)), float) / 255
        hgt = np.clip(bl * 1.6 - 0.25, 0, 1)
        hgt = np.sqrt(hgt)
        return mask, hgt

    def m_poly_hard(self, pts):
        S = 4
        im = Image.new('L', (self.w * S, self.h * S), 0)
        ImageDraw.Draw(im).polygon([(x * S * self.k, y * S * self.k) for x, y in pts], fill=255)
        arr = np.array(im.resize((self.w, self.h), Image.BOX), float) / 255
        return arr >= 0.5

    # ---- painting ------------------------------------------------------
    def paint(self, mask, hgt, rmp, bump=None, flat=False, dither=True, limit=None, rim=0.0, ambient=0.0, contrast=1.0, seed=0, radial=False):
        """Shade mask with ramp `rmp` (list of rgb). hgt: dome heights 0..1."""
        if limit is not None:
            mask = mask & limit
        n = len(rmp)
        if CEL:
            rmp = [rmp[1], rmp[n // 2], rmp[n - 2]] if n >= 4 else rmp
            bump = None; dither = False; contrast = max(contrast, 1.0)
            n = len(rmp)
        h = hgt.copy()
        if bump is not None:
            h = h + bump
        gy, gx = np.gradient(h)
        k = 1.9
        nx, ny, nz = -gx * k, -gy * k, np.ones_like(h)
        ln = np.sqrt(nx * nx + ny * ny + nz * nz)
        nx, ny, nz = nx / ln, ny / ln, nz / ln
        lam = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]
        # edge falloff: darken toward the rim of the dome (form shadow), keep lit side bright
        shade = 0.5 + (lam - 0.55) * 1.35 * contrast + ambient
        shade -= (1 - np.clip(hgt, 0, 1)) * 0.10
        if radial:
            shade = np.clip(h, 0, 1) ** 1.1 * contrast + ambient
        if flat:
            shade = np.full_like(shade, 0.55 + ambient)
        shade = np.clip(shade, 0, 0.9999)
        pos = shade * (n - 1)
        lo = np.floor(pos).astype(int)
        fr = pos - lo
        if dither:
            thr = BAYER[self.iy % 4, self.ix % 4]
            idx = lo + (fr > thr)
        else:
            idx = np.round(pos).astype(int) if not CEL else np.where(shade < 0.38, 0, np.where(shade < 0.62, 1, 2))
        idx = np.clip(idx, 0, n - 1)
        pid = len(self.ramps)
        self.ramps.append(rmp)
        for y, x in zip(*np.nonzero(mask)):
            self.rgb[y, x] = rmp[idx[y, x]]
            self.a[y, x] = True
            self.part[y, x] = pid
        return mask

    def solid(self, mask, color):
        for y, x in zip(*np.nonzero(mask)):
            self.rgb[y, x] = hex2rgb(color) if isinstance(color, str) else color
            self.a[y, x] = True
            self.part[y, x] = -2

    def has(self, x, y):
        xi, yi = int(x * self.k), int(y * self.k)
        return 0 <= xi < self.w and 0 <= yi < self.h and bool(self.a[yi, xi])

    def px(self, x, y, color):
        x, y = int(x * self.k), int(y * self.k)
        if 0 <= x < self.w and 0 <= y < self.h:
            self.rgb[y, x] = hex2rgb(color) if isinstance(color, str) else color
            self.a[y, x] = True; self.part[y, x] = -2

    def line(self, x1, y1, x2, y2, color, width=1.0):
        m, _ = self.m_capsule(x1, y1, x2, y2, max(width / 2 + 0.05, 0.62 / self.k))
        self.solid(m, color)

    # ---- finishing -----------------------------------------------------
    def outline(self, dark=0.38, sel=True):
        """Coloured outline (darkened neighbouring colour) around silhouette."""
        h, w = self.a.shape
        out = self.a.copy()
        res = self.rgb.copy()
        for y in range(h):
            for x in range(w):
                if self.a[y, x]:
                    continue
                best = None
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and self.a[ny, nx]:
                        best = self.rgb[ny, nx]; break
                if best is not None:
                    c = np.array(best) * dark
                    c = c * np.array([0.9, 0.82, 1.1])
                    if CEL: c = np.array([26., 17., 34.])
                    res[y, x] = np.clip(c, 0, 255)
                    out[y, x] = True
        self.rgb, self.a = res, out

    def sel_out(self):
        pass

    def to_sprite(self, pad=1):
        ys, xs = np.nonzero(self.a)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        return (x0, y0, x1, y1)


def pack(frames_sprites, bbox=None):
    """Convert list of Sprite -> runtime sprite dict (shared bbox)."""
    if bbox is None:
        x0 = min(s.to_sprite()[0] for s in frames_sprites); y0 = min(s.to_sprite()[1] for s in frames_sprites)
        x1 = max(s.to_sprite()[2] for s in frames_sprites); y1 = max(s.to_sprite()[3] for s in frames_sprites)
    else:
        x0, y0, x1, y1 = bbox
    w, h = x1 - x0, y1 - y0
    pal = {}; rev = {}
    chars = [chr(c) for c in range(0x41, 0x5b)] + [chr(c) for c in range(0x61, 0x7b)] + [chr(c) for c in range(0x100, 0x400)]
    frames = []
    for s in frames_sprites:
        rows = []
        for y in range(y0, y1):
            r = ''
            for x in range(x0, x1):
                if not s.a[y, x]:
                    r += '.'
                else:
                    hx = rgb2hex(s.rgb[y, x])
                    if hx not in rev:
                        ch = chars[len(rev)]; rev[hx] = ch; pal[ch] = hx
                    r += rev[hx]
            rows.append(r)
        frames.append(rows)
    return {'w': w, 'h': h, 'pal': pal, 'frames': frames, 'ol': 0}


def noise(w, h, scale, seed):
    rs = np.random.RandomState(seed)
    gw, gh = int(w / scale) + 3, int(h / scale) + 3
    g = rs.rand(gh, gw)
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.array(im, float) / 255
