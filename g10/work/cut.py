# no dead air: every pause longer than KEEP is shortened to KEEP (short crossfades), leading/trailing silence trimmed
import subprocess, re, json, numpy as np, wave
SR = 48000; KEEP = 0.07
out = subprocess.run(['ffmpeg','-hide_banner','-i','voice.wav','-af','silencedetect=n=-40dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
raw = subprocess.run(['ffmpeg','-v','error','-i','voice.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy(); D = len(x)/SR
segs = []
for a, b in zip(st, en):
    if a < 0.01: continue                      # leading silence handled below
    if b >= D - 0.05: continue
    if b - a > KEEP + 0.03: segs.append([a + 0.035, b - 0.035])   # keep 35 ms of room tone each side
XF = int(0.008*SR); parts=[]; pos=0
for a,b in segs: parts.append(x[pos:int(a*SR)+XF]); pos=int(b*SR)
parts.append(x[pos:]); y=parts[0]
for s in parts[1:]:
    r=np.linspace(0,1,XF,dtype=np.float32); y[-XF:]=y[-XF:]*(1-r)+s[:XF]*r; y=np.concatenate([y,s[XF:]])
e=np.abs(y); nz=np.where(e>0.01)[0]; y=y[max(0,nz[0]-int(0.01*SR)):min(len(y), nz[-1]+int(0.12*SR))]
w=wave.open('work/voice_t.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); w.close()
json.dump({'segs':segs}, open('work/cuts.json','w'))
print(len(segs), 'cuts', round(D,2), '->', round(len(y)/SR,3), 's', round(len(y)/SR*30), 'frames')
