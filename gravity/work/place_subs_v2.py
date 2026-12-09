# Per-shot caption placement: keep each shot's words off the character's body (yellow shirt / pants / skin pixels).
import re, sys, numpy as np
from PIL import Image
import json
SH = json.load(open('work/shots_v2.json')); shots = [(x[0], x[1]) for x in SH]; IDS = {x[0]: x[2] for x in SH}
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
    sid = IDS[a]
    if sid in ('h2', 'h3', 's6', 's10a', 's10b', 's11b', 'diag', 's13a', 's13b', 's14a', 's17c', 's18a', 's18b', 's18c'): y = 1460   # no hero in shot: yellow facades/sun/clock face are not a body
    y = {'s1a': 420, 's2b': 290, 's3a': 400, 's7': 380, 's14b': 290, 'p1': 250, 'h1_loop': 300, 's4b': 230, 's17d': 1650, 's9': 1500}.get(sid, y)   # tight close-ups / car door: clear space above
    best[(a, b)] = y
    if y != 1460: print(f'shot {a}-{b} {IDS[a]}: y {y}  ({sc[1460]:.3f} -> {sc.get(y, 0):.3f})')
def ts(s):
    h, m, x = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(x)
out = []
for line in open('subs/words.ass'):
    if line.startswith('Dialogue:'):
        st = ts(line.split(',')[1]); f = int(st * 30 + 0.5) + 1
        y = next(v for (a, b), v in best.items() if a <= min(f, 1889) <= b)
        if f <= 36: y = 540 if f < 4 else 1800   # hook: under the title on the close-up, then below his feet
        sid_ = next(IDS[a] for (a, b) in best if a <= min(f, 1889) <= b); x = 700 if sid_ == 's9' else 540   # s9: hero fills the left half
        line = line.replace('\\pos(540,1460)', f'\\pos({x},{y})')
    out.append(line)
open('subs/words.ass', 'w').writelines(out)
