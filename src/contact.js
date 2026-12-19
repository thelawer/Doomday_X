import {members} from './lanes.js'

// Metres per second along the road, including the cast's own travel time.
// Instant beams, transformations and the Watoomb timeline stay on their own clocks.
const speed={laser:126,chain:105,crescent:112,lash:99,web:155,scrap:107,knives:128,twin:161}
const reach={slash:.12,slam:.19,snikt:.14}
const leap={0:.2,1:.25,9:.23,14:.29,17:.24}

export function contactPlan(id,slot,key){
 if(slot===2&&leap[id])return {delay:leap[id],leap:true}
 if(slot!==0)return null
 if(key==='laser'&&id!==7)return null
 if(speed[key])return {delay:key==='web'?.05:.064,speed:speed[key]}
 return reach[key]?{delay:reach[key]}:null
}

export function pendingContact(plan,now,origin,axis,targets,options){
 const depth=Math.max(16,...targets.map(t=>t.distance))
 const delay=options.catchAt===undefined?plan.delay:Math.max(0,options.catchAt-now)
 return {...plan,...options,origin,axis,depth,start:now,release:now+delay,
  end:now+delay+(plan.speed?depth/plan.speed:0),targets:targets.slice()}
}

export function contactDistance(attack,now){
 if(!attack.speed)return attack.depth*Math.min(1,(now-attack.start)/Math.max(.001,attack.end-attack.start))
 return Math.min(attack.depth,Math.max(0,now-attack.release)*attack.speed)
}

// A straight shot keeps its cast-time occupants, even after a row is re-planned.
// Crossing a lane boundary after release cannot turn the shot into a homing one.
export function crossedTargets(attack,now,scroll,boss,identity){
 const crossed=[]
 const reach=contactDistance(attack,now)
 let keep=0
 for(const t of attack.targets){
  const d=t.boss?boss?-boss.z:Infinity:t.row.at-scroll
  if(t.boss?!boss||identity!==t.unit:members(t.row)[t.row.bad.indexOf(t.b)]!==t.unit)continue
  if(d<0||d>reach+1e-8){
   if(d>=0&&now<attack.end)attack.targets[keep++]=t
   continue
  }
  if(t.boss&&Math.abs(boss.x-t.b*2)>1.36){
   // A lane-wide volley can still catch the same boss after a sidestep.
   const lane=attack.coverage?.find(b=>Math.abs(boss.x-b*2)<=1.36)
   if(lane===undefined)continue
   t.b=lane
  }
  t.marked=t.unit.mark>now
  crossed.push(t)
 }
 attack.targets.length=keep
 return crossed
}
