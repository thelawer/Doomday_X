const fs=require('fs')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox']})
 const p=await browser.newPage()
 await p.addScriptTag({content:fs.readFileSync('src/sound.mjs','utf8').replace('export function','function')})
 const result=await p.evaluate(async()=>{
 const hz=32000,ctx=new OfflineAudioContext(2,120*hz,hz),bank=createSound(ctx)
 const play=(t,name,pan=0,k=0)=>bank.play(name,pan,k,t)
 for(let t=0;t<20;t++){
 const k=[10,3,5,4,2,0,1,6,7,8,9,11,12,13,14,15,16,17,18,19][t]
 play(t*6,'hero',0,k)
 for(let i=0;i<4;i++)play(t*6+(i+1)*1.2,'skill'+i,0,k)
 }
 const rendered=await ctx.startRendering()
 const out=new Int16Array(rendered.length*2)
 let loudest=0,clipped=0,levels=[]
 for(let i=0;i<rendered.length;i++){
 let bucket=Math.floor(i/(1.2*hz))
 for(let c=0;c<2;c++){
 let v=rendered.getChannelData(c)[i]
 loudest=Math.max(Math.abs(v),loudest);levels[bucket]=(levels[bucket]||0)+v*v/(2*hz)
 if(Math.abs(v)>=1)clipped++
 out[i*2+c]=Math.round(32767*Math.min(1,Math.max(-1,v)))
 }}
 let binary='',bytes=new Uint8Array(out.buffer)
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return {peak:loudest,clipped,levels:levels.map(v=>Math.round(10*Math.log10(v))),pcm:btoa(binary)}
 })
 let {pcm,...report}=result
 console.log(report)
 fs.mkdirSync('dist/audio',{recursive:true})
 fs.writeFileSync('dist/audio/skills.pcm',Buffer.from(pcm,'base64'))
 await browser.close()
 if(report.clipped||report.levels.some(l=>l< -48))process.exit(1)
})().catch(e=>{console.error(e);process.exit(1)})
