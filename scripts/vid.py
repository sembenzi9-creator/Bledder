import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import sys, subprocess, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1080,1920,30
BONE=(236,233,226); INK=(14,14,14)
ANTON='/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
MONT='/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
def mont(sz,w='Black'):
    f=ImageFont.truetype(MONT,sz)
    try: f.set_variation_by_name(w)
    except Exception: pass
    return f
def anton(sz): return ImageFont.truetype(ANTON,sz)

def load(n):
    im=Image.open(ROOT+'/assets/strap-'+n+'.png').convert('RGBA')
    im=im.resize((im.width*3,im.height*3),Image.LANCZOS)
    rgb=im.convert('RGB').filter(ImageFilter.UnsharpMask(3,60,2)); rgb.putalpha(im.getchannel('A'))
    return rgb
L=load('left'); R=load('right')   # master at 3x of original pixels
# original placement (orig image coords) of crops
LO=(16,65); RO=(186,31)

def clamp(x,a=0,b=1): return max(a,min(b,x))
def eo(t): t=clamp(t); return 1-(1-t)**3
def eexp(t): t=clamp(t); return 1 if t>=1 else 1-2**(-10*t)
def eback(t,s=1.4):
    t=clamp(t)-1; return t*t*((s+1)*t+s)+1

def place(canvas, img, cx, cy, scale, angle=0, shadow=True, alpha=1.0):
    """scale relative to ORIGINAL pixels; cx,cy = where image center goes"""
    k=scale/3
    w,h=max(1,int(img.width*k)),max(1,int(img.height*k))
    im=img.resize((w,h),Image.BICUBIC)
    if angle: im=im.rotate(angle,Image.BICUBIC,expand=True)
    if alpha<1:
        a=im.getchannel('A').point(lambda v:int(v*alpha)); im.putalpha(a)
    if shadow:
        a=im.getchannel('A')
        pad=60
        sh=Image.new('L',(im.width+2*pad,im.height+2*pad),0); sh.paste(a,(pad,pad))
        sh=sh.resize((sh.width//4,sh.height//4),Image.BILINEAR).filter(ImageFilter.GaussianBlur(7)).resize((im.width+2*pad,im.height+2*pad),Image.BILINEAR)
        sh=sh.point(lambda v:int(v*0.38*alpha))
        blk=Image.new('RGBA',sh.size,(40,35,28,0)); blk.putalpha(sh)
        canvas.alpha_composite(blk,(int(cx-im.width/2-pad+14*scale/1.6),int(cy-im.height/2-pad+34*scale/1.6)))
    canvas.alpha_composite(im,(int(cx-im.width/2),int(cy-im.height/2)))

def text(d,xy,s,font,fill,anchor='mm',spacing=0):
    if spacing:
        # tracked text, centered
        widths=[d.textlength(c,font=font) for c in s]; tot=sum(widths)+spacing*(len(s)-1)
        x=xy[0]-tot/2 if anchor[0]=='m' else xy[0]
        for c,wd in zip(s,widths):
            d.text((x,xy[1]),c,font=font,fill=fill,anchor='l'+anchor[1]); x+=wd+spacing
    else: d.text(xy,s,font=font,fill=fill,anchor=anchor)

def bg_bone():
    c=Image.new('RGBA',(W,H),BONE+(255,))
    # soft vignette
    yy,xx=np.mgrid[0:H,0:W]
    v=((xx-W/2)/W)**2+((yy-H*0.45)/H)**2
    arr=np.array(c).astype(float); arr[...,:3]*= (1-0.35*v)[...,None]
    return Image.fromarray(arr.clip(0,255).astype(np.uint8),'RGBA')
BG=bg_bone()

# ---------- scenes ----------
def s1(t):  # 3.0s  straps fly in
    c=BG.copy(); d=ImageDraw.Draw(c)
    z=1.0+0.05*t/3
    a=eo((t-0.35)/0.6)
    f=anton(520)
    txt=Image.new('RGBA',(W,H),(0,0,0,0)); td=ImageDraw.Draw(txt)
    td.text((W/2,H*0.47+120*(1-a)),'GRIP',font=f,fill=(214,209,199,int(255*a)),anchor='mm')
    s=1.55*z
    ox=W/2-269*s; oy=H*0.47-495*s
    pl=eback((t-0.0)/0.85,1.2); pr=eback((t-0.15)/0.85,1.2)
    lc=(ox+(LO[0]+L.width/6)*s, oy+(LO[1]+L.height/6)*s + 1500*(1-pl))
    rc=(ox+(RO[0]+R.width/6)*s, oy+(RO[1]+R.height/6)*s - 1500*(1-pr))
    place(c,R,*rc,s,0); place(c,L,*lc,s,0)
    b=eo((t-1.3)/0.5)
    if b>0:
        cap=Image.new('RGBA',(W,H),(0,0,0,0)); cd=ImageDraw.Draw(cap)
        text(cd,(W/2,H-150+30*(1-b)),'SÆVON LIFTING STRAPS',mont(38,'Bold'),INK+(int(255*b),),spacing=8)
        c.alpha_composite(cap)
    return c

PUNCH=[('STRONGER','GRIP.'),('HEAVIER','PULLS.'),('ZERO','SLIP.')]
def s2(t):  # 3.0s
    i=min(2,int(t)); lt=t-i
    c=Image.new('RGBA',(W,H),INK+(255,))
    k=1.18-0.18*eexp(lt/0.3)
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    a,b=PUNCH[i]
    d.text((W/2,H/2-150),a,font=anton(250),fill=(255,255,255),anchor='mm')
    d.text((W/2,H/2+150),b,font=anton(250),fill=(255,255,255) if i!=1 else (255,255,255),anchor='mm')
    # thin rule
    d.rectangle((W/2-60,H/2-8+0,W/2+60,H/2+0),fill=(255,255,255,90))
    lay=lay.resize((int(W*k),int(H*k)),Image.BICUBIC)
    c.alpha_composite(lay,(int((W-lay.width)/2),int((H-lay.height)/2)))
    d2=ImageDraw.Draw(c)
    text(d2,(W/2,H-140),f'0{i+1} / 03',mont(30,'SemiBold'),(140,140,140),spacing=6)
    return c

def s3(t):  # 3.5s close-up on loop patch
    c=BG.copy()
    p=t/3.5
    s=2.5+0.55*eo(p); ang=-12+5*p
    # patch point in right.png coords (orig px): approx
    px,py=150,95
    cx0,cy0=R.width/6,R.height/6
    vx,vy=(cx0-px)*s,(cy0-py)*s
    th=math.radians(ang); rx=vx*math.cos(th)+vy*math.sin(th); ry=-vx*math.sin(th)+vy*math.cos(th)
    place(c,R,W/2+rx-40*p,H*0.40+ry,s,ang)
    d=ImageDraw.Draw(c)
    a=eo((t-0.4)/0.5)
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(lay)
    ld.rectangle((0,H-600,W,H),fill=BONE+(255,))
    for k in range(80): ld.line((0,H-600-k,W,H-600-k),fill=BONE+(int(255*(1-k/80)),))
    ld.text((90,H-430+40*(1-a)),'TEXTURED',font=anton(190),fill=INK+(int(255*a),),anchor='ls')
    b=eo((t-0.65)/0.5)
    ld.text((90,H-230+40*(1-b)),'GRIP.',font=anton(190),fill=INK+(int(255*b),),anchor='ls')
    cc=eo((t-1.1)/0.5)
    ld.text((94,H-150),'Locks onto the bar. Stays put.',font=mont(40,'Medium'),fill=(70,66,60,int(255*cc)),anchor='ls')
    # fade the panel top edge
    c.alpha_composite(lay)
    return c

def s4(t):  # 2.5s  strap sweeps across
    c=BG.copy()
    p=t/2.5
    s=2.0
    x=W/2+380-760*(0.5*eo(p*1.6)+0.5*p)
    place(c,L,x,H/2,s,-90)
    d=ImageDraw.Draw(c)
    a=eo((t-0.2)/0.45); b=eo((t-0.7)/0.45)
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(lay)
    ld.text((W/2,330-40*(1-a)),'LIFT MORE.',font=anton(200),fill=INK+(int(255*a),),anchor='mm')
    ld.text((W/2,H-330+40*(1-b)),'WORRY LESS.',font=anton(200),fill=INK+(int(255*b),),anchor='mm')
    c.alpha_composite(lay)
    return c

def s5(t):  # 3.5s end card
    c=BG.copy()
    a=eo(t/0.6)
    s=1.0+0.03*t/3.5
    ox=W/2-269*s; oy=250+40*(1-a)
    place(c,R,ox+(RO[0]+R.width/6)*s, oy+(RO[1]+R.height/6)*s, s,0,alpha=a)
    place(c,L,ox+(LO[0]+L.width/6)*s, oy+(LO[1]+L.height/6)*s, s,0,alpha=a)
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    b=eo((t-0.4)/0.5)
    text(d,(W/2,1360+30*(1-b)),'SÆVON',mont(170,'Black'),INK+(int(255*b),),spacing=10)
    cc=eo((t-0.7)/0.5)
    text(d,(W/2,1480),'LIFTING STRAPS',mont(40,'SemiBold'),(70,66,60,int(255*cc)),spacing=14)
    e=eo((t-1.1)/0.4)
    if e>0:
        pw,ph=440,104; y=1640
        sc=0.85+0.15*eback((t-1.1)/0.4)
        pill=Image.new('RGBA',(pw,ph),(0,0,0,0)); pd=ImageDraw.Draw(pill)
        pd.rounded_rectangle((0,0,pw-1,ph-1),radius=ph//2,fill=INK+(255,))
        text(pd,(pw/2,ph/2+2),'BLACK WEEK',mont(40,'Black'),(255,255,255),spacing=6)
        pill=pill.resize((int(pw*sc),int(ph*sc)),Image.BICUBIC)
        pa=pill.getchannel('A').point(lambda v:int(v*e)); pill.putalpha(pa)
        lay.alpha_composite(pill,(int(W/2-pill.width/2),int(y-pill.height/2)))
    c.alpha_composite(lay)
    return c

SC=[('s1',s1,3.0),('s2',s2,3.0),('s3',s3,3.5),('s4',s4,2.5),('s5',s5,3.5)]

def render(name,fn,dur):
    n=int(round(dur*FPS)); tmp=f'{name}.tmp.mp4'
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
        '-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(FPS),tmp],stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(fn(i/FPS).convert('RGB').tobytes())
    p.stdin.close()
    if p.wait()==0: os.replace(tmp,f'{name}.mp4')

if __name__=='__main__':
    if sys.argv[1]=='stills':
        for nm,fn,t in [('s1',s1,2.9),('s2',s2,0.9),('s3',s3,3.4),('s4',s4,1.5),('s5',s5,3.4)]:
            fn(t).convert('RGB').resize((540,960)).save(f'st_{nm}.png')
    else:
        for nm,fn,d in SC:
            if len(sys.argv)<3 or nm in sys.argv[2:]: render(nm,fn,d)
