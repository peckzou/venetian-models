import * as T from 'three'
import {raven,landscape,road,height,period} from './model.js'
import stars from './art/night.jpg'
import gold from './art/gold.jpg'
import sunny from './art/day.jpg'
import ocean from './art/ocean.jpg'
import sea from './art/surf.jpg'
import stroke from './art/stroke.jpg'
import wheat from './art/wheat.jpg'
import tower from './art/tower.jpg'
const chapters=[
 ['night','星月之境','Les lumières du soir','星月夜',stars,stars,0x445685],
 ['wheat','麦浪与鸦','Le chant des blés','金麦田',gold,wheat,0xc8b382],
 ['sun','向阳花径','Le chemin des tournesols','向日葵',sunny,sunny,0xcacb98],
 ['coast','海风白帆','Voiles en Méditerranée','蓝海岸',ocean,sea,0x94b2c3],
 ['dusk','暮色钟声','Les cloches du crépuscule','晚祷',sunny,tower,0x536590]]
const $=s=>document.querySelector(s),canvas=$('canvas'),veil=$('#veil')
const {sin,cos,PI,min,max,exp}=Math,clamp=(v,a,b)=>max(a,min(b,v))
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
catch(e){veil.textContent='请开启 WebGL 2 与硬件加速后刷新';throw e}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.09,203)
const loader=new T.TextureLoader()
const image=src=>{let a=loader.load(src,()=>{dirty=true});a.wrapS=a.wrapT=T.MirroredRepeatWrapping;a.anisotropy=4;return a}
let dirty=true
const paint=image(stroke),water=image(sea),skies=chapters.map(c=>image(c[4]))
const shared={uPaint:{value:paint},uTime:{value:0},uWater:{value:water},uFog:{value:new T.Vector3()},uMode:{value:0}}
const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthTest:false,depthWrite:false,uniforms:{...shared,uSky:{value:skies[0]},aspect:{value:1},offset:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D uSky;uniform float aspect,offset,uTime,uMode;uniform vec3 uFog;
 void main(){
 float night=1.-step(.5,uMode);
 float x=(v.x-.5)*min(.993,aspect*.84)+.5+offset;
 float y=clamp((v.y-.42)*1.72,0.,1.);
 if(uMode==3.)y=.51+y*.49;
 vec3 c=texture2D(uSky,vec2(x,y)).rgb;
 if(uMode==4.)c=c*vec3(.3,.39,.67)+vec3(.01,0.,.12);
 if(uMode==2.)c=mix(c*vec3(.65,1.,1.),vec3(.31,.78,.84),.31);
 c+=night*max(0.,c.r-.53)*vec3(.37,.24,.04)*(.65+.35*sin(uTime*1.4+x*42.));
 float ridge=.474+.02*sin(22.*x)+.023*cos(11.*x)+.008*sin(51.*x)+.009*(c.r-.5);
 if(uMode==3.)ridge=.41;
 vec3 hill=uFog*(.82+.49*c.g);
 c=mix(hill,c,smoothstep(ridge-.005,ridge+.006,v.y));
 gl_FragColor=vec4(mix(uFog,c,smoothstep(.39,.472,v.y)),1.);
 }`}))
sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky)
const vert=`attribute vec3 color;varying vec3 C,P,N;uniform float uTime;uniform int layer;
void main(){
 C=color;P=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;
 if(layer==2)P.x+=.068*sin(position.z*.58+uTime*2.+position.x*.23);
 if(layer==3)P.y+=.19*sin(position.x*.74+uTime+position.z*.43)+.11*cos(position.z*1.25+uTime*1.41);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const frag=`varying vec3 C,P,N;uniform sampler2D uPaint,uWater;uniform int layer;uniform float uTime,uMode;uniform vec3 uFog;
void main(){
 vec3 n=normalize(N);if(dot(n,cameraPosition-P)<0.)n=-n;
 vec2 xy=vec2(P.x+.39*P.z,P.y+.69*P.z);
 if(layer==0||layer==3)xy=P.xz;
 if(layer==4)xy=P.xz*4.;
 float t=texture2D(uPaint,xy*.125).g-.42;
 float f=texture2D(uPaint,xy*vec2(.37,.68)).g-.42;
 float d=distance(cameraPosition,P);
 float light=dot(n,vec3(-.49,.72,.46));
 vec3 c=C*(.92+.25*light+.58*t+.36*f)+vec3(.036,.04,.061)*(light+.36);
 if(layer==1&&C.r>.93)c=C*1.14;
 if(layer==2)c=C*(.99+.32*t+.24*f+.07*light);
 if(layer==3)c=mix(C,texture2D(uWater,P.xz*vec2(.032,.056)+uTime*.009).rgb,.82)+.079*t;
 if(layer==4)c=C*(.84+t*.59)+vec3(.046,.05,.088)*max(0.,light);
 c+=vec3(.86,.87,1.)*.126*(texture2D(uPaint,gl_FragCoord.xy*vec2(.00187,.00292)).r-.42);
 float fog=smoothstep(9.,80.,d);
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
 if(d>42. && noise<smoothstep(42.,70.,d))discard;
 gl_FragColor=vec4(mix(c,uFog,fog),1.);
}`
const mats=[0,1,2,3,4].map(layer=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{...shared,layer:{value:layer}},side:T.DoubleSide}))
const {bird,wings}=raven()
const flock=[]
for(let i=0;i<7;i++){
 const wingmate=bird.clone()
 wingmate.traverse(m=>{if(m.isMesh)m.material=mats[4]})
 scene.add(wingmate);flock.push(wingmate)
}
bird.traverse(m=>{if(m.isMesh)m.material=mats[4]})
scene.add(bird)
const motes=new T.BufferGeometry(),points=[]
for(let i=0;i<850;i++)points.push((Math.random()-.5)*58,Math.random()*12,Math.random()*88)
motes.setAttribute('position',new T.Float32BufferAttribute(points,3))
const sparks=new T.Points(motes,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:shared,
vertexShader:`uniform float uTime;varying float b;void main(){vec3 p=position;p.z=mod(p.z+uTime*5.,88.)-79.;p.y+=sin(p.x+uTime)*.38;vec4 a=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*a;gl_PointSize=clamp(92./-a.z,1.,10.);b=.6+.38*sin(uTime*1.7+position.x*31.);}`,
fragmentShader:`varying float b;void main(){float k=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.87,.46,b*(1.-smoothstep(.05,.47,k)));}`}))
sparks.frustumCulled=false;scene.add(sparks)
let az=0,el=.21,inspect=false,orbitZoom=1
let tile,twin,mode=0,clock=0,paused=false,manualX=0,manualY=0,zoom=1,bank=0,boost=0,x=0,y=4,changed=0
const buttons=chapters.map(([id,title,en,short,src,thumb],i)=>{
 const a=document.createElement('button')
 a.title=title;a.innerHTML='<span>'+short+'</span>'
 a.style.backgroundImage='url('+thumb+')'
 a.onclick=()=>select(i)
 $('nav').append(a);return a
})
function select(i,instant=false){
 clearTimeout(changed);veil.textContent='';veil.classList.add('on')
 function build(){
  if(tile){scene.remove(tile,twin);tile.children.forEach(m=>m.geometry.dispose())}
  mode=i;const [id,title,en,short,src,thumb,fog]=chapters[i]
  shared.uMode.value=i;shared.uFog.value.set((fog>>16)/255,(fog>>8&255)/255,(fog&255)/255)
  sky.material.uniforms.uSky.value=skies[i]
  tile=landscape(i)
  for(const m of tile.children)m.material=mats[{'Fields':0,Architecture:1,Meadow:2,Water:3}[m.name]]
  twin=tile.clone();scene.add(tile,twin)
  sparks.visible=i===0||i===4
  $('h1').textContent=title;$('em').textContent=en;$('.count').textContent='0'+(i+1)+'  /  05'
  buttons.forEach((a,j)=>a.setAttribute('aria-current',i===j))
  if(location.protocol.startsWith('http'))history.replaceState(null,'','#'+id)
  inspect=false;az=0;el=.21;orbitZoom=1;clock=manualX=manualY=bank=x=boost=0;y=altitude();dirty=true
  requestAnimationFrame(()=>requestAnimationFrame(()=>veil.classList.remove('on')))
 }
 if(instant)build();else changed=setTimeout(build,325)
}
const altitude=()=>[4.35,2.8,3.02,2.68,4.27][mode]
const held=new Set()
function resize(){
 const w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.fov=w<h?68:52;camera.updateProjectionMatrix()
 sky.material.uniforms.aspect.value=w/h
 renderer.setPixelRatio(min(devicePixelRatio,1.8,Math.sqrt(2450000/(w*h))))
 renderer.setSize(w,h);dirty=true
}
onresize=resize;resize()
let prev=0,flap=0
function draw(now){
 requestAnimationFrame(draw)
 const dt=min((now-prev)*.001,.08);prev=now
 if(document.hidden||!tile)return
 const steer=(held.has('d')||held.has('arrowright'))-(held.has('a')||held.has('arrowleft'))
 const lift=(held.has('w')||held.has('arrowup'))-(held.has('s')||held.has('arrowdown'))
 if(paused&&!dirty&&!steer&&!lift)return
 if(paused&&(steer||lift)){inspect=true;az+=steer*dt*1.65;el=clamp(el+lift*dt,-.16,1.28)}
 dirty=false
 if(!paused){clock+=dt;flap+=dt*(5.2+boost*5);boost=max(0,boost-dt)}
 if(!paused){manualX=clamp(manualX+steer*dt*5,-3.72,3.72);manualY=clamp(manualY+lift*dt*4,-1.2,9)}
 const t=clock,travel=t*5%period,z=-travel
 tile.position.z=travel;twin.position.z=travel-period
 shared.uTime.value=t
 let tx=manualX+(mode===3?1.3*sin(t*.34):road(z))+.24*sin(t*.92)
 if((mode===0||mode===4)&&z>-46&&z<-12)tx=max(tx,-2.1)
 if(mode===4&&z>-121&&z<-98)tx=min(tx,4.7)
 const ty=altitude()+manualY+height(tx,z,mode)+.26*sin(t*1.21)+boost*.48
 const blend=paused?0:1-exp(-dt*4.2)
 bank+=((paused?0:clamp((x-tx)*.44,-.68,.68))-bank)*blend
 x+=(tx-x)*blend;y+=(ty-y)*blend
 bird.position.set(x,y+.086*sin(flap),0);bird.rotation.set(.025*sin(flap)+.08*(ty-y),bank*.31,bank,'YXZ')
 const strength=.21+.52*Math.pow(.5+.5*sin(t*1.3+.2),2)+boost*.21
 for(const {side,joint,tip} of wings){
  joint.rotation.z=side*(.085+strength*sin(flap))
  tip.rotation.z=side*(-.13+.74*strength*sin(flap-.91))
  tip.rotation.x=.13*cos(flap-.6)
 }
 for(let i=0;i<flock.length;i++){
  const mate=flock[i]
  mate.visible=mode===1||mode===3
  if(!mate.visible)continue
  const side=i%2===0?1:-1
  mate.scale.setScalar(.31+i*.02)
  mate.position.set(side*(2+i*.88)+sin(t*.91+i),4+i*.41+sin(t*.68+i),-11-i*3.4+sin(t*.61+i)*1.71)
  mate.rotation.z=.19*cos(t+i)
  for(const s of [-1,1])mate.children[s===1?2:1].rotation.z=s*(.14+.46*sin(t*(4.16+i*.19)+i))
 }
 const portrait=camera.aspect<1
 const dist=(portrait?8.42:6.95)*zoom
 camera.position.set(x+bank*.59,y+dist*(portrait?.238:.216)+.19*cos(flap)*strength,dist)
 camera.rotation.set(-.108,-.061*bank,.058*bank,'YXZ')
 sky.material.uniforms.offset.value=bank*.046+.012*sin(t*.25)
 if(paused&&inspect){
  const d=orbitZoom*(portrait?6.55:4.56)
  camera.position.set(x+d*sin(az)*cos(el),y+d*sin(el),d*cos(az)*cos(el))
  camera.lookAt(bird.position)
  sky.material.uniforms.offset.value=az/PI
 }
 renderer.render(scene,camera)
}
let p=null,pinch=0
const fingers=new Map()
const span=()=>{const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
const tip=$('#tip')
if(matchMedia('(pointer:coarse)').matches)tip.textContent='拖动转向和升降 · 轻点振翅'
let hintTimer=setTimeout(()=>tip.style.opacity=0,5200)
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);if(fingers.size===2){pinch=span();p=null;return}p={x:e.x,y:e.y,X:manualX,Y:manualY,az,el};tip.style.opacity=0}
canvas.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 fingers.set(e.pointerId,e)
 if(fingers.size===2){
  const d=max(1,span())
  if(paused){inspect=true;orbitZoom=clamp(orbitZoom*pinch/d,.5,1.52)}
  else zoom=clamp(zoom*pinch/d,.7,1.56)
  pinch=d;dirty=true;return
 }
 if(!p)return
 if(paused){inspect=true;az=p.az-(e.x-p.x)*.011;el=clamp(p.el+(e.y-p.y)*.007,-.16,1.28);dirty=true;return}
 manualX=clamp(p.X+(e.x-p.x)*14/innerWidth,-3.72,3.72)
 manualY=clamp(p.Y+(p.y-e.y)*15/innerHeight,-1.2,9);dirty=true
}
canvas.onpointerup=e=>{fingers.delete(e.pointerId);if(!paused&&p&&Math.hypot(e.x-p.x,e.y-p.y)<6)boost=1;p=null}
canvas.onpointercancel=e=>{p=null;fingers.delete(e.pointerId)}
canvas.onwheel=e=>{if(paused){inspect=true;orbitZoom=clamp(orbitZoom*Math.exp(e.deltaY*.001),.5,1.52);dirty=true;return}zoom=clamp(zoom*Math.exp(e.deltaY*.00081),.7,1.56);dirty=true}
function toggle(id,state,label,d){
 const b=$(id);b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',state)
 if(d)b.querySelector('path').setAttribute('d',d)
}
$('#pause').onclick=()=>{
 paused=!paused
 inspect=false;az=0;el=.21;orbitZoom=1;dirty=true
 clearTimeout(hintTimer)
 tip.textContent='拖动环绕观察 · 缩放查看羽翼'
 tip.style.opacity=paused?1:0
 hintTimer=setTimeout(()=>tip.style.opacity=0,3200)
 toggle('#pause',paused,paused?'继续飞行':'暂停飞行',paused?'M7 5L18 12L7 19Z':'M8 5V19M16 5V19')
}
$('#hide').onclick=()=>{const hide=document.body.classList.toggle('clean');toggle('#hide',hide,hide?'显示界面':'隐藏界面')}
if(!document.fullscreenEnabled)$('#full').remove()
else $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
onkeydown=e=>{
 const k=e.key.toLowerCase()
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(k===' '&&e.target.tagName==='BUTTON')return
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 held.add(k);if(e.repeat)return
 if(k===' '||k==='p')$('#pause').click()
 if(k==='h'||k==='escape'&&document.body.classList.contains('clean'))$('#hide').click()
 if(k==='r'){inspect=false;az=0;el=.21;orbitZoom=1;manualX=manualY=0;zoom=1;dirty=true}
 if('12345'.includes(k)&&k.length===1)select(+k-1)
}
onkeyup=e=>held.delete(e.key.toLowerCase())
onblur=()=>{held.clear();p=null;fingers.clear()}
let ctx,out,timer
function chime(){
 const tones=[196,246.94,293.66,369.99,440,493.88,587.33]
 for(let i=0;i<3;i++){
  const a=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+i*.39
  a.frequency.value=tones[Math.floor(Math.random()*7)]*(i===0?.5:1)
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.041,s+.35);g.gain.exponentialRampToValueAtTime(.0001,s+5.9)
  a.connect(g).connect(out);a.start(s);a.stop(s+6)
 }
}
$('#sound').onclick=async()=>{
 if(!ctx){
  ctx=new AudioContext();out=ctx.createGain();out.connect(ctx.destination)
  const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.23
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.frequency.value=590
  src.buffer=noise;src.loop=true;src.connect(filter).connect(out);src.start()
 }
 if(timer){clearInterval(timer);timer=null;await ctx.suspend()}
 else{await ctx.resume();chime();timer=setInterval(chime,3400)}
 toggle('#sound',!!timer,timer?'关闭环境音':'开启环境音','M3 9H7L12 5V19L7 15H3Z '+(timer?'M16 8Q21 12 16 16M19 5Q26 12 19 19':'M16 10L21 15M16 15L21 10'))
}
document.onvisibilitychange=()=>{if(timer)document.hidden?ctx.suspend():ctx.resume()}
onhashchange=()=>{
 const i=chapters.findIndex(c=>c[0]===location.hash.slice(1))
 if(i>=0&&i!==mode)select(i)
}
select(max(0,chapters.findIndex(c=>c[0]===location.hash.slice(1))),true)
requestAnimationFrame(draw)
