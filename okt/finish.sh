#!/bin/bash
# Normalise mix to -14 LUFS, encode clean + subtitled 1080x1920@30 (hook text in both), QA.
set -e
cd "$(dirname "$0")"
J=$(ffmpeg -hide_banner -i mix_raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -v error -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -ac 2 mix.wav
I=$(ffmpeg -hide_banner -i mix.wav -af ebur128 -f null - 2>&1 | grep -A3 Summary | grep "I:" | awk '{print $2}')
D=$(python3 -c "print(round(-14.0-($I),2))"); echo "mix I=$I -> gain $D dB"
ffmpeg -y -v error -i mix.wav -af "volume=${D}dB" mix14.wav
ENC="-c:v libx264 -preset slow -crf 18 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart"
ffmpeg -y -v error -framerate 30 -i frames/f%04d.jpg -i mix14.wav -map 0:v -map 1:a -vf "scale=1080:1920:flags=lanczos,ass=subs/hook.ass" $ENC "out/Oktoberfest.mp4"
ffmpeg -y -v error -framerate 30 -i frames/f%04d.jpg -i mix14.wav -map 0:v -map 1:a -vf "scale=1080:1920:flags=lanczos,ass=subs/words.ass,ass=subs/hook.ass" $ENC "out/Oktoberfest (subtitles).mp4"
for OUT in "out/Oktoberfest.mp4" "out/Oktoberfest (subtitles).mp4"; do
  echo "== $OUT"; ls -la "$OUT" | awk '{print $5/1e6 " MB"}'
  ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -show_entries format=duration -of compact "$OUT"
  ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak:"
  ffmpeg -hide_banner -i "$OUT" -vf "freezedetect=n=0.003:d=2,blackdetect=d=0.3" -an -f null - 2>&1 | grep -E "freeze_|black_" || echo "no freezes/black"
done
ffmpeg -y -v error -i "out/Oktoberfest (subtitles).mp4" -vf "fps=1/3,scale=216:384,tile=7x3" -frames:v 1 out/qa_sheet.jpg
ffmpeg -y -v error -i "out/Oktoberfest (subtitles).mp4" -t 3 -vf "fps=6,scale=216:384,tile=6x3" -frames:v 1 out/qa_hook.jpg
