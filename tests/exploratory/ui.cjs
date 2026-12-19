const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1170,height:700},hasTouch:true})
p.on('pageerror',e=>console.log(e));p.on('console',m=>console.log(m.text().slice(0,800)))
p.setDefaultTimeout(12000)
await p.goto('file://'+process.cwd()+'/Crownfall-Nexus.html')
async function shot(n){await p.waitForTimeout(420);await p.screenshot({path:'dist/captures/ui/'+n+'.jpg',quality:93})}
await shot('home');await p.click('#heroPick');await shot('doom')
await p.getByRole('button',{name:'Magneto',exact:true}).click();await shot('master')
await p.click('#trial');await p.setViewportSize({width:390,height:844});await shot('mobile')
await p.tap('#heroPick');await shot('mobilepick');await p.tap('#trial')
await p.tap('#galleryButton');await p.getByRole('button',{name:'Wolverine',exact:true}).tap();await p.tap('#trial')
await p.waitForFunction(()=>!document.querySelector('#boss').hidden,null,{timeout:60000})
await p.tap('#sk0');await p.tap('#sk2');await p.tap('#sk3');await shot('phoneFight');await p.keyboard.press('p')
if(await p.getAttribute('body','data-mode')!=='pause')throw Error('pause failed');console.log('Smoke',await p.getAttribute('body','data-mode'))
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
