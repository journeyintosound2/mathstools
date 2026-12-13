"""Small music-theory toolkit shared by every song: chord symbols, voice-led
voicings, bass notes, melody parsing (with a bar-length check), chord spans,
and a harmony audit that flags long notes clashing with the chord."""
import itertools
from instruments import midi

PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
QUALITY = {
    "": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10],
    "dim": [0, 3, 6], "dim7": [0, 3, 6, 9], "m7b5": [0, 3, 6, 10], "sus4": [0, 5, 7], "sus2": [0, 2, 7],
    "6": [0, 4, 7, 9], "m6": [0, 3, 7, 9], "add9": [0, 4, 7, 2], "madd9": [0, 3, 7, 2], "9": [0, 4, 7, 10, 2],
    "aug": [0, 4, 8], "5": [0, 7], "7sus4": [0, 5, 7, 10], "m9": [0, 3, 7, 10, 2], "maj9": [0, 4, 7, 11, 2],
}


def parse_chord(sym):
    """'Bbmaj7' -> (10, [0,4,7,11]); 'F#m' -> (6, [0,3,7]); 'C/E' -> bass E."""
    bass = None
    if "/" in sym:
        sym, b = sym.split("/")
        bass = (PC[b[0]] + (b[1:].count("#") - b[1:].count("b"))) % 12
    root = PC[sym[0]]
    i = 1
    while i < len(sym) and sym[i] in "#b":
        root += 1 if sym[i] == "#" else -1
        i += 1
    q = sym[i:]
    if q not in QUALITY:
        raise ValueError(f"unknown chord quality {q!r} in {sym}")
    return root % 12, QUALITY[q], (bass if bass is not None else root % 12)


def chord_pcs(sym):
    r, q, _ = parse_chord(sym)
    return [(r + i) % 12 for i in q]


def is_minor(sym):
    r, q, _ = parse_chord(sym)
    return 3 in q and 4 not in q


def nearest(pc, target):
    """The MIDI note of pitch class pc closest to target."""
    base = target - ((target - pc) % 12)
    return base if target - base <= 6 else base + 12


def bass_note(sym, lo, hi, prev=None):
    _, _, b = parse_chord(sym)
    cands = [m for m in range(lo, hi + 1) if m % 12 == b]
    if prev is None:
        return cands[len(cands) // 2]
    return min(cands, key=lambda m: abs(m - prev))


def voicing(sym, lo, hi, n=3, prev=None, root_on_top=False):
    """n chord tones between lo and hi (MIDI), each distinct pitch class first,
    moving as little as possible from prev (smooth voice leading)."""
    pcs = chord_pcs(sym)
    if len(pcs) > n:
        r, q, _ = parse_chord(sym)
        keep = [(r + q[1]) % 12, (r + q[-1]) % 12] if n == 2 else None
        if n == 3:
            # drop the fifth of a 7th/9th chord, keep root, 3rd and 7th (the colour)
            third = (r + q[1]) % 12
            seventh = [(r + i) % 12 for i in q if i in (9, 10, 11)]
            extra = [(r + i) % 12 for i in q if i == 2]
            keep = [r % 12, third] + (seventh[:1] or extra[:1] or [(r + 7) % 12])
        pcs = keep or pcs[:n]
    notes = [m for m in range(lo, hi + 1) if m % 12 in pcs]
    best, best_cost = None, 1e9
    for combo in itertools.combinations(notes, n):
        if len({m % 12 for m in combo}) < min(n, len(set(pcs))):
            continue
        if combo[-1] - combo[0] > 14:
            continue
        cost = 0.0
        if prev:
            cost = sum(abs(a - b) for a, b in zip(sorted(combo), sorted(prev)))
        else:
            cost = abs(sum(combo) / n - (lo + hi) / 2)
        if root_on_top and combo[-1] % 12 != pcs[0]:
            cost += 3
        if cost < best_cost:
            best, best_cost = combo, cost
    if best is None:                       # no room in that range: widen it and try again
        return voicing(sym, lo - 2, hi + 2, n, prev, root_on_top)
    return list(best)


def parse_line(text, bpb, bars, name):
    """'A5:.75 r:.25 ...|...' -> [(beat, 'A5', dur)], asserting each bar is bpb beats."""
    out = []
    bl = [b.strip() for b in text.strip().split("|")]
    for i, bar in enumerate(bl):
        pos = 0.0
        for tok in bar.split():
            note, dur = tok.split(":")
            dur = eval(dur) if "/" in dur else float(dur)
            if note != "r":
                out.append((i * bpb + pos, note, dur))
            pos += dur
        assert abs(pos - bpb) < 1e-6, f"{name} bar {i + 1}: {pos} beats (want {bpb})"
    assert len(bl) == bars, f"{name}: {len(bl)} bars (want {bars})"
    return out


def spans(chords, bpb):
    """['G', 'Am D7', ...] (one entry per bar) -> [(start_beat, len, sym)]."""
    out = []
    for i, c in enumerate(chords):
        parts = c.split()
        step = bpb / len(parts)
        for j, s in enumerate(parts):
            out.append((i * bpb + j * step, step, s))
    return out


def chord_at(sp, beat):
    for st, ln, s in sp:
        if st - 1e-9 <= beat < st + ln - 1e-9:
            return s
    return sp[-1][2]


def audit(events, sp, scale_pcs, name):
    """Flag out-of-key notes and long/strong-beat notes a semitone off a chord tone."""
    issues = []
    for beat, note, dur in events:
        m = midi(note) if isinstance(note, str) else note
        pc = m % 12
        sym = chord_at(sp, beat)
        cp = chord_pcs(sym)
        if scale_pcs is not None and pc not in scale_pcs and pc not in cp:
            issues.append(f"{name}: out of key {note} at beat {beat:.2f} over {sym}")
        strong = abs(beat - round(beat)) < 1e-9
        if pc not in cp and (dur >= 1 or (strong and dur >= 0.5)):
            if any((pc - c) % 12 in (1, 11) for c in cp):
                issues.append(f"{name}: clash {note} beat {beat:.2f} dur {dur} over {sym}")
    return issues
