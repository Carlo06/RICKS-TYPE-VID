import json, re
W = json.load(open('/home/user/shorts/mumia/work/words.json'))
HOT = {'dead','human','body','horror','real','mumia','mummies','blood','skull','epilepsy','evidence',
       'bitter','swallowing','remains','powdered','corpse-based','strangest','vitality','egyptian'}
def t(x):
    x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"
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
out = [hdr]
for i, w in enumerate(W):
    word = re.sub(r"[^\w'\-]", "", w['w']).strip("-")
    if not word: continue
    s = w['s']; nxt = W[i + 1]['s'] if i + 1 < len(W) else w['e'] + 0.6
    e = nxt if nxt - w['e'] < 0.45 else w['e'] + 0.25
    st = 'H' if word.lower() in HOT else 'W'
    pop = r"{\pos(540,1390)\fscx78\fscy78\t(0,90,\fscx108\fscy108)\t(90,160,\fscx100\fscy100)}"
    out.append(f"Dialogue: 0,{t(s)},{t(e)},{st},,0,0,0,,{pop}{word.upper()}\n")
open('/home/user/shorts/mumia/subs/words.ass', 'w').write(''.join(out))
print(len(out) - 1, 'events')
