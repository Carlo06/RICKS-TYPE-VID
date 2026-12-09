# Per-shot caption placement: keep each shot's words off the character's body (yellow shirt / pants / skin pixels).
import re, sys, numpy as np
from PIL import Image
shots = [(0,36),(37,62),(63,89),(90,139),(140,204),(205,250),(251,281),(282,345),(346,381),(382,433),(434,482),(483,540),(541,598),(599,633),(634,684),(685,714),(715,744),(745,819),(820,877),(878,934),(935,985),(986,1046),(1047,1122),(1123,1205),(1206,1287),(1288,1310),(1311,1338),(1339,1422),(1423,1440),(1441,1456),(1457,1470),(1471,1486),(1487,1537),(1538,1589),(1590,1650),(1651,1706),(1707,1750),(1751,1780),(1781,1810),(1811,1860),(1861,1895),(1896,1933),(1934,2007)]
CAND = [1460, 1600, 1330, 1720, 1240, 1100, 960]
def charmask(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    shirt = (r > 190) & (g > 140) & (g < 215) & (b < 90) & (r - b > 120)
    pants = (b > 120) & (r < 80) & (g > 70) & (g < 120) & (b - r > 90)
    skin = (r > 238) & (g > 228) & (b > 210) & (r - b < 40)
    ink = (r < 50) & (g < 40) & (b < 50)
    return shirt | pants, skin, ink
def score(f, y):
    a = np.asarray(Image.open(f'frames/f{f:04d}.jpg').convert('RGB'))[y - 70:y + 70, 280:800]
    m, sk, ink = charmask(a); return m.mean() + 2.5 * sk.mean() + 0.3 * ink.mean()
best = {}
for a, b in shots:
    fs = list(range(a, b + 1, max(1, (b - a) // 5)))
    sc = {y: max(score(f, y) for f in fs) for y in CAND}
    ok = [y for y in CAND if sc[y] <= 0.045]
    y = 1460 if sc[1460] < 0.03 else (min(ok, key=lambda y: abs(y - 1460)) if ok else min(CAND, key=lambda y: sc[y] + 0.0002 * abs(y - 1460)))
    if a in (37, 63, 599, 820, 878, 986, 1123, 1206, 1288, 1590, 1707, 1751, 1781): y = 1460   # no hero in shot: yellow facades/sun/clock face are not a body
    y = {90: 420, 251: 290, 282: 400, 1934: 420}.get(a, y)   # tight close-ups: clear space above the head
    best[(a, b)] = y
    if y != 1460: print(f'shot {a}-{b}: y {y}  ({sc[1460]:.3f} -> {sc.get(y, 0):.3f})')
def ts(s):
    h, m, x = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(x)
out = []
for line in open('subs/words.ass'):
    if line.startswith('Dialogue:'):
        st = ts(line.split(',')[1]); f = int(st * 30 + 0.5) + 1
        y = next(v for (a, b), v in best.items() if a <= min(f, 2007) <= b)
        line = line.replace('\\pos(540,1460)', f'\\pos(540,{y})')
    out.append(line)
open('subs/words.ass', 'w').writelines(out)
