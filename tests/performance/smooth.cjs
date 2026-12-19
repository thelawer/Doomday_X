const T=require('three'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({entryPoints:['src/cast.js'],bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
let maximum=0
for(let k=0;k<21;k++){
 for(const voidOn of (k===20?[false,true]:[false])){
 const rig=mod.exports.buildHero(new T.Group(),k)
 rig.setForm?.(voidOn)
 for(let j=0;j<10;j++){
 let prev=null,high=0,peak=0
 for(let i=0;i<=180;i++){
 const q=i/180,amp=Math.sin(Math.PI*q)
 if(j===4)rig.reveal(q*2,.6,amp,0)
 else if(j===5)rig.reveal(q*2,.6,0,q)
 else if(j>5)rig.demo(q,j-6,amp,j===8?amp:0,q)
 else rig.run(q,q*7,.3,j===2?amp:0,j,amp,1,q)
 const cur=rig.arms.map(a=>a.hand.quaternion.clone())
 if(prev)cur.forEach((x,n)=>{const ang=x.angleTo(prev[n])*180/Math.PI;if(ang>high){high=ang;peak=i}})
 prev=cur
 }
 maximum=Math.max(maximum,high);assert.ok(high<10,JSON.stringify({k,j,high,peak}))
 }
 }
}
console.log('220 motion sequences passed. Peak wrist rotation per sample',maximum.toFixed(2),'degrees')
