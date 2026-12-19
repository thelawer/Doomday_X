const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox']})
 try{
 const p=await b.newPage()
 await p.addScriptTag({content:fs.readFileSync('src/sound.mjs','utf8').replace('export function','function')})
 const result=await p.evaluate(async()=>{
 const hz=32000,ctx=new OfflineAudioContext(2,5*hz*20,hz),bank=createSound(ctx)
 for(let k=0;k<20;k++){
  const start=k*5
  for(let j=0;j<96;j++){
   const u=j/24,at=start+u,l=Math.max(0,Math.min(1,(u-1)*3,(3.6-u)*3))
   bank.motion(k,.82,l,u>2&&u<2.3?.8:0,0,0,Math.max(0,Math.min(1,(u-1)/2.6)),at)
  }
  bank.coast(start+4)
 }
 const buf=await ctx.startRendering(),a=buf.getChannelData(0)
 let peak=0;for(let v of a)peak=Math.max(peak,Math.abs(v))
 function rms(t){let r=0;for(let j=0;j<.27*hz;j++)r+=a[Math.round(t*hz)+j]**2;return Math.sqrt(r/(.27*hz))}
 return {peak,levels:Array.from({length:20},(_,i)=>[.7,1.6,2.03,4.7].map(t=>rms(t+5*i)))}
 })
 assert(result.peak<1)
 for(let [a,b,c,d] of result.levels){assert(b>.005&&b>a&&c>0&&d<.0001,JSON.stringify([a,b,c,d]))}
 console.log("20 motion tracks, peak",result.peak,"Iron Man RMS",result.levels[2])
 }finally{await b.close()}
})()
