# 12/21 분양(UBORA) 목업: 원목 책상 위 노트북 + 휴대폰 + 커피잔, 살짝 어두운 조명 (외부 사진 · 크레딧 없이 블렌더로 직접 렌더)
# 사용: blender -b -P desk-scene.py -- 노트북화면.jpg 휴대폰화면.jpg 출력.png wide|tall 샘플 배율
import bpy, bmesh, math, sys, os
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index("--") + 1:]
PC_IMG, M_IMG, OUT, LAYOUT = argv[0], argv[1], argv[2], argv[3]
SAMPLES = int(argv[4]) if len(argv) > 4 else 128
PCT = int(argv[5]) if len(argv) > 5 else 100

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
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
sc.render.resolution_x, sc.render.resolution_y = (1920, 1080) if LAYOUT == "wide" else (1080, 1240)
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

def screen_mat(path, glow=1.0):
    m = bpy.data.materials.new("screen_" + os.path.basename(path)); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = bpy.data.images.load(path); tex.interpolation = "Cubic"
    nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = glow
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    b.inputs["Roughness"].default_value = 0.05
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = 0.5
    return m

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

def uv_flat(ob, w, h):
    me = ob.data; me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            me.uv_layers.active.data[li].uv = (co.x / w + 0.5, co.y / h + 0.5)

alu_m, _ = mat("alu", (0.36, 0.37, 0.39), 0.32, 1.0)
key_m, _ = mat("keys", (0.015, 0.015, 0.017), 0.55)
black_m, _ = mat("bezel", (0.004, 0.004, 0.005), 0.06, 0.0, 1.0)
phone_m, _ = mat("phone", (0.20, 0.20, 0.22), 0.3, 1.0)

# ---------- 원목 책상 ----------
wood_m, wb = mat("wood", (0.3, 0.18, 0.1), 0.42, 0, 0.15)
nt = wood_m.node_tree
tc = nt.nodes.new("ShaderNodeTexCoord")
mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.6, 4.0, 1.0)
wave = nt.nodes.new("ShaderNodeTexWave"); wave.wave_type = "BANDS"; wave.bands_direction = "Y"
wave.inputs["Scale"].default_value = 2.2; wave.inputs["Distortion"].default_value = 16.0
wave.inputs["Detail"].default_value = 6.0; wave.inputs["Detail Roughness"].default_value = 0.7
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.22, 0.12, 0.06, 1)
ramp.color_ramp.elements[1].color = (0.36, 0.22, 0.12, 1)
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 600
bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.05
nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], wave.inputs["Vector"])
nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"]); nt.links.new(ramp.outputs["Color"], wb.inputs["Base Color"])
nt.links.new(nz.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], wb.inputs["Normal"])
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.2, -0.02))
desk = bpy.context.object; desk.scale = (2.4, 1.2, 0.04); desk.data.materials.append(wood_m)

wall_m, _ = mat("wall", (0.05, 0.05, 0.052), 0.9)
bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0.85, 1), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(wall_m)

# ---------- 노트북 (약 14인치) ----------
LW, LD, LT = 0.312, 0.221, 0.008
base = rounded_rect("base", LW, LD, 0.012, LT); base.data.materials.append(alu_m)
for p in base.data.polygons: p.use_smooth = True
kb = rounded_rect("kb", 0.27, 0.105, 0.004, 0.0004); kb.location = (0, 0.035, LT); kb.data.materials.append(key_m); kb.parent = base
tp = rounded_rect("tp", 0.12, 0.075, 0.006, 0.0003); tp.location = (0, -0.065, LT); tp.data.materials.append(mat("tp", (0.30, 0.31, 0.33), 0.25, 1.0)[0]); tp.parent = base
# 뚜껑: 경첩(뒤쪽 모서리)을 기준으로 열림
hinge = bpy.data.objects.new("hinge", None); sc.collection.objects.link(hinge)
hinge.location = (0, LD/2, LT); hinge.parent = base
lid = rounded_rect("lid", LW, 0.214, 0.012, 0.005); lid.data.materials.append(alu_m)
lid.location = (0, -0.107, -0.005); lid.parent = hinge
bz = rounded_rect("bz", LW - 0.004, 0.210, 0.010, 0.0004); bz.location = (0, -0.107, -0.0051); bz.rotation_euler = (math.radians(180), 0, 0)
bz.data.materials.append(black_m); bz.parent = hinge
SW, SH = 0.296, 0.185
scr = rounded_rect("scr", SW, SH, 0.004, 0.0002); uv_flat(scr, SW, SH)
scr.location = (0, -0.110, -0.0056); scr.rotation_euler = (math.radians(180), 0, 0)
scr.data.materials.append(screen_mat(PC_IMG, 1.6)); scr.parent = hinge
hinge.rotation_euler = (math.radians(-108), 0, 0)   # 닫힌 뚜껑(앞쪽)을 108도 열어 세움
base.location = (0.0, 0.12, 0.0); base.rotation_euler = (0, 0, math.radians(-4))

# ---------- 휴대폰 (책에 기대어 세움) ----------
def phone(img, loc, rz, lean):
    W, H, T, R = 0.0715, 0.1470, 0.0080, 0.0105
    body = rounded_rect("pbody", W, H, R, T)
    bv = body.modifiers.new("bv", "BEVEL"); bv.width = 0.0024; bv.segments = 6; bv.limit_method = "ANGLE"
    body.data.materials.append(phone_m)
    for p in body.data.polygons: p.use_smooth = True
    front = rounded_rect("pfront", W - 0.0012, H - 0.0012, R - 0.0006, 0.0004); front.location.z = T
    front.data.materials.append(black_m); front.parent = body
    bw = 0.0032; sw, sh = W - 2*bw, H - 2*bw
    s = rounded_rect("pscr", sw, sh, R - bw, 0.0001); s.location.z = T + 0.0004; uv_flat(s, sw, sh)
    s.data.materials.append(screen_mat(img, 1.3)); s.parent = body
    isl = rounded_rect("isl", 0.0185, 0.0055, 0.00275, 0.0001); isl.location = (0, H/2 - bw - 0.0048, T + 0.00055)
    isl.data.materials.append(black_m); isl.parent = body
    t = math.radians(lean)
    body.rotation_euler = (t, 0, rz); body.location = (loc[0], loc[1], (H/2) * math.sin(t) + 0.0005)
    back = Vector((0, 0.03, 0)); back.rotate(Euler((0, 0, rz)))
    bpy.ops.mesh.primitive_cube_add(size=1, location=(loc[0] + back.x, loc[1] + back.y + 0.012, 0.03))
    bk = bpy.context.object; bk.scale = (0.05, 0.03, 0.06); bk.rotation_euler = (0, 0, rz)
    bk.data.materials.append(mat("stand", (0.12, 0.12, 0.13), 0.7)[0])
    return body
phone(M_IMG, (0.235, 0.02), math.radians(-16), 72)

# ---------- 커피잔 + 받침 ----------
cup_m, _ = mat("cup", (0.9, 0.88, 0.85), 0.2, 0, 0.4)
cx, cy = -0.25, 0.03
bpy.ops.mesh.primitive_cylinder_add(radius=0.068, depth=0.006, vertices=128, location=(cx, cy, 0.003))
bpy.context.object.data.materials.append(cup_m); bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.07, vertices=128, location=(cx, cy, 0.041))
cup = bpy.context.object; cup.data.materials.append(cup_m)
sol = cup.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.004; bpy.ops.object.shade_smooth()
bpy.ops.mesh.primitive_torus_add(major_radius=0.019, minor_radius=0.005, location=(cx + 0.052, cy, 0.043), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(cup_m); bpy.ops.object.shade_smooth()
coffee_m, _ = mat("coffee", (0.07, 0.035, 0.015), 0.08)
bpy.ops.mesh.primitive_cylinder_add(radius=0.036, depth=0.001, vertices=96, location=(cx, cy, 0.066))
bpy.context.object.data.materials.append(coffee_m)

# ---------- 조명: 살짝 어둡게, 따뜻한 스탠드 빛 ----------
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = (0.02, 0.022, 0.028, 1); bg.inputs["Strength"].default_value = 0.5
lamp = bpy.data.lights.new("lamp", "AREA"); lamp.energy = 26; lamp.size = 0.35; lamp.color = (1.0, 0.78, 0.55)
lo = bpy.data.objects.new("lamp", lamp); sc.collection.objects.link(lo)
lo.location = (-0.55, -0.05, 0.55); lo.rotation_euler = (0, math.radians(-32), math.radians(-10))
rim = bpy.data.lights.new("rim", "AREA"); rim.energy = 1.5; rim.size = 0.8; rim.color = (0.75, 0.82, 1.0)
ro = bpy.data.objects.new("rim", rim); sc.collection.objects.link(ro)
ro.location = (0.6, 0.7, 0.5); ro.rotation_euler = (math.radians(-60), 0, math.radians(140))

# ---------- 카메라 ----------
cam_d = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 3.2
if LAYOUT == "wide":
    cam_d.lens = 40; cam.location = (0.02, -0.78, 0.30)
    aim = Vector((0.0, 0.15, 0.10)); focus = Vector((0.0, 0.2, 0.11))
else:
    cam_d.lens = 40; cam.location = (0.08, -0.50, 0.21)
    aim = Vector((0.09, 0.12, 0.085)); focus = Vector((0.05, 0.18, 0.10))
cam.rotation_euler = (aim - cam.location).to_track_quat("-Z", "Y").to_euler()
cam_d.dof.focus_distance = (focus - cam.location).length

sc.render.filepath = OUT
sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("DONE", OUT)
