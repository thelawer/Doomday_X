const T=require('three'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({entryPoints:['src/cast.js'],bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
const rig=mod.exports.buildHero(new T.Group(),8)
assert.ok(rig.head.getObjectByName('oracle-mask')?.children.some(o=>o.isMesh))
assert.equal(rig.head.userData.eyes,undefined)
const [left,right]=rig.wings
const origin=rig.wings.map(w=>w.position.clone())
function checkPose(){
 rig.root.updateMatrixWorld(true)
 rig.root.traverse(node=>{
  assert.ok(node.matrixWorld.elements.every(Number.isFinite),node.name)
 })
 rig.wings.forEach((wing,i)=>assert.ok(wing.position.equals(origin[i])))
 assert.ok(Math.abs(left.rotation.z+right.rotation.z)<1e-6)
}
for(const phase of [0,.15,.35,.5,.76,1]){
 for(let i=0;i<4;i++){
  const power=Math.sin(Math.PI*phase)
  rig.demo(1,i,power,0,phase)
  checkPose()
  assert.ok(Math.abs(right.rotation.z-(.37+.63*power*power))<1e-6)
 }
}
for(let i=0;i<60;i++){
 const phase=i/60
 rig.run(phase,phase*Math.PI*2,Math.sin(phase*Math.PI*2),0,2,1,0,phase)
 checkPose()
 assert.ok(Math.abs(right.rotation.z-(.37*phase+.63*Math.sin(phase*Math.PI)))<1e-6)
}
console.log('Storm Oracle passed 24 cast poses and 60 running poses')
