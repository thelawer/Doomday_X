const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const fixture=prepare('tempo-ui',`
window.tempoQA={
 begin(hero=10,duel=false){modeSet('menu');quiet=true;selectHero(hero);practice=duel?4:-1;start();nextBoss=Infinity;events=[];nextRow=Infinity},
 tick(seconds){for(let j=0;j<seconds*60;j++){t+=1/60;if(events[0])lane=events[0].safe;update(1/60)}display();draw(0);return speed()},
 boss(){addBoss();events=[];nextRow=scroll+20;populate();return events.map(e=>e.at)},
 phase(){bossLife=bossMax*.5+1;hitBoss(2,0,0x66ff88)},
 warning(otherFirst=false){
  const row={id:999,at:scroll+speed(),safe:lane===0?1:0,bad:[lane],type:['strike'],lives:[999],bossKind:4,slot:3,stone:0,aimed:true,range:speed()*1.5,origins:{}}
  events=otherFirst?[{...row,id:998,at:scroll+speed()*.7,safe:lane,bad:[lane===0?-1:0]},row]:[row]
  warden=4;bossTimer=99;bossLife=bossMax=300;display();draw(0)
 },
 parry(timed){events=[];barrier=100;armour=3;grace=flight=dash=0;guardCastAt=elapsed-(timed?.1:1);perfectWindowCd=0;const before=perfectCount;damage('strike',0,0,0);return perfectCount-before},
 state(){return {speed:speed(),elapsed,mode,hints:settings.hints,health,perfectCount,bossPhase2}},
 resume(){if(mode==='pause')start();this.warning()},
 render(){
  display();draw(1/60)
  const gl=R.getContext(),pixels=new Uint8Array(32*32*4)
  gl.readPixels(Math.floor(R.domElement.width/2)-16,Math.floor(R.domElement.height*.4),32,32,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  return pixels.some((v,i)=>i%4!==3&&v>30)
 }
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto(fixture.url)
  await page.evaluate(()=>tempoQA.begin())
  assert.equal(await page.locator('#combatGuide').isVisible(),true)
  const early=await page.evaluate(()=>tempoQA.state().speed),late=await page.evaluate(()=>tempoQA.tick(30))
  assert.ok(late>early+4)
  const rows=await page.evaluate(()=>tempoQA.boss());assert.ok(rows.length>1&&rows.every((n,i)=>!i||n>rows[i-1]))
  const arrival=await page.evaluate(()=>tempoQA.tick(2));assert.ok(arrival<late-1)
  await page.evaluate(()=>tempoQA.phase());assert.equal((await page.evaluate(()=>tempoQA.state())).bossPhase2,true)
  await page.evaluate(()=>tempoQA.warning(true));assert.match(await page.locator('#combatGuide strong').innerText(),/Canh khiên sát đòn/)
  fs.mkdirSync('dist/tempo',{recursive:true});await page.screenshot({path:'dist/tempo/desktop.png'})
  assert.equal(await page.evaluate(()=>tempoQA.parry(true)),1)
  assert.equal(await page.evaluate(()=>tempoQA.parry(false)),0)
  await page.locator('#commandButton').click();await page.locator('#setting-hints').uncheck()
  assert.equal(await page.locator('#combatGuide').isVisible(),false)
  await page.reload({timeout:120000});assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cf.settings.1')).hints),false)
  await page.evaluate(()=>tempoQA.begin());assert.equal(await page.locator('#combatGuide').isVisible(),false)
  await page.locator('#commandButton').click();await page.locator('#setting-hints').check()
  await page.locator('#hubClose').click();await page.evaluate(()=>tempoQA.resume())
  assert.equal(await page.locator('#combatGuide').isVisible(),true)
  for(const viewport of [{width:390,height:844},{width:320,height:740},{width:740,height:360}]){
   await page.setViewportSize(viewport)
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   assert.ok(await page.evaluate(()=>tempoQA.render()),'Blank gameplay after resize')
   const bounds=await page.locator('#combatGuide').boundingBox(),skills=await page.locator('#bar').boundingBox()
   assert.ok(bounds.x>=0&&bounds.x+bounds.width<=viewport.width&&bounds.y+bounds.height<=skills.y,'Guidance overlaps controls: '+JSON.stringify({viewport,bounds,skills}))
   const pace=await page.locator('#runTempo').boundingBox(),clock=await page.locator('#elapsed').boundingBox(),trait=await page.locator('#trait').boundingBox()
   const overlaps=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y
   assert.ok(!overlaps(pace,clock),'Pace overlaps elapsed time')
   assert.ok(!trait||!overlaps(bounds,trait),'Guide overlaps the hero trait')
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await page.screenshot({path:'dist/tempo/'+viewport.width+'.png'})
  }
  await page.evaluate(()=>tempoQA.begin(3));assert.match(await page.locator('#combatGuide').innerText(),/không phải khiên/)
  await page.evaluate(()=>tempoQA.begin(10,true));await page.evaluate(()=>tempoQA.tick(30));assert.equal((await page.evaluate(()=>tempoQA.state())).speed,12.5)
  assert.deepEqual(errors,[])
  console.log('PASS: visible speed ramp/boss recovery, phase two, perfect/late guard, persisted hint toggle, hero capabilities, fixed practice speed, desktop/390/320/landscape')
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(error=>{console.error(error);process.exitCode=1})
