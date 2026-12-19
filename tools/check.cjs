const {spawnSync}=require('node:child_process')
const unit=['tests/unit/impact-art.cjs','tests/unit/classic-contact.cjs','tests/unit/gambit-flight.cjs','tests/unit/upgrades.cjs','tests/unit/tempo.cjs','tests/unit/doom-summon.cjs','tests/unit/pose-continuity.cjs','tests/unit/cast-details.cjs','tests/unit/icons.cjs']
const browser=['tests/browser/orbit.cjs','tests/browser/classics.cjs','tests/browser/gambit.cjs','tests/browser/sanctum-clock.cjs','tests/browser/tempo-ui.cjs','tests/browser/audio-levels.cjs','tests/browser/power-audio.cjs','tests/browser/power-skills.cjs','tests/browser/roster-rework.cjs','tests/browser/upgrades-ui.cjs','tests/browser/interface-effects.cjs','tests/browser/offline.cjs','tests/browser/runner-03.cjs','tests/browser/verify.cjs','tests/browser/cycle-test.cjs','tests/browser/visual-regression.cjs']
const files=process.argv.includes('--unit')?unit:[...unit,...browser]
for(const file of files){
 console.log('Checking:',file)
 const result=spawnSync(process.execPath,[file],{stdio:'inherit',env:{...process.env,SKIP_SHOTS:'1'},timeout:600000})
 if(result.error){console.error(result.error);process.exit(1)}
 if(result.status!==0)process.exit(result.status||1)
}
console.log('PASS:',files.length,'required release checks')
