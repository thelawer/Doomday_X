const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const fixture=prepare('interface-effects-check',`
window.interfaceQA={
 stats:()=>outsideEffects.stats(),
 combat(){modeSet('menu');practice=-1;start();return outsideEffects.stats()},
 menu(){modeSet('menu')},
 reduced(value){settings.reduced=value;applySettings()},
 ambience(value){settings.ambience=value;applySettings()},
 preview(){renderGallery(.18)}
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  // Isolate the interface animation budget from background WebGL shader compilation.
  await page.addInitScript(()=>{window.requestIdleCallback=()=>0})
  await page.goto(fixture.url);await page.evaluate(()=>document.fonts.ready)
  await page.addStyleTag({content:'#art .dial{animation-play-state:paused!important}'})
  await page.screenshot({path:'dist/ui/doom-home-desktop.png'})
  assert.equal(await page.locator('#doomAtmosphere').isVisible(),true)
  const before=await page.evaluate(()=>({at:performance.now(),...interfaceQA.stats()}))
  await page.waitForTimeout(1100)
  const after=await page.evaluate(()=>({at:performance.now(),...interfaceQA.stats()}))
  const fps=(after.draws-before.draws)*1000/(after.at-before.at)
  assert.ok(fps>0&&fps<=35,JSON.stringify({fps,before,after}))
  assert.ok(after.canvasPixels<=620000)
  const painted=await page.locator('#doomAtmosphere').evaluate(canvas=>{const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;let count=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>20)count++;return count})
  assert.ok(painted>1000,'The atmospheric canvas must paint visible rune strokes')
  const visible=await page.screenshot()
  await page.locator('#doomAtmosphere').evaluate(canvas=>canvas.style.visibility='hidden')
  const hidden=await page.screenshot()
  await page.locator('#doomAtmosphere').evaluate(canvas=>canvas.style.visibility='visible')
  assert.notDeepEqual(visible,hidden,'Interface sigils must be visible in the composited page, not only in the canvas buffer')
  await page.screenshot({path:'dist/ui/doom-home-desktop.png'})
  await page.locator('#commandButton').click();await page.evaluate(()=>document.fonts.ready)
  const session=await page.context().newCDPSession(page);await session.send('DOM.enable');await session.send('CSS.enable')
  const root=await session.send('DOM.getDocument')
  for(const selector of ['#commandTitle','.hubSectionTitle','.hubBody h3','.hubRow label']){
   const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.root.nodeId,selector})
   const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId})
   assert.ok(fonts.length>0&&fonts.every(font=>font.familyName.includes('Manrope')),JSON.stringify({selector,fonts}))
  }
  await page.locator('#hubTab-missions').hover()
  assert.ok((await page.evaluate(()=>interfaceQA.stats())).bursts>0,'Hover must emit an interface sigil')
  await page.screenshot({path:'dist/ui/doom-fonts-desktop.png'})
  await page.locator('#hubClose').click();await page.locator('#heroPick').click();await page.locator('[data-i="10"]').click()
  assert.ok((await page.evaluate(()=>interfaceQA.stats())).bursts>0,'Hero selection must emit an arcane transition')
  await page.evaluate(()=>interfaceQA.preview())
  await page.screenshot({path:'dist/ui/doom-selection-desktop.png'})
  const playing=await page.evaluate(()=>interfaceQA.combat())
  assert.equal(playing.running,false);assert.equal(playing.canvasPixels,1)
  await page.waitForTimeout(400);assert.equal((await page.evaluate(()=>interfaceQA.stats())).draws,playing.draws,'Interface effects must stop rendering during combat')
  await page.evaluate(()=>{interfaceQA.menu();interfaceQA.reduced(true)})
  const still=await page.evaluate(()=>interfaceQA.stats());assert.equal(still.running,false)
  await page.waitForTimeout(300);assert.equal((await page.evaluate(()=>interfaceQA.stats())).draws,still.draws,'Reduced motion must remain static')
  await page.evaluate(()=>{interfaceQA.reduced(false);interfaceQA.ambience(false)})
  assert.equal(await page.locator('#doomAtmosphere').isVisible(),false)
  await page.evaluate(()=>interfaceQA.ambience(true));await page.setViewportSize({width:390,height:844})
  await page.screenshot({path:'dist/ui/doom-home-mobile.png'})
  await page.locator('#commandButton').click();await page.screenshot({path:'dist/ui/doom-fonts-mobile.png'})
  assert.deepEqual(errors,[])
  console.log('PASS: Vietnamese uses actual Manrope glyphs, visible hover/selection sigils, capped outside FPS, zero combat frames, reduced motion and off switch',{outsideFPS:fps.toFixed(1),pixels:after.canvasPixels,averageDrawMs:after.averageRenderMs.toFixed(2)})
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(error=>{console.error(error);process.exitCode=1})
