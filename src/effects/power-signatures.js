import {stormPulse} from '../beats.js'
// Authored cast silhouettes. All geometry uses the existing world-space batch.
// Contact is normalized to .36 by beats.js in both combat and the model viewer.
const {sin,cos,PI,min,max}=Math,tau=PI*2
const clamp=x=>max(0,min(1,x)),pulse=x=>sin(PI*clamp(x))
const ease=x=>1-(1-clamp(x))**3,sides=[-1,1]
export const hasPowerSignature=id=>[2,3,4,13,20].includes(id)

export function powerSignatures(draw){
 const {add,mid,pol,path,line,loop,arc,glint,tri,shard,bolt,mist}=draw
 const gold=0xffba32,ivory=0xffe5a0,blue=0x209bff,ice=0xb5ecff
 const green=0x69cb4b,stone=0x665c4d,ink=0x080711,red=0xcc1232

 function pressure(p,r,u,color,ground=false){
  if(u<=0||u>=1)return
  for(let j=0;j<3;j++){
   const v=clamp(u-j*.09)
   if(v<=0)continue
   const radius=r*(.13+.87*ease(v)),width=.09*(1-v)
   arc(p,radius,.12+j*.17,tau*.89,width,color,pulse(v),ground?.065:.67,ground?1:.17,0)
  }
 }
 function faults(p,u,r,color,low){
  if(u<=0||u>=1)return
  for(let j=0;j<(low?5:9);j++){
   const a=j*2.4
   const curve=v=>pol(p,r*v*ease(u),a+.09*sin(v*21+j),.012,1)
   path(12,curve,.055*(1-u),0x1b261c,.93,2)
   path(12,v=>add(curve(v),0,.013),.017*(1-u),color,.79,2)
  }
 }
 function rubble(p,u,r,low){
  if(u<=0||u>=1)return
  for(let j=0;j<(low?5:11);j++){
   const a=j*2.4,v=.35+.65*((j*7%11)/11)
   const q=pol(p,r*ease(u)*v,a,.04,1)
   q[1]+=sin(PI*u)*(.21+.58*v)
   // Rock uses opaque facets, not the emissive ribbon shader used by sparks.
   const radius=(.07+.07*v)*(1-u),angle=a+u*3
   const top=pol(q,radius,angle),bottom=pol(q,-radius*.7,angle)
   tri(top,bottom,pol(q,radius*.61,angle+PI/2),0x3c4633,1-u)
   tri(bottom,top,pol(q,-radius*.61,angle+PI/2),0x252f22,1-u)
  }
 }
 function lance(from,to,u,color,core,width,low){
  if(u<=0||u>=1)return
  const front=mid(from,to,ease(u*4)),weight=pulse(u)**.55
  path(low?10:22,v=>mid(from,front,v),width*weight,color,.86,1,8)
  path(16,v=>mid(from,front,v),width*.24*weight,core,.93,1)
  glint(from,width*2.8*weight,core,.85)
  for(let j=0;j<(low?2:4);j++){
   const q=mid(from,front,(j+.3)/4)
   arc(q,width*(1.3+j*.12),u*8+j,4.7,.024*weight,color,.83,.8,.19,1)
  }
 }
 function tendril(from,to,index,u,width,low,color=red){
  const curve=v=>add(mid(from,to,v),sin(PI*v)*.29*sin(index+v*7-u*5),sin(PI*v)*.41*cos(index+v*5),.19*sin(PI*v))
  path(low?12:26,curve,width,ink,.99,2)
  path(low?12:26,v=>add(curve(v),.023,.025,.037),width*.2,color,.82,2)
  if(!low)for(let j=1;j<4;j++){
   const q=curve(j/4),tip=add(q,.13*sin(index+j),.15,.018)
   tri(q,tip,add(q,.065,-.1),0x271221,.9)
  }
 }

 // Transverse coils follow the beam axis even when the target changes lanes.
 function reactorBeam(origin,target,u,width,low,studio){
  if(u<=0||u>=1)return
  const front=mid(origin,target,ease(u*8)),heat=clamp(u*10)**.42*clamp((1-u)*3.4)**.7
  const dx=target[0]-origin[0],dz=target[2]-origin[2]
  const length=Math.hypot(dx,dz)||1
  const rim=(depth,r,a)=>add(mid(origin,front,depth),-dz*r*cos(a)/length,r*sin(a),dx*r*cos(a)/length)
  const core=v=>mid(origin,front,v)
  const strength=width*heat*(.85+.24*pulse(u*3)+.14*sin(31*u))
  path(22,core,strength*1.37,0x008dff,1,1,12)
  for(let j=0;j<(low?3:5);j++){
   const t=(u*2.2+j/(low?3:5))%1
   const radius=strength*(1.03+.52*t)
   const phase=u*13+j*2.4
   path(low?12:22,v=>rim(t,radius,phase+v*4.3),.025,ice,pulse(t)*.71,1)
   if(!low)path(9,v=>rim(t*(.68+.32*v),radius,phase+v*.6),.024,0x56faff,pulse(t),1)
  }
  if(width>.36){
   for(const side of sides){
    const spiral=t=>rim(t,.66*strength*sin(PI*t),side*PI/2+t*7-u*17)
    path(low?13:28,spiral,.056*heat,0x71ffff,.82,1,8)
   }
   for(let j=0;j<3;j++){
    const age=clamp((u-j*.27)*3.1)
    if(age<=0||age>=1)continue
    const size=(.21+ease(age)*.83)*heat
    const arc=v=>rim(.96,size,u*9+v*5.41)
    path(low?16:32,arc,.078*(1-age),ice,pulse(age),1,8)
   }
  }
  const radius=strength*(studio?1.32:2.1)
  for(let j=0;j<(low?8:15);j++){
   const v=(j*.618+u*2.1)%1,a=j*2.4+u
   const point=t=>add(front,radius*t*cos(a),radius*(t*sin(a)-v*v*.51),radius*.42*t*sin(j))
   line(point(v*.74),point(v*1.29),.028*heat,j%3?ice:gold,pulse(v))
  }
  mist(front,radius*.86,blue,heat*.85,radius*.95,3)
  glint(front,radius*1.22,ice,heat,.18)
 }

 return function render({s,f,p,ground,aim,hand,foot,chest,hammer,blade,studio,low,zoom,road}){
  const {id,i}=s
  if(!hasPowerSignature(id))return false
  const load=pulse(f/.36),u=clamp((f-.32)/.68),hit=pulse((f-.3)/.25)
  const tail=clamp((1-f)*3),size=studio?1:min(1.65,zoom)
  const target=!studio?aim:id===2?add(p,i===3?1.57:1.68,i===3?-.31:.18,.85):
   add(p,i===3?0:id===4||id===13?-1.12:1.15,i===3?.5:-.08,.69)
  const right=hand(0),left=hand(1),floor=add(ground,0,.045)
  const count=low?4:8

  if(id===2){
   const forward=studio?1:-1
   const reactor=add(chest,0,0,forward*.083)
   if(i===0||i===3){
    const src=i===0?left:reactor
    // Mechanical iris closes into a hot aperture before the sustained discharge.
    for(let j=0;j<6;j++){
     const a=j*tau/6+f*.7,r=.16+.1*load
     const q=pol(src,r,a,.9,.12)
     if(i===3){
      const angle=a+.48*load
      const base=pol(src,.135,angle)
      const joint=pol(src,r+.093,angle+.19)
      const tip=add(pol(src,r+.109,angle+.68),0,0,forward*.083)
      const lip=add(pol(src,.162,angle+.67),0,0,forward*.084)
      tri(base,joint,tip,0x821e28,.97*tail)
      tri(base,tip,lip,0x311320,tail)
      line(joint,tip,.022,0xffb143,tail)
      line(lip,base,.032,ice,tail)
      line(tip,lip,.014,0xb4d1fa,tail)
     }else line(q,pol(src,r+.09,a+.23,.9,.12),.038,0xa28b66,tail)
    }
    loop(src,.12+.08*load,.035,ice,load)
    if(i===3){
     for(const palm of [right,left]){
      const curve=v=>add(mid(palm,reactor,v),.13*sin(PI*v),.26*sin(PI*v))
      path(18,curve,.037,blue,load,1)
     }
     const flash=max(load,hit,.51*pulse(u))
     path(10,v=>add(reactor,(v-.5)*1.72*flash,0,.037*forward),.053,ice,flash,1,8)
     mist(reactor,.31,blue,flash,.32,3)
    }
    if(load>.01){
     for(let j=0;j<(low?6:12);j++){
      const v=(f*4+j*.618)%1,b=j*2.4+v
      const point=t=>pol(src,(1-t*.95)*(i===3?1.18:.62),b+t*.84,.82,.35)
      path(7,t=>point(v*(.59+.41*t)),.046,j%3?ice:gold,load*pulse(v),1,8)
     }
     mist(src,.62*load,blue,load,.62*load,3)
     glint(src,.7*load,ice,load,.05)
    }
    reactorBeam(src,target,u,(i===3?.48:.246)*(s.charged?1.22:1),low,studio)
    pressure(target,(i===3?.76:.57)*size,u,blue)
    if(hit>.01){glint(target,(i===3?.73:.34)*size*hit,ivory,hit);glint(src,.42*hit,ice,hit)}
    if(!low&&u>0)for(let j=0;j<8;j++){
     const q=pol(target,(.15+1.03*ease(u))*size,j*2.4,.65,.25)
     line(q,add(q,.13*cos(j),-.17,.13),.025,ivory,tail*pulse(u))
    }
   }else if(i===1){
    // Armor plates arrive in staggered rows, rather than an opaque bubble.
    for(let j=0;j<(low?12:24);j++){
     const v=clamp((f-j*.007)*2),a=j*2.4
     const dest=pol(chest,.46+(j%3)*.13,a,1.5,.3)
     const q=add(dest,(1-ease(v))*.74*cos(a),(1-ease(v))*.9*sin(a),.12)
     shard(q,.075+.04*pulse(v),a+v, j%3?0x9c2632:0xc5a16e,tail,.67,0x282437,ice)
     if(j%3===0)line(q,add(q,.08*cos(a),.08*sin(a)),.023,blue,pulse(v))
    }
    for(const side of sides)arc(chest,.78,side*(.3+f*2),1.8,.038,blue,tail,1.26,.32)
   }else{
    for(const side of sides){
     const sole=foot(side),end=add(sole,side*.14,-min(1.25,max(.12,sole[1]-floor[1])),studio?-.18:.43)
     lance(sole,end,clamp(f*.92+.04),blue,ice,.18,low)
     for(let j=0;j<4;j++){
      const v=(f*2+j/4)%1,q=mid(sole,end,v)
      loop(q,.13+.17*v,.026,blue,pulse(v)*tail,.27,.8)
     }
    }
    pressure(floor,1.55,u,0x7897b0,true)
   }
  }else if(id===3){
   // Dust lifts from the planted feet as the shoulders load, before impact.
   if(load>.01)for(const side of sides){
    const q=add(floor,side*.56,.07)
    arc(q,.25+.19*load,.1,2.8,.027,stone,load,.14,.6)
    if(i===0)arc(side<0?right:left,.31,side*.7,1.7,.024,0x819484,load,.6,.17)
   }
   if(i===0){
    const focus=mid(right,left,.5)
    // The air front begins only as the hands close; the face stays readable.
    if(u>0){
     const front=studio?add(focus,0,-.32,.36*ease(u)):mid(focus,target,ease(u*3))
     pressure(front,1.9*size,u,0xb5d1ac)
     for(const side of sides){
      const edge=t=>pol(front,(.25+1.54*ease(u))*size,side*PI/2-.96+1.92*t,.61,.18)
      path(20,edge,.134*size*(1-u),0x70e421,tail,1,10)
     }
     for(const side of sides)arc(front,(.3+1.7*ease(u))*size,side*PI/2-.8,1.6,.11*(1-u),0x344438,tail,.72,.12)
     rubble(floor,u,2.05,low)
    }
   }else if(i===1){
    for(const side of sides){
     const palm=side<0?right:left
     for(let j=0;j<count;j++){
      const v=(f*1.1+j/count)%1,q=pol(chest,.62*(1-v)+.2,j*2.4+side*f,1.25,.38)
      path(10,t=>add(mid(q,palm,t),side*.14*sin(PI*t),.12*sin(PI*t)),.027,green,pulse(v)*tail,1)
     }
    }
    pressure(floor,1.28,u,green,true)
    for(const side of sides)arc(chest,.75+load*.12,side*.35+f,1.75,.032,green,tail,1.22,-.22)
   }else if(i===2){
    faults(floor,u,1.9,0x536d42,low)
    rubble(floor,u,2.4,low)
    for(const side of sides)for(let j=0;j<3;j++){
     const base=add(floor,side*(.4+j*.29),.08,-.15)
     path(12,v=>add(base,side*v*.31,v*.97,studio?-v*.3:v*1.1),.045,0xa8b19b,pulse(u),2)
    }
   }else{
    const impact=studio?add(floor,0,0,.22):[target[0],floor[1],target[2]]
    // Black fault interiors keep gamma edges legible against a bright stage.
    if(u>0){
     pressure(impact,3.02*size,u,0xbac5a8,true)
     rubble(impact,u,2.8*size,low)
     const front=ease(u*1.72)*size
     for(const side of sides){
      const shock=t=>pol(impact,1.84*front,(side>0?0:PI)+(t-.5)*2.43,.055,.86)
      path(19,shock,.15*(1-u),0x8fee36,tail,1,8)
      for(let j=0;j<(low?3:6);j++){
       const v=clamp((u-.024*j)*1.6),lift=pulse(v)
       if(lift<.005)continue
       const base=add(impact,side*(.51+ease(v)*(.7+j*.14))*size,0,(j-2)*.23)
       const tip=add(base,side*.37*lift,size*lift*(.58+.26*(j%3)),0)
       path(8,t=>add(mid(base,tip,t),-side*.09*sin(PI*t),0),.14*lift,0x88f32f,lift,2,8)
       mist(add(base,0,.22*lift,0),.41,0x71664a,.73*lift,.56*lift,3)
       shard(tip,.14*lift,j+v*6,stone,lift,.75,ink,0xc3fe75)
      }
     }
     for(let j=0;j<count;j++){
      const a=j*tau/count+.2
      const fault=v=>pol(impact,v*2.5*ease(u)*size,a+.1*sin(v*23+j),.018,1)
      path(18,fault,.065*tail,0x18231a,.96,2)
      path(18,v=>add(fault(v),0,.018),.018*tail,green,.84,2)
     }
    }
   }
  }else if(id===4){
   const thunder=(from,to,spread,tint,opacity,seed,count,scale)=>bolt(from,to,spread,tint,opacity,seed,count,0x8f4104,scale)
   const source=hammer||right,thU=clamp(f*1.12)
   if(i===0){
    for(let j=0;j<3;j++)arc(source,.26+j*.11,-f*9+j,4.9,.026,0xffe878,tail,.6,.31)
    if(load>.01)thunder(add(source,0,1.65,-.35),source,.36,0xff9e1a,load,4,low?14:24)
    if(thU>0){
     const midBeam=add(mid(source,target,.42),0,.45,0)
     thunder(source,target,.46,0xff9414,pulse(thU),0,low?16:28)
     for(const side of sides)thunder(source,add(target,side*.95,.32),.56,0xffb12f,pulse(thU),side*3,low?14:24)
     thunder(add(target,.35,3.2,-.4),target,.5,0xffaa1d,pulse(thU),9,low?14:26)
     thunder(add(midBeam,-.9,1.8,0),midBeam,.36,0xffc23a,pulse(thU)*.9,12,low?12:20)
     for(let j=0;j<(low?5:9);j++){
      const ang=j*tau/(low?5:9)+f*2,len=(.65+.58*((j*5%7)/7))*size*pulse(thU)
      line(target,pol(target,len,ang,.85,.35),.04,j%2?0xff9414:0xffe878,pulse(thU))
     }
     pressure(target,1.08*size,thU,0xff9e1a)
    }
   }else if(i===1){
    // A broken storm wall with a clear opening around the head.
    for(const side of sides){
     const anchor=add(p,side*.94,-.61,.15),top=add(p,side*.96,.83,-.13)
     thunder(source,anchor,.28,0xff9e1a,tail,side,low?12:22)
     thunder(anchor,top,.3,0xffb12f,tail,side+4,low?12:22)
     arc(p,1.12,side>0?-.7:PI-.7,1.37,.044,0xffe878,tail,1.1,.3)
    }
    pressure(floor,1.42,thU,0xffb12f,true)
   }else if(i===2){
    for(const side of sides){
     const root=add(p,side*.4,-.71,-.23),end=add(root,side*.26,-.38,studio?-1.5:2.4)
     thunder(root,end,.26,0xff9e1a,tail,side,low?12:22)
     path(15,v=>add(mid(root,end,v),side*.16*sin(v*9-f*8),.14*sin(v*7)),.042,0xffe878,pulse(f),2)
    }
    if(load>.01)thunder(source,add(source,-.17,1.3,-.5),.3,0xffb12f,load,8,low?12:20)
    pressure(floor,1.83,thU,0xffe878,true)
   }else{
    const top=add(source,.24,2.8,-.6)
    thunder(top,source,.34,0xff9e1a,load,3,low?14:24)
    if(thU>0){
     const strike=studio?add(floor,-1.05,.12,.18):target
     const sky=add(strike,studio?-.69:-.28,studio?4.2:7,studio?-1.65:-.4)
     const peak=stormPulse(f)
     const strength=.11*pulse(thU)+1.13*peak
     const cloud=add(strike,0,studio?3.01:5.5,0)
     const rise=ease(f/.32)
     for(let j=0;j<(low?4:7);j++){
      const angle=j*2.4-f*6
      const vortex=t=>pol(cloud,(1.63-1.52*t)*rise,angle+t*2.56,.22,.78)
      path(low?10:18,vortex,.151,0x452207,.95*tail,1)
      path(low?10:18,vortex,.043,j%2?0xffdf4b:gold,(load+.55*peak)*tail,1,8)
      mist(vortex(.19),.52,0x442109,.87*tail,.31,3)
     }
     glint(cloud,.83*(load+peak),0xffdf4b,max(load,peak),.17)
     for(let j=0;j<(low?5:11);j++){
      const a=j*2.4+f,d=(.63+.64*((j*3)%7)/7)*peak
      const root=pol(strike,.71*d,a,.11,.74)
      const tip=add(root,.24*d*cos(a),d*(.45+.56*sin(j)**2),.23*d*sin(a))
      path(6,v=>mid(root,tip,v),.067,0xffdf4b,peak,2,8)
     }
     if(peak>.01){
      const spin=tau*3*f
      for(const side of sides){
       const filament=t=>add(mid(strike,sky,t),side*(.17+.22*t)*cos(11*t-spin)*sin(PI*t),0,side*.28*sin(11*t-spin))
       path(low?16:32,filament,.127*peak,0xffb807,peak,1,14)
      }
      mist(strike,1.22*peak,0xffb006,peak,.78*peak,21)
     }
     thunder(sky,strike,.56,0xffce17,strength,1,18,1.37+2.08*peak)
     thunder(source,strike,.31,0xffb824,strength,7,14,.95+.38*peak)
     glint(strike,1.34*peak,ivory,peak,.11)
     mist(strike,.87*peak,gold,peak,1.28*peak,3)
     if(!low)for(let j=0;j<5;j++){
      const root=mid(strike,sky,.15+j*.14)
      const side=j%2?1:-1
      thunder(root,add(root,side*(.48+.13*j),-.84,.23),.29,0xffdf4b,peak*.86,11+j,12,.56)
     }
     if(!studio)thunder(add(p,0,3.1,-4),add(p,0,.5,-14),.52,0xffa21a,pulse(thU),19,low?14:24)
     pressure(studio?floor:strike,2.2*size,thU,0xffb12f,true)
     for(const side of sides){
      const q=add(strike,side*(1.25+.6*ease(thU)),.15,.35)
      thunder(strike,q,.42,0xff9e1a,strength,side+10,low?12:22)
      const echo=pulse((f-(side<0?.45:.58))/.22)
      if(echo>.01)thunder(add(strike,side*1.85,3.1,-.4),q,.48,0xffcf48,echo,side+15,low?12:22)
      if(!studio)thunder(source,add(p,side*1.9,.4,-11),.44,0xffa629,pulse(thU)*.9,side+21,low?12:20)
     }
     for(let j=0;j<(low?6:10);j++){
      const ang=j*tau/(low?6:10)+thU,len=(.75+.62*((j*3%7)/7))*size*pulse(thU)
      line(strike,pol(strike,len,ang,.9,.35),.042,j%2?0xff9414:0xffe878,pulse(thU))
     }
     rubble(studio?floor:strike,thU,1.62*size,low)
    }
   }
  }else if(id===13){
   const weapon=blade||right
   if(i===0){
    const cut=pulse((f-.21)/.49)
    line(weapon,add(weapon,.04,.32),.039,red,load)
    // Sweep from the sword tip and let the trailing arc peel away in recovery.
    const angle=-2.65+ease((f-.16)/.43)*3.94
    const sweep=(t,edge=0)=>{
     const b=angle-2.96*t,r=(1.36+.19*t)*cut
     return add(weapon,r*(cos(b)-cos(angle)),.74*r*(sin(b)-sin(angle))+edge*sin(PI*t),.32*sin(PI*t))
    }
    path(low?16:32,sweep,.29*cut,ink,tail,1)
    path(low?16:32,t=>sweep(t,.046),.175*cut,0xe00937,tail,1,10)
    path(16,t=>sweep(t,-.16),.042*cut,red,tail,1,14)
    glint(weapon,.44*cut,red,cut,-angle)
    if(u>0)for(let j=0;j<(low?4:9);j++){
     const q=pol(target,.18+ease(u)*size,j*2.4,.7,.17)
     shard(q,.14*tail,j+u*4,ink,tail,.21,0x29111f,red)
    }
   }else if(i===1){
    for(const side of sides)for(let j=0;j<(low?3:5);j++){
     const from=add(p,side*.38,-.83,-.34)
     const tip=add(p,side*(.68+.14*sin(j)),.68-j*.3,.13+.12*cos(j))
     tendril(from,tip,j+side,f,.16*tail,low)
     const root=add(floor,side*(.85+.17*j),0,-.25*j)
     const rise=ease((f-.11-.042*j)/.3)*tail
     const hook=t=>add(root,side*(.39*sin(t*PI)-.36*t*t),rise*t*(2.33-.18*j),.27*t)
     path(14,hook,.185,ink,rise,2)
     path(14,t=>add(hook(t),side*.081*(1-t),0,.03),.043,red,rise,2,8)
    }
   }else if(i===2){
    for(const side of sides)for(let j=0;j<(low?3:6);j++){
     const from=add(chest,side*.35,.17,-.27)
     const tip=add(from,side*(.65+j*.2),.6-j*.26,-.34)
     tendril(from,tip,j+side,f,.2*tail,low)
     tri(from,tip,add(tip,-side*.17,-.36,-.09),0x160b18,.87*tail)
    }
   }else{
    // The dragon crown rises behind the body; teeth and eyes carry its silhouette.
    const center=add(p,0,.53,-.61),spread=(.8+.25*load)*tail
    for(const side of sides){
     const jaw=add(center,side*.75*spread,.14),horn=add(center,side*1.39*spread,1.01)
     tri(center,jaw,horn,ink,.98)
     line(jaw,horn,.052,red,tail)
     const eye=add(center,side*.49*spread,.31,.05)
     line(eye,add(eye,side*.24,.065),.057,red,tail)
     for(let j=0;j<4;j++){
      const tooth=add(center,side*(.15+j*.14)*spread,-.1,.08)
      tri(tooth,add(tooth,side*.095,.05),add(tooth,side*.04,-.21),0xa2a4a1,tail)
     }
     for(let j=0;j<(low?3:6);j++){
      const from=add(floor,side*(.3+.14*j),.04,-.3)
      const tip=add(p,side*(1.04+.14*j),.9-j*.36,-.45)
      tendril(from,tip,j,f,.22*tail,low)
     }
    }
    pressure(floor,2.15,u,red,true)
   }
  }else{
   const dark=s.abyss,shift=s.key==='voidShift'
   if(dark&&i===0){
    // A splayed hand closes on the target, then retracts along the casting arm.
    const reach=ease((f-.11)/.26)*(1-ease((f-.71)/.27))
    const grip=ease((f-.32)/.24)
    const palm=mid(right,target,reach)
    const knuckle=add(palm,-.16*size,.05,.08)
    tendril(right,knuckle,1,f,.38*tail,low,0x723b9c)
    mist(palm,.51*size,0x12041e,tail,.64*size,18)
    for(let j=-2;j<=2;j++){
     const angle=j*.68+.29
     const finger=t=>{
      const curl=angle+grip*t*1.19
      const r=(.19+t*(j===-2?.54:.86)-.47*grip*t*t)*size*reach
      return add(palm,r*cos(curl),r*sin(curl),t*.23+.1*j)
     }
     path(16,finger,.143*size,0x080311,tail,2)
     path(16,t=>add(finger(t),0,.072*(1-t),.04),.047*size,0xb732ff,tail,2,14)
     shard(finger(.94),.105*size,angle+grip*2.21,0x9154cc,tail,.24,ink,0xe1aeff)
    }
    pressure(target,1.18*size,u,0xab38ff)
   }else if(dark){
    const focus=add(p,0,.07,-.48)
    for(let j=0;j<(low?5:10);j++){
     const side=j%2?1:-1
     const from=add(floor,side*(.24+j*.07),.09,-.21)
     const tip=add(focus,side*(.72+.23*sin(j)),.95-j*.19,-.17)
     tendril(from,tip,j,f,.22*tail,low,0x44404a)
    }
    if(i===1)for(const side of sides)for(let j=0;j<(low?2:4);j++){
     const root=side<0?right:left
     const extension=ease((f-.07-j*.047)/.27)
     const hook=t=>{
      const v=t*extension
      return add(root,side*(.95*sin(PI*v)+v*.27),v*(1.37-.8*j)+.25*sin(v*8-f*12)*v,-.31*sin(PI*v))
     }
     path(19,hook,.203,0x080311,tail,2)
     path(19,t=>add(hook(t),side*.09*(1-t),.015,.04),.06,j%2?0xaf4bff:0x7735bb,tail,2,14)
    }
    if(i===2)for(const side of sides){
     const tear=t=>add(p,side*((.51+.72*hit)*sin(t*PI)+.095*sin(t*23)),3.53*t-1.75,-.58)
     path(28,tear,.39*tail,0x060210,.98,1)
     path(28,t=>add(tear(t),side*.11,0,.06),.102*tail,0x9f3aff,.98,1,14)
     for(let j=0;j<5;j++){
      const v=(f*1.37+j*.2)%1
      shard(add(tear(v),side*.32,0,.08),.165,v*7,0x754398,pulse(v),.53,ink,0xddaaff)
     }
    }
   }else if(i===0){
    loop(right,.17+.16*load,.035,gold,tail)
    for(let j=0;j<count;j++){
     const q=pol(right,.25+.2*load,j*tau/count+f*3,.7,.18)
     line(q,mid(q,right,.37),.022,gold,load)
    }
    const release=ease((f-.22)/.14)
    const end=mid(right,target,release)
    const intensity=pulse((f-.2)/.68)
    lance(right,target,clamp((f-.22)/.68),0xffa52e,ivory,.32,low)
    for(const side of sides){
     const flare=t=>add(mid(right,end,t),.14*side*cos(t*11-f*19)*sin(PI*t),.18*side*sin(t*11-f*19)*sin(PI*t),.13)
     path(low?12:24,flare,.115,0xff8f06,intensity,1,14)
    }
    mist(right,.59,0xffae17,load+.6*hit,.52,21)
    mist(target,.91*size,0xffb224,hit,.75*size,21)
    pressure(target,1.22*size,u,gold)
    if(hit>.01)glint(target,.66*hit*size,ivory,hit)
   }else if(i===1){
    for(let j=0;j<(low?10:22);j++){
     const v=clamp((f-j*.008)*2),a=j*2.4
     const q=pol(chest,1.43-1.02*ease(v),a,1.14,.35)
     shard(q,.1*pulse(v)+.035,a+v*2,gold,tail,.53,0x77502d,ivory)
     if(j%2===0)line(q,add(q,.12*cos(a),.12*sin(a)),.018,ivory,pulse(v))
    }
    for(const side of sides){
     const orbit=t=>add(p,side*(1.16-.63*t)*cos(t*6.7-f*5),2.27*t-1.23,.72*side*sin(t*6.7-f*5))
     path(low?16:32,orbit,.106,gold,tail,1,14)
     for(let j=0;j<5;j++){
      const t=(f*1.2+j*.2)%1
      glint(orbit(t),.19,ivory,pulse(t),f*4)
     }
    }
    mist(chest,.58,0xffd05a,hit,.53,21)
   }else if(i===2){
    for(const side of sides)for(let j=0;j<3;j++){
     const start=add(chest,side*(.31+.09*j),.23,-.21)
     const wake=t=>add(start,side*(.83+.17*j)*t,-t*(1.5+.26*j)+.14*sin(PI*t),(studio?-1:1)*t*(1.68+.42*j))
     path(14,wake,.147-.031*j,j===1?ivory:gold,tail,2,14)
    }
    for(let j=0;j<4;j++){
     const v=clamp((f-.04*j)*1.4),q=add(p,0,-.09,studio?-.33-j*.27:.4+j*.6)
     pressure(q,.48+j*.18,v,gold)
     for(const side of sides)line(add(q,side*.35,.25),add(q,side*(.68+.12*j),-.6,-.49),.032,ivory,pulse(v))
    }
   }else{
    // Transformation: compressed corona tears into shadow, or returns as dawn.
    const center=add(p,0,.1,-.63),color=shift?0x594135:gold
    for(let j=0;j<count;j++){
     const a=j*tau/count+f*.29,tip=add(pol(center,.58+1.04*ease(u),a,1,.21),0,0,.61*cos(3*a+f*5))
     if(shift)tendril(center,tip,j,f,.19*tail,low,0x544d48)
     else{
      const q=pol(center,.55,a,1,.21)
      tri(q,tip,pol(center,.52,a+.16,1,.21),color,tail)
      line(q,tip,.036,ivory,tail)
     }
    }
    if(shift)mist(center,.43+.49*ease(u),0x02000c,.93,.72,18)
    else{loop(center,.57+.76*ease(u),.047,gold,tail);glint(center,.59*hit,ivory,hit)}
    pressure(floor,2.03,u,color,true)
   }
  }
  // Keep multi-row contact marks tied to the moving road, including distant hits.
  if(!studio)for(const contact of s.contacts||[]){
   const depth=contact.z+road-s.road
   const age=clamp((f-.301-min(5,contact.row)*.043)*2.67)
   if(depth>1.2||depth< -60||age<=0||age>=1)continue
   const q=[contact.x,.79,depth],r=min(2.3,.67-depth*.033)
   if(s.abyss){
    for(let j=0;j<(low?3:5);j++)tendril(pol(q,r*(1-age),j*2.4),q,j,age,.12*r*pulse(age),low,0x403947)
   }else if(id===3){
    rubble([q[0],.1,q[2]],age,r,low)
   }else if(id===4){
    bolt(add(q,-.18,r*1.3,-.09),q,.13,gold,pulse(age),contact.row,low?7:13,0x8f4104)
   }else if(id===13){
    path(7,v=>add(q,(v-.5)*r,(.5-v)*r*1.4,.01),.11*pulse(age),ink,.98,1)
    path(7,v=>add(q,(v-.5)*r,(.5-v)*r*1.4,.027),.027*pulse(age),red,.91,1)
   }else{
    pressure(q,r*.65,age,id===20?gold:blue)
   }
  }
  return true
 }
}
