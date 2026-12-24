# human.py: a parametric anime body (skeleton + muscles + hands + bare feet) and the writer that turns parts into a small file for the browser
import json, os, time
from sdf import *
FING = ('th', 'ix', 'md', 'rg', 'pk')
BONES = ['pelvis', 'spine', 'chest', 'neck', 'head'] + [b + s for s in 'LR' for b in ('cla', 'arm', 'fore', 'tw', 'hand', 'thigh', 'shin', 'foot', 'toe')] + [f + n + s for s in 'LR' for f in FING for n in '123']
BI = {b: i for i, b in enumerate(BONES)}; NW = len(BONES) + 24
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
flip = lambda v: np.asarray(v, float) * V(-1, 1, 1)
BASE = dict(ank=.080, knee=.385, hip=.70, waist=.85, chest=.965, shY=1.095, shX=.198, neckY=1.165, headY=1.25, hc=1.507, hipX=.078, legX=.020, ua=.232, fa=.210, ang=42., hs=1.12, ft=1.0,
            arm=(.046, .038, .037, .027), bic=(.034, .068, .032), delt=.061, leg=(.082, .053, .050, .032), calf=.044, foot=.235, fw=1.0, neck=(.066, .060), trap=.038, shoe=False)
class Human:
    """K holds the measurements (metres). s.g[name] = list of (shape, bone or weight function, blend)"""
    def __init__(s, K):
        s.K = K = {**BASE, **K}; a = math.radians(K['ang']); s.J = J = {}; s.dA = dA = V(math.sin(a), -math.cos(a), 0)
        J.update(pelvis=V(0, K['hip'] + .04, 0), spine=V(0, K['waist'], 0), chest=V(0, K['chest'], 0), neck=V(0, K['neckY'], -.008), head=V(0, K['headY'], .004), hc=V(0, K['hc'], .004)); sh = V(K['shX'], K['shY'], -.006)
        L = dict(cla=V(.03, K['shY'] + .01, 0), arm=sh, fore=sh + dA * K['ua'], tw=sh + dA * (K['ua'] + K['fa'] * .5), hand=sh + dA * (K['ua'] + K['fa']), thigh=V(K['hipX'], K['hip'], 0), shin=V(K['hipX'] + K['legX'] * .6, K['knee'], .006), foot=V(K['hipX'] + K['legX'], K['ank'], -.014)); FL = K['foot']; L['toe'] = V(L['foot'][0] + .004, .026, L['foot'][2] + FL * .56)
        h = K['hs']; s.HF = HF = frame(dA, (0, 0, 1)); W = L['hand']; hl = s.hl = lambda x, y, z: W + HF @ V(x, y, z) * h   # hand space: x = out of the palm, y = to the fingertips, z = thumb side
        F = {'th': ((.006, .016, .026), (.30, .62, .72), (.040, .031, .026)), 'ix': ((0, .087, .0335), (.02, 1, .13), (.040, .024, .021)), 'md': ((-.002, .092, .0112), (.02, 1, .03), (.044, .027, .022)), 'rg': ((0, .088, -.0112), (.02, 1, -.08), (.040, .025, .021)), 'pk': ((.003, .079, -.0325), (.03, 1, -.20), (.031, .019, .019))}; s.FD = {}
        for k, (o, d, l) in F.items():
            d = HF @ nrm(V(*d)); s.FD[k] = d; p = hl(*o); 
            for i in range(3): L[k + '123'[i]] = p; p = p + d * l[i] * h
            L[k + 'e'] = p
        for k, v in L.items(): J[k + 'L'] = v; J[k + 'R'] = flip(v)
        s.g = {}; ua1, ua2, el, wr = K['arm']; t1, t2, kn, an = K['leg']; ych = [K['hip'] + .04, K['waist'] - .01, K['chest'] + .02]
        def wt(P): y = P[:, 1]; a = ss(ych[0], ych[1] + .02, y); b = ss(ych[1] + .01, ych[2] + .03, y); return {BI['pelvis']: 1 - a, BI['spine']: a * (1 - b), BI['chest']: a * b}
        s.g['torso'] = [(loft(K['rows']), wt, .03)]
        for c, r, kk, *rot in K.get('lumps', []):
            for q in ((1, -1) if abs(c[0]) > 1e-6 else (1,)):
                R = frame(V(*rot[0]) * V(q, 1, 1), V(*rot[1]) * V(q, 1, 1)) if rot else None; s.g['torso'].append((ell(V(*c) * V(q, 1, 1), r, R), wt, kk))
        nk = [(rcone((0, K['neckY'] - .06, -.016), (0, K['headY'] + .03, .004), *K['neck']), lambda P: (lambda u: {BI['chest']: 1 - u, BI['neck']: u})(ss(K['neckY'] - .03, K['neckY'] + .03, P[:, 1])), .035)]
        for q, sd in ((1, 'L'), (-1, 'R')):
            m = (lambda f: f) if q > 0 else mirror; b = lambda n, sd=sd: BI[n + sd]; S, E, W_ = L['arm'], L['fore'], L['hand']; tr = K['trap']
            nk.append((m(rcone((.012, K['neckY'] + .010, -.024), S * V(.80, 1, 1) + V(0, .010, -.012), tr, tr * .85)), (lambda c, d: (lambda P: {c: 1 - ss(.05, .15, np.abs(P[:, 0])), d: ss(.05, .15, np.abs(P[:, 0]))}))(BI['chest'], b('cla')), .035))
            bx, by, bz = K['bic']; UA = HF; EE, WW = (E, W_) if q > 0 else (flip(E), flip(W_)); ax = (WW - EE) / ((WW - EE) @ (WW - EE)); fw = (lambda EE, ax, i, j: (lambda P: (lambda u: {i: 1 - u, j: u})(ss(.30, .95, (P - EE) @ ax))))(EE, ax, b('fore'), b('tw'))
            s.g['arm' + sd] = [(m(ell(S + dA * .030 + V(.003, .004, 0), (K['delt'] * .92, K['delt'] * 1.14, K['delt']), UA)), b('arm'), .02), (m(rcone(S, E, ua1, ua2)), b('arm'), .02), (m(ell(S + dA * K['ua'] * .54 + V(0, 0, .013), (bx, by, bz), UA)), b('arm'), .016), (m(ell(S + dA * K['ua'] * .46 + V(0, 0, -.016), (bx * .95, by * 1.12, bz), UA)), b('arm'), .016),
                (m(rcone(E, W_, el, wr)), fw, .018), (m(ell(E + dA * K['fa'] * .27 + V(.004, .004, .005), (el * 1.03, K['fa'] * .33, el * 1.12), UA)), fw, .018)]
            fr = K['ft'] * h; H = [(m(rcone(W_ - dA * .010, hl(0, .028, 0), wr * .98, .024 * h)), b('hand'), .014), (m(rbox(hl(0, .048, .0005), V(.0140, .046, .0425) * h, .013 * h, HF)), b('hand'), .014), (m(ell(hl(.008, .034, .024), V(.014, .030, .019) * h, HF)), b('hand'), .012), (m(ell(hl(.006, .036, -.022), V(.012, .032, .016) * h, HF)), b('hand'), .010)]
            RR = {'th': (.0135, .0118, .0112, .0088), 'ix': (.0100, .0096, .0088, .0074), 'md': (.0102, .0097, .0089, .0075), 'rg': (.0100, .0094, .0086, .0072), 'pk': (.0090, .0083, .0076, .0064)}
            for k in FING:
                r = RR[k]
                for i in range(3): H.append((m(rcone(L[k + '123'[i]], L[k + ('23e'[i])], r[i] * fr, r[i + 1] * fr)), b(k + '123'[i]), ((.014, .003, .002) if k == 'th' else (.007, .002, .002))[i]))
            s.g['hand' + sd] = H; Hp, Kn, An = L['thigh'], L['shin'], L['foot']; dT = nrm(Kn - Hp); dS = nrm(An - Kn); cf = K['calf']
            s.g['leg' + sd] = [(m(rcone(Hp + V(0, .01, 0), Kn, t1, t2)), b('thigh'), .03), (m(ell(Hp + (Kn - Hp) * .45 + V(.006, 0, .016), (t1 * .88, .135, t1 * .82), frame(-dT, (0, 0, 1)))), b('thigh'), .03), (m(ell(Kn + V(0, .004, kn * .42), (kn * .70, .036, kn * .66))), b('shin'), .02), (m(rcone(Kn, An, kn, an)), b('shin'), .025), (m(ell(Kn + (An - Kn) * .33 + V(.002, 0, -.018), (cf, .092, cf), frame(-dS, (0, 0, 1)))), b('shin'), .025)]
            A = An; Z = FL / .235; w = K['fw']
            if K['shoe']: s.g['foot' + sd] = [(m(rcone(A, A + V(0, -.035, 0), an * 1.05, an * 1.1)), b('foot'), .02), (m(rbox(A + V(0, -K['ank'] + .036, FL * .20), (.047 * w, .034, FL * .42), .030)), b('foot'), .03), (m(rbox(V(L['toe'][0], .030, L['toe'][2] + FL * .10), (.049 * w, .028, FL * .20), .026)), b('toe'), .03)]
            else:
                f = [(m(rcone(A, A + V(0, -.028, -.006), an * 1.02, an * 1.02)), b('foot'), .02), (m(ell(V(A[0], .034, A[2] - .026 * Z), (.033 * w, .035, .042 * Z))), b('foot'), .025), (m(rcone(A + V(.0, -.018, .016 * Z), V(A[0] - .004, .034, A[2] + .100 * Z), .036, .026)), b('foot'), .03), (m(rbox(V(A[0] + .001, .023, A[2] + .092 * Z), (.043 * w, .021, .048 * Z), .020)), b('foot'), .03), (m(rbox(V(A[0] + .004, .020, A[2] + .030 * Z), (.029 * w, .0185, .062 * Z), .017)), b('foot'), .02)]
                for i, (x, z, l, r) in enumerate(((-.028, .128, .040, .0155), (-.0045, .133, .036, .0112), (.0125, .129, .032, .0104), (.0275, .121, .027, .0098), (.0405, .110, .023, .0092))): f.append((m(rcone(V(A[0] + x * w, .021, A[2] + z * Z - .012), V(A[0] + x * w * 1.06, r + .001, A[2] + (z + l) * Z), r * 1.04, r)), b('toe'), .005))
                s.g['foot' + sd] = f
        s.g['neck'] = nk
    def d(s, P, names):
        a, b = P.min(0), P.max(0); c0, R0 = (a + b) / 2, np.linalg.norm(b - a) / 2; out = None; near = 9.
        for nm, kk in names:
            r = None
            for n in nm:
                for q, _, k in s.g[n]:
                    gap = np.linalg.norm(q.b[0] - c0) - q.b[1] - R0
                    if gap > .06: near = min(near, gap); continue
                    e = q(P); r = e if r is None else smin(r, e, k)
            if r is not None: out = r if out is None else smin(out, r, kk)
        return np.full(len(P), near) if out is None else out
    BODY = [(('torso', 'neck'), 0), (('armL', 'handL'), .035), (('armR', 'handR'), .035), (('legL', 'footL'), .03), (('legR', 'footR'), .012)]
    def body(s): return lambda P: s.d(P, s.BODY)
    def f(s, *n, k=.03): return lambda P: s.d(P, [((x,), k) for x in n])
    def weights(s, P, names, soft=.014):
        pr = [x for n in names for x in s.g[n]] if isinstance(names[0], str) else names; D = np.stack([q(P) for q, _, _ in pr]); E = np.exp(-(D - D.min(0)) / soft); W = np.zeros((len(P), NW))
        for e, (_, b, _) in zip(E, pr):
            if callable(b):
                for i, w in b(P).items(): W[:, i] = np.maximum(W[:, i], e * w)
            else: W[:, b] = np.maximum(W[:, b], e)
        return W
ALL = ('torso', 'neck', 'armL', 'armR', 'handL', 'handR', 'legL', 'legR', 'footL', 'footR')
class Cast:
    """collects parts: meshes, ink strokes; writes name.json + name.bin"""
    def __init__(s, name, H=None): s.name, s.H, s.parts, s.strokes, s.buf, s.n, s.ex = name, H, [], [], [], 0, []
    def bone(s, name, parent, origin): s.ex.append(dict(name=name, parent=parent, o=[round(float(x), 4) for x in origin])); return len(BONES) + len(s.ex) - 1
    def _w(s, W, sm=None):
        W = np.where(W < .02 * W.max(1, keepdims=True), 0, W); I = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, I, 1); w /= w.sum(1, keepdims=True); return I.astype(np.uint8), w.astype(np.float32)
    def _add(s, a): b = np.ascontiguousarray(a).tobytes(); b += b'\0' * (-len(b) % 4); s.buf.append(b); o = s.n; s.n += len(b); return o
    def _W(s, P, W):
        if isinstance(W, int): w = np.zeros((len(P), NW)); w[:, W] = 1; return w
        return W(P) if callable(W) else s.H.weights(P, W)
    def raw(s, name, P, N, F, W, col, morph=None, **o):
        """W: tuple of body groups, a bone index, or a function P -> weight matrix. morph: (P2, N2) the same vertices on the thin body"""
        u = np.unique(F); m = np.full(len(P), -1); m[u] = np.arange(len(u)); P, N, F = P[u], N[u], m[F]; I, w = s._w(s._W(P, W)); d = dict(name=name, nv=len(P), nt=len(F), p=s._add(P.astype(np.float32)), n=s._add(N.astype(np.float32)), i=s._add(I), w=s._add((w * 255 + .5).astype(np.uint8)), t=s._add(F.astype(np.uint32)), col=col, **o)
        if morph: d['p2'] = s._add((morph[0][u] - P).astype(np.float32)); d['n2'] = s._add((morph[1][u] - N).astype(np.float32))
        s.parts.append(d); print(f'{s.name:7s} {name:12s} {len(P):6d} v {len(F):6d} t', flush=True)
    def soft(s, f, P, N, W, e=.011):
        """calmer normals on the big muscles (hands and feet stay crisp), so the flat shadows get simple shapes"""
        w = s._W(P, W); ex = [i for i, b in enumerate(BONES) if b[:-1] in ('hand', 'foot', 'toe') or b[:2] in FING and b[2] in '123']; k = 1 - w[:, ex].sum(1) / np.maximum(w.sum(1), 1e-9); G = grad(far(f), P, e); G /= np.maximum(np.linalg.norm(G, axis=1), 1e-9)[:, None]; N = N * (1 - k[:, None]) + G * k[:, None]; return N / np.linalg.norm(N, axis=1, keepdims=True)
    def even(s, P, N, F, W, it=10):
        """average the normals with the neighbours (not on hands and feet): no crumpled shadow edges in tight corners like the armpit"""
        from scipy.sparse import coo_matrix
        w = s._W(P, W); ex = [i for i, b in enumerate(BONES) if b[:-1] in ('hand', 'foot', 'toe') or b[:2] in FING and b[2] in '123']; k = (1 - w[:, ex].sum(1) / np.maximum(w.sum(1), 1e-9))[:, None]; i = np.concatenate([F[:, 0], F[:, 1], F[:, 2]]); j = np.concatenate([F[:, 1], F[:, 2], F[:, 0]]); A = coo_matrix((np.ones(2 * len(i)), (np.r_[i, j], np.r_[j, i])), shape=(len(P),) * 2).tocsr(); A.data[:] = 1; M = N
        for _ in range(it): M = M + A @ M; M /= np.maximum(np.linalg.norm(M, axis=1, keepdims=True), 1e-9)
        M = N * (1 - k) + M * k; return M / np.linalg.norm(M, axis=1, keepdims=True)
    def part(s, name, f, box, h, col, W, keep=1., hide=None, morph=None, calm=0, even=0, nfix=None, thinfix=None, **o):
        t = time.time(); P, N, F = mesh(f, *box, h, keep=keep)
        if calm: N = s.soft(f, P, N, W, calm)
        if even: N = s.even(P, N, F, W, even)
        if nfix: N = nfix(P, N); N /= np.linalg.norm(N, axis=1, keepdims=True)
        if hide is not None: d = hide(P) < 0; F = F[~d[F].all(1)]
        mo = None
        if morph is not None:
            Q = P
            for g in morph: Q = project(g, Q, 5)
            M = grad(far(morph[-1]), Q); M /= np.maximum(np.linalg.norm(M, axis=1), 1e-9)[:, None]; M = s.soft(morph[-1], Q, M, W, calm * 1.5) if calm else M
            if thinfix: k = thinfix(P)[:, None]; M = M * (1 - k) + s.even(P, M, F, W, 24) * k; M /= np.maximum(np.linalg.norm(M, axis=1, keepdims=True), 1e-9)
            mo = (Q, M)
        s.raw(name, P, N, F, W, col, mo, **o); print('   ', round(time.time() - t, 1), 's'); return P, N, F
    def stroke(s, pts, f, W, w=1., n=14, lift=.0010, col=None, taper=1., morph=None, need=0., both=True):
        """an ink line drawn on the surface f through the given points (both=True: also mirrored). need: only shows when the body is this strong"""
        for q in ((1, -1) if both else (1,)):
            A = np.asarray(pts, float) * V(q, 1, 1); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))]; t /= t[-1]; P = np.stack([PchipInterpolator(t, A[:, i])(np.linspace(0, 1, n)) for i in range(3)], 1); P = project(f, P); N = grad(f, P); N /= np.linalg.norm(N, axis=1, keepdims=True); I, k = s._w(s._W(P, W)); d = dict(n=n, i=s._add(I), w=s._add((k * 255 + .5).astype(np.uint8)), lw=w, col=col, taper=taper, need=need)
            Q = P
            if morph is not None:
                for g in morph: Q = project(g, Q, 5)
                M = grad(morph[-1], Q); M /= np.linalg.norm(M, axis=1, keepdims=True); d['p2'] = s._add((Q + M * lift - P - N * lift).astype(np.float32))
            d['p'] = s._add((P + N * lift).astype(np.float32)); d['m'] = s._add(N.astype(np.float32)); s.strokes.append(d)
    def save(s, out, meta={}):
        os.makedirs(out, exist_ok=True); open(f'{out}/{s.name}.bin', 'wb').write(b''.join(s.buf)); J = {k: [round(float(x), 5) for x in v] for k, v in (s.H.J if s.H else {}).items()}
        json.dump(dict(name=s.name, bones=BONES, joints=J, ex=s.ex, dA=list(map(float, s.H.dA)) if s.H else None, parts=s.parts, strokes=s.strokes, **meta), open(f'{out}/{s.name}.json', 'w')); print(s.name, 'saved', s.n // 1024, 'KB')
def revolve(prof, n=112, m=72, c=(0, 0, 0)):
    """a smooth ball-like shape from a side profile [(radius, y)...] (top to bottom)"""
    A = np.asarray(prof, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(A, axis=0).T))]; t /= t[-1]; u = np.linspace(0, 1, m); r = np.interp(u, t, A[:, 0]); y = np.interp(u, t, A[:, 1]); dr, dy = np.gradient(r, u), np.gradient(y, u); L = np.hypot(dr, dy); nr, ny = -dy / L, dr / L; r[0] = r[-1] = 0; nr[0] = nr[-1] = 0; ny[0], ny[-1] = 1, -1
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); P = np.stack([r[:, None] * np.sin(a), np.repeat(y[:, None], n, 1), r[:, None] * np.cos(a)], -1).reshape(-1, 3) + np.asarray(c, float); N = np.stack([nr[:, None] * np.sin(a), np.repeat(ny[:, None], n, 1), nr[:, None] * np.cos(a)], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); q = lambda i, j: i * n + j % n; F = np.concatenate([np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1)], -1).reshape(-1, 3), np.stack([q(i, j), q(i + 1, j + 1), q(i, j + 1)], -1).reshape(-1, 3)]); return P, N, F

U = .0057; HEAD_PROF = [(0, 47.5), (25.6, 47.5), (45.8, 26.5), (45.8, 0.5), (45.8, -22.5), (27.5, -44.5), (0, -44.5)]   # everyone shares the round head of the Shorts guy
def headball(C, hc, col, **o):
    bz = lambda p, u: ((1 - u) ** 3)[:, None] * p[0] + (3 * u * (1 - u) ** 2)[:, None] * p[1] + (3 * u * u * (1 - u))[:, None] * p[2] + (u ** 3)[:, None] * p[3]; u = np.linspace(0, 1, 80); A = [np.array(HEAD_PROF[i:i + 4], float) for i in (0, 3)]; prof = np.concatenate([bz(A[0], u), bz(A[1], u)[1:]]) * U; prof[:, 0] = np.maximum(prof[:, 0], 0)
    P, N, F = revolve(prof, 128, 88, hc); C.raw('head', P, N, F, BI['head'], col, kind='head', **o)
def near(fs, k):
    """union of many small shapes that skips the ones far away (each shape needs its .b sphere)"""
    def f(P):
        a, b = P.min(0), P.max(0); c0, R0 = (a + b) / 2, np.linalg.norm(b - a) / 2; d = None; m = 9.
        for q in fs:
            gap = np.linalg.norm(q.b[0] - c0) - q.b[1] - R0
            if gap > .05: m = min(m, gap); continue
            e = q(P); d = e if d is None else smin(d, e, k)
        return np.full(len(P), m) if d is None else d
    return f
def lock(pts, r, n=6):
    """a tapered curved strand through the points"""
    A = np.asarray(pts, float); t = np.linspace(0, 1, len(A)); u = np.linspace(0, 1, n + 1); Q = np.stack([PchipInterpolator(t, A[:, i])(u) for i in range(3)], 1); R = np.interp(u, np.linspace(0, 1, len(r)), r); return [rcone(Q[i], Q[i + 1], R[i], R[i + 1]) for i in range(n)]
def sweep(Q, wx, wy, side, n=22):
    """a closed ribbon along the points Q: half width wx, half thickness wy"""
    Q = np.asarray(Q, float); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); S = np.cross(np.cross(T, np.asarray(side, float)), T); S /= np.linalg.norm(S, axis=1, keepdims=True); B = np.cross(T, S); a = np.linspace(0, 2 * np.pi, n, endpoint=False); wx, wy = [np.broadcast_to(np.asarray(w, float), len(Q))[:, None, None] for w in (wx, wy)]
    P = Q[:, None] + S[:, None] * wx * np.cos(a)[None, :, None] + B[:, None] * wy * np.sin(a)[None, :, None]; N = S[:, None] * np.cos(a)[None, :, None] / np.maximum(wx, 1e-4) + B[:, None] * np.sin(a)[None, :, None] / np.maximum(wy, 1e-4); N /= np.linalg.norm(N, axis=2, keepdims=True); m = len(Q); i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); q = lambda i, j: i * n + j % n
    F = np.concatenate([np.stack([q(i, j), q(i, j + 1), q(i + 1, j + 1)], -1).reshape(-1, 3), np.stack([q(i, j), q(i + 1, j + 1), q(i + 1, j)], -1).reshape(-1, 3)]); P = np.concatenate([P.reshape(-1, 3), Q[[0, -1]]]); N = np.concatenate([N.reshape(-1, 3), [-T[0], T[-1]]]); k = m * n
    F = np.concatenate([F, [(k, (j + 1) % n, j) for j in range(n)], [(k + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n) for j in range(n)]]); a_ = P[F]; fn = np.cross(a_[:, 1] - a_[:, 0], a_[:, 2] - a_[:, 0]); return P, N, (F[:, ::-1] if ((fn * N[F].mean(1)).sum(1) < 0).mean() > .5 else F)
