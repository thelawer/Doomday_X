const assert=require('node:assert/strict')
const noop=()=>{}
const add=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
const mid=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
const pol=(p,r,a,h=1,d=0)=>add(p,r*Math.cos(a),r*Math.sin(a)*h,r*Math.sin(a)*d)
const hand=[0,1,0],rig={arms:[{}, {center:hand}],torso:[0,1,0],staff:[-1,1,0]}
const tips=[]
function trace(n,fn,width){
 if(width===.089)tips.push(fn(1))
}
;(async()=>{
 const {kineticDeck}=await import('../../src/effects/gambit.js')
 const {castBeat,poseTime}=await import('../../src/beats.js')
 const deck=kineticDeck({add,mid,pol,joint:add,path:trace,tri:noop,line:noop,glint:noop,shard:noop,arc:noop,mist:noop})
 for(const studio of [false,true])for(const [key,i,held,axes,count] of [
  ['deal',0,false,[1],2],['fan',0,true,[-1,0,1],5],['evade',2,true,[1,-1],3],
  ['flush',3,false,[-1,0,1],13],['dance',3,true,[-1,0,1],13]
 ]){
  const [span,contact]=castBeat(21,i,held),life=studio?1.91:span
  const s={i,key,axes,contact,life,target:{x:2,y:1,z:-13},charges:3}
  const frame=seconds=>{
   tips.length=0
   s.clock=life*contact+seconds
   deck.draw(s,rig,poseTime(s.clock/life,contact),studio,false,false)
  }
  hand[0]=0
  frame(-.06)
  hand[0]=1
  frame(0)
  assert.equal(s.launches[0][0],0,'Released card should detach from hand')
  assert.ok(Math.abs(tips[0][2]-(studio?(i===3?-1.43:.5):-13))<1e-6,key)
  if(key==='deal'){
   frame(.2)
   assert.equal(s.launches[1][0],1)
  }else if(i!==3)frame(.044*(count-1))
  assert.equal(s.launches.length,count)
  if(!studio&&i!==3)assert.ok(Math.abs(tips.at(-1)[0]-axes.at(-1)*2)<1e-6,key)
  frame(.31)
  assert.equal(tips.length,0,'No lingering projectile trails')
 }
 console.log('PASS: card release, contact, lane coverage and cleanup')
})().catch(e=>{console.error(e);process.exitCode=1})
