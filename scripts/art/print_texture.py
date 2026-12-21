# turns the flat colour plate and the tone plate into one grainy, hand-printed poster
import cv2,numpy as np
h,w=cv2.imread('L_fullt.png',0).shape;r=np.random.default_rng(3)
def nz(s,q=1):
    n=r.standard_normal((h//q+1,w//q+1)).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),s/q) if s else n
    n=cv2.resize(n,(w,h)) if q>1 else n[:h,:w]; return n/n.std()
# slightly uneven, hand-cut edges
gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
mx=gx+nz(9,2)*.62+nz(60,8)*.9; my=gy+nz(9,2)*.62+nz(60,8)*.9
g=nz(.75); g=g*.8+nz(1.5)*.6; g/=g.std(); u=.5+.5*np.tanh(g*.62)  # speckle 0..1
def stip(a): return np.clip((a*1.18-u*.86)/.20+a*.55,0,1)*np.clip(a*4,0,1)
N34=nz(34,4);NP=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),sigmaX=26,sigmaY=.8);NW=nz(1.2)
def press(name):
    b=cv2.imread(f'L_{name}b.png');t=cv2.imread(f'L_{name}t.png',0)
    b=cv2.remap(b,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); t=cv2.remap(t,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    t=(t.astype(np.float32)-128)/127
    sh=stip(np.clip(-t,0,1))*.72+np.clip(-t,0,1)*.28; hi=stip(np.clip(t,0,1))*.6+np.clip(t,0,1)*.3
    lum=np.clip((b.mean(2,keepdims=True)-150)/80,0,1); dark=b*(np.array([.70,.56,.60],np.float32)*(1-lum)+np.array([.62,.70,.77],np.float32)*lum)+np.array([12,6,6],np.float32)*(1-lum); light=b*.42+np.array([228,244,253],np.float32)*.58
    b+= (dark-b)*sh[...,None]; b+=(light-b)*hi[...,None]
    b+=(g*2.6+N34*2.1+NP*7)[...,None]
    wr=NW; m=np.clip((wr-3.35)*3,0,1)[...,None]; b=b*(1-m*.55)+np.array([222,238,250],np.float32)*m*.55
    return np.clip(b,0,255)
full=press('full'); base=press('base')
old=cv2.imread('poster3_v1.png'); d=np.abs(full.astype(np.int16)-old).max(2)>3; ys,xs=np.where(d); print('changed vs live art, box in art units:',xs.min()/1.4,xs.max()/1.4,ys.min()/1.4,ys.max()/1.4,d.mean())
cv2.imwrite('full.png',full.astype(np.uint8)); cv2.imwrite('base.png',base.astype(np.uint8))
import json; geo={}; comp=base.copy()
for n in ('sails','front','bird0','bird1','bird2','bird3','bird4'):
    a=cv2.imread(f'L_a_{n}.png',-1)[...,3]; a=cv2.remap(a,mx,my,cv2.INTER_LINEAR,borderValue=0).astype(np.float32)/255
    ys,xs=np.where(a>.004)
    if n=='sails': c=(792*1.4,702*1.4); R=int(170*1.4); x0,x1,y0,y1=round(c[0])-R,round(c[0])+R,round(c[1])-R,round(c[1])+R
    else: x0,x1,y0,y1=xs.min()-3,xs.max()+4,ys.min()-3,ys.max()+4
    A=a[y0:y1,x0:x1,None]; F=(base if n=='front' else full)[y0:y1,x0:x1]; Bk=base[y0:y1,x0:x1]
    if n=='sails': # behind the cypress the sail keeps its own cream and navy
        fa=cv2.remap(cv2.imread('L_a_front.png',-1)[...,3],mx,my,cv2.INTER_LINEAR,borderValue=0)[y0:y1,x0:x1]
        raw=cv2.imread('L_a_sails.png',-1); raw=cv2.remap(raw,mx,my,cv2.INTER_LINEAR,borderValue=0)[y0:y1,x0:x1,:3].astype(np.float32); hid=(fa>0)[...,None]
    col=np.where(A>.04,(F-Bk*(1-A))/np.maximum(A,.04),F)
    if n=='sails': col=np.where(hid,raw,col)
    if n=='front': col=F
    s=np.dstack([np.clip(col,0,255),A[...,0]*255]).astype(np.uint8); cv2.imwrite(f'S_{n}.png',s); cv2.imwrite(f'S_{n}.webp',s,[cv2.IMWRITE_WEBP_QUALITY,92])
    S=s.astype(np.float32); al=S[...,3:]/255; comp[y0:y1,x0:x1]=comp[y0:y1,x0:x1]*(1-al)+S[...,:3]*al
    geo[n]=[round(100*v,4) for v in (x0/w,y0/h,(x1-x0)/w,(y1-y0)/h)]
e=np.abs(comp-full).max(2); print('layers vs whole picture: worst pixel',e.max(),'pixels off by >8:',(e>8).sum())
print(json.dumps(geo))
for n,im in(('hero_base',base),('hero_full',full)): cv2.imwrite(n+'.jpg',cv2.resize(im.astype(np.uint8),(2400,1344),interpolation=3),[1,82])
z=lambda im:im[760:1340,840:1460].astype(np.uint8); cv2.imwrite('chk2.jpg',np.hstack([z(old),z(full),z(base)]),[1,88])
