"""The two scroll films of the Tom page, rendered from the company's New Tom model on a pure black stage.

    blender -b --factory-startup --disable-autoexec media/source/hero_tom/tom_model.blend \
        --python scripts/tom_page_blender.py -- open|zoom [--frames 0,60,120] [--pct 100] [--samples 48] [--anchors]

open: the opening story (240 frames): from the cap in the dark to Tom on the left half of the frame, then the AI
      camera, the whole Tom, the heat widget and the ad below it, with the company's own screen video playing.
zoom: the city zoom-out (96 frames): from inside the screen, where Dubai forms edge to edge, back out to the whole Tom.
Output: media/source/tom_page/{film}/0000.png ... and anchors.json (where the callout points land in each frame,
as fractions of the frame). The model is the company's (git-ignored, never saved over). Front of the model is -Y.
"""
import json
import math
import sys
import time
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "media" / "source" / "tom_page"
argv = sys.argv[sys.argv.index("--") + 1:]


def opt(flag, default):
    return argv[argv.index(flag) + 1] if flag in argv else default


FILM = argv[0]
COUNT = {"open": 240, "zoom": 96}[FILM]
FRAMES = [int(f) for f in opt("--frames", "").split(",") if f] or range(COUNT)
OUT = SRC / FILM
OUT.mkdir(parents=True, exist_ok=True)
GROUND = -0.152
FRONT = -0.668
# screen 2 x 6 m (x -0.135..1.865, z 0.964..6.964); the texture is 900 x 2700 px
SX0, SX1, SZ0, SZ1 = -0.135, 1.865, 0.964, 6.964
CX = (SX0 + SX1) / 2


def screen_z(px):
    return SZ1 - px / 2700 * (SZ1 - SZ0)


CITY_Z = screen_z(1134)  # the zoom: the middle of the towers in the full-screen city
POINTS = {  # what the callouts point at
    "lens": (0.977, -0.567, 7.115),  # the AI camera: the dome on the cap (fitted to the dome in frames 0 and 60)
    # the company's screen video (tom_page_screen.py): the heat widget fills the top half, the ad the bottom half
    "widget": (CX, FRONT, screen_z(560)),
    "ad": (CX, FRONT, screen_z(2080)),
}

sc = bpy.context.scene
for o in sc.objects:
    if o.type == "LIGHT" or o.name in ("Plane", "Plane.001", "TD62.CZ.00.001"):
        o.hide_render = True

# our screen, a hair in front of the model's own (which faces backwards)
me = bpy.data.meshes.new("screen")
me.from_pydata([(SX0, FRONT, SZ0), (SX1, FRONT, SZ0), (SX1, FRONT, SZ1), (SX0, FRONT, SZ1)], [], [(0, 1, 2, 3)])
uv = me.uv_layers.new()
for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
    uv.data[i].uv = c
scr = bpy.data.objects.new("screen", me)
sc.collection.objects.link(scr)
m = bpy.data.materials.new("screen")
m.use_nodes = True
N, L = m.node_tree.nodes, m.node_tree.links
N.clear()
tex, em, mo = N.new("ShaderNodeTexImage"), N.new("ShaderNodeEmission"), N.new("ShaderNodeOutputMaterial")
tex.interpolation = "Cubic"
em.inputs["Strength"].default_value = 1.0
L.new(tex.outputs["Color"], em.inputs["Color"])
L.new(em.outputs[0], mo.inputs[0])
me.materials.append(m)

for name in ("Material.001", "default.002"):
    b = next(n for n in bpy.data.materials[name].node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (0.06, 0.065, 0.07, 1)
    b.inputs["Roughness"].default_value = 0.36

# a glossy black floor: it only shows what is lit, so the stage stays #000 away from Tom
fl = bpy.data.meshes.new("floor")
fl.from_pydata([(-40, -40, GROUND), (40, -40, GROUND), (40, 40, GROUND), (-40, 40, GROUND)], [], [(0, 1, 2, 3)])
floor = bpy.data.objects.new("floor", fl)
sc.collection.objects.link(floor)
fm = bpy.data.materials.new("floor")
fm.use_nodes = True
fb = next(n for n in fm.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
fb.inputs["Base Color"].default_value = (0, 0, 0, 1)
fb.inputs["Roughness"].default_value = 0.32
fl.materials.append(fm)


def light(name, loc, target, size, power, shape="RECTANGLE", size_y=None, colour=(0.82, 0.88, 1.0)):
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.size, d.energy, d.color = shape, size, power, colour
    if size_y:
        d.size_y = size_y
    o = bpy.data.objects.new(name, d)
    sc.collection.objects.link(o)
    aim(o, loc, target)
    return o


def aim(o, loc, target):
    p, t = Vector(loc), Vector(target)
    o.matrix_world = Matrix.Translation(p) @ (t - p).to_track_quat("-Z", "Y").to_matrix().to_4x4()


light("rim_r", (8, 2, 6), (1.9, -0.4, 3.6), 4, 4200)
light("rim_l", (-7, 2, 7), (-0.1, -0.4, 4), 4, 4200)
light("top", (0.9, -1.5, 13), (0.9, -0.5, 6), 4, 900)
fill = light("fill", (-6, -12, 9), (0.9, -0.4, 3.5), 9, 1400)
sweep = light("sweep", (0, -3, 4), (0.9, -0.6, 4), 0.25, 0, size_y=9)  # a tall thin strip that runs across
cap = light("cap", (-1.8, -4.6, 9.6), (0.7, -0.6, 7.0), 2, 0)  # a soft key on the cap and its camera, off in frame 0

w = bpy.data.worlds.new("void")
sc.world = w
w.use_nodes = True
next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (0, 0, 0, 1)

r = sc.render
r.engine, r.film_transparent, r.use_compositing, r.use_sequencer = "CYCLES", False, False, False
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "CUDA"
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "CUDA"
c = sc.cycles
c.device, c.samples, c.use_denoising = "GPU", int(opt("--samples", "48")), True
r.use_persistent_data = True
sc.view_settings.view_transform = "Standard"
r.resolution_x, r.resolution_y, r.resolution_percentage = 1600, 900, int(opt("--pct", "100"))
r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.compression = "PNG", "RGB", 15
for a in (sc, *sc.objects):
    a.animation_data_clear()
cam_d = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
cam_d.sensor_width, cam_d.clip_start, cam_d.clip_end = 36, 0.02, 200


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def spline(keys, f, hold=True):
    """Catmull-Rom through (frame, value tuple) keys, eased between each pair. Two equal keys in a row are a hold: the
    value stays put between them (plain Catmull-Rom would bulge toward the neighbouring keys and back). Lens and shift
    keep the plain curve (hold=False): the film was rendered with it, and its bulge there is under 2 %."""
    frames = [k[0] for k in keys]
    i = max(j for j in range(len(keys) - 1) if frames[j] <= f) if f >= frames[0] else 0
    i = min(i, len(keys) - 2)
    t = smooth((f - frames[i]) / (frames[i + 1] - frames[i]))
    p0, p1, p2, p3 = (keys[max(0, min(len(keys) - 1, j))][1] for j in (i - 1, i, i + 1, i + 2))
    if hold and p1 == p2:
        return Vector(list(p1) + [0] * (2 - len(p1)))
    return Vector([0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
                   for a, b, c, d in zip(p0, p1, p2, p3)] + [0] * (2 - len(p1)))


# camera keys: (frame, position), (frame, target), (frame, lens)
# The opening is a sticky story in five steps (components/ui/sticky-content-wrapper.tsx snaps to frames 0, 60, 120,
# 180, 239): the first frame (the cap in the dark, title on the left), then Tom on the left half with the text on the
# right: the AI camera, AI analytics (the whole Tom), the heat widget, the ad below it. Each step holds its framing for
# a few frames either side, so the snap lands on a still picture.
S1 = ((-1.0, -2.25, 7.45), (0.7, -0.6, 7.03))  # AI camera: the first frame's view, carried to the left half
S2 = ((4.6, -14.4, 4.5), (0.9, -0.6, 3.95))  # analytics: the whole Tom, the cap clear of the site header
S3 = ((2.4, -6.5, 5.6), (0.9, -0.6, 5.3))  # the widget, top half of the screen
S4 = ((2.4, -6.5, 2.7), (0.9, -0.6, 2.5))  # the ad, bottom half
OPEN = dict(  # tgt = the point of Tom the camera looks at; shift moves Tom left (+) or right (-) to leave room for text
    pos=[(0, (-0.9, -2.0, 7.35)), (52, S1[0]), (68, S1[0]), (112, S2[0]), (128, S2[0]), (172, S3[0]), (188, S3[0]),
         (230, S4[0]), (239, S4[0])],
    tgt=[(0, (0.6, -0.6, 7.05)), (52, S1[1]), (68, S1[1]), (112, S2[1]), (128, S2[1]), (172, S3[1]), (188, S3[1]),
         (230, S4[1]), (239, S4[1])],
    lens=[(0, (45,)), (52, (44,)), (68, (44,)), (112, (35,)), (239, (35,))],
    shift=[(0, (0.0,)), (52, (0.27,)), (68, (0.27,)), (112, (0.22,)), (239, (0.22,))],
)


def zoom_cam(f):
    """Straight back from inside the screen to the whole Tom: distance grows exponentially, so the move feels even."""
    t = smooth(f / (COUNT - 1)) * 0.85 + 0.15 * f / (COUNT - 1)
    d = 1.30 * (13.5 / 1.30) ** t  # 13.5 m: the whole Tom, cap to base, with room above and below
    z = CITY_Z + (3.5 - CITY_Z) * smooth((t - 0.15) / 0.85)
    return Vector((CX, FRONT - d, z)), Vector((CX, FRONT + 1, z)), 28.0, 0.0


anchors = {}
done = OUT / "anchors.json"
if done.exists():
    anchors = json.loads(done.read_text())
for f in FRAMES:
    if FILM == "open":
        pos, tgt, lens, shift = (spline(OPEN["pos"], f), spline(OPEN["tgt"], f), spline(OPEN["lens"], f, False)[0],
                                 spline(OPEN["shift"], f, False)[0])
        # the sweep runs from left to right across the cap and body on the way to the first step, then stays off
        s = smooth(f / 60)
        sweep.data.energy = 1400 * math.sin(math.pi * min(f / 60, 1)) if f < 60 else 0
        aim(sweep, (-4 + 9 * s, -3.2, 5.2), (-1 + 4 * s, -0.6, 5.0))
        fill.data.energy = 1400 * smooth((f - 20) / 40)
        cap.data.energy = 500 * smooth((f - 12) / 34)
    else:
        pos, tgt, lens, shift = zoom_cam(f)
    aim(cam, pos, tgt)
    cam_d.lens, cam_d.shift_x = lens, shift
    screen_dir = SRC / f"screen_{FILM}"
    old = tex.image
    tex.image = bpy.data.images.load(str(screen_dir / f"{f:04d}.png"))
    if old:
        bpy.data.images.remove(old)
    bpy.context.view_layer.update()
    anchors[str(f)] = {k: [round(v, 4) for v in (lambda p: (p.x, 1 - p.y, p.z))(world_to_camera_view(sc, cam, Vector(xyz)))]
                       for k, xyz in POINTS.items()}
    if "--anchors" in argv:  # only the callout points, no render
        continue
    r.filepath = str(OUT / f"{f:04d}.png")
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print("RENDER", FILM, f, round(time.time() - t0, 1), "s", flush=True)
    done.write_text(json.dumps(anchors, separators=(",", ":")))
done.write_text(json.dumps(anchors, separators=(",", ":")))
