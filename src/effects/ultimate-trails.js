const {sin,cos,PI,min,max}=Math
const clamp=x=>max(0,min(1,x))
const beat=x=>sin(PI*clamp(x))
const gems=[0xf82b36,0xff8524,0xffdc36,0x22ff95,0x158bff,0xb241ff]

// The cast clock reaches contact at .36. Trails keep moving during recovery.
export function ultimateTrails({add,mid,pol,path,shard,glint,bolt,mist}){
 return function draw(s,f,p,ground,hand,studio,low,abyss){
  const id=s.id,a=2*PI*f,hit=beat((f-.24)/.39),wake=beat((f-.33)/.65)
  const thrust=1-(1-clamp((f-.31)/.43))**3
  const back=add(p,0,.1,studio?-.71:-.92)
  const steps=low?16:28
  const ribbon=(curve,width,color,opacity,band=14)=>path(steps,curve,width,color,opacity,1,band)
  switch(id){
   case 0:
    // Unfurl three bands diagonally from the rim of the shield.
    for(const side of [-1,1])for(let j=0;j<3;j++){
     const curve=u=>add(back,side*(.38+u*(1.1+thrust)),.05-j*.29+u*(1.64-.55*thrust)+.21*sin(6*u-a),.43*sin(u*4-a*.56)-.18*j)
     ribbon(curve,.155,[0xf82443,0xddeeff,0x167bff][j],hit+.63*wake,10)
     if(!j)glint(curve(.68),.26,0xffffff,hit,a)
    }
    break
   case 5:
    if(!s.dark)break
    for(let j=0;j<5;j++){
     const b=j*PI*.4-a*.52
     ribbon(u=>pol(back,1.94-u*(.42+thrust),b+u*1.64),.19,0x8324ff,.74*hit+wake)
    }
    break
   case 6:{
    const fist=hand(1)
    for(let j=0;j<6;j++){
     const b=j*PI/3+a*.55
     const curve=u=>add(mid(pol(back,1.65,b),fist,u),.45*sin(PI*u)*cos(b+a),.52*sin(PI*u)*sin(b+a),-.44*sin(PI*u))
     ribbon(curve,.085,gems[j],beat(f/.62))
     const q=curve(.07+.92*clamp((f-.15)/.28))
     glint(q,.19,gems[j],1-wake,b)
    }
    break
   }
   case 7:
    for(let j=0;j<6;j++){
     const b=j*PI/3+a*.25
     ribbon(u=>pol(add(back,0,.05,.31),1.14+.32*sin(PI*f)+(.13+.21*hit)*u*u,b+1.55*u,1,.42*cos(b)),.22,0xff5705,.8+.35*hit)
    }
    break
   case 8:
    for(let j=0;j<4;j++){
     const b=j*PI*.5-a*.53
     ribbon(u=>pol(back,.29+u*1.82,b+u*(2.1+thrust),.78,.28),.21,j%2?0xa547ff:0x37baff,.56+hit*.48)
     const flash=beat((f-.24-j*.078)/.22)
     if(flash>.01)bolt(pol(back,2.24,b),pol(back,.74,b+.68),.23,0x77dfff,flash,j)
    }
    break
   case 9:
    for(const side of [-1,1])for(let j=0;j<(low?3:6);j++){
     const t=clamp((f-.29-.025*j)/.54),h=4*t*(1-t)
     if(h<.01)continue
     const q=add(ground,side*(.24+t*(1.6+.33*j)),.12+h*(.58+.4*(j%4)),.38*cos(j*4))
     shard(q,.13+.05*(j%3),side*(j+7*t),0xb45532,beat(t),.65,0x231e27,0xffc564)
     mist(add(q,0,-.23),.26,0xff5611,.66*beat(t),.34,24)
    }
    break
   case 10:
    for(const side of [-1,1]){
     const q=add(ground,side*(1.08+.38*thrust),0,-.23)
     ribbon(u=>add(q,side*.31*sin(7*u-a),u*(2.1+.8*hit),.33*cos(7*u-a)),.18,0x00f274,.86*hit+wake)
     mist(q,.62,0x00c24d,hit,.75,6)
    }
    break
   case 12:
    mist(back,1.5,0x9fd6ff,.96,1.5,27)
    for(const side of [-1,1]){
     const b=(side>0?0:PI)+thrust*1.7
     ribbon(u=>pol(back,1.54+.28*thrust,b+3.05*u,1,side*.41),.28,0x7bbdff,.8+hit*.3,10)
     glint(pol(back,1.54+.28*thrust,b+2.65,1,side*.41),.36,0xd5ffff,hit,b)
    }
    break
   case 13:
    for(const side of [-1,1])for(let j=0;j<3;j++){
     const curve=u=>add(back,side*(.28+u*(1.26+j*.24)),.07+u*(1.74-.58*j)-.41*sin(PI*u+a),.26*u)
     ribbon(curve,.23,0x230114,.92,10)
     ribbon(u=>add(curve(u),0,.08,.02),.089,0xff092a,hit+.7*wake)
    }
    break
   case 16:
    for(const side of [-1,1]){
     const field=u=>add(back,side*(.4+1.48*sin(PI*u)),(u-.5)*3.24,.81*sin(u*6+a))
     ribbon(field,.13,0xe230ff,.76*hit+wake)
     for(let j=0;j<4;j++){
      const t=(f*1.3+j*.25)%1
      shard(field(t),.24,side*(t-.5)*2.7,0x8493bd,beat(t),.43,0x262031,0xffb2ff)
     }
    }
    break
   case 18:
    for(const side of [-1,1]){
     const center=add(back,side*1.24,-.16,.12)
     for(let j=0;j<2;j++)ribbon(u=>pol(center,1.29,a+PI*(j+u),1,.16),.112,j?0xffbd37:0x02ff96,hit+.65*wake)
    }
    break
   case 19:
    for(const side of [-1,1])for(let j=0;j<3;j++){
     const fire=beat((f-.25-j*.068)/.26)
     const from=add(back,side*(1.93-.32*j),.92+j*.24)
     const to=add(ground,side*.14,.23,.48)
     ribbon(u=>mid(from,to,u),.12,0xff152b,fire,8)
     glint(from,.34,0xff2934,fire)
    }
    break
   case 20:
    for(let j=0;j<(low?6:12);j++){
     const b=j*2.4+a*.22
     const curve=u=>add(pol(back,.51+u*(1.3+thrust),b+(abyss?.39:.07)*sin(u*5+a)),0,0,
      .78*sin(b*3-a+u*4)*sin(PI*u)+.31*u*cos(b))
     ribbon(curve,abyss?.21:.15,abyss?0x6611c7:0xff9514,.78*hit+.68*wake,abyss?14:10)
     if(abyss)mist(curve(.62),.28,0x16032a,hit,.42,18)
    }
  }
 }
}
