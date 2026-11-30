"""The film on Tom's screen in the hero: the first 7.2 s of the company's Baloo_EN.mp4 (turning X, slogan, CITIX MENA logo),
before its Baloo-only text, as a seamless 180-frame loop at 25 fps on Tom's 1:3 screen.

    python scripts/hero_tom_screen.py   # media/source/hero_tom/Baloo_EN.mp4 -> media/source/hero_tom/screen/0000.png ...
"""
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

DIR = Path(__file__).resolve().parent.parent / "media" / "source" / "hero_tom"
W, H, LOOP, FADE = 512, 1536, 180, 5  # frames; the last FADE frames dissolve into the start of the next turn

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(DIR / "Baloo_EN.mp4"), "-frames:v", str(LOOP + FADE), "-pix_fmt",
                      "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
film = np.frombuffer(raw, np.uint8).reshape(LOOP + FADE, 1024, W, 3).astype(np.float32)
for i in range(FADE):  # the tail past the loop point goes over the first frames, so frame 179 -> 0 is continuous
    k = (i + 1) / (FADE + 1)
    film[i] = film[LOOP + i] * (1 - k) + film[i] * k

ramp = np.interp(np.arange(1024), [60, 170, 890, 965], [0, 1, 1, 0])[:, None, None]  # fades out the corner marks
(DIR / "screen").mkdir(exist_ok=True)
for i in range(LOOP):
    f = np.clip((film[i] - 10) * 255 / 245, 0, 255) * ramp  # the film's black is slightly warm: make it black
    im = Image.fromarray(f.astype(np.uint8)).resize((round(W * 1.2), round(1024 * 1.2)), Image.LANCZOS)
    out = Image.new("RGB", (W, H))
    out.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
    out.save(DIR / "screen" / f"{i:04d}.png")
