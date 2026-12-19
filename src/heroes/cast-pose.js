// Lead, weight transfer, release and follow-through at the normalized contact beat.
// Amounts are radians. The base rig still owns the fingers, wrist constraints and gait.
const styles=[
 // throw, brace, charge, rally
 [[.37,.11,.19],[.09,.13,.29],[.17,.17,.15],[.22,-.12,.32]],
 [[.39,.12,.12],[.11,.08,.21],[.29,.22,.26],[.23,-.19,.46]],
 [[.16,-.05,.14],[.07,.05,.18],[.08,.11,.26],[.04,-.22,.43]],
 [[.35,.25,.15],[.13,-.16,.27],[.16,.2,.37],[.05,.31,.42]],
 [[-.4,.13,.24],[-.16,.08,.32],[-.13,-.14,.22],[-.23,-.23,.38]],
 [[.21,.06,.26],[.12,-.05,.18],[.25,.12,.33],[.16,-.16,.43]],
 [[.24,.08,.23],[.12,.06,.17],[.18,-.08,.31],[.19,-.11,.32]],
 [[.19,.11,.26],[.11,-.11,.25],[.13,.13,.23],[.06,-.19,.38]],
 [[.18,.08,.22],[.09,-.07,.25],[.16,.14,.29],[.1,-.19,.38]],
 [[.31,.22,.19],[.06,.13,.21],[.21,.2,.18],[.04,.27,.35]],
 [[.32,.1,.28],[.11,.08,.35],[.08,-.16,.33],[.17,-.19,.49]],
 [[-.34,.13,.28],[-.16,.04,.22],[0,0,0],[.04,.12,.1]],
 [[.28,.1,.19],[.09,-.05,.22],[.11,.14,.33],[.17,.21,.4]],
 [[-.31,.11,.26],[-.1,.1,.21],[-.12,.08,.36],[-.21,-.2,.33]],
 [[.28,.18,.28],[.16,.09,.14],[.33,.21,.32],[.07,.28,.47]],
 [[.23,.1,.15],[.19,.08,.25],[.37,.21,.34],[.08,.12,.41]],
 [[-.21,-.06,.32],[-.09,-.07,.31],[-.07,-.08,.3],[-.12,-.17,.48]],
 [[.43,.19,.18],[.16,-.09,.16],[.26,.25,.33],[.39,.23,.37]],
 [[.29,.07,.22],[.12,-.08,.36],[.35,.1,.23],[.13,-.18,.42]],
 [[.05,-.06,.13],[.04,.07,.11],[.03,.14,.14],[.07,-.16,.29]],
 [[.07,-.08,.24],[.04,-.11,.21],[.05,.17,.37],[.07,-.23,.49]],
 [[-.27,.19,.29],[-.11,.1,.33],[-.21,.17,.28],[-.16,-.21,.38]],
 [[-.32,.08,.39],[.17,-.19,.46],[-.27,.17,.37],[.28,-.24,.52]]
]

// Finger closure at contact, from index to little finger. A weapon grip
// stays in the base pose so shields, blades and hammers keep their anchors.
const grips={
 fist:[.93,.98,1,.96],claw:[.32,.44,.52,.64],palm:[.03,.01,.05,.11],
 seal:[.02,.06,.86,.77],hook:[.12,.61,.76,.88],web:[.04,.95,.96,.03]
}
const gestures=[
 'fist','claw','palm','fist','fist','seal','hook','palm','seal','fist','hook',
 'fist','hook','claw','claw','web','palm','fist','seal','palm','palm','claw','hook'
]
function articulate(arm,style,slot,pulse){
 const {s,fingers,thumb}=arm
 if(!fingers||!thumb)return
 if((style===0&&s>0)||([4,11,13].includes(style)&&s<0))return
 let gesture=gestures[style]
 if(style===3&&slot===0)gesture='palm'
 if(style===6&&slot===3)gesture='seal'
 if(style===15&&slot!==0)gesture=slot===1?'palm':'hook'
 if(style===5&&slot===3)gesture=s<0?'seal':'palm'
 if(style===22&&slot===0)gesture=s>0?'hook':'claw'
 const closed=gesture==='fist'
 const spread=closed?0:gesture==='claw'?1.55:1
 for(let j=0;j<fingers.length;j++){
  const {finger,mid,tip}=fingers[j]
  const delay=j*.019
  const gather=pulse(.165+delay,.092)
  const extension=pulse(.355+delay,.142)
  const relax=pulse(.62+delay,.114)
  const bend=grips[gesture][j]
  const close=(closed?-.25:.28)*gather+.15*relax
  finger.rotation.x+=(-1.22*bend-finger.rotation.x)*extension-close
  mid.rotation.x+=(-1.46*bend-mid.rotation.x)*extension-close*.81
  tip.rotation.x+=(-.88*bend-tip.rotation.x)*extension-close*.54
  finger.rotation.z+=(s*(1.5-j)*.18*spread-finger.rotation.z)*extension
 }
 const unfurl=pulse(.39,.166)
 thumb.rotation.z+=(s*spread*.85-thumb.rotation.z)*unfurl
 thumb.rotation.x+=((closed?-1.1:-.33)-thumb.rotation.x)*unfurl
}

export function castPose(rig,id,slot,f,scale){
 if(slot<0||f<=0||f>=1||!Number.isFinite(f))return
 if(id>=21)return
 const style=id===5&&rig.root.userData.corrupt?22:id===20&&rig.getVoid?.()?21:id
 const [twist,pitch,spread]=styles[style][slot]
 const envelope=Math.sin(Math.PI*f)*scale
 const pulse=(time,width)=>Math.exp(-(((f-time)/width)**2))*envelope
 const load=pulse(.17,.12),hit=pulse(.36,.106),settle=pulse(.62,.18)
 const beat=1.16*hit-.91*load-.38*settle
 const {torso,head,arms}=rig
 // The trailing heel rolls off as the lead side takes weight. Counter-rotate
 // the ankle to keep the planted boot level through the compression.
 const spring=pulse(.44,.087)-.42*pulse(.65,.124)
 const grip=gestures[style]
 for(const {s,leg,knee,foot,el} of arms){
  const planted=s*twist>=0
  const weight=(planted?load:spring)*(slot===2?.21:slot===1?.095:.15)
  leg.rotation.x-=weight*.55
  knee.rotation.x+=weight
  foot.rotation.x-=weight*.45+(planted?0:.11*hit)
  const release=grip==='claw'||grip==='web'?.14:grip==='fist'?.094:.055
  el.rotation.x+=release*(planted?spring:settle)-.038*load
 }
 {
  const follow=pulse(.51,.126)-.48*pulse(.72,.114)
  const torque=twist*(slot===0?.64:.32)*(hit-load*.74+follow*.38)
  torso.rotation.y+=torque
  head.rotation.y-=torque*.67
  torso.rotation.x+=slot===1?.105*load:slot===2?.14*(hit-.57*follow):pitch*.44*follow
  for(const arm of arms){
   const lead=twist*arm.s>0
   arm.a.rotation.z+=arm.s*spread*(slot===3?.83:slot===1?-.42:.36)*(hit-.7*load)
   arm.el.rotation.x+=(lead?.21:.13)*(load-follow)
   arm.knee.rotation.x+=slot===2?(lead?.27:-.16)*follow:.08*load
  }
 }
 const heavyStrike=style===3||style===9||style===6
 const recoilWeight=heavyStrike?1.39:slot===3?1.24:slot===1?.83:.91
 const settleBack=pulse(.49,.079)-.57*pulse(.665,.118)
 const recoilPitch=settleBack*recoilWeight*(slot===2?.075:.146)
 torso.rotation.x-=recoilPitch
 head.rotation.x+=recoilPitch*.78
 for(const arm of arms){
  articulate(arm,style,slot,pulse)
  const lead=arm.s*twist>0
  const sweep=pulse(lead?.49:.56,.102)-.44*pulse(.72,.12)
  const returnArc=recoilWeight*sweep
  arm.a.rotation.z+=arm.s*returnArc*(slot===1?-.11:.17)
  arm.el.rotation.x-=returnArc*(lead?.31:.19)
  arm.knee.rotation.x+=returnArc*(heavyStrike?.21:.095)
 }
 // The sternum leads the shoulders. The rear elbow catches the momentum last.
 const brace=slot===1,travel=slot===2
 const compress=pulse(.21,.105),release=pulse(.39,.09),catchUp=pulse(.55,.125)
 const dip=(.034+Math.abs(pitch)*.13)*(compress+.52*catchUp-.42*release)
 torso.position.y-=dip
 const drive=(slot===2?.087:slot===3?.065:slot===1?.027:.044)*(release-.68*compress)
 torso.position.y+=drive
 torso.rotation.z+=twist*.31*(compress-.68*catchUp)
 head.rotation.z-=twist*.21*(compress-.68*catchUp)
 const pivot=twist*(release-.72*compress-.43*catchUp)
 torso.rotation.y+=pivot
 head.rotation.y-=pivot*.7
 head.rotation.x+=pitch*(compress-.6*release)
 for(const {s,a,el,leg,knee} of arms){
  const front=s*twist>=0
  const lag=pulse(front?.44:.52,.115)
  const reach=spread*(release-.68*lag)
  a.rotation.z+=s*(brace?-reach:reach)*(front?1:.68)
  el.rotation.x+=spread*(lag-compress)*(brace?1.22:.71)
  leg.rotation.x+=s*pivot*(travel?1.1:.55)
  knee.rotation.x+=Math.max(0,dip)*(front?2.8:1.55)
 }
 const contact=Math.min(1,hit*1.18)
 const aim=(joint,x,y,z,w=contact)=>{
  const r=joint.rotation
  r.set(r.x+(x-r.x)*w,r.y+(y-r.y)*w,r.z+(z-r.z)*w)
 }
 // Shoulder drive, staggered recoil and weight transfer.
 if(id!==10){
  const magic=id===5||id===6||id===8||id===16||id===18
  const recoil=pulse(.472,.084),returning=pulse(.71,.14)
  const force=slot===3?1.28:slot===2?.83:1
  const tilt=(magic?-.08:.14)*(load-recoil)*force
  torso.rotation.x+=tilt
  head.rotation.x-=tilt*.74
  torso.rotation.z+=twist*(load-.76*recoil+.28*returning)
  for(const {s,a,el,knee} of arms){
   const lag=pulse(s>0?.485:.527,.106)
   a.rotation.x+=force*(.21*load-.17*hit+.14*lag)
   a.rotation.z+=s*force*(magic?.32:.18)*(hit-.62*lag)
   el.rotation.x+=force*(.24*hit-.22*lag)
   if(!magic&&slot!==2)knee.rotation.x+=.12*(load+lag)
   if(id===5&&rig.root.userData.corrupt){
    const spiral=Math.sin(f*Math.PI*(slot===0?6:3)+s)*envelope
    a.rotation.z+=s*(spiral*.42+.32*load)
    a.rotation.y+=s*.36*(hit-returning)
    el.rotation.x-=.42*load+.27*spiral
   }
  }
 }
 const roll=twist*beat
 torso.rotation.y+=roll
 torso.rotation.x+=pitch*beat
 head.rotation.y-=roll*.64
 head.rotation.x-=pitch*beat*.61
 const heavy=id===3||id===9||id===14
 if(heavy)torso.position.y-=.064*load+.035*settle
 if(id===3&&slot===0){
  // Square the chest before the palms meet, with a short recoil into the hips.
  const clap=Math.min(1,1.32*pulse(.368,.146))
  aim(torso,.21,0,0,clap)
  aim(head,-.12,0,0,clap)
  torso.position.y-=.105*load+.086*settle
 }
 if(id===3&&slot===3){torso.position.y-=.27*hit;torso.rotation.x+=.74*hit-.28*load;head.rotation.x-=.37*hit}
 if(id===1&&slot===2){torso.rotation.x+=.49*hit;head.rotation.x-=.34*hit}
 if(id===4&&slot===3){head.rotation.x-=.26*load;torso.rotation.z+=.17*beat}
 if(id===11&&slot===3)head.rotation.x+=.16*hit
 if(id===15&&slot===1)head.rotation.y+=.31*(hit-settle)
 // Keep the torso over the support leg while reaching or withdrawing.
 const wind=Math.min(1,pulse(.18,.109)*1.73)
 const follow=pulse(.55,.145)
 // Brace the hips first; the release travels through the chest into the emitter.
 if(id===2){
  torso.rotation.x+=(slot===3?.24:.11)*wind-(slot===3?.19:.08)*follow
  torso.position.y-=.055*wind
  head.rotation.x-=.12*(wind-follow)
 }
 if(id===4){
  torso.rotation.y-=.23*wind-.17*follow
  torso.position.y-=.06*wind
  if(slot===1)torso.rotation.z+=.14*(wind-contact)
 }
 if(id===13){
  torso.rotation.y-=.38*wind-.27*follow
  torso.rotation.x+=.14*wind-.11*contact
  head.rotation.y+=.2*(wind-follow)
  torso.position.y-=.075*wind+.04*follow
 }
 if(id===14){
  const bite=slot===3
  const lunge=bite?Math.min(1,pulse(.41,.106)*1.14):contact
  torso.rotation.x+=(bite?.55:.29)*lunge-.33*wind
  head.rotation.x-=(bite?.42:.27)*lunge+.22*wind
  head.rotation.z+=(bite?.25:.09)*(lunge-follow)
  torso.position.y-=.15*wind+.09*follow
 }
 if(id===20){
  const dark=style===21
  torso.rotation.x+=(slot===2?.6:dark?.32:-.18)*contact+.15*wind
  head.rotation.x-=(slot===2?.48:dark?.27:-.13)*contact
  torso.rotation.z+=(dark?-.16:.11)*(contact-follow)
  torso.position.y+=.16*hit-.11*wind
 }
 for(const {s,a,el,leg,knee,foot} of arms){
  const lead=s*twist>0
  const reach=slot===0&&!lead?.38:1
  a.rotation.z+=s*spread*reach*(hit-.59*load+.21*settle)
  el.rotation.x+=reach*spread*(.48*hit-.73*load-.18*settle)
  if(slot===0)a.rotation.x+=(lead?-.17:.12)*beat
  if(id===1){
   const rake=Math.sin((f-.18)*Math.PI*4)*envelope
   if(slot===0||slot===3){
    a.rotation.y+=s*.64*rake
    a.rotation.x-=.4*hit
    el.rotation.x+=.36*hit-.35*load
   }
   if(slot===2){a.rotation.x-=.72*hit;knee.rotation.x+=.58*(lead?load:hit)}
  }
  if((id===3||id===9)&&slot===3){
   // Let both fists meet the floor under the shoulders at the same instant.
   const smash=Math.min(1,1.18*pulse(.39,.145))
   if(s<0){
    torso.position.y+=(-.31-torso.position.y)*smash
    aim(torso,1.16,0,0,smash)
    aim(head,-.79,0,0,smash)
   }
   aim(a,-1.08,0,-s*.17,smash)
   aim(el,-.22,0,0,smash)
   knee.rotation.x+=.52*smash
  }
  if(id===1&&slot===2){
   aim(a,-1.57-torso.rotation.x,0,s*.46)
   aim(el,-.26,0,0)
  }
  if(id===4&&s<0&&slot===3){
   aim(a,-2.95,0,-.48)
   aim(el,-.19,0,0)
  }
  if(id===5){
   const circle=Math.sin(2*Math.PI*f+s*.7)*envelope
   a.rotation.y+=s*(slot===2?.78:.35)*circle
   el.rotation.x+=.31*circle
   a.rotation.z+=s*(slot===3?.48:.22)*beat
  }
  if(id===10){
   const command=slot===3||slot===1
   if(command){
    aim(a,-1.1,s*.18,s*.96,wind)
    aim(el,-1.15,0,0,wind)
    aim(a,-1.36,s*.16,s*.58)
   }
   a.rotation.x-=command?.5*beat:slot===2?-.55*hit:lead?.33*beat:0
   el.rotation.x+=(command?.45:.22)*hit
   a.rotation.y+=s*(command?.45:.21)*beat
   if(slot===0&&lead){
    aim(a,-.61,0,s*.58,wind)
    aim(el,-1.42,0,0,wind)
    aim(a,-1.48-torso.rotation.x,s*.11,s*.34)
    aim(el,-.14,0,0)
    a.rotation.x+=.29*follow
   }
  }
  if(id===14){
   const grasp=slot===3||slot===2
   aim(a,-.46,0,s*1.26,wind)
   aim(el,-1.26,0,0,wind)
   aim(a,-1.41-torso.rotation.x,s*(grasp?.26:.04),s*(slot===1?.68:.51))
   aim(el,grasp?-.34:-.56,0,0)
   a.rotation.z-=s*.49*follow
   el.rotation.x-=.62*follow
   knee.rotation.x+=.46*wind
  }
  if(id===20){
   const dark=style===21,right=s<0
   aim(a,-.47,0,-s*.16,wind)
   aim(el,-1.74,0,0,wind)
   if(slot===0){
    aim(a,right?-1.58-torso.rotation.x:dark?.34:-.57,0,s*(right?.36:dark?.46:.83))
    aim(el,right?-.09:dark?-.38:-1.29,0,0)
   }else if(slot===1){
    aim(a,dark?-1.48:-.81,s*(dark?.48:0),s*(dark?1.17:.15))
    aim(el,dark?-.27:-1.59,0,0)
    a.rotation.z+=s*(dark?-.6:.78)*follow
   }else if(slot===2){
    aim(a,right?-1.67-torso.rotation.x:.51,0,s*(dark?.61:.18))
    aim(el,right?-.08:-.34,0,0)
    leg.rotation.x+=contact*(right?.35:.82)
    knee.rotation.x+=(right?.69:.12)*contact
   }else{
    aim(a,dark?-1.21:-2.83,0,s*(dark?1.32:.67))
    aim(el,dark?-.35:-.12,0,0)
    leg.rotation.z+=s*.22*contact
   }
  }
  // Secondary gestures use their own delay instead of mirroring both arms.
  const delayed=pulse(s<0?.29:.465,.113)
  switch(id){
   case 0:
    if(slot===0&&s>0){a.rotation.y+=.55*(wind-follow);el.rotation.x-=.55*wind}
    if(slot===1)el.rotation.x-=.31*wind
    if(slot===2){leg.rotation.x-=.4*s*contact;knee.rotation.x+=.3*wind}
    break
   case 2:
    if(slot===0&&s>0){aim(a,-1.52-torso.rotation.x,0,.31);aim(el,-.12,0,0)}
    if(slot===1){a.rotation.z-=s*.45*wind;el.rotation.x-=.6*delayed}
    if(slot===2){
     aim(a,.42,0,s*.22);aim(el,-.16,0,0)
     leg.rotation.x+=s*.24*contact;knee.rotation.x+=.31*wind
    }
    if(slot===3){
     aim(a,-.52,0,s*.62,wind);aim(el,-1.18,0,0,wind)
     aim(a,.21,0,s*.48);aim(el,-.23,0,0)
     leg.rotation.z+=s*.1*contact;knee.rotation.x+=.22*wind
    }
    break
   case 3:
    if(slot===0){
     // Open both shoulders, clap at the contact beat, then recoil.
     aim(a,-.82,0,s*1.26,wind)
     const clap=Math.min(1,1.32*pulse(.368,.146))
     aim(a,-1.166,0,-s*.431,clap)
     aim(el,-.33,0,0,clap)
     a.rotation.z+=s*.66*follow*(1-clap)
     knee.rotation.x+=.24*wind+.18*follow
    }else if(slot===1){
     aim(a,-.56,0,s*.68)
     aim(el,-1.44,-s*.27,0)
    }else if(slot===2){
     aim(a,s>0?-2.39:-1.1,0,s*.69)
     aim(el,-.62,0,0)
     leg.rotation.x-=s>0?.77*hit:.15*hit
     knee.rotation.x+=s>0?.95*hit:.41*hit
    }
    break
   case 4:
    if(slot===0&&s<0){
     aim(a,-2.63,0,-.72,wind)
     aim(el,-.85,0,0,wind)
     aim(a,-1.54-torso.rotation.x,.08,-.43)
     aim(el,-.085,0,0)
    }
    if(slot===3&&s>0){aim(a,-.1,-.2,.95);aim(el,-.51,0,0)}
    if(slot===1){
     aim(a,s<0?-1.51:-.88,0,s*.37)
     aim(el,s<0?-.44:-1.24,0,0)
     knee.rotation.x+=.19*wind
    }
    if(slot===2){
     aim(a,s<0?-2.63:.38,0,s*.36)
     aim(el,s<0?-.21:-.61,0,0)
     knee.rotation.x+=(s<0?.47:.2)*contact
    }
    break
   case 6:
    if(s>0){
     a.rotation.y+=.37*(wind-follow)
     el.rotation.x-=.64*wind
     if(slot===3){aim(a,-2.39,0,.53);aim(el,-.23,0,0)}
    }
    break
   case 7:case 8:case 5:case 16:case 18:{
    const rotate=Math.sin(f*Math.PI*2+(s<0?0:1.27))*envelope
    const sweep=id===5?.48:id===8?.43:id===16?.28:id===18?.55:.3
    a.rotation.z+=s*sweep*(delayed-.74*wind)
    el.rotation.x+=sweep*(rotate-.63*wind)
    if(slot===3)a.rotation.x-=sweep*delayed
    if(slot===2){leg.rotation.x+=s*.27*hit;knee.rotation.x+=.29*delayed}
    break
   }
   case 9:
    if(slot===0&&lead){aim(a,-1.7,0,s*.23);aim(el,-.12,0,0)}
    if(slot===1)el.rotation.x-=.43*wind
    break
   case 11:
    if(slot===0&&s<0){
     a.rotation.z-=.78*wind;a.rotation.y-=.58*(contact-follow)
     el.rotation.x+=.48*hit
    }
    if(slot===3)a.rotation.z+=s*.47*wind
    break
   case 13:
    if(slot===0){
     if(s<0){
      aim(a,-1.12,-.43,-.96,wind);aim(el,-1.02,0,0,wind)
      aim(a,-1.38,.46,.37);aim(el,-.24,0,0)
      a.rotation.y+=.52*follow
     }else{aim(a,-.62,0,.54);aim(el,-1.05,0,0)}
    }else if(slot===1){
     aim(a,-.93,s*.29,s*.64);aim(el,-.87,0,0)
    }else if(slot===2){
     aim(a,.41,0,s*.71);aim(el,-.31,0,0)
     knee.rotation.x+=(s<0?.32:.61)*contact
    }else{
     aim(a,-.69,0,s*.41,wind);aim(el,-1.27,0,0,wind)
     aim(a,-1.28,s*.19,s*1.19);aim(el,-.27,0,0)
     leg.rotation.z+=s*.12*contact
    }
    break
   case 12:
    a.rotation.y+=s*.55*(delayed-wind)
    if(slot===2){el.rotation.x+=.28*hit;foot.rotation.x+=.22*follow}
    else if(slot===0)a.rotation.x-=.47*(delayed-follow)
    break
   case 15:
    if(slot===0&&s>0){aim(a,-1.45,0,.39);aim(el,-.14,0,0)}
    if(slot===2){
     if(s>0){aim(a,-2.72,0,.51);aim(el,-.12,0,0)}
     leg.rotation.x-=s*.46*delayed;knee.rotation.x+=.37*follow
    }
    if(slot===3)el.rotation.x-=.62*wind
    break
   case 17:
    if(slot!==1){
     const rake=slot===3?Math.sin(f*6*Math.PI)*envelope:delayed-follow
     a.rotation.y+=.88*s*rake
     a.rotation.x-=.58*delayed
     el.rotation.x+=.33*delayed-.53*wind
     knee.rotation.x+=.28*wind
    }
    break
   case 19:
    if(slot===0){aim(a,-1.53,0,.47*s);aim(el,-.16,0,0)}
    if(slot===1)el.rotation.x-=.86*delayed
    if(slot===2){a.rotation.x+=.55*hit;foot.rotation.x+=.25*hit}
    if(slot===3)a.rotation.z+=s*(.36*delayed-.54*wind)
    break
  }
  if(heavy)knee.rotation.x+=.13*load+.06*settle
  if(slot===2&&id!==11){
   knee.rotation.x+=(lead?.14:.055)*envelope
   foot.rotation.x+=.071*envelope
  }
 }
 if(style===5&&slot<3){
  const drive=pulse(slot===1?.51:.32,.075)
  const lag=pulse(slot===1?.62:.43,.096)
  const force=drive-.68*lag
  const lean=(slot===1?-.2:slot===2?.27:.19)*force
  torso.rotation.x+=lean
  head.rotation.x-=lean*.71
  for(const {a,el,s,knee,leg} of arms){
   if(slot===0||slot===1){
    const bind=slot===1
    const hold=Math.min(1,envelope*1.24)
    const spread=bind?.68+.48*hit-.24*drive:.66-.18*drive
    aim(a,-1.13-torso.rotation.x-.22*force,s*.1,s*spread,hold)
    aim(el,bind?-.46-.34*drive:-.43+.24*force-.22*load,0,0,hold)
   }else{
    a.rotation.z+=s*.52*force
    leg.rotation.x+=s*.41*drive
    knee.rotation.x+=(s>0?.66:.29)*lag
   }
  }
 }
 recoverPose(rig,id,slot,f,scale)
}

// Follow-through starts after the locked contact pose. The landing foot and
// off-hand settle later than the shoulder that initiated the action.
function recoverPose(rig,id,slot,f,scale){
 if(f<=.36||f>=1)return
 const t=(f-.36)/.64
 const sweep=(delay,cycles=1)=>{
  const u=Math.max(0,(t-delay)/(1-delay))
  return Math.sin(Math.PI*u)**2*Math.sin(Math.PI*cycles*u)*scale
 }
 const drive=sweep(0),whip=sweep(.06,2),lag=sweep(.18)
 const {torso,head,arms}=rig
 const [left,right]=arms
 const q=slot===0,e=slot===1,travel=slot===2
 const carry=(arm,pitch,roll,bend)=>{
  arm.a.rotation.x+=pitch
  arm.a.rotation.z+=roll*arm.s
  arm.el.rotation.x+=bend
 }
 const turn=amount=>{
  torso.rotation.y+=amount
  head.rotation.y-=amount*.7
 }
 const tuck=(arm,amount)=>{
  arm.leg.rotation.x-=amount*.62
  arm.knee.rotation.x+=amount
  arm.foot.rotation.x-=amount*.31
 }
 switch(id){
  case 0:
   turn(q?-.42*whip:e?.11*lag:travel?.34*drive:-.19*lag)
   carry(right,q?.41*drive:-.21*lag,e?-.34*drive:.23*whip,q?-.48*lag:.24*drive)
   if(travel)tuck(left,.41*lag)
   break
  case 1:
   turn((q?.44:travel?.18:.3)*whip)
   for(const arm of arms){
    const rake=arm.s>0?drive:lag
    carry(arm,-.26*rake,e?-.42*rake:.35*whip,.38*rake)
    if(travel)tuck(arm,.47*rake)
   }
   break
  case 2:
   torso.rotation.x-=(q?.09:e?.04:travel?.18:.25)*whip
   for(const arm of arms)carry(arm,travel?.35*drive:.21*whip,e?-.31*lag:.19*drive,-.22*lag)
   break
  case 3:
   torso.position.y-=(travel?.13:.08)*lag
   for(const arm of arms){
    carry(arm,q?.32*lag:-.38*whip,q?.46*drive:e?.29*whip:.18*lag,-.35*drive)
    tuck(arm,(travel?.57:.23)*lag)
   }
   break
  case 4:
   turn((q?-.44:.26)*whip)
   carry(left,e?-.33*lag:travel?-.44*drive:.47*whip,.25*drive,-.42*lag)
   if(travel)tuck(right,.52*lag)
   break
  case 6:
   carry(right,q?-.26*drive:e?.22*whip:-.37*lag,travel?.41*drive:.23*whip,-.51*lag)
   turn((travel?.4:.19)*whip)
   break
  case 7:
   for(const arm of arms)carry(arm,-.25*whip,(travel?.51:e?-.32:.24)*drive,.32*lag)
   torso.position.y+=(q?.035:.085)*drive
   break
  case 8:
   turn((travel?.47:.23)*whip)
   for(const arm of arms)carry(arm,arm.s*.35*whip,e?-.29*lag:.38*drive,q?-.33*lag:.27*whip)
   break
  case 9:
   for(const arm of arms){
    tuck(arm,(travel?.51:.23)*drive)
    carry(arm,.27*whip,e?-.39*drive:.22*lag,-.39*lag)
   }
   turn(q?.27*whip:0)
   break
  case 11:
   if(travel)break
   turn((q?-.48:.23)*whip)
   carry(left,q?-.49*whip:.26*lag,e?-.36*drive:.41*drive,-.36*lag)
   break
  case 12:
   turn((q?.39:travel?.51:.22)*whip)
   for(const arm of arms)carry(arm,.26*whip,e?-.22*drive:.43*lag,-.32*lag)
   break
  case 13:
   turn((q?-.54:.23)*whip)
   carry(left,-.35*lag,e?-.27*whip:.44*drive,.33*whip)
   carry(right,.27*whip,travel?.49*drive:.27*lag,-.31*drive)
   break
  case 14:
   torso.rotation.x+=(q?.14:e?-.12:travel?.23:.33)*whip
   head.rotation.x-=.19*whip
   for(const arm of arms)carry(arm,.29*lag,e?-.4*drive:.32*whip,-.26*lag)
   break
  case 15:
   turn((travel?.58:.22)*whip)
   if(travel){tuck(left,.83*drive);tuck(right,.54*lag)}
   carry(right,q?.37*drive:-.38*lag,e?.29*whip:.21*drive,-.39*lag)
   break
  case 17:
   turn((q?.39:e?.09:travel?.24:.52)*whip)
   for(const arm of arms)carry(arm,arm.s*.41*whip,e?-.24*lag:.38*drive,-.29*lag)
   break
  case 18:
   turn((q?.21:e?-.32:travel?.55:.29)*whip)
   for(const arm of arms)carry(arm,arm.s*.27*lag,.31*whip,-.32*drive)
   break
  case 19:
   for(const arm of arms)carry(arm,travel?.31*drive:.17*whip,e?-.36*lag:.24*drive,q?.25*whip:-.23*lag)
   break
 }
}
