import sys,os,subprocess,numpy as np,cv2
from tone import rd,tone
from PIL import Image
view,light,out=sys.argv[1:4];only=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None
W,H,p=(1600,900,'out/JW_') if view=='wide' else (900,1600,'out/JT_');N=240;s=1.0;TAU=2*np.pi
c=lambda *a:np.array(a,np.float32);fit=lambda a:cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC) if a.shape[:2]!=(H,W) else a
G=lambda a,r:cv2.GaussianBlur(a,(0,0),r)
MIX=dict(morning=(c(.62,.74,1.0)*.34,'sunm',c(1.,.74,.47)*1.2,.34,0,.30),day=(c(.80,.90,1.05)*.36,'sund',c(1.,.93,.80)*1.12,.30,0,.30),dusk=(c(.42,.43,.95)*.40,None,None,.84,1,.36),night=(c(.10,.18,.46)*.26,None,None,.92,1,.38))
sk,sun,st,lw,cw,EXP=MIX[light]
_rd=rd
def rd(f):
    a=_rd(f);q=f.replace('.exr','_patch.exr')
    if os.path.exists(q):
        b=_rd(q);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];y0,y1,x0,x1=.325*h,.425*h,.655*w,.725*w;m=np.clip(np.minimum(np.minimum(x-x0,x1-x),np.minimum(y-y0,y1-y))/10,0,1)[...,None].astype(np.float32);a=a*(1-m)+b*m
    return a
sky=fit(rd(p+'sky.exr'))*sk;lamp=fit(rd(p+'lamp.exr'));can=fit(rd(p+'candle.exr'))*cw;mask=np.clip(G(np.clip(fit(rd(p+'mask.exr')),0,1)[...,:1].copy(),7),0,1).reshape(H,W)
def bloom(a):
    b=np.clip(a-1.0,0,10);return G(b,4)*.09+G(b,16)*.06+G(b,52)*.045
lamp=(lamp+bloom(lamp))*lw;canb=bloom(can)
if sun:
    S=fit(rd(p+sun+'.exr'))*st;full=G(rd(f'{p}{sun}_full.exr'),.7).mean(-1);R=[]
    for i in range(16):R.append(cv2.resize(np.clip((G(rd(f'{p}{sun}_{i}.exr'),.7).mean(-1)+.02)/(full+.02),0,1.05),(W,H),interpolation=cv2.INTER_CUBIC))
    slum=cv2.resize(cv2.resize(S.mean(-1),(W//10,H//10),interpolation=cv2.INTER_AREA),(W,H))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
F=dict(wide=[(.2983,.6403),(.3182,.6526)],tall=[(.1924,.6676),(.7321,.6676)])[view]
m0=1/(1+np.exp((xx-(F[0][0]+F[1][0])/2*W)/18))[...,None]
base=sky+lamp;lum=cv2.resize(cv2.resize(base+(S*.6 if sun else 0),(W//40,H//40),interpolation=cv2.INTER_AREA),(W,H))
def flick(t,k):
    r=np.random.default_rng(k);v=1
    for f,a in((2,.05),(5,.06),(9,.06),(17,.05),(31,.035)):v+=a*np.sin(TAU*f*t+r.random()*TAU)
    return v
def flames(t):
    C=can.copy()
    for j,(fx,fy) in enumerate(F):
        X,Y=int(fx*W),int(fy*H);r=26;q=can[Y-r:Y+r,X-r:X+r];gy,gx=np.mgrid[0:2*r,0:2*r].astype(np.float32);up=np.clip((r+8-gy)/18,0,1.4);z=lambda f,k:np.sin(TAU*f*t+k+j*2)
        dx=up**1.5*(1.5*z(4,0)+1.1*z(11,1)+.6*z(23,2));w=np.clip((1-np.maximum(abs(gx-r),abs(gy-r))/r)*3,0,1);C[Y-r:Y+r,X-r:X+r]=cv2.remap(q,(gx-dx*w).astype(np.float32),gy,cv2.INTER_LINEAR)
    return C
g=np.random.default_rng(8)
n=150;M=dict(x=g.random(n)*W,y=g.random(n)*H*.95,ph=g.random((n,3))*TAU,f=g.integers(1,3,(n,3)),r=g.uniform(.7,1.7,n),a=g.uniform(10,34,n),cy=g.integers(0,2,n))
def motes(t):
    o=np.zeros((H,W),np.float32)
    for i in range(n):
        x=M['x'][i]+M['a'][i]*np.sin(TAU*M['f'][i,0]*t+M['ph'][i,0]);y=M['y'][i]+M['a'][i]*.6*np.sin(TAU*M['f'][i,1]*t+M['ph'][i,1]);al=max(0,np.sin(TAU*M['f'][i,2]*t+M['ph'][i,2]))**1.5
        if 0<x<W and 0<y<H:cv2.circle(o,(int(x*16),int(y*16)),int(M['r'][i]*16),float(al),-1,cv2.LINE_AA,4)
    return G(o,.8)
PN=8;X0=[(.86,.99),(.55,.85)] if view=='wide' else [(.05,.4),(.7,.95)]
P=[dict(x=g.uniform(*X0[i%2])*W,ph=g.random()*TAU,o=g.random(),dr=g.uniform(-90,40),cy=1,sz=g.uniform(3.2,5.0),sp=int(g.integers(2,5))) for i in range(PN)]
def petals(a,t):
    for q in P:
        u=(q['o']+t)%1;y0=.06*H if view=='wide' else .10*H;y=y0+u*1.0*H*.80;x=q['x']+q['dr']*u+22*np.sin(TAU*q['sp']*t+q['ph']);al=np.clip(u/.05,0,1)*np.clip((1-u)/.08,0,1);k=np.sin(TAU*q['sp']*2*t+q['ph']);X,Y=int(x),int(y)
        if not(12<X<W-12 and 12<Y<H-12):continue
        m=np.zeros((24,24),np.float32);cv2.ellipse(m,((x-X+12)%24,(y-Y+12)%24),(q['sz']*2,max(1.4,abs(k)*q['sz']*1.5)),0,0,360,1.0,-1) if False else cv2.ellipse(m,(int((x-X+12)*16),int((y-Y+12)*16)),(int(q['sz']*16),int(max(1.2,abs(k)*q['sz']*.75)*16)),float(np.degrees(TAU*q['sp']*t+q['ph'])%360),0,360,1.0,-1,cv2.LINE_AA,4);m=G(m,.7)[...,None]*al
        z=slice(Y-12,Y+12),slice(X-12,X+12);col=c(.62,.10,.30)*(lum[z].mean()*1.5+.05)*(.75+.35*abs(k));a[z]=a[z]*(1-m)+m*col
def noise(p_,k):
    r=np.random.default_rng(k);z=np.fft.fft2(r.normal(size=(256,256)));q=np.hypot(np.fft.fftfreq(256)[None],np.fft.fftfreq(256)[:,None]*.7);q[0,0]=1;a=np.fft.ifft2(z/q**p_*(q>.008)).real;return((a-a.mean())/a.std()).astype(np.float32)
n1=noise(1.7,1);TEA=(.6795,.783) if view=='wide' else (.177,.785)
def tea(a,t):
    h,w=int(.13*H*(1 if view=='wide' else .6)),90;X,Y=int(TEA[0]*W),int(TEA[1]*H);y,x=np.mgrid[0:h,0:w].astype(np.float32);u=(h-y)/h
    d=cv2.remap(n1,((x*1.3+12*np.sin(TAU*t+u*4))%256).astype(np.float32),((y*.9+256*2*t)%256).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    cx=w/2+u*10*np.sin(TAU*t*2+u*5);e=np.exp(-((x-cx)/(5+13*u))**2)*np.clip(1-u,0,1)**1.1*np.clip(u/.06,0,1);k=G(np.clip(.30+d*.42,0,1.2)*e*.34,1.6)[...,None]
    z=slice(Y-h,Y),slice(X-w//2,X-w//2+w);a[z]=a[z]*(1-k*.6)+k*(lum[z]*.9+.10)
vig=(1-.22*np.clip(np.hypot((xx/W-.5)*1.1,(yy/H-.5))-.32,0,1)**1.3)[...,None]
def frame(k):
    t=k/N;a=base*1.0
    if cw:a=a+(flames(t)+canb)*(m0*flick(t,1)+(1-m0)*flick(t,2))
    if sun:
        q=t*16;i=int(q);f=q-i;a=a+S*(R[i%16]*(1-f)+R[(i+1)%16]*f)[...,None]
    w=(2.0*np.sin(TAU*2*t+xx*.012+yy*.007)+1.1*np.sin(TAU*5*t+xx*.031-yy*.02)+.7*np.sin(TAU*9*t+yy*.05))*mask;v=(1.0*np.sin(TAU*3*t+xx*.02)+.6*np.sin(TAU*7*t+yy*.03))*mask
    dx=1.8*np.sin(TAU*t)+.8*np.sin(TAU*3*t+1);dy=1.2*np.sin(TAU*2*t+.5)+.5*np.sin(TAU*5*t);z=1.012
    tea(a,t);petals(a,t)
    if sun:a=a+(motes(t)*np.clip(slum,0,1.2)*.55)[...,None]*c(1,.86,.62)
    a=tone(np.clip(a*vig,0,None).astype(np.float32),EXP)
    a=cv2.remap(a,((xx-W/2)/z+W/2+w+dx).astype(np.float32),((yy-H/2)/z+H/2+v+dy).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    return (np.clip(a,0,1)*255+.5).astype('uint8')
if only:
    for k in only:Image.fromarray(frame(k)).save(f'{out}_{k}.png')
else:
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','slow','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','-an',out+'.mp4'],stdin=subprocess.PIPE)
    for k in range(N):
        im=frame(k);ff.stdin.write(im.tobytes())
        if k==0:Image.fromarray(im).save(out+'.png')
    ff.stdin.close();ff.wait();print("FILM",view,light,os.path.getsize(out+'.mp4')//1024,'KB',flush=True)
