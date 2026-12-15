import routes from "./routes.json" with {type:"json"}
import {streetStep,promenade,gait,performanceAt,beat} from './motion.js'
import * as T from 'three'
import walkers from './crowd.json' with {type:'json'}

// Rest-pose meshes are shared with the two export formats. Only the viewer
// needs the joint palette, applied to world space positions in the vertex shader.
export const joints=[]
export function rig(node,pose){
 node.updateWorldMatrix(true,false)
 let p=node.parent
 while(p&&!p.bone)p=p.parent
 const bind=node.matrixWorld.clone()
 let owner=node
 while(owner.parent&&!owner.active)owner=owner.parent
 const id=joints.push({owner,bind,inv:bind.clone().invert(),parent:p?.bone||0,pose})
 node.bone=id
 return node
}
function route(distance,length,r){
 const {sin,cos,PI:pi}=Math
 const arc=pi*r,total=2*(length+arc),u=(distance+length/2)%total
 if(u<length)return [-r,u-length/2,0]
 if(u<length+arc){
  const a=(u-length)/r
  return [-r*cos(a),length/2+r*sin(a),a]
 }
 if(u<2*length+arc)return [r,1.5*length+arc-u,pi]
 const a=(u-length*2-arc)/r+pi
 return [-r*cos(a),-length/2+r*sin(a),a]
}
export const canalStarts = [21,74,125]
const canalAngle = -.661
export function boatPose(start,seconds){
 const [x,z,yaw]=route(start+seconds*1.43,56,7.14)
 return [x,.027*Math.sin(seconds*1.49+start),z,.008*Math.sin(seconds+start),yaw,.021*Math.cos(1.34*seconds+start)]
}
export function canalPosition(start,seconds){
 const [x,y,z,,heading]=boatPose(start,seconds)
 const c=Math.cos(canalAngle),s=Math.sin(canalAngle)
 return {x:151+c*x+s*z, y, z:-228-s*x+c*z, heading:canalAngle+heading}
}
export function populate(kit){
const {boat:craft,part,put,grp,box,orb,cyl,rod,ring,batch,light,lamp,local,rioAngle,stats}=kit
const pi=Math.PI,{sin,cos,floor,abs,max,min}=Math,tau=pi*2
let seed=6384,rand=()=> (seed=seed*16807%2147483647)/2147483647,choose=a=>a[floor(rand()*a.length)]
const cream=0xfff0d3,white=0xf8efdc,ink=0x222437,leather=0x83462a,shoe=0x37272a,navy=0x263856,straw=0xf4c376,gold=0xe2ad59,crimson=0xbb2835,green=0x137b60
const tops=[0xd15333,0x33837b,0xecb337,0x376795,0x7e3755,0x478777,0x5b3649,0xca414e,0xf0d195,0xf5e5ce,0xf69774,0x1c596e,0xeeb2a7,0x688f9f,0x8e9b64,0x263456]
const trousers=[0x2c3856,0x484559,0x385570,0x282c39,0xd3b691,0x3a474f,0x506791,0x212033]
const tones=[0xeaa275,0xe4a079,0xf4bf96,0xf9ba94,0xc88157,0x955031,0xbc7146,0xf2b790,0x7c462f]
const hairC=[0x321f1c,0x4f2c20,0x2b2228,0x783a26,0xb7753c,0x36201b,0x9b8a7b,0x272025,0xe4a959]
const up=new T.Vector3(0,1,0), unit=new T.IcosahedronGeometry(1,0)
let people=0,moving=0
function pea(p,c,x,y,z,w,h=w,d=w){return put(p,unit,c,x,y,z,w,h,d)}
// Elliptical profiles give a continuous silhouette from waist to shoulders,
// and from chin to forehead. Rings can lean or be offset independently.
function profile(g,c,rows,n=10,closed=true){
 const pos=[],ix=[]
 rows.forEach(([y,w,d=w,z=0,x=0],j)=>{
  for(let i=0;i<n;i++){
   let t=i*tau/n
   pos.push(x+w*sin(t),y,z+d*cos(t))
   if(j){let a=n*(j-1)+i,b=n*(j-1)+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
  }
 })
 let end=(rows.length-1)*n
 if(closed)for(let i=1;i<n-1;i++)ix.push(0,i+1,i,end,end+i,end+i+1)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals()
 return put(g,geo,c,0,0,0,1,1,1)
}
function limb(g,c,a,b,w,d,t,h,n=8){
 let v=new T.Vector3(...b).sub(new T.Vector3(...a)),l=v.length()
 let m=profile(g,c,[[0,w,d],[l*.56,(w+t)*.514,(d+h)*.526],[l,t,h]],n)
 m.position.set(...a);m.quaternion.setFromUnitVectors(up,v.normalize());return m
}
function hat(g,band,r=.192){
 cyl(g,straw,0,.112,-.008,r,.021,r,18)
 cyl(g,straw,0,.163,-.01,.118,.102,.101,16)
 cyl(g,band,0,.142,-.01,.119,.032,.114,16)
 for(let s of [-1,1])box(g,band,s*.032,.049,-.148,.033,.197,.009).rotation.z=s*.24
}
function cup(g,x,y,z){
 cyl(g,cream,x,y,z,.034,.069,.046,10);cyl(g,0x4d251d,x,y+.035,z,.04,.003,.04,10)
 ring(g,white,x+.045,y,z,.018,.006)
}
// Two one-way lanes joined by semicircles keep position and speed continuous.
function shade(root,r){
 root.updateWorldMatrix(true,false)
 let target=root
 while(!target.vita&&target.parent)target=target.parent
 const pos=new T.Vector3().setFromMatrixPosition(root.matrixWorld)
 ;(target.shadows??=[]).push([pos.x,pos.y+.023,pos.z,r,root.bone||0])
}
// Keep the child, crumbs and pigeons on one clock but vary the gaps between throws.
function feeding(t){
 return (t+.91*sin(t*.327)+.46*sin(t*.78))%13
}
function person(g,x,y,z,a,o={}){
 people++
 let {sit,child,pose='idle',job='',anim=false,walk=0,phase=rand()*tau}=o
 const boat=job==='boat',server=job==='waiter',girl=o.girl??(!boat&&!server&&rand()<.52),coat=o.coat??(!sit&&!boat&&!server&&!walk&&rand()<.37)
 const skin=o.skin??choose(tones),hair=o.hair??choose(hairC),shirt=boat||server?white:(o.top??choose(tops)),pants=boat||server?ink:choose(trousers)
 const sk=o.skirt??(girl&&!sit&&!walk&&!coat&&rand()<.42),feet=rand()<.43?white:shoe,hatband=o.hat??(boat?crimson:rand()<.216?choose([navy,crimson,leather]):0)
 const s=o.s??((girl?.957:1.006)+rand()*.086-.043)*(child?.678:1)
 let root=grp(g,x,y,z,a);root.scale.setScalar(s)
 const hip=sit?(o.seat??.477)/s+.084:.884
 if(anim)moving++
 const joint=(parent,x,y,z,fn)=>{let m=grp(parent,x,y,z);return anim?rig(m,fn):m}
 const rate=1.12+rand()*.51
 const speed=o.speed||1.08
 const chat=pose==='talk'||pose==='drink'
 const progress=t=>t*speed+.32*(sin(t*rate+phase)-sin(phase))+.11*sin(t*.76+phase)
 const lowerCamera=t=>.95*beat((t+phase*2.1)%(8.2+phase),1,4.1,.24)
 let last,action,steps
 function sample(t){
  if(t!==last){
   last=t
   action=performanceAt(t,phase,rate,o.partner)
   if(walk)steps=gait(phase/tau+progress(t)/s)
  }
  return action
 }
 const leg=(t,side)=>{sample(t);return side<0?steps.left:steps.right}
 if(walk)rig(root,t=>{
  const [x,z,turn]=route(progress(t)+(o.offset||0),walk,o.lane??.391)
  sample(t)
  return [x/s,steps.rise,z/s,0,turn,0]
 })
 if(y>.5)shade(root,sit?.46:.52)
 const body=joint(root,0,hip,0,t=>{
  const m=sample(t)
  if(boat){
   const stroke=t*1.58+o.stroke+.41*sin(.65*t+o.stroke)
   return [0,0,0,.072+.092*cos(stroke),.28*sin(stroke),.086*cos(stroke)]
  }
  if(walk)return [0,0,0,.048+m.breath,.107*steps.swing,.027*sin(tau*(phase/tau+progress(t)/s))]
  if(o.leash)return [0,0,0,m.breath,0,0]
  if(pose==='guitar')return [0,0,0,.045+.023*sin(t*5.6),.042*sin(t*2.8),.052*sin(t*2.8)]
  const sway=sin(t*rate*.67+phase)
  return [0,0,0,(sit?.07:0)+m.breath+(chat?.077*m.speaking:0),
   .052*sway+(pose==='photo'?.19*m.glance:0),.023*sway]
 })
 if(!anim)body.rotation.x=sit?.095:0
 const w=girl?.169:.191,hips=girl?.172:.159
 profile(body,sk?shirt:pants,[[-.072,hips*.81,.094],[.013,hips,.121],[.121,.15,.111]],12)
 let form=[[.04,hips+.011,.13],[.167,girl?.143:.17,.113],[.329,w,.138,.01],[.476,w+.011,.114],[.515,w-.015,.097],[.546,.076,.069]]
 if(boat){
  for(let k=0;k<10;k++){
   let y=.043+k*.048,d=y>.449?.115:.129
   profile(body,k%2?white:navy,[[y,.18+.048*y,d],[y+.0482,.18+.048*(y+.048),d]],12,false)
  }
  profile(body,white,[[.522,.206,.115],[.555,.082,.079]],12)
  profile(body,crimson,[[.015,.185,.135],[.093,.188,.136]],12)
  box(body,crimson,.152,-.062,.103,.084,.281,.039).rotation.z=.21
 }else profile(body,shirt,form,12)
 if(sk){profile(body,shirt,[[-.462,.273,.255,.022],[-.28,.228,.211],[.056,.177,.132],[.12,.155,.119]],16)
 profile(body,cream,[[-.437,.272,.251,.022],[-.419,.268,.249,.02]],16,false)}
 if(coat){
  profile(body,shirt,[[-.131,.222,.16],[.123,.181,.128]],10)
  for(let side of [-1,1])box(body,cream,side*.064,.43,.112,.069,.219,.022).rotation.z=-side*.39
  for(let i=0;i<4;i++)pea(body,gold,.024,.006+i*.094,.135,.011)
 }
 if(server||job==='vendor'){
  const apron=server?0x212733:green
  profile(body,apron,[[-.304,.209,.165,.02],[.103,.18,.137]],10)
  box(body,apron,0,.29,.138,.263,.386,.028)
  for(let b of [-1,1])rod(body,apron,[b*.116,.429,.149],[b*.089,.56,.02],.017)
  if(server){for(let b of [-1,1])pea(body,ink,b*.028,.502,.114,.037,.025,.019)
  box(body,white,-.067,.333,.158,.087,.039,.008)}
 }
 cyl(body,skin,0,.557,.01,.064,.154,.066,10)
 if(!boat&&!server&&(o.scarf??rand()<.28)){
  let c=choose([crimson,0xf1b334,0x5a8599,cream,0x1f665c])
  profile(body,c,[[.488,.14,.139],[.556,.117,.112],[.591,.104,.101]],12)
  box(body,c,.066,.377,.14,.087,.328,.028).rotation.z=.18
 }
 const face=joint(body,0,.682,.028,t=>{
  const m=sample(t)
  const dip=pose==='drink'?-.16*m.sip:pose==='map'?-.32*m.glance:chat?m.nod:pose==='guitar'?.088*sin(5.6*t):0
  return [0,0,0,dip+.026*sin(1.41*t+phase),pose==='photo'?0:
   (chat?.085:.16)*sin(.823*t+phase)+(walk?.29*m.glance:0),.029*sin(t*rate+phase)]
 })
 face.rotation.y=o.look??(rand()-.5)*.62;if(pose==='photo'||pose==='drink')face.rotation.y*=.15;face.rotation.x=o.nod??(pose==='map'?.285:0)
 if(child)face.scale.setScalar(1.144)
 profile(face,skin,[[-.128,.038,.052,.044],[-.098,.078,.085,.027],[-.047,.098,.102,.013],[.029,.103,.111,.008],[.099,.095,.103],[.136,.054,.063]],14)
 for(let side of [-1,1]){
  orb(face,skin,side*.1,-.021,0,.021,.038,.022)
  if(girl)pea(face,gold,side*.111,-.059,.009,.01,.018,.01)
  orb(face,ink,side*.041,.002,.111,.009,.006,.005)
  pea(face,hair,side*.043,.022,.108,.023,.004,.006)
 }
 orb(face,skin,0,-.025,.118,.016,.024,.019)
 orb(face,0x9c4d40,0,-.066,.114,.022,.005,.006)
 profile(face,hair,[[-.062,.102,.067,-.059],[.018,.116,.099,-.031],[.078,.116,.126,-.003],[.129,.101,.11,-.003],[.161,.057,.065,-.007],[.166,.02,.023]],14)
 orb(face,hair,-.033,.094,.067,.082,.047,.056).rotation.z=.33
 if(girl){
  if(rand()<.53){orb(face,hair,0,.072,-.13,.082,.083,.08);pea(face,gold,0,.059,-.133,.084,.017,.078)}
  else for(let b of [-1,1])orb(face,hair,b*.085,-.071,-.065,.053,.194,.089).rotation.z=b*.135
 }else if(!child&&rand()<.46){
  profile(face,hair,[[-.142,.041,.058,.048],[-.099,.086,.086,.031],[-.079,.091,.086,.03]],12)
  pea(face,hair,0,-.052,.116,.046,.012,.008)
 }
 if(hatband)hat(face,hatband,girl?.216:.193)
 if(o.shades??(!child&&!server&&rand()<.2)){
  for(let b of [-1,1]){orb(face,ink,b*.048,.001,.119,.044,.029,.012)
   rod(face,leather,[b*.088,.01,.116],[b*.111,.01,0],.005)}
  box(face,gold,0,.007,.122,.177,.006,.005)
 }
 if(o.pack||(!boat&&!sit&&!server&&pose==='idle'&&rand()<.46)){
  const c=choose([leather,green,0x9f3037,0xd49135,navy])
  orb(body,c,0,.306,-.158,.169,.226,.117)
  box(body,c,0,.243,-.256,.219,.145,.037)
  box(body,gold,0,.295,-.278,.196,.01,.01)
  for(let b of [-1,1]){rod(body,c,[b*.127,.11,.091],[b*.137,.517,.086],.022)
   rod(body,c,[b*.142,.522,.093],[b*.127,.473,-.164],.023)}
 }
 const step=o.step??(sit||boat||pose!=='idle'?0:(rand()-.5)*.483)
 for(let side of [-1,1]){
  let X=side*.087,move=side*step,spread=boat?.212:.12
  const thigh=joint(root,X,hip,0,t=>[0,0,0,walk?leg(t,side)[0]:0,0,0])
  let knee=sit?[X*.45,-.089,.421]:[side*(spread-.094)*.66,-.412,move*.56+(walk?.019:.042)]
  let cut=sk?skin:pants
  limb(thigh,cut,[0,0,0],knee,.089,.106,.068,.072)
  const shin=joint(thigh,...knee,t=>[0,0,0,walk?leg(t,side)[1]:0,0,0])
  let ankle=[side*spread-X-knee[0],.101-hip-knee[1]+abs(move)*.047,(sit?.529:move)-knee[2]]
  limb(shin,cut,[0,.021,0],ankle,.068,.071,.046,.057)
  let foot=walk?joint(shin,...ankle,t=>[0,0,0,leg(t,side)[2],0,0]):grp(shin,...ankle,side*.119)
  profile(foot,feet,[[-.092,.064,.132,.056],[-.056,.064,.137,.06],[-.027,.062,.119,.044],[.022,.045,.06,.005]],10)
  profile(foot,feet===white?leather:0x1d1720,[[-.097,.064,.135,.057],[-.078,.065,.136,.057]],10)
  const sipping=pose==='drink'&&side===1
  const seller=job==='vendor'&&pose!=='scoop'&&side===1
  const painter=pose==='paint'&&side===1
  const scoop=pose==='scoop'&&side===1
  const cone=pose==='cone'&&side===1
  const lead=o.leash&&side===-1
  const shoulder=joint(body,side*w,.438,0,t=>{
   const m=sample(t)
   if(pose==='carry')return [0,0,0,0,0,0]
   if(painter)return [0,0,0,.18*m.glance-.15-.09*sin(2*t),.34*sin(.72*t),0]
   if(scoop)return [0,0,0,.21+.294*sin(t*1.49+.58*sin(t)),-.55*cos(.77*t),0]
   if(cone)return [0,0,0,-.35*m.sip,0,0]
   if(walk)return [0,0,0,side*.33*steps.swing,0,0]
   if(lead)return [0,0,0,0,0,0]
   if(seller)return [0,0,0,-.49*m.speaking,.18*m.speaking,0]
   if(o.feed&&side===1)return [0,0,0,-.91*beat(feeding(t),.35,1.64,.4),0,0]
   if(pose==='photo')return [0,0,0,lowerCamera(t),0,0]
   if(boat||pose==='map')return [0,0,0,0,0,0]
   if(sipping)return [0,0,0,-.62*m.sip,-.13*m.sip,0]
   if(pose==='tray'&&side===-1)return [0,0,0,-m.breath,0,-.023*sin(t*rate*.67+phase)]
   const gesture=chat?m.speaking*(side===1?m.accent:1-m.accent):0
   return [0,0,0,m.breath-.21*gesture,side*.18*gesture,side*.1*gesture]
  })
  let elbow=[side*.045,-.305,-.04-side*step*.42],hand=[side*.033,-.594,.066-side*step]
  if(sit||pose==='talk'){elbow=[side*.061,-.277,.114];hand=[-side*.044,-.176,.372]}
  if(pose==='map'){elbow=[side*.053,-.295,.05];hand=[-side*.043,-.118,.314]}
  if(pose==='photo'){elbow=[side*.067,-.184,.199];hand=[-side*.103,.107,.279]}
  if(lead){elbow=[-.083,-.278,-.103];hand=[-.17,-.49,.08]}
  if(pose==='carry'){elbow=[side*.086,-.256,.09];hand=[side*.081,-.182,.41]}
  if(painter){elbow=[.055,-.191,.19];hand=[.01,.017,.41]}
  if(pose==='paint'&&side===-1){elbow=[-.057,-.235,.15];hand=[-.018,-.217,.424]}
  if(scoop){elbow=[.056,-.224,.133];hand=[.014,-.283,.378]}
  if(sipping||seller||cone){elbow=[.049,-.265,.16];hand=[-.075,-.017,.283]}
  if(pose==='tray'&&side===-1){elbow=[-.134,-.266,.067];hand=[-.232,-.147,.328]}
  if(o.feed&&side===1){elbow=[.04,-.28,.12];hand=[-.02,-.435,.343]}
  else if(pose==='wave'&&side===1){elbow=[.241,-.103,.119];hand=[.274,.196,.151]}
  if(pose==='oar'){elbow=[side*.09,-.235,.151];hand=side===1?[.10,-.279,.315]:[.04,0,.416]}
  if(pose==='guitar'){elbow=[side*.105,-.229,.054];hand=side>0?[.218,-.065,.239]:[.122,-.278,.239]}
  let sleeve=boat?white:shirt,short=boat||!coat&&!server&&randSleeve()
  function randSleeve(){return (phase%1)<.35}
  orb(shoulder,sleeve,0,0,0,.081,.078,.083)
  limb(shoulder,sleeve,[0,.026,0],elbow,.078,.078,.059,.063)
  if(boat)for(let i=0;i<3;i++){
   const point=u=>elbow.map(j=>j*u)
   limb(shoulder,navy,point(.071+i*.32),point(.236+i*.32),.083-i*.006,.084-i*.006,.08-i*.006,.08-i*.006)
  }
  const fore=joint(shoulder,...elbow,t=>{
   const m=sample(t)
   if(painter)return [0,0,0,.43*m.glance+.136*sin(6*t)*m.accent,0,.18*sin(t)]
   if(scoop)return [0,0,0,.19*cos(2.4*t),0,.15*sin(t)]
   if(cone)return [0,0,0,-.16*m.sip,0,0]
   if(pose==='carry'||lead||o.feed)return [0,0,0,0,0,0]
   if(seller)return [0,0,0,-.22*m.speaking,0,0]
   if(sipping)return [0,0,0,-.29*m.sip,0,0]
   if(walk)return [0,0,0,-.19+.13*side*steps.swing,0,0]
   if(pose==='guitar')return side<0?[0,0,0,.29*sin(11.2*t),0,.12*sin(11.2*t)]:[0,0,0,.035*sin(2.8*t),.095*m.glance,0]
   if(chat)return [0,0,0,-m.speaking*(.12+.34*(side===1?m.accent:1-m.accent)),0,side*.14*m.speaking]
   return [0,0,0,0,0,pose==='wave'&&side===1?m.wave*.39:0]
  })
  const tip=hand.map((v,i)=>v-elbow[i])
  orb(fore,short?skin:sleeve,0,0,0,.059,.059,.06)
  limb(fore,short?skin:sleeve,[0,0,0],tip,.057,.057,.039,.04)
  let palm=grp(fore,...tip)
  orb(palm,skin,0,0,0,.044,.063,.047);pea(palm,skin,-side*.032,.006,.029,.018,.035,.023)
  if(painter){
   rod(palm,leather,[0,-.051,-.067],[.028,.093,.214],.011)
   orb(palm,green,.028,.093,.214,.016,.017,.035)
  }
  if(pose==='paint'&&side===-1){
   orb(palm,straw,0,.049,0,.16,.018,.107)
   for(let i=0;i<5;i++)pea(palm,tops[i],i*.048-.098,.067,.02,.022)
  }
  if(scoop){
   rod(palm,cream,[0,0,-.024],[0,-.129,.21],.017)
   orb(palm,0xc4c6c1,0,-.129,.21,.052)
  }
  if(cone){
   cyl(palm,straw,0,.008,0,.007,.157,.059)
   orb(palm,0xf38c8a,0,.114,0,.07)
   orb(palm,cream,.007,.185,0,.056)
  }
  if(sipping){
   const wrist=joint(palm,0,0,0,t=>[0,0,0,.91*sample(t).sip+.32*sample(t).sip**5,0,0])
   cup(wrist,-.05,.014,.024)
  }
  if(lead){
   const grip=g.worldToLocal(palm.localToWorld(new T.Vector3())).toArray()
   ring(palm,leather,0,.036,0,.057,.009)
   const slack=[6.026,1.18,-8.93]
   rod(g,leather,[6.139,1.265,-9.413],slack,.009)
   rod(g,leather,slack,grip,.009)
  }
  if(seller){
   orb(palm,o.fruit,0,.094,.026,.068,.071,.066)
   rod(palm,leather,[0,.142,.026],[.014,.188,.026],.006)
   pea(palm,green,.036,.167,.027,.036,.009,.018)
  }
  if(o.shopping&&side===-1){
   const basket=joint(palm,0,0,0,t=>[0,0,0,-sample(t).breath,0,0])
   for(const k of [-1,1])rod(basket,leather,[0,0,0],[0,-.148,k*.125],.012)
   cyl(basket,straw,0,-.234,0,.122,.18,.16,12)
   for(let k=0;k<3;k++)cyl(basket,leather,0,-.29+k*.066,0,.131+.014*k,.009)
   for(let k=0;k<5;k++)orb(basket,k%2?crimson:gold,.09*cos(k*1.257),-.13,.09*sin(k*1.257),.052)
  }
  if(pose==='tray'&&side===-1){
   cyl(palm,0xd7a367,0,.072,0,.238,.021,.244,16)
   for(let i of [-1,1]){cyl(palm,cream,.106*i,.09,0,.084,.014);cup(palm,.106*i,.129,0)}
   cyl(palm,0xd97432,0,.152,.118,.034,.143,.044);rod(palm,cream,[0,.204,.118],[.042,.29,.118],.005)}
 }
 if(pose==='carry')parcel(body,0,.285,.399,.526,.33,.38)
 if(boat){
  // Shaft and hands share the torso transform through the whole stroke.
  const shaft=body
  rod(shaft,leather,[-.315,.542,.453],[2.29,-1.103,-.142],.033)
  limb(shaft,0xaa6034,[1.91,-.863,-.055],[2.53,-1.255,-.197],.05,.023,.109,.026)
 }
 if(pose==='photo'){
  const pivot=joint(body,0,.438,0,t=>[0,0,0,lowerCamera(t),0,0])
  const camera=grp(pivot,0,-.438,0)
  box(camera,ink,0,.563,.28,.203,.127,.098)
  box(camera,shoe,0,.634,.28,.091,.044,.072)
  cyl(camera,navy,0,.566,.358,.054,.101,.059,14).rotation.x=pi/2
  cyl(camera,0x6c96a1,0,.566,.408,.045,.011,.045,14).rotation.x=pi/2
 }
 if(pose==='map'){let m=grp(body,0,.368,.339)
 m.rotation.x=-.713;box(m,cream,0,0,0,.327,.237,.004)
 for(let i=-1;i<=1;i++)box(m,0x78adac,i*.078,0,.004,.029,.219,.003).rotation.z=i*.41}
 if(pose==='guitar'){
  for(let x of [-.139,.016])orb(body,0xbe6627,x,.183,.203,.146,x<0?.172:.126,.075)
  orb(body,ink,-.029,.193,.277,.054,.054,.006)
  rod(body,leather,[.047,.195,.234],[.561,.414,.232],.038)
  rod(body,cream,[-.194,.104,.281],[.558,.421,.276],.005)
 }
}
// Simplified silhouettes for the ambient population. Each neighbourhood
// batches its own meshes, so unseen streets cost no draw calls.
const zones=new Map()
function zone(k,x,z,angle=0,active=false){
 const g=part(k);g.vita=true;g.active=active
 return grp(g,x,0,z,angle)
}
function finish(g){batch(g.parent)}
function background(g,x,y,z,yaw,s,path){
 people++
 moving++
 const seed=people*1.627
 const speed=.67+.42*sin(seed)**2
 const routeAt=path?promenade(path[1],seed):null
 const b=grp(g,x,y,z,path?path[0]:yaw)
 b.scale.setScalar(s)
 let steps,motion
 if(path)rig(b,t=>{
  motion=routeAt(t)
  steps=streetStep(motion,s)
  return [0,steps.rise,motion.z/s,0,motion.turn,0]
 })
 shade(b,.464)
 const pants=choose(trousers),top=choose(tops),skin=choose(tones),hair=choose(hairC),step=(rand()-.5)*.52
 const lady=rand()<.53
 function line(parent,c,a,d,r){
  const v=new T.Vector3(...d).sub(new T.Vector3(...a))
  const L=put(parent,unit,c,...a,r,v.length()*.67,r)
  L.position.addScaledVector(v,.5);L.quaternion.setFromUnitVectors(up,v.normalize())
 }
 const torso=rig(grp(b,0,.89,0),t=>{
  const scan=beat((t*speed+seed)%11,1,4)
  return [0,0,0,.035+.024*sin(t*speed+seed),path?.12*steps.swing:.25*scan*sin(seed),.04*sin(.78*t+seed)]
 })
 const upper=grp(torso,0,-.89,0)
 const neck=rig(grp(upper,0,1.46,0),t=>{
  const u=(t*speed+seed)%12.4
  return [0,0,0,.12*beat(u,5,2)*sin(t*6+seed),.51*sin(seed)*beat(u,1,3.4)-.32*beat(u,8,2.6),.05*cos(t+seed)]
 })
 const head=grp(neck,0,-1.46,0)
 pea(upper,top,0,1.172,0,.251,.451,.195)
 pea(head,skin,0,1.579,.026,.141,.178,.155)
 pea(head,hair,0,1.67,-.008,.154,.123,.164)
 if(lady)pea(head,hair,0,1.511,-.103,.144,.191,.099)
 if(rand()<.2)pea(head,straw,0,1.698,0,.268,.058,.268)
 if(lady&&rand()<.41)pea(upper,top,0,.83,0,.242,path?.205:.347,.24)
 if(rand()<.29)pea(upper,choose([leather,crimson,navy]),0,1.172,-.156,.168,.256,.12)
 const raise=rand()<.41&&!path
 const habit=people%5
 for(let side of [-1,1]){
  const d=side*step
  if(path){
   const angle=i=>()=>[0,0,0,(side<0?steps.left:steps.right)[i],0,0]
   const thigh=rig(grp(b,side*.094,.884,0),angle(0))
   line(thigh,pants,[0,0,0],[0,-.412,.019],.097)
   const shin=rig(grp(thigh,0,-.412,.019),angle(1))
   line(shin,pants,[0,0,0],[0,-.371,-.019],.084)
   const foot=rig(grp(shin,0,-.371,-.019),angle(2))
   pea(foot,ink,0,-.025,.049,.082,.078,.155)
  }else{
   line(b,pants,[side*.088,.897,0],[side*.124,.105,d],.107)
   pea(b,ink,side*.124,.079,d+.049,.092,.08,.164)
  }
  const arm=rig(grp(upper,side*.191,1.382,0),t=>{
   const reach=beat((t*speed+seed+side*2)%9.7,1.1,3)
   const swing=path?motion.weight*side*.38*steps.swing:0
   const gesture=reach*(path?1-motion.weight:1)
   if(habit===0)return [0,0,0,swing-.12*gesture,0,side*.04]
   if(habit===1&&side===1)return [0,0,0,swing-1.13*gesture,.32*gesture,.17*gesture]
   if(habit===2)return [0,0,0,swing-.48*gesture,side*.28*gesture,side*.13*gesture]
   if(habit===3&&side===-1)return [0,0,0,swing-.82*gesture,-.16*gesture,-.97*gesture]
   return [0,0,0,swing-.32*gesture,side*.08*gesture,side*.16*gesture]
  })
  const elbow=[side*.059,-.323,path?0:-d*.39]
  line(arm,top,[0,0,0],elbow,.083)
  line(arm,skin,elbow,[side*.027,raise?-.192:-.559,raise?.272:path?.085:.091-d],.062)
 }
}
let travelling=0
for(const [i,[x,z,yaw,s]] of walkers.entries()){
 const id=Math.floor(x/90)+' / '+Math.floor(z/90)
 if(!zones.has(id))zones.set(id,zone('Passeggiata · '+id,0,0,0,true))
 const path=i%5<3?routes[i]:null
 if(path)travelling++
 background(zones.get(id),x,x>261&&x<391&&z>159&&z<259?.921:.854,z,yaw,s,path)
}
stats.travelling=travelling
for(const g of zones.values())finish(g)
function pigeon(parent,x,y,z,a,animate,flight=0){
 const g=grp(parent,x,y,z,a),phase=rand()*tau
 // Pigeons near the child startle in a staggered ripple, then settle.
 const hop=t=>flight?beat(feeding(t),1.6+flight*.19,1.46,.5)*(.77+.23*sin(.47*t+phase)):0
 if(flight)rig(g,t=>[0,.51*hop(t),.15*hop(t),0,0,0])
 shade(g,.149)
 let b=grp(g,0,.087,0)
 if(animate)rig(b,t=>[0,0,0,.83*(1-hop(t))*beat((t+phase)%5,0,3.4)*max(0,sin(t*5.7+phase))**4-.24*hop(t),.34*sin(t*2+phase),0])
 let c=choose([0x606179,0x48485c,0x9898a2,0xcecbc2])
 orb(b,c,0,.012,0,.061,.076,.126)
 orb(b,0x356268,0,.064,.073,.045,.083,.049).rotation.x=.31
 orb(b,ink,0,.121,.083,.046,.043,.049)
 rod(b,gold,[0,.117,.12],[0,.11,.163],.01)
 for(let i of [-1,1]){
  const wing=grp(b,.039*i,.044,-.015)
  if(flight)rig(wing,t=>[0,0,0,0,-i*1.26*hop(t),i*hop(t)*(.55+.92*sin(t*28+phase))])
  orb(wing,c,0,-.013,-.027,.031,.049,.119).rotation.x=.16
  box(wing,ink,.019*i,-.002,-.061,.015,.067,.021).rotation.x=.42
  pea(b,straw,.038*i,.128,.098,.006)
  rod(g,crimson,[.021*i,0,.02],[.021*i,.078,0],.006)
 }
 box(b,ink,0,.027,-.139,.075,.011,.119).rotation.x=.191
}
function dog(g,x,y,z,a){
 let b=grp(g,x,y,z,a),tan=0xc88242
 orb(b,tan,0,.298,0,.123,.137,.299)
 orb(b,cream,0,.336,.193,.105,.158,.111)
 const curious=t=>beat(t%8.8,1.2,3.4)
 const head=rig(grp(b,0,.38,.21),t=>[0,0,0,.31*sin(t*1.85)-.42*curious(t),.54*curious(t),.21*curious(t)])
 orb(head,tan,0,.086,.026,.114,.113,.119)
 orb(head,cream,0,.054,.111,.068,.055,.097);orb(head,ink,0,.084,.194,.042,.027,.024)
 for(let s of [-1,1]){
  orb(head,ink,s*.049,.11,.121,.014)
  orb(head,leather,s*.092,.048,.036,.044,.096,.061)
  for(let u of [-1,1]){rod(b,tan,[s*.065,.285,u*.184],[s*.074,.042,u*.196],.037)
   orb(b,cream,s*.074,.038,u*.196+.02,.043,.033,.072)}
 }
 let tail=rig(grp(b,0,.313,-.207),t=>[0,0,0,0,(.17+.51*curious(t))*sin(10*t),0])
 rod(tail,tan,[0,0,0],[0,.206,-.148],.027);orb(tail,cream,0,.207,-.148,.03,.046,.039)
 cyl(b,crimson,0,.381,.213,.116,.036)
}
const canal=zone('Vita · Rio veneziano',-116,431,rioAngle,true)
const cf=grp(canal,-8.96,0,-6,pi/2)
let diner=0
for(let x of [-3.77,-1.528,1.528,3.77])for(let side of [-1,1]){
 if(x===1.528&&side===-1)continue
 let i=diner++
 person(cf,x+side*.74,.879,2.21,-side*pi/2,{sit:true,anim:true,pose:choose(['drink','talk']),partner:10+x*1.7+(side>0?4.4:0),girl:[1,2,4,6].includes(i),look:side*.23,hat:i===4?navy:0,top:[0x395b76,0xc92d37,0xf0ad47,0x215451,0xeddaba,0x88b6bf,0x793e68][i]})
}
person(cf,-.025,.876,1.984,.072,{job:'waiter',pose:'tray',hat:0,anim:true})
for(let x of [-2.76,3.41])person(cf,x,.916,-1.349,.122,{job:'waiter',pose:'talk',anim:true,hat:0})
person(cf,2.293,.912,.202,-.94,{girl:true,pose:'drink',hat:0})
for(let [x,z,a,pose] of [[-.155,.862,.119,'photo'],[1.08,.791,-.51,'wave'],[2.36,.66,1.641,'talk'],[3.156,.633,-1.217,'talk'],[-2.23,-.352,-1.574,'idle'],[-3.549,-.467,-1.654,'idle'],[4.417,-.399,-1.5,'idle'],[-5.069,.489,1.57,'idle']]){
 let stair=Math.round(x/.317)*.317
 person(canal,x,3.632-.055*stair**2,z-18,a,{pose,partner:x===2.36?0:4.4,anim:true,hat:x===1.08?crimson:0,top:x===1.08?crimson:undefined})
}
for(let [side,z,a,pose] of [[1,-1.39,-1.299,'photo'],[1,-2.82,-.277,'map'],[1,-8.02,-.39,'talk'],[1,-7.109,-2.69,'talk'],[-1,-11.281,1.311,'idle'],[-1,-12.346,1.079,'photo'],[1,-14.268,2.9,'idle'],[-1,-22.9,0,'wave'],[1,-24.8,1.76,'idle']]){
 person(canal,side*6.323,.873,z,a,{pose,leash:z===-8.02,partner:z===-8.02?0:4.4,anim:true,child:z===-7.109,hat:z===-2.82?navy:0,top:z===-1.39?0xffc052:undefined})
}
for(let side of [-1,1]){
 for(let j=0;j<13;j++)background(canal,side*6.379,.865,-24-j*2.882+rand()*.764,rand()<.51?pi:0,.91+rand()*.154)
 for(let j=0;j<4;j++)person(canal,side*6.45,.874,10.07,side<0?0:pi,{walk:10.61,speed:.954,anim:true,offset:j*5.606,lane:.264,step:0,top:choose(tops)})
}
for(let i of [0,1,2])pigeon(canal,5.958,.877,-4-i*.417,i*2.19,true)
dog(canal,6.201,.871,-9.21,pi)
function gondola(g,x,z,r,anim=true,guests=true){
 const b=grp(g,x,0,z,r)
 person(b,-.01,.263,-2.91,0,{job:'boat',stroke:((g.bone||0)%13)*.73,anim,pose:'oar',hat:crimson,look:.035,skin:0xd49062,hair:0x40261c})
 if(guests){
 for(let s of [-1,1])person(b,s*.276,.153,1.428,-s*.12,{sit:true,seat:.377,pose:s>0?'wave':'idle',anim,girl:s>0,hat:s>0?crimson:0,look:-s*.48,top:s>0?0xe53b3b:0x588fac,hair:s>0?0x6e3421:0x392418,s:s>0?.934:1.02})
 person(b,-.09,.157,-1.241,-.41,{sit:true,seat:.372,pose:'photo',top:0xf4bc4a,anim,hat:0})
 }}
let launch=grp(canal,4.054,0,-5.417,.154)
rig(launch,t=>[.068*sin(t*.64),.028*sin(1.6*t),.124*sin(t*.55),.008*sin(t*1.12),.009*sin(t*.927),.013*sin(t*1.26)])
craft(0,0,0,launch)
gondola(launch,0,0,0)
gondola(canal,-4.66,-28.1,.035,false)
gondola(canal,4.54,-47,.031,false,false)
finish(canal)
const moor=zone('Vita · Molo',0,0)
for(let i of [0,2,4,5,7,9])gondola(moor,457+i*7,312.3-i*2.6,.37+(i%3)*.039,false,i%2===0)
finish(moor)
const church=zone('Vita · Salute',56,590,pi-.298,true)
for(let i=0;i<15;i++){
 let k=i%5
 person(church,-10+i*1.39,(.3765+k*.117)*1.98,1.98*(14.98-.38*k),choose([0,pi,.41,-.65]),{pose:choose(['photo','idle','idle','wave']),anim:true})
}
for(let i=0;i<6;i++)person(church,-1,.854,32.2,pi/2,{walk:14,offset:i*5.089,speed:1.04,anim:true,step:0})
finish(church)
const ponte=zone('Vita · Ponte di Rialto',151,-228,-.661,true)
for(let j=0;j<4;j++){
 let n=[27,17,19,18][j]
 for(let i=0;i<n;i++){
  let x=(i/(n-1)-.5)*48+rand()*.44,dy=Math.round(x/.803)*.803
  let z=[9.46,-9.33,1.26,-1.31][j]+rand()*.52-.26
  let y=8.326-7.17*(abs(dy)/25.7)**1.41
  if(j===0||j===2||i%5===0)person(ponte,x,y,z,j===0&&rand()<.58?-.132:choose([-1.57,1.57]),{anim:true,pose:j===0?choose(['photo','idle','idle','talk']):'idle',child:i%10===6})
  else background(ponte,x,y,z,j===3?1.61:pi,.911+rand()*.172)
 }
}
finish(ponte)
// Campo della Pescaria. Produce is laid out in individual slatted boxes.
const stalls=zone('Erberia · Rialto',83,-351,-.756)
const market=zone('Vita · Erberia',83,-351,-.756,true)
function canopy(g,c){
 for(let i of [-1,1])for(let j of [-1,1]){
  cyl(g,leather,i*2.12,1.447,j*1.15,.039,2.894,.039,7)
  rod(g,leather,[i*2.12,2.296,j*1.15],[i*1.631,2.93,j*1.15],.034)
 }
 for(let i=-6;i<=6;i++){
  const color=i%2?cream:c,x=i*.367
  for(let b of [-1,1]){
   box(g,color,x,3.15,b*.719,.369,.061,1.529).rotation.x=b*.298
   box(g,color,x,2.831,b*1.451,.369,.209,.047)
   cyl(g,color,x,2.737,b*1.451,.182,.047,.182,12).rotation.x=pi/2
   box(g,gold,x,2.788,b*1.48,.369,.019,.018)
  }
 }
 for(let x of [-1.53,-.74,0,.74,1.53]){
  rod(g,ink,[x,2.99,1.097],[x,2.622,1.097],.012)
  orb(g,0xfff1b7,x,2.517,1.097,.075,.105,.075)
  if(!x)light(g,0,2.438,1.096,.87)
 }
}
function crate(g,x,y,z,k){
 const b=grp(g,x,y,z)
 box(b,0x643823,0,0,0,.76,.061,.594)
 for(let a of [-1,1]){
  for(let h of [.061,.154]){box(b,0xb8763f,0,h,a*.286,.774,.078,.023);box(b,0xd79454,a*.369,h,0,.023,.079,.566)}
  for(let u of [-1,1])box(b,leather,a*.348,.097,u*.257,.044,.247,.045)
 }
 const palette=[[0xd43123,0xf24c24],[0x9fb03d,0x69782d],[0xf8c324,0xe8a214],[0x642b5a,0x3b254a],[0xff9222,0xe6670d],[0x358237,0x5d9d49]][k%6]
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
  const X=.135*i+rand()*.037,Z=j*.151+rand()*.03,Y=.17+rand()*.055-(i*i)*.012
  pea(b,choose(palette),X,Y,Z,.088,.092,.093);pea(b,green,X,Y+.077,Z,.026,.017,.033)
  if(abs(i)<2&&j===0)pea(b,choose(palette),X,Y+.099,Z+.025,.086,.078,.082)
 }
}
for(let i of [-1,0,1]){
 const b=grp(stalls,i*5.33,.857,-4.89,i*-.032)
 canopy(b,[green,0xbc2130,0xd4962e][i+1])
 box(b,0x95522b,0,.449,.738,4.18,.89,1.256)
 for(let x=-2;x<=2;x++){
  let a=grp(b,x*.824,.914,1.035);a.rotation.x=.245
  crate(a,0,0,0,x+i*2+6);crate(a,0,0,-.606,x+1+i*2+6)
  if(x%2===0){box(b,ink,x*.824,1.298,1.083,.226,.144,.02)
   rod(b,0x894b30,[x*.824,.958,1.083],[x*.824,1.327,1.083],.012)
   for(let u of [-1,1])box(b,cream,x*.824+u*.046,1.307,1.099,.059,.011,.007).rotation.z=u*.384}
 }
 for(let j=-2;j<=2;j++)box(b,0xca8047,j*.811,.487,1.38,.766,.66,.038)
 for(let t of [-1,1]){crate(b,t*1.631,.043,1.8,i+2);crate(b,t*1.631,.267,1.8,i+3)}
 person(market,i*5.33,.854,-5.286,.142,{job:'vendor',fruit:[0xe59525,0xd64325,0x9bba3c][i+1],partner:4+i*2.53,pose:'talk',anim:true,hat:i?0:navy,top:i===0?cream:0x4d83a1})
 person(market,i*5.33-.916,.854,-2.781,2.8,{pose:'talk',partner:8.4+i*2.53,girl:true,anim:true,coat:false,hat:crimson,skirt:true})
 person(market,i*5.33+.465,.854,-2.761,-2.531,{pose:'idle',shopping:true,pack:true,anim:true})
}
for(let i of [-1,1])lamp(stalls,i*8.54,4.107,-3,true)
for(let i=0;i<19;i++){
 let x=(i%7-3)*2.381+(rand()-.5)*.513,z=3.661+floor(i/7)*1.724
 person(market,x,.858,z,choose([pi,-.987,.137,1.155]),{anim:true,pose:choose(['photo','idle','idle','map','talk']),child:i%7===1})
}
for(let i=0;i<8;i++){
 person(market,0,.855,-.068,pi*.5,{anim:true,step:0,walk:16,offset:i*4.24,lane:.728,speed:1.033})
}
for(let j=0;j<7;j++)pigeon(market,rand()*6-3,.864,1.893+rand()*.967,rand()*tau,true)
finish(stalls);finish(market)
const sf=zone('Gran Caffè · San Marco',330,241,.369)
const terrace=zone('Vita · Gran Caffè',330,241,.369,true)
for(let i=-6;i<=6;i++){
 let b=grp(sf,i*6.25,.867,0)
 cyl(b,leather,0,1.433,0,.048,2.91)
 for(let j=0;j<12;j++){
  let a=grp(b,0,0,0,j*tau/12)
  const geo=new T.CylinderGeometry(.143,2.285,.652,1,1,true,-pi/12,pi/6)
  put(a,geo,j%2?cream:i%2?0xccaa72:0xbf4336,0,2.81,0,1,1,1)
  box(a,j%2?cream:i%2?0xccaa72:0xbf4336,0,2.39,2.209,1.185,.195,.035)
 }
 for(let t of [-1,1]){
  let a=grp(b,1.14*t,0,0)
  cyl(a,leather,0,.439,0,.067,.854);cyl(a,cream,0,.831,0,.498,.051,.498,16)
  for(let u of [-1,1]){
   cyl(a,leather,0,.414,u*.655,.043,.848)
   cyl(a,crimson,0,.451,u*.655,.244,.053)
   if(rand()<.667){
    const chair=grp(terrace,i*6.25+1.14*t,.867,0)
    person(chair,0,0,u*.672,u>0?pi:0,{sit:true,anim:true,partner:14+i*1.5+t+(u>0?4.4:0),pose:choose(['drink','talk'])})
   }
  }
 }
}
finish(sf);finish(terrace)
const plaza=zone('Vita · Piazza San Marco',359,194,.414,true)
person(plaza,1.23,.896,1.68,-1.34,{anim:true,pose:'guitar',hat:crimson,top:0x28778c,girl:false})
box(plaza,leather,.58,.952,1.681,.433,.141,1.135)
box(plaza,crimson,.58,1.021,1.681,.384,.018,1.048)
for(let i=0;i<8;i++)cyl(plaza,gold,.48+rand()*.163,1.044,1.269+.819*rand(),.039,.009)
for(let i=0;i<12;i++){
 let x=(i%4-1)*1.54+sin(i*1.993)*.54,z=floor(i/4)*1.426-4.63+.65*cos(i*3.01)
 person(plaza,x,.878,z,choose([0,-.42,1.641]),{pose:choose(['photo','idle','talk']),anim:true,child:i===4})
}
for(let i=0;i<18;i++)pigeon(plaza,-1.439+rand()*2.54,.919,rand()*3+.662,rand()*tau,true,i%3===0?1+i/3:0)
for(let i=0;i<7;i++)person(plaza,0,.889,-6.41,pi/2,{anim:true,step:0,walk:17,offset:i*5.223,speed:1.14})
person(plaza,-2.61,.893,.102,1.01,{anim:true,child:true,pose:'wave',feed:true,top:0xf7b92a})
for(let i=0;i<29;i++){
 const drop=(i%7)*.063, x=-2.51+.18*cos(i*7),z=.25+.08*sin(i*2)
 const crumb=rig(grp(plaza,x,1.65,z),t=>{
  const u=min(1,max(0,(feeding(t)-1.05-drop)/.85))
  return [u*(.9+.53*cos(i*2)),feeding(t)<1.05+drop||feeding(t)>9+i%4?-1:.3*u-1.018*u*u,u*(.79+.49*sin(i)),0,0,0]
 })
 pea(crumb,straw,0,0,0,.014,.011,.018)
}
person(plaza,-3.343,.889,-.519,1.19,{anim:true,pose:'idle',girl:true,top:0xb32d35})
finish(plaza)
// Fondamenta by Salute. The painter faces a small study of the lagoon.
const art=zone('Vita · Acquerelli',75,552,0,true)
const easel=grp(art,0,.854,0)
for(const side of [-1,1])rod(easel,leather,[.42*side,0,.06],[0,1.88,-.02],.032)
rod(easel,leather,[0,.01,-.55],[0,1.68,-.04],.032)
box(easel,leather,0,.897,.046,1.08,.055,.101)
box(easel,cream,0,1.305,0,1.02,.76,.068)
box(easel,0xffd0a4,0,1.32,.036,.93,.64,.005)
box(easel,0x4d959c,0,1.136,.043,.93,.242,.006)
for(let i=-4;i<=4;i++){
 const h=.078+.036*cos(i*3)
 box(easel,i%2?0xd67950:0xcb8b60,i*.098,1.25+h/2,.05,.092,h,.009)
 box(easel,0x814332,i*.098,1.26+h,.052,.102,.02,.012)
 box(easel,cream,i*.098,1.1+.049*sin(i*4),.053,.068,.009,.008)
}
box(easel,0xb44c32,-.22,1.408,.061,.07,.305,.014)
box(easel,cream,-.22,1.558,.061,.089,.059,.019)
cyl(easel,green,-.22,1.627,.061,.054,.086,.001,4)
for(let k=0;k<3;k++)orb(easel,cream,.135*k+.026,1.378,.063,.063,.091,.009)
person(art,.47,.854,.611,-2.54,{pose:'paint',anim:true,hat:navy,top:0x3e797d,coat:false,s:1})
person(art,-1.48,.854,.617,1.77,{anim:true,pose:'map',hat:crimson})
person(art,-1.82,.854,-.324,1.15,{anim:true,pose:'idle',pack:true})
box(easel,leather,-.59,.11,.32,.462,.189,.323)
for(let i=0;i<6;i++)cyl(easel,tops[i],-.77+i*.072,.238,.317,.031,.091)
finish(art)

// A striped gelato cart on the Molo.
const ice=zone('Vita · Gelati al Molo',511,285,.369,true)
const cart=grp(ice,0,.854,0)
box(cart,0x187775,0,.626,0,1.96,.796,.828)
box(cart,cream,0,1.045,0,2.07,.086,.917)
for(let x of [-.84,.84]){
 cyl(cart,gold,x,.17,0,.048,.335)
 for(let z of [-.393,.393]){
  const wheel=grp(cart,x,.246,z)
  ring(wheel,ink,0,0,0,.219,.026)
  for(let j=0;j<6;j++)box(wheel,cream,0,0,0,.014,.426,.015).rotation.z=j*pi/6
  orb(wheel,gold,0,0,0,.054)
 }
}
for(let i=-2;i<=2;i++){
 const c=[0xdc726b,0x9cb777,cream,0x914e39,0xf5ae39][i+2]
 cyl(cart,ink,.306*i,1.093,.057,.134,.017)
 orb(cart,c,.306*i,1.105,.057,.126,.082,.126)
 cyl(cart,straw,.253*i,.59,.421,.008,.234,.072)
 orb(cart,c,.253*i,.727,.421,.084)
}
cyl(cart,leather,-.921,1.832,-.24,.034,1.641)
rod(cart,leather,[-.921,2.573,-.24],[0,2.793,0],.031)
for(let i=0;i<16;i++){
 const seg=grp(cart,0,0,0,i*tau/16)
 const c=i%2?cream:crimson
 put(seg,new T.CylinderGeometry(.05,1.54,.542,1,1,true,-pi/16,pi/8),c,0,2.563,0,1,1,1)
 box(seg,c,0,2.213,1.51,.595,.15,.022)
}
person(ice,0,.854,-.76,.077,{job:'vendor',pose:'scoop',anim:true,hat:crimson,top:cream,s:1})
person(ice,.376,.854,1.155,2.99,{child:true,anim:true,pose:'cone',top:0xffbd42,hat:navy})
person(ice,1.32,.854,.824,-2.225,{pose:'talk',partner:2,anim:true,shopping:true,top:0xe45742})
person(ice,-1.523,.854,.654,2.251,{pose:'cone',anim:true,top:0x127881})
person(ice,-2.43,.854,.469,1.21,{pose:'talk',anim:true,hat:crimson})
finish(ice)

// A handcart and produce deliveries beside the Rialto market.
const freight=zone('Vita · Consegne',58,-381,-.46,true)
function parcel(g,x,y,z,w,h,d){
 box(g,0xc28b59,x,y,z,w,h,d)
 for(const a of [-1,1])box(g,cream,x+a*w*.29,y,z,.022,h+.004,d+.007)
 box(g,0xf1ddaf,x,y,z+d*.505,.13,.082,.007)
}
for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)parcel(freight,-1.84+j*.64,.999+i*.294,-1.52,.592,.29,.492)
const truck=grp(freight,1.43,.854,-1.36,-.48)
box(truck,leather,0,.254,0,.874,.077,1.265)
for(const side of [-1,1]){
 rod(truck,ink,[side*.349,.245,-.54],[side*.349,1.126,-.81],.026)
 const wheel=grp(truck,side*.451,.198,.191,pi/2)
 ring(wheel,ink,0,0,0,.163,.033)
 for(let j=0;j<4;j++)box(wheel,gold,0,0,0,.015,.304,.016).rotation.z=j*pi/4
}
rod(truck,leather,[-.349,1.126,-.81],[.349,1.126,-.81],.036)
for(let i=0;i<3;i++)parcel(truck,0,.434+i*.29,.01,.71,.288,.813)
for(let i=0;i<2;i++)person(freight,0,.854,.252,pi/2,{pose:'carry',anim:true,walk:4.56,lane:.67,step:0,offset:i*6.66,speed:.87,coat:false,hat:i?0:navy,top:i?0xae4d3a:0x266075})
person(freight,-.162,.854,-1.616,.261,{pose:'map',anim:true,hat:crimson})
finish(freight)

const regatta=zone('Vita · Canal Grande',151,-228,-.661,true)
for(const start of canalStarts){
 const hull=rig(grp(regatta),t=>boatPose(start,t))
 craft(0,0,0,hull)
 gondola(hull,0,0,0,true,start!==125)
}
finish(regatta)
Object.assign(stats,{people,moving,joints:joints.length})
}
