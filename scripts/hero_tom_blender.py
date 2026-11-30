"""Renders New Tom for the hero: one constant push-in, the X film on the screen, transparent background, plus its reflection.

    blender -b --factory-startup --disable-autoexec media/source/hero_tom/tom_model.blend \
        --python scripts/hero_tom_blender.py -- OUT_DIR [--frames 0,180,359] [--start 0.30] [--samples 64] [--pct 100] [--only tom|mirror]

The model is the company's (git-ignored, never saved over). 360 frames at 25 fps = 14.4 s, two
turns of the film.
Verticals stay upright: the camera never tilts, the picture is framed with lens shift. Front of the model is -Y.
"""
import math
import sys
import time
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parent.parent
SCREEN = ROOT / "media" / "source" / "hero_tom" / "screen"
argv = sys.argv[sys.argv.index("--") + 1:]


def opt(flag, default):
    return argv[argv.index(flag) + 1] if flag in argv else default


OUT = Path(argv[0]).resolve()
FRAMES = [int(f) for f in opt("--frames", "").split(",") if f] or range(360)
# The push-in of the Mosa reference, measured on its frames: Tom's foot stays at 67.5% of the frame height and the camera
# dollies at one constant speed to 1.57x. Wassim asked for it slower: over 14.4 s instead of 9.6 s.
# Tom is narrower than their frame, so he starts at 30% of the frame height: his screen is then as wide as their frame.
START, SPEED, FOOT_Y, FPS = float(opt("--start", "0.30")), 0.02507, 0.675, 25
EYE = 0.0                  # camera level with Tom's foot, so the foot does not move in the frame
FILM = 150                 # the film frame the loop starts on: its darkest part never falls on the loop point
LENS, SENSOR = 28, 36
HEIGHT = 7.351
GROUND, FOOT = -0.15, Vector((0.865, -0.66, -0.15))
WATER = GROUND - 0.6      # mirror plane

sc = bpy.context.scene
for o in sc.objects:
    if o.type == "LIGHT" or o.name in ("Plane", "Plane.001", "TD62.CZ.00.001"):
        o.hide_render = True
tom = [bpy.data.objects[n] for n in ("TD62.CZ.00.000", "Fill.003", "Curve.003")]

# the model's own screen faces backwards and its picture is missing: ours sits a hair in front of it
me = bpy.data.meshes.new("screen")
me.from_pydata([(-0.135, -0.668, 0.964), (1.865, -0.668, 0.964), (1.865, -0.668, 6.964), (-0.135, -0.668, 6.964)], [], [(0, 1, 2, 3)])
uv = me.uv_layers.new()
for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
    uv.data[i].uv = c
scr = bpy.data.objects.new("screen", me)
sc.collection.objects.link(scr)
tom.append(scr)
m = bpy.data.materials.new("screen")
m.use_nodes = True
N, L = m.node_tree.nodes, m.node_tree.links
N.clear()
tex, em, mo = N.new("ShaderNodeTexImage"), N.new("ShaderNodeEmission"), N.new("ShaderNodeOutputMaterial")
em.inputs["Strength"].default_value = 1.05
L.new(tex.outputs["Color"], em.inputs["Color"])
L.new(em.outputs[0], mo.inputs[0])
me.materials.append(m)

# a slightly lighter metal than the file's near-black, so the cut letters read at night
for name in ("Material.001", "default.002"):
    b = next(n for n in bpy.data.materials[name].node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (0.075, 0.08, 0.09, 1)
    b.inputs["Roughness"].default_value = 0.42

# the reflection: the same objects mirrored in the water plane (shared meshes, no extra memory)
flip = Matrix.Translation((0, 0, 2 * WATER)) @ Matrix.Scale(-1, 4, (0, 0, 1))
mirror = []
for o in tom:
    d = bpy.data.objects.new(o.name + "_m", o.data)
    sc.collection.objects.link(d)
    d.matrix_world = flip @ o.matrix_world
    mirror.append(d)


def area(loc, target, size, power, colour=(0.62, 0.76, 1)):
    for z in (1, -1):  # and its mirror image, so the reflection is lit the same way
        d = bpy.data.lights.new("key", "AREA")
        d.size, d.energy, d.color = size, power, colour
        o = bpy.data.objects.new("key", d)
        sc.collection.objects.link(o)
        p, t = Vector(loc), Vector(target)
        if z < 0:
            p.z, t.z = 2 * WATER - p.z, 2 * WATER - t.z
        o.matrix_world = Matrix.Translation(p) @ (t - p).to_track_quat("-Z", "Y").to_matrix().to_4x4()


area((9, 3, 6), (1.9, -0.4, 3.6), 3, 3200)          # edge light from the right
area((-7, 3, 7), (-0.1, -0.4, 4), 3, 3200)          # and from the left
area((6, -14, 12), (0.9, -0.4, 3.5), 8, 450)         # soft fill on the front
w = bpy.data.worlds.new("night")
sc.world = w
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.02, 0.03, 0.05, 1)

r = sc.render
r.engine, r.film_transparent, r.use_compositing, r.use_sequencer = "CYCLES", True, False, False
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "CUDA"  # OptiX needs a newer driver than the one installed
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == "CUDA"
c = sc.cycles
c.device, c.samples, c.use_denoising = "GPU", int(opt("--samples", "64")), True
r.use_persistent_data = True
sc.view_settings.view_transform = "Standard"  # the film's reds stay as they are
r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1080, int(opt("--pct", "100"))
# only the part of the frame that Tom can fill
r.use_border, r.use_crop_to_border = True, False
r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = 0.43, 0.57, 0.28, 0.86
r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA"
for a in (sc, *sc.objects):
    a.animation_data_clear()
cam_d = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
cam_d.lens, cam_d.sensor_width, cam_d.shift_y = LENS, SENSOR, -(0.5 - FOOT_Y) * 1080 / 1920
cam.rotation_euler = (math.pi / 2, 0, 0)  # level, straight at the screen

for f in FRAMES:
    dist = LENS / SENSOR * 1920 * HEIGHT / (START * 1080) * (1 - SPEED * f / FPS)
    cam.location = (FOOT.x, FOOT.y - dist, GROUND + EYE)
    old = tex.image
    tex.image = bpy.data.images.load(str(SCREEN / f"{(f + FILM) % 180:04d}.png"))
    if old:
        bpy.data.images.remove(old)
    for kind, show, hide in (("tom", tom, mirror), ("mirror", mirror, tom)):
        if opt("--only", kind) != kind:
            continue
        for o in show:
            o.hide_render = False
        for o in hide:
            o.hide_render = True
        r.filepath = str(OUT / f"{kind}_{f:04d}.png")
        s = time.time()
        bpy.ops.render.render(write_still=True)
        print("RENDER", kind, f, round(time.time() - s, 1), "s", flush=True)
