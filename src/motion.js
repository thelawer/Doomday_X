import {castPose} from './heroes/cast-pose.js'
import {clawSequence,stormPulse} from './beats.js'
import {castProfile} from './effects/release.js'
// Dynamics are visual only. Contact, invulnerability and lane tests stay on the simulation clock.
const {sin,cos,PI,abs,min,max}=Math
const cap=t=>min(1,max(0,t)),beat=(t,mid,width)=>Math.exp(-(((t-mid)/width)**2))
export const cadence=[1,1.14,1,.78,.94,.96,.82,1.02,.99,.81,.89,1,.99,.84,.88,1.15,.67,1.1,.96,.82,.72,1.09,1.16,.98]
// Weight, roll on sidestep, shoulder lead and forward drive
const traits=[
 [1,.21,.37,.14],[.65,.39,.56,.24],[1,.25,.18,.09],[1.8,.19,.52,.25],
 [1.26,.28,.51,.2],[.72,.17,.32,.063],[1.4,.16,.29,.11],[.8,.28,.19,.1],
 [.63,.23,.28,.08],[1.65,.15,.43,.25],[1.17,.13,.24,.085],[1,.3,.57,.16],
 [.68,.34,.48,.22],[1.22,.28,.68,.2],[1.41,.37,.52,.28],[.53,.48,.47,.25],
 [.51,.13,.36,.055],[1.08,.41,.62,.28],[.71,.28,.53,.116],[1.3,.18,.26,.084],[.82,.26,.42,.18],[.71,.4,.63,.23],[.52,.48,.72,.28],[.85,.22,.48,.16]]
export function perform(body,k,t,cycle,bank,air,phase,jump,land,slot,f,calm,stage=false){
 const {torso,head,arms}=body.model||body
 const [mass,roll,lead,drive]=traits[k],scale=calm?.32:1
 const running=stage?0:(1-air)*(1-jump)*(k===16?.08:k===20?0:1),w=sin(cycle),stride=scale*running
 const strike=slot===0,defend=slot===1,move=slot===2,big=slot===3
 const active=slot>=0&&f>=0&&f<1
 const envelope=active?sin(PI*f)**.63*scale:0
 const pull=active?beat(f,.145,.094)*cap(f*14)*scale:0
 const snap=active?beat(f,.36,.12)*scale:0
 const recoil=active?beat(f,.54,.16)*scale:0
 const cut=strike||big,rapid=k===1||k===17||k===14||k===12
 const slash=rapid||k===13||k===11
 const magic=k===18||k===5||k===8||k===10
 const flip=k===1?(big?1:.67):rapid?(big?3:1.5):1,combo=sin((f-.14)*PI*2*flip)*envelope
 const turn=cut?lead*(slash?combo:pull-.95*snap+.36*recoil):0
 // Offset the shoulder and neck against the planted foot, then settle into the next step.
 const plant=sin(cycle*2-.4)*stride*(1-envelope)
 const counter=sin(cycle-.42)*stride*(1-envelope)
 torso.rotation.y+=counter*lead*.16
 torso.rotation.z+=plant*roll*.13
 head.rotation.y-=counter*lead*.11
 for(const arm of arms){
  arm.a.rotation.z+=arm.s*drive*(.27*plant+.43*abs(bank)*stride)
  arm.el.rotation.x+=lead*(.14*counter*arm.s-.18*abs(plant))
 }
 const sink=land*mass*scale+abs(bank)*stride*.34
 const launchLift=jump*scale*(1-jump)*.28
 const slide=bank*roll*scale
 const bankSpring=bank*(1-.45*abs(bank))*scale
 torso.rotation.y+=turn+.105*w*stride-.46*slide
 torso.rotation.z+=slide*(stage?0:1.22)-.074*w*stride+.12*bankSpring+(slash&&cut?.21*combo:0)
 torso.rotation.x+=.21*sink+.054*cos(2*cycle-.53)*stride+drive*(move&&!air?envelope:cut?snap-.74*pull:0)-launchLift
 torso.position.y-=.098*sink+.034*stride*mass*cos(cycle*2-.4)+.048*pull
 head.rotation.y-=.54*turn+.052*stride*w+.44*slide
 head.rotation.z-=.64*slide
 head.rotation.x-=.124*sink+.058*snap-launchLift*.45
 // Delayed settling after contact. Zero displacement and velocity at both ends.
 if(active&&f>.4){
  const u=(f-.4)/.6
  const settle=sin(PI*u)**2*sin((2.65-.37*mass)*PI*u)*scale
  const sway=settle*(big?.115:strike?.078:defend?.049:.061)
  torso.rotation.x-=sway*mass
  torso.rotation.y+=sway*lead*(slash?-1:1)
  torso.position.y-=.17*sway*mass
  head.rotation.x+=.54*sway*mass
  for(const {a,el,s} of arms){
   a.rotation.x+=sway*(1+.35*s)
   el.rotation.x-=sway*(magic?.56:.92)
  }
 }
 const sweep=stride*sin(cycle-.38),press=(.5+.5*cos(2*cycle+.52))*stride
 // The upper body anticipates a planted foot, then follows its push.
 const spring=sin(2*cycle-.68)*stride
 const float=stage?0:scale*max(air,k===16||k===20||k===19?1:0)
 const drift=float*sin(t*2.7+.37*k)
 torso.rotation.z+=.042*(w-bank)*stride+.046*drift
 torso.position.y+=.025*spring*mass+.042*drift
 head.rotation.x-=.025*spring
 const chase=bank*stride,pivot=(snap-pull)*envelope
 const fast=k===1||k===15||k===17,heavy=k===3||k===9||k===14
 torso.rotation.x+=drive*(.65*press+.39*abs(chase))
 torso.rotation.y+=lead*(.28*sweep-.46*chase)
 torso.rotation.z-=.084*sweep+.098*chase
 head.rotation.x-=.076*press;head.rotation.y-=.1*sweep-.21*chase
 if(air&&!stage)torso.position.y+=.038*sin(t*3.1+phase*3)*scale
 if(cut){
  if(fast){torso.rotation.y+=.42*combo;torso.rotation.z+=.25*pivot}
  else if(k===6){torso.rotation.y-=.68*pivot;head.rotation.y+=.33*pivot}
  else if(k===2){torso.rotation.x+=.32*pull-.26*snap+.19*recoil;head.rotation.x+=.16*pivot}
  else if(k===11||k===4||k===13){torso.rotation.y+=.58*pivot;head.rotation.y-=.34*pivot}
  else if(magic||k===16||k===7){torso.rotation.z+=.17*combo;head.rotation.x-=.23*pivot}
 }
 // Delay shoulder recovery relative to foot contact. Heavier rigs settle later.
 const transfer=stride*sin(cycle-.21*mass)
 const settle=active?scale*beat(f,.73,.112)*sin(PI*f):0
 const push=scale*(active?(pull*.8-snap+settle*.24):0)
 torso.rotation.y+=transfer*lead*.19+push*(magic?.12:.2)
 torso.rotation.x+=.045*stride*mass*cos(2*cycle-.87)+settle*.055*mass
 head.rotation.y-=transfer*lead*.13+push*.11
 head.rotation.z-=bankSpring*.087
 for(const {a,el,s,knee,leg,foot} of arms){
  const recovery=max(0,s*transfer)
  const toeOff=max(0,s*sin(cycle-.86))*stride
  const trail=float*(s===1?.74:.37)
  knee.rotation.x+=.14*toeOff+.19*trail+.11*land*scale
  leg.rotation.x-=.11*trail+.07*toeOff
  foot.rotation.x+=.12*trail-.13*toeOff
  leg.rotation.z+=s*.08*trail
  if(!active){
   a.rotation.z+=s*(.09*trail+.035*drift)
   el.rotation.x-=.07*toeOff
  }
  leg.rotation.x-=s*transfer*(fast?.115:.067)
  knee.rotation.x+=recovery*(fast?.19:.10)
  foot.rotation.x-=recovery*.12
  leg.rotation.z+=bankSpring*.094*stride
  if(!active){
   a.rotation.x+=s*stride*(fast?.19:.113)*sin(cycle-.34)
   el.rotation.x-=.096*recovery
  }
  a.rotation.z+=s*(.064*settle+.08*abs(bankSpring)*stride)
 }
 const bankAir=air*scale,wind=sin(t*3.71+phase*5)*bankAir
 if(k===2){torso.rotation.x+=.21*wind-.17*bankAir*abs(bank);head.rotation.x-=.15*wind}
 if(k===15){torso.rotation.z+=.49*sin(phase*2*PI)*bankAir;torso.rotation.y+=.35*wind}
 if(k===16){torso.rotation.y+=.18*wind;torso.rotation.x-=.1*bankAir}
 if(k===13||k===7||k===12)torso.rotation.x+=.15*wind
 if((k===3||k===9)&&big)torso.rotation.x+=.66*(recoil-pull*.49)
 if(k===11&&move)torso.rotation.z+=.23*combo
 for(const {s,a,el,leg,knee,foot} of arms){
  const back=max(0,s*cos(cycle-.48)),push=stride*back
  leg.rotation.x-=.32*sink+.15*push-.13*bankAir*s*sin(phase*PI)
  knee.rotation.x+=.61*sink+.24*push+.31*max(0,s*slide)
  foot.rotation.x-=.14*sink+.26*stride*s*cos(cycle+.37)
  leg.rotation.z+=.47*slide+.088*s*abs(slide)
  a.rotation.z+=.64*slide+.095*s*push
  a.rotation.x+=.14*s*stride*sin(cycle-.59)*(1-envelope)
  el.rotation.x-=.18*push+.06*press
  if(k===2||k===10||k===19||k===20){a.rotation.z+=s*.12*wind+.52*slide*air;leg.rotation.x+=.13*wind*s}
  if(k===4&&s<0)a.rotation.x-=.23*wind
  if(k===15){knee.rotation.x+=.33*s*wind;leg.rotation.x-=.48*s*wind}
  const liftToe=stride*max(0,-s*cos(cycle+.36))
  leg.rotation.x+=.21*s*sweep-.23*liftToe-.17*abs(chase)
  knee.rotation.x+=liftToe*(fast?.43:heavy?.17:.28)+.3*abs(chase)
  foot.rotation.x+=.36*liftToe-.19*max(0,s*sweep)
  a.rotation.x+=s*sweep*(heavy?.3:fast?.27:.15)
  a.rotation.z+=s*(heavy?.19:fast?.095:.05)*press
  el.rotation.x-=.22*s*sweep
  if(!active)continue
  // Each pose is evaluated from normalized cast time, including recovery.
  const reach=snap-.47*pull+.18*recoil
  const sweepArm=(out,bend,raise)=>{
   a.rotation.z+=s*out*envelope
   el.rotation.x+=bend*reach
   a.rotation.x+=raise*reach
  }
  switch(k){
   case 0:if(s<0)sweepArm(defend?.32:.16,-.41,.31);break
   case 1:
    sweepArm(big?.67:-.18,-.32,s*.53)
    knee.rotation.x+=.53*envelope;leg.rotation.x-=.33*envelope
    break
   case 2:sweepArm(big?.52:.06,.24,move?.43:-.16);break
   case 3:sweepArm(.24,-.34,big?.46:-.19);break
   case 4:if(s<0)sweepArm(.32,-.24,.51);break
   case 5:a.rotation.y+=s*.56*combo;sweepArm(.13,.31,-.13);break
   case 6:if(s<0)sweepArm(.29,-.34,.23);break
   case 7:sweepArm(.46,.27,.15);break
   case 8:sweepArm(.28,s*.38,s*.25);break
   case 9:sweepArm(-.16,-.39,.28);break
   case 11:if(!move)sweepArm(.19,.36,s*.49);break
   case 12:sweepArm(.32,-.21,s*.29);break
   case 13:sweepArm(.26,-.29,s*.32);break
   case 14:sweepArm(.47,-.36,-.27);break
   case 15:leg.rotation.x+=s*.61*envelope;knee.rotation.x+=.33*envelope;break
   case 16:sweepArm(.34,.22,-.19);break
   case 17:sweepArm(.16,-.19,s*.27);a.rotation.y+=s*.44*combo;break
   case 18:sweepArm(.23,s*.34,-.19);break
   case 19:sweepArm(.49,.15,.22);break
   case 20:sweepArm(big?.56:.16,-.17,s*.23);break
  }
  if(cut){
   el.rotation.x-=(heavy?.36:.21)*pull
   if(fast){a.rotation.y+=.64*s*combo;el.rotation.x+=.32*pivot}
   if(k===2&&big){a.rotation.x+=.61*snap;a.rotation.z-=s*.36*pull}
   if(k===6&&s>0){el.rotation.x+=.57*snap;a.rotation.x-=.27*snap}
   if(k===4&&s<0)a.rotation.x+=.71*pivot
   if(stage){leg.rotation.x-=.25*pull+.21*recoil*s;knee.rotation.x+=.46*pull+.24*recoil}
  }
  if(cut){
   if(slash){
    a.rotation.x+=.67*s*combo-.25*envelope
    a.rotation.z+=s*(.35*envelope-.47*abs(combo))
    el.rotation.x+=.25*s*combo
   }else if(magic||k===16){
    a.rotation.z+=s*(.54*snap-.26*pull+.16*combo)
    el.rotation.x+=.37*snap-.41*pull
    a.rotation.y+=.38*s*combo
   }else if(big&&(k===3||k===9)){a.rotation.x+=1.52*recoil-.32*pull;el.rotation.x+=.19*recoil}
   else if(s>0||big||k===4){
    a.rotation.x+=.46*pull-.27*snap+.16*recoil
    a.rotation.z+=s*(.19*pull-.13*snap)
    el.rotation.x-=.53*pull
   }
  }
  if(defend){
   a.rotation.x+=.42*pull-.23*recoil
   a.rotation.z+=s*(magic||k===16?.47:rapid?.18:.3)*combo
   el.rotation.x+=.32*snap
  }
  if(move&&!air){a.rotation.x+=.38*s*combo;leg.rotation.x-=.34*s*combo}
 }
 if(active)castPose(body.model||body,k,slot,f,scale)
}

// Weight transfer on either side of the authored contact at phase .36.
// Use the form at input time because a transformation swaps the rig immediately.
export function transferWeight(body,id,slot,phase,alternate,calm){
 if(phase<=0||phase>=1||slot<0||id===5&&!alternate)return
 const {torso,head,arms}=body.model||body
 const motif=castProfile(id,id===5&&alternate,id===20&&alternate)[slot+1]
 const mass=traits[id][0],lead=[4,11,13,16].includes(id)?-1:1
 const strength=(calm?.22:1)*(slot===3?1.23:slot===1?.78:1)
 const pulse=(start,end)=>{
  const u=cap((phase-start)/(end-start))
  return sin(PI*u)**2*strength
 }
 const wind=pulse(.07,.36),snap=pulse(.36,.51),lag=pulse(.42,.68)
 const settle=pulse(.54,.87)
 const cut=motif==='claw'||motif==='tendril'||motif==='disc'||motif==='web'
 const heavy=motif==='fracture'||motif==='wave'
 const blast=motif==='jet'||motif==='bolt'||motif==='star'
 const twist=lead*(cut?.29:blast?.105:.065)*(snap-.64*wind-.53*lag)
 const pitch=heavy?.19*(lag-.47*settle-.4*wind):
  blast?-.16*(snap-.55*settle):.11*(snap-.68*lag-.42*wind)
 const load=mass*(heavy?.067:.027)*(wind+.84*lag)
 torso.rotation.y+=twist
 torso.rotation.x+=pitch
 torso.position.y-=load
 head.rotation.y-=.7*twist
 head.rotation.x-=.63*pitch
 if(id>=12&&id<=14){
  const lunar=id===12,blade=id===13,maw=id===14
  const dive=lunar&&(slot===2||slot===3)
  const strike=maw&&slot===3?.415:.37
  const load=pulse(.045,strike-.015)
  const contact=pulse(strike-.088,strike+.099),drag=pulse(strike+.047,strike+.294)
  const recover=pulse(.68,.94)
  const torque=(blade&&slot===0?.48:lunar&&slot===0?.32:.14)*(load-contact+.4*drag)
  const tilt=(dive?.27:maw?.22:.14)*(contact-.7*load-.54*drag+.16*recover)
  torso.rotation.y+=torque
  head.rotation.y-=.77*torque
  torso.rotation.x+=tilt
  head.rotation.x-=.82*tilt
  torso.position.y+=dive?.14*load-.147*drag:-(maw?.098:.064)*load-.051*drag
  for(const {s,a,el,leg,knee} of arms){
   const leadArm=blade?s<0:s>0
   const power=slot===0&&!leadArm?.29:1
   const sweep=power*(contact-.73*load-.62*drag)
   a.rotation.z+=s*(maw?-.32:dive?.29:.21)*sweep
   a.rotation.x+=power*(.27*load-.21*contact+.17*drag)
   el.rotation.x+=power*(.22*load-.28*contact+.34*drag)
   if(blade&&leadArm&&slot===0)a.rotation.y+=.46*sweep
   leg.rotation.x-=.14*load+(leadArm?.22:-.18)*contact
   knee.rotation.x+=.25*load+(dive?.31:.15)*drag
  }
 }
 if(id===4){
  const slam=slot===3?stormPulse(phase)*strength:snap*.68
  const rebound=slot===3?stormPulse(phase-.057)*strength*cap((1-phase)*12):lag*.66
  const turn=.13*(wind-slam+.46*rebound)
  torso.rotation.y+=turn
  head.rotation.y-=.74*turn
  torso.rotation.x+=.13*slam-.071*rebound
  torso.position.y-=slot===2?.028*rebound:.078*rebound
  for(const {a,el,knee,leg,s} of arms){
   if(s<0){
    a.rotation.x+=(slot===3?.48:.16)*slam-.16*wind-.12*rebound
    a.rotation.z+=.18*(wind-slam)
    el.rotation.x+=.23*wind-.19*slam
   }else a.rotation.z+=.17*(rebound-wind)
   knee.rotation.x+=.19*rebound
   leg.rotation.x-=.09*rebound
  }
 }
 if(slot===0&&(id===9||id===16)){
  // A planted punch drives forward. The magnetic discharge pushes both palms back.
  const punch=id===9,drive=pulse(.21,.4),recoil=pulse(.36,.57)
  const torque=punch?.32*(drive-recoil):0
  torso.rotation.y+=torque
  head.rotation.y-=torque*.7
  torso.position.y-=.051*(punch?drive:recoil)
  for(const {s,a,el,knee} of arms){
   const active=!punch||s===lead
   el.rotation.x+=(active?1:-.5)*(.29*wind-.34*drive+.22*recoil)
   a.rotation.x+=(active?1:-.5)*(.18*wind-.17*drive+.11*recoil)
   knee.rotation.x+=.14*(punch?drive:recoil)
  }
 }
 if(slot===2&&(id===7||id===19)){
  const lift=pulse(.18,.53)
  torso.position.y+=.072*lift
  torso.rotation.x+=.095*(lift-settle)
  for(const {a,s} of arms)a.rotation.z+=s*(id===7?.29:.17)*(lift-lag*.66)
 }
 if(slot===3&&[0,6,9,12,13,14,16,18,19,20].includes(id)){
  const slam=id===9||id===14,turn=id===0||id===12||id===6
  const brace=pulse(.26,.45),follow=pulse(.41,.72)
  const drive=turn?.24*(lag-wind):.065*(snap-settle)
  torso.rotation.y+=drive
  head.rotation.y-=drive*.76
  torso.position.y+=(slam?-.094*brace:.039*follow)-.035*wind
  for(const {a,el,knee,leg,s} of arms){
   const push=turn&&s!==lead?.34:1
   a.rotation.z+=s*push*(slam?.12*follow:.18*(snap-wind))
   el.rotation.x+=push*(.18*wind-.14*follow)
   knee.rotation.x+=(slam?.31:.12)*brace
   leg.rotation.x-=(slam?.17:.069)*brace
  }
 }
 if((id===1||id===17)&&(slot===0||slot===3)){
  const beats=clawSequence(id,slot===3)
  for(let j=0;j<beats.length;j++){
   const [start,duration]=beats[j]
   const u=(phase-start)/duration
   if(u<-.25||u>1)continue
   const side=j%2?1:-1,arm=arms[side>0?1:0]
   const weight=scaleStrike(u,calm)
   const sweep=cap(u*2.4),pull=1-sweep
   const twist=side*(.42-.82*sweep)*weight
   torso.rotation.y+=twist
   head.rotation.y-=.81*twist
   torso.position.y-=.068*weight
   arm.a.rotation.x+=(-1.31-torso.rotation.x-arm.a.rotation.x)*weight
   arm.a.rotation.y+=(side*(1.38*sweep-.54)-arm.a.rotation.y)*weight
   arm.a.rotation.z+=(side*(.77*pull-.16*sweep)-arm.a.rotation.z)*weight
   arm.el.rotation.x+=(-.23-.54*pull-arm.el.rotation.x)*weight
   arm.knee.rotation.x+=.27*weight
  }
 }
 if(id===2&&slot===3){
  // Absorb reactor kick through the knees instead of folding the neck back.
  const recoil=max(0,-torso.rotation.x-.16)
  torso.rotation.x+=recoil*.84
  head.rotation.x-=recoil*.28
  for(const {knee,leg,s} of arms){
   knee.rotation.x+=recoil*.42
   leg.rotation.x-=recoil*(s>0?.52:.16)
  }
 }
 for(const {s,a,el,knee,leg} of arms){
  const front=s===lead
  const drive=front||slot!==0?1:.32
  const arc=cut?.27*(lag-.73*wind):blast?.18*(snap-.5*settle):.25*(lag-wind)
  a.rotation.z+=s*arc*drive
  el.rotation.x+=drive*(blast?-.29*lag+.16*wind:.21*snap-.18*settle)
  if(slot===2){
   leg.rotation.x+=s*.25*(snap-.62*settle)
   knee.rotation.x+=(front?.36:.18)*lag
  }else knee.rotation.x+=load*(front?2.3:1.45)
 }
}

function scaleStrike(u,calm){
 const load=cap((u+.25)*3.2),release=cap((1-u)*1.44)
 return load*load*(3-2*load)*release*release*(3-2*release)*(calm?.23:.83)
}

// The channel outlasts the opening gesture. Keep the hands braced through
// compression and release the shoulders a fraction after the final thrust.
export function channelWind(body,time,calm){
 if(time<=0||time>=2.24)return
 const {torso,head,arms}=body.model||body
 const weight=cap(time*6)*cap((2.24-time)*6)*(calm?.28:1)
 const brace=cap((time-1.22)*2.6)*weight
 const draw=beat(time,1.86,.102)*weight
 const push=beat(time,1.995,.056)*weight
 const rebound=beat(time,2.086,.084)*weight
 let surge=0
 for(let j=0;j<4;j++)surge+=beat(time,.35+.4*j,.066)
 const drive=weight*surge*.41+push-.66*draw-.54*rebound
 torso.rotation.x+=.23*drive
 head.rotation.x-=.16*drive
 for(const {a,el,s} of arms){
  a.rotation.x+=(-1.42-torso.rotation.x-a.rotation.x)*brace*.86-.19*drive
  a.rotation.z+=(s*.56-a.rotation.z)*brace*.8+s*(.32*draw-.29*push+.2*rebound)
  el.rotation.x+=(-.62-el.rotation.x)*brace*.81+.36*drive
 }
}

// Apply after the authored pose so a slide can coexist with an upper-body cast.
export function blendTraversal(body,id,remaining,hurt,ritual,wind,power,calm){
 const {torso,head,arms}=body.model||body
 const [mass,roll,lead]=traits[id]
 const slide=cap(Math.min(remaining,.64-remaining)*8)
 const u=slide*slide*(3-2*slide)
 const bounce=calm?0:beat(hurt,.12,.074)
 if(u>0){
  body.root.position.y-=u*.68
  torso.rotation.x+=u*.75
  torso.rotation.z+=u*roll
  head.rotation.x-=u*.43
  for(const {leg,knee,foot,s} of arms){
   const forward=s<0
   leg.rotation.x+=u*((forward?-1.33:-1.94)-leg.rotation.x)
   knee.rotation.x+=u*((forward?.28:1.84)-knee.rotation.x)
   foot.rotation.x+=u*((forward?.51:-.41)-foot.rotation.x)
  }
 }
 head.rotation.z+=bounce*roll*.81
 torso.rotation.x-=bounce*.12/mass
 if(id===3||id===14)torso.rotation.x-=power*.035
 if(id===5&&wind>0&&!ritual){
  const close=cap((.53-wind)/.42)
  torso.rotation.y+=lead*sin(PI*wind)*.29
  for(const {a,el,s} of arms){
   const weight=cap(Math.min(2-wind,wind)*7)
   a.rotation.z+=s*(.38-.55*close)*weight
   el.rotation.x-=.47*weight
  }
 }
}

// Add the individual running silhouette after the base pose. The casting
// envelope takes precedence over arm carriage, but never stops the stride.
export function runnerPose(body,id,m,time,cycle,lean,air,lift,cast,energy,voidForm,calm){
 const {torso,head,arms}=body.model||body
 const [right,left]=arms
 const weight=(calm?.38:1)*(1-cap(cast)),bank=lean*weight
 const step=sin(cycle),stride=(1-air)*(1-cap(lift))*weight
 const plant=(.5+.5*cos(2*cycle-.44))*stride
 const turn=abs(bank)
 // The outside leg brakes a lane change while the head tracks the road.
 if(id!==5&&turn>0&&stride>0){
  const brace=cap(abs(lean))*stride
  const side=lean>0?1:-1
  const load=traits[id][0]*brace
  torso.position.y-=.048*load
  head.rotation.z-=.085*side*brace
  for(const {s,knee,leg,el} of arms){
   const outside=s===side
   leg.rotation.z+=side*brace*(outside?.16:.07)
   knee.rotation.x+=load*(outside?.21:.09)
   el.rotation.x-=brace*(outside?.1:.28)
  }
 }
 switch(id){
 case 0:
  left.a.rotation.z+=.22*weight+.17*turn
  left.el.rotation.x-=.34*turn
  torso.rotation.y-=.19*bank
  break
 case 1:
  torso.rotation.x+=.15*stride+.18*turn
  head.rotation.y-=.28*bank
  for(const {a,s,el} of arms){
   a.rotation.z+=s*.26*turn
   el.rotation.x-=max(0,-s*step)*.18*stride
  }
  break
 case 2:
  torso.rotation.x+=(.12*air+.16*turn-.035*plant)*weight
  for(const {a,s} of arms)a.rotation.z+=s*(.16+.26*max(0,s*bank))*air*weight
  break
 case 3:
  torso.rotation.x+=.14*plant-.032*energy*stride
  torso.rotation.z-=.19*bank
  head.rotation.x-=.076*plant
  for(const {a,s} of arms)a.rotation.x+=.18*stride*s*sin(cycle-.65)
  break
 case 4:
  if(m.weapon){
   right.a.rotation.z-=.27*weight
   torso.rotation.y+=.105*weight*(m.weapon.axis-lean)
   right.el.rotation.x-=.17*turn
  }else right.a.rotation.x*=1-.34*stride
  break
 case 5:
  head.rotation.x-=(m.corrupt?.18:.05)*weight
  torso.rotation.x-=.10*stride
  for(const {a,el,s} of arms){
   a.rotation.z+=s*(m.corrupt?.33+.08*sin(time*2+s):.13)*weight
   el.rotation.x-=.15*turn
  }
  break
 case 6:
  torso.rotation.y+=.18*bank
  left.el.rotation.x-=.42*weight*(.5+.5*cos(time*1.6))
  left.a.rotation.x-=.25*weight
  break
 case 7:
  right.a.rotation.y-=.14*stride
  left.a.rotation.z+=.23*stride+.18*turn
  for(const {foot} of arms)foot.rotation.x+=.09*plant
  break
 case 8:
  right.a.rotation.x-=(.25+.09*cos(time*2.8))*weight
  right.el.rotation.x-=.23*weight
  head.rotation.y-=.27*bank
  break
 case 9:
  torso.rotation.z*=1-.45*weight
  for(const {s,knee,leg} of arms){
   knee.rotation.x+=.17*plant
   leg.rotation.z+=.16*max(0,s*bank)*s
  }
  break
 case 10:
  head.rotation.x-=.09*weight
  torso.rotation.x-=.06*stride
  body.root.position.y+=.073*turn
  for(const {a,s} of arms)a.rotation.y+=s*turn*.22
  break
 case 11:
  torso.rotation.x+=.12*stride
  for(const {a,el} of arms){a.rotation.x-=.15*stride;el.rotation.x-=.19*stride}
  break
 case 12:
  torso.rotation.x+=.23*turn
  for(const {a,s,el} of arms){
   a.rotation.z+=s*.29*turn
   el.rotation.x+=.34*max(0,s*bank)
  }
  break
 case 13:
  right.a.rotation.x+=.18*stride
  right.el.rotation.x+=.19*stride
  head.rotation.x-=.06*weight
  break
 case 14:
  torso.rotation.x+=.22*plant+.16*turn
  for(const {a,s} of arms)a.rotation.x-=.34*max(0,s*step)*stride
  break
 case 15:
  head.rotation.y-=.39*bank
  torso.rotation.y+=.29*bank
  for(const {a,knee,leg,s} of arms){
   a.rotation.z+=.20*s*stride
   const twist=max(0,-bank*s)
   knee.rotation.x+=.48*twist;leg.rotation.x-=.37*twist
  }
  break
 case 16:
  for(const {a,foot,s} of arms){
   a.rotation.x*=1-.53*stride
   a.rotation.z+=.21*s*weight
   foot.rotation.x+=air*.22*weight
  }
  break
 case 17:
  torso.rotation.z+=.14*step*stride-.19*bank
  torso.rotation.x+=.23*turn
  for(const {a,s} of arms)a.rotation.x+=.24*max(0,s*bank)
  break
 case 18:
  torso.rotation.y+=.39*bank
  head.rotation.y-=.25*bank
  for(const {leg,s} of arms)leg.rotation.z+=s*turn*.08
  break
 case 19:
  head.rotation.y-=.53*bank
  torso.rotation.y-=.17*bank
  for(const {el} of arms)el.rotation.x-=.11*weight
  break
 case 20:
  if(voidForm){
   torso.rotation.x+=.16*weight
   head.rotation.z+=.075*weight*sin(time*1.75)
   for(const {a,s} of arms)a.rotation.z+=s*(.18+.08*sin(time*2.35+s))*weight
  }else{
   for(const {leg,knee,s} of arms){
    leg.rotation.x+=s*.135*weight
    knee.rotation.x+=.1*weight*(1-s)
   }
  }
 }
}

// Add reactions on top of the current stride. The recovery lags the impact
// and rotates through the other shoulder without moving the collision body.
export function reactToHit(body,id,hurt,dark){
 if(hurt>=.43)return
 const {torso,head,arms}=body.model||body
 const [right,left]=arms
 const u=hurt/.43
 const shock=sin(PI*u)*Math.exp(-3*u)*2.8,recover=sin(PI*u)*u
 const stance=(arm,rise,fold)=>{
  arm.a.rotation.x-=rise*shock
  arm.el.rotation.x-=fold*shock
 }
 switch(id){
  case 0:
   stance(left,.78,.52);left.a.rotation.y+=.14*sin(u*PI*8)*shock
   torso.rotation.y+=.31*shock;break
  case 1:
   torso.rotation.x+=.61*shock;right.knee.rotation.x+=.58*shock
   stance(right,.47,-.63);head.rotation.x-=.37*shock;break
  case 2:
   torso.rotation.z-=.27*shock-.21*recover;stance(right,-.33,.11);break
  case 3:
   head.rotation.y+=.51*recover;torso.rotation.y+=.13*shock;break
  case 4:
   torso.rotation.y-=.29*shock;head.rotation.x+=.19*shock;stance(right,.32,.21);break
  case 5:
   torso.rotation.y+=(dark?-.38:.23)*shock;head.rotation.x-=(dark?.25:.1)*shock
   for(const arm of arms)arm.a.rotation.z+=arm.s*(.39*shock-.21*recover)
   break
  case 6:stance(left,-.28,.17);head.rotation.x+=.09*shock;break
  case 7:stance(right,.57,.32);stance(left,.57,.32);head.rotation.x+=.31*shock;break
  case 8:torso.rotation.z+=.25*sin(PI*u*2)*shock;head.rotation.y-=.24*shock;break
  case 9:torso.rotation.x-=.19*shock-.13*recover;stance(right,-.11,.42);break
  case 10:head.rotation.x-=.17*shock;stance(left,.31,.56);break
  case 11:head.rotation.y+=.42*shock;torso.rotation.z-=.19*shock;break
  case 12:head.rotation.x+=.48*shock-.31*recover;stance(left,.38,.26);break
  case 13:stance(right,.12,.15);head.rotation.y-=.09*shock;break
  case 14:torso.rotation.x-=.53*shock-.34*recover;head.rotation.z-=.25*shock;break
  case 15:torso.rotation.z+=.46*shock;right.knee.rotation.x+=.61*shock;stance(left,.65,.18);break
  case 16:torso.rotation.z-=.15*shock;left.a.rotation.z+=.45*shock;break
  case 17:left.knee.rotation.x+=.78*shock;torso.rotation.x+=.47*shock;stance(right,.39,-.23);break
  case 18:head.rotation.z-=.26*shock;torso.rotation.y-=.35*shock;stance(right,.37,.51);break
  case 19:head.rotation.y+=.55*shock-.29*recover;torso.rotation.x-=.11*shock;break
  case 20:torso.rotation.z+=(dark?-.25:.12)*shock;head.rotation.x-=(dark?.34:.08)*shock;break
 }
}

export function chargePose(body,id,slot,progress,dark){
 const {torso,arms}=body.model||body
 const weight=cap(progress*3)
 const tension=id===5&&!dark?progress**2:0
 for(const arm of arms){
  const {a,el,s}=arm
  if(id===5){
   const extend=slot===0&&s>0
   a.rotation.x+=((extend?-1.32:-.71)-a.rotation.x)*weight+.18*tension
   a.rotation.z+=(s*(slot===3?.26:.57)-a.rotation.z)*weight+s*.2*tension
   el.rotation.x+=((extend?-.56:-1.19)-el.rotation.x)*weight-.34*tension
   a.rotation.y+=s*(dark?-.59:.75)*weight
  }else if(id===2&&s>0){
   a.rotation.x+=(-1.42-a.rotation.x)*weight
   el.rotation.x+=(-.19-el.rotation.x)*weight
  }else if(id===3||id===19){
   a.rotation.z+=s*(id===3?.51:-.13)*weight
   el.rotation.x-=(id===3?.45:.33)*weight
  }
 }
 torso.rotation.x+=(id===3?.22:-.061)*weight
 torso.rotation.y+=slot===0?.22*tension:0
}
