# python3 compose.py ../photo.jpg   (needs opencv-python-headless, scipy)
import cv2, numpy as np, os, sys
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
K=2; W,H=1080*K,1920*K
SC,CX,OX,OY=2.05,635,545,-130                      # source photo -> ad coordinates
rng=np.random.default_rng(7)
def lin(a): return a.astype(np.float32)/255.
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s)
# ---------- arm: remove tennis bracelet, cut out, upscale ----------
im=lin(cv2.imread(HERE+'arm.jpg'))
# traced arm outline: (y, x) at 2x, x relative to column 400
L=[(0,18),(60,38),(130,55),(220,78),(300,104),(375,142),(430,166),(500,182),(560,183),(640,179),(720,181),(800,187),(880,194),(960,200),(1040,203),(1110,205),(1200,206),(1300,208),(1400,211),(1500,213),(1600,215),(1700,214),(1800,212),(1900,209),(2000,206)]
R=[(0,800),(80,800),(180,798),(260,790),(340,775),(410,755),(470,737),(540,721),(620,709),(700,702),(780,702),(860,708),(940,718),(1020,728),(1090,738),(1160,747),(1240,756),(1320,765),(1400,776),(1480,786),(1570,799),(1660,813),(1750,828),(1840,842),(1920,853),(2000,861)]
_y=np.arange(1000)*2; l=400+PchipInterpolator(*zip(*L))(_y)/2; r=400+PchipInterpolator(*zip(*R))(_y)/2
bx=np.array([182,230,300,380,450,520,580,650,700,740,765,780,775,760])/2+400
by=np.array([1178,1160,1147,1138,1131,1127,1129,1135,1147,1168,1190,1215,1240,1258])/2
m=np.zeros(im.shape[:2],np.uint8); cv2.polylines(m,[np.int32(np.c_[bx,by])],False,255,30); cv2.polylines(m,[np.int32(np.c_[bx,by+7])],False,255,30)
yy,xx=np.mgrid[0:1000,0:1000]
inside=(xx>l[:,None]+1)&(xx<r[:,None]-1)
u=(xx-l[:,None])/(r-l)[:,None]                      # fill band by blending skin above/below at the same relative width
def samp(y,uu): 
    yi=np.clip(y,0,999); X=(l[yi.astype(int)]+uu*(r-l)[yi.astype(int)]).astype(np.float32)
    return cv2.remap(im,X,y.astype(np.float32),cv2.INTER_LINEAR)
cyl=np.interp(xx[0],bx[:12],by[:12])
top=np.broadcast_to(cyl-20,(1000,1000)); bot=np.broadcast_to(cyl+30,(1000,1000))
uc=np.clip(u,.012,.988)
A=samp(np.clip(top-(yy-top)*.8,0,999),uc); B=samp(np.clip(bot+(bot-yy)*.8,0,999),uc)   # mirrored skin keeps the real texture
t=np.clip((yy-top)/(bot-top),0,1); t=(t*t*(3-2*t))[...,None]
band=A*(1-t)+B*t
ma=G(((yy>top)&(yy<bot)).astype(np.float32),2.5)[...,None]
im=np.where(True,im*(1-ma)+band*ma,im)
M=np.float32([[SC*K,0,(OX-CX*SC)*K],[0,SC*K,OY*K]])
arm=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
Y=np.arange(H)/K; sy=np.clip((Y-OY)/SC,0,999)
Lx=(np.interp(sy,np.arange(1000),l)-CX)*SC+OX+1.6; Rx=(np.interp(sy,np.arange(1000),r)-CX)*SC+OX-2.2
X=np.arange(W)[None]/K
alpha=np.clip((X-Lx[:,None])/1.6+.5,0,1)*np.clip((Rx[:,None]-X)/1.6+.5,0,1); alpha=G(alpha.astype(np.float32),1.6)[...,None]
# skin grade: sharpen, lift/cool the shadows, a little less orange, fine pores
arm=np.clip(arm+.55*(arm-G(arm,3.2)),0,1)
n=rng.normal(0,1,(H,W)).astype(np.float32); pores=G(n,1.4)*3.4+G(rng.normal(0,1,(H,W)).astype(np.float32),3.0)*2
lum=arm.mean(2,keepdims=True); arm=np.clip(arm*(1+.022*pores[...,None]),0,1)
arm=arm+(lum-arm)*.12; arm=np.clip(arm,0,1)**.95*1.05
arm+=np.float32([.050,.026,.016])*(1-lum)**3
# ---------- backdrop ----------
yn,xn=np.mgrid[0:H,0:W].astype(np.float32); xn=xn/W; yn=yn/H
d=np.sqrt(((xn-.52)/.80)**2+((yn-.50)/.66)**2); d=np.clip(d,0,1.25)/1.25
stops=[0,.35,.62,.85,1]; cols=np.array([[164,146,144],[150,133,131],[112,98,95],[70,57,53],[46,34,31]],np.float32)/255  # BGR
bg=np.stack([np.interp(d,stops,cols[:,c]) for c in range(3)],-1).astype(np.float32)
bg*=1-.10*G(alpha[...,0],60)[...,None]                         # soft occlusion behind the arm
wrap=(1-G(alpha[...,0],14))[...,None]                          # light wrap from the backdrop
arm=arm*(1-.20*wrap)+bg*.20*wrap
base=bg*(1-alpha)+arm*alpha
# ---------- bracelets ----------
PTS=np.array([(745,672),(690,668),(640,662),(540,637),(460,605),(400,572),(350,545),(285,500),(220,445),(170,380),(125,310),(90,235),(62,155),(45,90),(38,30),(36,4)],float)*.75   # chain centre line in 1200px cutout
def load(mn):
    a=cv2.imread(HERE+f'groot-{mn}.webp',-1).astype(np.float32)/255; a[...,:3]*=a[...,3:]
    return cv2.resize(a,(1200,665),interpolation=cv2.INTER_AREA)
def centre(a):
    seg=np.r_[0,np.cumsum(np.hypot(*np.diff(PTS,axis=0).T))]; s=np.arange(0,seg[-1],2.)
    P=np.c_[CubicSpline(seg,PTS[:,0])(s),CubicSpline(seg,PTS[:,1])(s)]
    for _ in range(3):
        T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.c_[-T[:,1],T[:,0]]
        o=np.arange(-17,18); Q=P[:,None]+N[:,None]*o[None,:,None]
        v=cv2.remap(a[...,3],Q[...,0].astype(np.float32),Q[...,1].astype(np.float32),cv2.INTER_LINEAR); v=np.clip((v-.93)/.07,0,1)
        off=(v*o).sum(1)/np.maximum(v.sum(1),1e-3); off=gaussian_filter1d(np.where(v.sum(1)>2,off,0),14,mode='nearest'); P=P+N*off[:,None]
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; return s,P,np.c_[-T[:,1],T[:,0]]
POLY=(np.array([(27,22),(31,17),(38,16),(46,20),(53,27),(119,35),(122,32),(128,29),(136,30),(142,35),(150,34),(158,37),(164,44),(176,54),(189,69),(201,86),(210,98),(216,108),(220,120),(222,130),(228,132),(233,143),(231,152),(225,157),(220,161),(212,171),(201,179),(190,184),(178,186),(165,185),(150,181),(138,176),(128,175),(122,179),(119,185),(112,188),(105,184),(101,176),(97,173),(60,170),(30,167),(22,173),(12,173),(8,165),(13,156),(20,149),(24,120),(27,80),(31,45),(27,32)],float))
def key(a):                                                     # drop soft shadow + pale residue inside the links
    al=a[...,3]; c=a[...,:3]/np.maximum(al[...,None],1e-3); sat=1-c.min(2)/np.maximum(c.max(2),1e-3)
    k=np.clip((al-.9)/.09,0,1); pale=np.clip((.40-sat)/.10,0,1)*np.clip((c.max(2)-.62)/.12,0,1)
    k=k*(1-.93*cv2.blur(pale,(2,2))); return np.dstack([c*k[...,None],k])
def samp1(a,p):
    n=len(p); w=1000; q=np.zeros((-(-n//w)*w,2),np.float32); q[:n]=p; q=q.reshape(-1,w,2)
    return cv2.remap(a,q[...,0],q[...,1],cv2.INTER_LINEAR).reshape(-1,a.shape[2])[:n]
SKINL=G(base.mean(2),40)
def bracelet(mn,yc,off,tilt,sag=46,pw=110):
    a=load(mn); s,P,N=centre(a); ka=key(a)
    # pendant position in cutout (1200px): polygon box is 250x200 photo px -> align on known corners
    pscale=(1068-712)*.75/225.; po=np.array([706*.75+0, 547*.75-15*pscale])
    poly=POLY*pscale+po
    sc=pw/((POLY[:,0].max()-POLY[:,0].min())*pscale)            # cutout px -> ad px
    yi=int((yc+20)*K); xl,xr=Lx[yi]-2.5,Rx[yi]+2.5; xc,R=(xl+xr)/2,(xr-xl)/2
    th=np.linspace(-np.pi/2,np.pi/2,3000)
    cx=xc+R*np.sin(th); cy=yc+sag*(1-np.cos(th))+tilt*np.sin(th)
    ds=np.sqrt((R*np.cos(th))**2+(.35*R*np.sin(th))**2+(tilt*np.cos(th)+sag*np.sin(th))**2)*(th[1]-th[0]); arc=np.r_[0,np.cumsum(ds)[:-1]]
    i0=np.argmin(abs(cx-(xc+off))); arc-=arc[i0]
    lay=np.zeros((H,W,4),np.float32)
    y0,y1=int((yc-90)*K),int((yc+sag+90)*K); gy,gx=np.mgrid[y0:y1,0:W]; pt=np.c_[gx.ravel()/K,gy.ravel()/K]
    C=np.c_[cx,cy]; T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; NN=np.c_[-T[:,1],T[:,0]]
    dist,ix=cKDTree(C).query(pt,distance_upper_bound=14); ok=np.isfinite(dist)&(ix>0)&(ix<2999)
    ixo=ix[ok]; nd=((pt[ok]-C[ixo])*NN[ixo]).sum(1)/sc; al=arc[ixo]/sc; half=pw/2/sc-31
    q=np.abs(al)-half+np.where(al<0,0,7)
    inn=np.clip((q-9)/2,0,1)*(q<s[-1]-8)*np.clip((np.cos(th[ixo])-.10)/.06,0,1); q=np.clip(q,0,s[-1]-2)
    p=np.c_[np.interp(q,s,P[:,0]),np.interp(q,s,P[:,1])]; nn=np.c_[np.interp(q,s,N[:,0]),np.interp(q,s,N[:,1])]
    # going outwards (left) the cutout normal points down/up consistently; mirror for the right side
    sg=np.where(nn[:,1]<0,1,1)*(-1); p=p+nn*(nd*sg)[:,None]
    v=samp1(ka,p)*inn[:,None]
    reg=lay[y0:y1].reshape(-1,4); tmp=np.zeros_like(reg); tmp[ok]=v; lay[y0:y1]=tmp.reshape(y1-y0,W,4)
    # rigid pendant
    pm=np.zeros(a.shape[:2],np.uint8); big=cv2.resize(pm,None,fx=4,fy=4); cv2.fillPoly(big,[np.int32(poly*4)],255); pm=cv2.resize(big,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    c=a[...,:3]/np.maximum(a[...,3:],1e-3); pm=cv2.GaussianBlur(pm*np.clip((a[...,3]-.88)/.11,0,1),(0,0),.6); pa=np.dstack([c*pm[...,None],pm])
    ang=np.degrees(np.arctan2(T[i0,1],T[i0,0]))-4; mid=(poly.min(0)+poly.max(0))/2; mid[1]=674*.75+3
    MM=cv2.getRotationMatrix2D(tuple(mid),-ang,sc*K); MM[:,2]+=np.array([cx[i0],cy[i0]])*K-mid
    pl=cv2.warpAffine(pa,MM,(W,H),flags=cv2.INTER_AREA)
    lay=pl+lay*(1-pl[...,3:])
    box=(cv2.transform(poly[None],MM)[0]/K); return np.clip(lay,0,1),box
out=base
info=[]
for mn,yc,off,tilt in [('12',772,4,-2),('05',903,26,5),('07',1036,-34,2)]:
    J,box=bracelet(mn,yc,off,tilt); info.append((mn,box.min(0).round(),box.max(0).round()))
    ja=J[...,3]
    def sh(dx,dy,b,st): return st*G(cv2.warpAffine(ja,np.float32([[1,0,dx*K],[0,1,dy*K]]),(W,H)),b*K)
    sd=np.clip(sh(-3,7,5,.62)+sh(-1.2,2.6,1.6,.55),0,.85)[...,None]*alpha
    out=out*(1-sd*np.float32([.93,.86,.78]))
    li=np.clip((SKINL/.44)**.55,.42,1.08)[...,None]
    col=J[...,:3]*li
    out=col+out*(1-J[...,3:])
# ---------- finish ----------
v=1-.62*np.clip((np.sqrt(((xn-.5)/.78)**2+((yn-.5)/.60)**2)-.62)/.75,0,1)**1.35
out=out*v[...,None]
out=out+G(rng.normal(0,1,(H,W)).astype(np.float32),.8)[...,None]*.012
o=cv2.resize(np.clip(out,0,1),(1080,1920),interpolation=cv2.INTER_AREA)
cv2.imwrite(sys.argv[1],np.uint8(o*255+.5),[cv2.IMWRITE_JPEG_QUALITY,96])
for i in info: print(i)
