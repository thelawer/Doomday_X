// Hold simulation time still between real browser input events to test the apex and recovery.
const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const src=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
function check(v,m){if(!v)throw Error(m)}
function tick(sec){
 for(let i=0;i<Math.round(sec*60);i++){
 t+=1/60;lane=events[0].safe;update(1/60);particleStep(1/60)
 }
 display()
}
window.lab={
 cameraAndSpirits(){
  modeSet('menu');selectHero(20);quiet=true;practice=-1;start()
  elapsed=2;lane=1;cast(3)
  for(let i=0;i<13;i++)update(1/60)
  check(x===2&&followX>1&&followX<x,'camera smoothing changed lane timing')
  draw(1/60)
  const ghosts=scene.getObjectByName('Void spirits')
  check(camera.rotation.z===0&&camera.position.x<x*.35,'lane camera')
  check(ghosts.visible&&ghosts.position.x===x&&Math.abs(ghosts.position.y+1.226-hero.root.position.y)<1e-6,'spirits lost the runner')
  check(U.mirrorVP.value.equals(new T.Matrix4().multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)),'reflection projection')
  cds[3]=castTime=0;cast(3);draw(1/60)
  check(!voidForm&&!ghosts.visible,'spirits survived solar return')
 },
 buffers(){
  this.start(2)
  cast(0);cds[0]=.19;cast(0);tick(.11)
  check(uses[0]===1&&bufferSkills[0]===0,'too early')
  cast(0);tick(.04)
  check(uses[0]===1&&bufferSkills[0]>0,'cooldown bypass')
  tick(.08);check(uses[0]===2&&bufferSkills[0]===0,'buffer release')
  jump();tick(.7);jump();tick(.13)
  check(jumpLeft>.66&&bufferJump===0,'jump buffer')
  lane=0
  const fire=(name,x)=>R.domElement.dispatchEvent(new PointerEvent(name,{bubbles:true,pointerType:'touch',pointerId:37,clientX:x,clientY:430}))
  fire('pointerdown',93);fire('pointermove',157);check(lane===1,'early swipe')
  fire('pointerup',83);check(lane===1,'double swipe')
 },
 start(k){modeSet('menu');selectHero(k);quiet=true;practice=-1;start();tick(3)},
 tick,
 airborne(){return [jumpLift,jumpLeft,flight,uses[2],cds[2]]},
 apex(){
 tick(.39);check(jumpLift>2.2,'no lift')
 const full=health
 for(let type of ['wall','mimic','fiend'])damage(type)
 check(health===full,'wall hit')
 damage('gate');check(health<full,'passed gate')
 animateActors(.018)
 check(hero.root.position.y>2.1,'pose')
 },
 gallery(){modeSet('menu');browse(true);pick(5);renderGallery(.016)},
 zoom(){renderGallery(.54);check(zoom&&focusMix>.91,'zoom')},
 pose(j){
 if(mode==='gallery')closeGallery()
 this.start(3);cast(j);tick(j===2?.73:.25);draw(.24);display()
 },
 all(){
 for(let k=0;k<21;k++){
 this.start(k);jump();this.apex();tick(.4);check(jumpLeft===0&&jumpLift===0&&uses[2]===0,'landing')
 const hp=health;grace=0;damage('wall');check(health<hp,'ground wall')
 }
 }
}
`
const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},write:false,bundle:true,minify:true}).outputFiles[0].text
const path=process.cwd()+'/move-test.html'
fs.writeFileSync(path,fs.readFileSync('Crownfall-Nexus.html','utf8').split('<script>')[0]+'<script>'+js.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const p=await b.newPage({viewport:{width:1200,height:700},hasTouch:true})
 const err=[]
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,180))})
 await p.goto('file://'+path)
 await p.evaluate(()=>lab.cameraAndSpirits());console.log('Lane camera, reflection and Void spirits passed')
 await p.evaluate(()=>lab.buffers());console.log('Early input and swipe passed')
 await p.evaluate(()=>lab.all())
 await p.evaluate(()=>lab.start(10));await p.keyboard.press('f')
 await p.evaluate(()=>lab.tick(1.91));await p.keyboard.press('Space')
 const state=await p.evaluate(()=>lab.airborne())
 console.log('Space while F cooling down',state)
 assert.ok(state[1]>.75&&state[2]===0&&state[3]===1&&state[4]>1)
 await p.evaluate(()=>lab.apex());await p.evaluate(()=>lab.tick(.46))
 await p.tap('#jump');assert.equal((await p.evaluate(()=>lab.airborne()))[1],.78)
 await p.evaluate(()=>lab.tick(.9))
 const dev=await p.context().newCDPSession(p)
 for(const [type,y] of [['touchStart',525],['touchMove',399],['touchEnd',0]])await dev.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:365,y}]:[]})
 assert.equal((await p.evaluate(()=>lab.airborne()))[1],.78)
 await p.evaluate(()=>lab.gallery())
 await p.click('#inspect')
 await p.evaluate(()=>lab.zoom())
 await p.screenshot({path:'dist/captures/movement/zoom.jpg',quality:94})
 for(let i=0;i<4;i++){await p.evaluate(j=>lab.pose(j),i);await p.screenshot({path:'dist/captures/movement/gamma'+i+'.jpg',quality:94})}
 assert.deepEqual(err,[]);console.log('21 jump poses, collision, F, space, tap, swipe, zoom, Hulk passed')
 await b.close();fs.rmSync(path)
})().catch(e=>{console.error(e.message.slice(0,550));process.exit(1)})
