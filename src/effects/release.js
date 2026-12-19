// Palm, guard and foot accents. Each entry follows Q, E, F, R order.
const profiles=[
 [0xe4f4ff,'disc','facet','jet','star'],      // Captain
 [0xd797ff,'claw','facet','claw','wave'],     // Panther
 [0x94faff,'jet','facet','jet','star'],       // Iron Man
 [0xc3fc67,'fracture','wave','fracture','fracture'],
 [0xffdf54,'bolt','disc','bolt','bolt'],      // Thor
 [0xffda75,'bolt','knot','disc','spiral'],
 [0xffdc7d,'facet','wave','spiral','star'],   // Stones
 [0xfff8a0,'star','disc','jet','wave'],
 [0xa6dcff,'bolt','spiral','wave','star'],
 [0xff9742,'fracture','facet','jet','fracture'],
 [0x65ffb5,'bolt','facet','jet','knot'],      // Doom
 [0xffa138,'knot','star','jet','wave'],
 [0xdbeeff,'disc','star','disc','claw'],
 [0xff2444,'claw','tendril','tendril','spiral'],
 [0xb6cbff,'tendril','wave','claw','tendril'],
 [0xf6fcff,'web','web','web','knot'],
 [0xeb9aff,'facet','spiral','wave','fracture'],
 [0xffcd55,'claw','star','claw','claw'],
 [0x7dffbf,'facet','knot','spiral','disc'],
 [0xff6244,'jet','facet','jet','facet'],
 [0xffed9c,'star','wave','jet','spiral'],
 [0xdab7ff,'claw','tendril','spiral','wave'],
 [0xd595ff,'spiral','tendril','knot','fracture']
]

export function castProfile(id,dark,abyss){
 if(id===22)return [0xc3eaff,'web','web','wave','knot']
 if(id===23)return [0xffb499,'jet','facet','fracture','wave']
 if(id===21)return [0xffb5f0,'facet','disc','jet','spiral']
 return profiles[dark?22:abyss?21:id]
}

// Samples belong to one cast. Copy joint coordinates out of the renderer's
// scratch pool and drop discontinuities from teleports and preview seeks.
export function strokeHistory({add,mid,path,line,tri}){
 const tracks=new WeakMap()
 return function trace(cast,phase,dt,hand,foot,low,studio){
  const {id,i,dark,abyss}=cast
  if(id===5&&!dark||phase>=.86)return
  const profile=castProfile(id,dark,abyss),motif=profile[i+1]
  const blade=motif==='claw'||motif==='disc'
  const solid=motif==='fracture'||motif==='wave'
  const thrust=motif==='jet'||motif==='bolt'
  const tint=id===10?0x09cd74:abyss?0x7630cc:cast.c,edge=profile[0]
  const lead=[4,11,13,16].includes(id)?0:1
  const reach=studio?1:-1
  let track=tracks.get(cast)
  if(!track||phase<=track.phase||dt>.1){
   track={time:0,points:[[],[]]}
   tracks.set(cast,track)
  }
  track.phase=phase
  track.time+=Math.max(0,dt||0)
  const life=blade?.15:solid?.13:.105
  for(let j=0;j<2;j++){
   if(i===0&&j!==lead)continue
   const sign=j?1:-1
   const p=i===2&&(thrust||solid)?foot(sign):hand(j)
   const samples=track.points[j]
   while(samples.length&&(track.time-samples[0].time>life||samples.length>=20))samples.shift()
   const prev=samples[samples.length-1]
   if(prev&&Math.hypot(p[0]-prev.p[0],p[1]-prev.p[1],p[2]-prev.p[2])>1.45)samples.length=0
   samples.push({time:track.time,p:p.slice()})
   if(samples.length<2)continue
   let distance=0
   for(let k=1;k<samples.length;k++){
    const a=samples[k-1].p,b=samples[k].p
    distance+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
   }
   const speed=distance/Math.max(.008,track.time-samples[0].time)
   const force=Math.min(1,(speed-1.25)/6,phase*9,(.86-phase)*5)
   if(force<=0)continue
   const width=force*(i===3?.13:blade?.094:.072)*(blade&&i===3?.64:1)
   // Quadratic segments share tangents at the chord midpoints, even at 30 Hz.
   const curve=u=>{
    const last=samples.length-1
    if(last===1)return mid(samples[0].p,samples[1].p,u)
    const h=u*(last-1),k=Math.min(last-1,1+Math.floor(h)),t=h-k+1
    const pivot=samples[k].p
    const a=k===1?samples[0].p:mid(samples[k-1].p,pivot,.5)
    const b=k===last-1?samples[last].p:mid(pivot,samples[k+1].p,.5)
    return mid(mid(a,pivot,t),mid(pivot,b,t),t)
   }
   const steps=low?6:Math.min(18,samples.length*2)
   path(steps,curve,width,tint,.6*force,1)
   path(steps,curve,width*.28,edge,.96*force,1)
   if(!low&&(blade||motif==='tendril'||motif==='web')){
    for(const side of [-1,1]){
     path(steps,u=>{
      const spread=side*width*Math.sin(Math.PI*u)*(motif==='web'?2.6:1.7)
      return add(curve(u),spread*sign,spread*.63,spread*reach)
     },width*.16,edge,.83*force,1)
    }
   }
  }
  if(abyss){
   // Backlight the silhouette with curling violet edges, leaving the face clear.
   const glow=Math.sin(Math.PI*phase/.86)**2
   const center=mid(hand(0),hand(1),.5)
   for(const side of [-1,1]){
    const curl=t=>{
     const a=phase*9+t*5+side
     const width=.86+.28*Math.sin(a)+t*(i===3?.93:.49)
     return add(center,side*width,2.52*t-1.31,.32*Math.cos(a)-reach*.48)
    }
    path(low?12:22,curl,.115,tint,.72*glow,1)
    path(low?12:22,t=>add(curl(t),side*.08,0,0),.021,edge,glow,1)
   }
  }
  // A short second beat breaks away from the hands after contact.
  const u=(phase-.36)/(solid?.33:.24)
  if(u<=0||u>=1)return
  const r=(i===3?1.27:i===1?.73:1)*(cast.charged?1.19:1)
  const spread=r*(1-(1-u)**3),weight=Math.sin(Math.PI*u)**.6
  const count=low?4:i===3?11:7
  for(let n=0;n<count;n++){
   const j=i===0?lead:n%2,sign=j?1:-1
   const base=solid||i===2?foot(sign):hand(j)
   const angle=n*2.4+id*.73,dx=Math.cos(angle),dy=Math.sin(angle)
   const at=t=>{
    if(solid)return add(base,sign*t*(.44+.63*Math.abs(dx)),(.18+.4*Math.abs(dy))*4*u*(1-u),t*dy)
    if(thrust)return add(base,dx*t*.43,dy*t*.43,reach*t*(i===2?-1.65:1.4))
    if(blade)return add(base,sign*t*.83,dy*.32-t*.71,reach*t*.53)
    return add(base,sign*t*(.52+.26*dx),dy*t,.41*reach*t)
   }
   const d=spread*(.54+.54*Math.abs(dy))
   const a=at(d),b=at(d+.36*r*weight)
   const corner=add(a,.033*weight*dy,.047*weight,0)
   tri(a,corner,b,tint,weight)
   line(a,b,.014*weight,edge,weight)
   if(motif==='bolt'&&!low)line(corner,add(b,.09*dx,-.13*dy,0),.019*weight,tint,weight)
  }
 }
}

export function releaseEffects({add,pol,line,path,tri,glint}){
 // Each emblem follows the cast joint through compression and release.
 function emblem(id,p,r,spin,c,light,alpha,low){
  const tau=2*Math.PI,w=.036*r
  const point=(a,d=1)=>pol(p,r*d,a)
  const stroke=(fn,color=light,size=w)=>path(low?7:13,fn,size,color,alpha,1)
  const blade=(a,length,half,tint=c)=>{
   const tip=point(a,length),root=point(a,.22)
   tri(root,point(a-half,.65),tip,tint,.74*alpha)
   tri(root,point(a+half,.65),tip,light,.5*alpha)
   line(root,tip,w,light,alpha)
  }
  const spokes=(n,fn)=>{for(let j=0;j<n;j++)fn(spin+tau*j/n,j)}
  switch(id){
   case 0: // Spinning shield rim and inset star
    spokes(5,a=>blade(a,.76,.31))
    spokes(2,a=>stroke(t=>point(a+2.98*t),0xff393c,w*2))
    break
   case 1:case 17: // Curved vibranium cuts and parallel steel edges
    for(let j=-1;j<=1;j++){
     const edge=t=>pol(add(p,r*j*.22,0,0),r*(2*t-1),spin+(id===1?.78*t:.06*t))
     stroke(edge,id===1?0x9229ff:0xff8124,w*2.7)
     stroke(edge,0xffffff,w*.76)
    }
    break
   case 2:case 19: // Arc reactor or three orbiting drone sights
    spokes(id===2?6:3,a=>{
     const b=a+tau/6
     line(point(a),point(b),w*1.4,light,alpha)
     if(id===2)line(point(a,.72),point(b,.72),w,c,alpha)
     else{
      blade(a+.52,1.13,.36,0x761326)
      glint(point(a+.52,.8),r*.34,0xff3416,alpha)
     }
    })
    break
   case 3:case 9: // Broken stone and steel piston teeth
    spokes(id===3?5:8,(a,j)=>{
     const d=id===3?.89+.3*Math.sin(j*7+spin):1
     const tip=point(a,d),edge=point(a+.39,d*.9)
     tri(point(a,.34),tip,edge,id===3?0x376818:0x778295,alpha)
     line(tip,edge,w*1.8,light,alpha)
     line(point(a,.34),tip,w,c,alpha)
    })
    break
   case 4:
    spokes(4,a=>{
     const elbow=point(a+.34,.62)
     line(p,elbow,w*1.45,0xffb300,alpha)
     line(elbow,point(a,1.25),w,light,alpha)
     line(elbow,point(a+.62,.92),w*.6,light,alpha)
    })
    break
   case 5:case 10:{
    const arcane=id===5
    const sides=arcane?8:6
    spokes(sides,(a,j)=>{
     const b=a+tau/sides
     line(point(a),point(b),w,light,alpha)
     line(point(a,.72),point(a+tau*(arcane?3:2)/sides,.72),w*.74,c,alpha)
     const rune=point(a,.88)
     line(rune,point(a+.13,.78),w,light,alpha)
     if(j%2===0)blade(a,1.24,.09,c)
    })
    break
   }
   case 16:
    spokes(3,a=>{
     stroke(t=>point(a+t*1.89,.92+.055*Math.sin(25*t+spin)),light,w*1.25)
     const tip=point(a+.85,1.12)
     tri(tip,point(a+.61,.73),point(a+.97,.83),0x34124b,alpha)
     line(tip,point(a+.61,.73),w,0xeeadff,alpha)
    })
    break
   case 20:
    spokes(8,(a,j)=>{
     blade(a,j%2?1.26:.86,.19,c)
     if(j%2===0)stroke(t=>point(a+1.5*t,.69+.17*Math.sin(t*Math.PI)),light,w*1.5)
    })
    break
   case 6:
    spokes(6,(a,j)=>{
     const gem=[0xff3153,0xf19513,0xffea26,0x2cff6b,0x328aff,0xb441ff][j]
     blade(a,1,.25,gem)
     glint(point(a,.8),r*.27,gem,alpha)
    })
    break
   case 7:spokes(10,(a,j)=>blade(a,j%2?.81:1.24,.14,0xff8b18));break
   case 8:
    spokes(5,a=>{
     line(point(a),point(a+tau*.4),w*.8,light,alpha)
     glint(point(a),.33*r,light,alpha,a)
    })
    break
   case 11:
    spokes(8,a=>{
     stroke(t=>point(a+.46*Math.cos(t*tau),.82+.16*Math.sin(t*tau)),0xff9225,w*1.35)
     if(!low)blade(a,1.27,.1,0xff4312)
    })
    break
   case 12:
    spokes(2,a=>stroke(t=>point(a+2.8*t,1-.46*Math.sin(t*Math.PI)),light,w*3.5))
    break
   case 13:case 14:
    spokes(id===13?7:10,a=>{
     if(id===13)stroke(t=>point(a+.62*Math.sin(4*t+spin),.2+t),0xf01b44,w*2.25)
     else tri(point(a),point(a+.35),point(a+.26,.45),0xe0ecff,alpha)
    })
    break
   case 15:
    spokes(6,a=>{
     line(p,point(a),w*.74,light,alpha)
     for(const d of [.58,1])stroke(t=>point(a+t*tau/6,d*(1-.23*Math.sin(Math.PI*t))),light,w*.86)
    })
    break
   case 18:spokes(3,a=>{blade(a,1.27,.18,0x1afa93);line(point(a,.68),point(a+tau/3,.68),w,0xffd554,alpha)});break
  }
 }
 return function release(s,phase,hand,foot,low,studio,custom){
  const profile=castProfile(s.id,s.dark,s.abyss)
  const [color]=profile
  const motif=profile[s.i+1]
  const wind=phase<.32
  const u=wind?phase/.32:(phase-.32)/.43
  if(u<=0||u>=1)return
  const flare=Math.sin(Math.PI*u)
  const size=[.51,.49,.57,.74][s.i]*(s.charged?1.24:1)*(studio?1:1.14)
  const radius=size*(wind?1-.83*u:.2+1.15*u)
  const count=low?3:s.i===3?7:5
  const width=(low?.034:.029)*flare
  const lead=[4,11,13,16].includes(s.id)?0:1
  // Show every affected lane, even when the middle lane has no target.
  if(s.lanes&&!studio&&!wind){
   const front=-1-15*(1-(1-u)**2)
   for(const lane of s.lanes){
    const anchor=[lane*2,.16,front]
    for(const sign of [-1,1]){
     const rail=t=>add(anchor,sign*(.63-.54*t*t),.08+.38*t*t,Math.min(6,-front)*(1-t))
     path(8,rail,.088,s.c,flare*.68,1)
     path(8,rail,.023,color,flare,1)
    }
    if(s.finisher){
     const summit=add(anchor,0,1.7+.8*flare,0)
     line(anchor,summit,.125,s.c,flare*.74)
     line(anchor,summit,.036,0xfff8bf,flare)
     glint(summit,.7,0xffdb65,flare,phase*5)
    }
    if(!low)emblem(s.id,add(anchor,0,.53,0),.65,phase*4,s.c,color,flare*.85,true)
   }
  }
  if(custom)return
  const paired=s.i===1||s.i===3||s.i===2
  for(let j=0;j<(paired?2:1);j++){
   const side=paired?j:lead,sign=side?1:-1
   const origin=s.i===2&&['jet','wave','fracture'].includes(motif)?foot(sign):hand(side)
   const rotation=sign*(phase*3.6+s.i*.47)
   {
    const forward=studio?1:-1
    const drive=wind?1-u:1-(1-u)**3
    const reach=size*drive
    const center=s.i===0?add(origin,0,.07,forward*reach*1.85)
     :s.i===1?add(origin,sign*reach*.42,.13,forward*.15)
     :s.i===2?add(origin,sign*reach*.31,-reach*.34,-forward*reach*1.58)
     :add(origin,sign*reach*.86,reach*.46,forward*reach*.48)
    const radiusScale=[.87,.98,.61,1.08][s.i]*(s.finisher?1.26:1)
    const scale=size*radiusScale*(wind?.86-.59*u:.32+.79*drive)
    if(!wind&&s.i!==1){
     // Split trails flow back to the live joint as the silhouette opens.
     for(const side of [-1,1]){
      path(9,t=>{
       const bend=side*scale*Math.sin(t*Math.PI)
       return add(origin,(center[0]-origin[0])*t+bend*.44,
        (center[1]-origin[1])*t+bend*.33,(center[2]-origin[2])*t)
      },width*1.55,s.c,flare*.76,1)
     }
    }
    emblem(s.id,center,scale,rotation+s.i*.65,s.c,color,flare,low)
    glint(center,scale*.52,color,flare,rotation)
    if((s.shred||s.finisher)&&!wind){
     for(const direction of [-1,1]){
      const split=add(center,direction*scale*.8,0,0)
      path(6,t=>pol(split,scale*(t-.5)*2.2,1.21+.12*Math.sin(t*14)),width,0xffdf72,flare,1)
     }
    }
   }
   if(wind){
    if(!low){
     const spiral=t=>pol(origin,radius*(.45+.61*t),rotation+sign*t*3.9,.81,.36)
     path(10,spiral,width*1.2,color,flare*.84,1)
     glint(spiral(0),size*.35*flare,color,flare,rotation)
    }
    for(let n=0;n<count;n++){
     const a=rotation+n*Math.PI*2/count
     line(pol(origin,radius,a),pol(origin,radius+size*.21*flare,a-sign*.18),width,color,flare*.74)
    }
    continue
   }
   if(!low&&u<.38){
    const impact=1-u/.38
    glint(origin,size*.68,color,impact,rotation)
    for(let n=0;n<3;n++){
     const angle=rotation+n*2.4
     const tip=pol(origin,radius+size*.43,angle,.84,.43)
     line(pol(origin,radius*.67,angle+.22,.84,.43),tip,width*.74,s.c,impact)
    }
   }
   if(motif==='claw'){
    for(let n=-1;n<=1;n++){
     const base=add(origin,n*.082,0,0)
     path(6,t=>add(base,sign*radius*(t-.42),radius*(.84-1.72*t),.12*Math.sin(t*Math.PI)),width*1.6,color,flare,1)
    }
    continue
   }
   if(motif==='disc'||motif==='spiral'||motif==='wave'){
    const span=motif==='disc'?2.8:motif==='wave'?2.15:4.9
    for(const offset of [0,Math.PI]){
     path(low?8:15,t=>pol(origin,radius*(motif==='spiral'?.28+.82*t:1),
      offset+rotation+sign*span*t,motif==='wave'?.38:.84,.43),width*1.48,color,flare,1)
    }
    continue
   }
   for(let n=0;n<count;n++){
    const angle=rotation+n*2*Math.PI/count
    const tip=pol(origin,radius,angle)
    const base=pol(origin,radius*.43,angle)
    switch(motif){
     case 'jet':
      line(base,add(tip,0,-radius*.84,(studio?-1:1)*radius*1.6),width*1.4,color,flare)
      break
     case 'bolt':case 'fracture':{
      const bend=pol(origin,radius*.71,angle+sign*.32)
      line(base,bend,width,color,flare)
      line(bend,tip,width,color,flare)
      if(motif==='fracture')line(bend,pol(origin,radius*.85,angle+.58),width*.72,color,flare)
      break
     }
     case 'tendril':case 'knot':
      path(7,t=>pol(origin,radius*(.24+t),angle+.47*Math.sin(6*t+u*5),
       1,motif==='knot'?.65:0),width*(motif==='knot'?1:2),color,flare,1)
      break
     case 'web':
      line(origin,tip,width*.62,color,flare)
      line(tip,pol(origin,radius,angle+2*Math.PI/count),width*.68,color,flare)
      break
     case 'star':case 'facet':{
      const half=motif==='star'?.13:.35
      const left=pol(origin,radius*.66,angle-half)
      const right=pol(origin,radius*.66,angle+half)
      tri(left,right,tip,color,flare*.84)
      tri(left,right,base,s.c,flare*.61)
      break
     }
    }
   }
  }
 }
}
