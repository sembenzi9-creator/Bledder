#!/bin/bash
# maakfilm.sh <map met beelden> <uitvoer zonder extensie>
# Maakt van losse beelden een vloeiend filmpje (30 per seconde) dat heen en terug loopt, plus de omslagfoto.
set -e
map=$(realpath "$1"); uit=$2; N=$(ls "$map"/*.png | wc -l); L=$(mktemp)
for i in $(seq 0 $((N-1))) $(seq $((N-2)) -1 0) 1; do printf "file '%s/%03d.png'\nduration 0.1\n" "$map" "$i" >> "$L"; done
printf "file '%s/001.png'\n" "$map" >> "$L"
duur=$(awk "BEGIN { print (2 * $N - 2) * .1 }")
ffmpeg -v error -y -f concat -safe 0 -i "$L" -vf "fps=10,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,scale=720:1280:flags=lanczos,unsharp=5:5:0.45:5:5:0,trim=duration=$duur,setpts=PTS-STARTPTS,format=yuv420p" -c:v libx264 -profile:v high -crf 20 -preset slow -movflags +faststart -an "$uit.mp4"
ffmpeg -v error -y -i "$uit.mp4" -frames:v 1 -quality 84 "$uit.webp"
rm "$L"
