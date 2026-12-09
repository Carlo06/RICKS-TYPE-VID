"""Music bed + SFX for "What if ants became as big as humans", then a voice-first mix."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 2094 / 30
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
# ================= ANTS: music =================
def skitter(d=0.5, rate=38, g=1.0):   # many tiny leg ticks
    x = np.zeros(int(d * SR), np.float32); k = 0.0
    while k < d - 0.05: tk = tick(); i = int(k * SR); x[i:i + len(tk)] += tk[: len(x) - i] * (0.5 + 0.5 * rng.random()); k += (0.6 + 0.8 * rng.random()) / rate
    return x * np.minimum(1, tt(d) / 0.05) * np.minimum(1, (d - tt(d)) / 0.08).clip(0) * g
def mclick():   # mandible snap: two sharp clicks
    return np.concatenate([click(1.4), np.zeros(int(0.05 * SR), np.float32), click(1.0)])
def hiss(d=0.6):
    t = tt(d); return filt(rng.standard_normal(len(t)).astype(np.float32), lo=3000, hi=9000) * np.sin(np.pi * t / d) * 0.6
def feet(t0, t1, bpm=150, g=0.5):   # marching colony: soft rhythmic thuds + skitter
    b = 60 / bpm; t = t0
    while t < t1: place(sfx, land(0.5), t, g); place(sfx, skitter(0.18, 50), t + b / 2, g * 0.6); t += b
march(0, F(708), 118, mg=0.2, box=True, hat=False)                     # sneaky plucky march (setup + city)
for k_, ch in enumerate([[48, 55, 60, 64], [45, 52, 57, 64], [41, 48, 57, 60], [43, 50, 55, 62]] * 5):   # science: wide pad + music box
    t0_ = F(715) + k_ * 2.95
    if t0_ < F(1255): place(music, pad(ch, min(3.4, F(1255) - t0_ + 0.3)), t0_, 0.45)
mseq(F(715), F(1255), 80, [72, 76, 79, None, 84, None, 79, 76], 0.2)
heart(F(806), F(872), 72, 0.35); heart(F(1040), F(1142), 76, 0.35)
march(F(1261), F(1692), 132, mg=0.22, box=True)                         # colony hunting for food: busier
for k_, ch in enumerate([[36, 43, 48, 51], [34, 41, 46, 50], [32, 39, 44, 48], [31, 38, 43, 47]] * 3):  # dread: dark pads + heartbeat
    t0_ = F(1699) + k_ * 2.4
    if t0_ < F(1972): place(music, pad(ch, min(2.9, F(1972) - t0_ + 0.1), 0.45, 0.4), t0_, 0.5)
heart(F(1776), F(1972), 84, 0.45); roll(F(1925), F(1971), 0.4)
cut = int(F(1972) * SR); fade = int(0.04 * SR); music[cut - fade:cut] *= np.linspace(1, 0, fade); music[cut:] = 0   # music cuts before the twist
for k_, (n, d) in enumerate([(55, 0.32), (54, 0.32), (53, 1.5)]): place(music, brass(n, d), F(1974) + k_ * 0.35, 0.45); place(music, brass(n - 12, d), F(1974) + k_ * 0.35, 0.32)
place(music, drum(1.4, 42), F(1974), 0.9)
# music drops to silence for 0.3 s right before each pivot ("But here's the catch", "But the scariest part")
for tw in (F(715), F(1699)):
    a_, b_, fd = int((tw - 0.3) * SR), int(tw * SR), int(0.02 * SR)
    music[a_ - fd:a_] *= np.linspace(1, 0, fd, dtype=np.float32); music[a_:b_] = 0; music[b_:b_ + fd] *= np.linspace(0, 1, fd, dtype=np.float32)
# ================= ANTS: sfx =================
place(sfx, drum(0.8, 50), 0, 1.0); place(sfx, skitter(1.4, 30), 0, 0.7); place(sfx, mclick(), F(14), 0.4)          # hook hit + legs
place(sfx, skitter(0.8, 18), F(50), 0.4); place(sfx, step(), F(60), 0.3); place(sfx, step(), F(78), 0.3)
place(sfx, plip(900), F(98), 0.45); place(sfx, boing(), F(107), 0.4)                                                    # antenna tap, shock
place(sfx, whoosh(0.4), F(115), 0.5); place(sfx, mclick(), F(140), 0.6); place(sfx, hiss(0.7), F(142), 0.4)            # crash-in, mandibles
place(sfx, whoosh(0.4), F(160), 0.45); place(sfx, creak(0.7), F(166), 0.35); place(sfx, skitter(1.0, 22), F(170), 0.4)
place(sfx, swish(), F(215), 0.5); place(sfx, swish(), F(220), 0.4); place(sfx, plip(800), F(229), 0.45); place(sfx, boing(), F(231), 0.35)
for k_ in range(3): place(sfx, chirp(3000 + 200 * k_), F(246 + 14 * k_), 0.2)
for k_ in range(6): place(sfx, step(), F(246 + 7 * k_), 0.25)
place(sfx, whoosh(0.8), F(272), 0.35); place(sfx, skitter(1.0, 24), F(300), 0.45); place(sfx, skitter(1.0, 24), F(330), 0.5)
place(sfx, whoosh(0.3), F(344), 0.5); place(sfx, mclick(), F(348), 0.55); place(sfx, hiss(0.5), F(350), 0.35)
place(sfx, ding(), F(393), 0.3); place(sfx, whoosh(0.4), F(395), 0.5)
place(sfx, clank(), F(404), 0.45); place(sfx, rustle(0.6), F(408), 0.45); place(sfx, rustle(0.6), F(412), 0.4); place(sfx, skitter(1.0, 30), F(404), 0.45)
place(sfx, whoosh(0.3), F(424), 0.5); place(sfx, boing(), F(428), 0.4)
place(sfx, whoosh(0.5), F(437), 0.45); place(sfx, skitter(5.0, 60, 1.0), F(440), 0.35); place(sfx, murmur(4.0), F(440), 0.3)
place(sfx, horn(0.5, 110), F(476), 0.35); place(sfx, horn(0.4, 130), F(488), 0.3)
place(sfx, skitter(1.0, 40), F(497), 0.35); place(sfx, mclick(), F(530), 0.5); place(sfx, grind(1.2), F(552), 0.4); place(sfx, creak(0.8), F(560), 0.35); place(sfx, thump(), F(575), 0.35)
place(sfx, whoosh(0.5), F(585), 0.45); place(sfx, rustle(0.8), F(600), 0.35); place(sfx, skitter(1.2, 24), F(610), 0.35)
place(sfx, ding(), F(663), 0.3); place(sfx, skitter(1.0, 24), F(660), 0.35)
place(sfx, whoosh(0.25), F(727), 0.45); place(sfx, whoosh(0.5), F(743), 0.45)
place(sfx, inflate(0.9), F(765), 0.5); place(sfx, shimmer(), F(766), 0.3)
place(sfx, creak(1.0), F(818), 0.35); place(sfx, groan(1.2, 80), F(830), 0.3); place(sfx, boom(1.4, 60), F(860), 0.7); place(sfx, thump(), F(860), 0.8)
place(sfx, ding(), F(876), 0.3); place(sfx, buzzer(), F(892), 0.3); place(sfx, swish(), F(912), 0.35)
for k_ in range(6): place(sfx, plip(500 + 90 * k_), F(918 + 3 * k_), 0.3)
place(sfx, ding(), F(936), 0.25); place(sfx, ding(), F(962), 0.25); place(sfx, buzzer(), F(985), 0.45); place(sfx, thump(), F(985), 0.6)
place(sfx, creak(1.2), F(1020), 0.35); place(sfx, crunch(), F(1066), 0.6); place(sfx, thump(), F(1067), 0.7)
place(sfx, swish(), F(1073), 0.35); place(sfx, groan(1.0, 70), F(1098), 0.3); place(sfx, boom(1.6, 55), F(1112), 0.8); place(sfx, thump(), F(1112), 0.9); place(sfx, crunch(), F(1113), 0.5)
for fr in (1147, 1165, 1192): place(sfx, plip(1100), F(fr), 0.45)
place(sfx, whoosh(0.8), F(1200), 0.35); place(sfx, inflate(0.6), F(1222), 0.45); place(sfx, shimmer(), F(1236), 0.35)
place(sfx, swish(), F(1259), 0.35); place(sfx, ding(), F(1303), 0.35); place(sfx, chalk(0.4), F(1280), 0.3)
place(sfx, whoosh(0.5), F(1332), 0.45); place(sfx, wind(3.0, 0.5), F(1335), 0.35); place(sfx, skitter(3.0, 45), F(1335), 0.4); place(sfx, whoosh(1.4), F(1384), 0.35)
place(sfx, crash(0.6, 150, 3000), F(1436), 0.5); place(sfx, thump(), F(1438), 0.6); place(sfx, creak(0.5), F(1432), 0.35)
for k_ in range(4): place(sfx, crunch(), F(1446 + 6 * k_), 0.35)
place(sfx, whoosh(0.3), F(1467), 0.45); place(sfx, whoosh(0.4), F(1485), 0.45)
place(sfx, creak(0.4), F(1496), 0.4); place(sfx, clank(), F(1501), 0.55); place(sfx, splat(), F(1503), 0.45); place(sfx, crunch(), F(1506), 0.35)
place(sfx, swish(), F(1516), 0.35); place(sfx, wobble(0.8), F(1522), 0.3)
place(sfx, swish(), F(1539), 0.35); place(sfx, skitter(1.2, 30), F(1545), 0.35); place(sfx, boing(), F(1582), 0.4); place(sfx, ding(), F(1584), 0.35)
place(sfx, swish(), F(1638), 0.35); place(sfx, plip(700), F(1663), 0.35); place(sfx, swish(), F(1668), 0.55); place(sfx, thump(), F(1677), 0.45)
place(sfx, wind(2.6, 0.5), F(1699), 0.3)
for k_ in range(6): place(sfx, cricket(), F(1705 + 12 * k_), 0.15)
for fr in (1745, 1752, 1760, 1766): place(sfx, tick(), F(fr), 0.5)
feet(F(1776), F(1851), 150, 0.4); place(sfx, swish(), F(1813), 0.35)
place(sfx, whoosh(0.5), F(1849), 0.45); place(sfx, wind(2.0, 0.6), F(1852), 0.35); feet(F(1870), F(1914), 140, 0.25)
place(sfx, whoosh(0.3), F(1942), 0.4)
place(sfx, whoosh(0.4), F(1971), 0.45)
for k_ in range(4): place(sfx, tick(), F(1990 + 9 * k_), 0.4)
place(sfx, swish(), F(1996), 0.35); place(sfx, swish(), F(2012), 0.35)
place(sfx, whoosh(0.3), F(2028), 0.45); place(sfx, skitter(0.8, 14), F(2034), 0.35); place(sfx, whoosh(0.3), F(2056), 0.45); place(sfx, boing(), F(2060), 0.35)
place(sfx, drum(0.6, 45), F(2086), 0.7)
for fc in [46, 73, 205, 242, 296, 330, 362, 470, 497, 528, 552, 646, 715, 806, 872, 914, 1015, 1075, 1142, 1261, 1380, 1426, 1518, 1541, 1580, 1640, 1740, 1776, 1815, 1915, 2058]: place(sfx, swish(), F(fc) - 0.08, 0.22)
# ---------------- voice-first mix ----------------
voice = load("voice.wav")
# soften the trailing "ts" burst after "ants" (read as a stutter at 60.1 s)
_i0, _i1 = int(60.085 * SR), int(60.175 * SR); _g = np.ones(N, np.float32); _r = int(0.008 * SR)
_g[_i0:_i1] = 0.3; _g[_i0 - _r:_i0] = np.linspace(1, 0.3, _r); _g[_i1:_i1 + _r] = np.linspace(0.3, 1, _r); voice *= _g
def gated_rms(x, thr_db=-40):
    n = int(0.4 * SR); blocks = [x[i:i + n] for i in range(0, len(x) - n, n // 2)]
    r = np.array([np.sqrt(np.mean(b ** 2)) for b in blocks]); ab = r[r > 10 ** (thr_db / 20)]; return np.sqrt(np.mean(ab ** 2))
vr = gated_rms(voice); vp = np.abs(voice).max()
mus_g = (vr * 10 ** (-20.1 / 20)) / gated_rms(music, -70)   # music bed -22 dB under the voice
music *= mus_g
# duck music gently under speech (envelope follower on the voice)
env_v = filt(np.abs(voice), hi=4); env_v = np.clip(env_v / (vr + 1e-9), 0, 1)
music *= (1 - 0.35 * env_v)
sfx_g = (vp * 0.5) / (np.abs(sfx).max() + 1e-9)      # SFX peaks capped at 0.5x the voice peak
sfx *= sfx_g
mix = voice + music + sfx
pk = np.abs(mix).max()
if pk > 0.98: mix *= 0.98 / pk
db = lambda a, b: 20 * np.log10(a / b)
print(json.dumps({"music_vs_voice_dB": round(float(db(gated_rms(music, -70), vr)), 1), "sfx_peak_vs_voice_peak": round(float(np.abs(sfx).max() / vp), 2), "mix_peak": round(float(np.abs(mix).max()), 3)}))
for name, x in [("work/music.wav", music), ("work/sfx.wav", sfx), ("mix_raw.wav", mix)]:
    w = wave.open(name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


# ---------------- v2 retime: drop dead air at the cuts (10 ms crossfades), then 1.05x tempo ----------------
CJ = json.load(open("work/cuts.json")); XF = int(0.01 * SR)
def cut(x):
    out, pos = [], 0
    for a, b in CJ["segs"]:
        ia, ib = int(a * SR), int(b * SR); out.append(x[pos:ia + XF].copy()); pos = ib
    out.append(x[pos:].copy()); y = out[0]
    for seg in out[1:]:
        r = np.linspace(0, 1, XF, dtype=np.float32); y[-XF:] = y[-XF:] * (1 - r) + seg[:XF] * r; y = np.concatenate([y, seg[XF:]])
    return y
for name, x in [("work/voice_cut.wav", voice), ("work/mix_cut.wav", mix)]:
    y = cut(x); w = wave.open(name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
for a_, b_ in [("work/voice_cut.wav", "work/voice2.wav"), ("work/mix_cut.wav", "mix_raw.wav")]:
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", a_, "-af", f"atempo={CJ['spd']}", b_], check=True)
print("retimed", round(len(cut(voice)) / SR / CJ["spd"], 2), "s")
