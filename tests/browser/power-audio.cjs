const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath()})
 try{
  const page=await browser.newPage(),hz=32000
  for(const file of ['sound.mjs','beats.js'])await page.addScriptTag({content:fs.readFileSync('src/'+file,'utf8').replaceAll('export ','')})
  const cues=await page.evaluate(async hz=>{
   const samples=[]
   for(const bank of [24,25]){
    const names=['step','jump','land','move','warning','strike','hero','music']
    if(bank===24)names.push('webCatch','spiderSense')
    const context=new OfflineAudioContext(2,hz*(names.length+1),hz),sound=createSound(context)
    sound.levels(1,1)
    names.forEach((name,n)=>sound.play(name,0,bank,n,.25,bank))
    sound.motion(bank,1,.4,.2,0,.3,.5,names.length)
    const buffer=await context.startRendering()
    const channel=buffer.getChannelData(0)
    for(let j=0;j<=names.length;j++){
     const energy=channel.subarray(j*hz,(j+1)*hz).reduce((sum,n)=>sum+n*n,0)
     if(!(energy>.001&&Number.isFinite(energy)))throw Error(bank+' silent '+(names[j]||'motion'))
     samples.push(energy)
    }
   }
   return samples
  },hz)
  assert.equal(cues.length,20)
  assert.notEqual(cues[0],cues[11])
  console.log('PASS: movement, warnings, selection, music and web cues',cues.length)
  const result=await page.evaluate(async hz=>{
   const ids=[2,3,4,13,20,21,23,23,24,25],context=new OfflineAudioContext(2,ids.length*12*hz,hz),sound=createSound(context)
   sound.levels(0,1)
   for(const [index,id] of ids.entries())for(let slot=0;slot<4;slot++){
    const [span,contact]=castBeat(id>=24?id-2:id===23?21:id===21?20:id,slot,id===21||index===7)
    sound.play('skill'+slot,0,id,(index*4+slot)*3,span*contact,undefined,id<23,index===7)
    if(id>=23)sound.play('contactHit',0,id,(index*4+slot)*3+span*contact,slot)
   }
   const buffer=await context.startRendering(),pcm=new Int16Array(buffer.length*2),rms=Array(ids.length*4).fill(0)
   let peak=0,clipped=0
   for(let ch=0;ch<2;ch++)for(const [i,value] of buffer.getChannelData(ch).entries()){
    if(!Number.isFinite(value))throw Error('Non-finite audio')
    peak=Math.max(peak,Math.abs(value));if(Math.abs(value)>=1)clipped++
    rms[Math.floor(i/(hz*3))]+=value*value/(hz*6)
    pcm[i*2+ch]=Math.round(Math.max(-1,Math.min(1,value))*32767)
   }
   let binary='';const bytes=new Uint8Array(pcm.buffer)
   for(let j=0;j<bytes.length;j+=16384)binary+=String.fromCharCode(...bytes.subarray(j,j+16384))
   return {data:btoa(binary),peak,clipped,rms:rms.map(Math.sqrt)}
  },hz)
  assert.ok(result.peak<1&&result.clipped===0&&result.rms.every(x=>x>.005))
  const pcm=Buffer.from(result.data,'base64'),header=Buffer.alloc(44)
  header.write('RIFF');header.writeUInt32LE(pcm.length+36,4);header.write('WAVEfmt ',8)
  header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22)
  header.writeUInt32LE(hz,24);header.writeUInt32LE(hz*4,28);header.writeUInt16LE(4,32)
  header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40)
  fs.mkdirSync('dist/power-skills',{recursive:true})
  fs.writeFileSync('dist/power-skills/sound-preview.wav',Buffer.concat([header,pcm]))
  const gambit=pcm.subarray(72*hz*4,96*hz*4)
  header.writeUInt32LE(gambit.length+36,4);header.writeUInt32LE(gambit.length,40)
  fs.writeFileSync('dist/gambit.wav',Buffer.concat([header,gambit]))
  const classic=pcm.subarray(96*hz*4)
  header.writeUInt32LE(classic.length+36,4);header.writeUInt32LE(classic.length,40)
  fs.writeFileSync('dist/classics.wav',Buffer.concat([header,classic]))
  console.log('PASS: 40 skill mixes',{peak:result.peak,clipped:result.clipped,minimumRMS:Math.min(...result.rms)})
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
