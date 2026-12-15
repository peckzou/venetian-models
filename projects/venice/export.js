import {parts,lights,stats,local,rioAngle} from './city.js'
import fs from 'node:fs'
import {freeze} from './living.js'
freeze(parts)
fs.mkdirSync('meshes',{recursive:true})
const names=[]
for(let [i,b] of parts.entries()){
let g=b.children[0].geometry
names.push(b.name)
if(g.attributes.uv){
 fs.writeFileSync('meshes/'+i+'u',g.attributes.uv.array)
 fs.writeFileSync('meshes/'+i+'k',Uint8Array.from(g.attributes.kind.array))
}
for(let [key,a] of Object.entries({p:g.attributes.position.array,c:g.attributes.tint.array,i:Uint32Array.from(g.index.array)})){
if(a.some(v=>!Number.isFinite(v)))throw Error(b.name)
fs.writeFileSync('meshes/'+i+key,a)}}
fs.writeFileSync('meshes/all.json',JSON.stringify({names,lights,stats,rioAngle,label:local(-7.627,3.975,-6),cafe:local(.95,1.41,-.53),rio:local(-.58,1.09,8.23),target:local(2.09,2.13,-17.1)}))
