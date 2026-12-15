import {canalStarts,canalPosition} from './vita.js'
import {installSound} from '../../audio/venice.js'
import {stage} from './living.js'
import * as T from 'three'
import {scene,parts,lights,stats,local,rioAngle} from './city.js'
import atlasSrc from './facade.jpg'
const $=s=>document.querySelector(s),canvas=$('canvas'),R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}),cam=new T.PerspectiveCamera(49,1,.1,35000),mirror=cam.clone(),V=T.Vector3
const rt=new T.WebGLRenderTarget(640,360),U={time:{value:0},sun:{value:0},tex:{value:rt.texture},size:{value:new T.Vector2()},fog:{value:new T.Vector3(.79,.733,.81)}}
const atlas=new T.TextureLoader().load(atlasSrc,()=>{force=true})
atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.anisotropy=4;U.facade={value:atlas}
let data=new Uint8Array(256*256*4);for(let i=0;i<data.length;i++)data[i]=Math.random()*256
let noise=new T.DataTexture(data,256,256);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=T.LinearMipMapLinearFilter;noise.magFilter=T.LinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;U.noiseMap={value:noise}
const head=`uniform float sun,time;uniform vec3 fog;uniform sampler2D noiseMap;
varying vec3 P;
float noise(vec2 q){return texture2D(noiseMap,q/256.).r;}
float mist(float d){float h=abs(cameraPosition.y);return 1.-exp(-mix(d,d*.14,smoothstep(200.,2200.,h))*mix(.0033,.000186,smoothstep(6.,53.,h)));}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
vec3 finish(vec3 c){return c+(hash(gl_FragCoord.xy)-.5)*.017;}
`
const sunDir=new V(-.703,.79,-.36).normalize()
const center=new V(-117,0,439)
function depth(size,range,origin,dir,radius,prefix){
 const shadow=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size)})
 let eye=new T.OrthographicCamera(-range,range,range,-range,1,radius*2+1)
 eye.position.copy(origin).addScaledVector(dir,radius);eye.lookAt(origin);eye.updateMatrixWorld()
 U[prefix+'M']={value:new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)}
 U[prefix+'T']={value:shadow.depthTexture}
 scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});R.setRenderTarget(shadow);R.render(scene,eye);scene.overrideMaterial=null;R.setRenderTarget(null)
}
for(const g of parts)if(g.active)g.visible=false
depth(4096,2470,new V(),sunDir,4500,'far')
depth(2048,74,center,sunDir,220,'near')
depth(2048,70,center,new V(0,1,-.000001),120,'top')
const solid=new T.ShaderMaterial({uniforms:U,vertexShader:`
attribute vec3 tint;attribute float kind;attribute float warmth;
varying vec3 C,P,N;varying float K,B;varying vec2 UV;
void main(){C=tint;K=kind;B=warmth;P=position;UV=uv;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
fragmentShader:head+`
uniform mat4 farM,nearM,topM;uniform sampler2D farT,nearT,topT,facade;
varying vec3 C,N;varying float K,B;varying vec2 UV;
float shadowAt(sampler2D depth,vec3 p,float texel,float bias){
 float value=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
 value+=step(texture2D(depth,p.xy+vec2(float(i),float(j))*texel).r+bias,p.z);
 return value/9.;}
float surface(vec2 u){
 return noise(u*.42)*.27+noise(u*1.51)*.22+noise(u*5.41)*.22+noise(u*15.77)*.16+noise(u*46.1)*.13-.5;}
void main(){
if(P.y<-.05)discard;
vec3 n=normalize(N),v=normalize(P-cameraPosition);
float d=distance(cameraPosition,P);
float K0=floor(K+.5);
vec2 uv=abs(n.y)>.74?P.xz:vec2(dot(P.xz,vec2(n.z,-n.x)),P.y);
float patina=surface(uv);
float m=1.+patina*.566;
float h=clamp((P.y-.15)/12.,0.,1.);
vec3 key=normalize(vec3(-.703,.79,-.36));
float side=dot(n,key);
vec3 base=C;
float detail=1.-smoothstep(43.,149.,d);
float lampMask=0.;
if(K0==5.){
 vec3 tile=texture2D(facade,UV).rgb;
 base=mix(C*tile,tile*.975,1.-smoothstep(.46,.92,tile.b));
 lampMask=smoothstep(.19,.47,tile.r-tile.b)*smoothstep(.63,.88,tile.r);
}
if(K0==4.){
 vec2 tile=vec2(dot(P.xz,normalize(vec2(n.z+.001,-n.x))),P.y)*vec2(5.,7.);
 float roll=sin(tile.x*6.283);
 m*=.97+(.082*roll-.073*step(.88,fract(tile.y)))*clamp(1.-d/177.,0.,1.);
 base*=vec3(1.,1.027,1.086);
}
if(K0==6.||K0==8.){
 vec2 st=uv*(K0==8.?vec2(3.8,9.8):vec2(1.22,1.98));
 st.x+=mod(floor(st.y),2.)*.5;
 vec2 line=smoothstep(vec2(.92),vec2(.993),fract(st));
 m*=1.+detail*(.22*(noise(floor(st))-.5)-.18*(line.x+line.y));
}
if(K0==7.)m*=.95+.45*patina;
float erosion=1.-smoothstep(.58,1.,P.y+.64*patina);
base=mix(base,base*vec3(.47,.62,.53),erosion*.89);
if(P.y<.5)base*=.63+.29*smoothstep(.03,.38,P.y+patina*.53);
float shade=0.,ao=1.;
vec3 near=(nearM*vec4(P+n*.043,1.)).xyz*.5+.5;
if(all(lessThan(abs(near-.5),vec3(.495)))){
 shade=shadowAt(nearT,near,.00049,.00013);
 vec3 s=(topM*vec4(P+n*.16,1.)).xyz*.5+.5;
 if(all(lessThan(abs(s.xy-.5),vec2(.482)))){
 float occ=0.;
 for(int j=0;j<6;j++){
 float a=float(j)*2.399;float r=float(j+1)*.0023;
 vec2 o=s.xy+vec2(sin(a),cos(a))*r;
 occ+=smoothstep(.0007,.012,s.z-texture2D(topT,o).x);}
 ao=1.-.055*occ;}
}else{
 vec3 sc=(farM*vec4(P+n*.59,1.)).xyz*.5+.5;
 if(all(lessThan(abs(sc-.5),vec3(.499))))shade=shadowAt(farT,sc,.000244,.000095);}
ao*=.78+.22*smoothstep(0.,2.3,P.y);
vec3 ambient=mix(vec3(.606,.585,.753),vec3(.759,.779,.896),sun);
vec3 color=base*m*ambient*(.85+.102*n.y+.116*h+.098*side)*ao+vec3(.04,.036,.069);
color+=base*mix(vec3(.408,.275,.198),vec3(.582,.467,.34),sun)*max(0.,side)*(1.-shade);
float distLocal=length(P.xz-vec2(-116.,431.));
vec2 rio=mat2(-.987227,.159318,-.159318,-.987227)*(P.xz-vec2(-116.,431.));
if(distLocal<66.){
 float cafe=exp(-.311*pow(abs(rio.x+8.09),2.)-.45*pow(abs(P.y-3.17),2.))*(1.-smoothstep(4.81,6.,abs(rio.y+6.)));
 float along=abs(fract((rio.y+5.6)/10.+.5)-.5)*10.;
 float pool=exp(-1.48*pow(abs(abs(rio.x)-7.132),2.)-.779*pow(abs(P.y-3.22),2.)-.551*along*along);
 float light=(min(1.22,B*.74)+cafe*.342+pool*.722)*(1.-sun*.766);
 color+=(C+.16)*light*vec3(.91,.496,.165);
 if(rio.x< -5.7&&rio.x> -9.1&&P.y<2.42&&abs(rio.y+6.)<5.5)color*=.78;
}
if(K0==8.)color*=vec3(1.,.76,.64);
if(K0==1.)color+=vec3(.115,.126,.18)*max(0.,reflect(v,n).y+.16);
if(K0==2.)color=mix(vec3(.991,.652,.32)*(.91+.24*patina),vec3(.41,.416,.45),sun*.918);
if(K0==3.)color=vec3(1.34,1.17,.77);
color+=lampMask*vec3(.324,.171,.067)*(1.-sun);
color=pow(max(color,vec3(.0)),vec3(1.074));
float highview=smoothstep(16.,120.,abs(cameraPosition.y));
vec3 warm=base*(.747+.17*side+.091*n.y+.352*max(0.,side))*(1.-shade*.435)*vec3(1.03,.99,.924)*m+vec3(.024,.028,.041);
color=mix(color,warm,highview*.85);
if(K0==4.)color*=vec3(.956,1.031,1.);
if(distLocal<22.)color=mix(color,vec3(.5,.4,.43),.044);
gl_FragColor=vec4(finish(mix(color,fog,mist(d))),1.);}`})
for(let b of parts){
let m=b.children[0];m.material=solid
let g=m.geometry,attr=g.attributes.position,w=new Float32Array(attr.count)
g.computeBoundingBox()
for(let [x,y,z,v] of lights){
if(g.boundingBox.distanceToPoint(new V(x,y,z))>4)continue
for(let i=0;i<w.length;i++){
let dx=attr.getX(i)-x;if(Math.abs(dx)>3.4)continue
let dy=attr.getY(i)-y,dz=attr.getZ(i)-z,r=dx*dx+dy*dy+dz*dz
if(r<11)w[i]+=.64*v/(r+.33)
}}
g.setAttribute('warmth',new T.BufferAttribute(w,1))}
function label(){
let c=document.createElement('canvas');c.width=1024;c.height=128;let ctx=c.getContext('2d');ctx.fillStyle='#e4b881';ctx.fillRect(0,0,1024,128);ctx.font='62px Georgia,serif';ctx.fillStyle='#533020';ctx.textAlign='center';ctx.fillText('C A F F È   D E L   R I O',560,89)
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
let m=new T.Mesh(new T.PlaneGeometry(3.55,.6),new T.MeshBasicMaterial({map:tex}));m.position.set(...local(-7.627,3.975,-6));m.rotation.y=rioAngle+Math.PI/2;scene.add(m)}
label()
let grad=document.createElement('canvas');grad.width=grad.height=128;let ctx=grad.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
for(let [k,a] of [[0,1],[.11,.54],[.23,.239],[.5,.074],[1,0]])gr.addColorStop(k,'rgba(255,151,55,'+a+')')
ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
let glow=new T.SpriteMaterial({map:new T.CanvasTexture(grad),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.68})
for(let [x,y,z,s] of lights){let a=new T.Sprite(glow);a.position.set(x,y,z);a.scale.setScalar(s*3.05);scene.add(a)}
const vertexShader='varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}'
let sky=new T.Mesh(new T.SphereGeometry(12000,24,16),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader,fragmentShader:head+`
void main(){vec3 r=normalize(P-cameraPosition);float a=pow(max(.0,r.y),.68);
vec3 c=mix(vec3(1.,.936,.977),vec3(.374,.453,.655),smoothstep(.0,.99,a));
c=mix(c,mix(vec3(.96,.961,.968),vec3(.24,.612,.886),a),sun);
c+=.083*pow(max(dot(r,normalize(vec3(-.26,.109,.911))),0.),31.);
gl_FragColor=vec4(c,1.);}`}))
sky.renderOrder=-2;scene.add(sky)
// Short triangles around the eye retain depth precision at the waterline.
const waterGrid=new T.PlaneGeometry(2,2,64,64)
const grid=waterGrid.attributes.position
for(let i=0;i<grid.count;i++){
 const remap=f=>f*Math.abs(f)*32500
 grid.setXY(i,remap(grid.getX(i)),remap(grid.getY(i)))
}
U.vessels={value:canalStarts.map(()=>new T.Vector4())}
let water=new T.Mesh(waterGrid,new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader:head+`
uniform vec2 size;uniform sampler2D tex;
uniform vec4 vessels[3];
float wake(vec2 world){
 if(distance(world,vec2(151.,-228.))>60.) return 0.;
 float ripple=0.;
 for(int i=0;i<3;i++){
  vec2 offset=world-vessels[i].xy;
  vec2 course=vessels[i].zw;
  float behind=2.8-dot(offset,course);
  float span=abs(dot(offset,vec2(course.y,-course.x)));
  float crest=span-.19*behind-.5;
  float strength=smoothstep(0.,2.,behind)*(1.-smoothstep(4.,16.,behind));
  ripple+=strength*exp(-2.8*abs(crest))*cos(crest*16.-time*3.);
 }
 return ripple;
}
vec2 wave(vec2 p){
vec2 h=texture2D(noiseMap,(p*vec2(1.85,3.62)+vec2(time*.435,time*.224))/256.).rg;
h+=texture2D(noiseMap,(p*vec2(3.4,8.56)-vec2(.699,time*.529))/256.).rg*.58;
h+=texture2D(noiseMap,(p*vec2(6.,18.)+vec2(.37,time*.656))/256.).rg*.29;
return h-.935;}
void main(){
vec3 view=normalize(cameraPosition-P);float d=distance(cameraPosition,P);
vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
vec2 w=wave(P.xz);float wakeHeight=wake(P.xz);w.y+=wakeHeight*.33;
uv+=w*vec2(.016,.069)*min(1.,8./d+.27);
vec3 ref=cameraPosition.y>85.?vec3(.383,.548,.69):texture2D(tex,clamp(uv,.001,.999)).rgb;
float f=.159+.647*pow(1.-max(.0,view.y),3.);
vec3 base=mix(vec3(.004,.223,.228),vec3(.069,.417,.435),sun);
vec3 color=mix(base,ref*vec3(.88,.94,1.),f)+w.x*.026;
color+=vec3(.14,.21,.19)*max(0.,wakeHeight);color+=max(ref.r-.67,.0)*vec3(.32,.21,.126);
color+=vec3(.028,.032,.026)*(noise(P.xz*.009)-.45)+.038*w.y;
 float spec=pow(max(0.,dot(reflect(-view,normalize(vec3(w.x*.12,1.,w.y*.167))),normalize(vec3(-.27,.106,.936)))),167.);
 color+=vec3(1.,.77,.546)*spec*.047;
 if(cameraPosition.y>85.)color+=vec3(.02,.104,.096)+vec3(.022,.025,.039)*noise(P.xz*.025);
gl_FragColor=vec4(mix(color,fog,mist(d)*.75),1.);}`}))
water.rotation.x=-Math.PI/2;water.position.z=-53;scene.add(water)
const cacheRT=new T.WebGLRenderTarget(2,2,{samples:4,depthTexture:new T.DepthTexture(2,2)})
const still=new T.Scene(),screenCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
const life=stage(R,parts,U,rt,screenCamera)
U.cityDepth={value:cacheRT.depthTexture}
const mask=new T.ShaderMaterial({vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.);}'})
const seaMaterial=water.material
U.staticMap={value:cacheRT.texture};U.rayM={value:new T.Matrix4()};U.eye={value:new V()}
const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,
vertexShader:'varying vec3 P;void main(){P=position;gl_Position=vec4(position,1.);}',
fragmentShader:seaMaterial.fragmentShader.replace('void main(){','uniform mat4 rayM;uniform vec3 eye;uniform sampler2D staticMap,cityDepth;void main(){gl_FragDepth=texture2D(cityDepth,gl_FragCoord.xy/size).r;vec4 under=texture2D(staticMap,gl_FragCoord.xy/size);if(under.a>.999){gl_FragColor=under;return;}vec3 D=(rayM*vec4(P.xy,0.,1.)).xyz;vec3 hit=eye-D*(eye.y/D.y);').replace('cameraPosition-P','eye-hit').replace('distance(cameraPosition,P)','distance(eye,hit)').replaceAll('P.xz','hit.xz').replaceAll('cameraPosition.y>85.','eye.y>85.').replace('gl_FragColor=vec4(mix(color,fog,mist(d)*.75),1.);','gl_FragColor=vec4(mix(color,fog,min(.8,d*.0021))*(1.-under.a)+under.rgb,1.);')
}));still.add(screen)
let W,H
function resize(){
W=innerWidth;H=innerHeight;let d=Math.min(1.65,devicePixelRatio,Math.sqrt(2050000/(W*H)))
R.setPixelRatio(d);R.setSize(W,H);R.getDrawingBufferSize(U.size.value)
rt.setSize(Math.ceil(W*d*.674),Math.ceil(H*d*.674));life.mirrorBase.setSize(rt.width,rt.height);cacheRT.setSize(U.size.value.x,U.size.value.y)
cam.aspect=W/H;cam.fov=W<H?68:48;cam.updateProjectionMatrix();mirror.copy(cam)}
resize()
const target=new V(),goal=new V(),dir=new V(),clamp=T.MathUtils.clamp
export const places=[
 ['威尼斯全城','Venezia',0,1,284,4145,-.09,1.035],
 ['圣马可广场','Piazza San Marco',361,3.74,195.25,14.23,-1.114,-.052],
 ['里亚托桥','Ponte di Rialto',151,5.23,-228,57,-.886,.138],
 ['安康圣母圣殿','Santa Maria della Salute',27,16.57,577,104,-3.108,-.102],
 ['里约咖啡馆','Caffè del Rio',...local(-7.766,2.74,-6.91),10.84,rioAngle+.931,-.123],
 ['贡多拉水巷','Rio Veneziano',...local(2.15,2.112,-17.1),26.54,rioAngle-.104,-.039],
 ['水城天际线','Bacino di San Marco',225,9,139,627,-.106,.326],
 ['里亚托市集','Mercato di Rialto',83,2.67,-351,11.85,-.629,.108]]
let yaw=-.27,angle=.782,distance=838,az=yaw,el=angle,range=838,day=false,index=0,stamp='',force=true
const picker=$('#places')
function showPlaces(open){
 $('footer').classList.toggle('open',open)
 picker.setAttribute('aria-expanded',String(open))
}
picker.onclick=()=>showPlaces(picker.getAttribute('aria-expanded')!=='true')
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('nav,#places'))showPlaces(false)
})
matchMedia('(max-width:880px)').addEventListener('change',()=>showPlaces(false))
const buttons=places.map(([zh,en],i)=>{
let b=document.createElement('button');b.textContent=zh;b.title=en;b.onclick=()=>go(i);$('nav').append(b);return b})
let transition=null,atPreset=true
let riding=false,look=0,pitch=.103,zoom=1,previous=5
const rideButton=$('#ride')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function selectRide(active){
 riding=active
 document.getElementById("north").title=active?'看向船头':'朝北'
 rideButton.setAttribute('aria-pressed',String(active))
 rideButton.querySelector('span').textContent=active?'下船':'乘贡多拉'
 document.body.classList.toggle('aboard',active)
}
const details={
 0:['delivery','市集送货','Consegne a Rialto',58,1.91,-381,5.52,-.285,.143],
 3:['artist','水岸写生','Acquerelli',75,2.02,552,3.53,-.69,.106],
 6:['gelato','码头冰淇淋','Gelati al Molo',511,2.01,285,4.85,-.16,.132],
 1:['music','广场乐手','Musica in piazza',359,1.76,195.38,5.45,-.61,.102],
 4:['espresso','水岸午茶','Al caffè',...local(-6.75,1.96,-2.23),3.55,rioAngle+1.52,.115],
 5:['dog','水巷散步','Passeggiata',...local(6.18,1.47,-8.67),3.46,rioAngle-2.42,.185],
 7:['fruit','蔬果摊前','Erberia',83+4.31*Math.sin(.756),2.14,-351-4.31*Math.cos(.756),3.12,-.831,.224]
}
const detailButton=$('#detail')
let closeView=false,previousClose=false
detailButton.onclick=()=>go(index,false,!closeView)
function board(){
 if(!riding)previousClose=closeView
 detailButton.hidden=true
 showPlaces(false)
 previous=index
 transition=null
 atPreset=false
 selectRide(true)
 look=0
 pitch=.103
 zoom=1
 life.board()
 $('h1').textContent='大运河 · 船上'
 $('em').textContent='Canal Grande'
 buttons.forEach(b=>{b.classList.remove('selected');b.removeAttribute('aria-current')})
 if(location.protocol.startsWith('http'))history.replaceState(null,'','#ride')
 force=true
}
rideButton.onclick=()=>riding?go(previous,false,previousClose):board()
function rideView(boat){
 yaw=boat.heading+Math.PI+look
 cam.position.set(boat.x,1.79+boat.y,boat.z)
 target.set(boat.x-Math.sin(yaw)*8,cam.position.y+8*Math.tan(pitch),boat.z-Math.cos(yaw)*8)
 distance=8
}

onresize=()=>{let portrait=W<H;resize();force=true;if(atPreset&&(index===0||portrait!==(W<H)))go(index,true,closeView)}
function go(i,first=false,near=false){
 if(picker.offsetWidth && $('nav').contains(document.activeElement))picker.focus()
 showPlaces(false)
 closeView=!!(near&&details[i])
 detailButton.hidden=!details[i]
 detailButton.textContent=closeView?'返回全景':({0:'看送货',3:'看写生',6:'冰淇淋'})[i]||'近看'
 const hash=closeView?details[i][0]:hashes[i]
 if(riding){
  selectRide(false)
  first=true
  if(location.protocol.startsWith('http'))history.replaceState(null,'','#'+hash)
 }
 let [zh,en,x,y,z,r,a,e]=closeView?details[i].slice(1):places[i];index=i
 atPreset=true
 if(!closeView&&W<H&&i===5){[x,y,z]=local(.38,2.112,-17.1);a=rioAngle-.024}
 if(W<H&&i===3)x=49
 if(W<H&&closeView&&i===6){r=3.77;a=.124}
 if(W<H&&closeView&&i===1){x+=.69;z+=.48}
 if(!first&&location.protocol.startsWith('http'))history.replaceState(null,'','#'+hash)
 $('h1').textContent=zh;$('em').textContent=en
 buttons.forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-current',i===j?'location':'false')})
 goal.set(x,y,z);range=r*(!closeView&&i===0?Math.max(1,1.59*H/W*(W<H?.66:1)):W<H?1.275:1)
 az=a+Math.round((yaw-a)/(Math.PI*2))*Math.PI*2;el=e
 if(first||reduced.matches){transition=null;target.copy(goal);distance=range;yaw=az;angle=el}
 else transition={start:performance.now(),pos:target.clone(),d:distance,a:yaw,e:angle,l:target.distanceTo(goal)}
}
function manual(){
 atPreset=false
 if(transition){goal.copy(target);range=distance;az=yaw;el=angle;transition=null}
}
const hashes=['city','piazza','rialto','salute','caffe','rio','panorama','market']
function openLink(first){
 const hash=location.hash.slice(1)
 const detail=Object.keys(details).find(i=>details[i][0]===hash)
 if(detail)return go(Number(detail),first,true)
 if(hash==='ride'&&!first)return board()
 const i=hashes.indexOf(hash)
 go(i<0?5:i,first)
 if(hash==='ride')board()
}
onhashchange=()=>openLink(false)
openLink(true);U.sun.value=0
// Copy the WebGL buffer before the browser discards the completed frame.
const photo=$('#photo'), postcard=$('#postcard'), picture=$('#postcard img')
let capture=false,photoURL,noticeTimer
photo.onclick=()=>{
 showPlaces(false)
 photo.disabled=true
 capture=true
 force=true
}
function takePhoto(){
 capture=false
 const name=$('h1').textContent, italian=$('em').textContent
 const file='Venezia-'+(riding?'ride':hashes[index])+'-'+Date.now()+'.png'
 function failed(){
  photo.disabled=false
  $('#notice').textContent='未能生成照片，请重试'
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('#notice').textContent='',3000)
 }
 try{
  canvas.toBlob(blob=>{
   if(!blob)return failed()
   photoURL=URL.createObjectURL(blob)
   picture.alt=name
   picture.src=photoURL
   $('#postcard b').textContent=name
   $('#photoInfo').textContent=italian
   $('#save').href=photoURL
   $('#save').download=file
   photo.disabled=false
   postcard.showModal()
  },'image/png')
 }catch{failed()}
}
$('#closePhoto').onclick=()=>postcard.close()
postcard.onclick=e=>{
 if(e.target!==postcard)return
 const r=postcard.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)postcard.close()
}
postcard.onclose=()=>{
 picture.removeAttribute('src')
 $('#save').removeAttribute('href')
 URL.revokeObjectURL(photoURL)
 force=true
 photo.focus({preventScroll:true})
}

function draw(now){
 requestAnimationFrame(draw);if(document.hidden||postcard.open)return
 life.advance(now)
 if(transition){
 let t=clamp((now-transition.start)/1180,0,1),u=t*t*(3-2*t),a=transition
 target.lerpVectors(a.pos,goal,u);distance=T.MathUtils.lerp(a.d,range,u)+Math.sin(u*Math.PI)*Math.min(a.l*.53,192)
 yaw=T.MathUtils.lerp(a.a,az,u);angle=T.MathUtils.lerp(a.e,el,u)+Math.sin(u*Math.PI)*.19
 if(t>=1)transition=null
 }else{target.copy(goal);distance=range;angle=el;yaw=az}
 let y=Math.max(1.05,target.y+distance*Math.sin(angle))
 cam.position.set(target.x+distance*Math.sin(yaw)*Math.cos(angle),y,target.z+distance*Math.cos(yaw)*Math.cos(angle));if(riding){
  rideView(canalPosition(125,life.seconds))
  y=cam.position.y
 }
 cam.fov=riding?(W<H?71:61)/zoom:(W<H?68:48)
 cam.lookAt(target);sky.position.copy(cam.position);water.position.set(cam.position.x,0,cam.position.z)
 for(let g of parts){
 if(!g.geometryCache){const geo=g.children[0].geometry;geo.computeBoundingBox();g.geometryCache=geo.boundingBox}
 g.visible=g.vita?g.geometryCache.distanceToPoint(cam.position)<262:y>198||g.geometryCache.distanceToPoint(cam.position)<398+10*y
 }
 cam.near=Math.max(clamp(distance*.001,.026,4.55),(y-125)*.27);cam.updateProjectionMatrix()
 let u=U.sun.value;u=Math.abs(+day-u)<.015?+day:u+(+day-u)*.19;U.sun.value=u
 let key=[W,H,yaw,angle,distance,target.x,target.y,target.z,u,cam.fov].join()
 if(stamp===key&&!force&&(y>85||now-(draw.last||0)<32))return;draw.last=now
 U.fog.value.set(.774,.732+.11*u,.818+.086*u);glow.opacity=.49-.353*u;U.time.value=now*.00085
 if(Math.hypot(cam.position.x-151,cam.position.z+228)<320){
  canalStarts.forEach((start,i)=>{
   const boat=canalPosition(start,life.seconds)
   U.vessels.value[i].set(boat.x,boat.z,Math.sin(boat.heading),Math.cos(boat.heading))
  })
 }
 const alive=life.frame(cam)
 if(stamp!==key||force){
 if(y<=85){
 cam.getWorldDirection(dir);mirror.position.copy(cam.position);mirror.position.y*=-1;mirror.lookAt(mirror.position.x+dir.x,-y-dir.y,mirror.position.z+dir.z);mirror.near=cam.near;mirror.fov=cam.fov;mirror.updateProjectionMatrix()
 water.visible=false;R.setRenderTarget(life.mirrorBase);R.render(scene,mirror);R.setRenderTarget(null);water.visible=true
 water.material=mask;R.setRenderTarget(cacheRT);R.render(scene,cam);R.setRenderTarget(null);water.material=seaMaterial
 U.eye.value.copy(cam.position);U.rayM.value.extractRotation(cam.matrixWorld).multiply(cam.projectionMatrixInverse)}
 $('#north svg').style.transform='rotate('+yaw+'rad)'
 $('#alt').textContent=Math.round(y)+' m';stamp=key;force=false
 }
 if(y<=85){life.reflection(mirror);R.render(still,screenCamera)}else R.render(scene,cam)
 if(alive)life.draw(cam)
 if(capture)takePhoto()
 if(!draw.ready){draw.ready=true;requestAnimationFrame(()=>$('#loading')?.remove())}
}
function orbit(x,y){
 if(riding){look+=x*.005;pitch=clamp(pitch+y*.004,-.64,.8);return}
 manual();az-=x*.005;el=clamp(el+y*.005,-.18,1.538)}
function pan(x,y){
 if(riding)return orbit(x,y)
 manual();let f=2*range*Math.tan(cam.fov*Math.PI/360)/H
 goal.x+=f*(-x*Math.cos(az)-y*Math.sin(az));goal.z+=f*(x*Math.sin(az)-y*Math.cos(az))
 goal.x=clamp(goal.x,-2700,2700);goal.z=clamp(goal.z,-1650,1510)
}
function scale(f,x=W/2,y=H/2){
 if(riding){zoom=clamp(zoom/f,.85,2);return}
 manual()
 let old=range,r=clamp(range*f,1.1,9950)
 if(el>.27&&old>45){let a=1-r/old;pan(-(x-W/2)*a,-(y-H/2)*a/Math.max(.46,Math.sin(el)))}
 range=r
}
let fingers=new Map(),dist=()=>{let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{manual();canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}
canvas.onpointermove=e=>{let a=fingers.get(e.pointerId);if(!a)return
let d=fingers.size==2?dist():0;fingers.set(e.pointerId,e)
let x=e.x-a.x,y=e.y-a.y
if(d&&dist()>0){scale(d/dist());if(!riding)pan(x/2,y/2)}else if(e.buttons==2||e.shiftKey)pan(x,y);else orbit(x,y)}
canvas.onpointerup=canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(clamp(e.deltaY,-400,400)*.00142),e.x,e.y)}
canvas.ondblclick=e=>{if(riding)return scale(.57);manual();pan(W/2-e.x,(H/2-e.y)/Math.max(.55,Math.sin(el)));scale(.57)}
$('#plus').onclick=()=>scale(.733);$('#minus').onclick=()=>scale(1.364)
$('#reset').onclick=()=>go(0)
$('#sun').onclick=()=>{
 const sun=$('#sun')
 day=!day
 sun.classList.toggle('day',day)
 sun.title=day?'切换至黄昏':'切换至日间'
 sun.setAttribute('aria-label',sun.title)
 $('#sun span').textContent=day?'日间':'黄昏'
}
$('#north').onclick=()=>{if(riding){look=0;pitch=.103;return}manual();az=0}
if(!document.fullscreenEnabled)$('#full').remove()
else $('#full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{$('#full').title='浏览器无法切换全屏'}
}
document.addEventListener('fullscreenchange',()=>{
 const active=!!document.fullscreenElement
 $('#full').title=active?'退出全屏':'全屏'
 $('#full path').setAttribute('d',active?'M4 9H9V4M15 4V9H20M20 15H15V20M9 20V15H4':'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15')
})
function toggleUI(){
 showPlaces(false)
 const hidden=document.body.classList.toggle('clean')
 $('#hide').title=hidden?'显示界面 (H)':'隐藏界面 (H)'
 $('#hide').setAttribute('aria-pressed',String(hidden))
}
onkeydown=e=>{
 if(postcard.open||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return
 if(e.key.toLowerCase()==='c'&&!e.repeat)photo.click()
 if(e.key==='Escape'){
  if(document.body.classList.contains('clean'))toggleUI()
  else if(picker.getAttribute('aria-expanded')==='true'){showPlaces(false);picker.focus()}
  else if(riding)go(previous,false,previousClose)
  return
 }
 if(['w','a','s','d','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pan(({a:42,d:-42,ArrowLeft:42,ArrowRight:-42})[e.key]||0,({w:42,s:-42,ArrowUp:42,ArrowDown:-42})[e.key]||0)}
if(e.key==='p'||e.key==='P')$('#pause').click()
if(e.key==='h'||e.key=='H')toggleUI();if(e.key=='0')go(0);if(e.key=='+')scale(.77);if(e.key=='-')scale(1.3)}
$('#hide').onclick=toggleUI
requestAnimationFrame(draw)

installSound(() => ({position: cam.position, yaw, day: U.sun.value, riding}), places)

const slider=$('.volume input')
if(slider){
 const level=document.createElement('output')
 try{
  const value=localStorage.getItem('venezia.volume')
  if(value!==null)slider.value=value
 }catch{}
 slider.addEventListener('change',()=>{
  try{localStorage.setItem('venezia.volume',slider.value)}catch{}
 })
 slider.after(level)
 const update=()=>level.value=slider.value
 slider.addEventListener('input',update)
 update()
}
