// All geometry is submitted through the shared world-space ribbon pass.
export function kineticDeck({add,mid,pol,tri,line,path,glint,shard,joint,arc,mist}){
 const pink=0xff138c,rose=0xff94ea,white=0xffefff,ink=0x490b46
 const {sin,cos,PI}=Math,tau=PI*2,cl=x=>Math.min(1,Math.max(0,x))
 function card(p,r,a,suit,flip=0){
  const tilt=cos(flip),back=tilt<0,face=back?0x381432:white
  const point=(x,y,z=0)=>add(p,r*(x*tilt*cos(a)-y*sin(a)),r*(x*tilt*sin(a)+y*cos(a)),z+r*x*sin(flip))

  const corners=[point(-.7,-1),point(.7,-1),point(.7,1),point(-.7,1)]
  tri(corners[0],corners[1],corners[2],face,.98)
  tri(corners[0],corners[2],corners[3],face,.98)
  for(let j=0;j<4;j++)line(corners[j],corners[(j+1)%4],r*.18,pink,1)
  if(Math.abs(tilt)<.12)return
  if(back){
   for(let j=0;j<4;j++){
    const a=j*PI/2,b=a+PI/2
    line(point(.54*cos(a),.84*sin(a)),point(.54*cos(b),.84*sin(b)),.014,rose,.95)
   }
   for(const s of [-1,1])line(point(.21*s,.35),point(-.21*s,-.35),.021,white,.97)
   return
  }
  const c=suit%3===0?ink:pink
  const pip=(x,y)=>point(x,y,.012)
  if(suit%3===0){
   for(const side of [-1,1]){
    tri(pip(0,.55),pip(side*.42,-.05),pip(0,-.16),c,1)
    tri(pip(0,-.16),pip(side*.42,-.05),pip(side*.31,-.29),c,1)
   }
  }else if(suit%3===1){
   for(const side of [-1,1])tri(pip(0,-.52),pip(side*.43,.24),pip(0,.14),c,1)
   for(const side of [-1,1])tri(pip(side*.43,.24),pip(side*.22,.48),pip(0,.14),c,1)
  }else{
   tri(pip(-.4,0),pip(0,.56),pip(.4,0),c,1)
   tri(pip(-.4,0),pip(0,-.56),pip(.4,0),c,1)
  }
  if(suit%3===0)tri(pip(-.24,-.58),pip(0,-.12),pip(.24,-.58),c,1)
  for(const sign of [-1,1]){
   const x=sign*.43,y=sign*.66
   for(const d of [-1,1])line(pip(x+d*.096,y),pip(x,y+sign*.21),r*.07,c,1)
   line(pip(x-.064,y+.07*sign),pip(x+.064,y+.07*sign),r*.06,c,1)
  }
 }
 // Sharp leading edge, expanding plasma shell and a slower plume of debris.
 function detonate(center,age,radius,low,seed,full){
  if(age<=0||age>=1)return
  const front=1-(1-age)**4,tail=(1-age)**1.6
  const size=radius*front,heat=Math.exp(-age*6)
  const count=low?9:19
  mist(center,size*.85,pink,tail*.77,size*.66)
  for(let j=0;j<count;j++){
   const a=j*2.39996+seed
   const speed=.69+.31*sin(j*13+seed)
   const length=size*speed
   const tip=pol(center,length,a,.84,.29)
   const core=pol(center,length*(.17+.72*age),a,.84,.29)
   const left=pol(core,radius*.076*tail,a+PI/2)
   const right=pol(core,-radius*.076*tail,a+PI/2)
   tri(left,right,tip,j%3?pink:rose,.88)
   line(left,tip,radius*.021*tail,white,.97)
   if(j%2===0){
    const chip=add(tip,0,-radius*age*age*.38,0)
    shard(chip,radius*(.032+.079*tail),a+age*3,rose,1-age,.32,ink)
    if(!low)mist(core,radius*(.083+.14*age),j%4?0x9b156d:0x570c56,tail*.72)
   }
   if(full&&j%3===0)card(pol(center,length*1.12,a+age*.29,.78,.18),radius*.079*(1-age),a+age*8,j)
  }
  for(let j=0;j<3;j++){
   const a=seed+j*tau/3
   arc(center,size*.91,a+age,1.91,radius*.036*tail,rose,.94,.46,.47)
   arc(center,size,a-age,1.61,radius*.014*tail,white,.96,.46,.47)
  }
  glint(center,radius*(heat*1.33+.33*tail),white,1,.12)
  glint(center,radius*heat,rose,.9,.84)
 }
 function reserve(rig,t,studio,quiet){
  const mask=rig.handMask||0,load=rig.windup||0
  if(studio&&rig.flourish&&!quiet){
   const p=joint(rig.arms[1].center)
   const power=rig.flourish*Math.max(0,sin(t*2.4))**2
   glint(p,.14+.106*power,pink,.81,t*2)
   if(rig.castLight){
    rig.castLight.emitter.set(...p,.53+power)
    rig.castLight.radiance.setHex(pink)
   }
  }
  if(!mask&&!load)return
  const hip=joint(rig.torso,0,.01,0)
  const palm=joint(rig.arms[1].center)
  const time=quiet?0:t
  for(let j=0;j<3;j++){
   if(!(mask&(1<<j))&&!load)continue
   const side=j-1,a=side*.54
   const home=add(hip,side*.41,.09-.13*Math.abs(side)+.035*sin(time*4+j),.43)
   const fan=add(palm,side*.18,.21-.056*Math.abs(side),.17)
   const p=mid(home,fan,load)
   card(p,.128+.059*load,-a+.099*sin(time*3+j),j,.27*cos(time*3+j))
   if(!quiet)glint(add(p,.075,.124,.01),.083+.09*load,rose,.81,time*2)
  }
  if(load&&rig.castLight&&!quiet){
   rig.castLight.emitter.set(...palm,load*1.48)
   rig.castLight.radiance.setHex(pink)
  }
 }
 function draw(s,rig,u,studio,low,quiet){
  const palm=joint(rig.arms[1].center),pivot=joint(rig.torso,0,.21)
  const staff=joint(rig.staff,0,1.23)
  const tip=joint(rig.staff,0,-1.23)
  const key=s.key,ult=s.i===3,held=['fan','infuse','evade','dance'].includes(key)
  const count=quiet?2:ult?(low?7:13):key==='fan'?5:key==='deal'?2:3
  const spread=cl((u-.14)/.57),burst=cl((u-.42)/.53)
  const angle=quiet?0:tau*u
  // Keep the impact fixed while the torso recoils and the staff spins.
  const target=studio?(ult?[0,.04,-1.43]:[1.12,.65,.5]):[s.target.x,s.target.y,s.target.z]
  const contact=s.life*(s.contact??.36)
  const since=(s.clock??s.age)-contact
  const launches=s.launches??=[]
  const origin=key==='infuse'||key==='vault'?tip:s.i===1?staff:palm
  if(!quiet&&(s.i===1||s.i===2||key==='dance')){
   // Sample both ends in world coordinates. Never bridge a teleport or a preview seek.
   const points=s.staffTrace??=[]
   const last=points.at(-1)
   if(last&&(u<=last.u||u-last.u>.19||Math.abs(last.tip[0]-staff[0])>2.6))points.length=0
   points.push({tip:[...staff],base:[...tip],u})
   while(points.length>(low?5:11)||u-points[0].u>.18)points.shift()
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],width=j/points.length
    for(const end of ['tip','base']){
     const from=mid(a[end],a[end==='tip'?'base':'tip'],.16*width)
     const to=mid(b[end],b[end==='tip'?'base':'tip'],.16*width)
     tri(a[end],from,b[end],pink,.51*width)
     tri(from,to,b[end],rose,.42*width)
     line(a[end],b[end],.052*width,white,.94)
    }
   }
  }
  glint(origin,.25+.13*sin(PI*u),rose,.92,angle)
  if(s.i===1||key==='vault'){
   const slam=key==='infuse'
   const center=slam?s.slamPoint||tip:pivot
   for(const sign of [-1,1]){
    const sweep=t=>pol(center,(slam?2.2:.89)*(.35+spread),angle*sign+t*PI,slam?.09:1,slam?1:.33)
    path(18,sweep,.118,pink,.82,1)
    path(18,sweep,.035,white,.98,1)
    glint(sweep(.91),.18,white)
   }
   if(slam&&!quiet&&since>0){
    const age=cl(since/.51),reach=1-(1-age)**3
    for(let j=0;j<(low?5:9);j++){
     const angle=j*2.4
     let prev=center
     for(let k=1;k<=4;k++){
      const p=pol(center,reach*k*(.4+.09*sin(j)),angle+.13*sin(k*7+j),.027,1)
      line(prev,p,.079*(1-age),pink,.89)
      line(prev,p,.026*(1-age),white,.95)
      prev=p
     }
     const height=4*age*(1-age)*(.32+.51*Math.abs(cos(j)))
     shard(add(prev,0,height,0),.32*(1-age),angle+age*4,rose,.94,.46,ink)
    }
   }
  }
  for(let j=0;j<count;j++){
   const offset=j-(count-1)/2
   const melee=s.i===1||key==='vault'
   const delay=key==='deal'?j*.2:ult||melee?0:j*.044
   const travel=ult?contact*.81:Math.min(.19,contact*.73)
   const phase=melee?spread:cl(1+(since-delay)/travel)
   if(!melee&&since-delay>.085)continue
   if(!melee&&!launches[j]&&phase>0)launches[j]=[...origin]
   const start=launches[j]||origin
   const orbit=angle*(held?1.39:.72)+j*tau/count
   const flight=t=>{
    const arc=sin(PI*t)
    if(ult){
     const radius=(studio?1.51:2.24)*arc
     const center=mid(start,target,t*t)
     return pol(center,radius,orbit+t*(held?4.6:1.2),held?.71:1,studio?.19:.54)
    }
    if(s.i===1||key==='vault')return pol(pivot,.54+.66*t,orbit+t*1.8,key==='vault'?.28:1,.69)
    const p=mid(start,target,t)
    let x=target[0]
    if(held){
     if(studio)x+=offset*.32
     else if(s.axes?.length)x=2*s.axes[Math.round(j*(s.axes.length-1)/(count-1))]
    }
    return add(p,offset*(studio?.26:.68)*arc+(x-target[0])*t,
     arc*(.56+.28*offset-(key==='evade'?.45:0)),studio?arc*.63:0)
   }
   const p=flight(phase)
   const scale=melee?1:cl(1-(since-delay)/.085)*cl(phase*8)
   if(scale<=0)continue
   if(!quiet){
    const trail=t=>flight(Math.max(0,phase-(1-t)*.26*scale))
    path(8,trail,.089,pink,.88,1)
    path(8,trail,.022,white,.95,1)
   }
   card(p,scale*(studio?.21:.19)*(ult?1.12:1)*(1-.45*burst),orbit+.47,j,quiet?0:phase*tau+j*.74)
  }
  if(!quiet){
   const melee=s.i===1||key==='vault'
   if(melee&&since>=0&&!s.slamPoint)s.slamPoint=[...origin]
   const center=melee?s.slamPoint||origin:target
   const full=ult&&s.charges===3
   const radius=ult?(studio?2.12:3.43):studio?.78:1.24
   if(ult&&u<.36){
    const collapse=1-cl((u-.17)/.19)
    for(let j=0;j<(low?5:10);j++){
     const a=j*2.4+u*3
     line(pol(center,radius*collapse,a),pol(center,radius*.61*collapse,a),.028,rose,1-collapse)
    }
   }
   detonate(center,(u-.36)/.59,radius,low,.27,full)
   if(key==='deal')detonate(add(center,.11,.06,.04),(since-.2)/.24,radius*.8,true,.94,false)
   if(full){
    for(const side of [-1,1]){
     const px=studio?side*1.08:side*2
     const echo=add(center,px-center[0],.08,.15)
     detonate(echo,(u-(side===1?.59:.51))/.38,radius*.57,true,side,false)
    }
   }
   if(key==='dance')detonate(add(center,0,-.34,.16),(u-.73)/.26,radius*.83,low,2.8,false)
  }
 }
 return {draw,reserve}
}
