import json, re, difflib
W = json.load(open('work/words_raw.json')); S = json.load(open('work/splice.json'))
script = open('script.txt').read().split()
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))
a = [norm(w['w']) for w in W]; b = [norm(w) for w in script]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False); T = [None] * len(b)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): T[j1 + k] = (W[i1 + k]['s'], W[i1 + k]['e'])
# interpolate gaps
k = 0
while k < len(b):
    if T[k] is None:
        j = k
        while j < len(b) and T[j] is None: j += 1
        t0 = T[k - 1][1] if k > 0 else 0.0; t1 = T[j][0] if j < len(b) else t0 + 0.3 * (j - k)
        n = j - k
        for m in range(n): T[k + m] = (t0 + (t1 - t0) * m / n, t0 + (t1 - t0) * (m + 1) / n)
        k = j
    else: k += 1
# whisper dropped the tail: lay the last two sentences over their measured speech spans
def lay(ws, t0, t1):
    syl = [max(1, len(re.findall(r'[aeiouy]+', w.lower()))) for w in ws]; tot = sum(syl); t = t0; r = []
    for n in syl: d = (t1 - t0) * n / tot; r.append((t, t + d)); t += d
    return r
T[-12:-6] = lay(script[-12:-6], 82.88, 84.42); T[-6:] = lay(script[-6:], 84.6, 85.66)
def shift(t): return t + sum(s['dur'] for s in S if s['at'] <= t + 1e-6)
out = [{'w': w, 's': round(shift(t[0]), 3), 'e': round(shift(t[1]), 3), 'who': 'N'} for w, t in zip(script, T)]
# Milo lines (ElevenLabs word timings, source seconds, clipped and played at 1.1x)
EL = [("Uh...", 0.16), ("can", 1.2), ("I", 1.44), ("go", 1.52), ("home", 1.76), ("now?", 2.0), ("Ha!", 7.76), ("Missed", 8.32), ("me!", 8.64),
      ("Ow,", 10.96), ("ow,", 11.44), ("ow...", 11.84), ("my", 12.32), ("legs!", 12.84), ("Uh-oh.", 13.6), ("Whoa!", 14.56), ("Over", 15.28), ("here,", 15.52), ("big", 15.76), ("guy!", 16.0),
      ("I'm", 16.72), ("alive!", 16.88), ("I'm", 17.76), ("ALIVE!", 17.92)]
M0 = [0.12, 7.72, 10.92, 13.56, 14.52, 16.68]; M1 = [2.62, 9.08, 13.42, 14.38, 16.48, 19.0]
for w, t in EL:
    i = next(i for i in range(6) if M0[i] <= t < M1[i]); s0 = S[i]['speech'][0]
    out.append({'w': w, 's': round(s0 + (t - M0[i]) / 1.1, 3), 'e': None, 'who': 'M'})
out.sort(key=lambda x: x['s'])
for i, w in enumerate(out):
    if w['e'] is None: w['e'] = round(out[i + 1]['s'] if i + 1 < len(out) else w['s'] + 0.4, 3)
json.dump(out, open('work/words.json', 'w'))
print(len(out)); print(' '.join(f"{round(w['s']*30)}:{w['w']}{'*' if w['who']=='M' else ''}" for w in out))
