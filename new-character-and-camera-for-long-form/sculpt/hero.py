# hero.py: the long-form main character. Our own Shorts guy (white head, thick brows, blue shorts) WITHOUT the cap and the yellow shirt, on a real anime body.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from human import *
HOME = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = HOME + ('/web/cast' if os.path.isdir(HOME + '/web') else '/cast'); t0 = time.time()
ROWS = [(.600, 0, -.002, .040, .040, .045), (.645, 0, -.002, .115, .080, .090), (.700, 0, 0, .148, .092, .104), (.760, 0, .002, .147, .090, .094), (.815, 0, .004, .135, .086, .080), (.870, 0, .005, .137, .087, .077), (.930, 0, .004, .153, .094, .084), (.990, 0, .002, .170, .103, .097), (1.045, 0, -.002, .185, .102, .103), (1.095, 0, -.008, .170, .086, .096), (1.135, 0, -.012, .118, .066, .080), (1.170, 0, -.014, .070, .050, .056)]
STRONG = dict(rows=ROWS, lumps=[((.080, 1.040, .066), (.084, .058, .046), .022, (.10, 1, -.12), (0, .1, 1)), ((.128, 1.015, -.040), (.047, .080, .050), .045), ((.088, 1.045, -.074), (.062, .070, .032), .025), ((0, .905, .066), (.066, .110, .034), .03), ((.062, .708, -.054), (.066, .064, .050), .03)])
WR = [(.600, 0, -.002, .040, .040, .045), (.645, 0, -.002, .106, .074, .080), (.700, 0, 0, .134, .085, .092), (.760, 0, .003, .130, .086, .080), (.815, 0, .007, .118, .088, .066), (.870, 0, .009, .113, .088, .062), (.930, 0, .005, .118, .080, .068), (.990, 0, .001, .130, .076, .077), (1.045, 0, -.004, .142, .073, .080), (1.095, 0, -.010, .136, .063, .074), (1.135, 0, -.012, .098, .052, .062), (1.170, 0, -.014, .060, .044, .048)]
def body(t):
    """t = 1 after a year of training, t = 0 on day one (same bones, thinner everything)"""
    m = lambda a, b: tuple(x * t + y * (1 - t) for x, y in zip(a, b)); L = [(tuple(v * t + v * w * (1 - t) for v, w in zip(c, (.8, 1, .35))), tuple(x * t + x * .62 * (1 - t) for x in r), kk, *q) for c, r, kk, *q in STRONG['lumps']]
    return Human(dict(rows=[m(a, b) for a, b in zip(ROWS, WR)], lumps=L, arm=m((.046, .038, .037, .027), (.0265, .0235, .0245, .0205)), bic=m((.034, .068, .032), (.019, .066, .0185)), delt=.063 * t + .036 * (1 - t), leg=m((.082, .053, .050, .032), (.056, .041, .038, .0255)), calf=.044 * t + .028 * (1 - t), neck=m((.066, .060), (.050, .048)), trap=.038 * t + .024 * (1 - t)))
H = body(1.); C = Cast('hero', H); fb = H.body(); thin = [body(x).body() for x in (.66, .33, 0.)]; J = H.J
# ---------- blue shorts ----------
Hp, Kn = J['thighL'], J['shinL']; dT = nrm(Kn - Hp); hemP = Hp + dT * .205; WY = .812; tor = union([q for q, _, _ in H.g['torso']], .03); hemC = V(.101, .455, .004); dS_ = nrm(hemC - (Hp + V(.006, .01, 0)))
def leg(q):
    m = (lambda f: f) if q > 0 else mirror; a = Hp + V(.006, .010, 0); c = m(rcone(a, hemC, .098, .0885)); cut = m(plane(V(.1, .497, 0), V(.10, -1, 0))); hole = m(rcone(a + V(.004, 0, 0), hemC + V(.004, 0, 0), .087, .0790)); deep = m(plane(V(.1, .509, 0), V(0, 1, 0))); return inter(c, cut, k=.005), inter(hole, deep, k=.003)
(LA, HA), (LB, HB) = leg(1), leg(-1); top = lambda P: smax(tor(P) - .013, P[:, 1] - WY - .10 * P[:, 2], .006); wedge = lambda P: np.abs(P[:, 0]) - np.clip((.566 - P[:, 1]) / .070, 0, 2) * .013 + np.maximum(P[:, 1] - .566, 0)
def fs(P):
    d = smax(smin(smin(LA(P), LB(P), .055), smax(top(P), .590 - P[:, 1], .03), .035), P[:, 1] - WY - .10 * P[:, 2], .006); d = smax(d, .4965 - P[:, 1] + .0 * P[:, 0], .004); d = smax(d, -wedge(P), .007); return smax(smax(d, -HA(P), .003), -HB(P), .003)
wsh = [(q, b, k) for q, b, k in H.g['torso'][:1]] + [(q, BI['thigh' + sd], k) for sd in 'LR' for q, _, k in H.g['leg' + sd][:2]]
roomL = rcone(Hp + V(.010, .010, 0), hemC + V(.004, 0, 0), .0815, .0735); roomR = mirror(roomL); fb0 = fb
def fb(P):
    """the thighs stay a few millimetres inside the leg openings of the shorts"""
    d = fb0(P); y = P[:, 1]
    if y.max() < .44 or y.min() > .70: return d
    w = ss(.450, .492, y) * (1 - ss(.56, .64, y)); return smax(d, np.minimum(roomL(P), roomR(P)) * w - .06 * (1 - w), .008)
def WS(P):
    """how the cloth follows the bones: the waist goes with the belly, each leg of the shorts only with its own thigh"""
    W = H.weights(P, wsh, .026); y = P[:, 1]; up = 1 - ss(.735, .795, y); low = ss(.545, .605, y); a, b = BI['thighL'], BI['thighR']; W[:, a] *= up * np.where(P[:, 0] < 0, low, 1); W[:, b] *= up * np.where(P[:, 0] > 0, low, 1); return W / W.sum(1, keepdims=True)
def WB(P):
    """the skin: at the waist it moves exactly like the cloth on top of it, so it never pokes through"""
    W = H.weights(P, ALL); W /= W.sum(1, keepdims=True); k = ((1 - ss(WY + .005, WY + .06, P[:, 1])) * ss(.600, .66, P[:, 1]) * (1 - ss(.24, .28, np.abs(P[:, 0]))))[:, None]; return W * (1 - k) + WS(P) * k
def flat(P, N):
    """no dark patch between the legs and no ragged band under the hem: those faces never look further down than this"""
    N = N.copy(); kx = ss(.22, .5, np.abs(N[:, 2])) * (1 - ss(.075, .105, np.abs(P[:, 0]))) * (1 - ss(.60, .64, P[:, 1])); N[:, 0] *= 1 - .85 * kx; front = ss(-.02, .04, P[:, 2]); hem = 1 - ss(.497, .512, P[:, 1]); side = np.sign(P[:, 2])[:, None]; far_ = ss(.004, .022, np.abs(P[:, 2] - .004)); k = np.maximum(np.maximum(front, hem), far_); N[:, 1] = np.maximum(N[:, 1], -.12 * k - (1 - k)); c = far_ * (1 - ss(.05, .09, np.abs(P[:, 0]))) * ss(.545, .562, P[:, 1]) * (1 - ss(.67, .71, P[:, 1])); return N * (1 - c[:, None]) + (V(0, .06, 0) + V(0, 0, 1.) * side) * c[:, None]
# ---------- skin ----------
box = ((-.66, -.012, -.17), (.66, 1.30, .22)); SK = '#fbf7f2'
def chest_(P, N):
    """no shadow spot under the chest: the ink line already draws it"""
    N = N.copy(); k = (1 - ss(.13, .17, np.abs(P[:, 0]))) * ss(.925, .950, P[:, 1]) * (1 - ss(1.01, 1.04, P[:, 1])) * ss(.02, .05, P[:, 2]); N[:, 1] = np.maximum(N[:, 1], .02 * k - (1 - k))
    # the back is shaded like one smooth barrel: no stray shadow spots under the shoulder blades (the ink lines draw the muscles)
    q = (.80 * ss(.015, .045, -P[:, 2]) * ss(.70, .75, P[:, 1]) * (1 - ss(1.00, 1.07, P[:, 1])) * (1 - ss(.125, .165, np.abs(P[:, 0]))))[:, None]; B = np.stack([P[:, 0] / .15 ** 2, np.full(len(P), .25), P[:, 2] / .095 ** 2], 1); B /= np.linalg.norm(B, axis=1, keepdims=True); return N * (1 - q) + B * q
C.part('body', fb, box, .0042, SK, WB, keep=.42, morph=thin, kind='skin', calm=.013, nfix=chest_, hide=lambda P: np.maximum(np.maximum(fs(P) - .006, .5065 - P[:, 1]), P[:, 1] - WY + .014 - .10 * P[:, 2]), thinfix=lambda P: ss(.075, .105, np.abs(P[:, 0])) * (1 - ss(.23, .27, np.abs(P[:, 0]))) * ss(.92, .97, P[:, 1]) * (1 - ss(1.09, 1.13, P[:, 1])))
# ---------- head: the same outline as the 2.5D guy, turned into a real 3D ball (1 drawing unit = 5.7 mm) ----------
U = .0057; HF = [(0, 47.5), (25.6, 47.5), (45.8, 26.5), (45.8, 0.5), (45.8, -22.5), (27.5, -44.5), (0, -44.5)]   # white oval, a little narrower at the chin
bz = lambda p, u: ((1 - u) ** 3)[:, None] * p[0] + (3 * u * (1 - u) ** 2)[:, None] * p[1] + (3 * u * u * (1 - u))[:, None] * p[2] + (u ** 3)[:, None] * p[3]
u = np.linspace(0, 1, 80); A = [np.array(HF[i:i + 4], float) for i in (0, 3)]; prof = np.concatenate([bz(A[0], u), bz(A[1], u)[1:]]) * U; prof[:, 0] = np.maximum(prof[:, 0], 0)
P, N, F = revolve(prof, 128, 88, J['hc']); C.raw('head', P, N, F, BI['head'], SK, kind='head')
BL = '#2f6fd0'; C.part('shorts', fs, ((-.24, .44, -.17), (.24, .86, .19)), .0032, BL, WS, keep=.4, kind='cloth', calm=.012, nfix=flat, hb=[.5035, WY - .008, .10])
# ---------- ink lines ----------
sk = dict(f=fb, W=ALL, morph=thin); LN = '#4a3d63'
def L(p, w=1., need=0., n=14, both=True, **k): C.stroke(p, fb, WB, w, n, col=LN, morph=thin, need=need, both=both, **k)
L([(.012, 1.108, .10), (.060, 1.112, .09), (.115, 1.116, .07), (.158, 1.118, .04)], 1.0)                                                                  # collar bones
L([(.008, .990, .13), (.045, .977, .13), (.095, .986, .12), (.140, 1.012, .09)], 1.35, .30); L([(0, 1.075, .12), (0, 1.03, .13), (0, .985, .13)], .8, .35, both=False)  # chest
L([(0, .962, .13), (0, .925, .13), (0, .880, .13)], .8, .45, both=False); L([(.010, .938, .13), (.036, .943, .13), (.060, .938, .12)], .75, .5); L([(.010, .898, .13), (.034, .902, .13), (.056, .897, .12)], .75, .5); L([(-.0075, .853, .13), (0, .848, .13), (.0075, .853, .13)], 1.1, both=False)   # belly
L([(.128, .846, .06), (.110, .826, .09), (.092, .815, .11)], .95, .25)                                                                                      # hip line
L([(.118, .962, .09), (.136, .950, .07), (.150, .945, .05)], .7, .6); L([(.112, .930, .09), (.130, .917, .07), (.143, .912, .05)], .7, .6)                 # ribs
L([(0, 1.09, -.13), (0, 1.00, -.12), (0, .92, -.10), (0, .850, -.09)], 1.1, both=False)                                                                      # spine
L([(.048, 1.088, -.12), (.040, 1.045, -.12), (.058, .998, -.12), (.098, .990, -.11)], 1.1, .1); L([(.140, 1.075, -.09), (.150, 1.035, -.08), (.143, .990, -.08)], .9, .4)    # shoulder blades
L([(.030, .850, -.09), (.037, .838, -.09)], .9)                                                                                                               # dimples
S, E, W_ = J['armL'], J['foreL'], J['handL']; dA = H.dA; HL = H.hl; X = H.HF[:, 0]; Zf = V(0, 0, 1); at = lambda b, t, x, z: b + dA * t + X * x + Zf * z   # x: + = inner side, z: + = front
L([at(S, .070, -.03, .05), at(S, .092, .0, .06), at(S, .094, .03, .05)], .95, .30); L([at(S, .072, -.03, -.05), at(S, .094, .0, -.06)], .85, .35)            # shoulder cap
L([at(S, .205, .022, .035), at(S, .180, .034, .030), at(S, .150, .038, .026)], .85, .30); L([at(E, -.004, .028, .034), at(E, .004, .010, .042), at(E, .002, -.014, .038)], .9)   # biceps, elbow crease
L([at(E, -.012, -.02, -.04), at(E, .004, 0, -.045), at(E, -.008, .02, -.04)], .9); L([at(E, .030, -.012, .045), at(E, .075, -.004, .040), at(E, .120, .000, .034)], .75, .35)   # elbow back, forearm
L([at(W_, -.004, .012, .024), at(W_, -.001, .024, .008)], .7)                                                                                                 # wrist
for z in (.0335, .0112, -.0112, -.0325): L([HL(-.030, .083 if abs(z) < .03 else .078, z + .0065), HL(-.034, .088 if abs(z) < .03 else .082, z), HL(-.030, .083 if abs(z) < .03 else .078, z - .0065)], .75, n=8)   # knuckles
L([HL(.030, .030, .006), HL(.032, .055, .012), HL(.030, .074, .030)], .8, n=12); L([HL(.030, .064, -.036), HL(.032, .058, -.010), HL(.030, .066, .016)], .7, n=12)   # palm
for k in FING:                                                                                                                                                # finger joints + nails
    d = H.FD[k]; sd = nrm(np.cross(d, X)); 
    for j in ('2', '3'):
        if k == 'th' and j == '2': continue
        p = J[k + j + 'L']; L([p - X * .02 + sd * .0055, p - X * .021, p - X * .02 - sd * .0055], .55, n=6)
    e, b = J[k + 'eL'], J[k + '3L']; r = (.0068 if k != 'th' else .0085) * 1.12; B_ = X if k != 'th' else nrm(X * .75 - Zf * .4 ); q = b + (e - b) * .52; tp = b + (e - b) * 1.04
    L([tp - B_ * .012 + sd * r * .72, (q + tp) / 2 - B_ * .016 + sd * r * .82, q - B_ * .018 + sd * r * .5, q - B_ * .018 - sd * r * .5, (q + tp) / 2 - B_ * .016 - sd * r * .82, tp - B_ * .012 - sd * r * .72], .5, n=16)
Kn, An = J['shinL'], J['footL']
L([(Kn[0] - .030, .408, .06), (Kn[0] - .018, .424, .07), (Kn[0] + .010, .427, .07), (Kn[0] + .030, .414, .06)], 1.0); L([(Kn[0] - .024, .362, .06), (Kn[0], .350, .07), (Kn[0] + .024, .360, .06)], 1.0)   # knee
L([(Kn[0] - .036, .470, .05), (Kn[0] - .030, .435, .06)], .8, .3); L([(Kn[0] - .024, .392, -.06), (Kn[0], .386, -.06), (Kn[0] + .024, .392, -.06)], .9)                                                      # quad, back of the knee
L([(Kn[0] + .004, .330, -.07), (Kn[0] + .004, .280, -.07), (Kn[0] - .004, .232, -.06)], 1.0, .15); L([(Kn[0] + .040, .300, -.03), (Kn[0] + .034, .240, -.02)], .8, .3)                                       # calf
L([(An[0] + .034, .094, -.018), (An[0] + .036, .083, -.010), (An[0] + .034, .074, -.018)], .9, n=8); L([(An[0] - .034, .100, -.014), (An[0] - .036, .088, -.006), (An[0] - .034, .078, -.014)], .9, n=8)       # ankles
TOES = ((-.028, .128, .040, .0155), (-.0045, .133, .036, .0112), (.0125, .129, .032, .0104), (.0275, .121, .027, .0098), (.0405, .110, .023, .0092))
for (x, z, l, r), (x2, z2, l2, r2) in zip(TOES, TOES[1:]): m = An[0] + (x + r + x2 - r2) / 2; f = An[2] + min(z + l, z2 + l2); L([(m, .012, f + .004), (m, .020, f - .003), (m - .001, .035, f - .014), (m - .002, .045, f - .030)], .85, n=12)   # between the toes
c = V(An[0] - .0285, .04, An[2] + .128 + .038); L([c + V(-.0085, -.004, .006), c + V(-.008, 0, -.004), c + V(.008, 0, -.004), c + V(.0085, -.004, .006)], .55, n=10)   # big toe nail
def S_(p, w=1., both=True, n=16): C.stroke(p, fs, WS, w, n, col='#132f66', both=both)
a = np.linspace(0, np.pi, 24); wb = lambda y: [(np.sin(t) * .20, y + .10 * np.cos(t) * .10, np.cos(t) * .16) for t in a]
S_(wb(WY - .030), 1.1, n=30)                                                                                                                                    # waistband
E_ = lambda p, both=True, n=60: C.stroke(p, fs, WS, 1.35, n, col='#120d18', taper=0, both=both)
def edge(P, yf):
    """walk a ring of points onto the cloth at exactly the height of its cut edge"""
    P = np.asarray(P, float)
    for _ in range(8): P = project(fs, P, 2); P[:, 1] = yf(P)
    return P
E_(edge([(max(.0165, .101 + math.sin(t) * .13), .4985, .004 + math.cos(t) * .13) for t in np.linspace(-1.12, math.pi + 1.12, 60)], lambda P: np.maximum(.4965, .497 + .10 * (np.abs(P[:, 0]) - .1)) + .0014))   # hem edge
E_(edge([(math.sin(t) * .19, WY, math.cos(t) * .15) for t in np.linspace(0, math.pi, 50)], lambda P: WY + .10 * P[:, 2] - .0030))                                                      # waist edge
hm = lambda up: [(max(.018, .101 + math.sin(t) * .13), .497 + up + .010 * math.sin(t), .004 + math.cos(t) * .13) for t in np.linspace(-1.9, 2.25, 22)]; S_(hm(.015), .75, n=40)                 # hem stitching
S_([(0, .776, .12), (.001, .735, .12), (.002, .690, .12)], 1.0, both=False); S_([(0, .776, -.13), (0, .72, -.13), (0, .665, -.12)], .9, both=False)              # front and back seam
S_([(.008, .672, .12), (.040, .690, .12), (.072, .698, .12)], .9); S_([(.010, .652, .11), (.038, .655, .12), (.060, .646, .12)], .8); S_([(.160, .775, .0), (.182, .70, .0), (.196, .62, .0), (.204, .53, .0)], .8); S_([(.070, .520, .12), (.078, .565, .12), (.066, .605, .12)], .75); S_([(.140, .515, .08), (.150, .550, .08)], .6)  # folds, side seam
S_([(.020, .640, -.12), (.060, .626, -.12), (.105, .640, -.11)], .9)                                                                                             # under the seat
C.save(OUT, dict(height=1.75, headR=45.8 * U, unit=U, label='YOU')); print('done in', round(time.time() - t0, 1), 's')
