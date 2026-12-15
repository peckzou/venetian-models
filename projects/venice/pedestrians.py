from shapely.geometry import Point, Polygon, LineString,box
from shapely import prepare,union_all
from collections import defaultdict
import math,json,random
data=defaultdict(list)
def decode(lines):
 rings=[[(x*.1,z*.1) for x,z in ring] for ring in lines]
 return Polygon(rings[0],rings[1:]).buffer(0)
lands,houses=json.load(open('lagoon.json'))
for k,lines in lands:data[k].append(decode(lines))
for _,lines in houses:data['house'].append(decode(lines))
# Scatter small groups on public pedestrian polygons, leaving room for hand-staged scenes.
from shapely import affinity
random.seed(9225)
rand=random.random
uniform=random.uniform
def rect(x,z,w,h,a=0):
 return affinity.rotate(box(x-w/2,z-h/2,x+w/2,z+h/2),a)
exclusions=[rect(-117,445,38,111,9),rect(151,-228,55,25,38),rect(83,-351,26,22,43),
 rect(56,590,58,63),rect(-5,557,34,24),rect(-129,570,37,24),rect(394,218,17,18,-20),
 rect(454,165,57,78,-19),rect(359,194,20,17,-24),rect(330,241,90,12,-21),
 rect(326,184,155,6,-31),rect(423,301,9,9),rect(445,294,9,9)]
for i in range(3):exclusions.append(rect(386+i*6.4,168+13.3*i,4,4))
land=union_all(data['island'])
plaza=union_all(data['path']).intersection(land)
obstacles=union_all(data['house']+data['bridge']+exclusions+data['grass']+data['wood'])
walk=plaza.difference(obstacles).buffer(-.65,quad_segs=1)
prepare(walk)
if __name__=="__main__":
 spots=[]
 taken=set()
 def try_spot(x,z,yaw,child=False):
  k=round(x*2);j=round(z*2)
  if not walk.contains(Point(x,z)) or any((k+dx,j+dz) in taken for dx in [-1,0,1] for dz in [-1,0,1]):return False
  spots.append([round(x,2),round(z,2),round(yaw,2),round(uniform(.61,.77) if child else uniform(.905,1.09),2)])
  taken.add((k,j));return True
 def group(x,z):
  yaw=uniform(-math.pi,math.pi)
  if not try_spot(x,z,yaw):return
  for i in range(random.choices([0,1,2,3],[.31,.44,.2,.05])[0]):
   a=yaw+uniform(-1.48,1.48);d=uniform(1.08,2.19)
   try_spot(x+math.sin(a)*d,z+math.cos(a)*d,a+math.pi if rand()<.58 else yaw+uniform(-.17,.17),i>0 and rand()<.24)
 areas=[p for p in walk.geoms if p.area>12]
 for bounds,n in [((275,152,447,299),322),((43,-435,158,-281),74),((20,545,122,598),53),((402,284,650,333),62),(None,923)]:
  goal=len(spots)+n
  for r in range(5000):
   if len(spots)>=goal:break
   x1,z1,x2,z2=bounds or random.choice(areas).bounds
   group(uniform(x1,x2),uniform(z1,z2))
 print('Pedestrians',len(spots))
 json.dump(spots,open('crowd.json','w'),separators=(',',':'))
