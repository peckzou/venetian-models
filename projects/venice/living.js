import * as T from 'three'
import {joints} from './vita.js'

function palette(texels){
 const size=joints.length+1
 const matrices=Array.from({length:size},()=>new T.Matrix4())
 matrices[0].toArray(texels)
 const q=new T.Euler()
 function pose(t,visibleOnly=false){
  for(let i=1;i<size;i++){
   const {pose,bind,inv,parent,owner}=joints[i-1]
   if(visibleOnly&&owner&&!owner.visible)continue
   const [x,y,z,rx,ry,rz]=pose(t),m=matrices[i]
   m.makeRotationFromEuler(q.set(rx,ry,rz)).setPosition(x,y,z)
   m.premultiply(bind).multiply(inv)
   if(parent)m.premultiply(matrices[parent])
   m.toArray(texels,i*16)
  }
  return matrices
 }
 return pose
}
export function freeze(parts,t=0){
 const m=palette(new Float32Array((joints.length+1)*16))(t)
 const point=new T.Vector3()
 for(const group of parts.filter(p=>p.active)){
  const {position,joint}=group.children[0].geometry.attributes
  for(let i=0;i<position.count;i++){
   const a=joint.getX(i)
   if(a){point.fromBufferAttribute(position,i).applyMatrix4(m[a]);position.setXYZ(i,point.x,point.y,point.z)}
  }
 }
 return parts
}
// The colour and depth of the stationary city are reused between camera changes.
// Populate both the mirror and the final image with the same, current pose.
export function stage(R,parts,U,reflect,quadCam){
 // Sixteen transforms per scanline, including on small WebGL 2 devices.
 const rows=Math.ceil((joints.length+1)/16),texels=new Float32Array(rows*256)
 const skin=new T.DataTexture(texels,64,rows,T.RGBAFormat,T.FloatType)
 const calc=palette(texels)
 function pose(t){calc(t,true);skin.needsUpdate=true}
 U.bones={value:skin}
 const actors=new T.Scene(),animated=parts.filter(p=>p.active)
 const vertexShader=`
 attribute vec3 tint;
 attribute float joint,warmth;
 uniform sampler2D bones;
 varying vec3 P,N,C;
 varying float B;
 void main(){
  int row=int(joint+.5);
  mat4 transform=mat4(texelFetch(bones,ivec2((row%16)*4+0,row/16),0),texelFetch(bones,ivec2((row%16)*4+1,row/16),0),texelFetch(bones,ivec2((row%16)*4+2,row/16),0),texelFetch(bones,ivec2((row%16)*4+3,row/16),0));
  P=(transform*vec4(position,1.)).xyz;
  N=mat3(transform)*normal;
  C=tint;B=warmth;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
 const fragmentShader=`
 uniform float sun;uniform vec3 fog;varying vec3 C,P,N;varying float B;
 void main(){
  vec3 n=normalize(N);
  float key=dot(n,normalize(vec3(-.67,.77,-.37))),edge=pow(1.-abs(dot(normalize(cameraPosition-P),n)),3.);
  vec3 ambient=mix(vec3(.727,.674,.792),vec3(.853,.857,.894),sun);
  float d=distance(P,cameraPosition);
  vec3 rgb=C*ambient*(.884+.156*n.y+.146*key)+vec3(.034,.027,.054);
  rgb+=C*max(0.,key)*vec3(.32,.224,.138)+vec3(.111,.084,.064)*edge;
  rgb+=(C+.141)*min(.73,B*.777)*vec3(.98,.592,.256)*(1.-sun*.85);
  rgb*=.72+.28*smoothstep(.31,1.568,P.y);
  gl_FragColor=vec4(mix(rgb,fog,min(.73,d*.00217)),1.);
 }`
 const mat=new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader,side:T.DoubleSide})
 for(let p of animated){
  const m=p.children[0]
  m.geometry.computeBoundingBox();m.frustumCulled=false
  m.material=mat;actors.add(p)
 }
 // Contact shadows follow each walker but stay on the pavement.
 const shadowMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
  attribute float joint;
  uniform sampler2D bones;
  varying vec2 v;
  void main(){
   v=uv;int i=int(joint+.5);
   mat4 m=mat4(texelFetch(bones,ivec2((i%16)*4+0,i/16),0),texelFetch(bones,ivec2((i%16)*4+1,i/16),0),texelFetch(bones,ivec2((i%16)*4+2,i/16),0),texelFetch(bones,ivec2((i%16)*4+3,i/16),0));
   vec4 p=m*vec4(position,1.);
   p.y=position.y;
   gl_Position=projectionMatrix*viewMatrix*p;
  }`,
 fragmentShader:`varying vec2 v;void main(){float f=max(0.,1.-length(v));
  gl_FragColor=vec4(.085,.044,.096,.67*f*f);}`})
 const shadowGroups=[]
 for(const obj of parts.filter(p=>p.shadows)){
  let pos=[],uv=[],index=[],bones=[]
  for(const [x,y,z,r,j] of obj.shadows){
   let n=pos.length/3
   for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
    pos.push(x+u*r*1.36,y,z+v*r*.984);uv.push(u,v);bones.push(j)
   }
   index.push(n,n+1,n+2,n,n+2,n+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('joint',new T.Float32BufferAttribute(bones,1))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeBoundingBox()
  const shadow=new T.Mesh(g,shadowMat);shadow.frustumCulled=false
  shadowGroups.push(shadow);actors.add(shadow)
 }
 const mirrorBase=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2)})
 const mirrorCopy=new T.Scene()
 mirrorCopy.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{base:{value:mirrorBase.texture},zmap:{value:mirrorBase.depthTexture}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position,1.);}',
  fragmentShader:'uniform sampler2D base,zmap;varying vec2 st;void main(){gl_FragColor=texture2D(base,st);gl_FragDepth=texture2D(zmap,st).r;}'
 })))
 const draw=camera=>{
  R.autoClear=false;R.render(actors,camera);R.autoClear=true
 }
 pose(0)
 let clock=0,last=0,shown=true
 const pause=document.querySelector('#pause')
 function label(){
  pause.classList.toggle('paused',!shown)
  pause.title=shown?'暂停人物动作 (P)':'继续人物动作 (P)'
  pause.setAttribute('aria-label',pause.title)
  pause.setAttribute('aria-pressed',String(!shown))
 }
 pause.onclick=()=>{shown=!shown;label()}
 label()
 return {mirrorBase,draw,
 get seconds(){return clock},
 board(){
  clock=2.9
  pose(clock)
  if(!shown)pause.click()
 },
 advance(t){
  if(shown && last)clock+=Math.min(.15,(t-last)*.001)
  last=t
 },
 frame(cam){
  let active=false
  for(const group of animated){
   group.visible=group.children[0].geometry.boundingBox.distanceToPoint(cam.position)<176
   active||=group.visible
  }
  for(const p of shadowGroups){
   p.visible=p.geometry.boundingBox.distanceToPoint(cam.position)<65
   active||=p.visible
  }
  if(active)pose(clock)
  return active
 },reflection(camera){
  R.setRenderTarget(reflect);R.render(mirrorCopy,quadCam);draw(camera);R.setRenderTarget(null)
 }}
}
