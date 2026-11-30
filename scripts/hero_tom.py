"""Hero background "Tom, three places" (25 Nov 2026): the three empty places behind New Tom. The desert is
from round 2; the old town and the city are round 3.

Tom himself is the company's 3D model, rendered by hero_tom_blender.py. Here: three stills with the same camera and the same
empty bank, then one locked-off clip from each. The push-in and the changes of place are made in the edit.

    python scripts/hero_tom.py quote    # free: the exact prices, nothing is generated
    python scripts/hero_tom.py prompt   # print the prompts
    python scripts/hero_tom.py stills --yes   # the stills not made yet, after Wassim's OK on the exact quote
    python scripts/hero_tom.py clips --yes    # the clips not made yet, from the stills, after Wassim's OK
"""
import json
import sys

from PIL import Image, ImageDraw

import hero_tom_comp as comp
import higgsfield as hf

STILL_MODEL = "marketing-studio/image"
CLIP_MODEL = "kling-video/v4.0/image-to-video"
CLIP_SECONDS = 5  # 3.2 s of each place, plus the overlaps
QUALITY = "medium"
STILLS_BUDGET_USD = 0.192  # round 3, Wassim: "OK $0.192", 25 Nov 2026 (round 1: $0.276, round 2: $0.281)
CLIPS_BUDGET_USD = 2.8185  # Wassim: "OK $2.82", 25 Nov 2026
DIR = hf.ROOT / "media" / "source" / "hero_tom"
PLACES = ("desert", "oldtown", "city")  # sunset, moonlit old town, blue hour in the new city
STILLS = {"desert": "desert_still_r2", "oldtown": "oldtown_still_r3", "city": "city_still_r3"}

CAMERA = (
    "Photorealistic cinematic wide photograph, 16:9, 28 mm lens, {eye}, level horizon, very deep composition with a near "
    "foreground, a middle ground and a far background. Reference image 1 is only a rough layout guide of flat colours: "
    "{guide} Keep those positions and replace the flat colours with the real place. The bare ground in the exact centre, "
    "at two thirds of the frame height, stays completely empty, and what is behind it is far away and simple, because a "
    "slim 7 m tall object will be added there later. The top left of the frame is darker and calm.\n"
)
WATER = dict(eye="camera low over the water", guide=(
    "the dark shape is still, reflective water down to the bottom edge of the frame, and the paler shape behind it is a "
    "small, flat, bare piece of ground."))
SQUARE = dict(eye="camera at chest height on the ground, as a person would photograph it", guide=(
    "the large lower shape is the empty paved ground, running from the bottom edge to the pale spot in the middle of the "
    "square; the two upright shapes are the house walls on the left and right."))
STREET = dict(eye="camera at chest height on the near pavement, looking straight across the street", guide=(
    "the dark horizontal band is an empty asphalt street that crosses the frame from side to side; the pale strip above "
    "it is the far pavement, with the empty spot in its middle; the pale strip at the bottom edge is the near pavement."))
VIEW = {"desert": WATER, "oldtown": SQUARE, "city": STREET}
PROMPTS = {
    "desert": (
        "PLACE: a small oasis lake in the great dunes of the Empty Quarter, UAE, at sunset. Many dunes, layer behind layer "
        "to the horizon, filling the frame from side to side: tall, sharp, wind-carved crests with long curved ridgelines, "
        "fine wind ripples on the nearest slopes and deep shadows between them. The lake is small and irregular, held "
        "between two dune slopes that come down to the water at the left and right of the foreground, with a little "
        "green-grey grass and a few date palms at its far edges. The sun is very low behind the far dunes, to the right of "
        "the centre, partly hidden by a crest: it rims the ridgelines and lights the sand blowing off them. The sky goes "
        "from soft amber and dusty rose at the horizon to deep slate blue at the top, and the lake mirrors it. Natural, "
        "restrained colour, as on a real evening; not orange all over.\n"
    ),
    "oldtown": (
        "PLACE: an old Emirati quarter at night, like the historic creekside districts of Dubai and Sharjah, restored and "
        "quiet. A wide, empty square paved with large worn stone slabs, some darker bands, narrows into a lane that bends "
        "away in the far centre. Low houses of rough, sand-coloured coral stone and gypsum plaster, 6 to 9 m high, frame it "
        "on both sides: flat roofs with small rounded battlements, arched niches with carved gypsum screens, small square "
        "windows, wooden beam ends, a heavy old teak door; a long plain wall on the right runs into the distance, a palm "
        "leaf (areesh) fence stands at the back. One square wind tower (barjeel) with tall slender openings rises behind "
        "the roofs left of the centre, softly lit. Small wall lamps and hidden ground lamps wash the rough plaster in "
        "uneven pools of soft warm-white light, with real shadows between them; the slabs reflect it faintly. A thin "
        "crescent moon, small and sharp, right of the centre in a deep, clear night-blue sky. A real photograph of a "
        "real, lived-in place: irregular plaster, stains, worn edges, small imperfections. The light is warm but natural, "
        "never orange or yellow all over; the sky and shadows stay blue and cool.\n"
    ),
    "city": (
        "PLACE: a boulevard in modern Dubai at blue hour, seen straight across the street. In the foreground a clean, dark, "
        "empty asphalt street with a kerb on each side, two lanes and a white dashed line, slightly polished, reflecting "
        "the lights. On its far side a wide promenade of large beige and grey stone tiles, polished and reflective, deep "
        "and open in the centre. Tall date palms line the promenade in two rows leading away, at the left and right of the "
        "centre, their trunks and some fronds wrapped in small warm-white string lights; behind them, far away, more lit "
        "palms and slim white light columns, low hedges, street lamps, a lit stone hotel facade at the right. Behind all "
        "this stand tall residential towers, beige stone with dark glass, many balconies and some lit windows, at the left "
        "and right, stepping down toward the centre and leaving a wide opening of deep blue evening sky. Ordinary "
        "residential towers with flat or plain tops, different from each other, none of them a known building. A real "
        "photograph as a visitor would take it: natural exposure, real materials, believable scale, slight unevenness; "
        "not glossy, not a rendering. Street and promenade are clean and empty, no vehicles.\n"
    ),
}
LOOK = (
    "Real place, real light, fine detail, high contrast, no noise.\n"
    "Avoid: any screen, billboard, sign, totem, post or kiosk; sign gantry, traffic sign, parked vehicle, bicycle; Burj Khalifa, Burj Al Arab, Dubai Frame, Ain Dubai, Cayan "
    "twisted tower, Museum of the Future, Atlantis or any other real landmark; mosques, domes or minarets; people; any "
    "text, lettering, numbers, flag, logo or watermark; neon or acid colours; sci-fi or futuristic styling; abstract CGI "
    "look; a perfectly symmetrical picture; flat coloured shapes from the layout guide."
)
MOTION = {
    "desert": "Fine sand streams off the dune crests from left to right and the palm fronds sway slightly.",
    "oldtown": "A light night breeze moves a few palm leaves behind the roofs; the lamps stay steady and a little dust drifts in their light.",
    "city": "The palm fronds sway slightly, the string lights twinkle very gently and a few tower windows change.",
}


def layout(place: str):
    """The flat guide that fixes the ground where Tom will stand (his foot is always at 67.5%)."""
    out = DIR / f"guide_{place}.png"
    w, h = 1920, 1080
    im = Image.new("RGB", (w, h), (84, 92, 104))
    d = ImageDraw.Draw(im)

    def shape(points, fill):
        d.polygon([(x * w, y * h) for x, y in points], fill=fill)

    if place == "desert":
        d.rectangle((0, 0.64 * h, w, h), fill=(70, 72, 76))
        d.ellipse((0.36 * w, 0.655 * h, 0.64 * w, 0.725 * h), fill=(128, 124, 118))
        shape([(0.22, 0.715), (0.40, 0.700), (0.62, 0.700), (0.80, 0.720), (0.74, 0.80), (0.82, 0.92), (0.78, 1.0), (0.20, 1.0),
               (0.16, 0.90), (0.27, 0.80)], (22, 28, 38))
    elif place == "oldtown":
        shape([(0, 0.76), (0.30, 0.655), (0.40, 0.635), (0.60, 0.635), (0.72, 0.660), (1, 0.78), (1, 1), (0, 1)], (92, 86, 78))
        shape([(0, 0.26), (0.16, 0.36), (0.30, 0.42), (0.30, 0.655), (0, 0.76)], (66, 60, 54))
        shape([(1, 0.14), (0.72, 0.44), (0.72, 0.660), (1, 0.78)], (66, 60, 54))
        d.ellipse((0.42 * w, 0.655 * h, 0.58 * w, 0.695 * h), fill=(128, 124, 118))
    else:
        d.rectangle((0, 0.630 * h, w, 0.715 * h), fill=(128, 124, 118))
        d.rectangle((0, 0.715 * h, w, 0.925 * h), fill=(30, 32, 36))
        d.rectangle((0, 0.925 * h, w, h), fill=(112, 108, 102))
    im.save(out)
    return out


def still(place: str) -> dict:
    return {"prompt": CAMERA.format(**VIEW[place]) + PROMPTS[place] + LOOK, "aspect_ratio": "16:9", "resolution": "2k", "quality": QUALITY,
            "enhance_prompt": False, "image_urls": [hf.upload(layout(place))]}


def clip(place: str, first: str) -> dict:
    water = "The water ripples very gently. " if VIEW[place] is WATER else ""
    prompt = ("One continuous shot, no cuts. The camera is completely locked off on a tripod: no push-in, no pan, no zoom, "
              f"no shake. {MOTION[place]} {water}The ground, the rock and the buildings never move, "
              "and the bare ground in the centre stays empty. Light, colour and exposure stay constant. No new objects, no "
              "people, no text, no logos.")
    return {"image_url": first, "prompt": prompt, "duration": CLIP_SECONDS, "resolution": "1080p"}


def run_stills():
    state_file = DIR / "jobs.json"
    state = json.loads(state_file.read_text(encoding="utf-8")) if state_file.exists() else {}
    todo = {pl: still(pl) for pl in PLACES if STILLS[pl] not in state}
    usd = {pl: hf.estimate(STILL_MODEL, p) for pl, p in todo.items()}
    spent = sum(j["usd"] for k, j in state.items() if k.endswith("_r3"))
    if spent + sum(usd.values()) > STILLS_BUDGET_USD + 1e-6:
        raise hf.HiggsfieldError("Refused: above the approved quote")
    for pl, p in todo.items():
        res = hf.generate(STILL_MODEL, p, confirm=True)
        state[STILLS[pl]] = {"request_id": res["request_id"], "usd": usd[pl]}
        state_file.write_text(json.dumps(state, indent=2), encoding="utf-8")
    for pl in todo:
        res = hf.wait(state[STILLS[pl]]["request_id"])
        print(pl, res.get("status"), hf.download(res, DIR, prefix=STILLS[pl]) if res.get("status") == "completed" else "")


def run_clips():
    """One locked-off clip from each still, as it is framed behind Tom."""
    state_file = DIR / "jobs.json"
    state = json.loads(state_file.read_text(encoding="utf-8"))
    todo = {}
    for pl in PLACES:
        if f"{pl}_clip" not in state:
            p = comp.PLACES[pl]
            first = DIR / f"{pl}_first.png"
            Image.fromarray(comp.place(Image.open(DIR / f"{p['file']}.png"), p).clip(0, 255).astype("uint8")).save(first)
            todo[pl] = clip(pl, hf.upload(first))
    usd = {pl: hf.estimate(CLIP_MODEL, p) for pl, p in todo.items()}
    spent = sum(j["usd"] for k, j in state.items() if k.endswith("_clip"))
    if spent + sum(usd.values()) > CLIPS_BUDGET_USD + 1e-6:
        raise hf.HiggsfieldError("Refused: above the approved quote")
    for pl, p in todo.items():
        res = hf.generate(CLIP_MODEL, p, confirm=True)
        state[f"{pl}_clip"] = {"request_id": res["request_id"], "usd": usd[pl]}
        state_file.write_text(json.dumps(state, indent=2), encoding="utf-8")
    for pl in todo:
        res = hf.wait(state[f"{pl}_clip"]["request_id"])
        print(pl, res.get("status"), hf.download(res, DIR, prefix=f"{pl}_clip") if res.get("status") == "completed" else "")


if __name__ == "__main__":
    if sys.argv[1:] == ["quote"]:
        stills = clips = 0.0
        for pl in PLACES:
            p = still(pl)
            a, b = hf.estimate(STILL_MODEL, p), hf.estimate(CLIP_MODEL, clip(pl, p["image_urls"][0]))
            stills, clips = stills + a, clips + b
            print(f"{pl:7} still ${a:.4f}   clip {CLIP_SECONDS} s 1080p ${b:.4f}   prompt {len(p['prompt'])} characters")
        print(f"stills ${stills:.4f}   clips ${clips:.4f}")
    elif sys.argv[1:] == ["prompt"]:
        for pl in PLACES:
            print(f"### {pl} still\n{still(pl)['prompt']}\n\n### {pl} clip\n{clip(pl, '')['prompt']}\n")
    elif sys.argv[1:] == ["stills", "--yes"]:
        run_stills()
    elif sys.argv[1:] == ["clips", "--yes"]:
        run_clips()
    else:
        print(__doc__)
