const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright')
const {prepare}=require('../harness.cjs')
const fixture=prepare('orbit-check',`
window.orbitFrame=(id,slot,angle)=>{
 quiet=true
 if(mode!=='gallery'){resize();modeSet('menu');browse(true)}
 pick(id);stopCombo();introTime=3;studioTime=1;spin=angle
 $('stage').style.cssText='position:fixed!important;inset:0!important;width:384px!important;height:420px!important;transform:none!important'
 R.setPixelRatio(1);R.setSize(innerWidth,innerHeight)
 previewSkill(slot)
 renderGallery(1.91*previewContact+.137)
 const stats=showFX.stats()
 if(!stats.finite||stats.overflow)throw Error('Invalid cast geometry')
 const out=document.createElement('canvas')
 out.width=384;out.height=420
 const g=out.getContext('2d')
 g.drawImage(R.domElement,0,0,384,420,0,0,384,420)
 const pixels=g.getImageData(0,0,384,420).data
 let lit=0
 for(let i=0;i<pixels.length;i+=16)if(pixels[i]+pixels[i+1]+pixels[i+2]>395)lit++
 if(lit<12||lit>36000)throw Error('Visibility '+id+' '+slot+' '+lit)
 return {image:out.toDataURL('image/jpeg',.94).split(',')[1],camera:studioCam.position.toArray(),
  position:(bosses[id].model||bosses[id]).head.getWorldPosition(new T.Vector3()).toArray()}
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:800,height:540}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(fixture.url,{timeout:120000})
  fs.mkdirSync('dist/orbit',{recursive:true})
  for(const id of [23,22,2,...Array.from({length:22},(_,j)=>j).filter(j=>j!==2)]){
   const slot=id===22?2:id===23?0:3
   const shots=[]
   for(const angle of [0,1.43,2.84]){
    const frame=await page.evaluate(a=>orbitFrame(...a),[id,slot,angle])
    if(shots.length){
     assert.notDeepEqual(frame.camera,shots[0].camera)
     assert.notEqual(frame.image,shots[0].image)
     assert.ok(frame.position.every((v,i)=>Math.abs(v-shots[0].position[i])<.001),'orbit displaced the hero '+id)
    }
    fs.writeFileSync('dist/orbit/'+id+'-'+shots.length+'.jpg',Buffer.from(frame.image,'base64'))
    shots.push(frame)
   }
   assert.deepEqual(errors,[])
   console.log('Orbit',id)
  }
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(e=>{console.error(e);process.exitCode=1})
