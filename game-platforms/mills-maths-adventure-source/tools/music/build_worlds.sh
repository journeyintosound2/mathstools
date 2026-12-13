#!/bin/bash
# Render + encode every world tune (the island's own pipeline is build.sh).
# Usage: ./build_worlds.sh            all eight
#        ./build_worlds.sh snow_waltz one of them (module name)
set -e
cd "$(dirname "$0")"
[ -f libsynth.so ] || gcc -O3 -march=native -shared -fPIC -o libsynth.so synth.c -lm
SONGS=${@:-"snow_waltz lodge_swing magma_stomp farm_hoedown jungle_canopy playground_pop desert_caravan quotient_temple"}
for s in $SONGS; do
  echo "== $s"
  python3 engine.py "$s" --encode | grep -E '"title"|"lufs"|seamless|clash|out of|loopEnd'
done
echo "Copy out/<slug>.webm + .mp3 into ../../public/music/ (and update loopEnd in src/data/music/musicTracks.js if a length changed)."
