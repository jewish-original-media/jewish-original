# usage: view group width spp out [--pose p] ; groups: lamp candle sky sunm sund mask
import sys,math
view,group,W_,spp_,out_=sys.argv[1:6];GRP=group
POSE=float(sys.argv[sys.argv.index('--pose')+1]) if '--pose' in sys.argv else 0
INFO='--info' in sys.argv;NOG='--nogob' in sys.argv;sys_argv=list(sys.argv)
sys.argv=['x',view,{'lamp':'base','candle':'candle'}.get(group,'car:none'),W_,spp_,out_]
src=open('/home/claude/shop/shop.py').read();exec(src[:src.index('# ---- facade')])
if GRP!='candle':group=GRP
from shapely.geometry import Polygon,box
from shapely import affinity as AF
from shapely.ops import unary_union as UU
import colorsys
def cut(a,b):
    i=src.index(a);return src[i:src.index(b,i)]
LAMP=group=='lamp'
wood=M('wood','#8a5c36',.55,0,.12,7,.25,.3);terra=M('terra','#b0633d',.8,0,.1,14,.3,.18);iron=M('iron','#1a1b20',.5,.7,.1,40,.25,.1)
# ---- Jerusalem stone
STC=['#e3cfae','#d8c09a','#e9d9bd','#cfb48c','#dfc8a6','#d6b796','#e6d0ab']
def stoneM(i,c,rough=.86,bump=.75,sc=11):
    m=M(f'st{i}',c,rough,0,0,sc,bump,.13);n=m.node_tree.nodes;l=m.node_tree.links
    for q in n:
        if q.type=='BUMP':q.inputs['Distance'].default_value=.022;bu=q
    # pecked chisel marks over the rough face
    co=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=46;l.new(co.outputs['Object'],v.inputs['Vector']);b2=n.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.35;b2.inputs['Distance'].default_value=.010;l.new(v.outputs['Distance'],b2.inputs['Height']);l.new(bu.outputs['Normal'],b2.inputs['Normal']);l.new(b2.outputs['Normal'],n['Principled BSDF'].inputs['Normal']);return m
ST=[stoneM(i,c) for i,c in enumerate(STC)];DR=[stoneM(20+i,c,.8,.35,16) for i,c in enumerate(['#e8d8bb','#dfcaa6','#e4d2b2'])]
mortar=M('mortar','#a08c70',.95,0,0,30,.4,.15)
def segarch(cx,hw,z0,zs,rise,n=40):
    R=(hw*hw+rise*rise)/(2*rise);cz=zs+rise-R;a=math.asin(min(1,hw/R)) if rise<=hw else math.pi/2
    return Polygon([(cx-hw,z0)]+[(cx+R*math.sin(t),cz+R*math.cos(t)) for t in np.linspace(-a,a,n)]+[(cx+hw,z0)]),(cx,cz,R,a)
WC,WHW=-.85,1.93;Wo,wa=segarch(WC,WHW,.70,2.45,.80);DC=1.92;Do,da=segarch(DC,.56,-.2,2.40,.5)
NC=-4.05;No,na=segarch(NC,.62,-.2,2.05,.55)      # the neighbour's blue door
OPEN=UU([Wo,Do,No])
def slab(g,y,th,m,bev=.012):
    c=bpy.data.curves.new('sl','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=th/2;c.bevel_depth=bev;c.bevel_resolution=1
    for p in polys(g):
        if p.area<.0015:continue
        p=p.buffer(-bev)
        for q in polys(p):
            for r in[q.exterior]+list(q.interiors):
                k=list(r.coords)[:-1];s=c.splines.new('POLY');s.points.add(len(k)-1)
                for i,(a,b) in enumerate(k):s.points[i].co=(a,b,0,1)
                s.use_cyclic_u=True
    c.materials.append(m);o=link(bpy.data.objects.new('sl',c));o.rotation_euler=(math.pi/2,0,0);o.location=(0,y,0);return o
slab(box(-9,-.3,9,9).difference(OPEN.buffer(.0)),.19,.30,mortar,0)
VR=.30
def vous(info,z0,n,w=VR):
    cx,cz,R,a=info;o=[]
    for i in range(n):
        t0,t1=-a+2*a*i/n,-a+2*a*(i+1)/n;g=.0035/R;t0+=g;t1-=g;k=w*(1.22 if i==n//2 else 1)
        ts=np.linspace(t0,t1,6);o.append(Polygon([(cx+R*math.sin(t),cz+R*math.cos(t)) for t in ts]+[(cx+(R+k)*math.sin(t),cz+(R+k)*math.cos(t)) for t in ts[::-1]]))
    return o
RINGS=[]
for info,n in((wa,15),(da,9),(na,9)):
    for i,g in enumerate(vous(info,0,n)):
        if RINGS:g=g.difference(UU(RINGS).buffer(.006))
        slab(g,.055+ (-.022 if i==n//2 else 0),.17,rnd.choice(DR),.010);RINGS.append(g)
# dressed jamb stones
def jambs(x0,x1,z0,z1,seed,tooth=.10):
    r=random.Random(seed);z=z0
    while z<z1-.02:
        h=min(r.uniform(.24,.36),z1-z);h=z1-z if z1-z-h<.12 else h;e=r.choice([0,tooth]);g=box(x0-(e if x0<x1 and seed%2 else 0),z+.004,x1+(e if not seed%2 else 0),z+h-.004);slab(g,.06,.17,r.choice(DR),.010);RINGS.append(g);z+=h
jambs(WC-WHW-.24,WC-WHW,.0,2.45,1);jambs(WC+WHW,DC-.56,.0,2.42,2,0);jambs(DC+.56,DC+.80,.0,2.40,6);jambs(NC+.62,NC+.84,.0,2.05,8);jambs(NC-.84,NC-.62,0,2.05,3)
RU=UU(RINGS).buffer(.006)
z=0;row=0;gN=np.random.default_rng(3)
while z<6.6:
    h=rnd.choice([.25,.28,.31,.34]);x=-7.2-rnd.random()*.5
    while x<7:
        w=rnd.uniform(.30,.78);bx=box(x+.005,z+.005,x+w-.005,z+h-.005);g=bx.difference(OPEN).difference(RU)
        if g.area>.012:
            if g.area>bx.area*.999:
                nx,nz=max(4,int(w/.045)),max(4,int(h/.045));v=[];f=[];pro=rnd.uniform(.018,.055)
                for j in range(nz+1):
                    for i in range(nx+1):
                        u,q=i/nx,j/nz;ed=min(u*w,(1-u)*w,q*h,(1-q)*h);v.append((x+.005+u*(w-.01),.03-pro*min(1,ed/.035)**.6-(gN.normal(0,.0065) if ed>.02 else 0),z+.005+q*(h-.01)))
                for j in range(nz):
                    for i in range(nx):a=j*(nx+1)+i;f.append((a,a+1,a+nx+2,a+nx+1))
                mesh('blk',v,f,rnd.choice(ST),True);slab(bx,.10,.14,ST[0],.0)
            else:slab(g,.07,.15,rnd.choice(ST),.012)
        x+=w
    z+=h
# ---- window joinery in the arch
Wi=segarch(WC,WHW,.70,2.45,.80)[0]
fr=Wi.difference(Wi.buffer(-.085));slab(fr,.10,.12,paint,.008);slab(Wi.buffer(-.085).difference(Wi.buffer(-.10)),.075,.05,brass,.003)
sill=B(WC-WHW-.12,WC+WHW+.12,-.17,.16,.62,.70,DR[0],.014)
gm=glassM(False)
o=slab(Wi.buffer(-.09),.105,.006,gm,0);o.visible_shadow=False
# ---- sign board, bilingual like the shops around it
SX=-.85 if TALL else -.30;SW=1.52 if TALL else 2.62;S0,S1=3.46,4.16
B(SX-SW,SX+SW,-.13,.02,S0,S1,paint,.012);B(SX-SW+.05,SX+SW-.05,-.142,-.12,S0+.05,S1-.05,paint2,.006)
for a,b,c,d in((SX-SW+.035,SX+SW-.035,S0+.035,S0+.047),(SX-SW+.035,SX+SW-.035,S1-.047,S1-.035),(SX-SW+.035,SX-SW+.047,S0+.035,S1-.035),(SX+SW-.047,SX+SW-.035,S0+.035,S1-.035)):B(a,b,-.15,-.13,c,d,brass,.003)
JO=FJ if 'FJ' in globals() else '/home/claude/print-mockups/node_modules/@fontsource/';FJ=JO;JF=FJ+'jost/files/jost-latin-500-normal.woff2'
flat(text('YOUR JEWISH DAY',.245 if TALL else .355,0,0,JF,False,.044 if TALL else .066),(SX,-.165,3.80 if TALL else 3.775),1,brassL,.016,.004)
flat(text('היום היהודי שלך',.155 if TALL else .175,0,0),(SX,-.150,3.58 if TALL else 3.560),1,brassL,.007,.0015)
gold=M('leafgold','#f0c274',.25,1,emit=1.7*E,ecol='#eeb050')
if not LAMP:gold=M('leafgold2','#f3d08a',.35,.2)
flat(text('Every date holds a Jewish story',.118 if TALL else .150,0,0,FJ+'libre-baskerville/files/libre-baskerville-latin-400-italic.woff2',False,.004),(WC,.095,2.64),1,gold,.0008,0)
# iron wall lanterns
def sconce(x,z):
    tube([(x,.0,z+.30),(x,-.16,z+.40),(x,-.30,z+.36),(x,-.30,z+.27)],.012,iron);B(x-.03,x+.03,-.02,.03,z+.18,z+.42,iron,.004)
    for sx in(-1,1):
        for sy in(-1,1):tube([(x+sx*.052,-.30+sy*.052,z),(x+sx*.080,-.30+sy*.080,z+.22)],.006,iron)
    B(x-.062,x+.062,-.362,-.238,z-.02,z,iron,.004);lathe([(.125,.215),(.125,.225),(.06,.275),(.018,.30),(0,.31)],(x,-.30,z),iron,4,False)
    lathe([(0,.03),(.024,.05),(.028,.09),(.012,.135),(0,.14)],(x,-.30,z),M('bb','#ffcf8a',.4,emit=34*E),14)
    if LAMP:
        d=bpy.data.lights.new('p','POINT');d.energy=26;d.color=lin('#ffb566')[:3];d.shadow_soft_size=.03;l=link(bpy.data.objects.new('p',d));l.location=(x,-.30,z+.09);l.visible_camera=False
for x in((-2.55,.85) if TALL else (-3.28,2.72)):sconce(x,2.92 if TALL else 2.98)
# ---- door and mezuzah (kept from the first shop)
WX0,WX1,WZ0,WZ1=-2.75,1.05,.72,2.86;DX0,DX1=1.42,2.42
exec(cut("DY=.32","B(DX0-.04,DX0"));DY=.22
d=cut("for a,b,c,d in((DX0,DX0+.13,.14,2.42)","# mezuzah");exec("\n".join(l for l in d.split("\n") if not l.startswith("g3=")).replace("B(DX0,DX1,DY-.04,DY+.04,2.42,2.48,paint,.006);",""))
Di=segarch(DC,.56,2.38,2.40,.5)[0];slab(Di.difference(Di.buffer(-.055)),DY,.07,paint,.006);o=slab(Di.buffer(-.05),DY,.006,gm,0);o.visible_shadow=False
for t in(-.55,0,.55):tube([(DC,DY-.02,2.42),(DC+.42*math.sin(t),DY-.02,2.42+.42*math.cos(t))],.008,brass)
B(DX0-.06,DX0,DY-.05,DY+.05,.1,2.42,paint,.004);B(DX1,DX1+.06,DY-.05,DY+.05,.1,2.42,paint,.004)
B(DC-.72,DC+.72,-.40,.4,-.02,.12,DR[1],.018);B(DX0+.12,DX1-.12,-.30,.10,.12,.135,M('mat','#7a4a30',.95,0,0,200,.6,.2),.004)
mz=B(-.014,.014,-.012,.0,-.075,.075,brass,.005);mz.location=(DC+.63,-.045,1.66);mz.rotation_euler=(0,math.radians(-16),0)
s_=flat(text('ש',.034,0,0),(DC+.637,-.060,1.668),1,M('ink','#1b2047',.5),.0006,0)
# hand painted house tile, 18
tl=M('tile','#f3efe4',.12,0,0,30,.02,.02,coat=.8);tb=M('tblue','#1f4fa0',.15,coat=.8);tx,tz=(-3.11,1.86) if not TALL else (1.2,1.9)
B(tx-.115,tx+.115,-.055,.0,tz-.15,tz+.15,tl,.005);TF=lambda g:flat(g,(tx,-.0565,tz),1,tb,.0006,0)
TF(box(-.108,-.143,.108,.143).difference(box(-.100,-.135,.100,.135)));TF(text('18',.105,0,-.005,JF,False,.004));TF(text('חי',.080,0,-.098));TF(UU([AF.translate(AF.rotate(leaf(0,0,.034,.014,a,False),0),0,.095) for a in range(0,360,45)]))
# ---- interior: stone vault, navy shelves
vaultM=stoneM(40,'#e2cda9',.9,.3,14)
v=[];f=[];n=40
for j,y in enumerate((.36,3.7)):
    for i in range(n+1):
        t=math.pi*i/n;v.append((-.25+3.0*math.cos(t),y,1.95+1.35*math.sin(t)))
for i in range(n):f.append((i,i+1,n+2+i,n+1+i))
mesh('vault',v,f,vaultM,True)
B(-3.30,-3.2,.3,3.7,0,2.1,vaultM,0);B(2.72,2.82,.3,3.7,0,2.1,vaultM,0);B(-3.3,2.8,3.6,3.7,0,3.4,vaultM,0);B(-3.2,2.8,.3,3.7,.05,.10,oakd,0)
wall=M('wall','#33427c',.85,0,0,5,.10,.10);slab(segarch(-.25,2.75,.1,1.9,1.1)[0],3.57,.05,wall,.004)
B(-3.0,2.6,3.55,3.58,.1,1.0,navyp,.004);B(-3.0,2.75,.17,.92,.64,.735,oak,.006)
exec(cut("def gift(","def leafy("))
exec(cut("# ---- prints","P='/home").replace("3.0-zb","2.95-zb"));P='/home/claude/shop/out/print_'
yo=.10
exec(cut("if TALL:framed","# window ledge").replace(",.44,",",.50,").replace(",.52,",",.56,"))
exec(cut("def candle(","CAND="));CAND=[(-1.95,.27,.15,1),(-.02,.27,.15,1)] if TALL else [(-2.48,.25,.17,1),(-2.30,.29,.135,.9)]
for c in CAND:candle(*c)
exec(cut("def pome(","PX=0"));PX=-.04 if not TALL else .02
i=src.index("PX=0 if not TALL");exec(src[i:src.index("GX=",i)].split("\n",1)[1].replace(",.20,.735)",",.32,.735)").replace(",.18,.775",",.30,.775").replace(",.20,.775",",.32,.775").replace(",.27,.78,",",.38,.78,").replace(",.19,.855",",.31,.855").replace("pome(-1.27,.17","pome(-1.29,.29"))
GX=-.42 if TALL else .55;gift(GX,.36,.735,.34,.24,.12);gift(GX+.02,.36,.855,.22,.17,.08,skyp)
pts=[]
bm=M('fairy2','#ffca7a',.3,emit=50*E,ecol='#ffbc66');ar=list(segarch(WC,WHW-.13,.75,2.45,.70,60)[0].exterior.coords)[1:60]
for k in range(0,59,2):p=(ar[k][0],.16,ar[k][1]-.012);lathe([(0,-.012),(.007,-.004),(.006,.006),(0,.01)],p,bm,10)
tube([(a,.16,b) for a,b in ar[::4]],.0018,black)
if LAMP:
    area((-.3,2.0,3.05),(-.3,2.0,0),120,3.4,1.4,'#ffcf94');area((-.85,.75,2.95),(-.85,.55,.8),30,2.8,.25,'#ffd7a3');area((1.92,1.2,2.6),(1.92,1.0,0),24,.8,.8,'#ffcf94');area((-.85,.20,2.78),(-.85,.32,.74),13,2.6,.05,'#ffd9a6')
for x in(-1.6,-.2,1.2):lathe([(0,.16),(.02,.16),(.03,.12),(.13,.0),(.125,-.005),(.02,.10),(0,.11)],(x,1.9,2.2),brass);tube([(x,1.9,2.36),(x,1.9,3.2)],.004,black);lathe([(0,-.03),(.03,0),(0,.035)],(x,1.9,2.21),M('b2','#ffd9a0',.4,emit=22*E),16)
# ---- old blue door next door
bl=M('bl','#3f77a8',.6,0,.12,9,.25,.28);Ni=segarch(NC,.62,.0,2.05,.55)[0]
slab(Ni,.17,.05,bl,.004)
for k in range(1,8):B(NC-.62+k*.155-.004,NC-.62+k*.155+.004,.135,.15,.02,2.45,iron,0)
for z in(.45,1.75):B(NC-.55,NC+.55,.128,.145,z,z+.06,iron,.004)
for z in(.48,1.78):
    for k in range(8):lathe([(0,-.012),(.013,0),(0,.004)],(NC-.5+k*.143,.127,z),iron,10)
# ---- spice stall
SY=-1.02;sx0,sx1=-4.75,-3.22
if not TALL:
    B(sx0,sx1,SY,-.22,.50,.56,wood,.008);[B(a,a+.06,b,b+.06,0,.5,wood,.006) for a in(sx0+.04,sx1-.10) for b in(SY+.04,-.30)]
    B(sx0,sx1,SY-.012,SY+.012,.34,.52,wood,.006)
    SP=['#d9971f','#a8321c','#6d1a22','#66702f','#c9702a','#7a4a28','#e0bd5a','#b0506a']
    k=0
    for j,(y,z) in enumerate(((SY+.17,.565),(SY+.50,.66))):
        B(sx0+.02,sx1-.02,y-.17,y+.17,.55,z,wood,.004)
        for i in range(4):
            x=sx0+.21+i*.365;R=.150;lathe([(0,0),(R*.8,0),(R,.075),(R*1.03,.08),(R*.97,.075),(R*.8,.03),(0,.03)],(x,y,z),brass if (i+j)%2 else iron,36)
            c=SP[k];k+=1;hh=.17;o=lathe([(R*.96,.058),(R*.66,.058+hh*.34),(R*.34,.058+hh*.72),(R*.1,.058+hh*.96),(0,.06+hh)],(0,0,0),M('sp'+c,c,.97,0,0,120,.9,.3),48);o.location=(x,y,z)
            B(x-.045,x+.045,y-.03,y-.027,z+.15,z+.215,cream,.001) if j==1 else 0
    burl=M('burl','#b79a6c',.95,0,0,150,.8,.2)
    for x,c in((-4.42,'#8c5a2e'),(-3.93,'#e4d3a6'),(-3.45,'#9e2a24')):
        lathe([(0,0),(.17,0),(.20,.06),(.195,.24),(.20,.30),(.215,.33),(.205,.36),(.175,.335),(.17,.30),(0,.30)],(x,SY-.24,0),burl,28);o=lathe([(.175,.30),(.12,.345),(.05,.375),(0,.38)],(0,0,0),M('sk'+c,c,.9,0,0,70,1,.35),32);o.location=(x,SY-.24,0)
# ---- mosaic glass lanterns
def mosaic(i,cols):
    m=bpy.data.materials.new(f'mos{i}');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];co=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=30;l.new(co.outputs['Object'],v.inputs['Vector']);sp=n.new('ShaderNodeSeparateColor');l.new(v.outputs['Color'],sp.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';e=r.color_ramp.elements;e[0].color=lin(cols[0]);e[1].position=1/len(cols);e[1].color=lin(cols[1])
    for k in range(2,len(cols)):q=e.new(k/len(cols));q.color=lin(cols[k])
    l.new(sp.outputs[0],r.inputs['Fac']);v2=n.new('ShaderNodeTexVoronoi');v2.feature='DISTANCE_TO_EDGE';v2.inputs['Scale'].default_value=30;l.new(co.outputs['Object'],v2.inputs['Vector']);g=n.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.045;l.new(v2.outputs[0],g.inputs[0]);mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(.03,.02,.015,1);l.new(g.outputs[0],mx.inputs['Factor']);l.new(r.outputs['Color'],mx.inputs[7]);l.new(mx.outputs[2],b.inputs['Base Color']);l.new(mx.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=2.3*E;b.inputs['Roughness'].default_value=.12;return m
PAL=[['#1d4fa8','#5fb4e8','#f3e2b0','#1d4fa8','#d98a2e'],['#c0341f','#f0a63a','#f3e2b0','#8c1f2a','#f0a63a'],['#1b8f8a','#8fd6c4','#f3e2b0','#1f5fa8','#e8b64a'],['#7a2f7e','#d8648a','#f3e2b0','#e8a83c','#3c4fa8']]
def lantern(x,y,z,R,i,col):
    pr=[(R*math.sin(t),R*1.08*-math.cos(t)) for t in np.linspace(.25,math.pi-.45,16)];o=lathe(pr,(0,0,0),mosaic(i,PAL[i%4]),36);o.location=(x,y,z)
    lathe([(R*.46,R*.96),(R*.5,R*1.0),(R*.30,R*1.22),(R*.12,R*1.45),(R*.05,R*1.6),(0,R*1.6)],(x,y,z),brass,24);lathe([(0,-R*1.42),(R*.05,-R*1.35),(R*.16,-R*1.12),(R*.28,-R*1.04),(0,-R*1.0)],(x,y,z),brass,20);tube([(x,y,z+R*1.55),(x,y,5.2)],.0045,brass)
    if LAMP:
        d=bpy.data.lights.new('p','POINT');d.energy=6*R/.12;d.color=lin(col)[:3];d.shadow_soft_size=R;l=link(bpy.data.objects.new('p',d));l.location=(x,y-.02,z);l.visible_camera=False;l.data.use_shadow=False
LN=[(-4.35,-.85,2.78,.135),(-3.92,-.62,2.42,.105),(-3.62,-.95,2.95,.12),(3.28,-.75,3.12,.11)] if not TALL else []
for i,(x,y,z,R) in enumerate(LN):lantern(x,y,z,R,i,['#ffcf9a','#ffa66a','#d6f0d8','#ffb7a0'][i%4])
# ---- plants: olive tree in a jar, bougainvillea over the arch
FOL=[]
def leaves(name,P_,D,szs,cols,shape=.30,up=.2):
    """quads split over a few materials so the colour varies"""
    k=len(cols);vs=[[] for _ in cols];fs=[[] for _ in cols]
    for p,d,s in zip(P_,D,szs):
        j=int(nr.integers(k));d=d/np.linalg.norm(d);u=np.cross(d,nr.normal(0,1,3));u/=np.linalg.norm(u)+1e-9;w=np.cross(u,d);n0=len(vs[j]);vs[j]+=[p,p+d*s*.45+u*s*shape+w*s*.08,p+d*s,p+d*s*.45-u*s*shape+w*s*.08];fs[j].append((n0,n0+1,n0+2,n0+3))
    for j,c in enumerate(cols):
        m=M(name+str(j),c,.55);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Subsurface Weight'].default_value=.0;b.inputs['Transmission Weight'].default_value=0
        FOL.append(mesh(name,vs[j],fs[j],m))
px,py=(3.42,-.55)
if not TALL:
    lathe([(0,0),(.15,0),(.20,.08),(.27,.26),(.275,.38),(.235,.50),(.205,.55),(.235,.60),(.235,.625),(.20,.61),(.19,.56),(0,.56)],(px,py,0),terra,48)
    bark=M('bark','#6b5a47',.95,0,0,25,.9,.3);tr=[(px,py,.5),(px+.03,py,.85),(px-.05,py+.02,1.2),(px+.02,py,1.5)];tube(tr,.034,bark);tube([(px+.02,py,.55),(px-.05,py+.03,.9),(px+.04,py+.02,1.25)],.022,bark)
    Pp=[];Dd=[];Ss=[]
    for b in range(120):
        a=nr.uniform(0,2*math.pi);e=nr.uniform(-.15,1.25);d=np.array([math.cos(a)*math.cos(e),math.sin(a)*math.cos(e)*.8,math.sin(e)]);p=np.array([px,py,nr.uniform(1.25,1.62)]);L=nr.uniform(.35,.68);q=[p]
        for s in range(9):
            d=d+nr.normal(0,.10,3)+np.array([0,0,-.055]);d/=np.linalg.norm(d);p=p+d*L/9;q.append(p)
            for t in range(4):
                z=np.cross(d,nr.normal(0,1,3));z/=np.linalg.norm(z);Pp.append(p+nr.normal(0,.008,3));Dd.append(d*.7+z*.8);Ss.append(nr.uniform(.06,.10))
        tube([tuple(t) for t in q[::3]],.005,bark)
    leaves('olive',Pp,Dd,Ss,['#66764f','#7d8c66','#55663f','#a3ae92'],.15)
def boug(path,n,r,seed):
    bark=M('bk2','#6a5140',.95,0,0,25,.8,.3);tube(path,.020,bark);tube([(a+.03,b+.015,c+.02) for a,b,c in path],.012,bark)
    P0=np.array(path,float);seg=np.linalg.norm(np.diff(P0,axis=0),axis=1);cum=np.concatenate([[0],np.cumsum(seg)]);G=[];GD=[];GS=[];B_=[];BD=[];BS=[]
    for c in range(n):
        t=nr.random()*cum[-1];i=min(len(seg)-1,np.searchsorted(cum,t,side='right')-1);p=P0[i]+(P0[i+1]-P0[i])*(t-cum[i])/seg[i];dens=r*(.45+.75*(t/cum[-1]));o=nr.normal(0,1,3)*np.array([dens,dens*.55,dens*.8]);o[1]=-abs(o[1]);ctr=p+o+np.array([0,-.03,-abs(nr.normal(0,.35))*dens]);col=nr.random()<.62
        for k in range(16 if col else 10):
            d=nr.normal(0,1,3);d[1]-=.6;q=ctr+nr.normal(0,.042,3)
            if col:B_.append(q);BD.append(d);BS.append(nr.uniform(.026,.044))
            else:G.append(q);GD.append(d);GS.append(nr.uniform(.032,.058))
    leaves('bgreen'+str(seed),G,GD,GS,['#3f5f33','#567a40','#2f4a28'],.32);leaves('bpink'+str(seed),B_,BD,BS,['#c22f74','#d94a8c','#a82462','#e06aa0'],.42)
if TALL:boug([(-2.75,-.06,3.2),(-2.6,-.08,4.1),(-2.2,-.12,4.42),(-1.5,-.16,4.50),(-.7,-.15,4.42)],620,.13,1);boug([(1.0,-.06,3.0),(.95,-.1,4.0),(.6,-.14,4.45),(.0,-.16,4.5)],360,.12,2)
else:boug([(3.12,-.05,.3),(3.16,-.06,1.4),(3.24,-.08,2.4),(3.16,-.10,3.3),(3.02,-.14,4.05),(2.2,-.17,4.36),(1.2,-.18,4.42),(.2,-.17,4.36)],1050,.15,1)
if not TALL:boug([(-5.1,-.06,3.2),(-4.7,-.1,3.8),(-3.9,-.13,4.15),(-3.2,-.14,4.25)],340,.13,2)
# festoon
fb=M('fest','#ffd08a',.3,emit=60*E,ecol='#ffc274');q=[]
xa,xb=(-2.6,.9) if TALL else (-4.9,4.2)
N=13 if TALL else 25
for i in range(N):
    u=i/(N-1);x=xa+u*(xb-xa);k=2 if TALL else 3;z=(4.62 if TALL else 4.38)-.17*abs(math.sin(u*math.pi*k))**1.0;q.append((x,-.42,z));lathe([(0,-.055),(.017,-.045),(.022,-.028),(.012,-.008),(0,0)],(x,-.42,z-.012),fb,12);lathe([(.010,-.012),(.010,.012),(0,.014)],(x,-.42,z),black,10)
tube(q,.0035,black)
# ---- worn market paving, laid in courses and polished by feet
PV=[]
for i,c in enumerate(['#cbb894','#c0aa84','#d6c5a4','#b7a07c']):
    m=M(f'pv{i}',c,.4,0,0,9,.22,.16);n=m.node_tree.nodes;l=m.node_tree.links;co=n.new('ShaderNodeTexCoord');t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.7;t.inputs['Detail'].default_value=6;l.new(co.outputs['Object'],t.inputs['Vector']);mr=n.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.36;mr.inputs['From Max'].default_value=.64;mr.inputs['To Min'].default_value=.10;mr.inputs['To Max'].default_value=.46;l.new(t.outputs['Fac'],mr.inputs['Value']);l.new(mr.outputs[0],n['Principled BSDF'].inputs['Roughness']);PV.append(m)
    for q_ in n:
        if q_.type=='BUMP':q_.inputs['Distance'].default_value=.005
B(-9,9,-9,.4,-.3,-.035,mortar,0);y=.25;rp=random.Random(12)
while y>-6.2:
    h=rp.uniform(.34,.55);x=-7-rp.random()*.5
    while x<7:
        w=rp.uniform(.38,.95);dz=rp.uniform(-.008,.006);o=B(x+.006,x+w-.006,y-h+.006,y-.006,-.12,dz,rp.choice(PV),.014);o.rotation_euler=(rp.uniform(-.002,.002),rp.uniform(-.002,.002),0);x+=w
    y-=h
# ---- little table with coffee, and the cat
tx0,ty0=((-3.0,-.62) if 0 else (.92,-.52)) if not TALL else (-1.93,-.55)
def table(x,y):
    lathe([(0,.40),(.21,.40),(.225,.415),(.232,.43),(.225,.432),(.21,.418),(0,.415)],(x,y,0),brass,48)
    for a in(.4,2.5,4.6):tube([(x+.15*math.cos(a),y+.15*math.sin(a),.40),(x+.05*math.cos(a),y+.05*math.sin(a),.2),(x+.17*math.cos(a),y+.17*math.sin(a),0)],.010,wood)
    lathe([(0,0),(.045,0),(.052,.03),(.034,.075),(.043,.10),(.040,.10),(.03,.075),(0,.07)],(x-.07,y+.04,.418),brass,28);tube([(x-.105,y+.03,.495),(x-.19,y-.0,.53),(x-.24,y-.02,.55)],.006,wood)
    tg=bpy.data.materials.new('teag');tg.use_nodes=True;b=tg.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin('#c2621c');b.inputs['Transmission Weight'].default_value=.75;b.inputs['Roughness'].default_value=.04
    for dx,dy in((.07,-.03),(.02,-.12)):lathe([(0,0),(.024,0),(.028,.03),(.024,.055),(.031,.085),(0,.080)],(x+dx,y+dy,.420),tg,24);lathe([(0,0),(.05,0),(.055,.006),(0,.004)],(x+dx,y+dy,.416),tl,24)
table(tx0,ty0)
def cat(x,y,z,s=1,rot=0):
    mb=bpy.data.metaballs.new('cat');mb.resolution=.012;mb.render_resolution=.008;mb.threshold=.35
    for p,r in(((-.02,.02,.075),.125),((-.09,.0,.08),.118),((.06,.01,.075),.105),((-.13,-.05,.065),.085),((.115,-.045,.075),.055),((.135,-.075,.085),.074),((.130,-.118,.070),.040),((.03,-.09,.03),.04),((.08,-.11,.03),.036),((-.15,-.10,.032),.044),((-.11,-.135,.030),.040),((-.06,-.155,.030),.038),((.0,-.165,.030),.036),((.05,-.165,.028),.032)):
        e=mb.elements.new();e.co=p;e.radius=r
    o=link(bpy.data.objects.new('cat',mb));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o)
    c=link(bpy.data.objects.new('cat',me));m=bpy.data.materials.new('fur');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.75;co=n.new('ShaderNodeTexCoord');w=n.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=11;w.inputs['Distortion'].default_value=3.5;w.inputs['Detail'].default_value=3;l.new(co.outputs['Object'],w.inputs['Vector']);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=lin('#b56a30');r.color_ramp.elements[1].color=lin('#e0a263');r.color_ramp.elements[0].position=.15;r.color_ramp.elements[1].position=.6;l.new(w.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);me.materials.clear();me.materials.append(m)
    ps=c.modifiers.new('h','PARTICLE_SYSTEM').particle_system.settings;ps.type='HAIR';ps.count=9000;ps.hair_length=.016;ps.root_radius=.6;ps.tip_radius=.1;ps.radius_scale=.0016;ps.brownian_factor=.006;ps.render_step=3
    ears=[]
    for sx in(-1,1):
        e=lathe([(.024,0),(.016,.022),(.003,.050),(0,.052)],(0,0,0),m,12);e.scale=(1,.55,1);e.location=(.135+sx*.036,-.070,.132);e.rotation_euler=(-.10,sx*.30,0);ears.append(e)
    em=bpy.data.objects.new('ce',None);link(em)
    for k in[c]+ears:k.parent=em
    em.location=(x,y,z);em.scale=(s,)*3;em.rotation_euler=(0,0,rot)
# ---- opposite side of the lane: only seen in the glass
em_=dict(lamp=.0,candle=0,sky=.55,sunm=.25,sund=.40).get(group,0)
def emis(c,s):
    m=bpy.data.materials.new('em');m.use_nodes=True;n=m.node_tree.nodes;n.clear();e=n.new('ShaderNodeEmission');e.inputs[0].default_value=lin(c);e.inputs[1].default_value=s;o=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],o.inputs[0]);return m
ob=B(-14,14,-13,-12.9,0,6.2,emis('#8c7a5c',em_*.55),0);ob.visible_diffuse=False;ob.visible_shadow=False
if LAMP:
    for i in range(9):
        o=B(-11+i*2.7,-10.4+i*2.7,-12.8,-12.75,2.0+(i%3)*1.1,2.9+(i%3)*1.1,emis('#ffb866',1.1),0);o.visible_shadow=False
# ---- daylight
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=.75 if group=='sky' else 0
if group=='sky':area((0,-5,9),(0,-.5,1),700,12,5,'#ffffff').visible_glossy=False
if group in('sunm','sund'):
    TAU=2*math.pi;d=V((.62,1.0,-.60)) if group=='sunm' else V((-.34,.62,-1.0));d.normalize()
    s_=bpy.data.lights.new('s','SUN');s_.energy=5.2;s_.angle=.012;o=link(bpy.data.objects.new('s',s_));o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    bk=M('bk','#000000',1);tgt0=V((-.6,0,2.0));C0=tgt0-d*7.0
    # rooftops and canopies between the sun and the lane, facing the light
    e1=d.cross(V((0,0,1))).normalized();e2=e1.cross(d).normalized()
    def card(cx,cy,w,h,rot=0):
        c,s=math.cos(rot),math.sin(rot);v=[C0+e1*(cx+a*c-b*s)+e2*(cy+a*s+b*c) for a,b in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))];o=mesh('cd',v,[(0,1,2,3)],bk);o.visible_camera=False;o.visible_glossy=False;o.visible_diffuse=False
    sw=.035*math.sin(TAU*POSE)+.018*math.sin(TAU*2*POSE+1)
    if group=='sunm':card(4.6,-2.6,6.4,6,-.28);card(-6.3,0,4.0,9,.1)
    else:
        for k in range(0 if NOG else 5):card(-4.4+k*2.35+sw*.8,.9,.62,7,.35+sw*.25)
        card(-6.6,0,3.2,9,.2)
    gb=np.random.default_rng(5);vs=[];fs=[]      # a branch overhead, moving in the breeze
    for b in range(0 if NOG else 26 if group=='sunm' else 20):
        ox,oy=(gb.uniform(-3.6,1.0),gb.uniform(1.0,3.0)) if group=='sunm' else (gb.uniform(.6,4.6),gb.uniform(.2,2.6));an=gb.uniform(-2.6,-.4);L=gb.uniform(.6,1.4);ph=gb.random()*TAU
        for k in range(26):
            t=k/26;am=(.05+.10*t);x=ox+L*t*math.cos(an)+am*math.sin(TAU*POSE+ph)+am*.5*math.sin(TAU*2*POSE+ph*2);yv=oy+L*t*math.sin(an)+am*.6*math.sin(TAU*POSE*1+ph+1);la=an+(1 if k%2 else -1)*.8+.35*math.sin(TAU*3*POSE+k+ph);l=.13
            q=[C0+e1*(x+l*u*math.cos(la)-r*math.sin(la))+e2*(yv+l*u*math.sin(la)+r*math.cos(la)) for u,r in((0,0),(.45,.028),(1,0),(.45,-.028))];n0=len(vs);vs+=q;fs.append((n0,n0+1,n0+2,n0+3))
    if not vs:vs,fs=[(0,0,-9),(.01,0,-9),(0,.01,-9)],[(0,1,2)]
    o=mesh('gob',vs,fs,bk);o.visible_camera=False;o.visible_glossy=False;o.visible_diffuse=False
if group=='mask':
    blk=emis('#000000',0);wh=emis('#ffffff',1)
    for o in list(S.objects):
        if o.type in('MESH','CURVE'):
            m=wh if o in FOL else blk
            for i in range(len(o.data.materials)):o.data.materials[i]=m
# ---- camera
exec(cut("cam=bpy.data.cameras.new('c')","if '--info'").replace('7.4,8.9,-.38,-.62','7.4,9.25,-.42,-.66').replace("cam.dof.aperture_fstop=2.2","cam.dof.aperture_fstop=3.2"))
if view=='wide':pass
if group in('sunm','sund'):C.diffuse_bounces=3
if group=='mask':C.use_denoising=False
if INFO:
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update()
    pt=dict(door0=(DX0,.2,2.45),door1=(DX1,.2,.14),tea=(tx0+.05,ty0,.51),**{f'f{i}':(c[0],c[1],.735+c[2]*1.35+.16*c[3]*1.3+.03) for i,c in enumerate(CAND)},**{f'lan{i}':l[:3] for i,l in enumerate(LN)})
    for k,(a,b,z0,ww) in (dict(maya=(-.85,.50,.86,1.0),noa=(-2.08,.56,1.02,.74),ari=(.38,.56,1.02,.74)) if not TALL else dict(maya=(-.85,.50,.90,.94),noa=(-1.77,.60,1.12,.60),ari=(.07,.60,1.12,.60))).items():pt[k+'0']=(a-ww/2,b,z0+ww*1.5);pt[k+'1']=(a+ww/2,b,z0)
    for k,p in pt.items():q=wc(S,co,V(p));print('PT',view,k,round(q.x,4),round(1-q.y,4))
if '--border' in sys_argv:
    a_=[float(q) for q in sys_argv[sys_argv.index('--border')+1].split(',')];r.use_border=True;r.use_crop_to_border=False;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=a_
t=time.time();bpy.ops.render.render(write_still=True);print('RENDER',view,group,POSE,round(time.time()-t))
