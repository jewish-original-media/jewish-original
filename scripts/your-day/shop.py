import sys,math,time,random;sys.path.insert(0,'/home/claude/shop')
import bpy,mathutils,numpy as np
from geo import text,polys,leaf
V=mathutils.Vector
# usage: view(wide|tall) group(base|candle|car:<x>) width spp out
view,group,W,spp,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in(int(h[i:i+2],16)/255 for i in(0,2,4)))+(1,)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;rnd=random.Random(7);nr=np.random.default_rng(7)
def link(o):S.collection.objects.link(o);return o
def M(name,c='#888888',rough=.5,metal=0,noise=0,nscale=30,bump=0,var=0,coat=0,emit=0,ecol=None,sss=0,trans=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    if emit:b.inputs['Emission Color'].default_value=lin(ecol or c);b.inputs['Emission Strength'].default_value=emit
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.02,.012,.008)
    if bump or var or noise:
        co=n.new('ShaderNodeTexCoord');t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=nscale;t.inputs['Detail'].default_value=9;t.inputs['Roughness'].default_value=.65;l.new(co.outputs['Object'],t.inputs['Vector'])
        if bump:
            bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.01;l.new(t.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs['Normal'],b.inputs['Normal'])
        if var:
            r=n.new('ShaderNodeValToRGB');k=lin(c);e=r.color_ramp.elements;e[0].position=.3;e[1].position=.7;e[0].color=tuple(q*(1-var) for q in k[:3])+(1,);e[1].color=tuple(min(1,q*(1+var)) for q in k[:3])+(1,);l.new(t.outputs['Fac'],r.inputs['Fac']);l.new(r.outputs['Color'],b.inputs['Base Color'])
        if noise:
            mr=n.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=max(.03,rough-noise);mr.inputs['To Max'].default_value=min(1,rough+noise);l.new(t.outputs['Fac'],mr.inputs['Value']);l.new(mr.outputs['Result'],b.inputs['Roughness'])
    return m
def mesh(name,v,f,m,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,p)) for p in v],[],f);me.update();o=link(bpy.data.objects.new(name,me));me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def B(x0,x1,y0,y1,z0,z1,m,bev=.006):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=mesh('b',v,f,m)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=min(bev,.45*min(abs(x1-x0),abs(y1-y0),abs(z1-z0)));q.segments=2;q.harden_normals=False
    return o
def lathe(prof,loc,m,n=40,smooth=True):
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof:v.append((loc[0]+r*math.cos(a),loc[1]+r*math.sin(a),loc[2]+z))
    for i in range(n):
        for j in range(k-1):
            a=i*k+j;b=((i+1)%n)*k+j;f.append((a,b,b+1,a+1))
    return mesh('l',v,f,m,smooth)
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;s=c.splines.new('NURBS' if len(pts)>2 else 'POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1)
    if len(pts)>2:s.order_u=3;s.use_endpoint_u=True
    s.use_cyclic_u=cyc;c.resolution_u=10;c.materials.append(m);return link(bpy.data.objects.new('t',c))
def flat(g,loc,scale,m,ext=.004,bev=.001,rot=(math.pi/2,0,0),res=.0):
    c=bpy.data.curves.new('g','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=ext;c.bevel_depth=bev;c.bevel_resolution=2
    for p in polys(g):
        for r in[p.exterior]+list(p.interiors):
            q=list(r.coords)[:-1]
            if len(q)<3:continue
            s=c.splines.new('POLY');s.points.add(len(q)-1)
            for i,(x,y) in enumerate(q):s.points[i].co=(x*scale,y*scale,0,1)
            s.use_cyclic_u=True
    c.materials.append(m);o=link(bpy.data.objects.new('g',c));o.location=loc;o.rotation_euler=rot;return o
def area(loc,tgt,e,sx,sy,c,vis=False):
    d=bpy.data.lights.new('a','AREA');d.shape='RECTANGLE';d.size=sx;d.size_y=sy;d.energy=e;d.color=lin(c)[:3];o=link(bpy.data.objects.new('a',d));o.location=loc;o.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=vis;o.visible_glossy=True;return o
def spot(loc,tgt,e,ang,c,r=.02,blend=.6):
    d=bpy.data.lights.new('s','SPOT');d.energy=e;d.spot_size=math.radians(ang);d.spot_blend=blend;d.shadow_soft_size=r;d.color=lin(c)[:3];o=link(bpy.data.objects.new('s',d));o.location=loc;o.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
TALL=view=='tall'
base=group=='base';E=1 if base else 0
FJ='/home/claude/print-mockups/node_modules/@fontsource/'
# ---- materials
paint=M('paint','#26305f',.30,0,.10,14,.10,.10,coat=.35)
paint2=M('paint2','#1f284f',.34,0,.10,18,.10,.10,coat=.3)
brass=M('brass','#d8a04c',.24,1,.10,22,.04,.08)
brassL=M('brassL','#e8b060',.20,1,.07,30,.02,.05,emit=.42*E,ecol='#e0a24a')
oak=M('oak','#9a6a3c',.45,0,.12,8,.10,.25);oakd=M('oakd','#5b3a22',.5,0,.1,9,.1,.25)
plaster=M('plaster','#e6d3b3',.9,0,0,5,.12,.06);cream=M('cream','#f4ead8',.75,0,0,40,.05,.03)
stone=M('stone','#b7aa98',.78,0,.12,16,.35,.14);black=M('black','#14161c',.35,.6,.1,30,.1,.1)
velvet=M('velvet','#2a3772',.95,0,0,60,.1,.12)
navyp=M('navyp','#2e3460',.55,0,0,60,.04,.04);ribbon=M('ribbon','#d29046',.32,.2,.05,40,.03)
wax=M('wax','#fbf1de',.45,sss=.5);pomm=M('pomm','#a63434',.33,0,.1,9,.10,.35,coat=.4)
snow=M('snow','#eef3fb',.62,0,0,90,.35,.02,sss=.25)
# brick
def brick():
    m=M('brick','#7d4634',.85);n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    co=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(math.pi/2,0,0);l.new(co.outputs['Object'],mp.inputs['Vector'])
    # object coords: use x,z -> build vector
    sx=n.new('ShaderNodeSeparateXYZ');cx=n.new('ShaderNodeCombineXYZ');l.new(co.outputs['Object'],sx.inputs[0]);l.new(sx.outputs['X'],cx.inputs['X']);l.new(sx.outputs['Z'],cx.inputs['Y'])
    ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=18;ns.inputs['Detail'].default_value=6;l.new(co.outputs['Object'],ns.inputs['Vector'])
    mx=n.new('ShaderNodeVectorMath');mx.operation='MULTIPLY_ADD';mx.inputs[1].default_value=(.006,.006,0);l.new(ns.outputs['Color'],mx.inputs[0]);l.new(cx.outputs[0],mx.inputs[2])
    br=n.new('ShaderNodeTexBrick');br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=.205;br.inputs['Row Height'].default_value=.068;br.inputs['Mortar Size'].default_value=.0055;br.inputs['Mortar Smooth'].default_value=.25;br.inputs['Bias'].default_value=-.1
    br.inputs['Color1'].default_value=lin('#8a4b37');br.inputs['Color2'].default_value=lin('#5a2f27');br.inputs['Mortar'].default_value=lin('#9a8f83');l.new(mx.outputs[0],br.inputs['Vector'])
    mi=n.new('ShaderNodeMix');mi.data_type='RGBA';mi.blend_type='OVERLAY';mi.inputs['Factor'].default_value=.55;l.new(br.outputs['Color'],mi.inputs[6]);l.new(ns.outputs['Fac'],mi.inputs[7]);l.new(mi.outputs[2],b.inputs['Base Color'])
    ad=n.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=-1.4;l.new(br.outputs['Fac'],ad.inputs[0]);l.new(ns.outputs['Fac'],ad.inputs[2])
    bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.8;bu.inputs['Distance'].default_value=.012;l.new(ad.outputs[0],bu.inputs['Height']);l.new(bu.outputs['Normal'],b.inputs['Normal']);return m
brk=brick()
def wet(name,c,lo,hi,sc,snowy,slab=None):
    m=M(name,c,.4);n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];co=n.new('ShaderNodeTexCoord')
    big=n.new('ShaderNodeTexNoise');big.inputs['Scale'].default_value=sc;big.inputs['Detail'].default_value=5;l.new(co.outputs['Object'],big.inputs['Vector'])
    fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=130;fine.inputs['Detail'].default_value=8;l.new(co.outputs['Object'],fine.inputs['Vector'])
    pr=n.new('ShaderNodeMapRange');pr.inputs['From Min'].default_value=.42;pr.inputs['From Max'].default_value=.62;pr.inputs['To Min'].default_value=lo;pr.inputs['To Max'].default_value=hi;l.new(big.outputs['Fac'],pr.inputs['Value'])
    r=n.new('ShaderNodeValToRGB');k=lin(c);r.color_ramp.elements[0].position=.4;r.color_ramp.elements[1].position=.65;r.color_ramp.elements[0].color=tuple(q*.38 for q in k[:3])+(1,);r.color_ramp.elements[1].color=k;l.new(big.outputs['Fac'],r.inputs['Fac'])
    bs=n.new('ShaderNodeMapRange');bs.inputs['From Min'].default_value=.44;bs.inputs['From Max'].default_value=.6;bs.inputs['To Min'].default_value=.0;bs.inputs['To Max'].default_value=.16;l.new(big.outputs['Fac'],bs.inputs['Value'])
    bu=n.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.0035;l.new(bs.outputs[0],bu.inputs['Strength']);l.new(fine.outputs['Fac'],bu.inputs['Height'])
    # wind-blown dusting of snow
    d=n.new('ShaderNodeTexNoise');d.inputs['Scale'].default_value=2.3;d.inputs['Detail'].default_value=10;d.inputs['Roughness'].default_value=.72;l.new(co.outputs['Object'],d.inputs['Vector'])
    sm=n.new('ShaderNodeMapRange');sm.inputs['From Min'].default_value=snowy;sm.inputs['From Max'].default_value=snowy+.09;l.new(d.outputs['Fac'],sm.inputs['Value'])
    mi=n.new('ShaderNodeMix');mi.data_type='RGBA';mi.inputs[7].default_value=lin('#dfe7f3');l.new(sm.outputs[0],mi.inputs['Factor']);l.new(r.outputs['Color'],mi.inputs[6]);l.new(mi.outputs[2],b.inputs['Base Color'])
    mr=n.new('ShaderNodeMix');mr.inputs[3].default_value=.8;l.new(sm.outputs[0],mr.inputs['Factor']);l.new(pr.outputs[0],mr.inputs[2]);l.new(mr.outputs[0],b.inputs['Roughness']);l.new(bu.outputs['Normal'],b.inputs['Normal'])
    return m
walk=wet('walk','#7d7974',.03,.20,.8,.64);road=wet('road','#33353c',.04,.3,.8,.70)
def glassM(frost=True):
    m=bpy.data.materials.new('glass');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();N=n.new
    tr=N('ShaderNodeBsdfTransparent');gl=N('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.012;lw=N('ShaderNodeFresnel');lw.inputs['IOR'].default_value=1.5;mul=N('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=1.35;l.new(lw.outputs[0],mul.inputs[0]);m1=N('ShaderNodeMixShader');l.new(mul.outputs[0],m1.inputs[0]);l.new(tr.outputs[0],m1.inputs[1]);l.new(gl.outputs[0],m1.inputs[2]);o=N('ShaderNodeOutputMaterial')
    co=N('ShaderNodeTexCoord');wv=N('ShaderNodeTexNoise');wv.inputs['Scale'].default_value=1.6;l.new(co.outputs['Object'],wv.inputs['Vector']);bu=N('ShaderNodeBump');bu.inputs['Strength'].default_value=.05;bu.inputs['Distance'].default_value=.05;l.new(wv.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs[0],gl.inputs['Normal'])
    if frost:
        ge=N('ShaderNodeSeparateXYZ');l.new(co.outputs['Generated'],ge.inputs[0])
        def edge(s):
            a=N('ShaderNodeMath');a.operation='SUBTRACT';a.inputs[1].default_value=.5;l.new(ge.outputs[s],a.inputs[0]);b=N('ShaderNodeMath');b.operation='ABSOLUTE';l.new(a.outputs[0],b.inputs[0]);p=N('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=9 if s=='X' else 7;q=N('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=2;l.new(b.outputs[0],q.inputs[0]);l.new(q.outputs[0],p.inputs[0]);return p
        ex,ez=edge('X'),edge('Z');ad=N('ShaderNodeMath');l.new(ex.outputs[0],ad.inputs[0]);l.new(ez.outputs[0],ad.inputs[1])
        fn=N('ShaderNodeTexNoise');fn.inputs['Scale'].default_value=9;fn.inputs['Detail'].default_value=12;fn.inputs['Roughness'].default_value=.75;l.new(co.outputs['Object'],fn.inputs['Vector']);mm=N('ShaderNodeMath');mm.operation='MULTIPLY';l.new(ad.outputs[0],mm.inputs[0]);l.new(fn.outputs['Fac'],mm.inputs[1]);cl=N('ShaderNodeMath');cl.operation='MULTIPLY';cl.use_clamp=True;cl.inputs[1].default_value=.85;l.new(mm.outputs[0],cl.inputs[0])
        df=N('ShaderNodeBsdfDiffuse');df.inputs[0].default_value=lin('#e6eefb');m2=N('ShaderNodeMixShader');l.new(cl.outputs[0],m2.inputs[0]);l.new(m1.outputs[0],m2.inputs[1]);l.new(df.outputs[0],m2.inputs[2]);l.new(m2.outputs[0],o.inputs[0])
    else:l.new(m1.outputs[0],o.inputs[0])
    return m
def texM(path,rough=.7):
    m=bpy.data.materials.new('tx');m.use_nodes=True;n=m.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(path);m.node_tree.links.new(t.outputs[0],n['Principled BSDF'].inputs['Base Color']);n['Principled BSDF'].inputs['Roughness'].default_value=rough;return m
# ---- facade
WX0,WX1,WZ0,WZ1=-2.75,1.05,.72,2.86;DX0,DX1=1.42,2.42
B(-9,-3.12,0,.4,0,9,brk,0);B(2.80,9,0,.4,0,9,brk,0);B(-3.13,2.81,0,.4,4.08,9,brk,0)
B(-3.12,2.80,-.02,.3,3.02,3.98,paint,.01)           # fascia
B(-3.02,2.70,-.05,0,3.12,3.88,paint2,.008)
for x0,x1,y0,z0,z1 in((-3.2,2.88,-.20,3.98,4.05),(-3.24,2.92,-.27,4.05,4.12),(-3.17,2.85,-.13,3.92,3.98),(-3.16,2.84,-.12,2.96,3.03)): B(x0,x1,y0,.1,z0,z1,paint,.012)
for i in range(47): B(-3.1+i*.128,-3.04+i*.128,-.115,0,3.855,3.92,paint,.004)   # dentils
for x0,x1 in((-3.12,-2.80),(1.10,1.38),(2.46,2.80)):   # pilasters
    B(x0,x1,-.07,.12,.0,2.96,paint,.008);B(x0-.02,x1+.02,-.10,.05,.0,.22,paint,.01);B(x0-.02,x1+.02,-.10,.05,2.80,2.92,paint,.01)
    a=.055;B(x0+a,x1-a,-.082,-.05,.36,2.66,paint2,.008)
    for q in(x0+a,x1-a): B(q-.008,q+.008,-.09,-.06,.36,2.66,brass,.003)
B(WX0-.06,WX1+.06,-.05,.14,.10,.70,paint,.008)
for i in range(4):
    w=(WX1-WX0)/4;x=WX0+i*w;B(x+.07,x+w-.07,-.075,-.03,.20,.60,paint2,.012);B(x+.13,x+w-.13,-.09,-.05,.26,.54,paint,.012)
B(-3.14,1.40,-.12,.1,0,.11,stone,.01)
B(WX0-.09,WX1+.09,-.15,.12,.68,.73,paint,.012)        # sill
for a,b,c,d in((WX0-.06,WX0+.012,WZ0,WZ1),(WX1-.012,WX1+.06,WZ0,WZ1),(WX0-.06,WX1+.06,WZ1,WZ1+.11)): B(a,b,-.035,.10,c,d,paint,.008)
for z0,z1 in((WZ0,WZ0+.018),(WZ1-.018,WZ1)):B(WX0,WX1,-.02,.03,z0,z1,brass,.004)
for x in(WX0+.012,WX1-.026):B(x,x+.014,-.02,.03,WZ0,WZ1,brass,.004)
gl=B(WX0,WX1,.028,.034,WZ0,WZ1,glassM(),0);gl.visible_shadow=False
# ---- sign letters
SX=-.85 if TALL else -.16
T=text('YOUR JEWISH DAY',.25 if TALL else .40,0,0,FJ+'jost/files/jost-latin-500-normal.woff2',False,.045 if TALL else .075)
flat(T,(SX,-.095,3.47 if TALL else 3.42),1,brassL,.02,.004)
T2=text('BY JEWISH ORIGINAL',.066 if TALL else .088,0,0,FJ+'jost/files/jost-latin-500-normal.woff2',False,.027 if TALL else .036);flat(T2,(SX,-.066,3.235),1,brassL,.006,.001)
gold=M('leafgold','#f0c274',.25,1,emit=1.7*E,ecol='#eeb050')
flat(text('Every date holds a Jewish story',.118 if TALL else .165,0,0,FJ+'libre-baskerville/files/libre-baskerville-latin-400-italic.woff2',False,.004),((WX0+WX1)/2,.020,2.60),1,gold,.0008,0)
# gooseneck lamps
for x in(-2.3,-.87,.55,1.98):
    tube([(x,.0,4.25),(x,-.22,4.42),(x,-.50,4.42),(x,-.60,4.24)],.013,black);lathe([(0,.10),(.035,.10),(.05,.06),(.135,-.045),(.132,-.05),(.045,.05),(0,.055)],(x,-.60,4.16),brass)
    if E:spot((x,-.60,4.13),(x,-.03,3.35),95,120,'#ffc983',.03)
    lathe([(0,-.035),(.024,-.02),(.03,.0),(.02,.03),(0,.04)],(x,-.60,4.13),M('bulb','#ffd9a0',.4,emit=16*E),16)
# ---- door
DY=.32
B(DX0-.04,DX0,-.02,DY+.05,.12,2.86,paint,.004);B(DX1,DX1+.04,-.02,DY+.05,.12,2.86,paint,.004);B(DX0-.04,DX1+.04,-.02,DY+.05,2.80,2.97,paint,.004)
B(DX0-.10,DX1+.10,-.42,DY+.1,0,.12,stone,.014)
B(DX0+.12,DX1-.12,-.34,.22,.12,.135,M('mat','#2b2d33',.95,0,0,200,.6),.004)
for a,b,c,d in((DX0,DX0+.13,.14,2.42),(DX1-.13,DX1,.14,2.42),(DX0,DX1,2.28,2.42),(DX0,DX1,.14,.78)):B(a,b,DY-.03,DY+.03,c,d,paint,.006)
B(DX0,DX1,DY-.04,DY+.04,2.42,2.48,paint,.006);B(DX0+.18,DX1-.18,DY-.045,DY,.27,.66,paint2,.012)
g2=B(DX0+.13,DX1-.13,DY-.004,DY+.004,.78,2.28,glassM(False),0);g2.visible_shadow=False
g3=B(DX0,DX1,DY-.004,DY+.004,2.48,2.80,glassM(False),0);g3.visible_shadow=False
for a,b,c,d in((DX0+.125,DX0+.137,.78,2.28),(DX1-.137,DX1-.125,.78,2.28),(DX0+.13,DX1-.13,.775,.787),(DX0+.13,DX1-.13,2.273,2.285)):B(a,b,DY-.04,DY,c,d,brass,.003)
tube([(DX0+.065,DY-.03,1.0),(DX0+.065,DY-.10,1.02),(DX0+.065,DY-.10,1.38),(DX0+.065,DY-.03,1.40)],.012,brass)
B(DX0+.03,DX1-.03,DY-.036,DY,.15,.25,brass,.003)
cx=(DX0+DX1)/2;ink0=M('ink0','#fff4dc',.5,emit=1.3*E)
flat(text('ברוכים הבאים',.105,0,0),(cx,DY-.007,1.78),1,ink0,.0006,0)
flat(text('COME IN',.062,0,0,FJ+'jost/files/jost-latin-500-normal.woff2',False,.02),(cx,DY-.007,1.66),1,ink0,.0006,0)
# mezuzah on the right post, tilted inward
mz=B(-.013,.013,-.012,.0,-.065,.065,brass,.005);mz.location=(DX1+.075,-.075,1.78);mz.rotation_euler=(0,math.radians(-16),0)
sh=flat(text('ש',.030,0,0),(DX1+.081,-.089,1.79),1,M('ink','#1b2047',.5),.0006,0);sh.rotation_euler=(math.pi/2,0,0)
# ---- interior
wall=M('wall','#33427c',.85,0,0,5,.10,.10);B(-3.1,2.8,3.6,3.7,0,3.2,wall,0);B(-3.15,-3.05,.1,3.7,0,3.2,plaster,0);B(2.75,2.85,.1,3.7,0,3.2,plaster,0);B(-3.1,2.8,.1,3.7,2.99,3.1,cream,0);B(-3.1,2.8,.15,3.7,.05,.10,oakd,0)
B(-3.1,2.8,3.55,3.6,.1,1.0,navyp,.004)
ledge=B(WX0-.02,WX1+.02,.04,.92,.64,.735,oak,.006)
# back shelves with wrapped gifts, books and small framed prints
def gift(x,y,z,w,d,h,m=navyp,r=ribbon,bow=True):
    B(x-w/2,x+w/2,y-d/2,y+d/2,z,z+h,m,.004);t=.10*w;B(x-t/2,x+t/2,y-d/2-.002,y+d/2+.002,z-.001,z+h+.002,r,.0015);B(x-w/2-.002,x+w/2+.002,y-t/2,y+t/2,z-.001,z+h+.002,r,.0015)
    if bow:
        for s in(1,-1):
            tube([(x,y,z+h+.004),(x+s*w*.16,y-.01,z+h+w*.15),(x+s*w*.30,y,z+h+w*.10),(x+s*w*.18,y+.01,z+h+.012),(x,y,z+h+.006)],w*.030,r);tube([(x,y,z+h+.005),(x+s*w*.12,y-w*.14,z+h+.012),(x+s*w*.22,y-d*.45,z+h+.004)],w*.018,r)
        lathe([(0,-.03*w),(.05*w,0),(0,.04*w)],(x,y,z+h+.02*w+.004),r,12)
skyp=M('skyp','#c9d3e6',.6);sandp=M('sandp','#eee0cb',.6);goldp=M('goldp','#d29046',.45,.15);cer=M('cer','#768fb5',.55)
for zi in(1.15,1.72,2.29):
    B(-2.9,2.55,3.22,3.56,zi,zi+.035,oak,.004);x=-2.75
    while x<2.4:
        k=rnd.random();w=rnd.uniform(.16,.30)
        if k<.5:gift(x+w/2,3.38,zi+.035,w,.2,rnd.uniform(.10,.28),rnd.choice([navyp,skyp,sandp,cer]),ribbon,False);x+=w+rnd.uniform(.05,.12)
        elif k<.8:
            for _ in range(rnd.randint(4,8)):
                t=rnd.uniform(.02,.045);B(x,x+t-.002,3.27,3.45,zi+.035,zi+.035+rnd.uniform(.19,.28),rnd.choice([navyp,cer,goldp,sandp,oakd]),.002);x+=t
            x+=.1
        else:lathe([(0,0),(.05,0),(.075,.06),(.06,.14),(.03,.18),(.035,.21),(0,.21)],(x+.08,3.38,zi+.035),rnd.choice([brass,cer,cream]),24);x+=.24
B(-1.1,1.9,1.75,2.35,.1,.98,oak,.01);B(-1.16,1.96,1.70,2.40,.98,1.02,cream,.006);gift(.0,2.02,1.02,.28,.22,.13);gift(1.35,2.05,1.02,.22,.2,.2,skyp)
def leafy(cxy,z0,h,r0,n,lights,cone=True,sz=.03):
    vs=[];fs=[]
    for i in range(n):
        t=nr.random()**1.25;a=nr.random()*2*math.pi;R=(r0*(1-t)**.85+.012)*nr.uniform(.80,1.04);p=np.array([cxy[0]+R*math.cos(a),cxy[1]+R*math.sin(a),z0+h*t]);d=np.array([math.cos(a),math.sin(a),.55])+nr.normal(0,.45,3);d/=np.linalg.norm(d);u=np.cross(d,nr.normal(0,1,3));u/=np.linalg.norm(u);s=sz*nr.uniform(.7,1.3);k=len(vs);vs+=[p-u*s*.0,p+d*s*.5+u*s*.28,p+d*s,p+d*s*.5-u*s*.28];fs.append((k,k+1,k+2,k+3))
    mesh('leafy',vs,fs,M('box','#2f4a2c',.5,0,0,8,0,.4));lathe([(r0*.72,0),(r0*.45,h*.35),(r0*.2,h*.72),(0,h*.96)],(*cxy,z0),M('core','#121a10',1),16)
    bm=M('fairy','#ffca7a',.3,emit=42*E,ecol='#ffb75c')
    for i in range(lights):
        t=(i+.5)/lights;a=i*2.399;R=r0*(1-t)**.85*1.03+.012;lathe([(0,-.006),(.0065,0),(0,.006)],(cxy[0]+R*math.cos(a),cxy[1]+R*math.sin(a),z0+h*t),bm,8)
for px in(-3.42+.12,3.05):
    py=-.42;B(px-.21,px+.21,py-.21,py+.21,0,.44,paint2,.012);B(px-.235,px+.235,py-.235,py+.235,.42,.47,paint,.008);leafy((px,py),.47,1.25,.235,9000,70)
# ---- prints
def framed(tex,cx,cy,zb,w,ang,fm):
    h=w*1.5;f=.030;e=bpy.data.objects.new('e',None);link(e);e.location=(cx,cy,zb);e.rotation_euler=(math.radians(-1.5),0,math.radians(ang));o=[]
    for a,b,c,d in((-w/2-f,w/2+f,-f,0),(-w/2-f,w/2+f,h,h+f),(-w/2-f,-w/2,0,h),(w/2,w/2+f,0,h)):o.append(B(a,b,-.018,.018,c,d,fm,.005))
    me=bpy.data.meshes.new('p');me.from_pydata([(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',q) for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)])];me.materials.append(texM(tex));p=link(bpy.data.objects.new('p',me));o.append(p);o.append(B(-w/2-.01,w/2+.01,.004,.012,-.01,h+.01,oakd,0))
    o+=[tube([(s*w*.36,.0,h+f),(s*w*.36,.0,3.0-zb)],.0022,brass) for s in(1,-1)]
    # brass picture light
    o+=[tube([(0,.0,h+f),(0,-.06,h+f+.07),(0,-.15,h+f+.055)],.006,brass),tube([(-w*.24,-.15,h+f+.05),(w*.24,-.15,h+f+.05)],.016,brass)]
    for q in o:q.parent=e
    if E:
        d=bpy.data.lights.new('pl','AREA');d.shape='RECTANGLE';d.size=w*.46;d.size_y=.02;d.energy=3.2*w/.76;d.color=lin('#ffd9a6')[:3];d.spread=math.radians(150);l=link(bpy.data.objects.new('pl',d));l.parent=e;l.location=(0,-.155,h+f+.03);l.rotation_euler=(math.radians(28),0,0);l.visible_camera=False
        l2=area((cx,-.0+.10,2.80),(cx,cy,zb+h*.5),5.5,.3,.06,'#ffe0b4')
    return e
P='/home/claude/shop/out/print_'
if TALL:framed(P+'maya.png',-.85,.44,.90,.94,0,brass);framed(P+'noa.png',-1.77,.60,1.12,.60,9,oak);framed(P+'ari.png',.07,.60,1.12,.60,-9,black)
else:framed(P+'maya.png',-.85,.44,.86,1.0,0,brass);framed(P+'noa.png',-2.08,.52,1.02,.74,8,oak);framed(P+'ari.png',.38,.52,1.02,.74,-8,black)
# window ledge still life
def candle(x,y,hh,hs=1):
    hh*=1.35;hs*=1.3;z=.735;lathe([(0,0),(.055,0),(.058,.008),(.03,.022),(.012,.04),(.017,.06),(.011,.075),(.010,hh-.05),(.017,hh-.035),(.011,hh-.022),(.028,hh-.006),(.028,hh),(0,hh)],(x,y,z),brass,32);lathe([(0,0),(.0115,0),(.0115,.155*hs),(.010,.16*hs),(0,.156*hs)],(x,y,z+hh),wax,20)
    zt=z+hh+.16*hs;tube([(x,y,zt-.004),(x+.001,y,zt+.010)],.0011,black)
    fl=M('flame','#ffb04a',.5,emit=(0 if base else 48)*(0 if group.startswith('car') else 1),ecol='#ff9a3a');fc=lathe([(0,0),(.0075,.008),(.0098,.020),(.0072,.040),(.0032,.059),(0,.072)],(x,y,zt+.004),fl,16);fc.visible_shadow=False
    if base or group.startswith('car'):fc.hide_render=True
    if group=='candle':
        d=bpy.data.lights.new('c','POINT');d.energy=7;d.color=(1,.50,.17);d.shadow_soft_size=.012;l=link(bpy.data.objects.new('c',d));l.location=(x,y,zt+.022);l.visible_camera=False
CAND=[(-1.95,.18,.15,1),(-.02,.18,.15,1)] if TALL else [(-2.60,.16,.19,1),(-2.38,.20,.15,.9)]
for c in CAND:candle(*c)
def pome(x,y,z,r,a=0):
    n=30;v=[];pr=[(0,-.98),(.35,-.93),(.72,-.68),(.96,-.25),(1,.1),(.9,.48),(.66,.76),(.34,.92),(.22,.98),(.20,1.12),(.30,1.32),(.22,1.30),(.13,1.08),(0,1.02)]
    o=lathe([(p[0]*r,p[1]*r) for p in pr],(0,0,0),pomm,n);o.location=(x,y,z+r*.95);o.rotation_euler=(a,a*.6,a*2)
    for q in o.data.vertices:
        t=math.atan2(q.co.y,q.co.x);k=1+.035*math.cos(6*t);
        if q.co.z>r*1.1:k=1+.35*math.cos(6*t)
        q.co.x*=k;q.co.y*=k
PX=0 if not TALL else .02
lathe([(0,.006),(.05,.006),(.055,0),(.06,.012),(.12,.05),(.165,.10),(.170,.104),(.160,.102),(.11,.06),(0,.022)],(-1.52+PX,.20,.735),brass,48)
for p in((-1.56,.18,.775,.050,.3),(-1.45,.20,.775,.052,-.4),(-1.52,.27,.78,.048,.9),(-1.50,.19,.855,.047,.5)):pome(*p)
pome(-1.27,.17,.735,.050,.45)
GX=-.42 if TALL else .72
gift(GX,.22,.735,.34,.24,.12);gift(GX+.02,.22,.855,.22,.17,.08,skyp)
if not TALL:gift(.42,.17,.735,.17,.13,.08,sandp)
# small card
cd=B(-.12,.12,-.001,.001,0,.085,cream,0);cd.location=(-.86,.16,.738);cd.rotation_euler=(math.radians(-14),0,0)
t=flat(text('Made for one person, on one day.',.0135,0,0,FJ+'libre-baskerville/files/libre-baskerville-latin-400-italic.woff2',False),(-.86,.1665,.738),1,M('ink2','#2e3460',.6),.0002,0);t.rotation_euler=(math.radians(76),0,0);t.location=(-.86,.148,.775)
# string of warm lights along the top of the window
bm=M('fairy2','#ffca7a',.3,emit=55*E,ecol='#ffbc66')
pts=[]
for i in range(39):
    x=WX0+.05+i*(WX1-WX0-.1)/38;z=2.83-.045*abs(math.sin(i*math.pi/6.33));pts.append((x,.10,z));lathe([(0,-.012),(.007,-.004),(.006,.006),(0,.01)],(x,.10,z-.012),bm,10)
tube(pts,.0018,black)
if E:
    area((-.3,2.0,2.95),(-.3,2.0,0),105,3.6,1.6,'#ffcf94');area((-.85,.75,2.9),(-.85,.5,.8),30,3.2,.25,'#ffd7a3');area((1.92,1.2,2.9),(1.92,1.0,0),26,.8,.8,'#ffcf94')
    area((-.85,.10,2.80),(-.85,.22,.74),14,3.4,.05,'#ffd9a6')
    for x in(-1.6,-.2,1.2):
        lathe([(0,.16),(.02,.16),(.03,.12),(.13,.0),(.125,-.005),(.02,.10),(0,.11)],(x,1.9,2.2),brass);tube([(x,1.9,2.36),(x,1.9,3.0)],.004,black);lathe([(0,-.03),(.03,0),(0,.035)],(x,1.9,2.21),M('b2','#ffd9a0',.4,emit=22),16)
# ---- snow lying on things
def drift(x0,x1,y0,y1,z,h,seed,nx=180,ny=22):
    g=np.random.default_rng(seed);ph=g.uniform(0,9,12);v=[];f=[]
    for j in range(ny):
        for i in range(nx):
            u,w=i/(nx-1),j/(ny-1);x=x0+u*(x1-x0);y=y0+w*(y1-y0);n=sum(math.sin(x*(3+2.3*k)+ph[k]+y*(4+k*3))*(.5/(1+k)) for k in range(7))
            e=min(1,8*min(u,1-u)*(x1-x0)/.6)*(math.sin(math.pi*min(1,max(0,w)))**.55);v.append((x,y+.012*math.sin(x*17+ph[8])+.010*math.sin(x*41+ph[9]),z-.004+max(0,h*e*(.75+.33*n))))
    for j in range(ny-1):
        for i in range(nx-1):a=j*nx+i;f.append((a,a+1,a+nx+1,a+nx))
    mesh('sn',v,f,snow,True)
drift(-3.24,2.92,-.27,.02,4.12,.055,1);drift(WX0-.08,WX1+.08,-.145,-.04,.73,.026,2);drift(-3.1,1.36,-.42,-.10,0,.075,3);drift(2.5,5,-.5,.02,0,.10,4);drift(-6,-3.0,-.55,.02,0,.11,5)
drift(-7,7,-3.35,-2.75,.0,.10,6,420,30)
for px in(-3.30,3.05):drift(px-.225,px+.225,-.42-.225,-.42+.225,.468,.03,8,40,20)
# ---- pavement
for i in range(-6,7):
    for j in range(2):
        x=i*1.5+.35;y=-1.62*j;B(x+.006,x+1.494,y-1.614,y-.0-.0,-.12,0,walk,.006)
B(-10,10,-3.42,-3.25,-.2,.0,stone,.02);B(-12,12,-14,-3.42,-.3,-.14,road,0);B(-10,10,-3.3,.3,-.2,-.035,M('grout','#2c2b2b',.9),0)
# hydrant
hx,hy=-3.5,-1.40;hm=M('hyd','#23262e',.42,.2,.12,22,.25,.12);hs=M('hyds','#b9bcc4',.38,.7,.1,22,.2,.1)
lathe([(0,0),(.13,0),(.13,.04),(.09,.05),(.085,.10),(.085,.46),(.11,.47),(.11,.51),(.09,.52)],(hx,hy,0),hm);lathe([(.092,.52),(.092,.56),(.075,.62),(.04,.655),(.025,.66),(.025,.70),(0,.70)],(hx,hy,0),hs)
for a in(0,math.pi,-math.pi/2):
    o=lathe([(0,0),(.045,0),(.045,.05),(.058,.055),(.058,.085),(.02,.09),(.02,.11),(0,.11)],(0,0,.0),hs,20);o.rotation_euler=(0,math.pi/2,a);o.location=(hx+.07*math.cos(a),hy+.07*math.sin(a),.40)
drift(hx-.08,hx+.08,hy-.08,hy+.08,.645,.055,9,24,20)
# ---- the street behind us, seen only in reflections
def facadeM(seed):
    m=bpy.data.materials.new('city');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear();im=bpy.data.images.new(f'c{seed}',256,256,float_buffer=True);g=np.random.default_rng(seed);a=np.zeros((256,256,4),np.float32);a[...,:3]=(.010,.013,.026);a[...,3]=1
    for y in range(6,250,14):
        for x in range(5,250,11):
            if g.random()<.5:c=[(1,.62,.28),(1,.75,.45),(.75,.85,1)][g.choice(3,p=[.55,.35,.1])];a[y:y+8,x:x+6,:3]=np.array(c)*g.uniform(.25,1.6)
    im.pixels.foreach_set(a.ravel());t=n.new('ShaderNodeTexImage');t.image=im;t.interpolation='Closest';e=n.new('ShaderNodeEmission');e.inputs[1].default_value=.9*E;o=n.new('ShaderNodeOutputMaterial');l.new(t.outputs[0],e.inputs[0]);l.new(e.outputs[0],o.inputs[0]);return m
x=-26;k=0
while x<26:
    w=rnd.uniform(6,10);h=rnd.uniform(12,28);me=bpy.data.meshes.new('c');me.from_pydata([(x,-19,-.2),(x+w,-19,-.2),(x+w,-19,h),(x,-19,h)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for i,q in enumerate([(0,0),(w/13,0),(w/13,h/13),(0,h/13)]):uv.data[i].uv=q
    me.materials.append(facadeM(k));link(bpy.data.objects.new('c',me));x+=w;k+=1
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=lin('#5b7cc4');bg.inputs[1].default_value=.42*E
if E:
    area((-3,-9,8),(0,0,1.5),420,9,5,'#8fb0f0').visible_glossy=False;spot((5.2,-3.6,5.6),(3.2,-.6,.4),420,75,'#ffb46a',.12)   # sky fill, street lamp
if group.startswith('car'):
    x=float(group.split(':')[1])
    for dx in(-.62,.62):
        spot((x+dx,-6.2,.62),(x+dx*1.4-2.2,0,.75),900,58,'#ffe2b0',.09,.9)
        lathe([(0,-.09),(.09,0),(0,.09)],(x+dx,-6.2,.62),M('hl','#ffe2b0',.4,emit=260),16)
    area((x+1.9,-6.0,1.75),(x+1.9,-3,0),34,.6,.2,'#ffc53a')
# ---- camera
cam=bpy.data.cameras.new('c');co=link(bpy.data.objects.new('c',cam));S.camera=co;cam.sensor_fit='HORIZONTAL';cam.sensor_width=36
r=S.render
if view=='wide':d,wd,x0,lo,hi=7.4,8.9,-.38,-.62,4.38;asp=9/16
else:d,wd,x0,lo,hi=7.4,3.45,-.85,-.85,0;asp=16/9
cam.lens=36*d/wd;co.location=(x0-(0.35 if view=='wide' else 0),-d,1.55);tgt=V((x0-(.15 if view=='wide' else 0),0,1.55));r.resolution_x=W;r.resolution_y=round(W*asp);cam.shift_y=(lo+wd*asp/2-1.55)/wd
co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
cam.dof.use_dof=True;cam.dof.focus_distance=abs(co.location.y)+.35;cam.dof.aperture_fstop=2.2
C=S.cycles;r.engine='CYCLES';C.device='CPU';C.samples=spp;C.use_adaptive_sampling=True;C.adaptive_threshold=.02;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=7;C.diffuse_bounces=3;C.glossy_bounces=3;C.transparent_max_bounces=12;C.transmission_bounces=2;C.sample_clamp_indirect=4;C.caustics_reflective=False;C.caustics_refractive=False;C.use_light_tree=True
r.filepath=out;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='16';r.image_settings.color_mode='RGB'
if '--info' in sys.argv:
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update()
    for nme,p in dict(maya0=(-1.38,.44,2.39),maya1=(-.32,.44,.83),noa0=(-2.48,.52,2.16),noa1=(-1.68,.52,.99),ari0=(-.02,.52,2.16),ari1=(.78,.52,.99),door0=(DX0,.3,2.45),door1=(DX1,.3,.14),**{f'f{i}':(c[0],c[1],.735+c[2]*1.35+.16*c[3]*1.3+.03) for i,c in enumerate(CAND)},sign0=(-3,0,3.9),sign1=(2.7,0,3.1)).items():q=wc(S,co,V(p));print('PT',view,nme,round(q.x,4),round(1-q.y,4))
t=time.time();bpy.ops.render.render(write_still=True);print('RENDER',view,group,round(time.time()-t))
