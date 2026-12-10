import subprocess, re, json, numpy as np, wave
SR = 48000
out = subprocess.run(['ffmpeg','-hide_banner','-i','voice.wav','-af','silencedetect=n=-42dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
raw = subprocess.run(['ffmpeg','-v','error','-i','voice.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy(); D = len(x)/SR
segs = []
for a, b in zip(st, en):
    if b >= D - 0.05: continue
    if b - a > 0.28: segs.append([a + 0.09, b - 0.12])
XF = int(0.01*SR); parts=[]; pos=0
for a,b in segs: parts.append(x[pos:int(a*SR)+XF]); pos=int(b*SR)
parts.append(x[pos:]); y=parts[0]
for s in parts[1:]:
    r=np.linspace(0,1,XF,dtype=np.float32); y[-XF:]=y[-XF:]*(1-r)+s[:XF]*r; y=np.concatenate([y,s[XF:]])
# trim trailing silence to 0.25 s
e=np.abs(y); idx=np.where(e>0.01)[0][-1]; y=y[:min(len(y), idx+int(0.25*SR))]
w=wave.open('work/voice_t.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); w.close()
json.dump({'segs':segs}, open('work/cuts.json','w'))
print(len(segs), 'cuts', round(D,2), '->', round(len(y)/SR,3), 's', round(len(y)/SR*30), 'frames')
