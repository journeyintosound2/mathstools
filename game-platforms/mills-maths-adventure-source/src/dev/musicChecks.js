/**
 * BACKGROUND MUSIC CHECKS (MU1–MU5, 2026-12-13).
 * Pure: the track list, the what-to-play rules, the saved settings and the
 * translations. (The player itself — fetch, decode, loop — is exercised in the
 * headless browser harness: the file decodes and loops between loopStart and
 * loopEnd on the Number Island.)
 */
import { REGIONS, DEFAULT_REGION_ID } from "../data/regions.js";
import {
  MUSIC_TRACKS, REGION_MUSIC, MUSIC_DEFAULTS, MUSIC_DUCK, MUSIC_MASTER_TRIM,
  musicTarget, musicTrackFor, volumeToGain,
} from "../data/music/musicTracks.js";
import { useUI } from "../ui/effects/uiStore.js";
import { TRANSLATIONS } from "../i18n/translations.js";

const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

export function runMusicChecks() {
  const checks = [];
  const push = (name, pass, detail) => checks.push({ name, pass: Boolean(pass), detail });

  // MU1 — every track is well formed: both files, loop points inside the padding,
  // and a loop that is a whole number of samples at 44.1 kHz AND 48 kHz (no
  // fractional sample at the join after the browser resamples).
  {
    const bad = [];
    for (const [id, t] of Object.entries(MUSIC_TRACKS)) {
      const len = t.loopEnd - t.loopStart;
      if (!t.files || !/^music\/[a-z0-9-]+\.webm$/.test(t.files.webm || "") || !/^music\/[a-z0-9-]+\.mp3$/.test(t.files.mp3 || "")) bad.push(`${id}: files`);
      if (!(t.loopStart >= 0.25)) bad.push(`${id}: loopStart ${t.loopStart} leaves no padding`);
      if (!(len > 20)) bad.push(`${id}: loop ${len}s`);
      for (const sr of [44100, 48000]) if (!near(len * sr, Math.round(len * sr), 1e-4)) bad.push(`${id}: ${len}s is not whole samples at ${sr}`);
      if (t.bpm && t.bars && !near(len, (t.bars * (t.beatsPerBar || 4) * 60) / t.bpm, 1e-6)) bad.push(`${id}: ${len}s ≠ ${t.bars} bars at ${t.bpm} BPM`);
      if (!(t.level > 0 && t.level <= 1.5)) bad.push(`${id}: level ${t.level}`);
    }
    push("MU1 Music: every track has both files and a gapless loop (whole samples at 44.1 + 48 kHz, inside its padding)", !bad.length, bad.join("; ") || `${Object.keys(MUSIC_TRACKS).length} track(s)`);
  }

  // MU2 — the world → track map points at real worlds and real tracks; the island has its theme.
  {
    const bad = Object.entries(REGION_MUSIC).filter(([r, t]) => !REGIONS[r] || !MUSIC_TRACKS[t]).map(([r, t]) => `${r}→${t}`);
    const island = musicTrackFor(DEFAULT_REGION_ID) === "island-holiday";
    const silent = Object.keys(REGIONS).filter((r) => !REGION_MUSIC[r]);
    const tracks = new Set(Object.values(REGION_MUSIC));
    const unused = Object.keys(MUSIC_TRACKS).filter((t) => !tracks.has(t));
    push("MU2 Music: every world has its own real track (Number Island plays Island Holiday), no track unused",
      !bad.length && island && !silent.length && !unused.length && tracks.size === Object.keys(REGION_MUSIC).length,
      [bad.length && `bad ${bad.join(", ")}`, silent.length && `silent ${silent.join(", ")}`, unused.length && `unused ${unused.join(", ")}`].filter(Boolean).join("; ") || `${tracks.size} worlds, ${tracks.size} tracks`);
  }

  // MU3 — the rules: nothing before a tap or when off; silent (but kept) in a
  // hidden tab; quieter in a conversation, quieter still in a challenge round;
  // a world without music plays nothing; the slider taper is monotonic.
  {
    const base = { enabled: true, volume: 1, unlocked: true, hidden: false, regionId: DEFAULT_REGION_ID, challenge: false, dialogue: false };
    const full = musicTarget(base);
    const locked = musicTarget({ ...base, unlocked: false });
    const off = musicTarget({ ...base, enabled: false });
    const hidden = musicTarget({ ...base, hidden: true });
    const talk = musicTarget({ ...base, dialogue: true });
    const round = musicTarget({ ...base, challenge: true, dialogue: true });
    const farm = musicTarget({ ...base, regionId: "no-such-world" });
    const zero = musicTarget({ ...base, volume: 0 });
    let mono = true;
    for (let v = 0; v < 1; v += 0.05) if (volumeToGain(v + 0.05) < volumeToGain(v)) mono = false;
    const ok = full.trackId === "island-holiday" && near(full.gain, MUSIC_MASTER_TRIM)
      && locked.trackId === null && locked.gain === 0
      && off.trackId === null && off.gain === 0
      && hidden.trackId === "island-holiday" && hidden.gain === 0
      && near(talk.gain, full.gain * MUSIC_DUCK.dialogue) && near(round.gain, full.gain * MUSIC_DUCK.challenge)
      && round.gain < talk.gain && talk.gain < full.gain
      && farm.trackId === null && zero.gain === 0 && mono
      && musicTarget({ ...base, regionId: "farm-parts-whole" }).trackId === "hay-bale-hoedown";
    push("MU3 Music: plays only after a tap + when on; silent in a hidden tab; dips for talk, more for a challenge round", ok,
      `full ${full.gain.toFixed(3)} talk ${talk.gain.toFixed(3)} round ${round.gain.toFixed(3)} hidden ${hidden.gain}`);
  }

  // MU4 — the settings: defaults, toggle + volume are saved and clamped.
  {
    const keyOn = "mills-maths-adventure:music";
    const keyVol = "mills-maths-adventure:musicVolume";
    const saved = { on: localStorage.getItem(keyOn), vol: localStorage.getItem(keyVol) };
    const before = { musicEnabled: useUI.getState().musicEnabled, musicVolume: useUI.getState().musicVolume };
    const ui = useUI.getState();
    useUI.setState({ musicEnabled: true });
    ui.toggleMusic();
    const offSaved = localStorage.getItem(keyOn) === "0" && useUI.getState().musicEnabled === false;
    useUI.getState().toggleMusic();
    const onSaved = localStorage.getItem(keyOn) === "1" && useUI.getState().musicEnabled === true;
    useUI.getState().setMusicVolume(1.7);
    const clampHi = useUI.getState().musicVolume === 1 && localStorage.getItem(keyVol) === "1";
    useUI.getState().setMusicVolume(-3);
    const clampLo = useUI.getState().musicVolume === 0;
    useUI.getState().setMusicVolume(0.35);
    const mid = near(useUI.getState().musicVolume, 0.35) && localStorage.getItem(keyVol) === "0.35";
    const defaults = MUSIC_DEFAULTS.enabled === true && MUSIC_DEFAULTS.volume > 0 && MUSIC_DEFAULTS.volume < 1;
    // put everything back
    useUI.setState(before);
    if (saved.on === null) localStorage.removeItem(keyOn); else localStorage.setItem(keyOn, saved.on);
    if (saved.vol === null) localStorage.removeItem(keyVol); else localStorage.setItem(keyVol, saved.vol);
    push("MU4 Music: the toggle and volume are saved on the device and clamped to 0–1", offSaved && onSaved && clampHi && clampLo && mid && defaults,
      `off ${offSaved} on ${onSaved} clamp ${clampHi}/${clampLo} mid ${mid}`);
  }

  // MU5 — Farsi + Arabic for the new controls.
  {
    const words = ["Music", "Music volume", "A tune for each world. It goes quiet while you answer questions.", "Background music for each world"];
    const missing = [];
    for (const lang of ["fa", "ar"]) for (const w of words) if (!TRANSLATIONS[lang] || !TRANSLATIONS[lang][w]) missing.push(`${lang}:${w}`);
    push("MU5 Music: Farsi + Arabic for the music controls", !missing.length, missing.join(", ") || "ok");
  }

  return checks;
}
