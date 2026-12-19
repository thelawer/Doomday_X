import {runnerSignals} from './runner-signals.js'
// World-space cues are drawn into Nova's existing dynamic batch.
const {PI,sin,cos,min,max}=Math,tau=2*PI
const clamp=v=>min(1,max(0,v))
const sides=[-1,1]
export function runnerFeedback({add,mid,pol,path,line,loop,arc,bolt,glint,shard,cell,joint,hammerRunes}){
 const signals=runnerSignals({add,mid,pol,path,line,arc,loop,glint,shard,joint,bolt})
 function rift(center,t,scale,alpha){
  for(const side of sides){
   const edge=u=>add(center,scale*(side*.24*sin(PI*u)+.065*sin(21*u+t)+.035*sin(49*u)),scale*(2*u-1)*1.31,.04*cos(u*14))
   path(24,edge,.2,0x010103,alpha,2)
   path(24,u=>add(edge(u),0,0,.05),.058,side<0?0xa838ff:0x6e0ae6,alpha,2)
   for(let j=1;j<=4;j++){
    const q=edge(j/5)
    line(q,add(q,.19*side,.17*sin(t+j)),.027,0x4d009c,alpha)
   }
  }
  path(14,u=>add(center,.04*sin(18*u+t),scale*(2*u-1)),.15,0x010103,alpha,2)
 }
 function echo(key,target,c,u){
  const p=[target.x,target.y,target.z],base=[p[0],.09,p[2]],a=tau*u,k=1-u
  if(key==='bolt'){
   bolt(add(p,.4,6,-1),p,.48,0xffb12f,k,3,19,0x8f4104)
   bolt(p,base,.22,0xffdf86,k,2,8,0x8f4104)
   glint(p,.64*k,0xfff4d7,k)
   for(const side of sides){
    const hit=add(base,side*(.47+u*.55),0,.32)
    bolt(add(p,side*.88,2.15,-.62),p,.35,0xffd367,k*.82,side*4,9,0x8f4104)
    bolt(base,hit,.17,0xffce52,k,side*2,7,0x8f4104)
    line(hit,add(hit,side*.12,.57*k,.14),.033,0xfff4d7,k)
   }
  }else if(key==='emp'||key==='mirror'){
   const point=add(p,.3*k,5*k,0)
   shard(point,.37*k+.06,a,c,k,.65)
   line(p,point,.07,c,k)
  }else if(key==='damned'){
   const chest=joint(target.torso,0,.42)
   path(18,v=>add(mid(p,chest,v),.25*sin(v*9+a),.49*sin(PI*v)),.089,0xaaf4dd,k,1)
  }else if(key==='quake'||key==='landing'){
   for(let j=0;j<6;j++){
    const point=pol(base,.3+u*1.25,j,.02,.87)
    shard(add(point,0,.68*sin(PI*u)),.2*k,a+j,0x93877c,k)
    line(base,point,.05,c,k)
   }
  }else if(key==='rift'||key==='rupture')rift(p,a,.65+u,k)
  else if(key==='crescent'||key==='snikt'||key==='blade'){
   for(let j=0;j<(key==='snikt'?3:1);j++)arc(add(p,j*.12),.73+u*.35,2.2+u*2,2.7,.08*k,0xffc9af,k)
  }else if(key==='waldo'||key==='swarm'){
   for(const side of sides)line(add(p,2.5*side,1.8,4),p,.04,c,k)
  }else{
   for(let j=0;j<5;j++)arc(add(p,0,j*.18),.4+u*.26,a+j,3.4,.05,c,k,.61,.7)
  }
  loop(base,.33+u,.046,c,k,.03,1)
 }
 function state(rig,id,m,now,t,x,y,air,dodge,charge,energy,low,slot){
  const floor=[x,.08,0]
  if(dodge>0)for(const side of sides)line(add(floor,side*.44,0,.53),add(floor,side*.44,0,-.61),.039,0xaaf7ff,.88)
  if(air>0&&id!==10)loop(floor,.49,.038,0xffe99a,.87,.03,.8)
  if(id===20&&rig.getVoid()){
   const chest=joint(rig.torso,0,.51,.12)
   if(m.stability===1)arc(chest,.43,t,2.1,.027,0xffb745,.89)
   if(now-m.formAt<.4){
    const v=(now-m.formAt)/.4
    for(const side of sides){
     const q=joint(rig.arms[side<0?0:1].a)
     path(12,u=>add(mid(q,chest,u),side*.42*sin(PI*u),.1*sin(t+6*u),.31),.031,0xffcc63,1-v,2)
    }
   }
  }
  if(m.unsafe>now)loop(floor,.69,.08,0xff3214,.88,.03,.8)
  if(id===5){
   if(m.rift>now)rift([m.anchor*2,1.37,-2.27],t*3,1,.84)
   if(m.portal>now)for(const b of [m.anchor,m.exit]){
    const p=[b*2,1.25,-1.3]
    for(let j=0;j<6;j++)arc(p,.89,t*3+j*PI/3,.92,.035,0xffa529,.85)
   }
   if(!m.corrupt)for(let j=0;j<energy;j++){
    const side=j-(energy-1)*.5
    const q=add(floor,side*.76,1.62+y+.38*(1-Math.abs(side))+.05*sin(t*2.4+j),-.32)
    loop(q,.115,.018,0xffa629,.9)
    arc(q,.085,t*(j%2?2.4:-2.4)+j,4.6,.016,0xfff1b8,.92)
    arc(q,.052,-t*3.1+j,3.8,.012,0xffc95e,.85)
   }
  }
  if(id===13)for(let j=-1;j<=1;j++)if(m.mask&(1<<(j+1))){
   const q=[j*2,.1,-.36]
   for(const side of sides)path(16,u=>pol(q,.06+.48*u,t+side*4*u,.03,.9),.052,side<0?0x100f18:0xbb233f,.92,1)
  }
  if(id===18&&m.images.length){
   for(const b of m.images){
    const from=joint(rig.arms[b<0?0:1].center)
    const to=[b*2,1.27,-.51]
    for(const side of sides)path(18,u=>add(mid(from,to,u),0,.12*sin(9*u+t+side),.21*sin(PI*u)),.024,side<0?0xffda69:0x49da80,.84,2)
    arc(to,.28,t,4.4,.032,0xffda69,.84,1.3)
   }
  }
  if(id===16||id===6){
   const root=joint(rig.torso,0,.36)
   const colors=[0xa749ff,0xffe550,0xdd2442,0xff913c,0x428cff,0x64f990]
   for(let j=0;j<(id===6?6:energy);j++){
    if(id===6&&!(m.mask&(1<<(j>>1))))continue
    const a=t*1.43+tau*j/3
    const q=id===6?add(joint(rig.arms[1].center),.087*(j%3-1),.09*Math.floor(j/3),.18):pol(root,.76,a,.32,.8)
    if(id===6)glint(q,.087,colors[j],.96)
    else shard(q,.127,a,0x8b85a5,.95,.38,0x523366,0xe4edf3)
   }
  }
  if(id===10&&m.overload>now){
   const u=1-(m.overload-now)/.45
   for(const source of m.botLanes){
    const q=[source*(1-u)+x*u,1,-1-6*u]
    loop(q,.11+u,.11,0x000000,1-u)
    for(let j=0;j<5;j++)line(q,pol(q,.5+u*2,j*tau/5+t),.07,0x009e2c,1-u)
   }
  }
  if(charge>0||m.ritual){
   const v=m.ritual?1-m.ritual/.65:charge
   const c=m.corrupt||m.ritual&&v>.32?0x6e0ae6:id===5?0xff6a00:id===2?0x9befff:id===3?0xa5ef59:0xff2138
   for(const side of sides){
    const p=joint(rig.arms[side<0?0:1].center)
    arc(p,.28+.19*v,-PI/2,tau*v,.033,c,1)
    if(id===2&&v>.52)arc(p,.31,-t*3,tau*clamp((v-.52)/.48),.021,0x9befff,.97)
    if(id!==5||slot===3&&!m.ritual)continue
    // Build the petals, lattice, inscription band and outer rim in order.
    const seed=clamp(v/.185),edge=clamp((v-.185)/.354),lock=clamp((v-.539)/.461)
    const spin=side*(edge*.59+t*.42),inner=-side*lock*1.05
    const hot=m.corrupt||m.ritual&&v>.32?0xd294ff:0xfff2ba
    const radius=.51
    for(let j=0;j<6;j++){
     const a=inner+j*PI/3
     path(7,u=>pol(p,.099*seed*sin(PI*u),a+.97*u),.014,hot,.95,1)
     if(edge>0)line(pol(p,radius*.64*edge,a),pol(p,radius*.64*edge,a+tau/3),.017,c,.96)
    }
    if(edge>0){
     for(const r of [.68,.85,.94,1])arc(p,r*radius,spin,tau*edge*(m.corrupt?.82:1),.013,r===.94?hot:c,.89)
     for(let j=0;j<(low?12:24)*edge;j++){
      const a=spin+tau*j/(low?12:24)
      if(m.corrupt&&j%6===5)continue
      const root=pol(p,.36,a)
      line(root,pol(p,.422,a+.041),.014,c,.87)
      if(j%2)line(root,pol(p,.399,a-.092),.013,hot,.91)
      if(j%3===0)line(pol(p,.49,a),pol(p,.545+.038*lock,a),.018,hot,.82)
     }
    }
    if(v===1)glint(p,.21,hot,.87,spin)
   }
  }
 }
 function marker(x,y,z,now,unit,c,id){
  const p=[x,y,z]
  if(unit.mark>now){
   const a=now*2,r=.17+Math.abs(z)*.008
   signals.emblem(id,p,r,c,now)
   arc(p,r*1.42,-a,tau*min(1,(unit.mark-now)/5),.027,c,.91)
  }
  if(unit.bind>now)for(const side of sides)loop([x,.94,z],.65,.062,c,.86,.38*side,.94)
 }
 function weapon(position,palm,flight,now){
  const p=[position.x,position.y,position.z],hand=[palm.x,palm.y,palm.z]
  const k=clamp((now-flight.start-.052)/flight.duration),back=now>=flight.returnAt
  const c=flight.hammer?(back?0xffde5b:0xffc448):0xc9d9e6
  if(flight.lastContact+.1>now)glint(p,.8,c,.9)
  if(!flight.hammer)arc(hand,.39,now*4,tau*clamp((flight.returnAt+.27-now)/2.2),.021,c,.95)
  if(flight.hammer){
   hammerRunes(p,k,back)
   const strap=u=>add(p,.38*sin(now*16-u*2),.39*cos(now*16-u*2),u*(back?-.8:.8))
   path(9,strap,.035,0xaa623a,.9)
   if(back)bolt(p,hand,.107,c,.79,4,12,0x8f4104)
  }
  if(!back&&k>=1){
   loop(p,.57+.05*sin(now*11),.034,c,.84)
   return
  }
  for(const side of sides){
   const tr=u=>add(p,side*.27*cos(now*18-3*u),.29*sin(now*18-3*u),(back?-1:1)*u*2.4)
   path(9,tr,flight.hammer?.061:.034,c,.9,1)
  }
 }
 return {state,echo,rift,marker,weapon,...signals}
}
