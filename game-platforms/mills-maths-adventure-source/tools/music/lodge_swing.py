"""'Cocoa by the Fire' — The Lodge. Cosy brushed swing by the woodfire.

F major, 4/4, 90 BPM, swung 8ths, 24 bars = 64 s.
  A   1-8   vibraphone tune, electric-piano comping, bass in two, brushes
  A'  9-16  the tune again with a turn through F7 / Bbm6; bass walks; celesta sparkles
  B  17-24  bridge: the vibes quote the Island Holiday hook (same key!), then turn home
"""
from instruments import midi, bass
from instruments2 import vibes, rhodes, celesta, snare, brush_swish, hihat
from theory import parse_line, spans, voicing, parse_chord, chord_pcs, is_minor

TITLE = "Cocoa by the Fire"
SLUG = "cocoa-by-the-fire"
BPM, BPB, BARS = 90, 4, 24
SWING = 0.64
SCALE = {5, 7, 9, 10, 0, 2, 4}
LUFS = -17.0

CHORDS = [
    "Fmaj7 Dm7", "Gm7 C7", "Fmaj7 Dm7", "Gm7 C7", "Am7 D7", "Gm7 C7", "Fmaj7 D7", "Gm7 C7",
    "Fmaj7 Dm7", "Gm7 C7", "Fmaj7 F7", "Bbmaj7 Bbm6", "Am7 D7", "Gm7 C7", "F6 D7", "Gm7 C7",
    "Bbmaj7", "Bbm6", "Am7", "D7", "Gm7", "C7", "Fmaj7 D7", "Gm7 C7",
]

VIBES = """
A4:1.5 C5:.5 F5:1 D5:1 | F5:1.5 D5:.5 Bb4:1 G4:1 | A4:.5 C5:.5 E5:.5 G5:.5 F5:1 D5:1 | Bb4:1.5 A4:.5 G4:2 |
C5:1.5 E5:.5 A5:1 F#5:1 | F5:1.5 D5:.5 E5:1 C5:1 | A4:2 F#5:1 D5:1 | r:1 G4:.5 Bb4:.5 E5:1 r:1 |
A4:1.5 C5:.5 D5:1 F5:1 | G5:1.5 F5:.5 E5:1 C5:1 | A5:1.5 G5:.5 Eb5:2 | D5:1.5 F5:.5 Db5:2 |
C5:1.5 A4:.5 F#4:1 A4:1 | Bb4:1.5 D5:.5 E5:1 G5:1 | F5:2 F#5:1 A5:1 | G5:1 F5:.5 D5:.5 E5:1 r:1 |
r:.5 C5:.5 F5:.5 A5:.75 G5:.25 F5:.5 A5:1 | Db5:2 Bb4:1 G4:1 | C5:1.5 E5:.5 G5:2 | F#5:1.5 E5:.5 D5:1 C5:1 |
Bb4:1.5 D5:.5 F5:2 | E5:1.5 G5:.5 Bb5:2 | A5:2 F#5:1 C6:1 | Bb5:1 G5:.5 F5:.5 E5:1 C5:1
"""

MIX = {
    "vibes":   {"db": -17.5, "rev": .22, "eq": [("hp", 180)]},
    "rhodes":  {"db": -22.0, "rev": .18, "eq": [("hp", 140), ("peak", 2500, 1.0, -1.5)]},
    "bass":    {"db": -21.0, "rev": .04, "eq": [("lp", 2000), ("hp", 38)]},
    "brushes": {"db": -30.0, "rev": .12, "eq": [("hp", 800)]},
    "hat":     {"db": -35.0, "rev": .08, "eq": [("hp", 3000)]},
    "celesta": {"db": -28.0, "rev": .30, "eq": [("hp", 400)]},
}
REVERB = {"seconds": 1.8, "rt60": 1.05, "level": 0.45, "dark": 1.3}
MASTER_EQ = [("hp", 35), ("peak", 300, 0.9, -0.5), ("highshelf", 9000, 0.7, -1.5)]


def section(bar):
    return "A" if bar < 8 else "A2" if bar < 16 else "B"


def walk(sp):
    """A walking bass: root on each chord, chord/scale tones between, a
    chromatic approach into the next root. Bars 1-4 are in two (half notes)."""
    out = []
    prev = None
    for i, (st, ln, sym) in enumerate(sp):
        root_pc, q, _ = parse_chord(sym)
        nxt = sp[(i + 1) % len(sp)][2]
        npc = parse_chord(nxt)[0]
        root = min([m for m in range(31, 46) if m % 12 == root_pc], key=lambda m: abs(m - (prev if prev else 38)))
        nroot = min([m for m in range(31, 46) if m % 12 == npc], key=lambda m: abs(m - root))
        bar = int(st // BPB)
        if bar < 4:
            if ln == 4:
                out += [(st, root, 1.9), (st + 2, root + 7 if root + 7 < 48 else root - 5, 1.9)]
            else:
                out += [(st, root, 1.9)]
            prev = root
            continue
        third = root + (3 if is_minor(sym) else 4)
        fifth = root + 7
        appr = nroot - 1 if nroot > root else nroot + 1
        if ln == 4:
            line = [root, third, fifth, appr]
        else:
            line = [root, appr]
        for k, m in enumerate(line):
            out.append((st + k, m, 0.92))
        prev = line[-1]
    return out


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    for beat, note, dur in parse_line(VIBES, BPB, BARS, "vibes"):
        m = midi(note)
        strong = abs(beat - round(beat)) < 1e-9
        r.add("vibes", vibes(m, r.vj(0.66 + (0.08 if strong else 0)), r.dur_s(dur) * 0.95, rng), beat, pan=0.15, jit=6)
        r.log("vibes", beat, m, dur)

    prev = None
    for st, ln, sym in sp:
        vc = voicing(sym, midi("E3"), midi("D5"), 3, prev)
        prev = vc
        hits = [(0.0, 0.9, 0.62)] if ln == 2 else [(0.0, 1.2, 0.62), (2.5, 0.9, 0.5)]
        for off, d, v in hits:
            for j, m in enumerate(vc):
                r.add("rhodes", rhodes(m, r.vj(v), r.dur_s(d), rng), st + off + 0.004 * j, pan=-0.25, jit=6)

    for beat, m, dur in walk(sp):
        v = 0.82 if abs(beat % 2) < 1e-9 else 0.7
        r.add("bass", bass(m, r.vj(v), r.dur_s(dur), rng), beat, jit=5)

    for bar in range(BARS):
        b0 = bar * BPB
        for k in (0, 2):
            r.add("brushes", brush_swish(r.vj(0.55), rng, r.dur_s(1.6)), b0 + k, pan=0.15)
        for k in (1, 3):
            r.add("brushes", snare(r.vj(0.62), rng, "brush"), b0 + k, pan=0.15, jit=4)
            r.add("hat", hihat(r.vj(0.45), rng), b0 + k, pan=0.3, jit=3)
        if section(bar) != "A":
            for k in (1.5, 3.5):                      # a ghosted swung tap
                r.add("brushes", snare(r.vj(0.3), rng, "brush"), b0 + k, pan=0.15, jit=4)
    # celesta sparkles in A' and B (end-of-phrase twinkles)
    for bar, notes in ((9, ["A5", "C6", "E6"]), (11, ["Bb5", "D6", "F6"]), (15, ["G5", "Bb5", "E6"]),
                       (19, ["F#5", "A5", "D6"]), (23, ["Bb5", "E6", "G6"])):
        for k, n in enumerate(notes):
            r.add("celesta", celesta(midi(n), 0.5, 0.3, rng), bar * BPB + 2.5 + k * 0.5, pan=0.35)
