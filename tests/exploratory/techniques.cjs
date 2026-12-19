const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const profiles=require('../../src/runner-profiles.json')
const ids=[0,1,2,3,4,6,7,8,9,11,12,13,14,15,17,18,19]
const folder='dist/techniques'
const fixture=prepare('technique-preview',`
window.inspectKit=id=>{
 quiet=true
 if(mode!=='gallery')browse(true)
 pick(id)
 const sheet=document.createElement('canvas')
 const stage=$('stage').getBoundingClientRect()
 const w=Math.round(stage.width),h=Math.round(stage.height)
 sheet.width=2*w;sheet.height=2*(h+36)
 const ctx=sheet.getContext('2d',{willReadFrequently:true})
 ctx.fillStyle='#0b1221';ctx.fillRect(0,0,sheet.width,sheet.height)
 ctx.font='bold 16px Manrope, sans-serif'
 const counts=[]
 for(let slot=0;slot<4;slot++){
  $('cards').children[slot].click()
  if(previewIndex!==slot)throw Error('Preview selection mismatch')
  const contact=castBeat(id,slot)[1]
  const elapsedTime=1.91*(contact+.105)
  renderGallery(elapsedTime)
  const stats=showFX.stats()
  if(!stats.finite||stats.overflow||!stats.vertices)throw Error('Invalid geometry '+id+'/'+slot)
  counts.push(stats.vertices)
  const x=(slot%2)*w,y=(slot>>1)*(h+36)
  const scale=R.getPixelRatio()
  ctx.drawImage(R.domElement,stage.x*scale,stage.y*scale,w*scale,h*scale,x,y,w,h)
  ctx.fillStyle='#fbda85';ctx.fillText('QEFR'[slot],x+15,y+h+23)
  ctx.fillStyle='#e3f6ff';ctx.fillText(profileFor(id,false).skills[slot].title,x+47,y+h+23,w-55)
 }
 return {counts,image:sheet.toDataURL('image/jpeg',.94).split(',')[1]}
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--disable-accelerated-2d-canvas']})
 try{
  fs.mkdirSync(folder,{recursive:true})
  const page=await browser.newPage({viewport:{width:940,height:520},offline:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text())})
  await page.goto(fixture.url,{timeout:120000})
  await page.evaluate(()=>document.fonts.ready)
  let count=0
  for(const id of ids){
   const {counts,image}=await page.evaluate(i=>inspectKit(i),id)
   assert.equal(counts.length,4)
   fs.writeFileSync(folder+'/'+id+'.jpg',Buffer.from(image,'base64'))
   count+=counts.length
   console.log(profiles[id+(id>5)].name,count)
  }
  assert.equal(count,68)
  assert.deepEqual(errors,[])
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(err=>{console.error(err);process.exitCode=1})
