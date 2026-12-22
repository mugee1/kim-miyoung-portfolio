# 크리스털 구슬 (About의 파란 점). 블렌더 헤드리스 렌더, 유료 도구를 쓰지 않음
# blender -b --factory-startup -P crystal-ball.py -- <출력 폴더> <프레임: 0 또는 0,60 또는 all> [샘플] [크기]
# 모양: 정이십면체를 별 모양으로 깎은 유리. 면의 높낮이가 천천히 바뀌며 6초에 한 바퀴(처음과 끝이 이어짐)
import bpy, bmesh, sys, math, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, WHICH = argv[0], argv[1]
SAMPLES = int(argv[2]) if len(argv) > 2 else 128
SIZE = int(argv[3]) if len(argv) > 3 else 512
FRAMES = 180
opt = dict(a.split("=") for a in argv[4:])          # 비교용: hollow=0.8 disp=.015 amp=1
HOLLOW, DISP, AMP = float(opt.get("hollow", 0)), float(opt.get("disp", .028)), float(opt.get("amp", 1))
STAR, DARK, WARM = int(opt.get("star", 1)), float(opt.get("dark", 1.4)), float(opt.get("warm", .1))   # 큰 별 모양 · 어둡게 · 주황빛

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
scn = bpy.context.scene

# ---------- 모양: 대칭 삼각형 120개를 다시 잘게 나누고, 자리마다 높이를 다르게 ----------
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
tris = [[v.co.normalized() for v in f.verts] for f in bm.faces]; bm.free()
N = 1 if STAR else 2
verts, kinds, faces, index = [], [], [], {}
def add(p, kind):
    p = p.normalized(); k = tuple(round(c, 4) for c in p)
    if k not in index: index[k] = len(verts); verts.append(p); kinds.append(kind)
    return index[k]
for t in tris:
    F = (t[0] + t[1] + t[2]).normalized()
    for i in range(3):
        for a, b in ((t[i], t[(i + 1) % 3]), (t[(i + 1) % 3], t[i])):
            E = (a + b).normalized(); ids = {}
            for x in range(N + 1):
                for y in range(N + 1 - x):
                    ids[x, y] = add(a * (N - x - y) + E * x + F * y, (x, y))
            for x in range(N):
                for y in range(N - x):
                    tri = [ids[x, y], ids[x + 1, y], ids[x, y + 1]]
                    faces.append(tri)
                    if x + y < N - 1: faces.append([ids[x + 1, y], ids[x + 1, y + 1], ids[x, y + 1]])
mesh = bpy.data.meshes.new("crystal"); mesh.from_pydata(verts, [], faces)
bm = bmesh.new(); bm.from_mesh(mesh); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(mesh); bm.free()
ball = bpy.data.objects.new("crystal", mesh); scn.collection.objects.link(ball)
# (0,0)=별의 가운데, x쪽=골, y쪽=능선
BASE = {(0,0):1.03,(1,0):.95,(0,1):1.04,(2,0):1.0,(1,1):.96,(0,2):1.05}
if STAR: BASE = {(0,0):.985,(1,0):1.05,(0,1):.945}   # 가운데에서 뻗는 긴 능선과 골
def shape(f):
    w = 2 * math.pi * f / FRAMES
    for i, p in enumerate(verts):
        x, y = kinds[i]
        r = 1 + (BASE[x, y] - 1 + .022 * math.sin(w + x * 2.1 + y * 1.3)) * AMP
        mesh.vertices[i].co = p * r
    mesh.update()
    ball.rotation_mode = "ZYX"   # 구슬 자신의 축으로 72도(5각 대칭) 돌아 처음과 끝이 이어진다
    ball.rotation_euler = (.35 + .12 * math.sin(w), .2 * math.cos(w), w * 72 / 360)
bev = ball.modifiers.new("b", "BEVEL"); bev.width = .014; bev.segments = 3; bev.limit_method = "ANGLE"; bev.angle_limit = .12

# ---------- 유리: 색마다 굴절률을 다르게 해서 빛이 갈라지게 (프리즘) ----------
m = bpy.data.materials.new("glass")
try: m.use_nodes = True
except Exception: pass
nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
out = nt.nodes.new("ShaderNodeOutputMaterial")
cols = [(1,0,0),(.7,.45,0),(.1,.75,0),(0,.75,.35),(0,.25,.95),(.35,0,1)]
tot = [sum(c[i] for c in cols) for i in range(3)]
last = None
for k, c in enumerate(cols):
    g = nt.nodes.new("ShaderNodeBsdfGlass")
    g.inputs["Color"].default_value = (*[c[i] / tot[i] for i in range(3)], 1)
    g.inputs["Roughness"].default_value = 0
    g.inputs["IOR"].default_value = 1.45 + DISP * (k - 2.5)
    if last is None: last = g.outputs[0]
    else:
        a = nt.nodes.new("ShaderNodeAddShader"); L(last, a.inputs[0]); L(g.outputs[0], a.inputs[1]); last = a.outputs[0]
L(last, out.inputs["Surface"])
mesh.materials.append(m)
if HOLLOW:   # 속이 빈 유리: 뒷면이 덜 겹쳐 앞쪽 별 모양이 또렷해진다
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=HOLLOW); bmesh.ops.reverse_faces(bm, faces=bm.faces)
    for f in bm.faces: f.smooth = True
    im = bpy.data.meshes.new("in"); bm.to_mesh(im); bm.free(); im.materials.append(m)
    scn.collection.objects.link(bpy.data.objects.new("in", im))

# ---------- 조명: 어두운 남색 방에 띠 모양 조명 ----------
w = scn.world or bpy.data.worlds.new("w"); scn.world = w
try: w.use_nodes = True
except Exception: pass
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
wt = w.node_tree; W = wt.links.new
tc = wt.nodes.new("ShaderNodeTexCoord"); nz = wt.nodes.new("ShaderNodeTexNoise"); rp = wt.nodes.new("ShaderNodeValToRGB")
nz.inputs["Scale"].default_value = 1.9; nz.inputs["Detail"].default_value = 1
W(tc.outputs["Generated"], nz.inputs["Vector"]); W(nz.outputs[0], rp.inputs[0]); W(rp.outputs[0], bg.inputs[0])
e = rp.color_ramp.elements
e[0].position = .47; e[0].color = (.004, .008, .03, 1); e[1].position = .75; e[1].color = (1.6, .62, .16, 1)
for pos, c in ((.555, (.012, .03, .13, 1)), (.61, (.14, .34, 1.1, 1)), (.655, (1.3, 1.5, 1.8, 1)), (.69, (1.5, 1.1, .6, 1))): q = e.new(pos); q.color = c
bg.inputs[1].default_value = 1.1
if DARK:   # 밝은 자리를 좁혀 어두운 면을 늘린다
    for q in e: q.position = min(1, q.position + .045 * DARK)
if WARM:   # 푸른 자리 반대편에 주황빛 자리를 하나 더 둔다
    n2 = wt.nodes.new("ShaderNodeTexNoise"); r2 = wt.nodes.new("ShaderNodeValToRGB"); ad = wt.nodes.new("ShaderNodeMixRGB"); mp = wt.nodes.new("ShaderNodeMapping")
    ad.blend_type = "ADD"; ad.inputs[0].default_value = WARM; mp.inputs["Location"].default_value = (5.3, 2.1, 7.7)
    n2.inputs["Scale"].default_value = 2.1; n2.inputs["Detail"].default_value = 1
    W(tc.outputs["Generated"], mp.inputs[0]); W(mp.outputs[0], n2.inputs["Vector"]); W(n2.outputs[0], r2.inputs[0])
    z = r2.color_ramp.elements; z[0].position = .64; z[0].color = (0, 0, 0, 1); z[1].position = .77; z[1].color = (2.2, 1.1, .25, 1)
    q = z.new(.7); q.color = (1.3, .3, .03, 1)
    W(rp.outputs[0], ad.inputs[1]); W(r2.outputs[0], ad.inputs[2]); W(ad.outputs[0], bg.inputs[0])
def light(pos, sx, sy, power, col):
    d = bpy.data.lights.new("l", "AREA"); d.shape = "RECTANGLE"; d.size = sx; d.size_y = sy; d.energy = power; d.color = col
    o = bpy.data.objects.new("l", d); scn.collection.objects.link(o); o.location = pos
    o.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
light((-3.2, -2.2, 3.4), .5, 3.2, 420, (1, 1, 1))
light((3.4, -1.6, 2.2), .35, 2.6, 300, (1, .62, .28))
light((0, 3.6, 2.6), 3.2, .4, 420, (.75, .86, 1))
light((-3.2, 2.6, -1.2), .4, 2.4, 300, (.32, .55, 1))
light((3.0, 2.4, -1.8), .4, 2.0, 300, (1, .5, .16))
light((0, -3.6, -2.8), 2.4, .3, 200, (.45, .66, 1))

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); scn.collection.objects.link(cam); scn.camera = cam
cam.location = (0, -7, 0); cam.rotation_euler = (math.pi / 2, 0, 0); cam.data.lens = 85
cam.data.sensor_width = 36; cam.data.lens = 36 * 7 / 2.75   # 구슬 지름이 화면의 약 80%

# ---------- 렌더 ----------
scn.render.engine = "CYCLES"; cy = scn.cycles
pr = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA"):
    try:
        pr.compute_device_type = kind; pr.get_devices()
        for d in pr.devices: d.use = d.type != "CPU"
        cy.device = "GPU"; break
    except Exception as e: print(kind, e)
cy.samples = SAMPLES; cy.use_denoising = True
cy.max_bounces = 20; cy.transmission_bounces = 20; cy.glossy_bounces = 12
cy.caustics_reflective = cy.caustics_refractive = True; cy.sample_clamp_indirect = 12
scn.render.film_transparent = True
try: cy.film_transparent_glass = False
except Exception: pass
scn.render.resolution_x = scn.render.resolution_y = SIZE; scn.render.resolution_percentage = 100
scn.view_settings.view_transform = "Standard"
scn.render.image_settings.file_format = "PNG"; scn.render.image_settings.color_mode = "RGBA"
os.makedirs(OUT, exist_ok=True)
for f in (range(FRAMES) if WHICH == "all" else map(int, WHICH.split(","))):
    shape(f); scn.render.filepath = os.path.join(OUT, f"{f:04d}.png"); bpy.ops.render.render(write_still=True)
