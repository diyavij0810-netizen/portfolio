"""
Rig + animate the TRELLIS DV-01 mesh with Blender (bpy, headless) and export a GLB
for the website. Run with: /home/claude/blenv/bin/python build_rig.py IN.glb OUT.glb
"""
import math
import sys

import bpy
import numpy as np
from mathutils import Euler, Vector

IN, OUT = sys.argv[1], sys.argv[2]
FPS = 30

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = FPS
bpy.ops.import_scene.gltf(filepath=IN)

meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
mesh = next((o for o in meshes if o.name == 'DV01'), meshes[0])
lods = [o for o in meshes if o is not mesh]
# Bake all import transforms into the mesh, then normalise: feet on z=0, height 1.7 m
for o in list(bpy.context.scene.objects):
    if o is not mesh and o.type == 'EMPTY':
        pass
bpy.context.view_layer.objects.active = mesh
for o in meshes:
    o.parent = None
    o.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
V = np.array([mesh.matrix_world @ v.co for v in mesh.data.vertices])
zmin, zmax = V[:, 2].min(), V[:, 2].max()
S = 1.7 / (zmax - zmin)
cx, cy = (V[:, 0].min() + V[:, 0].max()) / 2, (V[:, 1].min() + V[:, 1].max()) / 2
for o in meshes:
    for v in o.data.vertices:
        v.co = Vector(((v.co.x - cx) * S, (v.co.y - cy) * S, (v.co.z - zmin) * S))
    o.data.update()
V = np.array([v.co[:] for v in mesh.data.vertices])
H = 1.7
print('front/back extent y', V[:, 1].min(), V[:, 1].max(), 'x', V[:, 0].min(), V[:, 0].max())


def band(f, xlo, xhi, w=0.025):
    """centroid (x,y) of vertices around height fraction f within an x range"""
    m = (np.abs(V[:, 2] - f * H) < w * H) & (V[:, 0] > xlo) & (V[:, 0] < xhi)
    if m.sum() < 3:
        return None
    return V[m, 0].mean(), V[m, 1].mean()


def J(f, side, x_lo, x_hi, fallback_x):
    """joint at height fraction f; side=+1 (left, +x) / -1 / 0"""
    if side == 0:
        c = band(f, -0.06 * H, 0.06 * H)
        return Vector((0.0, c[1] if c else 0.0, f * H))
    lo, hi = (x_lo * H, x_hi * H) if side > 0 else (-x_hi * H, -x_lo * H)
    c = band(f, lo, hi)
    x, y = (c if c else (side * fallback_x * H, 0.0))
    return Vector((x, y, f * H))


def build_arm_and_leg_points(side):
    pts = {}
    # arm chain (outer cluster: |x| > 0.11)
    pts['shoulder'] = J(0.80, side, 0.10, 0.20, 0.125)
    pts['elbow'] = J(0.62, side, 0.105, 0.20, 0.155)
    pts['wrist'] = J(0.48, side, 0.12, 0.20, 0.165)
    pts['hand'] = J(0.41, side, 0.12, 0.20, 0.155)
    # leg chain
    pts['hip'] = J(0.50, side, 0.02, 0.11, 0.07)
    pts['knee'] = J(0.27, side, 0.02, 0.12, 0.07)
    pts['ankle'] = J(0.06, side, 0.02, 0.13, 0.085)
    return pts


Lp, Rp = build_arm_and_leg_points(+1), build_arm_and_leg_points(-1)
spine = {f: J(f, 0, 0, 0, 0) for f in (0.52, 0.62, 0.72, 0.82, 0.87, 1.0)}
print('L', {k: tuple(round(c, 3) for c in v) for k, v in Lp.items()})

# ---------------- armature ----------------
arm_data = bpy.data.armatures.new('DV01_Rig')
rig = bpy.data.objects.new('DV01_Rig', arm_data)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_data.edit_bones


def bone(name, head, tail, parent=None, connect=False):
    b = eb.new(name)
    b.head, b.tail = head, tail
    if parent:
        b.parent = eb[parent]
        b.use_connect = connect
    return b


bone('root', Vector((0, 0, 0)), Vector((0, 0.15, 0)))
bone('hips', spine[0.52], spine[0.62], 'root')
bone('spine', spine[0.62], spine[0.72], 'hips', True)
bone('chest', spine[0.72], spine[0.82], 'spine', True)
bone('neck', spine[0.82], spine[0.87], 'chest', True)
bone('head', spine[0.87], spine[1.0], 'neck', True)
for s, P in (('L', Lp), ('R', Rp)):
    sh_root = Vector((P['shoulder'].x * 0.3, spine[0.82].y, P['shoulder'].z + 0.01))
    bone(f'shoulder.{s}', sh_root, P['shoulder'], 'chest')
    bone(f'upperarm.{s}', P['shoulder'], P['elbow'], f'shoulder.{s}', True)
    bone(f'forearm.{s}', P['elbow'], P['wrist'], f'upperarm.{s}', True)
    bone(f'hand.{s}', P['wrist'], P['hand'], f'forearm.{s}', True)
    bone(f'thigh.{s}', P['hip'], P['knee'], 'hips')
    bone(f'shin.{s}', P['knee'], P['ankle'], f'thigh.{s}', True)
    toe = P['ankle'] + Vector((0, -0.13, -0.08))
    bone(f'foot.{s}', P['ankle'], toe, f'shin.{s}', True)
# consistent bone rolls
bpy.ops.armature.select_all(action='SELECT')
bpy.ops.armature.calculate_roll(type='GLOBAL_POS_Y')
bpy.ops.object.mode_set(mode='OBJECT')

# ---------------- skinning ----------------
bpy.ops.object.select_all(action='DESELECT')
for o in meshes:
    o.select_set(True)
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
unweighted = sum(1 for v in mesh.data.vertices if len(v.groups) == 0)
print('unweighted vertices after heat weighting:', unweighted, '/', len(mesh.data.vertices))
if unweighted > len(mesh.data.vertices) * 0.02:
    # fall back: envelope-style weights by distance to bone segments (top-2 bones)
    print('falling back to distance weights')
    for g in list(mesh.vertex_groups):
        mesh.vertex_groups.remove(g)
    segs = [(b.name, (rig.matrix_world @ b.head_local), (rig.matrix_world @ b.tail_local)) for b in arm_data.bones if b.name != 'root']
    groups = {n: mesh.vertex_groups.new(name=n) for n, _, _ in segs}
    for v in mesh.data.vertices:
        p = v.co
        ds = []
        for n, a, bb in segs:
            ab = bb - a
            t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-9)))
            ds.append((((a + ab * t) - p).length, n))
        ds.sort()
        (d0, n0), (d1, n1) = ds[0], ds[1]
        w0, w1 = 1 / (d0 + 1e-3) ** 3, 1 / (d1 + 1e-3) ** 3
        groups[n0].add([v.index], w0 / (w0 + w1), 'REPLACE')
        groups[n1].add([v.index], w1 / (w0 + w1), 'REPLACE')

# any vertex heat weighting missed -> nearest bone segment, full weight
segs = [(b.name, b.head_local.copy(), b.tail_local.copy()) for b in arm_data.bones if b.name != 'root']
fixed = 0
for v in (v for o in meshes for v in o.data.vertices):
    if len(v.groups):
        continue
    best = None
    for n, a, bb in segs:
        ab = bb - a
        t = max(0.0, min(1.0, (v.co - a).dot(ab) / max(ab.length_squared, 1e-9)))
        d = ((a + ab * t) - v.co).length
        if best is None or d < best[0]:
            best = (d, n)
    owner = next(o for o in meshes if o.data == v.id_data)
    g = owner.vertex_groups.get(best[1]) or owner.vertex_groups.new(name=best[1])
    g.add([v.index], 1.0, 'REPLACE')
    fixed += 1
print('stragglers assigned:', fixed)

# ---------------- materials: armour + glow ----------------
mat = mesh.data.materials[0]
nt = mat.node_tree
bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
bsdf.inputs['Metallic'].default_value = 0.55
bsdf.inputs['Roughness'].default_value = 0.32
tex = next(n for n in nt.nodes if n.type == 'TEX_IMAGE' and n.image and 'normal' not in n.image.name.lower())
img = tex.image
w, h = img.size
px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
r, g, b_ = px[..., 0], px[..., 1], px[..., 2]
lime = (g > 0.32) & (g > r * 1.25) & (g > b_ * 1.9)
emis = np.zeros_like(px)
emis[..., 0] = np.where(lime, 0.71, 0)
emis[..., 1] = np.where(lime, 1.0, 0)
emis[..., 2] = np.where(lime, 0.22, 0)
emis[..., 3] = 1
print('glow texels:', int(lime.sum()), 'of', w * h)
eimg = bpy.data.images.new('DV01_emissive', w, h)
eimg.pixels = emis.ravel().tolist()
eimg.file_format = 'PNG'
etex = nt.nodes.new('ShaderNodeTexImage')
etex.image = eimg
uv_link = next((l for l in nt.links if l.to_node == tex and l.to_socket.name == 'Vector'), None)
if uv_link:
    nt.links.new(uv_link.from_socket, etex.inputs['Vector'])
nt.links.new(etex.outputs['Color'], bsdf.inputs['Emission Color'])
bsdf.inputs['Emission Strength'].default_value = 1.0
mat.name = 'DV01_glow_armour'

# ---------------- animations ----------------
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='POSE')
pb = rig.pose.bones
for p in pb:
    p.rotation_mode = 'XYZ'


def key(frame, rots):
    """rots: {bone: (x,y,z) degrees}; unspecified bones reset to 0"""
    for p in pb:
        e = rots.get(p.name, (0, 0, 0))
        p.rotation_euler = Euler([math.radians(a) for a in e], 'XYZ')
        p.keyframe_insert('rotation_euler', frame=frame)


def action(name, frames):
    act = bpy.data.actions.new(name)
    rig.animation_data_create()
    rig.animation_data.action = act
    for f, rots in frames:
        key(f, rots)
    for fc in getattr(act, 'fcurves', []):
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
    act.use_fake_user = True
    track = rig.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 1, act)
    rig.animation_data.action = None
    return act


REST = {'upperarm.L': (0, 0, 0), 'upperarm.R': (0, 0, 0)}
s = FPS
# NOTE: on this rig +X on head/neck/chest/spine tilts BACK, so "down" is negative X.
# Idle: breathing + small weight shift, 4 s loop
action('Idle', [
    (1, {'chest': (-2, 0, 0), 'head': (2, 0, 0), 'upperarm.L': (0, 0, 2), 'upperarm.R': (0, 0, -2)}),
    (2 * s, {'chest': (1.5, 0, 0), 'spine': (0, 0, 1.2), 'head': (-1, 4, 0), 'upperarm.L': (0, 0, -1), 'upperarm.R': (0, 0, 1), 'hips': (0, 0, -1)}),
    (4 * s, {'chest': (-2, 0, 0), 'head': (2, 0, 0), 'upperarm.L': (0, 0, 2), 'upperarm.R': (0, 0, -2)}),
])
# HeadTurn: look left, hold, look right, hold, back — 6 s loop
action('HeadTurn', [
    (1, {}),
    (int(1.0 * s), {'head': (0, 50, 0), 'neck': (0, 20, 0)}),
    (int(2.4 * s), {'head': (0, 50, 0), 'neck': (0, 20, 0)}),
    (int(3.6 * s), {'head': (0, -50, 0), 'neck': (0, -20, 0)}),
    (int(5.0 * s), {'head': (0, -50, 0), 'neck': (0, -20, 0)}),
    (6 * s, {}),
])
# Nod: two confident nods — 2.4 s loop
action('Nod', [
    (1, {}),
    (int(0.4 * s), {'head': (-18, 0, 0), 'neck': (-7, 0, 0)}),
    (int(0.8 * s), {'head': (4, 0, 0)}),
    (int(1.2 * s), {'head': (-16, 0, 0), 'neck': (-6, 0, 0)}),
    (int(1.7 * s), {'head': (2, 0, 0)}),
    (int(2.4 * s), {}),
])
# Wave: upper arm out at shoulder height, forearm up, swinging — 2.4 s loop
def wv(f):
    return {'upperarm.R': (0, 0, -95), 'forearm.R': (0, 0, f), 'hand.R': (0, 0, -10), 'head': (0, -10, 3), 'chest': (0, -5, 0)}
action('Wave', [
    (1, {}),
    (int(0.45 * s), wv(-78)),
    (int(0.75 * s), wv(-52)),
    (int(1.05 * s), wv(-92)),
    (int(1.35 * s), wv(-52)),
    (int(1.65 * s), wv(-78)),
    (int(2.1 * s), {}),
    (int(2.4 * s), {}),
])
HANG = {'head': (-34, 0, 6), 'neck': (-14, 0, 0), 'chest': (-8, 0, 0), 'spine': (-4, 0, 0),
        'upperarm.L': (-6, 0, 4), 'upperarm.R': (-6, 0, -4), 'forearm.L': (8, 0, 0), 'forearm.R': (8, 0, 0),
        'thigh.L': (4, 0, 0), 'thigh.R': (4, 0, 0), 'shin.L': (-10, 0, 0), 'shin.R': (-10, 0, 0), 'foot.L': (-24, 0, 0), 'foot.R': (-24, 0, 0)}
action('Hang', [(1, HANG), (2, HANG)])
bpy.ops.object.mode_set(mode='OBJECT')

bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format='GLB',
    export_animations=True,
    export_animation_mode='NLA_TRACKS',
    export_force_sampling=True,
    export_frame_step=2,
    export_def_bones=True,
    export_image_format='AUTO',
)
print('exported', OUT)
