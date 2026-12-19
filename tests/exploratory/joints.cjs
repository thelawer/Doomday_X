const T=require('three'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({entryPoints:['src/cast.js'],bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let samples=0,high=0
for(let k=0;k<21;k++){
 for(const voidOn of (k===20?[false,true]:[false])){
 const rig=mod.exports.buildHero(new T.Group(),k)
 rig.setForm?.(voidOn)
 rig.reveal(.89,.52,.89,0);rig.root.updateMatrixWorld(true)
 for(const a of rig.arms){
 const {s,thumb,hand,center,fingers,stones}=a
 const xyz=obj=>obj.getWorldPosition(v())
 const local=obj=>hand.worldToLocal(xyz(obj))
 assert.ok(local(thumb).x*s>0)
 assert.ok(local(fingers[0].finger).x*s>local(fingers[3].finger).x*s)
 assert.ok(local(center).z>0)
 if(k===6&&s===1){assert.equal(stones.length,6);for(const gem of stones){assert.ok(local(gem).z<0);assert.ok(xyz(gem).z>xyz(hand).z)}}
 if(k===5||s===1&&[2,10].includes(k)){
 const n=v(0,0,1).applyQuaternion(hand.getWorldQuaternion(new T.Quaternion()))
 assert.ok(n.z>.65,'palm '+k+' '+n.z)
 assert.ok(xyz(thumb).x*s<xyz(fingers[3].finger).x*s,'thumb '+k)
 }
 }
 for(let j=0;j<5;j++)for(let i=0;i<=40;i++){
 const q=i/40,amp=Math.sin(Math.PI*q)
 if(j===4)rig.reveal(q,.6,amp,0)
 else rig.run(q,q*7,.3,j===2?amp:0,j,amp,1,q)
 rig.root.updateMatrixWorld(true)
 for(const a of rig.arms){
 const dir=v(0,-1,0),offset=dir.angleTo(dir.clone().applyQuaternion(a.hand.quaternion))
 high=Math.max(high,offset)
 assert.ok(offset<1.36,'bend '+k+' '+offset)
 assert.ok(a.wrist.getWorldPosition(v()).distanceTo(a.hand.getWorldPosition(v()))<1e-7)
 samples++
 }
 }
 }
}
console.log(samples,'wrist checks passed, max bend',Math.round(high*180/Math.PI))
