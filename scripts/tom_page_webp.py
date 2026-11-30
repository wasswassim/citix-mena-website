"""Tom page films (26 Nov 2026): Blender PNG frames -> web frames.

media/source/tom_page/{open,zoom}/0000.png ... -> media/web/tom/{open,zoom}/0000.webp (1600 x 900) + anchors.json,
read by components/ScrollFilm.tsx. Run after scripts/tom_page_blender.py:  python scripts/tom_page_webp.py [open|zoom]
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "media" / "source" / "tom_page"
DST = ROOT / "media" / "web" / "tom"
QUALITY = 78

for film in sys.argv[1:] or ["open", "zoom"]:
    if film not in ("open", "zoom"):
        sys.exit(f"unknown film {film}")
    src, dst = SRC / film, DST / film
    anchors = json.loads((src / "anchors.json").read_text())
    frames = sorted(src.glob("[0-9][0-9][0-9][0-9].png"))
    if not frames:
        sys.exit(f"no frames in {src}")
    # the frames must run 0000..N-1 with no gap, as ScrollFilm counts them
    names = [int(f.stem) for f in frames]
    if names != list(range(len(frames))):
        sys.exit(f"{film}: frames missing ({len(frames)} found, last {names[-1]})")
    dst.mkdir(parents=True, exist_ok=True)
    for old in dst.glob("*.webp"):
        old.unlink()
    total = 0
    for f in frames:
        out = dst / f"{f.stem}.webp"
        with Image.open(f) as im:
            im.convert("RGB").resize((1600, 900), Image.LANCZOS).save(out, "WEBP", quality=QUALITY, method=6)
        total += out.stat().st_size
    (dst / "anchors.json").write_text(json.dumps(anchors, separators=(",", ":")))
    print(f"{film}: {len(frames)} frames, {total / 1e6:.1f} MB, avg {total / len(frames) / 1e3:.0f} KB")
