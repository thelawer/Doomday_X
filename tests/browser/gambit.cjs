const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright')
const {prepare}=require('../harness.cjs')
const fixture=prepare('gambit-test',`
window.inspectGambit=(i,held)=>{
 resize();quiet=true;modeSet('menu');selectHero(21);practice=0;start()
 nextRow=10000;nextBoss=Infinity;warden=0;bossLife=bossMax=5000;bossTimer=bossLimit=300
 bosses[0].root.position.set(0,3,-13)
 events=[];elapsed=t=2;mastery.mask=i===3?7:0
 pressSkill(i,'test')
 if(!holds.has('test'))throw Error('Missing hold')
 if(held)holds.get('test').start-=500
 releaseSkill('test')
 if(bossLife!==5000)throw Error("Damage before release")
 const cooldown=cds[i]
 for(let j=0;j<90;j++){
  t+=1/60;update(1/60)
  fx.begin(t,false,false,worldTime);showObjects();animateActors(1/60);fx.finish()
  if(j%6===0){
   const stats=fx.stats()
   if(!stats.finite||stats.overflow)throw Error('Invalid effect '+i+' '+held)
  }
 }
 return {cooldown,expected:activeKit(21,held)[i].cd*relics.cdMult,damage:5000-bossLife,mask:mastery.mask}
}
window.captureStride=phase=>{
 modeSet('menu');selectHero(21);practice=0;start()
 nextRow=10000;nextBoss=Infinity;events=[]
 elapsed=t=2;strideClock=phase;mastery.mask=0
 display();draw(0)
}
window.gambitEncounter=()=>{
 modeSet('menu');selectHero(21);quiet=true;practice=21;start()
 nextRow=10000;nextBoss=Infinity;warden=21;bossLife=bossMax=5000;bossTimer=bossLimit=300
 bosses[21].root.position.set(0,3,-13)
 elapsed=t=2;events=[]
 cast(0)
 lane=x=0
 cast(1)
 if(mastery.mask!==2)throw Error('Duplicate suits')
 registerPerfect('guard')
 if(mastery.mask!==3)throw Error('Missing wildcard')
 x=2;lane=1;cast(2)
 if(mastery.mask!==7)throw Error('Incomplete deck')
 cast(3,true)
 if(mastery.mask||!mastery.pulses.some(p=>p.fxKey==='overdrive'))throw Error('Missing finisher')
 for(let i=0;i<59;i++){
  t+=1/60;update(1/60)
  fx.begin(t,reduced,false,worldTime);showObjects();animateActors(1/60);fx.finish()
 }
 display();draw(1/60)
 return fx.stats()
}
window.gambitAttack=()=>{
 const e={id:7,at:scroll+14}
 planStrike(e);e.at=scroll+2;events=[e]
 display();draw(1/60)
 return fx.stats()
}
window.showcase=()=>{
 const seen=[]
 stopCombo();previewVoid=false;renderCards();$('demoCombo').click()
 const render=R.render
 try{
  R.render=()=>{}
  for(let j=0;j<8;j++){
   const next=1.81+j*1.95
   while(next-demoTime>.2)renderGallery(.2)
   renderGallery(next-demoTime)
   seen.push((previewVoid?4:0)+previewIndex)
  }
  renderGallery(2)
 }finally{R.render=render;stopCombo()}
 return seen
}
window.flourish=()=>{
 stopCombo();playEntrance();introTime=3;studioTime=3.15
 renderGallery(.08)
}
window.gambitPreview=(i,held,age)=>{
 resize();quiet=true
 if(mode!=='gallery'){modeSet('menu');browse(true);pick(21)}
 stopCombo();previewVoid=held;renderCards();previewSkill(i);introTime=3
 renderGallery(age)
 return showFX.stats()
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:process.env.NATIVE_GPU?[]:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1000,height:650}})
  const errors=[]
  page.on('console',message=>{if(message.type()==='error'&&/shader|WebGL/i.test(message.text()))errors.push(message.text())})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  await page.goto(fixture.url,{timeout:120000})
  for(const held of [false,true])for(let i=0;i<4;i++){
   const result=await page.evaluate(([i,held])=>inspectGambit(i,held),[i,held])
   console.log('QEFR'[i],held,result)
   assert.equal(result.cooldown,result.expected)
   assert.equal(result.mask,i===3?0:2)
   if(i!==2||held)assert.ok(result.damage>0)
  }
  if(process.env.SHOTS)for(let step=0;step<4;step++){
   await page.evaluate(step=>captureStride(step*Math.PI/2),step)
   await page.screenshot({path:'dist/gambit-run-'+step+'.png'})
  }
  const burst=await page.evaluate(()=>gambitEncounter())
  assert.ok(burst.finite&&!burst.overflow)
  if(process.env.SHOTS)await page.screenshot({path:'dist/gambit-battle.png'})
  const enemy=await page.evaluate(()=>gambitAttack())
  assert.ok(enemy.finite&&!enemy.overflow)
  for(const held of [false,true])for(let i=0;i<4;i++){
   const stats=await page.evaluate(([i,h])=>gambitPreview(i,h,i===3?1.43:1.09),[i,held])
   assert.ok(stats.finite&&!stats.overflow)
   if(process.env.SHOTS)await page.screenshot({path:'dist/gambit-'+(held?4+i:i)+'.png'})
  }
  const showcase=await page.evaluate(()=>window.showcase())
  assert.deepEqual(showcase,[0,1,2,3,6,4,5,7])
  if(process.env.SHOTS){
   await page.evaluate(()=>window.flourish())
   await page.screenshot({path:'dist/gambit-deal.png'})
   for(const [name,age] of [['flight',.42],['gather',.63],['impact',1.15],['shatter',1.58]]){
    await page.evaluate(age=>gambitPreview(3,true,age),age)
    await page.screenshot({path:'dist/gambit-'+name+'.png'})
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS: Gambit, eight moves in combat and gallery')
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(e=>{console.error(e);process.exitCode=1})
