# Game music — composer + renderer

The world music is original, composed and synthesised here, with no samples
and no licences to track. The track today is **Island Holiday** (Number
Island): F major, 100 BPM, 32 bars, a 76.8 s gapless loop.

| File | What it is |
|---|---|
| `score.py` | the composition: chords, steel-pan + marimba melodies, voicings, form |
| `instruments.py` | the instruments: steel pan (additive), marimba (modal), ukulele + bass (Karplus-Strong in C), kick, shaker, congas/bongos, pad |
| `synth.c` | the plucked-string engine (built into `libsynth.so` automatically) |
| `render.py` | arranges the parts and mixes/masters them into a CIRCULAR buffer, so every tail wraps from bar 32 into bar 1 (that's why the loop is seamless) |
| `encode.py` | writes the game files (Opus/WebM ~64 kbps + MP3 ~120 kbps, each padded with 0.5 s of the loop's own end/start so decoder padding can't break the loop) and a listening preview |
| `build.sh` | everything: render → measure loudness → re-render at -16 LUFS → encode |

**Needs** python3 with numpy + scipy, gcc, ffmpeg (with libopus + libmp3lame).

**To change the tune:** edit `score.py` (each bar must add up to 4 beats: the
script checks this), run `./build.sh`, listen to `out/Island Holiday
preview.mp3`, then copy `out/island-holiday.webm` and `.mp3` into
`public/music/`. If you change the tempo or the number of bars, update
`loopEnd` in `src/data/music/musicTracks.js` (see `out/loop-points.json`).
Keep the loop a whole number of samples at 44.1 kHz AND 48 kHz (a length in
whole multiples of 1/300 s, e.g. 100 BPM with any whole number of bars).

**A new world's track:** copy `score.py` to a new file and give it its own key,
tempo, instruments and form; point `render.py` at it; add the track to
`MUSIC_TRACKS` and the world to `REGION_MUSIC` in `src/data/music/musicTracks.js`.
