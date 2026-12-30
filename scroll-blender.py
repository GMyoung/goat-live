"""Build a packed, editable armature from the same relief data as the show."""
from pathlib import Path
import subprocess, json
import numpy as np
import bpy
root=Path(__file__).resolve().parent
payload=subprocess.check_output(['node','--input-type=module','-e',"""
import {relief,motion,camera} from './site/scroll.mjs';
const {data,idx}=relief();
console.log(JSON.stringify({data:[...data],idx:[...idx],poses:Array.from({length:97},(_,i)=>[...motion(i/12)])}))
"""],cwd=root)
doc=json.loads(payload)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.frame_start=1
scene.frame_end=192
scene.render.fps=24
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.world=bpy.data.worlds.new('Warm paper')
scene.world.color=(.82,.73,.53)
scene.view_settings.view_transform='Standard'
a=np.array(doc['data']).reshape(-1,12)
xyz=(a[:,:3]-[680,500,0])*[.01,-.01,.01]
mesh=bpy.data.meshes.new('Nine Dragons • 22 regions')
mesh.from_pydata(xyz.tolist(),[],np.array(doc['idx']).reshape(-1,3).tolist())
mesh.update()
obj=bpy.data.objects.new('Dragon and pearl',mesh)
scene.collection.objects.link(obj)
uv=mesh.uv_layers.new(name='Pigment')
for loop in mesh.loops:
    x,y=a[loop.vertex_index,:2]
    uv.data[loop.index].uv=x/1510,1-y/960
tex=bpy.data.images.new('Chen Rong • ink density',1510,960,alpha=False)
tex.colorspace_settings.name='Non-Color'
luma=np.fromfile(root/'site/assets/chen-rong.luma',dtype=np.uint8).reshape(960,1510)[::-1].ravel()/255.
px=np.ones((len(luma),4),dtype=np.float32)
px[:,:3]=luma[:,None]
tex.pixels.foreach_set(px.ravel())
tex.update()
tex.pack()
mat=bpy.data.materials.new('Pigment on paper')
mat.use_nodes=True
tree=mat.node_tree
tree.nodes.clear()
def make(kind,x):
    node=tree.nodes.new('ShaderNode'+kind)
    node.location=(x,0)
    return node
sample=make('TexImage',-620)
sample.image=tex
ramp=make('ValToRGB',-300)
ramp.color_ramp.elements[0].position=.125
ramp.color_ramp.elements[0].color=(.006,.006,.006,1)
ramp.color_ramp.elements[1].position=.65
ramp.color_ramp.elements[1].color=(.82,.73,.53,1)
emit=make('Emission',40)
out=make('OutputMaterial',300)
tree.links.new(sample.outputs[0],ramp.inputs[0])
tree.links.new(ramp.outputs[0],emit.inputs[0])
tree.links.new(emit.outputs[0],out.inputs[0])
mesh.materials.append(mat)
arm=bpy.data.armatures.new('Scroll controls')
rig=bpy.data.objects.new('Scroll rig',arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
names='Crest Neck Chest Hip Tail TailTip Head Muzzle Jaw Horn Ear Arm Pearl Flame Shoulder Elbow Claw BackLeg Talon HindFoot Mane Whisker'.split()
bpy.ops.object.mode_set(mode='EDIT')
groups=[]
for i,name in enumerate(names):
    weights=((a[:,4:8]==i)*a[:,8:]).sum(axis=1)
    center=np.average(xyz,axis=0,weights=weights)
    b=arm.edit_bones.new(name)
    b.head=center
    b.tail=center+[0,.48,0]
    groups.append((name,weights))
bpy.ops.object.mode_set(mode='OBJECT')
u=np.clip(a[:,3]/.19,0,1)
mix=u*u*(3-2*u)
fixed=obj.vertex_groups.new(name='Pinned background')
for j,v in enumerate(mix):
    if v<1: fixed.add([j],1-v,'REPLACE')
for name,weights in groups:
    group=obj.vertex_groups.new(name=name)
    for j in np.flatnonzero(weights>1e-5):
        group.add([int(j)],float(weights[j]),'REPLACE')
mod=obj.modifiers.new('Gesture','ARMATURE')
mod.object=rig
mod.vertex_group='Pinned background'
mod.invert_vertex_group=True
for i,pose in enumerate(doc['poses']):
    for name,offset in zip(names,np.array(pose).reshape(-1,3)):
        bone=rig.pose.bones[name]
        bone.location=offset*[.01,-.01,.01]
        bone.keyframe_insert(data_path='location',frame=1+i*2)
cam=bpy.data.cameras.new('Scroll camera')
cam.lens=58
scene.camera=bpy.data.objects.new('Ink detail',cam)
scene.collection.objects.link(scene.camera)
scene.camera.location=(0,0,19.1)
scene.frame_set(1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.region_3d.view_perspective='CAMERA'
            view.overlay.show_overlays=False
            view.shading.color_type='TEXTURE'
            view.shading.light='FLAT'
bpy.data.texts.new('Credits and controls').write((root/'site/assets/scroll-credit.txt').read_text(encoding='utf8')+
    '\n24 fps, 192 frames. Select Scroll rig in Pose Mode. The bones animate a relief for a frontal camera.\n'
    'The live WebGL mountain layers, sun, gilding, audio and mist are separate stage effects.')
bpy.context.preferences.filepaths.save_version=0
path=str(root/'Ink-Dragon.blend')
bpy.ops.wm.save_as_mainfile(filepath=path,compress=True)
bpy.ops.wm.open_mainfile(filepath=path)
scene=bpy.context.scene
rig=bpy.data.objects['Scroll rig']
assert len(rig.pose.bones)==22 and bpy.data.images['Chen Rong • ink density'].packed_file
assert np.ptp(bpy.data.images['Chen Rong • ink density'].pixels[:1600][::4])>.05
positions=[]
for frame in (1,37,71,193):
    scene.frame_set(frame)
    ob=bpy.data.objects['Dragon and pearl'].evaluated_get(bpy.context.evaluated_depsgraph_get())
    positions.append(np.array(ob.data.vertices[60*190+79].co))
print('Head movement',positions)
assert np.allclose(positions[0],positions[-1]) and np.linalg.norm(positions[0]-positions[1])>.2
