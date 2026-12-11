"""Music bed + SFX for "Round One" (boxing), then a voice-first mix."""
import numpy as np, subprocess, wave, json

SR = 48000
NI = 0
DUR = 2935 / 30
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
F = lambda fr: (fr + NI) / 30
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

F = lambda fr: (fr + NI) / 30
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
# ================= ROUND ONE: music =================
def pads(t0, t1, chords, step=2.4, g=0.45, bright=0.4, att=0.4, octv=0):
    k = 0; t = t0
    while t < t1 - 0.2:
        ch = [n + octv for n in chords[k % len(chords)]]; place(music, pad(ch, min(step + 0.5, t1 - t + 0.2), bright, att), t, g); t += step; k += 1
def pulse(t0, t1, bpm, g=0.55, f0=52):
    b = 60 / bpm; t = t0
    while t < t1: place(music, drum(0.35, f0), t, g); t += b
def clap(g=1.0):
    t = tt(0.18); return filt((rng.standard_normal(len(t)) * np.exp(-t / 0.03)).astype(np.float32), lo=600, hi=2600) * 0.6 * g
def stomp(t0, t1, bpm=92, g=0.5):
    b = 60 / bpm; t = t0
    while t < t1: place(music, drum(0.3, 58), t, g); place(music, drum(0.3, 58), t + b * 0.5, g * 0.8); place(music, clap(), t + b, g * 0.7); t += 2 * b
DM = [[38, 45, 50, 53], [34, 41, 46, 50], [36, 43, 48, 52], [33, 40, 45, 49]]
FIGHT = [[38, 45, 50, 53], [36, 43, 48, 51], [34, 41, 46, 50], [33, 40, 45, 48]]
pads(0, F(507), DM, 2.4, 0.42); stomp(F(60), F(507), 92, 0.4); seq(F(98), F(507), 92, [50, 53, 57, 53, 50, 53, 58, 53], 0.11, 0.18)
pads(F(507), F(1226), FIGHT, 1.8, 0.42, 0.45, 0.25); pulse(F(507), F(1226), 128, 0.5); seq(F(507), F(1226), 128, [62, 65, 69, 65, 62, 65, 70, 65], 0.13, 0.14)
pads(F(1226), F(1540), [[33, 40, 45, 48], [34, 41, 46, 49]], 2.2, 0.4, 0.45, 0.4); heart(F(1274), F(1397), 84, 0.42)
pulse(F(1397), F(1540), 112, 0.42)
pads(F(1540), F(2105), [[38, 45, 50, 51], [37, 44, 49, 50]], 1.6, 0.4, 0.5, 0.2)
b_ = F(1540)
while b_ < F(2105): bpm = 112 + 40 * (b_ - F(1540)) / (F(2105) - F(1540)); place(music, drum(0.35, 50), b_, 0.5); b_ += 60 / bpm
heart(F(1773), F(2105), 100, 0.3); roll(F(2070), F(2104), 0.3)
cutp = int(F(2104) * SR); fade = int(0.04 * SR); music[cutp - fade:cutp] *= np.linspace(1, 0, fade); music[cutp:int(F(2158) * SR)] = 0   # music cuts before the twist
place(music, drum(1.4, 40), F(2111), 0.9); place(music, brass(38, 1.3) + brass(39, 1.3), F(2111), 0.45); place(music, brass(26, 1.4), F(2111), 0.4)   # sting
place(music, pad([26, 33, 38], F(2158) - F(2125) + 0.3, 0.5, 0.4), F(2125), 0.32)
march(F(2158), F(2571), 132, mel=True, mg=0.2, brassy=True)                     # the escape: the tables turn
fanfare(F(2575), 0.3); march(F(2605), F(2805), 132, mel=True, mg=0.2, brassy=True)  # survived!
pads(F(2805), DUR, DM, 2.4, 0.42); pulse(F(2847), DUR, 92, 0.42)       # round two looms -> loops into the opening
# 0.3 s silences right before each pivot line
for fr in (1226, 1397, 2517, 2805):
    tw = F(fr); a_, b2, fd = int((tw - 0.3) * SR), int(tw * SR), int(0.02 * SR)
    music[a_ - fd:a_] *= np.linspace(1, 0, fd, dtype=np.float32); music[a_:b2] = 0; music[b2:b2 + fd] *= np.linspace(0, 1, fd, dtype=np.float32)
# ================= ROUND ONE: sfx (soft, low-passed) =================
def cheer(d, bright=1.0):
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=350, hi=2600 * bright)
    x *= (0.7 + 0.3 * np.sin(2 * np.pi * 2.3 * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * 5.1 * t))
    return x * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.5).clip(0)
def crowd(t0, t1, g=0.14):
    d = t1 - t0; place(sfx, cheer(d, 0.8), t0, g); place(sfx, murmur(d), t0, g * 1.4)
def punchw(d=0.32):   # fast low whoosh of a glove
    t = tt(d); x = filt(rng.standard_normal(len(t)).astype(np.float32), lo=150, hi=1400) * np.sin(np.pi * t / d) ** 3; return x * 1.2
def heavy(g=1.0):     # champion footfall on the canvas
    a, b = thump(), step(); n = max(len(a), len(b)); x = np.zeros(n, np.float32); x[:len(a)] += a; x[:len(b)] += 0.5 * b; return x * g
def squeak():
    t = tt(0.12); f = 900 + 300 * t / 0.12; return filt((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.12)).astype(np.float32), hi=1600) * 0.35
def ringbell(): return filt(bell(784), hi=3000)
def pant(d=0.5):
    t = tt(d); return filt((rng.standard_normal(len(t)) * np.sin(np.pi * t / d) ** 2).astype(np.float32), lo=300, hi=1800) * 0.5
def stamp(): x = drum(0.4, 72); return x
def ropes():
    x = creak(0.8) * 0.6; th = thump(); x[:len(th)] += th; return x
place(sfx, boom(1.2, 60), 0, 0.85); place(sfx, drum(0.8, 50), 0, 1.0)            # hook hit
crowd(0, DUR, 0.11)
place(sfx, punchw(0.4), F(16), 0.9)                                              # glove past the nose
place(sfx, punchw(0.3), F(118), 0.8); place(sfx, boom(1.0, 70), F(128), 0.7); place(sfx, thump(), F(128), 1.0)   # K.O. crash-in
place(sfx, stamp(), F(261), 0.6); place(sfx, stamp(), F(338), 0.45); place(sfx, stamp(), F(76), 0.4)
for fr in range(312, 380, 11): place(sfx, squeak(), F(fr), 0.35)                 # bouncing on his toes
place(sfx, drum(0.6, 48), F(380), 0.6); place(sfx, cheer(2.0, 0.9), F(440), 0.2)  # the champion / the crowd laughs
for k_ in range(3): place(sfx, ringbell(), F(510) + k_ * 0.22, 0.55)              # the bell
for fr in range(542, 586, 7): place(sfx, heavy(0.8), F(fr), 1.0)                 # the charge
place(sfx, punchw(), F(606), 0.9); place(sfx, punchw(0.35), F(650), 0.8); place(sfx, squeak(), F(652), 0.5)   # first punch, step left
place(sfx, ping(1200), F(677), 0.25)
place(sfx, punchw(), F(746), 0.9); place(sfx, squeak(), F(766), 0.5); place(sfx, squeak(), F(778), 0.5)      # hook, slide back
place(sfx, punchw(0.4), F(820), 0.9)
for fr in range(862, 960, 9): place(sfx, squeak(), F(fr), 0.3)                    # circling
place(sfx, whoosh(0.5), F(926), 0.35); place(sfx, boing(), F(950), 0.25)
place(sfx, punchw(0.4), F(1010), 0.9); place(sfx, heavy(1.0), F(1022), 1.0)       # the lunge
for k_ in range(4): place(sfx, squeak(), F(1062 + 14 * k_), 0.35)                  # short steps
for fr in (1134, 1148, 1174, 1188, 1202, 1214): place(sfx, punchw(0.28), F(fr), 0.8)
for fr in (1182, 1210): place(sfx, ping(1100), F(fr), 0.22)
place(sfx, wahwah() * 0.5, F(1236), 0.5)                                         # energy drains
for fr in range(1330, 1392, 12): place(sfx, step(), F(fr), 0.4)                  # hopping
place(sfx, drum(0.6, 46), F(1418), 0.5)
for fr in (1544, 1552, 1560, 1568): place(sfx, stamp(), F(fr), 0.45)
for fr in range(1592, 1644, 13): place(sfx, heavy(0.6), F(fr), 0.8)
place(sfx, rumble(1.8, 90), F(1644), 0.35)                                       # the ring shrinks
for fr in (1708, 1726, 1744): place(sfx, thump(), F(fr), 0.8); place(sfx, punchw(0.25), F(fr - 3), 0.6)
for k_ in range(5): place(sfx, pant(0.45), F(1775) + k_ * 0.55, 0.6)               # breathing
place(sfx, rumble(1.2, 90), F(1826), 0.4); place(sfx, land(0.6), F(1828), 0.4)    # concrete
for fr in range(1852, 1938, 14): place(sfx, heavy(0.8), F(fr), 0.9)               # he closes in
place(sfx, cheer(2.0, 0.8), F(1945), 0.2); place(sfx, whoosh(0.6), F(1952), 0.3); place(sfx, gulp(), F(2008), 0.6)
place(sfx, boom(2.0, 40), F(2021), 0.5); place(sfx, whoosh(1.2), F(2022), 0.35)    # bullet time
place(sfx, whoosh(0.8), F(2064), 0.4)                                            # wind-up
place(sfx, punchw(0.6), F(2172), 0.9); place(sfx, whoosh(0.8), F(2190), 0.4); place(sfx, squeak(), F(2200), 0.5)   # pivot + slip
for fr in range(2234, 2262, 6): place(sfx, heavy(0.7), F(fr), 0.9)
place(sfx, ropes(), F(2262), 0.9); place(sfx, cheer(2.6, 1.0), F(2285), 0.3)       # into the ropes, crowd erupts
for fr in range(2420, 2446, 6): place(sfx, heavy(0.7), F(fr), 0.9)
place(sfx, punchw(), F(2446), 0.9); place(sfx, punchw(), F(2465), 0.9); place(sfx, ping(1150), F(2452), 0.2); place(sfx, ping(1250), F(2471), 0.2)
for k_ in range(4): place(sfx, pant(0.4), F(2520) + k_ * 0.5, 0.5)
for k_ in range(3): place(sfx, ringbell(), F(2575) + k_ * 0.22, 0.55)             # saved by the bell
place(sfx, cheer(4.0, 1.0), F(2605), 0.3); place(sfx, ding(), F(2684), 0.3)
place(sfx, splash(), F(2750), 0.35)
place(sfx, drum(0.6, 48), F(2814), 0.55)
for k_ in range(7):
    fr = 2847 + 8 + 15.7 * k_
    if fr < 2930: place(sfx, thump(), F(fr), 0.5)                                 # gloves pounding together
SH = [53, 98, 151, 227, 312, 380, 440, 507, 536, 592, 649, 702, 743, 800, 856, 926, 966, 1056, 1130, 1170, 1226, 1274, 1324, 1397, 1446, 1540, 1588, 1644, 1700, 1773, 1810, 1850, 1887, 1939, 1992, 2021, 2058, 2111, 2158, 2231, 2285, 2356, 2417, 2445, 2517, 2571, 2605, 2680, 2740, 2805, 2847, 2899]
for fc in SH: place(sfx, swish(), F(fc) - 0.08, 0.12)
# ---------------- voice-first mix ----------------
voice = load("work/voice_t.wav")
def gated_rms(x, thr_db=-40):
    n = int(0.4 * SR); blocks = [x[i:i + n] for i in range(0, len(x) - n, n // 2)]
    r = np.array([np.sqrt(np.mean(b ** 2)) for b in blocks]); ab = r[r > 10 ** (thr_db / 20)]; return np.sqrt(np.mean(ab ** 2))
sfx = filt(sfx, hi=4500); music = filt(music, hi=5000)
vr = gated_rms(voice); vp = np.abs(voice).max()
music *= (vr * 10 ** (-20.1 / 20)) / gated_rms(music, -70)
env_v = filt(np.abs(voice), hi=4); env_v = np.clip(env_v / (vr + 1e-9), 0, 1)
music *= (1 - 0.35 * env_v)
sfx *= (vp * 0.5) / (np.abs(sfx).max() + 1e-9)
fo = int(0.02 * SR); env = np.ones(N, np.float32); env[-fo:] = np.linspace(1, 0, fo); music *= env; sfx *= env
mix = voice + music + sfx
pk = np.abs(mix).max()
if pk > 0.98: mix *= 0.98 / pk
db = lambda a, b: 20 * np.log10(a / b)
print(json.dumps({"music_vs_voice_dB": round(float(db(gated_rms(music, -70), vr)), 1), "sfx_peak_vs_voice_peak": round(float(np.abs(sfx).max() / vp), 2), "mix_peak": round(float(np.abs(mix).max()), 3)}))
for name, x in [("work/music.wav", music), ("work/sfx.wav", sfx), ("mix_raw.wav", mix)]:
    w = wave.open(name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
