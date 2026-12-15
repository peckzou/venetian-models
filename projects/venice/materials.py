# Repeating stucco, Istrian stone, shutters and window joinery
from PIL import Image,ImageDraw,ImageFilter
import random, numpy as np
random.seed(320)
R=random.random;pick=random.choice
S=2
atlas=Image.new('RGB',(2048,2048),'#fffaf5')
for j in range(8):
 for i in range(8):
  m=Image.new('RGB',(256*S,256*S),'#fffaf5')
  d=ImageDraw.Draw(m)
  def box(x,y,w,h,c):d.rectangle((x*S,y*S,(x+w)*S,(y+h)*S),fill=c)
  def line(points,c,t=1):d.line([(x*S,y*S) for x,y in points],fill=c,width=round(t*S))
  def arc(x,y,w,h,c,t=1):d.arc((x*S,y*S,(x+w)*S,(y+h)*S),180,360,c,round(t*S))
  def opening(x,y,w,h,c,arch):
   if arch:
    d.ellipse((x*S,y*S,(x+w)*S,(y+w)*S),fill=c)
    box(x,y+w/2,w,h-w/2,c)
   else:box(x,y,w,h,c)
  fancy=(i//2)%2
  arched=fancy or i==0
  w=pick([79,85,94]) if arched else 86
  if not arched and R()<.56:w=90
  x=128-w/2
  top=36 if arched else 42
  shadow=Image.new('L',m.size,0)
  D=ImageDraw.Draw(shadow)
  D.rounded_rectangle((int((x-9)*S),int((top-5)*S),int((x+w+14)*S),227*S),radius=10*S,fill=76)
  m.paste('#4c2926',(0,0,256*S,256*S),shadow.filter(ImageFilter.GaussianBlur(8*S)))
  d=ImageDraw.Draw(m)
  opening(x-7,top-9,w+19,221-top,'#a08473',arched)
  opening(x-9,top-11,w+18,222-top,'#fff0d9',arched)
  opening(x-5,top-7,w+12,218-top,'#c5ac91',arched)
  opening(x-3,top-4,w+6,215-top,'#47332d',arched)
  opening(x,top,w,209-top,pick(['#45545a','#26383b','#353436','#363939','#e5a361','#2c3b43','#f2bd7d','#524d44']),arched)
  if arched:
   arc(x-6,top-6,w+12,w+12,'#fff6e8',2)
   box(122,top-16,11,15,'#ffefd5')
   box(x-11,top+w/2-2,w+22,4,'#cdbb9e')
   for dx in [0,.5,1]:line([(128,top+w/2),(x+w*dx,top+.24*w if dx!=.5 else top)],'#493a33',2.1)
  for yy in (80,123,166,208):
   box(x,yy,w,3,'#402b27');box(x,yy+3,w,1,'#9d8373')
  box(125,top,6,210-top,'#432e26');box(125,top,1,209-top,'#ae8c66')
  for dx in [x+4,133]:box(dx,top+46,2,120,'#81796e')
  if not fancy or i==6:
   closed=R()<.18
   col=pick(['#204139','#1e3933','#174038','#5c3026','#333c3e'])
   for s in [-1,1]:
    a=128-w/2-52 if s==-1 else 128+w/2+10
    if closed:a=128-w/2 if s==-1 else 128
    t=top+w/2 if arched else top-3
    box(a+3,t+4,44,212-t,'#aa8b72')
    box(a,t,43,211-t,'#1f2927')
    box(a+1,t+1,41,209-t,col)
    for yy in range(int(t)+5,205,5):
     box(a+4,yy,34,2,'#171e1e')
     box(a+4,yy+2,34,1,'#5d6355')
    for yy in [t+4,(210+t)/2,201]:box(a+1,yy,40,6,col)
  box(x-10,220,w+29,6,'#b39880');box(x-12,210,w+24,10,'#d8c6ab');box(x-13,208,w+26,4,'#fff4df')
  if fancy:
   for s in [-1,1]:
    line([(128,5),(128+s*(w*.5+13),40)],'#997563',7)
    line([(128,2),(128+s*(w*.5+13),36)],'#fff3dd',5)
  if R()<.27:
   box(60,206,143,8,'#cfbaa2')
   for a in range(64,200,9):
    box(a,161,2,45,'#262424')
    if fancy:box(a-1,169,4,29,'#d8ccbb')
   for yy in [159,165,201]:box(60,yy,140,3,'#292321')
   if R()<.62:
    box(82,178,88,14,'#883f30')
    for _ in range(80):
     X,Y=R()*91+79,177-R()*21
     box(X,Y,5,5,pick(['#31532e','#32412c','#597337','#b83437','#ec655a']))
  if j%2:box(0,248,256,5,'#d8bea1');box(0,246,256,3,'#fff8f4')
  atlas.paste(m.resize((256,256),Image.Resampling.LANCZOS),(i*256,j*256))
arr=np.asarray(atlas).astype(float);rng=np.random.default_rng(43)
for scale,dev in [(1,5),(4,5),(16,6),(33,5)]:
 r=Image.fromarray(np.clip(rng.normal(128,dev,(2048//scale,2048//scale)),0,255).astype('uint8')).resize((2048,2048),Image.Resampling.BICUBIC)
 arr+=np.asarray(r).astype(float)[:,:,None]-128
Image.fromarray(np.uint8(np.clip(arr,0,255))).save('facade.jpg',quality=89)
