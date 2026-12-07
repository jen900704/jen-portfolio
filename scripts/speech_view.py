"""Build the data for the About page speech view (src/speechView.ts).

The sentence is "Is the model hearing symptoms, or the speaker?". Until a real
recording replaces it, the signal is modelled phone by phone: voiced phones get
a pitch value, voiceless ones (h, s, p, t, k, pauses) do not, as in a real pitch
track. Run: python3 scripts/speech_view.py > src/speechView.ts
"""
import json
import numpy as np

rng = np.random.default_rng(7)

# (phone, start, end, kind, amplitude). kinds: v vowel, n sonorant, z voiced
# fricative, f voiceless fricative, h aspiration, c closure, b burst, s silence
PHONES = [
    ("", 0.00, 0.12, "s", 0.0),
    ("ɪ", 0.12, 0.21, "v", 0.85), ("z", 0.21, 0.27, "z", 0.30),
    ("ð", 0.27, 0.31, "z", 0.25), ("ə", 0.31, 0.37, "v", 0.55),
    ("m", 0.37, 0.44, "n", 0.40), ("ɑ", 0.44, 0.55, "v", 1.00), ("d", 0.55, 0.585, "c", 0.06),
    ("", 0.585, 0.595, "b", 0.35), ("ə", 0.595, 0.63, "v", 0.50), ("l", 0.63, 0.71, "n", 0.42),
    ("h", 0.71, 0.77, "h", 0.12), ("ɪ", 0.77, 0.84, "v", 0.80), ("ɹ", 0.84, 0.90, "n", 0.50),
    ("ɪ", 0.90, 0.97, "v", 0.65), ("ŋ", 0.97, 1.06, "n", 0.38),
    ("s", 1.06, 1.17, "f", 0.22), ("ɪ", 1.17, 1.26, "v", 0.95), ("m", 1.26, 1.32, "n", 0.42),
    ("p", 1.32, 1.37, "c", 0.0), ("t", 1.37, 1.40, "c", 0.0), ("", 1.40, 1.415, "b", 0.40),
    ("ə", 1.415, 1.46, "v", 0.55), ("m", 1.46, 1.53, "n", 0.40), ("z", 1.53, 1.62, "z", 0.22),
    ("", 1.62, 1.86, "s", 0.0),
    ("ɔ", 1.86, 1.98, "v", 0.85), ("ɹ", 1.98, 2.06, "n", 0.50),
    ("ð", 2.06, 2.09, "z", 0.20), ("ə", 2.09, 2.14, "v", 0.45),
    ("s", 2.14, 2.25, "f", 0.24), ("p", 2.25, 2.30, "c", 0.0), ("", 2.30, 2.31, "b", 0.35),
    ("i", 2.31, 2.45, "v", 1.00), ("k", 2.45, 2.50, "c", 0.0), ("", 2.50, 2.515, "b", 0.45),
    ("ɚ", 2.515, 2.70, "v", 0.70),
    ("", 2.70, 2.90, "s", 0.0),
]
WORDS = [
    ("Is", 0.12, 0.27), ("the", 0.27, 0.37), ("model", 0.37, 0.71), ("hearing", 0.71, 1.06),
    ("symptoms,", 1.06, 1.62), ("or", 1.86, 2.06), ("the", 2.06, 2.14), ("speaker?", 2.14, 2.70),
]
DUR = 2.90
VOICED = {"v", "n", "z"}

# ---------- amplitude envelope (1 ms grid) ----------
t = np.arange(0, DUR, 0.001)
env = np.zeros_like(t)
kind = np.array(["s"] * len(t), dtype=object)
for ph, a, b, k, amp in PHONES:
    m = (t >= a) & (t < b)
    u = (t[m] - a) / max(b - a, 1e-6)
    if k == "v":
        shape = np.sin(np.pi * np.clip(u * 0.9 + 0.08, 0, 1)) ** 0.6
        if ph == "ɚ":
            shape = shape * (1 - 0.65 * u)  # utterance-final decay
        env[m] = amp * (0.35 + 0.65 * shape)
    elif k in ("n", "z", "h", "f"):
        env[m] = amp * (0.75 + 0.25 * np.sin(np.pi * u))
    elif k == "b":
        env[m] = amp * np.exp(-u * 3)
    elif k == "c":
        env[m] = amp
    kind[m] = k
# smooth transitions (~12 ms)
win = np.hanning(25); win /= win.sum()
env = np.convolve(env, win, mode="same")

# ---------- waveform columns ----------
N = 580
edges = np.linspace(0, DUR, N + 1)
wave = []
for i in range(N):
    m = (t >= edges[i]) & (t < edges[i + 1])
    e = float(env[m].max()) if m.any() else 0.0
    ks = set(kind[m])
    noisy = bool(ks & {"f", "h", "b"}) and not (ks & {"v"})
    if noisy:
        hi = e * (0.55 + 0.45 * rng.random()); lo = -e * (0.55 + 0.45 * rng.random())
    else:
        hi = e * (0.82 + 0.18 * rng.random()); lo = -e * (0.70 + 0.22 * rng.random())
    floor = 0.012 + 0.008 * rng.random()
    wave.append([round(max(lo, -1) - floor, 3), round(min(hi, 1) + floor, 3)])

# ---------- pitch (10 ms frames, voiced only) ----------
anchors = [
    (0.12, 206), (0.20, 216), (0.30, 206), (0.40, 214), (0.50, 238), (0.70, 212),
    (0.80, 222), (1.00, 208), (1.18, 206), (1.30, 248), (1.44, 262), (1.60, 274),
    (1.86, 222), (2.10, 206), (2.33, 252), (2.38, 256), (2.52, 214), (2.70, 168),
]
at, ah = zip(*anchors)
frames = np.round(np.arange(0.0, DUR, 0.01), 3)
f0 = np.interp(frames, at, ah)
f0 = np.convolve(np.pad(f0, 3, mode="edge"), np.ones(7) / 7, mode="valid")
f0 -= np.linspace(0, 10, len(frames))  # declination
jit = np.convolve(rng.normal(0, 1.6, len(frames)), np.ones(3) / 3, mode="same")
f0 += jit

def frame_kind(x):
    for ph, a, b, k, _ in PHONES:
        if a <= x < b:
            return k, a, ph
    return "s", 0, ""

segments, cur = [], []
prev_voiceless_end = None
for x, hz in zip(frames, f0):
    k, a, ph = frame_kind(x)
    voiced = k in VOICED or (k == "c" and ph == "d")
    if ph == "z" and x > 1.58:  # final /z/ of "symptoms" devoices
        voiced = False
    if voiced:
        if prev_voiceless_end is not None and x - prev_voiceless_end < 0.03:
            hz += 7 * (1 - (x - prev_voiceless_end) / 0.03)  # F0 perturbation after obstruent
        cur.append([float(x), round(float(hz), 1)])
    else:
        if cur:
            if len(cur) > 1:
                segments.append(cur)
            cur = []
        prev_voiceless_end = x + 0.01
if len(cur) > 1:
    segments.append(cur)

out = {
    "duration": DUR,
    "words": [{"w": w, "t0": a, "t1": b} for w, a, b in WORDS],
    "wave": wave,
    "pitch": segments,
    "pitchRange": [140, 300],
}
print("// Generated by scripts/speech_view.py. Do not edit by hand.")
print("// Modelled signal for the sentence below; replace with a real recording when available.")
print("export const speechView = " + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + " as const;")
