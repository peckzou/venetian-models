import {populate} from './vita.js'
import {fabric,summary} from './fabric.js'
export const stats=summary
import * as T from 'three'
export const scene=new T.Scene(), lights=[], parts=[]
const V=T.Vector3,pi=Math.PI,tau=pi*2,{sin,cos}=Math
let seed=1513,rand=()=> (seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rand()*a.length)]
const stone=0xead7c1,trim=0xfff0d9,iron=0x242433,wood=0x612d25,brown=0x392124,glass=0x353242,lit=0xffbf70,bulb=0xfff1b7,brass=0xd2964f,red=0x922039,leaf=0x356138,roof=0xa84930
const mat=new T.MeshBasicMaterial(),cube=new T.BoxGeometry(),ballGeo=new T.IcosahedronGeometry(1,1),cache={}
function part(name){let g=new T.Group();g.name=name;scene.add(g);parts.push(g);return g}
function grp(parent,x=0,y=0,z=0,a=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=a;return g}
function put(g,geo,c,x,y,z,w,h,d){let m=new T.Object3D();m.geo=geo;m.c=c;m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
function box(g,c,x,y,z,w,h,d){return put(g,cube,c,x,y,z,w,h,d)}
function orb(g,c,x,y,z,r,h=r,d=r){return put(g,ballGeo,c,x,y,z,r,h,d)}
function cyl(g,c,x,y,z,r,h,t=r,s=10){let ratio=+(t/r).toFixed(4),key=s+'_'+ratio;return put(g,cache[key]??=new T.CylinderGeometry(ratio,1,1,s,1,false,pi/s),c,x,y,z,r,h,r)}
function rod(g,c,a,b,r=.02){let v=new V(...b).sub(new V(...a)),m=cyl(g,c,...a,r,v.length(),r,6);m.position.addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return m}
function ring(g,c,x,y,z,r,t=.018){return put(g,new T.TorusGeometry(r,t,4,16),c,x,y,z,1,1,1)}
function batch(g){
let pos=[],norm=[],colors=[],kind=[],joint=[],v=new V(),nm=new T.Matrix3()
g.updateMatrixWorld();g.traverse(m=>{
if(g.active)m.bone=m.bone||m.parent?.bone||0
if(!m.geo)return
let {position:p,normal:n}=m.geo.attributes,col=m.c,k=col==bulb?3:col==lit?2:col==glass?1:col==roof?4:col==0x713c31?8:col==0xbbaa96?6:0
nm.getNormalMatrix(m.matrixWorld)
let base=pos.length/3
if(g.active)for(let i=0;i<p.count;i++)joint.push(m.bone)
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();norm.push(v.x,v.y,v.z);colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255);kind.push(k)}
let idx=m.geo.index?.array;for(let i=0;i<(idx?.length??p.count);i++)indices.push(base+(idx?idx[i]:i))
})
let geo=new T.BufferGeometry();for(let [key,data] of Object.entries({position:pos,normal:norm,tint:colors,kind}))geo.setAttribute(key,new T.Float32BufferAttribute(data,key=='kind'?1:3));if(g.active)geo.setAttribute('joint',new T.Float32BufferAttribute(joint,1))
geo.setIndex(indices);indices=[];g.clear();g.add(new T.Mesh(geo,mat))}
let indices=[]
function arch(g,c,x,y,z,w,h,d=.04){
box(g,c,x,y-w/4,z,w,h-w/2,d)
cyl(g,c,x,y+h/2-w/2,z+.002,w/2,d,w/2,14).rotation.x=pi/2}
function light(g,x,y,z,size=1){g.updateWorldMatrix(true,false);lights.push([...new V(x,y,z).applyMatrix4(g.matrixWorld).toArray(),size])}
function lamp(g,x,y,z,pole=false){
let a=grp(g,x,y,z)
if(pole){
cyl(a,iron,0,-y/2,0,.065,y,.044,8);cyl(a,iron,0,.28-y,0,.145,.64,.086,8)
for(let h of [.08,.59,y-.44])cyl(a,iron,0,h-y,0,.153,.072,.153,8)
for(let s of [-1,1])ring(a,iron,s*.108,-.45,0,.103)
}else {rod(a,iron,[0,.33,-.58],[0,.33,0],.038);rod(a,iron,[0,.04,-.58],[0,.33,-.13],.022)}
cyl(a,bulb,0,0,0,.121,.39,.19,6);cyl(a,iron,0,.259,0,.25,.128,.045,6);cyl(a,iron,0,-.222,0,.131,.062,.112,6)
orb(a,brass,0,.359,0,.049)
for(let i=0;i<6;i++){let b=grp(a,0,0,0,i*pi/3);rod(b,iron,[.12,-.21,0],[.19,.21,0],.014)}
light(a,0,0,0,pole?1.3:1)}
function rail(g,x,y,z,w,h=.8){
for(let yy of [0,.15,h-.12,h])box(g,iron,x,y+yy,z,w,.037,.041)
let n=Math.ceil(w/.16)
for(let i=0;i<=n;i++)box(g,iron,x+w*(i/n-.5),y+h/2,z,.024,h,.028)}
function balcony(g,x,y,z,w,fancy){
box(g,stone,x,y,z+.41,w,.174,.98)
for(let s of [-1,1]){
box(g,stone,x+s*w*.362,y-.226,z+.27,.129,.28,.63).rotation.x=-.397
rail(grp(g,x+s*(w/2-.04),y+.08,z+.462,pi/2),0,0,0,.828)}
if(fancy){
for(let i=0;i<=10;i++){let X=x+w*(i/10-.5);cyl(g,stone,X,y+.49,z+.89,.067,.78,.048,6);cyl(g,stone,X,y+.41,z+.89,.082,.24,.055,6)}
box(g,trim,x,y+.87,z+.89,w+.09,.115,.155)}
else rail(g,x,y+.08,z+.89,w)
if(rand()<.46){
box(g,roof,x,y+.76,z+.969,w*.69,.197,.23)
if(w>1.2)for(let j=0;j<19;j++){
 let t=j/19;put(g,cache.ivy??=new T.IcosahedronGeometry(.074,0),j%2?leaf:0x608147,x+w*.25+.052*sin(j*2.3),y+.8-t*.783,z+1.09+.073*cos(j),.84,.977,.556)}
 for(let i=0;i<18;i++){let xx=x+(rand()-.5)*w*.73;put(g,cache.b??=new T.IcosahedronGeometry(.14,0),pick([leaf,0x47672e,0x274936]),xx,y+.89,z+1.018,1,1+rand(),1);if(i%3==0)orb(g,pick([red,0xce433c,0xeb7285]),xx,y+1.042,z+1.098,.086)}
}}
function windowBay(g,x,y,w,h,opt={}){
let a=grp(g,x,y,0),{shutter,archTop,fancy,ground,bal,door}=opt
let col=door?wood:rand()<(ground?.54:.27)?lit:glass
let draw=archTop?arch:box
draw(a,stone,0,0,.077,w+.246,h+.25,.154)
draw(a,brown,0,0,.166,w+.062,h+.061,.045)
draw(a,col,0,0,.199,w,h,.037)
box(a,trim,0,-h/2-.08,.14,w+.418,.132,.43)
if(door){
for(let s of [-1,1]){box(a,brown,s*w*.243,-.42,.235,w*.446,h*.636,.048);box(a,wood,s*w*.243,-.423,.27,w*.395,h*.579,.049);orb(a,brass,s*.105,-.559,.346,.079)}
let Y=h/2-w/2
cyl(a,col==wood&&rand()<.64?lit:glass,0,Y,.241,w/2,.022,w/2,20).rotation.x=pi/2
box(a,wood,0,Y-w*.25,.269,w,w*.5,.044)
for(let i=0;i<=6;i++)rod(a,brown,[0,Y,.275],[cos(i*pi/6)*w/2,Y+sin(i*pi/6)*w/2,.275],.021)
box(a,stone,0,h/2,.164,.24,.318,.236)
}else{
box(a,wood,0,0,.229,.061,h,.053)
for(let j of [-.21,.21])box(a,brown,0,j*h,.23,w,.046,.051)
if(ground)for(let i=-3;i<=3;i++)box(a,iron,i*w/8,0,.296,.03,h,.036)
if(shutter){
let closed=rand()<.206
for(let s of [-1,1]){
let b=grp(a,s*(w*.5+.07),0,.28,closed?0:-s*rand()*.56),X=s*(closed?-1:1)*w*.269
box(b,shutter,X,0,0,w*.531,h,.094)
for(let j of [-.39,0,.39])box(b,0x212f2e,X,h*j,.05,w*.523,.083,.033)
if(opt.near)for(let j=-5;j<=5;j++)box(b,shutter,X,j*h/12,.057,w*.443,.057,.054).rotation.x=-.4
}}
if(opt.near&&x<0&&y>3&&x> -3.5&&!bal){
 for(let side of [-1,1]){
 let geo=new T.PlaneGeometry(.546,h*.912,16,15),pt=geo.attributes.position
 for(let i=0;i<pt.count;i++){let t=.5-pt.getY(i)/h,X=pt.getX(i)
 pt.setXYZ(i,X+side*.162*t,pt.getY(i),.066*sin(X*36)+.36*t*t)}
 geo.computeVertexNormals()
 put(a,geo,0xfff1dc,side*.245,0,.254,.846,1,1)}
 }
 if(fancy){box(a,trim,0,h*.5+.166,.137,w+.36,.129,.36);for(let s of [-1,1])rod(a,stone,[0,h*.5+.538,.23],[s*(w*.5+.29),h*.5+.148,.23],.067)}
if(bal)balcony(a,0,-h/2-.117,.06,w+.62,fancy)
}}
const palette=[0xb74c39,0xda9574,0xd6a155,0xb66851,0xe5c4a6,0xca795e,0x9e3a2c,0xd68b77]
function house(name,x,z,yaw,w,levels,c,style=0,cafe=false){
let root=part(name),g=grp(root,x,0,z,yaw),height=levels*3.37+.86,depth=8,near=z>-29,sh=pick([0x174337,0x1f493c,0x562e29,0x233c37])
if(cafe){
 box(g,c,0,(height+4.28)/2,-depth/2,w,height-4.28,depth)
 box(g,c,0,2.46,-5.43,w,3.69,5.14)
 for(let s of [-1,1])box(g,c,s*5.364,2.47,-1.31,.264,3.64,3.13)
}else box(g,c,0,(height+.67)/2,-depth/2,w,height-.67,depth)
box(g,0x6c4339,0,.244,-4,w,1.07,8.08);box(g,stone,0,.786,-4,w+.102,.281,8.37)
let n=Math.round(w/2.54)
for(let j=0;j<levels;j++){
let y=.85+3.37*j
if(j==0||style==2||j==1)box(g,stone,0,y,-4,w+.105,.142,8.46)
if(cafe&&j==0)continue
for(let i=0;i<n;i++){
let door=!j&&i==Math.floor(n/2),bal=j>0&&j<3&&(i+j+style)%3==0
windowBay(g,w*((i+.5)/n-.5),y+(door?1.49:bal?1.477:1.699),door?1.77:1.075,door?2.91:bal?2.586:!j?1.72:2.026,{door,bal,archTop:door||style==2,ground:!j,shutter:j&&style!=2?sh:0,fancy:style==2,near})
}
if(!j)lamp(g,w*(Math.floor(n/2)/n-.5),3.305,.607)
}
for(let s of [-1,1]){
cyl(g,0x59413b,s*(w/2-.151),height/2,.144,.069,height)
for(let y=1;y<height;y+=2.69)cyl(g,iron,s*(w/2-.151),y,.144,.083,.09)
if(z<-56||z>0||cafe||style==3){let side=grp(g,s*w/2,0,-4,s*pi/2)
for(let j=0;j<levels;j++)for(let i=-1;i<=1;i++)windowBay(side,i*2.49,2.5+j*3.37,1,1.91,{shutter:sh})}
}
for(let [yy,d,col] of [[0,.37,stone],[.18,.58,wood],[.3,.81,roof]])box(g,col,0,height+yy,-4,w+.38,.167,8+d)
for(let s of [-1,1])box(g,roof,0,height+.896,-4+s*2.159,w+.44,.21,4.56).rotation.x=s*.252
for(let i=0;i<2;i++){let X=w*(rand()-.5)*.79;box(g,c,X,height+1.38,-3,.557,1.84,.61);box(g,stone,X,height+2.31,-3,.733,.196,.813)}
if(cafe)coffee(g)
batch(root)}
function coffee(g){
let shop=grp(g,0,0,0)
box(g,0x512821,0,2.44,-2.595,10.76,3.28,.14)
for(let j=0;j<26;j++)box(g,j%2?0x6c3724:0x583224,(j-12.5)*.411,.88,-.823,.406,.06,3.67)
box(g,0xffd29d,0,4.099,-.62,10.84,.188,3.67)
for(let x of [-4.36,-2.68,-.31,2.68,4.36]){
 cyl(g,brass,x,3.766,-.42,.019,.748)
 cyl(g,wood,x,3.482,-.42,.278,.2,.081,16)
 orb(g,bulb,x,3.35,-.42,.126,.114)
 light(g,x,3.365,-.42,.948)
}
g=grp(g,0,0,-2.59)
for(let i=-4;i<=4;i++){
let x=i*1.12
box(g,0xe0a15d,x,2.39,.142,1.098,2.89,.082)
for(let j=0;j<4;j++){
let y=1.594+j*.479
box(g,wood,x,y,.32,1.12,.085,.379)
for(let k=-2;k<=2;k++){
let xx=x+.206*k,h=.192+rand()*.13
cyl(g,pick([wood,0x354634,0x71451d]),xx,y+h/2+.046,.365,.062,h,.062,6)
cyl(g,0xffcd95,xx,y+.167,.364,.064,.088,.064,7);cyl(g,brass,xx,y+h+.075,.365,.028,.096,.029,6)
}}
box(g,brown,x+.556,2.451,.602,.072,3.21,.115)
}
for(let s of [-1,1]){
g=grp(shop,0,0,-1.29)
box(g,wood,3.07*s,1.344,.703,4.11,.917,.55)
box(g,brass,3.07*s,1.799,.703,4.16,.074,.62)
for(let j=0;j<4;j++)box(g,0x7b4128,s*(1.522+j),1.334,1,.887,.749,.067)
g=shop
for(let j=0;j<4;j++){
 let X=s*(1.135+j*1.361)
 box(g,0x7a3927,X,2.41,.895,.092,3.28,.148)
 for(let h of [1.27,1.55,3.37,3.85])box(g,wood,s*3.157,h,.918,4.144,.086,.135)
 box(g,0x703321,X,2.372,.936,.033,1.83,.086)}
for(let k=0;k<13;k++){
let x=s*(1.89+k*.268)
box(g,k%2?0x8e112b:0xa7192d,x,3.941,1.286,.277,.072,2.647).rotation.x=.273
cyl(g,0xe0a164,x,3.569,2.553,.139,.052,.142,16).rotation.x=pi/2
cyl(g,red,x,3.577,2.562,.134,.058,.134,16).rotation.x=pi/2}
box(g,red,s*3.495,3.631,2.563,3.49,.161,.071)
}
for(let x of [-5.16,-1.158,1.158,5.16]){
box(g,wood,x,2.52,1,.145,3.439,.183)
orb(g,bulb,x,3.233,1.44,.146,.172);light(g,x,3.23,1.46,1.25)
rod(g,brass,[x,3.508,1],[x,3.476,1.436])
}
for(let s of [-1,1]){
 let door=grp(g,s*1.119,0,.99,s*.943)
 for(let a of [0,.975])box(door,wood,-a*s,2.238,0,.083,2.71,.104)
 for(let h of [1.007,1.42,3.01,3.563])box(door,wood,-.488*s,h,0,1,.095,.107)
 box(door,wood,-.485*s,1.194,0,.98,.521,.085)
 rod(door,brass,[-.859*s,1.842,.087],[-.859*s,2.286,.087],.025)
 for(let y of [3.65,4.306])box(g,0x522922,0,y,1.277,3.87,.052,.184)}
box(g,0xeac59a,0,3.975,1.217,3.625,.667,.21)
for(let x of [-3.77,-1.528,1.528,3.77])table(g,x,2.211)
for(let x of [-3.03,3.03,0]){let b=grp(g,x,0,-1.48)
for(let s of [-1,1]){
cyl(b,brass,s*.319,2.978,0,.018,.64)
orb(b,bulb,s*.319,2.694,0,.113,.168)}
cyl(b,brass,0,3.594,0,.031,1.14)
ring(b,brass,0,3.109,0,.326,.026).rotation.x=pi/2}
}
function table(g,x,z){
let b=grp(g,x,.879,z)
cyl(b,iron,0,.414,0,.079,.82,.051);cyl(b,iron,0,.052,0,.292,.081,.17)
cyl(b,stone,0,.854,0,.501,.074,.501,36);cyl(b,brass,0,.822,0,.507,.026,.507,36)
for(let s of [-1,1]){
let a=grp(b,s*.741,0,0,s*pi/2)
cyl(a,wood,0,.448,0,.251,.06,.251,16)
for(let u of [-1,1])for(let v of [-1,1])rod(a,wood,[u*.194,.02,v*.172],[u*.144,v>0?.912:.44,v*.158],.022)
ring(a,wood,0,.831,.184,.2,.025)
ring(a,0x90503a,0,.815,.184,.165,.012)
for(let q of [-1,1])rod(a,wood,[q*.14,.422,.159],[q*.122,.851,.178],.013)
ring(a,wood,0,.288,0,.173,.013).rotation.x=pi/2
}
orb(b,0x2e3c3e,.066,.993,-.284,.082,.117)
cyl(b,0x384340,.066,1.119,-.284,.047,.094,.032)
for(let j=0;j<6;j++){let t=j*1.047;orb(b,leaf,.066+.066*cos(t),1.219,-.284+.066*sin(t),.056,.018,.039).rotation.z=.23}
for(let i=-1;i<=1;i++){rod(b,leaf,[.066,1.09,-.284],[i*.083,1.32,-.27],.011);for(let j=0;j<7;j++)orb(b,j%3?0xbf2738:0xf4755b,i*.083+cos(j)*.031,1.338+j*.002,-.27+sin(j)*.036,.025,.033)}
cyl(b,0xe04a21,.289,.967,-.032,.087,.169,.087);orb(b,bulb,.289,1.081,-.032,.019,.048);light(b,.289,1.081,-.032,.176)
cyl(b,trim,.086,.904,.234,.149,.025,.149,24)
cyl(b,trim,.086,.983,.234,.062,.136,.096,24);cyl(b,0x381e16,.086,1.053,.234,.087,.005,.087,36)
for(let [x,y,z,r,c] of [[.086,1.056,.234,.091,trim],[.086,1.028,.234,.092,0x455885],[.086,.918,.234,.138,brass],[-.244,.932,.053,.167,brass]])ring(b,c,x,y,z,r,.003).rotation.x=pi/2
ring(b,trim,.188,1,.234,.042,.012)
cyl(b,trim,-.244,.911,.053,.162,.036,.181,24)
for(let i=-1;i<=1;i++)orb(b,0xc17b31,-.234+i*.074,.951,.045,.04,.03,.091)
}
for(let s of [-1,1]){
let base=part('Fondamenta '+s)
box(base,0x713c31,s*10.57,.136,-23,9.5,1.076,84)
box(base,0xbbaa96,s*10.57,.715,-23,9.67,.304,84)
for(let j=0;j<84;j++)box(base,pick([stone,0xb6ac9d,0xc9bfad]),s*5.92,.756,18.5-j,.457,.226,.986)
for(let z of [2,-13,-21,-35,-49,-63])lamp(base,6.107*s,3.767,z,true)
for(let z of [3,-14,-22,-35,-43,-58,-64]){
cyl(base,wood,5.487*s,.511,z,.117,2.311);for(let y of [.26,1.42])cyl(base,iron,5.487*s,y,z,.124,.123)}
batch(base)
let end=19
for(let i=0;i<8;i++){
let w=[10,9.5,11,9,11,10,12,11.5][i],cafe=s==-1&&i==2
house('Rio '+s+' / '+i,s*(cafe?8.96:7.016+rand()*.57),end-w/2,-s*pi/2,w,[4,5,4,5,4,5,4,4][i],i==2?(s>0?0xb93c2e:0xc38a72):pick(palette),[2,1,0,2,3,1,0,3][i],cafe)
end-=w
}}
let bridge=part('Ponte'),bg=grp(bridge,0,0,-18)
let curve=x=>3.64-.055*x*x
for(let i=-21;i<=21;i++){
let x=i*.317,y=curve(x)
box(bg,0xb9a79a,x,y-.501,0,.34,.798,2.39).rotation.z=Math.atan(-.106*x)
box(bg,i%2?0xc6aca0:stone,x,y-.116,0,.327,.209,2.61)
for(let s of [-1,1]){
let a=grp(bg,x,y,s*1.19);box(a,iron,0,.475,0,.047,.957,.047)
if(i%4===0){
 box(a,iron,0,.478,0,.072,1.094,.074)
 orb(a,brass,0,1.047,0,.056)
 box(a,iron,0,.129,0,.121,.109,.118)}
box(a,iron,.158,.47-.017*x,0,.023,.941,.032)
box(a,stone,0,-.709,0,.305,.339,.098).rotation.z=Math.atan(-.11*x)
for(let h of [.167,.819,.952])box(a,iron,0,h,0,.402,.051,.059).rotation.z=Math.atan(-.106*x)
}}
for(let s of [-1,1]){
box(bg,stone,s*5.597,.447,0,1.241,1.56,2.57)
box(bg,trim,0,3.225,1.24*s,.559,.913,.16)
orb(bg,stone,0,3.249,1.314*s,.191,.273,.078)
}
lamp(grp(bg,0,3.64,0),-1.032,2.494,1.156,true)
batch(bridge)
function boat(x,z,angle,deck=null){
let root=deck||part('Gondola '+z),b=grp(root,x,0,z,angle)
function hull(u,f,h){return [.79*(1-.988*u*u)*f,.305+.794*u**6+h,4.23*u]}
function strip(c,a,b1){
let arr=[],ind=[]
for(let j=0;j<=60;j++){
let u=j/30-1,k=j*2
arr.push(...hull(u,...a),...hull(u,...b1))
if(j)ind.push(k-2,k-1,k,k,k-1,k+1,k,k-1,k-2,k+1,k-1,k)}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setIndex(ind)
let norms=[];for(let j=0;j<arr.length;j+=3)norms.push(Math.sign(arr[j])*.8,.4,arr[j+2]*.083)
geo.setAttribute('normal',new T.Float32BufferAttribute(norms,3))
put(b,geo,c,0,0,0,1,1,1)}
strip(wood,[-1,-.117],[1,-.117])
for(let s of [-1,1]){
strip(0x111627,[s*.55,-.502],[s,.165]);strip(0x131725,[s,.165],[s*.927,.182]);strip(0x241a25,[s*.927,.182],[s*.73,-.127])
strip(brass,[s,.161],[s*1.006,.185])
for(let j=-16;j<16;j++)rod(b,0x2a2830,hull(j/16,s,.197),hull((j+1)/16,s,.197),.029)}
for(let i of [-1.32,1.38]){
box(b,red,0,.394,i,1.294,.27,.624)
box(b,0x63152b,0,.654,i-.278,1.26,.58,.177)
 for(let k=-4;k<=4;k++)for(let j=0;j<3;j++){
 let X=k*.129
 orb(b,0x701831,X,.627+j*.124,i-.184,.088,.075,.045)
 orb(b,brass,X,.626+j*.124,i-.131,.012)}
 for(let s of [-1,1]){orb(b,brass,s*.349,.967,i-.278,.046)
 rod(b,brass,[0,1.027,i-.278],[s*.621,.929,i-.278],.021)}
 ring(b,brass,0,.994,i-.278,.091,.019)
for(let s of [-1,1]){ring(b,brass,s*.583,.552,i,.138,.028).rotation.y=pi/2;box(b,brass,s*.599,.671,i-.176,.029,.627,.053)}
for(let k=-3;k<=3;k++)orb(b,brass,k*.142,.823,i-.184,.021)}
rod(b,0xc6c3b8,[0,.682,4.207],[0,1.682,4.27],.066)
for(let j=0;j<6;j++)box(b,stone,0,.997+j*.082,4.308,.07,.047,.25)
orb(b,stone,0,1.663,4.2,.042,.213,.148)
if(!deck&&![-5.417,-28.1,-47].includes(z))rod(b,wood,[.6,.824,-2.11],[1.888,.043,-3.591],.032)
if(!deck)batch(root)}
boat(-4.66,-28.1,.035);boat(4.54,-47,.031);boat(-12,-82,1.5)
function taxi(x,z,rot){
 let m=part('Motoscafo'),b=grp(m,x,0,z,rot)
 for(let i=-14;i<=14;i++){
  let q=i/14,w=2.26*(1-.94*Math.pow(Math.max(0,q),3))
  box(b,z>0?0xbed1d8:0x54281b,0,.306,i*.295,w,.824,.298)
  box(b,stone,0,.656,i*.295,w+.052,.112,.298)
  box(b,z>0?0xcddde4:0xa46539,0,.761,i*.295,w,.134,.298)}
 box(b,0x2c4249,0,1.239,-.48,1.94,.813,4.72)
 box(b,stone,0,1.683,-.48,2.061,.134,4.803)
 for(let i=-3;i<=3;i++)box(b,wood,0,1.236,i*.771-.48,2,.869,.062)
 for(let s of [-1,1])for(let i=-1;i<=1;i++)orb(b,trim,s*1.159,.573,i*1.75,.108,.272,.128)
 batch(m)
}
taxi(4.207,-35.271,-.042)
taxi(-4.55,7.02,-.076)
export const rioAngle=Math.PI-.16
export const local=(x,y,z)=>[-116+cos(rioAngle)*x+sin(rioAngle)*z,y,431-sin(rioAngle)*x+cos(rioAngle)*z]
function move(b,theta,xyz,scale=1){
 let g=b.children[0].geometry;g.scale(scale,scale,scale);g.rotateY(theta);g.translate(...xyz)}
for(let b of parts)move(b,rioAngle,local(0,0,0))
for(let p of lights)p.splice(0,3,...local(...p))
let pal=part('Ca’ sul Canal Grande'),f=grp(pal,0,0,0)
box(f,0xba6553,0,6.672,-4,18.8,13.246,8)
for(let j=0;j<3;j++){
let y=1+j*4.032
box(f,stone,0,y,0,19,.176,.443)
for(let i=-5;i<=5;i++){
let x=i*1.708
windowBay(f,x,y+1.811,1.071,2.694,{archTop:true})
for(let s of [-1,1])rod(f,trim,[x+s*.619,y+2.58,.286],[x,y+3.565,.286],.057)
if(j>0&&Math.abs(i)<3)for(let k=0;k<4;k++)box(f,stone,x+.369*sin(k*pi/2),y+3.435+.369*cos(k*pi/2),.297,.543,.065,.103).rotation.z=pi/4+k*pi/2
}}
box(f,stone,0,13.27,0,19.4,.38,.679);box(f,roof,0,13.61,-4,19.386,.31,9)
for(let j=0;j<3;j++){
 let Y=1.011+j*4.032
 for(let k=-2;k<=2;k++){
 let x=k*1.708
 arch(f,j===0||k%2===0?lit:glass,x,Y+1.59,.39,1.574,2.759,.091)
 for(let m of [-1,0,1])box(f,wood,x+.526*m,Y+1.351,.454,.031,2.18,.048)
 for(let h of [.716,1.38,2.185])box(f,wood,x,Y+h,.455,1.569,.035,.042)
 for(let sign of [-1,1])rod(f,trim,[x+sign*.817,Y+2.296,.47],[x,Y+3.374,.47],.062)
 if(j>0)box(f,trim,x,Y+.18,.517,1.788,.197,.51)}
 for(let s of [-1,1])for(let k=0;k<2;k++)box(f,stone,s*(4.352+k*4.815),Y+2,.353,.092,4.022,.23)
}
for(let k=-4;k<=4;k++){
 box(f,0xbc785c,k*2,14.21,-2,.701,1.74,.776)
 box(f,stone,k*2,15.095,-2,.89,.208,.933)}
batch(pal);move(pal,pi,[-5,0,550],1.48)
let pavilion=part('Palazzo · Rio'),duplicate=pal.children[0].clone()
duplicate.geometry=duplicate.geometry.clone().translate(-124,0,12)
pavilion.add(duplicate)
let basilica=part('Santa Maria della Salute'),ch=grp(basilica,0,0,0),marble=0xdecec0
function dome(b,r,y){
cyl(b,marble,0,y,0,r,4,r,32)
for(let j=0;j<16;j++){
let a=grp(b,0,y,0,j*pi/8)
arch(a,glass,0,0,r-.012,r*.204,2.806,.096)
cyl(a,trim,r*.177,0,r-.11,.182,4.21)
orb(a,stone,r*.177,2.466,r-.159,.228,.544)}
for(let Y of [y-2,y+1.95,y+2.27])cyl(b,stone,0,Y,0,r+.42,.299,r+.42,32)
put(b,new T.SphereGeometry(1,48,20,0,tau,0,pi/2),0x8d94a6,0,y+2.388,0,r,r*.951,r)
for(let i=0;i<16;i++){
let a=grp(b,0,y+2.39,0,i*pi/8)
for(let j=0;j<10;j++){let p=t=>[0,r*.951*sin(t*pi/20),r*cos(t*pi/20)];rod(a,0xbdc0c4,p(j),p(j+1),.046)}}
let H=y+2.39+r*.951
cyl(b,0x606476,0,H+.868,0,r*.124,2.045,r*.124,12)
for(let i=0;i<12;i++){let a=grp(b,0,0,0,i*pi/6)
cyl(a,stone,0,H+.883,r*.128,.089,1.873,.089,7)}
for(let y of [H,H+.167,H+1.732,H+1.882])cyl(b,stone,0,y,0,r*.181,.109,r*.181,16)
orb(b,0x9495a0,0,H+1.911,0,r*.171,1.093)
rod(b,brass,[0,H+2.76,0],[0,H+4.21,0],.075);rod(b,brass,[-.412,H+3.74,0],[.412,H+3.74,0],.061)}
cyl(ch,marble,0,7,0,10.406,14,10.406,8)
for(let i=0;i<8;i++){
let a=grp(ch,0,0,0,i*pi/4),b=grp(a,0,0,10.22)
box(b,marble,0,5.62,0,8.021,11.24,2.3)
for(let h of [1.127,2.07,8.46,11.21,11.69])box(b,trim,0,h,0,8.53,.32,2.85)
arch(b,glass,0,5.697,1.192,4.14,8.629,.193)
for(let s of [-1,1]){
for(let x of [2.55,3.533]){
cyl(b,stone,x*s,6.099,1.74,.326,9.883,.295,12)
for(let y of [1.426,10.65])cyl(b,trim,x*s,y,1.74,.452,.679)}
rod(b,trim,[0,13.436,1.68],[s*4.42,11.615,1.68],.187)
ring(b,stone,s*2.479,13.16,.402,.873,.224)
cyl(b,stone,s*3.704,12.783,1.37,.243,2.292,.164)
orb(b,stone,s*3.704,14.081,1.37,.199,.272)}
for(let j=0;j<13;j++){let t=j*pi/12;box(b,stone,2.179*cos(t),7.916+2.179*sin(t),1.386,.217,.569,.264).rotation.z=t}
}
for(let i=0;i<9;i++)box(ch,stone,0,.281+i*.117,14-i*.38,12,.191,2.36)
dome(ch,7.93,15.205)
let aux=grp(ch,5,-4,-10);dome(aux,5.52,15)
for(let x of [-9,9]){
let a=grp(ch,x,0,-13);box(a,marble,0,10,0,3.48,20,3.48);arch(a,glass,0,17.98,1.762,1.493,3.279)
cyl(a,stone,0,20,0,2.927,.591,2.927,4);cyl(a,0x96929a,0,21.823,0,1.977,3.279,.091,8)}
for(let i=0;i<8;i++){
 let b=grp(ch,0,0,0,i*pi/4)
 for(let s of [-1,1]){
 let t=grp(b,3.609*s,13.32,11.43)
 cyl(t,stone,0,0,0,.33,.99,.187)
 orb(t,trim,0,.694,0,.156,.191)
 for(let side of [-1,1])rod(t,stone,[0,.33,0],[side*.307,.112,.116],.066)
 for(let y of [2.032,2.328,10.247,10.442])cyl(b,trim,2.55*s,y,11.96,.488,.11,.488,16)
 }
 if(i!=0){
 for(let j=-1;j<=1;j++){
 let niche=grp(b,j*1.493,0,11.716)
 box(niche,marble,0,4.907,0,1.5,5,.53)
 arch(niche,0x857d7c,0,4.992,.29,1.189,3.937,.09)
 cyl(niche,stone,0,4.73,.41,.423,2.37,.237)
 orb(niche,trim,0,6.161,.441,.268,.326)
 cyl(niche,stone,.734,5,.48,.109,4.72,.109)}
 box(b,stone,0,7.513,11.921,4.878,.318,.83)
 }else{
 arch(b,0x332a29,0,4.774,11.675,3.434,7.554,.15)
 for(let j=-5;j<=5;j++)box(b,0x483734,j*.29,4.029,11.774,.248,5.154,.127)}
 for(let r of [6.72,7.26,7.94]){
 for(let j=0;j<7;j++)box(b,marble,(j-3)*.32,r,11.722,.052,.073,.127)}
 for(let k=0;k<11;k++){
 let a=grp(b,0,0,0,(k-5)*.069)
 cyl(a,stone,0,17.671,8.254,.064,.66,.064,6)}
 for(let v of [17.359,18.008])cyl(b,stone,0,v,0,8.43,.108,8.43,32)
}
batch(basilica);move(basilica,Math.PI-.298,[56,0,590],1.98)
function tower(x,z,h){
let [X,Z]=[x,z],root=part('Campanile '+x),a=grp(root,X,0,Z,.339),r=h*.067
box(a,0xb55e3b,0,h*.4,0,r*2,h*.8,r*2)
for(let s of [-1,1])for(let t of [-1,1])box(a,0xde9463,s*r*.94,h*.4,t*r*.94,.51,h*.79,.51)
for(let j=0;j<4;j++){
let f=grp(a,0,0,0,j*pi/2)
for(let i=-1;i<=1;i++){box(f,0x843d2b,i*r*.51,h*.398,r+.033,r*.213,h*.697,.07)
arch(f,iron,i*r*.591,h*.846,r+.063,r*.403,h*.094,.22)}
}
for(let k of [.767,.918,.987])box(a,stone,0,h*k,0,r*2.34,h*.026,r*2.34)
box(a,stone,0,h*.842,0,r*2,h*.129,r*2)
box(a,0xbb6d4c,0,h*.95,0,r*2,h*.061,r*2)
cyl(a,0x48867b,0,h*1.139,0,r*1.62,h*.299,0,4);orb(a,brass,0,h*1.308,0,.611,1.673)
batch(root)}
tower(394,218,75)
let san=part("San Marco"),SM=grp(san,0,0,0)
box(SM,0xe7c09d,0,7,0,43,14,19)
for(let i=-2;i<=2;i++){
let x=i*8.3
arch(SM,0x945a45,x,10,9.61,8,18,.41)
arch(SM,0x563b33,x,6.12,9.91,6.5,11,.36)
arch(SM,iron,x,5,10.17,3.6,9,.24)
for(let s of [-1,1])cyl(SM,stone,x+s*3.53,5.9,10.41,.362,11.8)
ring(SM,brass,x,14,10.11,3,.24)
for(let j=0;j<=12;j++){
let k=j*pi/12
box(SM,stone,x+cos(k)*3.278,7.73+sin(k)*3.278,10.363,.275,.772,.475).rotation.z=k}
for(let j of [-1,1])cyl(SM,marble,x+j*2.124,4.22,10.44,.153,7.6)
box(SM,marble,x,10.96,10.724,8.319,.478,2.03)
for(let j=-5;j<=5;j++)cyl(SM,trim,x+j*.742,11.763,11.49,.077,1.26,.077,6)
box(SM,stone,x,12.412,11.475,8.313,.208,.281)
orb(SM,brass,x,19.54,9.65,.438,1.17)}
for(let [x,z,r,h] of [[0,0,7.2,20],[-13,0,5.12,16],[13,0,5.12,16],[0,-11,4.5,15],[0,5,4.5,16]]){
let b=grp(SM,x,0,z);cyl(b,stone,0,h/2,0,r,h,r,16);dome(b,r,h)}
batch(san);move(san,-1.229,[454,0,165],1.492)
// Ponte di Rialto
let ponte=part('Ponte di Rialto'),p=grp(ponte,151,0,-228,-.661)
for(let i=-32;i<=32;i++){
 let x=i*.803,u=x/25.7,h=8.31-7.17*Math.abs(u)**1.41,y=6.63-9.7*u*u
 box(p,stone,x,h-.146,0,.814,.321,21.46)
 box(p,0xc4af98,x,(h+y)/2,0,.828,h-y,20.96)
 for(let s of [-1,1]){
 let a=grp(p,x,h,s*10.492)
 box(a,trim,0,.086,0,.832,.213,.477)
 for(let j=-1;j<=1;j++)cyl(a,stone,j*.243,.586,0,.074,.927,.051,6)
 box(a,stone,0,1.13,0,.829,.157,.43)
 box(p,0xeed9bd,x,y+.29,s*10.593,.813,.73,.256).rotation.z=-.029*x
 if(Math.abs(i)>4&&Math.abs(i)<30){
 box(p,stone,x,h+2.353,s*5.183,.836,4.816,4.665)
 box(p,roof,x,h+4.834,s*5.183,.851,.29,5.1)
 if(i%3!=0){
 box(p,0x544235,x,h+2.58,s*7.546,.816,2.737,.082)
 box(p,wood,x,h+2,s*2.851,.82,3.564,.18)}
 }}
}
for(let s of [-1,1]){
 let a=grp(p,0,8.3,s*5.22)
 for(let u of [-1,1]){
 box(a,stone,u*3.03,2.962,0,1.271,6.61,4.521)
 box(a,stone,u*1.782,6.242,0,4.023,.512,4.68).rotation.z=-u*.386
 box(a,roof,u*1.817,6.704,0,4.172,.211,4.98).rotation.z=-u*.386}
 for(let j=-9;j<=9;j++){
 let t=j*pi/18;box(a,trim,sin(t)*2.731,2.692+cos(t)*2.731,0,.5,1.104,4.613).rotation.z=-t}}
batch(ponte)
const piazza=part('Piazza San Marco · trachite')
let square=grp(piazza,334,.89,212,.414)
for(let v=-4;v<=4;v++){
 let x=v*15
 for(let s of [-1,1]){
 let z=s*14
 for(let t of [-1,1]){
 box(square,0xece5d4,x+6.494*t,.006,z,.39,.047,16.711)
 box(square,0xece5d4,x,.007,z+8.25*t,13.39,.048,.339)
 }
 box(square,0xe9e6d1,x,.003,z,6.84,.035,6.84).rotation.y=.785
 box(square,0x766d69,x,.017,z,6.216,.037,6.216).rotation.y=.785
 for(let dx of [-1,1])for(let dz of [-1,1])box(square,0xf1ead6,x+dx*4.81,.021,z+dz*5.83,1.975,.05,2.38)
 }}
for(let i=0;i<3;i++){
 let a=grp(piazza,386+6.4*i,0,168+13.3*i,-.4)
 box(a,stone,0,1.232,0,2.266,1.029,2.24)
 cyl(a,brass,0,2.884,0,.577,2.508,.336)
 cyl(a,0xad3824,0,13.541,0,.172,22.91,.067)
 orb(a,brass,0,25.146,0,.289)
 for(let j=0;j<15;j++)box(a,[0x297058,trim,0xc45044][Math.floor(j/5)],.422*j,22.778,.56*sin(j*.55),.52,3.98,.14).rotation.y=-.522*cos(j*.55)
}
for(let u of [-1,1]){
 let a=grp(piazza,433+u*12,0,298-u*4,.369)
 cyl(a,stone,0,1.39,0,2.17,1.278,1.74,8);cyl(a,0xcba78f,0,7.411,0,.856,11.21,.721,16)
 for(let h of [2.29,12.87,13.17])cyl(a,stone,0,h,0,1.244,.357)
 box(a,trim,0,13.64,0,2.51,.56,2.56)
 orb(a,0x507267,0,14.52,0,1.168,.69,.632)
 orb(a,0x49655e,.52,15.251,0,.442)}
batch(piazza)
function arcade(x,z,angle,l){
 let obj=part('Procuratie · '+x),a=grp(obj,x,0,z,angle)
 for(let j=0;j<l;j++){
 let b=grp(a,j*3.24,0,0)
 box(b,0xc3ab92,0,3.46,0,3.28,5.24,2.04)
 arch(b,0x392d2b,0,3.032,1.039,2.728,4.641,.12)
 cyl(b,stone,-1.615,3.051,1.279,.238,4.518,.194)
 for(let y of [1.169,3.993])box(b,trim,-1.617,y,1.243,.615,.38,.749)
 for(let k=0;k<=10;k++){let t=pi*k/10;box(b,stone,1.47*cos(t),4+1.47*sin(t),1.243,.241,.487,.441).rotation.z=t}
 box(b,stone,0,5.872,1.321,3.244,.447,.739)
 for(let k=0;k<8;k++)cyl(b,trim,(k-3.5)*.411,6.593,1.475,.076,1.16,.066,6)
 box(b,trim,0,7.113,1.554,3.244,.211,.251)
 }
 batch(obj)}
arcade(266,215,.55,43);arcade(388,232,-2.767,39)
function traffic(x,z,r,s=1){
 let group=part('Laguna · '+x),a=grp(group,x,0,z,r)
 a.scale.setScalar(s)
 for(let i=-9;i<=9;i++){
 let w=3.49-1.99*(i/9)**4
 box(a,0x293543,0,.297,i*.771,w,.893,.792)
 box(a,stone,0,.943,i*.771,w+.123,.452,.791)}
 box(a,0x325061,0,1.911,-.55,2.868,1.65,9.93)
 for(let i=-4;i<=4;i++)box(a,trim,0,1.952,i*1.012-.55,2.944,1.623,.144)
 box(a,trim,0,2.77,-.55,3.311,.268,10.265)
 for(let k of [-1,1])for(let j=-3;j<=3;j++)orb(a,iron,k*1.768,.844,j*1.624,.135,.29,.29)
 batch(group)}
for(let data of [[20,531,1.48,.86],[146,474,1.28],[-235,507,1.68],[486,437,1.98],[101,-170,.83,.64],[163,-284,-.158,.68],[345,427,1.87],[593,368,1.682],[604,344,1.68,.61],[-466,208,.14],[-729,-666,1.772]])traffic(...data)
for(let i=0;i<10;i++){
 const x=457+i*7,z=311-(i*2.6)
 let a=part('Molo · '+i)
 for(let k of [-2.12,2.12]){
 cyl(a,wood,x+k,1.21,z,.172,3.19)
 cyl(a,trim,x+k,2.59,z,.177,.19)}
 batch(a);boat(x,z+1.3,.37+(i%3)*.039)}

fabric(part)

populate({boat,part,put,grp,box,orb,cyl,rod,ring,batch,light,lamp,local,rioAngle,stats})
