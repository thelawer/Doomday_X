const fs=require('node:fs'),path=require('node:path')
exports.prepare=(name,extra)=>{
 fs.mkdirSync('dist',{recursive:true})
 const source=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+'\n'+extra
 let code=require('esbuild').buildSync({stdin:{contents:source,resolveDir:path.join(process.cwd(),'src')},bundle:true,minify:true,write:false}).outputFiles[0].text
 for(const [key,file] of [['DOOMTHRONEDATA','doom-throne.webp'],['DOOMCATHEDRALDATA','doom-cathedral.webp'],['DOOMGLASSDATA','doom-stained-glass.webp'],['DOOMLEGACYDATA','doom-legacy.webp']])code=code.replaceAll(key,fs.readFileSync(path.join('assets',file)).toString('base64'))
 const html=fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+code.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>'
 const file=path.join(process.cwd(),'dist',name+'.html');fs.writeFileSync(file,html)
 return {file,url:'file:///'+file.replaceAll('\\','/')}
}
