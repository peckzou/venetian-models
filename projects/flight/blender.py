"""Assemble the editable scene collection. Run after node export.js."""
import bpy,os,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name="Flight in Oils"
sc.render.fps=30
sc.frame_start=1
sc.frame_end=360
sc.world=bpy.data.worlds.new('Indigo atmosphere')
sc.world.color=(.16,.23,.41)
sc.view_settings.view_transform='Standard'
sc.render.engine='BLENDER_EEVEE_NEXT'
sc.render.resolution_x=1600
sc.render.resolution_y=960
def load(name):
 group=bpy.data.collections.new(name)
 sc.collection.children.link(group)
 old=set(bpy.data.objects)
 bpy.ops.import_scene.gltf(filepath=os.path.abspath('models/'+name+'.glb'))
 objects=set(bpy.data.objects)-old
 for obj in objects:
  for c in list(obj.users_collection): c.objects.unlink(obj)
  group.objects.link(obj)
 return group,objects
for i,name in enumerate(['Night','Wheat','Sunflowers','Sea','Vespers']):
 layer,objects=load(name)
 layer.hide_viewport=layer.hide_render=i!=0
 assert len(objects)>=2
group,objects=load('Indigo')
carrier=bpy.data.objects.new('Flight path',None)
sc.collection.objects.link(carrier)
animated=0
for obj in objects:
 if not obj.parent:obj.parent=carrier
 if obj.animation_data and obj.animation_data.action:
  animated+=1
  for curve in obj.animation_data.action.fcurves:curve.modifiers.new('CYCLES')
assert animated>=4,animated
for frame,location in [(1,(0,0,4.35)),(90,(-1.3,12,4.1)),(180,(1.2,24,4.9)),(270,(.6,36,4.2)),(360,(-.4,48,5))]:
 carrier.location=location
 carrier.keyframe_insert(data_path='location',frame=frame)
camera=bpy.data.objects.new('Follow camera',bpy.data.cameras.new('View'))
camera.parent=carrier;camera.location=(0,-6.9,1.5)
camera.rotation_euler=Vector((0,1,-.115)).to_track_quat('-Z','Y').to_euler()
camera.data.lens=25
sc.collection.objects.link(camera)
sc.camera=camera
sun=bpy.data.objects.new('Raking light',bpy.data.lights.new('Sun','SUN'))
sun.data.energy=2.25;sun.rotation_euler=(.65,-.41,-.4)
sc.collection.objects.link(sun)
sc.frame_set(1)
sc['Instructions']='Press Space to play. Show one landscape collection at a time. Web sky and paint shaders are separate.'
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA'
  area.spaces.active.shading.color_type='VERTEX'
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('models/Flight.blend'),compress=True)
