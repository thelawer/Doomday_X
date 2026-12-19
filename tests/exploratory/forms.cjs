const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const code=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
window.probe=(id,slot,game,dark)=>{
 quiet=true
 if(game){
  modeSet('menu');theme=0;selectHero(id);practice=3;start()
  const step=()=>{t+=1/60;lane=events[0].safe;update(1/60)}
  for(let j=0;j<216;j++)step()
  if(dark){
   if(id===5)switchSorcery(true)
   else {changeForm(true);mastery.stability=6}
  }
  if(slot>=0)cast(slot,false)
  for(let j=0;j<12;j++)step()
  draw(.016);display()
  return [player,slot,lastSkill,id===5?mastery.corrupt:voidForm,fx.stats()]
 }
 if(mode!=='gallery')browse(true)
 pick(id);introTime=3;studioTime=1.41;spin=0
 if(dark){
  previewVoid=true;bosses[id].setForm(true);renderCards()
 }
 if(slot>=0)previewSkill(slot)
 renderGallery(slot>=0?1.91*previewContact+.054:.016)
 return [selected,slot,previewIndex,previewVoid,showFX.stats()]
}
`
const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()+'/src'},bundle:true,minify:true,write:false}).outputFiles[0].text
fs.mkdirSync('dist',{recursive:true})
const file=process.cwd()+'/dist/forms-check.html'
fs.writeFileSync(file,fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+js.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1220,height:800}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 p.setDefaultTimeout(120000);await p.goto('file://'+file)
 for(const game of [false,true])for(const [id,dark,name] of [[5,true,'darkhold'],[20,true,'void'],[20,false,'solar']]){
  for(const slot of (game?[0,1,2,3]:[-1,0,1,2,3])){
   const args=[id,slot,game,dark]
   const info=await p.evaluate(args=>probe(...args),args)
   assert.deepEqual(errors,[])
   assert.ok(info[4].finite&&!info[4].overflow&&info[0]===id&&info[2]===slot,JSON.stringify({args,info}))
   if(id===20)assert.equal(info[3],slot===3?!dark:dark)
   else if(slot!==3)assert.equal(info[3],true)
   const label=name+'-'+(game?'run-':'')+(slot<0?'idle':'QEFR'[slot])
   console.log(label,info[4].vertices)
   if(!process.env.SKIP_SHOTS)await p.screenshot({path:'dist/'+label+'.png',clip:{x:0,y:0,width:game?1220:650,height:800}})
  }
 }
 assert.deepEqual(errors,[])
 }finally{await b.close();fs.unlinkSync(file)}
})().catch(e=>{console.error(e);process.exitCode=1})
