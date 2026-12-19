import {contactDistance} from '../contact.js'
import {isHole,isLightning} from '../lanes.js'

const {sin,cos,PI,max,min}=Math,tau=PI*2
const clamp=x=>min(1,max(0,x))
const sides=[-1,1]
const white=0xfff9ea

// World-space cues share the existing dynamic buffer and simulation clock.
export function runnerSignals({add,mid,pol,path,line,arc,loop,glint,shard,joint,bolt}){
 function projectile(a,rig,now,low){
  const arm=a.key==='chain'||a.key==='scrap'?0:1
  const wrist=joint(rig.arms[arm].center)
  const d=contactDistance(a,now),s=(now-a.start)*tau
  if(now<a.release){
   // Follow the wrist up to release, then freeze the launch point.
   a.muzzle=[wrist[0],wrist[1],wrist[2]]
   glint(wrist,.11+.24*clamp((now-a.start)/(a.release-a.start)),a.color,.92,s)
   return
  }
  const from=a.muzzle||[a.origin,a.height,0],p=[2*a.axis,1.22,-d]
  const first=a.targets[0]
  if(first?.boss)p[1]=a.bossY
  const rise=clamp(d/5)
  p[0]=from[0]+(p[0]-from[0])*rise
  p[1]=from[1]+(p[1]-from[1])*rise
  const c=a.color,twist=s*2.7
  const tail=mid(from,p,clamp(1-3.5/max(.01,d)))
  switch(a.key){
   case 'laser':
    line(tail,p,.096,c,.87);line(tail,p,.032,white,.96)
    for(const side of sides)shard(add(p,side*.13,0,.21),.34,side*.48,0xffd373,.95)
    break
   case 'chain':{
    const count=min(low?14:27,Math.ceil(d*2)+2)
    for(let j=0;j<count;j++){
     const u=(j+1)/count,q=add(mid(wrist,p,u),.27*sin(9*u-twist)*sin(PI*u),-.39*sin(PI*u))
     loop(q,.128,.034,j%2?0xeb6431:0xffd37c,.97,j%2?.43:1,.68)
    }
    arc(p,.29,twist,4.9,.084,0xff9428,.96)
    break
   }
   case 'crescent':
    arc(p,.47,twist,4.58,.17,0xa9d2e9,.99)
    arc(p,.55,twist,4.58,.046,white,.98)
    glint(pol(p,.46,twist),.27,white,.94)
    break
   case 'lash':
    for(const side of sides){
     path(18,u=>add(mid(wrist,p,u),side*.26*sin(u*9+s)*sin(PI*u),.18*sin(13*u-twist)),.136,0x100e22,.97,2)
     arc(p,.31,side*1.57+twist,2.4,.062,0xd8ecfc,.86)
    }
    break
   case 'web':
    for(const side of sides)path(18,u=>add(mid(from,p,u),.13*side*sin(21*u+s),.13*side*cos(21*u+s)),.027,c,.93)
    for(let j=0;j<6;j++)line(p,pol(p,.4,j*tau/6),.024,white,.91)
    break
   case 'scrap':
    for(let j=0;j<3;j++)shard(pol(p,.27,twist+j*tau/3),.47,twist+j*tau/3,0xb1afc9,.93,.23,0x352849,0xe1d7ff)
    arc(p,.51,twist,3.26,.045,c,.9)
    break
   case 'knives':
    for(const side of sides){
     const blade=add(p,side*.31,.12*side*sin(twist))
     shard(blade,.47,side<0?.56:twist,0xffdb7e,.96,.23,0x065944,white)
     line(add(tail,side*.41),blade,.038,0x75ff93,.77)
    }
    for(const b of a.images)line([b*2,1.47,0],p,.024,0x47cf78,.75)
    break
   case 'twin':
    for(const side of sides){
     arc(p,.57,side*PI/2,2.79,.057,0xff3725,1)
     line(add(tail,.23*side),add(p,.23*side),.04,0xff8a58,.93)
    }
  }
  glint(p,.36,c,.88,twist)
 }
 function warning(row,b,z,time,intercept){
  const p=[2*b,.06,z]
  const color=intercept?0x00c33e:isLightning(row)?0xffce59:0xff4523
  const u=clamp(1+z/Math.max(.01,row.range||20))
  for(const side of sides){
   const foot=add(p,side*.78)
   line(add(foot,0,0,-1),add(foot,0,0,1),.069,color,.9)
   line(add(foot,0,0,1),add(foot,-side*.39,0,1),.065,color,.94)
   if(!intercept)line(add(p,side*.32,0,.41),add(p,-side*.32,0,-.41),.063,white,.94)
  }
  if(isHole(row)||isLightning(row))loop(p,.83-.28*u,.059,color,.98,.02,1)
  if(isLightning(row))line(p,add(p,0,.28+.28*sin(9*time)**2),.087,color,1)
 }
 function pathGuide(row,z,id){
  if(row.safe===undefined||row.bad.includes(row.safe))return
  const p=[row.safe*2,.083,z]
  const c=id===8?0x8bffdd:0xf1faff
  for(const side of sides){
   const a=add(p,.16*side,0,.39*side)
   if(id===8){
    loop(a,.105,.047,c,.93,.03,2)
    line(add(a,0,0,-.21),add(a,0,0,-.37),.084,c,.93)
   }else line(add(p,side*.34,0,.21),add(p,0,0,-.33),.075,c,.91)
  }
 }
 function crest(p,r,n,c){
  for(let j=0;j<n;j++)line(pol(p,r,PI/2+tau*j/n),pol(p,r,PI/2+tau*(j+2)/n),.028,c,.95)
 }
 function emblem(id,p,r,hue,now){
  switch(id){
   case 0:crest(p,r,5,white);break
   case 1:
    for(let j=-1;j<=1;j++)glint(add(p,j*r*.74,r*.57),r*.41,0xe9c8ff,.94)
    arc(p,r*.65,0,PI,.073,0xc986ff,.95);break
   case 2:
    for(let j=0;j<4;j++)arc(p,r,j*PI/2,.94,.036,0xa7efff,.92);break
   case 5:crest(p,r,6,0xffaf39);break
   case 6:glint(p,r*1.2,0xffdd51,1,now);break
   case 7:line(add(p,-r*1.51),add(p,r*1.51),.062,0xffd373,.99);break
   case 9:case 20:
    for(let j=0;j<4;j++)line(add(p,(j%2-.5)*r*.78,(j-2)*r*.54),add(p,(.5-j%2)*r*.78,(j-1)*r*.54),.043,hue,.95)
    break
   case 11:loop(p,r*.81,.044,0xff6338,1,1.42);break
   case 12:arc(p,r,.79,4.74,.083,0xc0dded,.96);break
   case 14:for(const s of sides)arc(p,r*.67,s*1.57,2.4,.063,white,.94);break
   case 15:for(let j=0;j<6;j++)line(p,pol(p,r,j*tau/6),.027,white,.94);break
   case 17:for(let j=-1;j<=1;j++)line(add(p,(j-.5)*r*.55,-r),add(p,(j+.5)*r*.55,r),.038,0xffb486,.94);break
   default:glint(p,r,hue,.88)
  }
 }
 function body(rig,id,m,now,t,energy,stored,air,lean,low,voidForm){
  const back=joint(rig.torso,0,.48,-.34)
  const waist=joint(rig.torso,0,.09,-.31)
  const wrist=joint(rig.arms[1].center)
  const crown=joint(rig.head,0,.16,-.2)
  const pulse=.78+.17*sin(5*t)
  for(const a of m.attacks)if(a.speed)projectile(a,rig,now,low)
  switch(id){
   case 0:
    if(energy)crest(add(wrist,0,0,.19),.17,5,white)
    if(m.guardUntil>now){
     const u=clamp(1-(m.guardUntil-now)/.38)
     loop(wrist,.14+.47*u,.053,0x93d9ff,1-u*.65)
    }
    break
   case 1:
    for(const side of sides){
     if(m.pounce)shard(add(back,side*.21,.31,.06),.143,1.57+side*.27,0xb696ff,pulse)
     for(let j=0;j<3;j++){
      const tooth=add(back,side*(.12+j*.109),j*.059,.09)
      const v=clamp((stored*6/34)-2*j-(side+1)/2)
      if(v)shard(tooth,.126,-1.57,0xbc80ff,v)
     }
    }
    if(m.defense>now)for(let j=0;j<3;j++)arc(back,.36+j*.095,t*4+j,3.4,.028,0xc986ff,pulse,.67)
    break
   case 2:
    for(let j=0;j<energy;j++){
     const port=add(back,0,.13-j*.113,.052)
     line(add(port,-.112),add(port,.112),.037,0xa0ecff,1)
    }
    if(air)for(const side of sides){
     const q=add(back,side*.33,.07)
     const exhaust=add(q,side*.08,-.25-.31*max(0,side*lean),.34)
     line(q,exhaust,.045,0x91ddff,.89)
    }
    break
   case 3:
    for(const s of sides)for(let j=0;j<energy;j++){
     const q=add(back,.14*s,.15-j*.144,.091)
     line(q,add(q,s*(.23+j*.05),.115),.037,0xa4f858,pulse)
    }
    break
   case 4:
    for(let j=0;j<energy;j++){
     const rivet=add(back,(j-1)*.25,.27,.14)
     glint(rivet,.13,0xffd360,pulse)
     if(j&&!low)bolt(add(rivet,-.25),rivet,.072,0xffda62,pulse,j,6,0x8f4104)
    }
    break
   case 5:{
    const corrupt=m.corrupt
    if(corrupt){
     const q=add(crown,0,-.08,-.19)
     arc(q,.51,t*.72,tau*clamp((m.until-now)/25),.032,0xab2045,.89)
     for(let j=0;j<m.souls;j++)shard(pol(back,.68,t*.78+tau*j/8,.73),.095,t+j,0xd84b60,pulse)
    }
    if(m.ritual>0){
     const u=clamp(1-m.ritual/.65)
     const c=u>.42?0x951e3a:0xffaf39
     for(let j=0;j<3;j++){
      const a=PI/2+j*tau/3
      const q=pol(back,.69-.29*u,a)
      line(q,pol(back,.69-.29*u,a+tau/3),.021,c,.87)
      arc(q,.107+.16*u,a+t,5.68,.021,c,.88)
     }
     if(u>.74)glint(crown,.23,0x80ffdd,.94)
    }
    if(m.fed>now)glint(waist,.27,0x6ff6a1,.88)
    break
   }
   case 6:
    for(let i=0;i<3;i++)if(m.mask&(1<<i)){
     const q=add(wrist,.13*(i-1),.12,.14)
     arc(q,.097,t,4.71,.022,[0xb785ff,0xff3f4a,0x62deb7][i],.97)
    }
    break
   case 7:
    for(let j=0;j<m.feathers;j++){
     const s=j===0?0:j===1?-1:1
     const start=add(back,s*.29,.07,.17)
     const end=add(start,s*.36,.42+.037*sin(t*5),0)
     line(start,end,.038,0xffd377,.92)
     for(let k=0;k<4;k++){
      const p=mid(start,end,k/5)
      line(p,add(p,-.095,.102),.022,white,.9)
     }
    }
    break
   case 8:
    for(let j=0;j<energy;j++){
     const q=pol(crown,.53,t*.62+tau*j/3,.59)
     glint(q,.23,0xc9acff,.95)
     if(j||energy===3)line(q,pol(crown,.53,t*.62+tau*(j+1)/3,.59),.019,0x86ffe4,.89)
    }
    break
   case 9:
    for(let j=0;j<m.marks;j++){
     const p=add(wrist,0,j*.11,.12)
     path(6,u=>add(p,u*.35-.18,.052*cos(u*PI*6)),.031,0xff9427,1)
    }
    if(m.defense>now)for(const s of sides)for(let j=0;j<3;j++){
     const seam=add(back,s*.12,.2-.18*j,.141)
     line(seam,add(seam,s*.32,-.07),.026,0xffac58,.88)
    }
    break
   case 10:
    if(m.storedHit)for(let i=0;i<3;i++)arc(wrist,.16+i*.04,t+i,4.7,.029,0x009e2c,clamp(m.storedHit/38+.18-i*.09))
    if(m.guarded>now){
     const u=clamp(1-(m.guarded-now)/.31)
     bolt(mid(add(back,.71,.15),wrist,u),wrist,.13,0x00c33e,1-u,2,9)
    }
    if(m.deploy>now){
     const u=clamp(1-(m.deploy-now)/.61)
     for(let j=0;j<5;j++){
      const q=pol(back,1.2-.77*u,tau*j/5+u*1.3)
      loop(q,.121,.036,0x009e2c,1-u*.51)
      line(q,pol(back,1.2-.77*u,tau*(j+2)/5+u*1.3),.026,0x006b14,.82)
     }
    }
    break
   case 11:
    for(let j=0;j<energy;j++)loop(add(waist,.13*(j-1),0,.07),.078,.036,0xff6127,pulse,.59,.34)
    if(m.defense>now)for(const s of sides)shard(add(back,s*.42,.27),.21,1.5+s*.32,0xff6829,pulse)
    break
   case 12:
    for(let j=0;j<3;j++)if(m.mask&(1<<j))arc(add(back,0,.09,.18),.227,j*tau/3,1.97,.047,0xe3f4ff,.94)
    break
   case 13:
    for(let j=0;j<3;j++)if(m.mask&(1<<j)){
     const q=add(back,.22*(j-1),0,.16)
     line(add(q,0,-.16),add(q,0,.16),.033,0xdd2637,.93)
     glint(q,.12,0xff2439,pulse)
    }
    break
   case 14:
    for(let j=0;j<energy;j++)for(const s of sides){
     const q=add(back,0,.14-j*.13,.086)
     path(8,u=>add(q,s*u*(.39+.069*energy),.15*sin(u*PI)-.24*u-.04*j),.041,0xd5e8f0,.94,2)
    }
    break
   case 15:
    if(air>0){
     const pin=[m.swingAxis*2,8.7,-air*6.8+5]
     path(18,u=>add(mid(wrist,pin,u),0,-.21*sin(u*PI)*clamp(air-.5)),.029,0xeaf4ff,.95)
    }
    if(m.vision>now&&m.sense>now)for(let j=0;j<7;j++){
     const a=j*PI/6
     line(pol(crown,.34,a),pol(crown,.57+.06*sin(t*17+j),a),.044,white,.95)
    }
    break
   case 16:
    for(const a of m.pulses)if(a.fxKey==='emp'&&a.next-now<.31){
     const u=clamp((a.next-now)/.31)
     loop([m.lane*2,.07,-8],.6+u,.062,0xc18bf6,.94,.03,1)
    }
    break
   case 17:
    if(m.frenzy>now){
     const phase=((m.frenzy-now)%1.1)/1.1
     for(const arm of rig.arms){
      const p=joint(arm.center)
      for(let j=-1;j<=1;j++)glint(add(p,.082*j,-.42*(1-phase)),.104,0xffcd76,phase)
     }
    }
    break
   case 18:
    if(m.record)shard(add(waist,0,0,.13),.131,m.record===40?1.57:0,0xffdf75,.97)
    if(m.weave>now)for(const s of sides){
     const from=joint(rig.arms[s<0?0:1].center)
     const q=add(crown,-s*.35,.44)
     path(17,u=>add(mid(from,q,u),.13*sin(t*3+9*u),0,.33*sin(PI*u)),.027,s<0?0xffda69:0x49da80,.95)
    }
    break
   case 19:
    if(m.reboot>now){
     const u=1-(m.reboot-now)/.57
     glint(mid(add(back,1.13,.61),back,clamp(u*1.56)),.39,0xff2b23,.94)
     if(u>.6)for(const s of sides)line(add(crown,.18*s),add(crown,.29*s),.043,0xff5149,.9)
    }
    break
   case 20:
    for(let j=0;j<m.stability;j++){
     const p=voidForm?add(back,.38+.045*j,.25-j*.146,.24):add(waist,.121*(j-1),0,.22)
     line(p,add(p,voidForm?.121:0,.094),.034,voidForm?0xd2def6:0xffda66,.95)
     if(!voidForm)glint(add(back,.113*(j-1),.24,.22),.066,0xffd263,.9)
    }
    if(!voidForm&&m.dawn>now)for(let j=0;j<m.saved;j++){
     const q=pol(back,1.25,tau*j/m.saved+t)
     line(mid(waist,q,clamp((m.dawn-now)/.58)),waist,.031,0xffcd4a,.88)
    }
    break
  }
 }
 return {emblem,body,warning,pathGuide}
}
