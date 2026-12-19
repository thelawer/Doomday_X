// Run deterministic combat and log checks in a separate temporary bundle.
const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const src=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
function test(val,msg){if(!val)throw Error(msg)}
function go(p,b=-1){
 modeSet('menu');quiet=true;selectHero(p);practice=b;start()
}
function tick(sec,auto=false){
 for(let i=0;i<60*sec&&mode==='play';i++){
 if(auto&&i%6===0&&warden>=0)for(let j of [3,0,2,1])cast(j)
 lane=events[0].safe;t+=1/60;update(1/60);particleStep(1/60)
 }
 display()
}
function db(){return JSON.parse(localStorage.getItem('cf.chronicle.1'))}
window.test={
 contacts(){
  const trigger=fx.trigger
  let args
  fx.trigger=(...values)=>{args=values;trigger(...values)}
  try{
   for(const id of [2,10]){
    go(id)
    events.splice(0,events.length,...[10,22,34].map(at=>({at:scroll+at,safe:0,bad:[-1,1],type:['gate','wall'],lives:[999,999]})))
    cast(id===2?3:0)
    test(args[0]===id&&args[8]===scroll,'cast origin')
    const hits=args[7]
    test(hits.length===(id===2?6:2),'contact count')
    hits.forEach(({x,z,row},i)=>test(x===(i%2?2:-2)&&row===(i>>1)&&z===-10-row*12,'contact location'))
   }
  }finally{fx.trigger=trigger}
 },
 effects(){
 const counts=[]
 for(let p=0;p<21;p++){
 go(p,6);tick(8.5);animateActors(.015)
 for(let j=0;j<4;j++){
 fx.reset();spells.reset();cast(j);test(uses[j]===1,'cast failed '+p+'/'+j)
 for(let k=0;k<4;k++){
 // Sample within the actual lifetime, including short casts such as Panther Q.
 fx.begin(t,false,false);fx.animate(actionSpan/5,x,0,hero,scroll)
 let count=fx.finish()
 test((count>0||fx.stats().vertices>0)&&fx.stats().finite&&!fx.stats().overflow&&count<2200,'effect failed '+p+'/'+j)
 const mesh=scene.children.find(o=>o.renderOrder===8&&o.geometry?.attributes.tint)
 test(mesh&&mesh.geometry.attributes.position.data.array.slice(0,count*36).every(Number.isFinite),'bad FX vertex')
 if(k===1)counts.push(count)
 }
 }
 }
 return counts
 },
 history(){
 go(10);tick(11);cast(0);pause()
 const t1=db()
 test(t1.count===1&&Math.abs(t1.total-11)<.01,'first pause')
 start();tick(6);pause()
 const t2=db()
 test(t2.count===1&&Math.abs(t2.total-17)<.01&&t2.log[0].uses[0]===1,'resume')
 $('abandon').click()
 test(db().log[0].status==='left','exit')
 go(4,2);tick(28,true);test(db().log[0].status==='won','practice')
 test(db().high===t2.high,'practice isolation')
 go(5);tick(34,true);pause();$('abandon').click()
 go(0,3);tick(27)
 go(6);tick(72,true);pause();$('abandon').click()
 go(1,4);tick(30,true)
 go(10);tick(58,true);toggleBook()
 test(mode==='pause'&&db().count===7,'log pause')
 test(db().log.length===7&&db().log[0].hero===10,'history order')
 test(Math.abs(db().log.reduce((s,v)=>s+v.time,0)-db().total)<.01,'total')
 return [db().count,db().total]
 },
 gallery(n,j){
 if(mode!=='gallery')browse(true)
 pick(n);$('cards').children[j].click();renderGallery(.36);renderGallery(.16)
 },
 creatures(){
 if(mode==='gallery')closeGallery()
 go(10);tick(5);x=lane=0
 events[0]={safe:0,bad:[-1,1],type:['drone','wisp'],lives:[32,19],at:scroll+3,id:3}
 events[1]={safe:-1,bad:[0,1],type:['fiend','brute'],lives:[26,61],at:scroll+8,id:4}
 display();draw(.02)
 },
 play(p,b,j,world=-1){
 if(mode==='gallery')closeGallery()
 theme=world;go(p,b);tick(5);animateActors(.015)
 cast(j);tick(.28);draw(.28)
 }
}
`
const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true}).outputFiles[0].text
const game=fs.readFileSync('Crownfall-Nexus.html','utf8')
const path=process.cwd()+'/features.html'
fs.writeFileSync(path,game.slice(0,game.indexOf('<script>'))+'<script>'+code.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const p=await b.newPage({viewport:{width:1152,height:680}})
 let errors=[]
 p.on('pageerror',e=>{console.log(e.stack.slice(0,340));errors.push(e.message)})
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,500))})
 async function snap(name){await p.waitForTimeout(265);await p.screenshot({path:'dist/captures/features/'+name+'.jpg',quality:94})}
 await p.goto('file://'+path)
 await p.evaluate(()=>test.contacts())
 let counts=await p.evaluate(()=>test.effects());assert.equal(counts.length,84)
 console.log('effects',counts.length,Math.min(...counts),Math.max(...counts))
 console.log('history',await p.evaluate(()=>test.history()))
 await p.locator('.record summary').first().click()
 await snap('chronicle')
 await p.locator('.bookTabs button').nth(1).click();assert.equal(await p.locator('.record').count(),4)
 await p.locator('.bookTabs button').nth(2).click();assert.equal(await p.locator('.record').count(),3)
 await p.keyboard.press('Escape');await p.click('#abandon');await p.click('#language')
 await p.reload()
 assert.equal(await p.getAttribute('html','lang'),'en')
 assert.equal(await p.innerText('#label'),'START RUN')
 await p.click('#journal')
 assert.equal(await p.locator('.record').count(),7)
 await p.setViewportSize({width:375,height:812})
 await snap('scrollEN')
 await p.click('#hideBook');await p.click('#heroPick')
 assert.match(await p.innerText('#cards'),/Arcane Beam/)
 for(let k=0;k<21;k++){
 await p.evaluate(k=>document.querySelector('[data-i="'+k+'"]').click(),k)
 const s=await p.innerText('#cards');assert.ok(!/[^\u0000-\u007f·–’×ä]/.test(s),s)
 }
 await p.setViewportSize({width:1152,height:680});await p.waitForTimeout(300)
 for(let [name,index,skill] of [['strangeEN',5,3],['doomEN',10,3]]){
 await p.evaluate(([h,s])=>test.gallery(h,s),[index,skill]);await snap(name)}
 await p.evaluate(()=>test.creatures());await snap('mobs')
 for(let [name,h,boss,j,w] of [['stories',18,19,3,0],['imperative',19,18,3,5],['thunder',4,6,3,1],['mirror',5,4,3,3],['claws',1,3,0,5],['sun',7,1,2,2]]){
 await p.evaluate(a=>test.play(...a),[h,boss,j,w]);await snap(name)}
 assert.deepEqual(errors,[])
 console.log('all passed')
 await b.close();fs.rmSync(path)
})().catch(e=>{console.log(e.message.slice(0,700));process.exit(1)})
