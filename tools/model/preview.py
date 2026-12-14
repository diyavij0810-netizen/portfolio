"""Render a turnaround + pose sheet of a rigged DV-01 GLB with Cycles (CPU).
Run: /home/claude/blenv/bin/python preview.py IN.glb OUTDIR"""
import math
import os
import sys

import bpy
from mathutils import Vector

IN, OUTD = sys.argv[1], sys.argv[2]
os.makedirs(OUTD, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=IN)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 24
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 360, 560
sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'
world = bpy.data.worlds.new('w')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.012, 0.012, 0.016, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 1.0

rig = next(o for o in sc.objects if o.type == 'ARMATURE')
mesh = next(o for o in sc.objects if o.type == 'MESH')
for m in mesh.data.materials:
    b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if b:
        b.inputs['Emission Strength'].default_value = 4.0


def light(name, loc, energy, color=(1, 1, 1), size=1.5):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy, ld.color, ld.size = energy, color, size
    o = bpy.data.objects.new(name, ld)
    sc.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


light('key', (1.8, -2.4, 2.8), 260, (0.92, 0.95, 1.0))
light('rim', (-2.0, 2.2, 2.4), 220, (0.75, 1.0, 0.45))
light('fill', (-2.4, -1.6, 1.2), 70, (1.0, 0.8, 0.6))

cam_d = bpy.data.cameras.new('cam')
cam_d.lens = 50
cam = bpy.data.objects.new('cam', cam_d)
sc.collection.objects.link(cam)
sc.camera = cam


def shoot(name, yaw_deg, action=None, frame=1, target=(0, 0, 0.88), dist=4.0, h=1.0):
    rig.animation_data_create()
    if action:
        rig.animation_data.action = bpy.data.actions[action]
        # glTF importer stores clips on NLA tracks; mute them so the active action drives
        for tr in rig.animation_data.nla_tracks:
            tr.mute = True
    sc.frame_set(frame)
    a = math.radians(yaw_deg)
    cam.location = (math.sin(a) * dist, -math.cos(a) * dist, h)
    cam.rotation_euler = (Vector(target) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUTD, name + '.png')
    bpy.ops.render.render(write_still=True)


print('actions', [a.name for a in bpy.data.actions])
acts = {a.name.split('_')[0] if '_' in a.name else a.name: a.name for a in bpy.data.actions}
idle = next(n for n in bpy.data.actions.keys() if 'Idle' in n)
shoot('a_front', 0, idle)
shoot('b_34', 35, idle)
shoot('c_side', 90, idle)
shoot('d_back', 180, idle)
for i, key in enumerate(('HeadTurn', 'Nod', 'Wave', 'Hang')):
    n = next(n for n in bpy.data.actions.keys() if key in n)
    fr = {'HeadTurn': 45, 'Nod': 20, 'Wave': 18, 'Hang': 30}[key]
    shoot(f'e{i}_{key}', 20, n, fr)
shoot('f_face', 0, idle, 1, target=(0, 0, 1.52), dist=1.2, h=1.55)
