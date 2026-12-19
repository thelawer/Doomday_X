const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const fixture=prepare('roster-rework',`
function verify(value,label){if(!value)throw Error(label+' / hero '+player)}
function encounter(id){
 modeSet('menu');selectHero(id);practice=6;quiet=true;start()
 warden=6;bossMax=bossLife=100000;bossTimer=bossLimit=1000;health=maxHP-50
 bosses[6].root.position.set(0,0,-15)
 events.forEach(row=>{row.bad=[];row.type=[];row.lives=[]})
 grace=0
}
function advance(seconds){for(let j=0;j<Math.round(seconds*60);j++){t+=1/60;update(1/60)}}
window.reworkSuite=()=>{
 let casts=0
 for(let id=0;id<kits.length;id++)for(let slot=0;slot<4;slot++){
  encounter(id)
  if(id===10)charge=5
  if(id===6&&slot===3)mastery.mask=7
  cast(slot)
  verify(uses[slot]===1,'cast registered '+slot)
  verify(cds[slot]>0,'cooldown starts '+slot)
  if(slot===1&&![0,10,16,21].includes(id))verify(!barrier&&!armour,'no generic shield')
  advance(.15);verify(Number.isFinite(health+bossLife+scroll),'finite combat')
  casts++
 }
 encounter(1);const pantherHP=health;cast(1);damage('brute');verify(health===pantherHP&&stored>0,'kinetic capture');damage('brute');verify(health<pantherHP,'capture is single use')
 encounter(4);cast(1);const thorHP=health,before=bossLife;damage('strike',warden);verify(health===thorHP&&bossLife<before,'hammer counter');
 encounter(9);cast(1);const colossusHP=health;damage('brute');verify(colossusHP-health<enemyStats.brute[1]/2,'metal body reduction')
 encounter(2);energy=1;const ironHP=health;cast(1);verify(health===ironHP+28&&!energy&&!barrier,'nanite cell repair')
 encounter(14);energy=1;const venomHP=health;cast(1);verify(health===venomHP+38&&!energy,'hunger metabolism')
 encounter(19);energy=2;const ultronHP=health;cast(1);verify(health===ultronHP+32&&energy===1,'drone reconstruction')
 encounter(19);energy=3;cast(3,true);verify(!energy&&!mastery.pulses.length,'sacrificed drones cannot continue firing')
 encounter(5);cast(0);cast(1);cast(2);verify(energy===3,'three basic spells charge transformation')
 // Follow the real key hold/release path instead of calling the form switch.
 pressSkill(3,'transform');holds.get('transform').start-=460;releaseSkill('transform')
 verify(mastery.ritual===.65,'short ritual');advance(.7);verify(mastery.corrupt,'Darkhold accessible')
 cast(2);cast(0);cast(1);const soulHP=health,life=bossLife;advance(.55)
 verify(health>soulHP&&bossLife<life,'dark soul drain heals while attacking')
 verify(!barrier&&mastery.echoPower>0,'rift empowers the note without a shield')
 cast(3)
 verify(!mastery.corrupt&&mastery.pulses.length===1&&mastery.pulses[0].fxKey==='overdrive'&&!mastery.pulses[0].dark,'incursion clears corruption and retains only the completed combo')
 advance(.5);verify(!mastery.pulses.length,'combo resolves once after incursion')
 for(const [id,count] of [[4,10],[5,4],[19,10]]){
  encounter(id);cast(3);const life=bossLife
  advance(.51);verify(bossLife<life,'ultimate deals follow-up damage')
  const pending=mastery.pulses.find(job=>job.fxKey===({4:'bolt',5:'wind',19:'swarm'})[id]);verify(pending?.left===count-1,'first pulse timing')
  advance(4.6);verify(!mastery.pulses.length,'finite ultimate duration')
 }
 encounter(13);cast(0);const swordLife=bossLife;advance(.5);verify(bossLife<swordLife,'All-Black bleeds')
 encounter(13);cast(0)
 events[0]={...events[0],at:scroll+40,bad:[0],type:['brute'],lives:[1000]}
 advance(.5);verify(events[0].lives[0]===1000,'bleeding cannot transfer to a fresh target')
 encounter(16);cast(1);verify(energy===0&&mastery.stagger>elapsed&&barrier===48,'dipole cage and barrier')
 const guardedHP=health
 damage('brute')
 verify(health===guardedHP&&energy===1&&barrier<48,'blocked attack becomes one shard')
 encounter(16);energy=2;cast(2);cast(0)
 verify(flight===3.6&&mastery.attacks[0].opts.pierce&&mastery.attacks[0].depthRows===3,'airborne railgun')
 advance(.31)
 verify(energy===3&&100000-bossLife===Math.round(56*1.06),'railgun snapshots metal before gaining a shard')
 encounter(16);energy=3;bosses[6].root.position.x=2
 const hit=raw=>Math.round(dealt(raw,2,6)*1.06)
 cast(3)
 verify(!energy&&100000-bossLife===hit(174),'collapse hits an adjacent lane and consumes metal')
 advance(.6)
 verify(100000-bossLife===hit(174)+hit(52),'first compression uses stored metal')
 advance(.6)
 verify(100000-bossLife===hit(174)+2*hit(52)&&!mastery.pulses.length,'second compression closes the field')
 encounter(15);cast(3);verify(mastery.stagger>elapsed,'web cocoon interrupts')
 encounter(4);cast(3);verify(mastery.pulses.length>0,'storm scheduled');encounter(0);verify(!mastery.pulses.length,'new run cancels storm')
 return {casts,heroes:kits.length,defenses:kits.length+' checked',persistentUltimates:3}
}
window.reworkView=(id,slot,dark=false)=>{
 quiet=true;settings.quality='high';settings.readable=true;applySettings()
 if(mode!=='gallery')browse(true)
 pick(id);previewVoid=dark;bosses[id].setForm?.(dark);renderCards();introTime=3;studioTime=1.4;spin=0;renderGallery(0)
 previewSkill(slot);renderGallery(.5)
 return showFX.stats()
}
window.reworkState=()=>({slot:previewIndex,seals:energy})
window.reworkFrame=()=>{renderGallery(.5);return {slot:previewIndex,stats:showFX.stats()}}
window.reworkTouchStart=()=>{encounter(5);display();draw(0)}
window.reworkTouchFinish=()=>{advance(.7);display();draw(1/60);return {dark:mastery.corrupt,stats:fx.stats(),fits:document.documentElement.scrollWidth<=innerWidth}}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1100,height:820}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(fixture.url,{timeout:120000})
  console.log(await page.evaluate(()=>reworkSuite()))
  fs.mkdirSync('dist/roster-rework',{recursive:true})
  for(const [name,id,slot,dark] of [['strange-watoomb',5,3,false],['strange-bands',5,1,false],['dark-strange',5,0,true],['thor-storm',4,3,false],['knull-all-black',13,0,false],['magneto-prison',16,1,false],['solar-eclipse',7,3,false],['ghost-rider-judgment',11,3,false],['spider-man-cocoon',15,3,false],['magneto-cataclysm',16,3,false]]){
   const result=await page.evaluate(args=>reworkView(...args),[id,slot,dark])
   assert.ok(result.finite&&!result.overflow,JSON.stringify({name,result}))
   await page.locator('#stage').screenshot({path:'dist/roster-rework/'+name+'.png'})
  }
  await page.keyboard.press('e')
  assert.equal((await page.evaluate(()=>reworkState())).slot,1,'keyboard activates the gallery spell')
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  mobile.on('pageerror',e=>errors.push(e.message))
  await mobile.goto(fixture.url,{timeout:120000})
  await mobile.evaluate(()=>reworkView(5,0))
  await mobile.locator('#cards > div').nth(3).tap({force:true})
  const mobileFrame=await mobile.evaluate(()=>reworkFrame())
  assert.equal(mobileFrame.slot,3,'touch activates Watoomb')
  assert.ok(mobileFrame.stats.finite&&!mobileFrame.stats.overflow)
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await mobile.locator('#stage').screenshot({path:'dist/roster-rework/strange-mobile.png'})
  await mobile.evaluate(()=>reworkTouchStart())
  for(const key of [0,1,2])await mobile.locator('#sk'+key).tap()
  assert.equal((await mobile.evaluate(()=>reworkState())).seals,3,'touch casts charge three seals')
  const control=await mobile.locator('#sk3').boundingBox(),cdp=await mobile.context().newCDPSession(mobile)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:control.x+control.width/2,y:control.y+control.height/2}]})
  await mobile.waitForTimeout(500)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await cdp.detach()
  const transformed=await mobile.evaluate(()=>reworkTouchFinish())
  assert.ok(transformed.dark&&transformed.fits&&transformed.stats.finite&&!transformed.stats.overflow,'real touch hold transforms Strange without HUD overflow')
  await mobile.screenshot({path:'dist/roster-rework/darkhold-touch-gameplay.png'})
  assert.deepEqual(errors,[])
  console.log('PASS: all roster combat casts, unique defenses, transformation, sustained damage, bleed, lifecycle and desktop/mobile renders')
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(error=>{console.error(error);process.exitCode=1})
