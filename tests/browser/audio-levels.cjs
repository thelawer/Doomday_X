const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox']})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:fs.readFileSync('src/sound.mjs','utf8').replace('export function','function')})
  const levels=await page.evaluate(async()=>{
   const render=async(music,effects,name)=>{
    const context=new OfflineAudioContext(2,44100*3,44100),sound=createSound(context)
    sound.levels(music,effects);sound.play(name,0,name==='music'?-11:10,.3,.3)
    const buffer=await context.startRendering(),samples=buffer.getChannelData(0)
    return Math.sqrt(samples.reduce((sum,n)=>sum+n*n,0)/samples.length)
   }
   return {music:await render(1,0,'music'),mutedMusic:await render(0,1,'music'),effects:await render(0,1,'skill0'),mutedEffects:await render(1,0,'skill0')}
  })
  assert.ok(levels.music>.001&&levels.effects>.001)
  assert.ok(levels.mutedMusic<.00001&&levels.mutedEffects<.00001,JSON.stringify(levels))
  console.log('PASS: independent music/effects routing',levels)
  const lanes=await page.evaluate(async()=>{
   const result=[]
   for(const k of [...Array(21).keys(),23,24,25]){
    const ctx=new OfflineAudioContext(2,48000,24000),sound=createSound(ctx)
    sound.play('bossHit',-.68,k,.05)
    sound.play('bossHit',.68,k,1.05)
    const buffer=await ctx.startRendering()
    const power=[0,1].map(ch=>[0,1].map(side=>{
     const samples=buffer.getChannelData(ch).subarray(side*24000+1200,side*24000+9000)
     return samples.reduce((sum,v)=>sum+v*v,0)
    }))
    if(!(power[0][0]>power[1][0]*2&&power[1][1]>power[0][1]*2))throw Error('Unclear lane '+k)
    result.push(k)
   }
   return result.length
  })
  assert.equal(lanes,24)
  console.log('PASS: left and right boss impacts for',lanes,'defenders')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
