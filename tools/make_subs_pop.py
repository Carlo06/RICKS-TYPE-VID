#!/usr/bin/env python3
"""Word-by-word ASS subtitles synced to the voice.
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
Style: W,Inter Black,118,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,1,0,1,9,5,5,40,40,0
Style: H,Inter Black,118,&H0030D8FF,&H0030D8FF,&H00000000,&H90000000,0,0,0,0,100,100,1,0,1,9,5,5,40,40,0

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
for i, w in enumerate(W):
    word = re.sub(r"[^\w'\-]", "", w['w']).strip("-")
    if not word: continue
    s = starts[i] - LEAD; nxt = starts[i + 1] - LEAD if i + 1 < len(W) else w['e'] + 0.6
    e_ = nxt if nxt - w['e'] < 0.45 else w['e'] + 0.2
    st = 'H' if word.lower().replace("'s", "") in HOT else 'W'
    size = 118 if len(word) <= 10 else int(118 * 10 / len(word))
    pop = r"{\pos(540,1390)\fs%d\fscx78\fscy78\t(0,80,\fscx108\fscy108)\t(80,150,\fscx100\fscy100)}" % size
    ev.append(f"Dialogue: 0,{t(s)},{t(e_)},{st},,0,0,0,,{pop}{word.upper()}\n")
open(out, 'w').write(hdr + ''.join(ev))
shift = np.array(starts) - np.array([w['s'] for w in W])
print(len(ev), 'words; onset refinement ms: mean', round(float(np.mean(shift)) * 1000), 'max', round(float(np.max(np.abs(shift))) * 1000))
