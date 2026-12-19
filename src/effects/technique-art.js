// The same normalized pose drives the inspection rig and the live runner.
// Drawn in world space so lateral movement, flight and foreshortening survive.
const {sin,cos,PI,min,max}=Math
const tau=PI*2,sides=[-1,1],white=0xf7ffff,ink=0x100e23,ice=0x69dbff,gold=0xffce56
const clamp=x=>min(1,max(0,x))
const ease=t=>t*t*(3-2*t)
export function techniqueArt({add,mid,pol,path,tri,line,glint,shard}){
 return function draw(s,f,hand,foot,chest,low,studio){
  const {id,i}=s
  if([5,10,16,20].includes(id))return false
  const body=chest,base=mid(foot(-1),foot(1),.5)
  const sign=studio?1:-1
  const lead=hand([4,11,13].includes(id)?0:1)
  const q=i===0,e=i===1,travel=i===2
  const glow=ease(clamp(f/.22))*ease(clamp((.96-f)/.33))
  if(glow<.005)return true
  const load=ease(clamp(f/.32)),u=clamp((f-.28)/.61)
  const surge=1-(1-u)**3,beat=sin(PI*u),a=tau*f
  const r=(studio?.86:1.08)*(.32+.46*load+.33*beat)*(i===3?1.22:1)
  const d=sign*(studio?.68:2.45)
  // Forward reach and the wake behind a moving body use different scales.
  // A two-metre stroke behind the runner can intersect the chase camera.
  const wake=studio?-d:.56
  const tip=add(lead,0,.12*beat,d*surge)
  const core=add(body,0,.04,sign*.29)
  const ring=(p,size,start,span,color,width=.04,h=1,z=0)=>{
   path(Math.max(low?10:19,Math.ceil(span*(low?3:6))),t=>pol(p,size,start+t*span,h,z),width,color,glow,1)
  }
  const repeat=(n,fn)=>{for(let j=0;j<n;j++)fn(tau*j/n,j)}
  const rail=(curve,w,color,edge=white)=>{
   path(low?7:14,curve,w,color,glow*.87,1)
   path(low?7:14,t=>add(curve(t),0,.012,.016),w*.28,edge,glow,1)
  }
  const streak=(p,b,bow,color,w=.065)=>rail(t=>add(mid(p,b,t),bow*sin(PI*t),.16*sin(t*PI),0),w,color)
  const plate=(p,angle,length,width,color)=>{
   const end=pol(p,length,angle),left=pol(p,width,angle+PI/2),right=pol(p,width,angle-PI/2)
   tri(left,end,p,color,glow);tri(right,p,end,ink,glow)
   line(left,end,.022,white,glow*.86);line(p,end,.033,color,glow)
  }
  const claw=(p,angle,n,color,curve)=>{
   for(let j=0;j<n;j++){
    const b=pol(p,(j-(n-1)*.5)*.16,angle+PI/2)
    rail(t=>pol(add(b,0,0,d*.18*t),r*(t-.45)*1.95,angle+curve*(t-.5)),.059,color)
   }
  }
  const wings=(p,count,color,fold)=>{
   for(const side of sides)for(let j=0;j<count;j++){
    const angle=side*(.25+fold+.19*j)
    const b=add(p,side*.34,.31-j*.084,-sign*.16)
    const end=add(b,1.7*r*sin(angle),r*(1.39*cos(angle)-j*.079),wake*(.16+.05*j))
    const elbow=add(mid(b,end,.59),side*.16,.15,0)
    if(id===7){
     const plume=t=>add(mid(b,end,t),side*.14*sin(PI*t),(.24-.015*j)*sin(PI*t),.05*sin(PI*t))
     path(low?9:15,plume,.17-.01*j,j%2?0xff7917:gold,glow,1,14)
    }else{
     tri(b,elbow,end,color,glow*.52)
     line(elbow,end,.032,white,glow)
     line(b,end,.051,color,glow)
    }
   }
  }
  const burst=(p,n,size,color,angle=0)=>{
   repeat(n,(b,j)=>shard(pol(p,size,b+angle,.75,.43),size*(.19+.07*(j%3)),b+angle,color,glow,.27,ink,white))
  }
  const lightning=(p,b,seed)=>{
   rail(t=>add(mid(p,b,t),.15*sin(t*35+seed+a)*sin(PI*t),.16*cos(44*t-a+seed)*sin(PI*t)),.067,id===4?gold:0x369bff,id===4?0xffed86:white)
  }
  switch(id){
   case 0:{ // Shield skips, braced wall, shoulder ram, rally standard.
    const red=0xff343e
    if(q){
     const p=add(tip,sin(u*tau)*.62,.18*beat)
     for(const side of sides){
      ring(p,.51*r,a+side*PI/2,2.8,red,.071,.52,.55)
      streak(lead,add(p,side*.38*r,0),side*.44,ice)
     }
    }else if(e){
     for(let j=-2;j<=2;j++){
      const p=add(core,j*.32*r,-.58,.36*sign*cos(j*.56))
      const top=add(p,0,.69+.17*Math.abs(j),0)
      const edge=add(p,.23,0,0)
      tri(p,edge,top,j%2?red:ice,.48*glow);line(p,top,.046,white,glow)
     }
    }else if(travel){
     for(const side of sides)for(let j=0;j<3;j++){
      const p=add(body,side*(.36+.11*j),.22-j*.24)
      streak(p,add(p,side*.35,-.36,wake*1.4),side*.25,[red,white,0x367dff][j])
     }
    }else{
     const p=add(core,0,.38,-sign*.64)
     repeat(5,b=>line(pol(p,r,b+PI/2),pol(p,r,b+PI/2+.4*tau),.055,white,glow))
     for(const side of sides)for(let j=0;j<3;j++)
      rail(t=>add(p,side*r*(.54+t),.29*sin(t*4-a)-j*.21,-sign*t*.46),.074,j%2?ice:red)
    }
    break
   }
   case 1:{
    const purple=0xb655ff
    if(e){
     const guard=add(core,0,-.21,0)
     for(const side of sides)for(let j=0;j<5;j++){
      const angle=(side<0?PI:0)+(j-2)*.43+.08*sin(a)
      const radius=1.42-.48*load+.11*beat
      const point=(v,h)=>pol(guard,radius*v,angle+h,.91,.27)
      const tip=point(1.07,0),back=point(.78,0)
      for(const dir of sides){
       const edge=point(.99,dir*.18)
       tri(tip,back,edge,dir>0?0x55158a:0x1e0b42,.91*glow)
       line(edge,tip,.036,dir>0?purple:0xebbdff,glow)
       line(back,edge,.019,purple,glow)
      }
      if(!low)line(point(1.19,0),tip,.029,0xe8afff,glow*beat)
     }
    }else if(travel){
     for(const side of sides){
      claw(add(base,side*.51,.26),side*.85,3,purple,.6)
      streak(add(body,side*.42),add(base,side*.81,.28,-d),side*.3,purple)
     }
    }
    break
   }
   case 2:
    if(q){
     repeat(3,b=>rail(t=>pol(add(lead,0,0,d*(.3+surge)*t),.25*r*(1-.7*t),b+a+t*5),.07,ice))
     glint(tip,.47*r,white,glow,a)
    }else if(e){
     repeat(6,b=>{
      const p=pol(core,r*(1-.58*load+.28*surge),b+a*.5,.96,.25)
      plate(p,b+a*.5+PI,.28,.13,0xff4231);line(p,core,.016,ice,glow)
     })
    }else if(travel){
     for(const side of sides)for(const p of [foot(side),hand(side>0?1:0)]){
      const drop=studio?r*1.72:min(r*1.28,max(.12,p[1]-.075))
      rail(t=>add(p,side*.15*t,-t*drop,wake*.57*t),.101,ice)
      ring(p,.19,a,5.91,gold,.034,.42,.8)
     }
    }
    break
   case 3:{
    const green=0x9cff32
    if(q){
     for(let j=0;j<3;j++){
      const wave=add(core,0,-.31,d*surge*(j+1)*.48)
      for(const side of sides)ring(wave,r*(.56+.26*j),side*PI/2+.47,2.2,green,.052,.64,.32)
     }
    }else if(e){
     for(const side of sides)for(let j=0;j<4;j++)
      rail(t=>add(body,side*(.46+.18*sin(t*4+a+j)),t*1.44-.9,-.48+j*.32),.048,green)
    }else if(travel){
     repeat(8,(b,j)=>{
      const p=pol(base,r*(.5+surge),b,.1,.76)
      shard(add(p,0,.15+beat*(.3+j%3*.27)),.22,b+a,0x67543c,glow,.67,ink,green)
      line(base,p,.036,green,glow)
     })
    }else{
     // Propagate cracks under the feet before the broken slabs lift.
     repeat(low?7:11,(b,j)=>{
      const age=clamp((f-.29-.028*(j%3))/.51)
      if(!age)return
      const lift=4*age*(1-age),dist=r*(1.48+.34*sin(j*13))*(1-(1-age)**4)
      const crack=t=>pol(base,dist*t,b+.13*sin(j+t*17),.024,.94)
      path(8,crack,.055,0x386316,glow,1)
      path(8,crack,.021,green,glow,1)
      if(!low)line(crack(.63),pol(base,dist*.95,b+.32,.024,.94),.019,green,glow*lift)
      const p=crack(1)
      const rock=add(p,0,lift*(.36+.21*(j%3)),0)
      shard(rock,(.14+.04*(j%3))*lift,b+age*4,0x665138,glow*lift,.65,ink,green)
      line(p,rock,.022,0xffc757,glow*lift)
     })
    }
    break
   }
   case 4:
    if(q){
     for(const side of sides)lightning(lead,add(tip,side*.65,.44*side),side)
     ring(tip,.49*r,a,5.6,gold)
    }else if(e){
     repeat(5,b=>lightning(pol(core,r,b+a),lead,b))
    }else if(travel){
     for(const side of sides){
      lightning(add(body,side*.37),add(base,side*.74,-.87,-d),side)
      ring(base,r,side*PI/2-a,2.8,gold,.056,.15,.87)
     }
    }else{
     for(const side of sides){
      const p=add(base,side*.76,0,-sign*.32)
      ring(p,r*.73,a*side,4.8,gold,.034,.15,.66)
     }
    }
    break
   case 6:{
    const gems=[0xb16aff,0xffc441,0xee344b,0xff8434,0x439dff,0x33e88c]
    if(q){
     for(const side of sides)rail(t=>pol(mid(lead,tip,t),.33*r,side*PI/2+t*7+a),.087,side>0?gems[0]:gems[1])
    }else if(e){
     for(const side of sides)for(let j=0;j<3;j++){
      const curve=t=>add(body,side*(.55+.72*sin(PI*t)*load),1.72*t-.72,.25-j*.18)
      path(18,curve,.14-.028*j,j===1?gems[3]:gems[2],glow,1,10)
      glint(curve(.15+.7*surge),.24,gold,beat,a)
     }
    }else if(travel){
     for(const side of sides){
      const p=add(body,side*r,.04,-sign*.44)
      ring(p,.75,a*side,6.1,side>0?gems[4]:gems[5],.079,1.37,.33)
      line(foot(side),p,.024,gems[4],glow)
     }
    }else repeat(6,(b,j)=>{
     const gem=pol(lead,.16+.53*(1-load)+.32*beat,b+a*.5,.89,.32)
     shard(gem,.12,b+a,gems[j],glow,.64,ink,gems[j])
     glint(gem,.16,gems[j],glow*beat,a)
    })
    break
   }
   case 7:
    if(q){
     plate(tip,1.24,.74,.14,gold)
     for(const side of sides)rail(t=>pol(mid(lead,tip,t),.26*r*(1-t),side*PI/2+a+t*5),.075,0xff7116,gold)
    }else if(e){
     for(const side of sides)for(let j=0;j<4;j++){
      const rise=clamp((f-.04*j)*3.8)
      const feather=t=>add(body,side*(.31+t*(.7+j*.23)*rise),-.81+t*(2.26-.32*j)+.38*sin(PI*t),-sign*.39)
      path(16,feather,.169,j%2?0xff8b18:gold,glow,1,14)
      glint(feather(rise),.16,gold,glow*beat,a)
     }
    }else if(travel)wings(body,7,gold,.48*surge)
    else{
     const p=add(body,0,.55,-sign*.73)
     repeat(14,(b,j)=>plate(pol(p,r*.8,b+a*.34),b+a*.34,j%2?.47:.87,.083,j%2?gold:0xff7308))
     ring(p,r*.88,a,6.22,gold,.073)
    }
    break
   case 8:
    if(q){
     const apex=add(tip,0,.95)
     lightning(apex,tip,3)
     for(const side of sides)line(apex,add(tip,side*.47),.028,ice,glow)
     glint(tip,.54,white,glow,a)
    }else if(e){
     const eye=add(core,0,-.28,sign*.17)
     for(const side of sides)path(24,t=>add(eye,(2*t-1)*r,.52*side*sin(PI*t)*load),.093,ice,glow,1,10)
     ring(eye,.27*r,a,6.1,0xbf74ff,.105)
     path(8,t=>add(eye,0,r*(t-.5)*.42),.074,white,glow,1,8)
    }else if(travel){
     for(const side of sides)rail(t=>pol(add(base,0,t*1.97,0),r*(1-.5*t),t*6+a+side*PI/2,.15,.76),.071,ice)
    }else{
     for(const side of sides){
      const origin=hand(side>0?1:0)
      const spiral=t=>pol(origin,(1-t)*.63*r,side*(t*8+a),.72,.35)
      path(22,spiral,.09,ice,glow,1,14)
      glint(origin,.41,white,glow*beat,a)
     }
    }
    break
   case 9:{
    const steel=0xb6d7ec,heat=0xff7826
    if(q){
     const impact=clamp((f-.32)/.42)
     const fist=add(lead,0,0,d*.3)
     for(let j=0;j<3;j++)ring(add(fist,0,0,d*(.18*j)*surge),r*(.23+.11*j),a+j,5.82,j%2?heat:steel,.086)
     repeat(low?6:10,(b,j)=>{
      const track=t=>pol(fist,.22+(.9+.3*(j%2))*impact*t,b+.13*t,.83,.19)
      path(6,track,.086,j%2?heat:steel,sin(PI*impact),1,10)
      shard(track(1),.11,b+impact*2,steel,sin(PI*impact),.64,ink,heat)
     })
    }else if(e){
     for(const side of sides)for(let j=0;j<5;j++){
      const p=add(body,side*(.89-.39*load),j*.23-.57)
      plate(p,side>0?.25:2.89,.47,.15,steel)
      line(p,add(p,0,.15),.046,heat,glow)
     }
    }else if(travel){
     for(const side of sides){
      const track=t=>add(base,side*(.4+.55*t),.05+.13*t,wake*t*2)
      path(12,track,.112,heat,glow,2,8)
      for(let j=0;j<5;j++){
       const t=(f*2+j*.2)%1
       shard(add(track(t),side*t*.29,.56*4*t*(1-t)),.23,side*(1.1+4*t),steel,glow*sin(PI*t),.52,ink,heat)
      }
     }
    }else{
     repeat(12,b=>{
      const p=pol(base,r*1.3,b+a*.21,.19,.79)
      const high=add(p,0,.31+beat*.68)
      line(p,high,.125,steel,glow);line(high,add(high,0,.13),.121,heat,glow)
     })
    }
    break
   }
   case 11:{
    const fire=0xff5415
    if(travel){
     for(const side of sides){
      const p=add(base,.48*side,.36)
      ring(p,r*.66,a*side,6.1,fire,.089)
      for(let j=0;j<3;j++)streak(p,add(p,side*.34,.34*j,wake*(.84+j*.23)),.19*side,fire)
     }
    }else if(i===3)burst(core,9,r*1.2,fire,a*.45)
    break
   }
   case 12:{
    const crescent=(p,radius,b)=>rail(t=>pol(p,radius,b+3.96*t),radius*.18,0x8eacff)
    if(q){
     const palm=hand(1)
     const lift=clamp((f-.61)/.29)
     ring(palm,.19+.26*lift,a,5.6,ice,.046)
     glint(palm,.46,white,sin(PI*lift),a)
    }else if(e){
     for(const side of sides){
      const moon=add(body,side*(.64+.51*load),-.05,-sign*.27)
      path(26,t=>pol(moon,.61*r,PI*(side>0?-.58:.42)+3.64*t),.153,0x9de3ff,glow,1,10)
      for(let j=0;j<4;j++){
       const t=(f+j*.25)%1
       glint(add(moon,.14*sin(a+j),1.88*t-.94),.165,ice,glow*sin(PI*t),a)
      }
     }
    }
    else if(travel){
     for(const side of sides)for(let j=0;j<3;j++){
      const from=hand(side>0?1:0)
      const veil=t=>add(from,side*(.92-.14*j)*sin(t*2.2),.36*sin(PI*t)-t*(1.08+.24*j),wake*t*(1.2+j*.12))
      path(19,veil,.147-j*.024,j===1?white:0x75c8ff,glow,2,10)
     }
    }else{
     const p=add(body,0,.45,-sign*.7)
     ring(p,r,a,6.2,white,.067)
     repeat(5,b=>crescent(pol(p,r,b+a*.6),.39,b+a*.6-1.9))
    }
    break
   }
   case 13:{
    const red=0xf22b4c
    const thorn=(p,b,h)=>rail(t=>add(mid(p,b,t),h*sin(t*6+a)*sin(PI*t),.13*cos(a+8*t)),.136,ink,red)
    if(q){
     for(const side of sides)thorn(lead,add(tip,.85*side,1.2*side),.3*side)
     claw(tip,.79,1,red,.4)
    }else if(e)repeat(6,b=>thorn(pol(base,r,b,.15,.76),pol(body,r*.61,b+a*.4,.83,.32),.37))
    else if(travel)wings(body,6,red,.51+.32*cos(a))
    else for(const side of sides){
     const jaw=add(body,side*r,1.23-.57*surge,.36*sign)
     thorn(base,jaw,side*.61)
     plate(jaw,side>0?2.8:.34,.68,.32,red)
     const snout=add(jaw,-side*.53,.03,.11)
     tri(jaw,add(jaw,0,-.31,.06),snout,ink,glow)
     line(add(jaw,0,-.31,.06),snout,.046,red,glow)
     for(let j=0;j<4;j++)plate(add(snout,side*.12*j,-j*.041),-1.57,.128,.04,white)
     glint(add(jaw,-side*.12,.12,.16),.33,red,glow)
     for(let j=0;j<3;j++)plate(add(jaw,side*.12*j,.09),1.3,.42-j*.07,.09,ink)
    }
    break
   }
   case 14:{
    const lash=(p,b,side)=>{
     const strand=t=>add(mid(p,b,t),side*.42*sin(t*8-a*1.8)*sin(t*PI),.35*sin(PI*t))
     path(18,strand,.224,0x050313,glow,2)
     path(18,t=>add(strand(t),0,.088*(1-t),.02),.047,0xaca3e8,glow,2,10)
    }
    if(q)for(const side of sides)lash(lead,add(tip,side*.86,.52*side),side)
    else if(e)for(const side of sides)for(let j=0;j<3;j++){
     const origin=hand(side>0?1:0)
     const end=add(body,side*(.78+.17*j),.47-j*.39,-sign*.17)
     lash(origin,end,side)
     const flow=t=>add(mid(end,body,t),side*.33*sin(PI*t),.31*sin(t*4+a),-.23*sign)
     path(12,flow,.19,ink,glow,1)
     glint(flow(surge),.29,0xff3147,beat,a)
    }
    else if(travel)for(const side of sides){
     const p=add(base,side*r,.31)
     lash(hand(side>0?1:0),p,side)
     claw(p,side*.81,3,white,.84)
    }else for(const side of sides){
     const root=add(body,side*.4,-.28,-sign*.45)
     const hook=t=>add(root,side*(1.16*sin(t*2.32)+.14*sin(t*9+a)),t*(.92+.52*beat),-.27*sign*sin(PI*t))
     path(18,hook,.24,ink,glow,2)
     path(18,t=>add(hook(t),side*.11*(1-t),0,.025),.043,0x9884ad,glow,2)
    }
    break
   }
   case 15:{
    const web=(p,b,n)=>{
     for(let j=-n;j<=n;j++)path(10,t=>add(mid(p,b,t),j*.22*sin(PI*t),.1*cos(8*t+a)*sin(t*PI)),.022,white,glow,1)
    }
    if(q){
     web(lead,tip,1)
     repeat(7,b=>{
      line(tip,pol(tip,r,b),.021,white,glow)
      line(pol(tip,r,b),pol(tip,r,b+tau/7),.019,ice,glow)
     })
    }else if(travel){
     web(lead,add(body,1.75,2.6,d),1)
     for(const side of sides)streak(foot(side),add(base,side*.58,.83,-d),side*.42,white,.032)
    }
    break
   }
   case 17:
    if(e){
     for(const side of sides)for(let j=0;j<3;j++){
      const p=add(body,side*(.27+.16*j),.85*surge-.54+j*.18)
      line(add(p,-.11),add(p,.11),.032,0x74ffad,glow)
      line(add(p,0,-.12),add(p,0,.12),.032,white,glow)
     }
    }else if(travel){
     for(const side of sides){
      const p=hand(side>0?1:0)
      for(let j=-1;j<=1;j++)streak(add(p,j*.105),add(base,side*.65+j*.13,.08,-d),side*.41,gold,.046)
     }
    }
    break
   case 18:{
    const jade=0x33ffa7
    if(q){
     for(const j of [-1,0,1]){
      const curve=t=>add(mid(lead,tip,t),j*t*r*1.19,.42*Math.abs(j)*t+.32*sin(PI*t),sign*t*.23)
      const head=curve(1),tail=curve(.94)
      const angle=Math.atan2(head[1]-tail[1],head[0]-tail[0])
      path(13,curve,.087,j?jade:gold,glow,1,10)
      plate(head,angle,.53,.095,j?jade:gold)
     }
    }else if(e){
     for(const side of sides){
      const p=add(core,side*r*1.07,.39,-sign*.23)
      for(const j of sides)rail(t=>add(p,j*(.13+.13*sin(t*4)),.79*t),.073,gold)
      ring(p,.46,a,6.19,jade,.046,1.43)
     }
    }else if(travel){
     for(const side of sides)for(let j=0;j<3;j++)
      rail(t=>add(body,(2*t-1)*r*1.31,side*.72*sin(PI*t+a*.4),j*.19),.047,j===1?gold:jade)
    }else{
     for(const side of sides){
      const center=add(body,side*1.08,0,-sign*.5)
      for(let j=0;j<12;j++){
       const b=PI*j/6+side*f*.38
       line(pol(center,j%3?.88:.74,b,1.38),pol(center,.96,b,1.38),j%3?.021:.044,gold,glow)
      }
      for(let j=0;j<2;j++){
       const b=PI*.5-side*(j?a*.47:a*1.43)
       const end=pol(center,j?.42:.8,b,1.38)
       line(center,end,.046,j?gold:jade,glow)
       plate(end,b,.15,.056,gold)
      }
     }
    }
    break
   }
   case 19:{
    const red=0xff3835
    const drone=(p,angle)=>{
     for(const side of sides)plate(p,angle+side*1.21,.32,.095,0xadbace)
     shard(p,.167,angle,0x768797,glow,.75,ink,0xe0ebff)
     glint(add(p,0,0,.04),.194,red,glow,angle)
    }
    if(q){
     for(const side of sides)rail(t=>add(mid(lead,tip,t),side*.18*cos(8*t+a),side*.13*sin(8*t+a)),.068,red)
    }else if(e){
     repeat(6,b=>{
      const p=pol(core,1.53-.78*surge,b+a*.6,.84,.39)
      drone(p,b+a*.6+PI)
      path(8,t=>pol(core,1.53-.78*surge+.37*t,b+a*.6-t*.55,.84,.39),.06,red,glow,2,8)
     })
    }else if(travel){
     for(const side of sides)for(let j=0;j<2;j++){
      const track=t=>add(body,side*(.71+j*.46+.21*sin(t*4+a)),.44-j*.54-t*(1+.22*j),wake*(.27*j+t))
      drone(track(0),PI*.5-side*.32)
      path(14,track,.093,red,glow,2,8)
     }
    }else{
     const end=add(core,0,.18,d*(.52+surge))
     repeat(5,b=>{
      const p=pol(body,r*(s.charged?1.23-.84*surge:1.19),b+a*.61,.86,.36)
      drone(p,b);line(p,end,.036,red,glow)
     })
     glint(end,.48*r,white,glow,a)
    }
    break
   }
  }
  return true
 }
}
