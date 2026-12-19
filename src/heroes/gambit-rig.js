import * as T from 'three'
import {cutPanel,panelMotion} from './gambit-coat.js'
import {choreograph} from './gambit-motion.js'
import {anatomy} from '../anatomy.js'
import {g,sides,sculpt,patch,lock,cord,oval,cube,jewel,disk,ring,band,bake,metal,skin,light,hair,leather,steel,silver} from '../tailor.js'

const coat=0x70351f,lapel=0x9b5531,lining=0x452136,ink=0x121426,pink=0xd91c73,flare=0xff45ac
const {sin,cos}=Math

function portrait(head){
 anatomy(head,21,[-.212,.056,.12,.146,.144,.135,.88],0xc68d73,0x381f21,0x341d1a)
 sculpt(head,ink,[[.052,.155,.182],[.105,.162,.183],[.144,.148,.153]],leather,32)
 for(const s of sides){
  lock(head,ink,[[.142*s,.126,.064],[.145*s,-.052,.078],[.104*s,-.151,.113],[0,-.204,.122]],.033,leather)
  const lid=head.userData.eyes[s>0?1:0]
  oval(lid,0xfc1237,0,0,.17,.011,.008,.006,light)
  oval(lid,0xffb2cd,-.003,.002,.176,.0027,.0021,.001,light)
 }
 oval(head,ink,0,-.021,-.079,.155,.18,.12,leather)
 for(const s of sides){
  for(let j=0;j<5;j++){
   const x=s*(.052+j*.021)
   lock(head,j%2?0x361b19:0x54291c,[[x,.19,-.076],[x,.114,-.166],[x*1.13,.036,-.194],[x*1.23,-.064+.02*sin(j),-.191]],.034,hair)
  }
 }
 oval(head,0x361b19,0,.173,-.016,.179,.126,.199,hair)
 for(let j=-6;j<=6;j++){
  const u=j/6,x=.132*u,y=.253-.09*u*u+.041*sin(4*j)
  lock(head,j%3?0x53261b:0x301719,[[x,.11,.119],[x+.034,y,.114],[x*1.24-.049,y+.084,-.055],[x*1.65-.097+.048*cos(j*3),y+.073+.055*sin(j*4),-.242+.056*cos(4*j)]],.043,hair)
 }
 for(let j=0;j<6;j++){
  const x=.128-j*.046
  lock(head,j%2?0x603022:0x432117,[[x,.154,.113],[x-.03,.241,.104],[x-.096,.256+.032*sin(j*4),.05],[x-.168,.194+.06*sin(j*2),-.024]],.025,hair)
 }
 for(let j=0;j<3;j++)lock(head,0x52291c,[[.066,.24,.105],[.024-.027*j,.205,.18],[-.055-.032*j,.133,.196],[-.081-.03*j,.036+.022*j,.181]],.026,hair)
}

export function gambitRig(parent,limb){
 const root=g(parent,0,0,0,'gambit'),torso=g(root),head=g(torso,0,.982,0,'head')
 portrait(head)
 const suit=g(torso)
 sculpt(suit,ink,[[-.19,.244,.166],[.09,.234,.16],[.39,.356,.21],[.59,.425,.22],[.724,.211,.154],[.85,.115,.12]],leather)
 band(suit,steel,.742,.149,.045,.15,metal)
 band(suit,ink,-.106,.283,.098,.212,leather)
 disk(suit,ink,0,-.106,.217,.09,.019,metal)
 ring(suit,silver,0,-.106,.231,.082,.011,metal)
 for(const s of sides)cube(suit,pink,0,-.106,.244,.018,.152,.01,metal,s*.78)
 const arms=sides.map(s=>limb(root,torso,s,21,ink,0xd89467,silver,leather,.98))
 const tails=[]
 sculpt(suit,coat,[[-.163,.272,.093,0,-.152],[.208,.321,.121,0,-.169],[.606,.427,.128,0,-.147],[.713,.24,.101,0,-.14]],leather)
 sculpt(suit,lapel,[[.627,.255,.12,0,-.142],[.79,.296,.17,0,-.148],[.887,.338,.182,0,-.158]],leather)
 band(suit,lining,-.058,.298,.074,.256,leather)
 // Rear waist tab sits over the two moving coat panels.
 cube(suit,0x361921,0,-.052,-.282,.48,.084,.035,leather)
 disk(suit,ink,0,-.052,-.312,.069,.021,metal)
 ring(suit,0xb6815e,0,-.052,-.33,.064,.009,metal)
 for(const s of sides){
  cube(suit,pink,0,-.052,-.338,.015,.102,.008,metal,s*.78)
  cube(suit,coat,s*.179,-.052,-.305,.038,.106,.017,leather)
  disk(suit,0xb6815e,s*.179,-.052,-.319,.012,.011,metal)
 }
 for(const {s,a,el,knee} of arms){
  patch(suit,pink,[[.012,.569],[.214,.646],[.346,.524],[.274,.377],[.062,.341],[.009,.402]].map(([x,y])=>[s*x,y]),.198,.056,metal,.017)
  for(let j=0;j<3;j++)oval(suit,j===2?0x992153:pink,s*.089,.295-.121*j,.172-.014*j,.103,.079,.064,metal,s*.21)
  const panel=(c,points,z)=>patch(suit,c,points.map(([x,y])=>[s*x,y]),z,.045,leather,.008)
  panel(coat,[[.247,.686],[.421,.569],[.316,.03],[.342,-.25],[.203,-.21],[.227,.263]],.14)
  panel(lapel,[[.13,.818],[.403,.932],[.307,.696],[.446,.643],[.212,.185],[.249,.482]],.216)
  cord(suit,0xe59157,[[s*.146,.824,.255],[s*.394,.923,.259],[s*.306,.69,.26]],.009,leather)
  cord(suit,lining,[[s*.298,.589,-.236],[s*.167,.371,-.274],[s*.125,-.05,-.24]],.009,leather)
  const tail=g(torso,s*.146,-.055,-.213)
  tails.push(tail)
  cutPanel(tail,s)
  // Split yoke, double stitching and brass snap buttons.
  for(let j=0;j<2;j++){
   cord(suit,j?lining:lapel,[[s*.012,.49+j*.021,-.306],[s*.221,.517+j*.021,-.283],[s*.39,.59+j*.021,-.201]],.009,leather)
  }
  for(const y of [.025,.164,.305]){
   disk(suit,0x36211d,s*.275,y,.191,.026,.021,metal)
   disk(suit,0xe9ac65,s*.275,y,.208,.016,.009,metal)
  }
  jewel(suit,0xb66937,s*.037,.496,-.306,.019,.066,.016,metal,-s*.57)
  jewel(suit,0xb66937,s*.037,.407,-.303,.019,.066,.016,metal,s*.57)
  const sleeve=g(a)
  sculpt(sleeve,coat,[[-.463,.147,.136],[-.383,.185,.187],[-.234,.166,.174],[-.073,.184,.184],[.061,.179,.18],[.14,.09,.106]],leather)
  for(let j=0;j<3;j++)band(sleeve,j===2?lapel:coat,-.296-j*.061,.188,.051,.19,leather).rotation.z=s*(.09-.11*j)
  jewel(el,steel,s*.078,-.19,.087,.098,.224,.065,metal)
  jewel(knee,silver,0,-.091,.11,.134,.207,.084,metal)
  for(let j=0;j<4;j++)band(knee,steel,-.221-j*.075,.131-.008*j,.064,.142-.01*j,metal)
 }
 const staff=g(arms[0].center),fan=g(arms[1].center)
 band(staff,silver,0,.022,2.46,.022,metal)
 band(staff,ink,0,.029,.42,.029,leather)
 for(let j=-4;j<=4;j++)band(staff,steel,j*.042,.031,.012,.031,metal).rotation.z=.25

 for(const s of sides){
  for(let j=0;j<5;j++)band(staff,j%2?steel:ink,s*(.84+j*.067),.03,.041,.03,metal)
  band(staff,flare,s*1.216,.035,.094,.035,light)
 }
 for(let j=-1;j<=1;j++){
  const card=g(fan,j*.058,-.113,.058)
  card.rotation.z=j*.42
  cube(card,flare,0,0,0,.139,.203,.006,light)
  cube(card,0xffe7f6,0,0,.004,.127,.19,.003,light)
  cube(card,0x2c0c32,0,0,-.004,.124,.187,.003,leather)
  for(const s of sides){
   cube(card,flare,0,0,-.007,.011,.129,.003,light,s*.54)
   jewel(card,pink,s*.045,s*.073,.009,.009,.014,.004,metal)
  }
  ring(card,0xff82d6,0,0,-.008,.044,.004,light)
  const suit=j===0?[[0,-.047],[.04,.01],[.028,.038],[.012,.038],[0,.024],[-.012,.038],[-.028,.038],[-.04,.01]]:
   j>0?[[0,.053],[.036,0],[0,-.053],[-.036,0]]:[[0,.054],[.04,-.009],[.022,-.026],[.006,-.014],[.018,-.046],[-.018,-.046],[-.006,-.014],[-.022,-.026],[-.04,-.009]]
  patch(card,j<0?ink:pink,suit,.008,.003,leather,.0002)

 }
 bake(root)
 tails.forEach((panel,i)=>{panel.flex=panelMotion(panel,sides[i])})
 const pose=choreograph({root,torso,head,arms,staff,fan,tails})
 const axis=new T.Vector3(),up=new T.Vector3(0,1,0),grip=new T.Vector3()
 const rotation=new T.Quaternion(),inverse=new T.Quaternion()
 return {root,torso,head,arms,hand:arms[1].center,staff,wings:[],
  // Solve after the leg and torso adjustments. Slide the grip while the tip bears weight.
  plantStaff(floor){
   const weight=staff.userData.plant
   if(!weight)return
   const palm=staff.parent
   palm.getWorldPosition(grip)
   palm.getWorldQuaternion(inverse).invert()
   axis.set(.18,1,-.19).normalize().applyQuaternion(root.quaternion)
   const reach=Math.max(.45,Math.min(2.22,(grip.y-floor)/(root.scale.y*axis.y)))
   rotation.setFromUnitVectors(up,axis.applyQuaternion(inverse))
   staff.quaternion.slerp(rotation,weight)
   staff.position.copy(axis).multiplyScalar(weight*(1.23-reach))
  },
  deal(t,amount){
   const hand=arms[1],beat=sin(t*2.4),toss=Math.max(0,beat)**2*amount
   hand.a.rotation.z+=amount*(.35+.13*beat)
   hand.el.rotation.x-=amount*(.33+.26*beat)
   hand.wrist.rotation.x-=.48*toss
   if(toss>0)hand.flex(t,toss,.58+.42*toss)
   fan.rotation.set(-.64-.21*toss,.17*beat,.28*beat)
   fan.children.forEach((card,j)=>{
    card.position.y=-.113+toss*(.42+.09*j)
    card.position.x=(j-1)*(.058+toss*.129)
    card.rotation.y=toss*(j===1?Math.PI*2:Math.PI)
    card.rotation.z=(j-1)*(.42+.58*toss)
   })
   staff.rotation.z+=amount*.19*sin(t*1.75)
   head.rotation.y+=toss*.21
  },
  pose(t){pose(t,0,0,0,-1,0,0)},
  reveal(t,f,entry){pose(t,0,0,0,3,entry,.48)},
  run(t,cycle,lean,calm=false){pose(t,cycle,1,lean,-1,0,0,false,calm)},
  combat(t,cycle,lean,slot,power,phase,held,calm,charge,run=1,landing=0){pose(t,cycle,run,lean,slot,power,phase,held,calm,charge,landing)},
  demo(t,slot,power,lift,phase,held=false,calm=false){pose(t,0,0,0,slot,power,phase,held,calm)},
  tuck(u){for(const arm of arms){arm.leg.rotation.x-=u*.87;arm.knee.rotation.x+=u*1.25}}}
}
