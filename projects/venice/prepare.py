from readmap import *
from shapely import orient_polygons
import math,random
random.seed(159)
def clean(p,t=.46):return orient_polygons(p.simplify(t),exterior_cw=True)
def pt(x,y):return [int(round(x*10)),int(round(y*10))]
def ring(p):return [pt(x,y) for x,y in list(p.coords)[:-1]]
def outline(p):
 return [ring(p.exterior)]+[ring(r) for r in p.interiors if Polygon(r).area>=5]
def rect(x,z,w,d,a):return rotate(box(x-w/2,z-d/2,x+w/2,z+d/2),a,origin=(x,z))
custom=rect(-112.47,408.4,12,89,9.16)
canal=rect(-119.65,453.7,11.52,85,9.16)
corridor=rect(-119.65,453.7,32,85,9.16)
ria=rect(151,-228,51,23,38)
mask=unary_union([corridor,ria,rect(56,590,48,46,0),rect(394,218,14,14,-18),rect(456,163,66,51,-18),rect(-5,558,32,20,0),rect(-129,568,31,20,-3)])
aoi=Polygon([(-2550,-360),(-1850,-684),(-1280,-1510),(200,-1650),(1290,-1460),(2670,-765),(2770,1330),(1300,1450),(0,1490),(-2580,870)])
seas=unary_union([p for p,h,t in data['water']]).buffer(.031).buffer(-.031)
land=aoi.difference(seas).union(corridor).difference(canal)
islands=[clean(p,.52) for p in polys(land) if p.area>148 and not (p.centroid.y<-1540 or p.distance(aoi.boundary)<.1 and (p.centroid.x>2100 or p.centroid.y<-900))]
ground=unary_union(islands)
shp.prepare(ground)
print('land',len(islands),round(ground.area),flush=True)
grounds=[]
for kind in ['island','wood','grass','pitch','cemetery','path','pier','bridge']:
 for p in islands if kind=='island' else [x[0] for x in data[kind]]:
  if p.area<5:continue
  if kind!='island' and not aoi.contains(p.representative_point()):continue
  if kind not in ('island','pier','bridge'):
   if not ground.intersects(p):continue
   p=p.intersection(ground)
  if kind=='bridge' and (p.intersects(mask) or p.area>1500):continue
  for g in polys(clean(p,.31)):
   if g.area>5:grounds.append([kind,outline(g)])
buildings=[]
for shape_,h,lo in data['building']:
 if lo>2:continue
 if not ground.intersects(shape_):continue
 p=shape_
 if p.intersects(mask):p=p.difference(mask)
 for sub in polys(p):
  if sub.area<12:continue
  g=clean(sub,.59)
  if g.area>125000:continue
  c=g.centroid
  if h==5 and g.area>65:h=random.choice([8,10,11,12,13,14,15,17])
  if h>50:h=39
  if h<4:h=4
  buildings.append([round(h),outline(g)])
print('count:',len(buildings),sum(len(x[1][0]) for x in buildings),len(grounds))
json.dump([grounds,buildings],open('lagoon.json','w'),separators=(',',':'))
