// Emit embedded glTF buffers and wall texture, with one object per district or landmark.
import fs from 'node:fs'
import {freeze} from './living.js'
freeze(parts)
import {parts} from './city.js'
const gl={asset:{version:'2.0',generator:'Venezia',copyright:'Map data © OpenStreetMap contributors (ODbL), OpenFreeMap, OpenMapTiles'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],bufferViews:[],accessors:[],materials:[],textures:[{source:0}],images:[]}
for(let name of ['Pietra','Palazzi','Laguna']){
 const m={name,pbrMetallicRoughness:{metallicFactor:.03,roughnessFactor:name=='Laguna'?.26:.85},doubleSided:true}
 if(name=='Palazzi')m.pbrMetallicRoughness.baseColorTexture={index:0}
 if(name=='Laguna')m.pbrMetallicRoughness.baseColorFactor=[.014,.192,.201,1]
 gl.materials.push(m)
}
let length=0,buffers=[]
function view(data){
 let v=gl.bufferViews.push({buffer:0,byteOffset:length,byteLength:data.byteLength})-1
 buffers.push(Buffer.from(data.buffer,data.byteOffset,data.byteLength))
 length+=data.byteLength;let extra=(4-length%4)%4
 if(extra){length+=extra;buffers.push(Buffer.alloc(extra))}
 return v}
gl.images.push({bufferView:view(fs.readFileSync('facade.jpg')),mimeType:'image/jpeg'})
function acc(arr,size,extra={}){
 return gl.accessors.push({bufferView:view(arr),componentType:arr instanceof Float32Array?5126:arr instanceof Uint32Array?5125:arr instanceof Uint16Array?5123:5121,count:arr.length/size,type:size===1?'SCALAR':'VEC'+size,...extra})-1}
function node(name,primitives,translation=[0,0,0]){
 let mesh=gl.meshes.push({name,primitives})-1
 gl.scenes[0].nodes.push(gl.nodes.push({mesh,translation,name})-1)}
for(let group of parts){
 let g=group.children[0].geometry;g.computeBoundingBox()
 let pivot=g.boundingBox.getCenter(g.boundingBox.max.clone())
 g.translate(-pivot.x,-pivot.y,-pivot.z);g.computeBoundingBox()
 // Weld only coincident vertices with exactly the same delivery attributes.
 // A colour or UV seam intentionally creates a separate GLB vertex.
 let a=g.attributes,p=a.position.array,tint=a.tint.array
 let hasUV=a.uv&&a.kind.array.includes(5),uv=hasUV?a.uv.array:null
 let remap=new Uint32Array(a.position.count),ids=new Map(),points=[],colors=[],coords=[]
 let bits=new Uint32Array(p.buffer,p.byteOffset,p.length)
 for(let i=0;i<a.position.count;i++){
  let k=3*i,c=j=>Math.round(Math.pow(tint[k+j],2.2)*255),r=c(0),gr=c(1),b=c(2)
  let key=bits[k]+','+bits[k+1]+','+bits[k+2]+','+((r<<16)|(gr<<8)|b)
  if(uv)key+=','+uv[2*i]+','+uv[2*i+1]
  if(!ids.has(key)){
   ids.set(key,ids.size)
   points.push(p[k],p[k+1],p[k+2]);colors.push(r,gr,b,255)
   if(uv)coords.push(uv[2*i],1-uv[2*i+1])
  }
  remap[i]=ids.get(key)
 }
 const n=ids.size
 let attrs={POSITION:acc(new Float32Array(points),3,{min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()})}
 attrs.COLOR_0=acc(new Uint8Array(colors),4,{normalized:true})
 if(uv)attrs.TEXCOORD_0=acc(new Float32Array(coords),2)
 let base=[],windows=[]
 for(let i=0;i<g.index.count;i+=3){
  let I=g.index.array,u=remap[I[i]],v=remap[I[i+1]],w=remap[I[i+2]]
  if(u===v||v===w||w===u)continue
  ;(a.kind.array[I[i]]===5?windows:base).push(u,v,w)
 }
 let prims=[]
 for(let [j,set] of [base,windows].entries())if(set.length){
 let idx=n>65535?new Uint32Array(set):new Uint16Array(set)
 prims.push({attributes:attrs,indices:acc(idx,1),material:j})}
 node(group.name,prims,pivot.toArray())}
node('Laguna',[{attributes:{POSITION:acc(new Float32Array([-3110,0,2060,3110,0,2060,3110,0,-2060,-3110,0,-2060]),3,{min:[-3110,0,-2060],max:[3110,0,2060]})},indices:acc(new Uint16Array([0,1,2,0,2,3]),1),material:2}])
gl.buffers=[{byteLength:length}]
let json=Buffer.from(JSON.stringify(gl));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
let H=(...a)=>Buffer.from(new Uint32Array(a).buffer)
fs.writeFileSync('dist/Venezia.glb',Buffer.concat([H(0x46546c67,2,28+length+json.length,json.length,0x4e4f534a),json,H(length,0x004e4942),...buffers]))
