/**
 * BACKGROUND MUSIC — the track list and the rules for what should be playing.
 * (Pure data + pure functions: no audio, no import.meta, so the headless checks
 * can import it. The player itself is ui/effects/music.js.)
 *
 * Each world can have ONE looping track. Tracks are original music composed and
 * rendered for the game (see "DONE (2026-12-13) — MUSIC" in CLAUDE.md), so they
 * carry no licence. Files live in public/music/ in two encodings:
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
    // per-track trim (1 = as mastered, -16 LUFS)
    level: 1,
  },
};

/** Which track each world plays. Worlds without an entry are silent (for now). */
export const REGION_MUSIC = {
  "island-1": "island-holiday",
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
