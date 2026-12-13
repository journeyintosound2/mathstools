"""'Hay Bale Hoedown' — Fraction Farm. A sunny bluegrass romp.

G major, 4/4, 120 BPM, 32 bars = 64 s.
  A   1-8   whistled tune over banjo forward-rolls, guitar boom-chick, upright bass,
            mandolin chops on 2 and 4, washboard
  A'  9-16  the tune again, turning through Em / Am
  B  17-24  the banjo takes the melody (the classic bluegrass B part on the IV chord)
  C  25-32  breakdown: the whistle quotes the Island Holiday hook over guitar + bass,
            then the band comes back in for the turnaround
"""
from instruments import midi, bass, kick
from instruments2 import wind, pluck, washboard
from theory import parse_line, spans, voicing, parse_chord

TITLE = "Hay Bale Hoedown"
SLUG = "hay-bale-hoedown"
BPM, BPB, BARS = 120, 4, 32
SCALE = {7, 9, 11, 0, 2, 4, 6}
LUFS = -16.0

CHORDS = [
    "G", "G", "C", "G", "G", "G", "D", "D",
    "G", "G", "C", "G", "C", "G Em", "Am D", "G",
    "C", "C", "G", "G", "D", "D", "G", "G",
    "G", "G", "C", "C", "G", "Em", "Am D", "G D",
]

WHISTLE = """
r:.5 D5:.5 G5:.5 B5:.5 D6:1 B5:1 | A5:.5 B5:.5 G5:1 E5:.5 D5:.5 G5:1 | E5:1 G5:.5 E5:.5 C6:1.5 A5:.5 | B5:1 G5:1 D5:2 |
r:.5 D5:.5 G5:.5 B5:.5 D6:1 E6:.5 D6:.5 | B5:1 A5:.5 G5:.5 A5:1 B5:1 | A5:1.5 F#5:.5 E5:1 D5:1 | F#5:2 A5:1 r:1 |
r:.5 D5:.5 G5:.5 B5:.5 D6:1 B5:1 | A5:.5 B5:.5 G5:1 E5:.5 D5:.5 G5:1 | E5:1 G5:.5 E5:.5 C6:1.5 A5:.5 | B5:1 G5:1 D5:1 r:1 |
C6:1 E6:.5 D6:.5 C6:1 G5:1 | B5:1 D6:1 E6:1 B5:1 | C6:1 A5:1 F#5:1 A5:1 | G5:2 r:2 |
r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 |
r:.5 D5:.5 G5:.5 B5:.75 A5:.25 G5:.5 B5:1 | D6:2 r:2 | r:.5 E5:.5 G5:.5 C6:.75 B5:.25 A5:.5 G5:1 | E5:2 r:2 |
B5:1.5 A5:.5 G5:1 D5:1 | E5:1.5 G5:.5 B5:2 | A5:1 C6:1 D6:1 F#5:1 | G5:2 A5:1 F#5:1
"""

BANJO_LEAD = " | ".join(["r:4"] * 16 + [
    "G5:.5 E5:.5 C5:.5 E5:.5 G5:.5 C6:.5 G5:.5 E5:.5", "A5:.5 G5:.5 E5:.5 G5:.5 C6:1 r:1",
    "B5:.5 G5:.5 D5:.5 G5:.5 B5:.5 D6:.5 B5:.5 G5:.5", "A5:.5 B5:.5 G5:.5 E5:.5 D5:1 r:1",
    "F#5:.5 A5:.5 D6:.5 A5:.5 F#5:.5 D5:.5 F#5:.5 A5:.5", "A5:.5 F#5:.5 E5:.5 F#5:.5 D6:1 r:1",
    "D6:.5 B5:.5 G5:.5 B5:.5 A5:.5 G5:.5 E5:.5 D5:.5", "G5:1 r:3",
] + ["r:4"] * 8)

MIX = {
    "whistle":  {"db": -18.0, "rev": .20, "eq": [("hp", 300)]},
    "banjo":    {"db": -21.0, "rev": .12, "eq": [("hp", 180), ("peak", 1500, 1.2, 4.0), ("peak", 3500, 1.0, 1.5)]},
    "guitar":   {"db": -23.0, "rev": .12, "eq": [("hp", 90), ("peak", 220, 1.0, 2.0), ("highshelf", 6000, 0.7, -2)]},
    "bass":     {"db": -20.5, "rev": .03, "eq": [("lp", 2200), ("hp", 38)]},
    "mandolin": {"db": -27.0, "rev": .10, "eq": [("hp", 300)]},
    "washboard": {"db": -31.0, "rev": .06, "eq": [("hp", 1500)]},
    "kick":     {"db": -26.0, "rev": .0, "eq": [("hp", 35)]},
}
REVERB = {"seconds": 1.6, "rt60": 0.9, "level": 0.38}


def section(bar):
    return "A" if bar < 8 else "A2" if bar < 16 else "B" if bar < 24 else ("C1" if bar < 28 else "C2")


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    for beat, note, dur in parse_line(WHISTLE, BPB, BARS, "whistle"):
        m = midi(note)
        sec = section(int(beat // BPB))
        strong = abs(beat - round(beat)) < 1e-9
        v = r.vj((0.72 if sec != "C1" else 0.6) + (0.06 if strong else 0))
        r.add("whistle", wind(m, v, r.dur_s(dur) * 0.93, rng, "whistle"), beat, pan=0.08, jit=4)
        r.log("whistle", beat, m, dur)
    for beat, note, dur in parse_line(BANJO_LEAD, BPB, BARS, "banjo"):
        m = midi(note)
        strong = abs(beat - round(beat)) < 1e-9
        r.add("banjo", pluck(m, r.vj(0.82 + (0.06 if strong else 0)), r.dur_s(dur), rng, "banjo"), beat, pan=0.15, jit=3)
        r.log("banjo", beat, m, dur)

    prev = None
    prev_g = None
    for st, ln, sym in sp:
        bar = int(st // BPB)
        sec = section(bar)
        root, q, _ = parse_chord(sym)
        low = min([m for m in range(40, 52) if m % 12 == root], key=lambda m: abs(m - 45))
        fifth = low + 7 if low + 7 <= 55 else low - 5
        gv = voicing(sym, midi("G3"), midi("G4"), 4, prev_g)
        prev_g = gv
        # guitar boom-chick
        for k in range(int(ln)):
            if k % 2 == 0:
                bn = low if (k == 0) else fifth
                r.add("guitar", pluck(bn, r.vj(0.75), r.dur_s(0.9), rng, "steel"), st + k, pan=-0.3, jit=3)
            else:
                for j, m in enumerate(gv):
                    r.add("guitar", pluck(m, r.vj(0.55 - 0.03 * j), r.dur_s(0.42), rng, "steel"), st + k + 0.008 * j, pan=-0.3, jit=2)
        # upright bass: root and fifth
        bl = low - 12 if low - 12 >= 31 else low
        r.add("bass", bass(bl, r.vj(0.85), r.dur_s(0.9), rng), st, jit=3)
        if ln == 4:
            r.add("bass", bass(fifth - 12 if fifth - 12 >= 31 else fifth, r.vj(0.75), r.dur_s(0.9), rng), st + 2, jit=3)
        # mandolin chops on 2 and 4 (not in the breakdown's first half)
        if sec != "C1":
            mv = voicing(sym, midi("G4"), midi("E5"), 3, prev)
            prev = mv
            for k in range(1, int(ln), 2):
                for j, m in enumerate(mv):
                    r.add("mandolin", pluck(m, r.vj(0.6), 0.06, rng, "mandolin", damp_t60=0.03), st + k + 0.006 * j, pan=0.35, jit=2)
        # banjo forward rolls (accompaniment) when it isn't leading
        if sec in ("A", "A2", "C2"):
            tones = sorted(voicing(sym, midi("G3"), midi("D5"), 3))
            drone = midi("G4")
            roll = [tones[0], tones[1], drone, tones[2], tones[1], drone, tones[0], tones[2]]
            for i in range(int(ln * 4)):
                v = 0.48 if i % 4 == 0 else 0.36
                r.add("banjo", pluck(roll[i % 8], r.vj(v), 0.22, rng, "banjo"), st + i * 0.25, pan=0.15, jit=2)

    for bar in range(BARS):
        sec = section(bar)
        b0 = bar * BPB
        if sec != "C1":
            for k in (0, 2):
                r.add("kick", kick(r.vj(0.6), rng), b0 + k, jit=2)
            for i in range(8):
                v = 0.55 if i % 2 else 0.32
                r.add("washboard", washboard(r.vj(v), rng), b0 + i * 0.5, pan=0.4, jit=3)
        else:
            for k in (1, 3):
                r.add("washboard", washboard(r.vj(0.4), rng), b0 + k, pan=0.4, jit=3)
