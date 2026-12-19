const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))

// All clocks use simulation seconds. Practice keeps its fixed speed in runner.js.
export function createTempo(){
 let current=9.2,age=0,boss=false,recovery=0
 return {
  reset(){current=9.2;age=0;boss=false;recovery=0},
  scene(){recovery=Math.max(recovery,4)},
  step(dt,time,inBoss,phase2=false){
   if(!Number.isFinite(dt)||dt<=0)return current
   if(boss!==inBoss){boss=inBoss;age=0;recovery=boss?5:3}
   age+=dt;recovery=Math.max(0,recovery-dt)
   const base=boss?11.6+2.8*(1-Math.exp(-time/95)):9.2+3*(1-Math.exp(-time/55))
   const ramp=(boss?4.4:5.8)*(1-Math.exp(-age/(boss?18:20)))
   const target=clamp((base+ramp+(boss&&phase2?1:0))*(1-.28*Math.min(1,recovery/3)),7.6,22.5)
   const change=(target-current)*(1-Math.exp(-1.3*dt))
   current+=clamp(change,-3.8*dt,1.15*dt)
   return current
  },
  get speed(){return current},
  get recovering(){return recovery>0}
 }
}

// Three attacks form a phrase, followed by a deliberate breathing space.
export function bossRhythm(index,phase2){
 return (phase2?[.82,.72,.9,1.9]:[1.12,.96,1.08,2.15])[index%4]
}
