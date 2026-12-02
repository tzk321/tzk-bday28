import numpy as np
from scipy.io import wavfile

sr = 44100
dur = 28.0
n = int(sr * dur)
rng = np.random.default_rng(7)

def sec(x):
    return int(x * sr)

def add(buf, t0, sig, gain=1.0):
    if gain <= 0:
        return
    i0 = sec(t0)
    if i0 >= n or i0 < 0:
        return
    sig = sig[: n - i0]
    if buf.ndim == 2 and sig.ndim == 1:
        sig = np.stack([sig, sig], axis=1)
    buf[i0 : i0 + len(sig)] += sig * gain

def kick():
    t = np.arange(sec(0.42)) / sr
    f = 46 + 120 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / sr
    return np.sin(ph) * np.exp(-t * 8.5)

def hat(open=False):
    ln = 0.09 if open else 0.045
    t = np.arange(sec(ln)) / sr
    noise = rng.normal(0, 1, len(t))
    noise = np.diff(np.concatenate([[0], noise]))
    return noise * np.exp(-t * (55 if open else 110))

def clap():
    t = np.arange(sec(0.22)) / sr
    out = np.zeros(len(t))
    for k in range(3):
        off = sec(0.011 * k)
        m = min(len(out), off + sec(0.05))
        seg = rng.normal(0, 1, m - off) * np.exp(-np.arange(m - off) / sr * 70)
        out[off:m] += seg * (0.6 ** k)
    return out * np.exp(-t * 12)

def bell(freq, dur_s=1.6, decay=2.6):
    t = np.arange(sec(dur_s)) / sr
    env = np.exp(-t * decay) * (1 - np.exp(-t * 80))
    s = (
        np.sin(2 * np.pi * freq * t) * 0.6
        + np.sin(2 * np.pi * freq * 2.01 * t) * 0.25
        + np.sin(2 * np.pi * freq * 3.02 * t) * 0.1
    )
    return s * env

def pad(freqs, dur_s, attack=0.5, release=0.9, detune=0.0016):
    t = np.arange(sec(dur_s)) / sr
    env = np.ones(len(t))
    a = sec(attack)
    r = sec(release)
    if a > 0:
        env[:a] = np.linspace(0, 1, a) ** 1.6
    if r > 0:
        env[-r:] *= np.linspace(1, 0, r) ** 1.3
    s = np.zeros(len(t))
    for f in freqs:
        for k in (-1, 0, 1):
            s += np.sin(2 * np.pi * f * (1 + k * detune) * t + k) / (3 * len(freqs))
    return s * env

def reverb(x, wet=0.22):
    y = x.copy()
    for d, g in [(0.031, 0.5), (0.047, 0.35), (0.071, 0.26), (0.101, 0.18), (0.137, 0.12)]:
        k = sec(d)
        y[k:] += x[: len(x) - k] * g
    return y * (1 - wet) + x * wet

def note(name):
    names = {'A2': 110.0, 'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F2': 87.31,
             'G2': 98.0, 'A3': 220.0, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63,
             'F4': 349.23, 'G4': 392.0, 'A4': 440.0, 'C5': 523.25, 'E5': 659.25}
    return names[name]

# 和弦：Am7 - Fmaj7 - C - G，每 2 秒（4 拍）
chords = [
    (['A2', 'E3', 'A3', 'C4', 'E4'], 'A2'),
    (['F2', 'C3', 'F4', 'A4', 'C5'], 'F2'),
    (['C3', 'G2', 'C4', 'E4', 'G4'], 'C3'),
    (['G2', 'D3', 'G4', 'D4', 'A4'], 'G2'),
]

mix = np.zeros((n, 2))

# ---------- Pad 铺底 ----------
beat = 0.5
for i in range(14):
    t0 = i * 2.0
    ch, root = chords[i % 4]
    freqs = [note(x) for x in ch]
    gain = 0.16
    if t0 < 3:
        gain = 0.11
    if t0 >= 24:
        gain = 0.13
    seg = pad(freqs, 2.35, attack=0.35, release=0.8)
    seg = reverb(seg, 0.3)
    add(mix, t0, seg, gain)
    # 低音
    bt = np.arange(sec(2.0)) / sr
    bl = np.sin(2 * np.pi * note(root) * bt) * np.exp(-bt * 1.2) * 0.5
    add(mix, t0, bl, 0.14 if t0 >= 3 else 0.08)

# ---------- 鼓 ----------
for b in range(56):
    t0 = b * beat
    # kick：3s 后进，最后一小节弱掉
    if t0 >= 3.0 and t0 < 26.0:
        g = 0.9 if t0 < 22 else 0.55
        if b % 4 == 0:
            g *= 1.0
        add(mix, t0, kick(), 0.34 * g)
    # hat：6s 后进，八分音符
    if t0 >= 6.0 and t0 < 26.5:
        add(mix, t0, hat(), 0.05)
        add(mix, t0 + 0.25, hat(open=(b % 4 == 2)), 0.038)
    # clap：16s 后，2、4 拍
    if t0 >= 16.0 and t0 < 24.0 and b % 4 in (1, 3):
        add(mix, t0, clap(), 0.16)

# ---------- Bell 琶音 ----------
arp = ['A4', 'C5', 'E5', 'C5', 'A4', 'E5', 'C5', 'E4']
for i in range(24):
    t0 = 10.0 + i * 0.5
    if t0 > 25.5:
        break
    g = 0.1 if t0 < 16 else 0.085
    add(mix, t0, reverb(bell(note(arp[i % len(arp)]), 1.4, 3.2), 0.35), g)

# ---------- 收尾：最后一击 ----------
t = np.arange(sec(3.0)) / sr
fin = (np.sin(2 * np.pi * note('A2') * t) + np.sin(2 * np.pi * note('A3') * t) * 0.6) * np.exp(-t * 1.6)
add(mix, 24.0, fin, 0.13)

# ---------- 整体 ----------
# 开头 0.8s 淡入
fade_in = sec(0.8)
mix[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
# 结尾 2.4s 渐出
fade_out = sec(2.4)
mix[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None] ** 1.5

# 轻微立体声
mix[:, 0] *= 0.98
mix[:, 1] *= 1.0

peak = np.max(np.abs(mix))
target = 10 ** (-0.5 / 20)
mix = mix / peak * target

wavfile.write('/root/Projects/tzk-bday28/public/bgm.wav', sr, (mix * 32767).astype(np.int16))
print('OK peak', float(np.max(np.abs(mix))), 'dur', len(mix) / sr)
