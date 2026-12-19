// Secondary strikes follow pose time. These marks never create simulation hits.
const {max,min,sin,cos,PI}=Math
const clamp=u=>min(1,max(0,u)),pulse=u=>sin(PI*clamp(u))
const ease=u=>1-(1-clamp(u))**3
const silver=0xc0f6ff,azure=0x168dff,scarlet=0xff1038,black=0x090316
export function midnightImpact({add,pol,path,glint,shard,mist}){
 return function draw(id,i,f,p,ground,aim,hand,studio,low){
  const phase=clamp((f-.27)/.48),hit=pulse(phase),rush=ease(phase)
  const sides=[-1,1],n=low?14:24
  const ring=(o,r,t,c)=>{
   const span=ease(t),alpha=pulse(t)
   for(const s of sides){
    const shock=v=>pol(o,r*span,PI*(v+.5*s)+t,.125,.84)
    path(n,shock,.162*(1-span*.56),c,alpha,1,14)
   }
  }
  const splinters=(o,r,c,t)=>{
   if(t<=0||t>=1)return
   for(let j=0;j<(low?6:12);j++){
    const b=j*2.4,h=.43+(j%5)*.13
    const at=v=>add(o,cos(b)*r*v*h,r*(1.5*h*v-v*v),sin(b)*v*r*.45)
    const q=ease(t*.73)
    path(6,x=>at(max(0,q-.19*x)),.053,c,pulse(t),2,8)
    shard(at(q),.126,b+t*5,c,pulse(t),.31,black,c)
   }
  }
  if(id===12){
   if(i===0){
    const point=studio?add(p,1.42,.08,.64):aim
    const t=clamp((f-.31)/.43)
    for(const s of sides){
     const curve=v=>pol(point,.26+.54*ease(t),s*PI*.5+v*2.81+3*t)
     path(n,curve,.152,azure,pulse(t),1,10)
    }
    glint(point,.92,silver,pulse(t),-.48)
    return
   }
   if(i===1){
    for(const s of sides){
     const start=add(ground,s*.23,.09,-.12)
     const ribbon=v=>add(start,s*(.91+.37*hit)*sin(PI*v),v*2.88*rush,.42*sin(6*v))
     path(n,ribbon,.18,azure,hit,1,14)
     glint(ribbon(.83),.32,silver,hit,phase*3)
    }
    return
   }
   // The two moon blades cross below the shoulders before striking the floor.
   for(const s of sides){
    const t=clamp((f-.22-(s>0?.097:0))/.41)
    const sweep=ease(t)
    const origin=add(p,s*.26,i===2?-.37:-.16,.48)
    const curve=v=>{
     const b=1.38-2.87*sweep+2.12*v
     return add(origin,s*1.39*cos(b),1.28*sin(b),.41*cos(b))
    }
    path(n,curve,.284,azure,pulse(t),1,10)
    path(n,v=>add(curve(v),s*.067,.06,.02),.062,silver,pulse(t),1,8)
    glint(curve(.12),.43,silver,pulse(t),s*.64)
   }
   ring(ground,2.12,clamp((f-.35)/.42),azure)
   if(i===3){
    splinters(ground,1.95,silver,clamp((f-.38)/.53))
    for(const s of sides)for(let j=0;j<(low?2:4);j++){
     const t=clamp((f-.27-.072*j)/.32)
     const point=add(ground,s*(.81+j*.27),.14+3.4*(1-t*t),-.36)
     path(9,v=>add(point,s*v*.36,v*1.73,0),.129,azure,pulse(t),2,14)
     path(14,v=>pol(point,.234,s*1.68+v*4.11+t*5),.071,silver,pulse(t),1,10)
    }
   }
  }else if(id===13){
   if(i===0||i===3){
    const t=clamp((f-.204)/.491)
    const edge=v=>{
     const b=2.87-4.1*ease(t)+v*2.65
     return add(p,1.83*cos(b),1.04*sin(b)-.31,.39-.65*sin(b))
    }
    path(n,edge,.34,black,pulse(t),1)
    path(n,v=>add(edge(v),0,.032,.04),.163,scarlet,pulse(t),1,14)
    glint(edge(.16),.59,scarlet,pulse(t),.7)
    splinters(add(ground,0,.35,.37),2.12,scarlet,phase)
   }
   if(i===1||i===3){
    for(const s of sides)for(let j=0;j<3;j++){
     const root=add(ground,s*(.68+.35*j),.04,-.24*j)
     const t=clamp((f-.18-j*.058)/.59)
     const hook=v=>add(root,s*(.54*sin(v*PI)-.25*v),v*ease(t*2)*(1.54+.38*j),.34*sin(PI*v))
     path(n,hook,.258,black,pulse(t),2)
     path(n,v=>add(hook(v),s*.097*(1-v),0,.03),.083,scarlet,pulse(t),2,14)
     glint(hook(.91),.34,scarlet,pulse(t),s*.72)
    }
    ring(ground,2.37,phase,scarlet)
   }
   if(i===2||i===3)for(const s of sides){
    const source=add(p,s*.47,.54,-.68)
    for(let j=0;j<3;j++){
     const t=clamp((f-.13-j*.054)/.67)
     const trail=v=>add(source,s*v*(1.62+.26*j),v*(1.45-.63*j)+.43*sin(PI*v)*sin(f*11),-.6*v)
     path(n,trail,.186,scarlet,pulse(t),1,10)
     mist(trail(.76),.43,0x9d0324,pulse(t)*.82,.62,3)
    }
   }
  }else if(id===14){
   const bite=clamp((f-(i===3?.374:.298))/.416)
   const center=i===0?(studio?add(p,1.22,-.29,.71):aim):add(p,0,i===3?-.61:-.27,.52)
   if(i!==1)splinters(center,1.36,0xe45b76,bite)
   if(i===3)ring(ground,2.39,bite,0xdd143f)
   for(const s of sides){
    const root=hand(s>0?1:0)
    for(let j=0;j<(low?2:3);j++){
     const t=clamp((f-.09-j*.065)/.64)
     const length=(i===1?1.12:1.64)*pulse(t)
     const curl=v=>add(root,s*length*(sin(2.45*v)+.12*sin(10*v-13*f)),length*v*(1-j*.86)+.24*sin(PI*v),-.41*v)
     path(n,curl,.213,black,pulse(t),2)
     path(n,v=>add(curl(v),s*.088*(1-v),.06,.02),.085,j===1?0xff244d:0xb69eff,pulse(t),2,10)
     if(i===1)glint(curl(1-rush),.36,scarlet,hit,.52)
    }
   }
  }
 }
}
