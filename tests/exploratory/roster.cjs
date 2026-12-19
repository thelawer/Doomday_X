// Test the shipped files, including navigation from an alternate form.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1240,height:800},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))})
  const root=pathToFileURL('dist/roster/index.html').href
  await page.goto(root)
  assert.equal(await page.locator('.listen').count(),92)
  await page.goto(root+'#22')
  await page.waitForFunction(()=>document.querySelector('h1')?.textContent==='Darkhold Strange')
  const listen=page.locator('.listen')
  assert.equal(await listen.count(),4)
  for(let i=0;i<4;i++){
   await listen.nth(i).click()
   await page.waitForFunction(()=>audio?.state==='running'&&audio.currentTime>.09)
  }
  await page.locator('a[href$="#hero-22-0"]').click()
  await page.waitForSelector('#formToggle[aria-pressed="true"]')
  assert.match(await page.locator('#cards').innerText(),/Symphony of Madness/)
  await page.locator('#cards > div').first().click()
  await page.waitForTimeout(520)
  await page.screenshot({path:'dist/darkhold-game.jpg',quality:94})
  assert.deepEqual(errors,[])
  console.log('Roster audio and Darkhold game link passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
