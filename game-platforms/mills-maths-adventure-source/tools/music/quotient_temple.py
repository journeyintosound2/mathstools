"""'Hall of the Seal' — the Quotient Temple. A mysterious (but playful) puzzle temple.

D minor with a Phrygian Eb for mystery and the harmonic A7, 4/4, 80 BPM, 24 bars = 72 s.
  A   1-8   a harp ostinato and a sneaky staccato pizzicato motif; the flute enters
  B   9-16  an "aah" choir and a soft heartbeat drum under the flute; the pizzicato
            motif returns
  C  17-24  a music box (celesta) quotes the Island Holiday hook in D minor; the flute
            and pizzicato bring it round to A7 and back to the top
A temple bell marks each section; glockenspiel sparkles mark each "solved" phrase.
"""
from instruments import midi
from instruments2 import wind, pluck, celesta, choir, drone, chime, frame_drum, zills, glock
from theory import parse_line, spans, voicing

TITLE = "Hall of the Seal"
SLUG = "hall-of-the-seal"
BPM, BPB, BARS = 80, 4, 24
SCALE = {2, 3, 4, 5, 7, 9, 10, 0}   # D minor + the Phrygian Eb colour
LUFS = -17.0

CHORDS = [
    "Dm", "Dm", "Eb", "Dm", "Bb", "C", "Dm", "A7",
    "Gm", "Dm", "Bb", "A7", "Gm", "Dm", "Eb", "A7",
    "Dm", "Dm", "Bb", "C", "Gm", "Eb", "A7", "A7",
]

FLUTE = " | ".join(["r:4"] * 4 + [
    "F5:2 D5:1 Bb4:1", "E5:2 G5:1 C5:1", "A5:1.5 G5:.5 F5:1 D5:1", "E5:2 C#5:1 A4:1",
    "D6:2 Bb5:1 G5:1", "A5:2 F5:1 D5:1", "F5:1.5 G5:.5 F5:1 D5:1", "E5:2 G5:1 C#5:1",
    "Bb5:1.5 A5:.5 G5:1 D5:1", "F5:1.5 E5:.5 D5:2", "G5:1.5 F5:.5 Eb5:1 Bb4:1", "A4:1 C#5:1 E5:2",
] + ["r:4"] * 4 + ["D5:1 G5:1 Bb5:2", "G5:1 Bb5:1 Eb6:2", "C#6:2 A5:1 E5:1", "E5:2 C#5:1 A4:1"])

CELESTA = " | ".join(["r:4"] * 16 + [
    "r:.5 A4:.5 D5:.5 F5:.75 E5:.25 D5:.5 F5:1", "A5:2 r:2",
    "r:.5 Bb4:.5 D5:.5 F5:.75 Eb5:.25 D5:.5 F5:1", "G5:2 E5:2",
] + ["r:4"] * 4)

P_A = ["D4:.5 r:.5 F4:.5 r:.5 A4:.5 G4:.5 F4:.5 r:.5", "F4:.5 E4:.5 D4:.5 r:.5 A3:1 r:1",
       "Eb4:.5 r:.5 G4:.5 r:.5 Bb4:.5 A4:.5 G4:.5 r:.5", "F4:.5 E4:.5 D4:.5 r:.5 A3:1 r:1"]
P_B = ["G3:.5 r:.5 Bb3:.5 r:.5 D4:.5 C4:.5 Bb3:.5 r:.5", "F4:.5 E4:.5 D4:.5 r:.5 A3:1 r:1",
       "Eb4:.5 r:.5 G4:.5 r:.5 Bb4:.5 A4:.5 G4:.5 r:.5", "A3:.5 C#4:.5 E4:.5 G4:.5 A4:1 r:1"]
P_C = [P_B[0], P_B[2], "A3:.5 r:.5 C#4:.5 r:.5 E4:.5 G4:.5 A4:.5 r:.5", P_B[3]]
PIZZ = " | ".join(P_A + ["r:4"] * 8 + P_B + ["r:4"] * 4 + P_C)

MIX = {
    "flute":   {"db": -18.0, "rev": .34, "eq": [("hp", 250), ("peak", 2800, 1.0, -1.5)]},
    "celesta": {"db": -19.5, "rev": .34, "eq": [("hp", 250)]},
    "harp":    {"db": -22.0, "rev": .30, "eq": [("hp", 100)]},
    "pizz":    {"db": -21.5, "rev": .22, "eq": [("hp", 100), ("peak", 400, 1.2, 2.0)]},
    "choir":   {"db": -26.0, "rev": .40, "eq": [("hp", 140)]},
    "drone":   {"db": -29.5, "rev": .30, "eq": [("hp", 55), ("lp", 1200)]},
    "chime":   {"db": -26.0, "rev": .45, "eq": [("hp", 300)]},
    "frame":   {"db": -28.0, "rev": .20, "eq": [("hp", 40)]},
    "zills":   {"db": -32.0, "rev": .40, "eq": [("hp", 2000)]},
    "glock":   {"db": -28.0, "rev": .40, "eq": [("hp", 800)]},
}
REVERB = {"seconds": 3.6, "rt60": 2.6, "level": 0.68, "dark": 1.1}
MASTER_EQ = [("hp", 32), ("peak", 320, 0.9, -1.0), ("peak", 5000, 0.8, 0.6)]


def section(bar):
    return "A" if bar < 8 else "B" if bar < 16 else "C"


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    for name, text, stem in (("flute", FLUTE, "flute"), ("celesta", CELESTA, "celesta"), ("pizz", PIZZ, "pizz")):
        for beat, note, dur in parse_line(text, BPB, BARS, name):
            m = midi(note)
            strong = abs(beat - round(beat)) < 1e-9
            if stem == "flute":
                x = wind(m, r.vj(0.68 + (0.05 if strong else 0)), r.dur_s(dur) * 0.95, rng, "flute")
                pan = -0.12
            elif stem == "celesta":
                x = celesta(m, r.vj(0.75), r.dur_s(dur), rng)
                pan = 0.15
            else:
                x = pluck(m, r.vj(0.7 if strong else 0.58), r.dur_s(min(dur, 0.5)), rng, "pizz")
                pan = -0.3
            r.add(stem, x, beat, pan=pan, jit=4)
            r.log(stem, beat, m, dur)

    prev = None
    for st, ln, sym in sp:
        bar = int(st // BPB)
        sec = section(bar)
        vc = sorted(voicing(sym, midi("D3"), midi("A4"), 3, prev))
        prev = vc
        arp = [vc[0], vc[1], vc[2], vc[0] + 12, vc[2] + 12 if vc[2] + 12 <= midi("F5") else vc[1] + 12, vc[0] + 12, vc[2], vc[1]]
        for i in range(int(ln * 2)):
            v = 0.55 if i % 4 == 0 else 0.42
            r.add("harp", pluck(arp[i % 8], r.vj(v * (0.85 if sec == "C" and bar < 20 else 1.0)), 0.5, rng, "harp", ring=True),
                  st + i * 0.5, pan=0.25 - 0.1 * (i % 2), jit=3)
        r.add("drone", drone([midi("D2"), midi("A2")] if sym not in ("Eb", "Bb", "Gm") else [vc[0] - 12, vc[0] - 5], 0.5, r.dur_s(ln), rng), st)
        if sec == "B" or bar >= 20:
            r.add("choir", choir([m + 12 for m in vc], 0.55, r.dur_s(ln), rng, vowel="ah" if sec == "B" else "oo"), st)
        if sec == "B" or bar >= 20:
            r.add("frame", frame_drum(r.vj(0.7), rng, f=62), st, jit=3)
            r.add("frame", frame_drum(r.vj(0.45), rng, f=62), st + 0.5, jit=3)
    for bar in (0, 8, 16):
        r.add("chime", chime(midi("D5"), 0.7, rng, 3.5), bar * BPB, pan=0.0)
        r.add("zills", zills(0.5, rng), bar * BPB + 2, pan=0.35)
    for bar, notes in ((3, ["A5", "D6", "F6"]), (7, ["C#6", "E6", "A6"]), (11, ["C#6", "E6", "A6"]),
                       (15, ["A5", "C#6", "E6"]), (19, ["E6", "G6", "C7"])):
        for k, n in enumerate(notes):
            r.add("glock", glock(midi(n), 0.45, 0.4, rng), bar * BPB + 2.5 + k * 0.5, pan=0.35)
