const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright')
const {prepare}=require('../harness.cjs')
const fixture=prepare('classic-test',`
window.classicFrame=(id,i)=>{
 resize();quiet=true;modeSet('menu');browse(true);pick(id);stopCombo();introTime=3
 if(i>=0)previewSkill(i)
 renderGallery(i<0?.01:previewContact*1.91+.08)
 return showFX.stats()
}
window.checkMechanics=()=>{
 function reset(id){
  modeSet('menu');selectHero(id);practice=0;start()
  quiet=true;elapsed=t=2;events=[];scroll=0;nextRow=10000;nextBoss=Infinity
  warden=-1;grace=0
 }
 function row(at,bad,hp){
  const wave={at,bad,type:bad.map(()=>'fiend'),lives:bad.map(()=>hp),safe:1}
  events.push(wave);return wave
 }
 function release(){elapsed+=1.2;tickContacts()}
 const results={}
 for(let slot=0;slot<4;slot++){
  reset(23)
  const enemy=row(14,[0],500)
  cast(slot)
  const attack=mastery.attacks[0]
  elapsed=attack.release-.0001;tickContacts()
  if(enemy.lives[0]!==500)throw Error('Damage before release '+slot)
  elapsed=attack.release;tickContacts()
  const after=enemy.lives[0]
  if(after>=500||attack.trace.points.length!==1)throw Error('Missing impact '+slot)
  elapsed+=.5;tickContacts()
  if(enemy.lives[0]!==after)throw Error('Duplicate damage '+slot)
  results['damage'+slot]=500-after
 }
 reset(22)
 const one=row(9,[0],40),two=row(21,[0],80)
 cast(0);release()
 results.link=[one.bad.length,two.lives[0]]
 reset(22)
 cast(1);const before=health
 damage('strike',0)
 results.catch=[mastery.ammo,before-health]
 row(30,[0],300);cast(3);release()
 results.sling=[mastery.ammo,events[0].lives[0]]
 reset(22)
 row(18,[1],200);cast(2);x=2;lane=1;release()
 results.kick=events[0].lives[0]
 reset(23)
 row(10,[0],10);row(20,[0],120);row(30,[0],150)
 cast(0);const beam=mastery.attacks[0].trace;release()
 results.beamRows=beam.points.length
 results.beam=events.map(w=>w.lives[0]??0)
 reset(23)
 for(let n=1;n<=4;n++)row(n*10,[-1,0,1],200)
 cast(1);const bank=mastery.attacks[0].trace;release()
 results.path=bank.path.map(p=>p.b)
 results.bank=events.map(w=>w.lives.findIndex(v=>v<200))
 reset(23)
 row(10,[0],200);row(15,[0],200)
 cast(2);release()
 results.push=[events[0].at,events[0].lives[0]]
 reset(23)
 row(10,[0],200);row(20,[-1,0,1],200)
 cast(3);release()
 results.fan=events.flatMap(w=>w.lives)
 return results
}
window.classicDuel=(id,slot,calm)=>{
 resize();quiet=true;modeSet('menu');selectHero(45-id)
 browse(false);pick(id);applyGallery()
 if(practice!==id||bosses[id].root.parent!==scene)throw Error('Boss stayed in the gallery')
 nextRow=10000;nextBoss=Infinity;warden=id;bossLife=bossMax=5000;bossTimer=100;bossLimit=104
 elapsed=t=2;worldTime=3;bossPhase2=true
 const row={id:7,at:scroll+18,safe:1}
 planStrike(row);row.slot=slot;events=[row]
 for(let j=0;j<=20;j++){
  row.at=scroll+18*(1-j/21)
  fx.begin(t,calm,calm,worldTime);showObjects();animateActors(1/60);fx.finish()
  const stats=fx.stats()
  if(!stats.finite||stats.overflow)throw Error('Invalid boss effect '+id+' '+slot)
 }
 row.at=scroll+4;display();draw(0)
 return row.type.filter(k=>k==='strike').length
}
window.swingLink=(slot)=>{
 modeSet('menu');selectHero(22);practice=0;start()
 events=[];nextRow=10000;nextBoss=Infinity;elapsed=t=2;warden=-1
 cast(2)
 let held=false
 for(let n=1;n<=90;n++){
  if(n===26){move(1);cast(slot)}
  t+=1/60;update(1/60)
  fx.begin(t,false,false,worldTime);animateActors(1/60);fx.finish()
  if(n===46){
   const hand=hero.arms[0].wrist.getWorldPosition(new T.Vector3())
   const eye=hero.head.getWorldPosition(new T.Vector3())
   held=hero.oneHand&&hand.y>eye.y&&jumpLift>1.8
  }
  const stats=fx.stats()
  if(!stats.finite||stats.overflow)throw Error('Concurrent cast '+slot)
 }
 return held&&uses[slot]===1&&jumpLift===0&&!hero.oneHand
}
window.classicFight=(id,i,bossX=0)=>{
 if(mode==='gallery')restoreModel()
 resize();quiet=true;modeSet('menu');selectHero(id);practice=0;start()
 nextRow=10000;nextBoss=Infinity;warden=0;bossLife=bossMax=5000;bossTimer=bossLimit=300
 bosses[0].root.position.set(0,3,-13)
 events=[];elapsed=t=2
 cast(i)
 if(bossLife!==5000)throw Error('Early damage')
 for(let j=0;j<99;j++){
  bosses[0].root.position.x=bossX;t+=1/60;update(1/60)
  fx.begin(t,false,false,worldTime);showObjects();animateActors(1/60);fx.finish()
  const stats=fx.stats()
  if(!stats.finite||stats.overflow)throw Error('Invalid effect '+id+' '+i)
 }
 return 5000-bossLife
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1100,height:720}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.goto(fixture.url,{timeout:120000})
  for(const id of [22,23])for(let i=-1;i<4;i++){
   const stats=await page.evaluate(([id,i])=>classicFrame(id,i),[id,i])
   assert.ok(stats.finite&&!stats.overflow)
   if(!process.env.SKIP_SHOTS)await page.screenshot({path:'dist/hero-'+id+'-'+i+'.png'})
   if(i>=0){
    const damage=await page.evaluate(([id,i])=>classicFight(id,i),[id,i])
    console.log(id,i,damage)
    assert.ok(damage>0)
   }
  }
  assert.equal(await page.evaluate(()=>classicFight(22,2,2)),0)
  const m=await page.evaluate(()=>checkMechanics())
  console.log(m)
  assert.deepEqual([m.damage0,m.damage1,m.damage2,m.damage3],[61,31,29,134])
  assert.deepEqual(m.catch,[1,0])
  assert.equal(m.sling[0],0)
  assert.ok(m.sling[1]<160&&m.kick<160)
  assert.ok(m.link[0]===0&&m.link[1]<40)
  assert.deepEqual(m.beam,[0,69,150])
  assert.equal(m.beamRows,2)
  assert.deepEqual(m.bank,[1,2,1,0])
  assert.deepEqual(m.path,m.bank.map(i=>i-1))
  assert.ok(m.push[0]===12&&m.push[1]<160)
  assert.ok(m.fan[0]<80&&m.fan[1]>140&&m.fan[1]===m.fan[2]&&m.fan[2]===m.fan[3])
  for(const i of [0,1,3])assert.ok(await page.evaluate(slot=>swingLink(slot),i),'one-handed swing '+i)
  for(const id of [22,23])for(const calm of [false,true])for(let slot=0;slot<4;slot++){
   assert.equal(await page.evaluate(a=>classicDuel(...a),[id,slot,calm]),2)
   if(!process.env.SKIP_SHOTS&&!calm)await page.screenshot({path:'dist/duel-'+id+'-'+slot+'.png'})
  }
  for(const [width,height] of [[390,844],[320,710],[844,390],[1100,720]]){
   await page.setViewportSize({width,height})
   const bounds=await page.evaluate(()=>{
    classicDuel(23,3,false)
    const box=id=>document.getElementById(id).getBoundingClientRect()
    const guide=box('dangerGuide')
    return {left:guide.left,right:guide.right,top:guide.top,bar:box('boss').bottom,width:guide.width}
   })
   assert.ok(bounds.width>0&&bounds.left>=0&&bounds.right<=width+1&&bounds.top>=bounds.bar-6,JSON.stringify(bounds))
   if(!process.env.SKIP_SHOTS)await page.screenshot({path:'dist/optic-duel-'+width+'.png'})
  }
  assert.deepEqual(errors,[])
  console.log('PASS: 8 casts, 3 swing chains, 16 two-lane boss attacks')
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(e=>{console.error(e);process.exitCode=1})
