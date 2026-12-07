"""Music bed + SFX stems for "The Second Moon", then a voice-first mix (voice untouched)."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 1936 / 30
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
def pad(notes, d, bright=0.35):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0.12):
            ph = 2 * np.pi * midi(m + det / 10) * t
            s += sum((bright ** k) * np.sin((k + 1) * ph) for k in range(5))
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6).clip(0)
    return filt((s * a / len(notes)).astype(np.float32), hi=1400)
def pluck(m, d=0.5, dec=0.18):
    t = tt(d); s = sum((0.5 ** k) * np.sin(2 * np.pi * midi(m) * (k + 1) * t) for k in range(5))
    return (s * np.minimum(1, t / 0.003) * np.exp(-t / dec)).astype(np.float32)
def tuba(m, d=0.3):
    t = tt(d); s = np.sin(2 * np.pi * midi(m) * t) + 0.4 * np.sin(4 * np.pi * midi(m) * t) + 0.2 * np.sin(6 * np.pi * midi(m) * t)
    return (s * np.minimum(1, t / 0.02) * np.exp(-t / 0.22)).astype(np.float32)
def bass(m, d):
    t = tt(d); return (np.sin(2 * np.pi * midi(m) * t) * np.minimum(1, t / 0.02) * np.exp(-t / 0.6)).astype(np.float32)
# A: playful 1910s oom-pah (0 -> 28.2 s), 112 bpm
beat = 60 / 112; t0 = 0.0; i = 0
prog = [[60, 64, 67], [60, 64, 67], [55, 59, 62, 65], [55, 59, 62, 65], [57, 60, 64], [62, 65, 69], [55, 59, 62], [60, 64, 67]]
mel = [76, 74, 72, 74, 76, 76, 76, None, 74, 74, 74, None, 76, 79, 79, None]
while t0 < 28.0:
    ch = prog[(i // 4) % len(prog)]
    if i % 2 == 0: place(music, tuba(ch[0] - 24), t0, 0.8)
    else: [place(music, pluck(n, 0.25, 0.08), t0, 0.22) for n in ch]
    m = mel[i % len(mel)]
    if m and (i // 16) % 2 == 0: place(music, pluck(m, 0.4, 0.15), t0, 0.28)
    t0 += beat; i += 1
# B: tension (28.2 -> 33.9) rising pulse
for k in range(int((33.9 - 28.2) / 0.25)):
    tk = 28.2 + k * 0.25; place(music, bass(33 + (k // 8), 0.22), tk, 0.5 + k * 0.012)
t = tt(5.7); rise = np.sin(2 * np.pi * (220 * t + 40 * t * t)) * (t / 5.7) ** 2; place(music, filt(rise.astype(np.float32), hi=2500), 28.2, 0.15)
# C: disaster drive (33.9 -> 43.2): low ostinato in D minor
for k in range(int((43.2 - 33.9) / 0.214)):
    tk = 33.9 + k * 0.214; n = [38, 38, 41, 38, 43, 38, 41, 40][k % 8]; place(music, bass(n, 0.2), tk, 0.7)
    if k % 4 == 0: place(music, pad([62, 65, 69], 0.9, 0.5), tk, 0.25)
# D: somber pad (43.2 -> 51.1)
for j, ch in enumerate([[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]]):
    place(music, pad(ch, 2.3, 0.25), 43.2 + j * 1.98, 0.6)
# E: curious explanation pizzicato (51.1 -> 62.8)
beat = 60 / 96; t0 = 51.1; i = 0
pz = [57, 60, 64, 60, 59, 62, 65, 62, 57, 60, 64, 67, 65, 64, 62, 59]
while t0 < 62.75:
    place(music, pluck(pz[i % len(pz)], 0.35, 0.1), t0, 0.35)
    if i % 4 == 0: place(music, tuba(pz[i % len(pz)] - 24, 0.4), t0, 0.6)
    t0 += beat / (1 if i < 12 else 1); i += 1
# hard cut before the twist line (62.9 s), then a low drone to the end
cut = int(62.8 * SR); fade = int(0.05 * SR); music[cut - fade:cut] *= np.linspace(1, 0, fade); music[cut:] = 0
t = tt(DUR - 63.1); drone = (np.sin(2 * np.pi * 43.65 * t) + 0.5 * np.sin(2 * np.pi * 65.4 * t)) * np.minimum(1, t / 0.4)
place(music, drone.astype(np.float32), 63.1, 0.5)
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
place(sfx, rumble(3.3, 140), 0.0, 0.7); place(sfx, whoosh(0.9), 0.0, 0.5)
place(sfx, splat(), F(112), 1.0); place(sfx, plip(500), F(132), 0.6)
place(sfx, horn(), 5.8, 0.5)
place(sfx, whoosh(1.0), F(300), 0.3)
place(sfx, groan(1.8), F(440), 0.8); place(sfx, groan(1.2, 62), F(470), 0.5)
for k in range(8): place(sfx, plip(800 + 120 * (k % 3)), 17.6 + k * 0.45, 0.5)
for k in range(12): place(sfx, plip(1000 + 150 * (k % 4)), 21.3 + k * 0.36, 0.45)
place(sfx, pluck(79, 0.4, 0.12), F(818), 0.4); place(sfx, pluck(74, 0.4, 0.12), F(826), 0.4)
for k in range(6): place(sfx, chirp(3000 + 300 * (k % 3)), 28.4 + k * 0.38, 0.6)
for fr in [947, 957, 962]: place(sfx, ping(2200 + (fr % 5) * 150), F(fr), 0.9); place(sfx, click(), F(fr), 0.6)
for k in range(6): place(sfx, ping(1800 + k * 160), 32.3 + k * 0.12, 0.6)
place(sfx, boom(2.4, 70), F(996), 1.0); place(sfx, crash(1.5, 300, 5000), F(996), 0.5)
place(sfx, rumble(5.2, 160), 33.9, 1.0); place(sfx, whoosh(1.2), 33.7, 0.6)
place(sfx, screech(), F(1178), 0.8); place(sfx, crash(1.0, 400, 6000), F(1180), 0.6); place(sfx, boom(1.2, 55), F(1180), 0.5)
place(sfx, crash(1.4, 150, 3000), F(1238), 0.9); place(sfx, boom(1.4, 50), F(1240), 0.6)
place(sfx, bell(), 43.5, 0.35)
for k in range(5): place(sfx, squelch(), 45.6 + k * 1.15, 0.7)
place(sfx, wobble(), F(1599), 0.9)
place(sfx, inflate(), F(1704), 0.8); place(sfx, click(1.0), F(1758), 1.0); place(sfx, crash(0.5, 800, 8000), F(1758), 0.8); place(sfx, splat(0.3), F(1760), 0.6)
place(sfx, boom(3.0, 72), 62.95, 1.0)
for k in range(4): place(sfx, swish(), 63.1 + k * 0.28, 0.5)
place(sfx, ding(), F(1923), 0.5)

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
