import * as T from 'three'
const {sin,cos,PI,abs,max,min,pow}=Math,TAU=PI*2
let seed=13
const rand=()=> (seed=seed*16807%2147483647)/2147483647, r=(lo,hi)=>lo+(hi-lo)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const cube=new T.BoxGeometry(), ball=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1), shapes={}
function primitive(n,top){return shapes[n+'-'+top]??=new T.CylinderGeometry(top,1,1,n)}
// Batch brush-shaped details into a single vertex-coloured surface per layer.
class Paint{
 constructor(){this.p=[];this.c=[];this.i=[];this.m=new T.Matrix4()}
 tri(a,b,c,k,l=k,h=k){
  const j=this.p.length/3;this.p.push(...a,...b,...c);this.i.push(j,j+1,j+2)
  for(const col of [k,l,h])this.c.push(col>>16,(col>>8)&255,col&255)
 }
 quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(c,d,a,k)}
 put(g,k,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const v=vec(),m=this.m
  if(rx?.isQuaternion)m.makeRotationFromQuaternion(rx)
  else m.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
  m.scale(vec(w,h,d)).setPosition(x,y,z)
  const a=g.attributes.position,base=this.p.length/3
  for(let j=0;j<a.count;j++){
   v.fromBufferAttribute(a,j).applyMatrix4(m)
   this.p.push(v.x,v.y,v.z);this.c.push(k>>16,k>>8&255,k&255)
   if(!g.index)this.i.push(base+j)
  }
  if(g.index)for(const j of g.index.array)this.i.push(base+j)
 }
 box(...a){this.put(cube,...a)}
 oval(...a){this.put(ball,...a)}
 post(k,a,b,w,top=1,n=6){
  const u=vec(...b).sub(vec(...a)),len=u.length(),q=new T.Quaternion().setFromUnitVectors(vec(0,1,0),u.normalize())
  this.put(primitive(n,top),k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len,w,q)
 }
 mesh(name){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(this.c,3,true))
  geo.setIndex(this.i);geo.computeVertexNormals()
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  m.name=name;return m
 }
}
const inks=[0x101838,0x172553,0x182959,0x101633,0x233970]
export function raven(){
 seed=887
 const bird=new T.Group(),wings=[]
 bird.name='Indigo • traveller'
 const b=new Paint()
 b.put(round,0x101738,0,0,0,.207,.194,.49)
 b.put(round,0x17204a,0,.058,-.38,.156,.162,.189)
 b.post(0x101021,[0,.068,-.43],[0,.028,-.754],.112,0)
 for(const side of [-1,1])b.oval(0xffbe4d,side*.127,.105,-.44,.027,.025,.029)
 for(let i=-5;i<=5;i++){
  b.oval(pick(inks),i*.036,-.021,.51,.061,.038,.36,0,i*.096)
  b.oval(0x49629a,i*.036,.014,.537,.009,.005,.214,0,i*.096)
 }
 for(let i=0;i<80;i++){
  const a=r(-1.7,1.7),z=r(-.33,.285),s=Math.sqrt(1-(z/.49)**2)
  b.oval(pick([0x324780,0x617bb2,0x26335b]),.199*sin(a)*s,.193*cos(a)*s,z,.009,.012,r(.035,.101),z*.65,0,-a)
 }
 bird.add(b.mesh('Body and tail'))
 for(const side of [-1,1]){
  const joint=new T.Group();joint.position.set(side*.105,.038,-.059);bird.add(joint)
  const tip=new T.Group();tip.position.set(side*.79,.064,-.103);joint.add(tip)
  wings.push({joint,tip,side})
  for(let outer=0;outer<2;outer++){
   const p=new Paint()
   // Cambered vanes with a tapered shaft, overlapping in three rows.
   for(let row=0;row<3;row++)for(let i=0;i<10;i++){
    const u=i/9,x=(outer?u*.58-.07:u*.75)*side
    const z=(outer?.064*u:-.11*u)-.058
    const dx=side*(outer?(.21+.45*u):.12)*(1-.33*row)
    const dz=(outer?.63-.27*u+.034*sin(i*4):.63-.12*u)*(1-.31*row)
    const center=(t,v)=>[x+dx*t+v*side,z*-.21+(outer?.109*sin(u*3.1)-.14*u:.061*sin(u*3.14))+.047*row+.043*sin(t*PI)-.033*t-abs(v)*.21,z+dz*t-.09*row-v*(outer?.61:0)]
    let prev
    const ink=pick(inks),edge=pick([0x6f93c2,0x89a9cd,0x4466ad])
    for(let j=0;j<=6;j++){
     const t=j/6,w=.092*pow(sin(PI*t*.97)+.04,.53)
     const a=[center(t,-w),center(t,-.009),center(t,.008),center(t,w)]
     if(prev)for(let h=0;h<3;h++)p.quad(prev[h],a[h],a[h+1],prev[h+1],h===1?edge:h===2?ink:0x111836)
     prev=a
    }
    for(let k=0;k<6;k++){
     const t=r(.23,.78)
     p.tri(center(t,.013),center(t+.045,.016),center(t+.16,.063),edge)
    }
   }
   ;(outer?tip:joint).add(p.mesh(outer?'Primaries':'Coverts'))
  }
 }
 return {bird,wings}
}
export const period=144
export function road(z){return 2.45*sin(z*TAU/period*2)+1.13*sin(z*TAU/period*4)}
export function height(x,z,n){
 if(n===3)return 0
 const d=abs(x-road(z))
 return .48*sin(z*TAU/period*3)+.23*sin(x*.52+z*TAU/period*2)+max(0,d-4)*(.088+.07*cos(x*.219-z*TAU/period*2)+.064*sin(z*TAU/period))
}
const colors=[
 [0x263f72,0x203364,0x345083,0x152955,0x324878],
 [0xe1a62b,0xfbcb4a,0xbb771d,0xbe8d22,0xe7ae35],
 [0x75953c,0x95a849,0x516e41,0xa6ac46,0x688847],
 [0x33799c,0x3b8297,0x7eacb0,0x4f8e9d],
 [0x455749,0x627645,0x486550,0x9c9c53,0x627b43]]
export function landscape(n){
 seed=1523+n*103
 const night=n===0,dusk=n===4,sea=n===3,field=n===1,floral=n===2
 const world=new T.Group(),town=new Paint(),ground=new Paint(),crop=new Paint()
 const h=(x,z)=>height(x,z,n),color=()=>pick(colors[n])
 const path=night?0x637fa3:field?0xb3682f:floral?0xdea758:0xd2ab69
 function land(x,z){return [x,h(x,z),z]}
 for(let j=-72;j<72;j++)for(let i=-64;i<64;i+=2){
  const a=land(i,j),b=land(i+2,j),c=land(i+2,j+1),d=land(i,j+1)
  ground.quad(a,d,c,b,color())
 }
 if(!sea)for(let j=-72;j<72;j+=.5){
  const w=night?1.83:1.27
  const lane=(z,s)=>[road(z)+w*s,h(road(z)+w*s,z)+.19,z]
  ground.quad(lane(j,-1),lane(j+.5,-1),lane(j+.5,1),lane(j,1),path)
 }
 function tree(x,z,H){
  const y=h(x,z),ink=night?0x0a1831:0x152f27
  town.post(ink,[x,y-.5,z],[x,y+H,z],H*.086,.03,9)
  for(let i=0;i<62;i++){
   const u=rand(),w=H*(.091-.069*u),a=r(0,TAU)
   const k=night?pick([0x0d1a33,0x132f46,0x0a1326,0x25465a,0x10213b]):pick([0x1a3229,0x35472e,0x2d523e,0x526039,0x1b332c])
   const xx=x+w*sin(a)+.034*H*sin(u*6),zz=z+w*cos(a)
   town.oval(k,xx,y+H*(.12+u*.81),zz,w*.57,H*r(.095,.189),w*.6,.12*cos(a),0,.15*sin(a+u*5))
  }
 }
 function house(x,z,s,tower=false){
  const y=h(x,z)-.24,H=s*(tower?1.46:r(.56,1.14)),D=s*(tower?1.23:.89)
  const wall=night?pick([0x3b5582,0x405785,0x56658a,0x526793]):pick([0xb3a681,0x938682,0xd4b279])
  const roof=night?pick([0x131e44,0x212c50,0x233965]):pick([0x6c463e,0x925039,0x54414c])
  const b=y+H,front=z+D*.5,trim=night?0x17264c:0x55454a
  town.box(wall,x,y+H/2-.4,z,s,H+.8,D)
  for(const side of [-1,1]){
   town.tri([x-s*.5,b,z+side*D*.5],[x+s*.5,b,z+side*D*.5],[x,b+s*.44,z+side*D*.5],wall)
   town.box(roof,x+side*s*.279,b+s*.20,z,.755*s,.093*s,D+.357,0,0,-side*.69)
   for(let k=0;k<7;k++)town.box(trim,x+side*s*.279,b+s*.242,z+D*(k/7-.42),.734*s,.024,.034,0,0,-side*.69)
  }
  town.box(trim,x,y+.65,front+.03,s*.19,1.38,.09)
  for(const sign of [-1,1])for(const u of [-.213,.213]){
   town.box(trim,x+sign*(s*.5+.024),y+1.26,z+D*u,.065,.93,.56)
   town.box(night?0xffcc62:0x465378,x+sign*(s*.5+.064),y+1.26,z+D*u,.044,.77,.419)
   town.box(trim,x+sign*(s*.5+.09),y+1.26,z+D*u,.025,.03,.46)
  }
  for(const side of [-1,1])for(let level=0;level<(H>3.6?2:1);level++){
   const u=x+side*s*.294,v=y+1.12+level*1.69
   town.box(trim,u,v,front+.06,.63,.98,.112)
   town.box(rand()>.19?pick([0xffce4e,0xffed98,0xffb633]):0x182744,u,v,front+.131,.48,.77,.04)
   town.box(trim,u,v,front+.171,.028,.81,.028)
   town.box(trim,u,v+.086,front+.172,.5,.035,.021)
  }
  if(tower){
   const t=b+s*.61,u=x-s*.22
   town.box(night?0x61739b:0xcebaa0,u,y+(t-y)/2,front,2.34,t-y,2.25)
   town.box(trim,u,t,front,2.62,.28,2.53)
   town.post(roof,[u,t,front],[u+.18,t+s*1.16,front],1.87,.018,8)
   town.post(0xffdb73,[u+.18,t+s*1.15,front],[u+.18,t+s*1.15+.88,front],.053)
   town.box(0xffdb73,u+.18,t+s*1.15+.58,front,.62,.073,.065)
   for(const dx of [-.49,.49]){
    town.box(trim,u+dx,t-1.51,front+1.14,.66,1.91,.07)
    town.box(0xffdd68,u+dx,t-1.51,front+1.19,.41,1.58,.04)
   }
   for(let f=0;f<4;f++)town.box(trim,u,t-.38-f*.124,front,2.49,.041,2.45)
   town.box(trim,u,y+1.54,front+1.13,1.21,3.1,.09)
   town.oval(trim,u,y+2.99,front+1.14,.65,.75,.13)
  }else town.box(wall,x+s*.291,b+.45*s,z-.21*s,.46,.62*s,.46)
 }
 function boat(x,z,s){
  const u=x+.09*s
  for(const side of [-1,1]){
   const bow=[x+side*1.39*s,.31*s+.54,z]
   town.post(0x54322b,bow,[u-.082*s,2.98*s,z],.009*s)
   town.post(0x51291e,[x,.31*s+.54,z+.45*s],bow,.06*s)
   town.post(0xb07848,[x,.24*s+.54,z+.45*s],[x+side*1.31*s,.246*s+.54,z],.035*s)
  }
  town.box(0x5e3925,x,.82*s,z,2.07*s,.035*s,.045*s)
  town.box(0xc29b66,x+.36*s,.43*s+.36,z,.6*s,.29*s,.56*s)
  town.box(0x473131,x+.36*s,.59*s+.36,z,.72*s,.066*s,.66*s)
  for(let j=0;j<3;j++)town.box(0x183149,x+(.16+j*.19)*s,.48*s+.36,z+.282*s,.118*s,.118*s,.037*s)
  town.oval(0x552f31,x,.41,z,1.39*s,.421*s,.52*s)
  town.oval(0x162c43,x,.24,z,1.42*s,.294*s,.52*s)
  town.post(0x614535,[u,.54,z],[u-.082*s,2.98*s,z],.029*s)
  for(let i=0;i<10;i++){
   for(let side of [-1,1]){
    const sail=(j,t)=>[u+s*side*(t*(1-j*.094)+.03),s*(.89+j*.194),z+.23*s*sin(j*.319)+.18*s*sin(t*PI)]
    for(let k=0;k<6;k++)town.quad(sail(i,k/6),sail(i+1,k/6),sail(i+1,(k+1)/6),sail(i,(k+1)/6),[0xe6d5b7,0xf1e0c4,0xffedcc,0xfff1d3,0xf4dfba,0xe7d4b3][k])
   }
  }
  town.tri([u,2.94*s,z],[u+.53*s,2.85*s,z],[u,2.74*s,z],0xac3921)
 }
 if(sea){
  for(let i=0;i<22;i++)boat((i%2?1:-1)*r(10,43),-70+i*6.5,r(1.45,3.93))
  boat(-8,-14,2.65);boat(12,-29,3.2)
 }else{
  if(night||dusk){
   for(let j=0;j<3;j++)for(let i=-8;i<8;i++)for(const side of [-1,1]){
    const z=i*9+r(-1,1),x=road(z)+side*(9.9+j*9+r(-.75,.75))
    if(dusk&&j===0&&i%3!==0)continue
    if(side<0&&j===0&&i===-2)continue
    house(x,z,r(3.25,5.51),false)
   }
   house(-6.35,-32,4.61,true)
   if(dusk)house(9,33,5,true)
  }
  for(let i=0;i<(night?51:19);i++){
   const z=r(-71,71),x=(i%2?1:-1)*r(13,52)+road(z)
   tree(x,z,r(4,12))
  }
  for(const z of [-62,-39,-9,4,23,56]){
   const side=z===4||z===23||z===-39?-1:1
   tree(road(z)+side*7.32,z,r(6.8,11))
  }
  if(field||floral){
   tree(-8.3,-21,13.5);tree(-10.1,-21,10.5)
   for(let i=0;i<3;i++)house(r(17,27),-40+i*9,r(3,5))
  }
 }
 // Tapered marks echo the direction of the wind or the swell.
 for(let i=0;i<25500;i++){
  const x=r(-1,1)*r(6,69),z=r(-72,72),d=abs(x-road(z))
  const lane=d<(night?1.86:1.28)
  const y=h(x,z)+(lane&&!sea?.213:.079)
  let k=sea?pick([0x94d4ce,0x367996,0x42668c,0xb6d9d3,0xebe9d1]):lane?(night?pick([0x8ea8bd,0x4a6490,0x7396b9]):pick([0xfecc74,0xb17642,0xdba955])):color()
  const L=sea?r(.18,1.4):r(.105,.62),w=r(.024,.116),a=sea?1.4+.37*sin(z*.52+x*.43):.22+.42*cos(z*.11+x*.3)
  const dx=L*sin(a),dz=L*cos(a)
  ground.quad([x-dx,y,z-dz],[x+w*cos(a),y+.02,z-w*sin(a)],[x+dx,y,z+dz],[x-w*cos(a),y,z+w*sin(a)],k)
 }
 if(!sea){
  const count=field?43500:21000
  for(let i=0;i<count;i++){
   const z=r(-72,72),x=road(z)+(rand()<.5?1:-1)*r(night?1.85:1.29,r(6,36)),y=h(x,z)-.09
   const H=r(.44,1.39)*(field?1.47:.69),w=r(.04,.143)
   const k=field?pick([0xf9d554,0xf7bd28,0xa16315,0xf9da85,0xffda37]):night?pick([0x315082,0x142959,0x5370a1,0x1c3969]):color()
   const a=.28*sin(.68*x+.37*z)+.193
   crop.tri([x-w,y,z],[x+w,y,z+.033],[x+a,y+H,z-.12],k)
   if(field){
    crop.quad([x+a*.63-w*.5,y+H*.69,z],[x+a*.63+w*.46,y+H*.69,z],[x+a+.16,y+H+.11,z],[x+a+.053,y+H+.056,z],pick([0xffdc64,0xffed93,0xde9e25]))
   }else if(!floral&&i%6===0){
    crop.tri([x+a-.091,y+H,z-.12],[x+a+.113,y+H+.084,z-.12],[x+a,y+H-.121,z-.12],night?pick([0xa7d0ff,0x5c8fc9,0xe3cf84]):pick([0xfae9a0,0xfffbdf,0xf76a42]))
   }
  }
 }
 if(floral){
  for(let i=0;i<2350;i++){
   const z=r(-72,72),x=road(z)+(i%2?1:-1)*r(1.49,r(7,26)),y=h(x,z)
   const H=r(.87,2.33),radius=r(.185,.414),k=pick([0xffbc14,0xffd335,0xf8980a,0xffe25e])
   const u=x+.21*sin(z*.83+x),v=y+H
   crop.quad([x-.034,y-.11,z],[x+.034,y-.11,z],[u+.03,v,z],[u-.03,v,z],0x47793e)
   for(const side of [-1,1])crop.tri([x,y+.3*H,z],[x+side*.47,y+.59*H,z-.18],[x,y+.63*H,z],pick([0x367347,0x5b9148,0x95ac30]))
   const tilt=.57*sin(i*57),p=(a,f,l=0)=>[u+radius*sin(a)*f,v+radius*cos(a)*f,z+radius*f*sin(a)*tilt+l]
   for(let j=0;j<16;j++){
    let a=j*TAU/16
    crop.quad(p(a-.32,.39),p(a-.17,.83),p(a,r(.89,1.21),-.025),p(a+.21,.68),j%4===0?0xf7a211:k)
    crop.tri(p(a,.539,.02),p(a+TAU/16,.539,.02),p(a,0,.066),j%3?0x783814:0x53261a)
   }
  }
 }
 world.add(ground.mesh(sea?'Water':'Fields'),town.mesh('Architecture'))
 if(!sea)world.add(crop.mesh('Meadow'))
 return world
}
