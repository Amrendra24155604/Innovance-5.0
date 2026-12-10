"""
2023 Cadillac V-Series.R (LMDh) — Progressive Blender 4.1 Modelling & Export Pipeline
Coordinates: +Y = Forward, +Z = Up, +X = Right (meters, 1:1 real-world Dallara LMDh scale)
Dimensions: Length 5.00m, Width 2.00m, Height 1.168m, Wheelbase 3.15m
"""

import os
import math
import bpy
import bmesh
import numpy as np
from mathutils import Vector

ROOT_DIR = r"c:\Innovance 5.0"
REF_DIR = os.path.join(ROOT_DIR, "reference", "cadillac")
RENDER_DIR = os.path.join(REF_DIR, "renders")
BLEND_PATH = os.path.join(ROOT_DIR, "blender", "cadillac_v_series_r.blend")
GLB_PATH = os.path.join(ROOT_DIR, "public", "models", "cadillac", "scene.glb")

os.makedirs(RENDER_DIR, exist_ok=True)
os.makedirs(os.path.dirname(BLEND_PATH), exist_ok=True)
os.makedirs(os.path.dirname(GLB_PATH), exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def get_or_create_collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def set_smooth_with_crease(obj, subsurf_levels=2, bevel_width=0.0):
    mesh = obj.data
    for poly in mesh.polygons:
        poly.use_smooth = True
    if bevel_width > 0:
        bev = obj.modifiers.new(name="Bevel", type="BEVEL")
        bev.width = bevel_width
        bev.segments = 2
        bev.limit_method = "ANGLE"
        bev.angle_limit = math.radians(32)
    if subsurf_levels > 0:
        sub = obj.modifiers.new(name="Subsurf", type="SUBSURF")
        sub.levels = subsurf_levels
        sub.render_levels = subsurf_levels


def add_mirror(obj, axis_x=True):
    mir = obj.modifiers.new(name="Mirror", type="MIRROR")
    mir.use_axis = (axis_x, False, False)
    mir.use_clip = True
    mir.merge_threshold = 0.002
    return mir


def create_lofted_mesh(
    name,
    stations,
    closed_ring=False,
    col=None,
    cap_ends=False,
    crease_end_caps=0.85,
    crease_edges_indices=None,
):
    """
    Creates a clean quad-topology lofted mesh from stations, with optional
    subsurf edge creasing on end caps and specific longitudinal feature edges.
    """
    bm = bmesh.new()
    crease_layer = bm.edges.layers.float.new("crease_edge")
    rings = []
    for st in stations:
        ring = [bm.verts.new(Vector(pt)) for pt in st]
        rings.append(ring)

    num_rings = len(rings)
    pts_per_ring = len(rings[0])

    for i in range(num_rings - 1):
        r1 = rings[i]
        r2 = rings[i + 1]
        end_j = pts_per_ring if closed_ring else pts_per_ring - 1
        for j in range(end_j):
            jn = (j + 1) % pts_per_ring
            try:
                bm.faces.new((r1[j], r1[jn], r2[jn], r2[j]))
            except ValueError:
                pass

    if cap_ends and closed_ring:
        try:
            bm.faces.new(rings[0][::-1])
            bm.faces.new(rings[-1])
        except ValueError:
            pass

    bm.edges.ensure_lookup_table()
    # Crease end-cap boundary rings so nose tips and rear fascias stay crisp
    if crease_end_caps > 0:
        for r_idx in (0, -1):
            ring = rings[r_idx]
            for j in range(pts_per_ring):
                jn = (j + 1) % pts_per_ring
                e = bm.edges.get((ring[j], ring[jn]))
                if e:
                    e[crease_layer] = crease_end_caps

    # Crease longitudinal feature lines (e.g. fender crest, floor seam)
    if crease_edges_indices:
        for idx in crease_edges_indices:
            for i in range(num_rings - 1):
                e = bm.edges.get((rings[i][idx], rings[i + 1][idx]))
                if e:
                    e[crease_layer] = 0.78

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    if col:
        col.objects.link(obj)
    else:
        bpy.context.scene.collection.objects.link(obj)
    return obj


def create_airfoil_wing(name, chord, thickness, span, camber=0.06, aoa_deg=0.0, sweep=0.0, col=None):
    bm = bmesh.new()
    profile_res = 16
    span_segs = 10

    profile = []
    for i in range(profile_res):
        t = (i / profile_res) * math.pi * 2
        xc = 0.5 * (1.0 - math.cos(t * 0.5)) if i < profile_res // 2 else 0.5 * (1.0 + math.cos((t - math.pi) * 0.5))
        sign = 1.0 if i < profile_res // 2 else -1.0
        yt = 5.0 * thickness * (
            0.2969 * math.sqrt(max(xc, 0.0001))
            - 0.1260 * xc
            - 0.3516 * xc**2
            + 0.2843 * xc**3
            - 0.1015 * xc**4
        )
        yc = camber * 4.0 * xc * (1.0 - xc)
        y_local = (0.5 - xc) * chord
        z_local = yc + sign * yt
        profile.append((y_local, z_local))

    aoa = math.radians(aoa_deg)
    ca, sa = math.cos(aoa), math.sin(aoa)

    rings = []
    for s in range(span_segs + 1):
        u = s / span_segs
        x = (u - 0.5) * span
        y_off = -abs(u - 0.5) * 2.0 * sweep
        ring = []
        for py, pz in profile:
            ry = py * ca - pz * sa + y_off
            rz = py * sa + pz * ca
            ring.append(bm.verts.new((x, ry, rz)))
        rings.append(ring)

    for s in range(span_segs):
        r1, r2 = rings[s], rings[s + 1]
        for j in range(profile_res):
            jn = (j + 1) % profile_res
            bm.faces.new((r1[j], r1[jn], r2[jn], r2[j]))

    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    if col:
        col.objects.link(obj)
    return obj


# ---------------------------------------------------------------------------
# STAGE 2: REFERENCE SETUP
# ---------------------------------------------------------------------------
def stage2_setup_references():
    col_ref = get_or_create_collection("01_References")

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.584))
    cage = bpy.context.active_object
    cage.name = "LMDh_Proportion_Cage"
    cage.scale = (2.00, 5.00, 1.168)
    bpy.ops.object.transform_apply(scale=True)
    cage.display_type = "WIRE"
    cage.hide_render = True
    link_to_collection(cage, col_ref)

    refs = [
        ("Ref_3Q_Studio_No2", os.path.join(REF_DIR, "ref_4.jpg"), (0, 0, 1.8), (math.radians(75), 0, math.radians(-35))),
        ("Ref_Side_No2", os.path.join(REF_DIR, "ref_5.jpg"), (-2.5, 0, 0.58), (math.radians(90), 0, math.radians(-90))),
        ("Ref_3Q_Yellow_No3", os.path.join(REF_DIR, "ref_1.jpg"), (2.5, 0, 0.58), (math.radians(90), 0, math.radians(90))),
    ]
    for name, path, loc, rot in refs:
        if os.path.exists(path):
            img = bpy.data.images.load(path, check_existing=True)
            empty = bpy.data.objects.new(name, None)
            empty.empty_display_type = "IMAGE"
            empty.data = img
            empty.empty_display_size = 5.2
            empty.location = loc
            empty.rotation_euler = rot
            empty.hide_render = True
            empty.use_empty_image_alpha = True
            empty.color[3] = 0.35
            link_to_collection(empty, col_ref)


# ---------------------------------------------------------------------------
# STAGE 7: TEXTURES & PBR MATERIALS
# ---------------------------------------------------------------------------
def create_shark_fin_texture():
    w, h = 1024, 512
    img = bpy.data.images.new("Cadillac_SharkFin_Tex", width=w, height=h)
    arr = np.zeros((h, w, 4), dtype=np.float32)
    arr[:, :] = [0.02, 0.022, 0.028, 1.0]

    yy, xx = np.mgrid[0:h, 0:w]
    u = xx / w
    v = yy / h

    diag = u * 1.15 - v * 0.55
    m_gold = (v > 0.14) & (v < 0.38) & (diag > 0.22) & (diag < 0.44)
    arr[m_gold] = [0.92, 0.72, 0.06, 1.0]
    m_red = (v > 0.28) & (v < 0.54) & (diag > 0.44) & (diag < 0.68)
    arr[m_red] = [0.85, 0.05, 0.07, 1.0]
    m_blue = (v > 0.08) & (v < 0.30) & (diag > 0.50) & (diag < 0.74)
    arr[m_blue] = [0.025, 0.28, 0.85, 1.0]

    m_top = (v > 0.86) & (v < 0.885) & (u > 0.25) & (u < 0.88)
    arr[m_top] = [0.92, 0.94, 0.97, 1.0]

    img.pixels.foreach_set(arr.ravel())
    img.pack()
    return img


def create_sidepod_livery_texture():
    w, h = 1024, 512
    img = bpy.data.images.new("Cadillac_Sidepod_Tex", width=w, height=h)
    arr = np.zeros((h, w, 4), dtype=np.float32)

    yy, xx = np.mgrid[0:h, 0:w]
    u = xx / w  # 0 = rear, 1 = front
    v = yy / h

    blend = np.clip((u - 0.42) / 0.35, 0.0, 1.0)
    # Match sRGB equivalent of Mat_Cadillac_Blue linear (0.012, 0.18, 0.74) -> sRGB ~(0.11, 0.46, 0.87)
    arr[:, :, 0] = 0.02 + blend * 0.09
    arr[:, :, 1] = 0.02 + blend * 0.44
    arr[:, :, 2] = 0.025 + blend * 0.85
    arr[:, :, 3] = 1.0

    m_white = (v > 0.56) & (v < 0.585) & (u > 0.12) & (u < 0.84)
    arr[m_white] = [0.95, 0.96, 0.98, 1.0]

    m_red = (v > 0.51) & (v < 0.54) & (u > 0.06) & (u < 0.78)
    arr[m_red] = [0.88, 0.05, 0.07, 1.0]

    img.pixels.foreach_set(arr.ravel())
    img.pack()
    return img


def create_materials():
    mats = {}

    m_blue = bpy.data.materials.new("Mat_Cadillac_Blue")
    m_blue.use_nodes = True
    bsdf = m_blue.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.012, 0.18, 0.74, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.45
    bsdf.inputs["Roughness"].default_value = 0.16
    bsdf.inputs["Coat Weight"].default_value = 1.0
    bsdf.inputs["Coat Roughness"].default_value = 0.04
    mats["blue"] = m_blue

    m_black = bpy.data.materials.new("Mat_Gloss_Black")
    m_black.use_nodes = True
    bsdf = m_black.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.016, 0.018, 0.022, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.25
    bsdf.inputs["Roughness"].default_value = 0.16
    bsdf.inputs["Coat Weight"].default_value = 1.0
    bsdf.inputs["Coat Roughness"].default_value = 0.05
    mats["black"] = m_black

    m_carbon = bpy.data.materials.new("Mat_Carbon_Fibre")
    m_carbon.use_nodes = True
    nt = m_carbon.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Metallic"].default_value = 0.15
    bsdf.inputs["Roughness"].default_value = 0.36
    bsdf.inputs["Coat Weight"].default_value = 0.45
    bsdf.inputs["Coat Roughness"].default_value = 0.15
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    checker = nt.nodes.new("ShaderNodeTexChecker")
    checker.inputs["Scale"].default_value = 180.0
    checker.inputs["Color1"].default_value = (0.018, 0.02, 0.024, 1.0)
    checker.inputs["Color2"].default_value = (0.042, 0.046, 0.055, 1.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.10
    nt.links.new(tex_coord.outputs["Object"], checker.inputs["Vector"])
    nt.links.new(checker.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(checker.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    mats["carbon"] = m_carbon

    m_fin = bpy.data.materials.new("Mat_SharkFin_Livery")
    m_fin.use_nodes = True
    nt = m_fin.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Metallic"].default_value = 0.25
    bsdf.inputs["Roughness"].default_value = 0.18
    bsdf.inputs["Coat Weight"].default_value = 0.9
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = create_shark_fin_texture()
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    mats["shark_fin"] = m_fin

    m_side = bpy.data.materials.new("Mat_Sidepod_Livery")
    m_side.use_nodes = True
    nt = m_side.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Metallic"].default_value = 0.42
    bsdf.inputs["Roughness"].default_value = 0.17
    bsdf.inputs["Coat Weight"].default_value = 1.0
    tex_s = nt.nodes.new("ShaderNodeTexImage")
    tex_s.image = create_sidepod_livery_texture()
    nt.links.new(tex_s.outputs["Color"], bsdf.inputs["Base Color"])
    mats["sidepod"] = m_side

    m_glass = bpy.data.materials.new("Mat_Canopy_Glass")
    m_glass.use_nodes = True
    bsdf = m_glass.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.04, 0.06, 0.09, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.05
    bsdf.inputs["Roughness"].default_value = 0.04
    bsdf.inputs["IOR"].default_value = 1.5
    bsdf.inputs["Transmission Weight"].default_value = 0.65
    bsdf.inputs["Alpha"].default_value = 0.85
    m_glass.blend_method = "BLEND"
    mats["glass"] = m_glass

    m_tire = bpy.data.materials.new("Mat_Tire_Rubber")
    m_tire.use_nodes = True
    bsdf = m_tire.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.022, 0.023, 0.026, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.78
    bsdf.inputs["Metallic"].default_value = 0.02
    mats["tire"] = m_tire

    m_rim = bpy.data.materials.new("Mat_Wheel_Rim")
    m_rim.use_nodes = True
    bsdf = m_rim.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.20, 0.22, 0.25, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.92
    bsdf.inputs["Roughness"].default_value = 0.22
    mats["rim"] = m_rim

    m_metal = bpy.data.materials.new("Mat_Brushed_Metal")
    m_metal.use_nodes = True
    bsdf = m_metal.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.48, 0.50, 0.54, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.95
    bsdf.inputs["Roughness"].default_value = 0.26
    mats["metal"] = m_metal

    m_gold = bpy.data.materials.new("Mat_Cadillac_Gold")
    m_gold.use_nodes = True
    bsdf = m_gold.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.90, 0.68, 0.05, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.65
    bsdf.inputs["Roughness"].default_value = 0.22
    mats["gold"] = m_gold

    m_headlight = bpy.data.materials.new("Mat_LED_Headlight")
    m_headlight.use_nodes = True
    bsdf = m_headlight.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bsdf.inputs["Emission Color"].default_value = (0.92, 0.96, 1.0, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 14.0
    mats["headlight"] = m_headlight

    m_taillight = bpy.data.materials.new("Mat_LED_Taillight")
    m_taillight.use_nodes = True
    bsdf = m_taillight.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (1.0, 0.04, 0.04, 1.0)
    bsdf.inputs["Emission Color"].default_value = (1.0, 0.02, 0.02, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 10.0
    mats["taillight"] = m_taillight

    return mats


# ---------------------------------------------------------------------------
# STAGE 3 & 4: CHASSIS & MAIN BODYWORK (WITH CRISP CREASES & WHEEL ARCHES)
# ---------------------------------------------------------------------------
def build_chassis_and_body(mats):
    col_body = get_or_create_collection("02_Chassis_Body")

    # 1. Central Nose Bridge & Upper Monocoque Deck (y: +2.44 to 0.0)
    nose_stations = [
        [(0.0, 2.46, 0.22), (0.28, 2.38, 0.22), (0.34, 2.34, 0.14), (0.0, 2.40, 0.14)],
        [(0.0, 2.15, 0.34), (0.38, 2.10, 0.33), (0.42, 2.08, 0.17), (0.0, 2.12, 0.17)],
        [(0.0, 1.65, 0.46), (0.44, 1.62, 0.44), (0.46, 1.60, 0.18), (0.0, 1.60, 0.18)],
        [(0.0, 1.10, 0.56), (0.45, 1.08, 0.53), (0.47, 1.08, 0.18), (0.0, 1.08, 0.18)],
        [(0.0, 0.55, 0.62), (0.44, 0.55, 0.58), (0.46, 0.55, 0.16), (0.0, 0.55, 0.16)],
        [(0.0, 0.00, 0.63), (0.42, 0.00, 0.58), (0.44, 0.00, 0.14), (0.0, 0.00, 0.14)],
    ]
    nose = create_lofted_mesh(
        "Body_Nose_Monocoque",
        nose_stations,
        closed_ring=True,
        col=col_body,
        cap_ends=True,
        crease_end_caps=0.92,
        crease_edges_indices=[1, 2],
    )
    nose.data.materials.append(mats["blue"])
    add_mirror(nose)
    set_smooth_with_crease(nose, subsurf_levels=2)

    # 2. High-Arched Front Fenders (wraps cleanly OVER the front tire at z=0.75!)
    fender_stations = [
        # Front bumper tip
        [(0.48, 2.38, 0.16), (0.82, 2.34, 0.18), (0.96, 2.24, 0.14), (0.97, 2.24, 0.06), (0.48, 2.32, 0.06)],
        # Rising toward front wheel arch
        [(0.46, 2.05, 0.50), (0.78, 2.02, 0.60), (1.00, 1.98, 0.48), (1.01, 1.96, 0.28), (0.46, 2.00, 0.20)],
        # Wheel arch peak (y = +1.575, clears 0.704m tire cleanly!)
        [(0.46, 1.58, 0.70), (0.78, 1.58, 0.80), (1.01, 1.58, 0.74), (1.01, 1.58, 0.58), (0.58, 1.58, 0.62)],
        # Behind wheel arch, louver drop-down
        [(0.45, 1.12, 0.60), (0.76, 1.12, 0.66), (0.99, 1.12, 0.52), (0.99, 1.12, 0.22), (0.46, 1.12, 0.20)],
        # Meets sidepod front shoulder seamlessly at y=0.62
        [(0.44, 0.62, 0.54), (0.78, 0.62, 0.56), (0.96, 0.62, 0.42), (0.96, 0.62, 0.10), (0.44, 0.62, 0.10)],
    ]
    fender = create_lofted_mesh(
        "Body_Front_Fender",
        fender_stations,
        closed_ring=True,
        col=col_body,
        cap_ends=True,
        crease_end_caps=0.90,
        crease_edges_indices=[1, 2, 3],
    )
    fender.data.materials.append(mats["blue"])
    add_mirror(fender)
    set_smooth_with_crease(fender, subsurf_levels=2)

    # 3. Teardrop Cockpit Canopy Frame
    canopy_stations = [
        [(0.0, 0.92, 0.62), (0.34, 0.88, 0.61), (0.44, 0.82, 0.55), (0.0, 0.85, 0.55)],
        [(0.0, 0.45, 0.94), (0.36, 0.42, 0.90), (0.48, 0.38, 0.64), (0.0, 0.40, 0.62)],
        [(0.0, -0.05, 1.05), (0.34, -0.05, 1.00), (0.47, -0.05, 0.66), (0.0, -0.05, 0.62)],
        [(0.0, -0.58, 1.02), (0.28, -0.58, 0.96), (0.42, -0.58, 0.64), (0.0, -0.58, 0.60)],
        [(0.0, -1.10, 0.86), (0.20, -1.10, 0.80), (0.34, -1.10, 0.58), (0.0, -1.10, 0.54)],
    ]
    canopy = create_lofted_mesh(
        "Body_Cockpit_Canopy",
        canopy_stations,
        closed_ring=True,
        col=col_body,
        cap_ends=True,
        crease_end_caps=0.85,
        crease_edges_indices=[1, 2],
    )
    canopy.data.materials.append(mats["black"])
    add_mirror(canopy)
    set_smooth_with_crease(canopy, subsurf_levels=2)

    # 4. Wrap-around Windshield & Side Window Glass
    glass_stations = [
        [(0.0, 0.94, 0.63), (0.32, 0.90, 0.62), (0.41, 0.84, 0.56)],
        [(0.0, 0.48, 0.92), (0.34, 0.45, 0.88), (0.45, 0.40, 0.65)],
        [(0.0, -0.04, 1.02), (0.32, -0.04, 0.97), (0.44, -0.04, 0.67)],
        [(0.0, -0.54, 0.99), (0.26, -0.54, 0.93), (0.39, -0.54, 0.66)],
    ]
    glass = create_lofted_mesh("Canopy_Windshield_Glass", glass_stations, closed_ring=False, col=col_body)
    glass.data.materials.append(mats["glass"])
    add_mirror(glass)
    set_smooth_with_crease(glass, subsurf_levels=2)

    # 5. Sculpted Sidepods & Rear Haunches (connects cleanly at y=0.62, arches over rear tire at z=0.76)
    sidepod_stations = [
        [(0.44, 0.62, 0.54), (0.86, 0.62, 0.52), (0.96, 0.62, 0.36), (0.94, 0.62, 0.08), (0.44, 0.62, 0.08)],
        [(0.44, 0.05, 0.56), (0.86, 0.05, 0.52), (0.96, 0.05, 0.32), (0.88, 0.05, 0.07), (0.42, 0.05, 0.07)],
        [(0.38, -0.55, 0.58), (0.80, -0.55, 0.54), (0.94, -0.55, 0.30), (0.86, -0.55, 0.07), (0.36, -0.55, 0.07)],
        [(0.34, -1.15, 0.68), (0.76, -1.15, 0.72), (1.00, -1.15, 0.56), (0.99, -1.15, 0.16), (0.34, -1.15, 0.16)],
        [(0.32, -1.58, 0.72), (0.76, -1.58, 0.80), (1.01, -1.58, 0.73), (1.01, -1.58, 0.56), (0.56, -1.58, 0.60)],
        [(0.28, -2.05, 0.66), (0.72, -2.05, 0.70), (0.98, -2.05, 0.56), (0.98, -2.05, 0.18), (0.32, -2.05, 0.18)],
        [(0.26, -2.42, 0.52), (0.66, -2.42, 0.54), (0.92, -2.42, 0.38), (0.92, -2.42, 0.16), (0.28, -2.42, 0.16)],
    ]
    sidepod = create_lofted_mesh(
        "Body_Sidepod_RearFender",
        sidepod_stations,
        closed_ring=True,
        col=col_body,
        cap_ends=True,
        crease_end_caps=0.92,
        crease_edges_indices=[1, 2, 3],
    )
    sidepod.data.materials.append(mats["sidepod"])

    uv_layer = sidepod.data.uv_layers.new(name="UVMap")
    for poly in sidepod.data.polygons:
        for loop_idx in poly.loop_indices:
            v = sidepod.data.vertices[sidepod.data.loops[loop_idx].vertex_index].co
            u_coord = (v.y + 2.45) / 3.10
            v_coord = (v.z - 0.05) / 0.72
            uv_layer.data[loop_idx].uv = (u_coord, v_coord)

    add_mirror(sidepod)
    set_smooth_with_crease(sidepod, subsurf_levels=2)

    # 6. Crisp Roof Airbox Scoop & Engine Cover Spine
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.32, 1.09))
    scoop = bpy.context.active_object
    scoop.name = "Body_RoofAirbox_Scoop"
    scoop.scale = (0.28, 0.52, 0.14)
    bpy.ops.object.transform_apply(scale=True)
    scoop.data.materials.append(mats["black"])
    link_to_collection(scoop, col_body)
    set_smooth_with_crease(scoop, subsurf_levels=0, bevel_width=0.015)

    # Dark Airbox Intake Opening
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.055, 1.09))
    intake = bpy.context.active_object
    intake.name = "Body_RoofAirbox_Opening"
    intake.scale = (0.22, 0.02, 0.095)
    bpy.ops.object.transform_apply(scale=True)
    intake.data.materials.append(mats["carbon"])
    link_to_collection(intake, col_body)

    engine_stations = [
        [(0.0, -0.55, 1.04), (0.14, -0.55, 1.00), (0.20, -0.55, 0.66), (0.0, -0.55, 0.64)],
        [(0.0, -1.25, 0.90), (0.14, -1.25, 0.84), (0.22, -1.25, 0.60), (0.0, -1.25, 0.58)],
        [(0.0, -2.05, 0.66), (0.12, -2.05, 0.58), (0.24, -2.05, 0.32), (0.0, -2.05, 0.30)],
        [(0.0, -2.42, 0.52), (0.08, -2.42, 0.44), (0.18, -2.42, 0.24), (0.0, -2.42, 0.22)],
    ]
    eng = create_lofted_mesh(
        "Body_EngineCover_Spine",
        engine_stations,
        closed_ring=True,
        col=col_body,
        cap_ends=True,
        crease_end_caps=0.90,
        crease_edges_indices=[1],
    )
    eng.data.materials.append(mats["black"])
    add_mirror(eng)
    set_smooth_with_crease(eng, subsurf_levels=2)

    # 7. Tall Central Shark Fin Stabilizer
    bm = bmesh.new()
    v1 = bm.verts.new((0.012, -0.52, 1.12))
    v2 = bm.verts.new((0.012, -2.35, 1.08))
    v3 = bm.verts.new((0.012, -2.38, 0.54))
    v4 = bm.verts.new((0.012, -1.20, 0.85))
    v5 = bm.verts.new((-0.012, -0.52, 1.12))
    v6 = bm.verts.new((-0.012, -2.35, 1.08))
    v7 = bm.verts.new((-0.012, -2.38, 0.54))
    v8 = bm.verts.new((-0.012, -1.20, 0.85))
    bm.faces.new((v1, v2, v3, v4))
    bm.faces.new((v8, v7, v6, v5))
    bm.faces.new((v1, v5, v6, v2))
    bm.faces.new((v2, v6, v7, v3))
    bm.faces.new((v3, v7, v8, v4))
    bm.faces.new((v4, v8, v5, v1))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    fin_mesh = bpy.data.meshes.new("Body_Shark_Fin")
    bm.to_mesh(fin_mesh)
    bm.free()
    fin = bpy.data.objects.new("Body_Shark_Fin", fin_mesh)
    fin.data.materials.append(mats["shark_fin"])
    uv_f = fin.data.uv_layers.new(name="UVMap")
    for poly in fin.data.polygons:
        for loop_idx in poly.loop_indices:
            co = fin.data.vertices[fin.data.loops[loop_idx].vertex_index].co
            u_c = (-co.y - 0.52) / 1.88
            v_c = (co.z - 0.52) / 0.62
            uv_f.data[loop_idx].uv = (u_c, v_c)
    col_body.objects.link(fin)
    set_smooth_with_crease(fin, subsurf_levels=0, bevel_width=0.004)


# ---------------------------------------------------------------------------
# STAGE 5: AERODYNAMICS
# ---------------------------------------------------------------------------
def build_aerodynamics(mats):
    col_aero = get_or_create_collection("03_Aerodynamics")

    splitter_stations = [
        [(0.0, 2.54, 0.042), (0.86, 2.48, 0.045), (0.98, 2.34, 0.065), (0.98, 2.34, 0.035), (0.0, 2.54, 0.025)],
        [(0.0, 2.00, 0.045), (0.96, 2.00, 0.048), (1.00, 1.98, 0.075), (1.00, 1.98, 0.035), (0.0, 2.00, 0.025)],
        [(0.0, 1.15, 0.045), (0.92, 1.15, 0.045), (0.96, 1.15, 0.075), (0.96, 1.15, 0.030), (0.0, 1.15, 0.025)],
        [(0.0, -1.15, 0.045), (0.94, -1.15, 0.045), (0.98, -1.15, 0.075), (0.98, -1.15, 0.030), (0.0, -1.15, 0.025)],
        [(0.0, -2.42, 0.060), (0.88, -2.42, 0.065), (0.92, -2.42, 0.085), (0.92, -2.42, 0.045), (0.0, -2.42, 0.040)],
    ]
    splitter = create_lofted_mesh(
        "Aero_FrontSplitter_Floor",
        splitter_stations,
        closed_ring=True,
        col=col_aero,
        cap_ends=True,
        crease_end_caps=0.95,
    )
    splitter.data.materials.append(mats["carbon"])
    add_mirror(splitter)
    set_smooth_with_crease(splitter, subsurf_levels=1, bevel_width=0.004)

    dive = create_airfoil_wing("Aero_Front_Diveplane", chord=0.22, thickness=0.018, span=0.18, camber=0.04, aoa_deg=14.0, col=col_aero)
    dive.location = (0.96, 2.16, 0.21)
    dive.rotation_euler = (0, math.radians(-12), math.radians(-18))
    dive.data.materials.append(mats["carbon"])
    add_mirror(dive)
    set_smooth_with_crease(dive, subsurf_levels=1)

    bridge = create_airfoil_wing("Aero_Sidepod_Winglet", chord=0.16, thickness=0.02, span=0.42, camber=0.03, aoa_deg=-6.0, col=col_aero)
    bridge.location = (0.68, 0.42, 0.56)
    bridge.rotation_euler = (0, 0, math.radians(15))
    bridge.data.materials.append(mats["carbon"])
    add_mirror(bridge)
    set_smooth_with_crease(bridge, subsurf_levels=1)

    rw = create_airfoil_wing("Aero_RearWing_Mainplane", chord=0.34, thickness=0.055, span=1.94, camber=0.08, aoa_deg=11.0, sweep=0.04, col=col_aero)
    rw.location = (0.0, -2.42, 1.02)
    rw.data.materials.append(mats["carbon"])
    set_smooth_with_crease(rw, subsurf_levels=2)

    bm = bmesh.new()
    pts_outer = [(0.97, -2.18, 0.48), (0.97, -2.56, 0.54), (0.97, -2.62, 1.18), (0.97, -2.26, 1.16)]
    pts_inner = [(0.95, -2.18, 0.48), (0.95, -2.56, 0.54), (0.95, -2.62, 1.18), (0.95, -2.26, 1.16)]
    vo = [bm.verts.new(p) for p in pts_outer]
    vi = [bm.verts.new(p) for p in pts_inner]
    bm.faces.new(vo)
    bm.faces.new(vi[::-1])
    for i in range(4):
        inext = (i + 1) % 4
        bm.faces.new((vo[i], vi[i], vi[inext], vo[inext]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ep_mesh = bpy.data.meshes.new("Aero_RearWing_Endplate")
    bm.to_mesh(ep_mesh)
    bm.free()
    ep = bpy.data.objects.new("Aero_RearWing_Endplate", ep_mesh)
    ep.data.materials.append(mats["carbon"])
    col_aero.objects.link(ep)
    add_mirror(ep)
    set_smooth_with_crease(ep, subsurf_levels=0, bevel_width=0.005)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.96, -2.44, 1.19))
    tab = bpy.context.active_object
    tab.name = "Aero_RearWing_Endplate_Tab"
    tab.scale = (0.024, 0.24, 0.08)
    bpy.ops.object.transform_apply(scale=True)
    tab.data.materials.append(mats["blue"])
    link_to_collection(tab, col_aero)
    add_mirror(tab)

    for i, x_pos in enumerate([0.0, 0.22, 0.44, 0.66, 0.84]):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x_pos, -2.30, 0.14))
        strake = bpy.context.active_object
        strake.name = f"Aero_Diffuser_Strake_{i}"
        strake.scale = (0.018, 0.56, 0.18)
        strake.rotation_euler = (math.radians(-14), 0, 0)
        bpy.ops.object.transform_apply(scale=True)
        strake.data.materials.append(mats["carbon"])
        link_to_collection(strake, col_aero)
        if x_pos > 0:
            add_mirror(strake)


# ---------------------------------------------------------------------------
# STAGE 6: WHEELS (HOLLOW SPOKED RIMS + VISIBLE BRAKES) & DETAILS
# ---------------------------------------------------------------------------
def build_single_wheel(name, location, is_left, mats, col):
    parent = bpy.data.objects.new(name, None)
    parent.location = location
    col.objects.link(parent)

    r_out = 0.352
    r_rim = 0.226
    w = 0.355
    hw = w * 0.5
    s = -1.0 if is_left else 1.0

    # 1. Sculpted Slick Tire
    bm = bmesh.new()
    prof = [
        (r_rim, -hw + 0.015),
        (r_rim + 0.055, -hw - 0.005),
        (r_out - 0.015, -hw + 0.01),
        (r_out, -hw + 0.04),
        (r_out, hw - 0.04),
        (r_out - 0.015, hw - 0.01),
        (r_rim + 0.055, hw + 0.005),
        (r_rim, hw - 0.015),
    ]
    segs = 44
    rings = []
    for i in range(segs):
        ang = (i / segs) * math.pi * 2
        ca, sa = math.cos(ang), math.sin(ang)
        ring = [bm.verts.new((px, ca * pr, sa * pr)) for pr, px in prof]
        rings.append(ring)
    for i in range(segs):
        r1, r2 = rings[i], rings[(i + 1) % segs]
        for j in range(len(prof) - 1):
            bm.faces.new((r1[j], r1[j + 1], r2[j + 1], r2[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    tire_mesh = bpy.data.meshes.new(f"{name}_Tire")
    bm.to_mesh(tire_mesh)
    bm.free()
    tire_obj = bpy.data.objects.new(f"{name}_Tire", tire_mesh)
    tire_obj.data.materials.append(mats["tire"])
    tire_obj.parent = parent
    col.objects.link(tire_obj)
    set_smooth_with_crease(tire_obj, subsurf_levels=1)

    # 2. Hollow Forged Rim Barrel (open inside so spokes & brakes are clearly visible!)
    bm_r = bmesh.new()
    rim_prof = [
        (r_rim - 0.014, -hw + 0.018),
        (r_rim, -hw + 0.014),
        (r_rim, hw - 0.014),
        (r_rim - 0.014, hw - 0.018),
        (r_rim - 0.018, 0.0),
    ]
    r_segs = 40
    r_rings = []
    for i in range(r_segs):
        ang = (i / r_segs) * math.pi * 2
        ca, sa = math.cos(ang), math.sin(ang)
        ring = [bm_r.verts.new((px, ca * pr, sa * pr)) for pr, px in rim_prof]
        r_rings.append(ring)
    for i in range(r_segs):
        r1, r2 = r_rings[i], r_rings[(i + 1) % r_segs]
        for j in range(len(rim_prof)):
            jn = (j + 1) % len(rim_prof)
            bm_r.faces.new((r1[j], r1[jn], r2[jn], r2[j]))
    bmesh.ops.recalc_face_normals(bm_r, faces=bm_r.faces)
    rim_mesh = bpy.data.meshes.new(f"{name}_RimBarrel")
    bm_r.to_mesh(rim_mesh)
    bm_r.free()
    barrel = bpy.data.objects.new(f"{name}_RimBarrel", rim_mesh)
    barrel.data.materials.append(mats["rim"])
    barrel.parent = parent
    col.objects.link(barrel)
    set_smooth_with_crease(barrel, subsurf_levels=0)

    # 10 Forged Spokes
    for k in range(10):
        ang = (k / 10) * math.pi * 2
        bpy.ops.mesh.primitive_cube_add(
            size=1.0,
            location=(s * (hw - 0.055), math.cos(ang) * r_rim * 0.52, math.sin(ang) * r_rim * 0.52),
        )
        spoke = bpy.context.active_object
        spoke.name = f"{name}_Spoke_{k}"
        spoke.scale = (0.020, r_rim * 0.86, 0.018)
        spoke.rotation_euler = (ang, 0, 0)
        bpy.ops.object.transform_apply(scale=True)
        spoke.data.materials.append(mats["rim"])
        spoke.parent = parent
        link_to_collection(spoke, col)

    # Hub & Gold Center-Lock Nut
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=20, radius=0.068, depth=0.06, location=(s * (hw - 0.045), 0, 0), rotation=(0, math.pi / 2, 0)
    )
    hub = bpy.context.active_object
    hub.name = f"{name}_Hub"
    hub.data.materials.append(mats["rim"])
    hub.parent = parent
    link_to_collection(hub, col)

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=6, radius=0.038, depth=0.045, location=(s * (hw - 0.012), 0, 0), rotation=(0, math.pi / 2, 0)
    )
    nut = bpy.context.active_object
    nut.name = f"{name}_CenterNut"
    nut.data.materials.append(mats["gold"])
    nut.parent = parent
    link_to_collection(nut, col)

    # 3. Ventilated Brake Rotor & 6-Piston Caliper (clearly visible behind spokes!)
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=36, radius=0.178, depth=0.026, location=(-s * 0.01, 0, 0), rotation=(0, math.pi / 2, 0)
    )
    rotor = bpy.context.active_object
    rotor.name = f"{name}_BrakeRotor"
    rotor.data.materials.append(mats["metal"])
    rotor.parent = parent
    link_to_collection(rotor, col)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-s * 0.01, -0.11, 0.08))
    caliper = bpy.context.active_object
    caliper.name = f"{name}_BrakeCaliper"
    caliper.scale = (0.055, 0.12, 0.085)
    bpy.ops.object.transform_apply(scale=True)
    caliper.data.materials.append(mats["gold"])
    caliper.parent = parent
    link_to_collection(caliper, col)


def build_wheels_and_details(mats):
    col_wheels = get_or_create_collection("04_Wheels_Brakes")
    col_det = get_or_create_collection("05_Lights_Details")

    build_single_wheel("Wheel_FL", (-0.81, 1.575, 0.352), True, mats, col_wheels)
    build_single_wheel("Wheel_FR", (0.81, 1.575, 0.352), False, mats, col_wheels)
    build_single_wheel("Wheel_RL", (-0.81, -1.575, 0.352), True, mats, col_wheels)
    build_single_wheel("Wheel_RR", (0.81, -1.575, 0.352), False, mats, col_wheels)

    # Slim Recessed Cadillac Vertical LED Headlight Blades
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.88, 2.22, 0.27))
    hl = bpy.context.active_object
    hl.name = "Light_Cadillac_VerticalHeadlight"
    hl.scale = (0.016, 0.032, 0.24)
    hl.rotation_euler = (math.radians(26), math.radians(-8), math.radians(-10))
    bpy.ops.object.transform_apply(scale=True)
    hl.data.materials.append(mats["headlight"])
    link_to_collection(hl, col_det)
    add_mirror(hl)

    # Vertical Red LED Taillight Blades
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.87, -2.42, 0.33))
    tl = bpy.context.active_object
    tl.name = "Light_Cadillac_VerticalTaillight"
    tl.scale = (0.022, 0.032, 0.22)
    bpy.ops.object.transform_apply(scale=True)
    tl.data.materials.append(mats["taillight"])
    link_to_collection(tl, col_det)
    add_mirror(tl)

    # Aerodynamic Side Mirrors + Carbon Mirror Stalks
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.68, 0.68, 0.65))
    mirror_pod = bpy.context.active_object
    mirror_pod.name = "Detail_Side_Mirror"
    mirror_pod.scale = (0.14, 0.095, 0.055)
    bpy.ops.object.transform_apply(scale=True)
    mirror_pod.data.materials.append(mats["blue"])
    link_to_collection(mirror_pod, col_det)
    add_mirror(mirror_pod)
    set_smooth_with_crease(mirror_pod, subsurf_levels=1, bevel_width=0.01)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.56, 0.68, 0.60))
    stalk = bpy.context.active_object
    stalk.name = "Detail_Mirror_Stalk"
    stalk.scale = (0.16, 0.04, 0.014)
    stalk.rotation_euler = (0, math.radians(-18), 0)
    bpy.ops.object.transform_apply(scale=True)
    stalk.data.materials.append(mats["carbon"])
    link_to_collection(stalk, col_det)
    add_mirror(stalk)

    # Windshield Wiper
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.04, 0.72, 0.78))
    wiper = bpy.context.active_object
    wiper.name = "Detail_Windshield_Wiper"
    wiper.scale = (0.015, 0.44, 0.015)
    wiper.rotation_euler = (math.radians(-38), 0, math.radians(12))
    bpy.ops.object.transform_apply(scale=True)
    wiper.data.materials.append(mats["carbon"])
    link_to_collection(wiper, col_det)

    # Roof Telemetry / Camera Pod
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.018, depth=0.14, location=(0.0, -0.35, 1.21))
    tcam = bpy.context.active_object
    tcam.name = "Detail_Roof_CameraPod"
    tcam.data.materials.append(mats["carbon"])
    link_to_collection(tcam, col_det)


# ---------------------------------------------------------------------------
# STAGE 8 & 9: STUDIO LIGHTING, PREVIEW RENDERS & GLB EXPORT
# ---------------------------------------------------------------------------
def setup_studio_and_render(mats):
    col_studio = get_or_create_collection("06_Studio_Lighting")
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720

    bpy.ops.mesh.primitive_plane_add(size=22.0, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.name = "Studio_Floor"
    floor.data.materials.append(mats["black"])
    link_to_collection(floor, col_studio)

    bpy.ops.object.light_add(type="AREA", location=(0, 0, 5.2))
    key = bpy.context.active_object
    key.name = "Studio_Overhead_Softbox"
    key.data.energy = 1500
    key.data.size = 4.5
    link_to_collection(key, col_studio)

    bpy.ops.object.light_add(type="AREA", location=(4.2, 4.5, 2.6))
    rim1 = bpy.context.active_object
    rim1.name = "Studio_Front_Key"
    rim1.data.energy = 650
    rim1.data.size = 2.5
    rim1.rotation_euler = (math.radians(65), 0, math.radians(135))
    link_to_collection(rim1, col_studio)

    bpy.ops.object.light_add(type="AREA", location=(-4.2, -4.5, 2.4))
    rim2 = bpy.context.active_object
    rim2.name = "Studio_Rear_Rim"
    rim2.data.energy = 550
    rim2.data.color = (0.55, 0.75, 1.0)
    rim2.data.size = 2.5
    rim2.rotation_euler = (math.radians(65), 0, math.radians(-45))
    link_to_collection(rim2, col_studio)

    world = bpy.data.worlds.new("Studio_World")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.015, 0.018, 0.025, 1.0)
    bg.inputs["Strength"].default_value = 0.85
    scene.world = world

    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.name = "Validation_Camera"
    scene.camera = cam
    link_to_collection(cam, col_studio)

    views = {
        "preview_three_quarter.png": ((4.8, 4.6, 1.55), (0, 0, 0.45)),
        "preview_front.png": ((0.0, 6.4, 0.78), (0, 0, 0.42)),
        "preview_side.png": ((7.4, 0.0, 0.80), (0, 0, 0.45)),
        "preview_rear.png": ((-2.2, -6.6, 1.25), (0, 0, 0.48)),
    }
    for fname, (loc, target) in views.items():
        cam.location = loc
        direction = Vector(target) - Vector(loc)
        cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(RENDER_DIR, fname)
        bpy.ops.render.render(write_still=True)


def export_glb():
    bpy.ops.object.select_all(action="DESELECT")
    export_cols = {"02_Chassis_Body", "03_Aerodynamics", "04_Wheels_Brakes", "05_Lights_Details"}
    for col_name in export_cols:
        col = bpy.data.collections.get(col_name)
        if col:
            for obj in col.objects:
                obj.select_set(True)

    bpy.ops.export_scene.gltf(
        filepath=GLB_PATH,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
    )


def main():
    clear_scene()
    stage2_setup_references()
    mats = create_materials()
    build_chassis_and_body(mats)
    build_aerodynamics(mats)
    build_wheels_and_details(mats)
    setup_studio_and_render(mats)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    export_glb()
    print(f"SUCCESS: Saved {BLEND_PATH} and exported {GLB_PATH}")


if __name__ == "__main__":
    main()
