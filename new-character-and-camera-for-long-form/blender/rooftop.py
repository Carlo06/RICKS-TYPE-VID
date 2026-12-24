# rooftop.py: a city rooftop in the late afternoon (the set of the camera demo). Run with the Blender Python: python rooftop.py
import os, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from anime_set import *
t0 = time.time(); reset(); R = random.Random(7); HOME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLOOR, WALL, CAP = paint('#d0ab98', 'slab'), paint('#c08a74', 'brick'), paint('#ecd2bd', 'plaster'); GREY, DARK, ORANGE, TEAL = paint('#c3c8d6', 'metal'), paint('#5b4e68', 'plain'), paint('#e08a45', 'plain'), paint('#2f938e', 'plain'); WOOD, WOOD2 = paint('#b0653f', 'planks'), paint('#7b4a3a', 'plain'); PIPE = paint('#a87b84', 'plain'); PLAS = paint('#e6bd98', 'plaster')
X, Z = 18., 7.
box((0, -.5, 0), (2 * X, 1., 2 * Z), FLOOR); box((0, -40, 0), (2 * X - .6, 78, 2 * Z - .6), paint('#b98f8a', 'windows'))
for z in (-Z, Z): box((0, .25, z), (2 * X + .35, .5, .35), WALL); box((0, .535, z), (2 * X + .55, .07, .55), CAP)
for x in (-X, X): box((x, .25, 0), (.35, .5, 2 * Z - .35), WALL); box((x, .535, 0), (.55, .07, 2 * Z - .5), CAP)
# stair hut
hx, hz = 11., -3.6; box((hx, 1.35, hz), (4.2, 2.7, 3.4), PLAS); box((hx, 2.76, hz), (4.7, .16, 3.9), DARK); box((hx, 2.90, hz), (4.2, .14, 3.4), CAP); box((hx - .5, 1.02, hz + 1.72), (1.02, 2.04, .10), TEAL); box((hx - .5, 1.05, hz + 1.70), (1.24, 2.22, .08), DARK); box((hx - .16, 1.0, hz + 1.79), (.07, .16, .06), CAP); box((hx - .5, 2.36, hz + 1.86), (.34, .16, .26), paint('#ffd98a', 'glow'))
for i in range(4): box((hx + .95, 1.62 + i * .11, hz + 1.73), (.8, .05, .08), DARK)
box((hx - 2.14, .55, hz + .5), (.12, .9, .7), GREY); pipe([(hx - 2.25, .9, hz + .5), (hx - 2.25, 2.5, hz + .5)], .035, PIPE)
# water tank on legs
tx, tz = -10.5, -4.; 
for sx in (-1, 1):
    for sz in (-1, 1): box((tx + sx * 1.25, 1.35, tz + sz * 1.25), (.18, 2.7, .18), DARK)
    for y in (.75, 1.95): box((tx + sx * 1.25, y, tz), (.10, .12, 2.5), DARK)
for sz in (-1, 1):
    for y in (.75, 1.95): box((tx, y, tz + sz * 1.25), (2.5, .12, .10), DARK)
    for q in (-1, 1): pipe([(tx - 1.25 * q, .78, tz + sz * 1.25), (tx + 1.25 * q, 1.92, tz + sz * 1.25)], .028, WOOD2, 6)
box((tx, 2.78, tz), (3.5, .16, 3.5), WOOD2); cyl((tx, 2.86, tz), (tx, 5.55, tz), 1.62, WOOD, 1.56, 32); cyl((tx, 5.52, tz), (tx, 6.75, tz), 1.82, DARK, .06, 32)
for y in (3.2, 3.9, 4.6, 5.25): cyl((tx, y - .035, tz), (tx, y + .035, tz), 1.655 - .02 * (y - 2.9), paint('#5b4e68', 'plain', .7), None, 32)
pipe([(tx, 2.7, tz), (tx, .25, tz), (tx + 3.2, .25, tz)], .09, PIPE)
for i in range(9): box((tx + 1.70, 3.0 + i * .3, tz + .2), (.05, .04, .42), DARK)
for q in (0, .42): pipe([(tx + 1.72, 2.2, tz + q), (tx + 1.66, 5.6, tz + q)], .024, DARK, 6)
# air conditioners, vents, pipes
def ac(x, z, w=1.5, h=1.05, d=1.0):
    box((x, h / 2 + .14, z), (w, h, d), GREY, bevel=.045)
    for s in (-1, 1): box((x + s * w * .36, .07, z), (.16, .14, d * .9), DARK)
    cyl((x - w * .16, h * .52 + .14, z + d / 2 + .004), (x - w * .16, h * .52 + .14, z + d / 2 + .03), .37 * h, DARK, None, 26); cyl((x - w * .16, h * .52 + .14, z + d / 2 + .03), (x - w * .16, h * .52 + .14, z + d / 2 + .05), .07, GREY, None, 14)
    for a in range(5):
        t = a * math.pi * 2 / 5 + .3; line((x - w * .16 + math.cos(t) * .08, h * .52 + .14 + math.sin(t) * .08, z + d / 2 + .052), (x - w * .16 + math.cos(t + .4) * .34 * h, h * .52 + .14 + math.sin(t + .4) * .34 * h, z + d / 2 + .052), 1.6)
    for i in range(6): line((x + w * .22, .34 + i * h * .13, z + d / 2 + .003), (x + w * .42, .34 + i * h * .13, z + d / 2 + .003), 1.)
ac(5.4, -5.2); ac(7.2, -5.35, 1.3, .9); ac(-6.6, -5.6, 1.7, 1.2); ac(-14.8, 1.8, 1.6, 1.1); ac(14.6, 2.2, 1.7, 1.2)
def vent(x, z, h, r=.2): cyl((x, 0, z), (x, h, z), r, GREY, None, 18); cyl((x, h + .02, z), (x, h + .30, z), r * 1.9, GREY, r * .9, 22); cyl((x, 0, z), (x, .10, z), r * 1.5, DARK, None, 18)
vent(4.0, -4.3, 1.0); vent(-7.9, -2.2, .7, .16); vent(8.1, -1.9, .85, .17); vent(-13.6, -1.6, 1.1, .22)
pipe([(-8.4, .24, -6.1), (3.6, .24, -6.1), (3.6, .24, -5.0)], .10, ORANGE); pipe([(-8.4, .50, -6.25), (4.6, .50, -6.25)], .06, PIPE)
for x in range(-8, 4, 2): box((x + .2, .16, -6.15), (.12, .32, .5), DARK)
# antenna, washing line
pipe([(13.4, 2.9, -4.6), (13.4, 7.4, -4.6)], .045, DARK, 8)
for i, y in enumerate((5.0, 5.6, 6.2, 6.8)): pipe([(13.4 - .9 + i * .16, y, -4.6), (13.4 + .9 - i * .16, y, -4.6)], .022, DARK, 6)
for x in (-5.6, 1.4): pipe([(x, 0, -3.9), (x, 2.55, -3.9)], .05, DARK, 8); pipe([(x, 2.45, -4.3), (x, 2.45, -3.5)], .035, DARK, 8)
for z in (-4.25, -3.55): line((-5.6, 2.46, z), (1.4, 2.46, z), 1.3)
for x, w, h, c in ((-4.6, 1.5, 1.55, '#f4efe6'), (-2.85, 1.55, 1.7, '#f07d58'), (-1.15, 1.35, 1.5, '#43a9a2'), (.42, 1.4, 1.65, '#f4c34e')): grid((x, 2.45, -4.25), w, h, paint(c, 'cloth'))
# worn circle on the floor
cu = bpy.data.curves.new('ring', 'CURVE'); cu.dimensions = '3D'; s = cu.splines.new('POLY'); s.points.add(63); s.use_cyclic_u = True
for i, p in enumerate(s.points): p.co = (*B((math.cos(i * math.pi / 32) * 2.6, .004, math.sin(i * math.pi / 32) * 2.6)), 1)
cu.extrude = 0; cu.bevel_depth = 0; V = []; F = []
me = bpy.data.meshes.new('mark'); n = 72
for i in range(n): a = 2 * math.pi * i / n; V += [B((math.cos(a) * 2.55, .006, math.sin(a) * 2.55)), B((math.cos(a) * 2.75, .006, math.sin(a) * 2.75))]
F = [(2 * i, 2 * i + 1, (2 * i + 3) % (2 * n), (2 * i + 2) % (2 * n)) for i in range(n)]; me.from_pydata(V, [], F); me.update(); _obj = bpy.data.objects.new('mark', me); me.materials.append(paint('#f3dccb', 'plain', 0)); _obj['round'] = 0; bpy.context.scene.collection.objects.link(_obj)
# things close to the camera in the running shot
POST = (-15., -10.2, -5.2, -.4, 5.4, 10.4)
for x in POST: pipe([(x, 0, 4.4), (x, 6.6, 4.4)], .055, DARK, 8)
for x, x2 in zip(POST, POST[1:]):
    P = [(x + (x2 - x) * i / 10, 6.5 - .42 * math.sin(math.pi * i / 10), 4.4) for i in range(11)]
    for a, b in zip(P, P[1:]): line(a, b, 1.5)
    for i in range(1, 10, 2): p = P[i]; cyl((p[0], p[1] - .02, p[2]), (p[0], p[1] - .17, p[2]), .055, paint('#ffe3a0', 'glow'), .035, 10)
box((-10.4, .40, 4.9), (1.3, .8, .8), ORANGE); box((.6, .30, 5.0), (1.0, .6, .7), TEAL); vent(6.2, 4.9, .75, .15)
# ---------- the city (every facade sits on the window grid: 3.2 x 3.6 m) ----------
COL = ['#d9bcae', '#c7b3c9', '#e6cbb4', '#aea6c9', '#c99f97', '#b8b4d3', '#e2b79b', '#9fa3cc']; CELL = 32.; GX, GY = 3.2, 3.6; base = -86.4; nb = 0
for i in range(-13, 14):
    for j in range(-15, 9):
        cx, cz = i * CELL, j * CELL + 6.; d = math.hypot(cx, cz)
        if abs(cx) < 40 and abs(cz) < 26 or d > 430: continue
        down = math.exp(-((cx - 40) ** 2 / 9000 + (cz + 230) ** 2 / 9000)); w = GX * R.choice((6, 7, 8)); dp = GX * R.choice((6, 7, 8)); top = R.choice((14, 16, 18, 19, 20, 21, 22)) + down * R.choice((4, 8, 12, 17, 24)); near_ = d < 75
        if near_ and top > 21: top = 20 - R.random() * 4
        h = GY * int(top); m = COL[R.randrange(len(COL))]; x0 = GX * round((cx + R.uniform(-3, 3)) / GX) + (w / GX % 2) * GX / 2; z0 = GX * round(cz / GX) + (dp / GX % 2) * GX / 2; box((x0, base + h / 2, z0), (w, h, dp), paint(m, 'windows', .8)); nb += 1; ty = base + h
        for q in (-1, 1): box((x0, ty + .45, z0 + q * (dp / 2 - .2)), (w, .9, .4), paint(m, 'plaster', .7)); box((x0 + q * (w / 2 - .2), ty + .45, z0), (.4, .9, dp - .8), paint(m, 'plaster', .7))
        if d < 260:
            for _ in range(R.choice((1, 2, 3))): a, b, c = R.uniform(2, 5), R.uniform(1.6, 3.4), R.uniform(2, 5); box((x0 + R.uniform(-.3, .3) * w, ty + b / 2, z0 + R.uniform(-.3, .3) * dp), (a, b, c), paint(COL[R.randrange(len(COL))], 'plaster', .7))
            if R.random() < .3: px, pz = x0 + R.uniform(-.25, .25) * w, z0 + R.uniform(-.25, .25) * dp; cyl((px, ty + 2.4, pz), (px, ty + 5.4, pz), 1.7, WOOD, None, 16); cyl((px, ty + 5.4, pz), (px, ty + 6.8, pz), 1.9, DARK, .1, 16); [box((px + a * 1.1, ty + 1.2, pz + b * 1.1), (.2, 2.4, .2), DARK) for a in (-1, 1) for b in (-1, 1)]
        if top > 30: box((x0, ty + 2.7, z0), (w * .6, 5.4, dp * .6), paint(m, 'windows', .8)); cyl((x0, ty + 5.4, z0), (x0, ty + 5.4 + R.uniform(8, 20), z0), .35, DARK, .08, 8)
box((0, base - .5, -40), (1000, 1, 1000), paint('#a98fa6', 'plain', 0))
export(HOME + ('/web' if os.path.isdir(HOME + '/web') else '') + '/sets/rooftop', dict(name='rooftop')); print(nb, 'buildings, done in', round(time.time() - t0, 1), 's')
