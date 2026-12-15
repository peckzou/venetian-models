import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
import {scene,parts} from './city.js'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
let material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide})
for(let group of parts){
 const m=group.children[0],g=m.geometry,colors=g.getAttribute('tint')
 for(let i=0;i<colors.array.length;i++)colors.array[i]**=2.2
 g.setAttribute('color',colors);g.deleteAttribute('tint');g.deleteAttribute('kind')
 g.normalizeNormals();g.computeBoundingBox();g.boundingBox.getCenter(m.position);g.translate(-m.position.x,-m.position.y,-m.position.z);m.material=material
}
let water=new T.Mesh(new T.PlaneGeometry(1620,1260),new T.MeshStandardMaterial({color:0x248989,roughness:.21}));water.name='Laguna';water.rotation.x=-Math.PI/2;water.position.z=-60;scene.add(water)
let result=await new GLTFExporter().parseAsync(scene,{binary:true})
fs.writeFileSync('dist/Venezia.glb',new Uint8Array(result))
