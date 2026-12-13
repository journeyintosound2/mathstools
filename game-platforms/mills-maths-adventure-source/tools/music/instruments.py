"""Instrument models for the island theme. Every function returns a mono float32
note (numpy array) at SR; placement, panning and mixing happen in render.py.

All synthesis is original (additive, modal, Karplus-Strong, filtered noise),
so the music carries no sample-library licence.
"""
import ctypes
import os
import numpy as np
from scipy import signal

SR = 48000
_lib = ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)), "libsynth.so"))
_lib.ks_pluck.argtypes = [ctypes.POINTER(ctypes.c_float), ctypes.c_int,
                          ctypes.POINTER(ctypes.c_float), ctypes.c_int, ctypes.c_double,
                          ctypes.c_double, ctypes.c_int, ctypes.c_double]
_lib.ks_pluck.restype = None

NOTE_NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(name):
    """'Bb4' -> 70, 'C#5' -> 73."""
    letter = name[0]
    i = 1
    acc = 0
    while i < len(name) and name[i] in "b#":
        acc += -1 if name[i] == "b" else 1
        i += 1
    octave = int(name[i:])
    return 12 * (octave + 1) + NOTE_NAMES[letter] + acc


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def _t(n):
    return np.arange(n, dtype=np.float64) / SR


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return signal.lfilter([1 - a], [1, -a], x)


def biquad(kind, f0, q=0.707, gain_db=0.0):
    """RBJ cookbook biquad -> (b, a)."""
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / SR
    alpha = np.sin(w0) / (2 * q)
    cw = np.cos(w0)
    if kind == "lp":
        b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "hp":
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "bp":
        b = [alpha, 0, -alpha]; a = [1 + alpha, -2 * cw, 1 - alpha]
    elif kind == "peak":
        b = [1 + alpha * A, -2 * cw, 1 - alpha * A]; a = [1 + alpha / A, -2 * cw, 1 - alpha / A]
    elif kind == "highshelf":
        sq = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) + (A - 1) * cw + sq), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - sq)]
        a = [(A + 1) - (A - 1) * cw + sq, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - sq]
    elif kind == "lowshelf":
        sq = 2 * np.sqrt(A) * alpha
        b = [A * ((A + 1) - (A - 1) * cw + sq), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - sq)]
        a = [(A + 1) + (A - 1) * cw + sq, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - sq]
    else:
        raise ValueError(kind)
    b = np.array(b) / a[0]
    a = np.array(a) / a[0]
    return b, a


def filt(x, kind, f0, q=0.707, gain_db=0.0):
    b, a = biquad(kind, f0, q, gain_db)
    return signal.lfilter(b, a, x)


def ks(freq, n, excite, t60, damp_at=-1, damp_t60=0.04):
    out = np.zeros(n, dtype=np.float32)
    ex = np.ascontiguousarray(excite, dtype=np.float32)
    _lib.ks_pluck(out.ctypes.data_as(ctypes.POINTER(ctypes.c_float)), int(n),
                  ex.ctypes.data_as(ctypes.POINTER(ctypes.c_float)), int(len(ex)),
                  float(SR / freq), float(t60 * SR), int(damp_at), float(damp_t60 * SR))
    return out


def _fade_tail(x, ms=30):
    k = min(len(x), int(SR * ms / 1000))
    if k > 1:
        x[-k:] *= np.linspace(1, 0, k) ** 2
    return x


# ----------------------------------------------------------------------------- steel pan
def steel_pan(m, vel, dur, rng):
    """Tenor pan: strong fundamental + octave + twelfth, each a slightly
    detuned PAIR so the note shimmers; a quick stick 'ping'; long ring."""
    f = hz(m)
    ring = min(dur + 1.1, 2.4)
    n = int(SR * ring)
    t = _t(n)
    v = vel
    bright = 0.55 + 0.45 * v
    # (ratio, amp, decay seconds, detune pair cents)
    parts = [(1.0, 1.00, 1.15, 3.0), (2.0, 0.50 * bright, 0.62, 4.0), (3.0, 0.20 * bright, 0.30, 6.0),
             (4.0, 0.09 * bright, 0.18, 7.0), (5.03, 0.035 * bright, 0.10, 0.0)]
    # higher notes ring a little shorter
    shorten = (523.25 / f) ** 0.35
    x = np.zeros(n)
    for ratio, amp, dec, cents in parts:
        fr = f * ratio
        if fr > SR * 0.45:
            continue
        env = np.exp(-t / (dec * shorten))
        ph = rng.uniform(0, 2 * np.pi)
        tone = np.sin(2 * np.pi * fr * t + ph)
        if cents:
            fr2 = fr * 2 ** (cents / 1200)
            tone = 0.62 * tone + 0.38 * np.sin(2 * np.pi * fr2 * t + ph + 1.1)
        x += amp * env * tone
    # stick ping: a few ms of band-passed noise around the 3rd-4th partial
    k = int(SR * 0.012)
    ping = filt(rng.standard_normal(k), "bp", min(f * 3.5, 6000), q=1.2) * np.exp(-np.arange(k) / (SR * 0.003))
    x[:k] += 0.10 * v * ping / (np.max(np.abs(ping)) + 1e-9)
    att = int(SR * 0.0025)
    x[:att] *= np.linspace(0, 1, att)
    x *= v ** 1.15
    return _fade_tail(x.astype(np.float32), 60)


# ----------------------------------------------------------------------------- marimba
def marimba(m, vel, dur, rng):
    """Rosewood bar: fundamental, the tuned 4th harmonic and ~10th, plus the
    resonator's warmth on the fundamental and a soft mallet 'thock'."""
    f = hz(m)
    base = 0.95 * (262.0 / f) ** 0.55          # low bars ring longer
    ring = min(base * 4.5, 2.2)
    n = int(SR * ring)
    t = _t(n)
    v = vel
    x = (1.00 * np.exp(-t / base) * np.sin(2 * np.pi * f * t)
         + 0.30 * (0.5 + 0.5 * v) * np.exp(-t / (base / 4.5)) * np.sin(2 * np.pi * 4.0 * f * t + 0.3)
         + 0.07 * v * np.exp(-t / (base / 12)) * np.sin(2 * np.pi * 9.9 * f * t + 0.7))
    # resonator bloom: a hair of slower-decaying fundamental
    x += 0.18 * np.exp(-t / (base * 1.6)) * (1 - np.exp(-t / 0.02)) * np.sin(2 * np.pi * f * t + 0.2)
    k = int(SR * 0.006)
    thock = onepole_lp(rng.standard_normal(k), 1800) * np.exp(-np.arange(k) / (SR * 0.0012))
    x[:k] += 0.25 * v * thock / (np.max(np.abs(thock)) + 1e-9)
    att = int(SR * 0.0015)
    x[:att] *= np.linspace(0, 1, att)
    x *= v ** 1.1
    return _fade_tail(x.astype(np.float32), 40)


# ----------------------------------------------------------------------------- ukulele
def uke_string(m, vel, dur, rng, muted=False, up=False):
    """One string of a strum (Karplus-Strong). dur = time until the string is
    re-struck or damped; muted gives the percussive 'chnk'."""
    f = hz(m)
    n = int(SR * (dur + 0.25))
    N = max(2, int(SR / f))
    ex = rng.uniform(-1, 1, N)
    cutoff = 1400 + 4200 * vel * (1.15 if up else 1.0)
    if muted:
        cutoff = 1100
    ex = onepole_lp(onepole_lp(ex, cutoff), cutoff * 1.4)
    beta = 0.16 if not up else 0.12                  # pluck position comb
    d = max(1, int(beta * N))
    ex = ex - np.concatenate([np.zeros(d), ex[:-d]])
    ex -= ex.mean()
    ex *= vel / (np.max(np.abs(ex)) + 1e-9)
    if muted:
        y = ks(f, n, ex, t60=0.07)
    else:
        y = ks(f, n, ex, t60=1.6, damp_at=int(SR * dur), damp_t60=0.05)
    return _fade_tail(y, 20)


def uke_body(x):
    """Small soundbox: thin out the lows, a body bump and a little air."""
    x = filt(x, "hp", 140, 0.6)
    x = filt(x, "peak", 330, 1.3, 3.0)
    x = filt(x, "peak", 2600, 1.0, 1.5)
    x = filt(x, "lp", 7500, 0.6)
    return x


# ----------------------------------------------------------------------------- bass
def bass(m, vel, dur, rng):
    """Finger-plucked acoustic bass: KS string with a dark pluck, a sine for
    weight, and a touch of saturation so laptop and tablet speakers (which
    can't reproduce 55 Hz) still hear the line through its harmonics."""
    f = hz(m)
    n = int(SR * (dur + 0.35))
    N = max(2, int(SR / f))
    ex = rng.uniform(-1, 1, N)
    ex = onepole_lp(onepole_lp(ex, 700 + 500 * vel), 900)
    d = max(1, int(0.18 * N))
    ex = ex - np.concatenate([np.zeros(d), ex[:-d]])
    ex -= ex.mean()
    ex /= (np.max(np.abs(ex)) + 1e-9)
    y = ks(f, n, ex * vel, t60=3.0, damp_at=int(SR * dur), damp_t60=0.09).astype(np.float64)
    t = _t(n)
    env = np.exp(-t / 1.4) * (1 - np.exp(-t / 0.006))
    off = int(SR * dur)
    if off < n:
        env[off:] *= np.exp(-(t[off:] - t[off]) / 0.05)
    y = y / (np.max(np.abs(y)) + 1e-9) * vel + 0.55 * vel * env * np.sin(2 * np.pi * f * t)
    y = np.tanh(1.6 * y) / np.tanh(1.6)
    return _fade_tail(y.astype(np.float32), 30)


# ----------------------------------------------------------------------------- percussion
def kick(vel, rng):
    n = int(SR * 0.42)
    t = _t(n)
    fpitch = 50 + 70 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(fpitch) / SR
    x = np.sin(ph) * np.exp(-t / 0.20) * (1 - np.exp(-t / 0.002))
    k = int(SR * 0.004)
    x[:k] += 0.15 * onepole_lp(rng.standard_normal(k), 3000)
    return _fade_tail((x * vel).astype(np.float32), 30)


def shaker(vel, rng, length=0.075):
    n = int(SR * (length + 0.04))
    t = _t(n)
    x = rng.standard_normal(n)
    x = filt(filt(x, "bp", 6500, 0.9), "hp", 3500, 0.7)
    env = (1 - np.exp(-t / 0.006)) * np.exp(-t / (length * 0.45))
    x = x * env
    x /= (np.max(np.abs(x)) + 1e-9)
    return _fade_tail((x * vel).astype(np.float32), 10)


def drum(f, vel, rng, decay=0.22, slap=0.0, bend=0.25, second=1.58):
    """Hand drum (conga / bongo): a pitched membrane that settles down to pitch,
    a quicker second mode, and an optional slap crack."""
    n = int(SR * (decay * 4 + 0.05))
    t = _t(n)
    fp = f * (1 + bend * np.exp(-t / 0.018))
    ph = 2 * np.pi * np.cumsum(fp) / SR
    x = np.sin(ph) * np.exp(-t / decay)
    x += 0.35 * np.sin(ph * second + 0.4) * np.exp(-t / (decay * 0.35))
    x *= (1 - np.exp(-t / 0.0015))
    k = int(SR * 0.02)
    hit = filt(rng.standard_normal(k), "bp", 2200 if slap else 1200, 0.8) * np.exp(-np.arange(k) / (SR * (0.004 + 0.004 * slap)))
    x[:k] += (0.25 + 0.9 * slap) * hit / (np.max(np.abs(hit)) + 1e-9)
    x /= (np.max(np.abs(x)) + 1e-9)
    return _fade_tail((x * vel).astype(np.float32), 20)


# ----------------------------------------------------------------------------- pad
def pad(ms, vel, dur, rng):
    """Warm string-ish pad: three detuned band-limited saws per note, darkened,
    slow attack and release. Returns STEREO (n, 2): the detuned voices spread."""
    n = int(SR * (dur + 1.2))
    t = _t(n)
    L = np.zeros(n)
    R = np.zeros(n)
    for m in ms:
        f = hz(m)
        for cents, side in ((-8, 0.0), (0, 0.5), (7, 1.0)):
            fr = f * 2 ** (cents / 1200)
            ph = rng.uniform(0, 2 * np.pi)
            saw = np.zeros(n)
            kmax = int(min(40, 9000 / fr))
            for k in range(1, kmax + 1):
                saw += np.sin(2 * np.pi * k * fr * t + k * ph) / k
            L += saw * np.sqrt(1 - side)
            R += saw * np.sqrt(side)
    env = np.minimum(1, t / 0.55) ** 1.5
    off = int(SR * dur)
    env[off:] *= np.exp(-(t[off:] - t[off]) / 0.45)
    out = np.stack([L, R], axis=1) * env[:, None]
    for c in range(2):
        out[:, c] = onepole_lp(onepole_lp(out[:, c], 1300), 2400)
    out /= (np.max(np.abs(out)) + 1e-9)
    return _fade_tail_st((out * vel).astype(np.float32), 50)


def _fade_tail_st(x, ms):
    k = min(len(x), int(SR * ms / 1000))
    if k > 1:
        x[-k:] *= (np.linspace(1, 0, k) ** 2)[:, None]
    return x
