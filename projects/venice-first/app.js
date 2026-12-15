import {installSound} from '../../audio/venice.js'
import * as T from 'three'
import {scene,parts,lights,stats,warp} from './city.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}),cam=new T.PerspectiveCamera(43,1,.23,10000),mirror=cam.clone(),V=T.Vector3
const rt=new T.WebGLRenderTarget(640,360),U={time:{value:0},sun:{value:0},tex:{value:rt.texture},size:{value:new T.Vector2()},fog:{value:new T.Vector3(.79,.733,.81)}}
let data=new Uint8Array(256*256*4);for(let i=0;i<data.length;i++)data[i]=Math.random()*256
let noise=new T.DataTexture(data,256,256);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true;U.noiseMap={value:noise}
const head=`uniform float sun,time;uniform vec3 fog;uniform sampler2D noiseMap;
varying vec3 P;
float noise(vec2 q){return texture2D(noiseMap,q/256.).r;}
float mist(float d){return 1.-exp(-d*mix(.00345,.000185,smoothstep(10.,115.,cameraPosition.y)));}
`
const shadowRT=new T.WebGLRenderTarget(4096,4096)
shadowRT.depthTexture=new T.DepthTexture(4096,4096)
let sunCamera=new T.OrthographicCamera(-740,740,740,-740,10,2400)
sunCamera.position.set(-547,885,334);sunCamera.lookAt(0,0,-45);sunCamera.updateMatrixWorld()
U.shadowMatrix={value:new T.Matrix4().multiplyMatrices(sunCamera.projectionMatrix,sunCamera.matrixWorldInverse)}
U.shadowTex={value:shadowRT.depthTexture}
scene.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide});R.setRenderTarget(shadowRT);R.render(scene,sunCamera);scene.overrideMaterial=null;R.setRenderTarget(null)
const solid=new T.ShaderMaterial({uniforms:U,vertexShader:`
attribute vec3 tint;attribute float kind;attribute float warmth;
varying vec3 C,P,N;varying float K,B;
void main(){C=tint;K=kind;B=warmth;P=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
fragmentShader:head+`
uniform mat4 shadowMatrix;uniform sampler2D shadowTex;
varying vec3 C,N;varying float K,B;
void main(){
if(P.y<-.01)discard;
vec3 n=normalize(N);
float d=distance(cameraPosition,P);
vec2 uv=vec2(P.x+P.z,P.y+P.z*abs(n.y));
float stains=noise(uv*1.3)*.35+noise(uv*4.)*.25+noise(uv*13.)*.2+noise(uv*50.)*.2-.5;
float ao=smoothstep(-.5,2.,P.y)*.24+.76;
float high=smoothstep(3.,14.,P.y);
float key=max(0.,dot(n,normalize(vec3(-.58,.53,.42))));
float sky=.56+.117*n.y+.114*high+.17*key;
vec3 env=mix(vec3(.86,.86,1.18),vec3(1.35,1.273,1.254),sun);
vec3 color=C*(sky+stains*.29)*env*ao+vec3(.026,.022,.048);
color+=vec3(1.,.64,.287)*C*key*high*(.16+.38*sun);
float cafe=exp(-.238*pow(abs(P.x+8.),2.)-.39*pow(abs(P.y-3.),2.))*(1.-smoothstep(4.7,6.4,abs(P.z+5.5)));
float wall=abs(abs(P.x)-7.1);
float along=abs(fract((P.z+5.5)/10.+.5)-.5)*10.;
float pool=exp(-.65*wall*wall-.68*pow(abs(P.y-3.41),2.)-.456*along*along);
float light=(min(1.2,B*.63)+cafe*.43+pool*.54)*(1.-sun*.76);
color+=(C+.12)*light*vec3(.907,.49,.16);
if(P.x< -5.7&&P.x> -9.1&&P.y<2.42&&abs(P.z+5.5)<5.5)color*=.73;
if(K>0.5&&K<1.5)color+=vec3(.08,.104,.151)*max(0.,reflect(normalize(P-cameraPosition),n).y+.16);
if(K>1.5&&K<3.5)color=mix(vec3(.94,.617,.317)*(.94+.21*stains),vec3(.45,.43,.45),sun*.82);
if(K>2.5&&K<3.5)color=vec3(1.34,1.17,.799);
if(K>3.5){
color=C*vec3(1.21,.978,.83)*(.64+.388*key+.12*n.y+stains*.26);
color*=.94+.06*sin(uv.x*32.);
}
vec4 shadowCoord=shadowMatrix*vec4(P+N*.14,1.);
vec3 sc=shadowCoord.xyz*.5+.5;
float shade=0.;
if(sc.x>0.&&sc.x<1.&&sc.y>0.&&sc.y<1.){
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
shade+=step(texture2D(shadowTex,sc.xy+vec2(float(i),float(j))*.000244).r+.00028,sc.z)/9.;
}
color*=1.-shade*vec3(.34,.32,.25)*(.42+sun*.58);
if(P.y<.9)color*=.64+.37*smoothstep(.03,.81,P.y+stains*.39);
gl_FragColor=vec4(mix(color,fog,mist(d)),1.);}`})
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
let c=document.createElement('canvas');c.width=1024;c.height=128;let ctx=c.getContext('2d');ctx.fillStyle='#f4cf99';ctx.fillRect(0,0,1024,128);ctx.font='68px Georgia,serif';ctx.fillStyle='#533020';ctx.textAlign='center';ctx.fillText('C A F F È   D E L   R I O',512,89)
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
let m=new T.Mesh(new T.PlaneGeometry(3.55,.6),new T.MeshBasicMaterial({map:tex}));m.position.set(-7.627,3.975,-6);m.rotation.y=Math.PI/2;scene.add(m)}
label()
let grad=document.createElement('canvas');grad.width=grad.height=128;let ctx=grad.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
for(let [k,a] of [[0,1],[.11,.54],[.23,.239],[.5,.074],[1,0]])gr.addColorStop(k,'rgba(255,151,55,'+a+')')
ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
let glow=new T.SpriteMaterial({map:new T.CanvasTexture(grad),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.68})
for(let [x,y,z,s] of lights){let a=new T.Sprite(glow);a.position.set(x,y,z);a.scale.setScalar(s*3.05);scene.add(a)}
const vertexShader='varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}'
let sky=new T.Mesh(new T.SphereGeometry(7500,24,16),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader,fragmentShader:head+`
void main(){vec3 r=normalize(P-cameraPosition);float a=pow(max(.0,r.y),.68);
vec3 c=mix(vec3(1.056,.963,1.01),vec3(.479,.581,.824),smoothstep(.0,.931,a));
c=mix(c,mix(vec3(.96,.961,.968),vec3(.24,.612,.886),a),sun);
c+=.14*pow(max(dot(r,normalize(vec3(-.41,.141,-1.))),0.),31.);
gl_FragColor=vec4(c,1.);}`}))
sky.renderOrder=-2;scene.add(sky)
let water=new T.Mesh(new T.PlaneGeometry(17000,17000),new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader:head+`
uniform vec2 size;uniform sampler2D tex;
vec2 wave(vec2 p){
vec2 h=texture2D(noiseMap,(p*vec2(1.14,3.9)+vec2(time*.435,time*.224))/256.).rg;
h+=texture2D(noiseMap,(p*vec2(3.4,8.56)-vec2(.699,time*.529))/256.).rg*.58;
h+=texture2D(noiseMap,(p*vec2(6.,18.)+vec2(.37,time*.656))/256.).rg*.29;
return h-.935;}
void main(){
vec3 view=normalize(cameraPosition-P);float d=distance(cameraPosition,P);
vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
vec2 w=wave(P.xz);
uv+=w*vec2(.022,.062)*min(1.,8./d+.27);
vec3 ref=cameraPosition.y>85.?vec3(.38,.628,.711):texture2D(tex,clamp(uv,.001,.999)).rgb;
float f=.14+.621*pow(1.-max(.0,view.y),3.);
vec3 base=mix(vec3(.011,.254,.245),vec3(.071,.51,.542),sun);
vec3 color=mix(base,ref*vec3(.88,.94,1.),f)+w.x*.026;
color+=max(ref.r-.67,.0)*vec3(.32,.21,.126);
color+=vec3(.075,.09,.069)*(noise(P.xz*.021)-.4)+.048*w.y;
gl_FragColor=vec4(mix(color,fog,mist(d)*.75),1.);}`}))
water.rotation.x=-Math.PI/2;water.position.z=-53;scene.add(water)
let W,H
function resize(){
W=innerWidth;H=innerHeight;let d=Math.min(1.65,devicePixelRatio,Math.sqrt(2050000/(W*H)))
R.setPixelRatio(d);R.setSize(W,H);R.getDrawingBufferSize(U.size.value)
rt.setSize(Math.ceil(W*d*.61),Math.ceil(H*d*.61))
cam.aspect=W/H;cam.fov=W<H?62:43;cam.updateProjectionMatrix();mirror.copy(cam)}
resize();onresize=resize
const target=new V(),goal=new V(),dir=new V(),clamp=T.MathUtils.clamp
const places=[
['威尼斯全城','Venezia',0,2,13,1150,-.235,.85],
['圣马可广场','Piazza San Marco',163,21,3,181,2.99,.54],
['大运河廊桥','Canal Grande',-266,3,-166,144,-1.15,.522],
['安康圣母圣殿','Santa Maria della Salute',-24,8,-109,65,.386,.308],
['里约咖啡馆','Caffè del Rio',-7.61,2.58,-6,10.42,1.081,.077],
['贡多拉水巷','Rio Veneziano',0,2.283,-17,23,.003,-.041]]
let yaw=-.27,angle=.782,distance=838,az=yaw,el=angle,range=838,day=true,index=0,stamp='',force=true
const buttons=places.map(([zh,en],i)=>{
let b=document.createElement('button');b.textContent=zh;b.title=en;b.onclick=()=>go(i);$('nav').append(b);return b})
let transition=null
function go(i,first=false){
 let [zh,en,x,y,z,r,a,e]=places[i];index=i
 $('h1').textContent=zh;$('em').textContent=en
 buttons.forEach((b,j)=>b.classList.toggle('selected',i===j))
 goal.set(x,y,z);range=r*(i===0?Math.max(.98,1.48*H/W*(W<H?.616:1)):W<H?1.22:1)
 az=a+Math.round((yaw-a)/(Math.PI*2))*Math.PI*2;el=e
 if(first){target.copy(goal);distance=range;yaw=az;angle=el}
 else transition={start:performance.now(),pos:target.clone(),d:distance,a:yaw,e:angle,l:target.distanceTo(goal)}
}
function manual(){
 if(transition){goal.copy(target);range=distance;az=yaw;el=angle;transition=null}
}
go(0,true);U.sun.value=1
function draw(now){
 requestAnimationFrame(draw);if(document.hidden)return
 if(transition){
 let t=clamp((now-transition.start)/1180,0,1),u=t*t*(3-2*t),a=transition
 target.lerpVectors(a.pos,goal,u);distance=T.MathUtils.lerp(a.d,range,u)+Math.sin(u*Math.PI)*Math.min(a.l*.53,192)
 yaw=T.MathUtils.lerp(a.a,az,u);angle=T.MathUtils.lerp(a.e,el,u)+Math.sin(u*Math.PI)*.19
 if(t>=1)transition=null
 }else{target.copy(goal);distance=range;angle=el;yaw=az}
 let y=Math.max(1.05,target.y+distance*Math.sin(angle))
 cam.position.set(target.x+distance*Math.sin(yaw)*Math.cos(angle),y,target.z+distance*Math.cos(yaw)*Math.cos(angle));cam.lookAt(target)
 for(let g of parts){
 if(!g.geometryCache){const geo=g.children[0].geometry;geo.computeBoundingBox();g.geometryCache=geo.boundingBox}
 g.visible=y>110||g.geometryCache.distanceToPoint(cam.position)<225+5*y
 }
 cam.near=clamp(distance*.0015,.046,2);cam.updateProjectionMatrix()
 let u=U.sun.value;u=Math.abs(+day-u)<.015?+day:u+(+day-u)*.19;U.sun.value=u
 let key=[W,H,yaw,angle,distance,target.x,target.y,target.z,u].join()
 if(stamp===key&&y>85&&!force)return
 U.fog.value.set(.79,.733+.11*u,.81+.1*u);glow.opacity=.68-.49*u;U.time.value=now*.001
 if(stamp!==key||force){
 if(y<=85){
 cam.getWorldDirection(dir);mirror.position.copy(cam.position);mirror.position.y*=-1;mirror.lookAt(mirror.position.x+dir.x,-y-dir.y,mirror.position.z+dir.z);mirror.near=cam.near;mirror.updateProjectionMatrix()
 water.visible=false;R.setRenderTarget(rt);R.render(scene,mirror);R.setRenderTarget(null);water.visible=true}
 $('#north').style.transform='rotate('+yaw+'rad)'
 $('#alt').textContent=Math.round(y)+' m';stamp=key;force=false
 }
 R.render(scene,cam)
}
function orbit(x,y){manual();az-=x*.005;el=clamp(el+y*.005,-.18,1.538)}
function pan(x,y){
 manual();let f=2*range*Math.tan(cam.fov*Math.PI/360)/H
 goal.x+=f*(-x*Math.cos(az)-y*Math.sin(az));goal.z+=f*(x*Math.sin(az)-y*Math.cos(az))
 goal.x=clamp(goal.x,-640,640);goal.z=clamp(goal.z,-494,407)
}
function scale(f,x=W/2,y=H/2){
 manual()
 let old=range,r=clamp(range*f,2.5,2600)
 if(el>.27&&old>45){let a=1-r/old;pan(-(x-W/2)*a,-(y-H/2)*a/Math.max(.46,Math.sin(el)))}
 range=r
}
let fingers=new Map(),dist=()=>{let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{manual();canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}
canvas.onpointermove=e=>{let a=fingers.get(e.pointerId);if(!a)return
let d=fingers.size==2?dist():0;fingers.set(e.pointerId,e)
let x=e.x-a.x,y=e.y-a.y
if(d){scale(d/dist());pan(x/2,y/2)}else if(e.buttons==2||e.shiftKey)pan(x,y);else orbit(x,y)}
canvas.onpointerup=canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(clamp(e.deltaY,-400,400)*.00142),e.x,e.y)}
canvas.ondblclick=e=>{manual();pan(W/2-e.x,(H/2-e.y)/Math.max(.55,Math.sin(el)));scale(.57)}
$('#plus').onclick=()=>scale(.733);$('#minus').onclick=()=>scale(1.364)
$('#reset').onclick=()=>go(0)
$('#sun').onclick=()=>{day=!day;$('#sun').classList.toggle('selected',!day);$('#sun span').textContent=day?'日间':'黄昏'}
$('#north').onclick=()=>{manual();az=0}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
onkeydown=e=>{if(['w','a','s','d','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pan(({a:42,d:-42,ArrowLeft:42,ArrowRight:-42})[e.key]||0,({w:42,s:-42,ArrowUp:42,ArrowDown:-42})[e.key]||0)}
if(e.key=='0')go(0);if(e.key=='+')scale(.77);if(e.key=='-')scale(1.3)}
requestAnimationFrame(draw)

installSound(() => ({position: cam.position, yaw, day: U.sun.value}), places)
