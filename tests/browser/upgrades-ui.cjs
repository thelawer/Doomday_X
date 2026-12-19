const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const fixture=prepare('upgrades-check',`
import {BLESSINGS} from './relics-draft.js'
window.qa={
 step(seconds){for(let n=0;n<Math.round(seconds*60)&&mode==='play';n++){t+=1/60;update(1/60)}display();if(mode==='play')draw(1/60);return this.state()},
 state(){return {mode,hero:player,step:training.step,training:training.active,lane,health,bots,quality:perfTier,settings:{...settings}}},
 moveSafe(){const e=events.find(e=>e.type.includes('strike'));if(e)move(e.safe-lane)},
 relicCheck(){
  modeSet('menu');selectHero(10);practice=0;start();addBoss();bossLife=1000;bossMax=1000;bossTimer=999;charge=5;cast(3);cds[0]=0
  const run=()=>{const before=bossLife;cast(0);cds[0]=0;return before-bossLife}
  const base=run();applyBlessing(relics,BLESSINGS.find(b=>b.id==='legion'),{},10);const summon=run()
  flight=1;applyBlessing(relics,BLESSINGS.find(b=>b.id==='skystrike'),{},10);const air=run()
  health=50;applyBlessing(relics,BLESSINGS.find(b=>b.id==='counter'),{},10);perfectWindowCd=0;registerPerfect('guard');const healed=health
  return {base,summon,air,healed}
 },
 winNoHit(){bossLife=bossMax=1;noHitBoss=true;hitBoss(1,0,0x00c33e)},
 lose(){modeSet('menu');selectHero(10);practice=-1;start();health=1;grace=barrier=armour=0;damage('wall');update(1/60);display()}
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:850},acceptDownloads:true}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(fixture.url)
  await page.locator('#commandButton').click()
  await page.waitForFunction(()=>[...document.querySelectorAll('.hubArtChoices img,.hubScene')].every(image=>image.complete&&image.naturalWidth>0))
  for(let index=0;index<4;index++){
   await page.locator('.hubArtChoices button').nth(index).click();await page.locator('#viewDoomArt').click()
   await page.waitForFunction(()=>{const image=document.querySelector('.hubArtViewer img');return image.complete&&image.naturalWidth>0})
   assert.equal(await page.locator('.hubArtViewer').isVisible(),true)
   await page.keyboard.press('Escape');assert.equal(await page.locator('#commandHub').evaluate(el=>el.open),true)
   assert.equal(await page.locator('.hubArtViewer').isVisible(),false)
  }
  await page.locator('#setting-quality').selectOption('low')
  assert.equal((await page.evaluate(()=>qa.state())).quality,2)
  await page.locator('#setting-effects').fill('0.35');await page.locator('#setting-controls').fill('1.25')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cf.settings.1')).effects),.35)
  for(const [width,height] of [[320,850],[390,850],[1280,850],[740,390]]){
   await page.setViewportSize({width,height})
   for(const tab of ['settings','learn','build','missions','data']){
    await page.locator('#hubTab-'+tab).click()
    const rect=await page.locator('#commandHub').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=width+1)
    const overflow=await page.locator('.hubBody').evaluate(el=>el.scrollWidth>el.clientWidth+1);assert.equal(overflow,false,tab+' overflows at '+width)
    if(width!==390)await page.screenshot({path:'dist/ui/station-'+tab+'-'+width+'.png'})
   }
   await page.locator('#hubTab-settings').click();await page.screenshot({path:'dist/ui/settings-'+width+'.png'})
  }
  await page.keyboard.press('Escape');assert.equal(await page.locator('#commandHub').evaluate(el=>el.open),false)
  await page.locator('#help').click();await page.locator('#learnButton').click()
  assert.equal((await page.evaluate(()=>qa.state())).step,0)
  await page.keyboard.press('ArrowRight');await page.evaluate(()=>qa.step(1.1));assert.equal((await page.evaluate(()=>qa.state())).step,1)
  await page.locator('#jump').dispatchEvent('pointerdown');await page.evaluate(()=>qa.step(1.1));assert.equal((await page.evaluate(()=>qa.state())).step,2)
  await page.keyboard.press('e');await page.evaluate(()=>qa.step(3.2));assert.equal((await page.evaluate(()=>qa.state())).step,3)
  await page.evaluate(()=>qa.moveSafe());await page.evaluate(()=>qa.step(1.1));assert.equal((await page.evaluate(()=>qa.state())).step,4)
  for(const key of ['e','f','q'])await page.keyboard.press(key)
  await page.evaluate(()=>qa.step(1.1));assert.equal((await page.evaluate(()=>qa.state())).step,5)
  await page.keyboard.press('r');await page.evaluate(()=>qa.step(1.1));assert.equal((await page.evaluate(()=>qa.state())).step,6)
  await page.screenshot({path:'dist/ui/training-complete.png'})
  await page.locator('#trainingCoach button').click()
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cf.profile.1')).tutorialDone),true)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cf.profile.1')).totals.starts||0),0,'Training must not inflate play statistics')
  const combat=await page.evaluate(()=>qa.relicCheck())
  assert.equal(combat.base,Math.round(67*1.06))
  assert.ok(combat.summon>combat.base&&combat.air>combat.summon,JSON.stringify(combat));assert.equal(combat.healed,58)
  await page.evaluate(()=>qa.winNoHit())
  await page.locator('#commandButton').click();assert.equal((await page.evaluate(()=>qa.state())).mode,'pause')
  await page.locator('#hubTab-build').click();assert.ok((await page.locator('.hubBuild').count())>=3)
  await page.locator('#hubTab-missions').click()
  await page.locator('.hubMission').filter({hasText:'Không một vết xước'}).getByRole('button',{name:'Nhận thưởng',exact:true}).click()
  await page.locator('.hubMission').filter({hasText:'Không một vết xước'}).getByRole('button',{name:'Trang bị',exact:true}).click()
  assert.equal(await page.locator('body').getAttribute('data-nameplate'),'silver')
  await page.locator('#hubTab-data').click();assert.equal(await page.getByRole('button',{name:'Chọn tệp khôi phục',exact:true}).isDisabled(),true)
  await page.locator('#hubClose').click();await page.locator('#abandon').click();await page.locator('#commandButton').click();await page.locator('#hubTab-data').click()
  const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Tải bản sao lưu',exact:true}).click();const download=await downloadEvent
  const backup=fs.readFileSync(await download.path());assert.equal(JSON.parse(backup).format,'crownfall-save')
  const before=await page.evaluate(()=>localStorage.getItem('cf.profile.1'))
  await page.locator('#backupFile').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":99}')})
  await page.waitForFunction(()=>document.querySelector('.hubStatus').textContent.includes('không hợp lệ'))
  assert.equal(await page.evaluate(()=>localStorage.getItem('cf.profile.1')),before)
  const imported=JSON.parse(backup),importedProfile=JSON.parse(imported.data['cf.profile.1']);importedProfile.laurels=123;imported.data['cf.profile.1']=JSON.stringify(importedProfile)
  await page.locator('#backupFile').setInputFiles({name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(imported))})
  await page.waitForFunction(()=>!document.querySelector('#confirmRestore').hidden)
  await page.locator('#confirmRestore').click();await page.waitForLoadState('load');await page.waitForFunction(()=>!!window.qa)
  assert.equal((await page.evaluate(()=>qa.state())).settings.effects,.35)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cf.profile.1')).laurels),123,'Unloading the old session must not overwrite restored progress')
  assert.equal(await page.locator('body').getAttribute('data-nameplate'),'silver')
  await page.evaluate(()=>qa.lose())
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cf.profile.1')).runs[0].cause),'wall')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cf.profile.1')).runs[0].status),'lost')
  const blocked=await browser.newPage({viewport:{width:390,height:844}})
  blocked.on('pageerror',e=>errors.push(e.message))
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage blocked','SecurityError')}}))
  await blocked.goto(fixture.url);await blocked.locator('#commandButton').click();await blocked.locator('#hubTab-data').click()
  assert.ok((await blocked.locator('.hubBody').textContent()).includes('phiên này'))
  await blocked.locator('#hubTab-settings').click();await blocked.locator('#setting-quality').selectOption('medium')
  assert.ok((await blocked.locator('.hubStatus').textContent()).includes('không cho lưu'))
  await blocked.close()
  assert.deepEqual(errors,[])
  console.log('PASS: four supplied artworks, 20 responsive tab layouts, guided controls, training isolation, actual relic combat, cosmetic claims, backup/restore and blocked storage',combat)
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(error=>{console.error(error);process.exitCode=1})
