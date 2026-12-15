import bpy as b, numpy as np, json, math, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene["Map data"]="© OpenStreetMap contributors (ODbL) · OpenFreeMap · OpenMapTiles · https://www.openstreetmap.org/copyright"
b.context.preferences.filepaths.save_version=0
data=json.load(open('meshes/all.json'))
def xyz(x,y,z):return (x,-z,y)
def obj(name,d):
 o=b.data.objects.new(name,d);scene.collection.objects.link(o);return o
materials={}
atlas=b.data.images.load(os.path.abspath('facade.jpg'));atlas.pack()
def mat(rgb,window=False):
 code='%02x%02x%02x'%tuple(rgb)
 if window:code+=' · Palazzo'
 if code in materials:return materials[code]
 m=b.data.materials.new('#'+code);m.use_nodes=True
 color=tuple((float(i)/255)**2.2 for i in rgb)+(1,)
 m.diffuse_color=color
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=color
 if code in ['ffbf70','fff1b7']:
  bs.inputs['Emission Color'].default_value=color;bs.inputs['Emission Strength'].default_value=1.45 if code=='ffbf70' else 6
 if window:
  tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=atlas;tex.location=(-670,100)
  mix=m.node_tree.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.92;mix.inputs[2].default_value=color;mix.location=(-320,110)
  m.node_tree.links.new(tex.outputs[0],mix.inputs[1]);m.node_tree.links.new(mix.outputs[0],bs.inputs['Base Color'])
 if not code in ['ffbf70','fff1b7','125357','353242']:
  ns=m.node_tree.nodes.new('ShaderNodeTexNoise');ns.location=(-750,-420);ns.inputs['Scale'].default_value=7;ns.inputs['Detail'].default_value=6
  uv=m.node_tree.nodes.new('ShaderNodeTexCoord');uv.location=(-1000,-420);m.node_tree.links.new(uv.outputs['Object'],ns.inputs['Vector'])
  bu=m.node_tree.nodes.new('ShaderNodeBump');bu.location=(-407,-318);bu.inputs['Strength'].default_value=.25;bu.inputs['Distance'].default_value=.015
  m.node_tree.links.new(ns.outputs['Fac'],bu.inputs['Height']);m.node_tree.links.new(bu.outputs[0],bs.inputs['Normal'])
 materials[code]=m
 return m
for j,name in enumerate(data['names']):
 def load(k,t=np.float32):return np.fromfile('meshes/'+str(j)+k,t).reshape((-1,3))
 p=load('p')[:,[0,2,1]].copy();p[:,1]*=-1
 f=load('i',np.int32)
 cols=np.rint(load('c')[f[:,0]]*255).astype(np.uint8)
 hasuv=name.startswith('Venezia ·')
 window=np.fromfile('meshes/'+str(j)+'k',np.uint8)[f[:,0]]==5 if hasuv else np.zeros(len(f),bool)
 color,ids=np.unique(np.column_stack((cols,window)),axis=0,return_inverse=True)
 mesh=b.data.meshes.new(name)
 mesh.vertices.add(len(p));mesh.vertices.foreach_set('co',p.ravel())
 mesh.loops.add(f.size);mesh.loops.foreach_set('vertex_index',f.ravel())
 mesh.polygons.add(len(f));mesh.polygons.foreach_set('loop_start',np.arange(0,f.size,3,dtype=np.int32))
 for rgb in color:mesh.materials.append(mat(rgb[:3],bool(rgb[3])))
 mesh.polygons.foreach_set('material_index',ids.astype(np.int32).ravel())
 mesh.update(calc_edges=True)
 if hasuv and np.any(window):
  layer=mesh.uv_layers.new(name="Palazzo")
  u=np.fromfile('meshes/'+str(j)+'u',np.float32).reshape((-1,2))[f.ravel()]
  layer.data.foreach_set('uv',u.ravel())
 o=obj(name,mesh)
 center=Vector((p.min(axis=0)+p.max(axis=0))/2)
 mesh.vertices.foreach_set("co",(p-np.array(center,dtype=np.float32)).ravel())
 o.location=center
for x,y,z,size in data['lights']:
 d=b.data.lights.new('Lanterna','POINT');d.energy=85*size**2;d.color=(1,.44,.14);d.shadow_soft_size=.26*size
 o=obj('Lanterna',d);o.location=xyz(x,y,z);o.location.z-=.16*size
b.ops.mesh.primitive_plane_add(size=12800,location=(0,53,0));water=b.context.object;water.name='Acqua'
m=mat([18,83,87]);water.data.materials.append(m);n=m.node_tree.nodes;bs=n.get('Principled BSDF');bs.inputs['Roughness'].default_value=.12;bs.inputs['IOR'].default_value=1.337;bs.inputs['Metallic'].default_value=.45
noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=8300;noise.inputs['Detail'].default_value=3
bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.34;bump.inputs['Distance'].default_value=.054
m.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs[0],bs.inputs['Normal'])
d=b.data.curves.new('Caffè del Rio','FONT');d.body='C A F F È   D E L   R I O';d.align_x='CENTER';d.align_y='CENTER';d.size=.336;d.extrude=.005;d.materials.append(mat([74,39,26]))
o=obj(d.name,d);o.location=xyz(*data["label"]);o.rotation_euler=(math.pi/2,0,math.pi/2+data["rioAngle"])
scene.world=b.data.worlds.new('Tramonto');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.405,.438,.66,1)
d=b.data.lights.new('Sole','SUN');d.energy=2.2;d.color=(1,.706,.494);d.angle=.15
obj('Sole',d).rotation_euler=(.724,-.807,-.4)
camera=obj('Venezia',b.data.cameras.new('Venezia'));scene.camera=camera;camera.data.lens=29;camera.data.clip_start=.24;camera.data.clip_end=18000
camera.location=xyz(-435,3810,2310)
camera.rotation_euler=(Vector(xyz(0,2,-58))-camera.location).to_track_quat('-Z','Y').to_euler()
for name,loc,focus in [
 ('Piazza San Marco',(221,128,226),(402,29,202)),
 ('Vita in Piazza',(348.24,3,201.52),(361,3.74,195.25)),
 ('Mercato di Rialto',(76.05,3.95,-341.46),(83,2.67,-351)),
 ('Ponte di Rialto',(97,40,-165),(151,5,-228)),
 ('Santa Maria della Salute',(23.5,6,474),(27,16.57,577)),
 ('Caffe',data['cafe'],data['label']),
 ('Rio',data['rio'],data['target']),
 ('Panorama',(353,335,847),(203,2,190))]:
 o=obj(name,b.data.cameras.new(name));o.data.lens=21;o.data.clip_end=15500
 o.location=xyz(*loc);o.rotation_euler=(Vector(xyz(*focus))-o.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.render.resolution_x=1920;scene.render.resolution_y=1080
scene.frame_set(1)
for screen in b.data.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':
   a.spaces.active.clip_end=20000;a.spaces.active.region_3d.view_distance=3300;a.spaces.active.region_3d.view_location=(0,58,0);a.spaces.active.region_3d.view_perspective='CAMERA';a.spaces.active.shading.color_type='MATERIAL';a.spaces.active.overlay.show_overlays=False
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('dist/Venezia.blend'),compress=True)
