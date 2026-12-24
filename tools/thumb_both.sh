cd /home/user/shorts; ( timeout 280 bash tools/thumb_pv.sh hotel $1 $2 2 $3 & timeout 280 bash tools/thumb_pv.sh telegraph $1 $2 2 $3 & wait ) | grep -v "PAGE\|CUEW"
python3 tools/thumb_text.py hotel/thumb/out/f0000.jpg hotel/out/thumbnail_hotel.jpg "THEY DON’T|1500|680" "KNOW!|1700|700" & python3 tools/thumb_text.py telegraph/thumb/out/f0000.jpg telegraph/out/thumbnail_telegraph.jpg "IT’S|1490|330" "UNPLUGGED!|1680|960" & wait
python3 - <<'P'
from PIL import Image
S=Image.new('RGB',(1520,1155))
for i,p in enumerate(('hotel','telegraph')):
    im=Image.open(f'/home/user/shorts/{p}/out/thumbnail_{p}.jpg'); S.paste(im.resize((650,1155)),(i*650,0)); S.paste(im.resize((200,356)),(1310,10+i*400))
S.save('/tmp/claude-0/s/393178676062/scratchpad/th.jpg',quality=90)
P
