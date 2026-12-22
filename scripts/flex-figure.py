# 유연한 인형 — 블렌더 헤드리스 렌더
# blender -b --factory-startup -P flex-figure.py -- <out.png> <t 0~3> [samples] [w] [h]
import bpy, sys, math
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
T = float(argv[1]) if len(argv) > 1 else 0.0
SAMPLES = int(argv[2]) if len(argv) > 2 else 96
W = int(argv[3]) if len(argv) > 3 else 1600
H = int(argv[4]) if len(argv) > 4 else 1000

def sstep(a, b, x):
    x = min(1, max(0, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)

A, B, S = sstep(0, 1, T), sstep(1, 2, T), sstep(2, 3, T)
lerp = lambda a, b, t: a + (b - a) * t
vl = lambda a, b, t: Vector(a).lerp(Vector(b), t)

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
scn = bpy.context.scene

# ---------- 인형: 메타볼 (부드럽게 이어 붙는 덩어리) ----------
mb = bpy.data.metaballs.new("fig")
mb.resolution = 0.015
mb.render_resolution = 0.012
mb.threshold = 0.6
fig = bpy.data.objects.new("fig", mb)
scn.collection.objects.link(fig)

def el(kind, co, r, size=(1, 1, 1), rot=None):
    e = mb.elements.new(type=kind)
    e.co = Vector(co)
    e.radius = r
    if kind in ("ELLIPSOID", "CAPSULE"):
        e.size_x, e.size_y, e.size_z = size
    if rot is not None:
        e.rotation = rot
    return e

from mathutils import Quaternion
def q(axis, deg):
    return Quaternion(axis, math.radians(deg))

k = 1 - S  # 구가 되면 인형 부분은 줄어듦
if k > 0.02:
    hz = lerp(1.95, 2.25, B)
    el("BALL", (0, 0, hz), 0.66 * k)                                   # 머리
    el("BALL", (0, 0, lerp(1.42, 1.65, B)), 0.30 * k)                   # 목
    el("ELLIPSOID", (0, 0, lerp(0.95, 1.1, B)), 1.05 * k, (0.62, 0.52, 0.78))   # 몸통
    el("ELLIPSOID", (-0.08, 0.0, 0.45), 1.15 * k, (lerp(1.0, 0.5, B), 0.66, 0.42))  # 망토 아랫단
    lx = lerp(1, 0.35, B)
    el("ELLIPSOID", (-0.50 * lx, -0.42, 0.30), 1.12 * k, (0.72, 0.5, 0.38), q((0, 0, 1), 14))   # 다리
    el("ELLIPSOID", (0.54 * lx, -0.40, 0.31), 1.12 * k, (0.70, 0.5, 0.40), q((0, 0, 1), -14))
    # 앞쪽 동그라미(발 모인 곳)는 뺌
    # 팔: 처음엔 몸 안 → 위로 휘두름 → 양옆으로
    for sd in (-1, 1):
        sh = Vector((0.36 * sd, 0, 1.28 + 0.2 * B))
        el("BALL", (0.36 * sd, 0.0, 1.27 + 0.2 * B), 0.38 * k)   # 둥근 어깨
        hs = Vector((0.66 * sd, -0.52, 0.60))      # 손: 무릎 위에 편히 올림
        es = Vector((0.52 * sd, -0.14, 0.92))      # 팔꿈치: 몸 옆으로 살짝
        hu = Vector((0.95 * sd, -0.1, 2.75))
        eu = Vector((0.78 * sd, -0.05, 2.0))
        hb = Vector((1.55 * sd, 0, 1.45))
        eb = Vector((0.95 * sd, 0, 1.45))
        h = hs.lerp(hu, A).lerp(hb, B)
        e = es.lerp(eu, A).lerp(eb, B)
        el("BALL", e, 0.24 * k)                    # 팔꿈치도 둥글게
        for a_, b_, rr in ((sh, e, 0.22), (e, h, 0.21)):
            d = b_ - a_
            c_ = el("CAPSULE", (a_ + b_) / 2, rr * k, (d.length / 2, 1, 1))
            c_.rotation = Vector((1, 0, 0)).rotation_difference(d.normalized())
        el("BALL", h, 0.23 * k)                    # 손
if S > 0.02:
    el("BALL", (0, 0, 1.15), lerp(0.2, 1.45, S))

fig.rotation_euler = (0, 0, math.radians(-8 * (1 - S)))

# ---------- 메타볼 → 메시로 바꿔 겉면을 매끄럽게 다듬기 ----------
dg = bpy.context.evaluated_depsgraph_get()
fme = bpy.data.meshes.new_from_object(fig.evaluated_get(dg))
body = bpy.data.objects.new("body", fme)
scn.collection.objects.link(body)
body.matrix_world = fig.matrix_world.copy()
for p in fme.polygons:
    p.use_smooth = True
sm = body.modifiers.new("smooth", "CORRECTIVE_SMOOTH")
sm.factor = 1.0; sm.iterations = 30; sm.use_only_smooth = True
sm2 = body.modifiers.new("smooth2", "SMOOTH")
sm2.factor = 0.8; sm2.iterations = 24
bpy.data.objects.remove(fig, do_unlink=True)

# ---------- 귀: 따로 만든 둥근 귀 (위는 넓고 둥글게, 아래는 작은 귓불) ----------
ears = []
ke = (1 - S) * (1 - B)
if ke > 0.02:
    hz0 = lerp(1.95, 2.25, B)
    for sd in (-1, 1):
        for (cx, cy, cz), (sx, sy, sz), tilt in (
            ((0.385, 0.06, hz0 - 0.04), (0.048, 0.085, 0.105), -10),
            ((0.38, 0.035, hz0 - 0.12), (0.045, 0.062, 0.062), 0)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(cx * sd, cy, cz))
            ob = bpy.context.active_object
            ob.scale = (sx * ke, sy * ke, sz * ke)
            ob.rotation_euler = (math.radians(tilt), 0, 0)
            for p in ob.data.polygons:
                p.use_smooth = True
            ob.parent = body
            ears.append(ob)

# ---------- 재질: 위치에 따라 색이 바뀌는 반투명 ----------
m = bpy.data.materials.new("figmat")
m.use_nodes = True
nt = m.node_tree
N, L_ = nt.nodes, nt.links
for n in list(N):
    N.remove(n)
out = N.new("ShaderNodeOutputMaterial")
bsdf = N.new("ShaderNodeBsdfPrincipled")
tc = N.new("ShaderNodeTexCoord")
sep = N.new("ShaderNodeSeparateXYZ")
L_.new(tc.outputs["Object"], sep.inputs[0])

def mrange(sock, a, b, smooth=True):
    n = N.new("ShaderNodeMapRange")
    if smooth:
        n.interpolation_type = "SMOOTHSTEP"
    n.inputs["From Min"].default_value = a
    n.inputs["From Max"].default_value = b
    L_.new(sock, n.inputs["Value"])
    return n.outputs["Result"]

def ramp(sock, stops):
    n = N.new("ShaderNodeValToRGB")
    cr = n.color_ramp
    cr.interpolation = "B_SPLINE"
    while len(cr.elements) < len(stops):
        cr.elements.new(0.5)
    for e, (p, c) in zip(cr.elements, stops):
        e.position = p
        e.color = (*c, 1)
    L_.new(sock, n.inputs["Fac"])
    return n.outputs["Color"]

zcol = ramp(mrange(sep.outputs["Z"], 0.0, 2.7, False), [
    (0.00, (1.0, 0.28, 0.02)), (0.16, (1.0, 0.36, 0.05)), (0.30, (1.0, 0.55, 0.50)),
    (0.62, (1.0, 0.50, 0.30)), (0.90, (1.0, 0.70, 0.30))])
xcol = ramp(mrange(sep.outputs["X"], -0.95, 0.95, False), [
    (0.00, (0.05, 0.68, 0.80)), (0.40, (0.14, 0.18, 0.58)), (0.60, (0.26, 0.18, 0.58)), (1.00, (0.95, 0.45, 0.62))])
up = mrange(sep.outputs["Z"], 0.22, 0.95)
down = mrange(sep.outputs["Z"], 1.85, 1.15)
mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
L_.new(up, mul.inputs[0]); L_.new(down, mul.inputs[1])
bodyf = N.new("ShaderNodeMath"); bodyf.operation = "MULTIPLY"
L_.new(mul.outputs[0], bodyf.inputs[0]); bodyf.inputs[1].default_value = 1 - S * 0.0
mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"
L_.new(bodyf.outputs[0], mix.inputs["Factor"])
L_.new(zcol, mix.inputs[6]); L_.new(xcol, mix.inputs[7])
col = mix.outputs[2]

def setin(name, val):
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = val
L_.new(col, bsdf.inputs["Base Color"])
setin("Roughness", 0.6)
# 모래알 질감: 아주 작은 노이즈로 표면을 오돌토돌하게
nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 900.0; nz.inputs["Detail"].default_value = 1.0
L_.new(tc.outputs["Object"], nz.inputs["Vector"])
bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.18; bp.inputs["Distance"].default_value = 0.003
L_.new(nz.outputs["Fac"], bp.inputs["Height"]); L_.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
setin("Subsurface Weight", 1.0)
setin("Subsurface Radius", (1.0, 0.7, 0.5))
setin("Subsurface Scale", 0.3)
setin("Transmission Weight", 0.25)
setin("Specular IOR Level", 0.25)
L_.new(col, bsdf.inputs["Emission Color"])
setin("Emission Strength", 0.35)
L_.new(bsdf.outputs[0], out.inputs["Surface"])
tc.object = body
fme.materials.clear(); fme.materials.append(m)
for ob in ears:
    ob.data.materials.append(m)

# ---------- 배경: 이음새 없는 곡면 (왼쪽 청록 회색 → 오른쪽 분홍) ----------
import bmesh
bm = bmesh.new()
prof = [(-20.0 + i * 1.5, 0.0) for i in range(15)]  # 바닥 y -20 → 1
R = 7.0
for i in range(1, 17):
    a_ = math.radians(90 * i / 16)
    prof.append((2.0 + R * math.sin(a_), R - R * math.cos(a_)))
prof.append((2.0 + R, 25.0))
cols = []
for xi in (-20, 20):
    cols.append([bm.verts.new((xi, y, z)) for y, z in prof])
for i in range(len(prof) - 1):
    bm.faces.new((cols[0][i], cols[0][i + 1], cols[1][i + 1], cols[1][i]))
me = bpy.data.meshes.new("cyc"); bm.to_mesh(me); bm.free()
cyc = bpy.data.objects.new("cyc", me); scn.collection.objects.link(cyc)
for p in me.polygons:
    p.use_smooth = True
cm = bpy.data.materials.new("cyc"); cm.use_nodes = True
cn = cm.node_tree.nodes; cl = cm.node_tree.links
cb = cn.get("Principled BSDF")
ctc = cn.new("ShaderNodeTexCoord"); csep = cn.new("ShaderNodeSeparateXYZ")
cl.new(ctc.outputs["Object"], csep.inputs[0])
cmr = cn.new("ShaderNodeMapRange"); cmr.inputs["From Min"].default_value = -6; cmr.inputs["From Max"].default_value = 6
cl.new(csep.outputs["X"], cmr.inputs["Value"])
cr = cn.new("ShaderNodeValToRGB")
cr.color_ramp.elements[0].color = (0.62, 0.74, 0.77, 1)
cr.color_ramp.elements[1].color = (0.86, 0.70, 0.73, 1)
cl.new(cmr.outputs["Result"], cr.inputs["Fac"])
cl.new(cr.outputs["Color"], cb.inputs["Base Color"])
cb.inputs["Roughness"].default_value = 1.0
cl.new(cr.outputs["Color"], cb.inputs["Emission Color"])
cb.inputs["Emission Strength"].default_value = 0.35
me.materials.append(cm)

# ---------- 빛 ----------
def area(name, loc, energy, size, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.size = size; ld.color = color
    lo = bpy.data.objects.new(name, ld); lo.location = loc
    scn.collection.objects.link(lo)
    lo.rotation_euler = (Vector((0, 0, 1.0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
area("key", (-2.5, -6, 6), 200, 8, (1, 0.97, 0.94))
area("fill", (3.5, -5, 2.5), 110, 6, (1, 0.85, 0.88))
area("rim", (0, 3, 4), 160, 5, (1, 0.9, 0.85))
world = bpy.data.worlds.new("w"); scn.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.75, 0.78, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.3

# ---------- 카메라 ----------
cd = bpy.data.cameras.new("cam"); cd.lens = 100
cam = bpy.data.objects.new("cam", cd); scn.collection.objects.link(cam)
cam.location = (0, -13.5, 1.6)
cam.rotation_euler = (Vector((0, 0, 1.25)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cd.dof.use_dof = True; cd.dof.focus_distance = 13.4; cd.dof.aperture_fstop = 2.8
scn.camera = cam

r = scn.render
r.engine = "CYCLES"
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
r.filepath = OUT
r.image_settings.file_format = "PNG"
cy = scn.cycles
cy.samples = SAMPLES
cy.use_denoising = True
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    cy.device = "GPU"
except Exception as e:
    print("GPU off", e)
scn.view_settings.view_transform = "Standard"
try:
    scn.view_settings.look = "AgX - Base Contrast"
except Exception:
    pass
scn.view_settings.exposure = -0.55
bpy.ops.render.render(write_still=True)
print("DONE", OUT)
