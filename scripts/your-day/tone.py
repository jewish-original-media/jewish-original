import sys,glob,bpy,numpy as np,os
import PyOpenColorIO as O
from PIL import Image
cfg='/home/claude/shop/env/lib/python3.13/site-packages/bpy/5.3/datafiles/colormanagement/config.ocio'
_c=O.Config.CreateFromFile(cfg)
def rd(p):
    i=bpy.data.images.load(p,check_existing=False);i.colorspace_settings.name='Non-Color';w,h=i.size;a=np.empty(w*h*4,np.float32);i.pixels.foreach_get(a);bpy.data.images.remove(i);return a.reshape(h,w,4)[::-1,:,:3].copy()
def proc(look='AgX - Medium High Contrast'):
    t=O.DisplayViewTransform(src='Linear Rec.709',display='sRGB',view='AgX')
    l=O.LegacyViewingPipeline() if 0 else None
    g=O.GroupTransform()
    if look: g.appendTransform(O.LookTransform(src='Linear Rec.709',dst='Linear Rec.709',looks=look))
    g.appendTransform(t);return _c.getProcessor(g).getDefaultCPUProcessor()
P=None
def tone(a,exp=0):
    global P
    if P is None:
        try:P=proc()
        except Exception as e:print('look fail',e);P=proc(None)
    b=np.ascontiguousarray((a*2**exp).astype(np.float32));P.applyRGB(b);return np.clip(b,0,1)
if __name__=='__main__':
    a=sum(rd(p) for p in sys.argv[2].split('+'));Image.fromarray((tone(a,float(sys.argv[3]) if len(sys.argv)>3 else 0)*255).astype('uint8')).save(sys.argv[1])
