# python3 sheet.py <dir> <out.jpg> <cols> <tile width> [frames "a,b,c" or "a-b:step"]: labelled contact sheet
import sys, os, cv2, numpy as np
d, out, cols, tw = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); fs = []
if len(sys.argv) > 5:
    for p in sys.argv[5].split(','):
        if '-' in p: r, st = (p.split(':') + ['1'])[:2]; a, b = map(int, r.split('-')); fs += list(range(a, b + 1, int(st)))
        else: fs.append(int(p))
else: fs = sorted(int(x[1:5]) for x in os.listdir(d) if x.endswith('.jpg'))
T = []
for f in fs:
    p = f'{d}/f{f:04d}.jpg'
    if not os.path.exists(p): continue
    im = cv2.imread(p); im = cv2.resize(im, (tw, int(im.shape[0] * tw / im.shape[1])), interpolation=cv2.INTER_AREA); cv2.rectangle(im, (0, 0), (46, 18), (0, 0, 0), -1); cv2.putText(im, str(f), (3, 14), 0, 0.45, (0, 255, 255), 1, cv2.LINE_AA); T.append(im)
while len(T) % cols: T.append(np.zeros_like(T[0]))
cv2.imwrite(out, np.vstack([np.hstack(T[i:i + cols]) for i in range(0, len(T), cols)]), [1, 90]); print(len(fs), 'tiles')
