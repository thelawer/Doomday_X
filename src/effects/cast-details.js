const {sin,cos,PI,max,min,abs}=Math
const green=0x56ed90,tau=2*PI,white=0xfffbef,ice=0x6fddff,red=0xff3931,amber=0xffaf32,ink=0x120d24
const sides=[-1,1],clamp=x=>max(0,min(1,x)),pulse=x=>sin(PI*clamp(x))
const ease=x=>1-(1-clamp(x))**3
const spectrum=[0xff4944,0xffb436,0x92f773,0x28cfff,0x905aff,0xee69ff]

// Local construction, independent of the camera. Only contact marks use road coordinates.
export function castDetails(draw){
 const {add,mid,pol,path,line,loop,arc,glint,tri,shard,cell,crest,bolt,seal}=draw
 function crescent(center,r,angle,col,opacity){
  const point=(u,w)=>pol(center,r*(1-w*pulse(u)),angle+(u-.5)*3.56)
  for(let j=0;j<12;j++){
   const u=j/12,v=(j+1)/12
   const a=point(u,0),b=point(v,0),c=point(u,.37),d=point(v,.37)
   tri(a,b,c,col,opacity*.84);tri(c,b,d,ice,opacity*.48)
  }
  path(15,u=>point(u,0),.048,col,opacity,1)
 }
 function strike(s,f,road,low){
  if(!s.contacts?.length)return
  const {id,c}=s
  const elapsed=road-s.road
  for(const {x,z,row} of s.contacts){
   const depth=z+elapsed
   if(depth>1.2||depth< -60)continue
   const age=clamp((f-.301-min(5,row)*.043)*2.67),alpha=pulse(age)
   if(alpha<.01)continue
   const size=min(2.3,.67-depth*.033),r=size*(.17+.65*ease(age))
   const center=[x,.79,depth]
   if(s.abyss){
    for(let j=0;j<(low?4:9);j++){
     const b=j*2.4+row,edge=pol(center,size*(1-age),b)
     path(9,u=>add(mid(edge,center,u),.12*sin(b+7*u)*pulse(u),.19*pulse(u)),.18*size,0x010101,alpha,2)
    }
    continue
   }
   // Give each struck row a readable leading edge and a trailing fragment.
   if(!low&&age<.69){
    const snap=pulse(age/.69)
    glint(center,r*.97,white,snap,.21+row*.73)
    for(const side of sides){
     const angle=side*PI/2+.56*row
     arc(center,r*1.12,angle-1.22,2.31,.061*size,c,snap,.78,.39)
    }
   }
   if(id===1){
    for(let j=-1;j<=1;j++){
     const offset=add(center,.21*j,.07*j)
     path(6,u=>add(offset,(u-.5)*r,-(u-.5)*r*1.8+.16*pulse(u)),.086,c,alpha,1)
    }
    loop(center,r*.92,.042,0xc989ff,alpha*.9)
   }else if(id===17||id===13){
    for(let j=-1;j<=1;j++){
     const offset=add(center,.21*j,.07*j)
     path(6,u=>add(offset,(u-.5)*r,-(u-.5)*r*1.8+.16*pulse(u)),.078,id===17?white:c,alpha,1)
    }
   }else if(id===3||id===9){
    for(let j=0;j<(low?4:7);j++){
     const p=pol([x,.1,depth],r,j*2.4,.05,1)
     shard(add(p,0,r*alpha*.48),.18*r,j+age*4,0x67584b,alpha,.72)
     line([x,.08,depth],p,.065,c,alpha)
    }
   }else if(id===15){
    loop(center,r*.88,.032,white,alpha*.85)
    for(let j=0;j<6;j++){
     const b=j*PI/3
     line(center,pol(center,r,b),.04,white,alpha)
     path(5,u=>pol(center,r*(.94-.23*pulse(u)),b+u*PI/3),.045,amber,alpha)
    }
   }else if(id===12)crescent(center,r,-age*PI,white,alpha)
   else if(id===4||id===8){
    bolt(add(center,-.22,1.9*size),center,.24,c,alpha,row,9,id===4?0x8f4104:undefined)
    bolt(add(center,.36,1.65*size),center,.12,id===4?amber:white,alpha*.9,row+3,7,id===4?0x8f4104:undefined)
    loop(center,r*.82,.04,c,alpha*.8)
   }else if(id===5){
    // Lightweight fiery MCU contact seal: broken burnt-orange outer arc, bright amber ring & core sparks.
    arc(center,r*1.12,age*2,PI*1.72,.034,0xff4400,alpha*.92,0,1)
    loop(center,r*.88,.02,0xffb838,alpha*.94,0,1)
    for(let j=0;j<4;j++){
     const b=j*PI/2+age*1.1
     line(pol(center,r*.78,b,0,1),pol(center,r*.78,b+PI/2,0,1),.018,j%2?0xfff2ba:0xff7b00,alpha*.88)
    }
   }else if(id===18)cell(center,r,age,c,alpha,.13)
   else{
    for(let j=0;j<(low?4:6);j++){
     const angle=j*2.4+age*.34
     const edge=pol(center,r,angle)
     line(mid(center,edge,.43),edge,.08,j%2?c:white,alpha)
    }
   }
  }
 }
 return function render(s,p,ground,aim,hand,foot,chest,head,f,road,small,quiet,studio,hammer){
  const {id,i,c,key}=s
  const lead=pulse(f/.38),release=ease((f-.2)/.37),fade=1-clamp((f-.54)/.46)
  const k=pulse(f),a=f*tau,opacity=k*fade
  if(!studio)strike(s,f,road,small)
  if(quiet||k<.015)return
  const target=aim
  const rear=studio?-.48:.28
  const count=small?4:7
  const h=hand(id===4||id===11||id===13?0:1)
  const impact=mid(h,target,release)
  const both=fn=>{for(const side of sides)fn(side,hand(side>0?1:0))}
  const volley=(from,to,tint,spread,n=count)=>{
   for(let j=0;j<n;j++){
    const t=clamp((f-.11-.042*j)*2.3),b=j*2.4
    const point=u=>pol(mid(from,to,u),spread*pulse(u),b+u*PI,.74,.5)
    const v=point(t)
    path(10,u=>point(max(0,t-.31*u)),.055,tint,pulse(t),2)
    shard(v,.147*pulse(t),b+t*4,tint,pulse(t),.44)
   }
  }
  const orbit=(center,r,num,tint,tilt=1)=>{
   for(let j=0;j<num;j++){
    const b=tau*j/num+a
    const v=pol(center,r,b,tilt,.54)
    shard(v,.115*k,b+PI/2,tint,opacity,.38)
    arc(center,r,b-.54,.52,.039,tint,opacity,tilt,.54)
   }
  }
  const wake=(from,side,tint,length=1.45)=>{
   path(16,u=>add(from,side*(.22*u+.084*sin(8*u+a)*u),.24*u*u,rear*u*length),.098,tint,opacity,2)
  }
  const crash=(center,span,tint)=>{
   for(let j=0;j<count;j++){
    const b=tau*j/count
    const u=clamp((f-.24-.032*(j%3))*1.83)
    const pos=pol(center,span*ease(u),b,.063,.88)
    const tip=add(pos,0,span*(.31+.14*sin(j*9))*pulse(u))
    shard(tip,.22*pulse(u),b+u*4,0x756864,pulse(u),.62)
    line(pos,tip,.043,tint,pulse(u))
   }
  }
  const attract=(to,tint)=>{
   for(let j=0;j<count;j++){
    const u=clamp(f*1.58-j*.069),b=j*2.4+a
    const pos=pol(to,1.16*(1-u),b,.83,.49)
    glint(pos,.12,tint,pulse(u),b)
    arc(to,1.16*(1-u),b-.54,.54,.034,tint,pulse(u),.83,.49)
   }
  }
  // A short contact accent followed by slower debris keeps the pose legible.
  const hit=clamp((f-(id===3?.325:.27))/.32),force=pulse(hit)
  // Draw incoming energy at the casting joint, then a short fan along the
  // strike direction. Leave the centre of the silhouette clear between beats.
  const loaded=clamp((f-.035)/.288),shock=clamp((f-.318)/.272)
  const heavy=id===3||id===9||id===14
  const radius=i===3?1.08:heavy?.83:.64
  const origin=id===3&&i===0?mid(hand(0),hand(1),.5):hammer||h
  if(loaded>0&&loaded<1){
   for(let j=0;j<count;j++){
    const angle=j*tau/count+loaded*(heavy?.14:.62)
    const r=radius*(1.1-.96*loaded)
    const center=i===1?chest:i===2?foot(j%2?1:-1):origin
    const point=u=>pol(center,r+.35*radius*u,angle+u*(heavy?0:.23),.89,.43)
    path(5,point,.032,j%3?c:white,pulse(loaded)*.84,2)
   }
  }
  if(shock>0&&shock<1){
   const impact=i===1?chest:i===2||heavy&&i===3?ground:origin
   const intensity=pulse(shock)**2
   const flat=i===2||heavy&&i===3
   const size=radius*(flat?1.65:1)
   if(i!==1){
    const n=small?5:i===3?14:9
    for(let j=0;j<n;j++){
     const angle=j*2.4+.42*id
     const r=size*(.43+.49*ease(shock))*(1+.32*sin(j*41))
     const point=u=>pol(impact,r*u,angle,flat?.11:.84,flat?1:.35)
     const base=point(.65+.19*shock),tip=point(1.32)
     const shoulder=pol(impact,r*.82,angle+.062,flat?.11:.84,flat?1:.35)
     tri(base,shoulder,tip,j%3?c:white,.54*intensity)
     line(base,tip,.03,j%3?c:white,.97*intensity)
    }
    glint(impact,.49*size,white,intensity,.135)
   }else{
    for(const side of sides)arc(impact,.53+.41*ease(shock),side*PI/2-.92,1.9,.04,c,intensity,.56,.62)
   }
  }
  const sparks=(v,r,tint,n,gravity=0)=>{
   for(let j=0;j<n;j++){
    const angle=j*2.4+.6,scale=r*(.69+.29*cos(j*32))
    const u=clamp((f-.26-.018*(j%4))*2.28)
    if(!u||u===1)continue
    const point=q=>add(pol(v,scale*ease(q),angle,.92,.45),0,-gravity*q*q)
    line(point(max(0,u-.14)),point(u),.024+.027*(j%3),j%4?tint:white,pulse(u))
   }
  }
  if(i===3&&force>.01){
   const radius=.43+(id===3||id===9?2.07:1.41)*ease(hit)
   const center=add(ground,0,.042)
   for(const side of sides)arc(center,radius,side*PI/2+a*.17,2.88,.085,c,force,.09,1)
  }
  switch(id){
   case 0:
    if(i===0){
     for(let j=-1;j<=1;j++)arc(h,.39+j*.052,a*2,3.5,.06,[red,white,ice][j+1],lead,.84,.41)
     glint(h,.28*lead,ice,lead)
    }else if(i===1){
     for(let j=0;j<5;j++){
      const b=j*tau/5-PI/2
      line(pol(h,.21,b),pol(h,.46,b),.064,0x0b1730,lead)
      line(pol(h,.21,b),pol(h,.46,b),.034,white,lead)
     }
     crest(h,.25*k,5,PI/2,white,k)
    }else if(i===2)both((side,palm)=>{wake(palm,side,red,2.6);wake(foot(side),side,ice,2)})
    else{
     const center=add(chest,0,.18,rear*1.6)
     crest(center,1.22*release,5,PI/2,0x09162e,opacity*.78)
     crest(center,1.15*release,5,PI/2,white,opacity*.8)
     for(let j=0;j<3;j++)arc(center,1.16+.08*j,-a,5.4,.072,[red,white,ice][j],opacity)
    }
    break
   case 1:
    if(i===0||i===3){
     for(const side of sides)for(let j=-1;j<=1;j++){
      const u=clamp((f-.135-(side>0?.085:0))*3.7)
      const slash=q=>add(p,side*(1.25-2.11*q)+.118*j,.71-1.46*q+.28*pulse(q)+.086*j,.58+.22*pulse(q))
      const cut=q=>slash(u*(1-.78*q))
      path(14,cut,.14,ink,force*.88,2)
      path(14,cut,.095,0x9222ff,force,2)
      path(14,cut,.03,0xffdbff,k,2)
      if(j===0)sparks(slash(u),.46,0xc989ff,count)
     }
    }
    if(i===1){
     for(const side of sides)for(let j=0;j<3;j++){
      const source=add(chest,side*(1.45-.19*j),.65-j*.68,-.1)
      path(13,u=>add(mid(source,chest,release*u),0,.21*pulse(u),.41*pulse(u)),.086,0xc177ff,k,1)
     }
     glint(chest,.57,0xe18aff,force,a)
    }
    if(i===2){
     both((side,palm)=>{
      for(let j=-1;j<=1;j++){
       const trail=u=>add(palm,side*(.98*u+.068*j),.43*u+.41*pulse(u)+.094*j,rear*u*2.8)
       path(18,trail,.108,0x9e34ff,k,2)
       path(18,trail,.027,white,k,2)
      }
     })
     for(const side of sides){
      const at=u=>add(foot(side),side*(.12+.43*u),-.83*u-.31*pulse(u),rear*3*u)
      path(18,at,.19,0x8e39db,k,2);path(18,at,.044,white,k,2)
     }
     crash(ground,1.24,0xa961ff)
    }
    if(i===0||i===2)both((side,palm)=>{
     for(let j=-1;j<=1;j++)path(14,u=>add(palm,side*u*(i===2?.41:.83),.087*j-.74*u+.26*pulse(u),rear*u*2),.038,0xc87bff,k,2)
    })
    else for(let j=0;j<8;j++){
     const d=i===1?1-release:release,b=j*PI/4
     const v=pol(chest,.22+1.21*d,b,.74,.47)
     cell(v,.135*k,b,c,opacity,.26)
     line(v,pol(chest,.22+1.06*d,b,.74,.47),.054,0xe2adff,k)
    }
    break
   case 2:
    if(i===1)both((side,palm)=>{
     for(let j=0;j<5;j++){
      const u=clamp(2*f-j*.17)
      cell(mid(palm,chest,u),.125,j*.4,ice,pulse(u),.5)
     }
    })
    else if(i===2)both((side,palm)=>{
     for(const v of [foot(side),palm]){
      const tail=add(v,side*.052,-.63*k,rear*1.4)
      line(v,tail,.196,ice,k);line(v,mid(v,tail,.69),.077,white,k)
      arc(tail,.115,a,5,.04,amber,k,.34,.83)
     }
    })
    else{
     const origin=i===3?chest:h
     for(let j=0;j<4;j++){
      const u=clamp((f-.16)*2.1-j*.13)
      seal(mid(origin,target,u),(.12+.22*u)*(i===3?1.76:1),a+j,6,0x08192a,pulse(u)*.82)
      seal(mid(origin,target,u),(.10+.20*u)*(i===3?1.68:1),a+j,6,ice,pulse(u))
     }
    }
    break
   case 3:
    if(i===0){
     const fist=mid(hand(0),hand(1),.5)
     for(let j=0;j<3;j++){
      const reach=hit*(.94+j*.47)
      loop(add(fist,0,0,(studio?1:-1)*reach*.42),reach+.11,.039,j===1?white:0xaff070,force*.44)
     }
     glint(fist,.64,white,force,a)
     sparks(fist,1.32,0xb8ff3e,count*2,.71)
     for(let j=0;j<3;j++){
      arc(fist,.15+hit*(.48+j*.17),j*2.09+a,1.82,.15,0x142909,force*.9)
      arc(fist,.15+hit*(.45+j*.17),j*2.09+a,1.82,.088,c,force)
     }
    }
    if(i===1)both((side,palm)=>{
     for(let j=0;j<4;j++){
      const q=pol(palm,.32,a+j*1.57)
      path(11,u=>add(mid(q,chest,u),0,.38*pulse(u),.19*pulse(u)),.095,0x142b08,k*.85,2)
      path(11,u=>add(mid(q,chest,u),0,.38*pulse(u),.19*pulse(u)),.052,0xc6ff50,k,1)
     }
    })
    if(i===2||i===3){
     for(let j=0;j<count*2;j++){
      const b=j*2.4,r=(i===3?1.86:1.35)*ease(hit)
      const at=u=>pol(ground,u*r,b+.096*sin(15*u+j),.034,1)
      path(13,at,.092,0x182b0c,force*.92,2)
      path(13,at,.046,0xbaff3c,force,2)
      const v=add(at(.72),0,force*(.31+.33*abs(sin(j*21))))
      shard(v,.24*k,b+a,0x332b22,opacity,.84,0x8c7758)
     }
    }
    if(i===1)attract(chest,0xb8ff60)
    else if(i===2){both(side=>wake(foot(side),side,0x94d638));crash(ground,1.25,c)}
    else{
     both((side,palm)=>arc(palm,.33*lead,side*a,4.3,.1,c,lead))
     if(i===3)crash(studio?ground:[aim[0],.096,aim[2]],2.62,0xa8f240)
    }
    break
   case 4:
    if(i!==2){
     const conductor=hammer||add(h,0,.15)
     const sky=add(conductor,.41,2.53,rear)
     bolt(sky,conductor,.23,0xffc414,k,3,19,0x8f4104)
     bolt(sky,conductor,.073,0xffde53,force,3,19,0x8f4104)
     sparks(conductor,.88,amber,count*2,.36)
     if(i===1||i===3)both((side,palm)=>{
      const end=add(ground,side*(.78+.46*hit),.04)
      bolt(palm,end,.16,amber,k,side+6,14,0x8f4104)
      sparks(end,.62,0xffde53,count)
     })
    }
    if(i===0||i===3){
     const end=i===0?h:target
     for(const side of sides)bolt(add(end,side*(.45+release),i===3?3.8:1.1,-.15),end,.18,amber,i===0?lead:k,side,14,0x8f4104)
    }else if(i===1)orbit(chest,.76,5,amber,.87)
    else for(let j=0;j<6;j++){
     const v=pol(ground,.6,j*PI/3,.09,1)
     path(14,u=>add(v,.22*sin(j+a+u*3),u*3.07,rear*u),.081,j%2?amber:0xffdb37,opacity,1)
    }
    break
   case 5:
    both((side,palm)=>{
     const radius=(i===1?.56:i===2?.34:.42)*k
     const focus=add(palm,0,0,studio?.14:-.15)
     for(let j=0;j<count;j++){
      const b=side*a+j*2.4,u=(j*.37+f*2)%1
      const q=pol(focus,radius+.34*u,b)
      line(q,add(q,-side*sin(b)*.11,.11*cos(b)-.09*u),.024,j%3?0xff7b00:0xfff2ba,k*pulse(u))
     }
    })
    if(i===2)for(const side of sides)sparks(add(p,.86*side,0),1.13,0xff7b00,count*2,.78)
    if(i===0)break
    if(i===1){
     const molten=0xff5a00,solar=0xff961e,coreCol=0xfff2ba
     for(let j=0;j<6;j++){
      const b=j*PI/3-a*.7,pt=pol(chest,.9*k,b,1,.08),rc=pol(chest,.64*k,b+.26,1,.09)
      line(pol(chest,.72*k,b-.15,1,.08),pt,.028,coreCol,opacity*.9)
      line(pol(rc,.08*k,b+1.57),pol(rc,-.08*k,b+1.57),.022,solar,opacity*.92)
      if(j%2===0)line(rc,pol(rc,.07*k,b-.9),.02,molten,opacity*.88)
      const q=(f*1.8+j/6)%1,liftPt=pol(add(p,0,-.55+q*1.9),(.55+.25*sin(q*PI))*k,b+q*2.2,.82,.45)
      line(add(liftPt,-.055,0),add(liftPt,.055,0),.022,coreCol,opacity*sin(q*PI))
      line(add(liftPt,0,-.055),add(liftPt,0,.055),.022,solar,opacity*sin(q*PI))
     }
     for(const side of sides){
      arc(add(p,side*.46,-.22),(.75+.2*k),.2*side+PI*.5,1.8,.038,molten,opacity*.82,.7,.35)
     }
    }else if(i===2){
     for(const side of sides){
      const v=add(p,side*.84,0,side*.41)
      arc(v,.8*k,side*a,5.6,.078,0xff4800,k,1.41)
      arc(v,.76*k,side*a+1.2,4.4,.032,0xfff0b0,k,1.41)
      for(let j=0;j<count;j++){const b=j*2.4+a;line(pol(v,.8*k,b,1.41),pol(v,1.02*k,b-.12,1.41),.034,j%2?0xff7b00:0xff3c00,k)}
     }
    }else{
     for(const side of sides){
      const palm=hand(side>0?1:0)
      arc(palm,.46*k,a*side,4.9,.036,0xff880e,k)
      arc(palm,.38*k,-a*side*1.3,3.8,.018,0xfff2ba,k)
     }
    }
    break
   case 6:
    if(i===0)attract(h,0xae50ff)
    if(i===1)for(let j=-4;j<=4;j++){
     const v=add(chest,.28*sin(j+a),.128*j,rear)
     line(add(v,-.67*k),add(v,.67*k),.052,red,opacity)
    }
    if(i===2)both((side,palm)=>seal(palm,.38,side*a,12,side<0?ice:0x2bff99,k))
    if(i===3)for(let j=0;j<6;j++){
     const b=j*tau/6+a,q=pol(h,.67*(1-release),b)
     path(12,u=>pol(mid(q,impact,u),.19*pulse(u),b+tau*u),.084,spectrum[j],k,1)
     glint(q,.19,spectrum[j],k,b)
    }
    break
   case 7:
    if(i===0){shard(impact,.52*k,Math.atan2(target[1]-h[1],target[0]-h[0]),0x240b05,k,.14,amber);shard(impact,.44*k,Math.atan2(target[1]-h[1],target[0]-h[0]),amber,k,.12,white)}
    if(i===1)attract(chest,amber)
    if(i===2)both((side,palm)=>wake(palm,side,amber,2.8))
    if(i===3)orbit(add(p,0,.21,rear),1.39,9,amber)
    break
   case 8:
    if(i===0){bolt(h,impact,.145,0x14082b,k,3,11);bolt(h,impact,.09,c,k,3,11)}
    if(i===1)both((side,palm)=>{cell(palm,.44*k,side*a,0x180b33,k,.45);cell(palm,.38*k,side*a,ice,k,.13)})
    if(i===2)both((side,palm)=>{wake(palm,side,c,3);wake(foot(side),side,ice)})
    if(i===3)for(let j=-1;j<=1;j++){crest(add(target,j*.53,1.6-1.4*release),.27,4,a+j,0x14082b,k);crest(add(target,j*.53,1.6-1.4*release),.22,4,a+j,ice,k)}
    break
   case 9:
    if(i===0)crash(add(ground,.42),1.23,amber)
    if(i===1)both(side=>{
     for(let j=-1;j<=1;j++)cell(add(chest,side*.49,.39*j),.235,0,0x9bbad5,k,.66)
    })
    if(i===2)both((side,palm)=>{wake(palm,side,amber,3.1);crash(foot(side),.64,red)})
    if(i===3)for(let j=0;j<3;j++)crash(add(ground,0,0,-.95*j),.94+.34*j,red)
    break
   case 10:{
    const plasma=0x00bd40,darkInk=0x000000
    if(i===2)both((side,palm)=>{
     const v=foot(side),tip=add(v,.13*side,-1.31*k,rear*1.46)
     line(v,tip,.24,darkInk,k);line(v,mid(v,tip,.82),.11,plasma,k)
     sparks(v,.57,plasma,count,.88)
    })
    if(i===3)both((side,palm)=>{
     const center=add(ground,side*(studio?1.34:2),1.25,-.68)
     path(15,u=>add(mid(palm,center,u),0,.44*pulse(u)),.16,darkInk,force,2)
     path(15,u=>add(mid(palm,center,u),0,.44*pulse(u)),.072,plasma,force,1)
     sparks(center,.91,plasma,count,.62)
    })
    break
   }
   case 11:
    if(i===0){
     const link=u=>add(mid(h,impact,u),.16*sin(9*u+a)*pulse(u),-.43*pulse(u)*(1-release*.8),0)
     for(let j=0;j<12;j++)loop(link(j/11),.068,.031,j%3?amber:j%2?0x1b0704:white,k,j%2?.45:1,j%2?.87:.17)
    }else if(i===1)both((side,palm)=>{for(let j=0;j<3;j++){
     const curl=u=>add(palm,.12*sin(a+7*u+j),u*(.43+.21*j),.14*j)
     path(13,curl,.15,0x190704,k*.85,2);path(13,curl,.085,amber,k,2)
    }})
    else if(i===2)both(side=>{
     const at=u=>add(ground,side*(.21+.12*sin(12*u+a)),.04,rear*u*5)
     path(22,at,.182,0x1a0604,k*.85,2);path(22,at,.13,red,k,2)
     for(let j=0;j<count;j++){const v=at(j/count);line(v,add(v,0,.32*pulse(f+j*.03)),.087,amber,k)}
    })
    else{
     for(const side of sides){
      const eye=add(head,side*.062,.01,0)
      line(eye,mid(eye,target,release),.115,0x1a0604,k*.9);line(eye,mid(eye,target,release),.064,amber,k)
     }
     arc(target,.45+.19*k,a,5.83,.098,red,k)
    }
    break
   case 12:
    if(i===0)both((side,palm)=>{
     for(let j=0;j<3;j++){
      const u=ease((f-.091*j)*1.87)
      const q=add(mid(palm,target,u),side*(j+.5)*.21*pulse(u),.43*pulse(u))
      crescent(q,.205,side*(a*2+j),0x0b132b,k);crescent(q,.178,side*(a*2+j),white,k)
     }
    })
    if(i===1)for(let j=0;j<4;j++){
     const at=u=>pol(add(chest,0,u*.4-.76+.21*j),.47-.16*release,u*tau+a+j,.26,.67)
     path(24,at,.14,0x0c1328,k*.8,2);path(24,at,.086,0xbfc8eb,k,1)
    }
    if(i===2)both((side,palm)=>{crescent(add(palm,side*.19),.35,side*.87,white,k);wake(palm,side,ice,2)})
    if(i===3){crescent(add(p,0,.48,rear*1.9),1.08*k,a*.31,0x0b132a,k);crescent(add(p,0,.48,rear*1.9),1.01*k,a*.31,white,k);crash(ground,1.62,ice)}
    break
   case 13:
    if(i===0)for(let j=0;j<3;j++){
     const r=.48+j*.098
     arc(h,r,a+j*.22,2.9,j===1?.16:.032,j===1?ink:red,k)
    }
    if(i===1)both(side=>{for(let j=0;j<4;j++)path(14,u=>add(chest,side*(.29+.12*sin(u*5+j)),u-.69,rear*.38),.081,j%2?ink:red,k,1)})
    if(i===2)both((side,palm)=>{for(let j=0;j<4;j++)wake(add(palm,side*.19*j,-.08*j),side,j===0?red:ink,2.2)})
    if(i===3)both(side=>{
     const at=u=>add(mid(chest,target,u),side*1.27*sin(u*PI),.52*sin(u*tau+a),-.44*pulse(u))
     path(24,u=>at(release*u),.25,ink,k,3)
     const jaw=at(release)
     for(const d of sides)line(jaw,add(jaw,-side*.34,d*.23*k),.093,red,k)
    })
    break
   case 14:
    if(i===0||i===1){
     both((side,palm)=>{
      const from=i===0?palm:pol(chest,1.07,side*a),to=i===0?impact:chest
      const curl=u=>add(mid(from,to,u),.26*side*sin(7*u+a)*pulse(u),.26*cos(u*7+a)*pulse(u))
      path(26,curl,.16,ink,k,2);path(26,u=>add(curl(u),.038,.03),.028,0xadbfff,k,2)
     })
    }else if(i===2)both((side,palm)=>{
     for(let j=-1;j<=1;j++){
      const at=u=>add(palm,side*u*(1.03+.13*j),.19*j+.42*sin(6*u+a)*pulse(u),rear*3*u)
      path(19,at,.153,ink,k,2)
      path(19,u=>add(at(u),.04),.031,0xd6ebff,k,2)
     }
    })
    else{
     const mouth=add(head,0,-.127,.087),bite=studio?add(p,0,-.63,.68):aim
     const draw=clamp((f-.34)*2.31)
     for(let j=0;j<count;j++){
      const b=j*tau/count
      const at=u=>pol(mid(bite,mouth,u),(.72-.67*u),b+u*3+a,.51,.26)
      path(17,u=>at(u*draw),.121,ink,opacity,1)
      shard(at(draw),.133*k,b,red,pulse(draw),.53)
     }
     sparks(bite,.69,0xf3f6ff,count,.18)
    }
    break
   case 15:
    if(i===0){
     for(let j=0;j<6;j++){
      const edge=pol(impact,.52*release,j*PI/3)
      line(h,edge,.021,white,k)
      path(6,u=>pol(impact,.52*release*(1-.21*pulse(u)),(j+u)*PI/3),.032,white,k)
     }
    }else if(i===1){
     arc(add(p,0,.15,0),.95*k,a*1.4,5.2,.048,red,k,.24,-.18,1)
     for(let j=0;j<9;j++){
      const b=PI*j/8
      path(9,u=>pol(head,.31+.22*u,b+.07*sin(u*13)),.044,j%2?amber:red,k,2)
     }
    }
    else if(i===2)both((side,palm)=>{
     const hook=add(p,side*1.56,2.13,-1.15)
     path(18,u=>add(mid(palm,hook,u),0,-.43*pulse(u)*(1-release)),.052,white,k)
     glint(hook,.19,ice,lead)
    })
    else both(side=>{for(const d of sides){
     const joint=add(chest,1.08*side,.81*d,-.24)
     const tip=add(target,side*(1-release)*.74,.4*d)
     line(joint,tip,.074,amber,k);glint(joint,.23,red,k);glint(tip,.3,ice,k)
    }})
    break
   case 16:
    if(i===0)both((side,palm)=>volley(palm,target,0xc6d8f5,.64))
    if(i===1)for(const side of sides){orbit(chest,.82+side*.067,5,0x140a24,side*.57);orbit(chest,.79+side*.067,5,side<0?0xd347ff:ice,side*.57)}
    if(i===2)orbit(add(ground,0,.14),.81,8,0xc7d5e3,.22)
    if(i===3)for(const side of sides)for(let j=0;j<4;j++){
     const radius=.46+.22*j+.66*release
     path(24,u=>add(chest,side*radius*pulse(u),radius*.71*sin(tau*u),rear*cos(tau*u)),.072,0x140822,k*.85,2)
     path(24,u=>add(chest,side*radius*pulse(u),radius*.71*sin(tau*u),rear*cos(tau*u)),.038,j%2?red:ice,k,1)
    }
    break
   case 17:
    if(i===1){
     for(const side of sides)path(26,u=>add(chest,.153*side*cos(10*u+a),u-.68,.121*side*sin(10*u+a)),.052,green,k,1)
     for(let j=0;j<9;j++){
      const v=add(chest,0,j/9-.68),x=.153*cos(10*j/9+a)
      line(add(v,-x),add(v,x),.022,green,k)
     }
    }else both((side,palm)=>{
     const cut=clamp((f-(side===1?.23:.1))*2.87)
     for(let j=-1;j<=1;j++){
      const start=i===2?palm:add(target,side*.61,.68+j*.136)
      const tip=i===2?add(start,.09*j,-.27,rear*2):add(target,-side*.62,-.68+j*.136)
      path(10,u=>add(mid(start,tip,u*cut),.14*side*pulse(u*cut),0,.09*j),.098,0x1a0704,k*.88,2)
      path(10,u=>add(mid(start,tip,u*cut),.14*side*pulse(u*cut),0,.09*j),.052,i===3?amber:white,k,1)
     }
    })
    break
   case 18:
    if(i===0)both((side,palm)=>volley(palm,target,0x55edb2,.29,2))
    if(i===1||i===2)both(side=>{
     const echo=add(chest,side*(i===1?1.04*release:1.46*(1-release)),0,rear)
     for(let j=0;j<5;j++)arc(add(echo,0,.23*j-.72),.34,side*a,4.9,.042,green,k,.46,.72)
    })
    if(i===3)for(let j=0;j<7;j++){
     const b=j*tau/7
     path(21,u=>pol(add(chest,0,1.91*u-.96,rear),.17+1.06*abs(2*u-1),b+sin(u*5+a)),.047,j%2?amber:green,k,1)
    }
    break
   case 19:
    if(i===0)both((side,palm)=>{
     const v=mid(palm,target,release)
     line(palm,v,.048,red,k)
     for(let j=0;j<3;j++)cell(mid(palm,v,(j+1)/4),.092,side*a,red,k,.06)
    })
    if(i===1)for(let j=0;j<9;j++){
     const u=clamp(f*1.91-.098*j)
     cell(mid(pol(chest,.95,j*2.4),chest,u),.097,a,0xb4bbc9,pulse(u),.76)
    }
    if(i===2)both(side=>{wake(foot(side),side,red,3.1);seal(foot(side),.17,a,6,red,k,.34,.83)})
    if(i===3)for(let j=0;j<6;j++){
     const v=pol(p,1.02,j*tau/6+a*.27)
     cell(v,.15,a,red,k,.71)
     line(v,mid(v,target,release),.07,red,k)
    }
    break
   case 20:{
    const dark=['voidHand','tendrils','shadowRift','voidShift'].includes(key)
    const eclipse=key==='voidShift'||key==='solarDawn'
    const sun=add(chest,0,.09,studio?-1.06:-.86)
    const sunRadius=(eclipse?1.4:i===2?1.15:.94)*(.31+.69*ease(f*3.4))*fade
    const corona=dark?0x252525:0xffd856,night=0x010101,shroud=0x030303
    // Dark eclipse voids out background light; golden form illuminates with crisp corona.
    if(sunRadius>.01){
     const rays=small?18:32
     for(let j=0;j<rays;j++){
      const b=j*tau/rays+a*.16,d=tau/rays
      const l=pol(sun,sunRadius,b),r=pol(sun,sunRadius,b+d)
      if(studio)tri(sun,l,r,dark?0x010103:j%2?0xe44c05:0xff8115,dark?.98*k:.38*k)
      if(!studio&&j%2)continue
      const length=.16+.24*(.5+.5*sin(j*12.8+a*3))+(eclipse?.33*force:0)
      const end=pol(sun,sunRadius+length,b+d*.5)
      tri(l,r,end,dark?0x050505:0xff9729,dark?.76*opacity:.51*opacity)
      if(!dark&&j%3===0)line(l,end,.052,corona,k)
     }
     loop(sun,sunRadius,dark?.18:.125,dark?night:corona,k)
     if(!dark)loop(sun,sunRadius*.97,.034,white,k)
     for(let j=0;j<(small?3:6);j++){
      const b=j*1.047+a*.38
      path(12,u=>pol(sun,sunRadius+.19*pulse(u),b+u*.44,.99,.14),dark?.095:.052,dark?0x090909:amber,opacity,dark?2:1)
     }
    }
    if(dark){
     for(const side of sides){
      const eye=add(head,side*.059,.014,.037)
      glint(eye,.115,dark?0xeefaff:0xffcf45,k)
      for(let j=0;j<(small?2:4);j++){
       const v=add(chest,side*.21,.34-j*.18,rear*.35)
       const at=u=>add(v,side*(u*(1.08+.32*sin(a+j))+.21*sin(8*u+a+j)*pulse(u)),u*(.83-j*.43)+.32*pulse(u)*sin(a*1.6+j+u*6),rear*.81*u)
       path(17,at,.24,night,k,2)
       path(17,u=>add(at(u),0,.048*(1-u)),.024,0x262626,k*.72,2)
      }
     }
    }
    if(key==='solarBeam')both((side,palm)=>{
     const end=studio?add(palm,palm[0]<0?-.89:.89,-.48,.12):aim
     const core=mid(palm,end,release)
     glint(core,.46,white,opacity,a)
     const focus=end
     line(palm,mid(palm,focus,release),.164,amber,k)
     line(palm,mid(palm,focus,release),.048,white,k)
     sparks(core,.69,amber,count)
     loop(palm,.16+.11*lead,.045,amber,k)
     for(let j=0;j<3;j++)path(14,u=>pol(mid(palm,core,u),.11*pulse(u),a+u*7+j*tau/3,.87,.54),.037,amber,opacity)
    })
    if(key==='reconstruct'){
     attract(chest,amber);orbit(chest,.61,4,white,.58)
     for(let j=0;j<count*3;j++){
      const u=clamp(f*1.85-(j%8)*.102),b=j*2.4-a
      const v=add(chest,cos(b)*(1.36-u),1.43*u-1.15+.21*sin(j),sin(b)*(.81-.46*u))
      cell(v,.103,b,amber,pulse(u),.32)
      line(v,add(v,0,-.16),.042,white,pulse(u))
     }
    }
    if(key==='supersonic')both((side,palm)=>{
     wake(palm,side,amber,3);wake(foot(side),side,white,3.7)
     for(let j=0;j<count;j++){
      const v=add(chest,side*(.58+.13*j),.43*sin(j*7+a),rear)
      line(v,add(v,.25*side,-.86-.31*cos(j),rear*2.31),.045,j%2?amber:white,k)
     }
    })
    if(key==='voidShift'||key==='solarDawn'){
     sparks(chest,1.62,dark?0x212121:amber,count*(dark?2:3))
     for(let n=0;n<3;n++){
      const u=clamp(1.81*f-.17*n)
      loop(sun,.22+1.42*(dark?1-u:u),dark?.14:.083,dark?night:white,pulse(u),.93,.26)
     }
     for(let j=0;j<12;j++){
      const b=j*PI/6,r=.21+1.3*(dark?1-release:release)
      const v=pol(chest,r,b)
      shard(v,.44*k,b,dark?night:amber,k,.36,dark?shroud:white,dark?0x1f1f1f:white)
     }
    }
    if(key==='voidHand'||key==='tendrils')for(let j=-2;j<=2;j++){
     const grab=key==='voidHand'
     const base=hand(grab||j<0?0:1)
     const end=grab?add(studio?add(base,-.52,-.22,.07):impact,j*.19,.26-.06*j*j):
      studio?add(p,j*.66,.78*cos(j*2+a),.18):pol(target,.52,j*1.26)
     const branch=u=>add(mid(base,end,u*release),.27*sin(8*u+a+j)*pulse(u),.28*cos(7*u+a+j)*pulse(u))
     path(21,branch,.215,night,k,2);path(21,u=>add(branch(u),.034),.024,0x232323,k*.78,2)
     if(grab)shard(branch(1),.2*k,j*.32,night,opacity,.37,0x111111,0x232323)
    }
    if(key==='shadowRift')both(side=>{
     const v=add(p,.84*side,0,rear)
     for(let j=0;j<10;j++){
      const b=a+j*tau/10
      tri(v,pol(v,.58*k,b,1.91),pol(v,.58*k,b+tau/10,1.91),night,.96*k)
     }
     arc(v,.55*k,a,tau,.205,shroud,k,1.92);arc(v,.56*k,a,tau,.036,0x373737,k*.78,1.92)
    })
    break
   }
  }
 }
}
