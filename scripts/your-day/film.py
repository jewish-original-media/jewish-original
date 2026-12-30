import sys,os,subprocess,numpy as np
from scipy import ndimage as nd
from tone import rd,tone
from PIL import Image
view,W,H,N,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];b,c=sys.argv[6],sys.argv[7];cars=sys.argv[8] if len(sys.argv)>8 else None;only=[int(x) for x in sys.argv[9].split(',')] if len(sys.argv)>9 else None
def fit(a):
    h,w=a.shape[:2]
    if (h,w)==(H,W):return a
    return np.clip(nd.zoom(a,(H/h,W/w,1),order=1)[:H,:W],0,None)
Ba=fit(rd(b));Ca=fit(rd(c));K=[fit(nd.gaussian_filter(rd(f'{cars}{i}.exr'),(.6,.6,0))) for i in range(56)] if cars else None
s=W/1600 if view=='wide' else W/900
F=dict(wide=[(.2703,.6297),(.2958,.6439)],tall=[(.189,.668),(.735,.668)])[view]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
m0=1/(1+np.exp((xx-(F[0][0]+F[1][0])/2*W)/(18*s)))[...,None]
bloom=lambda a:sum(nd.gaussian_filter(np.clip(a-1.0,0,14),(g*s,g*s,0))*k for g,k in((4,.09),(16,.06),(52,.045)))
BB=Ba+bloom(Ba);CB=bloom(Ca)
lum=nd.zoom(nd.gaussian_filter(BB[::8,::8],(9*s*1.2,9*s*1.2,0)),(8,8,1),order=1);lum=np.pad(lum,((0,max(0,H-lum.shape[0])),(0,max(0,W-lum.shape[1])),(0,0)),mode='edge')[:H,:W]
g=np.random.default_rng(4);TAU=2*np.pi
def kern(r,soft):
    n=int(np.ceil(r+soft*2))+1;y,x=np.mgrid[-n:n+1,-n:n+1];d=np.hypot(x,y);return np.clip((r+soft-d)/(2*soft),0,1).astype(np.float32)
L=[]
area=(W*H)/(1600*900)
for cnt,r0,r1,soft,al,cy,amp in((520,.7,1.25,.6,.85,(1,3),14),(190,1.5,2.5,.9,.62,(2,4),26),(20,8,17,2.4,.085,(4,6),60)):
    n=int(cnt*area/ s**2);L.append(dict(x=g.random(n)*W,y=g.random(n),r=[kern(q*s,soft*s) for q in g.uniform(r0,r1,n)],cyc=g.integers(cy[0],cy[1]+1,n),amp=amp*s*g.uniform(.4,1.2,n),ph=g.random(n)*TAU,f=g.integers(1,4,n),al=al*g.uniform(.6,1,n)))
def snow(t):
    o=np.zeros((H,W),np.float32)
    for l in L:
        for i in range(len(l['x'])):
            k=l['r'][i];n=k.shape[0]//2;M=n+4;y=((l['y'][i]+l['cyc'][i]*t)%1)*(H+2*M)-M;x=(l['x'][i]+l['amp'][i]*np.sin(TAU*l['f'][i]*t+l['ph'][i])-W*.0)%W
            X,Y=int(x),int(y);a0,a1,b0,b1=max(0,Y-n),min(H,Y+n+1),max(0,X-n),min(W,X+n+1)
            if a0>=a1 or b0>=b1:continue
            o[a0:a1,b0:b1]+=k[a0-Y+n:a1-Y+n,b0-X+n:b1-X+n]*l['al'][i]
    return np.clip(o,0,1)
def noise(p,seed):
    r=np.random.default_rng(seed);z=np.fft.fft2(r.normal(size=(512,512)));fy=np.fft.fftfreq(512)[:,None];fx=np.fft.fftfreq(512)[None];q=np.hypot(fx*1.0,fy*.75);q[0,0]=1;a=np.fft.ifft2(z/q**p*(q>.004)).real;return((a-a.mean())/a.std()).astype(np.float32)
n1,n2=noise(1.7,1),noise(1.6,2)
def steam(t):
    h,w=H//4,W//4;y,x=np.mgrid[0:h,0:w].astype(np.float32);k=4/s
    def smp(n,vy,vx,sc):return nd.map_coordinates(n,[(y*k*sc+512*vy*t)%512,(x*k*sc+512*vx*t)%512],order=1,mode='wrap')
    a=smp(n1,2,-1,.55)*.7+smp(n2,3,0,.95)*.45
    u=(h-y)/h;cx=(.035 if view=='wide' else .02)+.16*u**1.3;sp=.045+.20*u
    if view=='tall':cx=cx*1.4;sp=sp*1.6
    env=np.exp(-((x/w-cx)/sp)**2)*np.clip(1-u/.62,0,1)**1.2*np.clip(u/.05,0,1)
    d=np.clip(.35+a*.42,0,1.3)*env*.42
    return nd.zoom(nd.gaussian_filter(d,1.2),4,order=1)[:H,:W] if h*4>=H and w*4>=W else np.pad(nd.zoom(nd.gaussian_filter(d,1.2),4,order=1),((0,H-h*4),(0,W-w*4)),mode='edge')
vig=(1-.30*np.clip(np.hypot((xx/W-.5)*1.15,(yy/H-.5)*1.0)-.28,0,1)**1.3)[...,None]
def flick(t,s_):
    r=np.random.default_rng(s_);v=1
    for f,a in((2,.05),(5,.06),(9,.06),(17,.05),(31,.035)):v+=a*np.sin(TAU*f*t+r.random()*TAU)
    return v
def flames(t):
    C=Ca.copy()
    for j,(fx,fy) in enumerate(F):
        X,Y=int(fx*W),int(fy*H);R=int(26*s);y0,y1,x0,x1=Y-R,Y+R,X-R,X+R;p=Ca[y0:y1,x0:x1];gy,gx=np.mgrid[0:p.shape[0],0:p.shape[1]].astype(np.float32)
        up=np.clip((R+8*s-gy)/(18*s),0,1.4);r=lambda f,k:np.sin(TAU*f*t+k+j*2)
        dx=up**1.5*(1.5*r(4,0)+1.1*r(11,1)+.6*r(23,2))*s;st=1+.10*r(7,0)+.07*r(19,1);cy=R+8*s;yy2=cy+(gy-cy)/st
        w=np.clip(1-np.maximum(abs(gx-R),abs(gy-R))/R,0,1)*3;w=np.clip(w,0,1)
        q=np.stack([nd.map_coordinates(p[...,k],[gy+(yy2-gy)*w,gx-dx*w],order=1,mode='nearest') for k in range(3)],-1);C[y0:y1,x0:x1]=q
    return C
def carlight(t):
    if K is None:return 0
    p=(t-.28)/.34*57-1
    if p<=-1 or p>=56:return 0
    i=int(np.floor(p));f=p-i;z=lambda k:K[k] if 0<=k<56 else 0
    return z(i)*(1-f)+z(i+1)*f
amb=np.array([.16,.21,.34],np.float32);PAD=1.016
def frame(k):
    t=k/N;fa,fb=flick(t,1),flick(t,2);mul=m0*fa+(1-m0)*fb
    a=BB+(flames(t)+CB)*mul;q=carlight(t);a=a+q
    st=steam(t)[...,None];a=a*(1-st*.75)+st*(amb*1.0+lum*.55+(q*.4 if K is not None else 0))
    sn=snow(t)[...,None];a=a*(1-sn*.8)+sn*(amb*1.9+lum*.95)
    dx=(2.2*np.sin(TAU*t)+1.0*np.sin(TAU*3*t+1))*s;dy=(1.5*np.sin(TAU*2*t+.5)+.7*np.sin(TAU*5*t))*s
    im=tone(a*vig,.35);im=Image.fromarray((im*255+.5).astype('uint8'))
    z=PAD;return im.transform((W,H),Image.AFFINE,(1/z,0,(W-W/z)/2+dx,0,1/z,(H-H/z)/2+dy),Image.BICUBIC)
if only:
    for k in only:frame(k).save(f'{out}_{k}.png')
else:
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','slow','-crf','26','-pix_fmt','yuv420p','-movflags','+faststart','-an',out],stdin=subprocess.PIPE)
    for k in range(N):
        im=frame(k);ff.stdin.write(im.tobytes())
        if k==0:im.save(out.replace('.mp4','.png'))
    ff.stdin.close();ff.wait();print('FILM',view,os.path.getsize(out)//1024,'KB')
