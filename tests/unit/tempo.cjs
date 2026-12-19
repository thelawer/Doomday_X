const assert=require('node:assert/strict'),{buildSync}=require('esbuild')
const code=buildSync({stdin:{contents:"export * from './tempo.js';export {combatHint} from './combat-guide.js';export {validateSettings} from './settings.js'",resolveDir:process.cwd()+'/src'},bundle:true,write:false,platform:'node'}).outputFiles[0].text
const mod={exports:{}};new Function('require','module','exports',code)(require,mod,mod.exports)
const {createTempo,bossRhythm,combatHint,validateSettings}=mod.exports
const samples=[]
for(const fps of [30,60,144]){
 const tempo=createTempo(),dt=1/fps
 const step=(seconds,boss=false,phase=false,start=0)=>{for(let j=0;j<seconds*fps;j++)tempo.step(dt,start+j*dt,boss,phase)}
 step(30);const running=tempo.speed
 assert.ok(running>14&&running<18)
 step(2,true,false,30);const arrival=tempo.speed
 assert.ok(arrival<running-1&&tempo.recovering,'Boss arrival must audibly/visibly change the pace')
 step(28,true,false,32);const pressure=tempo.speed
 assert.ok(pressure>arrival+3&&!tempo.recovering)
 const phase1=tempo.speed;step(8,true,true,60);assert.ok(tempo.speed>phase1+.3)
 step(2,false,false,68);assert.ok(tempo.recovering,'Defeat gives a recovery beat')
 step(15,false,false,70);assert.ok(!tempo.recovering)
 const before=tempo.speed;tempo.scene();step(2,false,false,85);assert.ok(tempo.speed<before-.8)
 tempo.reset();assert.equal(tempo.speed,9.2)
 tempo.step(NaN,0,false);assert.equal(tempo.speed,9.2)
 samples.push({fps,running,arrival,pressure})
}
assert.ok(Math.max(...samples.map(s=>s.running))-Math.min(...samples.map(s=>s.running))<.06,'Frame rate must not alter the progression')
for(const phase of [false,true]){
 const values=Array.from({length:4},(_,i)=>bossRhythm(i,phase))
 assert.ok(values.every(v=>v>=.7)&&values[3]>values[0]+.9,'Attack phrases need a fair recovery window')
}
assert.ok([0,1,2,3].reduce((s,i)=>s+bossRhythm(i,true),0)<[0,1,2,3].reduce((s,i)=>s+bossRhythm(i,false),0))
const state={elapsed:20,seconds:1,threat:true,guard:{guard:24},mobility:{fly:2},guardReady:true,mobilityReady:true,lightning:false}
assert.equal(combatHint(state).key,'guard')
assert.equal(combatHint({...state,guard:{heal:27}}).key,'mobility','Healing must not be presented as a shield')
assert.equal(combatHint({...state,guardReady:false,lightning:true}).key,'dodge','Flight must not be recommended against lightning')
assert.equal(combatHint({...state,guardReady:false,mobilityReady:false}).key,'dodge')
assert.equal(combatHint({...state,threat:false}),null)
assert.equal(combatHint({...state,threat:false,elapsed:0}).key,'intro')
assert.equal(validateSettings({}).hints,true)
assert.equal(validateSettings({hints:false}).hints,false)
assert.equal(validateSettings({hints:'false'}).hints,true)
console.log('PASS: progressive pace, smooth boss/scene recovery, phase-two attack phrases and capability-aware guidance',samples)
