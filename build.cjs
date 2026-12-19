const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),data=f=>fs.readFileSync(f).toString('base64')
const dep=fs.existsSync('node_modules/three')?'node_modules/':'../node_modules/'
let code=require('esbuild').buildSync({entryPoints:['src/runner.js'],write:false,bundle:true,minify:true,legalComments:"inline"}).outputFiles[0].text
let html=read('index.html').replace('VICTORDATA',data('assets/victor.webp')).replace('GAMECODE',()=>code.replaceAll('</script','<\\/script')).replace('SKYDATA',data('assets/sky.jpg'))
html=html.replace('FONTFACES',require('./tools/font-faces.cjs')(dep))
for(const [key,file] of [['DOOMTHRONEDATA','doom-throne.webp'],['DOOMCATHEDRALDATA','doom-cathedral.webp'],['DOOMGLASSDATA','doom-stained-glass.webp'],['DOOMLEGACYDATA','doom-legacy.webp']])html=html.replaceAll(key,data('assets/'+file))
fs.writeFileSync('Crownfall-Nexus.html',html+'\n<!--\n'+['three','@fontsource/cinzel','@fontsource/manrope'].map(n=>read(dep+''+n+'/LICENSE')).join('\n')+'\n-->')
