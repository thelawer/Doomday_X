// Lane numbers are -1, 0, 1. World-space lane centers are two units apart.
export const tracks=[-1,0,1]
export function footLane(x,direction){
 if(Math.abs(x)===1)return direction<0?Math.floor(x/2):Math.ceil(x/2)
 return x>1?1:x< -1?-1:0
}
export function orderedLanes(origin,direction=0){
 const first=direction||-1
 return [origin,origin+first,origin-first,origin+2*first,origin-2*first].filter(n=>Math.abs(n)<=1)
}
export function landingLane(rows,scroll,speed,origin,direction,seconds=.24){
 const at=scroll+speed*seconds
 const order=orderedLanes(origin,direction)
 const safe=b=>!rows.some(row=>row.at>=scroll&&row.at<=at+speed*.35&&row.bad.includes(b))
 const dest=order.slice(1).find(b=>Math.abs(b-origin)===1&&safe(b))??order.find(safe)
 return {lane:dest??origin,blocked:dest===undefined}
}
export const isHole=row=>row.bossKind===3||row.bossKind===6&&row.stone===0
export const isLightning=row=>row.bossKind===4||row.bossKind===6&&row.stone===3
export const isProjectile=row=>!isHole(row)&&!isLightning(row)&&row.slot!==3
export const isEnemy=type=>!['gate','wall','strike'].includes(type)
export const isLight=type=>isEnemy(type)&&!['brute','wyvern','sentinel'].includes(type)

// A newly planned attack replaces the row contents. A removed unit never
// transfers its bleed, bind, mark or fracture to the next occupant of a lane.
export function members(row){
 if(row.membersFor!==row.type||row.members.length!==row.bad.length){
  row.membersFor=row.type
  row.members=row.type.map(()=>({mark:0,bind:0,flash:0}))
 }
 return row.members
}
export function removeMember(row,j){
 members(row).splice(j,1)
 row.bad.splice(j,1)
 row.type.splice(j,1)
 row.lives.splice(j,1)
}
export function gather(row,j,axis,now){
 if(!isLight(row.type[j])||row.bad.includes(axis))return
 const unit=members(row)[j],old=row.bad[j]
 unit.from=old
 unit.pullAt=now
 row.bad[j]=axis
 if(row.safe===axis){row.pickupLane??=axis;row.safe=old}
}
export function bodyHit(x,lanes){
 // Test one continuous volume, even when it straddles a lane boundary.
 return lanes.some(b=>Math.abs(x-2*b)<=1.36)
}
export function roadTargets(events,scroll,depth,lanes,options={}){
 const result=[]
 let count=0
 for(const row of events){
  const distance=row.at-scroll
  if(distance<0||!row.bad.length)continue
  if(distance>(options.range??59)||count>=depth)break
  const index=count++
  const cells=options.bounce&&index===1?orderedLanes(lanes[0],-lanes[0]||options.turn).slice(1).filter(b=>Math.abs(b-lanes[0])===1).concat(lanes):lanes
  for(const b of cells){
   const j=row.bad.indexOf(b)
   if(j<0)continue
   const type=row.type[j]
   if(options.enemies&&!isEnemy(type))continue
   if(type==='strike'&&!(isHole(row)?options.crush:options.dispel&&isProjectile(row)))continue
   result.push({row,b,type,unit:members(row)[j],index,distance})
   if(options.bounce)break
  }
 }
 return result
}
export function selectOne(targets,order,marked=false){
 for(const lane of order){
  const candidate=targets.find(t=>t.b===lane&&(!marked||t.marked))
  if(candidate)return candidate
 }
}
export function pulseRule(job,current){
 const {fxKey:key,axis,step,route,omen,anchor}=job
 let lane=axis,one=false,any=false
 if(key==='quake'&&job.owner===3)lane=current
 if(key==='bolt'||key==='swarm'||key==='waldo'||key==='damned'){
  lane=current;one=any=true
 }
 if(key==='crescent'||key==='mirror'){
  lane=key==='crescent'?step-1:[axis,omen,current][step]
  one=any=true
 }
 if(key==='ray'&&route.length){
  const period=2*route.length
  const k=step%period
  lane=route[Math.min(k,period-1-k)]
 }
 const order=orderedLanes(lane,job.turn)
 if(key==='damned'&&anchor!==lane&&anchor!==null){
  order.splice(order.indexOf(anchor),1);order.splice(1,0,anchor)
 }
 if(key==='bolt')any=false
 return {lanes:key==='wind'||key==='emp'||job.targets?tracks:any?order:key==='bolt'?order.filter(b=>Math.abs(b-lane)<=1):[lane],order,one}
}
