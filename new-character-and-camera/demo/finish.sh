#!/bin/bash
# Master to -14 LUFS, encode 1080x1920@30, then QA (levels, freezes, black frames).
set -e; cd "$(dirname "$0")"; mkdir -p out; OUT="out/demo-video.mp4"
J=$(ffmpeg -hide_banner -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'); g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -v error -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -ac 2 mix.wav
ffmpeg -y -v error -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 17 -maxrate 16M -bufsize 32M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ls -la "$OUT" | awk '{print $5/1e6 " MB"}'; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -show_entries format=duration -of compact "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak:"
ffmpeg -hide_banner -i "$OUT" -vf "freezedetect=n=0.002:d=0.4,blackdetect=d=0.1" -an -f null - 2>&1 | grep -E "freeze_|black_" || echo "no freezes/black"
