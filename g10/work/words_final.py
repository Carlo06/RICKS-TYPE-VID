# align the script's words to whisper timings (whisper mishears a few); unmatched words share the gap between matched neighbours
import json, re, difflib
R = json.load(open('work/words_raw.json')); S = open('script.txt').read().replace('—', '— ').split()
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower().replace('’', "'"))
a = [norm(w['w']) for w in R]; b = [norm(w) for w in S]
m = difflib.SequenceMatcher(None, a, b, autojunk=False); T = [None] * len(S)
for i, j, n in m.get_matching_blocks():
    for k in range(n): T[j + k] = (R[i + k]['s'], R[i + k]['e'])
# fixed spots
k = 0
while k < len(S):
    if T[k] is None:
        j = k
        while j < len(S) and T[j] is None: j += 1
        t0 = T[k - 1][1] if k else 0.0; t1 = T[j][0] if j < len(S) else 42.65; n = j - k
        for q in range(n): T[k + q] = (t0 + (t1 - t0) * q / n, t0 + (t1 - t0) * (q + 1) / n)
        k = j
    else: k += 1
W = [{'w': w.replace('—', ''), 's': round(t[0], 3), 'e': round(t[1], 3)} for w, t in zip(S, T) if w.replace('—', '')]
W[0]['s'] = 0.0
json.dump(W, open('work/words.json', 'w')); print(len(W)); print(' '.join(f"{round(x['s']*30)}:{x['w']}" for x in W))
