import os
SRC=os.path.dirname(os.path.abspath(__file__))
"""Chunky (Vampire-Survivors / RotMG-like) sprite set: low-res, bold outline, flat 3-tone cel shading."""
import art3, hero3, hero4, mobs3, mobs4, mobs5, env3, env4, elites


def _with(k, fn, n=4):
    art3.K = k
    return art3.pack([fn(i) for i in range(n)])


def build_all():
    art3.CEL = True
    out = {}
    art3.K = 0.6; out['huntress'] = hero4.build()
    out['bat'] = _with(0.5, lambda i: mobs3.bat(i))
    out['wolf'] = _with(0.5, lambda i: mobs3.wolf(i))
    out['boar'] = _with(0.5, lambda i: mobs3.boar(i))
    out['boar_king'] = _with(0.5, lambda i: mobs3.boar(i, king=True))
    out['archer'] = _with(0.62, lambda i: mobs3.human(i, 'archer'))
    out['poacher'] = _with(0.62, lambda i: mobs3.human(i, 'poacher'))
    out['captain'] = _with(0.62, lambda i: mobs3.human(i, 'captain'))
    out['wisp'] = _with(0.5, lambda i: mobs3.wisp(i))
    out['treant'] = _with(0.5, lambda i: mobs3.treant(i))
    out['stag'] = _with(0.5, lambda i: mobs3.stag(i))
    out['spider'] = _with(0.5, lambda i: mobs4.spider(i))
    out['spider_queen'] = _with(0.5, lambda i: mobs4.spider(i, queen=True))
    out['druid'] = _with(0.5, lambda i: mobs4.druid(i))
    out['goblin'] = _with(0.5, lambda i: mobs4.goblin(i))
    out['trapper'] = _with(0.62, lambda i: mobs3.human(i, 'trapper'))
    out['hound_master'] = _with(0.62, lambda i: mobs3.human(i, 'master'))
    out['skeleton'] = _with(0.62, lambda i: mobs5.skeleton(i, 'skel'))
    out['skeleton_archer'] = _with(0.62, lambda i: mobs5.skeleton(i, 'archer'))
    out['skeleton_knight'] = _with(0.62, lambda i: mobs5.skeleton(i, 'knight'))
    out['zombie'] = _with(0.62, mobs5.zombie)
    out['gravedigger'] = _with(0.62, lambda i: mobs5.zombie(i, 'digger'))
    out['ghost'] = _with(0.5, mobs5.ghost)
    out['grave_knight'] = _with(0.55, mobs5.grave_knight)
    out['necromancer'] = _with(0.5, mobs5.necromancer)
    out['lich'] = _with(0.5, mobs5.lich)
    out['nightstalker'] = _with(0.55, elites.nightstalker)
    out['blood_witch'] = _with(0.55, elites.blood_witch)
    out['iron_revenant'] = _with(0.55, elites.iron_revenant)
    out['plague_doctor'] = _with(0.55, elites.plague_doctor)
    out['shade'] = _with(0.55, elites.shade)
    out['hex_hound'] = _with(0.5, elites.hex_hound)
    art3.K = 0.5
    out['deadtree'] = art3.pack([env4.deadtree()])
    out['gravestone'] = art3.pack([env4.gravestone()])
    out['gravestone2'] = art3.pack([env4.gravestone(kind=1)])
    out['tombcross'] = art3.pack([env4.tombcross()])
    out['crypt'] = art3.pack([env4.crypt()])
    out['fence'] = art3.pack([env4.fence()])
    out['bones'] = art3.pack([env4.bones()])
    out['candles'] = art3.pack([env4.candles()])
    art3.K = 0.5
    out['tree'] = art3.pack([env3.tree()])
    out['bush'] = art3.pack([env3.bush()])
    out['rock'] = art3.pack([env3.rock()])
    out['stump'] = art3.pack([env3.stump()])
    out['shroom'] = art3.pack([env3.shroom()])
    out['flowers'] = art3.pack([env3.flowers()])
    art3.K = 1.0; art3.CEL = False
    return out


if __name__ == '__main__':
    from PIL import Image
    o = build_all()
    sc = 5
    ims = []
    for k, sp in o.items():
        im = Image.new('RGB', (sp['w'], sp['h']), (55, 116, 60)); px = im.load()
        for y, r in enumerate(sp['frames'][0]):
            for x, ch in enumerate(r):
                if ch != '.': px[x, y] = art3.hex2rgb(sp['pal'][ch])
        ims.append(im.resize((sp['w'] * sc, sp['h'] * sc), Image.NEAREST)); print(k, sp['w'], sp['h'])
    # two rows
    half = (len(ims) + 1) // 2
    rows = [ims[:half], ims[half:]]
    Wd = max(sum(i.width + 8 for i in r) for r in rows); Hd = sum(max(i.height for i in r) + 8 for r in rows)
    sheet = Image.new('RGB', (Wd, Hd), (55, 116, 60)); y = 0
    for r in rows:
        x = 0
        for im in r: sheet.paste(im, (x, y)); x += im.width + 8
        y += max(i.height for i in r) + 8
    sheet.save(os.path.join(SRC,'chunky_all.png'))
    env3.ground_cel(128).resize((384, 384), Image.NEAREST).save(os.path.join(SRC,'ground_cel.png'))
