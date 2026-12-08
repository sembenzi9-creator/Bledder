import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import vid, vid2, vid3
from vid import W,H,FPS,eo,eexp,eback,text,anton,mont,render,place
from vid2 import L,R,LO,RO,RED,WHITE,GIFT,FIRE,emoji,pair
# ---- blurred gym-style background ----
def gym_bg(seed=3):
    random.seed(seed)
    c=Image.new('RGB',(W,H),(14,14,16)); d=ImageDraw.Draw(c)
    # ceiling light strips
    for i in range(7):
        y=80+i*70; x=random.randint(-200,700); w=random.randint(250,600)
        d.polygon([(x,y),(x+w,y-30),(x+w,y-14),(x,y+16)],fill=(235,235,240))
    # floor + machines silhouettes
    d.rectangle((0,1250,W,H),fill=(22,22,24))
    for i in range(6):
        x=random.randint(-100,W); hgt=random.randint(400,800)
        d.rectangle((x,1250-hgt,x+random.randint(60,160),1250),fill=(30,30,33))
        d.rectangle((x+10,1250-hgt+40,x+50,1250-hgt+160),fill=(205,170,30))
    for i in range(18):
        x=random.randint(0,W); y=random.randint(500,1300); r=random.randint(6,22)
        d.ellipse((x-r,y-r,x+r,y+r),fill=random.choice([(255,255,255),(230,190,40),(255,80,80)]))
    c=c.filter(ImageFilter.GaussianBlur(28))
    arr=np.array(c).astype(float)
    yy,xx=np.mgrid[0:H,0:W]; v=((xx-W/2)/W)**2+((yy-H/2)/H)**2
    arr*=(1-0.9*v)[...,None]
    g=np.exp(-(((xx-W/2)/(W*0.45))**2+((yy-H*0.55)/(H*0.3))**2)); arr+=(g*70)[...,None]*np.array([1,0.95,0.88])
    return Image.fromarray(arr.clip(0,255).astype(np.uint8)).convert('RGBA')
GYM=gym_bg()
def bg(t):
    dx=int(14*math.sin(t*1.3)); dy=int(10*math.cos(t*1.1))
    c=Image.new('RGBA',(W,H)); c.alpha_composite(GYM.transform((W,H),Image.AFFINE,(1,0,dx,0,1,dy),Image.BILINEAR))
    return c
def ig_caption(c,lines,icon=None):
    f=mont(58,'SemiBold'); y0=250
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    for i,ln in enumerate(lines): d.text((W/2,y0+i*72),ln,font=f,fill=(0,0,0,200),anchor='mm')
    lay=lay.filter(ImageFilter.GaussianBlur(4)); d=ImageDraw.Draw(lay)
    for i,ln in enumerate(lines): d.text((W/2,y0+i*72),ln,font=f,fill=WHITE,anchor='mm',stroke_width=1,stroke_fill=(30,30,30))
    if icon is not None:
        w=d.textlength(lines[-1],font=f); lay.alpha_composite(icon,(int(W/2+w/2+10),int(y0+(len(lines)-1)*72-icon.height/2)))
    c.alpha_composite(lay)
HOOK=['The Perfect Christmas Gift','for a Gym Lover']; G=emoji('🎁',60); F=emoji('🔥',60)
def wob(t,a=1.0): return a*(6*math.sin(t*2.1)+3*math.sin(t*5.3)), a*(8*math.cos(t*1.7)+3*math.sin(t*4.1)), a*(1.2*math.sin(t*1.5))

def c1(t):  # 3.5 hands holding up both straps (handheld feel)
    c=bg(t); x,y,r=wob(t)
    s=1.45+0.05*t/3.5; a=eo(t/0.3)
    ox=W/2-269*s+x; oy=470+y
    place(c,R,ox+(RO[0]+R.width/6)*s,oy+(RO[1]+R.height/6)*s,s,r,alpha=a)
    place(c,L,ox+(LO[0]+L.width/6)*s,oy+(LO[1]+L.height/6)*s,s,-r,alpha=a)
    ig_caption(c,HOOK,G); return c
def c2(t):  # 2.0 close-up
    c=bg(t+3.5); x,y,r=wob(t+3.5,1.4)
    s=2.7+0.35*t/2; ang=6+r*2
    px,py=150,95; cx0,cy0=R.width/6,R.height/6
    vx,vy=(cx0-px)*s,(cy0-py)*s; th=math.radians(ang)
    rx=vx*math.cos(th)+vy*math.sin(th); ry=-vx*math.sin(th)+vy*math.cos(th)
    place(c,R,W/2+rx+x,H*0.55+ry+y,s,ang)
    ig_caption(c,HOOK,G); return c
def c3(t):  # 2.0 strap sweep showing wordmark
    c=bg(t+5.5); x,y,r=wob(t,1.2)
    place(c,L,W/2+300-600*eo(t/2.0)+x,H*0.56+y,2.1,-90+r)
    ig_caption(c,['Lifting Straps'],F); return c
def demo(st,t):
    c=bg(t); x,y,r=wob(t,0.8)
    shl,img=vid3.draw_scene(st)
    c.alpha_composite(shl,(int(16+x),int(30+y))); c.alpha_composite(img,(int(x),int(y)))
    ig_caption(c,['Lifting Straps'],F); return c
S=vid3.st; PI=math.pi
def c4(t): return demo(S(arm_y=-700*(1-eo(t/0.5)),band=eo((t-0.4)/0.7),bar_a=eo((t-1.1)/0.3)),t+7.5)       # 1.5
def c5(t): return demo(S(band=1,bar_a=1,wrap=2*PI*eo(t/1.6)),t+9)                                         # 1.8
def c6(t):
    u=eo(t/1.0)
    return demo(S(band=1,bar_a=1,wrap=2*PI+PI*u,roll=PI*u,hand_dy=40*u),t+10.8)                            # 1.2
def c7(t):
    f=eo(t/0.6); Lf=260*eback((t-0.7)/0.8,1.1)
    return demo(S(band=1,bar_a=1,wrap=3*PI,roll=PI,hand_dy=40,fingers=f,lift=Lf),t+12)                    # 2.0
def c8(t):  # 2.8 end
    c=bg(t+14); a=eo(t/0.4)
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    text(d,(W/2,800+30*(1-a)),'SÆVON',mont(170,'Black'),WHITE+(int(255*a),),spacing=10)
    b=eo((t-0.3)/0.4)
    text(d,(W/2,920),'LIFTING STRAPS',mont(40,'SemiBold'),(210,205,198,int(255*b)),spacing=14)
    e=eo((t-0.6)/0.4)
    if e>0:
        pw,ph=440,104; pill=Image.new('RGBA',(pw,ph),(0,0,0,0)); pd=ImageDraw.Draw(pill)
        pd.rounded_rectangle((0,0,pw-1,ph-1),radius=ph//2,fill=RED+(255,))
        text(pd,(pw/2,ph/2+2),'BLACK WEEK',mont(40,'Black'),WHITE,spacing=6)
        pill.putalpha(pill.getchannel('A').point(lambda v:int(v*e)))
        lay.alpha_composite(pill,(int(W/2-pw/2),int(1080-ph/2)))
    c.alpha_composite(lay)
    ig_caption(c,HOOK,G); return c
SC=[('c1',c1,3.5),('c2',c2,2.0),('c3',c3,2.0),('c4',c4,1.5),('c5',c5,1.8),('c6',c6,1.2),('c7',c7,2.0),('c8',c8,2.8)]
if __name__=='__main__':
    if sys.argv[1]=='stills':
        ims=[fn(d*0.8).convert('RGB').resize((270,480)) for _,fn,d in SC]
        sh=Image.new('RGB',(278*8,480),'white')
        for i,m in enumerate(ims): sh.paste(m,(i*278,0))
        sh.save('sheet4.png')
    else:
        for nm,fn,d in SC: render(nm,fn,d)
