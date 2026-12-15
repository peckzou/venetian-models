import {parts,lights,stats} from './city.js'
import fs from 'node:fs'
fs.mkdirSync('meshes',{recursive:true})
const names=[]
for(let [i,b] of parts.entries()){
let g=b.children[0].geometry
names.push(b.name)
for(let [key,a] of Object.entries({p:g.attributes.position.array,c:g.attributes.tint.array,i:Uint32Array.from(g.index.array)})){
if(a.some(v=>!Number.isFinite(v)))throw Error(b.name)
fs.writeFileSync('meshes/'+i+key,a)}}
fs.writeFileSync('meshes/all.json',JSON.stringify({names,lights,stats}))
