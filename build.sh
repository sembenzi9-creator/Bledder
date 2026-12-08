#!/bin/sh
# Rebuild all three SÆVON videos into videos/
set -e
cd "$(dirname "$0")"
mkdir -p build videos
python3 scripts/cut.py
cd build
python3 ../scripts/vid.py render
python3 ../scripts/vid2.py render
python3 ../scripts/vid3.py render
python3 ../scripts/vid4.py render
join() { out=$1; shift; : > list.txt; for s in "$@"; do echo "file $s.mp4" >> list.txt; done
  ffmpeg -y -loglevel error -f concat -i list.txt -c copy -movflags +faststart "../videos/$out"; }
join SAEVON_Lifting_Straps.mp4 s1 s2 s3 s4 s5
join SAEVON_Christmas_Gift.mp4 a1 a2 a3 a4 a5
join SAEVON_How_It_Works.mp4 b0 b1 b2 b3 b4 a5
join SAEVON_Gift_Reel.mp4 c1 c2 c3 c4 c5 c6 c7 c8
echo "Done: videos/"
