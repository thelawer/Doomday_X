const assert=require('node:assert/strict')
const T=require('three')
const {buildSync}=require('esbuild')
const code=buildSync({stdin:{contents:"export {buildHero} from './cast.js';export {castBeat,poseTime} from './beats.js';export {bankPath} from './heroes/classics.js'",resolveDir:process.cwd()+'/src'},bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
const {buildHero,castBeat,poseTime,bankPath}=mod.exports
for(const axis of [-1,0,1])for(const turn of [-1,0,1]){
 const path=bankPath(axis,turn)
 assert.equal(path[0].b,axis)
 assert.deepEqual(new Set(path.map(p=>p.b)),new Set([0,-1,1]))
 for(let j=1;j<4;j++){
  assert.equal(Math.abs(path[j].b-path[j-1].b),1)
  assert.equal(path[j].hits-path[j-1].hits,Number(j>1&&Math.abs(path[j-1].b)===1))
 }
}
for(const id of [22,23]){
 const rig=buildHero(new T.Group(),id)
 for(let slot=0;slot<4;slot++){
  const [span,contact]=castBeat(id,slot)
  let gap=0,peak=0,previous
  for(let j=0;j<=120;j++){
   const t=j/120,f=poseTime(t,contact),u=Math.min(1,6*f,(1-f)*3.4)
   rig.root.position.set(0,0,0);rig.root.rotation.set(0,.26,0)
   rig.demo(t*span,slot,u,0,f)
   rig.root.updateMatrixWorld(true)
   const joints=[]
   for(const arm of rig.arms){
    const point=node=>new T.Vector3().setFromMatrixPosition(node.matrixWorld)
    const shoulder=point(arm.a),elbow=point(arm.el),wrist=point(arm.wrist)
    assert.ok(Math.abs(shoulder.distanceTo(elbow)-.439)<1e-6&&Math.abs(elbow.distanceTo(wrist)-.408)<1e-6)
    joints.push(wrist,elbow,point(arm.foot),point(arm.knee))
    if(id===23&&u===1&&(arm.s>0||slot===1)){
     const tip=arm.fingers[0].tip.localToWorld(new T.Vector3(0,-.025,.009))
     gap=Math.max(gap,tip.distanceTo(rig.head.localToWorld(new T.Vector3(arm.s*.194,.036,.064))))
    }
   }
   if(previous)joints.forEach((p,n)=>peak=Math.max(peak,p.distanceTo(previous[n])))
   previous=joints
  }
  console.log({id,slot,gap,peak})
  assert.ok(gap<.006,'index pad left the visor switch')
  assert.ok(peak<(id===22&&slot===2?.37:.24),'discontinuous joint motion')
 }
}
