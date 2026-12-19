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
const path=process.cwd()+'/gallery-check.html'
fs.writeFileSync(path,fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+code.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto('file://'+path)
 const snap=n=>p.screenshot({path:'dist/captures/gallery/'+n+'.jpg',quality:94})
 await p.tap('#heroPick')
 for(const k of [10,4,2,6,8,3,5,7,9,1,0,11,12,13,14,15,16,17,18,19,20]){
 const stats=await p.evaluate(k=>{document.querySelector('[data-i="'+k+'"]').click();return checkStage(.03,.71)},k)
 assert.ok(!stats.bad&&stats.inside&&stats.id===k&&stats.n>35,JSON.stringify(stats))
 if(k>=11)await snap("phone"+k)
 if(k===5)await snap('phoneHands')
 }
 console.log('21 entrances passed')
 for(let k=0;k<=20;k++){
 await p.tap('[data-i="'+k+'"]')
 for(let j=0;j<4;j++){
 await p.locator('#cards > div').nth(j).tap()
 const frame=await p.evaluate(()=>{checkStage(.25);return checkStage(.08)})
 assert.ok(frame.id===k&&frame.n>4&&!frame.bad&&frame.inside)
 assert.equal(await p.locator('#cards > .playing').count(),1)
 }
 }
 console.log('84 skill previews by touch passed')
 await p.evaluate(()=>rotateStage())
 await p.tap('#portrait')
 assert.equal((await p.evaluate(()=>checkStage(.03))).spin,0)
 for(const k of [5,3,6,4,0,2,1,7,8,9,10,11,12,13,14,15,16,17,18,19,20]){
 const stats=await p.evaluate(k=>{document.querySelector('[data-i="'+k+'"]').click();return checkStage(.65,1.51)},k)
 assert.ok(stats.zoom>.96&&Math.abs(stats.y)<.08&&!stats.bad,JSON.stringify(stats))
 if(k>=18)await snap("portrait"+k);if(k===4)await snap('phonePortrait')
 }
 console.log('21 portraits passed')
 await p.evaluate(()=>rotateStage())
 await p.tap('#replay')
 const stats=await p.evaluate(()=>checkStage(.21))
 assert.ok(stats.spin===0&&stats.age<.3&&stats.n>35&&stats.zoom<.14)
 await p.tap('#language');await p.setViewportSize({width:1200,height:700})
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
 await p.evaluate(()=>{document.querySelector('[data-i="6"]').click();checkStage(.1,.72)})
 await snap('gauntlet')
 await p.click('#back');await p.click('#galleryButton')
 const boss=await p.evaluate(()=>{document.querySelector('[data-i="4"]').click();return checkStage(.2,.63)})
 assert.ok(boss.n>35&&!boss.bad&&boss.inside)
 await snap('storm')
 assert.deepEqual(errors,[]);console.log('Replay, boss preview, VI/EN passed')
 await b.close();fs.rmSync(path)
})().catch(e=>{console.error(e.message.slice(0,450));process.exit(1)})
