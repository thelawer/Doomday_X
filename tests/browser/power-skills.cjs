const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const fixture=prepare('power-skills',`
window.powerSelect=(id,dark=false)=>{
 quiet=true;settings.quality='high';settings.readable=true;applySettings()
 if(mode!=='gallery')browse(true)
 pick(id);previewVoid=dark;bosses[id].setForm?.(dark);renderCards()
 introTime=3;studioTime=1.4;spin=0;renderGallery(0)
}
window.powerFrame=(phase)=>{
 let low=0,high=1
 for(let j=0;j<35;j++){const mid=(low+high)/2;if(poseTime(mid,previewContact)<phase)low=mid;else high=mid}
 const seconds=1.91*(low+high)/2,step=seconds/18
 const render=R.render
 R.render=()=>{}
 try{for(let j=0;j<17;j++)renderGallery(step)}finally{R.render=render}
 renderGallery(step)
 const rig=bosses[selected].model||bosses[selected]
 let finite=true;rig.root.traverse(o=>finite=finite&&o.matrixWorld.elements.every(Number.isFinite))
 return {index:previewIndex,finite,stats:showFX.stats(),dark:previewVoid}
}
window.powerCombat=(id,slot,dark,calm)=>{
 modeSet('menu');selectHero(id);practice=3;quiet=true;start();reduced=calm
 const step=()=>{t+=1/60;lane=events[0].safe;update(1/60);particleStep(1/60)}
 for(let j=0;j<216;j++)step()
 if(dark){changeForm(true);mastery.stability=6}
 cast(slot,false)
 for(let j=0;j<16;j++)step()
 draw(1/60);display()
 return {player,slot:lastSkill,stats:fx.stats()}
}
`)
const heroes=[[2,'Iron Man'],[3,'Hulk'],[4,'Thor'],[13,'Knull'],[20,'Sentry'],[20,'The Void',true]]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1200,height:860}}),errors=[],shots=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{let seed=41;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestIdleCallback=()=>0})
  await page.goto(fixture.url)
  fs.mkdirSync('dist/power-skills',{recursive:true})
  for(const [id,name,dark=false] of heroes)for(let slot=0;slot<4;slot++){
   await page.evaluate(args=>powerSelect(...args),[id,dark])
   await page.keyboard.press('QEFR'[slot])
   const result=await page.evaluate(()=>powerFrame(.39))
   assert.equal(result.index,slot,name+' keyboard cast')
   assert.ok(result.finite&&result.stats.finite&&!result.stats.overflow&&result.stats.vertices>0,JSON.stringify({name,slot,result}))
   const shot=await page.locator('#stage').screenshot({path:'dist/power-skills/'+name.replaceAll(' ','-')+'-'+slot+'.png'})
   shots.push({name:name+' / '+'QEFR'[slot],data:shot.toString('base64')})
  }
  const desktop=shots.length
  const phases=[]
  for(const [id,name] of heroes.slice(0,5))for(const phase of [.17,.36,.57,.78]){
   await page.evaluate(id=>powerSelect(id),id)
   await page.keyboard.press('R')
   const result=await page.evaluate(phase=>powerFrame(phase),phase)
   assert.ok(result.finite&&result.stats.finite&&!result.stats.overflow)
   const shot=await page.locator('#stage').screenshot()
   phases.push({name:name+' / '+phase,data:shot.toString('base64')})
  }
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  mobile.on('pageerror',e=>errors.push(e.message))
  await mobile.goto(fixture.url)
  for(const width of [390,320]){
   await mobile.setViewportSize({width,height:844})
   for(const [id,name,dark=false] of heroes)for(let slot=0;slot<4;slot++){
    await mobile.evaluate(args=>powerSelect(...args),[id,dark])
    await mobile.locator('#cards > div').nth(slot).tap({force:true})
    const result=await mobile.evaluate(()=>powerFrame(.39))
    assert.equal(result.index,slot,name+' touch cast')
    assert.ok(result.finite&&result.stats.finite&&!result.stats.overflow&&result.stats.vertices>0)
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width)
   }
  }
  await page.setViewportSize({width:1200,height:860})
  for(const calm of [false,true])for(const [id,name,dark=false] of heroes)for(let slot=0;slot<4;slot++){
   const result=await page.evaluate(args=>powerCombat(...args),[id,slot,dark,calm])
   assert.equal(result.player,id);assert.equal(result.slot,slot,name+' combat cast')
   assert.ok(result.stats.finite&&!result.stats.overflow,JSON.stringify(result))
  }
  assert.deepEqual(errors,[])
  // A contact sheet is review evidence, not an automatically approved baseline.
  const sheet=await browser.newPage({viewport:{width:1120,height:1580},deviceScaleFactor:1})
  for(const [name,frames] of [['contact-sheet',shots],['ultimate-beats',phases]]){
   await sheet.setContent('<body style="margin:0;background:#080d10;color:#eee;font:14px Arial;display:grid;grid-template-columns:repeat(4,1fr)">'+frames.map(s=>'<figure style="margin:5px"><figcaption>'+s.name+'</figcaption><img style="width:100%;height:225px;object-fit:contain" src="data:image/png;base64,'+s.data+'"></figure>').join('')+'</body>')
   await sheet.screenshot({path:'dist/power-skills/'+name+'.png',fullPage:true})
  }
  console.log('PASS:',desktop,'desktop casts, 20 ultimate beats, 48 touch casts, 48 combat/reduced-motion casts; no browser errors')
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(error=>{console.error(error);process.exitCode=1})
