"""
Render 3D realistis bagian lampu rakitan (kap, badan, alas) dan lima edisi.

Bentuk mengikuti ilustrasi SVG di assets/js/lamp-art.js (1 satuan SVG = 1 mm),
bahan PLA matte dengan garis lapisan 0,2 mm, cahaya studio. Ini RENDER, bukan
foto kamera: ganti dengan foto asli begitu ada (lihat photos di lamp-data.js).

Pakai:
  blender -b -P tools/render-parts.py -- parts      # semua bagian x semua warna
  blender -b -P tools/render-parts.py -- editions   # lima edisi, lampu menyala
  blender -b -P tools/render-parts.py -- test       # beberapa contoh, resolusi kecil
Output: assets/img/parts/<jenis>-<bentuk>-<warna>.png dan edisi-<nama>.png
(dikonversi ke .jpg oleh tools/render-parts.sh).
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "assets", "img", "parts")
os.makedirs(OUT, exist_ok=True)
MM = 0.001

COLORS = {"krem": "#efe3cb", "hitam": "#2b2622", "bata": "#c4522f", "zaitun": "#5c8040", "salmon": "#e8836f"}
SHADES = {"gading": "#f3e8d1", "putih": "#f8f5ee"}
HEADS = ["plisir", "kerucut", "kotak"]
BODIES = ["bola", "kubus", "cincin", "heksa", "silinder"]
BASES = ["bulat", "segitiga", "kotak", "bunga"]
PRESETS = [
    ("senja", ("kerucut", "gading"), [("kubus", "bata"), ("heksa", "krem"), ("bola", "salmon")], ("kotak", "bata")),
    ("kebun", ("plisir", "gading"), [("bola", "zaitun"), ("cincin", "krem"), ("kubus", "salmon")], ("bulat", "hitam")),
    ("monokrom", ("kotak", "putih"), [("bola", "krem"), ("cincin", "hitam"), ("bola", "krem")], ("bulat", "hitam")),
    ("blush", ("plisir", "gading"), [("cincin", "salmon"), ("bola", "krem")], ("bunga", "salmon")),
    ("kayu-manis", ("kerucut", "gading"), [("silinder", "krem")], ("segitiga", "bata")),
]


def srgb(hexs):
    h = hexs.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)


# ---------------------------------------------------------------- geometri
def loft(name, rings, cap_bottom=True, cap_top=True, smooth=True):
    """rings: daftar ring (list titik (x,y,z) dalam mm), bawah ke atas, jumlah titik sama."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [[bm.verts.new(Vector(p) * MM) for p in r] for r in rings]
    n = len(rings[0])
    for a, b in zip(vs, vs[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i])).smooth = smooth
    # Tutup: kipas segitiga dari titik tengah (semua bentuk berbentuk bintang
    # terhadap sumbu), agar n-gon cekung tidak belang/bolong.
    def fan(ring, up):
        c = Vector((sum(v.co.x for v in ring) / n, sum(v.co.y for v in ring) / n, ring[0].co.z))
        cv = bm.verts.new(c)
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((ring[i], ring[j], cv) if up else (ring[j], ring[i], cv))
            f.smooth = False
    if cap_bottom:
        fan(vs[0], False)
    if cap_top:
        fan(vs[-1], True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if not smooth:
        for f in me.polygons:
            f.use_smooth = False
    return ob


def ring_circle(r, z, n=96, rf=None):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = rf(a) if rf else r
        out.append((rr * math.cos(a), rr * math.sin(a), z))
    return out


def rounded_square(half, rad, z, n_side=24, n_corner=12, scale=1.0):
    """Persegi sudut membulat, titik berlawanan arah jarum jam."""
    pts = []
    c = half - rad
    for k, (cx, cy) in enumerate([(c, -c), (c, c), (-c, c), (-c, -c)]):
        a0 = -math.pi / 2 + k * math.pi / 2
        for i in range(n_corner):
            a = a0 + (math.pi / 2) * i / n_corner
            pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
        # sisi lurus menuju sudut berikutnya
        a1 = a0 + math.pi / 2
        x0, y0 = cx + rad * math.cos(a1), cy + rad * math.sin(a1)
        nx, ny = [(c, c), (-c, c), (-c, -c), (c, -c)][k]
        x1, y1 = nx + rad * math.cos(a1), ny + rad * math.sin(a1)
        for i in range(n_side):
            t = i / n_side
            pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
    return [(x * scale, y * scale, z) for x, y in pts]


def revolve_profile(name, prof, n=96, rf=None, smooth=True):
    """prof: daftar (r, z) dari bawah ke atas; r=0 di ujung jadi kutub."""
    rings = []
    for r, z in prof:
        rings.append(ring_circle(max(r, 0.01), z, n, (lambda a, r=r: rf(a, r)) if rf else None))
    return loft(name, rings, smooth=smooth)


def add_mod_bevel(ob, w=1.2, seg=3, angle=40):
    m = ob.modifiers.new("bevel", "BEVEL")
    m.width = w * MM
    m.segments = seg
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle)
    m.harden_normals = False
    return m


def smooth_by_angle(ob, deg=35):
    me = ob.data
    if hasattr(me, "use_auto_smooth"):
        me.use_auto_smooth = True
        me.auto_smooth_angle = math.radians(deg)
    for f in me.polygons:
        if len(f.vertices) == 4:  # tutup (kipas segitiga) tetap rata
            f.use_smooth = True


def body_obj(shape):
    """Badan, alas di z=0. Mengembalikan (objek, tinggi mm)."""
    if shape == "bola":
        prof = [(40 * math.sin(t), 34 - 34 * math.cos(t)) for t in [math.pi * i / 48 for i in range(49)]]
        ob = revolve_profile("bola", prof)
        return ob, 68
    if shape == "kubus":
        rings = []
        for z in [0, 0.6, 1.5, 3] + [3 + i * (52 / 20) for i in range(1, 20)] + [55, 56.5, 57.4, 58]:
            inset = 0
            if z < 3:
                inset = 3 - math.sqrt(max(0, 9 - (3 - z) ** 2))
            elif z > 55:
                inset = 3 - math.sqrt(max(0, 9 - (z - 55) ** 2))
            rings.append(rounded_square(32 - inset, 4, z))
        ob = loft("kubus", rings)
        smooth_by_angle(ob, 60)
        return ob, 58
    if shape == "cincin":
        prof = []
        for i in range(61):
            t = math.pi * i / 60
            z = 19 - 19 * math.cos(t)
            r = 50 * math.sin(t)
            r *= 1 - 0.06 * math.exp(-((z - 19) / 1.6) ** 2)  # alur tengah
            prof.append((r, z))
        return revolve_profile("cincin", prof, n=128), 38
    if shape == "heksa":
        prof = [(0.01, 0), (26, 0), (52, 31), (26, 62), (0.01, 62)]
        ob = revolve_profile("heksa", prof, n=6, smooth=False)
        ob.rotation_euler.z = math.radians(30)
        add_mod_bevel(ob, 1.4, 3, 20)
        return ob, 62
    # silinder
    prof = [(0.01, 0)]
    for i in range(9):
        a = math.pi / 2 * i / 8
        prof.append((27 + 7 * math.sin(a), 7 - 7 * math.cos(a)))
    for i in range(9):
        a = math.pi / 2 * i / 8
        prof.append((27 + 7 * math.cos(a), 43 + 7 * math.sin(a)))
    prof.append((0.01, 50))
    return revolve_profile("silinder", prof), 50


def base_obj(shape):
    if shape == "bulat":
        prof = [(0.01, 0), (76, 0), (78, 2), (78, 20), (76.5, 22), (0.01, 22)]
        ob = revolve_profile("bulat", prof, n=128, smooth=False)
        smooth_by_angle(ob, 50)
        add_mod_bevel(ob, 1.2, 3, 30)
        return ob, 22
    if shape == "kotak":
        ob = loft("alas-kotak", [rounded_square(72, 6, 0), rounded_square(72, 6, 12), rounded_square(70, 6, 13.5), rounded_square(70, 6, 24)], smooth=False)
        smooth_by_angle(ob, 50)
        add_mod_bevel(ob, 1.5, 3, 30)
        return ob, 24
    if shape == "segitiga":
        def tri(R, z, rad=10, n=24):
            pts = []
            corners = [(R * math.cos(math.radians(90 + 120 * k)), R * math.sin(math.radians(90 + 120 * k))) for k in range(3)]
            for k in range(3):
                cx, cy = corners[k]
                d = math.hypot(cx, cy)
                ccx, ccy = cx * (d - 2 * rad) / d, cy * (d - 2 * rad) / d
                a0 = math.radians(90 + 120 * k) - math.radians(60)
                for i in range(n):
                    a = a0 + math.radians(120) * i / n
                    pts.append((ccx + rad * math.cos(a), ccy + rad * math.sin(a), z))
            return pts
        rings = [tri(100, 0), tri(100, 8), tri(97, 9.5), tri(60, 20), tri(42, 26)]
        ob = loft("alas-segitiga", rings, smooth=False)
        smooth_by_angle(ob, 25)
        add_mod_bevel(ob, 1.2, 3, 20)
        return ob, 26

    # bunga: gabungan 8 lingkaran r20 di radius 58 + cakram r62
    def r_at(a):
        best = 62.0
        for k in range(8):
            pa = 2 * math.pi * k / 8
            cx, cy = 58 * math.cos(pa), 58 * math.sin(pa)
            dx, dy = math.cos(a), math.sin(a)
            b = dx * cx + dy * cy
            disc = b * b - (cx * cx + cy * cy - 20 * 20)
            if disc >= 0:
                best = max(best, b + math.sqrt(disc))
        return best
    n = 256
    rings = []
    for z, s in [(0, 0.975), (1.5, 0.995), (3, 1.0), (19, 1.0), (20.5, 0.99), (22, 0.965)]:
        rings.append([(r_at(2 * math.pi * i / n) * s * math.cos(2 * math.pi * i / n), r_at(2 * math.pi * i / n) * s * math.sin(2 * math.pi * i / n), z) for i in range(n)])
    ob = loft("alas-bunga", rings)
    smooth_by_angle(ob, 45)
    return ob, 22


def head_obj(shape):
    """Kap berongga (dinding 1,6 mm), dasar di z=0."""
    if shape == "plisir":
        N = 64
        rings = [ring_circle(0, z, 512, lambda a: 59 + 2.2 * abs(math.sin(a * N / 2))) for z in [0] + [i * 110 / 22 for i in range(1, 23)]]
        ob = loft("kap-plisir", rings, cap_bottom=False, cap_top=False)
        h = 110
    elif shape == "kerucut":
        N = 48
        rings = []
        for i in range(23):
            z = 104 * i / 22
            R = 72 + (46 - 72) * (z / 104)
            rings.append(ring_circle(0, z, 384, lambda a, R=R: R + 2.0 * (R / 72) * abs(math.sin(a * N / 2))))
        ob = loft("kap-kerucut", rings, cap_bottom=False, cap_top=False)
        h = 104
    else:
        rings = []
        steps = 104 * 4
        for i in range(steps + 1):
            z = 104 * i / steps
            rib = 0.9 * abs(math.sin(math.pi * z / 7))
            rings.append(rounded_square(56, 5, z, n_side=16, n_corner=8, scale=(56 - 0.9 + rib) / 56))
        ob = loft("kap-kotak", rings, cap_bottom=False, cap_top=False)
        smooth_by_angle(ob, 60)
        h = 104
    m = ob.modifiers.new("tebal", "SOLIDIFY")
    m.thickness = 1.6 * MM
    m.offset = -1
    return ob, h


# ---------------------------------------------------------------- material
def mat_pla(name, hexs, shade=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nodes, links = nt.nodes, nt.links
    bsdf = nodes["Principled BSDF"]
    col = srgb(hexs)
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Roughness"].default_value = 0.52
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.35
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    # Garis lapisan cetak 0,2 mm: sinus di sumbu Z objek -> bump halus
    tc = nodes.new("ShaderNodeTexCoord")
    sep = nodes.new("ShaderNodeSeparateXYZ")
    mul = nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 2 * math.pi / (0.2 * MM)
    sin = nodes.new("ShaderNodeMath"); sin.operation = "SINE"
    noise = nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 900; noise.inputs["Detail"].default_value = 2
    add = nodes.new("ShaderNodeMath"); add.operation = "MULTIPLY_ADD"; add.inputs[1].default_value = 0.12
    bump = nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.22; bump.inputs["Distance"].default_value = 0.00004
    links.new(tc.outputs["Object"], sep.inputs[0])
    links.new(sep.outputs["Z"], mul.inputs[0])
    links.new(mul.outputs[0], sin.inputs[0])
    links.new(tc.outputs["Object"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], add.inputs[0])
    links.new(sin.outputs[0], add.inputs[2])
    links.new(add.outputs[0], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    if shade:
        # PLA natural tembus cahaya: sebagian cahaya diteruskan (transmisi difus)
        bsdf.inputs["Roughness"].default_value = 0.6
        if "Subsurface Weight" in bsdf.inputs:
            bsdf.inputs["Subsurface Weight"].default_value = 0.0
        tr = nodes.new("ShaderNodeBsdfTranslucent")
        tr.inputs["Color"].default_value = col
        mix = nodes.new("ShaderNodeMixShader"); mix.inputs[0].default_value = 0.45
        out = nodes["Material Output"]
        links.new(bsdf.outputs[0], mix.inputs[1])
        links.new(tr.outputs[0], mix.inputs[2])
        links.new(bump.outputs["Normal"], tr.inputs["Normal"])
        links.new(mix.outputs[0], out.inputs["Surface"])
    return m


def mat_simple(name, hexs, rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(hexs)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        key = "Emission Color" if "Emission Color" in b.inputs else "Emission"
        b.inputs[key].default_value = srgb(emit)
        b.inputs["Emission Strength"].default_value = strength
    return m


def assign(ob, m):
    ob.data.materials.clear()
    ob.data.materials.append(m)


# ---------------------------------------------------------------- adegan
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    # Build Blender dari apt tidak punya OpenImageDenoise: pakai sampel adaptif
    # tinggi; bila build punya OIDN, denoiser dinyalakan.
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.006
    sc.cycles.use_denoising = False
    sc.cycles.sample_clamp_indirect = 3.0
    sc.cycles.sample_clamp_direct = 12.0
    sc.cycles.blur_glossy = 1.0
    sc.cycles.max_bounces = 8
    sc.cycles.transmission_bounces = 8
    sc.render.film_transparent = False
    # "Standard" menjaga warna filamen dekat dengan kode hex di lamp-data.js
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.exposure = -1.6
    sc.render.image_settings.file_format = "PNG"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = srgb("#f4ede2")
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.12
    return sc


def sweep(hexs, rough=0.85, size=3.0):
    """Latar studio melengkung (lantai menyambung ke dinding)."""
    rings = []
    R = 0.35
    pts = []
    for i in range(10):
        pts.append((-size + i * (size - R) / 10 * 1.0, 0))
    for i in range(17):
        a = math.pi / 2 * i / 16
        pts.append((-R + R * math.sin(a) + 0 * 1, R - R * math.cos(a)))
    pts = [(y, z) for y, z in pts]
    for i in range(1, 12):
        pts.append((0, R + i * 0.25))
    me = bpy.data.meshes.new("sweep"); bm = bmesh.new()
    rows = []
    for y, z in pts:
        rows.append([bm.verts.new((x, y + 0.9, z)) for x in (-size, size)])
    for a, b in zip(rows, rows[1:]):
        bm.faces.new((a[0], a[1], b[1], b[0]))
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new("sweep", me)
    bpy.context.scene.collection.objects.link(ob)
    for f in me.polygons:
        f.use_smooth = True
    assign(ob, mat_simple("latar", hexs, rough))
    return ob


def area(name, loc, target, size, energy, color="#ffffff"):
    ld = bpy.data.lights.new(name, "AREA"); ld.size = size; ld.energy = energy; ld.color = srgb(color)[:3]
    ob = bpy.data.objects.new(name, ld); ob.location = loc
    bpy.context.scene.collection.objects.link(ob)
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return ob


def camera(target, dist, elev_deg, lens=85, azim_deg=-8):
    cd = bpy.data.cameras.new("cam"); cd.lens = lens
    ob = bpy.data.objects.new("cam", cd)
    bpy.context.scene.collection.objects.link(ob)
    e, a = math.radians(elev_deg), math.radians(azim_deg)
    t = Vector(target)
    ob.location = t + Vector((dist * math.cos(e) * math.sin(a), -dist * math.cos(e) * math.cos(a), dist * math.sin(e)))
    ob.rotation_euler = (t - ob.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = ob
    return ob


def bbox(obs):
    dg = bpy.context.evaluated_depsgraph_get()
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for ob in obs:
        ev = ob.evaluated_get(dg)
        for c in ev.bound_box:
            w = ob.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    return lo, hi


def studio_lights(scale=1.0):
    s = scale
    area("key", (-0.45 * s, -0.55 * s, 0.55 * s), (0, 0, 0.03 * s), 0.6 * s, 22 * s * s, "#fff4e6")
    area("fill", (0.6 * s, -0.4 * s, 0.25 * s), (0, 0, 0.03 * s), 0.8 * s, 6 * s * s, "#eef2ff")
    area("rim", (0.25 * s, 0.6 * s, 0.5 * s), (0, 0, 0.05 * s), 0.4 * s, 14 * s * s, "#ffffff")
    area("top", (0, 0, 0.9 * s), (0, 0, 0), 0.9 * s, 6 * s * s, "#ffffff")


def build_part(kind, shape):
    if kind == "head":
        return head_obj(shape)
    if kind == "body":
        return body_obj(shape)
    return base_obj(shape)


def render(path, res, samples):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.cycles.samples = samples
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("WROTE", path, flush=True)


def render_parts(jobs, res=(800, 600), samples=128):
    for kind, shape, colors in jobs:
        reset()
        sweep("#ece4d8")
        ob, h = build_part(kind, shape)
        studio_lights(1.0)
        lo, hi = bbox([ob])
        size = max(hi.x - lo.x, hi.y - lo.y, hi.z - lo.z)
        tgt = ((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2 - size * 0.03)
        fov = 2 * math.atan(36 / 2 / 85)
        dist = (size * 0.5) / math.tan(fov / 2) * (1.9 if kind == "head" else 1.6)
        camera(tgt, dist, 22 if kind != "base" else 30)
        for cname in colors:
            hexs = (SHADES if kind == "head" else COLORS)[cname]
            assign(ob, mat_pla(f"{kind}-{cname}", hexs, shade=(kind == "head")))
            render(os.path.join(OUT, f"{kind}-{shape}-{cname}.png"), res, int(samples * (1.7 if kind == "head" else 1)))


def render_editions(names=None, res=(864, 1080), samples=320):
    for name, head, bodies, base in PRESETS:
        if names and name not in names:
            continue
        reset()
        sc = bpy.context.scene
        # Adegan lampu menyala: AgX menahan sorot bohlam tanpa terpotong putih
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Medium High Contrast"
        sc.view_settings.exposure = 0.0
        sc.world.node_tree.nodes["Background"].inputs[0].default_value = srgb("#1a130d")
        sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.15
        sweep("#3b2c20", rough=0.9)
        obs = []
        bo, bh = base_obj(base[0]); assign(bo, mat_pla("alas", COLORS[base[1]])); obs.append(bo)
        z = bh
        for shape, cname in bodies:
            ob, h = body_obj(shape)
            ob.location.z = z * MM
            assign(ob, mat_pla(f"badan-{shape}-{cname}", COLORS[cname]))
            obs.append(ob)
            z += h
        # leher fitting E27 hitam di antara badan dan kap
        neck = revolve_profile("leher", [(0.01, 0), (11, 0), (11, 16), (0.01, 16)], n=48)
        neck.location.z = z * MM
        assign(neck, mat_simple("leher", "#1d1a18", 0.45))
        obs.append(neck)
        z += 12
        ho, hh = head_obj(head[0]); ho.location.z = z * MM
        assign(ho, mat_pla("kap", SHADES[head[1]], shade=True)); obs.append(ho)
        # bohlam di dalam kap
        bulb = revolve_profile("bohlam", [(math.sin(t) * 26, 26 - 26 * math.cos(t)) for t in [math.pi * i / 24 for i in range(25)]], n=48)
        bulb.location.z = (z + hh * 0.38) * MM
        assign(bulb, mat_simple("bohlam", "#fff3dc", 0.3, emit="#ffd9a0", strength=60))
        pt = bpy.data.lights.new("bulb", "POINT"); pt.energy = 9; pt.color = srgb("#ffcf8a")[:3]; pt.shadow_soft_size = 0.02
        po = bpy.data.objects.new("bulb", pt); po.location = (0, 0, (z + hh * 0.5) * MM)
        sc.collection.objects.link(po)
        # cahaya ruangan redup + rim agar bentuk badan terbaca
        area("key", (-0.5, -0.6, 0.5), (0, 0, 0.12), 0.7, 6, "#ffe9d0")
        area("rim", (0.4, 0.5, 0.45), (0, 0, 0.12), 0.5, 10, "#ffd7a8")
        lo, hi = bbox(obs)
        H = hi.z - lo.z
        fov = 2 * math.atan(24 / 2 / 70)
        dist = (H * 0.5) / math.tan(fov / 2) * 1.32
        cam = camera((0, 0, H * 0.47), dist, 12, lens=70, azim_deg=-10)
        cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24
        render(os.path.join(OUT, f"edisi-{name}.png"), res, samples)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["test"]
    mode = argv[0]
    if mode == "parts":
        only = argv[1:]
        jobs = [("head", s, list(SHADES)) for s in HEADS] + [("body", s, list(COLORS)) for s in BODIES] + [("base", s, list(COLORS)) for s in BASES]
        if only:
            jobs = [j for j in jobs if f"{j[0]}-{j[1]}" in only]
        render_parts(jobs)
    elif mode == "editions":
        render_editions(argv[1:] or None)
    else:
        render_parts([("body", "bola", ["salmon"]), ("head", "kotak", ["putih"]), ("base", "bunga", ["zaitun"]), ("base", "segitiga", ["bata"])], res=(600, 450), samples=64)
        pass
