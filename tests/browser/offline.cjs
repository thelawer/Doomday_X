const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const ctx=await b.newContext({offline:true,hasTouch:true,viewport:{width:390,height:844}})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,80))})
 await p.goto('file://'+process.cwd()+'/Crownfall-Nexus.html')
 await p.tap('#heroPick')
 await p.tap('[data-i="2"]')
 await p.tap('#demoCombo')
 assert.equal(await p.getAttribute('#demoCombo','aria-pressed'),'true')
 await p.tap('#audio')
 assert.equal(await p.getAttribute('#audio','aria-pressed'),'false')
 await p.tap('#audio')
 await p.tap('#demoCombo')
 assert.equal(await p.getAttribute('#demoCombo','aria-pressed'),'false')
 for(const i of [2,3]){
  await p.locator('#cards > div').nth(i).tap()
  assert.equal(await p.locator('#cards > .playing').count(),1)
 }
 console.log('Iron Man, combo, mute/unmute, F and R passed')
 for(let i=11;i<21;i++){
 const el=p.locator('[data-i="'+i+'"]')
 await el.tap()
 assert.equal(await p.innerText('#bossTitle').then(v=>v.toLowerCase()),(await el.getAttribute('aria-label')).toLowerCase())
 assert.equal(await p.locator('#cards > div').count(),4)
 }
 await p.tap('#trial')
 await p.tap('#galleryButton')
 await p.tap('[data-i="18"]')
 await p.tap('#trial')
 await p.waitForFunction(()=>!document.querySelector('#boss').hidden,null,{timeout:60000})
 await p.tap('#sk0');await p.tap('#sk2');await p.tap('#sk3')
 await p.keyboard.press('p')
 assert.equal(await p.getAttribute('body','data-mode'),'pause')
 assert.deepEqual(errors,[])
 console.log('Offline HTML, all 10 night/Sentry selectors, Ultron vs Loki, Q/F/R and pause passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1})
