"""Music bed + SFX stems for "The Cadaver Synod", then a voice-first mix (voice untouched)."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 1742 / 30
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
# 1. hook (0 -> 4.95): solemn organ Dm with comic staccato pizz on top
place(music, organ([38, 50, 53, 57], F(149) + 0.3), 0, 0.55)
seq(0.2, F(148), 96, [62, None, 65, None, 64, None, 61, None], 0.26, 0.08)
# 2. Rome + enemies (4.97 -> 14.1): medieval dance over a drone (D dorian)
place(music, organ([38, 45], F(425) - F(149) + 0.3, 0.6), F(149), 0.35)
seq(F(149), F(398), 116, [74, 72, 71, 69, 71, 72, 74, 76, 77, 76, 74, 72, 74, None, 69, None], 0.27, 0.18)
for j in range(int((F(398) - F(149)) / (60 / 116 * 2))): place(music, drum(0.3, 90 if j % 2 else 70), F(149) + j * 60 / 116 * 2, 0.35)
place(music, organ([38, 41, 45], 1.2), F(400), 0.5)
# 3. Stephen's scheme + the dig (14.2 -> 21.9): sneaky low pizz walk in D minor
seq(F(425), F(657), 92, [38, None, 41, None, 44, None, 45, None, 38, None, 37, None, 36, None, 37, None], 0.5, 0.25)
seq(F(450), F(657), 92, [None, None, None, 74, None, None, 73, None], 0.16, 0.2)
place(music, pad([50, 53, 56], F(619) - F(534), 0.25, 1.0), F(534), 0.35)
# 4. the court (21.9 -> 31.5): solemn organ progression + ticking tension
prog = [[38, 50, 53, 57], [34, 46, 50, 53], [36, 48, 52, 55], [33, 45, 49, 52]]
for j in range(int((F(947) - F(657)) / 2.4) + 1): place(music, organ(prog[j % 4], 2.5), F(657) + j * 2.4, 0.42)
for j in range(int((F(947) - F(800)) / 0.25)): place(music, pluck(86 if j % 4 == 0 else 81, 0.1, 0.025), F(800) + j * 0.25, 0.1)
# 4b. the silence (31.6 -> 35.7): almost nothing, one thin high note
place(music, organ([81], F(1072) - F(950), 1.0), F(950), 0.12)
# 5. verdict + punishments (35.8 -> 43.9): dramatic drums + minor organ
for j, ch in enumerate([[38, 50, 53, 57], [37, 49, 52, 56], [34, 46, 50, 53], [33, 45, 49, 52]]): place(music, organ(ch, 2.1), F(1073) + j * 2.0, 0.45)
for j in range(int((F(1317) - F(1073)) / 0.5)): place(music, drum(0.45, 55), F(1073) + j * 0.5, 0.55 if j % 4 == 0 else 0.3)
# 6. Tiber (43.9 -> 46.4): slow descending lute
seq(F(1317), F(1392), 66, [74, 72, 70, 69, 67, 65, 64, 62], 0.28, 0.5)
place(music, pad([50, 53, 57], F(1392) - F(1317), 0.25), F(1317), 0.3)
# hard cut before "But the bizarre punishment backfired" (46.4) -> sting on "backfired" (47.63)
cut = int(F(1391) * SR); fade = int(0.05 * SR); music[cut - fade:cut] *= np.linspace(1, 0, fade); music[cut:] = 0
# 7. prison (48.6 -> 52.0): low drone
t = tt(F(1560) - F(1458)); drone = (np.sin(2 * np.pi * 36.7 * t) + 0.5 * np.sin(2 * np.pi * 55.0 * t)) * np.minimum(1, t / 0.4) * np.minimum(1, (len(t) / SR - t) / 0.4)
place(music, drone.astype(np.float32), F(1458), 0.6)
# 8. outro (52.0 -> end): the dance returns, lighter and ironic
seq(F(1560), DUR - 0.3, 116, [74, 72, 71, 69, 71, 72, 74, 76, 77, 76, 74, 72, 74, None, 69, None], 0.22, 0.18)
place(music, organ([38, 45, 50], DUR - F(1560), 0.8), F(1560), 0.3)
music[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))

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
# hook: court murmur + staff slam on "punished"
place(sfx, murmur(3.6), 0.1, 0.5); place(sfx, thump(), F(118), 1.0); place(sfx, clank(), F(118), 0.5); place(sfx, boom(1.0, 60), F(118), 0.5)
# Rome: aerial whoosh, church bell, arguing crowd
place(sfx, whoosh(1.6), F(150), 0.6); place(sfx, bell(392), F(190), 0.4); place(sfx, murmur(4.5), F(240), 0.8)
# enemies: grumbles; "died": a low bell toll
place(sfx, murmur(2.5), F(320), 0.4); place(sfx, bell(196), F(404), 0.6)
# successor: swish as he turns to the servants
place(sfx, swish(), F(500), 0.5)
# the dig: shovel thuds, lid creak, the stiff lift
for k in range(6): place(sfx, step(), F(540) + k * 0.6, 0.9); place(sfx, grind(0.25), F(545) + k * 0.6, 0.4)
place(sfx, creak(0.9), F(594), 0.8); place(sfx, whoosh(0.6), F(600), 0.5)
# dressing: sparkle + mitre ding
place(sfx, shimmer(), F(629), 0.6); place(sfx, ding(), F(646), 0.4)
# carried in: gasp murmur
place(sfx, murmur(1.4), F(665), 0.7)
# placed on the throne
place(sfx, whoosh(0.8), F(703), 0.4); place(sfx, thump(), F(767), 0.8)
# deacon gulps
place(sfx, gulp(), F(841), 0.9)
# accusation murmur
place(sfx, murmur(2.4), F(880), 0.4)
# silence: fly buzz + crickets
place(sfx, buzz(3.8), F(952), 0.25)
for k in range(7): place(sfx, cricket(), F(992) + k * 0.4, 0.5)
# verdict: staff slam
place(sfx, thump(), F(1109), 1.0); place(sfx, boom(1.2, 55), F(1109), 0.6); place(sfx, murmur(1.4), F(1112), 0.5)
# decrees struck out
place(sfx, scratch(0.5), F(1137), 0.8)
# robes yanked
place(sfx, swish(), F(1186), 0.8)
# fingers: a dull, non-graphic hit + candle flicker
place(sfx, boom(1.4, 48), F(1291), 0.7); place(sfx, swish(), F(1293), 0.3)
# Tiber: swing, throw, splash
place(sfx, whoosh(0.6), F(1345), 0.6); place(sfx, splash(), F(1360), 1.0); place(sfx, splat(0.4), F(1360), 0.5)
# backfired sting
place(sfx, boom(3.0, 66), F(1429), 1.0); place(sfx, crash(1.0, 300, 6000), F(1429), 0.4); place(sfx, murmur(1.0), F(1432), 0.6)
# prison footsteps, bars clank, candle dies
for k in range(9): place(sfx, step(), F(1460) + k * 0.5, 0.8)
place(sfx, clank(), F(1505), 0.7); place(sfx, swish(), F(1514), 0.25)
# banner unroll + end bell
place(sfx, whoosh(0.8), F(1598), 0.5); place(sfx, bell(262), F(1608), 0.5); place(sfx, whoosh(1.5), F(1700), 0.3)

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
