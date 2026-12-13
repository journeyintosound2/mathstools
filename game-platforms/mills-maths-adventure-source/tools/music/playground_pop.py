"""'Recess Rush' — the Retrieval Practice Playground. Sunny indie-pop for a
hillside high school by the harbour.

D major, 4/4, 120 BPM, 32 bars = 64 s.
  Chorus  1-8   glockenspiel hook, offbeat guitar stabs, driving bass, claps on 2 and 4
  Verse   9-16  lighter: muted 8th-note guitar arpeggios, rim clicks, a sparse glock line
  Chorus 17-24  the hook again, doubled by whistling
  Bridge 25-32  a soft "ding-dong" school chime, the glock quotes the Island Holiday hook
                over Bm7, hats + claps only; then the kick builds and a snare roll
                launches the loop back into the chorus
"""
from instruments import midi, bass, kick
from instruments2 import glock, wind, pluck, rhodes, snare, hihat, clap, chime
from theory import parse_line, spans, voicing, parse_chord

TITLE = "Recess Rush"
SLUG = "recess-rush"
BPM, BPB, BARS = 120, 4, 32
SCALE = {2, 4, 6, 7, 9, 11, 1}
LUFS = -16.0

CHORDS = [
    "D", "A", "Bm", "G", "D", "A", "G A", "D",
    "Bm", "G", "D", "A", "Bm", "G", "Em", "A",
    "D", "A", "Bm", "G", "D", "A", "G A", "D",
    "Bm", "F#m", "G", "D", "Bm", "F#m", "Em", "A",
]

CHORUS = ("F#5:.5 A5:.5 D6:.5 A5:.5 F#5:1 E5:.5 D5:.5 | E5:1 C#6:.5 B5:.5 A5:2 | D6:.5 C#6:.5 B5:1 F#5:1 D5:1 | "
          "G5:1.5 A5:.5 B5:2 | F#5:.5 A5:.5 D6:.5 A5:.5 F#6:1 E6:.5 D6:.5 | C#6:1 E6:.5 C#6:.5 A5:2 | "
          "B5:1 D6:1 C#6:1 E6:1 | D6:2 r:2")
VERSE = ("r:1 F#5:.5 B5:.5 D6:1 B5:1 | r:1 G5:.5 B5:.5 D6:1 B5:1 | r:1 F#5:.5 A5:.5 D6:.5 E6:.5 D6:1 | C#6:2 A5:2 | "
         "r:1 F#5:.5 B5:.5 D6:1 F#6:1 | r:1 G5:.5 B5:.5 D6:1 G6:1 | E6:1.5 D6:.5 B5:1 G5:1 | A5:1 C#6:1 E6:2")
BRIDGE = ("r:.5 A5:.5 D6:.5 F#6:.75 E6:.25 D6:.5 F#6:1 | C#6:2 r:2 | r:.5 B5:.5 D6:.5 G6:.75 F#6:.25 E6:.5 D6:1 | "
          "F#6:2 r:2 | r:4 | r:4 | r:2 G6:1 E6:1 | C#6:1 E6:1 A5:2")
GLOCK = " | ".join([CHORUS, VERSE, CHORUS, BRIDGE])
WHISTLE = " | ".join(["r:4"] * 16 + [CHORUS] + ["r:4"] * 8)

MIX = {
    "glock":   {"db": -18.5, "rev": .22, "eq": [("hp", 500)]},
    "whistle": {"db": -21.5, "rev": .22, "eq": [("hp", 300)]},
    "guitar":  {"db": -23.0, "rev": .14, "echo": .08, "eq": [("hp", 150), ("peak", 2200, 1.0, 1.5)]},
    "rhodes":  {"db": -24.0, "rev": .16, "eq": [("hp", 150)]},
    "bass":    {"db": -19.5, "rev": .02, "eq": [("lp", 2600), ("hp", 38)]},
    "kick":    {"db": -21.0, "rev": .0, "eq": [("hp", 35)]},
    "snare":   {"db": -23.5, "rev": .16, "eq": [("hp", 150)]},
    "hats":    {"db": -30.0, "rev": .05, "eq": [("hp", 4000)]},
    "claps":   {"db": -26.0, "rev": .18, "eq": [("hp", 400)]},
    "chime":   {"db": -27.0, "rev": .35, "eq": [("hp", 400)]},
}
REVERB = {"seconds": 1.9, "rt60": 1.1, "level": 0.42}
ECHO = {"beats": 0.75, "taps": (.3, .16), "lp": 3500, "hp": 500}


def section(bar):
    return ["CH", "V", "CH2", "BR"][bar // 8]


def compose(r):
    rng = r.rng
    sp = spans(CHORDS, BPB)
    for beat, note, dur in parse_line(GLOCK, BPB, BARS, "glock"):
        m = midi(note)
        sec = section(int(beat // BPB))
        strong = abs(beat - round(beat)) < 1e-9
        v = r.vj((0.7 if sec == "V" else 0.8) + (0.06 if strong else 0))
        r.add("glock", glock(m + 12, v, r.dur_s(dur), rng), beat, pan=0.15, jit=3)
        r.log("glock", beat, m, dur)
    for beat, note, dur in parse_line(WHISTLE, BPB, BARS, "whistle"):
        m = midi(note)
        r.add("whistle", wind(m, r.vj(0.68), r.dur_s(dur) * 0.92, rng, "whistle"), beat, pan=-0.12, jit=4)

    prev_g, prev_r, prev_b = None, None, None
    for st, ln, sym in sp:
        bar = int(st // BPB)
        sec = section(bar)
        root, q, _ = parse_chord(sym)
        gv = sorted(voicing(sym, midi("E3"), midi("E4"), 4, prev_g))
        prev_g = gv
        rv = voicing(sym, midi("F#3"), midi("D5"), 3, prev_r)
        prev_r = rv
        rm = min([m for m in range(38, 50) if m % 12 == root], key=lambda m: abs(m - (prev_b or 43)))
        prev_b = rm
        # guitar
        if sec in ("CH", "CH2"):
            for k in range(int(ln)):
                for j, m in enumerate(gv):
                    for det, pan in ((0, -0.4), (6, 0.4)):
                        r.add("guitar", pluck(m, r.vj(0.6), 0.12, rng, "eguitar", damp_t60=0.04) * (0.6 if det else 1.0),
                              st + k + 0.5 + 0.006 * j + det * 0.001, pan=pan, jit=2)
        elif sec == "V":
            arp = [gv[0], gv[2], gv[1], gv[3], gv[2], gv[1], gv[3], gv[2]]
            for i in range(int(ln * 2)):
                r.add("guitar", pluck(arp[i % 8], r.vj(0.55 if i % 2 == 0 else 0.45), 0.16, rng, "eguitar", damp_t60=0.05),
                      st + i * 0.5, pan=-0.35, jit=2)
        else:
            arp = [gv[0], gv[1], gv[2], gv[3], gv[2], gv[1]]
            for i in range(int(ln * 2)):
                r.add("guitar", pluck(arp[i % 6], r.vj(0.45), 0.5, rng, "eguitar", ring=True), st + i * 0.5, pan=-0.35, jit=2)
        # electric piano
        if sec in ("CH", "CH2"):
            hits = [(0, 1.2, 0.55), (2.5, 1.3, 0.5)] if ln == 4 else [(0, 1.0, 0.55)]
        else:
            hits = [(0, ln - 0.1, 0.48)]
        for off, d, v in hits:
            for j, m in enumerate(rv):
                r.add("rhodes", rhodes(m, r.vj(v), r.dur_s(d), rng), st + off + 0.004 * j, pan=0.25, jit=3)
        # bass
        if sec in ("CH", "CH2"):
            for i in range(int(ln * 2)):
                m = rm + (12 if i % 4 == 3 else 0)
                r.add("bass", bass(m, r.vj(0.8 if i % 2 == 0 else 0.68), r.dur_s(0.42), rng), st + i * 0.5, jit=2)
        elif sec == "V":
            line = [rm, rm, rm + 7, rm + (12 if rm + 12 < 55 else 0)]
            for k in range(int(ln)):
                r.add("bass", bass(line[k], r.vj(0.78), r.dur_s(0.85), rng), st + k, jit=2)
        else:
            if bar < 30:
                r.add("bass", bass(rm, r.vj(0.75), r.dur_s(ln * 0.95), rng), st, jit=2)
            else:
                for i in range(int(ln * 2)):
                    r.add("bass", bass(rm, r.vj(0.6 + 0.03 * i), r.dur_s(0.42), rng), st + i * 0.5, jit=2)

    for bar in range(BARS):
        sec = section(bar)
        b0 = bar * BPB
        if sec in ("CH", "CH2"):
            kicks = [(0, .9), (1.5, .55), (2, .85), (3.5, .45)]
            for k in (1, 3):
                r.add("snare", snare(r.vj(0.75), rng), b0 + k, pan=0.05, jit=2)
                r.add("claps", clap(r.vj(0.6), rng), b0 + k + 0.01, pan=-0.1, jit=3)
        elif sec == "V":
            kicks = [(0, .85), (2, .75), (2.5, .4)]
            for k in (1, 3):
                r.add("snare", snare(r.vj(0.6), rng, "rim"), b0 + k, pan=0.05, jit=2)
        else:
            kicks = [] if bar < 29 else [(k, .55 + 0.1 * (bar - 29)) for k in range(4)]
            for k in (1, 3):
                r.add("claps", clap(r.vj(0.55), rng), b0 + k, pan=-0.1, jit=3)
        for k, v in kicks:
            r.add("kick", kick(r.vj(v), rng), b0 + k, jit=2)
        for i in range(8):
            open_ = sec in ("CH", "CH2") and i == 7
            v = (0.55 if i % 2 == 0 else 0.4) * (0.75 if sec == "V" else 1.0)
            r.add("hats", hihat(r.vj(v), rng, open_=open_), b0 + i * 0.5, pan=0.35, jit=2)
    # the bridge's school chime, and the snare roll back into the chorus
    for k, (n, v) in enumerate((("F#6", 0.6), ("D6", 0.55))):
        r.add("chime", chime(midi(n), v, rng, 2.2), 24 * BPB + k * 1.0, pan=0.0)
    for i in range(16):
        r.add("snare", snare(r.vj(0.3 + 0.55 * i / 15), rng), 31 * BPB + i * 0.25, pan=0.05)
