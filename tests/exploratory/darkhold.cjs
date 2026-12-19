// Exercise the selection UI at exact animation times, including a narrow phone.
const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const src=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
window.rotateStage=()=>{spin=Math.PI}
window.checkStage=(dt,age)=>{
 if(age!=null)studioTime=introTime=age
 renderGallery(dt)
 const b=bosses[selected],rig=b.model||b
 const e=studio.children.find(x=>x.renderOrder===8&&x.geometry?.attributes.tint)
 const g=e.geometry,arr=g.attributes.position.data.array
 const gl=R.getContext(),pixels=new Uint8Array(64*64*4)
 const view=$('stage').getBoundingClientRect(),scale=R.getPixelRatio()
 gl.readPixels(Math.floor((view.x+view.width/2)*scale)-32,Math.floor((innerHeight-view.y-view.height/2)*scale)-32,64,64,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 if(!pixels.some((v,i)=>i%4!==3&&v>30)) throw Error('Blank stage for '+selected)
 const head=rig.head.getWorldPosition(new T.Vector3()).project(studioCam)
 const extra=showFX.stats()
 const bad=!extra.finite||extra.overflow||!arr.slice(0,g.drawRange.count*6).every(Number.isFinite)
 const rect=$('stage').getBoundingClientRect()
 const inside=['portrait','inspect','replay'].every(id=>{
 const el=$(id).getBoundingClientRect()
 return el.left>=0&&el.right<=innerWidth&&el.bottom<=$('roster').getBoundingClientRect().top+1||rect.width<innerWidth*.75&&el.right<=rect.right})
 return {id:selected,spin,bad,n:g.drawRange.count/6,inside,age:introTime,zoom:portraitMix,y:head.y}
}
`
const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true}).outputFiles[0].text
const path=process.cwd()+'/darkhold-check.html'
fs.writeFileSync(path,fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+code.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto('file://'+path)
 const snap=n=>p.screenshot({path:'dist/'+n+'.jpg',quality:94})
 await p.tap('#heroPick')
 await p.tap('[data-i="5"]')
 await p.evaluate(()=>checkStage(.6,2))
 await snap('normal-phone')
 await p.tap('#formToggle')
 await p.evaluate(()=>checkStage(.2,2))
 await snap('dark-phone')
 for(const width of [320,768,1280]){
  await p.setViewportSize({width,height:width===320?700:800})
  await p.evaluate(()=>{window.dispatchEvent(new Event("resize"));checkStage(.4,2)})
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  if(width===1280)await snap('dark-form')
  for(let i=0;i<4;i++){
   const frame=await p.evaluate(i=>{
    const card=document.querySelector('#cards').children[i]
    card.click()
    checkStage(.25);return checkStage(.39)
   },i)
   assert.ok(!frame.bad&&frame.n>0,JSON.stringify(frame))
   if(width===1280)await snap('dark-'+i)
  }
 }
 await p.click('#formToggle')
 await p.evaluate(()=>checkStage(.25,2))
 await snap('normal-form')
 const icons=await p.evaluate(()=>{
  const paths=[]
  for(let k=0;k<21;k++){
   document.querySelector('[data-i="'+k+'"]').click()
   for(const alt of [false,true]){
    if(alt){
     if(![5,20].includes(k))continue
     document.getElementById('formToggle').click()
    }
    for(const card of document.getElementById('cards').children){
     const path=card.querySelector('svg path:last-child')
     if(!path?.getTotalLength())throw Error('Missing icon '+k)
     paths.push(path.getAttribute('d'))
    }
   }
  }
  return paths
 })
 assert.equal(icons.length,92)
 assert.equal(new Set(icons).size,92)
 console.log('Icons',icons.length,'distinct',new Set(icons).size,errors)
 assert.deepEqual(errors,[])
 await b.close();fs.unlinkSync(path)
})().catch(e=>{console.error(e);process.exit(1)})
