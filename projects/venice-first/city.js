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
let pos=[],norm=[],colors=[],kind=[],v=new V(),nm=new T.Matrix3()
g.updateMatrixWorld();g.traverse(m=>{if(!m.geo)return
let {position:p,normal:n}=m.geo.attributes,col=m.c,k=col==bulb?3:col==lit?2:col==glass?1:0
nm.getNormalMatrix(m.matrixWorld)
let base=pos.length/3
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();norm.push(v.x,v.y,v.z);colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255);kind.push(k)}
let idx=m.geo.index?.array;for(let i=0;i<(idx?.length??p.count);i++)indices.push(base+(idx?idx[i]:i))
})
let geo=new T.BufferGeometry();for(let [key,data] of Object.entries({position:pos,normal:norm,tint:colors,kind}))geo.setAttribute(key,new T.Float32BufferAttribute(data,key=='kind'?1:3));geo.setIndex(indices);indices=[];g.clear();g.add(new T.Mesh(geo,mat))}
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
if(fancy){box(a,trim,0,h*.5+.166,.137,w+.36,.129,.36);for(let s of [-1,1])rod(a,stone,[0,h*.5+.538,.23],[s*(w*.5+.29),h*.5+.148,.23],.067)}
if(bal)balcony(a,0,-h/2-.117,.06,w+.62,fancy)
}}
const palette=[0xb74c39,0xda9574,0xd6a155,0xb66851,0xe5c4a6,0xca795e,0x9e3a2c,0xd68b77]
function house(name,x,z,yaw,w,levels,c,style=0,cafe=false){
let root=part(name),g=grp(root,x,0,z,yaw),height=levels*3.37+.86,depth=8,near=z>-29,sh=pick([0x174337,0x1f493c,0x562e29,0x233c37])
box(g,c,0,(height+.67)/2,-depth/2,w,height-.67,depth)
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
box(g,0x512821,0,2.44,.053,10.76,3.28,.14)
for(let i=-4;i<=4;i++){
let x=i*1.12
box(g,0xec9d50,x,2.39,.142,1.098,2.89,.082)
for(let j=0;j<4;j++){
let y=1.594+j*.479
box(g,wood,x,y,.32,1.12,.085,.379)
for(let k=-2;k<=2;k++){
let xx=x+.206*k,h=.192+rand()*.13
cyl(g,pick([wood,0x354634,0x71451d]),xx,y+h/2+.046,.365,.062,h,.062,6)
cyl(g,brass,xx,y+h+.075,.365,.028,.096,.029,6)
}}
box(g,brown,x+.556,2.451,.779,.072,3.21,.115)
}
for(let s of [-1,1]){
box(g,wood,3.07*s,1.344,.703,4.11,.917,.55)
box(g,brass,3.07*s,1.799,.703,4.16,.074,.62)
for(let j=0;j<4;j++)box(g,0x7b4128,s*(1.522+j),1.334,1,.887,.749,.067)
for(let k=0;k<13;k++){
let x=s*(1.89+k*.268)
box(g,k%2?0x8e112b:0xa7192d,x,3.96,1.206,.276,.084,2.49).rotation.x=.242
cyl(g,red,x,3.624,2.392,.143,.072,.167,10).rotation.x=pi/2}
box(g,red,s*3.495,3.657,2.382,3.49,.187,.11)
}
for(let x of [-5.16,-1.158,1.158,5.16]){
box(g,wood,x,2.52,1,.145,3.439,.183)
orb(g,bulb,x,3.233,1.44,.146,.172);light(g,x,3.23,1.46,1.25)
rod(g,brass,[x,3.508,1],[x,3.476,1.436])
}
box(g,0xeac59a,0,3.975,1.217,3.625,.667,.21)
for(let x of [-3.85,-1.528,1.528,3.85])table(g,x,2.211)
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
}
cyl(b,0xb95328,.066,1.013,-.284,.074,.24,.067)
for(let i=-1;i<=1;i++){rod(b,leaf,[.066,1.09,-.284],[i*.083,1.32,-.27],.011);orb(b,red,i*.083,1.327,-.27,.064)}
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
house('Rio '+s+' / '+i,s*(cafe?8.96:7.016+rand()*.57),end-w/2,-s*pi/2,w,[4,5,4,5,4,5,4,4][i],i==2?(s>0?0xb93c2e:0xd38c67):pick(palette),[2,1,0,2,3,1,0,3][i],cafe)
end-=w
}}
let bridge=part('Ponte'),bg=grp(bridge,0,0,-18)
let curve=x=>3.71-.053*x*x
for(let i=-21;i<=21;i++){
let x=i*.317,y=curve(x)
box(bg,0xb9a79a,x,y-.501,0,.34,.798,2.39).rotation.z=Math.atan(-.106*x)
box(bg,i%2?0xc6aca0:stone,x,y-.116,0,.327,.209,2.61)
for(let s of [-1,1]){
let a=grp(bg,x,y,s*1.19);box(a,iron,0,.475,0,.047,.957,.047)
for(let h of [.167,.819,.952])box(a,iron,0,h,0,.402,.051,.059).rotation.z=Math.atan(-.106*x)
}}
for(let s of [-1,1]){
box(bg,stone,s*5.597,.447,0,1.241,1.56,2.57)
box(bg,trim,0,3.225,1.24*s,.559,.913,.16)
orb(bg,stone,0,3.249,1.314*s,.191,.273,.078)
}
lamp(grp(bg,0,3.64,0),-1.032,2.494,1.156,true)
batch(bridge)
function boat(x,z,angle){
let root=part('Gondola '+z),b=grp(root,x,0,z,angle)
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
box(b,red,0,.654,i-.278,1.26,.633,.177)
for(let s of [-1,1]){ring(b,brass,s*.583,.552,i,.138,.028).rotation.y=pi/2;box(b,brass,s*.599,.671,i-.176,.029,.627,.053)}
for(let k=-3;k<=3;k++)orb(b,brass,k*.142,.823,i-.184,.021)}
rod(b,0xc6c3b8,[0,.682,4.207],[0,1.682,4.27],.066)
for(let j=0;j<6;j++)box(b,stone,0,.997+j*.082,4.308,.07,.047,.25)
orb(b,stone,0,1.663,4.2,.042,.213,.148)
rod(b,wood,[.6,.824,-2.11],[1.888,.043,-3.591],.032)
batch(root)}
boat(4.296,-3.71,-.057);boat(-4.66,-28.1,.035);boat(4.54,-47,.031);boat(-12,-82,1.5)
let bank=part('Canal Grande')
box(bank,stone,0,.206,-108,214,1.31,9)
for(let s of [-1,1]){
box(bank,stone,s*51,.212,-58,83,1.315,14)
for(let i=0;i<5;i++)house('Riva '+s+' / '+i,s*(21+i*15),-64,pi,15,3+i%3,pick(palette),i%3)}
batch(bank)
for(let i=-4;i<=5;i++){if(i==-1||i==-2||i==0)continue;house('Palazzo '+i,i*17+6,-107,0,17,i%2?4:3,pick(palette),2)}
house('Fondaco',-9.99,-106.9,0,11.23,2,0xd08b69,2)
house('Campanile',-12.584,-118,0,5,5,0xc09679,2)
let pal=part('Ca’ sul Canal Grande'),f=grp(pal,5,0,-106)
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
batch(pal)
let basilica=part('Santa Maria della Salute'),ch=grp(basilica,-27,0,-112,.27),marble=0xdecec0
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
cyl(b,stone,0,H+.868,0,r*.157,2.045,r*.157,12)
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
batch(basilica)
// A continuous embankment around the hand-modelled canal and a curved network of islands.
export const stats={islands:0,buildings:35,bridges:1}
const pi2=Math.PI/2
export function warp(x,z){
 const r=Math.min(1,Math.max(0,(Math.abs(x)-100)/180)),q=Math.max(0,Math.abs(z+84)-83)
 return [x+Math.sin((x+81)/118+z/165)*Math.min(53,q*.24),z+Math.sin(x/133+.31)*r*90+Math.min(23,q*.14)*sin(x/107+z/142)]
}
const xp=[-584,-494,-403,-313,-220,-109,0,109,218,317,413,500,587]
const bands=[[-428,-359],[-346,-272],[-261,-192],[-181,-104],[-64,19],[31,118],[131,204],[215,298]]
const grid=new Set()
for(let j=0;j<8;j++)for(let i=0;i<12;i++){
 let X=(i-5.6)/6,Z=(j-3.48)/4
 if(X*X+Z*Z<1.026+rand()*.19&&!(j==7&&i>6)&&!(i==0&&j==5))grid.add(i+'-'+j)}
const roofColors=[0x964126,0xb45732,0xb96b44,0xce6e43,0x993d27,0xb74927,0xc1633a]
const facades=[0xebbb89,0xda8c60,0xe9ceaa,0xb86550,0xdd997b,0xe6b25f,0xeddbbc,0xca7c54,0xf1c194,0xce6842]
let pos=[],normal=[],tint=[],inds=[],kinds=[]
function qface(c,p,q,r,s,k=0){
 let off=pos.length/3
 let ar=[p,q,r,s].map(([x,y,z])=>{let [X,Z]=warp(x,z);return new V(X,y,Z)})
 let norm=ar[1].clone().sub(ar[0]).cross(ar[2].clone().sub(ar[0])).normalize()
 for(let v of ar){pos.push(v.x,v.y,v.z);normal.push(norm.x,norm.y,norm.z);tint.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);kinds.push(k)}
 inds.push(off,off+1,off+2,off,off+2,off+3)
}
function flush(name){
let g=part(name),geo=new T.BufferGeometry()
for(let [key,data] of Object.entries({position:pos,normal,tint,kind:kinds}))geo.setAttribute(key,new T.Float32BufferAttribute(data,key=='kind'?1:3))
geo.setIndex(inds);g.add(new T.Mesh(geo,mat));pos=[];normal=[];tint=[];inds=[];kinds=[]}
function slab(x,z,w,d,y,h,c){
let a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,Y=y+h
qface(c,[a,Y,r],[b,Y,r],[b,Y,l],[a,Y,l])
qface(c,[a,y,r],[b,y,r],[b,Y,r],[a,Y,r])
qface(c,[b,y,l],[a,y,l],[a,Y,l],[b,Y,l])
qface(c,[b,y,r],[b,y,l],[b,Y,l],[b,Y,r])
qface(c,[a,y,l],[a,y,r],[a,Y,r],[a,Y,l])}
function building(x,z,w,d,floors=2+Math.floor(rand()*4)){
 stats.buildings++
 let h=floors*3.18+.93,c=pick(facades),rc=pick(roofColors),sh=pick([0x284333,0x4d322b,0x364448,0x244b49])
 slab(x,z,w,d,.64,h-.64,c)
 slab(x,z,w+.51,d+.51,h-.2,.37,stone)
 let X=w/2+.39,Z=d/2+.39,H=h+2.1+rand()*1.5
 for(let s of [-1,1]){
 let a=[x-X*s,h+.17,z+Z*s],b=[x+X*s,h+.17,z+Z*s],m=[x+X*s*.67,H,z],n=[x-X*s*.67,H,z]
 qface(rc,a,b,m,n,4)
 qface(rc,b,[x+X*s,h+.17,z-Z*s],m,m,4)
 }
 if(rand()<.69){let xx=x+w*(rand()-.5)*.69,zz=z+d*.227
 slab(xx,zz,.865,1.1,h,3.92,0xb37053);slab(xx,zz,1.22,1.31,h+3.84,.27,stone)}
 for(let j=0;j<4;j++){
 let l=j%2?d:w,t=j%2?w:d,dx=Math.round(cos(j*pi2)),dz=Math.round(sin(j*pi2)),num=Math.max(2,Math.floor(l/3.12))
 function point(u,Y,v=.09){return [x+dx*u+dz*(t/2+v),Y,z-dz*u+dx*(t/2+v)]}
 function panel(C,u,Y,W,D,v,k=0){qface(C,point(u-W,Y,v),point(u+W,Y,v),point(u+W,Y+D,v),point(u-W,Y+D,v),k)}
 for(let row=0;row<floors;row++){
 let base=1.48+3.18*row
 for(let i=0;i<num;i++){
 let u=l*((i+.5)/num-.5),door=row==0&&i==Math.floor(num/2)
 if(door){panel(brown,u,.89,.897,2.49,.121);continue}
 panel(sh,u,base,.843,1.94,.087)
 if(rand()<.18)panel(lit,u,base+.03,.462,1.865,.132,2)
 else panel(0x313339,u,base+.03,.462,1.865,.132)
 panel(trim,u,base-.09,.827,.173,.178)
 }
 }
 }}
function crossing(x,z,length,overX,major=false){
stats.bridges++
let n=major?30:12,width=major?9.4:3.38
for(let i=0;i<n;i++){
 let u=(i+.5)/n*2-1,Y=1.04+(1-u*u)*(major?5.84:2.28),t=length/n,offset=u*length/2
 let X=x+(overX?offset:0),Z=z+(overX?0:offset)
 slab(X,Z,overX?t+.04:width,overX?width:t+.04,Y-1.21,1.21,stone)
 for(let s of [-1,1]){
 let a=X+(overX?0:s*(width/2-.14)),b=Z+(overX?s*(width/2-.14):0)
 slab(a,b,overX?t:.267,overX?.267:t,Y,.826,major?trim:0xb97b62)
 if(major&&i%2==0){
 slab(a,b,.58,.49,Y,3.44,trim)
 slab(a,b,1.99,t*2.16,Y+3.26,.41,roof)
for(let k of [-1,1])slab(a,b+k*.842,.57,.993,Y+2.763,.533,stone)
if(i==14){slab(a,b,2.1,5.38,Y+3.62,.93,stone);slab(a,b,2.36,5.786,Y+4.47,.33,roof)}}
 }}
}
function treeLow(x,z){
slab(x,z,.51,.51,.72,2.11,wood)
let Y=3.82+rand()*3.11,R=1.1+rand()*1.6,c=pick([0x4a7044,0x718545,0x466040,0x3a6754])
for(let i=0;i<6;i++){
 let a=i*pi/3,b=a+pi/3,P=(a,h,r)=>[x+r*cos(a),h,z+r*sin(a)]
 qface(c,P(b,1.79,R*.52),P(a,1.79,R*.52),P(a,Y*.818,R),P(b,Y*.818,R))
 qface(c,P(b,Y*.818,R),P(a,Y*.818,R),P(a,Y+1,R*.21),P(b,Y+1,R*.21))}}
function tower(x,z,h){
let [X,Z]=warp(x,z),root=part('Campanile '+x),a=grp(root,X,0,Z),r=h*.067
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
for(let j=0;j<8;j++)for(let i=0;i<12;i++){
if(!grid.has(i+'-'+j))continue
stats.islands++
let central=j==4&&(i==5||i==6),left=xp[i]+(central&&i==6?5.84:6.5),right=xp[i+1]-(central&&i==5?5.84:6.5),[top,bottom]=bands[j]
let X=(left+right)/2,Z=(top+bottom)/2,w=right-left,d=bottom-top,plaza=i==7&&j==4
for(let a=0;a<5;a++)for(let b=0;b<4;b++){
let x=left+w*(a+.5)/5,z=top+d*(b+.5)/4
slab(x,z,w/5+.01,d/4+.01,-1.12,1.838,0xb6a38a)
slab(x,z,w/5+.044,d/4+.044,.704,.127,plaza?0xe5d5bd:0xd8c0a4)}
let x0=left+4,x1=right-4,z0=top+4,z1=bottom-4
if(central){if(i==5)x1=-17;else x0=17;z0=-49}
if((i==5||i==6)&&j==3)z1=-132
if(plaza){
 tower(139,-35,57)
 for(let k=0;k<5;k++){building(126,-11+k*6,11,5.97,3);building(204,-49+13*k,10,12.9,3)}
 for(let k=0;k<8;k++)building(137+k*8.15,11,8.12,10,3)
 for(let k=0;k<6;k++){slab(158+k*4,-33,2.81,2.81,.833,.062,0x998371)}
}else{
let park=rand()<.086&&!central,cols=Math.floor((x1-x0)/16),rows=Math.floor((z1-z0)/15)
let cw=(x1-x0)/cols,rh=(z1-z0)/rows
for(let u=0;u<cols;u++)for(let v=0;v<rows;v++){
let x=x0+cw*(u+.5),z=z0+rh*(v+.5)
if(park&&u>0&&u<cols-1||rand()<.118){
for(let a=0;a<6;a++)treeLow(x+(rand()-.5)*cw*.81,z+(rand()-.5)*rh*.83)
}else building(x,z,cw-(u%2?1.45:3.22)-rand(),rh-(v%2?2.7:1.63)-rand())}
if((i*3+j*5)%13==4)tower(left+2.63,Z,31+rand()*12)
}
if(j==3||j==4){
 let s=j==3?1:-1
 for(let k=0;k<3;k++){
 let xx=left+w*(k+.5)/3,zz=(s==1?bottom:top)+3.2*s
 if(Math.abs(xx)<93||((i==3||i==8)&&k==1)||plaza)continue
 slab(xx,zz,2.22,7,.173,.583,wood)
 for(let dx of [-1.22,1.22])for(let dz of [-2.7,2.7])slab(xx+dx,zz+dz,.23,.23,-.38,2.16,brown)
 if(k%2){slab(xx+3,zz,1.99,6.89,-.23,.96,0x284558);slab(xx+3,zz,1.71,4.27,.73,.62,trim)}
 }}
if(grid.has((i+1)+'-'+j)&&!central&&rand()<.85)crossing(xp[i+1],Z+(rand()-.5)*d*.58,18.3,true)
if(grid.has(i+'-'+(j+1))&&j!=3&&rand()<.84)crossing(X+(rand()-.5)*w*.55,(bottom+bands[j+1][0])/2,bands[j+1][0]-bottom+6,false)
if(j==3&&(i==3||i==8))crossing(X,-84,47,false,true)
flush('Isola '+i+' · '+j)}
// Mooring piers and porticoes on the water side of the piazza
for(let x of [127,146,185,201]){
 slab(x,-69,3.2,11,.27,.6,wood)
 for(let dx of [-1.97,1.97])for(let z of [-65,-70,-74])slab(x+dx,z,.36,.36,-.42,2.5,brown)
}
for(let j=0;j<2;j++){
 let x=141+j*48
 for(let z=-51;z<-15;z+=6){
 slab(x,z,4.8,4.8,.822,.052,stone)
 slab(x,z,3.65,3.65,.859,.033,0xa29284)}
}
for(let i=0;i<16;i++){
 let x=129+i*4.72
 slab(x,4.79,.65,.65,.782,4.51,stone)
 slab(x,4.79,.92,.92,4.67,.673,trim)
 slab(x,4.79,4.73,3.21,5.29,.72,stone)}
for(let x of [121,199])for(let i=0;i<6;i++){
 let z=-52+i*8
 slab(x,z,.33,.33,.74,3.33,wood)
 slab(x,z,3.82,4.37,3.69,.43,i%2?red:trim)}
flush('Piazzetta')
let colonnade=part('Colonne di San Marco')
for(let x of [152,177]){
let [X,Z]=warp(x,-55),a=grp(colonnade,X,0,Z)
for(let i=0;i<3;i++)box(a,stone,0,1.01+i*.322,0,4.26-i*.72,.36,4.26-i*.72)
cyl(a,marble,0,7.5,0,.817,11.72,.642,18)
box(a,trim,0,13.44,0,2.33,.86,2.33)
orb(a,0x498077,0,14.51,0,1.367,.77,.6)
orb(a,0x376656,.866,15.38,0,.556)
}
batch(colonnade)
let san=part('San Marco'),SM=grp(san,...[...warp(172,-14)].flatMap((n,i)=>i?[0,n]:[n]),pi)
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
batch(san)
for(let i=0;i<32;i++){
let x=-535+rand()*1050,z=-98+rand()*27
if(Math.abs(x)<58)continue
let [X,Z]=warp(x,z),a=part('Vaporetto '+i),b=grp(a,X,0,Z,-Math.atan2(warp(x+1,z)[1]-Z,1))
box(b,0x253643,0,.226,0,9,1.164,2.89);box(b,stone,0,.933,0,9.2,.27,3)
box(b,0x3c5764,0,1.669,0,6.24,1.34,2.35);box(b,0xfff1d5,0,2.36,0,6.62,.224,2.65)
for(let j=-3;j<=3;j++)box(b,stone,j,1.718,0,.13,1.249,2.489)
batch(a)}

