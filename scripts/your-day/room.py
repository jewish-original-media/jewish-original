import sys
W0,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
sys.argv=['x','wide','base',str(W0),str(SPP),OUT]
src=open('/home/claude/shop/shop.py').read();exec(src[:src.index('# ---- facade')])
def body(name,a,b):
    global src
    i=src.index(a);exec(src[i:src.index(b,i)],globals())
wallm=M('w','#dcd3c4',.92,0,0,2.2,.22,.07)
B(-4,4,0,.1,0,4,wallm,0);B(-4,4,-4,.0,-.1,0,oakd,0)
B(-4,4,-.022,0,.0,.14,M('sk','#efe6d6',.6),.006)
# oak console along the wall
B(-1.55,1.55,-.44,-.03,.80,.84,oak,.006);B(-1.5,1.5,-.41,-.05,.66,.80,oak,.004)
for i in range(3):B(-1.48+i*.99,-.51+i*.99,-.42,-.40,.675,.785,oak,.004);[lathe([(0,0),(.012,0),(.016,.008),(.01,.016),(0,.018)],(0,0,0),brass,20) for _ in(0,)][0].matrix_world=mathutils.Matrix.Translation((-.995+i*.99,-.42,.73))@mathutils.Matrix.Rotation(math.pi/2,4,'X')
for x in(-1.46,1.46):
    for y in(-.40,-.07):lathe([(0,0),(.016,0),(.026,.66),(0,.66)],(x,y,0),oak,20)
# vase with olive branches
cer2=M('cer2','#6f8ab4',.35,0,.1,14,.12,.18,coat=.3)
lathe([(0,0),(.055,0),(.095,.06),(.108,.13),(.085,.21),(.04,.255),(.036,.285),(.05,.31),(.045,.31),(.03,.285),(.03,.2),(0,.2)],(-1.12,-.24,.84),cer2,48)
lv=M('olv','#5f6f4c',.5,0,0,5,0,.35);lv2=M('olv2','#8c9a78',.6)
def twig(base,d,L,seed):
    g=np.random.default_rng(seed);p=np.array(base,float);d=np.array(d,float);pts=[p.copy()];vs=[];fs=[]
    for i in range(16):
        d=d/np.linalg.norm(d)+g.normal(0,.07,3)+np.array([0,0,-.030]);p=p+d/np.linalg.norm(d)*L/16;pts.append(p.copy())
        if i>2:
            for s in(1,-1):
                sd=np.cross(d,[0,1,.2])*s;sd/=np.linalg.norm(sd);q=sd*.8+d*.7+g.normal(0,.25,3);q/=np.linalg.norm(q);u=np.cross(q,g.normal(0,1,3));u/=np.linalg.norm(u);l=g.uniform(.05,.075);k=len(vs)
                vs+=[p,p+q*l*.35+u*l*.12,p+q*l*.7+u*l*.09,p+q*l,p+q*l*.7-u*l*.09,p+q*l*.35-u*l*.12];fs.append(tuple(range(k,k+6)))
    tube([tuple(a) for a in pts],.0028,oakd);mesh('ol',vs,fs,lv if seed%3 else lv2)
for i,(dx,dy,dz,L) in enumerate([(-.5,-.1,1,.72),(-.1,-.25,1,.80),(.35,-.1,1,.62),(-.9,0,.8,.6),(.1,.1,1,.7),(.6,-.2,.7,.48)]):twig((-1.12+dx*.02,-.24,1.12),(dx,dy,dz),L,i+1)
# books, candlesticks, pomegranates
x=.80
for k,(w,h,m) in enumerate([(.30,.035,navyp if 0 else M('n','#2e3460',.6)),(.27,.03,M('g','#c98a43',.55)),(.25,.028,M('s2','#e4dccb',.6))]):
    B(.95-w/2+k*.01,.95+w/2+k*.01,-.34,-.14,.84+sum([.035,.03,.028][:k]),.84+sum([.035,.03,.028][:k+1])-.001,m,.003)
src2=src[src.index('def candle('):src.index('CAND=')];exec(src2)
NIGHT='night' in OUT
if NIGHT:base=False;group='candle'
candle(1.26,-.25,.17);candle(1.40,-.19,.125)
exec(src[src.index('def pome('):src.index('PX=0')])
for p in((.90,-.26,.933,.05,.3),(1.0,-.22,.933,.046,-.5)):pome(*p)
# soft daylight through a paned window from the left
mb=M('mb','#000000',1)
for i in range(4):B(-3.6,-3.58,-3.9+i*.62,-3.84+i*.62,0,5,mb,0)
for z in(1.0,1.9,2.8,3.7):B(-3.6,-3.58,-4.2,-1.8,z,z+.05,mb,0)
sun=bpy.data.lights.new('s','SUN');sun.energy=.42 if NIGHT else 3.6;sun.angle=.022;sun.color=lin('#8fb0ff' if NIGHT else '#ffdca8')[:3];so=link(bpy.data.objects.new('s',sun));so.rotation_euler=V((1,.92,-.42)).to_track_quat('-Z','Y').to_euler()
B(-3.61,-3.59,-9,-3.9,0,6,mb,0);B(-3.61,-3.59,-1.9,.2,0,6,mb,0);B(-3.61,-3.59,-4.2,-1.8,3.75,6,mb,0);B(-3.61,-3.59,-4.2,-1.8,0,1.0,mb,0)
area((-1.5,-4.5,3.2),(0,0,1.6),5 if NIGHT else 95,4,2.5,'#cfe0ff');area((3,-4,2.4),(0,0,1.4),4 if NIGHT else 26,3,2,'#ffe6c4')
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=lin('#cdd9ee');bg.inputs[1].default_value=.02 if NIGHT else .28
if NIGHT:
    spot((0,-.95,2.95),(0,0,1.75),95,62,'#ffcf96',.05,.9)
    area((-3.4,-1.6,1.9),(0,0,1.2),34,.5,.5,'#ffb870')
cam=bpy.data.cameras.new('c');co=link(bpy.data.objects.new('c',cam));S.camera=co;cam.sensor_width=36;cam.sensor_fit='HORIZONTAL';cam.lens=50
co.location=(0,-4.9,1.55);co.rotation_euler=(math.pi/2,0,0);cam.shift_y=.04
r=S.render;r.resolution_x=W0;r.resolution_y=int(W0*.8);C=S.cycles;r.engine='CYCLES';C.samples=SPP;C.use_adaptive_sampling=True;C.adaptive_threshold=.02;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=6
r.filepath=OUT;r.image_settings.file_format='OPEN_EXR'
bpy.ops.render.render(write_still=True);print('RENDER ok')
