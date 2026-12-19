const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath()})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}})
  await page.setContent('<body data-mode="menu"><button style="width:100px;height:50px">Settings</button></body>')
  await page.addScriptTag({content:fs.readFileSync('src/sanctum-effects.js','utf8').replace('export function','function')})
  const result=await page.evaluate(()=>{
   let pending
   Object.defineProperty(performance,'now',{value:()=>12000,configurable:true})
   window.requestAnimationFrame=fn=>{pending=fn;return 1};window.cancelAnimationFrame=()=>{}
   const effects=createSanctumEffects({ambience:true,quality:'high',reduced:false})
   effects.setMode('menu')
   document.querySelector('button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))
   // A RAF timestamp can predate a refresh after synchronous shader work.
   pending(1000)
   const stats=effects.stats();effects.dispose();return stats
  })
  assert.ok(result.clock>=0&&result.draws===2&&result.bursts===1)
  console.log('PASS: delayed animation callbacks cannot create negative gradient radii or burst ages')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
