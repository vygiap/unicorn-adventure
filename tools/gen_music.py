# Original background music for Unicorn Scouts, written as notes here and played by simple synths.
# No samples or other people's tunes are used, so it is free to publish.
# Usage: python gen_music.py OUT_DIR  (needs numpy, soundfile and ffmpeg)
# Each file holds the loop once, plus 2 extra seconds from its start. The game loops from 1 s to 1 s + LOOP.
import sys, subprocess, os, numpy as np, soundfile as sf
SR = 44100; rng = np.random.default_rng(7)
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def hz(n):
    s = N[n[0]] + (1 if '#' in n else -1 if 'b' in n else 0); return 440 * 2 ** ((s + 12 * (int(n[-1]) + 1) - 69) / 12)
def t(d): return np.arange(int(d * SR)) / SR
def soft(x, a=.004, r=.03):
    n, m = int(a * SR), int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def marimba(f, d=1.1): x = t(d); return soft(np.sin(2*np.pi*f*x)*np.exp(-x*5) + .28*np.sin(2*np.pi*f*3.93*x)*np.exp(-x*16) + .07*np.sin(2*np.pi*f*9.2*x)*np.exp(-x*40))
def box(f, d=2.6): x = t(d); return soft(np.sin(2*np.pi*f*x)*np.exp(-x*2.1) + .3*np.sin(2*np.pi*f*2.005*x)*np.exp(-x*3.4) + .1*np.sin(2*np.pi*f*5.4*x)*np.exp(-x*11))
def pluck(f, d=.9):
    n = int(d * SR); p = round(SR / f - .5); b = rng.uniform(-1, 1, p); b = (b + np.roll(b, 1) + np.roll(b, 2)) / 3; out = np.zeros(n); i = 0
    while i < n: m = min(p, n - i); out[i:i+m] = b[:m]; b = .994 * (.5 * b + .5 * np.roll(b, 1)); i += p
    return soft(out, .002, .1)
def whistle(f, d): x = t(d); v = 1 + .004*np.sin(2*np.pi*5.2*x)*np.minimum(1, x*3); ph = 2*np.pi*np.cumsum(f*v)/SR; return soft(np.sin(ph) + .12*np.sin(2*ph), .05, .09)
def bass(f, d): x = t(d); return soft((np.sin(2*np.pi*f*x) + .25*np.sin(4*np.pi*f*x))*np.exp(-x*1.6), .008, .06)
def pad(fs, d):
    x = t(d); o = sum(np.sin(2*np.pi*f*k*x + j) * g for f in fs for j, (k, g) in enumerate([(1, 1), (1.003, .8), (.997, .8), (2.001, .16)])); return soft(o / len(fs), 1.1, 1.4)
def shaker(): x = t(.07); n = rng.normal(0, 1, len(x)); n = n - np.convolve(n, np.ones(6)/6, 'same'); return soft(n*np.exp(-x*55), .006, .01)
def kick(): x = t(.22); return soft(np.sin(2*np.pi*(52*x + 5*(1-np.exp(-x*30))))*np.exp(-x*16), .002, .02)
class Song:
    def __init__(s, loop): s.n = int(round(loop * SR)); s.loop = loop; s.dry = np.zeros((s.n, 2)); s.wet = np.zeros((s.n, 2))
    def add(s, x, at, g, pan=0, wet=.2):   # notes that ring past the end carry on at the start, so the loop has no gap
        i = (int(at * SR) + np.arange(len(x))) % s.n; st = np.stack([x*np.cos((pan+1)*np.pi/4), x*np.sin((pan+1)*np.pi/4)], 1) * g
        np.add.at(s.dry, i, st); np.add.at(s.wet, i, st * wet)
    def save(s, path, peak, room):
        L = int(room * SR); x = np.arange(L) / SR; out = s.dry.copy()
        for c in (0, 1):
            ir = rng.normal(0, 1, L) * np.exp(-x * 5 / room); ir = np.convolve(ir, np.ones(9)/9, 'same'); ir /= np.sqrt((ir**2).sum())
            out[:, c] += np.fft.irfft(np.fft.rfft(s.wet[:, c]) * np.fft.rfft(np.pad(ir, (0, s.n - L))), s.n)
        out = np.tanh(out / np.abs(out).max() * 1.3) ; out *= peak / np.abs(out).max(); full = np.concatenate([out, out[:2*SR]])
        sf.write(path + '.wav', full, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path + '.wav', '-b:a', '96k', path + '.mp3'], check=True); os.remove(path + '.wav'); print(os.path.basename(path), 'loop', s.loop)
CH = {'C': ['C4', 'E4', 'G4', 'C5'], 'G': ['B3', 'D4', 'G4', 'B4'], 'Am': ['C4', 'E4', 'A4', 'C5'], 'F': ['C4', 'F4', 'A4', 'C5'], 'Dm': ['D4', 'F4', 'A4', 'D5'], 'Em': ['B3', 'E4', 'G4', 'B4']}
def camp(path):   # 120 beats a minute, 32 bars: tune, tune, whistled middle, tune
    b = .5; s = Song(32 * 4 * b)
    A = ['C F C G', 'C F G C']; chords = ' '.join(A + A + ['F C Dm G', 'Am F G G'] + A).split()
    # melodies as (note, beats); '-' is a rest
    t1 = 'G4 1 E4 .5 G4 .5 C5 1 D5 1|A4 1.5 C5 .5 A4 1 F4 1|E4 .5 G4 .5 G4 1 E5 1 C5 1|D5 2 B4 1 - 1|G4 1 E4 .5 G4 .5 C5 1 E5 1|F5 1 D5 .5 C5 .5 A4 1 C5 1|B4 .5 C5 .5 D5 1 G4 1 B4 1|C5 2 - 2'
    t2 = 'C5 .5 E5 .5 G5 1 E5 1 C5 1|A4 .5 C5 .5 F5 1 C5 2|E5 1 G4 .5 C5 .5 E5 1 G5 1|D5 1.5 B4 .5 G4 1 - 1|C5 .5 E5 .5 G5 1 E5 1 G5 1|A5 1 F5 1 C5 1 A4 1|G4 .5 A4 .5 B4 1 D5 .5 E5 .5 D5 1|C5 2 - 2'
    mid = 'A4 1.5 G4 .5 F4 1 A4 1|G4 3 E4 1|F4 1 A4 1 D5 1.5 C5 .5|B4 3 - 1|C5 1.5 B4 .5 A4 1 E4 1|F4 1 A4 1 C5 2|B4 1.5 A4 .5 G4 1 B4 1|D5 3 - 1'
    def tune(m, bar, inst):
        for i, x in enumerate(m.split('|')):
            p = 0; w = x.split()
            for n, d in zip(w[::2], map(float, w[1::2])):
                if n != '-':
                    at = ((bar + i) * 4 + p) * b
                    if inst == 'w': s.add(whistle(hz(n) * 2, d * b * .95), at, .085, .1, .5)
                    else: s.add(marimba(hz(n)), at, .34, -.15, .25); s.add(marimba(hz(n) * 2, .6), at, .06, .2, .4)
                p += d
    tune(t1, 0, 'm'); tune(t2, 8, 'm'); tune(mid, 16, 'w'); tune(t1, 24, 'm')
    for i, c in enumerate(chords):
        fs = [hz(n) for n in CH[c]]; root = {'C': 'C3', 'G': 'G2', 'Am': 'A2', 'F': 'F2', 'Dm': 'D3', 'Em': 'E3'}[c]; five = hz(root) * (1.5 if hz(root) < 120 else .75)
        for q, f in ((0, hz(root)), (2, five)): s.add(bass(f, .85), (i * 4 + q) * b, .34, 0, .05)
        for q, g in ((0, .1), (1, .15), (1.5, .08), (2.5, .1), (3, .15), (3.5, .08)):
            up = q % 1 > 0
            for k, f in enumerate(fs[::-1] if up else fs): s.add(pluck(f, .55), (i * 4 + q) * b + k * .012, g, .35, .15)
        for q in range(8): s.add(shaker(), (i * 4 + q / 2) * b, .05 if q % 2 else .025, -.45, .1)
        for q in (0, 2): s.add(kick(), (i * 4 + q) * b, .22, 0, .02)
    s.save(path, .8, .9)
def night(path):   # 72 beats a minute, 16 bars: slow chords, a music box and a soft low note
    b = 60 / 72; s = Song(16 * 4 * b)
    prog = [('F2', 'F3 A3 C4 E4', 'F4 A4 C5 E5'), ('C3', 'E3 G3 C4 D4', 'E4 G4 C5 D5'), ('D3', 'F3 A3 C4 E4', 'D4 A4 C5 F5'), ('A2', 'E3 A3 C4 G4', 'E4 A4 C5 G5'), ('F2', 'F3 A3 C4 G4', 'F4 A4 C5 G5'), ('G2', 'G3 B3 D4 E4', 'G4 B4 D5 E5'), ('E3', 'E3 G3 B3 D4', 'E4 G4 B4 D5'), ('A2', 'E3 A3 C4 E4', 'E4 A4 C5 E5')] * 2
    tune = ['C5 2 E5 1 G5 1', 'E5 3 - 1', 'F5 1 E5 1 C5 2', 'A4 3 - 1', 'A5 2 G5 1 E5 1', 'D5 3 - 1', 'B4 1 D5 1 G5 2', 'E5 3 - 1', 'C6 2 A5 1 G5 1', 'E5 2 D5 2', 'C5 1 D5 1 F5 2', 'E5 3 - 1', 'A5 1 G5 1 E5 1 C5 1', 'D5 2 B4 2', 'G4 1 B4 1 D5 2', 'C5 3 - 1']
    for i, (r, p, a) in enumerate(prog):
        at = i * 4 * b; s.add(pad([hz(n) for n in p.split()], 4 * b + 1.6), at, .13, -.2 if i % 2 else .2, .5); s.add(bass(hz(r), 3.4 * b), at, .22, 0, .1)
        q = a.split()
        for k, j in enumerate((0, 1, 2, 3, 2, 1, 2, 1)): s.add(box(hz(q[j]), 1.8), at + k * b / 2, .055 if k else .07, .5 * np.sin(k), .6)
        pos = 0; w = tune[i].split()
        for n, d in zip(w[::2], map(float, w[1::2])):
            if n != '-': s.add(box(hz(n), 3), at + pos * b, .2, -.1, .6)
            pos += d
    s.save(path, .7, 2.4)
out = sys.argv[1]; camp(out + '/music-camp'); night(out + '/music-night')
