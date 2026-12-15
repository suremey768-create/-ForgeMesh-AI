import argparse
import os
import sys
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
parser = argparse.ArgumentParser()
parser.add_argument("--output-dir", default="artifacts")
args = parser.parse_args(argv)
os.makedirs(args.output_dir, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def mat(name, color, roughness=0.9):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*color, 1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = roughness
    return m

grass = mat("Grass", (0.12, 0.42, 0.12))
terrace_grass = mat("Terrace grass", (0.23, 0.55, 0.17))
soil = mat("Earth", (0.31, 0.16, 0.075))
dark_soil = mat("Deep earth", (0.19, 0.095, 0.045))
path = mat("Packed earth path", (0.62, 0.43, 0.23))
water = mat("Canal water", (0.06, 0.38, 0.72), 0.25)
tilled = mat("Tilled soil", (0.34, 0.18, 0.09))
border = mat("Plot border", (0.52, 0.12, 0.07))
rock_mat = mat("Stone", (0.32, 0.34, 0.31))

def cube(name, loc, dims, material, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    if bevel:
        b = o.modifiers.new("Low-poly bevel", "BEVEL")
        b.width = bevel
        b.segments = 1
        o.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return o

def poly_curve(name, points, depth, material):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.resolution_u = 1
    c.bevel_depth = depth
    c.bevel_resolution = 1
    s = c.splines.new("POLY")
    s.points.add(len(points)-1)
    for p, co in zip(s.points, points):
        p.co = (*co, 1)
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(material)
    return o

# Floating island body: layered soil walls and grass surface.
cube("Island lower rock layer", (0, 0, -0.72), (12.4, 10.4, 0.65), dark_soil, 0.16)
cube("Island earth body", (0, 0, -0.30), (12.2, 10.2, 0.55), soil, 0.14)
cube("Island grass cap", (0, 0, 0.02), (12, 10, 0.22), grass, 0.12)

# Raised stepped terrain on the right-rear side.
for name, loc, dims, top_loc, top_dims in [
    ("Upper terrace", (3.35, 3.1, 0.68), (4.1, 3.0, 1.05), (3.35, 3.1, 1.23), (4.0, 2.9, 0.16)),
    ("Middle terrace", (4.15, 0.35, 0.42), (3.2, 2.5, 0.70), (4.15, 0.35, 0.80), (3.1, 2.4, 0.14)),
    ("Lower terrace", (4.25, -2.65, 0.28), (3.4, 2.3, 0.50), (4.25, -2.65, 0.56), (3.3, 2.2, 0.12))
]:
    cube(name + " earth", loc, dims, soil, 0.09)
    cube(name + " grass top", top_loc, top_dims, terrace_grass, 0.06)

# Winding canal with raised banks.
canal = [(5.55,4.65,.24),(5.2,3.6,.22),(5.55,2.5,.18),(5.15,1.45,.16),
         (5.55,.35,.14),(5.1,-.75,.12),(5.48,-1.9,.10),(5.05,-3,.08),(5.4,-4.75,.06)]
poly_curve("Canal water surface", canal, 0.28, water)
poly_curve("Canal left bank", [(x-.34,y,z-.02) for x,y,z in canal], .10, path)
poly_curve("Canal right bank", [(x+.34,y,z-.02) for x,y,z in canal], .10, path)

# Main 5 by 5 farm plot.
fx, fy, fw, fh = -1.55, -2.35, 5.5, 4.4
cube("Main field base", (fx,fy,.155), (fw,fh,.08), path, .035)
for i in range(6):
    x = fx-fw/2+i*fw/5
    cube("Field grid vertical", (x,fy,.205), (.035,fh,.025), border)
for j in range(6):
    y = fy-fh/2+j*fh/5
    cube("Field grid horizontal", (fx,y,.205), (fw,.035,.025), border)

# Small raised beds on each terrace.
for cx,cy,z,w,h in [(3.35,3.1,1.34,2.5,1.65),(4.15,.35,.91,1.7,1.25),(4.25,-2.65,.67,2,1.25)]:
    cube("Raised tilled bed", (cx,cy,z), (w,h,.06), tilled, .02)
    for i in range(1,4):
        cube("Raised bed grid x", (cx-w/2+i*w/4,cy,z+.045), (.025,h,.02), border)
    for j in range(1,3):
        cube("Raised bed grid y", (cx,cy-h/2+j*h/3,z+.045), (w,.025,.02), border)

# Connecting packed-earth paths.
cube("Central path", (-.35,.65,.145), (7.7,.62,.07), path, .035)
cube("West path", (-4.25,-.45,.145), (.62,6.8,.07), path, .035)
cube("Terrace access path", (2.2,2.05,.19), (.72,2.4,.08), path, .035)

# Simple scale rocks.
for x,y,r in [(-5.1,3.7,.42),(-4.7,3.3,.28),(.5,4.2,.34),(2,-4.2,.30)]:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x,y,.20))
    bpy.context.object.name = "Low-poly rock"
    bpy.context.object.data.materials.append(rock_mat)

# Lighting and isometric preview camera.
bpy.ops.object.light_add(type="AREA", location=(1,-4,12))
light = bpy.context.object
light.data.energy = 1800
light.data.shape = "DISK"
light.data.size = 8
bpy.ops.object.camera_add(location=(15,-18,16))
camera = bpy.context.object
direction = Vector((0,0,.2)) - camera.location
camera.rotation_euler = direction.to_track_quat("-Z","Y").to_euler()
camera.data.type = "ORTHO"
camera.data.ortho_scale = 17.5
bpy.context.scene.camera = camera

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples = 24
scene.render.resolution_x = 1200
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.path.join(args.output_dir, "farm-island-preview.png")
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "Medium High Contrast"

blend = os.path.join(args.output_dir, "farm-island.blend")
glb = os.path.join(args.output_dir, "farm-island.glb")
bpy.ops.wm.save_as_mainfile(filepath=blend)
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=True)
bpy.ops.render.render(write_still=True)
print("FORGEMESH_GENERATION_OK")
