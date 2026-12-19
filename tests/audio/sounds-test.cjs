const fs=require('fs'), {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox']})
 try{
 const page=await b.newPage()
 await page.addScriptTag({content:fs.readFileSync('src/sound.mjs','utf8').replace('export function','function')})
 const test=await page.evaluate(async()=>{
 const keys=['hero','skill0','skill1','skill2','skill3','step','move','jump','land','entry','warning','strike','bossHit','music']
 const hz=24000,sec=2
 let report=[]
 for(let k=0;k<21;k++){
 const ctx=new OfflineAudioContext(2,sec*hz*keys.length,hz),s=createSound(ctx)
 keys.forEach((key,i)=>s.play(key,key==='music'?0:.31,k,i*sec))
 const buf=await ctx.startRendering(),data=buf.getChannelData(0)
 for(let i=0;i<keys.length;i++){
 let a=0
 for(let j=0;j<hz*.24;j++)a=Math.max(a,Math.abs(data[i*sec*hz+j]))
 report.push([k,keys[i],a])
 }
 }
 return report
 })
 for(const r of test)assert.ok(r[2]>.001&&r[2]<1,JSON.stringify(r))
 console.log(test.length,'audible events, max',Math.max(...test.map(v=>v[2])))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
