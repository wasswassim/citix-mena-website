"""The hero loop: the Blender Tom in three places, joined by hard cuts, during one steady push-in.

    python scripts/hero_tom_comp.py [--frames 0,75,90] [--out DIR]   # media/source/hero_tom/loop/0000.png ... 0359.png

Needs tom/ (hero_tom_blender.py) and sets/ (hero_tom_sets_blender.py): the same camera move toward the same point, rendered
apart. Tom's foot stays at FOOT in every frame. Seen straight on, his reflection is his own picture turned over.
Wassim: hard cuts between the places, no fade or other effect, also at the loop point.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

DIR = Path(__file__).resolve().parent.parent / "media" / "source" / "hero_tom"
W, H = 1920, 1080
FOOT = 0.675
SPEED, FPS = 0.02507, 25  # the dolly of hero_tom_blender.py
# in each generated place: where Tom stands, the edge of the water and the line it mirrors about, the top part that is
# stretched when the place moves down (all fractions of its height); how much it is enlarged, so that its size matches Tom's;
# colour, white balance, light, the tint of the light on Tom's metal; rough = stone or asphalt, with a soft short reflection
PLACES = {
    "desert": dict(file="desert_still_r2_1", ground=0.543, edge=0.560, mirror=0.558, sky=0.25, scale=1.0, sat=0.90,
                   warm=0, wb=(1, 1, 1), gain=0.95, tint=(1.75, 1.30, 1.05), rough=False),
    "oldtown": dict(file="oldtown_still_r3_1", ground=0.678, edge=0.678, mirror=0.678, sky=0.15, scale=1.0, sat=0.84,
                    warm=0.50, wb=(0.97, 0.98, 1.16), gain=1.15, tint=(1.35, 1.12, 0.95), rough=True),
    "city": dict(file="city_still_r3_1", ground=0.604, edge=0.604, mirror=0.604, sky=0.15, scale=1.3, sat=0.88,
                 warm=0.50, wb=(0.97, 0.98, 1.10), gain=1.15, tint=(1.20, 1.08, 1.0), rough=True),
}
FRAMES, EACH, LEAD = 360, 120, 30  # LEAD: each set's camera starts that many frames before its turn (hero_tom_sets_blender.py)


def zoom(frame, first=0):
    return (1 - SPEED * first / FPS) / (1 - SPEED * frame / FPS)


def sample(a, ys, xs):
    """Bilinear lookup of a (h, w, c) float image at row and column coordinates (grids)."""
    h, w = a.shape[:2]
    ys, xs = np.clip(ys, 0, h - 1.001), np.clip(xs, 0, w - 1.001)
    y0, x0 = ys.astype(int), xs.astype(int)
    fy, fx = (ys - y0)[..., None], (xs - x0)[..., None]
    return ((a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy)


def place(img, p, z=1.0):
    """The place at 1920 x 1080 with its ground on the foot line, zoomed by z about Tom's foot."""
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    z = z * p["scale"]
    v = p["ground"] + ((yy + 0.5) / H - FOOT) / z
    u = 0.5 + ((xx + 0.5) / W - 0.5) / z
    top = p["ground"] - FOOT / p["scale"]  # the place's height at the top of the frame, before the zoom
    if top < 0:
        v = np.where(v > p["sky"], v, p["sky"] * (v - top) / (p["sky"] - top))
    return sample(a, v * h - 0.5, u * w - 0.5)


def grade(out, p):
    grey = out @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    out = (grey[..., None] + (out - grey[..., None]) * p["sat"]) * np.array(p["wb"], np.float32)
    out[..., 2] = np.maximum(out[..., 2], out[..., 0] * p["warm"])  # lamps stay warm white, never yellow
    return np.clip(out * p["gain"], 0, 255)


def blur(a, r):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)


def composite(bg, tom, p, z, zp, t):
    """bg: the place; tom: RGBA render; z, zp: Tom's growth since frame 0 and since this place's first frame; t: seconds."""
    rgba = np.asarray(tom).astype(np.float32)
    rgb, al = rgba[..., :3], rgba[..., 3:] / 255
    metal = np.clip(1 - (rgb.max(2) - rgb.min(2)) / 40, 0, 1) * np.clip(1 - rgb.max(2) / 170, 0, 1)
    rgb = rgb * (1 + metal[..., None] * (np.array(p["tint"], np.float32) - 1))  # the place's light, not on the film
    foot = round(FOOT * H)
    edge = foot + (p["edge"] - p["ground"]) * H * zp
    line = foot + (p["mirror"] - p["ground"]) * H * zp

    # reflection: Tom turned over about the water, broken by small ripples that grow toward the camera, fading with depth
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    deep = np.clip((yy - edge) / (H - edge), 0, 1)
    amp = 0.0 if p["rough"] else 0.3 + 1.6 * deep
    rx = np.sin(yy * 0.31 + xx * 0.021 + t * 2.1) * 0.5 + np.sin(yy * 0.117 + xx * 0.034 - t * 1.3) + np.sin(yy * 0.053 - xx * 0.017 + t * 0.7)
    src_y, src_x = 2 * line - yy + np.sin(yy * 0.19 + xx * 0.06 + t) * amp * 0.5, xx + rx * amp
    pre = np.concatenate([rgb * al, al * 255], axis=2)
    ref = sample(pre, src_y, src_x)

    def soften(a, r):
        return np.concatenate([blur(a[..., :3], r), blur(np.repeat(a[..., 3:], 3, 2), r)[..., :1]], axis=2)

    if p["rough"]:  # sharper where Tom touches the ground
        far = np.clip((yy - edge) / 90, 0, 1)[..., None]
        ref = soften(ref, 3) * (1 - far) + soften(ref, 16) * far
    else:
        ref = soften(ref, 2)
    ref[(yy < edge) | (src_y < 0) | (src_y > H - 1)] = 0
    k = (0.60 * (1 - deep) ** 1.5 if p["rough"] else 0.80 - 0.35 * deep)[..., None]
    out = bg * (1 - ref[..., 3:] / 255 * k) + ref[..., :3] * k

    # soft contact shadow, then the light of the screen on the haze, the bank and the water
    d = np.sqrt(((xx - W * 0.517) / (70 * z)) ** 2 + ((yy - foot - 2) / (9 * z)) ** 2)
    out *= (1 - 0.55 * np.clip(1 - d, 0, 1) * (p["rough"] | (yy < edge + 2)))[..., None]
    lit = np.clip(rgb * al - 18, 0, None)
    out += blur(lit, 60) * 1.1 + blur(lit, 18) * 0.35
    spill = blur(lit, 45).sum(axis=0, keepdims=True).mean(axis=1)[0] / 1200  # the screen's colour this frame
    g = np.exp(-(((xx - W / 2) / (170 * z)) ** 2) - ((yy - foot - 4) / (13 * z)) ** 2)
    out += g[..., None] * np.clip(spill, 0, 60)

    base = (np.abs(xx - W * 0.5155) < 37.5 * z * 0.64) & (yy > foot - 7 * z) & (yy <= foot)
    out[base] *= 0.25  # under the base plate it is dark
    out = out * (1 - al) + rgb * al
    out += blur(np.where(al > 0, rgb, 0), 5) * 0.12 * al  # a trace of bloom on the screen itself
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def scene(k, f):
    """Place k with Tom in it, at frame f. """
    name = list(PLACES)[k]
    start = max(0, k * EACH - LEAD)
    bg = np.asarray(Image.open(DIR / "sets" / name / f"{f:04d}.png").convert("RGB")).astype(np.float32)
    tom = Image.open(DIR / "tom" / f"tom_{f:04d}.png")
    return np.asarray(composite(grade(bg, PLACES[name]), tom, PLACES[name], zoom(f), zoom(f, start), f / FPS)).astype(np.float32)


def frame(f):
    return scene(f // EACH, f)


def save(job):
    f, out = job
    Image.fromarray(np.clip(frame(f), 0, 255).astype(np.uint8)).save(out / f"{f:04d}.png", compress_level=1)
    return f


if __name__ == "__main__":
    def opt(flag, default):
        return sys.argv[sys.argv.index(flag) + 1] if flag in sys.argv else default

    dest = Path(opt("--out", DIR / "loop"))
    dest.mkdir(parents=True, exist_ok=True)
    todo = [int(x) for x in opt("--frames", "").split(",") if x] or range(FRAMES)
    with Pool(int(opt("--jobs", 5))) as pool:
        for f in pool.imap_unordered(save, [(f, dest) for f in todo]):
            print(f, end=" ", flush=True)
