"""Render 'Island Holiday' as a seamless loop.

Every part is written into a CIRCULAR buffer of exactly one loop: anything that
rings past the end of bar 32 (string decay, reverb, echo) is folded back onto
the start of bar 1, and every filter / compressor runs with a wrap-around
pre-roll, so the last sample of the loop leads straight into the first.
"""
import json
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, maximum_filter1d

from instruments import (SR, midi, hz, steel_pan, marimba, uke_string, uke_body, bass, kick,
                         shaker, drum, pad, filt, onepole_lp)
from score import (BPM, BEATS_PER_BAR, BARS, PAN, MARIMBA, UKE_VOICINGS, PAD_VOICINGS, ROOT_PC,
                   bass_midi, parse, chord_spans, section)

SPB = 60.0 / BPM
L = int(round(BARS * BEATS_PER_BAR * SPB * SR))      # 3,686,400 samples at 48 kHz
TAIL = 7 * SR
rng = np.random.default_rng(20261213)
MINOR = {"Dm", "Gm", "Gm7", "Am"}


def beat_s(b):
    return b * SPB


def pan_gains(p):
    a = (p + 1) * np.pi / 4
    return np.cos(a), np.sin(a)


class Track:
    def __init__(self, name):
        self.name = name
        self.buf = np.zeros((L + TAIL, 2), np.float32)

    def add(self, x, t, pan=0.0, gain=1.0):
        i = int(round(t * SR)) % L
        n = min(len(x), L + TAIL - i)
        if x.ndim == 1:
            gl, gr = pan_gains(pan)
            self.buf[i:i + n, 0] += gain * gl * x[:n]
            self.buf[i:i + n, 1] += gain * gr * x[:n]
        else:
            self.buf[i:i + n] += gain * x[:n]

    def loop(self):
        y = self.buf[:L].copy()
        y[:TAIL] += self.buf[L:]
        return y


def jitter(ms):
    return float(np.clip(rng.normal(0, ms / 1000), -2.5 * ms / 1000, 2.5 * ms / 1000))


def vj(v, amt=0.05):
    return float(np.clip(v + rng.normal(0, amt), 0.05, 1.0))


def circ(fn, x, pre=4 * SR):
    y = fn(np.concatenate([x[-pre:], x], axis=0))
    return y[pre:]


def circ_conv(x, ir):
    """Circular convolution of a (L,2) loop with a (R,2) impulse response."""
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


# --------------------------------------------------------------------------------- parts
def render_pan(t_pan, t_echo):
    for beat, note, dur in parse(PAN, "pan"):
        bar = int(beat // BEATS_PER_BAR)
        sec = section(bar)
        strong = abs(beat - round(beat)) < 1e-9
        v = 0.66 + (0.10 if strong else 0.0) + (0.06 if dur >= 1 else 0.0)
        if (beat % BEATS_PER_BAR) == 0:
            v += 0.04
        if sec == "C1":
            v -= 0.08
        v = vj(v, 0.04)
        x = steel_pan(midi(note), v, dur * SPB, rng)
        t = beat_s(beat) + jitter(4)
        t_pan.add(x, t, pan=-0.12)
        if sec == "C1":
            t_echo.add(x, t, pan=-0.12)


def render_marimba(t_mar):
    for beat, note, dur in parse(MARIMBA, "marimba"):
        bar = int(beat // BEATS_PER_BAR)
        sec = section(bar)
        strong = abs(beat - round(beat)) < 1e-9
        if sec == "B":
            v = 0.72 + (0.08 if strong else 0.0)
        elif sec == "C1":
            v = 0.42 + (0.06 if strong else 0.0)
        else:
            v = 0.62 + (0.06 if strong else 0.0)
        x = marimba(midi(note), vj(v, 0.04), dur * SPB, rng)
        t_mar.add(x, beat_s(beat) + jitter(4), pan=0.32)


STRUMS = {
    # 16th position: (direction, velocity, short?)
    "A":  {0: ("D", .70, 0), 4: ("D", .45, 0), 6: ("U", .70, 0), 10: ("U", .66, 0), 12: ("D", .60, 0), 14: ("U", .45, 0)},
    "B":  {0: ("D", .58, 0), 6: ("U", .52, 0), 10: ("U", .48, 0), 12: ("D", .44, 0), 14: ("U", .36, 0)},
    "C1": {2: ("D", .50, 1), 6: ("D", .55, 1), 10: ("D", .50, 1), 14: ("D", .55, 1)},
}
STRUMS["A2"] = STRUMS["A"]
STRUMS["C2"] = STRUMS["A"]


def render_uke(t_uke):
    spans = chord_spans()
    events = []          # (time_s, string_index, midi, vel, up, short)
    for bar in range(BARS):
        sec = section(bar)
        for pos, (d, v, short) in STRUMS[sec].items():
            beat = bar * BEATS_PER_BAR + pos / 4
            sym = next(s for st, ln, s in spans if st <= beat < st + ln)
            notes = UKE_VOICINGS[sym]
            up = d == "U"
            order = [3, 2, 1] if up else [0, 1, 2, 3]       # up-strums catch the top three strings
            gap = 0.0075 if up else 0.0095
            t0 = beat_s(beat) + jitter(3)
            vv = vj(v, 0.05)
            for k, si in enumerate(order):
                sv = vv * (1 - 0.06 * k) * (0.92 if si == 0 else 1.0)
                events.append((t0 + k * gap * (1 + 0.15 * rng.standard_normal()), si, midi(notes[si]), sv, up, short))
    events.sort()
    # each string rings until it is struck again (or a short chop)
    by_string = {}
    for e in events:
        by_string.setdefault(e[1], []).append(e)
    for si, evs in by_string.items():
        for j, (t, _, m, v, up, short) in enumerate(evs):
            nxt = evs[(j + 1) % len(evs)][0]
            if j == len(evs) - 1:
                nxt += L / SR
            dur = 0.17 if short else min(nxt - t, 2.0)
            x = uke_string(m, v, dur, rng, up=up)
            t_uke.add(x, t, pan=-0.30)


def bass_line():
    spans = chord_spans()
    notes = []           # (beat, midi, dur_beats, vel)
    for i, (st, ln, sym) in enumerate(spans):
        bar = int(st // BEATS_PER_BAR)
        sec = section(bar)
        root = bass_midi(ROOT_PC[sym])
        fifth = root + 7 if root + 7 <= 47 else root - 5
        third = root + (3 if sym in MINOR else 4)
        nsym = spans[(i + 1) % len(spans)][2]
        nroot = bass_midi(ROOT_PC[nsym])
        if ln >= 4:
            if sec in ("A", "A2", "C2"):
                last = third
                appr = nroot - 1 if nroot > last else nroot + 1
                if nroot == root:
                    appr = fifth
                notes += [(st, root, .95, .92), (st + 1.5, root, .42, .70), (st + 2, fifth, .9, .78),
                          (st + 3, third, .45, .66), (st + 3.5, appr, .42, .62)]
            elif sec == "B":
                appr = nroot - 1 if nroot > fifth else nroot + 1
                notes += [(st, root, 1.9, .86), (st + 2, fifth, 1.4, .72), (st + 3.5, appr, .45, .6)]
            else:  # C1: half notes
                notes += [(st, root, 1.85, .78), (st + 2, fifth, 1.85, .66)]
        else:
            appr = nroot - 1 if nroot > fifth else nroot + 1
            notes += [(st, root, .9, .9), (st + 1, fifth, .42, .70), (st + 1.5, appr, .42, .62)]
    return notes


def render_bass(t_bass):
    for beat, m, dur, v in bass_line():
        x = bass(m, vj(v, 0.04), dur * SPB, rng)
        t_bass.add(x, beat_s(beat) + jitter(3), pan=0.0)


SHAKER = {
    "A": [.36, .17, .55, .22] * 4,
    "B": [.30, 0, .45, 0] * 4,
    "C1": [.17, 0, .30, 0] * 4,
}
SHAKER["A2"] = SHAKER["A"]
SHAKER["C2"] = SHAKER["A"]

# 16th position: (drum, velocity, kind) — a soft tumbao
TUMBAO = {0: ("hi", .16, "mute"), 2: ("hi", .13, "mute"), 4: ("hi", .50, "slap"), 6: ("hi", .13, "mute"),
          8: ("hi", .16, "mute"), 10: ("hi", .13, "mute"), 12: ("hi", .52, "open"), 14: ("lo", .58, "open")}
FILLS = {  # bar index: [(16th position, drum, vel)]
    7: [(12, "bh", .45), (13, "bm", .40), (14, "bm", .50), (15, "bh", .55)],
    15: [(14, "bm", .45), (15, "bh", .55)],
    23: [(8, "bm", .40), (10, "bh", .45), (12, "bm", .50), (13, "bm", .45), (14, "bh", .60), (15, "bh", .55)],
    31: [(8, "bm", .38), (9, "bh", .40), (10, "bm", .45), (11, "bh", .48), (12, "bm", .55),
         (13, "bh", .58), (14, "bm", .64), (15, "bh", .70)],
}
DRUM_F = {"hi": 233.1, "lo": 174.6, "bm": 466.2, "bh": 349.2}


def render_perc(t_kick, t_shk, t_cga, t_bgo):
    for bar in range(BARS):
        sec = section(bar)
        b0 = bar * BEATS_PER_BAR
        # kick
        if sec in ("A", "A2", "C2"):
            hits = [(0, .80), (2, .62)]
        elif sec == "B":
            hits = [(0, .66), (2, .45)]
        else:
            hits = []
        if bar == BARS - 1:
            hits = [(0, .75)]
        for b, v in hits:
            t_kick.add(kick(vj(v, 0.03), rng), beat_s(b0 + b) + jitter(2))
        # shaker
        for pos, v in enumerate(SHAKER[sec]):
            if v <= 0:
                continue
            ln = 0.095 if v > 0.4 else 0.065
            t_shk.add(shaker(vj(v, 0.04), rng, ln), beat_s(b0 + pos / 4) + jitter(3), pan=0.42)
        # congas
        scale = {"A": 1.0, "A2": 1.0, "C2": 1.0, "B": 0.75, "C1": 0.6}[sec]
        fill = {p for p, _, _ in FILLS.get(bar, [])}
        for pos, (dr, v, kind) in TUMBAO.items():
            if sec == "C1" and pos not in (12, 14):
                continue
            if pos in fill:
                continue
            f = DRUM_F[dr]
            if kind == "mute":
                x = drum(f, vj(v * scale, 0.03), rng, decay=0.045, bend=0.08)
            elif kind == "slap":
                x = drum(f, vj(v * scale, 0.04), rng, decay=0.07, slap=1.0, bend=0.12)
            else:
                x = drum(f, vj(v * scale, 0.04), rng, decay=0.24 if dr == "lo" else 0.20)
            t_cga.add(x, beat_s(b0 + pos / 4) + jitter(4), pan=-0.22 if dr == "hi" else -0.38)
        for pos, dr, v in FILLS.get(bar, []):
            x = drum(DRUM_F[dr], vj(v, 0.03), rng, decay=0.11, bend=0.18, second=1.72)
            t_bgo.add(x, beat_s(b0 + pos / 4) + jitter(3), pan=0.12 if dr == "bh" else 0.22)


def render_pad(t_pad):
    for st, ln, sym in chord_spans():
        bar = int(st // BEATS_PER_BAR)
        if not (16 <= bar <= 27):
            continue
        v = 0.55 if bar <= 23 else 0.30 * (1 - (bar - 24) / 5)
        x = pad([midi(n) for n in PAD_VOICINGS[sym]], v, ln * SPB, rng)
        t_pad.add(x, beat_s(st))


# --------------------------------------------------------------------------------- effects
def make_reverb_ir(seconds=2.2, rt60=1.35):
    n = int(SR * seconds)
    t = np.arange(n) / SR
    ir = np.zeros((n, 2))
    r = np.random.default_rng(7)
    for c in range(2):
        noise = r.standard_normal(n)
        lo = filt(noise, "lp", 900) * np.exp(-6.91 * t / (rt60 * 1.15))
        mid = filt(filt(noise, "hp", 900), "lp", 4500) * np.exp(-6.91 * t / rt60)
        hi = filt(noise, "hp", 4500) * np.exp(-6.91 * t / (rt60 * 0.45))
        tail = lo + 0.8 * mid + 0.35 * hi
        tail *= 1 - np.exp(-t / 0.02)
        pre = int(SR * 0.014)
        ir[pre:, c] = tail[:n - pre]
        for d, g in ((0.007, .5), (0.013, .38), (0.021, .3), (0.029, .24), (0.037, .18)):
            k = int(SR * (d + 0.002 * c))
            ir[k, c] += g * (1 if (k + c) % 2 else -1)
    ir /= np.sqrt(np.sum(ir ** 2, axis=0, keepdims=True))
    return ir


def make_echo_ir():
    n = int(SR * 2.0)
    ir = np.zeros((n, 2))
    for k, g in enumerate((.36, .21, .12, .065), start=1):
        ir[int(round(k * 0.75 * SPB * SR)), (k + 1) % 2] = g      # dotted-eighth echoes, ping-pong
    return ir


def active_rms_db(x):
    mono = x.mean(axis=1)
    w = int(SR * 0.1)
    k = len(mono) // w
    r = np.sqrt(np.mean(mono[:k * w].reshape(k, w) ** 2, axis=1) + 1e-20)
    top = r.max()
    act = r[r > top * 10 ** (-40 / 20)]
    return 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-20)


def compressor(x, thr_db=-20, ratio=1.7, tau=0.12):
    mono = np.mean(x ** 2, axis=1)
    a = np.exp(-1 / (SR * tau))
    env = np.sqrt(signal.lfilter([1 - a], [1, -a], mono) + 1e-20)
    lvl = 20 * np.log10(env)
    over = np.maximum(0, lvl - thr_db)
    gdb = -over * (1 - 1 / ratio)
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
    g = np.minimum(g, rel)
    return x * g[:, None]


def main(out_prefix):
    tracks = {n: Track(n) for n in ["pan", "echo", "marimba", "uke", "bass", "kick", "shaker", "congas", "bongos", "pad"]}
    render_pan(tracks["pan"], tracks["echo"])
    render_marimba(tracks["marimba"])
    render_uke(tracks["uke"])
    render_bass(tracks["bass"])
    render_perc(tracks["kick"], tracks["shaker"], tracks["congas"], tracks["bongos"])
    render_pad(tracks["pad"])
    stems = {n: t.loop().astype(np.float64) for n, t in tracks.items()}

    # per-part tone shaping (all circular)
    stems["uke"] = circ(lambda s: np.stack([uke_body(s[:, 0]), uke_body(s[:, 1])], 1), stems["uke"])
    stems["bass"] = circ(lambda s: np.stack([filt(filt(s[:, c], "lp", 2600, 0.7), "hp", 38, 0.7) for c in range(2)], 1), stems["bass"])
    stems["pan"] = circ(lambda s: np.stack([filt(filt(s[:, c], "hp", 180, 0.7), "peak", 3200, 1.2, -1.5) for c in range(2)], 1), stems["pan"])
    stems["marimba"] = circ(lambda s: np.stack([filt(s[:, c], "hp", 120, 0.7) for c in range(2)], 1), stems["marimba"])
    echo = circ_conv(stems["echo"], make_echo_ir())
    echo = circ(lambda s: np.stack([filt(filt(s[:, c], "lp", 3200, 0.7), "hp", 350, 0.7) for c in range(2)], 1), echo)
    del stems["echo"]

    # balance: each part to a target active-RMS (dBFS), then the mix
    targets = {"pan": -17.0, "marimba": -19.5, "uke": -22.5, "bass": -20.0, "kick": -26.5,
               "shaker": -33.0, "congas": -27.0, "bongos": -26.0, "pad": -27.5}
    gains = {}
    for n, s in stems.items():
        g = 10 ** ((targets[n] - active_rms_db(s)) / 20)
        stems[n] = s * g
        gains[n] = g
    echo *= gains["pan"] * 0.85

    sends = {"pan": .24, "marimba": .20, "uke": .14, "pad": .30, "congas": .10, "bongos": .12, "shaker": .07, "bass": 0, "kick": 0}
    dry = sum(stems.values()) + echo
    wet_in = sum(stems[n] * sends[n] for n in stems) + echo * 0.3
    wet = circ_conv(wet_in, make_reverb_ir()) * 0.55
    mix = dry + wet

    # master: clean lows, soften the top, glue, limit (all circular)
    def master_eq(s):
        return np.stack([filt(filt(filt(s[:, c], "hp", 32, 0.7), "peak", 320, 0.9, -1.0), "peak", 5000, 0.8, 1.2) for c in range(2)], 1)
    mix = circ(master_eq, mix)
    mix /= np.max(np.abs(mix))
    mix *= 10 ** (-6 / 20)
    mix = circ(lambda s: compressor(s, thr_db=-21, ratio=1.7), mix)
    gain_db = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
    mix *= 10 ** (gain_db / 20)
    mix = circ(lambda s: limiter(s, -1.2), mix, pre=SR)
    mix = np.clip(mix, -0.98, 0.98)

    import os
    os.makedirs(os.path.dirname(out_prefix) or ".", exist_ok=True)
    stem_dir = os.path.join(os.path.dirname(out_prefix) or ".", "stems")
    os.makedirs(stem_dir, exist_ok=True)
    wavfile.write(out_prefix + "-loop.wav", SR, mix.astype(np.float32))
    for n, s in stems.items():
        wavfile.write(os.path.join(stem_dir, f"{n}.wav"), SR, (s / max(1e-9, np.max(np.abs(s))) * 0.7).astype(np.float32))
    info = {"samples": L, "seconds": L / SR, "peak": float(np.max(np.abs(mix))), "gains": {k: float(v) for k, v in gains.items()}}
    json.dump(info, open(out_prefix + "-info.json", "w"), indent=1)
    print(json.dumps(info))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "out/island-holiday")
