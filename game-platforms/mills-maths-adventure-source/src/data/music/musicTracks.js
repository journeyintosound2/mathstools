/**
 * BACKGROUND MUSIC — the track list and the rules for what should be playing.
 * (Pure data + pure functions: no audio, no import.meta, so the headless checks
 * can import it. The player itself is ui/effects/music.js.)
 *
 * Each world has ONE looping track, its own genre, key, tempo and instruments,
 * and every tune quotes the Island Holiday hook somewhere (the game's motif).
 * Tracks are original music composed and synthesised for the game (see the two
 * "MUSIC" DONE sections in CLAUDE.md), so they carry no licence. Files live in public/music/ in two encodings:
 *   .webm  Opus ~64 kbps (smallest; Chrome, Edge, Firefox, newer Safari)
 *   .mp3   ~120 kbps     (plays everywhere — the fallback, e.g. older iPads)
 *
 * GAPLESS LOOPING: every file holds the loop with 0.5 s of its OWN end before
 * the start and 0.5 s of its own start after the end. The player loops the
 * decoded buffer between loopStart and loopEnd. Browsers disagree about MP3 /
 * Opus padding (they shift the audio by up to ~50 ms), but because the padding
 * is the music itself, any shifted window of exactly one loop is still seamless.
 * Loop lengths are whole numbers of samples at BOTH 44.1 kHz and 48 kHz, so
 * resampling to the device's rate never leaves a fractional sample at the join.
 */

export const MUSIC_TRACKS = {
  "island-holiday": {
    title: "Island Holiday",
    files: { webm: "music/island-holiday.webm", mp3: "music/island-holiday.mp3" },
    // seconds within the file
    loopStart: 0.5,
    loopEnd: 77.3,
    bpm: 100,
    bars: 32,
    // per-track trim (1 = as mastered, -16 LUFS; the Lodge + Quotient Temple are -17)
    level: 1,
  },
  "snowflake-waltz": {
    // Snowball Sums — a skating waltz: celesta, glockenspiel, pizzicato, sleigh bells, flute
    title: "Snowflake Waltz",
    files: { webm: "music/snowflake-waltz.webm", mp3: "music/snowflake-waltz.mp3" },
    loopStart: 0.5,
    loopEnd: 58.1,
    bpm: 150,
    bars: 48,
    beatsPerBar: 3,
    level: 1,
  },
  "cocoa-by-the-fire": {
    // The Lodge — cosy brushed swing: vibraphone, electric piano, walking bass
    title: "Cocoa by the Fire",
    files: { webm: "music/cocoa-by-the-fire.webm", mp3: "music/cocoa-by-the-fire.mp3" },
    loopStart: 0.5,
    loopEnd: 64.5,
    bpm: 90,
    bars: 24,
    beatsPerBar: 4,
    level: 1,
  },
  "molten-stomp": {
    // Magma Multiples — a bouncy minor romp: brass stabs, tuba, marimba, taiko
    title: "Molten Stomp",
    files: { webm: "music/molten-stomp.webm", mp3: "music/molten-stomp.mp3" },
    loopStart: 0.5,
    loopEnd: 64.5,
    bpm: 120,
    bars: 32,
    beatsPerBar: 4,
    level: 1,
  },
  "hay-bale-hoedown": {
    // Fraction Farm — bluegrass: banjo rolls, whistle, guitar, mandolin, washboard
    title: "Hay Bale Hoedown",
    files: { webm: "music/hay-bale-hoedown.webm", mp3: "music/hay-bale-hoedown.mp3" },
    loopStart: 0.5,
    loopEnd: 64.5,
    bpm: 120,
    bars: 32,
    beatsPerBar: 4,
    level: 1,
  },
  "canopy-calls": {
    // Emerald Jungle — kalimba, pan flute, congas, log drums, birds
    title: "Canopy Calls",
    files: { webm: "music/canopy-calls.webm", mp3: "music/canopy-calls.mp3" },
    loopStart: 0.5,
    loopEnd: 80.5,
    bpm: 96,
    bars: 32,
    beatsPerBar: 4,
    level: 1,
  },
  "recess-rush": {
    // Retrieval Practice Playground — sunny indie-pop: glockenspiel hook, guitar, drum kit
    title: "Recess Rush",
    files: { webm: "music/recess-rush.webm", mp3: "music/recess-rush.mp3" },
    loopStart: 0.5,
    loopEnd: 64.5,
    bpm: 120,
    bars: 32,
    beatsPerBar: 4,
    level: 1,
  },
  "caravan-of-times": {
    // Timestable Temple — maqam Hijaz: ney, oud, qanun, darbuka maqsum
    title: "Caravan of Times",
    files: { webm: "music/caravan-of-times.webm", mp3: "music/caravan-of-times.mp3" },
    loopStart: 0.5,
    loopEnd: 77.3,
    bpm: 100,
    bars: 32,
    beatsPerBar: 4,
    level: 1,
  },
  "hall-of-the-seal": {
    // Quotient Temple — puzzle-temple mystery: harp, pizzicato, choir, flute
    title: "Hall of the Seal",
    files: { webm: "music/hall-of-the-seal.webm", mp3: "music/hall-of-the-seal.mp3" },
    loopStart: 0.5,
    loopEnd: 72.5,
    bpm: 80,
    bars: 24,
    beatsPerBar: 4,
    level: 1,
  },
};

/** Which track each world plays (every world has one — MU2 checks it). */
export const REGION_MUSIC = {
  "island-1": "island-holiday",
  "snow-sums": "snowflake-waltz",
  cabin: "cocoa-by-the-fire",
  "magma-multiples": "molten-stomp",
  "farm-parts-whole": "hay-bale-hoedown",
  "emerald-jungle": "canopy-calls",
  schoolyard: "recess-rush",
  "sunstone-desert": "caravan-of-times",
  "quotient-temple": "hall-of-the-seal",
};

export const MUSIC_DEFAULTS = {
  enabled: true,
  // slider position 0..1; 0.6 sits the music a few dB under the sound effects
  volume: 0.6,
};

// Music is mastered at -16 LUFS, far louder than the game's gentle blips, so
// the whole music bus is trimmed: full slider ≈ -22 LUFS, the default ≈ -31.
export const MUSIC_MASTER_TRIM = 0.5;

// How far the music dips while the student is thinking.
export const MUSIC_DUCK = {
  challenge: 0.28, // a timed / in-world challenge round
  dialogue: 0.5,   // a conversation or quiz card is open
};

// Fade times (seconds, ~98% of the way there).
export const MUSIC_FADE = { in: 3.0, out: 1.8, duck: 0.8 };

export function musicTrackFor(regionId) {
  return REGION_MUSIC[regionId] || null;
}

/** Slider position (0..1) -> linear gain, with a perceptual (squared) taper. */
export function volumeToGain(v) {
  const x = Math.min(1, Math.max(0, Number(v) || 0));
  return x * x;
}

/**
 * What the music should be doing right now (pure).
 *   enabled, volume  the student's settings
 *   unlocked         a tap/key has happened (browsers block sound before one)
 *   hidden           the tab is in the background
 *   regionId         current world
 *   challenge        an in-world challenge round is running
 *   dialogue         a conversation / quiz card is open
 * -> { trackId: string|null, gain: number }
 */
export function musicTarget({ enabled, volume, unlocked, hidden, regionId, challenge, dialogue }) {
  const trackId = enabled && unlocked ? musicTrackFor(regionId) : null;
  if (!trackId || hidden) return { trackId, gain: 0 };
  const duck = challenge ? MUSIC_DUCK.challenge : dialogue ? MUSIC_DUCK.dialogue : 1;
  const level = MUSIC_TRACKS[trackId]?.level ?? 1;
  return { trackId, gain: volumeToGain(volume) * MUSIC_MASTER_TRIM * level * duck };
}
