"""'Caravan of Times' — the Timestable Temple (Sunstone Desert). A bazaar caravan groove.

Maqam Hijaz on D (D Eb F# G A Bb C — the Eb-F# step gives the desert colour),
4/4, 100 BPM, 32 bars = 76.8 s. The darbuka plays MAQSUM (doum-tek-.-tek-doum-.-tek-.),
the classic rhythm of the region; riq jingles, a frame drum, a soft D/A drone.
  A   1-8   the ney (reed flute) sings; oud strums on the teks; qanun sparkles
  A'  9-16  the oud takes the tune (tremolo on long notes); frame drum joins
  B  17-24  over Gm / Cm / Eb: the ney soars, qanun runs answer at the phrase ends
  C  25-32  the ney recasts the Island Holiday hook in Hijaz (A D F# Eb D F#); a
            darbuka solo over the drone; the oud and ney bring it home
"""
from instruments import midi, bass
from instruments2 import wind, pluck, darbuka, riq, frame_drum, zills, drone
from theory import parse_line, spans, voicing, parse_chord

TITLE = "Caravan of Times"
SLUG = "caravan-of-times"
BPM, BPB, BARS = 100, 4, 32
SCALE = {2, 3, 6, 7, 9, 10, 0}
LUFS = -16.0

CHORDS = [
    "D", "D", "Eb", "D", "Cm", "Cm", "Eb", "D",
    "D", "D", "Eb", "D", "Gm", "Cm", "Eb", "D",
    "Gm", "Gm", "Cm", "D", "Gm", "Cm", "Eb", "D",
    "D", "D", "D", "D", "Eb", "Eb", "Cm", "D",
]

NEY = " | ".join([
    "D5:1.5 Eb5:.5 F#5:1.5 Eb5:.5", "D5:2 A4:1 D5:1", "G5:1 Bb5:.5 G5:.5 Eb5:2", "F#5:1.5 G5:.5 F#5:1 D5:1",
    "Eb5:1 G5:.5 Eb5:.5 C5:2", "Eb5:.5 D5:.5 C5:1 Eb5:1 G5:1", "Bb5:1.5 A5:.5 G5:1 Eb5:1", "F#5:.5 Eb5:.5 D5:3",
] + ["r:4"] * 8 + [
    "D6:2 Bb5:1 G5:1", "Bb5:1.5 A5:.5 G5:2", "Eb6:2 C6:1 G5:1", "F#5:3 r:1",
    "G5:1 Bb5:1 D6:2", "C6:1.5 Bb5:.5 G5:1 Eb5:1", "G5:1 Bb5:1 Eb6:2", "D6:2 r:2",
    "r:.5 A4:.5 D5:.5 F#5:.75 Eb5:.25 D5:.5 F#5:1", "A5:2 r:2", "r:.5 A4:.5 D5:.5 F#5:.75 G5:.25 A5:.5 D6:1", "r:4",
    "r:4", "r:4", "r:2 G5:1 Eb5:1", "F#5:1.5 Eb5:.5 D5:2",
])

OUD = " | ".join(["r:4"] * 8 + [
    "A4:.5 D5:.5 F#5:.5 G5:.5 A5:.5 G5:.5 F#5:.5 Eb5:.5", "D5:2 r:.5 A4:.5 D5:1",
    "Bb4:.5 Eb5:.5 G5:.5 Bb5:.5 G5:1 Eb5:1", "F#5:1.5 Eb5:.5 D5:1 A4:1",
    "G5:1 Bb5:.5 G5:.5 D5:2", "C5:1 Eb5:.5 G5:.5 C6:2", "Bb5:1.5 A5:.5 G5:1 Eb5:1", "D5:1 A4:1 D5:2",
] + ["r:4"] * 16)

MIX = {
    "ney":     {"db": -18.0, "rev": .30, "eq": [("hp", 220), ("peak", 3000, 1.0, -1.0)]},
    "oud":     {"db": -20.0, "rev": .20, "eq": [("hp", 90), ("peak", 250, 1.0, 2.0), ("peak", 1800, 1.2, 1.5)]},
    "qanun":   {"db": -24.0, "rev": .25, "eq": [("hp", 250)]},
    "bass":    {"db": -21.5, "rev": .03, "eq": [("lp", 1800), ("hp", 38)]},
    "drone":   {"db": -30.0, "rev": .25, "eq": [("hp", 60), ("lp", 1500)]},
    "darbuka": {"db": -21.5, "rev": .14},
    "riq":     {"db": -29.0, "rev": .10, "eq": [("hp", 2500)]},
    "frame":   {"db": -25.0, "rev": .15, "eq": [("hp", 40)]},
    "zills":   {"db": -31.0, "rev": .30, "eq": [("hp", 2000)]},
}
REVERB = {"seconds": 2.2, "rt60": 1.4, "level": 0.5}

MAQSUM = {0: ("doum", .9), 2: ("tek", .7), 4: ("ka", .3), 6: ("tek", .62), 8: ("doum", .85), 10: ("ka", .3),
          12: ("tek", .68), 14: ("ka", .32)}
BALADI = {0: ("doum", .9), 2: ("doum", .7), 4: ("ka", .3), 6: ("tek", .62), 8: ("doum", .85), 10: ("ka", .3),
          12: ("tek", .68), 14: ("ka", .32)}


def section(bar):
    return "A" if bar < 8 else "A2" if bar < 16 else "B" if bar < 24 else ("C1" if bar < 28 else "C2")


def tremolo(r, stem, m, beat, dur, vel, kind, pan):
    """Oud / qanun players sustain a long note by rapid re-plucking."""
    n = int(dur * 4)
    for i in range(n):
        v = vel * (0.95 if i == 0 else 0.55 + 0.08 * ((i % 2) == 0))
        r.add(stem, pluck(m, r.vj(v, 0.03), 0.2, r.rng, kind), beat + i * 0.25, pan=pan, jit=2)


def hijaz_run(r, beat, start, length, down=False, vel=0.55):
    sc = [m for m in range(midi("D4"), midi("D7")) if m % 12 in SCALE]
    i = sc.index(midi(start))
    for k in range(length):
        m = sc[i - k] if down else sc[i + k]
        r.add("qanun", pluck(m, r.vj(vel * (0.8 + 0.2 * (k % 2 == 0))), 0.18, r.rng, "qanun"), beat + k * 0.25, pan=0.35, jit=2)


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    for beat, note, dur in parse_line(NEY, BPB, BARS, "ney"):
        m = midi(note)
        strong = abs(beat - round(beat)) < 1e-9
        r.add("ney", wind(m, r.vj(0.72 + (0.05 if strong else 0)), r.dur_s(dur) * 0.95, rng, "ney"), beat, pan=-0.12, jit=5)
        r.log("ney", beat, m, dur)
    for beat, note, dur in parse_line(OUD, BPB, BARS, "oud"):
        m = midi(note)
        r.log("oud", beat, m, dur)
        if dur >= 1.5:
            tremolo(r, "oud", m, beat, dur, 0.8, "oud", 0.15)
        else:
            r.add("oud", pluck(m, r.vj(0.8), r.dur_s(dur), rng, "oud"), beat, pan=0.15, jit=3)

    prev = None
    for st, ln, sym in sp:
        bar = int(st // BPB)
        sec = section(bar)
        root, q, _ = parse_chord(sym)
        rm = min([m for m in range(38, 50) if m % 12 == root], key=lambda m: abs(m - 40))
        # bass on the doums
        for off in (0, 2):
            r.add("bass", bass(rm, r.vj(0.8 if off == 0 else 0.65), r.dur_s(1.2), rng), st + off, jit=3)
        vc = sorted(voicing(sym, midi("D4"), midi("D5"), 3, prev))
        prev = vc
        # oud strums on the teks (when it isn't singing)
        if sec in ("A", "B", "C1"):
            for s in (2, 6, 12):
                for j, m in enumerate(vc):
                    r.add("oud", pluck(m - 12, r.vj(0.5 - 0.04 * j), 0.18, rng, "oud"), st + s / 4 + 0.007 * j, pan=0.15, jit=2)
        # qanun: sparkling broken chords in A, tremolo in C2
        if sec == "A":
            for i, ti in enumerate((0, 1, 2, 1)):
                r.add("qanun", pluck(vc[ti] + 12, r.vj(0.45), 0.3, rng, "qanun"), st + 1 + i * 0.5, pan=0.35, jit=2)
        if sec == "C2" and bar >= 30:
            tremolo(r, "qanun", vc[-1] + 12, st, ln, 0.45, "qanun", 0.35)
        # the drone
        r.add("drone", drone([midi("D2"), midi("A2")], 0.55 if sec != "C1" else 0.75, r.dur_s(ln), rng), st)
    # qanun runs at the B-section phrase ends
    hijaz_run(r, 19 * BPB + 3.0, "D5", 4)
    hijaz_run(r, 23 * BPB + 2.0, "D6", 8, down=True)
    hijaz_run(r, 7 * BPB + 2.0, "A4", 8)

    for bar in range(BARS):
        sec = section(bar)
        b0 = bar * BPB
        pat = BALADI if sec == "B" else MAQSUM
        for s, (kind, v) in pat.items():
            r.add("darbuka", darbuka(kind, r.vj(v), rng), b0 + s / 4, pan=-0.2 if kind == "doum" else 0.1, jit=3)
        if sec == "C1" and bar >= 26:                          # solo fills
            for s in (1, 3, 5, 7, 9, 11, 13, 15):
                r.add("darbuka", darbuka("ka" if s % 4 == 1 else "tek", r.vj(0.35 + 0.02 * s), rng), b0 + s / 4, pan=0.1, jit=2)
        if bar in (7, 15, 23, 31):
            for s in (12, 13, 14, 15):
                r.add("darbuka", darbuka("tek", r.vj(0.5 + 0.08 * (s - 12)), rng), b0 + s / 4, pan=0.1, jit=2)
        for s in (2, 6, 10, 14):
            r.add("riq", riq(r.vj(0.55 if s in (2, 10) else 0.42), rng), b0 + s / 4, pan=0.4, jit=3)
        if sec in ("A2", "B", "C2"):
            r.add("frame", frame_drum(r.vj(0.75), rng), b0, jit=3)
        if bar % 8 == 0:
            r.add("zills", zills(0.6, rng), b0, pan=0.3)
            r.add("zills", zills(0.45, rng), b0 + 0.5, pan=0.3)
