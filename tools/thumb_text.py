# python3 thumb_text.py <in> <out> "LINE 1|y|width" "LINE 2|y|width" : same lettering as the Moon thumbnail (white line, yellow line)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import sys
W,H=1080,1920; im=Image.open(sys.argv[1]).convert('RGB').resize((W*2,H*2),Image.LANCZOS)
F=lambda s: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Black.otf',s)
sh=Image.new('L',im.size,0); L=Image.new('RGBA',im.size,(0,0,0,0)); g=ImageDraw.Draw(L); q=ImageDraw.Draw(sh)
for a,col,sw in zip(sys.argv[3:],((255,255,255),(255,210,30)),(17,19)):
    t,cy,width=a.split('|'); cy=int(cy); width=int(width); s=100; w=g.textlength(t,font=F(s)); s=int(s*width*2/w); f=F(s)
    q.text((W,(cy+10)*2),t,font=f,fill=190,anchor='mm',stroke_width=sw*2,stroke_fill=190); g.text((W,cy*2),t,font=f,fill=col,anchor='mm',stroke_width=sw*2,stroke_fill=(8,8,10))
im.paste((0,0,0),(0,0),sh.filter(ImageFilter.GaussianBlur(22))); im.paste(L,(0,0),L); im=im.resize((W,H),Image.LANCZOS); im.save(sys.argv[2],quality=93,subsampling=0)
