const assert=require('node:assert/strict')
class Storage{
 constructor(){this.data=new Map();this.failOnce=false}
 getItem(key){return this.data.get(key)??null}
 setItem(key,value){if(this.failOnce){this.failOnce=false;throw Error('quota')}this.data.set(key,String(value))}
 removeItem(key){this.data.delete(key)}
}
global.localStorage=new Storage()
const code=require('esbuild').buildSync({stdin:{contents:"export * from './settings.js';export * from './profile.js';export * from './backup.js';export * from './training.js';export * from './relics-draft.js'",resolveDir:process.cwd()+'/src'},bundle:true,write:false,platform:'node'}).outputFiles[0].text
const mod={exports:{}};new Function('require','module','exports',code)(require,mod,mod.exports)
const api=mod.exports
assert.equal(api.validateSettings({quality:'ultra',effects:999,swipe:-2,music:NaN}).quality,'auto')
assert.equal(api.validateSettings({effects:999}).effects,1)
assert.equal(api.validateSettings({swipe:-2}).swipe,.6)
const storage=new Storage()
storage.setItem('cfHero','10');storage.setItem('doomRecord','1234')
const backup=api.createBackup(storage),preview=api.inspectBackup(backup)
assert.equal(preview.keys,2)
storage.setItem('cfHero','3');api.restoreBackup(backup,storage);assert.equal(storage.getItem('cfHero'),'10')
storage.setItem('cfHero','4');storage.failOnce=true
assert.throws(()=>api.restoreBackup(backup,storage),/storage-unavailable/)
assert.equal(storage.getItem('cfHero'),'4','A failed restore must preserve existing saves')
for(const input of ['{}','bad json',JSON.stringify({format:'crownfall-save',version:2,data:{cfHero:'10'}}),JSON.stringify({format:'crownfall-save',version:1,data:{password:'x'}}),JSON.stringify({format:'crownfall-save',version:1,data:{cfHero:'24'}}),JSON.stringify({format:'crownfall-save',version:1,data:{'cf.chronicle.1':'{"log":[{}],"count":1,"high":0,"total":0}'}}),'x'.repeat(1000001)])assert.throws(()=>api.inspectBackup(input))
assert.doesNotThrow(()=>api.inspectBackup(JSON.stringify({format:'crownfall-save',version:1,data:{cfHero:'23'}})))
const history={log:[{id:'test',hero:10,boss:-1,time:12,points:20,runes:2,kills:0,meters:20,combo:2,at:Date.now(),uses:[1,0,0,0],status:'end'}],count:1,total:12,high:20}
storage.setItem('cf.chronicle.1',JSON.stringify(history));assert.equal(api.inspectBackup(api.createBackup(storage)).runs,1)
api.trackRun({id:'one',hero:10,mode:'endless',time:0,status:'running'})
api.trackRun({id:'one',hero:10,mode:'endless',time:10,status:'running'})
api.trackRun({id:'one',hero:10,mode:'endless',time:20,status:'lost',cause:'wall'})
api.trackRun({id:'one',hero:10,mode:'endless',time:20,status:'lost',cause:'wall'})
assert.equal(api.profileSnapshot().totals.starts,1)
assert.equal(api.profileSnapshot().totals.seconds,20)
assert.equal(api.profileSnapshot().totals.finished,1,'Repeated checkpoints must not duplicate completed runs')
api.trackRun({id:'interrupted',hero:0,mode:'practice',time:4,status:'running'});api.abandonInterruptedRuns()
assert.equal(api.profileSnapshot().runs[0].status,'left')
assert.equal(api.claimReward('doom'),false)
api.trackContract('legions',3);assert.equal(api.claimReward('doom'),true);assert.equal(api.claimReward('doom'),false)
assert.equal(api.equipReward('doom'),true);assert.equal(api.rewardInfo().frame,'emerald')
assert.equal(api.equipReward('rush'),false)
const daily=api.dailyTasks()[0];api.trackMetric(daily.metric,daily.target)
assert.equal(api.claimReward(daily.id,true),true);assert.equal(api.claimReward(daily.id,true),false)
assert.equal(api.profileSnapshot().laurels,1)
assert.equal(api.validateProfile({daily:{day:'2000-01-01',metrics:{runes:999},claimed:['runes']}}).daily.claimed.length,0)
let stage=-1
const training=api.createTraining(step=>stage=step)
training.start();training.action('cast',3);training.tick(1);assert.equal(stage,0)
for(const kind of ['move','jump','guard','dodge']){training.action(kind);training.tick(1)}
assert.equal(stage,4)
training.action('cast',1);training.tick(9);training.action('cast',2);training.action('cast',0);training.tick(1);assert.equal(stage,4,'An expired combo must not pass')
for(const slot of [1,2,0])training.action('cast',slot)
training.tick(1);assert.equal(stage,5);training.action('cast',3);training.tick(1);assert.equal(stage,6)
training.stop();assert.equal(training.active,false)
const relics=api.createRelicState(),add=id=>api.applyBlessing(relics,api.BLESSINGS.find(b=>b.id===id),{heal(){},addMaxHp(){}},10)
add('aegis');add('counter');assert.equal(relics.guardHeal,8);assert.ok(Math.abs(relics.shieldMult-1.3)<1e-8)
add('shadowstep');assert.ok(Math.abs(relics.shieldMult-1.3)<1e-8,'A synergy must activate only once')
add('legion');add('chrono');assert.equal(relics.botPower,.4)
assert.ok(api.describeBuild(relics,10).items.length>=5)
for(let hero=0;hero<24;hero++){
 const state=api.createRelicState()
 for(let n=0;n<80;n++){
  const choices=api.rollBlessings(state,3,hero,()=>.3)
  assert.ok(choices.length>0&&new Set(choices.map(b=>b.id)).size===choices.length)
  assert.ok(choices.every(b=>b.hero===undefined||b.hero===hero))
  const b=choices[0];api.applyBlessing(state,b,{heal(){},addMaxHp(){}},hero)
 }
 for(const id of ['magnet','pierce','shatter','spark','cadence','gale'])assert.ok(state.owned.filter(v=>v===id).length<=1,'Singleton relic must never reappear: '+id)
}
console.log('PASS: settings, validated backup/rollback, legacy history, local statistics, reward claims, daily reset, training and relic paths')
