"""Generic song engine for the world themes.

A song module defines TITLE, SLUG, BPM, BPB (beats per bar), BARS, CHORDS (one
entry per bar), optional SWING (0.5 straight, ~0.62 swung 8ths), SCALE (pitch
classes, for the harmony audit), MIX ({stem: {db, rev, echo, eq}}), REVERB,
ECHO, MASTER_EQ, LUFS and compose(r). compose() writes notes with r.add().

Everything renders into a CIRCULAR buffer of exactly one loop: tails past the
last bar fold back onto bar 1; every filter / compressor / limiter runs with a
wrap-around pre-roll; reverb and echo are circular convolutions. So the loop
is seamless by construction.
"""
import json
import os
import subprocess
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d

from instruments import SR, filt, midi
from theory import spans, audit

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
PAD = SR // 2            # 0.5 s wrap-around padding each side of the encoded loop


def pan_gains(p):
    a = (p + 1) * np.pi / 4
    return np.cos(a), np.sin(a)


class R:
    """The renderer a song composes into."""

    def __init__(self, song, seed):
        self.song = song
        self.bpm, self.bpb, self.bars = song.BPM, song.BPB, song.BARS
        self.spb = 60.0 / self.bpm
        exact = self.bars * self.bpb * self.spb * SR
        self.L = int(round(exact))
        assert abs(self.L - exact) < 1e-6, "loop is not a whole number of samples"
        for sr in (44100, 48000):
            v = self.bars * self.bpb * self.spb * sr
            assert abs(v - round(v)) < 1e-6, f"loop not whole samples at {sr}"
        self.TAIL = 9 * SR
        self.rng = np.random.default_rng(seed)
        self.bufs = {}
        self.melodic = {}
        self.swing = getattr(song, "SWING", 0.5)
        self.sp = spans(song.CHORDS, self.bpb)

    # time ----------------------------------------------------------------
    def t(self, beat):
        b = np.floor(beat + 1e-9)
        frac = beat - b
        if self.swing != 0.5 and abs(frac - 0.5) < 1e-6:
            frac = self.swing
        return (b + frac) * self.spb

    def jitter(self, ms):
        return float(np.clip(self.rng.normal(0, ms / 1000), -2.5 * ms / 1000, 2.5 * ms / 1000))

    def vj(self, v, amt=0.04):
        return float(np.clip(v + self.rng.normal(0, amt), 0.05, 1.0))

    def dur_s(self, beats):
        return beats * self.spb

    # writing ----------------------------------------------------------------
    def add(self, stem, x, beat, pan=0.0, gain=1.0, jit=0.0):
        buf = self.bufs.get(stem)
        if buf is None:
            buf = self.bufs[stem] = np.zeros((self.L + self.TAIL, 2), np.float32)
        t = self.t(beat) + (self.jitter(jit) if jit else 0.0)
        i = int(round(t * SR)) % self.L
        n = min(len(x), self.L + self.TAIL - i)
        if x.ndim == 1:
            gl, gr = pan_gains(pan)
            buf[i:i + n, 0] += gain * gl * x[:n]
            buf[i:i + n, 1] += gain * gr * x[:n]
        else:
            buf[i:i + n] += gain * x[:n]

    def log(self, stem, beat, m, dur):
        self.melodic.setdefault(stem, []).append((beat, m, dur))

    def loop(self, stem):
        b = self.bufs[stem]
        y = b[:self.L].astype(np.float64).copy()
        rest = b[self.L:].astype(np.float64)
        while len(rest):
            k = min(len(rest), self.L)
            y[:k] += rest[:k]
            rest = rest[k:]
        return y


# ------------------------------------------------------------------------------ dsp helpers
def circ(fn, x, pre=4 * SR):
    pre = min(pre, len(x))
    return fn(np.concatenate([x[-pre:], x], axis=0))[pre:]


def circ_conv(x, ir):
    L = len(x)
    out = np.zeros_like(x)
    for c in range(2):
        y = signal.fftconvolve(x[:, c], ir[:, c])
        z = y[:L].copy()
        rest = y[L:]
        while len(rest):
            k = min(len(rest), L)
            z[:k] += rest[:k]
            rest = rest[k:]
        out[:, c] = z
    return out


def eq_chain(spec):
    def run(s):
        out = np.empty_like(s)
        for c in range(2):
            y = s[:, c]
            for st in spec:
                kind, f0 = st[0], st[1]
                q = st[2] if len(st) > 2 else 0.707
                g = st[3] if len(st) > 3 else 0.0
                y = filt(y, kind, f0, q, g)
            out[:, c] = y
        return out
    return run


def reverb_ir(seconds=2.2, rt60=1.35, pre=0.014, seed=7, dark=1.0):
    n = int(SR * seconds)
    t = np.arange(n) / SR
    ir = np.zeros((n, 2))
    r = np.random.default_rng(seed)
    for c in range(2):
        noise = r.standard_normal(n)
        lo = filt(noise, "lp", 900) * np.exp(-6.91 * t / (rt60 * 1.15))
        mid = filt(filt(noise, "hp", 900), "lp", 4500 / dark) * np.exp(-6.91 * t / rt60)
        hi = filt(noise, "hp", 4500 / dark) * np.exp(-6.91 * t / (rt60 * 0.45))
        tail = lo + 0.8 * mid + 0.35 * hi
        tail *= 1 - np.exp(-t / 0.02)
        p = int(SR * pre)
        ir[p:, c] = tail[:n - p]
        for d, g in ((0.007, .5), (0.013, .38), (0.021, .3), (0.029, .24), (0.037, .18)):
            k = int(SR * (d + 0.002 * c))
            ir[k, c] += g * (1 if (k + c) % 2 else -1)
    ir /= np.sqrt(np.sum(ir ** 2, axis=0, keepdims=True))
    return ir


def echo_ir(spb, beats=0.75, taps=(.36, .21, .12, .065), pingpong=True):
    n = int(SR * (beats * spb * (len(taps) + 1) + 0.1))
    ir = np.zeros((n, 2))
    for k, g in enumerate(taps, start=1):
        i = int(round(k * beats * spb * SR))
        if pingpong:
            ir[i, (k + 1) % 2] = g
        else:
            ir[i, :] = g
    return ir


def active_rms_db(x):
    mono = x.mean(axis=1)
    w = int(SR * 0.1)
    k = len(mono) // w
    r = np.sqrt(np.mean(mono[:k * w].reshape(k, w) ** 2, axis=1) + 1e-20)
    act = r[r > r.max() * 10 ** (-40 / 20)]
    return 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-20)


def compressor(x, thr_db=-21, ratio=1.7, tau=0.12):
    mono = np.mean(x ** 2, axis=1)
    a = np.exp(-1 / (SR * tau))
    env = np.sqrt(signal.lfilter([1 - a], [1, -a], mono) + 1e-20)
    lvl = 20 * np.log10(env)
    gdb = -np.maximum(0, lvl - thr_db) * (1 - 1 / ratio)
    b = np.exp(-1 / (SR * 0.05))
    gdb = signal.lfilter([1 - b], [1, -b], gdb)
    return x * (10 ** (gdb / 20))[:, None]


def limiter(x, ceiling_db=-1.2, look_ms=3.0):
    c = 10 ** (ceiling_db / 20)
    peak = np.max(np.abs(x), axis=1)
    g = np.minimum(1.0, c / (peak + 1e-12))
    w = int(SR * look_ms / 1000)
    g = minimum_filter1d(g, size=4 * w + 1)
    win = np.hanning(2 * w + 1)
    win /= win.sum()
    g = np.convolve(g, win, mode="same")
    b = np.exp(-1 / (SR * 0.08))
    rel, _ = signal.lfilter([1 - b], [1, -b], g, zi=[b * g[0]])
    return x * np.minimum(g, rel)[:, None]


def lufs(x):
    """Integrated loudness (ITU-R BS.1770-4) of a stereo 48 kHz loop."""
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    xx = np.concatenate([x, x[:SR]], axis=0)
    y = signal.lfilter(b2, a2, signal.lfilter(b1, a1, xx, axis=0), axis=0)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    p = y ** 2
    cs = np.concatenate([np.zeros((1, 2)), np.cumsum(p, axis=0)])
    starts = np.arange(0, len(y) - blk, hop)
    z = (cs[starts + blk] - cs[starts]) / blk
    zs = z.sum(axis=1)
    lk = -0.691 + 10 * np.log10(zs + 1e-20)
    g1 = zs[lk > -70]
    rel = -0.691 + 10 * np.log10(g1.mean()) - 10
    g2 = zs[(lk > -70) & (lk > rel)]
    return -0.691 + 10 * np.log10(g2.mean())


def seam_report(x):
    d = np.abs(np.diff(np.concatenate([x, x[:1]]), axis=0)).max(axis=1)
    return float(d[-1]), float(np.percentile(d, 99.9))


# ------------------------------------------------------------------------------ build
def build(song, seed=1, write_stems=False):
    r = R(song, seed)
    song.compose(r)
    stems = {n: r.loop(n) for n in r.bufs}
    unknown = set(stems) - set(song.MIX)
    assert not unknown, f"stems without a MIX entry: {unknown}"

    for n, cfg in song.MIX.items():
        if n in stems and cfg.get("eq"):
            stems[n] = circ(eq_chain(cfg["eq"]), stems[n])
    gains = {}
    for n, s in stems.items():
        g = 10 ** ((song.MIX[n]["db"] - active_rms_db(s)) / 20)
        stems[n] = s * g
        gains[n] = round(float(g), 4)

    echo_cfg = getattr(song, "ECHO", None)
    mix = sum(stems.values())
    if echo_cfg:
        send = sum(stems[n] * song.MIX[n].get("echo", 0) for n in stems)
        if np.any(send):
            e = circ_conv(send, echo_ir(r.spb, echo_cfg.get("beats", 0.75), echo_cfg.get("taps", (.36, .21, .12, .065)), echo_cfg.get("pingpong", True)))
            e = circ(eq_chain([("lp", echo_cfg.get("lp", 3200)), ("hp", echo_cfg.get("hp", 350))]), e)
            mix = mix + e
            stems["__echo"] = e
    rv = getattr(song, "REVERB", {})
    wet_in = sum(stems[n] * song.MIX.get(n, {}).get("rev", 0) for n in stems if not n.startswith("__"))
    if "__echo" in stems:
        wet_in = wet_in + stems["__echo"] * 0.3
    wet = circ_conv(wet_in, reverb_ir(rv.get("seconds", 2.2), rv.get("rt60", 1.35), rv.get("pre", 0.014), dark=rv.get("dark", 1.0)))
    mix = mix + wet * rv.get("level", 0.55)

    meq = getattr(song, "MASTER_EQ", [("hp", 32), ("peak", 320, 0.9, -1.0), ("peak", 5000, 0.8, 1.2)])
    mix = circ(eq_chain(meq), mix)
    mix /= np.max(np.abs(mix))
    mix *= 10 ** (-6 / 20)
    mix = circ(lambda s: compressor(s, thr_db=getattr(song, "COMP_THR", -21), ratio=getattr(song, "COMP_RATIO", 1.7)), mix)

    target = getattr(song, "LUFS", -16.0)
    out = None
    g_db = target - lufs(mix)
    for _ in range(3):
        out = circ(lambda s: limiter(s, -1.2), mix * 10 ** (g_db / 20), pre=SR)
        out = np.clip(out, -0.98, 0.98)
        err = target - lufs(out)
        if abs(err) < 0.15:
            break
        g_db += err
    measured = lufs(out)
    seam, p999 = seam_report(out)

    issues = []
    scale = getattr(song, "SCALE", None)
    for stem, evs in r.melodic.items():
        issues += audit(evs, r.sp, scale, stem)

    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f"{song.SLUG}-loop.wav")
    wavfile.write(path, SR, out.astype(np.float32))
    if write_stems:
        sd = os.path.join(OUT, "stems", song.SLUG)
        os.makedirs(sd, exist_ok=True)
        for n, s in stems.items():
            wavfile.write(os.path.join(sd, f"{n.strip('_')}.wav"), SR, (s / (np.max(np.abs(s)) + 1e-9) * 0.7).astype(np.float32))
    info = {"slug": song.SLUG, "title": song.TITLE, "seconds": r.L / SR, "samples": r.L, "lufs": round(measured, 2),
            "peak_db": round(20 * np.log10(np.max(np.abs(out))), 2), "seam_step": round(seam, 4), "step_p999": round(p999, 4),
            "seamless": seam <= p999, "stem_gains": gains, "audit": issues}
    json.dump(info, open(os.path.join(OUT, f"{song.SLUG}-info.json"), "w"), indent=1)
    return out, info


def encode(slug, title, loop):
    """Game files (padded Opus/WebM + MP3) and a listening preview (loop ×2 + fade)."""
    padded = np.concatenate([loop[-PAD:], loop, loop[:PAD]]).astype(np.float32)
    tmp = os.path.join(OUT, f"{slug}-padded.wav")
    wavfile.write(tmp, SR, padded)
    meta = ["-metadata", f"title={title}", "-metadata", "artist=Mills Maths Adventure"]
    run = lambda *a: subprocess.run(a, check=True, capture_output=True)
    run("ffmpeg", "-y", "-i", tmp, "-c:a", "libopus", "-b:a", "64k", "-vbr", "on", "-application", "audio",
        "-frame_duration", "20", *meta, os.path.join(OUT, f"{slug}.webm"))
    run("ffmpeg", "-y", "-i", tmp, "-c:a", "libmp3lame", "-q:a", "6", "-ar", "48000", *meta, os.path.join(OUT, f"{slug}.mp3"))
    fade = 6 * SR
    prev = np.concatenate([loop, loop, loop[:fade] * (np.linspace(1, 0, fade) ** 2)[:, None]]).astype(np.float32)
    pw = os.path.join(OUT, f"{slug}-preview.wav")
    wavfile.write(pw, SR, prev)
    run("ffmpeg", "-y", "-i", pw, "-c:a", "libmp3lame", "-b:a", "160k", *meta, os.path.join(OUT, f"{title} preview.mp3"))
    os.remove(pw)
    os.remove(tmp)
    return {"loopStart": PAD / SR, "loopEnd": round((PAD + len(loop)) / SR, 6),
            "webm_bytes": os.path.getsize(os.path.join(OUT, f"{slug}.webm")),
            "mp3_bytes": os.path.getsize(os.path.join(OUT, f"{slug}.mp3"))}


if __name__ == "__main__":
    import importlib
    mod = importlib.import_module(sys.argv[1])
    loop, info = build(mod, write_stems="--stems" in sys.argv)
    print(json.dumps({k: v for k, v in info.items() if k != "stem_gains"}, indent=1))
    if "--encode" in sys.argv:
        print(json.dumps(encode(mod.SLUG, mod.TITLE, loop)))
