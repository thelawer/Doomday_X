// Both collision and the on-screen prop use the same distance along the throw.
import {members} from './lanes.js'

const clamp=n=>Math.min(1,Math.max(0,n))
const mix=(a,b,t)=>a+(b-a)*t
const catchTime=.27
const windup=.052

export function throwWeapon(now,axis,hammer,list,damage,type,color,turnDepth=16){
 const impacts=list.map(t=>({target:t,power:damage(t),type,color,done:false}))
 const depth=Math.max(turnDepth,...list.map(t=>t.distance+2))
 return {
  axis,hammer,start:now,depth,impacts,recall:null,
  duration:Math.min(.46,depth/(hammer?101:88)),
  returnAt:now+(hammer?2.4:2.2)-catchTime,
  endAxis:list.at(-1)?.b??axis,
  lastContact:-1,grip:null
 }
}

export function recallWeapon(flight,now,axis,list,power,type,color){
 if(!flight)return
 // A quick double tap queues the return, without cancelling the outbound hit.
 const turn=Math.max(now,flight.start+windup+flight.duration)
 flight.returnAt=Math.min(turn,flight.returnAt)
 flight.recall={axis,impacts:list.map(target=>({target,power,type,color,done:false}))}
}

export function flightProgress(flight,now){
 return clamp((now-flight.start-windup)/flight.duration)
}

function targetDepth(t,scroll,boss){
 return t.boss?boss?-boss.z:Infinity:t.row.at-scroll
}

export function advanceWeapon(flight,now,scroll,boss,identity,deliver){
 const outgoing=flight.depth*flightProgress(flight,now)
 const remaining=flight.depth*(1-clamp((now-flight.returnAt)/catchTime))
 const check=(hit,back)=>{
  if(hit.done)return
  const t=hit.target
  const distance=targetDepth(t,scroll,boss)
  if(t.boss?(!boss||t.unit!==identity):(distance<0||members(t.row)[t.row.bad.indexOf(t.b)]!==t.unit)){
   hit.done=true
   return
  }
  if(back?remaining>distance:outgoing<distance)return
  hit.done=true
  const axis=back?mix(flight.recall.axis,flight.endAxis,distance/flight.depth):t.b
  // Return strokes intersect the diagonal segment, not a union of entire lanes.
  if(t.boss?Math.abs(boss.x-2*axis)>1.36:Math.abs(t.b-axis)>.51)return
  if(distance>flight.depth)return
  flight.lastContact=now
  deliver(hit,back)
 }
 for(const hit of flight.impacts)check(hit,false)
 if(flight.recall&&now>=flight.returnAt)for(const hit of flight.recall.impacts)check(hit,true)
 return now>=flight.returnAt+catchTime-1e-8
}

export function placeWeapon(flight,now,scroll,boss,palm,out){
 const u=flightProgress(flight,now)
 const v=clamp((now-flight.returnAt)/catchTime)
 const reach=flight.depth*u
 let z=0,x=flight.grip.x,y=flight.grip.y
 for(const hit of flight.impacts){
  const t=hit.target,d=Math.max(z+.001,Math.min(flight.depth,targetDepth(t,scroll,boss)))
  const toX=2*t.b,toY=t.boss&&boss?boss.y:1.18
  if(reach<d){
   const f=clamp((reach-z)/(d-z))
   out.set(mix(x,toX,f),mix(y,toY,f)+.28*Math.sin(Math.PI*f),-reach)
   return
  }
  z=d;x=toX;y=toY
 }
 const lift=mix(y,1.34,clamp((reach-z)/Math.max(.001,flight.depth-z)))
 const exit=flight.recall?flight.recall.axis*2:palm.x
 out.set(mix(2*flight.endAxis,exit,v)+(palm.x-exit)*v**5,
  mix(lift,palm.y,v)+.8*Math.sin(Math.PI*v),-reach*(1-v)+palm.z*v)
}
