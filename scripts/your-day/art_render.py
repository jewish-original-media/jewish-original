import sys,math,time;sys.path.insert(0,'/home/claude/shop')
import bpy,mathutils
from arts import *
name,W,spp,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in(int(h[i:i+2],16)/255 for i in(0,2,4)))+(1,)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
K=.1
def mat(c,glow=0,lit=0,gold=0):
    m=bpy.data.materials.new('p');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=.34 if gold else .82
    if gold:b.inputs['Metallic'].default_value=.3;b.inputs['Emission Color'].default_value=lin(c);b.inputs['Emission Strength'].default_value=.1
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=55;t.inputs['Detail'].default_value=6;t.inputs['Roughness'].default_value=.7
    co=n.new('ShaderNodeTexCoord');l.new(co.outputs['Object'],t.inputs['Vector'])
    bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.16;bu.inputs['Distance'].default_value=.02;l.new(t.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs['Normal'],b.inputs['Normal'])
    if lit:b.inputs['Emission Color'].default_value=lin(c);b.inputs['Emission Strength'].default_value=lit
    return m
def add(g,z,m,th=.022,bev=.006):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=th;cu.bevel_depth=bev;cu.bevel_resolution=1
    for p in polys(g.simplify(.02)):
        if p.area<.02:continue
        for r in[p.exterior]+list(p.interiors):
            c=list(r.coords)[:-1]
            if len(c)<3:continue
            s=cu.splines.new('POLY');s.points.add(len(c)-1)
            for i,(x,y) in enumerate(c):s.points[i].co=((x-40)*K,(y-50)*K,0,1)
            s.use_cyclic_u=True
    o=bpy.data.objects.new('l',cu);o.location.z=z;o.data.materials.append(m);S.collection.objects.link(o);return o
A_=ARTS[name]();Z=.42
for k in A_['layers']:
    add(k['g'],k['z']*Z,mat(k['c'],lit=k.get('lit',0),gold=k.get('gold',0) or k.get('thin') and k['c']=='#dda25c'),*((.02,.012) if k.get('thin') else(.022,.007)))
    if k.get('glow'):
        m=bpy.data.materials.new('g');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(0,0,0,1);b.inputs['Emission Color'].default_value=lin('#ffb347');b.inputs['Emission Strength'].default_value=2.6
        fill=U([Polygon(p.exterior) for p in polys(k['g'])]).buffer(-.25)
        add(fill,k['z']*Z-.05,m,.004,0)
# glowing backdrop with radial falloff
bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,-.75));o=bpy.context.object
m=bpy.data.materials.new('bg');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;ln=nt.links.new
D=7*A_.get('tight',1);co=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Location'].default_value=(-(A_['sun'][0]-40)*K/D,-(A_['sun'][1]-50)*K/D,0);mp.inputs['Scale'].default_value=(1/D,)*3
gr=N('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';ra=N('ShaderNodeValToRGB');e=ra.color_ramp.elements;a,b_,c=A_['bg']
e[0].position=0;e[0].color=lin(c);e[1].position=1;e[1].color=lin(b_);q=e.new(.45);q.color=lin(a);q=e.new(.78);q.color=lin(b_)
em=N('ShaderNodeEmission');em.inputs['Strength'].default_value=A_.get('power',1.3);ou=N('ShaderNodeOutputMaterial')
ln(co.outputs['Object'],mp.inputs['Vector']);ln(mp.outputs['Vector'],gr.inputs['Vector']);ln(gr.outputs['Fac'],ra.inputs['Fac']);ln(ra.outputs['Color'],em.inputs['Color']);ln(em.outputs[0],ou.inputs['Surface']);o.data.materials.append(m)
def area(loc,tgt,e_,sz,c):
    d=bpy.data.lights.new('a','AREA');d.energy=e_;d.size=sz;d.color=lin(c)[:3];o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(mathutils.Vector(tgt)-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
area((-5,7,8),(0,0,0),1050,1.3,'#fff1dc');area((6,-2,9),(0,0,0),260,6,'#cfdcf5')
for z in(.25,.65,1.05,1.45,1.85):
    area((-5.2,2.5,z*Z*2.4),(0,0,z*Z*2.4),34,.7,A_['light']);area((5.2,2.5,z*Z*2.4),(0,0,z*Z*2.4),34,.7,A_['light'])
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin('#8fa6c9');w.node_tree.nodes['Background'].inputs[1].default_value=.18
cd=bpy.data.cameras.new('c');cd.lens=85;cd.sensor_width=36;cd.sensor_fit='HORIZONTAL';ca=bpy.data.objects.new('c',cd)
zf=5.1*Z;dist=8.0/(36/85);ca.location=(0,0,zf+dist);S.collection.objects.link(ca);S.camera=ca
r=S.render;r.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=spp;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=6
r.resolution_x=W;r.resolution_y=int(W*1.25);r.filepath=out;r.image_settings.file_format='PNG';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.15
t=time.time();bpy.ops.render.render(write_still=True);print('RENDER',name,round(time.time()-t))
