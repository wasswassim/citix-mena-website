"""Tom page mockups (Wassim, 29 Nov 2026): the screen videos and Tom mockups of the sales deck, and the real widgets
exported from the Figma file "Widgest_Citix_Mena", made into web files.

Sources (local only, never committed):
  - the sales deck  Desktop/DOCS/Internship/02_Sales_and_Product_Decks/Citix_sales_ver2_comments_maria_last.pptx
  - media/source/figma_widgets/*.png  (Figma exports at 2x, node ids in the README comment below)
Output (git-ignored: third-party brand campaigns and Figma exports stay out of the public repo):
  - media/web/tom/mock/   <name>.mp4 (H.264) + <name>.webm (VP9) + <name>.webp poster, tom-frame.webp, holiday-*.webp
  - media/web/tom/widgets/<name>.webp

The deck's screen videos are 288 x 864 (1:3), the size of Tom's screen in the deck's own Tom mockup (image53.png), so
the frame is that picture with its screen cut out; the page lays the video under it.

Figma nodes: weather_day 2:2, weather_night 80:13, heat 82:4, air 2:18, landmark 85:2, seatbelt 86:31,
headlights 86:42, street 86:13.

Run:  python scripts/tom_page_mockups.py
"""

import subprocess
import tempfile
import zipfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DECK = Path.home() / "Desktop/DOCS/Internship/02_Sales_and_Product_Decks/Citix_sales_ver2_comments_maria_last.pptx"
MOCK = ROOT / "media/web/tom/mock"
WIDGETS = ROOT / "media/web/tom/widgets"
FIGMA = ROOT / "media/source/figma_widgets"

# deck video -> web name (slide numbers in the comments)
VIDEOS = {
    "media9.mp4": "relevant-supermarket",  # 36 Sprite under a supermarket widget
    "media10.mp4": "relevant-seatbelt",  # 37 Mercedes-Benz under "Please fasten your seatbelt"
    "media11.mp4": "relevant-atm",  # 37 ADIB under the nearest-ATM widget
    "media12.mp4": "relevant-gym",  # 37 Rexona under the gym widget
    "media13.mp4": "dco-heat",  # 40 Sprite under the extreme heat alert
    "media15.mp4": "dco-day",  # 41 Nissan, daytime running lights
    "media16.mp4": "dco-night",  # 41 Nissan, headlights at night
    "media8.mp4": "format-standard",  # 32 Standard, 50 %
    "media6.mp4": "format-bluemagic",  # 32 BlueMagic, 65 %
    "media7.mp4": "format-spacecake",  # 32 SpaceCake, 100 %
    "media17.mp4": "portal-data",  # 44 Equiti, real-time figure
    "media18.mp4": "portal-countdown",  # 45 Careem, launch countdown
    "media19.mp4": "portal-live",  # 45 Hyundai, live score
    "media20.mp4": "custom-navigation",  # 47 Yas Mall navigation with Gucci
    "media21.mp4": "custom-countdown",  # 48 Aldar sale countdown
}
# deck pictures used as they are (slide 42: two Tom mockups, holiday creative under two weathers)
PICTURES = {"image70.png": "holiday-a", "image71.png": "holiday-b"}
FRAME = "image53.png"
SCREEN = (5, 76, 309, 970)  # the screen opening in image53 (x0, y0, x1, y1), measured 29 Nov 2026


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def main() -> None:
    MOCK.mkdir(parents=True, exist_ok=True)
    WIDGETS.mkdir(parents=True, exist_ok=True)
    deck = zipfile.ZipFile(DECK)
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        for src, name in VIDEOS.items():
            raw = t / src
            raw.write_bytes(deck.read(f"ppt/media/{src}"))
            vf = "scale=288:864:force_original_aspect_ratio=increase,crop=288:864,fps=25"
            ffmpeg("-i", str(raw), "-an", "-vf", vf, "-c:v", "libx264", "-crf", "24", "-preset", "slow",
                   "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(MOCK / f"{name}.mp4"))
            ffmpeg("-i", str(raw), "-an", "-vf", vf, "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0",
                   "-row-mt", "1", str(MOCK / f"{name}.webm"))
            # poster: 2 s in (the clips open on a shared intro frame)
            ffmpeg("-ss", "2", "-i", str(raw), "-vf", vf, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82",
                   str(MOCK / f"{name}.webp"))
            print(name)
        for src, name in PICTURES.items():
            raw = t / src
            raw.write_bytes(deck.read(f"ppt/media/{src}"))
            Image.open(raw).convert("RGBA").save(MOCK / f"{name}.webp", quality=86)
            print(name)
        raw = t / FRAME
        raw.write_bytes(deck.read(f"ppt/media/{FRAME}"))
        frame = Image.open(raw).convert("RGBA")
        hole = Image.new("RGBA", (SCREEN[2] - SCREEN[0], SCREEN[3] - SCREEN[1]), (0, 0, 0, 0))
        frame.paste(hole, SCREEN[:2])
        frame.save(MOCK / "tom-frame.webp", lossless=True)
        print("tom-frame", frame.size)
    for png in sorted(FIGMA.glob("*.png")):
        Image.open(png).convert("RGBA").save(WIDGETS / f"{png.stem}.webp", quality=88)
        print("widget", png.stem)


if __name__ == "__main__":
    main()
