import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import vid
from vid import W,H,FPS,LO,RO,eo,eexp,eback,clamp,place,text,anton,mont,render
def tight(im):
    a=im.getchannel('A').filter(ImageFilter.MinFilter(11)).filter(ImageFilter.GaussianBlur(1.5))
    rgb=np.array(im.convert('RGB')).astype(float)
    lum=rgb.mean(2); edge=np.array(im.getchannel('A').filter(ImageFilter.MinFilter(25)))<250
    rgb[edge & (lum>70)] *= 0.35
    out=Image.fromarray(rgb.clip(0,255).astype(np.uint8)); out.putalpha(a); return out
L=tight(vid.L); R=tight(vid.R)
RED=(200,22,40); WHITE=(255,255,255)
def dark_bg(cy=0.45, warm=1.0):
    yy,xx=np.mgrid[0:H,0:W]
    d=np.sqrt(((xx-W/2)/W)**2+((yy-H*cy)/H*0.75)**2)
    v=np.clip(1-d*1.6,0,1)**1.6
    base=np.array([16,15,15.]); hi=np.array([118,108,98.])
    arr=base+(hi-base)*v[...,None]
    a=np.dstack([arr,np.full((H,W),255.)]).astype(np.uint8)
    return Image.fromarray(a,'RGBA')
BG=dark_bg(); BG2=dark_bg(0.38)
EMO=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
def emoji(ch,size):
    im=Image.new('RGBA',(136,128),(0,0,0,0)); ImageDraw.Draw(im).text((0,0),ch,font=EMO,embedded_color=True)
    im=im.crop(im.getbbox()); k=size/im.height
    return im.resize((int(im.width*k),size),Image.LANCZOS)
GIFT=emoji('🎁',70); FIRE=emoji('🔥',70); TREE=emoji('🎄',70)

random.seed(7)
FLAKES=[(random.random()*W,random.random()*H,random.uniform(2,7),random.uniform(60,160),random.random()*6.28) for _ in range(110)]
def snow(c,t,amt=1.0):
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    for x,y,r,sp,ph in FLAKES:
        yy=(y+sp*t)%(H+40)-20; xx=x+18*math.sin(t*0.9+ph)
        d.ellipse((xx-r,yy-r,xx+r,yy+r),fill=(255,255,255,int((60+r*20)*amt)))
    c.alpha_composite(lay.filter(ImageFilter.GaussianBlur(1.2)))

def caption(c,lines,y,size=64,a=1.0,icon=None,font=None):
    """Instagram-style caption: white bold with soft shadow"""
    font=font or mont(size,'Bold')
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    ys=[y+i*int(size*1.2) for i in range(len(lines))]
    for ln,yy in zip(lines,ys): d.text((W/2,yy),ln,font=font,fill=(0,0,0,int(170*a)),anchor='mm')
    lay=lay.filter(ImageFilter.GaussianBlur(6))
    d=ImageDraw.Draw(lay)
    for ln,yy in zip(lines,ys): d.text((W/2,yy),ln,font=font,fill=WHITE+(int(255*a),),anchor='mm')
    if icon is not None:
        w=d.textlength(lines[-1],font=font); ic=icon.copy(); ic.putalpha(ic.getchannel('A').point(lambda v:int(v*a)))
        lay.alpha_composite(ic,(int(W/2+w/2+14),int(ys[-1]-ic.height/2)))
    c.alpha_composite(lay)

def pair(c,cx,top,s,alpha=1.0,dl=0,dr=0):
    ox=cx-269*s; oy=top
    place(c,R,ox+(RO[0]+R.width/6)*s, oy+(RO[1]+R.height/6)*s - dr, s,0,alpha=alpha)
    place(c,L,ox+(LO[0]+L.width/6)*s, oy+(LO[1]+L.height/6)*s + dl, s,0,alpha=alpha)

def a1(t):  # 3.5 hook
    c=BG.copy(); snow(c,t)
    s=1.35+0.04*t/3.5
    pl=eback((t-0.25)/0.8,1.2); pr=eback((t-0.4)/0.8,1.2)
    pair(c,W/2,560-0.04*t/3.5*400,s,dl=1500*(1-pl),dr=1500*(1-pr))
    a=eo(t/0.4)
    caption(c,['The Perfect Christmas Gift','for a Gym Lover'],250,66,a,GIFT)
    return c

def a2(t):  # 3.0 close-up
    c=BG2.copy(); snow(c,t+3.5,0.7)
    p=t/3.0; s=2.6+0.5*eo(p); ang=8-5*p
    px,py=150,95; cx0,cy0=R.width/6,R.height/6
    vx,vy=(cx0-px)*s,(cy0-py)*s; th=math.radians(ang)
    rx=vx*math.cos(th)+vy*math.sin(th); ry=-vx*math.sin(th)+vy*math.cos(th)
    place(c,R,W/2+rx+30*p,H*0.52+ry,s,ang)
    caption(c,['Grip that doesn\'t quit'],300,70,eo(t/0.35),FIRE)
    return c

def a3(t):  # 2.5 wordmark sweep
    c=BG.copy(); snow(c,t+6.5,0.7)
    p=t/2.5
    place(c,L,W/2-380+760*(0.5*eo(p*1.6)+0.5*p),H*0.55,2.0,-90)
    caption(c,['Deadlifts. Rows. Shrugs.'],330,70,eo(t/0.35))
    return c

WORDS=['PULL.','HOLD.','REPEAT.']
def a4(t):  # 1.5 punch beats
    i=min(2,int(t/0.5)); lt=t-i*0.5
    c=Image.new('RGBA',(W,H),(RED if i==1 else (12,12,12))+(255,))
    k=1.2-0.2*eexp(lt/0.2)
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    d.text((W/2,H/2),WORDS[i],font=anton(300),fill=WHITE,anchor='mm')
    lay=lay.resize((int(W*k),int(H*k)),Image.BICUBIC)
    c.alpha_composite(lay,(int((W-lay.width)/2),int((H-lay.height)/2)))
    return c

def a5(t):  # 4.0 end card
    c=BG.copy(); snow(c,t+9,1.0)
    a=eo(t/0.6)
    pair(c,W/2,200+40*(1-a),1.0,alpha=a)
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    b=eo((t-0.4)/0.5)
    text(d,(W/2,1320+30*(1-b)),'SÆVON',mont(170,'Black'),WHITE+(int(255*b),),spacing=10)
    cc=eo((t-0.7)/0.5)
    text(d,(W/2,1440),'LIFTING STRAPS',mont(40,'SemiBold'),(200,192,182,int(255*cc)),spacing=14)
    e=eo((t-1.1)/0.4)
    if e>0:
        pw,ph=440,104; sc=0.85+0.15*eback((t-1.1)/0.4)
        pill=Image.new('RGBA',(pw,ph),(0,0,0,0)); pd=ImageDraw.Draw(pill)
        pd.rounded_rectangle((0,0,pw-1,ph-1),radius=ph//2,fill=RED+(255,))
        text(pd,(pw/2,ph/2+2),'BLACK WEEK',mont(40,'Black'),WHITE,spacing=6)
        pill=pill.resize((int(pw*sc),int(ph*sc)),Image.BICUBIC)
        pill.putalpha(pill.getchannel('A').point(lambda v:int(v*e)))
        lay.alpha_composite(pill,(int(W/2-pill.width/2),int(1590-pill.height/2)))
    c.alpha_composite(lay)
    f=eo((t-1.5)/0.5)
    if f>0: caption(c,['Gift it this Christmas'],1740,48,f,TREE,font=mont(48,'SemiBold'))
    return c

SC=[('a1',a1,3.5),('a2',a2,3.0),('a3',a3,2.5),('a4',a4,1.5),('a5',a5,4.0)]
if __name__=='__main__':
    if sys.argv[1]=='stills':
        ims=[fn(t).convert('RGB').resize((432,768)) for fn,t in [(a1,3.3),(a2,2.8),(a3,1.2),(a4,0.6),(a5,3.8)]]
        sh=Image.new('RGB',(432*5+40,768),'white')
        for i,m in enumerate(ims): sh.paste(m,(i*442,0))
        sh.save('sheet2.png')
    else:
        for nm,fn,d in SC: render(nm,fn,d)
