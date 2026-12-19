// Deterministic gallery playback with real poses and effects. Skip GPU work on intermediate frames.
const fs=require('fs'),{chromium}=require('playwright')
const src=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
window.checkCombo=()=>{
 const render=R.render;R.render=()=>{}
 const ok=(v,m)=>{if(!v)throw Error(m+' '+selected+' '+demoTime)}
 const original=player
 for(let profile=0;profile<23;profile++){
  const k=profile===22?5:profile===21?20:profile
  const sequence=profile===22?'FQEQR':comboKeys[profile]
  pick(k)
  if(profile>=21){
   previewVoid=true
   bosses[k].setForm(true)
   renderCards()
  }
  $('demoCombo').click()
  ok(demoTime===0,'start')
  let seen=[]
  for(let n=0;n<(sequence.length===5?120:100);n++){
   renderGallery(.1)
   if(n===7)ok(previewIndex===-1,'stride')
   if([23,43,62,82,101].includes(n)){
    seen.push('QEFR'[previewIndex])
    ok(demoKeys===seen.join(''),'linked poses')
   }
   const stat=showFX.stats()
   ok(stat.finite&&!stat.overflow,'vfx')
   const r=bosses[k].model||bosses[k]
   ok(r.head.matrixWorld.elements.every(Number.isFinite),'pose')
  }
  ok(seen.join('')===sequence,'sequence '+seen)
  ok(demoTime<0&&previewIndex===-1&&player===original,'cleanup')
  $('demoCombo').click();renderGallery(.13);$('cards').children[1].click()
  ok(demoTime===-1&&previewIndex===1&&!demoKeys,'interrupt')
 }
 pick(2);R.render=render
}
window.pulseStep=dt=>renderGallery(dt)
`
const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},write:false,bundle:true,minify:true}).outputFiles[0].text
const dst=process.cwd()+'/preview-test.html'
fs.writeFileSync(dst,fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+code.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
let errors=[]
p.on('pageerror',e=>errors.push(e.message));await p.goto('file://'+dst)
await p.tap('#heroPick');await p.evaluate(()=>checkCombo())
await p.tap('#demoCombo');await p.evaluate(()=>{pulseStep(.68);pulseStep(.14)})
await p.screenshot({path:'dist/captures/combo-test/demo-stage.jpg'})
await p.tap('#demoCombo')
for(let [width,height] of [[320,680],[390,844],[844,390],[1152,648]]){
 await p.setViewportSize({width,height})
 let box=await p.evaluate(()=>{
 const a=document.querySelector('#lens').getBoundingClientRect(),b=document.querySelector('#roster').getBoundingClientRect()
 return [a.left,a.right,a.bottom,b.top,b.left]
 })
 console.log(width,box)
 if(box[0]<0||box[1]>width||box[2]>box[3]&&box[1]>box[4])throw Error('controls overlap')
}
if(errors.length)throw Error(errors.join(' ').slice(0,400))
console.log('23 timelines, 2320 frames, interruptions and controls passed')
}finally{await b.close();fs.rmSync(dst)}
})().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1})
