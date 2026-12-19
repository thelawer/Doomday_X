import * as T from 'three'
import {crest} from '../portraits.js'
import {g,shape,sculpt,oval,ring,disk,cord,jewel,band,sides,metal,light,fabric,leather} from '../tailor.js'

const {sin,cos,PI,abs,max}=Math
const midnight=0x131127,velvet=0x352263,iris=0x7553ad,platinum=0xd8d0f3
const brass=0xc19057,mist=0x8eeafe,amethyst=0xd5aaff

// Each transverse rib wraps over the head. Only the opening carries piping.
function hood(head){
 const positions=[],indices=[],rim=[],lining=[],cols=56,rows=18
 for(let j=0;j<=rows;j++){
  const v=j/rows
  for(let i=0;i<=cols;i++){
   const u=i/cols*2-1,q=abs(u),angle=u*PI*.5
   const fold=.009*sin(19*u+v*3)+.005*cos(29*u-2*v)
   const fullness=1+.09*sin(v*PI)-v**5
   const x=sin(angle)*(.186+.065*q**6+fold)*fullness
   const y=.025+.226*cos(angle)+.035*Math.exp(-q*13)-.36*q**6+.028*sin(v*PI)-.069*v**4
   const z=.177-.127*q+.041*q**5-v*(.47-.127*q+.041*q**5)+.072*v**3*q**4
   positions.push(x,y,z)
   if(j===0)rim.push([x,y,z])
   if(j===1)lining.push([x*1.015,y+.002,z])
   if(i&&j){
    const a=j*(cols+1)+i
    indices.push(a-cols-2,a-1,a,a-cols-2,a,a-cols-1)
   }
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geom.setIndex(indices);geom.computeVertexNormals()
 // Both sides share the same back seam, including the shading normals.
 const normals=geom.attributes.normal
 for(let i=0;i<cols/2;i++){
  const left=rows*(cols+1)+i,right=left+cols-2*i
  const normal=new T.Vector3().fromBufferAttribute(normals,left)
  normal.add(new T.Vector3().fromBufferAttribute(normals,right)).normalize()
  for(const k of [left,right])normals.setXYZ(k,normal.x,normal.y,normal.z)
 }
 shape(head,geom,velvet,0,0,0,1,1,1,fabric)
 cord(head,midnight,rim,.014,fabric)
 cord(head,brass,rim.map(([x,y,z])=>[x,y,z+.013]),.004)
 cord(head,iris,lining,.008,fabric)
 oval(head,velvet,0,-.038,-.117,.137,.183,.094,fabric)
}

export function oracleHead(head){
 const mask=g(head,0,0,0,'oracle-mask')
 crest(mask,8,velvet)
 hood(head)
}

export function oracleRobe(p){
 sculpt(p,midnight,[[-.255,.242,.142],[-.121,.302,.185],[.091,.26,.167],[.273,.302,.179],[.479,.398,.219],[.59,.405,.196],[.694,.286,.159],[.756,.121,.12],[.913,.109,.105]],fabric,32)
 sculpt(p,velvet,[[.043,.278,.18],[.24,.309,.195],[.417,.391,.222],[.534,.427,.232],[.633,.386,.19],[.714,.251,.172],[.76,.152,.139]],fabric,32)
 for(const s of sides){
  const path=pts=>pts.map(([x,y,z])=>[x*s,y,z])
  for(const [d,col,r] of [[0,iris,.028],[.027,brass,.008],[-.029,platinum,.004]]){
   cord(p,col,path([[.114+d,.728,.136],[.229+d,.605,.178],[.24+d,.499,.191],[.152+d,.326,.203],[.061+d,.146,.187],[.036+d,.025,.189]]),r,col===iris?fabric:metal)
  }
  for(let j=0;j<3;j++){
   const y=.381+j*.043
   cord(p,j===1?brass:platinum,path([[0,y,.242],[.107,y+.024,.237],[.222,y+.093,.193],[.289,y+.117,.126]]),.005)
  }
 }
 sculpt(p,midnight,[[.586,.333,.171],[.68,.326,.189],[.762,.246,.176],[.817,.176,.14],[.841,.126,.121]],fabric,32)
 sculpt(p,velvet,[[.602,.392,.188],[.675,.346,.186],[.738,.274,.166],[.78,.172,.135]],fabric,32)
 for(let j=0;j<3;j++){
  const y=.649+j*.042
  cord(p,j===1?iris:j===2?midnight:velvet,[[0,y+.026,-.148],[-.19,y+.012,-.13],[-.268,y-.012,-.012],[-.253,y,.063],[-.195,y,.155],[0,y-.047,.21],[.195,y,.155],[.253,y,.063],[.268,y-.012,-.012],[.19,y+.012,-.13],[0,y+.026,-.148]],.029,fabric)
 }
 cord(p,brass,[[0,.634,-.164],[-.205,.624,-.142],[-.295,.602,-.018],[-.272,.614,.078],[-.212,.645,.175]],.006)
 cord(p,brass,[[0,.634,-.164],[.205,.624,-.142],[.295,.602,-.018],[.272,.614,.078],[.212,.645,.175]],.006)
 for(const s of sides){
  disk(p,brass,s*.241,.667,.207,.042)
  jewel(p,mist,s*.241,.667,.228,.014,.029,.008,light)
 }
 band(p,0x21162e,-.024,.301,.143,.202,leather)
 for(const y of [-.088,.044])band(p,brass,y,.305,.014,.208)
 for(const [y,z,r] of [[.487,.244,.089],[-.024,.213,.063]]){
  disk(p,midnight,0,y,z,r)
  ring(p,brass,0,y,z+.015,r,.009)
  ring(p,iris,0,y,z+.018,r*.73,.006)
  jewel(p,mist,0,y,z+.023,r*.29,r*.61,.017,light)
 }
}

// Astrolabes turn about their own hubs, with no translation of the mounting points.
export function oracleRig(torso,arms,wheels){
 const inner=[]
 for(let i=0;i<2;i++){
  const {a,el,leg,knee,s}=arms[i],wheel=wheels[i]
  wheel.position.set(.652*s,.486,-.445)
  const hub=g(wheel)
  inner.push(hub)
  ring(wheel,brass,0,0,0,.363,.013,metal,56)
  ring(wheel,platinum,0,0,0,.326,.005,metal,56)
  ring(hub,mist,0,0,0,.242,.005,light,48)
  ring(hub,iris,0,0,0,.213,.011)
  for(let j=0;j<24;j++){
   const b=PI*j/12
   jewel(wheel,j%3?brass:amethyst,.345*sin(b),.345*cos(b),.006,j%3?.007:.016,j%3?.018:.065,.009,j%3?metal:light,-b)
   if(j%4===0)jewel(hub,platinum,.25*sin(b),.25*cos(b),0,.026,.085,.019,metal,-b)
  }
  jewel(hub,mist,0,0,0,.043,.102,.032,light)
  sculpt(a,midnight,[[-.129,.158,.163],[-.082,.191,.192],[.02,.196,.193],[.123,.145,.156],[.159,.04,.062]],metal,24)
  band(a,brass,-.071,.195,.019,.197)
  band(a,iris,-.105,.182,.032,.187)
  band(el,brass,-.092,.145,.025,.144)
  band(el,brass,-.342,.102,.024,.104)
  for(let j=0;j<3;j++)band(leg,j===1?iris:brass,-.193-j*.031,.176,j===1?.042:.013,.192)
  for(const sign of sides){
   const edge=sign*.091
   cord(knee,brass,[[edge,.038,.154],[edge*.8,-.081,.161],[0,-.151,.157]],.006)
   cord(knee,iris,[[edge,-.158,.103],[edge*.77,-.257,.111],[edge*.48,-.398,.107],[0,-.461,.108]],.01)
  }
  cord(leg,brass,[[s*.146,-.071,.089],[s*.159,-.193,.087],[s*.146,-.319,.065],[s*.099,-.483,.084]],.007)
  for(let j=0;j<3;j++)jewel(leg,j===1?mist:platinum,s*.104,-.304-j*.051,.137-j*.009,.016,.032,.009,j===1?light:metal,-s*.19)
  jewel(knee,amethyst,0,-.036,.158,.029,.058,.014,light)
 }
 return (time,cycle,pace,fly,lean,skill,power,phase)=>{
  const release=sin(phase*PI)*power,slip=skill===2?release:0
  torso.rotation.x+=.31*slip+.036*pace*cos(cycle*2)+.1*fly
  torso.rotation.z+=.11*slip-.08*lean
  torso.rotation.y+=skill===0?.28*release:0
  for(let i=0;i<2;i++){
   const {s,a,el,knee,foot}=arms[i],lift=max(0,-s*cos(cycle))*pace
   wheels[i].rotation.set(.09*cos(time*1.6),s*(.21+.29*slip),s*(time*.37+release*.63))
   inner[i].rotation.set(.35*sin(time*1.51),.27*cos(time*1.8),-s*(time*.99+release*1.7))
   knee.rotation.x+=.19*lift
   foot.rotation.x+=.25*lift-.083*s*sin(cycle)*pace
   el.rotation.x-=.14*lift*(1-power)
   if(skill===0){a.rotation.x+=s>0?-.23*release:.48*power;el.rotation.x-=s<0?.92*power:0}
   if(skill===1){a.rotation.z-=s*.33*power;el.rotation.x+=.37*release}
   if(skill===2){a.rotation.x+=(s>0?-.36:.22)*slip;el.rotation.x+=.85*slip;a.rotation.z-=s*.53*slip;knee.rotation.x+=s>0?.44*slip:.11*slip}
   if(skill===3){a.rotation.x-=.89*release;a.rotation.z-=s*.37*power}
  }
 }
}
