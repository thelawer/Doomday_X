const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright')
const {prepare}=require('../harness.cjs')
const fixture=prepare(process.env.SEQUENCE==='1'?'runner-sequence':process.env.PROOF==='1'?'runner-proof':'runner-03',`
const boosted=points=>Math.round(points*1.06)
const verify=(condition,msg)=>{if(!condition)throw Error(msg+' · '+player+' '+elapsed+'s')}
const row=(at,bad=[0,1],type=bad.map(()=>'brute'),hp=1000)=>({id:0,at,bad,safe:lanes.find(l=>!bad.includes(l)),lives:bad.map(()=>hp),type,aimed:true,origins:{}})
function setup(id,alternate=false,enemy=true){
 modeSet('menu');selectHero(id);quiet=true;practice=0;start()
 nextRow=10000;nextBoss=Infinity
 warden=enemy?0:-1;bossMax=bossLife=10000;bossTimer=bossLimit=300
 bosses[0].root.position.set(0,3,-13)
 events=[];elapsed=2;t=2
 if(alternate&&id!==21){
  if(id===5)switchSorcery(true)
  else{mastery.stability=6;changeForm(true)}
 }
}
function advance(seconds,rate=60){
 for(let j=0;j<Math.round(seconds*rate)&&mode==='play';j++){
  t+=1/rate;update(1/rate)
 }
}
function resources(id){
 if(id===10)charge=5
 if(id===6)mastery.mask=7
}
function full(id,alt){
 const m=mastery
 if(id===21)mastery.mask=7
 if(id===0)energy=1
 if(id===1)stored=34
 if([2,3,4,5,8,11,12,13,14,15,16,19].includes(id))energy=3
 if(id===5&&alt){energy=0;m.souls=8;m.soulTime=elapsed+4}
 if(id===7){m.feathers=3;m.mask=7;m.route=[0,1,-1]}
 if(id===9)m.marks=3
 if(id===12||id===13)m.mask=7
 if(id===17)restTime=4
 if(id===18){m.images=[-1,1];energy=2;imageTime=5}
 if(id===20)m.stability=alt?7:3
}
function pose(dt){
 fx.begin(t,reduced,false);showObjects();animateActors(dt);fx.finish()
 const result=fx.stats()
 verify(result.finite&&!result.overflow&&result.vertices>0,'bad geometry '+JSON.stringify(result))
 return result.vertices
}
window.allSkills=()=>{
 const report=[]
 for(let profile=0;profile<27;profile++){
  const id=profile>=25?profile-3:profile>=23?21:profile-(profile>=6)-(profile===22),alt=profile===6||profile===22||profile===24
  for(let i=0;i<4;i++){
   const label=profileFor(id,alt).name+' '+'QEFR'[i]
   let peak=0,measurement
   for(const scene of ['run','jump','turn','slide','air','single','group','boss','full','empty','hazards']){
    setup(id,alt,scene==='boss'||scene==='air'||scene==='full')
    resources(id)
    if(scene==='full')full(id,alt)
    if(scene==='jump'){jump();advance(.15)}
    if(scene==='turn'){move(1);advance(.05)}
    if(scene==='slide'){slide();advance(.1)}
    if(scene==='air'){flightTime=flight=1.5;advance(.4)}
    if(scene==='single')events=[row(11,[0])]
    if(scene==='group')events=[row(9),row(23),row(36)]
    if(scene==='hazards')events=[row(8,[0],['gate']),{...row(18,[0],['strike']),bossKind:3,range:21},row(31,[0],['wall'])]
    if(scene==='empty'&&((id===10||id===6)&&i===3)){
     charge=mastery.mask=0;cast(i);verify(!uses[i]&&!cds[i],label+' resource lock')
     resources(id)
    }
    verify(+skills[i].querySelector('svg').dataset.icon===4*(profile===24?23:profile)+i,label+' wrong icon')
    const spec=profileFor(id,alt).skills[i]
    const action=activeKit(id,alt)[i]
    for(const k of ['cd','power','type'])verify(action[k]===spec[k],label+' changed '+k)
    if(scene==='boss')health=maxHP-50
    const before=scroll
    cast(i,id===21&&alt)
    if(scene==='boss'){
     measurement={hp:maxHP,cd:spec.cd,power:spec.power,type:spec.type,immediate:10000-bossLife,guard:barrier,air:flight,dash}
     verify(uses[i]===1&&cds[i]>0,label+' missing activation')
     advance(6.1)
     Object.assign(measurement,{damage:10000-bossLife,netHP:health-maxHP+50,interrupt:Math.max(0,mastery.stagger-2)})
    }
    verify(uses[i]===1&&(scene==='boss'||cds[i]>0),label+' missing cast '+scene)
    if(scene==='full'){
     advance(6.1);measurement.fullDamage=10000-bossLife
     verify(measurement.fullDamage>=0&&Number.isFinite(health),label+' full resource')
    }
    if(scene==='run'||scene==='group'){
     if(scene==='run')impactClock=0
     advance(.15);peak=Math.max(peak,pose(.15))
     advance(.22);peak=Math.max(peak,pose(.22))
    }else advance(.05)
    verify(Number.isFinite(bossLife+health+scroll+energy+cds[i])&&health<=maxHP,label+' invalid state')
    verify(scroll>before||id===18&&i===3,label+' stopped road')
    if(scene==='empty'){
     const prior=uses[i]
     if(!(id===4&&i===0||id===5&&i===2||id===10&&i===3)){
      cast(i);verify(uses[i]===prior,label+' repeated use')
     }
     advance(Math.max(6.3,cds[i]+.1))
     verify(!mastery.pulses.length&&!mastery.attacks.length&&!mastery.weapon&&cds[i]<.0001,label+' cleanup or cooldown')
    }
   }
   report.push({profile,slot:i,label,peak,...measurement})
  }
 }
 return report
}
window.contacts=()=>{
 setup(23)
 bossLife=7;practice=1
 const actual=hitBoss(130,2,0xff2831,{slot:3})
 verify(actual===7&&bossLife===0&&$('dealt').textContent.startsWith('−7 '),'lethal damage label')
 practice=0
 // Exercise the extra attacks through the live cast path with a full kit.
 for(const id of [0,1,2,3,4,6,7,8,9,11,12,13,14,15,17,18,19]){
  for(let slot=0;slot<4;slot++){
   setup(id);resources(id);full(id,false)
   if(id===0&&slot===2)mastery.expires=elapsed+1
   if(id===17&&slot===0)rageLeft=2
   events=[row(16,[0,1],['fiend','fiend'])]
   cast(slot,id===2&&slot===0)
   const thrown=(id===0||id===4)&&slot===0
   verify(thrown?mastery.weapon?.ricochet:mastery.pulses.some(job=>job.pattern&&job.slot===slot),'missing technique '+'QEFR'[slot])
  }
 }
 setup(2,false,false)
 const locked=row(15,[0]);events=[locked];cast(1)
 const previous=members(locked)[0]
 locked.type=['fiend'];advance(.4)
 verify(members(locked)[0]!==previous&&locked.lives[0]===1000,'a new unit cannot inherit the reactor lock')
 setup(15,false,false)
 const shots={...row(18,[-1,1],['strike','strike']),bossKind:0,slot:0,range:18}
 const pits={...row(27,[0],['strike']),bossKind:3,slot:0,range:27}
 events=[shots,pits];cast(1);advance(.21)
 verify(!shots.bad.length&&pits.bad.length===1,'spider sense deflects ordinary shots only')
 setup(13,false,false)
 const brood=row(24,[-1,0,1]);events=[brood];mastery.mask=7;cast(3)
 const impact=brood.lives.slice()
 for(let j=0;j<3;j++){
  advance(j?.21:.36)
  verify(brood.lives.every((hp,k)=>k<=j?hp<impact[k]:hp===impact[k]),'seeded dragons strike in order')
 }
 setup(18,false,false)
 const mirror=row(22,[-1,0,1]);events=[mirror];cast(1);advance(.32)
 verify(members(mirror)[0].mark>elapsed&&!members(mirror)[1].mark&&members(mirror)[2].mark>elapsed,'mirror marks only flank lanes')
 for(let profile=0;profile<27;profile++){
  const id=profile>=25?profile-3:profile>=23?21:profile-(profile>=6)-(profile===22),alt=profile===6||profile===22||profile===24
  setup(id,alt,false);resources(id)
  for(const slot of [1,2,0])cast(slot,id===21&&alt)
  verify(finisherReady(),'three distinct casts prime R')
  cast(3,id===21&&alt)
  verify(!finisherReady()&&mastery.pulses.filter(p=>p.fxKey==='overdrive').length===1,'overdrive queued once')
  advance(.42)
  const wave=row(scroll+10,[-1,0,1])
  events=[wave]
  advance(id===21?.27:.09)
  verify(wave.lives.every(hp=>hp<=1000-boosted(36))&&members(wave).every(u=>u.broken>elapsed),'overdrive pierces all lanes')
  verify(!mastery.pulses.some(p=>p.fxKey==='overdrive'),'overdrive expires')
 }
 setup(2);cast(0);cast(2);cast(0)
 verify(!finisherReady(),'repeated Q cannot replace E')
 setup(2);cast(0);cast(1);cast(2);advance(2);cast(3)
 verify(!mastery.pulses.some(p=>p.fxKey==='overdrive'),'expired chain cannot trigger overdrive')
 for(const rate of [30,60,120]){
  for(const id of [0,1,2,3,4,7,8,9,11,12,13,14,15,18,19]){
   setup(id,false,false);full(id,false)
   const wave=row(12,[-1,0,1])
   events=[wave];cast(3)
   verify(wave.lives.length===3&&wave.lives.every(hp=>hp<1000),'charged ultimate reaches every lane')
  }
  setup(6);cast(0);cast(1);cast(2);cast(3)
  verify(cds.slice(0,3).every(cd=>cd===0)&&cds[3]>0,'stone cycle reset')
  setup(17);cast(2);cast(3)
  verify(cds[2]===0&&rageLeft===5&&mastery.boss.broken>elapsed,'frenzy grants a second pounce')
  setup(2);cast(0);cast(2)
  verify(!cds[0]&&energy===2,'thruster reload')
  const hp=bossLife;cast(0)
  verify(hp-bossLife===boosted(29+10+12),'air shot uses prior cells')
  setup(13,false,false);mastery.mask=1
  const nests=row(12,[-1,0,1]);events=[nests];cast(1)
  verify(!mastery.mask&&nests.lives[0]===nests.lives[1]&&nests.lives[0]<1000&&nests.lives[2]===1000,'nest targets exactly two lanes')
  setup(18,false,false);cast(1);x=2;lane=1
  const doubles=row(14,[-1,0,1]);events=[doubles];cast(0);advance(.26,rate)
  verify(doubles.lives[0]<1000&&doubles.lives[0]===doubles.lives[2]&&doubles.lives[1]===1000,'overlapping doubles cannot hit twice')
  setup(10);charge=5;cast(3)
  for(const [bossKind,slot] of [[3,0],[4,0],[0,3]]){
   const area={...row(20,[0,-1],['strike','strike']),bossKind,slot,range:20}
   lockTargets(area,()=>.5)
   verify(area.bad.length===2&&!area.locks,'legion must not redirect area attacks')
  }
  const shot={...row(20,[0],['strike']),bossKind:0,slot:0,range:20}
  lockTargets(shot,()=>.5);verify(shot.locks[-1]===1,'wing intercept')
  events=[shot];advance(.75,rate);pose(1/rate)
  verify(clones[0].root.position.z<clones[1].root.position.z,'targeted bot braces')
  bots=0;x=-2;resolveThreat(shot);verify(health<maxHP,'expired bot cannot block')
  setup(0);cast(0);advance(.27,rate);cast(2)
  verify(!mastery.exposed&&bossLife===10000-boosted(29),'wait for returning shield')
  advance(.32,rate)
  verify(mastery.exposed>elapsed&&bossLife===10000-boosted(29)-boosted(47)&&mastery.boss.broken>elapsed&&!mastery.weapon,'catch on contact')
  setup(0);cast(0);advance(.4,rate);const before=cds[0]
  cast(0);verify(uses[0]===1&&cds[0]===before,'no repeat shield')
  setup(4);cast(0);advance(.31,rate);const cd=cds[0];cast(0)
  verify(cds[0]===cd,'recall preserves Q timer')
  setup(4);cast(0);advance(.21,rate);cast(1)
  advance(.35,rate);verify(energy===2&&bossLife===10000-boosted(32)-boosted(16),'E return uses physical damage')
  setup(17,false,false);events=[row(17,[0])]
  cast(0);advance(.23,rate);cast(2)
  verify(cds[0]>0,'no early claw reset')
  events[0].type=['drone'];advance(.41,rate)
  verify(cds[0]>0&&events[0].lives[0]>940,'dead mark must not reward leap')
  setup(14,false,false);events=[row(16,[0])]
  cast(0);advance(.3,rate);cast(2)
  verify(energy===1,'no early hunger')
  events[0].type=['drone'];advance(.46,rate)
  verify(energy===1,'no hunger from dead prey')
  setup(1);cast(0);advance(.2,rate);cast(2)
  verify(cds[2]===.48,'prepared pounce')
  bosses[0].root.position.x=2;advance(.4,rate)
  verify(bossLife===10000-boosted(25),'moved boss evades pounce')
  setup(7,false,false);events=[row(14,[0])]
  cast(0);move(1);verify(events[0].lives[0]===1000,'no instant spear')
  advance(.4,rate);verify(events[0].lives[0]<1000&&members(events[0])[0].mark>elapsed,'locked spear')
  setup(12,false,false);events=[row(12,[0]),row(25,[0])]
  cast(0);advance(.18,rate)
  verify(events[0].lives[0]<1000&&events[1].lives[0]===1000,'staggered crescent')
  advance(.21,rate);verify(events[1].lives[0]<1000,'second crescent')
  setup(16);cast(0);bosses[0].root.position.x=2;advance(.46,rate)
  verify(!energy&&bossLife===10000,'no scrap on miss')
  setup(3,false,false);events=[row(16,[0],['fiend'],1)];cast(0)
  advance(.4,rate);verify(!energy,'enemy kill is not a broken obstacle')
  setup(8);cast(1);flight=2;dash=0;damage('wall');verify(health<maxHP,'no flight through high walls')
  setup(0);cast(1);damage('strike',3);verify(!energy&&health<maxHP,'pit cannot be parried')
  setup(13,false,false);events=[row(8,[0]),row(18,[0]),row(29,[0]),row(39,[0])]
  cast(3);advance(.5,rate);verify(events[1].lives[0]===1000,'unseeded dragon stops at first row')
  setup(18);cast(1);cast(0);advance(.41,rate);verify(energy===2&&bossLife===10000-boosted(50),'one dagger hit with images')
  setup(19);cast(0);health=1;damage('brute');verify(!mastery.backup&&health===32,'one emergency repair')
 }
 setup(5)
 pressSkill(0,'hold')
 for(const step of [.12,.35,.65]){
  holds.get('hold').start=performance.now()-step*1000
  advance(1/60);pose(1/60)
  verify(!uses[0],'no premature release')
 }
 releaseSkill('hold');verify(uses[0]===1&&mastery.charged,'charged release')
 setup(4);cast(0);advance(.1);pose(.1)
 verify(returningProps[1].visible,'thrown model visible')
 health=0;update(1/60)
 verify(mode==='over'&&!mastery.weapon&&!returningProps[1].visible,'death cleans up weapon')
 setup(16);cast(0);verify(mastery.attacks.length===1,'metal in transit')
 health=0;update(1/60);verify(!mastery.attacks.length,'death clears airborne steel')
 setup(1);advance(.5);verify(bossLife===10000&&!energy,'fresh run')
 const initial=language()
 for(const locale of ['vi','en']){
  if(language()!==locale)flip()
  for(let n=0;n<27;n++){
   const id=n>=25?n-3:n>=23?21:n-(n>=6)-(n===22),alt=n===6||n===22||n===24
   for(let slot=0;slot<4;slot++){
    const card=skillText(id,slot,alt),s=profileFor(id,alt).skills[slot]
    verify(card.short&&card.name&&card.text&&card.text===(locale==='vi'?s.description:s.english),'missing localized skill')
   }
  }
 }
 if(language()!==initial)flip()
 return 'Contact and targeting checks passed at 30, 60 and 120 Hz. Both languages, charging and death cleanup passed.'
}
window.cases=()=>{
 const totals=[]
 for(const rate of [30,60,120]){
  for(let seals=0;seals<=3;seals++){
   setup(5);energy=seals;cast(3)
   verify(10000-bossLife===boosted(90+seals*15)&&mastery.stagger===4,'opening')
   move(1);jump();advance(1.8,rate)
   verify(10000-bossLife===boosted(90+seals*15)+4*boosted(20+seals*5)&&mastery.windAxis===0&&x===2,'fixed vortex')
   advance(.3,rate)
   verify(10000-bossLife===boosted(90+seals*15)+4*boosted(20+seals*5)+boosted(65+seals*20),'Watoomb total')
   totals.push(10000-bossLife)
  }
 }
 setup(5);energy=3;cast(3);bosses[0].root.position.x=2;advance(2.1)
 verify(10000-bossLife===boosted(135)+4*boosted(35),'missed finisher')
 setup(5,false,false);events=[row(32,[1],['fiend']),row(39,[-1],['brute'])]
 cast(3);advance(.4)
 verify(events[0].bad[0]===0&&events[1].bad[0]===-1,'gather light only')
 setup(5,false,false);events=[{...row(32,[-1,1],['fiend','brute']),safe:0}]
 cast(3);advance(.4);verify(events[0].pickupLane===0&&events[0].safe===-1,'keep rune position')
 for(let j=0;j<9;j++){burst(0,1,-4,63);particleStep(.085)}
 verify(new Set(particles).size===particles.length&&particles.length+particlePool.length===120,'particle ownership')
 setup(5);energy=3;cast(3,true);move(-1);jump();damage('brute')
 verify(health<maxHP&&jumpLeft>0&&lane===-1,'ritual is vulnerable')
 advance(.67);verify(mastery.corrupt&&cds.every(v=>!v),'ritual completion')
 setup(5,true);cast(2);cast(0,true);const afterQ=bossLife
 advance(.25);verify(afterQ-bossLife===boosted(207),'single rift multiplier')
 const beforeClose=bossLife;cast(2);verify(beforeClose-bossLife===boosted(72)&&!mastery.rift,'rift recast')
 setup(5,true);cast(2);cast(0);cast(2);const canceled=bossLife;advance(.25)
 verify(bossLife===canceled,'rift cancellation')
 setup(5,true);cast(2);advance(6.05);verify(10000-bossLife===boosted(72)+boosted(155)&&!mastery.rift,'natural rift')
 setup(5,true);mastery.until=elapsed+.05;advance(.1)
 verify(!mastery.corrupt&&bossLife===10000&&cds[3]>21,'timeout without Incursion')
 setup(5,true);health=16;damage('brute');verify(!mastery.corrupt&&bossLife===10000,'forced exit')
 setup(5,true);health=60;for(let j=0;j<30;j++)feedDarkhold()
 verify(health===maxHP&&mastery.until===mastery.limit,'extension cap')
 setup(5);energy=2;cast(3,true);verify(!mastery.ritual&&!energy&&bossLife===10000-boosted(120),'short seal fallback')
 setup(20);cast(1);cast(3);advance(.1);pose(.1);verify(hero.solarFront.value.y>0,'solar front');verify(mastery.stability===5&&voidForm,'control gain')
 advance(1.5);pose(.1);verify(hero.solarFront.value.y===0,'solar finish');cast(0);cast(1);cast(2);health=80;cast(3)
 verify(health===104&&!voidForm&&cds[3]===12,'dawn two points')
 setup(20,true);mastery.stability=1;health=80;cast(0)
 verify(!voidForm&&health===80&&bossLife===10000-boosted(52)&&cds[3]===12,'no free dawn')
 setup(10);charge=5;cast(3);cast(1);damage('brute')
 const stored=mastery.storedHit;verify(stored>0&&stored<=38,'stored force')
 cast(3);verify(10000-bossLife===boosted(86+stored)&&!bots,'detonation')
 setup(10);charge=5;cast(3);advance(10.1);verify(!bots&&bossLife===10000,'quiet shutdown')
 setup(4);cast(0);move(1);advance(.24);cast(0);verify(bossLife===10000-boosted(32),'no instant return damage');advance(.33);verify(energy===2&&bossLife===10000-boosted(32)-boosted(16),'hammer return')
 setup(16);energy=3;cast(2);verify(energy===3&&bossLife===10000,'no magnetic contact')
 setup(3,false,false);events=[row(22,[0],['wall'],36)];cast(2)
 verify(events[0].lives[0]===36,'jump startup');advance(1.62);verify(energy===1,'landing')
 setup(14,false,false);events=[row(39,[1])];cast(0);verify(!energy,'empty line')
 setup(0,false,false);events=[row(9),row(20)];cast(0)
 verify(events[0].lives[0]===1000&&events[1].lives[1]===1000,'no instant ricochet')
 move(-1);advance(.17);verify(events[0].lives[0]<1000&&events[1].lives[1]===1000,'first shield hit')
 advance(.18)
 verify(events[0].lives[0]<1000&&events[0].lives[1]===1000&&events[1].lives[1]<1000,'ricochet')
 advance(.16);verify(events[0].lives[1]<1000,'shield skips to an untouched flank after contact')
 setup(0);cast(0);move(1);advance(.4);verify(10000-bossLife===boosted(29),'locked release lane')
 advance(2);verify(10000-bossLife===boosted(29)&&!mastery.weapon,'no shield return damage')
 setup(0);cast(0);bosses[0].root.position.x=2;advance(.4);verify(bossLife===10000,'boss leaves stripe')
 setup(0,false,false);events=[row(14,[0])];cast(0)
 events[0].type=['fiend'];advance(.35);verify(events[0].lives[0]===1000,'no replacement target')
 setup(0);slide();damage('gate');verify(health===maxHP,'slide')
 advance(.75);damage('gate');verify(health<maxHP,'slide exit')
 setup(15);cast(0);cast(1);resolveThreat(row(scroll,[0]))
 verify(!cds[0]&&energy===1,'spider sense')
 setup(0);cast(1);damage('brute');verify(energy===1&&cds[1]===3.8,'timed guard')
 setup(2);cast(2);cast(0);verify(energy===2,'two reactor charges')
 advance(kit.skills[0].cd+.02);cast(0);verify(energy===3,'third reactor charge')
 setup(4);const attacker=row(scroll,[0]);cast(1);resolveThreat(attacker)
 verify(health===maxHP&&bossLife===10000&&attacker.lives[0]<1000,'return to actual source')
 setup(4);cast(0);advance(.24);cast(0);cast(1);damage('strike',warden);verify(energy===3,'third lightning charge')
 setup(14);cast(0);advance(.26);cast(2);advance(.32);verify(energy===2,'pounce gain')
 advance(kit.skills[0].cd+.02);cast(0);advance(.26);verify(energy===3,'third hunger charge')
 setup(5);energy=3;cast(3)
 for(const deadline of [.35,.75,1.15,1.55,2]){
  const n=deadline===2?4:Math.round((deadline-.35)/.4)
  advance(deadline-(elapsed-2)-1/60)
  verify(10000-bossLife===boosted(135)+n*boosted(35),'early gust '+deadline)
  advance(1/60)
  verify(10000-bossLife===boosted(135)+n*boosted(35)+boosted(deadline===2?125:35),'late gust '+deadline)
 }
 setup(5);bosses[0].root.position.x=1;cast(3);advance(2.05);verify(bossLife===10000-boosted(90)-4*boosted(20)-boosted(65),'one wide target')
 setup(5,false,false)
 const hazard=(at,kind,slot=0)=>({...row(at,[0],['strike']),bossKind:kind,slot,range:30})
 events=[hazard(22,2),hazard(30,3),hazard(38,4),hazard(47,2,3)]
 const [shot,hole,lightning,sweep]=events
 cast(3);verify(!shot.bad.length&&hole.bad.length&&lightning.bad.length,'deflect regular projectile only')
 advance(2.05);verify(!hole.bad.length&&lightning.bad.length&&sweep.bad.length,'crater, lightning and sweep')
 setup(5);cast(3);health=0;advance(.05)
 verify(mode==='over'&&!mastery.pulses.length&&!particles.length,'death cleanup')
 start();verify(!mastery.wind&&!dash&&!barrier&&health===maxHP,'restart')
 return totals
}
window.keyboardStart=()=>{setup(5);energy=3;quiet=false;audioInit()}
window.keyboardTick=()=>{
 verify(holds.size===1,'keyboard down')
 const hold=[...holds.values()][0]
 hold.start=performance.now()-460
 advance(.1);verify(mastery.ritual>0&&!energy,'held branch')
}
window.keyboardEnd=()=>{
 advance(.8);verify(mastery.corrupt&&uses[3]===1&&!holds.size&&lane===1,'one transformation '+[mastery.corrupt,uses[3],holds.size,lane])
 cast(1);verify(sound.voices()>0,'missing audio')
 const before=sound.voices();bell(440);verify(sound.voices()===before+3,'untracked rune chime')
 modeSet('menu');verify(!sound.voices(),'dangling audio')
 quiet=true
}
window.sample=(id,alt,i,seconds)=>{
 resize();setup(id,alt);resources(id)
 if(id===5&&!alt)energy=3
 if(id===5&&alt&&i===0)cast(2)
 if(id===10&&i===0){cast(3);advance(.51)}
 if(i===-1)slide();else cast(i,id===21&&alt)
 // Advance the effect clock in the same order as combat. A single large
 // draw delta can erase late pulses before their first frame.
 const frames=Math.round(seconds*60)
 for(let j=0;j<frames-1;j++){
  advance(1/60)
  fx.begin(t,reduced,perfTier>0||innerWidth<490,worldTime)
  showObjects();animateActors(1/60);fx.finish()
 }
 advance(1/60);display();draw(1/60)
 return {stats:fx.stats(),width:document.documentElement.scrollWidth,draws:R.info.render.calls,voice:sound?.voices()}
}
window.proofSheet=first=>{
 const sheet=document.createElement('canvas'),w=360,h=225,foot=29
 sheet.width=w*4;sheet.height=(h+foot)*Math.min(4,27-first)
 const c=sheet.getContext('2d',{willReadFrequently:true})
 c.fillStyle='#05100e';c.fillRect(0,0,sheet.width,sheet.height)
 c.font='bold 14px Manrope, sans-serif'
 const counts=[]
 for(let profile=first;profile<Math.min(27,first+4);profile++){
  const id=profile>=25?profile-3:profile>=23?21:profile-(profile>=6)-(profile===22),alt=profile===6||profile===22||profile===24
  for(let i=0;i<4;i++){
   const [life,contact]=castBeat(id,i,alt)
   const seconds=id===4&&i===3?.55:id===5&&!alt&&i===3?.78:Math.round(life*(contact+.12)*60)/60
   const result=sample(id,alt,i,seconds)
   verify(result.stats.finite&&!result.stats.overflow&&result.stats.vertices,'missing sample')
   const sx=i*w,sy=(profile-first)*(h+foot)
   c.drawImage(R.domElement,sx,sy,w,h)
   const data=c.getImageData(sx,sy,w,h).data
   let count=0
   for(let k=0;k<data.length;k+=16)if(data[k]+data[k+1]+data[k+2]>108)count++
   verify(count>60,'empty view')
   counts.push(count)
   c.fillStyle='#92ddc2';c.fillText(String(profile*4+i+1).padStart(2,'0')+'   '+'QEFR'[i],sx+10,sy+h+19)
   c.fillStyle='#f8f4e7';c.fillText(profileFor(id,alt).name,sx+69,sy+h+19)
   c.fillStyle='#aac0b7';c.fillText(seconds.toFixed(2)+' s',sx+w-63,sy+h+19)
  }
 }
 return {counts,image:sheet.toDataURL('image/jpeg',.94).split(',')[1]}
}
// Render actual gameplay at three different points on each cast timeline.
window.sequence=profile=>{
 resize()
 const id=profile>=25?profile-3:profile>=23?21:profile-(profile>=6)-(profile===22),alt=profile===6||profile===22||profile===24
 const canvas=document.createElement('canvas'),w=384,h=240,footer=27
 canvas.width=3*w;canvas.height=4*(h+footer)
 const c=canvas.getContext('2d',{willReadFrequently:true}),frames=[]
 c.fillStyle='#08101d';c.fillRect(0,0,canvas.width,canvas.height)
 c.font='bold 14px Manrope, sans-serif'
 for(let slot=0;slot<4;slot++){
  setup(id,alt);full(id,alt);resources(id)
  if(id===10&&slot!==3){cast(3);advance(.7)}
  if(id===5&&alt&&slot<2){cast(2);advance(.3)}
  if(id===0&&slot===2){cast(0);advance(.42)}
  events=[row(scroll+10,[0,1],['fiend','brute']),row(scroll+23,[-1,0],['drone','brute'])]
  if(slot===1)health=maxHP-40
  const [life,contact]=castBeat(id,slot,alt)
  const start=elapsed
  cast(slot,id===21&&alt||slot===0&&[2,5].includes(id))
  const point=mastery.attacks[0]
  const impact=point?point.speed?.064+10/(point.speed+speed()):point.end-elapsed:life*contact
  const times=id===5&&!alt&&slot===3?[.13,.76,2.08]:
   slot===0&&(id===0||id===4)?[.08,.2,.76]:
   id===3&&slot===2?[.16,.8,1.62]:
   id===20&&slot===3?[.06,.2,.4]:
   [Math.min(.1,impact*.48),impact+.02,Math.max(impact+.24,life*.86)]
  for(let j=0;j<3;j++){
   if(j===2&&slot===0&&(id===0||id===4)){move(1);advance(.19);cast(id===4?0:2);times[j]=elapsed-start+.15}
   if(j===2&&slot===2&&id!==0)move(-1)
   let remaining=times[j]-(elapsed-start)
   while(remaining>1e-6){
    const dt=Math.min(remaining,1/30);t+=dt;update(dt)
    if(remaining-dt<=1e-6){display();draw(dt)}
    else{fx.begin(t,reduced,perfTier>0,worldTime);showObjects();animateActors(dt);fx.finish()}
    remaining-=dt
   }
   const stats=fx.stats()
   verify(stats.finite&&!stats.overflow,'sequence geometry '+profile+'/'+slot+'/'+j)
   const x=j*w,y=slot*(h+footer)
   c.drawImage(R.domElement,x,y,w,h)
   const data=c.getImageData(x,y,w,h).data
   let bright=0,hash=0
   for(let k=0;k<data.length;k+=32){
    if(data[k]+data[k+1]+data[k+2]>110)bright++
    hash=(Math.imul(hash,31)+data[k]+2*data[k+1]+3*data[k+2])>>>0
   }
   verify(bright>52,'blank sequence frame')
   const name=profileFor(id,alt).name,no=profile*4+slot+1
   c.fillStyle='#89f9d1';c.fillText(String(no).padStart(2,'0')+'  '+'QEFR'[slot],x+10,y+h+18)
   c.fillStyle='#fff';c.fillText(name,x+72,y+h+18)
   c.fillStyle='#cacede';c.fillText((elapsed-start).toFixed(2)+' s',x+w-64,y+h+18)
   frames.push({no,j,time:+(elapsed-start).toFixed(3),hash,vertices:stats.vertices,bossDamage:10000-bossLife})
  }
  verify(new Set(frames.slice(-3).map(f=>f.hash)).size===3,'identical sequence frames')
 }
 return {image:canvas.toDataURL('image/jpeg',.93).split(',')[1],frames}
}
window.benchmark=async(n)=>{
 setup(5);settings.quality='low';applySettings();energy=3;cast(3);cast(1);cast(0,true)
 const gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const samples=[]
 for(let j=0;j<n+3;j++){
  const start=performance.now()
  advance(1/60);display();draw(1/60)
  gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  if(j>=3)samples.push(performance.now()-start)
 }
 return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),samples,geometry:R.info.memory.geometries,textures:R.info.memory.textures}
}
`)
;(async()=>{
 const proof=process.env.PROOF==='1'
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:proof||process.env.NATIVE_GPU==='1'?[]:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const folder='dist/runner-03'
 try{
  fs.mkdirSync(folder,{recursive:true})
  const page=await browser.newPage({viewport:{width:1120,height:760}}),errors=[]
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text().slice(0,480))})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.goto(fixture.url,{timeout:120000})
  if(process.env.SEQUENCE==='1'){
   await page.setViewportSize({width:800,height:500})
   await page.evaluate(()=>document.fonts.ready)
   const frames=[]
   fs.mkdirSync(folder+'/timeline',{recursive:true})
   for(let profile=0;profile<27;profile++){
    const group=await page.evaluate(p=>sequence(p),profile)
    fs.writeFileSync(folder+'/timeline/'+String(profile+1).padStart(2,'0')+'.jpg',Buffer.from(group.image,'base64'))
    frames.push(...group.frames)
    console.log('Profile',profile+1,frames.length,'rendered frames')
   }
   assert.equal(frames.length,27*4*3);assert.deepEqual(errors,[])
   fs.writeFileSync(folder+'/timeline/frames.json',JSON.stringify(frames,null,2))
   return
  }
  if(proof){
   await page.setViewportSize({width:800,height:500})
   await page.evaluate(()=>document.fonts.ready)
   let count=0
   for(let first=0;first<27;first+=4){
    const group=await page.evaluate(first=>proofSheet(first),first)
    count+=group.counts.length
    fs.writeFileSync(folder+'/sheet-'+(1+first/4)+'.jpg',Buffer.from(group.image,'base64'))
    console.log(count,'rendered views')
   }
   assert.equal(count,108);assert.deepEqual(errors,[])
   return
  }
  console.log(await page.evaluate(()=>contacts()))
  if(process.env.CONTACTS_ONLY==='1')return
  console.log('Watoomb at 30, 60, 120 Hz:',await page.evaluate(()=>cases()))
  await page.evaluate(()=>keyboardStart())
  await page.keyboard.down('r');await page.keyboard.press('d')
  await page.evaluate(()=>keyboardTick())
  await page.keyboard.up('r')
  await page.evaluate(()=>keyboardEnd())
  const skills=await page.evaluate(()=>allSkills())
  assert.equal(skills.length,108)
  fs.writeFileSync(folder+'/slots.json',JSON.stringify(skills,null,2))
  console.log('PASS: 108 slots × 11 scenarios, peak vertices',Math.max(...skills.map(s=>s.peak)))
  if(process.env.SHOTS==='1'){
   for(const [key,...args] of [['wind',5,false,3,.52],['compression',5,false,3,1.92],['rift',5,true,2,.48],['legion',10,false,3,.49],['beam',10,false,0,.29],['storm',4,false,3,.55],['slide',15,false,-1,.32],['transition',20,false,3,.12],['void',20,true,1,.31]]){
    const result=await page.evaluate(a=>sample(...a),args)
    assert.ok(result.stats.finite&&!result.stats.overflow)
    await page.screenshot({path:folder+'/'+key+'.png'})
   }
   for(const width of [390,320]){
    await page.setViewportSize({width,height:780})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    const mobile=await page.evaluate(()=>sample(5,false,3,.64))
    assert.ok(mobile.width<=width)
    await page.screenshot({path:folder+'/mobile-'+width+'.png'})
   }
   await page.setViewportSize({width:800,height:500})
   const profile=await page.evaluate(()=>benchmark(12))
   fs.writeFileSync(folder+'/perf.json',JSON.stringify(profile,null,2));console.log(profile)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(e=>{console.error(e);process.exitCode=1})
