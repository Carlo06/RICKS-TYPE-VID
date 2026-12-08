#!/usr/bin/env python3
"""Chunked ASS subtitles (2-3 words per line, the spoken word highlighted gold) synced to the voice word by word.
Lower-third safe zone (y=1460). Older single-word style: make_subs.py.
Based on make_subs.py: (reference style: small white heavy sans,
thin black outline + soft shadow, at ~70% height, no pop, no highlight, original case + punctuation;
very fast short words (<=3 letters, <0.16 s) are grouped with the next word, max 3 words / 16 chars).
Old big yellow-pop style: make_subs_pop.py.
usage: make_subs.py words.json voice.mp3 out.ass "hot,words,..."
Whisper word starts are refined against the voice waveform: each start snaps to the strongest
energy onset within +-90 ms, then leads by one frame so the word appears as it is heard."""
import json, re, sys, subprocess, numpy as np
wj, voice, out = sys.argv[1:4]; HOT = set(w.strip().lower() for w in (sys.argv[4] if len(sys.argv) > 4 else '').split(',') if w.strip())
W = json.load(open(wj)); SR = 16000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.float32); hop = int(0.005 * SR); win = int(0.02 * SR)
e = np.array([np.sqrt(np.mean(x[i:i + win] ** 2)) for i in range(0, len(x) - win, hop)]); e = np.log10(e + 1e-5); de = np.diff(e, prepend=e[0])
def refine(s):
    i0, i1 = max(1, int((s - 0.09) / 0.005)), min(len(de) - 1, int((s + 0.09) / 0.005))
    if i1 <= i0: return s
    i = i0 + int(np.argmax(de[i0:i1])); return i * 0.005 if de[i] > 0.08 else s
starts = [refine(w['s']) for w in W]
for k in range(1, len(starts)): starts[k] = max(starts[k], starts[k - 1] + 0.06)
LEAD = 1 / 30
def t(v):
    v = max(0, v); return f"{int(v // 3600)}:{int(v % 3600 // 60):02d}:{v % 60:05.2f}"
hdr = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: W,Inter Black,80,&H00FFFFFF,&H00FFFFFF,&H00000000,&H78000000,0,0,0,0,100,100,0,0,1,6,3,5,40,40,0

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
words = [(i, w['w'].strip()) for i, w in enumerate(W) if re.sub(r"[^\w]", "", w['w'])]
Y = 1460; MAXC = 18
chunks, k = [], 0
while k < len(words):
    c = [words[k]]
    while len(c) < 3 and k + len(c) < len(words):
        i, tx = c[-1]; nxt = words[k + len(c)]
        if re.search(r"[.,!?;:]$", tx) and len(c) >= 1 and not (len(c) == 1 and len(re.sub(r"[^\w]", "", tx)) <= 2): break
        if starts[nxt[0]] - W[i]['e'] > 0.35: break
        if len(' '.join(x[1] for x in c + [nxt])) > MAXC: break
        c.append(nxt)
    chunks.append(c); k += len(c)
ev = []
for n, c in enumerate(chunks):
    i1 = c[-1][0]
    nxt = starts[chunks[n + 1][0][0]] - LEAD if n + 1 < len(chunks) else W[i1]['e'] + 0.6
    cend = nxt if nxt - W[i1]['e'] < 0.45 else W[i1]['e'] + 0.2
    text_len = len(' '.join(x[1] for x in c)); size = 80 if text_len <= MAXC else int(80 * MAXC / text_len)
    for j, (i, tx) in enumerate(c):
        s0 = starts[i] - LEAD; e0 = starts[c[j + 1][0]] - LEAD if j + 1 < len(c) else cend
        parts = [("{\\c&H4AC8F2&}" + x + "{\\c&HFFFFFF&}") if jj == j else x for jj, (_, x) in enumerate(c)]
        ev.append(f"Dialogue: 0,{t(s0)},{t(e0)},W,,0,0,0,,{{\\pos(540,{Y})\\fs{size}}}{' '.join(parts)}\n")
open(out, 'w').write(hdr + ''.join(ev))
print(len(chunks), 'chunks,', len(ev), 'word events')
