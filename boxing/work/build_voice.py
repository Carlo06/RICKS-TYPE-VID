# narrator (1.2x) with Milo's lines (Little Dude II, 1.1x) spliced into sentence gaps -> voice_t.wav (sum), voice_n.wav, voice_m.wav, work/splice.json
import numpy as np, subprocess, wave, json
SR = 48000
def ld(p, af=None):
    a = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.float32).copy()
def wr(p, y):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
N = ld('voice.wav'); M = ld('work/milo_lines.mp3')
def quiet(x, t0, t1):  # time of the quietest 40 ms window in [t0, t1]
    w = int(0.04 * SR); best = None
    for t in np.arange(t0, t1, 0.01):
        i = int(t * SR); r = np.sqrt(np.mean(x[i:i + w] ** 2))
        if best is None or r < best[0]: best = (r, t + 0.02)
    return best[1]
LINES = [  # (narrator gap window, milo clip in source seconds, label)
    ((4.5, 5.05), (0.12, 2.62), 'Uh... can I go home now?'),
    ((20.2, 20.7), (7.72, 9.08), 'Ha! Missed me!'),
    ((39.35, 39.95), (10.92, 13.42), 'Ow, ow, ow... my legs!'),
    ((59.2, 59.72), (13.56, 14.38), 'Uh-oh.'),
    ((70.3, 70.85), (14.52, 16.48), 'Whoa! Over here, big guy!'),
    ((81.12, 81.4), (16.68, 19.0), "I'm alive! I'm ALIVE!"),
]
PAD = 0.14; outN = []; outM = []; pos = 0.0; splice = []; shift = 0.0
for (g0, g1), (m0, m1), txt in LINES:
    t = quiet(N, g0, g1); seg = N[int(pos * SR):int(t * SR)]; outN.append(seg); outM.append(np.zeros_like(seg))
    clip = M[int(m0 * SR):int(m1 * SR)]
    # 1.1x via ffmpeg atempo
    wr('/tmp/claude-0/s/393178676062/scratchpad/clip.wav', clip); clip = ld('/tmp/claude-0/s/393178676062/scratchpad/clip.wav', 'atempo=1.1')
    f = int(0.012 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    p = np.zeros(int(PAD * SR), np.float32); block = np.concatenate([p, clip, p])
    outN.append(np.zeros_like(block)); outM.append(block)
    splice.append({'at': t, 'new_at': t + shift, 'dur': len(block) / SR, 'speech': [t + shift + PAD, t + shift + PAD + len(clip) / SR], 'text': txt})
    shift += len(block) / SR; pos = t
outN.append(N[int(pos * SR):]); outM.append(np.zeros(len(N) - int(pos * SR), np.float32))
n = np.concatenate(outN); m = np.concatenate(outM)
wr('work/voice_n.wav', n); wr('work/voice_m.wav', m); wr('work/voice_t.wav', n + m)
json.dump(splice, open('work/splice.json', 'w'), indent=1)
print(round(len(n) / SR, 3), 's', round(len(n) / SR * 30), 'frames'); [print(round(s['new_at'], 2), round(s['speech'][0], 2), round(s['speech'][1], 2), s['text']) for s in splice]
