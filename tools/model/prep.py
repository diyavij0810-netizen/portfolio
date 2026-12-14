"""
Prep the Hunyuan3D-2mv DV-01 mesh for the web:
normalise -> decimate -> smooth -> UV unwrap -> project lime glow trims from the
Flow turnaround views (front/back/left/right, z-buffer occlusion) into a texture.
Run: /home/claude/blenv/bin/python prep.py IN.glb OUT.glb TARGET_TRIS
"""
import sys
import time

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image

IN, OUT, TARGET, LOD = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
IMG = '/home/claude/model_in/'
TEX = 2048
H = 1.7
t0 = time.time()

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=IN)
mesh = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
for o in list(bpy.context.scene.objects):
    if o is not mesh:
        bpy.data.objects.remove(o)
bpy.context.view_layer.objects.active = mesh
mesh.select_set(True)
mesh.parent = None
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

V = np.array([v.co[:] for v in mesh.data.vertices])
zmin, zmax = V[:, 2].min(), V[:, 2].max()
S = H / (zmax - zmin)
cx, cy = (V[:, 0].min() + V[:, 0].max()) / 2, (V[:, 1].min() + V[:, 1].max()) / 2
for v in mesh.data.vertices:
    v.co = Vector(((v.co.x - cx) * S, (v.co.y - cy) * S, (v.co.z - zmin) * S))
mesh.data.update()

high = mesh.copy()
high.data = mesh.data.copy()
high.name = 'DV01_high'
bpy.context.scene.collection.objects.link(high)
mesh.name = 'DV01'
# ---- decimate + clean ----
bpy.ops.object.select_all(action='DESELECT')
mesh.select_set(True)
bpy.context.view_layer.objects.active = mesh
ntri = sum(len(p.vertices) - 2 for p in mesh.data.polygons)
mod = mesh.modifiers.new('dec', 'DECIMATE')
mod.ratio = min(1.0, TARGET / ntri)
mod.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier='dec')
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=0.0004)
bpy.ops.mesh.quads_convert_to_tris()
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth()
me = mesh.data
print('tris', len(me.polygons), 'verts', len(me.vertices), f'{time.time()-t0:.1f}s')

P = np.array([v.co[:] for v in me.vertices], dtype=np.float64)
N = np.array([v.normal[:] for v in me.vertices], dtype=np.float64)
tris = np.array([p.vertices[:] for p in me.polygons])
uvl = me.uv_layers.active.data
loops = np.array([p.loop_indices[:] for p in me.polygons])
UV = np.array([[uvl[i].uv[:] for i in li] for li in loops])  # (T,3,2)

# ---- turnaround views ----
def load(name, mirror=False):
    im = Image.open(IMG + name).convert('RGB')
    if mirror:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    a = np.asarray(im).astype(np.float32) / 255.0
    d = np.abs(a - a[5, 5]).sum(-1) > 40 / 255.0
    ys, xs = np.where(d)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # soft "lime-ness" mask
    lim = np.clip((g - np.maximum(r * 1.06, b * 1.3)) / 0.05, 0, 1) * np.clip((g - 0.17) / 0.08, 0, 1)
    # thicken by ~2px so small projection misalignment still lands on the trim
    for _ in range(1):
        lim = np.maximum.reduce([lim, np.roll(lim, 1, 0), np.roll(lim, -1, 0), np.roll(lim, 1, 1), np.roll(lim, -1, 1)])
    return dict(a=a, lime=lim.astype(np.float32), x0=xs.min(), x1=xs.max(), y0=ys.min(), y1=ys.max())

views = {
    # name: image, horizontal axis (screen right), depth axis (toward camera is smaller), dir to camera
    'front': (load('front.png'), np.array([1, 0, 0.]), np.array([0, 1, 0.]), np.array([0, -1, 0.])),
    'back': (load('back.png'), np.array([-1, 0, 0.]), np.array([0, -1, 0.]), np.array([0, 1, 0.])),
    'left': (load('side.png'), np.array([0, 1, 0.]), np.array([-1, 0, 0.]), np.array([1, 0, 0.])),
    'right': (load('side.png', True), np.array([0, -1, 0.]), np.array([1, 0, 0.]), np.array([-1, 0, 0.])),
}


def project(view, X):
    im, hax, _, _ = view
    s = (im['y1'] - im['y0']) / H
    h = X @ hax
    hm = (P @ hax)
    hc = (hm.min() + hm.max()) / 2
    u = (im['x0'] + im['x1']) / 2 + (h - hc) * s
    v = im['y1'] - X[:, 2] * s
    return u, v


def bilinear(img, u, v):
    hgt, wid = img.shape[:2]
    u = np.clip(u, 0, wid - 1.001)
    v = np.clip(v, 0, hgt - 1.001)
    x0, y0 = np.floor(u).astype(int), np.floor(v).astype(int)
    fx, fy = u - x0, v - y0
    if img.ndim == 3:
        fx, fy = fx[:, None], fy[:, None]
    return (img[y0, x0] * (1 - fx) * (1 - fy) + img[y0, x0 + 1] * fx * (1 - fy)
            + img[y0 + 1, x0] * (1 - fx) * fy + img[y0 + 1, x0 + 1] * fx * fy)


def raster_tris(pts2d, shape, cb):
    """pts2d (T,3,2) in pixel coords; calls cb(t, ys, xs, bary(k,3)) for covered pixel centres"""
    hgt, wid = shape
    for t in range(len(pts2d)):
        q = pts2d[t]
        x0, x1 = int(max(np.floor(q[:, 0].min()), 0)), int(min(np.ceil(q[:, 0].max()), wid - 1))
        y0, y1 = int(max(np.floor(q[:, 1].min()), 0)), int(min(np.ceil(q[:, 1].max()), hgt - 1))
        if x1 < x0 or y1 < y0:
            continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        xs, ys = xs.ravel(), ys.ravel()
        a, b, c = q
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12:
            continue
        l0 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / den
        l1 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / den
        l2 = 1 - l0 - l1
        m = (l0 >= -1e-4) & (l1 >= -1e-4) & (l2 >= -1e-4)
        if m.any():
            cb(t, (ys[m] - 0.5).astype(int), (xs[m] - 0.5).astype(int), np.stack([l0[m], l1[m], l2[m]], 1))


# z-buffers per view (image resolution)
zbufs = {}
for name, view in views.items():
    im, hax, dax, _ = view
    u, v = project(view, P)
    depth = P @ dax
    zb = np.full(im['lime'].shape, np.inf, dtype=np.float64)
    pts = np.stack([u, v], 1)[tris]
    dt = depth[tris]

    def cb(t, ys, xs, bc, zb=zb, dt=dt):
        z = bc @ dt[t]
        np.minimum.at(zb, (ys, xs), z)
    raster_tris(pts, zb.shape, cb)
    zbufs[name] = zb
print('zbuffers', f'{time.time()-t0:.1f}s')

# texel positions / normals in UV space
pos = np.zeros((TEX, TEX, 3))
nor = np.zeros((TEX, TEX, 3))
cov = np.zeros((TEX, TEX), bool)
uvpx = np.stack([UV[..., 0] * TEX, (1 - UV[..., 1]) * TEX], -1)


def cbuv(t, ys, xs, bc):
    pos[ys, xs] = bc @ P[tris[t]]
    nor[ys, xs] = bc @ N[tris[t]]
    cov[ys, xs] = True
raster_tris(uvpx, (TEX, TEX), cbuv)
print('uv raster', int(cov.sum()), f'{time.time()-t0:.1f}s')

X = pos[cov]
Nn = nor[cov]
Nn /= np.linalg.norm(Nn, axis=1, keepdims=True) + 1e-9
acc_l = np.zeros(len(X))
acc_w = np.zeros(len(X)) + 1e-6
for name, view in views.items():
    im, hax, dax, cdir = view
    u, v = project(view, X)
    depth = X @ dax
    zb = zbufs[name]
    ui = np.clip(u.astype(int), 0, zb.shape[1] - 1)
    vi = np.clip(v.astype(int), 0, zb.shape[0] - 1)
    vis = depth <= zb[vi, ui] + 0.012
    w = np.clip(Nn @ cdir, 0, 1) ** 2 * vis
    acc_l += w * bilinear(im['lime'], u, v)
    acc_w += w
lime = np.clip(acc_l / acc_w, 0, 1)
lime = np.clip((lime - 0.22) / 0.28, 0, 1)

tex = np.zeros((TEX, TEX, 3), np.float32)
base = np.array([0.045, 0.047, 0.055])
glow = np.array([0.71, 1.0, 0.22])
col = base[None] * (1 - lime[:, None]) + glow[None] * lime[:, None]
tex[cov] = col
# dilate coverage so mip/bilinear seams stay dark/lime instead of black
fill = tex.copy()
covd = cov.copy()
for _ in range(6):
    sh = [np.roll(fill, s, a) for a in (0, 1) for s in (-1, 1)]
    cs = [np.roll(covd, s, a) for a in (0, 1) for s in (-1, 1)]
    newc = covd.copy()
    for f, c in zip(sh, cs):
        m = c & ~newc
        fill[m] = f[m]
        newc |= m
    covd = newc
fill[~covd] = base
print('lime texels', int((lime > 0.5).sum()), f'{time.time()-t0:.1f}s')

img = bpy.data.images.new('DV01_albedo', TEX, TEX)
rgba = np.concatenate([fill[::-1], np.ones((TEX, TEX, 1), np.float32)], -1)
img.pixels.foreach_set(rgba.astype(np.float32).ravel())
img.file_format = 'PNG'
img.pack()
Image.fromarray((fill * 255).astype(np.uint8)).save('/home/claude/rig2/albedo_preview.png')

mat = bpy.data.materials.new('DV01')
mat.use_nodes = True
nt = mat.node_tree
bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
tn = nt.nodes.new('ShaderNodeTexImage')
tn.image = img
nt.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
me.materials.clear()
me.materials.append(mat)

# (normal bake from the full-res mesh came out ~flat at 45k tris, so skipped)
sc = bpy.context.scene
bpy.data.objects.remove(high)

# ---- light copy for the instanced crowds ----
lod = mesh.copy()
lod.data = mesh.data.copy()
lod.name = 'DV01_lod'
sc.collection.objects.link(lod)
bpy.ops.object.select_all(action='DESELECT')
lod.select_set(True)
bpy.context.view_layer.objects.active = lod
md = lod.modifiers.new('dec', 'DECIMATE')
md.ratio = LOD / len(lod.data.polygons)
bpy.ops.object.modifier_apply(modifier='dec')
print('lod tris', len(lod.data.polygons))

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=False, export_image_format='AUTO')
print('done', f'{time.time()-t0:.1f}s')
