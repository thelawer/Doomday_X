import {crop,temples,thunder} from './coiffure.js'
import {anatomy,visorPanel} from './anatomy.js'
// Portraits for the five exposed faces. Build the cheek, orbital rim, mouth and
// distinctive profiles separately so the silhouettes read even in side light.
import {g,pi,sides,sculpt,patch,lock,cord,oval,cube,jewel,disk,ring,band,black,onyx,gold,bronze,silver,steel,white,crimson,sky,metal,skin,light,hair,leather,fabric} from './tailor.js'
const profiles={
 18:[-.209,.046,.111,.14,.144,.13,.93],
 // chin height / chin width / jaw width / cheek width / temple / high forehead / squareness
 0:[-.211,.063,.125,.148,.148,.135,.84],
 3:[-.232,.098,.168,.182,.168,.138,.78],
 4:[-.217,.066,.128,.149,.148,.146,.87],
 5:[-.196,.061,.124,.149,.146,.141,.86],
 6:[-.249,.094,.159,.168,.168,.144,.77],
 20:[-.208,.055,.121,.144,.143,.135,.88]
}
export function portrait(h,k,body,base){
 const cap=k===0,hulk=k===3,thor=k===4,doc=k===5,titan=k===6,sentry=k===20
 const mid=hulk?0x528532:titan?0x8c4a96:doc?0xbb755b:0xc77b56
 const roots=thor?0x814324:sentry?0x8f5b12:hulk?0x0e1c14:titan?0x412142:0x16141a
 const ink=titan?0x321832:hulk?0x101909:0x381f21
 const skinColor=doc?0xba8068:thor?0xd88b5c:base

 h.scale.set(...(titan?[1.17,1.1,1.12]:hulk?[1.36,1.18,1.24]:doc?[1.018,1,1]:thor?[1.05,1.03,1.04]:sentry?[1.03,1.04,1.02]:[1.02,1.02,1]))
 anatomy(h,k,profiles[k],skinColor,ink,roots)
 for(const s of sides){
 const path=pts=>pts.map(([x,y,z])=>[s*x,y,z])
 const stroke=(color,pts,w,m=skin)=>cord(h,color,path(pts),w,m)
 const line=(color,pts,w,m=skin)=>lock(h,color,path(pts),w,m)
 const cut=(color,pts,z,d=.007,m=skin)=>patch(h,color,pts.map(([x,y])=>[x*s,y]),z,d,m,.0007)
 if(cap){
 // Short blue mask with side wings, cheek cutouts and chin strap.
 visorPanel(h,s,body)
 stroke(0x081729,[[.144,.033,.054],[.136,-.092,.092],[.084,-.171,.148],[0,-.19,.166]],.016,leather)
 stroke(steel,[[.14,.038,.096],[.123,-.024,.142],[.079,-.035,.169],[.029,-.032,.174]],.0024,metal)
 stroke(white,[[.039,.074,.187],[.01,.162,.164],[0,.171,.161]],.009,metal)
 cut(white,[[.128,.064],[.198,.108],[.158,.021],[.138,.011]],.054,.022,metal)
 cut(silver,[[.134,.027],[.187,.062],[.161,.011],[.144,-.015]],.055,.019,metal)
 cube(h,steel,s*.124,-.117,.128,.025,.047,.016,metal,-s*.41)
 }
 if(titan){
 // Broad cheek guards frame the recessed purple face and fluted chin.
 stroke(gold,[[0,.059,.178],[.121,.085,.159],[.211,.183,.067]],.021,metal)
 cut(gold,[[.117,.085],[.18,.149],[.186,-.047],[.158,-.106],[.141,-.029]],.105,.042,metal)
 stroke(bronze,[[.149,.08,.146],[.163,.001,.145],[.155,-.067,.15]],.006,metal)
 jewel(h,gold,.179*s,.16,.043,.046,.147,.055,metal,-s*.412)
 }
 }
 if(cap){
 sculpt(h,body,[[.032,.158,.174],[.065,.159,.175],[.132,.151,.17],[.197,.118,.136],[.227,.059,.093],[.231,.018,.033]],leather,24,.84)
 patch(h,body,[[-.027,.089],[.027,.089],[.012,-.002],[0,-.017],[-.012,-.002]],.166,.018,leather,.002)
 for(let s of sides){
 cord(h,0x0f2440,[[s*.144,.005,.091],[s*.121,.043,.139],[s*.056,.048,.171],[s*.017,.023,.181]],.006,leather)
 cord(h,0x456794,[[.037*s,.063,.169],[.091*s,.084,.146],[.143*s,.079,.08]],.004,leather)
 }
 cube(h,white,0,.108,.183,.054,.011,.01,metal)
 oval(h,mid,0,-.15,.151,.035,.007,.006,skin)
 return
 }
 if(titan){
 sculpt(h,0x1b2235,[[.072,.178,.158],[.135,.181,.169],[.194,.14,.144],[.238,.087,.099],[.256,.015,.057]],metal,18,.76)
 patch(h,gold,[[-.027,.088],[0,.25],[.027,.088],[0,.047]],.158,.02)
 return
 }
 if(hulk)return crop(h)
 if(thor)return thunder(h)
 if(k===18||k===20)return
 temples(h)
}
// Custom crests with different silhouettes for the three rulers.
export function crest(h,k,body){
 const sun=k===7,oracle=k===8
 const trim=sun?gold:oracle?0xb896ef:steel,lit=sun?0xffdf76:oracle?0x9beeff:0xff6017
 const dark=oracle?0x0d091d:sun?0x67200d:0x1c222b
 sculpt(h,dark,[[-.208,.07,.068,0,.066],[-.12,.135,.12,0,.022],[.038,.158,.154],[.152,.143,.136],[.205,.046,.078]],metal,18,.72)
 for(const s of sides){
 const cut=(color,pts,z,d=.017,m=metal,curve=0)=>patch(h,color,pts.map(([x,y])=>[x*s,y]),z,d,m,.002,curve)
 if(sun){
 for(let n=0;n<3;n++)cord(h,n===1?lit:bronze,[[s*.129,-.012-n*.024,.165],[s*.095,-.042-n*.024,.161],[s*.081,-.075-n*.024,.16]],.003,n===1?light:metal)
 for(let j=0;j<4;j++)cut(j%2?0xc17419:0xffcb5e,[[.035,.142-j*.043],[.212+j*.013,.338-j*.094],[.152,.04-j*.041],[.066,-.022-j*.042]],.073-j*.006)
 cut(gold,[[0,.223],[.081,.117],[.18,.162],[.107,.047],[0,-.006]],.151)
 cut(lit,[[.019,.018],[.125,.048],[.072,-.004],[.042,-.018]],.17,.008,light)
 cut(0xfcc250,[[.136,.034],[.06,-.034],[.019,-.118],[.089,-.171],[.133,-.06]],.136)
 }else if(oracle){
 const plate=(col,pts,z,d=.012,m=metal,curve=1.45)=>{
  const o=patch(h,col,pts.map(([x,y])=>[x*s,y]),z,d,m,.0018),P=o.userData.geo.attributes.position
  for(let i=0;i<P.count;i++)P.setZ(i,P.getZ(i)-curve*P.getX(i)**2)
  o.userData.geo.computeVertexNormals()
 }
 // Sculpted multi-plate astral visor, cheekbones, brow & lower respirator mask (all inside hood bounds).
 plate(0x251b46,[[0,.174],[.106,.128],[.136,.056],[.124,.024],[.021,.046],[0,.076]],.156,.016,metal,1.35)
 plate(0x1b1335,[[.008,.06],[.125,.058],[.129,.002],[.095,-.028],[.025,-.016]],.165,.006,fabric,1.5)
 plate(0x30235a,[[.024,-.014],[.118,-.004],[.115,-.094],[.064,-.158],[.015,-.078]],.158,.015,metal,1.4)
 plate(0x160f2b,[[0,-.07],[.078,-.102],[.056,-.188],[0,-.216]],.162,.014,metal,1.2)
 // Glowing recessed celestial eyes (two-tone cyan core + violet outer aura).
 plate(0xd4a6ff,[[.028,.024],[.109,.049],[.095,.012],[.042,.004]],.172,.006,light,1.5)
 plate(lit,[[.038,.022],[.097,.04],[.086,.018],[.046,.01]],.178,.004,light,1.5)
 // Sharp curved gold & platinum filigree brow, cheek & mandible lines (no outer horn clipping).
 cord(h,0xd7a85d,[[0,.156,.172],[s*.048,.092,.181],[s*.114,.058,.154],[s*.132,.024,.132]],.0045,metal)
 cord(h,trim,[[s*.124,.005,.142],[s*.098,-.036,.157],[s*.026,-.02,.174]],.0038,metal)
 cord(h,0xd7a85d,[[s*.122,-.038,.142],[s*.09,-.115,.151],[s*.024,-.196,.162]],.004,metal)
 cord(h,0xb290ef,[[s*.094,-.062,.161],[s*.064,-.132,.166],[s*.015,-.175,.168]],.0028,light)
 for(let n=0;n<3;n++)cord(h,n===1?0xd7a85d:0x664fb0,[[s*.008,-.094-n*.025,.178],[s*(.034-.004*n),-.112-n*.022,.173],[s*(.056-.007*n),-.134-n*.018,.163]],.0032,metal)
 // Internal crown brow wings tucked cleanly beneath hood edge.
 plate(0xd7a85d,[[.034,.135],[.114,.166],[.124,.118],[.072,.106]],.154,.007,metal,1.35)
 }else{
 cut(0x8396a9,[[.003,.173],[.124,.145],[.167,.089],[.051,.052]],.171,.009,metal,1.4)
 cut(0x161d2a,[[.006,.147],[.096,.134],[.124,.103],[.029,.063]],.182,.005,metal,1.4)
 for(let j=0;j<3;j++)cube(h,j===1?lit:bronze,s*(.034+j*.024),.107,.189-1.4*(.034+j*.024)**2,.01,.038-j*.005,.008,j===1?light:metal,-s*.42)
 cut(steel,[[0,.203],[.151,.169],[.191,.101],[.177,.048],[0,.032]],.126,.045,metal,1.25)
 cut(0x302e33,[[0,-.039],[.17,-.007],[.142,-.167],[.089,-.221],[0,-.219]],.139,.036,metal,1.35)
 cut(body,[[.102,.079],[.185,.098],[.209,.032],[.181,-.118],[.112,-.186],[.099,-.082]],.008,.125,metal,.85)
 cut(0x0b101b,[[0,.04],[.158,.048],[.134,-.015],[0,-.027]],.173,.006,metal,1.45)
 cut(0xff4e16,[[0,.018],[.137,.031],[.11,.008],[0,-.002]],.182,.004,light,1.45)
 cut(0xffe885,[[0,.014],[.112,.024],[.089,.015],[0,.008]],.188,.003,light,1.45)
 cut(steel,[[.094,-.049],[.166,-.018],[.135,-.157],[.081,-.208]],.176,.009,metal,1.35)
 cord(h,bronze,[[s*.164,-.024,.187-1.35*.164**2],[s*.132,-.15,.187-1.35*.132**2],[s*.083,-.208,.187-1.35*.083**2]],.004)
 for(const y of [-.057,-.128]){const x=y<-.1?.117:.14;disk(h,bronze,s*x,y,.184-1.35*x*x,.007,.007)}
 for(let j=0;j<3;j++){const x=.017+.032*j;cube(h,j===0?lit:bronze,s*x,-.121,.178-1.35*x*x,.014,.111,.012,j===0?light:metal,-s*.13)}
 for(let j=0;j<3;j++)cut(bronze,[[.147,.036-j*.031],[.206,.061-j*.031],[.198,.043-j*.031],[.166,.027-j*.031]],.139,.009,metal,1.2)
 }
 }
 if(sun){
 jewel(h,0xffc154,0,-.042,.189,.05,.155,.082,metal)
 jewel(h,lit,0,.119,.182,.023,.079,.024,light)
 for(let j=0;j<14;j++){let a=j*pi/7;jewel(h,gold,.264*Math.sin(a),.047+.264*Math.cos(a),-.169,.022,.1,.017,metal,-a)}
 }else if(oracle){
 lock(h,0x332560,[[0,.165,.175],[0,.035,.192],[0,-.065,.186]],.016,metal,.72)
 cord(h,0xd7a85d,[[0,.172,.176],[0,.072,.193],[0,-.062,.188]],.004,metal)
 for(let j=0;j<2;j++)ring(h,j?0xd7a85d:lit,0,.114,.181,.025+j*.014,.0036,j?metal:light)
 jewel(h,lit,0,.114,.184,.009,.022,.009,light)
 jewel(h,0xd7a85d,0,-.188,.168,.021,.034,.012,metal)
 }else{
 patch(h,0x313d50,[[-.046,.192],[0,.229],[.046,.192],[.019,.087],[0,.055],[-.019,.087]],.166,.025,metal,.003,1.35)
 jewel(h,bronze,0,.149,.193,.017,.051,.009,metal)
 }
}
