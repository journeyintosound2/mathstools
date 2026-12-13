"""'Canopy Calls' — Emerald Jungle. A playful jungle-adventure groove.

E Dorian (minor with a bright major 6th: the A chord), 4/4, 96 BPM, 32 bars = 80 s.
  A   1-8   breathy pan-flute tune over a bubbling kalimba ostinato, congas, shaker
  A'  9-16  the tune again, a marimba counter-line, bongos join
  B  17-24  bridge (C - D - Em): the marimba sings over a soft "oo" choir, log drums,
            the pan flute answers; birds call in the gaps
  C  25-32  a rain-stick sweep, then the pan flute quotes the Island Holiday hook over
            kalimba + log drums; a kalimba solo; the groove rebuilds
"""
from instruments import midi, marimba, shaker, drum, bass
from instruments2 import wind, kalimba, log_drum, frame_drum, bird, rainstick, choir
from theory import parse_line, spans, voicing, parse_chord

TITLE = "Canopy Calls"
SLUG = "canopy-calls"
BPM, BPB, BARS = 96, 4, 32
SCALE = {4, 6, 7, 9, 11, 1, 2}
LUFS = -16.0

CHORDS = [
    "Em7", "A", "Em7", "A", "G", "D", "Em7", "Em7",
    "Em7", "A", "Em7", "A", "G", "D", "Bm7 A", "Em7",
    "C", "D", "Em7", "Em7", "C", "D", "A", "A",
    "Em7", "A", "Em7", "A", "Em7", "A", "G D", "Em7",
]

FLUTE = """
r:1 B5:.5 E6:.5 D6:1 B5:1 | C#6:1.5 B5:.5 A5:2 | G5:.5 A5:.5 B5:1 D6:1 E6:1 | C#6:2 E5:2 |
D6:1 B5:.5 G5:.5 A5:1 B5:1 | A5:1.5 F#5:.5 D5:2 | E5:.5 G5:.5 B5:.5 D6:.5 E6:1 D6:.5 B5:.5 | B5:3 r:1 |
r:1 B5:.5 E6:.5 D6:.5 E6:.5 B5:1 | C#6:1.5 E6:.5 A5:2 | G5:.5 A5:.5 B5:1 G5:1 E5:1 | F#5:1 A5:1 C#6:2 |
B5:1.5 D6:.5 B5:1 G5:1 | A5:1.5 B5:.5 A5:1 F#5:1 | F#5:1 A5:1 E5:1 C#5:1 | E5:3 r:1 |
r:4 | r:4 | r:4 | r:2 B5:1 E6:1 | r:4 | r:4 | r:4 | r:2 E6:1 C#6:1 |
r:.5 B4:.5 E5:.5 G5:.75 F#5:.25 E5:.5 G5:1 | A5:2 r:2 | r:.5 B4:.5 E5:.5 G5:.75 F#5:.25 E5:.5 B5:1 | C#6:2 r:2 |
r:4 | r:4 | r:2 A5:1 F#5:1 | E5:2 r:2
"""

MARIMBA = " | ".join(["r:4"] * 16 + [
    "E5:1 G5:.5 E5:.5 C5:2", "F#5:1 A5:.5 F#5:.5 D5:2", "G5:1.5 F#5:.5 E5:1 B4:1", "D5:2 E5:2",
    "G5:1 E5:.5 G5:.5 C6:2", "A5:1 F#5:.5 A5:.5 D6:2", "C#6:1.5 B5:.5 A5:1 E5:1", "C#5:2 E5:2",
] + ["r:4"] * 8)

MIX = {
    "flute":   {"db": -18.0, "rev": .30, "echo": .10, "eq": [("hp", 250)]},
    "kalimba": {"db": -21.5, "rev": .22, "eq": [("hp", 180)]},
    "marimba": {"db": -21.0, "rev": .22, "eq": [("hp", 130)]},
    "bass":    {"db": -20.0, "rev": .04, "eq": [("lp", 2200), ("hp", 38)]},
    "congas":  {"db": -26.0, "rev": .12},
    "bongos":  {"db": -27.5, "rev": .12},
    "logs":    {"db": -25.0, "rev": .16, "eq": [("hp", 110)]},
    "shaker":  {"db": -31.0, "rev": .06},
    "frame":   {"db": -25.0, "rev": .10, "eq": [("hp", 40)]},
    "birds":   {"db": -31.0, "rev": .35, "eq": [("hp", 1500)]},
    "rain":    {"db": -33.0, "rev": .30},
    "choir":   {"db": -27.0, "rev": .35, "eq": [("hp", 150)]},
}
REVERB = {"seconds": 2.5, "rt60": 1.6, "level": 0.55}
ECHO = {"beats": 0.75, "taps": (.32, .18, .1), "lp": 3500, "hp": 400}

KAL = [(0, 0, .62), (3, 2, .5), (6, 3, .52), (8, 1, .5), (10, 2, .48), (13, 3, .5), (14, 2, .4)]
TUMBAO = {0: ("hi", .15, "mute"), 2: ("hi", .12, "mute"), 4: ("hi", .45, "slap"), 6: ("hi", .12, "mute"),
          8: ("hi", .15, "mute"), 10: ("hi", .12, "mute"), 12: ("hi", .5, "open"), 14: ("lo", .55, "open")}


def section(bar):
    return "A" if bar < 8 else "A2" if bar < 16 else "B" if bar < 24 else ("C1" if bar < 28 else "C2")


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    for beat, note, dur in parse_line(FLUTE, BPB, BARS, "flute"):
        m = midi(note)
        strong = abs(beat - round(beat)) < 1e-9
        r.add("flute", wind(m, r.vj(0.72 + (0.05 if strong else 0)), r.dur_s(dur) * 0.94, rng, "pan"), beat, pan=-0.1, jit=4)
        r.log("flute", beat, m, dur)
    for beat, note, dur in parse_line(MARIMBA, BPB, BARS, "marimba"):
        m = midi(note)
        r.add("marimba", marimba(m, r.vj(0.78), r.dur_s(dur), rng), beat, pan=0.2, jit=4)
        r.log("marimba", beat, m, dur)

    prev = None
    for st, ln, sym in sp:
        bar = int(st // BPB)
        sec = section(bar)
        vc = sorted(voicing(sym, midi("E4"), midi("E5"), 3, prev))
        prev = vc
        tones = vc + [vc[0] + 12]
        # kalimba ostinato (not under the marimba tune)
        if sec != "B":
            for step, ti, v in KAL:
                if step >= ln * 4:
                    continue
                vv = v * (0.85 if sec in ("A2",) else 1.0)
                r.add("kalimba", kalimba(tones[ti], r.vj(vv), 0.35, rng), st + step / 4, pan=0.3, jit=3)
        # marimba counter-line in A' (soft 8th arpeggio)
        if sec == "A2":
            for i in range(int(ln * 2)):
                if i % 4 == 3:
                    continue
                r.add("marimba", marimba(tones[[0, 2, 1, 3][i % 4]] - 12, r.vj(0.38), 0.3, rng), st + i * 0.5, pan=0.2, jit=3)
        # bass: root, anticipated fifth, root (Latin-style anticipation)
        root, q, _ = parse_chord(sym)
        rm = min([m for m in range(33, 45) if m % 12 == root], key=lambda m: abs(m - 38))
        fifth = rm + 7
        line = [(0, rm, .9, .85), (1.5, fifth, .4, .7), (2.0, fifth, .9, .6), (3.0, rm + 12 if rm + 12 < 52 else rm, .45, .65), (3.5, rm, .4, .6)] if ln == 4 else [(0, rm, .9, .85), (1.5, fifth, .4, .7)]
        if sec == "C1":
            line = [(0, rm, 1.8, .7)] + ([(2, fifth, 1.8, .6)] if ln == 4 else [])
        for off, m, d, v in line:
            r.add("bass", bass(m, r.vj(v), r.dur_s(d), rng), st + off, jit=3)
        if sec == "B":
            r.add("choir", choir([m - 12 for m in vc], 0.55, r.dur_s(ln), rng, vowel="oo"), st)

    for bar in range(BARS):
        sec = section(bar)
        b0 = bar * BPB
        if sec != "C1":
            for s, (dr, v, kind) in TUMBAO.items():
                f = 220.0 if dr == "hi" else 165.0
                if kind == "mute":
                    x = drum(f, r.vj(v), rng, decay=0.045, bend=0.08)
                elif kind == "slap":
                    x = drum(f, r.vj(v), rng, decay=0.07, slap=1.0, bend=0.12)
                else:
                    x = drum(f, r.vj(v), rng, decay=0.22)
                r.add("congas", x, b0 + s / 4, pan=-0.25, jit=4)
            for k, v in ((0, 0.7), (2.5, 0.5)):
                r.add("frame", frame_drum(r.vj(v), rng, f=70), b0 + k, jit=3)
        if sec in ("A2", "B", "C2"):                          # bongo martillo (8ths, hi-lo)
            for i in range(8):
                f = 440.0 if i % 2 == 0 else 330.0
                v = 0.5 if i % 4 == 0 else 0.35
                r.add("bongos", drum(f, r.vj(v), rng, decay=0.1, bend=0.15, second=1.7), b0 + i * 0.5, pan=0.25, jit=3)
        step = 1 if sec != "C1" else 2
        for i in range(0, 16, step):
            v = 0.48 if i % 4 == 2 else 0.28 if i % 2 == 0 else 0.18
            r.add("shaker", shaker(r.vj(v), rng, 0.06), b0 + i / 4, pan=0.42, jit=3)
        if sec in ("B", "C1", "C2"):
            pat = [0, 3, 6, 10, 12] if sec != "C2" else [0, 3, 6, 8, 10, 12, 14]
            for i in pat:
                m = midi("E4") if i in (0, 6, 12) else midi("B4")
                r.add("logs", log_drum(m, r.vj(0.55), rng), b0 + i / 4, pan=-0.35 if m < 66 else 0.05, jit=3)
    # birds in the gaps, rain-stick sweeps into B and C
    for bar, beat in ((7, 1.0), (7, 2.6), (15, 3.0), (19, 2.2), (23, 0.5), (25, 2.5), (28, 1.0), (29, 0.5), (29, 3.0)):
        r.add("birds", bird(rng, 0.6), bar * BPB + beat, pan=float(rng.uniform(-0.8, 0.8)))
    r.add("rain", rainstick(0.7, rng, 2.4), 15 * BPB + 1.0, pan=-0.3)
    r.add("rain", rainstick(0.8, rng, 2.4), 23 * BPB + 1.0, pan=0.3)
