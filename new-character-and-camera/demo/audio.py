"""Sound for the 2.5D motion test: light chase tune + soft effects locked to the action frames. Writes mix_raw.wav."""
import numpy as np, wave
SR = 48000; TOTAL = 550; N = int(TOTAL / 30 * SR); rng = np.random.default_rng(5); F = lambda f: f / 30
midi = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def place(buf, sig, t0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N and j > i: buf[i:j] += sig[:j - i] * g
music, sfx = np.zeros(N), np.zeros(N)
nz = lambda d: rng.standard_normal(int(d * SR))
def pizz(m, d=0.5, dec=0.16): t = tt(d); return sum((0.5 ** k) * np.sin(2 * np.pi * midi(m) * (k + 1) * t) for k in range(6)) * np.minimum(1, t / 0.003) * np.exp(-t / dec)
def tuba(m, d=0.3): t = tt(d); return filt(sum(np.sin(2 * np.pi * midi(m) * k * t) / k ** 1.6 for k in range(1, 6)) * np.minimum(1, t / 0.015) * np.exp(-t / 0.16), hi=700)
def shaker(): t = tt(0.07); return filt(nz(0.07) * np.exp(-t / 0.018), lo=2200, hi=4600)
def brush(): t = tt(0.16); return filt(nz(0.16) * np.exp(-t / 0.045), lo=300, hi=2600)
def tink(f0=1500): t = tt(0.5); return (np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(2 * np.pi * f0 * 2.76 * t) * np.exp(-t / 0.05)) * np.minimum(1, t / 0.002) * np.exp(-t / 0.12)
def whoosh(d=0.6, lo=250, hi=1500): t = tt(d); return filt(nz(d), lo=lo, hi=hi) * np.sin(np.pi * np.clip(t / d, 0, 1) ** 0.8) ** 2
def thump(f0=62, d=0.35): t = tt(d); return np.sin(2 * np.pi * f0 * t * (1 + 0.7 * np.exp(-t / 0.03))) * np.exp(-t / 0.09)
def step(): t = tt(0.1); return filt(nz(0.1) * np.exp(-t / 0.016), lo=90, hi=1000) + 0.35 * np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.025)
def puff(d=0.5): t = tt(d); return filt(nz(d) * np.minimum(1, t / 0.02) * np.exp(-t / 0.13), lo=150, hi=1100)
def zip_(f0, f1, d=0.24): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.2 * 0.6
def pat(): t = tt(0.09); return filt(nz(0.09) * np.exp(-t / 0.02), lo=250, hi=1800)
# ---------- music ----------
def bars(t0, t1, bpm, bass, mel, gb=0.5, gm=0.3, sh=0.10):
    b = 60 / bpm / 2; k = 0; t = t0
    while t < t1 - 0.03:
        n = bass[k % len(bass)]
        if n is not None: place(music, tuba(n), t, gb)
        n = mel[k % len(mel)]
        if n is not None: place(music, pizz(n), t, gm)
        if sh: place(music, shaker() if k % 2 else brush(), t, sh * (1 if k % 2 else 0.8))
        t += b; k += 1
o = None
chase_b = [38, o, 45, o, 38, o, 45, o, 43, o, 50, o, 43, o, 45, o]; chase_m = [62, 65, 69, 65, 74, o, 69, o, 67, 70, 74, 70, 73, o, 69, 64]
bars(F(0), F(196), 178, chase_b, chase_m)
bars(F(217), F(246), 190, [38, o, 45, o, 43, o, 45, o], [74, 77, 81, 77, 79, 81, 82, 85], gm=0.32)
walk_b = [43, o, 50, o, 43, o, 50, o, 48, o, 55, o, 50, o, 45, o]; walk_m = [o, 71, o, 74, 79, o, 74, o, o, 76, o, 79, 78, o, 74, o]
bars(F(248), F(520), 112, walk_b, walk_m, gb=0.42, gm=0.26, sh=0.055)
for m, f, g in ((67, 541, .3), (71, 541, .22), (43, 541, .5)): place(music, pizz(m) if m > 50 else tuba(m, 0.4), F(f), g)
# ---------- effects ----------
rum = filt(nz(TOTAL / 30), lo=42, hi=110); rum /= np.abs(rum).max(); tex = filt(nz(TOTAL / 30), lo=160, hi=620); tex /= np.abs(tex).max(); t = np.arange(N) / SR
env = np.interp(t * 30, [0, 84, 86, 148, 150, 195, 196, 217, 218, 244, 246, 300, 400, 550], [1, .8, .28, .5, .95, 1, .45, .8, 1, .85, .35, .14, .05, .03]); rum = rum[:N] if len(rum) >= N else np.pad(rum, (0, N - len(rum))); tex = tex[:N] if len(tex) >= N else np.pad(tex, (0, N - len(tex)))
sfx += (rum * 0.34 + tex * (0.15 + 0.12 * np.sin(2 * np.pi * 2.05 * t) ** 2)) * env
S = 5.2
for k in range(0, 40):
    f = k * S
    if f < 84 or 150 <= f < 167: place(sfx, step(), F(f), 0.34)
for k in range(0, 6): place(sfx, step(), F(219 + k * S), 0.32)
for k in range(0, 5): place(sfx, step(), F(247 + k * 8), 0.17)
place(sfx, thump(64), 0, 0.42)
for f, d, g in ((14, 1.0, .20), (50, 1.0, .22), (96, 1.1, .16), (168, .45, .26), (199, .32, .30), (220, .8, .18), (300, 3.6, .07), (506, .6, .22)): place(sfx, whoosh(d), F(f), g)
for k in range(13): place(sfx, pizz(79 if k % 2 else 76, 0.2, 0.05), F(87 + k * 8.5), 0.10)   # laugh bounces
place(sfx, zip_(210, 150, 0.15), F(164), 0.12); place(sfx, zip_(230, 620, 0.26), F(168), 0.16)
place(sfx, thump(66, 0.45), F(LAND := 186), 0.62); place(sfx, puff(0.6), F(186), 0.42)
place(sfx, tink(1480), F(201), 0.22); place(sfx, tuba(33, 0.5), F(201), 0.55); place(sfx, pizz(73, 0.4, 0.12), F(201), 0.14); place(sfx, pizz(74, 0.4, 0.12), F(201), 0.14)
place(sfx, zip_(300, 760, 0.2), F(216), 0.13)
for k, f in enumerate((249, 256, 263, 270, 277)): place(sfx, pat(), F(f), 0.17)
place(sfx, whoosh(0.2, 400, 1700), F(283), 0.12); place(sfx, thump(120, 0.12), F(296), 0.14)
for f in (420, 453): place(sfx, whoosh(0.18, 400, 1700), F(f), 0.10)
place(sfx, pizz(67, 0.3, 0.09), F(469), 0.16); place(sfx, pizz(64, 0.35, 0.11), F(474), 0.16); place(sfx, tink(1320), F(526), 0.13)
music = filt(music, hi=5000); sfx = filt(sfx, hi=4500); music *= 0.30 / np.sqrt(np.mean(music ** 2)) * 0.35
for a, b in ((0, 86), (86, 150), (150, 196), (196, 218), (218, 246), (246, 420), (420, 550)):
    i, j = int(F(a) * SR), int(F(b) * SR); r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[i:j] ** 2)) + 1e-9); print('f%d-%d music %.1f dB  sfx %.1f dB (sfx-music %.1f)' % (a, b, r(music), r(sfx * .62), r(sfx * .62) - r(music)))
print('rms music %.3f sfx %.3f | peak music %.2f sfx %.2f' % (np.sqrt(np.mean(music ** 2)), np.sqrt(np.mean(sfx ** 2)), np.abs(music).max(), np.abs(sfx).max()))
mix = music + sfx * 0.62; mix[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR)); mix *= 0.7 / np.abs(mix).max()
with wave.open('mix_raw.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.repeat(mix[:, None], 2, 1) * 32767).astype('<i2').tobytes())
