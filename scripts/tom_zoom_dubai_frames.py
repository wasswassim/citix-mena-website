"""Tom page zoom-out (26 Nov 2026): the key frames for the Dubai city video shown on Tom's screen.

Source: Pexels 31084537, "Stunning Aerial View of Dubai Marina at Night" by Hassan Pasha (Pexels License), saved as
media/source/tom_page/dubai/pexels_31084537_full.jpg (3000 x 4000).
  end_frame.png   the photo cropped to 9:16 (1080 x 1920), tower logos and road signs painted out
  start_frame.png the same city as thin line art on the night sky: the video forms the city from it
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageOps

DIR = Path(__file__).resolve().parent.parent / "media" / "source" / "tom_page" / "dubai"
src = Image.open(DIR / "pexels_31084537_full.jpg").convert("RGB")

# logos and signs, full-image boxes (x0, y0, x1, y1) and where a clean patch of the same facade is taken from
PATCHES = [
    ((1392, 1530, 1442, 1670), (0, 170)),  # DAMAC, vertical
    ((1436, 1990, 1504, 2034), (0, 60)),  # DAMAC, small
    ((2222, 1686, 2294, 1728), (0, 70)),  # MAG
    ((2436, 1980, 2534, 2040), (0, 80)),  # EMAAR
    ((2022, 2156, 2074, 2190), (-60, 0)),  # hotel sign
    ((2172, 2160, 2228, 2194), (60, 0)),  # hotel sign
    ((1536, 3036, 1710, 3130), (0, 150)),  # road direction sign
    ((1950, 3110, 2000, 3170), (-60, 0)),  # metro sign
]
im = src.copy()
for (x0, y0, x1, y1), (dx, dy) in PATCHES:
    patch = src.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy)).filter(ImageFilter.GaussianBlur(1.5))
    mask = Image.new("L", (x1 - x0, y1 - y0), 0)
    mask.paste(255, (4, 4, x1 - x0 - 4, y1 - y0 - 4))
    im.paste(patch, (x0, y0), mask.filter(ImageFilter.GaussianBlur(3)))

# 9:16 crop: the towers and Sheikh Zayed Road, less empty sky; the left edge (billboard, minarets) stays out
X0, W = 650, 1900
H = round(W * 16 / 9)
end = im.crop((X0, 4000 - H, X0 + W, 4000)).resize((1080, 1920), Image.LANCZOS)
end.save(DIR / "end_frame.png")

# line art: the edges of the city in thin cool white, on a plain night-navy gradient
g = ImageOps.grayscale(end).filter(ImageFilter.GaussianBlur(1.2))
edges = g.filter(ImageFilter.FIND_EDGES)
edges = ImageOps.autocontrast(edges, cutoff=2).point(lambda v: 0 if v < 70 else min(255, int((v - 70) * 1.6)))
sky = Image.linear_gradient("L").resize(end.size).point(lambda v: int(v * 0.6))  # night navy, lighter low down
sky = Image.merge("RGB", [sky.point(lambda v: 4 + v // 12), sky.point(lambda v: 7 + v // 9), sky.point(lambda v: 16 + v // 5)])
line = Image.new("RGB", end.size, (214, 228, 255))
start = Image.composite(line, sky, edges.point(lambda v: min(255, int(v * 1.15))))
start.save(DIR / "start_frame.png")

sheet = Image.new("RGB", (1080 * 2 + 40, 1920), (255, 255, 255))
sheet.paste(start, (0, 0))
sheet.paste(end, (1120, 0))
sheet.resize((sheet.width // 3, sheet.height // 3), Image.LANCZOS).save(DIR / "_frames_sheet.jpg", quality=88)
print("ok", end.size)
