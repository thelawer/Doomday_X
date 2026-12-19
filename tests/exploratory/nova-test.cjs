const fs=require('fs'),{chromium}=require('playwright')
let code=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
let high=0,evaluations=0,airborne=[2,3,4,7,10,12,13,15,16,19,20]
function ensure(v,s){if(!v)throw Error(s)}
function checkBatch(k,i,live=false){
 const info=fx.stats()
 ensure(info.finite&&!info.overflow&&(live||info.vertices>0),'invalid '+k+'/'+i+' '+JSON.stringify(info))
 high=Math.max(high,info.vertices);evaluations++
}
function play(k,b){
 if(mode==='gallery')closeGallery()
 modeSet('menu');quiet=true;theme=kits[k].world;selectHero(k);practice=b;start()
 for(let f=0;f<60*8.6;f++){lane=events[0].safe;t+=1/60;update(1/60);particleStep(1/60)}
 animateActors(.02)
}
window.testBatch=()=>{
 for(let reducedMode of [false,true]){
  reduced=reducedMode
  for(let k=0;k<21;k++){
   play(k,k===13?14:13)
   const sets=k===20?[kits[20].skills,kits[20].voidSkills]:[kits[k].skills]
   for(const list of sets)for(let i=0;i<4;i++){
    const s=list[i]
    fx.reset()
    fx.trigger(k,i,s.fx,colors[k],0,1,new T.Vector3(2,4.8,-12))
    // Sample every cast through its recovery, including the faster claw strikes.
    const sample=castBeat(k,i,list===kits[20].voidSkills)[0]/12
    for(let f=0;f<11;f++){
     t+=sample;fx.begin(t,reduced,reduced);fx.animate(sample,0,0,hero)
     if(i===2&&s.fly)fx.travel(k,hero,0,f/4,0,.81,f/11,.3)
     fx.finish();checkBatch(k,i)
    }
   }
   fx.reset()
   for(const i of [3,2,1,0])cast(i)
   const steps=Math.max(87,Math.ceil((flight+.25)*30))
   for(let f=0;f<steps;f++){
    t+=1/30;lane=events[0].safe;update(1/30);fx.begin(t,reduced,reduced);animateActors(1/30);fx.finish()
    checkBatch(k,f,true)
    if(f===23&&airborne.includes(k)){
     ensure(flight>0&&hero.root.position.y>2.65,'flight lift '+k)
    }
   }
   ensure(!flight&&fly===0,'landing '+k)
  }
 }
 reduced=false;return {high,evaluations}
}
window.airScene=(k,skill)=>{
 play(k,k===13?14:13)
 cast(skill)
 for(let i=0;i<27;i++){
  lane=events[0].safe;t+=1/30;update(1/30)
  if(i<26){fx.begin(t,false,true);animateActors(1/30);fx.finish()}
 }
 draw(1/30);display()
 checkBatch(k,skill,true)
 return R.domElement.toDataURL('image/jpeg',.95).split(',')[1]
}
`
const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true}).outputFiles[0].text
const page=process.cwd()+'/nova-check.html'
fs.writeFileSync(page,fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+js.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage({viewport:{width:414,height:860},hasTouch:true})
let bad=[];p.on('pageerror',e=>bad.push(String(e)));p.on('console',e=>{if(e.type()==='error')bad.push(e.text())})
await p.goto('file://'+page)
if(!process.env.ONLY_SHOTS) console.log(await p.evaluate(()=>testBatch()))
if(!process.env.SKIP_SHOTS)for(const k of [2,3,4,7,10,12,13,15,16,19]){
 const data=await p.evaluate(k=>airScene(k,2),k)
 fs.writeFileSync('flight'+k+'.jpg',Buffer.from(data,'base64'))
}
if(bad.length)throw Error(bad.join(' ').slice(0,500))
console.log('Passed')
}finally{await b.close();fs.rmSync(page)}
})().catch(e=>{console.error(e.message.slice(0,444));process.exitCode=1})
