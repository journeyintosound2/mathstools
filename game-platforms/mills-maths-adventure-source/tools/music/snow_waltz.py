"""'Snowflake Waltz' — Snowball Sums. A skating waltz for the frozen pond.

G major, 3/4, 150 BPM, 48 bars = 57.6 s.
  A   1-8   celesta tune over pizzicato oom-pah-pah + sleigh bells
  A'  9-16  the tune again, glockenspiel doubling an octave up
  B  17-24  minor-key bridge (Em, Am): the flute sings, warm strings, lighter bells
  B' 25-32  the bridge continues through E7 and turns for home
  C  33-40  music-box breakdown: celesta alone over soft pizzicato; it quotes the
            Island Holiday hook (5-1-3-2-1 of the key) — the game's motif
  A'' 41-48 the tune in full: celesta + glock + flute counter-line, turnaround on D7
Harp glissandos sweep into each section; a triangle marks each new section.
"""
import numpy as np
from instruments import midi, bass
from instruments2 import celesta, glock, wind, pluck, sleigh_bells, triangle, strings_pad
from theory import parse_line, spans, voicing, bass_note, parse_chord

TITLE = "Snowflake Waltz"
SLUG = "snowflake-waltz"
BPM, BPB, BARS = 150, 3, 48
SCALE = {7, 9, 11, 0, 2, 4, 6}
LUFS = -16.0

CHORDS = [
    "G", "G", "D7", "D7", "D7", "D7", "G", "G",
    "G", "G", "C", "C", "G", "D7", "G", "G",
    "Em", "Em", "Am", "Am", "D7", "D7", "G", "G",
    "C", "C", "G", "E7", "Am", "D7", "G", "D7",
    "G", "Em", "C", "D7", "G", "Em", "Am", "D7",
    "G", "G", "D7", "D7", "C", "D7", "G", "D7",
]

CELESTA = """
B5:2 G5:1 | D6:2 B5:1 | C6:2 A5:1 | F#5:2 A5:1 | D6:1.5 C6:.5 A5:1 | F#5:1 A5:1 C6:1 | B5:2 G5:1 | G5:2 r:1 |
B5:2 G5:1 | D6:2 B5:1 | E6:2 C6:1 | G5:2 E5:1 | D6:1.5 B5:.5 G5:1 | A5:1 C6:1 F#5:1 | G5:2 B5:1 | G5:2 r:1 |
r:3 | r:3 | r:3 | r:1 A5:1 C6:1 | r:3 | r:3 | r:3 | r:1 B5:1 D6:1 |
r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 |
r:1 D5:1 G5:1 | B5:1.5 A5:.5 G5:1 | G5:2 E5:1 | F#5:2 r:1 | r:1 D5:1 G5:1 | B5:1.5 C6:.5 B5:1 | A5:2 E5:1 | F#5:1 A5:1 D6:1 |
B5:2 G5:1 | D6:2 B5:1 | C6:2 A5:1 | F#5:2 A5:1 | E6:2 C6:1 | D6:1 C6:1 A5:1 | B5:1 D6:1 G5:1 | A5:1 F#5:1 D5:1
"""

FLUTE = """
r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 |
r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 |
E5:2 G5:1 | B5:2 A5:.5 G5:.5 | C6:2 A5:1 | E5:3 | F#5:2 A5:1 | C6:2 A5:1 | B5:2 D6:1 | G5:3 |
E5:2 G5:1 | C6:2 G5:1 | B5:2 D6:1 | G#5:2 B5:1 | C6:2 A5:1 | F#5:2 D6:1 | B5:1 G5:1 D5:1 | F#5:1 A5:1 C6:1 |
r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 | r:3 |
D5:3 | D5:3 | C5:3 | C5:3 | E5:3 | F#5:3 | G5:3 | F#5:3
"""

MIX = {
    "celesta": {"db": -17.5, "rev": .26, "eq": [("hp", 200)]},
    "glock":   {"db": -27.0, "rev": .30, "eq": [("hp", 600)]},
    "flute":   {"db": -18.5, "rev": .28, "eq": [("hp", 250), ("peak", 2800, 1.0, -1.5)]},
    "pizz":    {"db": -23.0, "rev": .20, "eq": [("hp", 110), ("peak", 420, 1.2, 2.0)]},
    "bass":    {"db": -21.0, "rev": .05, "eq": [("lp", 2400), ("hp", 40)]},
    "bells":   {"db": -32.0, "rev": .15, "eq": [("hp", 2500)]},
    "triangle": {"db": -33.0, "rev": .25, "eq": [("hp", 1500)]},
    "harp":    {"db": -26.0, "rev": .30, "eq": [("hp", 150)]},
    "strings": {"db": -27.0, "rev": .30, "eq": [("hp", 140), ("lp", 5000)]},
}
REVERB = {"seconds": 2.6, "rt60": 1.8, "level": 0.62}


def section(bar):
    return ["A", "A2", "B", "B2", "C", "A3"][bar // 8]


def harp_gliss(r, beat, up=True, notes_span=("G4", "G6"), beats=0.9, vel=0.55):
    lo, hi = midi(notes_span[0]), midi(notes_span[1])
    scale = [m for m in range(lo, hi + 1) if m % 12 in SCALE]
    seq = scale if up else scale[::-1]
    step = beats / len(seq)
    for k, m in enumerate(seq):
        v = vel * (0.55 + 0.45 * (k / len(seq) if up else 1 - k / len(seq)))
        r.add("harp", pluck(m, v, 0.4, r.rng, "harp", ring=True), beat + k * step, pan=-0.2 + 0.4 * k / len(seq))


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    # melody: celesta (+ glock doubling an octave up in A' and A'')
    for beat, note, dur in parse_line(CELESTA, BPB, BARS, "celesta"):
        bar = int(beat // BPB)
        sec = section(bar)
        m = midi(note)
        strong = abs(beat % BPB) < 1e-9
        v = r.vj(0.72 + (0.08 if strong else 0) - (0.1 if sec == "C" else 0))
        r.add("celesta", celesta(m, v, r.dur_s(dur), rng), beat, pan=0.12, jit=3)
        r.log("celesta", beat, m, dur)
        if sec in ("A2", "A3"):
            r.add("glock", glock(m + 12, r.vj(0.5), r.dur_s(dur), rng), beat, pan=0.3, jit=3)
    for beat, note, dur in parse_line(FLUTE, BPB, BARS, "flute"):
        m = midi(note)
        sec = section(int(beat // BPB))
        v = r.vj(0.62 if sec != "A3" else 0.42)
        r.add("flute", wind(m, v, r.dur_s(dur) * 0.97, rng, "flute"), beat, pan=-0.18, jit=4)
        r.log("flute", beat, m, dur)

    # oom-pah-pah: bass on 1 (root / fifth alternating), pizzicato chords on 2 and 3
    prev_v, prev_b = None, None
    for bar in range(BARS):
        sec = section(bar)
        sym = CHORDS[bar]
        root, q, _ = parse_chord(sym)
        b0 = bar * BPB
        same_as_last = bar > 0 and CHORDS[bar - 1] == sym
        if same_as_last and bar % 2 == 1:
            pc = (root + 7) % 12
            bm = min([m for m in range(38, 51) if m % 12 == pc], key=lambda m: abs(m - (prev_b or 43)))
        else:
            bm = bass_note(sym, 36, 47, prev_b)
        prev_b = bm
        bv = 0.8 if sec != "C" else 0.5
        r.add("bass", bass(bm, r.vj(bv), r.dur_s(1.6), rng), b0, jit=3)
        r.add("pizz", pluck(bm + 12, r.vj(0.6 if sec != "C" else 0.4), r.dur_s(0.9), rng, "pizz"), b0, pan=0.0, jit=3)
        vc = voicing(sym, midi("G3"), midi("E5"), 3, prev_v)
        prev_v = vc
        for k, vv in ((1, 0.55), (2, 0.45)):
            if sec == "C" and k == 2:
                continue
            for j, m in enumerate(vc):
                r.add("pizz", pluck(m, r.vj(vv * (0.75 if sec == "C" else 1.0)), r.dur_s(0.6), rng, "pizz"),
                      b0 + k + 0.006 * j, pan=-0.35 + 0.35 * j, jit=3)
        # sleigh bells
        if sec in ("A", "A2", "A3"):
            for k, vv in ((1, 0.55), (2, 0.42)):
                r.add("bells", sleigh_bells(r.vj(vv), rng, 0.18), b0 + k, pan=0.45, jit=4)
            if bar % 4 == 3:
                r.add("bells", sleigh_bells(0.7, rng, 0.45), b0, pan=0.45)
        elif sec in ("B", "B2") and bar % 2 == 0:
            r.add("bells", sleigh_bells(r.vj(0.4), rng, 0.3), b0 + 1, pan=0.45, jit=4)
        elif sec == "C" and bar == 39:
            r.add("bells", sleigh_bells(0.75, rng, 0.9), b0 + 1.5, pan=0.45)
        # warm strings under the bridge
        if sec in ("B", "B2"):
            r.add("strings", strings_pad([m - 12 for m in vc] + [vc[-1]], 0.5, r.dur_s(3.0), rng), b0)
        # triangle at each section start
        if bar % 8 == 0 and sec != "C":
            r.add("triangle", triangle(0.6, rng), b0, pan=0.35)

    # harp glissandos into each section (and a fall into the breakdown)
    for bar in (7, 15, 23, 47):
        harp_gliss(r, bar * BPB + 2.0, up=True)
    harp_gliss(r, 31 * BPB + 1.9, up=False, notes_span=("D4", "D6"), beats=1.0, vel=0.45)
    harp_gliss(r, 39 * BPB + 2.0, up=True, notes_span=("D4", "D6"))
    # glock sparkle answering the tune's rests in A
    for bar, notes in ((7, ["D6", "G6", "B6"]), (15, ["B6", "D7", "G7"])):
        for k, n in enumerate(notes):
            r.add("glock", glock(midi(n), 0.45, 0.3, rng), bar * BPB + 1 + k * 0.5, pan=0.3)
