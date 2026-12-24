# thumbnail background: python thumb_bg.py <project> <frames> <pct> <spp> <threads>
import sys,json,time,os
P,fr,pct,spp,thr=sys.argv[1],[int(a) for a in sys.argv[2].split(',')],float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); R=f'/home/user/shorts/{P}'; sys.path.insert(0,R+'/bl'); T=R+'/thumb'
J=json.load(open(T+'/frames.json')); import importlib; W=importlib.import_module(J[fr[0]]['set']).World(); from common import *
o=Out(T+'/bg',pct,spp); s=bpy.context.scene; s.render.threads_mode='FIXED'; s.render.threads=thr; s.cycles.denoising_quality='HIGH'; s.cycles.denoising_prefilter='ACCURATE'
if os.path.exists(T+'/extra.py'): exec(open(T+'/extra.py').read())
for f in fr: t=time.time(); W.update(J[f]); (after(J[f]) if 'after' in globals() else 0); o.frame(f,J[f]); print('T',P,f,round(time.time()-t,1),flush=True)
