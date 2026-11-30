"""Moves the hero's camera through the three places, built as 3D sets from hero_tom_sets.py with the clips projected on them.

    blender -b --factory-startup --python scripts/hero_tom_sets_blender.py -- [--place city] [--frames 210,359]

It is the same move as the Tom render (hero_tom_blender.py): Tom stays where he is and the camera goes toward him at one speed.
Each place is seen from SPREAD frames before its turn to SPREAD frames after it. Output: media/source/hero_tom/sets/{place}/0000.png
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "media" / "source" / "hero_tom"
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def opt(flag, default):
    return argv[argv.index(flag) + 1] if flag in argv else default


W, H, FOOT, SPEED, FPS = 1920, 1080, 729, 0.02507, 25
FRAMES, EACH, SPREAD, STEP = 360, 120, 30, 3
HORIZON = {"desert": 640, "oldtown": 616, "city": 638}
F = 28 / 36 * W  # focal length in pixels; the same lens as the Tom render

sc = bpy.data.scenes[0]
for o in list(sc.objects):
    bpy.data.objects.remove(o)
r = sc.render
r.engine = "BLENDER_EEVEE"
sc.eevee.taa_render_samples = 16
sc.view_settings.view_transform = "Standard"
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
r.filter_size = 0.6
r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.compression = "PNG", "RGB", 15
cam_d = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
cam_d.lens, cam_d.sensor_width, cam_d.clip_start, cam_d.clip_end = 28, 36, 0.005, 100
cam.rotation_euler = (math.pi / 2, 0, 0)  # looks along +Y; Tom is 1 unit away

for k, place in enumerate(HORIZON):
    if opt("--place", place) != place:
        continue
    near = np.load(DIR / "sets" / f"{place}.npy")
    xs = np.append(np.arange(0, W, STEP), W).astype(np.float32)
    ys = np.append(np.arange(0, H, STEP), H).astype(np.float32)
    gx, gy = np.meshgrid(xs, ys)
    z = 1 / near[np.minimum(gy, H - 1).astype(int), np.minimum(gx, W - 1).astype(int)]
    co = np.stack([(gx - W / 2) / F * z, z, -(gy - HORIZON[place]) / F * z], axis=-1).reshape(-1, 3)
    nx, ny = len(xs), len(ys)
    i = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel()
    faces = np.stack([i, i + nx, i + nx + 1, i + 1], axis=1)
    me = bpy.data.meshes.new(place)
    me.from_pydata(co.tolist(), [], faces.tolist())
    uv = me.uv_layers.new()
    tc = np.stack([gx / W, 1 - gy / H], axis=-1).reshape(-1, 2).astype(np.float32)
    uv.data.foreach_set("uv", tc[faces.ravel()].ravel())
    ob = bpy.data.objects.new(place, me)
    sc.collection.objects.link(ob)
    m = bpy.data.materials.new(place)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    N.clear()
    tex, em, out = N.new("ShaderNodeTexImage"), N.new("ShaderNodeEmission"), N.new("ShaderNodeOutputMaterial")
    tex.interpolation, tex.extension = "Cubic", "EXTEND"
    L.new(tex.outputs["Color"], em.inputs["Color"])
    L.new(em.outputs[0], out.inputs[0])
    me.materials.append(m)

    first = max(0, k * EACH - SPREAD)
    last = min(FRAMES, (k + 1) * EACH + SPREAD) - 1
    e = FOOT - HORIZON[place]
    for f in [int(x) for x in opt("--frames", "").split(",") if x] or range(first, last + 1):
        d = 1 - (1 - SPEED * f / FPS) / (1 - SPEED * first / FPS)
        cam.location = (0, d, 0)
        # the lens shift keeps Tom's foot on its line
        cam_d.shift_y = (HORIZON[place] - (e / (1 - d) - e) - H / 2) / W
        old = tex.image
        tex.image = bpy.data.images.load(str(DIR / "clips" / place / f"{f - first + 1:04d}.png"))
        if old:
            bpy.data.images.remove(old)
        r.filepath = str(DIR / "sets" / place / f"{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("SET", place, f, flush=True)
    bpy.data.objects.remove(ob)
