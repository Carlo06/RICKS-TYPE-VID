# bash thumb_pv.sh <project> <pct> <spp> <threads> : background + characters of the thumbnail
cd /home/user/shorts/$1; node export_thumb.mjs > thumb/ex.log 2>&1 || tail -5 thumb/ex.log
[ "$5" = nobg ] || /home/user/shorts/blenv_test/v/bin/python -W ignore ../tools/thumb_bg.py $1 0 $2 $3 $4 2>&1 | grep -E "^T |Error|error" | tail -5
WEB=$PWD/thumb/web BG=$PWD/thumb/bg node render.mjs thumb/out 0 1 0.97 | grep -v "^done" ; ls -la thumb/out | tail -1
