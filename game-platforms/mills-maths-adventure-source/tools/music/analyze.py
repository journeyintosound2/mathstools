import sys, importlib, numpy as np
from scipy.io import wavfile
from scipy import signal
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
mod = importlib.import_module(sys.argv[1])
sr, x = wavfile.read(f"out/{mod.SLUG}-loop.wav"); x = x.astype(float)
bar_s = mod.BPB * 60 / mod.BPM
f, t, S = signal.spectrogram(x.mean(1), sr, nperseg=4096, noverlap=2048)
fig, ax = plt.subplots(2, 1, figsize=(13, 6), gridspec_kw={"height_ratios": [3, 1]})
ax[0].pcolormesh(t, f, 10 * np.log10(S + 1e-12), vmin=-110, vmax=-40, shading="auto", cmap="magma")
ax[0].set_yscale("symlog", linthresh=200); ax[0].set_ylim(30, 20000); ax[0].set_title(f"{mod.TITLE} — spectrogram (section lines every 8 bars)")
for b in range(8, mod.BARS, 8): ax[0].axvline(b * bar_s, color="c", lw=.8)
w = int(sr * 0.4); k = len(x) // w
rms = 20 * np.log10(np.sqrt(np.mean(x[:k * w].mean(1).reshape(k, w) ** 2, axis=1)) + 1e-9)
ax[1].plot(np.arange(k) * 0.4, rms); ax[1].set_ylim(-45, -5); ax[1].set_ylabel("dB RMS")
for b in range(8, mod.BARS, 8): ax[1].axvline(b * bar_s, color="c", lw=.8)
plt.tight_layout(); plt.savefig(f"out/{mod.SLUG}-analysis.png", dpi=70)
F, P = signal.welch(x.mean(1), sr, nperseg=8192)
bands = [(30, 120), (120, 500), (500, 2000), (2000, 6000), (6000, 16000)]
print(mod.TITLE, "band energy dB:", [round(10 * np.log10(P[(F >= a) & (F < b)].sum() + 1e-15), 1) for a, b in bands])
