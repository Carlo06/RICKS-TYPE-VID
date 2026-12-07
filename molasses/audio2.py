"""Music bed + SFX stems for "The Second Moon", then a voice-first mix (voice untouched)."""
import numpy as np, subprocess, wave, json

SR = 48000
DUR = 2279 / 30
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

# ---------------- music ----------------
music = np.zeros(N, np.float32)
def pad(notes, d, bright=0.35):
    t = tt(d); s = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0.12):
            ph = 2 * np.pi * midi(m + det / 10) * t
            s += sum((bright ** k) * np.sin((k + 1) * ph) for k in range(5))
    a = np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 0.9).clip(0)
    return filt((s * a / len(notes)).astype(np.float32), hi=1400)
def pluck(m, d=0.9):
    t = tt(d); s = sum((0.5 ** k) * np.sin(2 * np.pi * midi(m) * (k + 1) * t) for k in range(5))
    return (s * np.minimum(1, t / 0.004) * np.exp(-t / 0.35)).astype(np.float32)
def bass(m, d):
    t = tt(d); return (np.sin(2 * np.pi * midi(m) * t) * np.minimum(1, t / 0.02) * np.exp(-t / 0.6)).astype(np.float32)

BAR = 60 / 76 * 4  # 76 bpm, 4/4
wonder = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]          # C G Am F
mystery = [[57, 60, 64], [50, 53, 57], [52, 56, 59], [57, 60, 64]]         # Am Dm E Am
t0, i = 0.0, 0
while t0 < 67.2:
    sec = 'wonder' if t0 < 13.0 else 'mystery'
    ch = (wonder if sec == 'wonder' else mystery)[i % 4]
    d = min(BAR, 67.2 - t0)
    place(music, pad([n - 12 for n in ch], d + 0.6), t0, 0.5)
    place(music, bass(ch[0] - 24, d), t0, 0.7)
    beat = BAR / 4
    arp = ch + [ch[0] + 12]
    for k in range(8 if t0 > 47 else 4):
        tk = t0 + k * (beat / (2 if t0 > 47 else 1))
        if tk < 67.2: place(music, pluck(arp[k % 4] + (12 if sec == 'wonder' else 0)), tk, 0.22)
    if sec == 'mystery':  # soft pulse
        for k in range(4):
            tk = t0 + k * beat
            if tk < 67.2: place(music, bass(ch[0] - 24, 0.25), tk, 0.35 + (0.25 if t0 > 47 else 0))
    t0 += BAR; i += 1
# rising tremolo strings 47 -> 67.2
t = tt(20.2); trem = np.sin(2 * np.pi * midi(76) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * (t / 20.2) ** 1.5
place(music, filt(trem.astype(np.float32), hi=3000), 47.0, 0.18)
# hard cut before the twist line (67.4 s), then low drone to the end
cut = int(67.2 * SR); fade = int(0.05 * SR); music[cut - fade:cut] *= np.linspace(1, 0, fade); music[cut:] = 0
t = tt(DUR - 67.5); drone = (np.sin(2 * np.pi * 41.2 * t) + 0.5 * np.sin(2 * np.pi * 61.7 * t)) * np.minimum(1, t / 1.5)
place(music, drone.astype(np.float32), 67.5, 0.6)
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

place(sfx, shimmer(), 0.55, 0.9)
place(sfx, click(), 7.3, 0.8); place(sfx, click(), 7.75, 0.6)
for w in [9.85, 25.45, 32.85, 43.0]: place(sfx, whoosh(), w - 0.35, 0.35)
for g in [19.3, 21.45, 22.53]: place(sfx, glitch(), g, 0.8)
for c in [700, 718, 736]: place(sfx, clank(), c / 30, 0.8)
for b in [25.8, 26.6, 27.4, 28.2]: place(sfx, beep(), b, 0.5)
place(sfx, rumble(3.4), 29.4, 0.5)
place(sfx, beep(880, 0.25), 39.95, 0.5); place(sfx, beep(660, 0.25), 40.25, 0.5)
for c in [40.0, 40.5, 40.95]: place(sfx, click(), c, 0.5)
place(sfx, click(), 49.83, 1.0); place(sfx, boom(2.0, 60), 49.85, 0.45)
place(sfx, beep(1320, 0.08), 51.85, 0.5); place(sfx, beep(1320, 0.08), 52.0, 0.5)
gr = filt(rng.standard_normal(int(8.8 * SR)).astype(np.float32), lo=60, hi=500); gr /= np.abs(gr).max()
place(sfx, gr * np.linspace(0.15, 0.6, len(gr)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * tt(8.8))), 53.5, 0.5)
place(sfx, rumble(8.6, 90), 53.5, 0.6)
place(sfx, boom(3.6, 75), 67.45, 1.0)       # the twist sting
hb = 69.6
while hb < 75.6:
    place(sfx, thump(), hb, 0.8); place(sfx, thump(), hb + 0.22, 0.55); hb += max(0.6, 1.0 - (hb - 69.6) * 0.05)
place(sfx, boom(2.4, 50), 73.45, 0.5)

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
