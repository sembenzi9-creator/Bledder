import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import vid, vid2
from vid import W,H,FPS,eo,eexp,eback,clamp,text,anton,mont,render
from vid2 import BG, snow, caption, pair, RED, WHITE, a5
S=3  # supersample
Z=1.55; ZC=(560,900)
SKIN=(214,204,192); SKIN_D=(170,160,148); STRAP=(18,18,18); EDGE=(105,105,105)
FW=(470,612)  # forearm x range
def P(x,y,dy): return (x*S,(y+dy)*S)

def draw_scene(st):
    """st: dict with arm_y, band(0-1), tail_len, bar_a, wrap(theta max rad), roll, fingers(0-1), lift"""
    img=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(img)
    dy=-st['lift']+st['arm_y']
    C=(540,980); r=50
    cx0,cy0=C[0],C[1]+dy
    if st['bar_a']>0:
        al=int(255*st['bar_a']); ang=math.radians(-28); ux,uy=math.cos(ang),math.sin(ang); nx,ny=-uy,ux
        Lb=1500; r2=r*0.55
        poly=[(cx0+nx*r,cy0+ny*r),(cx0-nx*r,cy0-ny*r),(cx0+ux*Lb-nx*r2,cy0+uy*Lb-ny*r2),(cx0+ux*Lb+nx*r2,cy0+uy*Lb+ny*r2)]
        d.polygon([(x*S,y*S) for x,y in poly],fill=(150,150,150,al))
        hp=[(cx0-nx*r*0.5,cy0-ny*r*0.5),(cx0+ux*Lb-nx*r2*0.5,cy0+uy*Lb-ny*r2*0.5)]
        d.line([(x*S,y*S) for x,y in hp],fill=(205,205,205,al),width=int(r*0.35*S))
    # forearm + palm
    hd=st.get('hand_dy',0)
    def arm(dd):
        d.rounded_rectangle((FW[0]*S,(-200+dd)*S,FW[1]*S,(900+dd)*S),radius=60*S,fill=SKIN)
        d.rounded_rectangle(((FW[0]-6)*S,(800+dd)*S,(FW[1]+6)*S,(935+dd)*S),radius=55*S,fill=SKIN)
        d.line(((FW[0]+30)*S,(860+dd)*S,(FW[0]+30)*S,(915+dd)*S),fill=SKIN_D,width=5*S)
    arm(dy+hd)
    # band on wrist
    by=-500+(760+500)*st['band']
    if st['band']>0:
        yb=by+dy+hd
        d.rounded_rectangle(((FW[0]-14)*S,(yb-34)*S,(FW[1]+14)*S,(yb+34)*S),radius=14*S,fill=STRAP,outline=EDGE,width=3*S)
        # little logo patch
        d.rounded_rectangle(((540-30)*S,(yb-20)*S,(540+30)*S,(yb+20)*S),radius=5*S,fill=(40,40,40))
        f=mont(28*S,'Black'); d.text((540*S,yb*S),'S',font=f,fill=WHITE,anchor='mm')
    # bar
    ba=st['bar_a']
    cx,cy=C[0],C[1]+dy
    pts=[]
    A=(598,(760+34)+dy+hd)
    if st['band']>=1:
        if st['wrap']<=0:
            pts=[A,(A[0]+ (C[0]+r+17-A[0])*1.0, A[1]+st['tail_len'])]
        else:
            pts=[A]
            n=max(2,int(st['wrap']/0.05))
            for i in range(n+1):
                th=st['wrap']*i/n
                R=r+17+34*th/(2*math.pi)
                pts.append((cx+R*math.cos(th),cy+R*math.sin(th)))
    if ba>0:
        al=int(255*ba)
        # bar shaft going into depth (subtle)
        d.ellipse(((cx-r)*S,(cy-r)*S,(cx+r)*S,(cy+r)*S),fill=(200,200,200,al),outline=(120,120,120,al),width=3*S)
        d.ellipse(((cx-r+14)*S,(cy-r+14)*S,(cx+r-14)*S,(cy+r-14)*S),fill=(160,160,160,al))
        for k in range(10):
            a=st['roll']+k*2*math.pi/10
            d.line(((cx+(r-12)*math.cos(a))*S,(cy+(r-12)*math.sin(a))*S,(cx+(r-3)*math.cos(a))*S,(cy+(r-3)*math.sin(a))*S),fill=(110,110,110,al),width=3*S)
    if len(pts)>1:
        sp=[(x*S,y*S) for x,y in pts]
        d.line(sp,fill=EDGE,width=40*S,joint='curve')
        for p in sp: d.ellipse((p[0]-20*S,p[1]-20*S,p[0]+20*S,p[1]+20*S),fill=EDGE)
        d.line(sp,fill=STRAP,width=34*S,joint='curve')
        for p in sp[1:]: d.ellipse((p[0]-17*S,p[1]-17*S,p[0]+17*S,p[1]+17*S),fill=STRAP)
        # SÆVON text along straight tail
        x0,y0=pts[0]; x1,y1=pts[1]
        L=math.hypot(x1-x0,y1-y0)
        if L>150:
            t=Image.new('RGBA',(200*S,40*S),(0,0,0,0)); td=ImageDraw.Draw(t)
            td.text((100*S,20*S),'SÆVON',font=mont(22*S,'Black'),fill=WHITE,anchor='mm')
            ang=math.degrees(math.atan2(y1-y0,x1-x0))
            t=t.rotate(-ang,expand=True,resample=Image.BICUBIC)
            mx,my=(x0+x1)/2,(y0+y1)/2+10
            img.alpha_composite(t,(int(mx*S-t.width/2),int(my*S-t.height/2)))
    # fingers
    if st['fingers']>0:
        Rf=r+17+34*1.5+18
        a0=math.radians(255); a1=math.radians(255-150*st['fingers'])
        n=40; fp=[((cx+Rf*math.cos(a0+(a1-a0)*i/n))*S,(cy+Rf*math.sin(a0+(a1-a0)*i/n))*S) for i in range(n+1)]
        d.line(fp,fill=SKIN_D,width=66*S,joint='curve')
        d.line(fp,fill=SKIN,width=58*S,joint='curve')
        e=fp[-1]; d.ellipse((e[0]-29*S,e[1]-29*S,e[0]+29*S,e[1]+29*S),fill=SKIN)
        # knuckle lines
        for k in range(1,4):
            i=int(n*k/4*st['fingers']) if st['fingers']>0.3 else None
        # thumb
        b0=math.radians(290); b1=math.radians(290+50*st['fingers'])
        tp=[((cx+Rf*math.cos(b0+(b1-b0)*i/20))*S,(cy+Rf*math.sin(b0+(b1-b0)*i/20))*S) for i in range(21)]
        d.line(tp,fill=SKIN_D,width=58*S,joint='curve'); d.line(tp,fill=SKIN,width=50*S,joint='curve')
        e=tp[-1]; d.ellipse((e[0]-25*S,e[1]-25*S,e[0]+25*S,e[1]+25*S),fill=SKIN)
    bw,bh=W/Z,H/Z; x0=ZC[0]-bw/2; y0=ZC[1]-bh/2
    img=img.resize((W,H),Image.LANCZOS,box=(x0*S,y0*S,(x0+bw)*S,(y0+bh)*S))
    # soft shadow
    sh=img.getchannel('A').resize((W//4,H//4)).filter(ImageFilter.GaussianBlur(6)).resize((W,H))
    shl=Image.new('RGBA',(W,H),(0,0,0,0)); shl.putalpha(sh.point(lambda v:int(v*0.45)))
    return shl,img

def frame(st,t,cap=None,num=None,ca=1.0):
    c=BG.copy(); snow(c,t,0.5)
    shl,img=draw_scene(st)
    c.alpha_composite(shl,(16,30)); c.alpha_composite(img)
    if num:
        lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
        d.text((W/2,1450),num,font=anton(130),fill=RED+(int(255*ca),),anchor='mm')
        c.alpha_composite(lay)
    if cap: caption(c,cap,1590,60,ca)
    return c

BASE=dict(arm_y=0,band=0,tail_len=186,bar_a=0,wrap=0,roll=0,fingers=0,lift=0,hand_dy=0)
def st(**k): s=dict(BASE); s.update(k); return s

def b0(t):  # 2.5 intro with real product
    c=BG.copy(); snow(c,t)
    a=eo(t/0.5); pair(c,W/2,330,1.25,alpha=a)
    caption(c,['HOW IT WORKS'],1600,0,eo((t-0.2)/0.4),font=anton(150))
    caption(c,['SÆVON Lifting Straps'],1720,52,eo((t-0.5)/0.4),font=mont(52,'SemiBold'))
    return c
def b1(t):  # 3.0 loop on wrist
    arm=-700*(1-eo(t/0.7))
    band=eo((t-0.6)/1.0)
    s=st(arm_y=arm,band=band,bar_a=eo((t-2.2)/0.6))
    return frame(s,t+2.5,['Slide your hand','through the loop'],'01',eo((t-0.2)/0.4))
def b2(t):  # 3.5 wrap
    w=2*math.pi*eo((t-0.3)/2.6)
    return frame(st(band=1,bar_a=1,wrap=w),t+5.5,['Wrap the strap','around the bar'],'02',eo(t/0.3))
def b3(t):  # 2.5 roll
    u=eo((t-0.2)/1.8)
    return frame(st(band=1,bar_a=1,wrap=2*math.pi+math.pi*u,roll=math.pi*u,hand_dy=40*u),t+9,['Roll it tight','toward you'],'03',eo(t/0.3))
def b4(t):  # 3.0 grip and lift
    f=eo(t/0.8); L=260*eback((t-1.0)/0.9,1.1)
    return frame(st(band=1,bar_a=1,wrap=3*math.pi,roll=math.pi,hand_dy=40,fingers=f,lift=L),t+11.5,['Grip, lock in','and lift'],'04',eo(t/0.3))
SC=[('b0',b0,2.5),('b1',b1,3.0),('b2',b2,3.5),('b3',b3,2.5),('b4',b4,3.0),('a5',a5,4.0)]
if __name__=='__main__':
    if sys.argv[1]=='stills':
        ims=[fn(t).convert('RGB').resize((360,640)) for fn,t in [(b0,2.4),(b1,2.9),(b2,2.0),(b3,2.4),(b4,0.9),(b4,2.9)]]
        sh=Image.new('RGB',(370*6,640),'white')
        for i,m in enumerate(ims): sh.paste(m,(i*370,0))
        sh.save('sheet3.png')
    else:
        for nm,fn,d in SC:
            if nm!='a5': render(nm,fn,d)
