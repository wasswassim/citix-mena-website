"""Tom page zoom-out (26 Nov 2026): the Dubai city that forms on Tom's screen as the camera pulls back.

Kling 4.0, first frame = the city as line art, last frame = the real photo (both from tom_zoom_dubai_frames.py).
The camera is locked off: Blender makes the pull-back, this clip only plays on the screen, scrubbed by the scroll.

    python scripts/tom_zoom_dubai_clip.py quote   # free
    python scripts/tom_zoom_dubai_clip.py --yes   # Wassim: "OK $1.50", 26 Nov 2026
"""
import json
import sys

import higgsfield as hf

MODEL = "kling-video/v4.0/image-to-video"
BUDGET_USD = 1.5032  # quoted to Wassim as $1.50 (8 s x $0.1879)
DIR = hf.ROOT / "media" / "source" / "tom_page" / "dubai"
PROMPT = (
    "Locked-off camera, no camera movement, no zoom. A night view of Dubai Marina, first as a thin white architectural "
    "line drawing on a dark navy night sky. Over the shot the real city forms: the tower outlines fill with glass and "
    "concrete from the ground up, windows switch on floor by floor, the highway and the elevated metro light up, car "
    "headlights and tail lights begin to stream along the roads, until the frame becomes the exact photograph of the "
    "last frame. Photorealistic, cool blue night. Smooth, continuous, calm transformation; no flashes, particles, glitch "
    "or neon effects, no text, no logos, no people."
)


def params() -> dict:
    return {"image_url": hf.upload(DIR / "start_frame.png"), "end_image_url": hf.upload(DIR / "end_frame.png"),
            "prompt": PROMPT, "duration": 8, "resolution": "1080p"}


if __name__ == "__main__":
    if sys.argv[1:] == ["quote"]:
        print(f"${hf.estimate(MODEL, params()):.4f}")
    elif sys.argv[1:] == ["--yes"]:
        state_file = DIR / "jobs.json"
        state = json.loads(state_file.read_text(encoding="utf-8")) if state_file.exists() else {}
        if "dubai_clip" not in state:
            p = params()
            usd = hf.estimate(MODEL, p)
            if usd > BUDGET_USD + 1e-6:
                raise hf.HiggsfieldError(f"Refused: ${usd:.4f} is above the approved ${BUDGET_USD:.2f}")
            res = hf.generate(MODEL, p, confirm=True)
            state["dubai_clip"] = {"request_id": res["request_id"], "usd": usd}
            state_file.write_text(json.dumps(state, indent=2), encoding="utf-8")
        res = hf.wait(state["dubai_clip"]["request_id"])
        print(res.get("status"), hf.download(res, DIR, prefix="dubai_clip") if res.get("status") == "completed" else "")
    else:
        print(__doc__)
