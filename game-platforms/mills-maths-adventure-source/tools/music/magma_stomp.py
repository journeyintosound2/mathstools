"""'Molten Stomp' — Magma Multiples. A bouncy volcano romp.

D minor (harmonic: the A7), 4/4, 120 BPM, 32 bars = 64 s.
  A   1-8   brass-stab hook over tuba oom-pah, bubbling marimba 16ths, taiko stomps
  A'  9-16  the hook again with handclaps; a rising arpeggio hands over to…
  B  17-24  a heroic horn tune in F major; taiko in half time
  C  25-32  breakdown: log drums + marimba quote the Island Holiday hook in minor,
            a low drone; then horns swell, a timpani roll and taiko build back in
"""
import numpy as np
from instruments import midi, marimba, shaker
from instruments2 import brass, taiko, log_drum, timpani, clap, drone
from theory import parse_line, spans, voicing, parse_chord, chord_pcs

TITLE = "Molten Stomp"
SLUG = "molten-stomp"
BPM, BPB, BARS = 120, 4, 32
SCALE = {2, 4, 5, 7, 9, 10, 0, 1}
LUFS = -16.0

CHORDS = [
    "Dm", "Dm", "Bb", "A7", "Dm", "Dm", "Gm A7", "Dm",
    "Dm", "Dm", "Bb", "A7", "Dm", "F", "Gm A7", "Dm",
    "F", "C", "Dm", "Bb", "F", "C", "Gm", "A7",
    "Dm", "Dm", "Bb", "Bb", "Gm", "Gm", "A7", "A7",
]

HOOK = [
    "D5:.5 r:.25 D5:.25 F5:.5 A5:.5 r:.5 G5:.25 F5:.25 D5:.5 A4:.5",
    "F5:.5 E5:.25 D5:.25 A4:1 r:2",
    "D5:.5 r:.25 D5:.25 F5:.5 Bb5:.5 r:.5 A5:.25 G5:.25 F5:.5 D5:.5",
    "E5:.5 C#5:.25 A4:.25 E5:1 r:2",
    "D5:.5 r:.25 D5:.25 F5:.5 A5:.5 r:.5 G5:.25 F5:.25 D5:.5 A4:.5",
    "A5:.5 G5:.25 F5:.25 D5:1 r:2",
    "G5:.5 Bb5:.5 D5:.5 G5:.5 A5:.5 G5:.25 F5:.25 E5:.5 C#5:.5",
    "D5:.5 r:.5 A4:.5 D5:.5 r:2",
]
HOOK2 = HOOK[:5] + ["A5:.5 G5:.25 F5:.25 C5:1 r:2", HOOK[6], "D5:.5 F5:.5 A5:.5 D6:.5 r:2"]
BRASS = " | ".join(HOOK + HOOK2 + ["r:4"] * 16)

HORN = " | ".join(["r:4"] * 16 + [
    "A4:2 C5:1 F5:1", "E5:2 G4:1 C5:1", "D5:1.5 E5:.5 F5:1 A5:1", "F5:3 D5:1",
    "A4:2 C5:1 F5:1", "G5:2 E5:1 C5:1", "D5:1.5 C5:.5 Bb4:1 G4:1", "A4:2 C#5:1 E5:1",
] + ["r:4"] * 4 + ["G4:2 Bb4:2", "D5:2 G5:2", "E5:2 G5:2", "A5:4"])

MAR_LEAD = " | ".join(["r:4"] * 24 + [
    "r:.5 A4:.5 D5:.5 F5:.75 E5:.25 D5:.5 F5:1", "A5:.75 G5:.25 F5:.5 D5:1 r:1.5",
    "r:.5 Bb4:.5 D5:.5 F5:.75 E5:.25 D5:.5 F5:1", "D6:.75 C6:.25 Bb5:.5 F5:1 r:1.5",
] + ["r:4"] * 4)

MIX = {
    "brass":   {"db": -17.0, "rev": .20, "eq": [("hp", 180), ("peak", 3000, 1.0, -1.0)]},
    "horn":    {"db": -19.0, "rev": .28, "eq": [("hp", 150), ("lp", 6000)]},
    "marimba": {"db": -21.5, "rev": .18, "eq": [("hp", 140)]},
    "tuba":    {"db": -20.5, "rev": .06, "eq": [("hp", 35), ("lp", 2500)]},
    "taiko":   {"db": -22.0, "rev": .14, "eq": [("hp", 35)]},
    "logs":    {"db": -24.0, "rev": .15, "eq": [("hp", 120)]},
    "shaker":  {"db": -31.0, "rev": .06},
    "claps":   {"db": -27.0, "rev": .18, "eq": [("hp", 400)]},
    "timpani": {"db": -25.0, "rev": .25, "eq": [("hp", 40)]},
    "drone":   {"db": -31.0, "rev": .25, "eq": [("hp", 70), ("lp", 1200)]},
}
REVERB = {"seconds": 2.4, "rt60": 1.5, "level": 0.5}


def section(bar):
    return ["A", "A2", "B", "C"][bar // 8]


ARP = [0, 1, 2, 1, 0, 1, 2, 3, 0, 1, 2, 1, 3, 2, 1, 2]


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    for name, text, stem, kind, vel in (("brass", BRASS, "brass", "stab", 0.85), ("horn", HORN, "horn", "horn", 0.75)):
        for beat, note, dur in parse_line(text, BPB, BARS, name):
            m = midi(note)
            strong = abs(beat - round(beat)) < 1e-9
            d = r.dur_s(dur) * (0.8 if kind == "stab" and dur <= 0.5 else 0.95)
            v = r.vj(vel + (0.06 if strong else 0))
            r.add(stem, brass(m, v, d, rng, kind), beat, pan=0.1 if stem == "brass" else -0.15, jit=3)
            r.add(stem, brass(m - 12 if stem == "brass" else m + 7 - 12, v * 0.55, d, rng, kind), beat, pan=-0.2, jit=3)
            r.log(stem, beat, m, dur)
    for beat, note, dur in parse_line(MAR_LEAD, BPB, BARS, "marimba"):
        m = midi(note)
        r.add("marimba", marimba(m, r.vj(0.82), r.dur_s(dur), rng), beat, pan=0.25, jit=3)
        r.log("marimba", beat, m, dur)

    prev = None
    for st, ln, sym in sp:
        bar = int(st // BPB)
        sec = section(bar)
        root, q, _ = parse_chord(sym)
        # tuba oom-pah: root / fifth, bouncy staccato
        rm = min([m for m in range(38, 50) if m % 12 == root], key=lambda m: abs(m - 43))
        fifth = rm + 7 if rm + 7 <= 52 else rm - 5
        steps = [(0, rm), (1, fifth), (2, rm), (3, fifth)] if ln == 4 else [(0, rm), (1, fifth)]
        if sec == "C" and bar < 28:
            steps = [(0, rm)] + ([(2, fifth)] if ln == 4 else [])
        for k, m in steps:
            r.add("tuba", brass(m, r.vj(0.8 if k % 2 == 0 else 0.62), r.dur_s(0.42 if sec != "C" else 1.4), rng, "tuba"), st + k, jit=3)
        # marimba bubbling ostinato
        vc = voicing(sym, midi("D4"), midi("D5"), 3, prev)
        prev = vc
        tones = sorted(vc) + [sorted(vc)[0] + 12]
        if sec in ("A", "A2", "B"):
            n16 = int(ln * 4)
            for i in range(n16):
                if sec == "B" and i % 2:
                    continue
                m = tones[ARP[i % 16]]
                acc = 0.62 if i % 4 == 0 else 0.5 if i % 2 == 0 else 0.4
                r.add("marimba", marimba(m, r.vj(acc * (0.8 if sec == "B" else 1.0)), 0.2, rng), st + i * 0.25, pan=0.3, jit=3)
        elif sec == "C" and bar >= 28:
            for i in range(int(ln * 2)):
                r.add("marimba", marimba(tones[i % 4], r.vj(0.45 + 0.04 * (bar - 28)), 0.25, rng), st + i * 0.5, pan=0.3, jit=3)
        if sec == "C":
            r.add("drone", drone([midi("D2"), midi("A2")] if bar < 28 else [rm - 12, rm - 5], 0.6, r.dur_s(ln), rng), st)

    for bar in range(BARS):
        sec = section(bar)
        b0 = bar * BPB
        # taiko
        if sec in ("A", "A2"):
            pat = {0: 1.0, 3: 0.6, 8: 0.9, 10: 0.55}
        elif sec == "B":
            pat = {0: 0.9, 8: 0.7}
        elif bar >= 30:
            pat = {i: 0.4 + 0.5 * ((bar - 30) * 16 + i) / 32 for i in range(0, 16, 2)}
        else:
            pat = {}
        for s, v in pat.items():
            r.add("taiko", taiko(r.vj(v), rng), b0 + s / 4, jit=3)
        if sec in ("A", "A2"):
            for s in (4, 12):
                r.add("taiko", taiko(r.vj(0.5), rng, ka=True), b0 + s / 4, pan=0.2, jit=3)
        if bar in (7, 15):                                     # a "don-don-doko" fill
            for s, v in ((12, 0.7), (13, 0.6), (14, 0.85), (15, 0.75)):
                r.add("taiko", taiko(r.vj(v), rng, f=72), b0 + s / 4, jit=2)
        # shaker
        step = 1 if sec != "C" else 2
        for i in range(0, 16, step):
            v = 0.5 if i % 4 == 2 else 0.3 if i % 2 == 0 else 0.2
            r.add("shaker", shaker(r.vj(v), rng, 0.06), b0 + i / 4, pan=0.4, jit=3)
        # claps on 2 and 4 in A'
        if sec == "A2":
            for k in (1, 3):
                r.add("claps", clap(r.vj(0.7), rng), b0 + k, pan=-0.1, jit=4)
        # log drums
        if sec == "C" or (sec == "A2" and bar % 2 == 1):
            pat = [0, 2, 5, 7, 10, 12, 13] if sec == "C" else [10, 12, 13]
            for i in pat:
                m = midi("D4") if i in (0, 5, 10, 13) else midi("A4")
                r.add("logs", log_drum(m, r.vj(0.6 if i == 0 else 0.48), rng), b0 + i / 4, pan=-0.3 if m < 64 else 0.1, jit=3)
    # timpani: a hit at each section start and a roll into the top of the loop
    for bar in (0, 8, 16, 24):
        r.add("timpani", timpani(midi("D2") if bar != 16 else midi("F2"), 0.8, rng), bar * BPB)
    for i in range(32):
        v = 0.25 + 0.6 * (i / 31) ** 1.5
        r.add("timpani", timpani(midi("A2"), r.vj(v, 0.03), rng, length=0.6), 31 * BPB + i * 0.125, jit=2)
