"""Music bed + SFX stems for "Hinterkaifeck", then a voice-first mix (voice untouched)."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 2082 / 30
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).copy(); out = np.zeros(N, np.float32); out[:min(N, len(v))] = v[:N]; return out
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)
def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N and j > i: buf[i:j] += sig[: j - i] * gain
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR

# ---------------- music (1x tempo, built to the 1.2x voice length) ----------------
music = np.zeros(N, np.float32)
def pad(notes, d, bright=0.35, att=0.6):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0.12):
            ph = 2 * np.pi * midi(m + det / 10) * t
            s += sum((bright ** k) * np.sin((k + 1) * ph) for k in range(5))
    a = np.minimum(1, t / att) * np.minimum(1, (d - t) / 0.6).clip(0)
    return filt((s * a / len(notes)).astype(np.float32), hi=1400)
def organ(notes, d, att=0.25):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        for k, g in ((1, 1.0), (2, 0.5), (4, 0.25), (3, 0.18)): s += g * np.sin(2 * np.pi * midi(m) * k * t)
    a = np.minimum(1, t / att) * np.minimum(1, (d - t) / 0.5).clip(0) * (1 + 0.03 * np.sin(2 * np.pi * 5.5 * t))
    return filt((s * a / len(notes)).astype(np.float32), hi=2200)
def pluck(m, d=0.6, dec=0.25):
    t = tt(d); s = sum((0.55 ** k) * np.sin(2 * np.pi * midi(m) * (k + 1) * t) for k in range(6))
    return (s * np.minimum(1, t / 0.003) * np.exp(-t / dec)).astype(np.float32)
def bass(m, d):
    t = tt(d); return (np.sin(2 * np.pi * midi(m) * t) * np.minimum(1, t / 0.02) * np.exp(-t / 0.6)).astype(np.float32)
def drum(d=0.5, f0=60):
    t = tt(d); return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t / 0.04))) * np.exp(-t / 0.18)).astype(np.float32)
def seq(t0, t1, bpm, notes, gain=0.3, dec=0.25, div=2, octave=0):
    b = 60 / bpm / div; k = 0; t = t0
    while t < t1:
        n = notes[k % len(notes)]
        if n is not None: place(music, pluck(n + octave, 0.6, dec), t, gain)
        t += b; k += 1
F = lambda fr: fr / 30
def mbox(m, d=1.4):  # music-box tine
    t = tt(d); s = np.sin(2 * np.pi * midi(m) * t) + 0.3 * np.sin(2 * np.pi * midi(m) * 4.02 * t) * np.exp(-t / 0.08)
    return (s * np.minimum(1, t / 0.002) * np.exp(-t / 0.5)).astype(np.float32)
def mseq(t0, t1, bpm, notes, gain=0.25, d=1.4):
    b = 60 / bpm; k = 0; t = t0
    while t < t1:
        n = notes[k % len(notes)]
        if n is not None: place(music, mbox(n, d), t, gain)
        t += b; k += 1
def heart(t0, t1, bpm=62, g=0.45):
    b = 60 / bpm; t = t0
    while t < t1: place(music, drum(0.3, 48), t, g); place(music, drum(0.3, 44), t + 0.22, g * 0.6); t += b
def drone(d, f=36.7, g2=0.5):
    t = tt(d); return ((np.sin(2 * np.pi * f * t) + g2 * np.sin(2 * np.pi * f * 1.5 * t) + 0.2 * np.sin(2 * np.pi * f * 2.02 * t)) * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8).clip(0)).astype(np.float32)
LULL = [74, None, 77, 76, 74, None, 69, None, 70, None, 69, 67, 65, None, None, None]
# 1. open + family (0 -> 8.1): cold Dm pad, music-box lullaby, heartbeat
place(music, pad([50, 53, 57, 62], F(243) + 0.3, 0.3, 1.5), 0, 0.5)
mseq(0.4, F(242), 100, LULL, 0.3)
heart(F(60), F(242), 60, 0.35)
for j in range(int(F(242 - 121))): place(music, pluck(96, 0.06, 0.012), F(121) + j * 1.0, 0.12)
# 2. Bavaria aerial (8.1 -> 15.0): wide progression, slow arpeggio
prog = [[38, 50, 53, 57], [34, 46, 50, 53], [41, 48, 53, 57], [33, 45, 49, 52]]
for j in range(4): place(music, pad(prog[j], 1.9, 0.3, 0.6), F(243) + j * 1.72, 0.45)
seq(F(243), F(449), 84, [62, 65, 69, 74, 58, 62, 65, 70, 60, 65, 69, 72, 57, 61, 64, 69], 0.2, 0.4, 2)
# 3. footprints (15.0 -> 21.9): low ostinato + tension pad; "no footprints back" -> dissonant hold
seq(F(450), F(591), 80, [38, None, 38, None, 41, None, 40, None], 0.55, 0.3, 2)
place(music, pad([62, 63], F(657) - F(591), 0.4, 0.3), F(591), 0.35)
place(music, drone(F(657) - F(450)), F(450), 0.35)
# 4. footsteps / attic / climb / nobody (21.9 -> 30.7): near silence, drone, sparse music box, low tremolo
place(music, drone(F(923) - F(658), 34.6), F(658), 0.5)
mseq(F(712), F(880), 46, [81, None, None, 80, None, None, 74, None], 0.18, 2.0)
t = tt(F(882) - F(828)); trem = (np.sin(2 * np.pi * midi(50) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * (t / t[-1])).astype(np.float32); place(music, filt(trem, hi=1500), F(828), 0.3)
place(music, organ([50, 53, 56], 1.3), F(886), 0.25)
# 5. newspaper + refusal (30.8 -> 37.8): ticking minor walk
seq(F(923), F(1134), 96, [38, None, 45, None, 41, None, 45, None, 37, None, 45, None, 40, None, 45, None], 0.45, 0.22, 2)
for j in range(int((F(1134) - F(923)) / 0.625)): place(music, pluck(91 if j % 2 else 86, 0.05, 0.015), F(923) + j * 0.625, 0.1)
place(music, pad([50, 53, 58], F(1134) - F(1009), 0.3, 1.0), F(1009), 0.3)
# 6. the maid arrives (37.8 -> 40.7): deceptively warm F major music box
place(music, pad([41, 53, 57, 60], F(1221) - F(1135), 0.3, 0.8), F(1135), 0.4)
mseq(F(1135), F(1218), 110, [72, 69, 65, 69, 72, 77, 76, 72], 0.25)
# 7. lamp out + last night (40.7 -> 43.7): drone sinks, low boom on "murdered"
place(music, drone(F(1313) - F(1221), 32.7, 0.3), F(1221), 0.55)
place(music, pad([49, 52, 56], F(1300) - F(1221), 0.2, 1.0), F(1221), 0.3)
# 8. four days later (43.8 -> 48.4): heavy slow pulse building; HARD CUT before the twist
heart(F(1313), F(1452), 58, 0.5)
for j in range(4): place(music, pad([[38, 50, 53], [37, 49, 52], [34, 46, 50], [33, 45, 49]][j], 1.25, 0.35, 0.3), F(1313) + j * 1.17, 0.45)
place(music, pad([57, 58, 61], F(1452) - F(1376), 0.45, 1.5), F(1376), 0.35)
cut = int(F(1452) * SR); fade = int(0.04 * SR); music[cut - fade:cut] *= np.linspace(1, 0, fade); music[cut:] = 0
# 9. after the twist (48.5 -> 62.0): eerie drone + heartbeat, no melody
place(music, drone(F(1859) - F(1462), 36.7, 0.6), F(1462), 0.45)
heart(F(1540), F(1858), 66, 0.35)
place(music, pad([62, 63, 68], F(1858) - F(1652), 0.35, 2.0), F(1652), 0.25)
# 10. the question (62.0 -> 65.2): almost nothing, one thin high note
place(music, organ([86], F(1955) - F(1862), 1.0), F(1862), 0.08)
# 11. ending (65.2 -> end): the lullaby returns, slower, fading
place(music, pad([50, 53, 57, 62], DUR - F(1956), 0.25, 1.5), F(1956), 0.4)
mseq(F(1960), DUR - 0.8, 84, LULL, 0.28, 1.8)
music[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)
def shimmer():
    t = tt(2.2); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (1.6 + k * 0.5)) for k, f in enumerate([1318, 1760, 2093, 2637])).astype(np.float32) * 0.25
def click(g=1.0):
    t = tt(0.09); return filt((rng.standard_normal(len(t)) * np.exp(-t * 80)).astype(np.float32), lo=1500, hi=9000) * g
def whoosh(d=0.7):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=300, hi=2200); return x * np.sin(np.pi * t / d) ** 2
def glitch():
    t = tt(0.22); x = np.sign(np.sin(2 * np.pi * (220 + 2400 * t) * t)) * (rng.random(len(t)) > 0.35); return (x * np.exp(-t * 9) * 0.4).astype(np.float32)
def clank():
    t = tt(0.5); return ((np.sin(2 * np.pi * 620 * t) + 0.6 * np.sin(2 * np.pi * 1490 * t) + 0.4 * np.sin(2 * np.pi * 2310 * t)) * np.exp(-t * 12) * 0.4).astype(np.float32)
def beep(f=1760, d=0.11):
    t = tt(d); return (np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.03) * 0.3).astype(np.float32)
def rumble(d, cut=110):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), hi=cut); x /= np.abs(x).max() + 1e-9
    e = (t / d) ** 1.2; e[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR)); return x * e
def boom(d=3.0, f0=70):
    t = tt(d); f = f0 * np.exp(-t * 1.2) + 26; ph = 2 * np.pi * np.cumsum(f) / SR
    nz = filt(rng.standard_normal(len(t)).astype(np.float32), hi=500) * np.exp(-t * 9) * 1.5
    return ((np.sin(ph) * np.exp(-t * 1.8) + nz * 0.4)).astype(np.float32)
def thump():
    t = tt(0.35); return (np.sin(2 * np.pi * 52 * t) * np.exp(-t * 14)).astype(np.float32)

def splat(d=0.35):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=80, hi=900) * np.exp(-t * 14)
    return (x + 0.6 * np.sin(2 * np.pi * (220 * np.exp(-t * 8)) * t) * np.exp(-t * 10)).astype(np.float32)
def plip(f0=900):
    t = tt(0.12); return (np.sin(2 * np.pi * (f0 + 1400 * t) * t) * np.exp(-t * 40) * 0.6).astype(np.float32)
def groan(d=1.6, f0=70):
    t = tt(d); f = f0 + 14 * np.sin(2 * np.pi * 0.9 * t) + 10 * t; ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(ph * k) / k for k in range(1, 9)); return filt((s * np.sin(np.pi * t / d) * 0.4).astype(np.float32), hi=900)
def horn(d=1.4, f0=98):
    t = tt(d); s = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in range(1, 7)); return filt((s * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.3) * 0.4).astype(np.float32), hi=700)
def ping(f0=2400):
    t = tt(0.25); return ((np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 1.51 * t)) * np.exp(-t * 18) * 0.5).astype(np.float32)
def chirp(f0=3200):
    t = tt(0.18); return (np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 14 * t)) * t) * np.sin(np.pi * t / 0.18) * 0.25).astype(np.float32)
def crash(d=1.2, lo=200, hi=4000):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=lo, hi=hi) * np.exp(-t * 4); return x
def screech(d=0.9):
    t = tt(d); f = 900 + 500 * np.sin(2 * np.pi * 3 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return (filt(np.sign(np.sin(ph)).astype(np.float32), hi=3000) * np.exp(-t * 2.5) * 0.25).astype(np.float32)
def bell(f0=392):
    t = tt(4.0); return sum(np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * (0.6 + i * 0.5)) / (i + 1) for i, r in enumerate([1, 2.0, 2.4, 3.0, 4.2])).astype(np.float32) * 0.4
def squelch():
    t = tt(0.4); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=60, hi=500) * np.sin(np.pi * t / 0.4) ** 2; return x
def wobble(d=1.0):
    t = tt(d); return filt((np.sin(2 * np.pi * (180 + 60 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 2)) * t) * np.exp(-t * 2.5) * 0.6).astype(np.float32), hi=1500)
def inflate(d=1.7):
    t = tt(d); f = 300 + 500 * (t / d) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
    return filt((np.sin(ph) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * 0.15).astype(np.float32), hi=2000)
def swish():
    t = tt(0.3); return filt(rng.standard_normal(len(t)).astype(np.float32), lo=1500, hi=6000) * np.sin(np.pi * t / 0.3) ** 2 * 0.5
def ding():
    t = tt(1.4); return (np.sin(2 * np.pi * 1568 * t) + 0.4 * np.sin(2 * np.pi * 3136 * t)) * np.exp(-t * 3) * 0.4

F = lambda fr: fr / 30
def creak(d=0.8):
    t = tt(d); f = 180 + 120 * np.sin(2 * np.pi * 1.3 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return filt((np.sign(np.sin(ph)) * (rng.random(len(t)) > 0.5) * np.sin(np.pi * t / d) * 0.25).astype(np.float32), lo=200, hi=2500)
def gulp():
    t = tt(0.22); return (np.sin(2 * np.pi * (180 + 300 * t) * t) * np.sin(np.pi * t / 0.22) ** 2 * 0.7).astype(np.float32)
def grind(d):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=300, hi=2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.4 * t)) ** 2; return x * 0.5
def scratch(d=0.8):
    t = tt(d); return filt(rng.standard_normal(len(t)).astype(np.float32), lo=2500, hi=8000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 6 * t))) * 0.3
def buzzer():
    t = tt(0.5); return filt((np.sign(np.sin(2 * np.pi * 110 * t)) * 0.3).astype(np.float32), hi=2000) * np.minimum(1, (0.5 - t) / 0.05)
def murmur(d):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=200, hi=900) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t)); return x * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.4)
def clink():
    t = tt(0.3); return ((np.sin(2 * np.pi * 2900 * t) + 0.6 * np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 20) * 0.4).astype(np.float32)
def boing():
    t = tt(0.35); return (np.sin(2 * np.pi * (220 + 300 * np.sin(2 * np.pi * 8 * t) * np.exp(-t * 6)) * t) * np.exp(-t * 6) * 0.5).astype(np.float32)
def splash():
    t = tt(1.2); n = rng.standard_normal(len(t)); return filt((n * np.exp(-t / 0.25) * np.minimum(1, t / 0.01)).astype(np.float32), lo=300, hi=6000)
def cricket():
    t = tt(0.35); return (np.sin(2 * np.pi * 4300 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 30 * t))) * np.exp(-t / 0.2)).astype(np.float32)
def buzz(d=3.0):
    t = tt(d); return filt((np.sign(np.sin(2 * np.pi * (220 + 20 * np.sin(2 * np.pi * 0.7 * t)) * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3).clip(0)).astype(np.float32), lo=150, hi=1800)
def step():
    t = tt(0.12); return filt((rng.standard_normal(len(t)) * np.exp(-t / 0.02)).astype(np.float32), lo=80, hi=900)
def wind(d, g=1.0):
    n = rng.standard_normal(int(d * SR)).astype(np.float32); x = filt(n, lo=150, hi=900); t = tt(d)
    return (x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t) * np.sin(2 * np.pi * 0.31 * t + 1)) * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0).clip(0) * g).astype(np.float32)
def caw():
    t = tt(0.32); f = 620 + 180 * np.exp(-t / 0.05); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + rng.standard_normal(len(t)) * 0.4
    return filt((s * np.minimum(1, t / 0.01) * np.exp(-t / 0.12)).astype(np.float32), lo=400, hi=2600)
def crunch():
    t = tt(0.16); return filt((rng.standard_normal(len(t)) * (rng.random(len(t)) > 0.6) * np.exp(-t / 0.05)).astype(np.float32), lo=500, hi=4500)
def woodstep():
    c = creak(0.35) * 0.4; st = filt(step(), hi=400) * 1.6; out = np.zeros(max(len(c), len(st)), np.float32); out[:len(c)] += c; out[:len(st)] += st; return out
def rustle(d=0.5):
    t = tt(d); return filt((rng.standard_normal(len(t)) * np.minimum(1, t / 0.05) * np.exp(-t / (d / 3))).astype(np.float32), lo=2000, hi=8000)
def moo(d=1.3, f0=118):
    t = tt(d); f = f0 * (1 + 0.15 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 12))
    return filt((s * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3).clip(0)).astype(np.float32), hi=1100)
def crackle(d):
    x = np.zeros(int(d * SR), np.float32)
    for _ in range(int(d * 14)): place_ = int(rng.random() * (len(x) - 400)); x[place_:place_ + 400] += (rng.standard_normal(400) * np.exp(-np.arange(400) / 60)).astype(np.float32)
    return filt(x, lo=800)
def blowout():
    t = tt(0.5); return filt((rng.standard_normal(len(t)) * np.minimum(1, t / 0.05) * np.exp(-t / 0.15)).astype(np.float32), lo=200, hi=2000)
# exterior wind beds
for a_, b_ in [(0, 121), (243, 450), (450, 658), (1011, 1221), (1251, 1453), (1905, 1956)]: place(sfx, wind(F(b_) - F(a_)), F(a_), 0.35)
place(sfx, wind(DUR - F(1956)), F(1956), 0.15)
# crows
for t0 in [0.8, 1.3, 2.9]: place(sfx, caw(), t0, 0.35)
for t0 in [F(290), F(300), F(380)]: place(sfx, caw(), t0, 0.25)
for t0 in [F(1150), F(1330), F(1342)]: place(sfx, caw(), t0, 0.25)
# silhouette reveal: low hit
place(sfx, boom(1.6, 52), F(84), 0.35)
# family: clock ticks handled by music; a floorboard creak when Andreas notices
place(sfx, creak(0.9), F(198), 0.45)
# footprints: soft crunches as the camera glides; "no footprints back" -> wind gust
for k in range(6): place(sfx, crunch(), F(470) + k * 0.7, 0.25)
place(sfx, whoosh(1.4), F(592), 0.35)
# footsteps above (thud + creak) and dust
for k in range(4): place(sfx, woodstep(), F(666) + k * 0.4, 1.0)
for k in range(9): place(sfx, woodstep(), F(716) + k * 0.4, 0.6)
# climbing the stairs with the lantern
for k in range(7): place(sfx, woodstep(), F(832) + k * 0.33, 0.7)
place(sfx, creak(0.6), F(876), 0.4)
# nobody: an empty hum + wind through tiles
place(sfx, wind(1.4, 0.6), F(884), 0.3)
# newspaper rustle
place(sfx, rustle(0.6), F(959), 0.6); place(sfx, rustle(0.4), F(985), 0.4)
# refusal: crunching boots as Andreas walks off; door thud
for k in range(10): place(sfx, crunch(), F(1094) + k * 0.36, 0.45)
place(sfx, thump(), F(1132), 0.35)
# maid + sister walking up the path
for k in range(14): place(sfx, crunch(), F(1137) + k * 0.36, 0.35)
place(sfx, bell(523), F(1170), 0.2)
# lamp blown out
place(sfx, blowout(), F(1232), 0.7)
# the last night: windows going dark (soft clicks), a deep hit on "murdered"
for k in range(5): place(sfx, click(0.3), F(1253) + k * 0.18, 0.4)
place(sfx, boom(3.0, 46), F(1282), 0.9)
# four days later: crunching approach
for k in range(16): place(sfx, crunch(), F(1316) + k * 0.36, 0.35)
place(sfx, creak(1.0), F(1400), 0.35)
# twist sting
place(sfx, boom(3.2, 60), F(1454), 1.0); place(sfx, crash(1.2, 200, 5000), F(1454), 0.35)
# barn: cows, hay
place(sfx, moo(1.4, 112), F(1470), 0.6); place(sfx, moo(1.1, 128), F(1512), 0.45); place(sfx, rustle(0.8), F(1490), 0.3)
# kitchen: dish clink, fire crackle
place(sfx, clink(), F(1545), 0.6); place(sfx, clink(), F(1560), 0.4); place(sfx, crackle(F(1651) - F(1580)), F(1580), 0.5)
# loft: straw rustle, the find
place(sfx, rustle(0.9), F(1700), 0.5); place(sfx, boom(1.4, 70), F(1727), 0.35)
# rope creak
place(sfx, creak(1.2), F(1778), 0.6); place(sfx, creak(0.8), F(1826), 0.4)
# the question: wind through the gap, one faint crunch outside
place(sfx, wind(F(1955) - F(1859), 0.7), F(1859), 0.35)
for k in range(3): place(sfx, crunch(), F(1922) + k * 0.4, 0.3)
# ending: distant church bell
place(sfx, bell(330), F(1990), 0.3); place(sfx, bell(330), F(2035), 0.2)

# ---------------- voice-first mix ----------------
voice = load("voice.mp3")
def gated_rms(x, thr_db=-40):
    n = int(0.4 * SR); blocks = [x[i:i + n] for i in range(0, len(x) - n, n // 2)]
    r = np.array([np.sqrt(np.mean(b ** 2)) for b in blocks]); ab = r[r > 10 ** (thr_db / 20)]; return np.sqrt(np.mean(ab ** 2))
vr = gated_rms(voice); vp = np.abs(voice).max()
mus_g = (vr * 0.10) / gated_rms(music, -70)              # music bed ~13% of voice level (about -18 dB)
music *= mus_g
# duck music gently under speech (envelope follower on the voice)
env_v = filt(np.abs(voice), hi=4); env_v = np.clip(env_v / (vr + 1e-9), 0, 1)
music *= (1 - 0.35 * env_v)
# reference-style transition swishes on the new hard cuts
for fc in [56, 179, 301, 354, 397, 488, 548, 769, 959, 1071, 1181, 1413, 1496, 1590, 1712, 1741, 1813]: place(sfx, swish(), F(fc) - 0.08, 0.22)
sfx_g = (vp * 0.5) / (np.abs(sfx).max() + 1e-9)      # SFX peaks capped at 0.5x the voice peak
sfx *= sfx_g
mix = voice + music + sfx
pk = np.abs(mix).max()
if pk > 0.98: mix *= 0.98 / pk
db = lambda a, b: 20 * np.log10(a / b)
print(json.dumps({"music_vs_voice_dB": round(float(db(gated_rms(music, -70), vr)), 1), "sfx_peak_vs_voice_peak": round(float(np.abs(sfx).max() / vp), 2), "mix_peak": round(float(np.abs(mix).max()), 3)}))
for name, x in [("work/music.wav", music), ("work/sfx.wav", sfx), ("mix_raw.wav", mix)]:
    w = wave.open(name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
