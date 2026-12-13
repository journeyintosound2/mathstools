"""'Island Holiday' — Number Island theme. F major, 100 BPM, 4/4, 32 bars.

Form (so a long stay on the island doesn't wear thin):
  A  1-8   steel-pan hook over the full calypso groove
  A' 9-16  the hook answered and varied, marimba fills in the gaps
  B 17-24  bridge: the marimba sings, a warm pad, the pan rests
  C 25-32  breakdown: reggae-style off-beat uke, echoing pan fragments, no kick
           (bars 25-28), then the groove rebuilds and turns around into bar 1.

Melody syntax: "A5:.75" = note A5 for 0.75 beats, "r:.5" = rest. Bars are
separated by '|'. parse() asserts every bar adds up to exactly 4 beats.
"""

BPM = 100
BEATS_PER_BAR = 4
BARS = 32
KEY = "F major"

# Harmony, one entry per bar ("Gm7 C7" = two beats each).
CHORDS = [
    # A
    "F", "F", "Bb", "C7", "F", "Dm", "Gm C7", "F",
    # A'
    "F", "F", "Bb", "C7", "Dm", "Gm", "C7", "F",
    # B
    "Bb", "C", "Am", "Dm", "Bb", "C", "Gm7", "C7",
    # C
    "F", "Dm", "Bb", "C7", "F", "Dm", "Gm7 C7", "F C7",
]

PAN = """
r:.5 C5:.5 F5:.5 A5:.75 G5:.25 F5:.5 A5:1 |
C6:.75 A5:.25 C6:.5 D6:1 C6:.5 A5:.5 r:.5 |
Bb5:.75 A5:.25 G5:.5 F5:.5 G5:1 D5:1 |
E5:.5 G5:.5 Bb5:.75 A5:.25 G5:1.5 r:.5 |
r:.5 C5:.5 F5:.5 A5:.75 G5:.25 A5:.5 C6:1 |
D6:.75 C6:.25 A5:.5 F5:1 A5:.5 D5:1 |
Bb5:.5 A5:.5 G5:.5 F5:.5 E5:.5 G5:.5 Bb5:.5 A5:.5 |
F5:1.5 r:2.5 |
r:.5 C5:.5 F5:.5 A5:.75 G5:.25 F5:.5 A5:1 |
C6:.5 D6:.5 C6:.5 A5:.75 G5:.25 F5:1.5 |
D6:.75 C6:.25 Bb5:.5 A5:.5 Bb5:.5 D6:1.5 |
C6:.75 Bb5:.25 G5:.5 E5:.5 G5:1 C5:1 |
r:.5 D5:.5 F5:.5 A5:.75 G5:.25 F5:.5 E5:.5 D5:.5 |
G5:.75 F5:.25 G5:.5 Bb5:1 A5:.5 G5:1 |
E5:.5 F5:.5 G5:.5 Bb5:.5 C6:.5 Bb5:.5 G5:.5 E5:.5 |
F5:2 r:2 |
r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 |
r:1 A5:.5 C6:.5 A5:1 r:1 |
r:1 F5:.5 A5:.5 F5:1 r:1 |
r:1 D6:.5 C6:.5 Bb5:1 r:1 |
r:1 G5:.5 Bb5:.5 E5:1 r:1 |
r:.5 C5:.5 F5:.5 A5:.75 G5:.25 F5:.5 A5:1 |
D6:.75 C6:.25 A5:.5 F5:1 E5:.5 D5:1 |
Bb5:.5 A5:.5 G5:.5 F5:.5 G5:.5 Bb5:.5 C6:.5 E5:.5 |
F5:1 r:3
"""

# Marimba: fills in A/A', the melody in B, soft arpeggios in C.
MARIMBA = """
r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 |
r:1.5 C5:.5 F5:.5 A5:.5 G5:.25 A5:.25 C6:.5 |
r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 |
r:2 A5:.25 G5:.25 F5:.25 D5:.25 C5:.5 E5:.5 |
D5:.5 F5:.5 Bb5:.5 A5:.5 F5:.5 D5:.5 F5:1 |
E5:.5 G5:.5 C6:.5 G5:.5 E5:.5 G5:.5 C6:1 |
C6:.75 A5:.25 E5:.5 C5:.5 E5:.5 A5:.5 G5:.5 E5:.5 |
F5:.75 E5:.25 D5:1 A5:.5 F5:.5 D5:1 |
Bb5:.5 A5:.5 G5:.5 F5:.5 D5:.5 F5:.5 Bb5:1 |
C6:.5 Bb5:.5 G5:.5 E5:.5 C5:.5 E5:.5 G5:1 |
Bb5:.75 A5:.25 G5:.5 F5:.5 D5:1 F5:1 |
E5:.5 G5:.5 Bb5:.5 C6:.5 Bb5:.5 G5:.5 E5:.5 C5:.5 |
F4:.5 A4:.5 C5:.5 A4:.5 F4:.5 A4:.5 C5:.5 A4:.5 |
D4:.5 F4:.5 A4:.5 F4:.5 D4:.5 F4:.5 A4:.5 F4:.5 |
D4:.5 F4:.5 Bb4:.5 F4:.5 D4:.5 F4:.5 Bb4:.5 F4:.5 |
E4:.5 G4:.5 Bb4:.5 G4:.5 E4:.5 G4:.5 C5:.5 Bb4:.5 |
r:4 | r:4 | r:4 |
r:2 C5:.25 D5:.25 E5:.25 G5:.25 Bb5:.5 r:.5
"""

# Re-entrant G-C-E-A ukulele voicings, listed G string -> A string.
UKE_VOICINGS = {
    "F": ["A4", "C4", "F4", "A4"],
    "Bb": ["Bb4", "D4", "F4", "Bb4"],
    "C7": ["G4", "C4", "E4", "Bb4"],
    "C": ["G4", "C4", "E4", "C5"],
    "Dm": ["A4", "D4", "F4", "A4"],
    "Gm": ["G4", "D4", "G4", "Bb4"],
    "Gm7": ["G4", "D4", "F4", "Bb4"],
    "Am": ["A4", "C4", "E4", "A4"],
}

# Pad voicings for the bridge and the start of the breakdown (smooth voice leading).
PAD_VOICINGS = {
    "Bb": ["Bb3", "D4", "F4"], "C": ["C4", "E4", "G4"], "Am": ["A3", "C4", "E4"],
    "Dm": ["A3", "D4", "F4"], "Gm7": ["Bb3", "D4", "F4"], "C7": ["Bb3", "E4", "G4"],
    "F": ["A3", "C4", "F4"], "Gm": ["Bb3", "D4", "G4"],
}

# Bass roots kept between A1 and G#2 so the line never leaps about.
ROOT_PC = {"F": 5, "Bb": 10, "C7": 0, "C": 0, "Dm": 2, "Gm": 7, "Gm7": 7, "Am": 9}
FIFTH_PC = {k: (v + 7) % 12 for k, v in ROOT_PC.items()}


def bass_midi(pc):
    m = 33 + ((pc - 9) % 12)          # A1 (33) .. G#2 (44)
    return m


def parse(text, name):
    bars = [b.strip() for b in text.strip().split("|")]
    events = []
    for i, bar in enumerate(bars):
        pos = 0.0
        for tok in bar.split():
            note, dur = tok.split(":")
            dur = float(dur)
            if note != "r":
                events.append((i * BEATS_PER_BAR + pos, note, dur))
            pos += dur
        assert abs(pos - BEATS_PER_BAR) < 1e-9, f"{name} bar {i + 1} has {pos} beats"
    assert len(bars) == BARS, f"{name} has {len(bars)} bars"
    return events


def chord_spans():
    """[(start_beat, length_beats, symbol), ...] for the whole loop."""
    out = []
    for i, c in enumerate(CHORDS):
        parts = c.split()
        step = BEATS_PER_BAR / len(parts)
        for j, sym in enumerate(parts):
            out.append((i * BEATS_PER_BAR + j * step, step, sym))
    return out


def section(bar_index):
    b = bar_index + 1
    if b <= 8:
        return "A"
    if b <= 16:
        return "A2"
    if b <= 24:
        return "B"
    return "C1" if b <= 28 else "C2"


if __name__ == "__main__":
    p = parse(PAN, "pan")
    mm = parse(MARIMBA, "marimba")
    print("pan notes", len(p), "marimba notes", len(mm), "chords", len(chord_spans()))
    for sym in {s for _, _, s in chord_spans()}:
        assert sym in UKE_VOICINGS and sym in ROOT_PC and sym in PAD_VOICINGS, sym
    print("loop seconds", BARS * BEATS_PER_BAR * 60 / BPM)
