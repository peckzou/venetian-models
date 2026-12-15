import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=p=>fs.readFileSync('src/'+p,'utf8')
const picture='data:image/jpeg;base64,'+fs.readFileSync('assets/woodland.jpg').toString('base64')
const license='<!--\n'+fs.readFileSync('LICENSE','utf8')+'\n-->\n'
const dest='dist/'
fs.mkdirSync(dest,{recursive:true})
function emit(name,html){
 fs.writeFileSync(dest+name,html.replace('<head>','<head><link rel="icon" href="data:,">').replace('<!doctype html>','<!doctype html>\n'+license).replace('__PICTURE__',()=>picture))
}
function js(modules){
 const code=modules.split(' ').map(n=>read(n+'.js')).join('\n;\n')
 new Function(code)
 return code
}
const story=js('ink canopy cuts-upper cuts-middle cuts-maple cuts-lower lens valley clouds platform train fox birds leaves boats weather sound stream scene')
emit('index.html',read('book.html').replace('__STYLE__',()=>read('book.css')+'\n'+read('wide.css')).replace('__SCRIPTS__',()=>story))
emit('studio.html',read('studio.html').replace('__SCRIPTS__',()=>js('lens clouds studio')))
emit('plotter.html',read('plotter.html').replace('</script>',()=>read('preset.js')+'\n</script>'))
