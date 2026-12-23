"""Automated helpers for the 7-pass QA (tools/QA_7PASS.md). Run from a project dir after finish.sh:
   python3 ../tools/qa7.py "out/<title> (subtitles).mp4"
Writes out/qa7_sheet.jpg (loop pair f0 vs last + 1 frame/s with YouTube Shorts safe-zone overlay)
and prints an audio ear-fatigue report from work/voice_t.wav + work/sfx.wav (+ work/music.wav)."""
import sys, subprocess, json, wave, numpy as np, os
from PIL import Image, ImageDraw, ImageChops, ImageStat
mp4 = sys.argv[1]; os.makedirs('out/qa7', exist_ok=True)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).decode())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-vf', 'fps=1,scale=270:480', 'out/qa7/s%03d.jpg'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-frames:v', '1', '-vf', 'scale=270:480', 'out/qa7/first.jpg'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-sseof', '-0.04', '-i', mp4, '-frames:v', '1', '-vf', 'scale=270:480', 'out/qa7/last.jpg'], check=True)
A, B = Image.open('out/qa7/first.jpg').convert('RGB'), Image.open('out/qa7/last.jpg').convert('RGB')
loopdiff = sum(ImageStat.Stat(ImageChops.difference(A, B)).mean) / 3
def zones(im):   # SAFE BOX (user 2026-12-17): x 48..888, y 288..1248 of 1080x1920; everything outside is red (YouTube UI)
    d = ImageDraw.Draw(im, 'RGBA'); w, h = im.size; X0, X1, Y0, Y1 = 48 / 1080 * w, 888 / 1080 * w, 288 / 1920 * h, 1248 / 1920 * h
    for r in ([0, 0, w, Y0], [0, Y1, w, h], [0, Y0, X0, Y1], [X1, Y0, w, Y1]): d.rectangle(r, fill=(255, 0, 0, 55))
    d.rectangle([X0, Y0, X1, Y1], outline=(0, 255, 0, 200)); return im
fr = sorted(f for f in os.listdir('out/qa7') if f.startswith('s'))
cols = 8; rows = 1 + (len(fr) + cols - 1) // cols; sheet = Image.new('RGB', (cols * 270, rows * 500), (20, 20, 24)); d = ImageDraw.Draw(sheet)
sheet.paste(A, (0, 0)); sheet.paste(B, (270, 0)); d.text((560, 20), f'LOOP: frame 0 vs last  mean diff {loopdiff:.1f} (want < 25)', fill=(255, 255, 0))
for i, f in enumerate(fr):
    im = zones(Image.open('out/qa7/' + f).convert('RGB')); x, y = (i % cols) * 270, (1 + i // cols) * 500; sheet.paste(im, (x, y)); d.text((x + 4, y + 482), f'{i}s', fill=(255, 255, 255))
sheet.save('out/qa7_sheet.jpg', quality=88)
# ---- audio ----
def rd(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; sr = w.getframerate()
    if w.getnchannels() > 1: x = x.reshape(-1, w.getnchannels()).mean(1)
    return x, sr
rep = {'loop_frame_diff': round(loopdiff, 1)}
if os.path.exists('work/sfx.wav') and os.path.exists('work/voice_t.wav'):
    v, sr = rd('work/voice_t.wav'); s, _ = rd('work/sfx.wav'); n = min(len(v), len(s)); v, s = v[:n], s[:n]; hop = int(0.25 * sr)
    vr = np.array([np.sqrt(np.mean(v[i:i + hop] ** 2)) for i in range(0, n - hop, hop)]); sr_ = np.array([np.sqrt(np.mean(s[i:i + hop] ** 2)) for i in range(0, n - hop, hop)])
    db = lambda a: 20 * np.log10(a + 1e-9); speak = vr > 10 ** (-40 / 20); vg = np.sqrt(np.mean(vr[speak] ** 2))
    over = [round(i * 0.25, 2) for i in np.where(speak & (db(sr_) > db(vr) - 9))[0]]   # SFX within 9 dB of the voice while talking
    act = db(sr_) > db(vg) - 24; run = best = 0
    for a in act: run = run + 1 if a else 0; best = max(best, run)
    quiet = [round(i * 0.25, 2) for i in range(len(act)) if not act[i]]
    rep.update({'sfx_rms_vs_voice_dB': round(float(db(np.sqrt(np.mean(sr_ ** 2))) - db(vg)), 1), 'windows_sfx_masking_voice_s': over[:40], 'n_masking_windows': len(over),
                'longest_continuous_sfx_s': best * 0.25, 'sfx_quiet_windows': len(quiet)})
    rep['VERDICT_audio'] = 'FAIL' if (len(over) > 4 or best * 0.25 > 4.0 or rep['sfx_rms_vs_voice_dB'] > -12) else 'PASS'
print(json.dumps(rep, indent=1)); print('sheet: out/qa7_sheet.jpg  (green box = safe zone x48-888 y288-1248: ALL text, badges, captions and the hero face must sit inside it)')
