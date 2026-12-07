"""Music bed + SFX stems for "The Second Moon", then a voice-first mix (voice untouched)."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 1919 / 30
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
def pluck(m, d=0.6, dec=0.25):
    t = tt(d); s = sum((0.55 ** k) * np.sin(2 * np.pi * midi(m) * (k + 1) * t) for k in range(6))
    return (s * np.minimum(1, t / 0.003) * np.exp(-t / dec)).astype(np.float32)
def bass(m, d):
    t = tt(d); return (np.sin(2 * np.pi * midi(m) * t) * np.minimum(1, t / 0.02) * np.exp(-t / 0.6)).astype(np.float32)
def seq(t0, t1, bpm, notes, gain=0.3, dec=0.25, div=2, octave=0):
    b = 60 / bpm / div; k = 0; t = t0
    while t < t1:
        n = notes[k % len(notes)]
        if n is not None: place(music, pluck(n + octave, 0.6, dec), t, gain)
        t += b; k += 1
F = lambda fr: fr / 30
# 1. apothecary: lute-like D dorian arpeggios (0 -> 7.5)
seq(0, F(225), 84, [62, 69, 74, 69, 65, 69, 72, 69, 60, 67, 72, 67, 62, 69, 74, 77], 0.28)
for j in range(4): place(music, bass([38, 38, 36, 38][j], 1.8), j * 1.8, 0.5)
# 2. spooky stab (7.5 -> 8.95): organ minor cluster
place(music, pad([50, 53, 56, 62], 1.45, 0.6, 0.02), F(225), 0.9)
# 3. town + why + theories (8.97 -> 22.9): renaissance dance
seq(F(269), F(479), 100, [74, 72, 74, 76, 77, 76, 74, 72, 69, 71, 72, 74, 72, 71, 69, None], 0.3)
for j in range(int((F(479) - F(269)) / 1.2)): place(music, bass([50, 48, 46, 45][j % 4], 1.1), F(269) + j * 1.2, 0.55)
seq(F(479), F(689), 76, [62, 65, 69, 72, 69, 65, 64, 67, 70, 67, 64, 61], 0.24, 0.35)
for j in range(int((F(689) - F(479)) / 2.4)): place(music, pad([[50, 57, 62], [46, 53, 58], [48, 55, 60], [45, 52, 57]][j % 4], 2.5, 0.3), F(479) + j * 2.4, 0.45)
# 4. blood + skull + mumia jar (23 -> 31.7): darker pulse
for j in range(int((F(951) - F(689)) / 0.4)): place(music, bass([38, 38, 41, 37][j % 4], 0.35), F(689) + j * 0.4, 0.55)
seq(F(689), F(951), 90, [74, None, 73, None, 74, 77, 76, None], 0.2, 0.3)
# 5. egypt (31.7 -> 35.6): phrygian dominant snake line
seq(F(951), F(1069), 110, [62, 63, 66, 67, 69, 70, 69, 67, 66, 63, 62, None], 0.3, 0.2)
place(music, pad([38, 45, 50], F(1069) - F(951), 0.3), F(951), 0.4)
# 6. palace minuet (35.6 -> 40.6) + old man (-> 43.2)
seq(F(1069), F(1296), 132, [79, 76, 72, 76, 79, 84, 83, 79, 77, 74, 71, 74, 77, 81, 79, None], 0.24, 0.15)
for j in range(int((F(1296) - F(1069)) / (60 / 132 * 3))): place(music, bass([48, 43, 45, 41][j % 4], 0.5), F(1069) + j * 60 / 132 * 3, 0.5)
# 7. epilepsy + lab + critics (43.2 -> 53.4): tense ticking
for j in range(int((F(1601) - F(1296)) / 0.25)): place(music, pluck(86 if j % 4 == 0 else 81, 0.12, 0.03), F(1296) + j * 0.25, 0.12)
for j in range(int((F(1601) - F(1296)) / 2.0)): place(music, pad([[50, 57, 60], [48, 55, 58], [46, 53, 57], [45, 52, 57]][j % 4], 2.1, 0.3), F(1296) + j * 2.0, 0.42)
# 8. decline (53.4 -> 56.3): slow descending lute
seq(F(1601), F(1690), 60, [74, 72, 70, 69, 67, 65, 64, 62], 0.28, 0.5)
# 9. modern kitchen (56.3 -> 58.8): bouncy pizz
seq(F(1690), 58.8, 120, [72, 76, 79, 76, 74, 77, 81, 77], 0.26, 0.12)
# hard cut before "remember" (58.93), then low drone
cut = int(58.8 * SR); fade = int(0.05 * SR); music[cut - fade:cut] *= np.linspace(1, 0, fade); music[cut:] = 0
t = tt(DUR - 59.1); drone = (np.sin(2 * np.pi * 36.7 * t) + 0.5 * np.sin(2 * np.pi * 55.0 * t)) * np.minimum(1, t / 0.4)
place(music, drone.astype(np.float32), 59.1, 0.5)
music[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))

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
for fr in (0, 4, 8, 11): place(sfx, clink(), F(fr) + 0.02, 0.45)
place(sfx, swish(), F(14), 0.5); place(sfx, clink(), F(14), 0.5); place(sfx, thump(), F(52), 0.6)
place(sfx, ding(), F(183), 0.5); place(sfx, click(), F(183), 0.4); place(sfx, swish(), F(184), 0.5)
place(sfx, boom(2.2, 55), F(237), 0.8); place(sfx, crash(1.2, 300, 6000), F(237), 0.4)
place(sfx, bell(523), F(275), 0.3)
place(sfx, pluck(72, 0.4, 0.12), F(440), 0.3); place(sfx, pluck(76, 0.4, 0.12), F(448), 0.3)
place(sfx, swish(), F(485), 0.5)
for k in range(5): place(sfx, chirp(3600 + 200 * k), F(571) + k * 0.22, 0.4)
place(sfx, gulp(), F(700), 0.9); place(sfx, gulp(), F(708), 0.7)
for k in range(4): place(sfx, ping(1400 + 300 * k), F(722) + k * 0.08, 0.5)
place(sfx, grind(3.0), F(765), 0.7); place(sfx, scratch(), F(805), 0.6)
for k in range(5): place(sfx, chirp(3000 + 250 * k), F(870) + k * 0.3, 0.35)
place(sfx, whoosh(1.2), F(951), 0.5); place(sfx, grind(0.9), F(1015), 0.8); place(sfx, boom(1.0, 60), F(1040), 0.4); place(sfx, boing(), F(1050), 0.6)
place(sfx, clink(), F(1100), 0.8); place(sfx, clink(), F(1172), 0.8); place(sfx, gulp(), F(1176), 0.5)
place(sfx, gulp(), F(1236), 0.8); place(sfx, boing(), F(1262), 0.8); place(sfx, boing(), F(1272), 0.6)
place(sfx, clink(), F(1345), 0.7); place(sfx, gulp(), F(1352), 0.7)
for k in range(4): place(sfx, beep(1760 if k % 2 else 1320, 0.09), F(1396) + k * 0.2, 0.5)
place(sfx, buzzer(), F(1423), 0.9)
place(sfx, murmur(3.4), F(1492), 0.8)
place(sfx, whoosh(1.6), F(1610), 0.3)
place(sfx, clink(), F(1700), 0.6)
place(sfx, boom(3.0, 66), 58.95, 1.0)
place(sfx, clink(), F(1773), 0.5); place(sfx, thump(), F(1790), 0.4)
place(sfx, gulp(), F(1880), 1.0); place(sfx, swish(), F(1893), 0.5); place(sfx, ding(), F(1895), 0.4)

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
sfx_g = (vp * 0.5) / (np.abs(sfx).max() + 1e-9)      # SFX peaks capped at 0.5x the voice peak
sfx *= sfx_g
mix = voice + music + sfx
pk = np.abs(mix).max()
if pk > 0.98: mix *= 0.98 / pk
db = lambda a, b: 20 * np.log10(a / b)
print(json.dumps({"music_vs_voice_dB": round(float(db(gated_rms(music, -70), vr)), 1), "sfx_peak_vs_voice_peak": round(float(np.abs(sfx).max() / vp), 2), "mix_peak": round(float(np.abs(mix).max()), 3)}))
for name, x in [("work/music.wav", music), ("work/sfx.wav", sfx), ("mix_raw.wav", mix)]:
    w = wave.open(name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
