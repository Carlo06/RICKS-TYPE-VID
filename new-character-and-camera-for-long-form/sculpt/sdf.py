# sdf.py: shapes, clothes and skin weights for the long-form anime cast. Metres, y up, the character faces +z, its left side is +x.
import numpy as np, math
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes
V = lambda *a: np.array(a, float)
nrm = lambda v: v / np.linalg.norm(v)
def frame(y, z):
    """matrix with columns x, y, z from a main axis y and a rough z"""
    y = nrm(np.asarray(y, float)); z = np.asarray(z, float); z = nrm(z - y * (z @ y)); return np.stack([np.cross(y, z), y, z], 1)
# ---------- shapes: each returns f(P) -> distance ----------
def rcone(a, b, r1, r2):
    a, b = np.asarray(a, float), np.asarray(b, float); ba = b - a; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1 / l2
    def f(P):
        pa = P - a; y = pa @ ba; z = y - l2; t = pa * l2 - ba * y[:, None]; x2 = (t * t).sum(1); y2 = y * y * l2; z2 = z * z * l2; k = np.sign(rr) * rr * rr * x2
        return np.where(np.sign(z) * a2 * z2 > k, np.sqrt(x2 + z2) * il2 - r2, np.where(np.sign(y) * a2 * y2 < k, np.sqrt(x2 + y2) * il2 - r1, (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1))
    f.b = ((a + b) / 2, math.sqrt(l2) / 2 + max(r1, r2)); return f
def ell(c, r, R=None):
    c, r = np.asarray(c, float), np.asarray(r, float)
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
    f.b = (c, float(r.max())); return f
def rbox(c, h, rad, R=None):
    c, h = np.asarray(c, float), np.asarray(h, float) - rad
    def f(P):
        q = P - c
        if R is not None: q = q @ R
        q = np.abs(q) - h; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - rad
    f.b = (c, float(np.linalg.norm(h) + rad)); return f
def torus(c, axis, R, r, sx=1.):
    c = np.asarray(c, float); a = nrm(np.asarray(axis, float))
    def f(P): q = P - c; h = q @ a; w = np.linalg.norm(q - h[:, None] * a, axis=1); return np.hypot(w - R, h / sx) - r
    return f
def loft(rows, n=2.2):
    """body made of rounded slices. rows: (y, cx, cz, half width, front depth, back depth[, n])"""
    A = np.array([list(r) + ([n] if len(r) == 6 else []) for r in rows], float); y = A[:, 0]; ys = np.linspace(y[0], y[-1], 600); T = PchipInterpolator(y, A[:, 1:])(ys)
    def f(P):
        cx, cz, w, df, db, e = [np.interp(P[:, 1], ys, T[:, i]) for i in range(6)]; w = np.maximum(w, 1e-4); dz = P[:, 2] - cz; s = np.clip(dz / .03 + .5, 0, 1); dd = np.maximum(db + (df - db) * s * s * (3 - 2 * s), 1e-4)
        x = np.abs(P[:, 0] - cx) / w; z = np.abs(dz) / dd; k = (x ** e + z ** e) ** (1 / e); d = (k - 1) * np.minimum(w, dd); oy = np.maximum(np.maximum(y[0] - P[:, 1], P[:, 1] - y[-1]), 0); return np.where(oy > 0, np.hypot(np.maximum(d, 0), oy), d)
    f.b = (np.array([0, (y[0] + y[-1]) / 2, 0.]), float(np.hypot((y[-1] - y[0]) / 2, np.abs(A[:, 1:]).max() + .02))); return f
def plane(p, n):
    """inside = behind the plane"""
    p, n = np.asarray(p, float), nrm(np.asarray(n, float)); return lambda P: (P - p) @ n
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def union(fs, k=.02):
    def f(P):
        d = None
        for q in fs: e = q(P); d = e if d is None else smin(d, e, k)
        return d
    return f
off = lambda f, t: (lambda P: f(P) - t)
inter = lambda *fs, k=.004: (lambda P: __import__('functools').reduce(lambda a, b: smax(a, b, k), [q(P) for q in fs]))
sub = lambda f, g, k=.004: (lambda P: smax(f(P), -g(P), k))
def mirror(f):
    g = lambda P: f(P * np.array([-1., 1, 1]))
    if hasattr(f, 'b'): g.b = (f.b[0] * np.array([-1., 1, 1]), f.b[1])
    return g
# ---------- meshing ----------
def blocks(P, c=.09):
    k = np.floor(P / c).astype(int); k -= k.min(0); k = k[:, 0] * 1000000 + k[:, 1] * 1000 + k[:, 2]; o = np.argsort(k, kind='stable'); cut = np.r_[0, np.flatnonzero(np.diff(k[o])) + 1, len(o)]; return [o[i:j] for i, j in zip(cut[:-1], cut[1:])]
def far(f):
    """evaluate a big cloud of points block by block, so shapes that are far away are skipped"""
    def g(P):
        if len(P) < 400: return f(P)
        out = np.empty(len(P))
        for q in blocks(P): out[q] = f(P[q])
        return out
    return g
def grad(f, P, e=.0015):
    g = np.empty_like(P)
    for i in range(3): d = np.zeros(3); d[i] = e; g[:, i] = f(P + d) - f(P - d)
    return g / (2 * e)
def mesh(f, lo, hi, h, smooth=2, b=8, keep=1.):
    """marching cubes that only looks near the surface. keep < 1: fewer triangles, same shape"""
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); nb = np.ceil((hi - lo) / (h * b)).astype(int); n = nb * b + 1
    C = np.stack(np.meshgrid(*[lo[i] + h * b * (np.arange(nb[i]) + .5) for i in range(3)], indexing='ij'), -1).reshape(-1, 3); dc = f(C).reshape(nb)
    act = np.abs(dc) < b * h * .87 * 1.35 + 2 * h; D = np.zeros(n, np.float32); m = np.zeros(n, bool); sg = np.repeat(np.repeat(np.repeat(np.where(dc < 0, -1., 1.), b, 0), b, 1), b, 2); D[:-1, :-1, :-1] = sg; D[-1] = D[-2]; D[:, -1] = D[:, -2]; D[:, :, -1] = D[:, :, -2]
    for i, j, k in np.argwhere(act): m[i * b:(i + 1) * b + 1, j * b:(j + 1) * b + 1, k * b:(k + 1) * b + 1] = True
    I = np.argwhere(m); key = I // (3 * b); key = key[:, 0] * 1000000 + key[:, 1] * 1000 + key[:, 2]; o = np.argsort(key, kind='stable'); cut = np.r_[0, np.flatnonzero(np.diff(key[o])) + 1, len(o)]; val = np.empty(len(I), np.float32)
    for i, j in zip(cut[:-1], cut[1:]): q = o[i:j]; val[q] = f(lo + h * I[q])
    D[m] = val
    P, F, _, _ = marching_cubes(D, 0, spacing=(h, h, h)); P = P.astype(float) + lo; F = F.astype(np.int64); f = far(f)
    def snap(P):
        for _ in range(smooth): g = grad(f, P); d = f(P); P = P - np.clip(d / np.maximum((g * g).sum(1), .05), -h * .7, h * .7)[:, None] * g
        return P
    P = snap(P)
    if keep < 1:
        import fast_simplification as fs; P, F = fs.simplify(P.astype(np.float32), F.astype(np.int32), target_reduction=1 - keep); P = snap(P.astype(float)); F = F.astype(np.int64)
    N = grad(f, P); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    a = P[F]; fn = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0])
    if ((fn * N[F].mean(1)).sum(1) < 0).mean() > .5: F = F[:, ::-1]
    ok = np.linalg.norm(fn, axis=1) > 1e-10; return P, N, F[ok]
def project(f, P, it=12):
    """move points on to the surface of f"""
    P = np.array(P, float); f = far(f)
    for _ in range(it): g = grad(f, P); P = P - np.clip(f(P) / np.maximum((g * g).sum(1), .05), -.03, .03)[:, None] * g
    return P
