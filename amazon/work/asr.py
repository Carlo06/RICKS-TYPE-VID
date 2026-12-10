import subprocess, numpy as np, json
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg','-v','error','-i','work/voice_t.wav','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy()
m = WhisperModel('base.en', device='cpu', compute_type='int8')
segs, _ = m.transcribe(a, word_timestamps=True, initial_prompt=open('script.txt').read()[:800])
W = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in s.words]
json.dump(W, open('work/words_raw.json', 'w')); print(len(W)); print(' '.join(f"{round(x['s']*30)}:{x['w']}" for x in W))
