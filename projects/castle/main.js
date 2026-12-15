import * as T from 'three'
const $=s=>document.querySelector(s),world=$('#world'),renderer=new T.WebGLRenderer({canvas:world,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,10,-10,.1,150),V=T.Vector3,pi=Math.PI,tau=pi*2,{sin,cos}=Math
let seed=155,rand=()=> (seed=seed*16807%2147483647)/2147483647,pick=a=>a[Math.floor(rand()*a.length)]
const cream=0xffebc8,ivory=0xfff4da,pink=0xe18e80,rose=0xf4b3a0,blue=0x405881,slate=0x30456c,jade=0x419889,gold=0xe3a63d,glass=0x304758,wood=0x804939,brown=0x523532,water=0x80cec5
const night={value:0},mat=new T.ShaderMaterial({uniforms:{night},vertexShader:`
attribute vec3 tint;attribute float kind; varying vec3 c,p,n;varying float k;
void main(){c=tint;p=position;n=normal;k=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
fragmentShader:`varying vec3 c,p,n;varying float k;uniform float night;
float hash(vec2 a){vec3 b=fract(a.xyx*.1031);b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
float noise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
vec2 uv=vec2(p.x+p.z*.834,p.y+p.z*.33-p.x*.12);
float grain=hash(gl_FragCoord.xy)-.5;
float w=noise(uv*7.)*.13+noise(uv*24.)*.09+noise(uv*2.)*.11+grain*.065-.165;
float lit=dot(n,normalize(vec3(-.48,.8,.48)));
vec3 col=c*(.89+.16*lit)+w;
if(floor(k+.5)==1.||floor(k+.5)==2.){
vec2 st=vec2((p.x+p.z)*3.8,p.y*(floor(k+.5)==1.?8.:10.))+w*.08;
st.x+=mod(floor(st.y),2.)*.5;
col+=(hash(floor(st))-.5)*.055;
col+=smoothstep(.92,1.,fract(st.y))*.105+smoothstep(.96,1.,fract(st.x))*.07;}
if(floor(k+.5)==4.)col+=(noise(vec2(p.x*4.,p.z*18.))-.5)*.17;
col=mix(col,vec3(.98,.91,.79),.07);
vec3 dark=col*vec3(.46,.44,.76)+vec3(.02,.04,.14);
if(floor(k+.5)==3.)dark=vec3(1.,.82,.41)+w;
if(floor(k+.5)==5.)dark=vec3(1.,.76,.32);
gl_FragColor=vec4(mix(col,dark,night),1.);}`})
const parts=[],cube=new T.BoxGeometry(),ballGeo=new T.IcosahedronGeometry(1,0),cache={}
function part(name,delta=[0,0,0],type=''){
let g=new T.Group();g.name=name;g.delta=new V(...delta);g.typeName=type;parts.push(g);scene.add(g);return g}
function grp(parent,x=0,y=0,z=0,a=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=a;return g}
function put(g,geo,c,x,y,z,w,h,d){let m=new T.Object3D();m.geo=geo;m.c=c;m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
function box(g,c,x,y,z,w,h,d){return put(g,cube,c,x,y,z,w,h,d)}
function orb(g,c,x,y,z,r,h=r,d=r){return put(g,ballGeo,c,x,y,z,r,h,d)}
function cyl(g,c,x,y,z,r,h,t=r,s=16){let ratio=+(t/r).toFixed(4),key=s+'_'+ratio;return put(g,cache[key]??=new T.CylinderGeometry(ratio,1,1,s,1,false,pi/s),c,x,y,z,r,h,r)}
function rod(g,c,a,b,r=.02){let v=new V(...b).sub(new V(...a)),m=cyl(g,c,...a,r,v.length(),r,6);m.position.addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return m}
function ring(g,c,x,y,z,r,t=.018){return put(g,new T.TorusGeometry(r,t,5,32),c,x,y,z,1,1,1)}
function batch(g){
let pos=[],norm=[],colors=[],kind=[],v=new V(),nm=new T.Matrix3()
g.updateMatrixWorld();g.traverse(m=>{if(!m.geo)return
let {position:p,normal:n}=m.geo.attributes,col=m.c,k=col==glass?3:col==water?4:col==gold?5:[pink,rose,cream].includes(col)?1:[blue,slate,jade].includes(col)?2:0
nm.getNormalMatrix(m.matrixWorld)
let base=pos.length/3
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();norm.push(v.x,v.y,v.z);colors.push((col>>16)/255,((col>>8)&255)/255,(col&255)/255);kind.push(k)}
let idx=m.geo.index?.array;for(let i=0;i<(idx?.length??p.count);i++)indices.push(base+(idx?idx[i]:i))
})
let geo=new T.BufferGeometry();for(let [key,data] of Object.entries({position:pos,normal:norm,tint:colors,kind}))geo.setAttribute(key,new T.Float32BufferAttribute(data,key=='kind'?1:3));geo.setIndex(indices);indices=[];g.clear();g.add(new T.Mesh(geo,mat))}
let indices=[]
function arch(g,c,x,y,z,w,h,d=.04){
box(g,c,x,y-w/4,z,w,h-w/2,d)
cyl(g,c,x,y+h/2-w/2,z+.002,w/2,d,w/2,24).rotation.x=pi/2}
function win(g,x,y,z,w,h,c=glass){
arch(g,cream,x,y,z,w+.105,h+.12);arch(g,c,x,y,z+.026,w,h)
box(g,ivory,x,y-h/2,z+.04,w+.15,.06,.1)
if(w>.3){box(g,cream,x,y,z+.06,.021,h,.02);box(g,cream,x,y+h/2-w/2,z+.06,w,.023,.02);box(g,cream,x,y-.06,z+.06,w,.018,.02);box(g,ivory,x,y+h/2,z+.055,.08,.14,.08)}}
function rail(g,x,y,z,w){box(g,cream,x,y+.2,z,w,.05,.065);for(let i=0;i<=Math.ceil(w*8);i++)box(g,ivory,x-w/2+w*i/Math.ceil(w*8),y+.09,z,.04,.21,.04)}
function floor(g,x,y,z,w,d,h,count,c){
let b=grp(g,x,y,z);box(b,c,0,h/2,0,w,h,d)
for(let j=0;j<4;j++){
let l=j%2?d:w,a=grp(b,0,0,0,j*pi/2),f=grp(a,0,0,(j%2?w:d)/2),num=j%2?Math.round(d/.85):count
for(let i=0;i<num;i++)win(f,(i+.5-num/2)*l/num,h*.49,0,Math.min(.51,l/num*.58),h*.69)
for(let s of [-1,1]){box(f,cream,s*(l/2-.06),h/2,.02,.13,h,.09);for(let yy of [.14,h-.14])box(f,ivory,s*(l/2-.06),yy,.03,.19,.13,.15)}
rail(f,0,h,.065,l)}
for(let [yy,t] of [[0,.11],[h-.08,.06],[h,.1]])box(b,cream,0,yy,0,w+t,t,d+t)}
function pin(g,x,y,z,h=.35){cyl(g,gold,x,y+h*.5,z,.027,h,.004,6);orb(g,gold,x,y+.1,z,.065,.097)}
function hip(g,x,y,z,w,d,h,num=2){
let b=grp(g,x,y,z);cyl(b,blue,0,h/2,0,Math.SQRT1_2,h,.32,4).scale.z*=d
b.children[0].scale.x*=w
box(b,slate,0,0,0,w,.08,d);box(b,cream,0,h,0,w*.47,.06,d*.47)
for(let j=0;j<4;j++){
let l=j%2?d:w,a=grp(b,0,0,0,j*pi/2),dep=j%2?w:d
rail(a,0,h,dep*.22,l*.46);pin(a,l*.22,h,dep*.22)
for(let i=0;i<num;i++){let f=grp(a,(i+.5-num/2)*l/num*.81,.01,dep*.46)
box(f,rose,0,.16,-.12,.32,.32,.24);win(f,0,.165,0,.196,.257)
for(let s of [-1,1]){rod(f,ivory,[0,.48,.065],[s*.24,.27,.065],.042);box(f,slate,s*.105,.37,-.09,.34,.058,.35).rotation.z=-s*.73}pin(f,0,.44,0,.17)}}}
function spire(g,y,r,h,c=blue){
for(let i=0;i<4;i++){let f=i/4,R=q=>r*(1-q)**1.4;cyl(g,c,0,y+h*(f+.125),0,R(f),h/4,R(f+.25),20);cyl(g,i?0xc6ab78:slate,0,y+h*f,0,R(f)+.012,.024)}
pin(g,0,y+h-.08,0,.41)}
function drum(g,y,r,h,c,num=10,windows=true){
cyl(g,c,0,y+h/2,0,r,h,r,num)
for(let yy of [y,y+h]){cyl(g,cream,0,yy,0,r+.035,.075,r+.035,num);cyl(g,0xba845f,0,yy-.043,0,r+.04,.02,r+.04,num)}
for(let i=0;i<num;i++){let a=grp(g,0,0,0,i*tau/num),z=r*cos(pi/num)
if(windows)win(a,0,y+h*.49,z,Math.min(r*.33,h*.34),h*.7)
if(h>.85)box(a,cream,r*sin(pi/num),y+h*.5,z,.055,h,.065)}}
function dome(g,y,r){cyl(g,gold,0,y,0,r+.025,.05);for(let i=0;i<5;i++){let R=j=>r*Math.sqrt(1-(j/5)**2);cyl(g,jade,0,y+(i+.5)*r/5,0,R(i),r/5,R(i+1))}}
let gate=part('拱门与双塔',[0,1,2],'front'),clock=part('钟楼',[0,2.4,2],'front'),hall=part('大殿',[0,1,0],'front'),upper=part('露台',[0,3.5,0],'front')
for(let s of [-1,1]){
let wing=part(s>0?'东翼':'西翼',[s*2,1,0]),roof=part(s>0?'东翼穹楼':'法式斜顶',[s*2,2.7,0])
let x=s*2.35
floor(wing,x,0,0,1.64,3.65,1.67,2,0xf1c6a3);floor(wing,x,1.67,0,1.64,3.65,1.53,2,pink)
hip(roof,x,3.23,0,1.86,3.86,.9)
for(let z of [-1.6,1.55]){let b=grp(roof,x+s*.69,3.23,z);cyl(b,rose,0,.26,0,.105,.52);spire(b,.52,.15,.38)}
if(s<0){hip(roof,x,3.88,-.15,1.73,2.17,1.39,1)
let b=grp(part('铜绿穹顶',[-2.7,5.2,0]),x,-.1,-.31)
drum(b,5.35,.392,.94,pink,8);drum(b,6.29,.392,1.41,pink,8);drum(b,7.7,.435,.55,rose,10);dome(b,8.25,.45);drum(b,8.68,.27,.53,cream,8);dome(b,9.21,.29);pin(b,0,9.49,0,.85)
for(let i=0;i<12;i++)box(b,gold,.025+i*.042,10.12+.035*sin(i*.54),0,.047,.21-.013*Math.max(0,i-6),.024)}
else{let b=grp(roof,x,0,.05);drum(b,4.07,.614,.81,pink);drum(b,4.88,.634,.5,rose);dome(b,5.38,.68);drum(b,6.02,.265,.36,rose,8);dome(b,6.38,.26);pin(b,0,6.64,0)}
let rear=grp(wing,s*3.03,0,-1.54);drum(rear,0,.45,1.1,pink,10,false);drum(rear,1.1,.46,1,pink);drum(rear,2.1,.485,.44,rose);spire(rear,2.54,.54,1.33)
let b=grp(gate,s*1.17,0,2.35);drum(b,0,.526,.91,pink,12,false);drum(b,.91,.54,.72,pink);drum(b,1.63,.555,.46,rose);spire(b,2.09,.61,1.35)
}
box(gate,pink,0,.83,2.13,2.32,1.66,.83)
arch(gate,cream,0,.77,2.565,1.46,1.65);arch(gate,wood,0,.713,2.59,1.18,1.47)
for(let i=-5;i<=5;i++)box(gate,brown,i*.104,.6,2.62,.012,1.18,.018)
for(let i=-6;i<=6;i++){let a=i*pi/12;box(gate,i%2?ivory:0xd5ad8a,.674*sin(a),.85+.674*cos(a),2.635,.16,.15,.11).rotation.z=-a}
rail(gate,0,1.67,2.54,2);orb(gate,gold,0,1.71,2.68,.135,.19,.06)
floor(clock,0,1.73,1.912,2.21,.86,1.48,3,rose);hip(clock,0,3.21,1.91,2.38,1.14,.97,1)
box(clock,pink,0,2.86,2.41,.99,1.39,.2);win(clock,0,2.86,2.525,.79,1.16)
for(let s of [-1,1]){rod(clock,cream,[s*.64,3.28,2.53],[0,4.03,2.53],.072);box(clock,ivory,s*.48,2.87,2.54,.085,1.16,.095)}
cyl(clock,ivory,0,3.694,2.628,.315,.124,.315,32).rotation.x=pi/2;ring(clock,gold,0,3.694,2.7,.325,.048)
for(let i=0;i<12;i++)box(clock,brown,sin(i*pi/6)*.248,3.694+cos(i*pi/6)*.248,2.696,.017,.061,.017).rotation.z=-i*pi/6
for(let x of [-.133,.174])rod(clock,brown,[0,3.694,2.709],[x,3.82,2.709],.019)
floor(hall,0,0,-.39,3.12,3.8,1.68,4,pink);floor(hall,0,1.68,-.39,3.12,3.8,1.66,4,rose)
floor(upper,0,3.34,-.37,3.1,2.95,1.62,5,rose);hip(upper,-.44,4.96,.35,1.92,1.55,.99,1)
for(let s of [-1,1]){let b=grp(upper,s*1.42,4.97,-s*1.31);drum(b,0,.23,.42,rose,7);spire(b,.42,.27,.72,s>0?jade:blue)}
let mid=grp(part('星塔',[0,5,0]),-.46,0,-.32)
drum(mid,5.72,.512,1.02,pink);drum(mid,6.74,.58,.36,cream,12,false);spire(mid,7.1,.665,2.09);orb(mid,gold,0,9.48,0,.108)
let main=grp(part('八角主塔',[1.16,5,0]),1.03,0,-.59)
drum(main,4.99,.59,.92,pink,8,false);drum(main,5.91,.55,.82,rose,8,false);drum(main,6.73,.46,1.42,cream,8,false)
for(let i=0;i<8;i++){let f=grp(main,0,0,0,i*pi/4);win(f,0,7.44,.426,.19,1.08,0xd59679);box(f,cream,.202,6.29,.50,.074,.78,.085);rail(f,0,8.21,.56,.48)}
drum(main,8.18,.59,.24,cream,12,false);drum(main,8.42,.505,.43,rose,10);dome(main,8.85,.54);drum(main,9.32,.267,.46,cream,8);spire(main,9.78,.28,.94,jade)
let flower=grp(part('金牡丹',[1.16,5.65,0]),1.03,10.84,-.59)
for(let i=0;i<10;i++){let f=grp(flower,0,0,0,i*tau/10);orb(f,gold,.1,0,0,.109,.135,.065).rotation.z=-.72;if(i%3==0){rod(f,gold,[0,0,0],[.46,-.42,0],.009);orb(f,gold,.46,-.42,0,.048,.092)}}
const base=part('花岗石桥')
box(base,water,0,-.57,0,12,.32,12)
cyl(base,0xc79c79,0,-.265,0,5.51,.45,5.44,72);cyl(base,0xb4c478,0,-.066,0,5.44,.14,5.4,72)
box(base,0xdcb28a,0,-.198,4.31,1.54,.421,3.38)
for(let i=0;i<25;i++)box(base,pick([cream,0xeccca2,0xe2bd94]),0,.023,2.7+i*.135,1.5,.044,.131)
for(let s of [-1,1]){
for(let i=0;i<24;i++)box(base,wood,s*.71,.16,2.81+i*.134,.022,.27,.023)
box(base,wood,s*.71,.296,4.38,.04,.038,3.2)
for(let i=0;i<4;i++){let x=s*.73,z=2.89+i*.97;cyl(base,brown,x,.287,z,.053,.54,.023,7);cyl(base,gold,x,.602,z,.057,.14,.077,6);cyl(base,brown,x,.717,z,.11,.103,0,6)}
}
function tree(x,z,size,blossom){
let b=grp(base,x,0,z);b.scale.setScalar(size);cyl(b,wood,0,.41,0,.088,.82,.043,7)
for(let j=0;j<6;j++){let a=j*2.4,r=rand()*.34,h=.78+rand()*.45
rod(b,wood,[0,.29,0],[r*sin(a),h,r*cos(a)],.042)
for(let i=0;i<13;i++){let t=rand()*.33;orb(b,pick(blossom?[0xe88d9b,0xffd5c9,0xc85d71,0xffb5bd,0xffedd8]:[0x799b64,0xa5b965,0x658956,0xbed07b]),r*sin(a)+t*(rand()-.5),h+t*rand(),r*cos(a)+t*(rand()-.5),blossom?.063+rand()*.082:.164+rand()*.1)}}}
for(let i=0;i<28;i++){let a=(i+.5)*tau/28;if(Math.abs(sin(a))<.28)continue
let x=4.72*sin(a),z=4.72*cos(a)
if(i%3==0)orb(base,0x618e5b,x,.425,z,.168,.59,.168)
else tree(x,z,.64+rand()*.52,i%3==1)}
for(let i=0;i<850;i++){let a=rand()*tau,r=5.41+rand()*.32,x=r*sin(a),z=r*cos(a);if(Math.abs(x)<.84&&z>0)continue
orb(base,pick([0xcdad92,0xb99984,0xe2cab1,0xa79483]),x,-.377+rand()*.106,z,.055+rand()*.131,.08+rand()*.142,.14)
r=4.05+rand()*1.23;x=r*sin(a);z=r*cos(a);if(Math.abs(x)<.92)continue
orb(base,pick([0x8aab60,0xa0b461,0xc7cf7c,0x769859]),x,.044,z,.164,.135,.153)
orb(base,pick([0xf57769,0xffce85,ivory,0xe65463]),x,.164,z,.046)}
for(let i=0;i<9;i++){let x=rand()-.5,z=3+rand()*2.72;cyl(base,pick([jade,pink,blue,wood]),x,.146,z,.061,.18,.042,6);orb(base,0xeab995,x,.268,z,.055);orb(base,brown,x,.3,z,.06,.04);for(let s of [-1,1])box(base,brown,x+s*.023,.077,z,.026,.083,.03)}
let boat=grp(base,2.34,-.401,5.47,.36);orb(boat,wood,0,0,0,.564,.145,.217);orb(boat,brown,0,.055,0,.486,.095,.174);for(let x of [-.22,0,.22])box(boat,0xc78e5e,x,.134,0,.065,.03,.297)
let inside=part('内部',[],'inside')
inside.delta.set(0,0,0)
for(let [y,c] of [[0,water],[1,cream],[2.94,wood],[4.55,wood],[5.72,slate]])box(inside,c,0,y,-.1,3.18,.102,3.84)
for(let [y,h,c] of [[.5,1,slate],[2,2,pink],[3.78,1.56,0x7a3543],[5.14,1.12,0x203559]]){
box(inside,c,0,y,-1.88,3.15,h,.12)
for(let s of [-1,1]){box(inside,c,s*1.5,y,-.13,.09,h,3.54);cyl(inside,cream,s*1.444,y,1.67,.067,h);cyl(inside,gold,s*1.444,y+h/2-.075,1.67,.093,.065)}
}
for(let i=0;i<10;i++)for(let j=0;j<12;j++)box(inside,(i+j)%2?ivory:0x425d71,(i-4.5)*.3,1.06,(j-5.5)*.3,.3,.018,.3)
for(let x of [-.94,0,.94]){
win(inside,x,1.98,-1.794,.76,1.65,0x7cc5cd)
for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)box(inside,pick([0xe79582,0xeed377,0x4e9eaa,0xa9e3db]),x+i*.212,1.95+j*.248,-1.704,.15,.15,.02).rotation.z=.785}
for(let i=0;i<19;i++){let a=i*.157,x=-.443-.879*sin(a),z=1.55*cos(a),y=1.14+i*.099
let step=grp(inside,x,y,z,-a)
box(step,cream,0,0,0,.45,.109,.282);box(step,0x8f3151,0,.05,0,.365,.023,.287);cyl(step,gold,.213,.19,0,.013,.32);rod(step,gold,[.213,.31,.132],[.213,.422,-.14],.023)}
cyl(inside,gold,.216,2.58,.56,.022,.68);ring(inside,gold,.216,2.35,.56,.32,.026).rotation.x=pi/2
for(let i=0;i<8;i++){let f=grp(inside,.216,2.34,.56,i*pi/4);rod(f,gold,[0,.32,0],[.322,0,0]);orb(f,gold,.32,.06,0,.042,.087)}
for(let s of [-1,1]){
for(let j=0;j<5;j++){box(inside,wood,s*.998,3.03+j*.28,-1.45,.942,.048,.35)
for(let i=0;i<10;i++)box(inside,pick([jade,blue,0x9c4343,gold,cream]),s*.998+(i-4.5)*.082,3.15+j*.28,-1.395,.075,.142+rand()*.118,.22)}
}
win(inside,0,3.776,-1.805,.837,1.32,0x85c8b7)
box(inside,0x973953,0,3.01,.51,2.26,.024,1.88)
box(inside,wood,0,3.466,.166,1.36,.106,.654)
for(let x of [-.594,.594])for(let z of [-.07,.392])box(inside,wood,x,3.239,z,.084,.48,.083)
box(inside,ivory,0,3.549,.254,.396,.048,.266);orb(inside,blue,1,3.554,.886,.293);cyl(inside,gold,1,3.194,.886,.069,.33);ring(inside,gold,1,3.554,.886,.32)
for(let i=0;i<54;i++)orb(inside,ivory,rand()*2.84-1.42,4.66+rand()*.961,-1.79,.016)
for(let i=0;i<4;i++)ring(inside,gold,-.613,5.115,.256,.395,.014).rotation.y=i*.72
orb(inside,gold,-.613,5.115,.256,.122);cyl(inside,gold,-.613,4.856,.256,.038,.49)
for(let i=0;i<3;i++)rod(inside,wood,[.561+.34*cos(i*2.1),4.58,.54+.34*sin(i*2.1)],[.561,5.09,.54],.026)
rod(inside,gold,[.158,4.87,.54],[.988,5.366,.54],.097);rod(inside,blue,[.86,5.29,.54],[1.02,5.39,.54],.132)
for(let s of [-1,1])for(let i=0;i<9;i++)cyl(inside,pick([0x8edbcc,0x94a1de,0xc590d8]),s*(.89+rand()*.48),.32,rand()*3-1.45,.145,.48+rand()*.46,0,5).rotation.z=rand()-.5
orb(inside,wood,0,.137,.895,.636,.143,.257);orb(inside,cream,0,.199,.895,.569,.096,.232);orb(inside,jade,0,.475,.895,.491,.135,.249)
for(let x of [-.364,.364])cyl(inside,wood,x,.344,1,.019,.32)
parts.forEach(batch)
let mode=0,rot=-.49,tilt=.32,zoom=1,spin=false,open=0,cut=0,targetRot=rot,targetTilt=tilt,targetZoom=1,panX=0,panY=0,span=15,small=false,W,H
const fx=$('#fx'),ctx=fx.getContext('2d'),hdr=$('header')
function resize(){
W=innerWidth;H=innerHeight;small=W<=760||W<=H;let d=Math.min(2,devicePixelRatio)
renderer.setPixelRatio(d);renderer.setSize(W,H);fx.width=W*d;fx.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
resize();onresize=resize
const icons=[
'M3 21V9L6 3L9 9V12H15V9L18 3L21 9V21ZM3 9H9M15 9H21M10 21V17Q12 14 14 17V21M12 12V3L16 5L12 7',
'M3 21V8L12 2L21 8V21ZM3 14H21M12 14V21M8 14V10Q8 6 12 6T16 10V14',
'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
'M20 15A9 9 0 0 1 9 3A9.4 9.4 0 1 0 20 15ZM17 2V10M13 6H21M21 10V14M19 12H23',
'M6 16C-2 13 2 7 12 7S26 15 12 17L15 14M12 17L15 20M12 3V11',
'M5 12H19M12 5V19','M5 12H19','M3 4V10H9M3 10A9 9 0 1 1 5 18',
'M7 4L20 12L7 20Z']
let svg=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg>'
const btn=['全景','剖面','拆解','烟花','自动旋转','放大','缩小','复位'].map((name,i)=>{
let b=document.createElement('button');b.innerHTML=svg(i)+(i<4?name:'');b.title=name;b.setAttribute('aria-label',name);$(i<4?'nav':'aside').append(b);b.onclick=()=>{endTour();action(i)};return b})
function sync(){btn.forEach((b,i)=>{let on=i==mode||i==4&&spin;b.classList.toggle('selected',on);if(i<5)b.setAttribute('aria-pressed',on)})}
function action(i){
if(i<4||i==7){
mode=i==7?0:i;spin=false;targetRot=[-.49,-.054,.32,-.17][mode];rot-=Math.round((rot-targetRot)/tau)*tau;targetTilt=[.32,.156,.279,.22][mode];targetZoom=1;panX=panY=0;document.body.classList.toggle('dark',mode==3)
if(mode==3){bursts=[];launch(W*.28,H*.32);lastLaunch=performance.now()}}
if(i==4)spin=!spin
if(i==5||i==6)magnify(i==5?1.24:1/1.24)
sync()}
sync()
$('#film').insertAdjacentHTML('afterbegin',svg(8))
let fingers=new Map(),dist=()=>{let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function magnify(k){targetZoom=Math.max(.55,Math.min(4.5,targetZoom*k))}
world.onpointerdown=e=>{endTour();world.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);spin=false;sync()}
world.onpointerup=world.onpointercancel=e=>fingers.delete(e.pointerId)
world.onpointermove=e=>{
let a=fingers.get(e.pointerId);if(!a)return
let d=fingers.size==2?dist():0;fingers.set(e.pointerId,e)
let dx=e.x-a.x,dy=e.y-a.y
if(d||e.shiftKey||e.buttons==2){if(d)magnify(dist()/d);panX+=dx/(d?2:1);panY+=dy/(d?2:1)}
else{targetRot-=dx*.008;targetTilt=Math.min(1.48,Math.max(-.04,targetTilt+dy*.006))}}
world.oncontextmenu=e=>e.preventDefault();world.onwheel=e=>{endTour();e.preventDefault();magnify(Math.exp(-e.deltaY*.0014))}
onkeydown=e=>{;endTour();if(e.key=='ArrowLeft')targetRot+=.18;if(e.key=='ArrowRight')targetRot-=.18;if(e.key=='0')action(7);if(e.key=='+')action(5);if(e.key=='-')action(6)}
const labels=[
['地下河道',0,.4,1,-1],['水晶舞厅',.35,2.28,.65,1],['藏书室',-.81,3.53,-.97,-1],['观星阁',.84,5.26,.49,1],
['铜绿穹顶',-5.05,13.54,-.31,-1],['法式斜顶',-4.35,7.49,.52,-1],['拱门与双塔',-1.1,2.75,4.45,-1],['金牡丹',2.19,16.49,-.59,1],['八角主塔',2.19,12.31,-.59,1],['东翼穹楼',4.35,8.17,.05,1],['花岗石桥',.45,.25,5.56,1]]
function annotate(){
ctx.font=(small?12:16)+'px serif';ctx.strokeStyle='#8e653d';ctx.fillStyle='#51351d'
for(let [name,x,y,z,s] of mode==1?labels.slice(0,4):labels.slice(4)){
let p=new V(x,y,z).project(cam),u=(1+p.x)*W/2,v=(1-p.y)*H/2,end=W/2+s*Math.min(W*.46-(small?48:70),H*.467),ty=v+(y>4||name=="花岗石桥"?-1:1)*H*.037;if(y>15)ty=Math.max(ty,94)
if((end-u)*s<10||ty<38||ty>H-94)continue
ctx.beginPath();ctx.arc(u,v,3,0,tau);ctx.fillStyle='#fff2bb';ctx.fill();ctx.stroke()
ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(end-24*s,ty);ctx.lineTo(end,ty);ctx.stroke();ctx.setLineDash([]);ctx.textAlign=s>0?'left':'right';ctx.fillStyle='#573819';ctx.fillText(name,end+6*s,ty+5)}}
let bursts=[],lastLaunch=0
function launch(x,y){let color=pick(['255,212,130','255,179,182','185,212,255','255,239,192']);for(let i=0;i<108;i++){let a=i*2.4,v=(.18+rand()*.82)*Math.min(W,H)*.216;bursts.push({x,y,vx:v*cos(a),vy:v*sin(a),t:0,color})}}
function fireworks(t,dt){
if(t-lastLaunch>1120){launch(W*(rand()>.5?.73+rand()*.17:.1+rand()*.19),(.146+rand()*.37)*H);lastLaunch=t}
for(let i=0;i<117;i++){ctx.fillStyle='rgba(255,246,214,'+(.35+.27*sin(i+t*.002))+')';ctx.fillRect((i*783.2)%W,(i*i*1.82)%H,1.4,1.4)}
for(let b of bursts){b.t+=dt;let f=b.t
let r0=1-Math.exp(-f*2.45),q0=Math.max(0,f-.17),r1=1-Math.exp(-q0*2.45)
ctx.beginPath();ctx.moveTo(b.x+b.vx*r1,b.y+b.vy*r1+q0*q0*H*.036);ctx.lineTo(b.x+b.vx*r0,b.y+b.vy*r0+f*f*H*.036);ctx.strokeStyle='rgba('+b.color+','+Math.max(0,.66-f*.39)+')';ctx.stroke()
for(let j=0;j<8;j++){let q=Math.max(0,f-.023*j),r=1-Math.exp(-q*2.45);ctx.fillStyle='rgba('+b.color+','+Math.max(0,(1-f/2)*(1-j/8))+')';ctx.fillRect(b.x+b.vx*r,b.y+b.vy*r+q*q*H*.036,j?1.1:1.9,j?1.1:1.9)}}
bursts=bursts.filter(b=>b.t<2)}
const tourBtn=$('#tour'),bar=$('#bar')
const tourDuration=30
let tourStart=0
let touring=false
function endTour(){
if(touring){touring=false;bar.style.width='0';document.body.style.background=''}
tourBtn.innerHTML=svg(8)+'场景导览'}
endTour()
tourBtn.onclick=()=>{
if(touring)return endTour()
action(0);touring=true;tourStart=performance.now();tourBtn.innerHTML='Ⅱ　结束导览'}
function guide(now){
const a=(now-tourStart)/1000
if(a>=tourDuration){endTour();return}
const next=a<8?0:a<14?1:a<20?2:a<24?0:3
bar.style.width=a/tourDuration*100+'%'
if(mode!=next)action(next)
if(a<8){targetRot=-.49-Math.min(1,Math.max(0,(a-1.8)/5.5))*tau;targetTilt=.32+.115*sin(a*.72)}
else if(a<14)targetRot=-.1+(a-8)*.033
else if(a<20)targetRot=.24+(a-14)*.026
else if(a<24){targetRot=.48-(a-20)*.16;document.body.style.background='radial-gradient(ellipse,#fff6dd,#f2bc94)'}
else{document.body.style.background='';targetRot=-.16-(a-24)*.097}}
let lastKey="",prev=performance.now()
function draw(t){
requestAnimationFrame(draw);let dt=Math.min(.5,(t-prev)/1000);prev=t;
if(touring)guide(t);let ease=1-Math.exp(-dt*6),mix=(a,b)=>a+(b-a)*ease
if(spin)targetRot+=dt*.29
rot=mix(rot,targetRot);tilt=mix(tilt,targetTilt);zoom=mix(zoom,targetZoom);open=mix(open,mode==2?1:0);cut=mix(cut,mode==1?1:0);night.value=mix(night.value,mode==3?1:0)
for(let g of parts){g.position.copy(g.delta).multiplyScalar(open);g.visible=g.typeName=='front'?mode!=1:g.typeName=='inside'?mode==1:true}
let side=!small&&H>550&&mode==0,top=small&&H>550&&mode==0
hdr.style.opacity=(side||top)&&zoom<1.17?1:0
let height=16.55+open*7.6-cut*7.9,wide=side?26.2:mode==1?12:mode==2?18:small?16.7:18
span=Math.max(height,wide*H/W)/zoom
let cx=-((side?.097:0)*W+panX)*span/H,cy=4.69+open*2.6-cut*2.19+((top?.018:-.055)*H+panY)*span/H
cam.left=cx-span*W/H/2;cam.right=cx+span*W/H/2;cam.top=cy+span/2;cam.bottom=cy-span/2
cam.position.set(45*sin(rot)*cos(tilt),45*sin(tilt),45*cos(rot)*cos(tilt));cam.lookAt(0,0,0);cam.updateProjectionMatrix()
let key=[W,H,rot,tilt,open,cut,zoom,night.value,panX,panY,mode].map(x=>x.toFixed(4)).join();if(lastKey!==key){renderer.render(scene,cam);lastKey=key}ctx.clearRect(0,0,W,H)
if(mode==3)fireworks(t,dt)
if((mode==1&&cut>.98||mode==2&&open>.98)&&Math.abs(rot)<.62&&zoom<1.2&&!spin)annotate()}
requestAnimationFrame(draw)
