// Extra attacks retain their lane or target at cast time unless explicitly marked to follow.
export function technique(id,slot,{axis,lanes,axes,stock,marks,feathers,nests,images,stored,
 flight,guarding,marked,recall,held,omen,health,maxHP,regen,airMult,furious,catching,lock,order,
 pulse,skill}){
 const side=order.filter(b=>b!==axis)
 const flank=side.filter(b=>Math.abs(b-axis)===1)
 const here=[axis]
 const q=slot===0,e=slot===1,f=slot===2,r=slot===3
 switch(id){
  case 0: // The shield skips off the near wall and sweeps back across the road.
   if(q)pulse(.28,16,flank,{ricochet:true})
   if(e)pulse(.14,12,here,{dispel:true,bind:.85})
   if(f&&catching)pulse(.56,21,side,{mark:4})
   if(r)side.forEach((b,j)=>pulse(.32+j*.2,26,[b],{shred:true}))
   break
  case 1: // Isolate prey, pin the flanks, then detonate kinetic reserves.
   if(q)pulse(.32,11,flank,{mark:4,minions:true})
   if(e)pulse(.2,14,side,{pull:axis,light:true})
   if(f)pulse(.36,18,side.filter(b=>!axes.includes(b)),{marked:true,bind:1.2,minions:true})
   if(r)pulse(.44,22+Math.floor(stored*.6),lanes,{marked:true,shred:true})
   break
  case 2: // Missiles chase a real lock. Losing it cannot redirect the volley.
   if(q&&(held||flight))pulse(.34,12,here,{marked:true,count:2,interval:.18})
   if(e&&lock)pulse(.35,18,lanes,{targets:[lock.unit]})
   if(f)pulse(.23,15,side,{dispel:true,mark:3})
   if(r)pulse(.38,16+4*stock,axes,{count:2,interval:.25})
   break
  case 3:
   if(q)pulse(.28,17,axes,{bind:1,depth:3})
   if(e)pulse(.34,14+stock*6,flank,{bind:1.1})
   if(f)pulse(skill.fly*airMult+.05,22+stock*4,side,{bind:1.4,landingFlanks:true})
   if(r)pulse(1.84,30+stock*7,lanes,{shred:true,depth:3})
   break
  case 4:
   if(q&&!recall)pulse(.22,19,side,{ricochet:true,mark:4})
   if(e)pulse(.26,14,flank,{dispel:true})
   if(f)pulse(.48,21,lanes,{marked:true,count:2,interval:.42})
   if(r&&stock)pulse(.7,12+stock*4,side,{count:stock,interval:.65})
   break
  case 6:
   if(q)pulse(.31,16,side,{pull:axis,light:true,mark:5})
   if(e)pulse(.45,20,lanes,{marked:true,heal:.25})
   if(f)pulse(.42,23,here,{bind:1.6,dispel:true})
   if(r)pulse(.68,32,lanes,{depth:6,shred:true})
   break
  case 7:
   if(q)pulse(.51,11+feathers*3,here,{marked:true,count:2,interval:.35})
   if(e)pulse(.3,17,lanes,{marked:true,heal:.4})
   if(f)pulse(.22,13,side,{mark:5})
   if(r)pulse(1.55,28+feathers*5,lanes,{marked:true,heal:.15})
   break
  case 8:
   if(q&&axis===omen)pulse(.45,24,[omen],{mark:4})
   if(e)pulse(.32,15,[omen],{dispel:true,bind:1.2})
   if(f)pulse(.65,21,[omen],{pull:axis,light:true})
   if(r)[omen,...lanes.filter(b=>b!==omen)].forEach((b,j)=>pulse(.28+.45*j,19+stock*3,[b],{bind:.8}))
   break
  case 9:
   if(q)pulse(.37,guarding?29:15,here,{shred:true})
   if(e)pulse(.24,18,flank,{smash:true,fault:true})
   if(f)pulse(.49,19,axes,{marked:true,fault:true})
   if(r&&marks)pulse(.92,16*marks,side,{smash:true})
   break
  case 11:
   if(q)pulse(.39,17,side,{light:true,pull:axis,bind:1.25,mark:4})
   if(e)pulse(.35,15,lanes,{marked:true,heal:.35})
   if(f)pulse(.24,12,here,{count:3,interval:.4,follow:true,mark:4})
   if(r)pulse(.74,25+stock*6,lanes,{marked:true,shred:true})
   break
  case 12:
   if(q)pulse(.52,18,here,{marked:true,depth:2})
   if(e)pulse(.24,12+6*stock,flank,{mark:4})
   if(f)pulse(.4,18,side,{marked:true,shred:true})
   if(r)pulse(.6,16+8*stock,lanes,{marked:true,bind:1.5})
   break
  case 13:{
   const seeded=lanes.filter(b=>nests&(1<<(b+1)))
   if(q)pulse(.33,15,seeded.filter(b=>b!==axis),{bind:1.1})
   if(e&&seeded.length)pulse(.57,22,axes,{heal:.3})
   if(f)pulse(.55,14,axes,{count:2,interval:.38,mark:4})
   if(r)seeded.forEach((b,j)=>pulse(.32+.21*j,38,[b],{depth:3,shred:true}))
   break
  }
  case 14:
   if(q)pulse(.38,12,flank,{light:true,pull:axis,mark:4})
   if(e&&stock)pulse(.4,18,lanes,{marked:true,bind:1.3})
   if(f)pulse(.48,20,axes,{marked:true,heal:.35})
   if(r)pulse(.46,health<maxHP*.5?42:26,axes,{heal:.25})
   break
  case 15:
   if(q)pulse(.29,10,flank,{pull:axis,light:true,bind:1.5,mark:5})
   if(e)pulse(.15,8,lanes,{shotsOnly:true,dispel:true})
   if(f)pulse(.34,15+stock*3,lanes,{marked:true,bind:1.2})
   if(r)pulse(.96,24+stock*4,lanes,{marked:true,pull:axis})
   break
  case 17:
   if(q&&(marked||furious))pulse(.28,14,here,{marked:true,heal:regen?.5:0})
   if(e)pulse(.26,12,here,{marked:true,heal:.65})
   if(f)pulse(.42,16,axes,{marked:true,shred:true})
   if(r)pulse(.36,18,here,{follow:true,count:3,interval:.36,mark:3})
   break
  case 18:
   if(q&&images.length)pulse(.54,15,images,{bind:1})
   if(e)pulse(.26,13,side,{mark:5})
   if(f)pulse(.33,22,here,{dispel:true,shred:true})
   if(r)pulse(1.55,20+10*stock,lanes,{marked:true,shred:true})
   break
  case 19:
   if(q&&stock)pulse(.36,10,side,{one:true,count:stock,interval:.23})
   if(e&&stock)pulse(.26,16,lanes,{shotsOnly:true,dispel:true})
   if(f)pulse(.35,14,side,{mark:5})
   if(r&&!held)pulse(.48,10+stock*4,lanes,{marked:true,count:3,interval:.62})
   if(r&&held&&stock)skill.root=1+stock*.5
   break
 }
}
