# anime_set.py: Blender helpers for the long-form sets. Model with bpy, then export() writes one small file: flat faces, round shapes and ink lines.
# Numbers are metres in the video's own axes: x right, y up, z towards the camera.
import bpy, bmesh, math, json, os, random, numpy as np
from mathutils import Matrix, Vector
PAT = dict(plain=0, slab=1, windows=2, brick=3, ribs=4, planks=5, glow=6, cloth=7, metal=8, plaster=9)
B = lambda p: Vector((p[0], -p[2], p[1]))                                                             # video axes -> Blender axes
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def paint(col, pat='plain', line=1.):
    """a paint: colour + pattern (+ how thick its ink lines are)"""
    k = f'{col}|{pat}|{line}'; m = bpy.data.materials.get(k) or bpy.data.materials.new(k); return m
def _obj(name, me, mat, round_=0): me.materials.append(mat); o = bpy.data.objects.new(name, me); o['round'] = round_; bpy.context.scene.collection.objects.link(o); return o
def box(c, d, mat, yaw=0, bevel=0, taper=1., pitch=0, roll=0):
    """c = centre, d = size (x, y, z)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.)
    for v in bm.verts:
        k = taper if v.co.z > 0 else 1.; v.co = Vector((v.co.x * d[0] * k, v.co.y * d[2] * k, v.co.z * d[1]))
    me = bpy.data.meshes.new('box'); bm.to_mesh(me); bm.free(); o = _obj('box', me, mat); o.matrix_world = Matrix.Translation(B(c)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Y')
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'; o['round'] = 2
    return o
def cyl(a, b, r, mat, r2=None, n=20, cap=True):
    a, b = B(a), B(b); d = b - a; bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length); me = bpy.data.meshes.new('cyl'); bm.to_mesh(me); bm.free()
    o = _obj('cyl', me, mat, 1); o.matrix_world = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def pipe(pts, r, mat, n=12):
    """a bent pipe: a Blender curve with a round profile"""
    cu = bpy.data.curves.new('pipe', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*B(q), 1)
    cu.materials.append(mat); o = bpy.data.objects.new('pipe', cu); o['round'] = 1; bpy.context.scene.collection.objects.link(o); return o
def grid(c, w, h, mat, nx=24, ny=14):
    """an upright cloth, w wide and h high, hanging from y = c.y"""
    bm = bmesh.new(); V = [[bm.verts.new(B((c[0] + w * (i / nx - .5), c[1] - h * j / ny, c[2]))) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx): bm.faces.new((V[j][i], V[j + 1][i], V[j + 1][i + 1], V[j][i + 1]))
    me = bpy.data.meshes.new('cloth'); bm.to_mesh(me); bm.free(); return _obj('cloth', me, mat, 3)
def line(a, b, w=1.): LINES.append((*a, *b, w))
LINES = []
def export(path, meta={}):
    dg = bpy.context.evaluated_depsgraph_get(); hx = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]; F = {k: [[], [], []] for k in ('flat', 'round', 'cloth')}; L = []
    for o in bpy.context.scene.objects:
        if o.type not in ('MESH', 'CURVE'): continue
        ev = o.evaluated_get(dg); me = ev.to_mesh(); me.transform(o.matrix_world); me.calc_loop_triangles(); nv, nt = len(me.vertices), len(me.loop_triangles)
        if not nt: ev.to_mesh_clear(); continue
        P = np.empty(nv * 3, np.float32); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); T = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); PI = np.empty(nt, np.int32); me.loop_triangles.foreach_get('polygon_index', PI); np_ = len(me.polygons); PN = np.empty(np_ * 3, np.float32); me.polygons.foreach_get('normal', PN); PN = PN.reshape(-1, 3); VN = np.empty(nv * 3, np.float32); me.vertices.foreach_get('normal', VN); VN = VN.reshape(-1, 3)
        r = o.get('round', 0); col, pat, lw = (me.materials[0] or ev.data.materials[0]).name.split('|'); lw = float(lw); C = np.array(hx(col) + [PAT[pat]], np.uint8); y = lambda A: np.stack([A[:, 0], A[:, 2], -A[:, 1]], 1)
        # sharp edges -> ink lines; round shapes keep smooth normals only across soft edges
        ne = len(me.edges); E = np.empty(ne * 2, np.int32); me.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); LE = np.empty(len(me.loops), np.int32); me.loops.foreach_get('edge_index', LE); LT = np.empty(np_, np.int32); me.polygons.foreach_get('loop_total', LT); LP = np.repeat(np.arange(np_), LT); od = np.argsort(LE, kind='stable'); le, lp = LE[od], LP[od]; first = np.searchsorted(le, np.arange(ne)); cnt = np.bincount(LE, minlength=ne); two = cnt == 2; ang = np.full(ne, 1.); ang[two] = 1 - (PN[lp[first[two]]] * PN[lp[first[two] + 1]]).sum(1); sharp = (cnt > 0) & ((~two) | (ang > (.13, .56, .6, .13)[r]))
        if r == 3: sharp = cnt == 1
        if lw > 0 and pat != 'glow':
            A, Bb = y(P[E[sharp, 0]]), y(P[E[sharp, 1]]); L.append(np.concatenate([A, Bb, np.full((len(A), 1), -lw if r == 3 else lw)], 1))        # below zero = this line waves with the cloth
        X = P[T].copy()
        if r in (1, 2):                                                                                # smooth normal = mean of the neighbouring faces that are not across a sharp edge
            K = PN[PI]; acc = {}; N = np.repeat(K, 3, 0); W = np.empty(np_, np.float32); me.polygons.foreach_get('area', W); key = T; m = {}
            for i, v in enumerate(key): m.setdefault(int(v), []).append(i // 3)
            for i, v in enumerate(key):
                n0 = K[i // 3]; s = sum((K[q] for q in m[int(v)] if K[q] @ n0 > .62), np.zeros(3)); N[i] = s / (np.linalg.norm(s) + 1e-9)
            k = 'round'
        else: N = VN[T] if r == 3 else np.repeat(PN[PI], 3, 0); k = 'cloth' if r == 3 else 'flat'
        F[k][0].append(y(X)); F[k][1].append(y(N)); F[k][2].append(np.repeat(C[None], len(X), 0)); ev.to_mesh_clear()
    if LINES: L.append(np.array(LINES))
    buf = b''; J = dict(meta)
    for k, (p, n, c) in F.items():
        if not p: continue
        p, n, c = np.concatenate(p).astype(np.float32), np.concatenate(n).astype(np.float32), np.concatenate(c); J[k] = dict(n=len(p), p=len(buf), nr=len(buf) + p.nbytes, c=len(buf) + p.nbytes + n.nbytes); buf += p.tobytes() + n.tobytes() + c.tobytes()
    L = np.concatenate(L).astype(np.float32); J['lines'] = dict(n=len(L), o=len(buf)); buf += L.tobytes(); os.makedirs(os.path.dirname(path), exist_ok=True); open(path + '.bin', 'wb').write(buf); json.dump(J, open(path + '.json', 'w')); print(os.path.basename(path), {k: v['n'] for k, v in J.items() if isinstance(v, dict) and 'n' in v}, len(buf) // 1024, 'KB')
