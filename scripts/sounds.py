"""Music and effects of the game; everything is synthesized here, no outside recordings.
Usage: python3 scripts/sounds.py"""
import os
import subprocess
import wave

import numpy as np

RATE = 24000
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "sounds")
rng = np.random.default_rng(11)


def note(n):
    return 440 * 2 ** ((n - 69) / 12)


def fade(n, attack, release):
    env = np.ones(n)
    a, r = max(1, int(attack * RATE)), max(1, int(release * RATE))
    env[:a] = np.linspace(0, 1, a)
    env[-r:] *= np.linspace(1, 0, r)
    return env


def pluck(freq, length, bright=0.5):
    size = int(RATE / freq)
    ring = rng.uniform(-1, 1, size)
    ring = bright * ring + (1 - bright) * np.convolve(ring, np.ones(5) / 5, "same")
    out = np.empty(int(length * RATE))
    for start in range(0, len(out), size):
        chunk = ring[: len(out) - start]
        out[start:start + size] = chunk
        ring = 0.994 * 0.5 * (ring + np.roll(ring, 1))
    return out * fade(len(out), 0.002, 0.05)


def tone(freq, length, decay=6.0, shape=(1, 0.3, 0.1)):
    t = np.arange(int(length * RATE)) / RATE
    return sum(v * np.sin(2 * np.pi * freq * (i + 1) * t) for i, v in enumerate(shape)) * np.exp(-decay * t) * fade(len(t), 0.004, 0.02)


def noise(length, decay, smooth=1):
    n = rng.uniform(-1, 1, int(length * RATE))
    if smooth > 1:
        n = np.convolve(n, np.ones(smooth) / smooth, "same") * smooth ** 0.5
    return n * np.exp(-decay * np.arange(len(n)) / RATE) * fade(len(n), 0.002, 0.02)


def slide(points, length, shape=(1,)):
    """A voice gliding through (time, pitch) points."""
    t = np.arange(int(length * RATE)) / RATE
    f = np.interp(t, [p[0] for p in points], [p[1] for p in points])
    phase = 2 * np.pi * np.cumsum(f) / RATE
    return sum(v * np.sin(phase * (i + 1)) for i, v in enumerate(shape)) * fade(len(t), 0.02, 0.06)


def put(track, sound, at, gain=1.0):
    """Tails wrap to the start, so the loop has no seam."""
    i = (int(at * RATE) + np.arange(len(sound))) % len(track)
    np.add.at(track, i, sound * gain)


def join(*parts):
    track = np.zeros(int(max(a + len(s) / RATE for a, s, _ in parts) * RATE) + 1)
    for at, s, gain in parts:
        i = int(at * RATE)
        track[i:i + len(s)] += s * gain
    return track


def save(name, track, peak):
    track = track / np.max(np.abs(track)) * peak
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((track * 32767).astype("<i2").tobytes())


def tiptoe():
    """A sneaky, bouncy tune: tuba steps, off-beat ukulele and a whistled line that slips on purpose."""
    b = 60 / 116
    track = np.zeros(int(round(16 * 4 * b * RATE)))
    chords = [(48, 0), (45, 1), (50, 1), (43, 0), (48, 0), (45, 1), (50, 1), (43, 0), (53, 0), (55, 0), (52, 1), (45, 1), (50, 1), (43, 0), (48, 0), (43, 0)]
    tune = [[(0, 76), (.5, 79), (1.5, 76), (2.5, 72)], [(0, 74), (.5, 76), (1, 72), (2, 69)], [(0, 77), (.5, 81), (1.5, 77), (2.5, 74)], [(0, 76), (.5, 74), (1, 71), (2, 67), (3, 71)]]
    high = [[(0, 81), (1, 84), (2, 81), (3, 77)], [(0, 83), (1, 79), (2, 74), (3, 79)], [(0, 79), (.5, 83), (1.5, 79), (3, 76)], [(0, 76), (1, 72), (2, 69)],
            [(0, 74), (.5, 77), (1, 81), (2, 77)], [(0, 79), (.5, 77), (1, 74), (2, 71)], [(0, 72), (.5, 76), (1, 79), (2, 84)], [(0, 83), (1, 79)]]
    for bar, (root, minor) in enumerate(chords):
        at = bar * 4 * b
        for beat, up in ((0, 0), (1, 7), (2, 0), (3, 7 if bar % 2 else 4 - minor)):
            f = note(root + up - 12)
            put(track, slide([(0, f * 1.06), (.05, f), (.26, f)], .27, (1, .55, .3, .12)), at + beat * b, .6)
        for beat in (.5, 1.5, 2.5, 3.5):
            for i, n in enumerate((0, 4 - minor, 7, 12)):
                put(track, pluck(note(root + 12 + n), .16, .7), at + beat * b + i * .008, .2)
        for beat in range(4):
            put(track, noise(.035, 120), at + (beat + .5) * b, .16)
            if beat % 2:
                put(track, join((0, tone(1500, .04, 90), .7), (0, noise(.05, 80), .5)), at + beat * b, .3)
        for beat, n in (tune[bar % 4] if bar < 8 else high[bar - 8]):
            f, long = note(n), .32
            t = np.arange(int(long * RATE)) / RATE
            bend = np.interp(t, [0, .05, long], [f * .94, f, f])
            voice = np.sin(2 * np.pi * np.cumsum(bend * (1 + .008 * np.sin(2 * np.pi * 6 * t))) / RATE)
            put(track, (voice + .12 * np.sin(2 * np.pi * 2 * f * t)) * fade(len(t), .02, .1), at + beat * b, .24)
    return track


def crack(step):
    """Breaking china: a hit, a clear note that climbs with the chain, and a few loose splinters."""
    f = note(step)
    bits = [(.02 + .03 * i, tone(f * r, .12, 30, (1, .3)), .28) for i, r in enumerate((2.76, 4.1, 3.3, 5.4))]
    return join((0, noise(.09, 45), .8), (0, tone(f, .3, 11, (1, .35, .2)), .9), *bits)


def mew(points, length):
    s = slide(points, length, (1, .7, .55, .3, .16))
    t = np.linspace(0, 1, len(s))
    return s * np.sin(np.pi * t ** .6) * (1 + .15 * np.sin(2 * np.pi * 24 * t * length))


LADDER = [67, 69, 71, 74, 76, 79, 83, 86]


def main():
    os.makedirs(OUT, exist_ok=True)
    save("music", tiptoe(), .5)
    for i, n in enumerate(LADDER):
        save(f"smash{i + 1}", crack(n), .65)
    save("tap", join((0, tone(620, .06, 50, (1, .3)), 1), (.02, tone(930, .06, 50), .5)), .35)
    save("creak", (lambda s: s * np.sign(np.sin(2 * np.pi * 31 * np.arange(len(s)) / RATE)) * .6)(slide([(0, 260), (.35, 340), (.7, 300), (1.1, 420)], 1.15, (1, .6, .4))), .22)
    save("flick", join((0, noise(.2, 14, 3) * np.linspace(.3, 1, int(.2 * RATE)), .8), (.02, slide([(0, 500), (.16, 1300)], .18), .35)), .5)
    save("perfect", join(*[(i * .055, tone(note(n), .45, 8, (1, .35, .2)), 1) for i, n in enumerate((79, 83, 86, 91))]), .5)
    save("soft", join((0, noise(.22, 20, 12), 1), (0, slide([(0, 300), (.2, 130)], .22), .6)), .55)
    save("gust", noise(.8, 1, 9) * np.sin(np.linspace(0, np.pi, int(.8 * RATE))), .4)
    save("hop", (lambda s: s * (1 + .4 * np.sin(np.arange(len(s)) / RATE * 2 * np.pi * 26)))(slide([(0, 150), (.1, 560), (.45, 300)], .46, (1, .4, .2))), .6)
    save("plain", join((0, slide([(0, 150), (.12, 60)], .16, (1, .5)), 1), (0, noise(.1, 40, 4), .5), (.2, tone(300, .07, 40), .4)), .6)
    crash = [(rng.uniform(0, .28), tone(rng.uniform(1800, 5200), .16, 24, (1, .3)), .22) for _ in range(16)]
    save("clean", join((0, noise(.4, 11, 2), .9), (0, slide([(0, 190), (.2, 60)], .24, (1, .4)), .9), *crash), .75)
    save("big", join((0, slide([(0, 130), (.7, 28)], .9, (1, .5, .3)), 1.2), (0, noise(1.1, 4.5, 7), 1), (0, noise(.4, 12), .5), *crash, *[(.5 + i * .08, tone(note(n), .7, 5, (1, .4, .2)), .5) for i, n in enumerate((72, 76, 79, 84, 88))]), .9)
    save("burst", join((0, noise(.5, 9, 3), 1), (0, slide([(0, 220), (.4, 50)], .45, (1, .4)), 1), *[(rng.uniform(.1, .6), noise(.05, 80), .6) for _ in range(14)]), .8)
    save("coins", join(*[(i * .05, tone(note(n), .22, 16, (1, .5, .3)), 1) for i, n in enumerate((88, 91, 95, 91, 96, 100))]), .38)
    save("buy", join((0, tone(note(76), .16, 16, (1, .4)), 1), (.08, tone(note(80), .16, 16, (1, .4)), 1), (.16, tone(note(83), .5, 7, (1, .4, .2)), 1)), .5)
    save("meow", join((0, mew([(0, 420), (.12, 720), (.3, 640), (.5, 380)], .52), 1)), .45)
    # AAC adds silence at the seams, so the loop stays as WAV and only effects are packed.
    for name in os.listdir(OUT):
        if name.endswith(".wav") and name != "music.wav":
            src = os.path.join(OUT, name)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-b:a", "96k", src[:-4] + ".m4a"], check=True)
            os.remove(src)


if __name__ == "__main__":
    main()
