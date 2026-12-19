const assert=require('node:assert/strict')
const T=require('three')
const code=require('esbuild').buildSync({stdin:{contents:"export {buildHero} from './cast.js';export {stance} from './stage.js'",resolveDir:process.cwd()+'/src'},bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
const {buildHero,stance}=mod.exports
for(let k=0;k<24;k++){
 const b=buildHero(new T.Group(),k),nodes=[b.torso,b.head,...b.arms.flatMap(a=>[a.a,a.el,a.wrist,a.hand,a.leg,a.knee,a.foot])]
 let prev=[],max=0,fault
 for(let j=0;j<180;j++){
  const t=j/60,enter=Math.sin(Math.PI*Math.min(1,(t+.11)/1.95))**1.4
  b.root.position.set(0,.12,0)
  b.reveal(t,.35+.21*Math.sin(t*2.33),enter,0)
  stance(b,k,t,1,enter,false)
  b.root.updateMatrixWorld(true)
  const now=nodes.map(n=>new T.Vector3().setFromMatrixPosition(n.matrixWorld))
  now.forEach((pt,i)=>{assert.ok(Number.isFinite(pt.lengthSq()));const d=prev[i]?pt.distanceTo(prev[i]):0;if(d>max){max=d;fault=[i,j]}})
  prev=now
 }
 assert.ok(Number.isFinite(max)&&max<.05,JSON.stringify({k,max,fault}))
 console.log(k,max.toFixed(4),fault)
}

// Sample the heel and toe of each boot over a complete running cycle.
const runner=buildHero(new T.Group(),21)
runner.root.scale.setScalar(.794)
const sole=new T.Vector3()
let previous,lowest=Infinity,longest=0
for(let step=0;step<=120;step++){
 const cycle=step*Math.PI/60
 runner.root.position.set(0,1.226,0)
 runner.combat(cycle/12,cycle,0,-1,0,1,false,false,0)
 runner.root.updateMatrixWorld(true)
 const feet=runner.arms.map(({foot})=>Math.min(...[-.125,.275].map(z=>
  sole.set(0,-.151,z).applyMatrix4(foot.matrixWorld).y)))
 lowest=Math.min(lowest,...feet)
 if(previous)longest=Math.max(longest,...feet.map((y,i)=>Math.abs(y-previous[i])))
 if(step%60===0){
  const plant=step===60?0:1
  assert.ok(feet[plant]<.025&&feet[1-plant]>.17,'Boot contact out of phase')
 }
 previous=feet
}
assert.ok(lowest>=0&&longest<.026,JSON.stringify({lowest,longest}))
console.log('Gambit boot clearance and maximum vertical step',lowest,longest)

for(const [slot,held] of [[1,true],[2,false]])for(const phase of [.36,.38,.4]){
 runner.root.position.set(2,1.226,0)
 runner.root.rotation.y=Math.PI
 runner.combat(1,1,0,slot,1,phase,held,false,0)
 runner.plantStaff(.035)
 runner.root.updateMatrixWorld(true)
 const tip=new T.Vector3(0,-1.23,0).applyMatrix4(runner.staff.matrixWorld)
 assert.ok(Math.abs(tip.y-.035)<.001,'Staff must touch the floor during plant')
}
runner.run(0,0,0)
assert.equal(runner.staff.position.lengthSq(),0)
