"""More instruments for the world themes (all original synthesis, no samples).

Pitched percussion uses the real instrument's vibration modes (glockenspiel bars
1 : 2.756 : 5.404 : 8.933, timpani 1 : 1.50 : 1.98 : 2.44 …); strings are
Karplus-Strong with per-instrument pluck brightness / position / decay; winds
are a vibrato sine stack plus breath noise and an attack 'chiff'; brass is a
saw whose brightness follows a filter envelope; the electric piano is FM.
Every function returns a mono float32 note unless it says STEREO.
"""
import numpy as np
from instruments import SR, hz, filt, onepole_lp, ks, _fade_tail, _fade_tail_st, drum

TAU = 2 * np.pi


def _t(n):
    return np.arange(n, dtype=np.float64) / SR


def _att(x, ms):
    k = max(1, int(SR * ms / 1000))
    k = min(k, len(x))
    x[:k] *= np.linspace(0, 1, k)
    return x


def _norm(x):
    return x / (np.max(np.abs(x)) + 1e-12)


def _modal(f, modes, n, rng, shorten=1.0):
    t = _t(n)
    x = np.zeros(n)
    for ratio, amp, dec in modes:
        fr = f * ratio
        if fr >= SR * 0.45:
            continue
        x += amp * np.exp(-t / (dec * shorten)) * np.sin(TAU * fr * t + rng.uniform(0, TAU))
    return x


def _click(n_ms, f, q, rng, decay_ms):
    k = int(SR * n_ms / 1000)
    c = filt(rng.standard_normal(k), "bp", f, q) * np.exp(-np.arange(k) / (SR * decay_ms / 1000))
    return _norm(c)


# ----------------------------------------------------------------------------- bells & bars
def glock(m, vel, dur, rng):
    """Glockenspiel: steel bar, free-free modes, a bright strike."""
    f = hz(m)
    n = int(SR * min(2.4, 1.3 + dur))
    sh = (1046.5 / f) ** 0.4
    x = _modal(f, [(1.0, 1.0, 1.5), (2.756, 0.30, 0.45), (5.404, 0.10, 0.18), (8.933, 0.035, 0.09)], n, rng, sh)
    c = _click(4, min(9000, f * 3), 1.0, rng, 0.8)
    x[:len(c)] += 0.07 * vel * c
    return _fade_tail(_att(x * vel ** 1.1, 0.8).astype(np.float32), 40)


def celesta(m, vel, dur, rng):
    """Celesta / music box: nearly pure, a felt-hammer thump, quick upper decay."""
    f = hz(m)
    n = int(SR * min(2.0, 1.0 + dur))
    sh = (784.0 / f) ** 0.45
    x = _modal(f, [(1.0, 1.0, 1.1), (2.0, 0.12, 0.35), (3.0, 0.06, 0.18), (4.16, 0.035, 0.1)], n, rng, sh)
    k = int(SR * 0.004)
    x[:k] += 0.05 * vel * _norm(onepole_lp(rng.standard_normal(k), 1500))
    return _fade_tail(_att(x * vel ** 1.1, 1.5).astype(np.float32), 40)


def vibes(m, vel, dur, rng, motor=5.2):
    """Vibraphone: aluminium bars tuned 1:4:10, long ring, motor tremolo, damper."""
    f = hz(m)
    n = int(SR * (dur + 0.9))
    t = _t(n)
    sh = (440.0 / f) ** 0.35
    x = _modal(f, [(1.0, 1.0, 2.6), (4.0, 0.22, 0.55), (10.0, 0.05, 0.12)], n, rng, sh)
    trem = 1 - 0.32 * (0.5 + 0.5 * np.sin(TAU * motor * t + rng.uniform(0, TAU)))
    x *= trem
    off = int(SR * dur)
    if off < n:
        x[off:] *= np.exp(-(t[off:] - t[off]) / 0.18)
    c = _click(3, 2500, 1.0, rng, 0.6)
    x[:len(c)] += 0.05 * vel * c
    return _fade_tail(_att(x * vel ** 1.1, 1.2).astype(np.float32), 30)


def kalimba(m, vel, dur, rng):
    """Kalimba: steel tine (overtone near 6x), a soft thumb click, box warmth."""
    f = hz(m)
    n = int(SR * min(2.2, 1.2 + dur))
    sh = (523.0 / f) ** 0.35
    x = _modal(f, [(1.0, 1.0, 1.15), (2.0, 0.05, 0.3), (5.92, 0.16, 0.10), (11.5, 0.04, 0.04)], n, rng, sh)
    t = _t(n)
    x += 0.12 * np.exp(-t / 0.25) * np.sin(TAU * f * t + 0.5) * (1 - np.exp(-t / 0.01))
    c = _click(3, 3200, 1.3, rng, 0.5)
    x[:len(c)] += 0.08 * vel * c
    return _fade_tail(_att(x * vel ** 1.1, 1.0).astype(np.float32), 40)


def log_drum(m, vel, rng):
    """Slit / log drum: woody, two tones, short."""
    f = hz(m)
    n = int(SR * 0.6)
    x = _modal(f, [(1.0, 1.0, 0.22), (2.9, 0.18, 0.05), (4.6, 0.06, 0.025)], n, rng)
    c = _click(5, 1400, 0.8, rng, 1.2)
    x[:len(c)] += 0.2 * vel * c
    return _fade_tail(_att(x * vel, 1.0).astype(np.float32), 30)


def chime(m, vel, rng, length=2.5):
    """Tubular chime / temple bell: inharmonic partials, long shimmer."""
    f = hz(m)
    n = int(SR * length)
    x = _modal(f, [(1.0, 1.0, length * 0.5), (2.76, 0.5, length * 0.35), (5.40, 0.25, length * 0.2),
                   (8.93, 0.12, length * 0.12), (13.3, 0.05, length * 0.06)], n, rng)
    c = _click(3, 4000, 1.0, rng, 0.6)
    x[:len(c)] += 0.06 * vel * c
    return _fade_tail(_att(x * vel, 1.5).astype(np.float32), 80)


def sleigh_bells(vel, rng, length=0.28):
    """A shake of sleigh bells: a dozen tiny bells, scattered, plus jingle noise."""
    n = int(SR * (length + 0.25))
    t = _t(n)
    x = np.zeros(n)
    for _ in range(12):
        f = rng.uniform(2600, 6800)
        st = int(rng.uniform(0, 0.03 + length * 0.25) * SR)
        dec = rng.uniform(0.06, 0.16)
        seg = t[:n - st]
        b = (np.sin(TAU * f * seg) + 0.4 * np.sin(TAU * f * 2.37 * seg)) * np.exp(-seg / dec)
        x[st:] += rng.uniform(0.5, 1.0) * b
    nz = filt(rng.standard_normal(n), "hp", 5000, 0.7) * np.exp(-t / 0.05)
    x = _norm(x) + 0.35 * _norm(nz)
    return _fade_tail(_att(_norm(x) * vel, 1.0).astype(np.float32), 30)


def triangle(vel, rng, length=1.6):
    n = int(SR * length)
    t = _t(n)
    x = np.zeros(n)
    for f, a, d in ((1185, 1.0, 1.0), (3170, 0.7, 0.85), (4710, 0.55, 0.7), (5980, 0.4, 0.55),
                    (7240, 0.3, 0.45), (8560, 0.2, 0.35)):
        x += a * np.exp(-t / (d * length / 1.6)) * np.sin(TAU * f * t + rng.uniform(0, TAU))
    c = _click(2, 6000, 1.0, rng, 0.4)
    x[:len(c)] += 0.2 * c
    return _fade_tail(_att(_norm(x) * vel, 0.5).astype(np.float32), 60)


def zills(vel, rng, length=1.3):
    """Finger cymbals: a bright ting with a slow beating shimmer."""
    n = int(SR * length)
    t = _t(n)
    x = np.zeros(n)
    for f, a, d in ((2380, 1.0, 0.9), (2392, 0.8, 0.9), (5150, 0.5, 0.5), (7900, 0.3, 0.3), (9900, 0.15, 0.2)):
        x += a * np.exp(-t / (d * length / 1.3)) * np.sin(TAU * f * t + rng.uniform(0, TAU))
    return _fade_tail(_att(_norm(x) * vel, 0.6).astype(np.float32), 60)


# ----------------------------------------------------------------------------- plucked strings
PLUCK = {
    #           cutoff0 cutoffV  beta  t60   double-course cents
    "nylon":   (1500, 1500, 0.14, 2.6, 0),
    "steel":   (3200, 3800, 0.12, 3.0, 0),
    "banjo":   (5200, 4200, 0.07, 0.85, 0),
    "harp":    (2200, 2600, 0.45, 4.5, 0),
    "pizz":    (1000, 1300, 0.22, 0.42, 0),
    "oud":     (1500, 1700, 0.17, 1.3, 0),
    "qanun":   (4200, 3000, 0.10, 1.5, 3.5),
    "mandolin": (4200, 3200, 0.10, 1.0, 4.0),
    "eguitar": (2600, 2600, 0.11, 3.4, 0),
}


def pluck(m, vel, dur, rng, kind="nylon", ring=False, damp_t60=0.09):
    """Karplus-Strong string. ring=True lets the note ring past dur (harp, oud);
    otherwise a fingertip damps it at dur."""
    c0, cv, beta, t60, course = PLUCK[kind]
    f = hz(m)
    t60 *= float(np.clip((220.0 / f) ** 0.35, 0.45, 1.6))
    tail = t60 * 0.9 if ring else 0.3
    n = int(SR * (dur + tail))
    N = max(2, int(SR / f))
    out = np.zeros(n, dtype=np.float32)
    for c in ((-course / 2, course / 2) if course else (0,)):
        ex = rng.uniform(-1, 1, N)
        cut = c0 + cv * vel
        ex = onepole_lp(onepole_lp(ex, cut), cut * 1.5)
        d = max(1, int(beta * N))
        ex = ex - np.concatenate([np.zeros(d), ex[:-d]])
        ex -= ex.mean()
        ex *= vel / (np.max(np.abs(ex)) + 1e-9)
        fr = f * 2 ** (c / 1200)
        if ring:
            y = ks(fr, n, ex, t60=t60)
        else:
            y = ks(fr, n, ex, t60=t60, damp_at=int(SR * dur), damp_t60=damp_t60)
        out += y / (2 if course else 1)
    if kind == "eguitar":                     # pickup near the bridge
        k = max(1, int(0.08 * N))
        out = out - 0.6 * np.concatenate([np.zeros(k, np.float32), out[:-k]])
    return _fade_tail(out, 25)


# ----------------------------------------------------------------------------- winds
WIND = {
    #          h2    h3    h4    breath chiff  vib¢  att   scoop¢
    "whistle": (0.04, 0.01, 0.0, 0.030, 0.06, 14, 0.025, 0),
    "pan":     (0.10, 0.05, 0.02, 0.11, 0.30, 9, 0.045, 0),
    "flute":   (0.22, 0.07, 0.03, 0.06, 0.18, 15, 0.05, 0),
    "ney":     (0.18, 0.09, 0.03, 0.20, 0.10, 17, 0.08, 45),
    "ocarina": (0.03, 0.10, 0.01, 0.05, 0.12, 11, 0.04, 0),
}


def wind(m, vel, dur, rng, kind="flute", vib_delay=0.22, glide_from=None):
    h2, h3, h4, br, ch, vibc, att, scoop = WIND[kind]
    f = hz(m)
    n = int(SR * (dur + 0.18))
    t = _t(n)
    vib_env = np.clip((t - vib_delay) / 0.3, 0, 1)
    vib = vibc / 1200 * vib_env * np.sin(TAU * rng.uniform(4.8, 5.6) * t + rng.uniform(0, TAU))
    bend = np.zeros(n)
    if scoop:
        bend -= scoop / 1200 * np.exp(-t / 0.05)
    if glide_from is not None:
        g = (glide_from - m) / 12
        bend += g * np.exp(-t / 0.035)
    inst = f * 2 ** (vib + bend)
    ph = TAU * np.cumsum(inst) / SR
    x = np.sin(ph) + h2 * np.sin(2 * ph) + h3 * np.sin(3 * ph) + h4 * np.sin(4 * ph)
    env = np.minimum(1, t / att) ** 1.3
    env *= 1 + 0.08 * np.exp(-((t - att) / 0.05) ** 2)            # a little 'bloom'
    off = int(SR * dur)
    env[off:] *= np.exp(-(t[off:] - t[off]) / 0.06)
    noise = filt(filt(rng.standard_normal(n), "bp", min(f * 2.2, 9000), 0.7), "hp", 600, 0.7)
    x = x + br * 1.8 * _norm(noise) * (0.4 + 0.6 * env)
    k = int(SR * 0.035)
    if ch:
        chf = filt(rng.standard_normal(k), "bp", min(f * 3, 9000), 1.5) * np.exp(-np.arange(k) / (SR * 0.008))
        x[:k] += ch * _norm(chf)
    x *= env * (0.55 + 0.45 * vel) * vel
    return _fade_tail(x.astype(np.float32), 20)


# ----------------------------------------------------------------------------- brass
BRASS = {
    #         attack bright0 brightPeak brightSus kmax  scoop¢
    "stab":  (0.012, 1.5, 9.0, 4.5, 30, 25),
    "horn":  (0.050, 1.2, 4.0, 3.0, 18, 15),
    "tuba":  (0.030, 1.0, 3.5, 2.2, 16, 20),
}


def brass(m, vel, dur, rng, kind="stab"):
    att, b0, bp, bs, kmax, scoop = BRASS[kind]
    f = hz(m)
    n = int(SR * (dur + 0.2))
    t = _t(n)
    peak = bp * (0.55 + 0.45 * vel)
    bright = b0 + (peak - b0) * (1 - np.exp(-t / att)) * np.exp(-t / 0.35) + (bs * (0.6 + 0.4 * vel) - b0) * (1 - np.exp(-t / 0.2))
    bright = np.maximum(bright, 0.8)
    cents = -scoop * np.exp(-t / 0.035) + 3 * np.sin(TAU * 5.0 * t) * np.clip((t - 0.25) / 0.3, 0, 1)
    ph = TAU * np.cumsum(f * 2 ** (cents / 1200)) / SR
    x = np.zeros(n)
    K = int(min(kmax, (SR * 0.42) / f))
    for k in range(1, K + 1):
        x += (1 / k) * np.exp(-(k - 1) / bright) * np.sin(k * ph)
    env = np.minimum(1, t / att) * (0.85 + 0.15 * np.exp(-t / 0.15))
    off = int(SR * dur)
    env[off:] *= np.exp(-(t[off:] - t[off]) / 0.07)
    x = _norm(x) * env * vel
    return _fade_tail(x.astype(np.float32), 20)


# ----------------------------------------------------------------------------- keys
def rhodes(m, vel, dur, rng):
    """Tine electric piano (2-operator FM + a tine ping), damper at note-off."""
    f = hz(m)
    n = int(SR * (dur + 0.35))
    t = _t(n)
    idx = (0.6 + 2.2 * vel) * np.exp(-t / 0.22) + 0.25
    mod = np.sin(TAU * f * t)
    x = np.sin(TAU * f * t + idx * mod)
    x += 0.22 * vel * np.exp(-t / 0.045) * np.sin(TAU * f * 7.02 * t)
    x += 0.10 * np.exp(-t / 1.2) * np.sin(TAU * 2 * f * t)
    env = np.exp(-t / (2.6 * (300 / f) ** 0.3))
    off = int(SR * dur)
    env[off:] *= np.exp(-(t[off:] - t[off]) / 0.08)
    x = x * env * vel ** 1.2
    return _fade_tail(_att(x, 2).astype(np.float32), 25)


# ----------------------------------------------------------------------------- pads (STEREO)
def _saw_stack(ms, n, rng, detune=(-8, 0, 7), kmax=40, fmax=8000):
    t = _t(n)
    L = np.zeros(n)
    R = np.zeros(n)
    for m in ms:
        f = hz(m)
        for cents, side in zip(detune, np.linspace(0, 1, len(detune))):
            fr = f * 2 ** (cents / 1200)
            ph = rng.uniform(0, TAU)
            s = np.zeros(n)
            for k in range(1, int(min(kmax, fmax / fr)) + 1):
                s += np.sin(TAU * k * fr * t + k * ph) / k
            L += s * np.sqrt(1 - side)
            R += s * np.sqrt(side)
    return np.stack([L, R], 1)


def choir(ms, vel, dur, rng, vowel="ah"):
    """'Aah' choir pad: detuned saws through three vowel formants. STEREO."""
    F = {"ah": ((700, 1.0, 5), (1150, 0.6, 7), (2800, 0.25, 9)),
         "oo": ((350, 1.0, 5), (800, 0.35, 7), (2500, 0.1, 9)),
         "oh": ((480, 1.0, 5), (850, 0.5, 7), (2700, 0.15, 9))}[vowel]
    n = int(SR * (dur + 1.4))
    src = _saw_stack(ms, n, rng, detune=(-11, -3, 4, 12), kmax=30, fmax=6000)
    out = np.zeros_like(src)
    for fc, g, q in F:
        for c in range(2):
            out[:, c] += g * filt(src[:, c], "bp", fc, q / 3)
    t = _t(n)
    env = np.minimum(1, t / 0.6) ** 1.6
    off = int(SR * dur)
    env[off:] *= np.exp(-(t[off:] - t[off]) / 0.5)
    vib = 1 + 0.04 * np.sin(TAU * 4.6 * t)
    out = out * (env * vib)[:, None]
    out /= np.max(np.abs(out)) + 1e-9
    return _fade_tail_st((out * vel).astype(np.float32), 60)


def strings_pad(ms, vel, dur, rng, bright=1800):
    n = int(SR * (dur + 1.2))
    out = _saw_stack(ms, n, rng, detune=(-9, -2, 6), kmax=35, fmax=7000)
    for c in range(2):
        out[:, c] = onepole_lp(onepole_lp(out[:, c], bright), bright * 1.8)
    t = _t(n)
    env = np.minimum(1, t / 0.5) ** 1.5
    off = int(SR * dur)
    env[off:] *= np.exp(-(t[off:] - t[off]) / 0.45)
    out = out * env[:, None]
    out /= np.max(np.abs(out)) + 1e-9
    return _fade_tail_st((out * vel).astype(np.float32), 60)


def drone(ms, vel, dur, rng, bright=600):
    return strings_pad(ms, vel, dur, rng, bright=bright)


# ----------------------------------------------------------------------------- drums & percussion
def snare(vel, rng, kind="snare"):
    if kind == "rim":
        n = int(SR * 0.08)
        t = _t(n)
        x = np.zeros(n)
        x += np.sin(TAU * 1650 * t) * np.exp(-t / 0.012)
        c = _click(20, 2400, 1.2, rng, 3)
        x[:len(c)] += 0.7 * c
        return _fade_tail(_att(_norm(x) * vel, 0.3).astype(np.float32), 10)
    if kind == "brush":
        n = int(SR * 0.22)
        t = _t(n)
        x = filt(filt(rng.standard_normal(n), "bp", 3800, 0.6), "hp", 1500, 0.7)
        x *= (1 - np.exp(-t / 0.004)) * np.exp(-t / 0.07)
        return _fade_tail((_norm(x) * vel).astype(np.float32), 20)
    n = int(SR * 0.3)
    t = _t(n)
    fp = 185 * (1 + 0.25 * np.exp(-t / 0.01))
    ph = TAU * np.cumsum(fp) / SR
    tone = np.sin(ph) * np.exp(-t / 0.05) + 0.5 * np.sin(1.82 * ph) * np.exp(-t / 0.035)
    nz = filt(filt(rng.standard_normal(n), "bp", 3800, 0.6), "hp", 1400, 0.7) * np.exp(-t / 0.11)
    x = 0.55 * _norm(tone) + _norm(nz)
    x *= 1 - np.exp(-t / 0.0008)
    return _fade_tail((_norm(x) * vel).astype(np.float32), 20)


def brush_swish(vel, rng, length):
    n = int(SR * (length + 0.05))
    t = _t(n)
    x = filt(onepole_lp(rng.standard_normal(n), 6000), "hp", 1200, 0.7)
    env = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 1.5
    return _fade_tail((_norm(x * env) * vel).astype(np.float32), 20)


def hihat(vel, rng, open_=False):
    n = int(SR * (0.5 if open_ else 0.12))
    t = _t(n)
    x = np.zeros(n)
    for f in (317, 465, 541, 650, 795, 935):
        x += np.sign(np.sin(TAU * f * 3.1 * t + rng.uniform(0, TAU)))
    x = filt(filt(x, "hp", 7000, 0.7), "peak", 10000, 1.0, 4)
    x += 0.5 * filt(rng.standard_normal(n), "hp", 8000, 0.7)
    x *= np.exp(-t / (0.16 if open_ else 0.028)) * (1 - np.exp(-t / 0.0005))
    return _fade_tail((_norm(x) * vel).astype(np.float32), 15)


def clap(vel, rng):
    n = int(SR * 0.3)
    t = _t(n)
    nz = filt(filt(rng.standard_normal(n), "bp", 1300, 0.8), "hp", 600, 0.7)
    env = np.zeros(n)
    for k, off in enumerate((0, 0.009, 0.018, 0.028)):
        i = int(off * SR)
        seg = t[:n - i]
        env[i:] += (0.7 if k < 3 else 1.0) * np.exp(-seg / (0.007 if k < 3 else 0.09))
    return _fade_tail((_norm(nz * env) * vel).astype(np.float32), 20)


def taiko(vel, rng, f=64, ka=False):
    if ka:                                     # rim click
        x = _click(40, 2600, 1.4, rng, 6)
        return _fade_tail((x * vel).astype(np.float32), 10)
    x = drum(f, 1.0, rng, decay=0.55, slap=0.0, bend=0.55, second=1.48).astype(np.float64)
    n = len(x)
    t = _t(n)
    thump = onepole_lp(rng.standard_normal(n), 700) * np.exp(-t / 0.03)
    x = x + 0.5 * _norm(thump)
    return _fade_tail((_norm(x) * vel).astype(np.float32), 30)


def timpani(m, vel, rng, length=2.2):
    f = hz(m)
    n = int(SR * length)
    x = _modal(f, [(1.0, 1.0, 1.4), (1.504, 0.45, 0.9), (1.742, 0.18, 0.5), (2.0, 0.28, 0.7), (2.245, 0.12, 0.45)], n, rng)
    t = _t(n)
    x += 0.5 * np.sin(TAU * f * 0.5 * t) * np.exp(-t / 0.12)
    k = int(SR * 0.01)
    x[:k] += 0.35 * _norm(onepole_lp(rng.standard_normal(k), 900))
    return _fade_tail(_att(_norm(x) * vel, 1.5).astype(np.float32), 60)


def darbuka(kind, vel, rng):
    if kind == "doum":
        x = drum(92, 1.0, rng, decay=0.30, bend=0.7, second=1.62).astype(np.float64)
        return _fade_tail((_norm(x) * vel).astype(np.float32), 20)
    n = int(SR * 0.12)
    t = _t(n)
    bright = 3600 if kind == "tek" else 2700
    x = filt(rng.standard_normal(n), "bp", bright, 1.4) * np.exp(-t / (0.03 if kind == "tek" else 0.022))
    x = _norm(x) + 0.45 * np.sin(TAU * 830 * t) * np.exp(-t / 0.025)
    return _fade_tail((_norm(x) * vel * (1.0 if kind == "tek" else 0.75)).astype(np.float32), 10)


def riq(vel, rng):
    """Riq / tambourine: a ring of jingles plus a little skin."""
    n = int(SR * 0.3)
    t = _t(n)
    x = np.zeros(n)
    for _ in range(8):
        f = rng.uniform(3500, 9000)
        st = int(rng.uniform(0, 0.012) * SR)
        seg = t[:n - st]
        x[st:] += np.sin(TAU * f * seg) * np.exp(-seg / rng.uniform(0.05, 0.11))
    x = _norm(x) + 0.3 * _norm(filt(rng.standard_normal(n), "hp", 6000, 0.7) * np.exp(-t / 0.03))
    return _fade_tail((_norm(x) * vel).astype(np.float32), 20)


def frame_drum(vel, rng, f=78):
    x = drum(f, 1.0, rng, decay=0.42, bend=0.25, second=1.55).astype(np.float64)
    return _fade_tail((_norm(x) * vel).astype(np.float32), 30)


def woodblock(vel, rng, f=900):
    n = int(SR * 0.12)
    x = _modal(f, [(1.0, 1.0, 0.035), (2.43, 0.4, 0.02)], n, rng)
    c = _click(4, 3000, 1.0, rng, 0.6)
    x[:len(c)] += 0.3 * c
    return _fade_tail(_att(_norm(x) * vel, 0.3).astype(np.float32), 10)


def washboard(vel, rng):
    n = int(SR * 0.09)
    t = _t(n)
    x = np.zeros(n)
    for k in range(4):
        i = int(k * 0.006 * SR)
        seg = t[:n - i]
        x[i:] += np.exp(-seg / 0.004) * (0.6 + 0.4 * k / 3)
    x = filt(rng.standard_normal(n), "bp", 4800, 1.0) * x
    return _fade_tail((_norm(x) * vel).astype(np.float32), 10)


def bird(rng, vel=0.5):
    """A little two- or three-note songbird call."""
    parts = []
    for _ in range(rng.integers(2, 4)):
        n = int(SR * rng.uniform(0.045, 0.08))
        t = _t(n)
        f0, f1 = rng.uniform(2300, 3000), rng.uniform(3400, 4600)
        fr = f0 + (f1 - f0) * (t / t[-1]) ** 0.7
        ph = TAU * np.cumsum(fr) / SR
        env = np.clip(np.sin(np.pi * t / t[-1]), 0, 1) ** 1.5
        parts.append(np.sin(ph) * env)
        parts.append(np.zeros(int(SR * rng.uniform(0.03, 0.07))))
    x = np.concatenate(parts)
    return _fade_tail((x * vel).astype(np.float32), 10)


def rainstick(vel, rng, length=2.0):
    n = int(SR * length)
    t = _t(n)
    imp = (rng.random(n) < 0.012).astype(float) * rng.uniform(0.3, 1.0, n)
    x = filt(filt(imp, "bp", 5200, 1.2), "hp", 2500, 0.7)
    env = np.sin(np.pi * t / length) ** 0.8
    return _fade_tail((_norm(x * env) * vel).astype(np.float32), 50)
