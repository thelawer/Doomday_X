// Exercise the real simulation without exposing debug controls in the game.
const fs=require('fs'),{chromium}=require('playwright')
const src=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
const assert=(value,msg)=>{if(!value)throw Error(msg)}
function beginTest(k,b=-1){
 modeSet('menu');quiet=true;selectHero(k);practice=b;start()
}
window.checkSelection=()=>{
 assert(player===20&&theme===9,'restore saved Sentry and Lunar Shipyard')
 quiet=true;start()
 while(scroll<114&&mode==='play'){lane=events[0].safe;t+=1/60;update(1/60)}
 draw(1/60);display()
 assert(warden===-1&&scroll>=114,'before Captain America')
 const check=()=>{
  assert(hero.root.visible&&hero===players[player],'selected hero')
  assert(original.root.visible===(player===10),'unexpected Doom model')
  assert(original.shadow.visible===(player===10),'unexpected Doom shadow')
  assert(clones.every(c=>!c.root.visible&&!c.shadow.visible),'unexpected Doombot')
 }
 check()
 cast(3);animateActors(.016);check()
 for(const id of [10,2,20]){beginTest(id);animateActors(.016);check()}
}
window.tour=()=>{
 const stats=[]
 beginTest(10)
 for(let index=0;index<route.length*10;index++){
  scroll=nextBoss;addBoss()
  const n=Math.floor(index/route.length)+1
  assert(difficulty.round===n&&warden===route[index%route.length],'order '+index)
  assert(nextBoss>scroll,'next distance')
  if(index%route.length===0){
   health=maxHP;grace=0;level=60
   damage('strike',warden)
   const row=[n,speed(),bossMax,maxHP-health,difficulty.warning,difficulty.spacing/speed(),difficulty.windup]
   if(stats.length){
    const prev=stats.at(-1)
    assert(row.slice(1,4).every((v,i)=>v>prev[i+1]),'scaling '+row)
    assert(row.slice(4).every((v,i)=>v<prev[i+4]),'timing '+row)
   }
   stats.push(row)
  }
  for(const safe of [-1,0,1]){
   const e={safe};planStrike(e);assert(e.bad[0]===lane&&!e.bad.includes(e.safe)&&Math.abs(e.safe-lane)===1,'unreachable dodge')
  }
  warden=-1
 }
 beginTest(10,0);addBoss()
 assert(speed()===12.5&&bossMax===hpBoss[0]&&difficulty.round===1,'practice')
 beginTest(1,6);addBoss();cast(0);cast(1);damage('wall')
 const chargeBefore=stored
 cast(2);assert(cds[2]===.48&&chargeBefore>0&&stored===chargeBefore,'marked pounce preserves charge')
 for(let f=0;f<30;f++)update(1/60)
 cast(2);assert(cds[2]===kit.skills[2].cd&&uses[2]===2,'only one rapid pounce')
 cast(3);assert(stored===0,'kinetic release spends the charge')
 beginTest(1);cast(1);damage('wall');cast(3);assert(slow===1.15,'kinetic field')
 const targets=()=>Array.from({length:3},(_,i)=>({at:10+i*18,bad:[1],type:['wall'],lives:[1],safe:0}))
 beginTest(2);cast(2);events=targets();cast(0);assert(events.filter(e=>!e.bad.length).length===2,'air pulse')
 beginTest(19);energy=2;events=targets();cast(0);assert(events.every(e=>!e.bad.length),'drone relay')
 return stats
}
window.landscape=(id,k,i)=>{
 theme=id;beginTest(k,6)
 for(let j=0;j<218;j++){lane=events[0].safe;t+=1/60;update(1/60)}
 animateActors(.016);cast(i)
 for(let j=0;j<19;j++){lane=events[0].safe;t+=1/60;update(1/60)}
 draw(.31);display()
 assert(currentWorld===id&&worlds.length===10,'world')
 return R.domElement.toDataURL('image/jpeg',.92).split(',')[1]
}
window.action=(k,i,voidMode=false)=>{
 if(mode!=='gallery')browse(true)
 pick(k);introTime=3;spin=0;studioTime=1.5
 if(voidMode)previewSkill(3)
 previewSkill(i);renderGallery(.34);renderGallery(.15)
 return R.domElement.toDataURL('image/jpeg',.92).split(',')[1]
}
`
const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true}).outputFiles[0].text
const html=fs.readFileSync('Crownfall-Nexus.html','utf8'),path=process.cwd()+'/tour-check.html'
fs.writeFileSync(path,html.slice(0,html.indexOf('<script>'))+'<script>'+code.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await b.newPage({viewport:{width:960,height:560}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  await page.addInitScript(()=>{localStorage.cfHero='20';localStorage.cfTheme='9'})
  await page.goto('file://'+path)
  await page.evaluate(()=>checkSelection())
  console.log(await page.evaluate(()=>tour()))
  if(process.argv.includes('--shots')){
   fs.mkdirSync('dist',{recursive:true})
   for(const args of [[6,1,3],[7,15,3],[8,2,0],[9,19,0]]){
    const data=await page.evaluate(a=>landscape(...a),args)
    fs.writeFileSync('dist/map-'+args[0]+'.jpg',Buffer.from(data,'base64'))
   }
   for(const args of [[20,0],[20,0,true],[15,3],[1,0],[17,0],[2,0],[19,0]]){
    const data=await page.evaluate(a=>action(...a),args)
    fs.writeFileSync('dist/action-'+args.join('-')+'.jpg',Buffer.from(data,'base64'))
   }
  }
  if(errors.length)throw Error(errors.join(' ').slice(0,600))
  console.log('Tour passed')
 }finally{await b.close();fs.rmSync(path)}
})().catch(e=>{console.error(e);process.exitCode=1})
