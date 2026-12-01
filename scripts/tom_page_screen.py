"""Tom's screen, frame by frame, for the two Blender films of the Tom page.

    python scripts/tom_page_screen.py [open] [zoom]   # media/source/tom_page/screen_open/0000.png ... / screen_zoom/...

The screen is 2 x 6 m, drawn at 900 x 2700.
open: the company's own screen video (sales deck, slide 40, "Dynamic Creative Optimization, example 1": an extreme-heat
      widget on top, the cold-drink ad below), copied from the deck to media/source/tom_page/company_screen
      (frames/0000.png ... 0239.png, 288 x 856, 30 fps). Wassim, 27 Nov 2026: the company's content, not generated.
zoom: the Dubai clip that forms from line art (tom_zoom_dubai_clip.py, frames in media/source/tom_page/dubai/clip_frames).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "media" / "source" / "tom_page"
W, H = 900, 2700
OPEN_FRAMES, ZOOM_FRAMES = 240, 96
# the opening film: screen off until frame 18, on by 38; the company video plays from frame 30 and ends on frame 172,
# then holds its last state (the heat widget above "Cool down - grab a Sprite!") for the widget and ad steps.
# Retimed (Wassim, 30 Nov 2026): while the analytics step holds the whole Tom (frames 112-128, snap at 120) the video
# is in its clean full-screen Sprite shot (clip frames 88-118: bottle, logo and "Melting under the sun?" all whole),
# not in the wipe that cut the text off. (film frame, clip frame), straight lines between.
POWER = (18, 38)
PLAY = ((30, 0), (108, 88), (132, 118), (172, 239))


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def cover(path, cx, size, zoom=1.0):
    """The still cropped around column cx to fill size, enlarged by zoom about its centre."""
    im = Image.open(path).convert("RGB")
    w, h = size
    ch = min(im.height, im.width * h / w) / zoom  # the largest box of the slot's shape that fits the source
    cw = ch * w / h
    x0 = min(max(cx - cw / 2, 0), im.width - cw)
    y0 = (im.height - ch) / 2
    return im.resize(size, Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))


def opening(first=0):
    """240 frames: off, then the company's video powers on and plays, then holds its widget-and-ad state."""
    out = OUT / "screen_open"
    out.mkdir(parents=True, exist_ok=True)
    clip = sorted((OUT / "company_screen" / "frames").glob("*.png"))
    for f in range(first, OPEN_FRAMES):
        k = round(np.interp(f, [x for x, _ in PLAY], [y for _, y in PLAY]) * (len(clip) - 1) / 239)
        im = cover(clip[k], 144, (W, H)).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        power = smooth((f - POWER[0]) / (POWER[1] - POWER[0]))
        if power < 1:
            im = Image.fromarray((np.asarray(im).astype(np.float32) * power).astype(np.uint8))
        im.save(out / f"{f:04d}.png", compress_level=1)


def zoom():
    """96 frames: only the city, edge to edge on the whole screen (no widgets, no ad slot, Wassim 27 Nov 2026).
    Dubai forms from line art while the camera pulls back, complete at 85 % of the scroll."""
    out = OUT / "screen_zoom"
    out.mkdir(parents=True, exist_ok=True)
    clip = sorted((OUT / "dubai" / "clip_frames").glob("*.png"))
    for f in range(ZOOM_FRAMES):
        city = clip[round(min(1.0, f / (ZOOM_FRAMES - 1) / 0.85) * (len(clip) - 1))]
        cover(city, 540, (W, H)).save(out / f"{f:04d}.png", compress_level=1)


if __name__ == "__main__":
    import sys
    films = sys.argv[1:] or ["open", "zoom"]
    if "open" in films:
        opening()
    if "zoom" in films:
        zoom()
