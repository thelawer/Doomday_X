// Each frame describes chest yaw/pitch/bank, throwing arm, staff arm,
// staff angle and knee compression. Angles are in radians.
const poses=[
 // Double tap: pull to the cheek, snap twice across the body.
 [[-.88,.14,-.18,-1.1,.82,-1.84,-.41,.31,-.76,-.34,.19],
  [.71,.32,.18,-1.56,.14,-.13,.43,.89,-.36,-1.21,.38],
  [.36,.19,.11,-1.13,.46,-.88,.13,.58,-.54,-.78,.23]],
 // Parry: turn the staff broadside, brace and redirect.
 [[.64,.19,.2,-.65,.16,-1.35,-.44,.73,-1.18,.34,.31],
  [-.51,.26,-.15,-.3,.81,-.97,-1.26,.18,-.43,1.42,.54],
  [-.84,.16,-.28,-.24,.74,-.83,-.81,1.24,-.41,2.49,.29]],
 // Vault: plant, push off, draw both knees up.
 [[-.36,.59,-.18,-.32,.99,-.67,-.98,.32,-.24,.42,.72],
  [.15,.68,-.51,.55,1.27,-.53,-.51,.37,-.17,.06,.27],
  [.73,.22,.38,-1.29,.66,-.25,.28,1.24,-.32,-1.17,.49]],
 // Detonation: gather at the sternum, open the chest, recoil.
 [[-.72,.39,-.19,-.93,.13,-1.57,-.82,.18,-1.41,1.1,.74],
  [.39,-.22,.11,-1.21,1.47,-.19,-1.07,1.32,-.31,-.92,.11],
  [.74,.32,.23,-1.54,.29,-.18,.42,.83,-.57,-1.54,.63]],
 // Suppression: fan from high right to low left.
 [[-1.17,-.13,-.42,-2.14,.78,-.94,-.34,.38,-.35,-.54,.18],
  [.78,.29,.38,-1.13,.62,-.14,.28,.92,-.31,-1.47,.52],
  [1.09,.49,.21,-.52,.23,-.28,.56,1.31,-.33,-1.94,.66]],
 // Infusion: hoist the staff, drive one end into the road.
 [[.67,-.29,.14,-1.21,.52,-1.05,-2.37,.49,-.59,1.37,.14],
  [-.58,.59,-.38,.14,1.16,-.41,-.57,.34,-.22,.21,.91],
  [-.63,.42,-.17,-.48,.83,-.72,-.74,.33,-.69,.38,.67]],
 // Shoot-dodge: low slip with an extended off-axis throw.
 [[.44,.43,.37,-.61,.55,-1.42,-.83,.93,-.45,-.92,.63],
  [-.64,.56,-.69,-1.39,1.13,-.19,.47,.82,-.18,-1.76,1.04],
  [-.92,.36,-.43,-1.54,.52,-.22,.34,1.15,-.26,-2.42,.77]],
 // Dance of Death: wind up, whirl the staff and finish on the back leg.
 [[-1.22,.27,-.34,-.43,.73,-1.43,-.87,.82,-.85,-.57,.56],
  [.47,-.24,.14,-2.22,.74,-.32,-1.32,1.48,-.18,-1.44,.16],
  [1.02,.34,.38,-1.41,.91,-.13,.16,1.06,-.4,-2.49,.66]]
]
const {sin,cos,PI}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const pulse=(x,at,width)=>Math.exp(-(((x-at)/width)**2))
const mix=(a,b,k)=>a+(b-a)*k

export function choreograph({root,torso,head,arms,staff,fan,tails}){
 const base=new Float32Array(11),frame=new Float32Array(11)
 return (time,cycle,run,lean,slot,power,phase,held,calm,charge=0,landing=0)=>{
  const id=slot+(held?4:0),cast=slot>=0&&(phase<1||charge>0)
  const u=charge ? .21 : phase
  const strength=cast?(calm?.42:1)*(charge||(held&&run&&u<.21?1:power)):0
  const wind=held&&run?1:smooth(u/.21),hit=smooth((u-.21)/.15),finish=smooth((u-.39)/.21)
  const settle=smooth((u-.65)/.35)
  const flow=-sin(cycle-.35)*run,breath=sin(time*2.85)
  const stride=run*(1-strength),side=flow*(1-strength)
  const land=calm?0:sin(PI*landing)*landing*landing
  const air=id===2&&!calm?strength*sin(PI*smooth((u-.16)/.62)):0
  const spin=id===7&&!calm&&cast&&!charge?2*PI*smooth((u-.18)/.56):0
  const flick=strength*(pulse(u,.43,.067)-.54*pulse(u,.57,.08))
  const snap=strength*(pulse(u,.36,.061)+(id===0?.88*pulse(u,.58,.05):0))
  base.set([-.34+.31*flow,.07+.21*run+.021*breath,-.31*lean-.062*flow,
   -.34+.69*flow,.32,-.94-.21*flow,-.19-.48*flow,.36,-.56+.19*flow,
   -.43-.48*run-.15*flow,.13])
  for(let j=0;j<11;j++){
   let value=base[j]
   if(cast){
    const [load,release,recover]=poses[id]
    const stroke=mix(mix(mix(value,load[j],wind),release[j],hit),recover[j],finish)
    value=mix(value,stroke,strength*(1-settle))
   }
   frame[j]=value
  }
  const [yaw,pitch,bank,throwX,throwZ,throwEl,boX,boZ,boEl,angle,bend]=frame
  const shift=(id===6?-.47:id===2?.26:.13)*strength*sin(PI*u)
  const bounce=-.016*stride*cos(2*cycle-.46)
  torso.position.set(shift*.28,.012*breath+bounce-.061*bend,.13*snap)
  torso.rotation.set(pitch+.09*snap+.34*land,yaw,bank)
  head.rotation.set(-.74*pitch+.045*breath,-.76*yaw,-.51*bank-.047)
  const blink=calm?0:1-smooth(Math.abs(time%4.31-2.16)/.093)
  for(const eye of head.userData.eyes)eye.scale.y=(1-.96*blink)*(1-.26*snap-.17*charge)
  root.position.x+=shift
  root.position.y+=.76*air-.145*(bend-.13)-.095*land+stride*(.011+.018*cos(2*cycle-.51))
  root.rotation.y+=spin
  for(const [j,card] of fan.children.entries()){
   card.position.set((j-1)*.058,-.113,.058)
   card.rotation.set(0,0,(j-1)*.42)
  }
  fan.visible=!(strength&&u>(id===3||id===7?.08:.14)&&u<.73&&[0,3,4,6,7].includes(id))
  fan.rotation.set(.36,.46+side,-.29+snap*1.53)
  staff.position.set(0,0,0)
  staff.userData.plant=!cast||charge?0:id===5?smooth((u-.22)/.14)*(1-smooth((u-.49)/.22)):
   id===2?smooth((u-.11)/.14)*(1-smooth((u-.4)/.17)):0
  staff.rotation.set(-boX-boEl-.15+lean*.31,-yaw*.4,
   angle+boZ+(id===7&&!calm?spin*2:0))
  for(const [j,arm] of arms.entries()){
   const {a,el,s,wrist,leg,knee,foot}=arm
   const trail=s*strength*sin(PI*u)
   a.rotation.set(j?throwX:boX,j?-.14-.52*snap:.24,s*(j?throwZ:boZ))
   const reload=j&&id===0?strength*(pulse(u,.477,.046)-.46*pulse(u,.58,.04)):0
   el.rotation.set((j?throwEl:boEl)-.91*reload,0,-s*.095)
   wrist.rotation.set(j?-.27+.58*snap+.24*flick:.06,j?.54*snap:0,j?-.35+.52*hit*strength:0)
   // Heel contact, push-off and recovery use different phases of one stride.
   const beat=cycle+(j?0:PI),drive=sin(beat),recovery=.5-.5*cos(beat)
   const fold=.24+1.37*recovery+.22*drive
   const thigh=.63*drive-.28*cos(beat)-.64*recovery
   const toe=.87*recovery+.42*drive-.045
   const hip=mix(-bend*.49+trail*.31-air*(j?1.24:.56),thigh,stride)-.61*land
   leg.rotation.set(hip,s*.12,s*(.14+.26*bend+.17*air-.105*stride))
   knee.rotation.x=mix(bend+air*(j?1.43:1.82),fold,stride)+1.09*land
   foot.rotation.x=mix(-.36*bend-.46*air,toe-thigh-fold,stride)-.48*land-(j?.09:.04)*flick
   // The hem follows the previous shoulder beat and opens on landing.
   const lag=sin(PI*clamp((u-.09)/.89))*strength
   const wake=calm?0:stride*sin(beat-.83)
   tails[j].rotation.set(.17+run*.34+(calm?0:.072*sin(time*6+j))+.41*lag-.5*pitch+.16*land+.085*wake+.13*flick,
    -s*.24+lean*.37-.55*yaw+.24*trail,s*(.11+.09*stride+.31*lag+.099*wake+.22*land))
   tails[j].flex(time,run,lean,lag,calm,wake)
   const release=fan.visible?.58+.09*strength:.88+.12*snap
   arm.flex(time,strength,j?clamp(release):.12)
   if(j&&fan.visible){
    // The index and middle finger pinch the fan while the outer fingers curl.
    const [index,middle]=arm.fingers
    index.finger.rotation.x=-.29
    middle.finger.rotation.x=-.46
    index.mid.rotation.x=-.13
    middle.mid.rotation.x=-.21
   }
  }
 }
}
