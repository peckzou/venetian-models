import mapbox_vector_tile as m,shapely as shp,glob,json,os,math
from shapely.geometry import Polygon,MultiPolygon,Point,box,shape
from shapely.affinity import affine_transform,rotate
from shapely.ops import unary_union
from collections import defaultdict
from math import *
from PIL import Image,ImageDraw
def xy(lon,lat):return ((lon-12.334)*77995,(45.436-lat)*111320)
ox=2**14*(12.334+180)/360;oy=2**13*(1-asinh(tan(radians(45.436)))/pi)
sc=77995*360/2**14
def polys(p):return list(p.geoms) if p.geom_type=='MultiPolygon' else [p] if p.geom_type=='Polygon' else []
def decode():
 data=defaultdict(list)
 paths=sorted(glob.glob(os.path.join(os.environ.get('VENEZIA_TILES','tiles'),'*.pbf')))
 if len(paths)!=12:raise RuntimeError('Expected 12 local vector tiles. See DATA.md')
 for path in paths:
  x,y=map(int,os.path.basename(path)[:-4].split('-'))
  a=m.decode(open(path,'rb').read(),default_options={'y_coord_down':True})
  for k in ['water','building','landcover','transportation','landuse']:
   if not k in a:continue
   for f in a[k]['features']:
    prop=f['properties'];c=prop.get('class','')
    if k=='transportation' and c not in ('bridge','pier','path','minor','rail'):continue
    if k=='landuse' and c not in ('park','cemetery','garden','grass','pitch','forest'):continue
    if 'Polygon' not in f['geometry']['type']:continue
    geom=shape(f['geometry'])
    for p in polys(geom):
     p=affine_transform(p,[sc/4096,0,0,sc/4096,(x-ox)*sc,(y-oy)*sc])
     if not p.is_valid:p=p.buffer(0)
     if k=='building' and prop.get('hide_3d'):continue
     if k!='water':
      pt=p.representative_point()
      if not (0<pt.x/sc+ox-x<=1 and 0<pt.y/sc+oy-y<=1):continue
     data[k if k in ['building','water'] else c].append((p,prop.get('render_height',0),prop.get('render_min_height',0)))
 return data
data=decode()
spots=[(12.3344,45.43065),(12.33897,45.43404),(12.33742,45.43383),(12.33598,45.43803),(12.3404,45.4335)]
def plot(x,z,size,scale,name,step=50):
 im=Image.new('RGB',(int(size*scale),int(size*scale)),(230,220,185));d=ImageDraw.Draw(im)
 def proj(x1,z1):return (round((x1-x+size/2)*scale),round((z1-z+size/2)*scale))
 bound=box(x-size/2,z-size/2,x+size/2,z+size/2)
 for k,c in [('water','#448899'),('grass','#99ac59'),('building','#a55640'),('bridge','#ffffff')]:
  for p,_,_ in data[k]:
   if not p.intersects(bound):continue
   for m in polys(p):
    d.polygon([proj(*h) for h in m.exterior.coords],c,outline='#4c3431' if k=='building' else c)
    for r in m.interiors:d.polygon([proj(*h) for h in r.coords],(230,220,185))
 for a in range(-3000,3000,step):
  X,Z=proj(a,a)
  if X>=0 and X<im.width:d.line((X,0,X,im.height),'#696555');d.text((X,8),str(a),'white')
  if Z>=0 and Z<im.height:d.line((0,Z,im.width,Z),'#696555');d.text((8,Z),str(a),'white')
 for lon,lat in spots:
  X,Z=proj(*xy(lon,lat));d.ellipse((X-4,Z-4,X+4,Z+4),'yellow')
 im.save('/tmp/'+name+'.jpg',quality=95)
if __name__=='__main__':
 print({k:len(a) for k,a in data.items()})
 print([xy(*s) for s in spots]);plot(120,320,800,1.45,'detail');plot(0,0,5300,.213,'all',500)
