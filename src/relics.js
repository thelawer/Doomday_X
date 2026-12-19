import {g,pi,tau,sides,sculpt,patch,lock,cord,oval,cube,jewel,disk,ring,band,bake,black,onyx,gold,bronze,silver,steel,white,crimson,sky,metal,skin,light,hair,fabric,leather} from './tailor.js'
export const gems=[0xaf45ff,0x278cff,0xff2342,0x21fa82,0xffd628,0xff812b]
export function star(p,x,y,z,r,c=white){
 let pts=Array.from({length:10},(_,i)=>[x+Math.sin(i*pi/5)*r*(i%2?.43:1),y+Math.cos(i*pi/5)*r*(i%2?.43:1)])
 patch(p,c,pts,z,.013,metal,.002)
}
export function shieldModel(p){
 const d=g(p,0,0,0,'Vibranium')
 disk(d,steel,0,0,-.021,.522,.066)
 for(let [i,r] of [.508,.411,.313,.226].entries()){
 disk(d,[0xb31121,silver,0xb31121,0x153d7e][i],0,0,.012+i*.025,r,.033)
 ring(d,i===0?silver:steel,0,0,.027+i*.025,r,.004)
 }
 star(d,0,0,.11,.204)
 for(let i=0;i<24;i++){
 let a=i*tau/24
 cube(d,steel,.466*Math.sin(a),.466*Math.cos(a),.03,.003,.032,.003,metal,-a)
 }
 cord(d,0x542b15,[[0,-.171,-.068],[0,-.121,-.159],[0,0,-.165],[0,.118,-.159],[0,.172,-.081]],.024,leather)
 for(let s of sides)cord(d,0x471f12,[[s*.11,-.1,-.052],[s*.11,0,-.137],[s*.11,.1,-.052]],.026,leather)
 bake(d);return d
}
export function hammerModel(p){
 const d=g(p,0,0,0,'Mjolnir')
 band(d,0x522a1b,.014,.038,.79,.038,leather)
 for(let i=0;i<11;i++)band(d,i===0?gold:steel,-.376+i*.064,.041,.016)
 cord(d,0x55311d,[[0,-.365,0],[.04,-.564,.019],[.112,-.584,.04],[.108,-.462,.029],[0,-.365,0]],.016,leather)
 band(d,steel,.382,.091,.411)
 const block=[[-.27,.284],[-.218,.238],[.222,.238],[.27,.284],[.27,.512],[.217,.557],[-.217,.557],[-.27,.512]]
 patch(d,0x778693,block,-.13,.26,metal,.017)
 for(const s of sides){
 for(let j=0;j<3;j++)cube(d,j===1?black:silver,s*(.181+.025*j),.397,0,.017,.321,.29,metal)
 for(let j=0;j<4;j++){
 let o=g(d,.035*s,.39,s*.153)
 o.rotation.z=j*pi/2
 cord(o,0x20343d,[[0,.017,0],[-.051,.081,0],[0,.123,0],[.049,.073,0],[0,.017,0]],.008)
 }
 for(let j=0;j<2;j++)cord(d,j?0xffd036:steel,[[.181*s,.538,.155],[.142*s,.477,.157],[.157*s,.412,.158],[.071*s,.339,.152],[.053*s,.251,.157]],j?.003:.011,j?light:metal)
 cube(d,silver,.28*s,.395,0,.018,.229,.234,metal)
 }
 bake(d);return d
}
function seal(p,runeColor,subColor=0xffdf96,baseRing=0,detailed=false){
 const segments=detailed?44:24,count=detailed?36:20
 for(let [idx,r] of [.23,.26,.336,.349,.436,.46].entries())ring(p,baseRing&&idx%2?baseRing:runeColor,0,0,0,r,baseRing&&idx%2?.009:.0048,baseRing&&idx%2?metal:light,segments)
 for(let i=0;i<count;i++){
 const a=i*tau/count
 cube(p,i%2?runeColor:subColor,.392*Math.sin(a),.392*Math.cos(a),0,.014,i%2?.045:.069,.009,i%2?light:baseRing?metal:light,-a)
 if(i%2===0)cube(p,runeColor,.393*Math.sin(a+.045),.393*Math.cos(a+.045),0,.008,.048,.008,light,-a+.68)
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
 const a=i*pi/2+j*pi/4
 cube(p,baseRing&&j?baseRing:runeColor,.224*Math.sin(a),.224*Math.cos(a),0,.448,.008,.006,baseRing&&j?metal:light,-a)
 }
}
// Local convention at rest: fingers -Y, palm +Z, thumb +s X.
// s=+1 is the character's LEFT. Both hands use proper rotations, no negative scaling.
export function hands(wrist,s,k,flesh,glove){
 const hand=g(wrist,0,0,0,'hand'),titan=k===6&&s===1,doc=k===5,doom=k===10
 const grip=k===4&&s===-1,claw=k===1,im=k===2
 const bare=k===18||doc||k===3||k===4||k===20
 const c=bare?flesh:glove,m=k>=21?leather:k===16||k===17?leather:k===14?7:k===11||k===15?leather:bare?skin:im||k===6||k>=7?metal:leather
 const open=k>=18||k===16||doc||claw||im||k===8||doom&&s===1
 const fingers=[],stones=[],palm=g(hand),crease=bare?(k===3?0x395c25:0xab5939):black
 hand.scale.setScalar(titan?1.61:k===3?1.34:doc?1.07:open?1:1.105)
 const trim=titan?0xffd66a:im?gold:silver
 // Rounded carpus joins the cuff even when the hand bends back.
 oval(palm,c,0,0,0,.065,.055,.053,m)
 sculpt(palm,c,[[-.154,.066,.027,0,-.007],[-.121,.082,.041,0,-.004],[-.076,.079,.045],[-.032,.065,.046],[.014,.058,.042]],m,9,.78)
 oval(palm,c,s*.039,-.076,.035,.039,.061,.021,m,-s*.29)
 if(bare){
 cord(palm,crease,[[-s*.061,-.111,.026],[0,-.103,.04],[s*.036,-.112,.05]],.0019,skin)
 cord(palm,crease,[[s*.045,-.111,.049],[s*.008,-.087,.046],[s*.007,-.06,.045],[s*.029,-.031,.044]],.0016,skin)
 }
 for(let j=0;j<4;j++){
 const size=[.91,1,.94,.74][j],x=s*(1.5-j)*.039
 const finger=g(palm,x,-.131+[.002,0,.005,.016][j],-.007,'finger'+j)
 finger.scale.set(j===3?.86:1,size,1)
 const mid=g(finger,0,-.061,0,'middle'),tip=g(mid,0,-.044,0,'tip')
 const radius=k===3?.0245:m===metal?.0205:.019
 for(const [n,bone] of [finger,mid,tip].entries()){
 const len=[.061,.044,.038][n],r=radius*(1-.085*n)
 const exposed=k===21&&n>0&&(j===0||j===3)
 sculpt(bone,exposed?flesh:c,[[-len-.004,r*.62,r*.67],[-len+.003,r*.94,r],[-len*.52,r*.97,r],[-.006,r,r],[.005,r*.85,r*.92]],exposed?skin:m,6,.88)
 if(n===0)oval(bone,c,0,-.002,-.007,r*(k===3?1.24:1.12),r*1.12,r*(k===3?1.2:1),m)
 if(k===3&&n<2)oval(bone,0x2f5f1e,0,-.006,-.022,r*.78,r*.42,r*.45,skin)
 if(m===metal){
 band(bone,n===0?trim:steel,-.006,r*1.06,.007,r*1.06)
 cube(bone,titan?gold:c,0,-len*.55,-r*.81,r*1.44,len*.63,.011,metal)
 }else if((bare||exposed)&&n===2)oval(bone,k===3?0x719948:0xe3ad90,0,-.021,-.015,.01,.013,.003,skin)
 }
 if(k===3)lock(palm,0x436339,[[x,-.128,-.029],[x*.78,-.094,-.04],[x*.52,-.048,-.041],[x*.28,-.017,-.038]],.004,skin)
 else cord(palm,bare?crease:steel,[[x,-.128,-.041],[x*.81,-.087,-.045],[x*.49,-.028,-.042]],bare?.0016:.003,m)
 if(doc&&s<0&&(j===1||j===0))band(finger,gold,-.025,.022,.01,.022)
 if(claw||k===14||k===13)lock(tip,silver,[[0,-.018,-.008],[0,-.096,.008],[s*.005,-.147,.052]],.016,metal,1)
 fingers.push({finger,mid,tip})
 }
 if(k===3)oval(palm,c,s*.042,-.064,.024,.048,.055,.046,skin)
 const thumb=g(palm,s*.054,-.051,.022,'thumb'),thumbEnd=g(thumb,0,-.059,0,'thumbTip')
 for(const bone of [thumb,thumbEnd]){
 const tr=k===3?1.22:1
 const bareTip=k===21&&bone===thumbEnd
 sculpt(bone,bareTip?flesh:c,[[-.061,.012*tr,.014*tr],[-.052,.022*tr,.019*tr],[-.018,.026*tr,.024*tr],[.008,.026*tr,.026*tr]],bareTip?skin:m,7)
 if(m===metal)band(bone,trim,-.015,.027,.007,.027)
 }
 if(titan){
 const back=g(palm,0,0,0,'gauntlet back');back.rotation.y=pi
 patch(back,0x89501b,[[-.088,-.119],[-.081,-.021],[-.059,.028],[0,.056],[.061,.027],[.083,-.02],[.088,-.12],[0,-.142]],.04,.016,metal,.006)
 for(let s of sides){
 patch(back,gold,[[s*.078,-.103],[s*.081,-.032],[s*.057,.018],[s*.003,.04],[s*.043,-.021],[s*.04,-.081]],.056,.006)
 cord(back,0xffdd87,[[s*.079,-.097,.068],[s*.065,-.041,.074],[s*.036,.006,.067],[0,.039,.065]],.004)
 }
 ring(back,gold,0,-.042,.067,.041,.006)
 ring(back,black,0,-.042,.068,.036,.003)
 for(let i=0;i<6;i++){
 const x=i>=4?0:(i-1.5)*.044,y=i===5?.026:i===4?-.042:-.116+Math.abs(x)*.184,r=i===4?.03:.018
 disk(back,black,x,y,.059,r+.005,.018);ring(back,0xffd779,x,y,.074,r+.001,.004)
 const slot=g(back,x,y,.077,'Infinity '+i)
 oval(slot,gems[i],0,0,0,r*.91,r,.016,light)
 oval(slot,white,-r*.29,r*.27,.016,r*.27,r*.19,.004,light);stones.push(slot)
 }
 }else if(im){
 disk(palm,black,0,-.076,.048,.044);disk(palm,sky,0,-.076,.061,.033,.01,light);ring(palm,silver,0,-.076,.066,.041,.005)
 }else if(m===metal){
 patch(palm,c,[[-.052,-.02],[-.067,-.107],[0,-.126],[.066,-.107],[.051,-.02]],-.056,.012,metal,.003)
 }
 let glyph=null
 if(doc||k===8||doom&&s>0){
 glyph=g(hand,0,-.104,-.106,'palm halo')
 if(doom)seal(glyph,0x0db85c,0x19e67a,0x02160c)
 else seal(glyph,doc?0xffa53c:0xbb77ff,0xffdf96,0,doc)
 }
 const center=g(hand,0,-.089,.061,'palm focus')
 return {hand,glyph,stones,fingers,thumb,center,flex(t,power,pose=1){
 const spread=open||k===3?pose:0
 for(let j=0;j<4;j++){
 const {finger,mid,tip}=fingers[j]
 const gesture=k===3?.074:doc?(s>0?[.045,.06,.79,.19]:[.08,.066,.48,.76])[j]:k===20?[.02,.01,.02,.04][j]:claw?.33:im?.035:doom?[.15,.21,.31,.4][j]:.16
 const bend=grip?.87:1-spread+spread*gesture
 const wave=spread*.047*Math.sin(t*2.8+s*1.38+j*.73)
 finger.rotation.z=s*spread*([.2,.061,-.105,-.288][j])*(.78+.27*power)
 finger.rotation.x=-(bend*1.29+wave)
 mid.rotation.x=-(bend*1.54+wave)
 tip.rotation.x=-(bend*.93+wave)
 }
 thumb.rotation.order='ZXY'
 thumb.rotation.z=s*(-.045+1.04*spread)
 thumb.rotation.x=-(1.14-.85*spread)
 thumbEnd.rotation.z=s*(-1.12+1.27*spread)
 thumbEnd.rotation.x=-.18-.17*spread
 }}
}
