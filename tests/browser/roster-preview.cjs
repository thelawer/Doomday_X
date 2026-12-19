const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const {prepare}=require('../harness.cjs')
const fixture=prepare('roster-preview-'+process.pid,`
window.captureCast=async (bank,slot)=>{
 const id=bank>=25?bank-3:bank>=23?21:bank===22?5:Math.min(bank,20)
 const alt=[21,22,24].includes(bank)
 quiet=true
 if(mode!=='gallery'){resize();modeSet('menu');browse(true)}
 pick(id);stopCombo();introTime=3;spin=0;studioTime=1
 previewVoid=alt
 if(alt&&id!==21)bosses[id].setForm(true)
 const move=activeKit(id,alt)[slot],word=skillText(id,slot,alt)
 $('stage').style.cssText='position:fixed!important;inset:0!important;width:420px!important;height:440px!important;transform:none!important'
 R.setPixelRatio(1);R.setSize(innerWidth,innerHeight)
 previewSkill(slot)
 const at=previewContact*1.91
 renderGallery(at+.112)
 const stats=showFX.stats()
 if(!stats.finite||stats.overflow)throw Error('Geometry '+bank+'/'+slot)
 const canvas=document.createElement('canvas')
 canvas.width=420;canvas.height=440
 const box=$('stage').getBoundingClientRect()
 canvas.getContext('2d').drawImage(R.domElement,box.x,box.y,box.width,box.height,0,0,420,440)
 const image=canvas.toDataURL('image/jpeg',.94).split(',')[1]
 const hz=24000,context=new OfflineAudioContext(2,3*hz,hz),score=createSound(context)
 score.levels(0,1)
 score.play('skill'+slot,0,bank===24?23:bank===25?24:bank===26?25:bank,0,at,undefined,true,bank===24)
 const audio=await context.startRendering(),pcm=new Int16Array(6*hz)
 let energy=0,peak=0
 for(let ch=0;ch<2;ch++)audio.getChannelData(ch).forEach((v,n)=>{
  peak=Math.max(peak,Math.abs(v));energy+=v*v;pcm[2*n+ch]=Math.round(v*32767)
 })
 const rms=Math.sqrt(energy/pcm.length)
 if(!(peak<1&&rms>.003))throw Error('Mix '+bank+'/'+slot+' '+peak+' '+rms)
 let data=''
 const bytes=new Uint8Array(pcm.buffer)
 for(let j=0;j<bytes.length;j+=16384)data+=String.fromCharCode(...bytes.subarray(j,j+16384))
 return {image,sound:btoa(data),peak,rms,bank,slot,hero:kits[id].name,title:word.name,description:word.text,name:move.name}
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const dir='dist/roster',report=[],errors=[]
 try{
  fs.mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:900,height:620}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  await page.goto(fixture.url,{timeout:120000})
  for(let bank=0;bank<27;bank++){
   for(let slot=0;slot<4;slot++){
    const {image,sound,...row}=await page.evaluate(a=>captureCast(...a),[bank,slot])
    assert.ok(row.title&&row.name&&row.description)
    const file=dir+'/'+bank+'-'+slot
    fs.writeFileSync(file+'.jpg',Buffer.from(image,'base64'))
    const pcm=Buffer.from(sound,'base64'),header=Buffer.alloc(44)
    header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8)
    header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22)
    header.writeUInt32LE(24000,24);header.writeUInt32LE(96000,28);header.writeUInt16LE(4,32)
    header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40)
    fs.writeFileSync(file+'.wav',Buffer.concat([header,pcm]))
    report.push(row)
   }
   console.log(bank,report.at(-1).hero)
   assert.deepEqual(errors,[])
  }
  fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2))
  console.log('PASS',report.length,Math.max(...report.map(r=>r.peak)),Math.min(...report.map(r=>r.rms)))
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(e=>{console.error(e);process.exitCode=1})
