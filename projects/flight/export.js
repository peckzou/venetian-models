import {writeFileSync,mkdirSync} from 'node:fs'
import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {raven,landscape} from './model.js'
globalThis.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
mkdirSync('models',{recursive:true})
const names=['Night','Wheat','Sunflowers','Sea','Vespers']
async function save(root,name,animations=[]){
 root.traverse(o=>{
  if(!o.isMesh)return
  const col=o.geometry.getAttribute('color')
  const linear=new Float32Array(col.count*3)
  const c=new T.Color()
  for(let j=0;j<col.count;j++)c.fromBufferAttribute(col,j).convertSRGBToLinear().toArray(linear,j*3)
  o.geometry.setAttribute('color',new T.BufferAttribute(linear,3))
  o.material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.94})
 })
 const bytes=await new GLTFExporter().parseAsync(root,{binary:true,animations,trs:true})
 writeFileSync('models/'+name+'.glb',Buffer.from(bytes))
}
const {bird,wings}=raven(),tracks=[]
for(const {side,joint,tip} of wings){
 for(const wing of [joint,tip]){
  wing.name=(side<0?'Left':'Right')+(wing===tip?'Primary':'Wing')
  const times=[],values=[]
  for(let i=0;i<=40;i++){
   const t=i*Math.PI/20
   const e=wing===tip?new T.Euler(.13*Math.cos(t-.6),0,side*(-.13+.46*Math.sin(t-.91))):new T.Euler(0,0,side*(.085+.64*Math.sin(t)))
   times.push(i*.03);values.push(...new T.Quaternion().setFromEuler(e).toArray())
  }
  tracks.push(new T.QuaternionKeyframeTrack(wing.name+'.quaternion',times,values))
 }
}
await save(bird,'Indigo',[new T.AnimationClip('Wingbeat',1.2,tracks)])
for(let n=0;n<5;n++)await save(landscape(n),names[n])
