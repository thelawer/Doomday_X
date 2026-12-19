// A separate benchmark so CI does not need to expose a physical GPU.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const fixture=prepare('runner-performance',`
window.runProfile=async(quality,n)=>{
 const gl=R.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 const renderer=gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
 modeSet('menu');selectHero(5);quiet=true;practice=0;settings.quality=quality;applySettings();start()
 nextBoss=Infinity;warden=0;bossMax=bossLife=10000;bossLimit=bossTimer=500
 R.info.autoReset=false
 const frameDurations=[],cpu=[],calls=[],triangles=[],vertices=[]
 const quant=(list,p)=>+list.slice().sort((a,b)=>a-b)[Math.floor(p*list.length)].toFixed(2)
 let last=0
 for(let j=-36;j<n;j++){
  const ts=await new Promise(requestAnimationFrame)
  const ms=ts-last;last=ts
  const begin=performance.now()
  if(j===0){energy=3;cast(3);cast(0,true);cast(1)}
  if(j===60){cast(2);move(1)}
  if(j===90)jump()
  const dt=Math.min(.22,Math.max(.001,ms/1000))
  t+=dt
  const count=dt<=.035?1:Math.min(8,Math.ceil(dt/.0166))
  for(let k=0;k<count;k++)update(dt/count)
  health=maxHP
  R.info.reset()
  display();draw(dt)
  if(j<0)continue
  frameDurations.push(ms);cpu.push(performance.now()-begin)
  calls.push(R.info.render.calls);triangles.push(R.info.render.triangles)
  vertices.push(fx.stats().vertices)
  if(mode!=='play'||gl.isContextLost())throw Error(JSON.stringify({mode,elapsed,j,lost:gl.isContextLost(),bossLife}))
 }
 return {quality,renderer,n,width:innerWidth,height:innerHeight,fps:+(n*1000/frameDurations.reduce((a,b)=>a+b,0)).toFixed(2),
  frameP50:quant(frameDurations,.5),frameP95:quant(frameDurations,.95),submitP50:quant(cpu,.5),
  callsP50:quant(calls,.5),trianglesP50:quant(triangles,.5),maxFX:Math.max(...vertices),
  memory:{...R.info.memory},frameDurations:frameDurations.map(x=>+x.toFixed(2))}
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath()})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],report=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text().slice(0,500))})
  await page.addInitScript(()=>{let seed=74;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestIdleCallback=()=>0})
  await page.goto(fixture.url,{timeout:120000})
  fs.mkdirSync('dist/runner-03',{recursive:true})
  for(const tier of ['high','medium','low']){
   const entry=await page.evaluate(level=>runProfile(level,120),tier)
   assert.ok(entry.fps>0&&entry.callsP50>0&&entry.maxFX>0)
   const {frameDurations,...summary}=entry
   console.log(summary)
   report.push(entry)
   await page.screenshot({path:'dist/runner-03/gpu-'+tier+'.png'})
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync('dist/runner-03/native.json',JSON.stringify(report,null,2))
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(e=>{console.error(e);process.exitCode=1})
