"""Music bed + SFX for "Amazon" (lost in the rainforest), then a voice-first mix."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 1662 / 30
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
    t = tt(0.3); return filt(rng.standard_normal(len(t)).astype(np.float32), lo=500, hi=3000) * np.sin(np.pi * t / 0.3) ** 2 * 0.5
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
    t = tt(d); return filt((rng.standard_normal(len(t)) * np.minimum(1, t / 0.05) * np.exp(-t / (d / 3))).astype(np.float32), lo=700, hi=3500)
def moo(d=1.3, f0=118):
    t = tt(d); f = f0 * (1 + 0.15 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 12))
    return filt((s * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3).clip(0)).astype(np.float32), hi=1100)
def crackle(d):
    x = np.zeros(int(d * SR), np.float32)
    for _ in range(int(d * 14)): place_ = int(rng.random() * (len(x) - 400)); x[place_:place_ + 400] += (rng.standard_normal(400) * np.exp(-np.arange(400) / 60)).astype(np.float32)
    return filt(x, lo=800)
def blowout():
    t = tt(0.5); return filt((rng.standard_normal(len(t)) * np.minimum(1, t / 0.05) * np.exp(-t / 0.15)).astype(np.float32), lo=200, hi=2000)
# ---------------- music: Bavarian oompah polka (F major) ----------------
def accord(notes, d, att=0.01, rel=0.05):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        for det in (-0.18, 0.18):
            ph = 2 * np.pi * midi(m + det / 10) * t
            s += sum(g * np.sign(np.sin(k * ph)) * 0.3 + g * np.sin(k * ph) for k, g in ((1, 1.0), (2, 0.35), (3, 0.2)))
    a = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel).clip(0)
    return filt((s * a / len(notes) * 0.35).astype(np.float32), lo=150, hi=3200)
def tuba(m, d=0.3):
    t = tt(d); s = sum(np.sin(2 * np.pi * midi(m) * k * t) / k ** 1.5 for k in range(1, 6))
    return filt((s * np.minimum(1, t / 0.02) * np.exp(-t / 0.22) * 0.8).astype(np.float32), hi=900)
def brass(m, d, att=0.03):
    t = tt(d); vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.3)
    ph = 2 * np.pi * np.cumsum(midi(m) * vib) / SR; s = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, 9))
    return filt((s * np.minimum(1, t / att) * np.minimum(1, (d - t) / 0.06).clip(0) * 0.35).astype(np.float32), hi=2600)
def snare(g=1.0):
    t = tt(0.15); return filt((rng.standard_normal(len(t)) * np.exp(-t / 0.035)).astype(np.float32), lo=900, hi=7000) * g
CH = {'F': ([41, 36], [57, 60, 65]), 'C': ([36, 43], [55, 58, 64]), 'Bb': ([34, 41], [58, 62, 65])}
TUNE = [[72, 69, 72, 69, 77, 76, 74, 72], [70, 67, 70, 67, 76, 74, 72, 70], [70, 67, 70, 67, 72, 74, 76, 72], [77, None, 72, None, 77, None, None, None],
        [69, 70, 72, 74, 72, 70, 69, 70], [72, 70, 69, 67, 69, 70, 72, None], [70, 69, 67, 69, 70, 72, 74, 76], [77, None, 81, None, 77, None, None, None]]
PROG = ['F', 'C', 'C', 'F', 'Bb', 'F', 'C', 'F']
def polka(t0, t1, bpm=126, mel=True, mg=0.28, octave=0, full=True, gal=False):
    b = 60 / bpm; bar = 0; t = t0
    while t < t1 - 0.05:
        ch = PROG[bar % 8]; ro, notes = CH[ch]
        for beat in range(4):
            tb = t + beat * b
            if tb >= t1: break
            if beat % 2 == 0: place(music, tuba(ro[beat // 2], b * 0.9), tb, 0.55)
            else:
                if full: place(music, accord(notes, b * 0.42), tb, 0.30)
                place(music, snare(0.5 if full else 0.25), tb, 0.35)
            if gal: place(music, snare(0.2), tb + b / 2, 0.3)
        if mel:
            for k, n in enumerate(TUNE[bar % 8]):
                te = t + k * b / 2
                if n is not None and te < t1: place(music, brass(n + octave, b / 2 * 0.92), te, mg)
        t += 4 * b; bar += 1
def roll(t0, t1, g=0.35, up=True):
    t = t0
    while t < t1: place(music, snare(1), t, g * ((0.3 + 0.7 * (t - t0) / (t1 - t0)) if up else 1)); t += 0.045
def fanfare(t0, g=0.32):
    for k, (n, d) in enumerate([(65, 0.16), (65, 0.16), (65, 0.16), (69, 0.5), (72, 0.9)]):
        place(music, brass(n, d), t0 + sum(x[1] + 0.02 for x in [(65, 0.16)] * min(k, 3)) + (0.5 + 0.02 if k == 4 else 0), g)
        place(music, brass(n - 12, d), t0 + sum(x[1] + 0.02 for x in [(65, 0.16)] * min(k, 3)) + (0.5 + 0.02 if k == 4 else 0), g * 0.5)
# ---------------- music: bouncy pizzicato march (science-cartoon) ----------------
JB = {'C': ([36, 43], [60, 64, 67]), 'F': ([41, 36], [60, 65, 69]), 'G': ([43, 38], [59, 62, 67]), 'Am': ([45, 40], [60, 64, 69])}
JPROG = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G']
JMEL = [[72, 74, 76, None, 79, None, 76, 74], [72, None, 69, 72, 76, None, None, None], [77, 76, 74, 72, 74, None, 69, None], [71, 72, 74, 76, 74, None, None, None],
        [76, 77, 79, None, 84, None, 79, 77], [76, None, 72, 76, 81, None, None, None], [81, 79, 77, 76, 77, None, 74, None], [74, 76, 77, 79, 76, None, 72, None]]
def march(t0, t1, bpm=128, mel=True, mg=0.22, hat=True, box=False, brassy=False):
    b = 60 / bpm; bar = 0; t = t0
    while t < t1 - 0.05:
        ro, notes = JB[JPROG[bar % 8]]
        for beat in range(4):
            tb = t + beat * b
            if tb >= t1: break
            place(music, bass(ro[beat % 2], b * 0.9), tb, 0.55); place(music, pluck(ro[beat % 2] + 12, 0.3, 0.1), tb, 0.25)
            if beat % 2: place(music, snare(0.4), tb, 0.3); place(music, accord(notes, b * 0.3), tb, 0.18)
            else: place(music, drum(0.4, 58), tb, 0.6)
            if hat: place(music, snare(0.12), tb + b / 2, 0.2)
        if mel:
            for k_, n in enumerate(JMEL[bar % 8]):
                te = t + k_ * b / 2
                if n is not None and te < t1:
                    place(music, pluck(n, 0.5, 0.16), te, mg)
                    if box: place(music, mbox(n + 12, 0.9), te, mg * 0.5)
                    if brassy: place(music, brass(n - 12, b / 2 * 0.9), te, mg * 0.9)
        t += 4 * b; bar += 1
# ---------------- sfx ----------------
def cheer(d, bright=1.0):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=350, hi=2600 * bright)
    x *= (0.7 + 0.3 * np.sin(2 * np.pi * 2.3 * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * 5.1 * t))
    for _ in range(int(d * 5)):
        t0 = rng.random() * max(0.1, d - 0.5); dd = 0.25 + rng.random() * 0.3; tw = tt(dd); f0 = 380 + rng.random() * 400
        w = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.5 * tw / dd)) / SR) * np.sin(np.pi * tw / dd) * 0.25
        i = int(t0 * SR); x[i:i + len(w)] += filt(w.astype(np.float32), hi=2500)[: len(x) - i]
    return x * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.5).clip(0)
def cymbal(d=2.0):
    t = tt(d); return filt(rng.standard_normal(len(t)).astype(np.float32), lo=3000, hi=12000) * np.exp(-t * 2.2) * 0.8
def flip():
    t = tt(0.08); return filt((rng.standard_normal(len(t)) * np.exp(-t / 0.015)).astype(np.float32), lo=1500, hi=7000) * 0.5
def jumpsw(d=0.35):   # rising cartoon "fwip"
    t = tt(d); f = 300 + 1500 * (t / d) ** 1.5; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.6).astype(np.float32)
def land(g=1.0):      # crowd thud
    x = filt(rng.standard_normal(int(0.4 * SR)).astype(np.float32) * np.exp(-tt(0.4) / 0.08), lo=60, hi=500) * 0.8; th = thump(); x[:len(th)] += th[:len(x)]; return x * g
def chalk(d=0.5):
    t = tt(d); return filt((rng.standard_normal(len(t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t) ** 2)).astype(np.float32), lo=2500, hi=9000) * 0.5 * np.minimum(1, (d - t) / 0.05)
def tick():
    t = tt(0.04); return filt((rng.standard_normal(len(t)) * np.exp(-t / 0.006)).astype(np.float32), lo=2000, hi=8000)
def snore(d=1.6):
    t = tt(d); return filt((rng.standard_normal(len(t)) * (np.sin(np.pi * t / d) ** 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * t))).astype(np.float32), lo=80, hi=700) * 0.8
def yawnS(d=1.0):
    t = tt(d); f = 260 - 120 * t / d; return filt((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.6).astype(np.float32), hi=1500)
# ================= WIND: helpers =================
def gust(d=2.0, g=1.0, lo=200, hi=1400):   # one wind swell
    n = rng.standard_normal(int(d * SR)).astype(np.float32); t = tt(d); x = filt(n, lo=lo, hi=hi)
    return (x * np.sin(np.pi * t / d) ** 1.5 * g).astype(np.float32)
def howl(d, g=1.0, f0=420):   # whistling storm: noise + slow pitch-wandering tone
    t = tt(d); f = f0 + 90 * np.sin(2 * np.pi * 0.21 * t) + 50 * np.sin(2 * np.pi * 0.53 * t + 1); ph = 2 * np.pi * np.cumsum(f) / SR
    x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=120, hi=1600) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.17 * t) * np.sin(2 * np.pi * 0.41 * t + 2))
    x = x / (np.abs(x).max() + 1e-9) + 0.12 * np.sin(ph) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.29 * t))
    return (x * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6).clip(0) * g).astype(np.float32)
def rain(d, g=1.0):
    t = tt(d); return (filt(rng.standard_normal(len(t)).astype(np.float32), lo=2500, hi=9000) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4).clip(0) * g * 0.5).astype(np.float32)
def shatter():
    x = crash(1.4, 1800, 10000) * 1.2
    for k in range(14): c = clink(); i = int((0.05 + rng.random() * 0.9) * SR); x[i:i + len(c)] += c[: len(x) - i] * (0.4 + 0.6 * rng.random())
    return x
def thunder(d=3.0):
    return boom(d, 48) * 0.8 + rumble(d, 160) * 0.5
def alarm(d=2.0):
    t = tt(d); f = np.where((t * 2.5) % 1 < 0.5, 880, 660); return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.18 * np.minimum(1, (d - t) / 0.2).clip(0)).astype(np.float32)
def wahwah():   # comedic descending sting
    out = np.zeros(int(2.4 * SR), np.float32)
    for k_, (n, d) in enumerate([(58, 0.34), (57, 0.34), (56, 0.34), (55, 1.2)]):
        s = brass(n, d); s2 = brass(n - 12, d); i = int(k_ * 0.38 * SR); out[i:i + len(s)] += s * 0.8; out[i:i + len(s2)] += s2 * 0.5
    return out
def muffle(x): return filt(x, hi=500)
# ================= AMAZON: music =================
AM = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]]
def pads(t0, t1, chords, step=2.4, g=0.45, bright=0.4, att=0.4, octv=0):
    k = 0; t = t0
    while t < t1 - 0.2:
        ch = [n + octv for n in chords[k % len(chords)]]; place(music, pad(ch, min(step + 0.5, t1 - t + 0.2), bright, att), t, g); t += step; k += 1
def pulse(t0, t1, bpm, g=0.55, f0=52):
    b = 60 / bpm; t = t0
    while t < t1: place(music, drum(0.35, f0), t, g); t += b
pads(0, F(514), AM, 2.4, 0.42)                                                     # lost: dark minor pads
seq(0, F(514), 116, [57, 60, 64, 60, 57, 60, 65, 60, 55, 59, 62, 59, 52, 55, 59, 55], 0.16, 0.2)   # nervous ostinato
pulse(0, F(514), 58, 0.5)
pads(F(514), F(724), [[38, 45, 50, 53], [36, 43, 48, 52], [34, 41, 46, 50], [33, 40, 45, 48]], 2.6, 0.42)   # hours pass, heat, thirst
mseq(F(514), F(724), 84, [69, None, 72, None, 76, None, 72, None], 0.12)
pads(F(724), F(787), [[33, 40, 45, 46]], 2.2, 0.38, 0.5, 0.3)                       # something in the bushes: low cluster
heart(F(735), F(787), 84, 0.38)
roll(F(762), F(785), 0.3)
cutp = int(F(786) * SR); fade = int(0.04 * SR); music[cutp - fade:cutp] *= np.linspace(1, 0, fade); music[cutp:int(F(800) * SR)] = 0   # music cuts before the twist
place(music, drum(1.4, 40), F(787), 0.9); place(music, brass(45, 1.3) + brass(46, 1.3), F(787), 0.45); place(music, brass(33, 1.4), F(787), 0.4)   # sting
pads(F(800), F(923), [[33, 40, 45, 48], [34, 41, 46, 49]], 2.4, 0.38, 0.45, 0.5)   # the shape: dread
heart(F(809), F(923), 96, 0.36)
pads(F(923), F(1058), [[38, 45, 50, 53], [37, 44, 49, 52]], 2.0, 0.4, 0.45, 0.3); pulse(F(923), F(1058), 120, 0.45)   # back away, fall
roll(F(985), F(1006), 0.3)
pads(F(1058), F(1370), [[33, 40, 45, 48], [29, 36, 41, 45], [31, 38, 43, 47], [28, 35, 40, 43]], 2.8, 0.36, 0.3, 0.6)   # night
heart(F(1150), F(1252), 64, 0.28)
pads(F(1370), F(1478), [[48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]], 1.8, 0.4, 0.4, 0.3)   # morning
for k_, ch in enumerate([[45, 52, 57, 64], [47, 54, 59, 66], [48, 55, 60, 67]]): place(music, pad(ch, 1.4, 0.5, 0.2), F(1478) + k_ * 0.45, 0.45)   # hope swell
pads(F(1517), F(1587), [[45, 52, 57, 60], [43, 50, 55, 59]], 1.2, 0.42, 0.45, 0.1)   # sprint
pulse(F(1517), F(1587), 150, 0.55); seq(F(1517), F(1587), 150, [57, 60, 64, 69, 64, 60], 0.18, 0.15)
place(music, pad([33, 40, 45, 46, 52], F(1661) - F(1600) + 0.2, 0.5, 0.8), F(1600), 0.42)   # empty clearing -> loop
# music drops to silence for 0.3 s right before each pivot ("but no one", "Then you hear", "but your foot", "Only to find")
for tw in (F(117), F(724), F(946), F(1587)):
    a_, b_, fd = int((tw - 0.3) * SR), int(tw * SR), int(0.02 * SR)
    music[a_ - fd:a_] *= np.linspace(1, 0, fd, dtype=np.float32); music[a_:b_] = 0; music[b_:b_ + fd] *= np.linspace(0, 1, fd, dtype=np.float32)
# ================= AMAZON: sfx =================
def bird(t0, g=0.25):
    f0 = 1300 + rng.random() * 900; n = 2 + int(rng.random() * 3)
    for k in range(n): place(sfx, filt(chirp(f0 * (1 + 0.08 * k * (1 if rng.random() > 0.5 else -1))), hi=2600), t0 + k * (0.09 + 0.05 * rng.random()), g * 0.45)
def ambience(t0, t1, g=0.12, birds=0.6, ins=0.0, crk=0.0):
    d = t1 - t0; place(sfx, wind(d, 1.0), t0, g)
    t = t0
    while t < t1 - 0.4:
        if rng.random() < birds: bird(t, 0.12 + 0.12 * rng.random())
        if rng.random() < crk: place(sfx, filt(cricket(), hi=3000), t, 0.06 + 0.04 * rng.random())
        t += 0.35 + rng.random() * 0.5
    if ins > 0: place(sfx, buzz(d) * 0.3, t0, ins)
ambience(0, F(1058), 0.12, 0.2)
ambience(F(1058), F(1370), 0.1, 0.0, 0.0, 0.5)
ambience(F(1370), F(1661), 0.12, 0.35)
place(sfx, boom(1.2, 60), 0, 0.85); place(sfx, drum(0.8, 50), 0, 1.0); place(sfx, rustle(0.6), 0, 0.4)            # hook hit
place(sfx, whoosh(0.6), F(24), 0.4); place(sfx, whoosh(0.7), F(48), 0.45)
place(sfx, rustle(0.8), F(62), 0.4); place(sfx, shimmer(), F(64), 0.25)                                            # guide vanishes
place(sfx, whoosh(0.5), F(87), 0.45); place(sfx, drum(0.5, 55), F(89), 0.6)                                        # shout
for k_ in range(3): bird(F(140 + 8 * k_), 0.3)                                                                     # only birds answer
place(sfx, swish(), F(173), 0.4); place(sfx, swish(), F(205), 0.3)                                                # spin around
place(sfx, beep(440, 0.14), F(268), 0.3); place(sfx, beep(370, 0.18), F(273), 0.28); place(sfx, beep(520, 0.12), F(291), 0.25); place(sfx, beep(440, 0.12), F(295), 0.22)   # no signal / no map
for k_ in range(3): place(sfx, beep(480 - 50 * k_, 0.1), F(313 + 6 * k_), 0.22)                                   # dying battery
place(sfx, swish(), F(349), 0.4)
for k_ in range(13): place(sfx, crunch(), F(352 + 5 * k_), 0.45)                                                  # walking on leaves
place(sfx, rustle(0.9), F(415), 0.5); place(sfx, rustle(0.7), F(432), 0.45); place(sfx, rustle(0.6), F(446), 0.4)   # vines
place(sfx, squelch(), F(460), 0.55); place(sfx, squelch(), F(470), 0.6); place(sfx, squelch(), F(490), 0.45)        # mud
place(sfx, whoosh(0.6), F(512), 0.4); place(sfx, shimmer(), F(514), 0.3)                                           # +3 hours
place(sfx, plip(700), F(548), 0.3); place(sfx, gulp(), F(570), 0.45); place(sfx, plip(600), F(582), 0.25)          # last sip
place(sfx, swish(), F(592), 0.4); place(sfx, crackle(1.6), F(596), 0.2); place(sfx, wobble(1.0), F(615), 0.25)     # heat
place(sfx, crackle(1.0), F(645), 0.2)
for k_, fr in enumerate([672, 684, 696, 708, 720]): place(sfx, crunch(), F(fr), 0.45)                             # every step
place(sfx, swish(), F(724), 0.4)
for k_, fr in enumerate([736, 749, 760, 771, 779]): place(sfx, rustle(0.45), F(fr), 0.55)                         # bushes shake
place(sfx, thump(), F(787), 0.8); place(sfx, boom(1.0, 55), F(787), 0.5)                                           # freeze
place(sfx, groan(2.0, 52), F(820), 0.5); place(sfx, groan(1.6, 46), F(850), 0.45)                                  # something massive breathes
for k_, fr in enumerate([830, 845, 860]): place(sfx, step() * 1.5, F(fr), 0.35)
place(sfx, rustle(0.8), F(875), 0.5); place(sfx, whoosh(0.8), F(880), 0.35)                                       # disappears
for k_, fr in enumerate([926, 938, 950]): place(sfx, crunch(), F(fr), 0.4)                                         # back away
place(sfx, squelch(), F(958), 0.7); place(sfx, squelch(), F(964), 0.5)                                             # foot sinks
place(sfx, whoosh(0.5), F(996), 0.5); place(sfx, land(1.0), F(1008), 0.9); place(sfx, crunch(), F(1009), 0.5)     # fall
place(sfx, filt(scratch(0.5), hi=3500), F(1012), 0.2); place(sfx, thump(), F(1044), 0.4)                                         # scrape, root
place(sfx, swish(), F(1058), 0.4); place(sfx, wind(2.5, 1.0), F(1060), 0.2)                                       # night falls
place(sfx, drum(0.6, 45), F(1123), 0.6); place(sfx, filt(buzz(3.0), hi=1200), F(1150), 0.12); place(sfx, filt(buzz(2.0), hi=1200), F(1165), 0.08)   # pitch black, insects
place(sfx, groan(1.8, 58), F(1198), 0.4); place(sfx, groan(1.2, 64), F(1222), 0.25); place(sfx, groan(1.4, 50), F(1236), 0.35)   # unseen predators
for k_, fr in enumerate([1256, 1266, 1276, 1286]): place(sfx, crunch(), F(fr), 0.35)
place(sfx, rustle(1.0), F(1290), 0.4); place(sfx, rustle(0.6), F(1306), 0.3)                                       # curl up
place(sfx, whoosh(0.7), F(1368), 0.35); place(sfx, shimmer(), F(1370), 0.35)                                       # morning
for k_ in range(5): bird(F(1374 + 9 * k_), 0.3)
for k_ in range(3): place(sfx, click(1.0), F(1414 + 7 * k_), 0.4)                                                  # dead phone
place(sfx, filt(ping(1100), hi=3000), F(1494), 0.2); place(sfx, drum(0.5, 55), F(1490), 0.5)                                      # distant voice
place(sfx, swish(), F(1517), 0.45)
for k_ in range(23): place(sfx, crunch(), F(1520 + 3 * k_), 0.45)                                                  # sprint
for fr in (1550, 1562, 1574): place(sfx, rustle(0.5), F(fr), 0.5)                                                  # pushing through brush
place(sfx, rustle(0.9), F(1586), 0.5); place(sfx, boom(1.4, 50), F(1588), 0.55)                                    # empty clearing
place(sfx, wind(2.4, 1.0), F(1590), 0.3)
place(sfx, drum(0.6, 48), F(1626), 0.6); place(sfx, whoosh(0.9), F(1634), 0.35)                                    # realizing -> loop
for fc in [50, 89, 132, 236, 266, 415, 458, 541, 640, 691, 809, 873, 923, 994, 1123, 1150, 1196, 1253, 1317, 1412, 1441, 1478, 1587, 1626]:
    place(sfx, swish(), F(fc) - 0.08, 0.15)
# ---------------- voice-first mix ----------------
voice = load("work/voice_t.wav")
def gated_rms(x, thr_db=-40):
    n = int(0.4 * SR); blocks = [x[i:i + n] for i in range(0, len(x) - n, n // 2)]
    r = np.array([np.sqrt(np.mean(b ** 2)) for b in blocks]); ab = r[r > 10 ** (thr_db / 20)]; return np.sqrt(np.mean(ab ** 2))
sfx = filt(sfx, hi=4500); music = filt(music, hi=5000)   # no piercing highs (user: less screechy)
vr = gated_rms(voice); vp = np.abs(voice).max()
music *= (vr * 10 ** (-20.1 / 20)) / gated_rms(music, -70)   # music bed ~-22 dB under the voice after ducking
env_v = filt(np.abs(voice), hi=4); env_v = np.clip(env_v / (vr + 1e-9), 0, 1)
music *= (1 - 0.35 * env_v)                                    # duck under speech
sfx *= (vp * 0.5) / (np.abs(sfx).max() + 1e-9)                 # SFX peaks capped at 0.5x the voice peak
fo = int(0.25 * SR); env = np.ones(N, np.float32); env[-fo:] = np.linspace(1, 0, fo); music *= env; sfx *= env   # clean loop tail
mix = voice + music + sfx
pk = np.abs(mix).max()
if pk > 0.98: mix *= 0.98 / pk
db = lambda a, b: 20 * np.log10(a / b)
print(json.dumps({"music_vs_voice_dB": round(float(db(gated_rms(music, -70), vr)), 1), "sfx_peak_vs_voice_peak": round(float(np.abs(sfx).max() / vp), 2), "mix_peak": round(float(np.abs(mix).max()), 3)}))
for name, x in [("work/music.wav", music), ("work/sfx.wav", sfx), ("mix_raw.wav", mix)]:
    w = wave.open(name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
