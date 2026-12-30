import math,random
import numpy as np
from shapely.geometry import Polygon,MultiPolygon,LineString,Point,box
from shapely.ops import unary_union as U
from shapely import affinity as A
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
F='/home/claude/print-mockups/node_modules/@fontsource/'
def C(x,y,r): return Point(x,y).buffer(r,quad_segs=24)
def R(x0,y0,x1,y1): return box(x0,y0,x1,y1)
def mir(g,cx=40): return A.scale(g,-1,1,origin=(cx,0))
def both(g,cx=40): return U([g,mir(g,cx)])
def smooth(pts,closed=True,n=10):
    P=np.array(pts,float);m=len(P);o=[]
    for i in range(m if closed else m-1):
        a,b,c,d=(P[(i+k)%m] if closed else P[min(max(i+k,0),m-1)] for k in(-1,0,1,2))
        for t in np.linspace(0,1,n,endpoint=False):
            o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    if not closed:o.append(P[-1])
    return [tuple(q) for q in o]
def blob(pts,n=10): return Polygon(smooth(pts,True,n)).buffer(0)
def stroke(pts,w0,w1=None,n=12):
    """tapered smooth stroke"""
    s=smooth(pts,False,n); w1=w0 if w1 is None else w1; L=len(s)
    return U([LineString([s[i],s[i+1]]).buffer((w0+(w1-w0)*i/(L-1))/2,quad_segs=6) for i in range(L-1)])
def leaf(x,y,l,w,a,vein=True):
    t=np.linspace(0,1,18); up=[(l*k,w/2*math.sin(math.pi*k**.8)) for k in t]; dn=[(p[0],-p[1]) for p in up[::-1]]
    g=Polygon(up+dn).buffer(0)
    if vein and w>1.1: g=g.difference(LineString([(l*.18,0),(l*.8,0)]).buffer(w*.055))
    return A.translate(A.rotate(g,a,origin=(0,0)),x,y)
def starp(cx,cy,r1,r2,n,rot=90):
    return Polygon([(cx+(r1 if i%2==0 else r2)*math.cos(math.radians(rot+i*180/n)),cy+(r1 if i%2==0 else r2)*math.sin(math.radians(rot+i*180/n))) for i in range(2*n)])
def magen(cx,cy,r,w):
    def tri(rot): 
        t=Polygon([(cx+r*math.cos(math.radians(rot+120*i)),cy+r*math.sin(math.radians(rot+120*i))) for i in range(3)])
        return t.difference(t.buffer(-w,join_style=2))
    return U([tri(90),tri(-90)])
def arch(cx,y0,w,h): return U([R(cx-w/2,y0,cx+w/2,y0+h-w/2),C(cx,y0+h-w/2,w/2)])
def horseshoe(cx,y0,w,h,k=1.13):
    r=w/2*k; cy=y0+h-r; return U([R(cx-w/2,y0,cx+w/2,cy),C(cx,cy,r)])
def text(s,size,cx,y,font=F+'frank-ruhl-libre/files/frank-ruhl-libre-hebrew-700-normal.woff2',rtl=True,track=0):
    f=TTFont(font);cm=f.getBestCmap();gs=f.getGlyphSet();k=size/f['head'].unitsPerEm;x=0;out=[]
    for ch in (s[::-1] if rtl else s):
        if ch==' ' or ord(ch) not in cm: x+=size*.28; continue
        p=DecomposingRecordingPen(gs);g=gs[cm[ord(ch)]];g.draw(p);rings=[];cur=[]
        for op,a in p.value:
            if op=='moveTo':cur=[a[0]]
            elif op=='lineTo':cur.append(a[0])
            elif op=='qCurveTo':
                pts=list(a);p0=cur[-1]
                for i in range(len(pts)-1):
                    c=pts[i];e=pts[i+1] if i==len(pts)-2 else((c[0]+pts[i+1][0])/2,(c[1]+pts[i+1][1])/2)
                    cur+=[((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*e[1]) for t in(.2,.4,.6,.8,1)];p0=e
            elif op=='curveTo':
                p0=cur[-1];b,c,e=a
                cur+=[tuple((1-t)**3*p0[j]+3*t*(1-t)**2*b[j]+3*t*t*(1-t)*c[j]+t**3*e[j] for j in(0,1)) for t in(.12,.25,.38,.5,.62,.75,.88,1)]
            elif op in('closePath','endPath'):
                if len(cur)>2:rings.append(cur)
        sg=lambda r:sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r)));big=max(rings,key=lambda r:abs(sg(r))) if rings else None
        g2=U([Polygon(r).buffer(0) for r in rings if sg(r)*sg(big)>0]).difference(U([Polygon(r).buffer(0) for r in rings if sg(r)*sg(big)<0])) if rings else Polygon()
        out.append(A.translate(A.scale(g2,k,k,origin=(0,0)),x,0)); x+=g.width*k+track
    g=U(out);b=g.bounds
    return A.translate(g,cx-(b[0]+b[2])/2,y)
def pom(x,y,r,a=0):
    body=blob([(0,-r),(r*.8,-r*.68),(r*1.02,0),(r*.68,r*.72),(r*.25,r*.95),(-r*.25,r*.95),(-r*.68,r*.72),(-r*1.02,0),(-r*.8,-r*.68)])
    crown=Polygon([(-r*.26,r*.8),(-r*.48,r*1.62),(-r*.18,r*1.28),(0,r*1.7),(r*.18,r*1.28),(r*.48,r*1.62),(r*.26,r*.8)])
    seeds=U([A.rotate(A.scale(C(0,0,r*.13),.75,1.25),0) if 0 else A.translate(A.scale(C(0,0,r*.13),.75,1.25),dx*r,dy*r) for dx,dy in[(0,-.45),(-.24,-.22),(.24,-.22),(0,0),(-.3,.18),(.3,.18),(0,.4)]])
    cut=blob([(0,-r*.74),(r*.44,-r*.4),(r*.52,.12*r),(r*.2,r*.62),(-r*.2,r*.62),(-r*.52,.12*r),(-r*.44,-r*.4)])
    g=U([body.difference(cut),seeds,crown]); 
    # little bridges hold the seeds in place, as in a real papercut
    g=U([g]+[LineString([(0,-.8*r),(0,.8*r)]).buffer(r*.035),LineString([(-.55*r,-.2*r),(.55*r,-.2*r)]).buffer(r*.03),LineString([(-.55*r,.18*r),(.55*r,.18*r)]).buffer(r*.03)])
    return A.translate(A.rotate(g,a,origin=(0,0)),x,y)
def bird(x,y,s,a=0,flip=False):
    b=blob([(-5.4,1.5),(-3.9,1.95),(-3.1,2.9),(-1.9,2.7),(-1.1,1.5),(1,.95),(3.2,0),(6.6,-.6),(9.4,-.1),(7.4,-1.35),(9,-2.5),(6,-2.15),(3,-2),(.6,-2.3),(-1.7,-1.6),(-3.3,.1),(-3.9,1.1)],8)
    wing=blob([(-1.1,.6),(.6,1.8),(2.4,4.9),(5.2,7.4),(5,4.8),(4.7,2.4),(3,.2),(.8,-.5)],8)
    cuts=U([C(-2.75,2.05,.23)]+[stroke([(.6+i*.75,.55),(1.9+i*.85,2.4),(3.4+i*.55,4.9-i*.8)],.26,.12) for i in range(3)]+[stroke([(-1,-.6),(.6,-1.05),(2.4,-1.05)],.24,.1)])
    g=U([b,wing]).difference(cuts)
    if flip:g=A.scale(g,-1,1,origin=(0,0))
    return A.translate(A.rotate(A.scale(g,s,s,origin=(0,0)),a,origin=(0,0)),x,y)
def branch(pts,w0,w1,n,l,w,start=.12,ang=48,end=True):
    s=smooth(pts,False,14);g=[stroke(pts,w0,w1)];L=len(s)
    for i in range(n):
        k=start+(1-start)*i/n;j=min(int(k*(L-2)),L-2);x,y=s[j];d=math.degrees(math.atan2(s[j+1][1]-y,s[j+1][0]-x));z=1-.35*k
        g+=[leaf(x,y,l*z,w*z,d+ang),leaf(x,y,l*z,w*z,d-ang)]
    if end:
        x,y=s[-1];d=math.degrees(math.atan2(y-s[-2][1],x-s[-2][0]));g.append(leaf(x,y,l*.75,w*.7,d))
    return U(g)
def trace(path,w):
    """outline a brand PNG as polygons, normalised to width w, origin bottom left"""
    from PIL import Image
    from scipy import ndimage
    im=Image.open(path).convert('RGBA');a=np.array(im)[...,3].astype(float)
    if a.min()>250: a=255-np.array(im.convert('L')).astype(float)
    a=ndimage.gaussian_filter(a,1.2)>128
    h,W=a.shape
    # marching via shapely union of row runs, then simplify
    boxes=[]
    for y in range(h):
        r=np.diff(np.concatenate([[0],a[y].astype(int),[0]]));
        for s,e in zip(np.where(r==1)[0],np.where(r==-1)[0]): boxes.append(box(s,h-y-1,e,h-y+.01))
    g=U(boxes).buffer(1.2).buffer(-1.2).simplify(.8);b=g.bounds
    g=A.translate(g,-b[0],-b[1]);k=w/(b[2]-b[0]);return A.scale(g,k,k,origin=(0,0))
def polys(g):
    if g.is_empty:return[]
    if g.geom_type=='Polygon':return[g]
    return [p for q in g.geoms for p in polys(q)]
