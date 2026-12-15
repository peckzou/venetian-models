import * as T from 'three'
import data from './lagoon.json' with {type:'json'}
const [land,houses]=data,V=T.Vector3,pi=Math.PI,{sin,cos,min,max,sqrt,hypot,round,floor}=Math
export const summary={buildings:houses.length,islands:land.filter(x=>x[0]=='island').length,bridges:land.filter(x=>x[0]=='bridge').length+2}
let seed=71781,random=()=> (seed=seed*16807%2147483647)/2147483647,choice=a=>a[floor(random()*a.length)]
const plaster=[0xc78463,0xdb966a,0xecc7a6,0xf1dab9,0xe7b06e,0xf3c486,0xcca496,0xe3b189,0xe3bda7,0xe1b897,0xefceaa,0xc76e4e,0xe6c89e,0xd58b67,0xde9764,0xbb6347]
const tiles=[0xb45534,0xc56747,0xae5433,0x99482a,0xa2492e,0xb35330,0xcc744e,0xc15a3a,0xd57854,0xbd6447,0x9e4834,0x944b35,0xbe6747,0xc6724a]
const stone=0xe7d2af,slate=0xb2a497,iron=0x362e2e
let positions=[],colors=[],normals=[],kinds=[],indices=[],uvs=[]
const normal=new V(),a=new V(),b=new V()
function vert(p,c,k,u=0,v=0){
 positions.push(...p);colors.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);kinds.push(k);normals.push(normal.x,normal.y,normal.z);uvs.push(u,v)
}
function face(c,A,B,C,D,k=0,uv=null){
 const n=kinds.length
 normal.crossVectors(a.fromArray(B).sub(b.fromArray(A)),new V().fromArray(C).sub(b)).normalize()
 const [x,y,w,h]=uv||[0,0,0,0]
 vert(A,c,k,x,y);vert(B,c,k,x+w,y);vert(C,c,k,x+w,y+h)
 indices.push(n,n+1,n+2)
 if(D){vert(D,c,k,x,y+h);indices.push(n,n+2,n+3)}
}
function flush(part,name){
 if(!indices.length)return
 let g=part(name),geo=new T.BufferGeometry()
 const att=(name,array,size)=>geo.setAttribute(name,new T.Float32BufferAttribute(array,size))
 att('position',positions,3);att('normal',normals,3);att('tint',colors,3);att('kind',kinds,1);att('uv',uvs,2)
 geo.setIndex(indices);g.add(new T.Mesh(geo))
 positions=[];colors=[];normals=[];kinds=[];uvs=[];indices=[]
}
function block(x,z,w,d,y,h,c,rot=0){
 let X=cos(rot),Z=sin(rot),p=(s,t,H)=>[x+s*X*w*.5-t*Z*d*.5,H,z+s*Z*w*.5+t*X*d*.5]
 let t=y+h
 face(c,p(-1,1,t),p(1,1,t),p(1,-1,t),p(-1,-1,t))
 for(let s of [-1,1]){
 face(c,p(-s,s,y),p(s,s,y),p(s,s,t),p(-s,s,t))
 face(c,p(s,s,y),p(s,-s,y),p(s,-s,t),p(s,s,t))}
}
function tree(x,z){
 let h=4+random()*6,r=1.4+random()*2.08,c=choice([0x425837,0x2c5940,0x626739,0x5e7548,0x5a6f35,0x456344,0x708349])
 if(random()<.19){r*=.46;h*=1.37;c=0x2d4a34}
 block(x,z,.33,.33,.7,h*.46,0x594334)
 let R=Array.from({length:6},()=>r*(.85+.26*random()))
 let pt=(i,t,Y)=>[x+R[i%6]*cos(i*pi/3)*t,Y,z+R[i%6]*sin(i*pi/3)*t]
 for(let j=0;j<6;j++){
 face(c,pt(j+1,.51,h*.39),pt(j,.51,h*.39),pt(j,1,h*.72),pt(j+1,1,h*.72),7)
 face(c,pt(j+1,1,h*.72),pt(j,1,h*.72),pt(j,.6,h),pt(j+1,.6,h),7)
 face(c,pt(j+1,.6,h),pt(j,.6,h),[x,h*1.16,z],null,7)}
}
const metric=r=>r.map(([x,z])=>new T.Vector2(x*.1,z*.1))
function crossing(P){
 let n=P.length,x=0,z=0
 for(let p of P){x+=p.x;z+=p.y}x/=n;z/=n
 let best=Infinity,angle,lo,hi,l,r
 for(let i=0;i<n;i++){
 let d=P[i].clone().sub(P[(i+1)%n]).normalize()
 let X=Infinity,U=-Infinity,Z=Infinity,W=-Infinity
 for(let p of P){let u=(p.x-x)*d.x+(p.y-z)*d.y,v=(p.y-z)*d.x-(p.x-x)*d.y
 X=min(X,u);U=max(U,u);Z=min(Z,v);W=max(W,v)}
 let score=(U-X)*(W-Z)
 if(score<best){best=score;angle=Math.atan2(d.y,d.x);lo=X;hi=U;l=Z;r=W}}
 let L=hi-lo,D=r-l
 x+=cos(angle)*(hi+lo)*.5-sin(angle)*(l+r)*.5
 z+=sin(angle)*(hi+lo)*.5+cos(angle)*(l+r)*.5
 if(D>L){let tmp=D;D=L;L=tmp;angle+=pi/2}
 if(L<1)return
 let rel=(t,v,h)=>[x+L*.5*t*cos(angle)-v*sin(angle),h,z+L*.5*t*sin(angle)+v*cos(angle)]
 let H=t=>.945+min(4.1,L*.145)*(1-t*t),count=L<9?6:L<25?10:16
 for(let j=0;j<count;j++){
 let u=j/count*2-1,v=u+2/count
 face(stone,rel(u,D/2,H(u)),rel(v,D/2,H(v)),rel(v,-D/2,H(v)),rel(u,-D/2,H(u)))
 for(let s of [-1,1]){
 let t=s>0?u:v,k=s>0?v:u,d=s*D/2
 face(0xb98772,rel(t,d,H(t)-.62),rel(k,d,H(k)-.62),rel(k,d,H(k)+.68),rel(t,d,H(t)+.68))
 face(stone,rel(t,d,H(t)+.68),rel(k,d,H(k)+.68),rel(k,d-s*.25,H(k)+.68),rel(t,d-s*.25,H(t)+.68))
 face(0xd7ad8e,rel(k,d-s*.25,H(k)),rel(t,d-s*.25,H(t)),rel(t,d-s*.25,H(t)+.68),rel(k,d-s*.25,H(k)+.68))
 }}
}
function meshPolygon(shape){
 let loops=shape.map(metric).filter(r=>r.length>=3)
 let triangles=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
 return {loops,triangles,points:loops.flat()}}
function terrain([type,shape]){
 if(type=='bridge')return crossing(metric(shape[0]))
 let {loops,triangles,points}=meshPolygon(shape),island=type=='island',dock=type=='pier',path=type=='path'
 let height=island?.819:path?.852:dock?.786:.884
 let tint=island?0xc6af97:path?0xdfcbb2:dock?0x79513e:0x859053
 let start=kinds.length;normal.set(0,1,0)
 for(let p of points)vert([p.x,height,p.y],tint,island||path?6:0)
 for(let [i,j,k] of triangles){
 indices.push(start+i,start+k,start+j)
 if(!island&&!dock&&!path){
 let [p,q,r]=[points[i],points[j],points[k]]
 let area=Math.abs((p.x-q.x)*(r.y-q.y)-(p.y-q.y)*(r.x-q.x))*.5,nt=min(11,floor(area/87+random()))
 for(let t=0;t<nt;t++){
 let a=random(),b=random();if(a+b>1){a=1-a;b=1-b}
 tree(p.x*(1-a-b)+q.x*a+r.x*b,p.y*(1-a-b)+q.y*a+r.y*b)}
 }}
 if(!island&&!dock)return
 for(let ring of loops)for(let i=0;i<ring.length;i++){
 let p=ring[i],q=ring[(i+1)%ring.length]
 face(dock?0x62452e:slate,[p.x,-.51,p.y],[q.x,-.51,q.y],[q.x,height,q.y],[p.x,height,p.y],8)
 if(dock&&i%2==0)block(p.x,p.y,.261,.261,-.2,1.93,0x634739)
 }}
function residence([h,shape]){
 let {loops,triangles,points}=meshPolygon(shape)
 let wall=choice(plaster),clay=random()<.055?0x93847c:choice(tiles),eave=h+.55,rows=max(1,round(h/3.53))
 let here=points[0],U=floor(random()*8),V=floor(random()*8),peak=min(4.3,2+random()*2.14)
 let boundary=new Set(),index=0,ridge=new Map()
 const id=(i,j)=>min(i,j)*100000+max(i,j)
 for(let ring of loops){
 for(let j=0;j<ring.length;j++){
 let A=ring[j],B=ring[(j+1)%ring.length],len=A.distanceTo(B)
 boundary.add(id(index+j,index+(j+1)%ring.length))
 if(len<.01)continue
 let cols=round(len/3.1),w=cols>0&&len>1.99
 face(wall,[A.x,.66,A.y],[B.x,.66,B.y],[B.x,eave,B.y],[A.x,eave,A.y],w?5:0,[U/8,V/8,cols/8,rows/8])
 if(len>3){
 let ux=(A.y-B.y)/len*.195,uz=(B.x-A.x)/len*.195
 face(0x6a4935,[A.x+ux,eave-.239,A.y+uz],[B.x+ux,eave-.239,B.y+uz],[B.x+ux,eave+.081,B.y+uz],[A.x+ux,eave+.081,A.y+uz])
 face(clay,[A.x+ux,eave+.081,A.y+uz],[B.x+ux,eave+.081,B.y+uz],[B.x,eave+.081,B.y],[A.x,eave+.081,A.y])
 if(len>8&&random()<.19)block(A.x*.72+B.x*.28-ux*6,A.y*.72+B.y*.28-uz*6,.867,.87,eave-.03,2.3,wall)
 }}
 index+=ring.length}
 function midpoint(i,j){
 const key=id(i,j)
 if(ridge.has(key))return ridge.get(key)
 let A=points[i],B=points[j],x=(A.x+B.x)*.5,y=(A.y+B.y)*.5
 let ds=peak/.39
 if(boundary.has(key))ds=0
 else for(let r of loops){
 for(let k=0;k<r.length;k++){
 let a=r[k],b=r[(k+1)%r.length],dx=b.x-a.x,dz=b.y-a.y,t=max(0,min(1,((x-a.x)*dx+(y-a.y)*dz)/(dx*dx+dz*dz||1)))
 ds=min(ds,sqrt((x-a.x-t*dx)**2+(y-a.y-t*dz)**2))}}
 let p=[x,eave+.083+ds*.39,y];ridge.set(key,p);return p}
 // Hip ridges follow the outline, including interior courtyards.
 for(let [i,j,k] of triangles){
 let p=points[i],q=points[j],r=points[k]
 let A=[p.x,eave+.08,p.y],B=[q.x,eave+.08,q.y],C=[r.x,eave+.08,r.y]
 let u=midpoint(i,j),v=midpoint(j,k),w=midpoint(k,i)
 face(clay,A,w,u,null,4);face(clay,B,u,v,null,4);face(clay,C,v,w,null,4);face(clay,u,w,v,null,4)
 }}
export function fabric(part){
 let zones={}
 for(let entry of [...land,...houses]){
 let [x,y]=entry[1][0][0],name=floor(x/1980)+' / '+floor(y/1980)
 ;(zones[name]??=[]).push(entry)}
 for(let [id,items] of Object.entries(zones)){
 for(let item of items)typeof item[0]=='number'?residence(item):terrain(item)
 flush(part,'Venezia · '+id)}
}
