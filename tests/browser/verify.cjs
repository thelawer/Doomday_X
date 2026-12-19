// Build an isolated deterministic test page. No debug hooks in the distributed game.
const fs=require('fs'),{chromium}=require('playwright')
let src=fs.readFileSync('src/runner.js','utf8').trim().replace(/requestAnimationFrame\(frame\)$/,'')+`
const boosted=points=>Math.round(points*1.06)
function check(v,m){if(!v)throw Error(m+' player '+player+' vs '+practice+' t '+elapsed)}
function begin(p,b=-1){
 modeSet('menu');selectHero(p);practice=b;quiet=true;start()
}
function alignBoss(){
 if(warden>=0)bosses[warden].root.position.x=currentLane()*2
}
function step(n,combat=false){
 for(let i=0;i<Math.round(n*60)&&mode==='play';i++){
 let dt=1/60;t+=dt;lane=events[0].safe
 if(combat&&i%6===0&&warden>=0&&!practiceEnd){
 // This matchup probe isolates damage throughput from aim. Lane misses are
 // covered separately by the runner tests.
 for(const j of [3,0,2,1])if(cds[j]<.00001&&(j!==3||player!==10||charge===5)){alignBoss();cast(j)}
 }
 update(dt);particleStep(dt)
 if(events.some(e=>e.bad.includes(e.safe)||e.bad.length>2||e.lives.length!==e.bad.length||e.type.length!==e.bad.length))throw Error('Invalid lane')
 }
 display()
}
window.sim={
 suite(){
 // Exercise the live lock window after the player clears all normal hazards.
 for(const dodge of [false,true]){
  begin(2,4)
  events.forEach(row=>{row.bad=[];row.type=[];row.lives=[]})
  const tick=frames=>{for(let n=0;n<frames;n++){t+=1/60;update(1/60)}}
  tick(113)
  const pending=events[0],hp=health
  check(pending.type[0]==='strike'&&pending.bad[0]===0&&pending.safe!==0,'boss opens against an empty road')
  if(dodge)lane=pending.safe
  tick(30)
  check(pending.bad[0]===0,'locked aim follows player')
  tick(47)
  check(dodge?health===hp:health<hp,'strike damage or lane dodge')
 }
 begin(10,0)
 animateActors(.016)
 check(!force.visible&&!starCast.visible,'unexpected idle seal')
 check(obsidianShell.side===T.BackSide,'ward covers cape')
 check(obsidianShell.uniforms.mask.value===wardEngraving,'missing ward engraving')
 cast(1);step(.1);animateActors(.016)
 check(force.visible&&!starCast.visible,'overlapping ward at activation')
 step(1.8);animateActors(.016)
 check(force.visible&&Math.abs(armour-.5)<.001&&shieldSurface.material===obsidianShell,'late emerald ward')
 check(!sealShield.visible&&!sealInner.visible,'stray additive ring')
 step(.55);animateActors(.016)
 check(!force.visible&&!starCast.visible,'expired ward')
 begin(10,6)
 cast(3);check(!bots&&!cds[3],'R without runes')
 while(score<4&&mode==='play')step(.1)
 cast(3);check(!bots&&charge===4,'four runes')
 while(score<5&&mode==='play')step(.1)
 check(charge===5,'ready')
 cast(0);cast(1);cast(2);check(cds.join()==='3,4,4,0','normal timers')
 cast(3);check(cds.join()==='0,0,0,6'&&bots===10&&!charge,'reset')
 alignBoss();const before=bossLife
 cast(0);cast(1);cast(2);step(.36);animateActors(.016)
 check(bossLife===before-boosted(67)&&barrier===40&&fly>.9,'copied powers')
 check(cloneFields.every(c=>c.visible)&&clones.every(c=>c.root.visible&&c.root.position.y>2.7),'bots did not fly or shield')
 check(beams.filter(b=>b.source&&b.active&&beamStyle==='doom'&&Number.isFinite(b.target.lengthSq())).length===2,'clone rays')
 step(.5)
 check(bossLife===before-boosted(67)-boosted(36)&&mastery.boss.broken>elapsed,'overdrive lands before recast')
 check(cds[0]===0,'overdrive refunds 0.6 seconds')
 step(.14);cast(2);step(1/60);check(fly>.99,'jet extension')
 alignBoss();const reserve=mastery.storedHit;cast(0)
 check(cds[0]===1&&bossLife===before-boosted(67)-boosted(36)-boosted(67+reserve),'1s timer')
 step(5.5-1/60);check(charge>0&&charge<=5&&bots<3.51&&bots>3.49,'legion clock')
 step(2.5);cast(1);cast(2);check(cds[1]===1&&cds[2]===1,'last second')
 step(1);animateActors(.016);check(!bots&&clones.every(c=>!c.root.visible)&&charge<=5,'ten seconds')
 cast(0);cast(1);cast(2);check(cds.join()==='3,4,4,0','normal restored')
 // Sample targeting independently of lane placement and test actual impacts.
 begin(10,6);step(8.5);cast(3);check(bots===10,'legion on')
 const counts=[0,0,0],byBoss=Array.from({length:kits.length},()=>[0,0,0])
 for(let k=0;k<kits.length;k++){
 warden=k
 for(let z=0;z<3000;z++){
 lane=z%3-1
 const row={safe:(z%7)%3-1}
 planStrike(row)
 const original=row.bad.slice()
 lockTargets(row)
 if(!isProjectile(row)){
  check(!row.locks&&row.bad.join()===original.join(),'unchanged area telegraph')
  continue
 }
 const b=row.bad[0],id=row.locks[b]
 check(row.type.length===1&&row.type[0]==='strike'&&b!==row.safe&&b===[lane,...lanes.filter(n=>n!==lane)][id],'random mark')
 counts[id]++;byBoss[k][id]++
 lockTargets(row,()=>.2);check(row.locks[b]===id,'no reroll')
 }
 }
 const balanced=dist=>{
 const total=dist.reduce((a,b)=>a+b,0)
 return total===0||dist.every(c=>Math.abs(c/total-1/3)<.06)
}
 check(counts.reduce((a,b)=>a+b,0)>36000&&balanced(counts)&&byBoss.every(balanced),'projectile target distribution')
 lane=0;warden=0;attackId=0
 for(let id=0;id<3;id++){
 const row={safe:0}
 planStrike(row);lockTargets(row,()=>(id+.1)/3)
 health=maxHP;grace=0;x=2*row.bad[0]
 resolveThreat(row);check(id===0?health<maxHP:health===maxHP,'decoy damage')
 }
 let pair={type:['mimic','brute'],bad:[1,-1],lives:[42,61],safe:0}
 lockTargets(pair,()=>.48)
 check(pair.bad[0]!==pair.bad[1]&&!pair.bad.includes(pair.safe)&&Object.keys(pair.locks).length===2,'monster targeting')
 let hazard={type:['gate','wall'],bad:[1,-1],lives:[24,36],safe:0}
 lockTargets(hazard);check(!hazard.locks&&hazard.safe===0,'fixed hazards')
 begin(10,6);step(8.5);cast(3);step(.9);animateActors(0)
 if(!events.some(row=>row.locks)){
  const shot={at:scroll+speed(),safe:1}
  warden=0;attackId=0;planStrike(shot);lockTargets(shot,()=>.5);events.unshift(shot);animateActors(0)
 }
 check(crosshairs.some(o=>o.visible),'missing telegraph')
 step(9.1);animateActors(0)
 check(!bots&&crosshairs.every(o=>!o.visible),'lingering reticle')
 let next={safe:0};planStrike(next);lockTargets(next);check(!next.locks,'normal aim restored')
 while(charge<5&&mode==='play')step(.1)
 cast(3);check(bots===10&&!charge,'second charge cycle')
 begin(10);damage('wall');let wounded=health;check(wounded<maxHP,'damage')
 events[0].medkit=true;step(2.3);check(health===wounded+24,'red pickup')
 step(10);check(charge===5,'charge cap')
 pause();let prev=localStorage.doomRecord
 check(+prev>0,'score')
 begin(0,6);cast(1);damage('brute');check(energy&&barrier>0,'counter');cast(0);check(energy,'counter retained');cast(2);cast(3);check(!energy,'counter spend')
 begin(1,6);cast(1);damage('wall');check(stored===28,'kinetic');cast(0);check(stored===28,'retain kinetic');cast(3);check(!stored,'consume')
 begin(2,6);step(1.6);cast(0,true);check(energy===1&&mastery.exposed>elapsed,'charged lock')
 cast(1);check(energy===0&&barrier===0,'allocate repair power without shield')
 begin(2,6);cast(0);cast(2);check(energy===2,'reactor');cast(3);check(!energy,'unibeam')
 begin(3,6);step(2);damage('wall');check(energy===1,'rage');cast(1,true);check(!energy,'rage healing')
 begin(4);cast(0);check(energy===1,'mjolnir');cast(0);check(energy===2&&!mastery.expires,'recall');cast(3);check(!energy,'storm')
 begin(5,6);step(1.61);cast(1)
 check(cds[1]===5.5&&barrier===0&&energy===1&&mastery.stagger>elapsed,'Cyttorak bind')
 cast(2);check(flight===3.2&&mastery.portal>elapsed,'portal')
 cast(2);check(!mastery.portal&&lane===mastery.anchor,'return through portal')
 const seals=energy;cast(0,true);check(energy===seals+1&&mastery.exposed>elapsed,'charged bolt')
 cast(3);check(!energy&&mastery.wind>elapsed&&mastery.stagger===elapsed+2,'Watoomb opening')
 begin(5);energy=2;cast(3,true);check(!mastery.ritual&&!energy&&mastery.wind>elapsed,'fallback to wind below three seals');begin(5)
 energy=3;pressSkill(3,'r');holds.get('r').start-=460;releaseSkill('r')
 check(mastery.ritual===.65&&!energy,'open book')
 step(.25);fx.begin(t,false,false);animateActors(.1);fx.finish()
 const book=hero.root.getObjectByName('Darkhold')
 check(book.visible&&book.position.z>.4&&hero.head.rotation.x>.22,'book in front, head lowered')
 check(mastery.ritual>0&&!hero.root.userData.corrupt,'ritual in progress')
 step(.45);check(mastery.corrupt&&hero.root.userData.corrupt,'dark form')
 cast(2);const anchor=mastery.anchor
 cast(0,true);cast(1);check(mastery.echoAt&&mastery.copiedWard&&mastery.souls===8,'rift synergy')
 fx.begin(t,false,false);animateActors(.1);fx.finish()
 check(mastery.rift>elapsed&&fx.stats().finite&&hero.root.visible,'rift active')
 cast(2);check(lane===anchor&&!mastery.rift&&!mastery.echoAt,'close rift')
 step(.3);check(!mastery.echoAt,'delayed note')
 cast(3);check(!mastery.corrupt&&!hero.root.userData.corrupt&&cds[3]===22,'incursion')
 begin(5);switchSorcery(true);health=1;step(.05);check(!mastery.corrupt,'low health reversion')
 begin(5);switchSorcery(true);mastery.until=elapsed+.01;step(.05);check(!mastery.corrupt,'expired')
 begin(6);cast(3);check(!uses[3]&&!cds[3],'locked snap')
 cast(0);step(3.1);cast(0);check(mastery.mask===1,'duplicate pair')
 cast(2);cast(1);check(mastery.mask===7&&stoneSeen.size===6,'six stones')
 for(let j=0;j<2;j++)events[j]={...events[j],bad:[-1,1],type:['drone','wall'],safe:0,lives:[8,18]}
 for(const row of events.slice(2)){row.bad=[];row.type=[];row.lives=[]}
 cast(3);check(!mastery.mask&&uses[3]===1,'snap consumed')
 check(events.reduce((n,e)=>n+e.bad.length,0)===2,'snap halves non-boss targets')
 begin(10,6);charge=5;cast(3);cast(3);check(!bots&&uses[3]===2,'early detonation')
 begin(7);cast(1);check(barrier===0&&mastery.feathers===1,'solar feather without shield')
 cast(2);check(mastery.feathers===2,'keep overheal feather on takeoff')
 events[0].safe=-1;move(-1);step(.2);check(mastery.feathers===3,'unique feather lanes')
 events[0].safe=1;move(1);step(.4);check(mastery.feathers===3&&mastery.route.length===3,'feather cap and third lane');cast(3);check(!barrier&&!mastery.feathers,'corona discharge')
 begin(8);lane=omenLane();x=lane*2;cast(0);check(energy===2,'omens');cast(3);check(!energy,'tempest')
 begin(9);cast(1);cast(2);check(!barrier,'iron drive')
 // Fresh encounters for early recasts, cooldown expiry, and guard/flight outcomes.
 for(let h=11;h<20;h++){
 for(let i=0;i<4;i++){
 begin(h,13);step(1.61);alignBoss();health=maxHP-36
 if(h===18&&i===2)bosses[warden].root.position.x=landingLane(events,scroll,speed(),currentLane(),0).lane*2
 const s=kit.skills[i],hp=health,enemy=bossLife
 cast(i)
 check(uses[i]===1&&cds[i]===s.cd&&cdMax[i]===s.cd,'cd start '+h+'/'+i)
 const flightDelay=mastery.attacks.length?.43:0
 if(flightDelay){
  check(enemy===bossLife,'no hit at release '+[h,i])
  step(flightDelay)
 }
 if(s.power)check(enemy-bossLife===boosted(dealt(s.power,s.type,13)),'base damage '+[h,i,enemy-bossLife,s.power])
 if(s.heal)check(health===hp+(h===14?12:s.heal),'recovery')
 if(s.guard)check(barrier===s.guard&&armour===s.time,'shield')
 if(s.dash||s.fly){damage('brute');check(hp===health,'evade')}
 step(s.cd-.055-flightDelay);cast(i);check(uses[i]===1,'early recast')
 step(.096);cast(i);check(uses[i]===2,'ready recast')
 }
 begin(h,13);step(1.6);alignBoss()
 if(h===18){
 cast(1);const hp=health;damage('strike',13);damage('brute')
 check(!energy&&health===hp,'two interceptions')
 damage('wall');check(health<hp,'third hit')
 begin(h,13);step(1.6);cast(1);step(5.05);check(!energy&&!imageTime,'expired doubles')
 const dest=landingLane(events,scroll,speed(),currentLane(),0).lane;cast(2);check(lane===dest&&x===dest*2&&energy===1,'blink')
 begin(h,13);step(1.6);cast(1)
 let before=bossLife;cast(0);step(.38);check(before-bossLife===boosted(dealt(50,1,13))&&energy===2,'double daggers')
 alignBoss();before=bossLife;cast(3);check(before-bossLife===boosted(125)&&mastery.boss.broken>elapsed&&energy===0,'stories consumes decoys')
 const at=scroll,clock=bossTimer;step(1.45)
 check(scroll===at&&bossTimer===clock&&cds[3]<11,'time stop')
 step(.11);check(scroll>at&&bossTimer<clock&&energy===1,'time resume with one decoy')
 continue
 }
 if(h===19){
 cast(0);cast(2);step(2.4);cast(0);check(energy===3,'drone assembly')
 health=maxHP-40;cast(1);check(health===maxHP-8&&energy===2&&barrier===0,'drone repair')
 begin(h,13);step(1.6);health=1;energy=3;damage('brute')
 check(health===32&&!energy&&grace===1,'backup')
 const before=bossLife;energy=3;cast(3,true);check(before-bossLife===boosted(dealt(170,2,13))&&!energy,'imperative')
 continue
 }
 if(h===16){
 cast(0);cast(1);step(.38);const health0=health
 damage('wall')
 check(energy===2&&health===health0&&barrier<48,'shield collects metal on block')
 step(2.65);alignBoss();cast(0);step(.38);check(energy===3,'metal cap')
 alignBoss();const before=bossLife
 cast(3);check(!energy&&slow===2&&before-bossLife===boosted(dealt(174,2,13)),'geomagnetic collapse')
 begin(16,13);step(1.61);cast(2)
 const oldScore=score
 for(let n=0;n<95;n++){lane=events[0].safe===1?-1:1;t+=1/60;update(1/60)}
 check(score>oldScore,'magnetic rune pickup')
 continue
 }
 if(h===17){
 for(const e of events)e.medkit=false
 health-=50;cast(1);step(1.05)
 check(health===maxHP-43,'active healing')
 damage('wall');const wounded=health
 step(3.01);check(health===wounded&&regenLeft===0,'damage interrupts healing')
 for(const e of events)e.medkit=false
 damage('wall');const wounded2=health
 step(3.84);check(health===wounded2,'passive delay '+[health,wounded2,restTime,regenTick])
 step(.25);check(health===wounded2+2,'passive recovery')
 cast(0);cast(3);check(cds[0]===0&&rageLeft===5,'rage refund')
 cast(0);check(cds[0]===1.1,'rage cooldown');step(5.1)
 cast(0);check(cds[0]===2.2&&!rageLeft,'rage expires')
 continue
 }
 if(h===12){cast(0);cast(1);cast(2)}
 else if(h===15){lane=0;x=0;cast(2);for(const b of [-1,0,1]){lane=b;for(let n=0;n<12;n++)update(1/60)}}
 else{for(let j=0;j<3;j++){lane=j-1;x=lane*2;alignBoss();cast(0);if(j<2)step(kit.skills[0].cd+.04)}}
 if(h===11||h===14)step(.38)
 check(energy===3,'passive stack '+h)
 if(h===15)cast(2)
 health=maxHP-30
 alignBoss();const before=bossLife
 cast(3)
 const ult=kit.skills[3]
 check(energy===0&&before-bossLife===boosted(dealt(ult.power+[48,42,63,45,48][h-11],ult.type,13)),'passive impact '+h)
 if(h===12||h===15)check(cds[0]===0,'Q refund')
 if(h===12||h===14)check(health===maxHP-(h===12?6:9),'passive healing')
 if(h===13)check(!mastery.mask&&mastery.stagger>elapsed,'dragons consume nests')
 }
 begin(20);cast(3);cast(0);cast(1);cast(2);check(mastery.stability===1&&voidForm,'void reserves')
 cds[0]=0;cast(0);check(!voidForm&&!mastery.stability&&cds[3]===12,'forced reversion')
 begin(20,13);step(1.6);alignBoss()
 const hpBefore=health;grace=0;damage('wall')
 check(hpBefore-health===Math.max(1,Math.round(dealt(enemyStats.wall[1],enemyStats.wall[2],20)*.65)),'sentry 35% DR')
 check(!voidForm&&!hero.getVoid(),'sentry initial normal form')
 const bBefore=bossLife
 cast(0);check(bBefore-bossLife===boosted(dealt(42,2,13)),'sentry solar beam')
 const hpMid=health;cast(1);check(barrier===0&&health===Math.min(maxHP,hpMid+18)&&mastery.stability===1,'sentry rebuild')
 cast(2);check(flight===2.3&&bossLife===bBefore-boosted(dealt(42,2,13))-boosted(dealt(52,2,13)),'sentry flight')
 cast(3);check(voidForm&&hero.getVoid()&&cds[3]===1.5&&cds[0]===0&&cds[1]===0&&cds[2]===0,'void transform + 1.5s CD + reset')
 health=maxHP-20
 const vBoss0=bossLife,bounty0=bounty
 // Only this row is part of the erasure fixture. Generated rows can also
 // be in range and award bounty independently.
 lane=x=0;alignBoss();events.length=0;nextRow=scroll+28
 events[0]={id:99,at:scroll+8,safe:1,bad:[0,-1],type:['wall','brute'],lives:[enemyStats.wall[0],enemyStats.brute[0]],medkit:false}
 cast(0)
 check(events[0].bad.join()==='-1'&&bounty===bounty0+95&&health===maxHP-17,'void touch shadow erasure + sustain')
 check(vBoss0-bossLife===boosted(dealt(52,3,13)),'void touch boss damage')
 step(12.05);cast(3)
 check(!voidForm&&!hero.getVoid()&&cds[3]===12&&cds[0]===0&&cds[1]===0&&cds[2]===0,'return to sentry form + 12s CD')
 let wins=0,fail=[],times=[]
 for(let p=0;p<kits.length;p++){
 let sum=0
 for(let b=0;b<kits.length;b++){
 begin(p,b);step(1.6)
 animateActors(.016);showObjects()
 check(hero.hand.getWorldPosition(V(0,0,0)).toArray().every(Number.isFinite),'3D pose')
 step(32,true);sum+=elapsed
 if(won&&mode==='over')wins++;else fail.push([p,b,bossLife])
 }
 console.log('Matchups completed',kits.length*(p+1))
 times.push([kits[p].name,(sum/kits.length).toFixed(1)])
 }
 check(prev===localStorage.doomRecord,'practice score leaked')
 begin(0);step(16);check(warden===10,'replacement boss')
 begin(10);let found=new Set(),terrains=new Set(),types=new Set()
 // Boss and scene recovery beats change elapsed time, not roster coverage.
 const covered=()=>found.size===20&&terrains.size===worlds.length&&Object.keys(enemyStats).every(type=>types.has(type))&&kills>=20
 for(let i=0;i<1200;i++){
 step(1,true);if(warden>=0)found.add(warden);terrains.add(currentWorld)
 for(let e of events)for(let type of e.type)types.add(type)
 if(covered())break
 }
 check(covered(),'endless '+JSON.stringify({bosses:found.size,kills,terrains:terrains.size,types:[...types],meters:scroll}))
 return {cooldowns:36,passives:9,counts,wins,fail,times,kills,meters:Math.round(scroll),terrains:terrains.size,enemies:[...types]}
 },
 shot(h,b,seconds,moves,world){
 theme=world;begin(h,b);step(seconds);animateActors(.016)
 for(let i of moves)if(i===4)step(.95);else cast(i)
 step(.31);draw(.31);display()
 return [kit.name,bots,bossLife,health,R.info.render.calls,R.info.render.triangles]
 }
}
`
const code=require('esbuild').buildSync({stdin:{contents:src,resolveDir:process.cwd()+'/src'},write:false,bundle:true,minify:true}).outputFiles[0].text
const html=fs.readFileSync('Crownfall-Nexus.html','utf8')
fs.mkdirSync('dist/fixtures',{recursive:true})
const fixture='dist/fixtures/check-'+process.pid+'.html'
fs.writeFileSync(fixture,html.slice(0,html.indexOf('<script>'))+'<script>'+code.replace('SKYDATA',fs.readFileSync('assets/sky.jpg').toString('base64'))+'</script></body></html>')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:process.env.NATIVE_GPU==='1'?['--disable-accelerated-2d-canvas']:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1152,height:648}})
let errors=[]
p.on('pageerror',e=>{console.log(e.stack.slice(0,440));errors.push(e.message)})
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,500))})
await p.goto(require('node:url').pathToFileURL(fixture).href)
p.on('console',msg=>{if(msg.text().startsWith('Matchups completed'))console.log(msg.text())})
const result=await p.evaluate(()=>sim.suite())
console.log(result)
if(result.fail.length)process.exitCode=1
if(!process.env.SKIP_SHOTS)for(let [n,...a] of [["illusion",18,19,5.2,[1,0],0],["gravitic",19,18,5.1,[2],5],["magnet",16,17,5.2,[0,1,3],3],["logan",17,16,5.1,[3],1],["ride",11,12,5.2,[2],2],["moon",12,13,4.9,[3],1],["knull",13,14,5.3,[3],3],["venom",14,15,5.4,[3],4],["spidey",15,11,5.3,[2,3],5],['target',10,0,8.5,[3,4],0],['legion',10,6,8.4,[3,0],0],['skyfall',10,5,8.7,[3,2,1,0],0],['hammer',4,3,4.2,[0],1],['smash',3,0,5.2,[3],4],['stars',6,4,4.7,[3],3],['furnace',9,10,3.8,[],2],['arc',2,-1,7.3,[],5]]){
 console.log(n,await p.evaluate(args=>sim.shot(...args),a))
 await p.waitForTimeout(300);await p.screenshot({path:'dist/captures/verify/'+n+'.jpg',quality:95})
}
if(errors.length)throw Error(errors.slice(0,3).join(' '))
await b.close();fs.rmSync(fixture)
})().catch(e=>{console.log(e.message.slice(0,850));process.exit(1)})
