// Short-lived silhouettes at the damage position, drawn in the existing
// billboard batch. Keep the centre open for the target and its health bar.
const {sin,cos,PI}=Math
const tau=PI*2
export function impactArt(seg){
 return function draw(s,z,u,size){
  const {hero,slot,x,y,c,accent,turn,dark,abyss}=s
  const radius=size*(.28+.84*(1-(1-u)**3))
  const alpha=(1-u)**1.6*1.45
  const spin=(slot%2?-1:1)*u,theta=turn+.84*spin
  function stroke(ax,ay,bx,by,col=accent,width=.056,depth=0){
   seg(x+radius*ax,y+radius*ay,z+.12+depth,x+radius*bx,y+radius*by,z+.12+depth,
    width*size,col,alpha)
  }
  function ray(a,r,b,d,col,width){
   stroke(cos(a)*r,sin(a)*r,cos(b)*d,sin(b)*d,col,width)
  }
  function arc(r,a,span,n,col,width,tilt=1){
   for(let j=0;j<n;j++){
    const b=a+span*j/n,d=b+span/n
    stroke(cos(b)*r,sin(b)*r*tilt,cos(d)*r,sin(d)*r*tilt,col,width)
   }
  }
  function rake(n,angle,gap,bend){
   const dx=cos(angle),dy=sin(angle)
   for(let j=0;j<n;j++){
    const offset=(j-(n-1)*.5)*gap
    const a=-.83+u*.65,b=.72+.36*u-.09*j
    const mx=-dy*(offset+bend),my=dx*(offset+bend)
    stroke(dx*a-dy*offset,dy*a+dx*offset,mx,my,c,.105)
    stroke(mx,my,dx*b-dy*offset,dy*b+dx*offset,accent,.067)
   }
  }
  switch(hero){
   case 0: // Painted shield rim and five pointed star.
    arc(.91,theta,tau,12,0xff4557,.09,.78)
    for(let j=0;j<5;j++)ray(theta+j*tau/5,.55,theta+(j+2)*tau/5,.55)
    break
   case 1:rake(4,2.31+spin*.54,.19,.17);break
   case 2:
    for(let j=0;j<3;j++)arc(.72,theta+j*tau/3,1.47,4,accent,.084)
    arc(.35,-theta,tau,6,0xf1ffff,.06)
    break
   case 3:case 9:
    for(let j=0;j<5;j++){
     const a=theta+j*tau/5,b=a+(j%2?.23:-.23)
     ray(a,.22,b,.64,c,.14)
     ray(b,.64,a,hero===3?1.24:1,accent,.085)
     if(hero===9)ray(b,.64,b+.32,.92,0xff932d,.066)
    }
    break
   case 4:case 8:
    for(let j=0;j<3;j++){
     const a=theta+j*tau/3,drift=hero===4?.36:-.56
     ray(a,.21,a+drift,.61,c,.12)
     ray(a+drift,.61,a,.7,accent,.094)
     ray(a,.7,a+drift*.5,1.32,0xf7ffff,.054)
     if(hero===8)ray(a,.7,a-.37,1.08,c)
    }
    break
   case 5:case 10:{
    const count=hero===10?4:dark?3:6
    arc(1,theta,tau,count,c,.091)
    arc(.81,-theta,tau,count,accent,.062)
    for(let j=0;j<count;j++)ray(theta+j*tau/count,.55,theta+j*tau/count,1.12)
    break
   }
   case 6:
    for(const [j,col] of [0x7d54ff,0x21abff,0xff2437,0x00ff89,0xffdf39,0xff8333].entries()){
     const a=theta+j*tau/6
     ray(a,.52,a+.15,.94,col,.14);ray(a+.15,.94,a,1.13,col,.081)
    }
    break
   case 7:case 20:
    for(let j=0;j<8;j++){
     const a=theta+j*PI/4
     ray(a,.42,a+(abyss?.77:hero===7?.34:0),j%2?.78:1.27,j%2?c:accent,.081)
     if(abyss)ray(a+.77,j%2?.78:1.27,a+.49,1.41,0x9b52ff,.052)
    }
    break
   case 11:
    for(let j=0;j<5;j++){
     const px=(j-2)*.34,h=.73+.31*cos(j*3+u*5)
     stroke(px,-.39,px+.17,h*.47,0xff5109,.14)
     stroke(px+.17,h*.47,px-.11,h,0xffdc5a,.075)
    }
    break
   case 12:
    arc(1,theta,PI*1.28,9,accent,.088)
    arc(.83,theta+.14,PI*1.18,7,c,.064)
    break
   case 13:case 14:
    for(let j=0;j<4;j++){
     const a=theta+j*PI/2,b=a+(hero===13?.46:-.64)
     ray(a,.22,b,.69,c,.15)
     ray(b,.69,b+.28,.94,accent,.086)
     ray(b+.28,.94,a+.14,1.23,c,.047)
    }
    break
   case 15:case 22:{
    const n=hero===22?8:5
    arc(.84,theta,tau,n,accent,.052)
    if(hero===22)arc(.48,theta,tau,n,0xe8f8ff,.039)
    for(let j=0;j<n;j++)ray(theta+j*tau/n,.16,theta+j*tau/n,1.03,hero===22?0xffffff:c,.043)
    break
   }
   case 16:
    for(const side of [-1,1])arc(1,side*PI/2+spin,PI*.81,7,side>0?accent:c,.095,.63)
    break
   case 17:rake(3,.72-.49*spin,.25,.033);break
   case 18:
    for(let j=0;j<3;j++)arc(.98-.16*j,theta+j*.39,tau,3,j===1?accent:c,.076)
    break
   case 19:
    for(let j=0;j<4;j++){
     const a=j*PI/2+spin*.55
     arc(.8,a,.91,3,c,.074)
     ray(a+.45,.55,a+.45,1.19,accent,.085)
    }
    break
   case 21:
    for(let j=0;j<3;j++){
     const a=theta+j*tau/3
     for(const side of [-1,1]){
      ray(a,.36,a+.24*side,.78,c,.095)
      ray(a+.24*side,.78,a,1.17,accent,.073)
     }
    }
    break
   case 23:
    arc(1,theta,tau,12,0xff2436,.11,.58)
    for(const side of [-1,1])stroke(side*.18,0,side*1.32,0,0xffe1a1,.094)
    break
  }
 }
}
