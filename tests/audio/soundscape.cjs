const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath()})
 try{
  const p=await browser.newPage(),hz=44100
  await p.addScriptTag({content:fs.readFileSync('src/sound.mjs','utf8').replace('export function','function')})
  const {data,peak,levels}=await p.evaluate(async hz=>{
   const ctx=new OfflineAudioContext(2,42*hz,hz),s=createSound(ctx)
   const monsters=['crawler','brute','wisp','mimic','fiend','wyvern','drone']
   for(let i=0;i<10;i++){
    const t=i*4,boss=i>=5,k=[12,11,4,10,5,19,14,2,20,9][i]
    s.realm(i)
    const interval=boss?.299:.408
    for(let j=0;j*interval<3.95;j++)s.play('music',j,boss?k:-1,t+j*interval,interval)
    s.play('step',-.33,k,t+.18)
    s.play('move',.32,k,t+.42)
    s.play(monsters[i%7],.5,k,t+.77)
    s.play('skill'+(i%4),-.2,k,t+1.31)
    s.play(i%2?'block':'land',.2,k,t+2.22)
    s.play('skill'+((i+2)%4),.12,k,t+2.76)
    s.play(i%2?'wall':'strike',-.18,k,t+3.33)
   }
   const result=await ctx.startRendering(),pcm=new Int16Array(result.length*2),levels=Array(10).fill(0)
   let peak=0,data=''
   for(let ch=0;ch<2;ch++){
    const samples=result.getChannelData(ch)
    for(let j=0;j<samples.length;j++){
     const v=samples[j]
     peak=Math.max(peak,Math.abs(v))
     if(j<40*hz)levels[Math.floor(j/(4*hz))]+=v*v/(hz*8)
     pcm[j*2+ch]=Math.round(v*32767)
    }
   }
   const bytes=new Uint8Array(pcm.buffer)
   for(let j=0;j<bytes.length;j+=16384)data+=String.fromCharCode(...bytes.subarray(j,j+16384))
   return {data:btoa(data),peak,levels:levels.map(Math.sqrt)}
  },hz)
  console.log({peak,levels})
  assert.ok(peak<1&&levels.every(x=>x>.005))
  const pcm=Buffer.from(data,'base64'),header=Buffer.alloc(44)
  header.write('RIFF');header.writeUInt32LE(pcm.length+36,4);header.write('WAVEfmt ',8)
  header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22)
  header.writeUInt32LE(hz,24);header.writeUInt32LE(4*hz,28);header.writeUInt16LE(4,32)
  header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40)
  fs.mkdirSync('dist/audio',{recursive:true})
  fs.writeFileSync('dist/audio/Crownfall-soundscape.wav',Buffer.concat([header,pcm]))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
