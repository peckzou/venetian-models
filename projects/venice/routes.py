"""Find disjoint out-and-back routes in the mapped pedestrian clearances."""
import json, math
from shapely.geometry import Point, LineString
from shapely import prepare, union_all
from pedestrians import walk
spots=json.load(open('crowd.json'))
area=walk.difference(union_all([Point(x,z).buffer(r) for x,z,r in
 [(75,552,3.8),(511,285,5),(58,-381,4),(361,213,6)]]))
prepare(area)
paths={}
others=[Point(x,z) for x,z,*_ in spots]
from shapely import STRtree
tree=STRtree(others)
used=[]
for i,(x,z,yaw,s) in enumerate(spots):
 if s<.85 or not area.contains(others[i]):continue
 best=0
 for j in range(10):
  a=round(yaw+j*math.pi/5,4)
  for d in [13,9,6,4,3]:
   if d<=best:break
   line=LineString([(x,z),(x+d*math.sin(a),z+d*math.cos(a))])
   if not area.contains(line):continue
   if len(tree.query(line,predicate='dwithin',distance=.88))>1:continue
   if any(line.distance(p)<.88 for p in used if not (p.bounds[0]>x+15 or p.bounds[2]<x-15 or p.bounds[1]>z+15 or p.bounds[3]<z-15)):continue
   best=d;choice=(a,line)
 if best:
  paths[i]=[choice[0],best]
  used.append(choice[1])
print(len(paths),'independent routes')
json.dump(paths,open('routes.json','w'),separators=(',',':'))
