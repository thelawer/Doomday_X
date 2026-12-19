// Character silhouettes share the world-space batch and its quality budget.
const {sin,cos,PI,min,max,abs}=Math,TAU=PI*2
export function rosterSignatures({add,mid,path,line,loop,arc,tri,bolt,mist,shard,hellChain}){
 const amber=0xff7300,burnt=0xff3d00,ink=0x010103,deepPurple=0x450091,violet=0x8219f0,ghost=0xd49eff
 function seal(p,r,angle,alpha,low,dark=false){
  const rim=dark?ink:burnt,color=dark?deepPurple:burnt,accent=dark?violet:amber,core=dark?ghost:0xfff2ba
  for(let q=0;q<3;q++){
   const st=angle+q*TAU/3
   arc(p,r,st,TAU*.26,.044,rim,alpha*.95,1,0,1)
   arc(p,r,st,TAU*.26,.02,dark?violet:core,alpha,1,0,1)
  }
  arc(p,r*.88,angle,dark?4.8:TAU,.02,accent,alpha*.95)
  arc(p,r*.42,-angle*1.4,dark?4.4:TAU,.018,core,alpha*.98)
  for(let q=0;q<2;q++){
   const rot=angle*(q?-.8:.8)+q*PI/4
   for(let j=0;j<4;j++){
    const a=rot+j*PI/2,b=a+PI/2
    line(add(p,r*.66*cos(a),r*.66*sin(a)),add(p,r*.66*cos(b),r*.66*sin(b)),.012,q?core:accent,alpha*.92)
   }
  }
  for(let j=0;j<6;j++){
   const a=-angle+j*TAU/6
   const petal=u=>add(p,r*.18*cos(a+u)*sin(PI*u),r*.18*sin(a+u)*sin(PI*u))
   path(6,petal,.012,accent,alpha*.88,2)
   arc(p,r*.64,a,.82,.015,color,alpha*.88)
  }
  for(let j=0;j<(low?12:18);j++){
   const a=angle+j*TAU/(low?12:18),q=add(p,r*.89*cos(a),r*.89*sin(a),.006)
   const v=add(q,r*.048*cos(a+.35),r*.048*sin(a+.35))
   line(q,v,.013,color,alpha*.94)
   if(j%3===0)line(add(q,r*.08*cos(a),r*.08*sin(a)),add(q,r*.2*cos(a+.32),r*.2*sin(a+.32)),.013,core,alpha*.88)
  }
 }
 function mandala(p,r,angle,alpha,low,color=amber){
  const core=0xfff2ba
  const point=(radius,a)=>add(p,r*radius*cos(a),r*radius*sin(a))
  for(const [radius,width,tint] of [[1,.027,burnt],[.98,.011,core],[.91,.012,color],[.73,.011,color],[.69,.009,core],[.46,.009,color],[.34,.008,core]]){
   loop(p,r*radius,width*r,tint,alpha)
  }
  for(let j=0;j<8;j++){
   const a=-angle+j*PI/4
   line(point(.69,a),point(.69,a+PI/2),.011*r,j%2?core:color,alpha)
  }
  const count=low?12:24
  for(let j=0;j<count;j++){
   const a=angle+j*TAU/count
   const stem=point(.76,a-.032),crown=point(.875,a-.032),joint=point(.825,a+.029)
   line(stem,crown,.012*r,color,alpha)
   line(crown,joint,.010*r,core,alpha)
   line(joint,point(.79,a+.047),.010*r,color,alpha)
   if(j%3===0){
    line(point(.815,a-.058),point(.815,a+.053),.009*r,core,alpha)
    line(point(.937,a-.02),point(.971,a),.011*r,core,alpha)
   }
  }
 }
 // A broken pressure ring followed by tapered splinters of hot metal.
 function shock(center,phase,size,low,tint){
  if(phase<=0||phase>=1)return
  const travel=1-(1-phase)**3,tail=1-phase
  const point=(a,r)=>add(center,size*r*cos(a),size*r*sin(a)*.82,size*.21*r*sin(a+.6))
  for(let j=0;j<3;j++){
   const a=j*TAU/3+.26*phase
   path(low?7:13,u=>point(a+1.84*u,.26+travel),size*.048*tail,tint,tail,1)
   path(low?6:10,u=>point(a+.2+1.28*u,.23+travel),size*.014*tail,0xfff2c2,tail,1)
  }
  for(let j=0;j<(low?7:15);j++){
   const a=j*2.4+.37,d=(.91+.65*(.5+.5*sin(j*13)))*travel
   const root=point(a,.15+d*.78),tip=point(a,.15+d+.49*tail)
   const edge=point(a+.09*tail,.15+d*.78)
   tri(root,edge,tip,tint,tail)
   line(root,tip,.016*size*tail,0xfff7cc,tail)
  }
 }
 function strangeCast(s,f,p,aim,hand,studio,low){
  const turn=f*TAU,alpha=min(1,f*9,(1-f)*4),beat=sin(PI*f)
  const release=max(0,min(1,(f-.16)/.36)),size=.72+.28*beat
  if(s.i===0){
   const spread=s.charged?1.23:1
   const gate=add(p,0,studio?1.16:1.56,studio?-.8:-1.53)
   mandala(gate,(studio?1.18:1.62)*size*spread,-turn,alpha,low)
   shock(aim,(f-.23)/.39,(studio?.75:1.72)*spread,low,amber)
  }else if(s.i===1){
   const center=studio?add(p,.65,-.04,-.43):[aim[0],aim[1],max(-15,aim[2])]
   const cinch=Math.exp(-(((f-.52)/.07)**2))
   const radius=(1.16-.6*release-.16*cinch)*size
   for(let j=0;j<2;j++){
    const sign=j?1:-1,palm=hand(j)
    const ribbon=u=>{
     const a=sign*(u*TAU*1.65+turn)
     return add(center,radius*cos(a),(u-.5)*1.85,radius*sin(a))
    }
    mandala(palm,.77*size,turn*sign,alpha,low,0xff573b)
    const tether=u=>add(mid(palm,ribbon(0),u),sign*.24*sin(PI*u)*(1-release),
     (.41-.38*release)*sin(PI*u),.13*sin(TAU*u)*(1-cinch))
    path(12,tether,.068,0xdd283b,alpha*release,1)
    path(12,tether,.014,0xffd88c,alpha*release,1)
    path(low?19:34,ribbon,.101,0x720e27,alpha*release,1)
    path(low?19:34,u=>add(ribbon(u),0,.024,0),.047,0xff573b,alpha*release,1)
    const front=min(1,max(0,(f-.22)/.38))
    path(low?8:14,u=>add(ribbon(front*(.65+.35*u)),0,.069,0),
     .023,0xffe497,sin(PI*front),1)
   }
   mandala(add(center,0,0,-.45),(.58+radius*1.5),-turn,alpha*release,low,0xff573b)
   shock(center,(f-.5)/.32,studio?.81:1.35,low,0xff3821)
  }else{
   const departure=studio?add(p,-.76,0,-.72):[s.x,s.y+.33,-.76]
   const arrival=studio?add(p,.82,.24,.42):add(p,0,0,.46)
   // Carry embers between the two moving rims, leaving the portal center clear.
   for(let j=0;j<(low?5:10);j++){
    const u=(f-.09-j*.018)/.46
    if(u<=0||u>=1)continue
    const trail=v=>{
     const h=u*(.48+.52*v),a=j*2.4+h*1.3
     const r=(1.83-.26*h)*size*(1-.33*sin(PI*h))
     return add(mid(departure,arrival,h),r*cos(a),r*sin(a),.44*sin(PI*h))
    }
    path(9,trail,.039*sin(PI*u),j%3?amber:0xffdf89,alpha,1,8)
   }
   for(const [j,center] of [departure,arrival].entries()){
    const r=(j?1.57:1.83)*size,spin=(j?-1:1)*turn
    mandala(center,r,spin,alpha,low)
    const echo=add(center,0,0,j?.22:-.29)
    arc(echo,r*1.12,spin+PI,4.3,.032,0xffedb6,alpha*.84,.94)
    arc(echo,r*1.19,-spin,2.8,.027,0xff621b,alpha*.84,.94)
    for(let n=0;n<(low?8:16);n++){
     const u=(n*.618+f*1.9)%1,a=spin+n*2.4-u*.65
     const q=add(center,r*(1+.33*u)*cos(a),r*(1+.33*u)*sin(a)-u*u*.48)
     line(q,add(q,-.17*beat*sin(a),.17*beat*cos(a),-.12*u),.023,n%3?amber:0xfff2ba,alpha*(1-u))
    }
   }
  }
 }
 function watoombSeal(center,r,turn,energy,low,satellite=false,tilt=0,hotSide=false){
  if(energy<.015)return
  const gold=0xff7816,ivory=0xffdc84
  const point=(radius,angle)=>{
   const x=r*radius*cos(angle)
   return add(center,x*cos(tilt),r*radius*sin(angle),x*sin(tilt))
  }
  const ring=(radius,width,tint,opacity,band=0)=>{
   path(low?32:56,u=>point(radius,TAU*u),r*width,tint,opacity,0,band)
  }
  ring(1.006,.04,0xff4b10,energy*.19,24)
  ring(1,.024,gold,energy*.94,24)
  ring(1,satellite?.01:.014,ivory,energy*(satellite?.87:1.12))
  ring(.949,.014,gold,energy*.73)
  ring(.807,.009,gold,energy*.52)
  ring(.766,.008,gold,energy*.45)
  ring(.423,.012,gold,energy*.52)
  for(let j=0;j<12;j++){
   const phase=j%2
   const a=Math.floor(j/2)*TAU/6+turn+phase*PI/6
   line(point(.716,a),point(.716,a+TAU/6),r*(phase?.009:.013),phase?gold:ivory,energy*.58)
   line(point(.46,a),point(.46,a+TAU/6),r*.01,gold,energy*.52)
  }
  const runes=satellite?(low?12:20):(low?20:34)
  for(let j=0;j<runes;j++){
   const a=j*TAU/runes-turn*.72
   const foot=point(.816,a-.053),head=point(.926,a-.053),joint=point(.884,a+.041)
   const width=r*.009,glow=energy*(.55+.28*cos(j*2.4+turn))
   line(foot,head,width,gold,glow)
   line(head,joint,width,ivory,glow)
   if(j%3!==0)line(joint,point(.824,a+.043),width,gold,glow)
   line(point(.988,a+PI/runes),point(.965,a+PI/runes),r*.009,gold,glow)
  }
  for(let j=0;j<(low?2:4);j++){
   const start=turn*.35+j*2.4
   path(9,u=>point(.998,start+u*(j===0?.38:.19)),r*(hotSide&&j===0?.064:.031),ivory,energy*.86,1,24)
  }
  if(hotSide){
   const hotspot=PI*.36+.12*sin(turn*2)
   path(16,u=>point(1,hotspot+.49*(u-.5)),r*.078,gold,energy,1,24)
   mist(point(.995,hotspot),r*.32,0xff6210,energy*.8,r*.29,21)
  }
 }
 function watoombSparks(center,r,time,heat,low){
  for(let j=0;j<(low?14:33);j++){
   const seed=j*.6180339+time*(.83+.04*(j%5))
   const age=seed-Math.floor(seed),a=j*2.39996+.12*time
   const distance=r*(.65+1.04*age),length=r*(.031+.21*age)*(.5+.16*(j%5))
   const x=cos(a),y=sin(a),rise=.31*age
   const tip=add(center,x*distance,y*distance-rise,r*.36*sin(j))
   line(tip,add(tip,-x*length,-y*length+r*.06,.11*r),r*(.009+.015*(1-age)),
    j%4?0xff771b:0xffdeb2,heat*sin(PI*age)*1.23)
  }
 }
 function watoomb(s,p,hand,studio,low){
  const t=studio?s.clock*2.24/1.91:s.clock
  const clamp=value=>max(0,min(1,value))
  const open=clamp((t-.18)/.43),collapse=clamp((t-1.7)/.3)
  const finish=clamp((t-2)/.24),intake=1-clamp((t-.52)/.57)
  const gold=0xffad36,white=0xffedd0,fire=0xff7015,shadow=0xa32b08
  const throat=studio?add(p,.24,.34,.22):[p[0],p[1]+.16,-1.15]
  const outlet=studio?add(p,1.61,.43,-.65):[s.target.x,1.62,-17.3]
  const dx=outlet[0]-throat[0],dz=outlet[2]-throat[2],length=Math.hypot(dx,dz)
  const flank=[-dz/length,dx/length]
  const at=(u,r,a)=>add(mid(throat,outlet,u),r*cos(a)*flank[0],r*sin(a),r*cos(a)*flank[1])
  const radius=u=>(studio?.69:1.58)*(.53+1.13*u)*(1-.8*collapse)
  const spin=-5.1*t
  const formation=studio?add(p,0,.22,-1.03):add(throat,0,.24,-2.25)
  const formationSize=studio?1.48:1.95
  const inscription=clamp((t-.24)/.36)*(1-.72*finish)
  watoombSeal(formation,formationSize*(.74+.26*open),spin*.31,inscription*.74,low,false,-.21)
  for(let j=0;j<4;j++){
   const phase=clamp((t-.31-j*.12)/.24)
   if(!phase)continue
   const a=PI/4+j*PI/2+.19*sin(t*2.6),orbit=formationSize*(.58+.32*open-.35*collapse)
   const center=add(formation,cos(a)*orbit,sin(a)*orbit*.77,-.14-.23*(j%2))
   const flicker=sin(PI*clamp((t-.29-j*.4)/.28))
   const scale=(studio?.57:.94)*(.4+.6*phase+.17*flicker)
   watoombSeal(center,scale,(j%2?-1:1)*spin*.53,inscription*phase*.59,low,true,j%2?.27:-.29)
   arc(center,scale*(1.08+flicker*.48),a,4.6,scale*.044,0xffdd8e,flicker,1,0)
  }
  for(let j=0;j<2;j++){
   const handCenter=hand(j),sign=j?1:-1,near=handCenter[0]>p[0]
   const palm=add(handCenter,0,0,studio?(near?.32:.16):.13)
   const charge=clamp(t/.13)*(.76+.24*intake)*(1-.82*finish)
   const size=(studio?(near?.87:.61):1.08)*(.75+.25*open+.12*intake)
   watoombSeal(palm,size,spin*sign,charge,low,false,sign*(studio?(near?.28:.57):.44),near)
   mist(palm,size*.48,0xff6210,charge*1.38,size*.51,21)
   watoombSparks(palm,size,t+j*.33,charge,low)
   for(let k=0;k<3;k++){
    const thread=u=>{
     const swing=sin(PI*u),a=u*6.7+t*9+k*2.1
     return add(mid(palm,throat,u),sign*.36*swing*cos(a),swing*(.2*sin(a)-.32),-.13*swing)
    }
    path(low?9:16,thread,(studio?.08:.115)*(1-.15*k),k?gold:fire,charge*open*.86,1,24)
   }
  }
  const thickness=studio?.084:.176
  const reach=open*(1-.58*finish)
  for(let j=0;j<(low?2:3);j++){
   const stream=u=>{
    const a=TAU*j/3+u*7-t*12
    return at(u*reach,thickness*(.8+2*sin(PI*u)),a)
   }
   path(low?14:22,stream,thickness*(j===0?1.7:1.05),j===0?fire:gold,open*(1-collapse),1,24)
  }
  for(let j=0;j<(low?3:5);j++){
   const start=spin+j*TAU/(low?3:5)
   const gust=u=>{
    const depth=u*reach
    return at(depth,radius(depth),start+depth*(4.2+collapse*4))
   }
   const width=thickness*(.86+.22*sin(t*9+j))*(1-.65*collapse)*(1-finish)
   path(low?13:22,gust,width*1.9,shadow,open,1)
   path(low?13:22,gust,width*1.7,j%2?gold:fire,open,1,24)
   if(!low&&j%2===0)path(16,u=>{
    const depth=u*reach
    return at(depth,radius(depth)*1.17,start+depth*4.2+.16)
   },width*.38,white,open*(1-collapse)*.82,1,8)
  }
  // Each scheduled gust travels down the same funnel and breaks at its mouth.
  for(let j=0;j<4;j++){
   const phase=(t-.35-j*.4)/.52
   if(phase<=0||phase>=1)continue
   const u=min(reach,phase),r=radius(u),crest=sin(PI*phase)*(1-collapse)
   const sweep=v=>at(u,r,spin+j*1.6+v*4.5)
   path(low?12:20,sweep,thickness*3.2,fire,crest,1,24)
   path(low?12:20,sweep,thickness*.8,gold,crest,1,8)
   const pressureFront=v=>at(u,r*(1.08+.12*phase),spin+j*1.6+v*5.4)
   path(low?9:16,pressureFront,thickness*.42,white,crest*.88,1,8)
   for(let n=0;n<(low?3:6);n++){
    const a=j*2.1+n*2.4+spin*.2
    const point=at(u,r*(.91+.4*phase),a)
    const tip=at(max(0,u-.13),r*(.91+.24*phase),a-.33)
    line(point,tip,thickness*.54,n%3?white:gold,crest)
   }
  }
  if(collapse>0){
   const tip=at(1,0,0),burst=finish>0?Math.pow(1-finish,1.5):0
   const focus=collapse**3*(1-finish)
   const core=thickness*(.32+4.9*focus)
   const jet=u=>at(u,.09*sin(PI*u),spin+u*12)
   path(18,jet,core*2.35,shadow,focus,1)
   path(18,jet,core*1.75,fire,focus,1,24)
   path(18,jet,core*.48,white,focus,1,8)
   for(let j=0;j<4;j++){
    const helix=u=>at(u,(studio?.48:1.14)*sin(PI*u)*(1-.74*focus),spin+j*PI*.5+u*5)
    path(low?12:24,helix,thickness*1.25,gold,collapse*(1-finish),1,14)
   }
   if(finish>0){
    shock(tip,finish,studio?1.23:3.14,low,fire)
    bolt(throat,tip,thickness*2,gold,burst,2,low?9:16,shadow,2)
    mist(tip,studio?1.48:2.95,0xff5910,burst*1.2,studio?1.5:3.1,21)
    watoombSparks(tip,studio?1.4:3.3,t*1.8,burst,low)
   }
   watoombSeal(tip,(studio?1.08:2.2)*(.38+.52*collapse+.35*finish),-spin,1-finish,low,false,studio?.33:.12)
   for(let j=0;j<3;j++){
    const size=(studio?1.15:3.05)*(.52+finish)
    arc(tip,size,spin+j*TAU/3,1.72,thickness*(1-finish)*2,white,burst,.87)
   }
   for(let j=0;j<(low?6:10);j++){
    const a=j*2.4+spin*.1,r=(studio?.9:2.8)*finish
    shard(at(1,r,a),thickness*(1.9-finish),a,j%3?fire:gold,burst,.38,shadow,white)
   }
  }
 }
 function magneticCast(s,p,aim,hand,studio,low,alpha){
  const phase=s.clock/s.life,spin=phase*TAU
  const flux=0xb54aff,hot=0xffd7ff,steel=0xc5cee9,iron=0x211732
  const size=studio?1:1.68
  const poles=[hand(0).slice(),hand(1).slice()]
  const count=low?8:14
  if(s.i===0){
   const target=studio?add(p,1.28,.24,.86):aim
   const reach=min(1,phase*(studio?2.7:4.1))
   const muzzle=mid(poles[0],poles[1],.5)
   const tip=mid(muzzle,target,reach)
   for(const [j,base] of poles.entries()){
    const sign=j?1:-1
    const rail=u=>add(mid(base,tip,u),sign*sin(PI*u)*.41,.33*sin(u*PI),0)
    path(16,rail,.175,iron,alpha,1)
    path(16,rail,.109,flux,alpha,1,14)
    for(let n=0;n<4;n++){
     const u=(phase*2.6+n*.25)%1
     const point=rail(u)
     shard(point,.18+.12*u,sign*(spin+u*3),steel,alpha,.29,iron,hot)
     line(rail(max(0,u-.13)),point,.043,hot,alpha)
    }
   }
   const flash=sin(PI*max(0,min(1,(s.age/s.life-.28)/.32)))
   for(let n=0;n<3;n++)arc(tip,(.14+n*.105+.21*flash)*size,spin+n*2,4.4,.068,flux,alpha)
   if(flash>.01)for(let j=0;j<8;j++){
    const b=TAU*j/8+spin
    path(4,t=>add(tip,t*cos(b)*.63,t*sin(b)*.63),.077,hot,flash,2,8)
   }
   return
  }
  if(s.i===1){
   const center=studio?add(p,0,0,-.34):p
   for(let n=0;n<count;n++){
    const angle=TAU*n/count+spin*.57
    const bar=u=>{
     const r=.36+sin(PI*u)*(.88+.17*cos(spin))
     return add(center,r*cos(angle),2.64*(u-.5),r*sin(angle))
    }
    const strength=studio&&sin(angle)>.38?.22:1
    path(18,bar,n%2?.055:.093,iron,alpha*strength,1)
    path(18,bar,n%2?.039:.068,flux,alpha*strength,1,8)
    const q=bar(.5+.32*sin(angle*3+spin))
    shard(q,.23,angle,steel,alpha*strength,.53,iron,hot)
   }
   for(const sign of [-1,1]){
    const pin=add(center,0,sign*1.27)
    loop(pin,.43,.046,hot,alpha,.19,1)
    bolt(poles[sign>0?1:0],pin,.13,flux,alpha,sign,8)
   }
   return
  }
  if(s.i===2){
   for(const sign of [-1,1]){
    const track=u=>add(p,sign*(.37+1.53*(1-u)**2),-1.19+.36*u+.17*sin(u*PI),(.63-u)*(studio?2.4:6))
    path(18,track,.12,iron,alpha,1)
    path(18,track,.117,flux,alpha,1,14)
    for(let n=0;n<6;n++){
     const u=(phase*1.6+n/6)%1
     shard(track(u),.21,sign*.8,steel,alpha*sin(u*PI),.62,iron,hot)
    }
   }
   return
  }
  // Two opposed metal shells buckle on the two scheduled compression hits.
  const seconds=phase*1.66
  const collapse=max(0,1-abs(seconds-.58)/.31,1-abs(seconds-1.16)/.31)
  const center=studio?add(p,0,.12,-.69):[0,1.43,max(-16,aim[2])]
  const radius=(studio?1.57:3.58)*(1-.69*collapse)
  if(!studio){
   for(const side of [-1,1]){
    const sweep=u=>{
     const angle=u*PI+spin*.63
     const width=(1.45+2.28*u)*(1-.49*collapse*u)
     return add(mid(p,center,u),side*width,.32+sin(angle)*1.37,0)
    }
    path(18,sweep,.21,iron,alpha,1)
    path(18,sweep,.086,flux,alpha,1,8)
    for(let j=0;j<(low?4:8);j++){
     const u=(phase*1.84+j*.125)%1
     shard(sweep(u),(.17+.28*u)*sin(PI*u),side*(spin+u),steel,alpha,.57,iron,hot)
    }
   }
  }
  for(let n=0;n<count;n++){
   const angle=n*TAU/count+spin*.64
   const sign=n%2?1:-1
   const point=u=>add(center,radius*cos(angle+u),radius*sin(angle+u)*.78,sign*.58*size*sin(u*3+spin))
   const plate=point(0)
   shard(plate,size*(.27+.13*collapse),angle+PI/2,steel,alpha,.6,iron,hot)
   path(8,u=>point(-u*.44),.084*size,flux,alpha,1,8)
   if(n%3===0)bolt(poles[n%2],plate,.21,flux,alpha,n,9,iron,1.38)
  }
  for(const sign of [-1,1]){
   arc(center,radius*1.06,sign*spin,4.9,.056*size,hot,alpha,.84,sign*.61)
   if(sign>0&&collapse>.08)loop(center,(1.6-collapse)*size,.14*collapse,flux,alpha,.21,1)
  }
 }
 return function render({s,f,p,ground,aim,hand,studio,low}){
  // Keep the target stable while the temporary vector pool wraps.
  aim=aim.slice()
  const {id,i}=s,k=sin(PI*f),alpha=min(1,f*8,(1-f)*4),a=f*TAU
  if(i===3&&id===7){
   const center=studio?add(p,0,.15,-.83):aim,r=1.15+.32*k
   const front=add(center,0,0,.39*r),back=add(center,0,0,-.39*r)
   const edge=b=>add(center,r*cos(b),r*sin(b),.24*r*sin(b))
   for(let j=0;j<24;j++){
    const angle=j*TAU/24,next=angle+TAU/24
    const l=edge(angle),right=edge(next)
    tri(front,l,right,ink,alpha)
    tri(back,right,l,0x150b18,alpha)
    const flame=add(center,cos(angle)*(r+.2+.2*sin(a*3+j)),sin(angle)*(r+.2+.2*sin(a*3+j)),r*(.24*sin(angle)+.18*cos(4*angle-a)))
    shard(flame,.17+.1*k,angle+a,0xff8a0d,alpha,.25,0x661b05,0xffc03c)
   }
   loop(center,r,.065,0xffa11a,alpha,1,.24)
   for(const side of [-1,1]){
    path(28,u=>{
     const b=a*side+TAU*u
     return add(center,1.06*r*cos(b),r*sin(b),r*(.24*sin(b)+side*.43*cos(b)))
    },.043,side<0?0xff6b05:0xffd86a,alpha,1,14)
   }
   for(let j=0;j<(low?5:10);j++){
    const angle=j*2.4+a,q=add(center,cos(angle)*(r+.5),sin(angle)*(r+.5),.12)
    shard(q,.19,angle,0xffcb4d,alpha,.2,0xb95508,0xffe28a)
   }
   return true
  }
  if(i===1&&id===11){
   for(const side of [-1,1]){
    const wrist=hand(side>0?1:0),base=add(p,side*.21,-1.06,0)
    const chain=t=>add(mid(base,wrist,t),side*(.37+.21*k)*sin(PI*t),
     -.17*sin(PI*t),.39*sin(PI*t))
    hellChain(chain,low?8:11,k)
    mist(add(wrist,0,.19,0),.23,0xff543a,alpha,.47,24)
   }
   return true
  }
  if(i===3&&id===11){
   const center=studio?add(p,0,.06,-.57):aim
   const ignite=min(1,max(0,(f-.14)*4.9))
   const radius=(studio?1.33:1.92)*(.45+.55*ignite)
   for(const side of [-1,1]){
    const jaw=t=>add(center,side*radius*(.29+.67*sin(PI*t)),radius*(1.7*t-.83),-.16*sin(PI*t))
    hellChain(jaw,low?10:15,k)
    path(18,jaw,.15,0x871504,alpha,1)
    path(18,jaw,.072,0xff7300,alpha,1,8)
    for(let j=0;j<(low?5:9);j++){
     const v=(j+.5)/(low?5:9),anchor=jaw(v)
     const height=radius*(.19+.24*v+.12*sin(29*f+7*j))
     mist(add(anchor,.12*side,height*.47,0),radius*.22,0xff4800+j*23,.89*alpha*ignite,height,24)
    }
    const eye=add(center,side*radius*.57,.24*radius,.01)
    const edge=add(eye,side*.39*radius,.17*radius,0)
    tri(eye,edge,add(eye,side*.13,-.12),0xff4800,alpha)
    line(eye,edge,.052,0xffefa1,alpha)
   }
   // The sentence burns at the victim, rather than a beam from the rider's eyes.
   for(let j=0;j<(low?8:16);j++){
    const angle=j*2.4,q=add(center,cos(angle)*.62,-.7+((f+j*.17)%1)*1.65,sin(angle)*.3)
    shard(q,.16+.08*k,angle+a,0xff4b08,alpha,.27,0x480b02,0xffa220)
    if(j%2===0)arc(add(center,0,-.45+j*.06),.58,a+j,4.4,.04,0x84452a,alpha,.14,.7)
   }
   return true
  }
  if(id===16){
   magneticCast(s,p,aim,hand,studio,low,alpha)
   return true
  }
  if(i===3&&id===15){
   const target=studio?add(p,0,.11,-.74):aim
   const count=low?10:14,span=TAU/count
   const open=1-(1-min(1,f*2.7))**3
   const cinch=max(0,min(1,(f-.43)*3.7))
   const scale=(studio?1.92:2.68)*open*(1-.21*cinch)
   const webPoint=(angle,r)=>add(target,cos(angle)*scale*r,sin(angle)*scale*r*.89,
    (studio?-1:1)*(.72*cinch*(1-r)+.16*sin(angle*3)*r))
   for(let j=0;j<count;j++){
    const angle=j*span+.12*sin(a)
    const outer=webPoint(angle,1.1)
    line(target,outer,.019,0xceeeff,alpha)
    for(let n=1;n<=4;n++){
     const r=n*.25,age=min(1,max(0,(f-.05*n)*7))
     if(!age)continue
     const strand=t=>webPoint(angle+span*t*age,r*(1-(.21-.13*cinch)*sin(PI*t*age)))
     path(6,strand,n===4?.03:.016,n===4?0xffcf5b:0xc0efff,alpha*age)
    }
    if(j%2===0)shard(outer,.139*open,angle,0xffbe3a,alpha,.31,0x912b10,0xfffef2)
   }
   for(const side of [-1,1]){
    const wrist=hand(side>0?1:0)
    const anchor=webPoint(side>0?.23:PI-.23,.9)
    path(16,t=>add(mid(wrist,anchor,t),0,-.41*sin(PI*t)*(1-cinch),0),.039,0xe7fbff,alpha)
   }
   return false
  }
  if(id===5){
   if(s.dark){
    const center=add(p,0,.35,-.67)
    // Pure pitch-black volume with haunted deep-purple tendrils and demonic broken-arc mandalas.
    for(let j=0;j<(low?4:8);j++){
     const angle=j*TAU/8-a*.4,r=.7+1.05*k
     const q=add(center,cos(angle)*r,sin(angle)*r*.9)
     mist(q,.48+k*.27,0x060012,alpha,.76,18)
     const curve=v=>add(mid(hand(j%2),q,v),.23*sin(v*11+a+j),.23*sin(v*7-a))
     path(low?8:14,curve,.32,ink,alpha,2)
     path(low?8:14,v=>add(curve(v),0,.015,.025),.135,j%2?violet:deepPurple,alpha,2,8)
     path(low?8:14,v=>add(curve(v),0,.02,.03),.048,ghost,alpha*.94,2,8)
    }
    seal(center,1.25+.3*k,-a*.5,alpha*.9,low,true)
    return false
   }
   if(i<3){
    strangeCast(s,f,p,aim,hand,studio,low)
    return i===1
   }
   watoomb(s,p,hand,studio,low)
   return true
  }
  if(id===4&&i===3){
   const center=studio?add(p,0,.35,-.35):aim
   for(let j=0;j<(low?4:9);j++){
    const angle=j*2.4+a,top=add(center,cos(angle)*1.6,2.7+sin(j),sin(angle)*.6)
    mist(top,.62,0x301604,alpha,.45,3)
    const flash=sin(PI*max(0,min(1,(f-.12-j*.062)/.17)))
    if(flash>.01)bolt(top,add(center,1.45*(j%2?1:-1),-1.1,sin(angle)),.25,0xffc512,flash,j,12,0x8f4104,.68)
   }
  }
  if(id===13){
   const center=i===0?hand(0):ground
   for(let j=0;j<(low?4:8);j++){
    const angle=j*TAU/8+a,end=add(center,cos(angle)*(1.2+k),sin(angle)*.8,-.3)
    const curve=v=>add(mid(center,end,v),.2*sin(v*9+a+j)*sin(PI*v),.22*cos(v*11-a)*sin(PI*v))
    path(low?8:16,curve,.13*(.5+k),ink,alpha,2)
    path(low?8:16,v=>add(curve(v),.018,.02,.03),.022,0xa80d2b,alpha,2)
   }
  }
  if(i===1&&[1,4,6,8,9,11,12,14,19].includes(id)){
   // Replace inherited force bubbles with each hero's physical defense silhouette.
   if(id===9){
    for(const side of [-1,1])for(let j=0;j<5;j++)line(add(hand(side>0?1:0),side*.16,j*.12),add(hand(side>0?1:0),side*.27,j*.12+.07),.045,0xd0dbe5,alpha)
   }else if(id===19){
    for(let j=0;j<(low?8:16);j++){
     const v=min(1,f*2+j*.02),angle=j*2.4
     const q=add(p,cos(angle)*(.2+(1-v)),sin(angle)*(.3+(1-v)),.18)
     shard(q,.09+j%3*.02,angle+f,0x808794,alpha,.65,0x252734,0xff1737)
     if(j%2===0)line(q,add(p,0,-.05,.22),.016,0xff2236,alpha)
    }
   }else if(id===14){
    for(let j=0;j<(low?5:10);j++){
     const angle=j*2.4,start=add(p,cos(angle)*.85,sin(angle)*.8,-.12)
     const curve=v=>add(mid(start,p,v),.17*sin(v*13+a+j),.12*sin(v*11-a+j))
     path(low?8:16,curve,.13,ink,alpha,2)
     path(low?8:16,v=>add(curve(v),.015,.022,.027),.025,0xb5b6c4,alpha,2)
    }
   }else if(id===12){
    for(let j=0;j<7;j++)arc(add(p,0,-.64+j*.17),.34,a+j*.44,3.7,.075,0xc7d8e6,alpha,.15,.5)
    arc(add(p,0,.98,-.2),.28,-.5,4.5,.055,0xe3edff,alpha)
   }else if(id===6){
    for(let j=0;j<(low?7:14);j++){
     const q=studio?add(p,1.1+cos(j)*.4,sin(j*2.4)*.5,.4):add(aim,cos(j)*.7,sin(j)*.7)
     shard(q,.12*(1-f)+.03,j+a,0xf3492c,alpha,.65,0x421240,0xffa944)
     line(q,add(q,.2*sin(a+j),.22),.025,0xd14174,alpha)
    }
   }else if(id===8){
    for(const side of [-1,1]){
     const q=add(p,side*(.3+.65*k),.1,-.25)
     for(let j=0;j<5;j++)line(add(q,0,-.6+j*.25),add(q,side*.21,-.55+j*.25),.09,0x744bb1,alpha*(1-f))
     arc(q,.4,a*side,4.8,.024,0xcaa0ff,alpha)
    }
   }else if(id===4){
    for(let j=0;j<4;j++)arc(hand(0),.3+j*.12,a+j,4.8,.045,0xffdf86,alpha)
   }else{
    const color=0xa62aff
    for(let j=0;j<(low?5:9);j++){
     const q=add(p,cos(j*2.4+a)*.54,-.8+((f+j*.13)%1)*1.75)
     line(q,add(q,.1*sin(j),.18),.035,color,alpha)
    }
   }
   return false
  }
  return false
 }
}
