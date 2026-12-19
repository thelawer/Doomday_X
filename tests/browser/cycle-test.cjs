const fs=require('fs'),{chromium}=require('playwright')
const src=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
window.checkRide=()=>{
 const check=(v,m)=>{if(!v)throw Error(m)}
 const begin=(k=11,duel=true)=>{
  modeSet('menu');quiet=true;selectHero(k);practice=duel?4:-1;start()
  nextBoss=Infinity
 }
 const tick=(time,hz=60)=>{for(let l=0;l<Math.round(time*hz);l++){t+=1/hz;update(1/hz)}}
 const threat=(at,type='strike',boss=4,stone=3)=>({id:100,at,safe:1,bad:[0],type:[type],lives:[999],bossKind:boss,stone,aimed:true})
 let count=0
 for(const fps of [30,60,120]){
  begin()
  const base=speed()
  cast(2);check(onBike()&&speed()/base===4.5&&cds[2]===5.9&&energy===1,'activation')
  cast(2);check(uses[2]===1,'double cast')
  armour=3;barrier=30;streak=8
  events=['gate','drone','fiend','mimic','wisp','brute','wall'].map((type,i)=>threat(2+i*3,type))
  for(let b=0;b<20;b++)events.push(threat(23+b*4,'strike',b))
  events.push(threat(101.245,'strike',6),threat(150,'wall'));nextRow=175
  tick(1.8,fps)
  check(Math.abs(scroll-101.25)<1e-5,'4.5× distance '+scroll)
  check(health===148&&barrier===30&&grace===0&&streak===8&&events[0].at===150,'impact or lost streak')
  check(!onBike()&&speed()===base&&Math.abs(cds[2]-4.1)<1e-5,'end of drive')
  count+=28
  damage('strike',4);check(barrier<30,'post ride damage')
  begin();cast(3);cast(2);tick(1,fps)
  check(Math.abs(scroll-56.25)<1e-5&&uses[3]===1&&energy===1,'R before F')
  begin();cast(2);cast(3);tick(1,fps)
  check(Math.abs(scroll-56.25)<1e-5&&uses[3]===1&&energy===0,'R after F')
  begin();cast(0);cast(2);tick(.5,fps)
  check(Math.abs(scroll-28.125)<1e-5&&slow>0,'Q slow does not affect ride speed')
  begin();cast(2);events=[threat(101.22),threat(101.27),threat(188)];nextRow=200
  tick(1.8-1/fps,fps);update(1/fps+.001)
  check(health===148,'missed protection at edge')
  update(.002);check(health<148,'post-ride vulnerability')
 }
 begin(11,false);const road=speed();cast(2);check(speed()===road*4.5,'endless mode')
 tick(.4);pause();const left=dash;check(mode==='pause','pause');start();check(dash===left,'resume')
 move(1);tick(.3);check(x===2&&onBike(),'lane control')
 jump();tick(.2);check(jumpLift>0&&onBike(),'jump control')
 begin(14);const run=speed();cast(2);check(!onBike()&&speed()===run,'other dash speed')
 return {hazards:count,metres:101.25,control:'passed'}
}
`
const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true}).outputFiles[0].text
const page=process.cwd()+'/cycle-test.html'
fs.writeFileSync(page,fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+js.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
 p.on('pageerror',e=>console.error(e.message.slice(0,220)))
 await p.goto('file://'+page)
 console.log(await p.evaluate(()=>checkRide()))
}finally{await b.close();fs.rmSync(page)}
})().catch(e=>{console.error(e.message.slice(0,550));process.exitCode=1})
