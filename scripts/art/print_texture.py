# turns the flat colour plate and the tone plate into one grainy, hand-printed poster
import cv2,numpy as np
b=cv2.imread('a3b.png');t=cv2.imread('a3t.png',0);h,w=t.shape;r=np.random.default_rng(3)
def nz(s,q=1):
    n=r.standard_normal((h//q+1,w//q+1)).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),s/q) if s else n
    n=cv2.resize(n,(w,h)) if q>1 else n[:h,:w]; return n/n.std()
# slightly uneven, hand-cut edges
gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
mx=gx+nz(9,2)*.62+nz(60,8)*.9; my=gy+nz(9,2)*.62+nz(60,8)*.9
b=cv2.remap(b,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); t=cv2.remap(t,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
t=(t.astype(np.float32)-128)/127
g=nz(.75); g=g*.8+nz(1.5)*.6; g/=g.std(); u=.5+.5*np.tanh(g*.62)  # speckle 0..1
def stip(a): return np.clip((a*1.18-u*.86)/.20+a*.55,0,1)*np.clip(a*4,0,1)
sh=stip(np.clip(-t,0,1))*.72+np.clip(-t,0,1)*.28; hi=stip(np.clip(t,0,1))*.6+np.clip(t,0,1)*.3
lum=np.clip((b.mean(2,keepdims=True)-150)/80,0,1); dark=b*(np.array([.70,.56,.60],np.float32)*(1-lum)+np.array([.62,.70,.77],np.float32)*lum)+np.array([12,6,6],np.float32)*(1-lum); light=b*.42+np.array([228,244,253],np.float32)*.58
b+= (dark-b)*sh[...,None]; b+=(light-b)*hi[...,None]
b+=(g*2.6+nz(34,4)*2.1+cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),sigmaX=26,sigmaY=.8)*7)[...,None]
wr=nz(1.2); m=np.clip((wr-3.35)*3,0,1)[...,None]; b=b*(1-m*.55)+np.array([222,238,250],np.float32)*m*.55
o=np.clip(b,0,255).astype(np.uint8); cv2.imwrite('poster3.png',o); cv2.imwrite('assets/poster3.jpg',o,[1,84]); print(o.shape)
cv2.imwrite('c1.jpg',o[780:1500,780:2000],[1,88]); cv2.imwrite('c2.jpg',o[380:1568,1900:2800],[1,88]); cv2.imwrite('p3.jpg',cv2.resize(o,(1800,1008),interpolation=cv2.INTER_AREA),[1,88])
