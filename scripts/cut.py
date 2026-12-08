import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageFilter; import numpy as np
from scipy import ndimage
src=Image.open(ROOT+'/assets/saevon-straps.png').convert('RGB')
im=np.array(src).astype(float)
l=im.mean(2)
H,W=l.shape
yy,xx=np.mgrid[0:H,0:W]
banner = (xx-yy) > 360
m=(l<130)&~banner; m=ndimage.binary_closing(m,iterations=2)
m=ndimage.binary_opening(m,iterations=1)
lab,n=ndimage.label(m)
sizes=ndimage.sum(m,lab,range(1,n+1))
for k,name in [(np.argsort(sizes)[-1]+1,None),(np.argsort(sizes)[-2]+1,None)]:
    comp=ndimage.binary_fill_holes(lab==k)
    sl=ndimage.find_objects(comp.astype(int))[0]
    # soft alpha: from luminance near edges
    a=comp.astype(float)
    a=ndimage.gaussian_filter(a,0.7)
    # unpremultiply-ish: edges against white; darken edge color
    dist=ndimage.distance_transform_edt(comp)
    mn=np.dstack([ndimage.grey_erosion(im[...,i],size=(7,7)) for i in range(3)])
    band=(dist<4)[...,None]
    rgb=np.where(band,np.minimum(im,mn+10),im)
    rgba=np.dstack([rgb, a*255]).astype(np.uint8)
    out=Image.fromarray(rgba,'RGBA').crop((sl[1].start-2,sl[0].start-2,sl[1].stop+2,sl[0].stop+2))
    nm='left' if sl[1].start<100 else 'right'
    out.save(ROOT+'/assets/strap-'+nm+'.png'); print(nm,out.size,sl)
