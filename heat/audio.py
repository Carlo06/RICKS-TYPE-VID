"""Music bed + SFX for "Heat" (one man, one burning day), then a voice-first mix."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 1432 / 30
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
# ================= HEAT: music =================
march(0, F(182), 120, mg=0.16, box=False)                                                   # street + sprint home: tense bouncy march
for k_, ch in enumerate([[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]] * 3):   # noon heat: warm minor pads + music box
    t0_ = F(185) + k_ * 2.2
    if t0_ < F(516): place(music, pad(ch, min(2.7, F(516) - t0_ + 0.3), 0.4, 0.3), t0_, 0.45)
mseq(F(185), F(390), 92, [69, None, 72, 76, None, 72, 69, None], 0.15)
march(F(516), F(744), 134, mg=0.2, box=False, brassy=True)                                   # heat keeps building, dizzy, stumble: driving march
roll(F(722), F(744), 0.3)
cutp = int(F(744) * SR) - int(0.05 * SR); fade = int(0.04 * SR); music[cutp - fade:cutp] *= np.linspace(1, 0, fade); music[cutp:] = 0   # music cuts before the twist (power dies)
place(music, wahwah(), F(745), 0.5); place(music, drum(1.2, 40), F(744), 0.8)              # sting
for k_, ch in enumerate([[38, 45, 50, 53], [36, 43, 48, 52], [34, 41, 46, 50], [33, 40, 45, 48]] * 4):   # silent house -> collapse: dark pads
    t0_ = F(790) + k_ * 2.4
    if t0_ < F(1317): place(music, pad(ch, min(2.9, F(1317) - t0_ + 0.2), 0.45, 0.5), t0_, 0.42)
heart(F(912), F(1095), 92, 0.35); heart(F(1180), F(1280), 58, 0.3)
for k_, ch in enumerate([[33, 40, 45, 52], [34, 41, 46, 53], [36, 43, 48, 55]]):           # outside is hotter: rising swell to the loop
    t0_ = F(1317) + k_ * 1.25; place(music, pad(ch, 1.6, 0.5, 0.3), t0_, 0.5)
place(music, pad([36, 43, 48, 55, 60], F(1431) - F(1393) + 0.2, 0.5, 0.3), F(1393), 0.5)
# music drops to silence for 0.3 s right before each pivot ("but the heat", "but the power", "But outside")
for tw in (F(516), F(718), F(1280)):
    a_, b_, fd = int((tw - 0.3) * SR), int(tw * SR), int(0.02 * SR)
    music[a_ - fd:a_] *= np.linspace(1, 0, fd, dtype=np.float32); music[a_:b_] = 0; music[b_:b_ + fd] *= np.linspace(0, 1, fd, dtype=np.float32)
# ================= HEAT: sfx =================
place(sfx, boom(1.2, 60), 0, 0.85); place(sfx, drum(0.8, 50), 0, 1.0); place(sfx, crackle(2.2), 0, 0.3)          # hook hit + heat sizzle
place(sfx, whoosh(0.6), F(48), 0.5); place(sfx, shimmer(), F(52), 0.35); place(sfx, boom(1.0, 70), F(52), 0.45)    # the burning sun
place(sfx, crackle(1.2), F(60), 0.25)
place(sfx, whoosh(0.5), F(77), 0.5)
for k_ in range(8): place(sfx, step(), F(80 + 5 * k_), 0.35)                                                       # sprint up the walk
for k_ in range(2): place(sfx, woodstep(), F(108 + 4 * k_), 0.35)                                                   # porch
place(sfx, creak(0.5), F(112), 0.4); place(sfx, thump(), F(128), 0.9); place(sfx, crash(0.35, 120, 1800), F(128), 0.35)   # door slam
place(sfx, swish(), F(184), 0.4); place(sfx, rustle(1.2), F(198), 0.4); place(sfx, swish(), F(228), 0.25)             # curtains
place(sfx, whoosh(0.4), F(247), 0.4); place(sfx, crackle(1.6), F(255), 0.2)
place(sfx, whoosh(0.5), F(300), 0.5); place(sfx, rumble(1.3, 300), F(306), 0.45); place(sfx, crackle(1.2), F(309), 0.3)   # open furnace
place(sfx, squelch(), F(350), 0.4); place(sfx, squelch(), F(368), 0.35)                                             # sticky shirt
for k_ in range(4): place(sfx, drum(0.3, 50), F(390 + 13 * k_), 0.8); place(sfx, drum(0.25, 46), F(390 + 13 * k_) + 0.18, 0.5)   # heart pounds
place(sfx, gust(1.6, 1.0, 300, 1800), F(436), 0.35); place(sfx, gust(1.4, 1.0, 300, 1800), F(462), 0.3)            # fan air
place(sfx, swish(), F(479), 0.4); place(sfx, plip(), F(488), 0.3); place(sfx, plip(1100), F(497), 0.25); place(sfx, plip(950), F(506), 0.25)   # dripping sweat
for k_, fr in enumerate([522, 530, 538, 546]): place(sfx, beep(1320 + 220 * k_, 0.09), F(fr), 0.35)                 # thermostat climbs
place(sfx, wobble(1.2), F(562), 0.35); place(sfx, wobble(1.0), F(598), 0.3); place(sfx, whoosh(0.8), F(632), 0.35)    # dizzy
place(sfx, wobble(0.9), F(640), 0.25)
place(sfx, swish(), F(673), 0.4)
for k_, fr in enumerate([680, 691, 703]): place(sfx, woodstep(), F(fr), 0.4)                                        # stumble
place(sfx, beep(1760, 0.08), F(700), 0.3); place(sfx, beep(1760, 0.08), F(709), 0.3)                               # remote
place(sfx, glitch(), F(744), 0.5); place(sfx, thump(), F(744), 0.7)                                                 # power dies
t_ = tt(1.6); place(sfx, filt((np.sin(2 * np.pi * np.cumsum(220 * np.exp(-t_ * 1.6) + 30) / SR) * np.exp(-t_ * 1.2) * 0.5).astype(np.float32), hi=1500), F(745), 0.5)   # spin-down
place(sfx, crackle(1.8), F(800), 0.15); place(sfx, creak(0.8), F(826), 0.35)                                        # silence, still ceiling fan
for k_ in range(3): place(sfx, click(1.0), F(849 + 8 * k_), 0.45)                                                  # dead remote clicks
place(sfx, crackle(1.4), F(872), 0.3); place(sfx, swish(), F(910), 0.4); place(sfx, ding(), F(916), 0.3)            # body-temp tag
place(sfx, wobble(1.0), F(946), 0.3)
place(sfx, swish(), F(990), 0.25); place(sfx, clink(), F(1004), 0.35)                                               # misses the glass
place(sfx, creak(0.5), F(1026), 0.35); place(sfx, thump(), F(1053), 0.5)                                            # knees buckle
place(sfx, whoosh(0.5), F(1098), 0.5); place(sfx, land(1.0), F(1110), 0.9); place(sfx, boom(0.8, 50), F(1110), 0.5)  # collapse
place(sfx, tick(), F(1116), 0.5); place(sfx, tick(), F(1120), 0.3)                                                  # cap lands
place(sfx, whoosh(0.5), F(1131), 0.4)
for k_ in range(4): place(sfx, beep(1000, 0.1), F(1140 + 11 * k_ + 2 * k_ * k_), 0.3 - 0.05 * k_)                 # EKG slowing
place(sfx, rumble(1.5, 90), F(1135), 0.3)
place(sfx, swish(), F(1178), 0.3)
for k_, fr in enumerate([1250, 1261, 1272]): place(sfx, rustle(0.5), F(fr), 0.35); place(sfx, step(), F(fr + 4), 0.2)   # crawl pulls
place(sfx, creak(0.9), F(1284), 0.45); place(sfx, whoosh(1.2), F(1287), 0.45); place(sfx, shimmer(), F(1288), 0.4); place(sfx, crackle(2.0), F(1290), 0.35)   # door: blinding heat
place(sfx, swish(), F(1315), 0.4); place(sfx, crackle(2.0), F(1320), 0.3)
place(sfx, shimmer(), F(1353), 0.35); place(sfx, crackle(1.4), F(1360), 0.2)                                       # next morning
place(sfx, whoosh(0.6), F(1390), 0.4); place(sfx, boom(1.2, 55), F(1393), 0.45); place(sfx, crackle(1.0), F(1396), 0.25)   # the same burning sky
place(sfx, whoosh(0.4), F(1412), 0.35)
for fc in [50, 77, 133, 248, 342, 390, 433, 516, 559, 634, 718, 769, 824, 848, 976, 1021, 1095, 1180, 1247, 1280, 1353, 1393, 1414]:
    place(sfx, swish(), F(fc) - 0.08, 0.18)
# ---------------- voice-first mix ----------------
voice = load("work/voice_t.wav")
def gated_rms(x, thr_db=-40):
    n = int(0.4 * SR); blocks = [x[i:i + n] for i in range(0, len(x) - n, n // 2)]
    r = np.array([np.sqrt(np.mean(b ** 2)) for b in blocks]); ab = r[r > 10 ** (thr_db / 20)]; return np.sqrt(np.mean(ab ** 2))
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
