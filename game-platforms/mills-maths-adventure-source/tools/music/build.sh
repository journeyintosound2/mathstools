#!/bin/bash
# Render, measure loudness, re-render at -16 LUFS.
set -e
cd "$(dirname "$0")"
[ -f libsynth.so ] || gcc -O3 -march=native -shared -fPIC -o libsynth.so synth.c -lm
mkdir -p out
python3 render.py out/island-holiday 0 > /dev/null
I=$(ffmpeg -hide_banner -nostats -i out/island-holiday-loop.wav -af ebur128 -f null - 2>&1 | grep -A3 Summary | grep "I:" | awk '{print $2}')
G=$(python3 -c "print(round(-16.0 - ($I), 2))")
echo "first pass $I LUFS -> gain $G dB"
python3 render.py out/island-holiday "$G" > /dev/null
ffmpeg -hide_banner -nostats -i out/island-holiday-loop.wav -af ebur128=peak=true -f null - 2>&1 | grep -A15 Summary | grep -E "I:|Peak:"
python3 encode.py
echo "Now copy out/island-holiday.webm + .mp3 into ../../public/music/ and, if the loop length changed, update loopEnd in src/data/music/musicTracks.js (out/loop-points.json)."
