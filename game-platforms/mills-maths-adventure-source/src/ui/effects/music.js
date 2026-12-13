/**
 * Background music player — one gapless looping track per world.
 *
 *  - Nothing downloads until the student has tapped / pressed a key (browsers
 *    block sound before that anyway) AND music is on AND the world has a track.
 *    The file (~0.8 MB Opus, ~1.2 MB MP3) is fetched at low priority, decoded
 *    once and looped from memory with Web Audio (an <audio loop> element leaves
 *    a gap on Safari).
 *  - Opus/WebM where the browser says it can play it, MP3 otherwise or if the
 *    Opus decode fails.
 *  - Fades in when you arrive, fades out when you leave a world, dips under
 *    conversations and challenge rounds, goes silent while the tab is hidden.
 *  - Only the current track (plus the one just left, for a quick return through
 *    a gate) stays decoded (~30 MB each); the one left behind is freed after 45 s.
 *  - Data saver (navigator.connection.saveData) starts with music off (the
 *    default lives in uiStore); the student can still switch it on.
 *
 * Pure rules (what to play, how loud) are in data/music/musicTracks.js.
 */
import { getAudioContext } from "./sound.js";
import { useUI } from "./uiStore.js";
import { useSession } from "../../game/sessionStore.js";
import { isAnyChallengeActive } from "../../game/farmChallengeActive.js";
import { MUSIC_TRACKS, MUSIC_FADE, musicTarget } from "../../data/music/musicTracks.js";

const BASE = import.meta.env.BASE_URL || "./";
const TICK_MS = 400;
const RELEASE_AFTER_MS = 45000;

const st = {
  started: false,
  unlocked: false,
  ctx: null,
  bus: null,            // GainNode: volume × duck
  wanted: null,         // track id we want playing
  playing: null,        // { id, src, fade }
  buffers: new Map(),   // id -> AudioBuffer
  loading: new Map(),   // id -> Promise<AudioBuffer|null>
  failed: new Set(),
  format: {},           // id -> "webm" | "mp3"
  releaseTimer: 0,
  lastGain: -1,
};

function canPlayOpus() {
  try {
    const a = document.createElement("audio");
    return !!a.canPlayType && a.canPlayType('audio/webm; codecs="opus"') !== "";
  } catch {
    return false;
  }
}

function decode(ctx, data) {
  return new Promise((resolve, reject) => {
    try {
      const p = ctx.decodeAudioData(data, resolve, reject);   // old Safari: callbacks only
      if (p && typeof p.then === "function") p.then(resolve, reject);
    } catch (e) {
      reject(e);
    }
  });
}

async function fetchDecode(ctx, url) {
  const opts = { cache: "force-cache" };
  try { opts.priority = "low"; } catch { /* older browsers ignore it */ }
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error(`music ${res.status} ${url}`);
  return decode(ctx, await res.arrayBuffer());
}

function load(id) {
  if (st.buffers.has(id)) return Promise.resolve(st.buffers.get(id));
  if (st.loading.has(id)) return st.loading.get(id);
  const t = MUSIC_TRACKS[id];
  if (!t || st.failed.has(id) || !st.ctx) return Promise.resolve(null);
  const order = canPlayOpus() ? ["webm", "mp3"] : ["mp3"];
  const p = (async () => {
    for (const fmt of order) {
      try {
        const buf = await fetchDecode(st.ctx, BASE + t.files[fmt]);
        st.buffers.set(id, buf);
        st.format[id] = fmt;
        if (st.wanted !== id) scheduleRelease();     // the student moved on while it loaded
        return buf;
      } catch (e) {
        if (import.meta.env.DEV) console.warn("[music]", fmt, "failed:", e && e.message);
      }
    }
    st.failed.add(id);
    return null;
  })().finally(() => st.loading.delete(id));
  st.loading.set(id, p);
  return p;
}

function ensureGraph() {
  if (st.bus) return true;
  const ctx = getAudioContext();
  if (!ctx) return false;
  st.ctx = ctx;
  st.bus = ctx.createGain();
  st.bus.gain.value = 0;
  st.bus.connect(ctx.destination);
  return true;
}

function fadeOutAndStop(p) {
  if (!p || !st.ctx) return;
  const now = st.ctx.currentTime;
  try {
    p.fade.gain.cancelScheduledValues(now);
    p.fade.gain.setValueAtTime(p.fade.gain.value, now);
    p.fade.gain.setTargetAtTime(0, now, MUSIC_FADE.out / 4);
    p.src.stop(now + MUSIC_FADE.out + 0.1);
  } catch { /* already stopped */ }
  setTimeout(() => {
    try { p.src.disconnect(); p.fade.disconnect(); } catch { /* gone */ }
  }, (MUSIC_FADE.out + 0.3) * 1000);
}

function startTrack(id, buf) {
  const t = MUSIC_TRACKS[id];
  const ctx = st.ctx;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.loopStart = t.loopStart;
  src.loopEnd = Math.min(t.loopEnd, buf.duration);
  const fade = ctx.createGain();
  fade.gain.value = 0;
  src.connect(fade);
  fade.connect(st.bus);
  const now = ctx.currentTime;
  src.start(now + 0.05, t.loopStart);
  fade.gain.setTargetAtTime(1, now + 0.05, MUSIC_FADE.in / 4);
  st.playing = { id, src, fade };
}

function scheduleRelease() {
  clearTimeout(st.releaseTimer);
  st.releaseTimer = setTimeout(() => {
    for (const id of [...st.buffers.keys()]) {
      if (id !== st.wanted) st.buffers.delete(id);
    }
  }, RELEASE_AFTER_MS);
}

function update() {
  if (!st.started) return;
  const ui = useUI.getState();
  const ss = useSession.getState();
  const target = musicTarget({
    enabled: ui.musicEnabled,
    volume: ui.musicVolume,
    unlocked: st.unlocked,
    hidden: typeof document !== "undefined" && document.hidden,
    regionId: ss.currentRegionId,
    challenge: isAnyChallengeActive(),
    dialogue: !!(ss.activeEncounterId || ss.dynamicDialogue),
  });
  if (!target.trackId && !st.playing && !st.bus) return;     // nothing to do yet
  if (!ensureGraph()) return;

  if (Math.abs(target.gain - st.lastGain) > 1e-4) {
    const now = st.ctx.currentTime;
    st.bus.gain.cancelScheduledValues(now);
    st.bus.gain.setValueAtTime(st.bus.gain.value, now);
    st.bus.gain.setTargetAtTime(target.gain, now, MUSIC_FADE.duck / 4);
    st.lastGain = target.gain;
  }

  if (target.trackId === st.wanted) return;
  st.wanted = target.trackId;
  const prevId = st.playing ? st.playing.id : null;
  if (st.playing && st.playing.id !== target.trackId) {
    fadeOutAndStop(st.playing);
    st.playing = null;
  }
  // Memory: a decoded track is ~30 MB. Keep only the new one and the one just
  // left (so hopping back through a gate is instant); the old one goes after 45 s.
  for (const k of [...st.buffers.keys()]) {
    if (k !== target.trackId && k !== prevId) st.buffers.delete(k);
  }
  scheduleRelease();
  if (!target.trackId) return;
  const id = target.trackId;
  load(id).then((buf) => {
    if (!buf || st.wanted !== id || (st.playing && st.playing.id === id)) return;
    startTrack(id, buf);
  });
}

function unlock() {
  if (st.unlocked) return;
  st.unlocked = true;
  ensureGraph();
  update();
}

/** Start the music system once (App mounts it). Safe to call again. */
export function initMusic() {
  if (st.started || typeof window === "undefined") return;
  st.started = true;
  const opts = { capture: true, passive: true };
  ["pointerdown", "keydown", "touchend"].forEach((ev) => window.addEventListener(ev, unlock, opts));
  document.addEventListener("visibilitychange", update);
  useUI.subscribe((s, p) => {
    if (s.musicEnabled !== p.musicEnabled || s.musicVolume !== p.musicVolume) update();
  });
  useSession.subscribe((s, p) => {
    if (s.currentRegionId !== p.currentRegionId || s.activeEncounterId !== p.activeEncounterId || s.dynamicDialogue !== p.dynamicDialogue) update();
  });
  setInterval(update, TICK_MS);
}

/** DEV / harness: what the player is doing. */
export function musicDebug() {
  const p = st.playing;
  return {
    unlocked: st.unlocked,
    ctxState: st.ctx ? st.ctx.state : null,
    sampleRate: st.ctx ? st.ctx.sampleRate : null,
    wanted: st.wanted,
    playing: p ? p.id : null,
    loop: p ? { loopStart: p.src.loopStart, loopEnd: p.src.loopEnd, loop: p.src.loop } : null,
    bufferSeconds: p ? p.src.buffer.duration : null,
    format: p ? st.format[p.id] : null,
    busGain: st.bus ? st.bus.gain.value : null,
    fadeGain: p ? p.fade.gain.value : null,
    targetGain: st.lastGain,
    decoded: [...st.buffers.keys()],
    failed: [...st.failed],
  };
}
