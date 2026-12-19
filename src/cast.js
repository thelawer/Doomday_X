import {classicRig} from './heroes/classic-rig.js'
import {gambitRig} from './heroes/gambit-rig.js'
import {darkhold} from './heroes/darkhold.js'
import {floatingCollar,yoke,thunderArmor} from './heroes/mantles.js'
import {musculature,muscleLimb,tornShorts} from './heroes/musculature.js'
import {oracleHead,oracleRobe,oracleRig} from './heroes/storm-oracle.js'
import {cuirass,guards} from './heroes/solar-armor.js'
import {regentHead,regalia} from './heroes/solar-regent.js'
import {nexusRig} from './nexus.js'
import {sentryRig} from './sentry.js'
import {forge} from './forge.js'
import {mutantRig} from './mutants.js'
import {midnightRig} from './night-rig.js'
// Modular 3D suits, cut on one humanoid skeleton with individual proportions.
import * as T from 'three'
import {g,pi,tau,sides,sculpt,drape,shape,patch,lock,cord,oval,cube,jewel,disk,ring,band,bake,finishHero,mantle,black,onyx,gold,bronze,silver,steel,white,crimson,sky,metal,skin,light,hair,fabric,leather} from './tailor.js'
import {face} from './masks.js'
import {hands,star,hammerModel,shieldModel} from './relics.js'
const bodies=[0x193e70,0x171829,0xb21522,0x557745,0x1b293e,0x123966,0x212439,0x233449,0x412369,0x424c5d,0x084226]
const edge=[0xb21e27,0xa281de,gold,0x523559,silver,crimson,gold,0xffbc56,0xc088f8,0xc36a3a,steel]
const lights=[white,0xc075ff,sky,0xafff67,sky,0xff9935,0xffc164,0xffb326,0xcf79ff,0xff6525,0x16cc6e]
const mix=(a,b,q)=>a+(b-a)*q
const clamp=x=>Math.min(1,Math.max(0,x))
const hide=0x3e2725
// Separate axial roll from wrist bend. Clamping the swing keeps the palm connected
// to the arm in transition between locomotion, spell release and idle.
const aim=new T.Quaternion(),axial=new T.Quaternion(),swingQ=new T.Quaternion(),rest=new T.Quaternion()
const axisY=new T.Vector3(0,1,0),poseEuler=new T.Euler()
function wristPose(L,k,use){
 const {a,el,s,hand}=L
 const neutral=-s*(k===1?1.82:1.48)
 hand.quaternion.setFromAxisAngle(axisY,neutral)
 if(use<=.001)return
 const back=k===6
 if(back)poseEuler.set(-Math.PI+.08,s*.09,-.17)
 else poseEuler.set(-.08,s*.11,pi-s*(k===5?.245:.12))
 aim.copy(a.quaternion).multiply(el.quaternion).invert().multiply(rest.setFromEuler(poseEuler))
 axial.set(0,aim.y,0,aim.w).normalize()
 swingQ.copy(aim).multiply(rest.copy(axial).invert())
 const bend=swingQ.angleTo(rest.identity()),limit=back?.58:1.32
 if(bend>limit)swingQ.slerp(rest,1-limit/bend)
 hand.quaternion.slerp(swingQ.multiply(axial),use)
}
function chest(p,k,c,m,trim,flesh){
 const cap=k===0,pan=k===1,im=k===2,hulk=k===3,thor=k===4,doc=k===5,titan=k===6,doom=k===10
 const bright=lights[k]
 if(hulk){musculature(p,c);tornShorts(p,trim,true)}
 else sculpt(p,c,[[-.201,.252,.163],[-.038,.269,.18],[.117,.273,.168],[.275,.328,.184],[.419,.415,.223],[.517,.446,.231],[.605,.429,.202],[.688,.313,.167],[.771,.131,.126]],m,20,im||k===9?.69:.94)
 sculpt(p,hulk?trim:doc?0x17283a:c,[[-.374,.185,.124],[-.283,.299,.195],[-.166,.328,.184],[-.059,.276,.165]],hulk?fabric:m)
 if(hulk)sculpt(p,flesh,[[.58,.31,.156],[.73,.21,.15],[.86,.166,.138],[.96,.15,.134]],skin,24)
 else sculpt(p,doc||thor||cap||titan?flesh:black,[[.618,.227,.127],[.729,.123,.114],[.858,.117,.106],[.958,.127,.127]],skin)
 for(let s of sides){
 const points=a=>a.map(([x,y])=>[x*s,y])
 const path=a=>a.map(([x,y,z])=>[x*s,y,z])
 const panel=(col,pts,z,d=.014,style=m,b=.004,curve=0)=>patch(p,col,points(pts),z,d,style,b,curve)
 const seam=(col,pts,w,style=metal)=>cord(p,col,path(pts),w,style)
 // Sculpted chest, obliques and the folded back of the costume.
 if(!hulk&&k!==8){
 const pecCol=doom?steel:doc?0x154463:c,pecMat=doom?metal:m
 const pec=sculpt(p,pecCol,[[.345,.072,.051,.168,.148],[.385,.166,.088,.178,.156],[.46,.192,.094,.192,.16],[.568,.178,.072,.204,.145],[.618,.078,.05,.186,.13]],pecMat,14,.74)
 pec.scale.x=s
 }
 for(let j=0;j<3;j++){
 const y=.292-j*.113
 if(!doc&&!hulk&&!cap&&!pan&&!doom&&!im&&!titan){
 panel(j%2&&im?0x82111e:c,[[.008,y+.049],[.266-j*.019,y+.088],[.22-j*.014,y-.012],[.01,y-.052]],.183-j*.01,.021,metal,.004,.95)
 seam(steel,[[.007,y-.041,.215-j*.01],[.188,y-.01,.211-j*.01],[.247,y+.026,.17]],.006)
 }
 }
 if(cap){
 // Fit continuous woven panels around the waist and over the lower ribs.
 for(let j=0;j<4;j++)for(const front of sides){
  const pos=[],idx=[]
  const rows=[[-.006,.286,.197],[.117,.286,.19],[.275,.343,.2],[.316,.367,.214]]
  for(const [y,w,d] of rows)for(let i=0;i<=5;i++){
   const angle=(j+i/5)*.286
   const n=pos.length/3
   pos.push(s*w*Math.sin(angle),y,front*d*Math.cos(angle))
   if(i&&n>5)idx.push(n-7,n-6,n,n-7,n,n-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  shape(p,geo,j%2?crimson:white,0,0,0,1,1,1,fabric)
 }
 for(let j=0;j<2;j++)seam(j?hide:0x221923,[[.347,.68,-.089],[.315,.711,.048],[.302,.57,.228],[.352,.38,.21],[.29,.163,.108]],j?.029:.039,leather)
 seam(hide,[[.353,.667,-.092],[.188,.422,-.219],[.279,.214,-.122]],.039,leather)
 cube(p,steel,.306*s,.539,.259,.066,.067,.023,metal)
 }
 if(pan){
 for(let j=0;j<3;j++)for(let a of [-1,1])seam(j===0?0x906bc4:steel,[[.354,.562,a*.185],[.375-j*.023,.402,a*.21],[.28-j*.019,.211,a*.164],[.166-j*.015,.011,a*.162]],j?.005:.009,j?metal:light)
 for(let j=0;j<5;j++){
 const x=s*(.048+j*.072),y=.538+j*j*.008
 jewel(p,silver,x,y,.29-.005*j*j,.027,.086-j*.006,.02,metal,s*j*.149,-.2)
 }
 seam(silver,[[.005,.597,.243],[.225,.63,.255],[.373,.706,.087]],.012)
 }
 if(im||titan||k===9||k===7){
 panel(c,[[.028,.631],[.216,.689],[.401,.584],[.342,.432],[.135,.347],[.028,.413]],.238,.033,metal,.011,.85)
 seam(trim,[[.02,.603,.281],[.219,.642,.28],[.4,.567,.242]],.012)
 seam(black,[[.084,.374,.293],[.263,.405,.289],[.392,.499,.27]],.011)
 for(let j=0;j<4;j++){
 const y=.547-j*.124
 seam(j===0?trim:steel,[[.018,y-.061,-.239],[.184,y,-.229+j*.012],[.323,y+.059,-.164]],.019)
 }
 jewel(p,trim,s*.269,.497,-.19,.113,.204,.041,metal,-s*.55)
 seam(bright,[[.099,.525,-.248],[.201,.566,-.256],[.331,.564,-.223]],.013,light)
 }
 if(thor){
 for(let j=0;j<3;j++){
 let x=s*(.281-j*.058),y=.56-j*.236,z=.286-j*.03,r=.093-j*.012
 disk(p,steel,x,y,z,r+.025,.039);disk(p,silver,x,y,z+.025,r,.024)
 ring(p,0x385369,x,y,z+.042,r-.008,.007)
 disk(p,0x537389,x,y,z+.044,r*.76,.014,metal)
 ring(p,silver,x,y,z+.053,r*.63,.006)
 disk(p,sky,x,y,z+.054,r*.31,.014,light)
 }
 seam(silver,[[.044,.644,.168],[.203,.604,.222],[.388,.622,.164]],.014)
 }
 if(doom){
  // The cuirass wraps below the clasps, with overlapping flanges at the ribs.
  const edge=[[.016,.584],[.165,.654],[.348,.607],[.387,.49],[.309,.37],[.052,.319],[.016,.374]]
  panel(0x243640,edge,.252,.034,metal,.008,.91)
  panel(0x8a9fa6,[[.031,.572],[.172,.63],[.325,.59],[.359,.492],[.292,.393],[.062,.347],[.03,.39]],.278,.018,metal,.008,.91)
  seam(silver,[[.038,.39,.3],[.154,.438,.289],[.316,.531,.221]],.009)
  for(let j=0;j<3;j++){
   const y=.315-j*.077
   panel(j===0?0x485967:0x344652,[[.015,y],[.28,y+.052],[.243,y-.024],[.035,y-.069]],.23-.012*j,.02,metal,.005,.93)
   seam(steel,[[.036,y-.061,.254-.012*j],[.14,y-.04,.231-.012*j],[.245,y-.018,.196-.012*j]],.007)
  }
 }
 if(doc||doom||k===8){
 const hem=doc?0x0b213d:doom?0x092d1e:0x271440
 for(let j=0;j<4;j++){
 const y=.166+j*.128
 seam(hem,[[.307,y+.069,.118],[.191,y-.009,.16],[.009,y-.089,.208]],.021,fabric)
 }
 if(s===1)drape(p,c,[[-.67,.355,.248,0,.28,.021],[-.5,.338,.232,0,.25,.017],[-.32,.312,.212,0,.22,.013],[-.14,.295,.198,0,.2,.009],[-.04,.282,.19,0,.19,.005]],34,fabric,12,.016,hem,k===8?bright:gold)
 }
 if(doc){
 // Brocade lapels sit above the tunic and below the hanging amulet.
 for(let j=0;j<3;j++){
  const d=.035*j
  seam([0x092039,0x1b507b,0x103955][j],[[.26+d,.66,.155],[.173+d,.508,.27-d*.39],[.061+d,.35,.252-d*.25],[.012+d,.24,.216]],.025,fabric)
 }
 seam(0x5791ad,[[.252,.661,.173],[.155,.516,.293],[.055,.349,.274],[.01,.257,.23]],.005,fabric)
 seam(0x0b213d,[[s===1?.285:.261,.689,.118],[.136,.527,.224],[-.041,.268,.211],[-.23,.012,.129]],.052,fabric)
 seam(0x285b8a,[[.28,.693,.162],[.149,.512,.256],[-.018,.269,.254],[-.23,.01,.173]],.01,fabric)
 floatingCollar(p,s)
 yoke(p,s,true)
 seam(gold,[[.214,.578,.319],[.168,.498,.302],[.025,.435,.317]],.009)
 }
 if(thor)yoke(p,s,false)
 if(doom){
 cord(p,c,[[s*.04,.748,-.122],[s*.22,.72,-.075],[s*.35,.642,.05],[s*.28,.632,.195]],.048,fabric)
 for(let j=0;j<4;j++)seam(j%2?c:0x042615,[[.07,.748-j*.029,.123],[.254,.718-j*.032,.218],[.434,.632-j*.015,.153]],.043,fabric)
 const x=s*.276,y=.617
 disk(p,bronze,x,y,.218,.103,.055);disk(p,steel,x,y,.25,.084)
 ring(p,gold,x,y,.268,.091,.012)
 disk(p,black,x,y,.274,.064)
 cube(p,silver,x,y,.286,.017,.119,.014,metal);cube(p,silver,x,y,.286,.106,.018,.014,metal)
 }
 }
 if(cap)for(let a of [1,-1])star(p,0,.467,a>0?.291:-.263,.187)
 if(doom){
 for(let j=0;j<17;j++){
 const u=j/16-.5,x=u*.436
 let link=ring(p,gold,x,.476+u*u*.477,.325-.84*x*x,.018,.005,metal,10)
 link.scale.x=1.19;link.rotation.x=j%2?.9:0;link.rotation.y=-x*1.1
 }
 for(let j=0;j<6;j++){const x=-.232+j*.094;cord(p,0x102e22,[[x,.505,.185-.25*x*x],[x*.85,.26,.208-.25*x*x],[x*.81,.036,.181-.2*x*x]],.006,fabric)}
 for(let j=0;j<3;j++)band(p,j%2?silver:steel,.095+j*.065,.265+j*.008,.032,.175+j*.005,metal)
 }
 if(doc){
 disk(p,bronze,0,.435,.308,.098,.036)
 ring(p,gold,0,.435,.33,.092,.01)
 ring(p,gold,0,.435,.334,.054,.007)
 for(let s of sides)cord(p,gold,[[-.106,.435,.329],[0,.435+s*.036,.342],[.106,.435,.329]],.009)
 jewel(p,0x34ff8a,0,.435,.343,.031,.046,.02,light)
 }
 if(im||k===9||k===7||k===8){
 let y=.474
 disk(p,black,0,y,.27,.121,.051);ring(p,silver,0,y,.297,.11,.012)
 for(let i=0;i<12;i++){let a=i*pi/6;cube(p,gold,.089*Math.sin(a),y+.089*Math.cos(a),.306,.013,.024,.009,metal,-a)}
 disk(p,lights[k],0,y,.313,k===7?.043:.073,.014,light);ring(p,white,0,y,.324,.053,.005,light)
 }
 if(!hulk&&!im&&!pan){
 const strap=titan||k===9?gold:im?0x6c121b:hide
 for(let j=-1;j<=1;j++)band(p,j?strap:black,-.054+j*.05,.321,.061,.222,leather)
 for(let s of sides)for(let j=0;j<3;j++){
 const a=s*(.57+j*.35)
 cube(p,strap,.322*Math.sin(a),-.057,.228*Math.cos(a),.082,.148,.066,leather,0,0,a)
 oval(p,bronze,.361*Math.sin(a),-.04,.261*Math.cos(a),.013,.013,.013,metal)
 }
 cube(p,titan?gold:steel,0,-.054,.247,.204,.128,.027,metal)
 cube(p,black,0,-.054,.268,.166,.094,.021,metal)
 cube(p,doc||doom?gold:silver,0,-.054,.284,.117,.018,.021,metal)
 if(titan)jewel(p,gold,0,-.071,.309,.128,.21,.043,metal)
 }
}
function limb(root,torso,s,k,c,flesh,trim,m,bulk){
 const hulk=k===3,doc=k===5,thor=k===4,im=k===2,cap=k===0,titan=k===6,doom=k===10,pan=k===1,giant=k===9
 const exposed=hulk||thor,plate=doom||im||titan||giant||k===7,gauntlet=titan&&s===1
 const a=g(torso,s*(hulk?.425:k===8?.368:.408)*bulk,.582,0,'shoulder')
 const el=g(a,0,-.439,0,'elbow'),wrist=g(el,0,-.408,0,'wrist')
 const thickness=hulk?1.28:titan||giant?1.23:doc?.93:1
 const glove=k>=22?trim:cap||im?crimson:gauntlet?gold:doom?steel:exposed?flesh:doc?flesh:c
 const armColor=doom?steel:exposed?flesh:im?gold:cap?white:c
 const am=exposed?skin:plate?metal:fabric
 const upper=g(a);upper.scale.set(thickness,1,thickness)
 const lower=g(el);lower.scale.set(thickness,1,thickness)
 if(hulk||giant||titan)a.scale.setScalar(hulk?1.205:1.11)
 if(hulk)muscleLimb(upper,armColor,'upper',s)
 else if(exposed){
  sculpt(upper,armColor,[[-.462,.087,.089],[-.413,.096,.097],[-.36,.112,.128,0,.006],[-.294,.139,.163,0,.012],[-.217,.15,.178,0,.008],[-.162,.145,.164,.004*s],[-.097,.159,.166,.009*s],[-.014,.167,.176],[.065,.163,.16,-.023*s],[.116,.129,.133,-.053*s],[.15,.081,.089,-.096*s],[.165,.027,.031,-.118*s]],skin,32)
  oval(upper,armColor,-.045*s,.01,0,.135,.14,.145,skin)
 }else{
  sculpt(upper,armColor,[[-.459,.084,.086],[-.404,.096,.105],[-.329,.127,.14],[-.237,.15,.162],[-.117,.122,.127],[-.029,.155,.142],[.071,.145,.13],[.143,.09,.086,-.04*s],[.162,.038,.044,-.08*s]],am)
  oval(upper,armColor,-.045*s,.01,0,.135,.138,.142,am)
 }
 if(pan){
 // A continuous biceps ridge tapers into the inner elbow.
 lock(upper,armColor,[[.024*s,-.112,.064],[.011*s,-.202,.107],[-.008*s,-.286,.116],[-.019*s,-.359,.092],[-.022*s,-.43,.062]],.101,am,.75)
 lock(upper,exposed?hulk?0x457b35:0xb07152:steel,[[.117*s,-.08,.053],[.134*s,-.203,.045],[.121*s,-.316,.09],[.071*s,-.411,.066]],.011,am)
 }
 if(!plate&&!exposed){
  sculpt(upper,exposed?flesh:c,[[-.238,.073,.081,.046*s],[-.159,.127,.141,.026*s],[-.084,.164,.166,.009*s],[-.012,.168,.173],[.063,.166,.158,-.018*s],[.111,.139,.126,-.044*s],[.134,.095,.082,-.081*s],[.144,.036,.045,-.122*s]],am,28)
 }
 if(plate){
 const armor=doom?silver:titan?gold:c
 sculpt(upper,armor,[[-.131,.188,.181,.022*s],[-.049,.196,.19,.015*s],[.076,.187,.188],[.137,.151,.146],[.173,.041,.047]],metal,12,.74)
 for(let i=0;i<3;i++)band(upper,i===0?trim:doom?steel:c,-.134-i*.049,.195-i*.017,.027,.192-i*.016)
 for(let a of sides)cord(upper,doom?gold:trim,[[.158*s,-.087,.136*a],[.116*s,.061,.158*a],[.014*s,.151,.11*a]],.008)
 if(giant)jewel(upper,trim,s*.162,.125,0,.085,.226,.104,metal,-s*.41)
 }
 if(cap){band(upper,0x133970,-.147,.161,.12,.179,fabric);star(upper,0,-.121,.197,.073)}
 if(doc){
 band(upper,0x14405a,-.125,.165,.064,.182,fabric)
 for(let j=0;j<3;j++)band(upper,0x10324a,-.327-j*.041,.142-j*.012,.024,.149-j*.009,fabric)
 }
 const elCol=hulk?c:plate?(im?0x9c1220:doom?steel:titan?bronze:k===7?0x192735:c):armColor
 if(hulk)oval(el,flesh,0,0,0,.151,.155,.15,skin)
 else sculpt(el,elCol,[[-.122,.072,.076],[-.048,.108,.114],[.02,.112,.118],[.105,.084,.09]],am,22).scale.x=thickness
 const fore=hulk?flesh:thor?black:doom?0x8b9ba9:doc?c:glove
 if(hulk){
 muscleLimb(lower,fore,'lower',s)
 }else{
 sculpt(lower,fore,[[-.435,.074,.07],[-.418,.078,.075],[-.35,.086,.09],[-.24,.106,.113],[-.128,.132,.131],[-.071,.13,.122],[-.013,.105,.106],[.045,.088,.088]],plate?metal:k===22?fabric:leather,k>=22?28:16,plate?.76:1)
 if(thor)thunderArmor(upper,lower,s)
 else if(k===7){band(lower,bronze,-.382,.093,.029)}
 else if(gauntlet){
 sculpt(lower,gold,[[-.418,.105,.1],[-.248,.139,.137],[-.112,.163,.164],[-.062,.155,.15]],metal,12,.71)
 for(let j=0;j<6;j++)band(lower,j%2?bronze:gold,-.102-j*.059,.175-j*.011,.039)
 }else{
 for(let j=0;j<(k>=22?0:doc?8:4);j++){
 let w=doc?.125-j*.005:.141-j*.013
 let belt=band(lower,doc?j%2?0x5a281b:0x9b4b27:j===0?trim:plate?steel:fore,doc?-.177-j*.03:-.144-j*.072,w,doc?.031:.027,w+.004,doc?leather:metal)
 belt.rotation.z=doc?j%2?.124:-.126:0
 }
 if(doc){band(lower,gold,-.371,.102,.017);band(lower,gold,-.174,.133,.014)}
 else if(plate){
 patch(lower,doom?silver:c,[[-.112,-.04],[.111,-.04],[.073,-.354],[0,-.413],[-.072,-.367]],.103,.027,metal,.003,1.9)
 cord(lower,trim,[[0,-.054,.134],[0,-.347,.134]],.009)
 }
 if(pan)for(let j=-1;j<=1;j++)jewel(lower,0x9d6bdd,j*.053,-.206,.131,.017,.109,.013,light,-s*.11)
 }
 }
 const grasp=hands(wrist,s,k,flesh,glove)
 if(hulk||giant)grasp.hand.scale.setScalar(hulk?1.99:1.45)
 if(gauntlet)grasp.hand.scale.setScalar(1.74)
 const leg=g(root,s*(hulk?.173:.154)*bulk,-.214,0,'hip'),knee=g(leg,0,-.611,0,'knee'),foot=g(knee,0,-.596,0,'ankle')
 const pants=k===7?0x101727:hulk?trim:doc||titan||thor?onyx:im?gold:doom?0x183829:c
 const boots=k>=22?trim:cap||im?crimson:hulk?flesh:titan?gold:doom?steel:giant?c:black
 const legMat=im||giant?metal:fabric,bootMat=hulk?skin:plate?metal:k===22?fabric:leather
 const thigh=g(leg),calf=g(knee)
 thigh.scale.x=thigh.scale.z=calf.scale.x=calf.scale.z=k===7?.88:hulk?1.29:titan||giant?1.11:1
 if(s<0){
 const hipCol=hulk?trim:doc?0x0b213d:pants
 sculpt(root,hipCol,[[-.35,.155*bulk,.118],[-.26,.235*bulk,.168],[-.14,.265*bulk,.182],[-.04,.245*bulk,.168]],legMat,20,.88)
 }
 if(hulk){
 muscleLimb(thigh,flesh,'thigh',s)
 tornShorts(thigh,trim,false)
 oval(knee,flesh,0,0,0,.146,.154,.15,skin)
 oval(knee,flesh,0,-.012,.094,.091,.108,.069,skin)
 muscleLimb(calf,flesh,'calf',s)
 }else{
 sculpt(thigh,pants,[[-.625,.098,.104],[-.541,.118,.125],[-.419,.147,.151],[-.239,.17,.183],[-.111,.172,.189],[.035,.155,.166],[.118,.122,.142,-.025*s]],legMat)
 oval(thigh,pants,-.025*s,.01,0,.145,.145,.158,legMat)
 if(im||titan||giant)jewel(thigh,c,s*.097,-.26,.115,.089,.31,.075,metal)
 const kneeCol=im||cap||titan||giant||k===7?boots:doom?steel:pan||doc||thor?pants:boots
 oval(knee,kneeCol,0,0,0,.114*thigh.scale.x,.124,.128,bootMat)
 sculpt(calf,boots,[[-.618,.085,.089],[-.552,.094,.101],[-.41,.104,.125,0,-.012],[-.231,.131,.163,0,-.027],[-.137,.139,.156,0,-.024],[-.06,.118,.125],[.052,.106,.114]],bootMat)
 }
 if(!hulk&&!im&&!pan&&k!==7&&k<22){
 for(let [y,w] of [[-.503,.107],[-.429,.111],[-.151,.139]])band(calf,plate?steel:boots,y,w,.031,w+.027,bootMat)
 patch(calf,doom?silver:boots,[[-.103,.055],[0,.116],[.102,.058],[.092,-.095],[0,-.156],[-.091,-.087]],.108,.04,bootMat,.012,2.1)
 if(plate||thor){
 jewel(calf,doom?silver:trim,0,-.276,.122,.08,.228,.032,metal)
 cube(calf,steel,0,-.199,-.181,.065,.179,.02,metal)
 }
 }
 const shoe=g(foot);shoe.scale.x=hulk?1.5:1
 if(hulk){
  shoe.scale.z=1.22
  sculpt(shoe,flesh,[[-.145,.101,.169,0,.068],[-.129,.125,.201,0,.084],[-.088,.129,.211,0,.092],[-.049,.117,.183,0,.063],[.012,.087,.126,0,.013],[.083,.077,.104]],skin,32)
  for(let j=-2;j<=2;j++){
   const w=.031-.003*j
   oval(shoe,flesh,s*j*.048,-.099,.285-j*.015,w,.039,.06,skin)
   oval(shoe,0x708658,s*j*.048,-.071,.308-j*.015,.69*w,.011,.024,skin)
  }
 }else{
 oval(shoe,boots,0,.01,0,.085,.092,.095,bootMat)
 sculpt(shoe,boots,[[-.136,.115,.21,0,.081],[-.101,.122,.216,0,.079],[-.051,.113,.186,0,.062],[.009,.094,.118],[.046,.074,.089]],bootMat,14,.76)
 sculpt(shoe,black,[[-.151,.116,.213,0,.084],[-.12,.122,.221,0,.081]],leather,14,.71)
 }
 const jet=g(foot,0,-.138,0,'thruster')
 if(im||doom||k===7){
 const mat=im?sky:doom?0x16cc6e:0xffcd45
 jewel(jet,mat,0,-.145,0,.074,.231,.076,light)
 ring(jet,mat,0,0,0,.078,.012,light).rotation.x=pi/2
 }
 return {s,a,el,wrist,leg,knee,foot,jet,...grasp}
}
export function buildHero(parent,k,bot=false){
 const model=finishHero(assembleHero(parent,k,bot),k)
 return k===5?darkhold(model):model
}
function assembleHero(parent,k,bot){
 if(k>=22)return classicRig(parent,k,limb)
 if(k===21)return gambitRig(parent,limb)
 if(k===20)return sentryRig(parent,wristPose)
 if(k>=18)return nexusRig(parent,k,wristPose)
 if(k===16||k===17)return mutantRig(parent,k,wristPose)
 if(k>=11)return midnightRig(parent,k,wristPose)
 const root=g(parent,0,0,0,'champion-'+k),torso=g(root,0,0,0,'torso'),head=g(torso,0,.984,.024,'head')
 const cap=k===0,pan=k===1,im=k===2,hulk=k===3,thor=k===4,doc=k===5,titan=k===6,doom=k===10,solar=k===7,oracle=k===8,colossus=k===9
 const bulk=[1.02,.94,1.02,1.51,1.07,.91,1.32,1.04,.91,1.36,1.066][k]
 let c=bot?0x23474a:bodies[k],trim=edge[k],flesh=hulk?c:titan?0xa461af:0xde9467
 const m=im||titan||colossus||solar?metal:hulk?skin:fabric
 if(solar)regentHead(head)
 else if(oracle)oracleHead(head)
 else face(head,k,c,flesh,bot)
 if(hulk)head.position.set(0,1.016,.104)
 const suit=g(torso);suit.scale.x=bulk
 if(solar)cuirass(suit)
 else if(oracle)oracleRobe(suit)
 else chest(suit,k,c,m,trim,flesh)
 const cape=thor||doc||doom||oracle?mantle(torso,k,doom?c:pan?0x1a152c:doc?0x8c0b1e:oracle?0x482677:crimson):null
 const wings=[]
 if(solar||oracle||colossus)for(const s of sides){
 const wing=g(torso,s*(solar?.397:.364),.523,solar?-.263:-.196)
 wings.push(wing)
 if(colossus)for(let j=0;j<3;j++)jewel(wing,trim,s*(.141+.098*j),.124,-.11,.108,.264,.105,metal,-s*.246)
 }
 const arms=sides.map(s=>limb(root,torso,s,k,c,flesh,trim,m,bulk))
 const disc=cap?shieldModel(torso):null,hammer=thor?hammerModel(arms[0].hand):null
 if(hammer){
 hammer.position.set(.005,-.092,.063)
 hammer.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(-1,0,0),new T.Vector3(0,-1,0)))
 }
 if(solar)arms.forEach(guards)
 else if(!oracle)forge(k,suit,head,arms)
 const animateOutfit=solar?regalia(torso,arms,wings):oracle?oracleRig(torso,arms,wings):null
 bake(root)
 const discOffset=new T.Vector3(),gripMatrix=new T.Matrix4()
 let heldDisc=false
 function fitDisc(){
  if(!heldDisc)return
  const {a,el,wrist,hand}=arms[1]
  gripMatrix.identity()
  for(const joint of [a,el,wrist,hand]){joint.updateMatrix();gripMatrix.multiply(joint.matrix)}
  disc.position.set(0,-.092,.06).applyMatrix4(gripMatrix)
  disc.position.add(discOffset.set(0,0,.165).applyQuaternion(disc.quaternion))
 }
 const anchor=thor?g(hammer,0,.397,0):im?g(arms[1].hand,0,-.073,.074):g(arms[1].hand,0,-.121,.023)
 function motion(t,cycle,lean,fly,skill,power,stone,run,boss=false,phase=0,entry=0,portrait=0){
 const w=Math.sin(cycle)*run*(1-fly),breath=Math.sin(2.46*t+k),cast=skill===0||boss?power:0,guard=skill===1?power:0,move=skill===2?power:0,ult=skill===3?power:0
 if(head.userData.eyes){
 const blink=(t+.81*k)%4.69
 const open=blink<.159?1-.958*Math.sin(pi*blink/.159):1
 for(const eye of head.userData.eyes)eye.scale.y=open
 }
 const entrance=entry*(1-portrait)
 const hover=fly||(!run&&boss?1:0)
 const pace=run*(1-fly)
 torso.position.y=.012*breath+.033*pace*Math.cos(2*cycle)
 let pitch=pan?.29:hulk?.2:doc?.095:.136
 torso.rotation.set(.014+pitch*pace+.024*breath+(pan||colossus||cap?.27:.03)*move,.19*w-.15*cast+.13*breath*(1-run),-lean*.19)
 head.rotation.set(-torso.rotation.x*.77+.056,-.65*torso.rotation.y+.13*lean,-.23*torso.rotation.z)
 if(entrance){
 torso.rotation.y+=entrance*[.24,-.31,-.13,.15,.23,-.13,-.21,.2,-.24,.22,-.19][k]
 head.rotation.y-=torso.rotation.y*.56*entrance
 head.rotation.x+=entrance*(pan?.14:doc?.13:hulk?-.21:doom?-.088:-.06)
 if(pan||colossus){torso.rotation.x+=.18*entrance;torso.position.y-=.073*entrance}
 }
 if(im){torso.rotation.x+=fly*.97;head.rotation.x-=fly*.78}
 if(doc&&!run)head.rotation.x+=.095*(1-portrait)
 if(hulk&&!run){torso.rotation.x+=.19*(1-portrait);head.rotation.x-=.14*(1-portrait)}
 if(hulk)torso.rotation.x+=fly*(.17+.38*phase)+ult*.26
 if(thor)torso.rotation.x+=.34*fly
 if(doom)torso.rotation.x-=.085*fly
 if(doc||oracle||titan)torso.rotation.y+=move*.41
 const pose=run||boss?0:(1-portrait)*(skill>=0?1-power:1)
 if(pose){
 const twist=[-.28,-.13,.13,-.29,.32,-.1,.13,-.18,.21,-.27,.12][k]
 torso.rotation.y+=pose*twist
 head.rotation.y-=pose*(twist+[.18,.28,-.3,.24,-.18,.09,-.32,.16,-.14,.21,-.1][k])
 torso.rotation.z+=pose*(pan?-.15:im?.087:titan?-.051:.045)*(.87+.13*breath)
 if(pan){torso.rotation.x+=pose*.39;head.rotation.x-=.39*pose}
 if(im){torso.rotation.x-=.091*pose;head.rotation.x+=.153*pose}
 if(titan)head.rotation.x-=pose*.064
 }
 for(const L of arms){
 const {s,a,el,leg,knee,foot,hand,glyph,jet}=L,right=s>0
 const step=s*w,drop=Math.max(0,-s*Math.cos(cycle))*pace
 leg.rotation.set(-.1-.78*step-.27*drop-(1-run)*(right?.19:-.14),0,s*(.113+.078*(1-run)))
 knee.rotation.x=.222+1.16*drop
 foot.rotation.set(-.052+.21*drop,0,0)
 a.rotation.set(.24+step*.83-.19*(1-run),0,s*(.224+.04*breath+(hulk?.151:0)))
 el.rotation.set(-.52-.53*pace-.16*breath,0,0)
 if(!run){
 if(cap){a.rotation.x=right?-.29:.25;el.rotation.x=right?-.77:-.42}
 if(hulk){
  const flex=skill>=0?power:0
  a.rotation.set((right?.28:-.19)-flex*.82,-s*.28,s*((right?.24:.36)+.04*breath+flex*.42))
  el.rotation.x=(right?-.95:-.74)-.1*breath-flex*.42
  leg.rotation.x-=right?.15:.29
  knee.rotation.x+=right?.21:.38
 }
 if(pan){a.rotation.x=right?-.87:.2;a.rotation.z=s*.57;el.rotation.x=-.63}
 if(im){a.rotation.x=right?-1.06-.14*power:.128;el.rotation.x=right?-.73:-.18}
 if(doom||doc||oracle){a.rotation.z=s*(doc?.74:.53+.14*breath);a.rotation.x=-.44-.22*power;el.rotation.x=doc?(right?-1.33:-.87):right?-1.37:-.68}
 if(titan&&right){a.rotation.x=-.88-.24*power;a.rotation.z=.46;el.rotation.x=-1.43}
 if(thor&&!right){a.rotation.set(.04-.18*power,-.22,-.49);el.rotation.x=-.61}
 }
 if(hover){
 const u=hover
 let thigh=right?-.48:.35,bend=right?.61:.37,arm=right?-.71:.36,forearm=-.38,spread=.36
 if(im){arm=.34;forearm=-.18;spread=.38;thigh=.94+s*.12;bend=.19}
 if(hulk){arm=-2.55+phase*1.78;forearm=-.48;spread=.72;thigh=-.84+s*.37;bend=1.3}
 if(thor){arm=right?.89:-2.32;forearm=right?-.45:-.14;spread=.31;thigh=right?-.64:.41;bend=right?1.09:.35}
 if(solar){arm=-.19;forearm=-.36;spread=1.05;thigh=.12+s*.13;bend=.39}
 if(doom){arm=-.03;forearm=-.37;spread=.61+.1*breath;thigh=.07+s*.11;bend=.22}
 if(doc||oracle){arm=-.54;forearm=-1.08;spread=1.02;thigh=right?-.72:.11;bend=right?.82:.36}
 if(titan&&right){arm=-1;forearm=-1.26;spread=.38}
 if(pan||cap||colossus){thigh=right?-1:.23;arm=right?-.72:.54;bend=right?1.03:.69}
 leg.rotation.x=mix(leg.rotation.x,thigh,u);knee.rotation.x=mix(knee.rotation.x,bend,u);foot.rotation.x+=.46*u
 a.rotation.x=mix(a.rotation.x,arm,u);a.rotation.z=mix(a.rotation.z,s*spread,u);el.rotation.x=mix(el.rotation.x,forearm,u)
 }
 if(run||skill>=0||boss){
 if((right&&!thor)||(!right&&thor)||doc||oracle){
 a.rotation.x=mix(a.rotation.x,thor?-2.04:-1.36,cast)
 el.rotation.x=mix(el.rotation.x,-.18,cast)
 a.rotation.z=mix(a.rotation.z,s*(doc?.68:.31),cast)
 }
 if(hulk&&guard)a.rotation.z+=s*.63*guard
 if(hulk&&cast&&!right){a.rotation.z+=s*.42*cast;a.rotation.x+=.51*cast}
 if(guard){a.rotation.x=mix(a.rotation.x,-.71,guard);el.rotation.x=mix(el.rotation.x,-1.58,guard);a.rotation.z=mix(a.rotation.z,s*.45,guard)}
 if(ult){
 if(hulk||colossus){
 const slam=clamp((1-ult)*2.7)
 torso.rotation.x+=.208*slam*ult
 a.rotation.x=mix(a.rotation.x,-2.64+slam*1.85,ult)
 el.rotation.x=mix(el.rotation.x,-.42+.3*slam,ult)
 a.rotation.z=mix(a.rotation.z,s*(.81-.57*slam),ult)
 }else{
 const raise=hulk||thor||solar||colossus?-2.72:im?.21:-1.17
 a.rotation.x=mix(a.rotation.x,raise,ult)
 a.rotation.z=mix(a.rotation.z,s*(titan?.29:im?1.08:.93),ult)
 el.rotation.x=mix(el.rotation.x,titan&&right?-1.14:-.31,ult)
 }}
 if(move&&!fly){
 a.rotation.x=mix(a.rotation.x,pan?-1.57:doc||oracle||titan?-.97:.51,move)
 el.rotation.x=mix(el.rotation.x,doc||oracle?-1.06:-.43,move)
 a.rotation.z=mix(a.rotation.z,s*(doc||oracle?1.25:.39),move)
 if(pan){leg.rotation.x-=move*.44;knee.rotation.x+=move*.78}
 }
 }
 if(entrance){
 const e=entrance
 if(cap){a.rotation.x-=right?.22*e:.56*e;el.rotation.x-=right?.27*e:.54*e;a.rotation.z-=right?.2*e:0}
 if(pan){a.rotation.z+=.56*s*e;a.rotation.x-=e*(right?.31:.78)}
 if(im){a.rotation.z+=right?.24*e:-.27*e;a.rotation.x+=right?-.08*e:.36*e}
 if(hulk){a.rotation.x-=.29*e;a.rotation.z+=.21*s*e}
 if(thor&&!right){a.rotation.z-=.34*e;a.rotation.x-=.22*e}
 if(doc){a.rotation.z+=s*(right?.16:-.43)*e;el.rotation.x+=s*.17*e}
 if(titan&&right){a.rotation.z+=.19*e;el.rotation.x-=.25*e}
 if(solar||oracle){a.rotation.z+=s*e*.8;a.rotation.x-=.45*e}
 if(colossus){a.rotation.z+=s*.35*e;el.rotation.x-=.62*e}
 if(doom){a.rotation.x-=right?.31*e:.16*e;a.rotation.z+=s*e*.39}
 }
 if(portrait){
 a.rotation.z=mix(a.rotation.z,s*.22,portrait)
 a.rotation.x=mix(a.rotation.x,.14,portrait)
 el.rotation.x=mix(el.rotation.x,-.48,portrait)
 }
 if(pose&&(pan||im||titan)){
 const row=(pan?right?[-.74,.89,-.76,-1.04,1.14,.48]:[.51,.99,-.84,-.19,.92,.51]:
 im?right?[-1.04,.55,-.68,-.62,.58,.21]:[.61,.4,-.3,.18,.37,.16]:
 right?[-.71,.56,-1.65,-.42,.43,.32]:[.24,.34,-.49,.08,.18,.27])
 const [arm,spread,bend,thigh,shin,stance]=row
 a.rotation.x+=(arm-(pan?right?-.87:.2:im?right?-1.06-.14*power:.128:right?-.88-.24*power:.05)+.054*breath)*pose
 a.rotation.z+=s*(spread-(pan?.57:im||!right?.224:.46)+.039*breath)*pose
 el.rotation.x=mix(el.rotation.x,bend+.063*Math.sin(t*2.46+k-.86),pose)
 leg.rotation.x=mix(leg.rotation.x,thigh,pose);leg.rotation.z=mix(leg.rotation.z,s*stance,pose)
 knee.rotation.x=mix(knee.rotation.x,shin,pose)
 foot.rotation.x+=pose*(im?.29:-(thigh+shin)*.82)
 foot.rotation.y+=pose*s*.24;foot.rotation.z-=pose*s*stance*.72
 }
 const focus=doc||oracle||right&&(im||doom||titan)
 const release=Math.max(cast,guard,ult,move*(doc||oracle||titan?1:0))
 const openness=focus?(!run?1:Math.max(release,(doc||oracle)?.29:.08))*(im?1-hover:1):pan?.85:im?hover*.62:0
 // Ease into the trailing palm before the raised arm crosses the roll boundary.
 const aimWeight=im?openness*clamp(1-hover/.86):openness
 wristPose(L,k,focus?aimWeight*(1-portrait):0)
 if(hammer&&!right)hammer.visible=!(run&&cast>.12)
 if(glyph){
 glyph.visible=doom?power>.03&&(skill>=0||boss):!(doc&&root.userData.corrupt)&&(!run||power>.02||boss)
 glyph.rotation.z=doom?.22*power:s*t*(1.02+1.14*power)
 const watoomb=doc&&skill===3&&!boss&&power>.02
 glyph.scale.setScalar(doom?(.56+.21*power)*clamp(power*5):watoomb?.31+.09*power:(doc?.69:.61)+.18*power)
 }
 jet.visible=(im||doom)&&fly>.12
 jet.scale.y=1+.19*Math.sin(t*39+s)
 L.flex(t,power,hulk&&skill===0?cast:openness)
 L.stones.forEach((m,i)=>m.scale.setScalar(i===stone?1.12+.089*breath:.95))
 }
 if(disc){
 const attack=cast>.06&&run
 disc.visible=!attack
 heldDisc=!run||guard>0
 if(heldDisc){
 disc.rotation.set(-.11,.24-.21*guard,-.079)
 fitDisc()
 }else{
 disc.position.set(0,.344,-.26)
 disc.rotation.set(.055,pi,.025*breath)
 }
 }
 if(cape)cape(t,run,fly,lean,power+.43*entrance,skill,phase)
 if(animateOutfit)animateOutfit(t,cycle,pace,fly,lean,skill,power,phase)
 else wings.forEach((wing,j)=>{
 const s=j?1:-1
 wing.rotation.set(.07+.25*fly,s*.11,s*.13)
 })
 }
 return {root,hand:anchor,arms,wings,head,torso,disc,hammer,fitDisc:disc?fitDisc:null,
 tuck(h){
 for(const {s,a,leg,knee,foot} of arms){
 leg.rotation.x=mix(leg.rotation.x,s>0?-1.14:.14,h)
 knee.rotation.x=mix(knee.rotation.x,s>0?1.35:1.06,h)
 foot.rotation.x+=.24*h;a.rotation.z+=s*.27*h
 }
 torso.rotation.x+=h*.105;head.rotation.x-=.086*h
 },
 pose(t,f=0,stone=0,boss=false){motion(t,0,0,0,-1,f,stone,0,boss)},
 reveal(t,f,entry,portrait){motion(t,0,0,0,-1,f,Math.floor(t*1.6)%6,0,false,0,entry,portrait)},
 run(t,cycle,lean,fly,skill,power,stone=0,phase=0){motion(t,cycle,lean,fly,skill,power,stone,1,false,phase)},
 demo(t,skill,power,fly=0,phase=.5){motion(t,0,0,fly,skill,power,Math.floor(t*2)%6,0,false,phase)}}
}
export function doomRig(parent,glow,bot=false){
 const root=g(parent),model=buildHero(root,10,bot)
 model.root.scale.setScalar(.746);model.root.position.y=1.175;model.root.rotation.y=pi
 const shadow=glow(parent,0x000000,2.16,1.54,.82,0,.03,0)
 // Use a floor-aligned contact shadow rather than an additive light.
 const mat=new T.MeshBasicMaterial({map:shadow.material.map,color:0x020607,transparent:true,opacity:.87,depthWrite:false})
 shadow.removeFromParent()
 const base=new T.Mesh(new T.PlaneGeometry(2.03,1.88),mat);parent.add(base);base.rotation.x=-pi/2
 return {root,shadow:base,hand:model.hand,model,pose(t,cycle,run,lean,fly,cast,summon,requested=-1,amp=0,phase=.5){
 let skill=summon>.05?3:cast>.02?0:fly>0?2:-1
 if(requested>=0&&amp>0)skill=requested
 if(run>.1)model.run(t,cycle,lean,fly,skill,Math.max(amp,cast,summon),0,phase)
 else if(skill>=0)model.demo(t,skill,Math.max(cast,summon),fly,phase)
 else model.pose(t,0)
 base.position.set(root.position.x,.031,root.position.z);base.visible=root.visible
 base.material.opacity=.89-.66*fly
 }}
}
