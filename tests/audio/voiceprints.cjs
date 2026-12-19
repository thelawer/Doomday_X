const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath()})
 try{
  const page=await browser.newPage()
  for(const file of ['sound.mjs','beats.js'])await page.addScriptTag({content:fs.readFileSync('src/'+file,'utf8').replaceAll('export ','')})
  const report=await page.evaluate(async()=>{
   const signatures=[],hz=16000
   let peak=0,quietest=1
   for(let id=0;id<23;id++){
    // Identical noise inputs for each hero. Compare band energy over time,
    // independent of level, stereo position and sample-by-sample phase.
    let seed=75
    Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
    const ctx=new OfflineAudioContext(1,12*hz,hz),sound=createSound(ctx)
    for(let i=0;i<4;i++){
     const [life,hit]=castBeat(id===22?5:Math.min(id,20),i,id>=21)
     sound.play('skill'+i,0,id,i*3,life*hit)
    }
    const data=(await ctx.startRendering()).getChannelData(0)
    for(let i=0;i<4;i++){
     const energy=[],filters=[90,260,800,2100,4800].map(f=>1-Math.exp(-2*Math.PI*f/hz))
     const state=filters.map(()=>0)
     let sum=0
     for(let window=0;window<40;window++){
      const bands=[0,0,0,0,0,0]
      for(let n=0;n<800;n++){
       const sample=data[i*hz*3+window*800+n]
       peak=Math.max(peak,Math.abs(sample));sum+=sample*sample
       let previous=0
       for(let j=0;j<5;j++){
        state[j]+=filters[j]*(sample-state[j])
        bands[j]+=(state[j]-previous)**2;previous=state[j]
       }
       bands[5]+=(sample-previous)**2
      }
      energy.push(...bands.map(Math.sqrt))
     }
     quietest=Math.min(quietest,Math.sqrt(sum/(2*hz)))
     const norm=Math.hypot(...energy)
     signatures.push(energy.map(x=>x/norm))
    }
   }
   let highest=0,pair=[],pairs=0
   for(let i=0;i<signatures.length;i++)for(let j=0;j<i;j++){
    const similarity=signatures[i].reduce((s,v,k)=>s+v*signatures[j][k],0)
    pairs++
    if(similarity>highest){highest=similarity;pair=[j,i].map(n=>[n>>2,'QEFR'[n%4]])}
   }
   return {pairs,peak,quietest,highest,pair}
  })
  console.log(report)
  assert.ok(report.peak<1&&report.quietest>.001&&report.highest<.98&&report.pairs===4186)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
