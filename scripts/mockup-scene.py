import bpy, bmesh, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SCREENS = argv[0].split("|")        # 화면 이미지들
OUT = argv[1]
LAYOUT = argv[2]                    # wide / tall
SAMPLES = int(argv[3]) if len(argv) > 3 else 128
PCT = int(argv[4]) if len(argv) > 4 else 100   # 렌더 배율 (확대 영상용으로 200)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- 렌더 ----------
sc.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
for t in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = t; prefs.get_devices()
        for d in prefs.devices: d.use = True
        sc.cycles.device = "GPU"; break
    except Exception: pass
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = (1920, 1080) if LAYOUT == "wide" else (1080, 1920)
sc.render.resolution_percentage = PCT
try: sc.view_settings.view_transform = "AgX"
except Exception: pass
try: sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass

# ---------- 재질 ----------
def mat(name, color, rough=0.5, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if coat and "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = coat
    return m, b

def screen_mat(path):
    m = bpy.data.materials.new("screen_" + os.path.basename(path)); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = bpy.data.images.load(path)
    tex.interpolation = "Cubic"
    nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 0.85
    b.inputs["Roughness"].default_value = 0.04
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = 0.6
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    return m

frame_m, _ = mat("frame", (0.62, 0.60, 0.57), 0.28, 1.0)
glass_m, _ = mat("bezel", (0.004, 0.004, 0.005), 0.05, 0.0, 1.0)

# ---------- 둥근 사각형 판 ----------
def rounded_rect(name, w, h, r, depth, seg=16):
    bm = bmesh.new(); vs = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            vs.append(bm.verts.new((cx + r*math.cos(a), cy + r*math.sin(a), 0)))
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext["geom"] if isinstance(e, bmesh.types.BMVert)]: v.co.z += depth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    return ob

def phone(img, loc, rot_z, tilt=(0, 0)):
    W, H, T, R = 0.0715, 0.1470, 0.0080, 0.0105
    body = rounded_rect("body", W, H, R, T)
    bv = body.modifiers.new("bv", "BEVEL"); bv.width = 0.0024; bv.segments = 6; bv.limit_method = "ANGLE"
    body.data.materials.append(frame_m)
    for p in body.data.polygons: p.use_smooth = True
    front = rounded_rect("front", W - 0.0012, H - 0.0012, R - 0.0006, 0.0004)
    front.location.z = T; front.data.materials.append(glass_m); front.parent = body
    # 화면 (UV = x,y 비율)
    bw = 0.0032
    scr = rounded_rect("screen", W - 2*bw, H - 2*bw, R - bw, 0.0001)
    scr.location.z = T + 0.0004
    me = scr.data; me.uv_layers.new()
    sw, sh = W - 2*bw, H - 2*bw
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            me.uv_layers.active.data[li].uv = (co.x / sw + 0.5, co.y / sh + 0.5)
    me.materials.append(screen_mat(img)); scr.parent = body
    isl = rounded_rect("island", 0.0185, 0.0055, 0.00275, 0.0001)
    isl.location = (0, H/2 - bw - 0.0048, T + 0.00055); isl.data.materials.append(glass_m); isl.parent = body
    body.location = loc; body.rotation_euler = (tilt[0], tilt[1], rot_z)
    return body

# ---------- 공간 ----------
table_m, tb = mat("table", (0.52, 0.47, 0.41), 0.5)
nt = table_m.node_tree
noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 900
bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.04
nt.links.new(noise.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], tb.inputs["Normal"])
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, 0)); bpy.context.object.data.materials.append(table_m)

wall_m, _ = mat("wall", (0.36, 0.40, 0.33), 0.9)
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0.9, 1), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(wall_m)

# 머그컵
cup_m, _ = mat("cup", (0.93, 0.92, 0.90), 0.25, 0, 0.3)
bpy.ops.mesh.primitive_cylinder_add(radius=0.042, depth=0.09, vertices=96, location=(-0.11, 0.17, 0.045))
cup = bpy.context.object; cup.data.materials.append(cup_m)
sol = cup.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.004
bpy.ops.object.shade_smooth()
coffee_m, _ = mat("coffee", (0.09, 0.05, 0.03), 0.1)
bpy.ops.mesh.primitive_cylinder_add(radius=0.038, depth=0.001, vertices=96, location=(-0.11, 0.17, 0.078))
bpy.context.object.data.materials.append(coffee_m)

# 창문 빛 + 블라인드 그림자
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
wn = world.node_tree
env = wn.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(os.path.join(os.path.dirname(bpy.app.binary_path), "5.3", "datafiles", "studiolights", "world", "interior.exr"))
bg = next(n for n in wn.nodes if n.type == "BACKGROUND"); bg.inputs["Strength"].default_value = 0.25
wn.links.new(env.outputs["Color"], bg.inputs["Color"])

sun = bpy.data.lights.new("window", "AREA"); sun.energy = 120; sun.size = 1.2; sun.color = (1.0, 0.93, 0.84)
so = bpy.data.objects.new("window", sun); sc.collection.objects.link(so)
so.location = (-1.6, -0.4, 1.5); so.rotation_euler = (0, math.radians(-50), math.radians(-15))
blind_m, _ = mat("blind", (0.2, 0.2, 0.2), 0.8)
for i in range(14):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.9, -0.4 + i*0.07 - 0.45, 0.85))
    s = bpy.context.object; s.scale = (0.01, 0.9, 0.022); s.rotation_euler = (0, math.radians(-50), math.radians(-15))
    s.data.materials.append(blind_m); s.visible_camera = False
fill = bpy.data.lights.new("fill", "AREA"); fill.energy = 12; fill.size = 2
fo = bpy.data.objects.new("fill", fill); sc.collection.objects.link(fo); fo.location = (1.2, -1.2, 1.4)
fo.rotation_euler = (math.radians(50), 0, math.radians(40))

# ---------- 휴대폰 배치 · 카메라 ----------
cam_d = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 2.8
book_m, _ = mat("book", (0.72, 0.68, 0.60), 0.8)
def stand(img, x, y, rz, lean=72):
    H = 0.1470; t = math.radians(lean)
    ph = phone(img, (x, y, 0), 0)
    ph.rotation_euler = (t, 0, rz)
    ph.location.z = (H/2) * math.sin(t) + 0.0005
    back = Vector((0, 0.03, 0)); back.rotate(ph.rotation_euler.to_quaternion().copy() if False else __import__("mathutils").Euler((0, 0, rz)))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x + back.x, y + back.y + 0.012, 0.03))
    bk = bpy.context.object; bk.scale = (0.05, 0.03, 0.06); bk.rotation_euler = (0, 0, rz); bk.data.materials.append(book_m)
    return ph
if LAYOUT == "wide":
    a = stand(SCREENS[0], 0.035, 0.0, math.radians(-8))
    b = stand(SCREENS[1], 0.125, 0.07, math.radians(-18))
    cam_d.lens = 50
    cam.location = (0.01, -0.44, 0.12)
    focus = Vector((0.04, 0.0, 0.07))
    aim = Vector((-0.02, 0.0, 0.075))
else:
    a = stand(SCREENS[0], 0.0, 0.0, math.radians(-6))
    b = stand(SCREENS[1], 0.075, 0.08, math.radians(-16))
    cam_d.lens = 45
    cam.location = (0.03, -0.44, 0.10)
    focus = Vector((0.0, 0.0, 0.07))
    aim = Vector((0.03, 0.0, 0.035))
cam.rotation_euler = (aim - cam.location).to_track_quat("-Z", "Y").to_euler()
cam_d.dof.focus_distance = (focus - cam.location).length

sc.render.filepath = OUT
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("DONE", OUT)
