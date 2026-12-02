#!/bin/bash
# 验收：规格 + 抽帧亮度 + 逐幕静帧导出
set -u
V=${1:-out/tzk-bday.mp4}
D=out/qa
mkdir -p "$D"
echo "== spec"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate \
  -of default=nw=1 "$V"
echo "== mean luma (every 30f)"
ffmpeg -v error -i "$V" -vf "select='not(mod(n\,30))',signalstats,metadata=print:key=lavfi.signalstats.YAVG" \
  -f null - 2>&1 | grep -o "YAVG=[0-9.]*" | awk -F= '{printf "%s ", int($2)} END {print ""}'
echo "== stills"
for f in 40 130 200 300 380 470 560 660 760 830; do
  ffmpeg -v error -y -ss "$(echo "scale=3; $f/30" | bc)" -i "$V" -frames:v 1 "$D/f$f.png"
done
ls -1 "$D"
