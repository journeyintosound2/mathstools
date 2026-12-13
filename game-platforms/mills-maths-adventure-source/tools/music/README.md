# Game music — composer + renderer

The world music is original, composed and synthesised here, with no samples
and no licences to track. Nine tracks, one per world (each quotes the Island
Holiday hook somewhere — the game's motif):

| World | Track | Module | Style |
|---|---|---|---|
| Number Island | Island Holiday | `score.py` + `render.py` (`./build.sh`) | calypso: steel pan, uke, marimba — F, 100 |
| Snowball Sums | Snowflake Waltz | `snow_waltz.py` | skating waltz: celesta, glock, pizz, sleigh bells, flute — G, 3/4, 150 |
| The Lodge | Cocoa by the Fire | `lodge_swing.py` | brushed swing: vibes, electric piano, walking bass — F, 90 |
| Magma Multiples | Molten Stomp | `magma_stomp.py` | brass stabs, tuba, marimba, taiko — D minor, 120 |
| Fraction Farm | Hay Bale Hoedown | `farm_hoedown.py` | bluegrass: banjo rolls, whistle, guitar, mandolin — G, 120 |
| Emerald Jungle | Canopy Calls | `jungle_canopy.py` | kalimba, pan flute, congas, log drums, birds — E Dorian, 96 |
| Playground | Recess Rush | `playground_pop.py` | indie-pop: glock hook, guitar, drum kit — D, 120 |
| Timestable Temple | Caravan of Times | `desert_caravan.py` | maqam Hijaz: ney, oud, qanun, darbuka maqsum — D, 100 |
| Quotient Temple | Hall of the Seal | `quotient_temple.py` | harp, pizzicato, choir, flute, temple bell — D minor, 80 |

The eight world tunes use the generic engine: `engine.py` (circular render,
mix, reverb/echo buses, EBU R128 loudness to -16 LUFS (-17 for the Lodge and
the temple), limiter, harmony audit, seam check, padded Opus + MP3 + a
preview), `instruments2.py` (~30 more instruments: glockenspiel, celesta,
vibraphone, kalimba, log drum, chime, sleigh bells, triangle, finger cymbals,
plucked strings (nylon, steel, banjo, harp, pizzicato, oud, qanun, mandolin,
electric), winds (whistle, pan flute, flute, ney, ocarina), brass (stab,
horn, tuba), electric piano, choir, string pad, drone, snare, brushes,
hi-hat, clap, taiko, timpani, darbuka, riq, frame drum, woodblock,
washboard, birdsong, rain stick) and `theory.py` (chords, voice-led
voicings, the bar-checked melody parser, the clash audit). `analyze.py
<module>` draws a spectrogram + section loudness. `./build_worlds.sh
[module…]` renders and encodes them.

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

**A new world's track:** copy one of the world modules (e.g. `magma_stomp.py`):
TITLE, SLUG, BPM, BPB, BARS, CHORDS, the melody lines, MIX and `compose(r)`;
run `./build_worlds.sh your_module`; add the track to `MUSIC_TRACKS` and the
world to `REGION_MUSIC` in `src/data/music/musicTracks.js` (MU1/MU2 check it).
To change an existing track, give the file a new name — the site's service
worker serves its cached copy first.
