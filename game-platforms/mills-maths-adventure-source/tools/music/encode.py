"""Encode the game files + a listening preview from out/island-holiday-loop.wav."""
import subprocess, json, numpy as np
from scipy.io import wavfile
SR = 48000
P = SR // 2                       # 0.5 s of wrap-around padding each side
sr, x = wavfile.read("out/island-holiday-loop.wav")
L = len(x)
padded = np.concatenate([x[-P:], x, x[:P]])
wavfile.write("out/padded.wav", SR, padded)
def run(*a): subprocess.run(a, check=True, capture_output=True)
run("ffmpeg", "-y", "-i", "out/padded.wav", "-c:a", "libopus", "-b:a", "64k", "-vbr", "on",
    "-application", "audio", "-frame_duration", "20", "-metadata", "title=Island Holiday",
    "-metadata", "artist=Mills Maths Adventure", "out/island-holiday.webm")
run("ffmpeg", "-y", "-i", "out/padded.wav", "-c:a", "libmp3lame", "-q:a", "6", "-ar", "48000",
    "-metadata", "title=Island Holiday", "-metadata", "artist=Mills Maths Adventure", "out/island-holiday.mp3")
# listening preview: the loop twice, then a 6 s fade
prev = np.concatenate([x, x, x[:6 * SR] * np.linspace(1, 0, 6 * SR)[:, None] ** 2])
wavfile.write("out/preview.wav", SR, prev)
run("ffmpeg", "-y", "-i", "out/preview.wav", "-c:a", "libmp3lame", "-b:a", "160k", "out/Island Holiday preview.mp3")
info = {"loopStart": P / SR, "loopEnd": (P + L) / SR, "loopSeconds": L / SR, "padSeconds": P / SR}
json.dump(info, open("out/loop-points.json", "w"), indent=1)
print(json.dumps(info))
