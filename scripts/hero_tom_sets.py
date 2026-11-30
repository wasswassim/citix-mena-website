"""The three places of the hero as 3D sets: how far every point of each clip is from the camera, read off its perspective.

    python scripts/hero_tom_sets.py   # media/source/hero_tom/sets/{place}.npy for hero_tom_sets_blender.py, and a picture of each

Distances are in units of the distance to Tom. On flat ground they follow from the height in the frame; anything that stands
on the ground is as far as the line where it touches it. All coordinates are pixels of the 1920 x 1080 clips.
"""
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

DIR = Path(__file__).resolve().parent.parent / "media" / "source" / "hero_tom"
W, H, FOOT = 1920, 1080, 729
SHOWN = {"desert": 150, "oldtown": 180, "city": 150}  # frames each place is on screen
HORIZON = {"desert": 640, "oldtown": 616, "city": 638}
# Real far things barely grow when a camera moves 3 m. Distances beyond Tom are drawn in, so that the place comes along with
# the camera: FAR is what one over the distance tends to (0.40 = the sky is 2.5 times as far as Tom).
FAR = 0.40

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def ground(place, row, level=0.0):
    """Distance of flat ground seen at a row; level: how far below Tom's foot, in pixels at Tom."""
    return (FOOT - HORIZON[place] + level) / np.maximum(row - HORIZON[place], 1.5)


def along(points):
    """A line through (x, y) points, as y for every column."""
    xs, ys = zip(*points)
    return np.interp(np.arange(W), xs, ys).astype(np.float32)[None, :]


class Set:
    def __init__(self, place):
        self.place = place
        self.near = np.full((H, W), 1 / 60, np.float32)  # one over the distance; starts as sky

    def paint(self, mask, dist):
        self.near = np.where(mask, 1 / np.broadcast_to(np.asarray(dist, np.float32), (H, W)), self.near)

    def shape(self, points, dist):
        im = Image.new("L", (W, H))
        ImageDraw.Draw(im).polygon(points, fill=255)
        self.paint(np.asarray(im) > 127, dist)


def city():
    s = Set("city")
    s.shape([(0, 0), (596, 0), (596, 640), (0, 640)], 7)                                  # towers
    s.shape([(596, 305), (728, 305), (728, 640), (596, 640)], 11)
    s.shape([(1120, 443), (1225, 443), (1225, 640), (1120, 640)], 12)
    s.shape([(1220, 45), (1465, 0), (1465, 640), (1220, 640)], 8)
    s.shape([(1460, 0), (1920, 0), (1920, 640), (1460, 640)], 5.5)
    base = along([(0, 678), (230, 676), (320, 667), (640, 658), (900, 655), (1100, 657), (1250, 659), (1420, 664), (1580, 673),
                  (1700, 685), (1919, 698)])
    crowns = along([(0, 240), (130, 185), (250, 215), (335, 330), (345, 425), (480, 425), (560, 455), (640, 500), (720, 543),
                    (800, 568), (850, 578), (900, 598), (950, 605), (990, 580), (1080, 558), (1200, 518), (1300, 450), (1450, 415),
                    (1500, 395), (1600, 315), (1700, 295), (1760, 285), (1830, 245), (1919, 255)])
    s.paint((yy > crowns) & (yy <= base), ground("city", base))
    s.paint(yy > base, ground("city", yy))
    # the lights mirrored in the polished stone stay nearly upright under the lights themselves
    k = 0.65 * np.clip((790 - yy) / 48, 0, 1)
    s.near = np.where((yy > base) & (yy < 790), s.near * (1 - k) + k / ground("city", base), s.near)
    s.shape([(1470, 530), (1496, 530), (1496, 680), (1470, 680)], ground("city", 679))    # lamp posts
    s.shape([(384, 525), (402, 525), (402, 672), (384, 672)], ground("city", 671))
    s.shape([(0, 490), (26, 490), (26, 706), (0, 706)], ground("city", 705))
    return s.near


def oldtown():
    s = Set("oldtown")
    s.shape([(595, 215), (740, 203), (800, 235), (800, 420), (640, 420)], 2.6)             # wind tower
    s.shape([(895, 545), (1080, 520), (1080, 660), (895, 660)], 3.0)                       # the lane
    s.shape([(1490, 290), (1690, 190), (1790, 200), (1490, 470)], 1.5)                     # palms behind the right wall
    s.shape([(1405, 385), (1500, 385), (1500, 560), (1405, 560)], 1.6)
    s.shape([(640, 415), (893, 415), (893, 667), (640, 667)], ground("oldtown", 667))      # house in the centre
    right = along([(0, 648), (1000, 650), (1080, 664), (1285, 689), (1465, 704), (1919, 704)])
    s.shape([(1000, 560), (1060, 520), (1295, 510), (1295, 548), (1470, 540), (1470, 704), (1285, 692), (1080, 666), (1000, 652)],
            ground("oldtown", right))
    s.shape([(570, 340), (650, 340), (750, 440), (770, 560), (735, 684), (680, 684), (640, 420)], ground("oldtown", 682))  # tree
    left = along([(0, 762), (215, 741), (220, 736), (685, 686), (1919, 686)])
    s.shape([(0, 146), (30, 150), (640, 380), (640, 510), (685, 516), (685, 686), (220, 737), (215, 744), (0, 762)],
            ground("oldtown", left))
    wall = along([(0, 704), (1464, 715), (1595, 757), (1730, 783), (1919, 829)])
    s.shape([(1464, 420), (1500, 400), (1919, 139), (1919, 829), (1730, 783), (1595, 757), (1464, 716)], ground("oldtown", wall))
    base = np.where(np.arange(W)[None] < 686, left, np.where(np.arange(W)[None] >= 1464, wall, right))
    base = np.where((np.arange(W)[None] >= 686) & (np.arange(W)[None] < 893), 668, base)
    s.paint(yy > base, ground("oldtown", yy))
    return s.near


def desert():
    s = Set("desert")
    crest = along([(0, 472), (100, 498), (340, 528), (860, 552), (1120, 545), (1300, 520), (1400, 520), (1480, 533), (1919, 533)])
    t = np.clip((yy - crest) / (698 - crest), 0, 1)
    s.paint((yy > crest) & (yy <= 700), 1 / (1 / 6 + (1 / 1.6 - 1 / 6) * t ** 1.5))        # dune behind dune
    s.shape([(0, 474), (160, 532), (320, 555), (420, 600), (640, 640), (900, 700), (0, 700)], 1.9 - 0.5 * np.clip((yy - 480) / 220, 0, 1))
    s.shape([(1410, 698), (1480, 648), (1820, 592), (1919, 545), (1919, 700)], 1.5)
    s.paint((yy > 699) & (yy <= 800), np.minimum(ground("desert", yy), 1.6))               # bank
    s.shape([(1690, 525), (1850, 525), (1850, 655), (1790, 705), (1740, 705), (1690, 655)], 1.45)
    s.shape([(1505, 635), (1650, 635), (1650, 700), (1505, 700)], 1.35)
    s.shape([(1230, 698), (1400, 680), (1919, 690), (1919, 747), (1500, 735)], 1.12)       # grass on the right
    s.shape([(240, 720), (330, 690), (410, 662), (480, 688), (560, 680), (605, 690), (605, 706), (480, 745), (240, 757)], 1.0)
    s.shape([(0, 640), (60, 660), (200, 682), (235, 765), (100, 795), (0, 800)], 0.88)
    shore = along([(0, 799), (100, 795), (235, 763), (500, 749), (1000, 742), (1450, 734), (1919, 748)])
    line = along([(0, 797), (100, 790), (235, 762), (500, 748), (1000, 744), (1450, 740), (1919, 747)])
    mirror = np.clip(2 * line - yy, 0, H - 1).astype(int)  # the lake shows the place turned over, as deep as the place is,
    shown = np.take_along_axis(s.near, mirror, axis=0)
    surface = 1 / ground("desert", yy, level=16)           # and its own ripples, as near as the water is
    k = 0.25 * np.clip((800 - np.abs(xx - W / 2)) / 350, 0, 1)
    s.near = np.where(yy > shore, shown * (1 - k) + surface * k, s.near)
    return s.near


def depth(place):
    near = {"city": city, "oldtown": oldtown, "desert": desert}[place]()
    near = np.where(near < 1, FAR + (1 - FAR) * near, near)
    near = np.pad(near, 3, mode="edge")
    for axis in (0, 1):  # softens the steps a little
        near = np.mean([np.roll(near, k, axis) for k in range(-3, 4)], axis=0)
    return near[3:-3, 3:-3].astype(np.float32)


if __name__ == "__main__":
    (DIR / "sets").mkdir(exist_ok=True)
    for place, n in SHOWN.items():  # the clips slowed to the time their place is on screen, at 25 fps
        out = DIR / "clips" / place
        out.mkdir(parents=True, exist_ok=True)
        if not (out / "0001.png").exists():
            slow = (n + 5) / 25 / (121 / 24)
            subprocess.run(["ffmpeg", "-v", "error", "-i", str(DIR / f"{place}_clip_1.mp4"), "-vf",
                            f"setpts=PTS*{slow:.4f},minterpolate=fps=25:mi_mode=mci:mc_mode=aobmc:vsbmc=1:scd=none",
                            "-frames:v", str(n), str(out / "%04d.png")], check=True)
    for place in HORIZON:
        near = depth(place)
        np.save(DIR / "sets" / f"{place}.npy", near)
        Image.fromarray(np.clip(near * 110, 0, 255).astype(np.uint8)).save(DIR / "sets" / f"{place}.png")
        print(place, near.min(), near.max())
