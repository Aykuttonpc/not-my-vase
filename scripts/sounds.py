"""Music and effects of the game; everything is synthesized here, no outside recordings.
Usage: python3 scripts/sounds.py [music|effects]"""
import os
import sys

import numpy as np

import studio as S
from studio import SR, Song, clock, edges, effect, glide, hiss, hz, layer, polish, voice

RATE = 24000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sounds")


def notes(inst, *list_):
    """(start, note, length, gain) turned into parts of an effect."""
    return [(at, inst(n, long), g) for at, n, long, g in list_]


def slide(points, length, shape=(1,), decay=0.):
    """A voice gliding through (time, pitch) points."""
    return edges(voice(glide(points, length), shape) * np.exp(-decay * clock(length)), .008, .05)


def shake(x, rate, depth=.4):
    return x * (1 + depth * np.sin(S.TAU * rate * np.arange(len(x)) / SR))


def tiptoe():
    """A sneaky, bouncy tune: tuba steps, off-beat ukulele and a whistled line that slips on purpose."""
    s = Song(116, 64)
    chords = [(48, 0), (45, 1), (50, 1), (43, 0), (48, 0), (45, 1), (50, 1), (43, 0), (53, 0), (55, 0), (52, 1), (45, 1), (50, 1), (43, 0), (48, 0), (43, 0)]
    tune = [[(0, 76), (.5, 79), (1.5, 76), (2.5, 72)], [(0, 74), (.5, 76), (1, 72), (2, 69)], [(0, 77), (.5, 81), (1.5, 77), (2.5, 74)], [(0, 76), (.5, 74), (1, 71), (2, 67), (3, 71)]]
    high = [[(0, 81), (1, 84), (2, 81), (3, 77)], [(0, 83), (1, 79), (2, 74), (3, 79)], [(0, 79), (.5, 83), (1.5, 79), (3, 76)], [(0, 76), (1, 72), (2, 69)],
            [(0, 74), (.5, 77), (1, 81), (2, 77)], [(0, 79), (.5, 77), (1, 74), (2, 71)], [(0, 72), (.5, 76), (1, 79), (2, 84)], [(0, 83), (1, 79)]]
    for bar, (root, minor) in enumerate(chords):
        at, chord = bar * 4, [root + 12 + n for n in (0, 4 - minor, 7, 12)]
        for beat, up in ((0, 0), (1, 7), (2, 0), (3, 7 if bar % 2 else 4 - minor)):
            s.add("bass", S.tuba(root + up - 12, .3), at + beat, 1 if beat % 2 == 0 else .85)
            s.add("bass", S.bass(root + up - 12, .4), at + beat, .6)
        for beat in (.5, 1.5, 2.5, 3.5):
            s.chord("chords", S.uke, chord, at + beat, .24, 1, .25, .016, .2)
        if bar >= 8:
            s.chord("pad", S.reed, chord[:3], at, 3.8 * s.b, 1, 0, 0, .6)
        for beat in range(4):
            s.add("tops", S.shaker(), at + beat + .5, 1, .3)
            s.add("tops", S.hat(), at + beat, .4, -.3)
            if beat % 2:
                s.add("drums", S.rim(), at + beat, .7, -.15)
                s.add("drums", S.brush(), at + beat, .8, .1)
            else:
                s.add("drums", S.kick(.2, 52, 80), at + beat, .9)
        if bar % 4 == 3:
            for i, n in enumerate((55, 52, 48)):
                s.add("drums", S.drum(n, .2), at + 3.25 + i * .25, .4 + .1 * i, .3 - .3 * i)
        if bar % 8 == 0:
            s.add("tops", S.crash(), at, .7, .3)
        for beat, n in (tune[bar % 4] if bar < 8 else high[bar - 8]):
            s.add("lead", S.whistle(n, .36), at + beat, 1, -.08)
            s.add("double", S.pizz(n - 12, .4), at + beat, 1, .35)
            if bar >= 8:
                s.add("double", S.marimba(n, .35), at + beat, .6, -.4)
    return s.mix({"drums": (-22.5, .08, 48, 7000), "tops": (-29, .1, 600, 9000), "bass": (-19, .03, 48, 2200), "chords": (-23, .14, 220, 5000),
                  "pad": (-31, .35, 250, 2000), "lead": (-19, .26, 350, 6000), "double": (-26, .2, 180, 5000)}, -16, delay={"lead": (.75, .12)})


def crack(step):
    """Breaking china: a hit, a clear note that climbs with the chain, and a few loose splinters."""
    f = hz(step)
    bits = [(.02 + .03 * i, slide([(0, min(f * r, 5200))], .12, (1,), 30), .2) for i, r in enumerate((2.76, 4.1, 3.3, 5.4))]
    return layer((0, hiss(.1, 1100, 5500, 42), .8), (0, S.glock(step, .34), .9), (0, S.marimba(step, .3), .5), (0, S.kick(.1, 90, 110), .5), *bits)


def mew(points, length):
    s = slide(points, length, (1, .7, .55, .3, .16))
    t = np.linspace(0, 1, len(s))
    return s * np.sin(np.pi * t ** .6) * (1 + .12 * np.sin(S.TAU * 24 * t * length))


LADDER = [67, 69, 71, 74, 76, 79, 83, 86]


def sounds():
    r = np.random.default_rng(11)
    shards = [(r.uniform(0, .28), S.bars(r.uniform(93, 108), .2, (1, 2.3), (1, .3), (22, 40)), .2) for _ in range(16)]
    creak = slide([(0, 260), (.35, 340), (.7, 300), (1.1, 420)], 1.15, (1, .6, .4))
    fanfare = (72, 76, 79, 84, 88)
    out = {f"smash{i + 1}": polish(crack(n), .65, 0, 7500) for i, n in enumerate(LADDER)}
    return out | {
        "tap": polish(layer((0, S.block(75, .06), 1), (.02, S.block(82, .06), .5)), .35),
        "creak": polish(S.filt(creak * np.tanh(3 * np.sin(S.TAU * 31 * clock(1.15))), 200, 2600), .22, 0, 5000),
        "flick": polish(layer((0, hiss(.2, 500, 5000, 14) * np.linspace(.3, 1, len(clock(.2))), .9), (.02, slide([(0, 500), (.16, 1300)], .18, (1, .15)), .35)), .5),
        "perfect": polish(layer(*notes(S.glock, *[(i * .055, n, .7, .7) for i, n in enumerate((79, 83, 86, 91))]), *notes(S.marimba, *[(i * .055, n, .35, .7) for i, n in enumerate((79, 83, 86, 91))])), .5, .18, 7500),
        "soft": polish(layer((0, hiss(.22, 90, 1100, 20), 1), (0, slide([(0, 300), (.2, 130)], .22, (1, .2), 8), .7)), .55),
        "gust": polish(hiss(.8, 180, 1700, 0) * np.sin(np.linspace(0, np.pi, len(clock(.8)))), .4),
        "hop": polish(shake(slide([(0, 150), (.1, 560), (.45, 300)], .46, (1, .45, .25, .1), 2), 26), .6),
        "plain": polish(layer((0, S.kick(.18, 60, 90), 1), (0, hiss(.1, 250, 2400, 40), .5), (.2, S.block(62, .08), .4)), .6),
        "clean": polish(layer((0, hiss(.4, 700, 5500, 12), .8), (0, S.kick(.26, 58, 130), 1), *shards), .75, .14, 7500),
        "big": polish(layer((0, slide([(0, 130), (.7, 32)], .9, (1, .5, .3), 1.5), 1), (0, S.kick(.4, 40, 120), .8), (0, hiss(1.1, 80, 1500, 4.5), .8), (0, hiss(.4, 700, 5000, 12), .5), *shards,
                            *notes(S.glock, *[(.5 + i * .08, n, .9, .45) for i, n in enumerate(fanfare)]), *notes(S.marimba, *[(.5 + i * .08, n, .4, .6) for i, n in enumerate(fanfare)]),
                            *notes(S.horn, *[(.82, n, .7, .28) for n in (60, 64, 67, 72)]), (.82, S.kick(), .7), (.82, S.crash(1.), .25)), .85, .18, 7500),
        "burst": polish(layer((0, hiss(.5, 200, 4200, 9), 1), (0, S.kick(.45, 46, 150), 1.2), *[(r.uniform(.1, .6), hiss(.05, 1200, 5500, 80), .5) for _ in range(14)]), .8, .12, 6500),
        "coins": polish(layer(*notes(S.glock, *[(i * .05, n, .35, 1) for i, n in enumerate((88, 91, 95, 91, 96, 100))]), *[(i * .05, hiss(.03, 2500, 6000, 130), .12) for i in range(6)]), .38, .14, 7000),
        "buy": polish(layer(*notes(S.marimba, (0, 76, .3, .9), (.08, 80, .3, .9), (.16, 83, .5, 1)), *notes(S.glock, (0, 76, .3, .3), (.08, 80, .3, .3), (.16, 83, .8, .5)), (.16, S.finger(52, .4), .5)), .5, .16),
        "meow": polish(mew([(0, 420), (.12, 720), (.3, 640), (.5, 380)], .52), .45, .08, 5000),
    }


def main(what):
    os.makedirs(OUT, exist_ok=True)
    if what != "effects":
        # AAC adds silence at the seams, so the loop stays as WAV and only effects are packed.
        S.write(os.path.join(OUT, "music.wav"), tiptoe(), RATE)
    if what != "music":
        for name, x in sounds().items():
            effect(OUT, name, x)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "all")
