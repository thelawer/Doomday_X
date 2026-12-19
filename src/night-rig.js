import {forge} from './forge.js'
// Joint-local geometry. Torso emblems are wrapped over both sides of the chest.
import * as T from 'three'
import {g,v,pi,tau,sides,shape,sculpt,patch,lock,cord,oval,cube,jewel,disk,ring,band,bake,mantle,black,onyx,gold,bronze,silver,steel,white,crimson,sky,metal,skin,light,hair,fabric,leather} from './tailor.js'
import {hands} from './relics.js'
const {sin,cos,pow,abs,min,max}=Math,clamp=n=>max(0,min(1,n)),mix=(a,b,q)=>a+(b-a)*q
const pitch=0x070811,ash=0x252d3e,bone=0xffe5b2,hot=0xff6010,silk=0xf2f7f4,ice=0xb5d0e8,shadow=0x445975,iron=0x202733,red=0x971029,coral=0xff1234,brass=0xe6a441,ink=0x090f19,wet=7
const mirror=(a,s)=>a.map(([x,...rest])=>[s*x,...rest])
const point=(p,c,a,b,w,m=metal)=>lock(p,c,[a,a.map((x,i)=>mix(x,b[i],.24)),b],w,m,.92)
const ellipse=(p,c,x,y,z,w,h,rz=0,m=metal,r=.011)=>{const a=ring(p,c,x,y,z,w,r,m,14);a.scale.y=h/w;a.rotation.z=rz;return a}
function badge(p,c,pts,z,m=fabric,curve=.55,depth=.009){
 const o=patch(p,c,pts,z,depth,m,.001),geo=o.userData.geo,P=geo.attributes.position
 for(let i=0;i<P.count;i++)P.setZ(i,P.getZ(i)-curve*P.getX(i)**2)
 geo.computeVertexNormals();return o
}
function crescent(p,x,y,z,r,c=silk){
 const pts=[]
 for(let j=0;j<=28;j++){let a=.79+j*(tau-1.58)/28;pts.push([cos(a),sin(a)])}
 for(let j=0;j<=24;j++){let a=-1.15-j*(tau-2.3)/24;pts.push([.39+.78*cos(a),.78*sin(a)])}
 const o=patch(p,c,pts,z,.11,metal,.012);o.position.set(x,y,z);o.scale.setScalar(r);return o
}
function skull(h){
 sculpt(h,bone,[[-.192,.062,.065,0,.095],[-.129,.094,.074,0,.088],[-.075,.103,.087,0,.081],[-.028,.15,.126,0,.042],[.043,.16,.164,0,.018],[.138,.141,.144],[.187,.094,.108],[.215,.039,.052]],skin,20,.8)
 for(let s of sides){
 cord(h,0x8d5236,mirror([[.032,.173,.124],[.054,.127,.156],[.041,.109,.171],[.077,.069,.176]],s),.003,skin)
 lock(h,0xff9b21,mirror([[.082,-.016,.209],[.104,.014,.204],[.114,.045,.194],[.14,.063,.157]],s),.009,light)
 const side=(col,a,z,m=skin)=>badge(h,col,mirror(a,s),z,m,1.45)
 side(0x431510,[[.007,.01],[.074,.047],[.142,.052],[.124,-.04],[.072,-.067],[.027,-.05]],.187)
 oval(h,0x190705,.074*s,-.007,.181,.064,.048,.018,fabric,s*.36)
 oval(h,hot,.069*s,-.009,.201,.042,.028,.012,light,s*.37)
 oval(h,0xffee7a,.068*s,-.012,.212,.024,.018,.008,light)
 lock(h,bone,mirror([[.005,.015,.19],[.036,.031,.197],[.114,.071,.158],[.159,.066,.095]],s),.022,skin)
 side(0x62271c,[[.139,-.056],[.084,-.064],[.083,-.136],[.112,-.103]],.174)
 point(h,bone,[s*.131,-.048,.139],[s*.074,-.086,.18],.024,skin)
 side(pitch,[[.003,-.03],[.03,-.082],[.006,-.074]],.19)
 cord(h,0x955626,mirror([[.108,.157,.108],[.068,.107,.155],[.079,.094,.158],[.057,.063,.171]],s),.003,skin)
 }
 badge(h,0x341216,[[-.099,-.085],[0,-.106],[.099,-.085],[.077,-.15],[0,-.173],[-.077,-.15]],.19,fabric,1)
 for(let j=-5;j<=5;j++)for(let s of sides){
 let x=j*.016,y=-.131+x*x*3+s*.015
 cube(h,s>0?bone:0xd6b288,x,y,.199-x*x*1.22,.014,.026,.014,skin,x*3,0,x*2)
 }
 const fire=[]
 for(let j=0;j<22;j++){
 let a=j*2.4,r=j<13?.166:.106,X=r*sin(a),Z=r*cos(a)
 const f=g(h,X,.095-.22*(1-cos(a))*.5,Z-.047)
 const height=.34+.32*(.5+.5*sin(j*29))
 for(let n=0;n<3;n++){
 let d=height*(1-n*.21)
 lock(f,[0xff3703,0xff9c09,0xffed69][n],[[0,0,n*.024],[X*.45,d*.34,n*.024-.015],[-X*.13,d*.74,n*.024-.06],[X*.57,d,n*.024-.1]],.087-n*.021,light,.75)
 }
 fire.push(f)
 }
 return (t,boost,run)=>fire.forEach((f,j)=>{f.scale.y=.83+.19*sin(t*11+j)+boost*.28;f.rotation.z=.16*sin(t*8+j*33);f.rotation.x=-.34*run+.11*sin(t*6+j)})
}
function hood(h){
 sculpt(h,0x040611,[[-.212,.042,.079,0,.092],[-.123,.12,.112,0,.071],[.018,.147,.136,0,.054],[.118,.119,.122],[.187,.06,.064]],fabric)
 sculpt(h,silk,[[-.239,.245,.158,0,-.075],[-.114,.183,.168,0,-.036],[.053,.188,.184,0,-.022],[.167,.147,.136],[.265,.043,.061,0,.017],[.292,.012,.023,0,.036]],fabric,22)
 for(let s of sides){
 for(let j=0;j<4;j++){
  const y=-.074-j*.029
  cord(h,j%2?0x364257:0x243046,mirror([[0,y,.196-j*.003],[.044,y+.009,.187-j*.003],[.105-j*.008,y+.035,.161]],s),.005,fabric)
 }
 badge(h,0x66cfff,mirror([[.03,-.033],[.112,.019],[.077,-.032],[.04,-.047]],s),.197,light,1.05)
 badge(h,0xeafcff,mirror([[.041,-.026],[.098,.011],[.074,-.025],[.047,-.038]],s),.201,light,1.05)
 badge(h,white,mirror([[0,.0],[.001,.294],[.135,.178],[.197,.041],[.153,.075],[.048,.039]],s),.208,fabric,1.3)
 for(let j=0;j<5;j++){
 const x=.018*j
 lock(h,[white,ice,silk,0x829bb6,silk][j],mirror([[.012,.27-x,.096],[.132+x*.4,.144-x,.153-x*.44],[.165+x*.67,.022-x,.164-x*1.2],[.13+x*1.5,-.123,.161-x],[.04+x*3,-.255,.17-x]],s),.033,fabric)
 }
 lock(h,silk,[[0,.12,-.13],[s*.12,-.08,-.15],[s*.18,-.25,-.14]],.062,fabric,.45)
 cord(h,ice,mirror([[0,0,.22],[.077,.073,.209],[.143,.089,.175],[.181,.001,.171],[.106,-.149,.172],[0,-.231,.206]],s),.016,fabric)
 lock(h,silk,mirror([[.104,.176,.193],[.061,.107,.219],[0,0,.225]],s),.025,fabric)
 }
}
function maw(h,ven){
 const c=ven?ink:0xb7b6c2,m=ven?wet:skin
 sculpt(h,c,[[-.247,.046,.081,0,.103],[-.18,.103,.089,0,.084],[-.063,.148,.124,0,.057],[.043,.166,.166,0,.02],[.12,.155,.157],[.191,.108,.115],[.221,.043,.054]],m,24,.86)
 for(let s of sides){
 if(ven){
  for(let n=0;n<3;n++)lock(h,n===1?0xb2cadf:silk,mirror([[.103,.078,.166],[.13,.104+n*.011,.102],[.131,.115+n*.012,.04],[.096,.132+n*.012,-.058]],s),.007,wet)
 }else{
  cord(h,0x7d1228,mirror([[.002,.041,.19],[.012,.091,.18],[.054,.158,.137],[.021,.136,.151],[.006,.176,.124]],s),.006,leather)
  lock(h,coral,mirror([[.031,-.009,.203],[.059,-.035,.195],[.086,-.062,.175]],s),.004,light)
 }
 const mask=(col,pts,z,type=m)=>badge(h,col,mirror(pts,s),z,type,1.86)
 if(ven){
 mask(white,[[.014,-.017],[.026,.021],[.068,.09],[.13,.124],[.17,.167],[.15,.092],[.167,.103],[.139,.041],[.159,.053],[.113,.003],[.085,-.019],[.04,-.009]],.194,fabric)
 lock(h,0x61839a,mirror([[.02,.198,.094],[.061,.158,.133],[.017,.048,.181]],s),.009,wet)
 }else{
 mask(0x0b0510,[[.018,.012],[.046,.042],[.136,.078],[.106,-.008],[.05,-.024]],.194)
 mask(0xff1439,[[.026,.009],[.12,.052],[.086,-.004],[.052,-.012]],.207,light)
 mask(0xffadb9,[[.045,.011],[.095,.034],[.075,.006],[.057,.001]],.213,light)
 lock(h,c,mirror([[.001,-.002,.208],[.051,.042,.202],[.165,.098,.096]],s),.022,skin)
 point(h,c,[.144*s,.002,.142],[.073*s,-.054,.189],.022,skin)
 for(let j=0;j<4;j++)lock(h,0x55516b,mirror([[.014+j*.022,.118,.151-j*.01],[.023+j*.023,.08,.174-j*.011],[.051+j*.021,.038,.172-j*.018]],s),.0035,skin)
 }
 }
 if(!ven)jewel(h,0x868197,0,-.024,.204,.027,.064,.028,skin)
 const mouth=[[-.146,-.017],[-.072,-.047],[0,-.051],[.072,-.047],[.146,-.017],[.118,-.112],[.074,-.181],[0,-.212],[-.074,-.181],[-.118,-.112]]
 badge(h,0x490f25,mouth,.204,fabric,2.1)
 badge(h,0x06020c,mouth.map(([x,y])=>[x*.93,y*.9-.01]),.211,fabric,2.1)
 const jaw=ven?g(h,0,0,0,'lower-jaw'):h
 if(ven){
  badge(jaw,0x640e36,[[-.122,-.116],[0,-.195],[.122,-.116],[.075,-.21],[0,-.236],[-.075,-.21]],.212,wet,2.1)
  for(const s of sides)lock(jaw,ink,mirror([[0,-.236,.214],[.073,-.206,.206],[.121,-.116,.184],[.149,-.053,.101]],s),.017,wet)
 }
 for(let n=-8;n<=8;n++){
 let x=n*.0155,f=x*x,z=.222-f*2.05
 for(let s of sides){
 const y=s===1?-.052+f*1.74:-.201+f*6.13
 const depth=(ven?.05:.079)*(1-.37*abs(n)/8)*(1.12+.23*sin(n*4+s))
 point(s<0?jaw:h,ven?0xfff3d2:0xbfc4d2,[x,y,z],[x*.91+.005*s,y-s*depth,z+.014],.011,skin)
 }}
 if(ven){
 let tongue=g(h,0,-.144,.206)
 for(const s of sides)lock(tongue,s===1?0xc72e4b:0xea5f76,[[0,0,0],[-.078,-.02,.164],[-.182,-.141,.216],[-.208,-.26,.257],[-.116,-.373,.284],[.043,-.398,.315],[.12,-.303,.36]].map(([x,y,z])=>[x+s*.018,y,z]),.047,skin,.6)
 cord(tongue,0x721339,[[0,.012,.03],[-.078,.015,.164],[-.182,-.127,.223],[-.208,-.23,.268],[-.116,-.349,.292],[.042,-.378,.326]],.006,skin)
 return (t,p,run,slot,phase)=>{
  const bite=slot===3?p:0,open=bite*Math.exp(-(((phase-.19)/.12)**2))
  const snap=bite*Math.exp(-(((phase-.416)/.087)**2))
  jaw.position.y=-.058*open+.085*snap+.003*sin(6*t)
  jaw.position.z=.03*open+.021*snap
  tongue.rotation.y=.32*sin(4*t)+open*.62
  tongue.rotation.x=.16*sin(t*6)-p*.32
  const pull=1-.86*snap
  tongue.scale.set(pull,pull,(.88+.2*sin(4*t)+p*.65)*pull)
 }
 }
 const locks=[]
 for(let j=0;j<24;j++){
 const s=j%2?1:-1,u=(j>>1)/11,x=(u-.5)*.22
 const f=g(h,0,0,0)
 lock(f,[silk,0xb7bed6,0x818ba8,white][j%4],mirror([[x,.136,.072],[.091+.072*u,.208+.038*sin(j),.032-u*.09],[.18+.055*u,.098,-.04-u*.05],[.18+.18*u,-.174,-.06-u*.27],[.07+.43*u,-.41-.17*sin(j*3.7),-.252-u*.24],[.17+.43*u,-.61-.24*sin(j*3.7),-.35-u*.31]],s),.059,hair)
 locks.push(f)
 }
 return (t,p,run)=>locks.forEach((o,j)=>{o.rotation.x=run*.4+.07*sin(t*3+j*.71)+.18*p;o.rotation.z=.082*sin(t*2.8+j)})
}
function spiderFace(h){
 const lenses=[]
 const dome=[[-.218,.01,.024,0,.113],[-.21,.052,.066,0,.093],[-.15,.098,.113,0,.064],[-.071,.141,.144,0,.036],[.034,.151,.167,0,.015],[.132,.139,.14,0,0],[.197,.083,.097,0,0],[.219,.028,.044,0,0]]
 sculpt(h,red,dome,leather,48)
 // Evaluate the same cross-sections as the underlying mask.
 function surface(angle,y){
  const i=dome.findIndex(row=>row[0]>=y),a=dome[i-1],b=dome[i]
  const sample=n=>mix(a[n],b[n],(y-a[0])/(b[0]-a[0]))
  return [(sample(1)+.0015)*sin(angle),y,sample(4)+(sample(2)+.0015)*cos(angle)]
 }
 for(const s of sides){
  const web=fn=>cord(h,0x270f20,Array.from({length:13},(_,i)=>fn(i/12)),.00215,leather)
  for(const dir of sides){
   for(const slope of [.26,1.05,1.84])web(u=>surface(s*slope*u,dir*.203*u-.006))
   for(let j=0;j<4;j++)web(u=>surface(s*u*1.84,dir*(.044+j*.045+.011*abs(sin(u*pi*2.5)))-.006))
  }
 const frame=g(h);lenses.push(frame)
 const eye=[[.015,-.028],[.04,.014],[.09,.052],[.151,.105],[.146,.038],[.133,-.018],[.116,-.049],[.094,-.067],[.066,-.07],[.039,-.057]]
 for(let j=0;j<3;j++)badge(frame,[0x110814,0xe09624,0x9ef2ff][j],mirror(eye.map(([x,y])=>[mix(x,.082,.115*j),y*(1-.137*j)]),s),.194+j*.009,j===2?light:metal,2.46)
 }
 return (t,power)=>{
  const open=.88-.18*power+.025*sin(t*2.2)
  for(const frame of lenses)frame.scale.y=open
 }
}
function emblem(p,ven){
 const c=ven?silk:brass
 for(let back of [false,true]){
 const side=g(p);side.rotation.y=back?pi:0
 const z=back?.225:.275
 for(let s of sides){
 const tile=pts=>badge(side,c,mirror(pts,s),z,ven?fabric:metal,.66,.011)
 tile([[0,.63],[.053,.573],[.04,.497],[.095,.425],[.078,.304],[0,.131]])
 for(let j=0;j<4;j++){
 const y=.56-j*.066,Y=[.741,.638,.402,.236][j],x=[.292,.405,.411,.358][j]
 tile([[.024,y],[.187,Y],[x,Y+.044],[x-.083,Y-.022],[.201,Y-.051],[.045,y-.068]])
 if(!ven)badge(side,pitch,mirror([[0,y-.012],[.185,Y-.019],[x-.04,Y+.03],[.183,Y-.041],[0,y-.042]],s),z+.013,fabric,.66)
 }
 }
 }
}
function torsoMesh(p,k,c,m){
 sculpt(p,c,[[-.355,.199,.13],[-.221,.31,.19],[-.061,.268,.177],[.153,.281,.185],[.348,.367,.216],[.479,.42,.25],[.57,.457,.229],[.674,.356,.17],[.756,.152,.128]],m,24,.86)
 band(p,k===12?pitch:c,.767,.121,.24,.129,m)
 for(let s of sides){
 oval(p,c,.172*s,.493,.112,.186,.118,.042,m,.11*s)
 for(let j=0;j<3;j++){
 oval(p,c,s*.088,.308-j*.106,.142,.079,.061,.018,m,-.14*s)
 lock(p,k===12?shadow:ash,mirror([[.275,.337-j*.071,.102],[.228,.265-j*.078,.121],[.17,.188-j*.078,.143]],s),.009,m)
 }
 if(k===11){
 badge(p,ash,mirror([[.181,.757],[.329,.605],[.205,.551],[.299,.46],[0,.282]],s),.273,leather,.92)
 cord(p,silver,mirror([[.162,.748,.219],[.207,.52,.249],[0,.281,.28]],s),.009,metal)
 disk(p,silver,s*.179,.611,.267,.021)
 for(let j=0;j<3;j++)lock(p,ash,mirror([[.293,.172-j*.064,.12],[.184,.108-j*.053,.182],[0,.052-j*.03,.203]],s),.018,leather)
 }else if(k===12){
 for(let j=0;j<6;j++)cord(p,j%2?ice:white,mirror([[.48,.664,.003],[.354,.657-j*.012,.161],[.164,.644-j*.022,.239],[-.097,.612-j*.023,.267]],s),.031,fabric)
 for(let j=0;j<5;j++)lock(p,ice,mirror([[.29,.351-j*.073,.14],[.11,.302-j*.062,.214],[-.142,.18-j*.06,.192]],s),.019,fabric)
 }else if(k===13){
 badge(p,0xb60826,mirror([[0,.003],[.098,.307],[.306,.462],[.209,.418],[.432,.685],[.188,.536],[.088,.687],[.105,.514],[0,.432]],s),.278,metal,.95)
 badge(p,coral,mirror([[0,.041],[.066,.311],[.338,.575],[.132,.445],[.072,.48],[0,.383]],s),.294,light,.95)
 }else if(k===14)for(let j=0;j<8;j++){
 let x=.33+.037*sin(j)
 lock(p,j%3?0x213446:0x4e6975,mirror([[x,.64-j*.059,.102],[x-.039,.53-j*.05,.145],[.15,.41-j*.05,.172]],s),.008,wet)
 }
 }
 if(k===11){
 for(let j=-8;j<=8;j++){
 const x=j*.048
 ellipse(p,j%2?steel:silver,x,.342-.47*x+.42*x*x,.285-.62*x*x,.043,j%2?.024:.013,-.49+j*.028)
 }
 for(let j=0;j<8;j++)cube(p,silver,.021,.03+j*.036,.217,.022,.017,.012,metal)
 }
 if(k===14||k===15)emblem(p,k===14)
 if(k===15)for(let s of sides){
  badge(p,brass,mirror([[0,.693],[.069,.602],[.043,.484],[.116,.382],[0,.077]],s),.284,metal,.56)
  badge(p,0x220e19,mirror([[0,.62],[.042,.562],[.021,.476],[.07,.371],[0,.164]],s),.304,fabric,.56)
  for(let j=0;j<3;j++)lock(p,brass,mirror([[.178,.21-j*.059,.159],[.246,.111-j*.053,.151],[.315,.065-j*.075,.082]],s),.021,metal)
 }
 if(k===13)for(let j=0;j<4;j++)for(let s of sides)badge(p,iron,mirror([[0,.165-.057*j],[.304,.308-j*.071],[.289,.23-.071*j],[0,.09-.06*j]],s),.238,metal,.71)

 if(k===12){disk(p,iron,0,.469,.28,.131);crescent(p,0,.469,.303,.122).rotation.z=1.56}
 if(k!==14&&k!==15){
 band(p,k===12?shadow:iron,-.067,.307,.127,.218,leather)
 for(let j=-3;j<=3;j++)cube(p,k===12?ice:steel,.093*j,-.064,.221-.79*(j*.093)**2,.068,.082,.021,metal)
 if(k===11){let buckle=g(p,0,-.063,.242);buckle.scale.setScalar(.37);sculpt(buckle,silver,[[-.163,.076,.05],[-.042,.113,.063],[.011,.169,.076],[.123,.144,.052],[.184,.077,.029]],metal);for(let s of sides)oval(buckle,pitch,s*.073,.028,.078,.045,.037,.015,fabric)}
 if(k===12)crescent(p,0,-.063,.254,.086).rotation.z=1.57
 }
}
function limb(root,torso,s,k,c,m,size){
 const ven=k===14,sp=k===15,mk=k===12,gr=k===11,kn=k===13
 const a=g(torso,s*.386*size,.556,0),el=g(a,0,-.437,0),wrist=g(el,0,-.399,0)
 const leg=g(root,.146*s*size,-.227,0),knee=g(leg,0,-.617,0),foot=g(knee,0,-.529,0)
 const A=g(a),B=g(el),C=g(leg),D=g(knee)
 for(const u of [A,B,C,D])u.scale.set(size,1,size)
 if(s<0)sculpt(root,c,[[-.35,.152*size,.118],[-.26,.228*size,.168],[-.14,.258*size,.18],[-.04,.24*size,.165]],m,20,.86)
 sculpt(A,c,[[-.221,.078,.096,s*.034],[-.131,.145,.154,s*.016],[-.056,.17,.176],[.027,.158,.167,-.018*s],[.087,.126,.118,-.054*s],[.135,.075,.088,-.09*s]],m,26)
 oval(A,c,-s*.035,.01,0,.135,.138,.142,m)
 if(ven||sp){
  lock(A,c,mirror([[.109,.008,.077],[.102,-.105,.113],[.063,-.222,.124],[.009,-.315,.126],[.021,-.403,.093]],s),.068,m)
  lock(A,c,mirror([[.093,-.014,-.11],[.113,-.155,-.085],[.086,-.284,-.082],[.034,-.41,-.079]],s),.058,m)
 }
 sculpt(A,c,[[-.479,.089,.096],[-.371,.115,.127],[-.275,.129,.151,0,.021],[-.147,.124,.113],[0,.111,.138]],m)
 oval(B,c,0,0,0,.096,.106,.102,m)
 sculpt(B,c,[[-.436,.07,.067],[-.312,.081,.084],[-.128,.136,.136],[-.023,.115,.11],[.055,.09,.096]],m)
 oval(C,c,-s*.025,.01,0,.144,.144,.152,m)
 sculpt(C,c,[[-.658,.089,.104],[-.533,.133,.147],[-.299,.164,.184],[-.124,.169,.163],[.095,.142,.148]],m)
 oval(D,c,0,0,0,.114,.124,.12,m)
 sculpt(D,c,[[-.562,.084,.087],[-.418,.086,.099],[-.216,.128,.139,0,-.017],[-.112,.132,.129],[-.033,.128,.144],[.078,.112,.118]],m)
 oval(foot,c,0,.01,0,.086,.09,.092,m)
 sculpt(foot,c,[[-.152,.118,.221,0,.082],[-.103,.125,.219,0,.084],[-.05,.113,.207,0,.067],[.04,.093,.103],[.09,.079,.08]],m,18,.74)
 if(gr||kn){
 sculpt(A,iron,[[-.172,.174,.17],[-.042,.185,.182],[.08,.165,.142],[.134,.084,.111]],leather)
 for(let j=-2;j<=2;j++){
 let x=.139*sin(j*.68),z=.151*cos(j*.68)
 point(A,kn?0x92152b:silver,[s*x,.016,z],[s*(x*1.59+.032),.219-.023*abs(j),z*1.45],.048)
 }
 for(let j=0;j<3;j++){
 band(B,j===1?iron:steel,-.317+j*.071,.1+.012*j,.057,.108+j*.01,kn?metal:leather)
 point(B,silver,[s*.091,-.312+j*.074,0],[s*.245,-.255+j*.097,-.079],.04)
 band(D,iron,-.47+j*.073,.103+.009*j,.036)
 }
 badge(D,kn?silver:ash,[[0,.108],[.111,.066],[.128,-.061],[0,-.221],[-.128,-.061],[-.111,.066]],.157,metal,2.05)
 point(D,kn?iron:silver,[0,-.091,.157],[0,.028,.284],.059)
 for(let j=0;j<4;j++)lock(C,kn?steel:ash,mirror([[.021,-.242-.06*j,.191],[.103,-.27-.06*j,.137],[.15,-.203-.06*j,.094]],s),.019,leather)
 if(kn){badge(A,crimson,mirror([[0,.113],[.16,.035],[.164,-.091],[.014,-.187],[-.104,-.094]],s),.194,metal,1.45)
 for(let j=0;j<5;j++)band(C,iron,-.14-j*.076,.165-j*.005,.041,.205-j*.009)}
 }else if(mk){
 for(const part of [B,C,D,A])for(let j=0;j<6;j++){
 const legPart=part===D||part===C,r=part===A?.155-j*.008:part===B?.136-j*.01:part===C?.171-j*.005:.137-j*.009
 const y=-(legPart?.096:.065)*(j+.45)
 const b=band(part,j%2?0xdde8f1:0x9fb1c6,y,r,.045,r+.01,fabric);b.rotation.z=(j%3===0?-.23:.14)*s
 }
 jewel(B,steel,s*.061,-.186,.111,.093,.204,.049)
 jewel(D,silver,0,-.02,.122,.123,.172,.043)
 }else if(sp){
 for(let [part,y,r,h] of [[B,-.316,.105,.148],[D,-.404,.107,.181],[A,-.081,.159,.082]]){
 band(part,brass,y,r,h,r*1.05)
 for(let j of sides)band(part,bronze,y+j*h*.39,r*1.02,.01,r*1.06)
 }
 for(const part of [C,A,B,D])lock(part,0x3d1224,[[s*.093,0,.082],[s*.13,-.147,.084],[s*.079,-.374,.077]],.027,leather)
 }else{
 for(let j=0;j<4;j++)for(const part of [A,B,C,D]){
 lock(part,j===1?0x43566d:0x1c3242,mirror([[.065+j*.021,-.026,.096-j*.013],[.046+j*.022,-.132,.126-j*.016],[.023+j*.021,-.293,.123-j*.012],[.018+j*.02,-.394,.081-j*.012]],s),.009,wet)
 }
 }
 const grasp=hands(wrist,s,k,ice,mk||kn?shadow:c)
 grasp.hand.scale.setScalar(ven?1.48:kn?1.12:.99)
 return {a,s,el,wrist,leg,knee,foot,...grasp}
}
function wings(p){
 return sides.map(s=>{
 const wing=g(p,s*.254,.52,-.204)
 const ribs=[[.47,.71],[.94,1.14],[1.57,.89],[1.83,.083],[1.59,-.84],[1.02,-1.49]]
 for(let j=0;j<ribs.length;j++){
 const [x,y]=ribs[j],[u,w]=ribs[j+1]||[.25,-1.68]
 const path=[[0,0],[x*.58,y*.58+.24],[x,y]]
 for(let n=1;n<=10;n++){let t=n/10,pathBend=sin(pi*t);path.push([mix(x,u,t)-.19*pathBend,mix(y,w,t)+.086*pathBend])}
 path.push([u*.52,w*.58+.19])
 patch(wing,j%2?0x4e0b24:0x860b2d,mirror(path,s),-.066,.022,fabric,.002)
 for(let f of [.18,.4,.65,.84]){
 const X=mix(x,u,f),Y=mix(y,w,f)
 lock(wing,0xb81539,mirror([[.04,0,-.087],[X*.49,Y*.57+.14,-.092],[X*.82,Y*.83+.097,-.088]],s),.014,leather)
 lock(wing,0xe61d42,mirror([[.04,0,0],[X*.49,Y*.57+.14,0],[X*.82,Y*.83+.097,0]],s),.014,leather)
 }
 lock(wing,0x19091b,mirror([[0,0,-.073],[x*.56,y*.62+.25,-.08],[x*.91,y*.97+.11,-.082],[x,y,-.088]],s),.047,leather)
 lock(wing,pitch,mirror([[0,0,.011],[x*.56,y*.62+.25,.015],[x*.91,y*.97+.11,.013],[x,y,.009]],s),.059,leather)
 }
 return wing
 })
}
function sword(hand){
 const blade=g(hand,0,-.093,.078)
 blade.rotation.z=pi/2
 band(blade,iron,.012,.034,.574)
 for(let s of sides){
 patch(blade,0x340c19,mirror([[0,.149],[.124,.312],[.086,1.304],[0,1.743]],s),-.028,.056,metal)
 patch(blade,0xdd0a24,mirror([[.01,.186],[.067,.357],[.025,1.14],[.001,1.65]],s),.032,.006,light)
 lock(blade,crimson,mirror([[0,.186,0],[.259,.093,0],[.226,.317,0]],s),.065,metal)
 }
 jewel(blade,coral,0,-.312,0,.072,.115,.053,light)
 return blade
}
function mech(p,n){
 const s=n%2?1:-1,upper=n<2
 const mount=g(p,s*(upper?.214:.202),upper?.485:.315,-.192)
 const mid=g(mount,0,.645,0),end=g(mid,0,.666,0)
 for(const u of [mount,mid]){
 oval(u,brass,0,0,0,.082,.108,.082,metal)
 band(u,bronze,.318,.04,.62)
 for(let j=0;j<10;j++)band(u,j%3?brass:silver,.102+.048*j,.045,.031)
 sculpt(u,brass,[[.48,.052,.046],[.588,.076,.06],[.66,.059,.058]],metal)
 }
 patch(end,brass,mirror([[0,-.076],[.078,.082],[.033,.312],[-.206,.595],[-.101,.344],[-.095,.099]],s),-.029,.064,metal,.006)
 cord(end,0xffda85,mirror([[.061,.079,.045],[.018,.279,.045],[-.191,.573,.027]],s),.008,light)
 return (t,e,ult,q)=>{
  const spread=upper?.62:1.92,swing=sin(2.5*t+n*1.3)
  mount.rotation.set((upper?-.48:-.26)+.32*ult+.15*q,0,-s*(spread+.24*e+.09*swing-.22*ult))
  mid.rotation.set((upper?.52:.72)+.92*ult,(upper?.18:.32)*s*ult,s*(upper?-.42:.18)+s*(.16*cos(2.8*t+n)-.44*ult))
  end.rotation.set(.24+1.12*ult+.28*q,0,s*(upper?1.62:.81+.16*sin(3.8*t+n)-1.12*ult))
 }
}
function cycle(p,arms){
 const bike=g(p,0,-.53,0)
 const wheels=[],bars=[],up=v(0,1,0),to=v()
 for(let s of sides){
 const hub=g(bike,0,-.522,s*.963)
 hub.rotation.y=pi/2
 const rim=g(hub);wheels.push(rim)
 for(const [r,w,c,m] of [[.379,.096,ink,leather],[.456,.04,hot,light],[.292,.038,steel,metal],[.236,.014,0xffb132,light]])ring(rim,c,0,0,0,r,w,m)
 for(let j=0;j<12;j++){
 let a=j*pi/6
 cube(rim,silver,.149*cos(a),.149*sin(a),0,.295,.024,.037,metal,a)
 point(rim,0xff970a,[.442*cos(a),.442*sin(a),0],[.59*cos(a+.27),.59*sin(a+.27),0],.066,light)
 }
 disk(rim,steel,0,0,0,.104,.272)
 cord(bike,silver,[[s*.147,-.524,.967],[s*.158,.146,.63],[s*.3,.45,.573]],.032)
 const bar=g(p);band(bar,steel,.5,.026,1,.026);bars.push(bar)
 cord(bike,steel,[[s*.126,-.521,-.9],[s*.17,-.51,.341],[s*.156,.22,.584]],.056)
 cord(bike,steel,[[s*.21,-.422,.316],[s*.299,-.549,-.43],[s*.264,-.31,-1.17]],.077)
 }
 oval(bike,iron,0,0,.34,.234,.23,.46,metal)
 oval(bike,black,0,-.097,-.22,.225,.117,.401,leather)
 disk(bike,hot,0,.195,.783,.152,.13,light);disk(bike,bone,0,.195,.856,.105,.034,light)
 for(let j=0;j<6;j++)band(bike,j%2?iron:steel,-.549+.061*j,.252,.055,.342)
 // Use the hubs for VFX so rim rotation does not rotate the contact patches.
 const hubs=wheels.map(w=>w.parent)
 const ride=(t,drive,run)=>{
  bike.visible=drive>.01;bike.scale.setScalar(.01+.99*drive)
  for(let rim of wheels)rim.rotation.z=-t*(run?32:24)
  fit()
 }
 function fit(){
 const drive=bike.visible?bike.scale.x:0
 for(let i=0;i<2;i++){
 const bar=bars[i],{s,a,el,wrist,hand}=arms[i]
 bar.visible=drive>.01
 if(!bar.visible)continue
 to.set(0,-.093,.065)
 for(const bone of [hand,wrist,el,a,a.parent]){bone.updateMatrix();to.applyMatrix4(bone.matrix)}
 bar.position.set(s*.3,.45,.573).multiplyScalar(bike.scale.x).add(bike.position)
 to.sub(bar.position)
 bar.scale.set(drive,to.length(),drive)
 bar.quaternion.setFromUnitVectors(up,to.normalize())
 }
 }
 ride.hubs=hubs;ride.chassis=bike;ride.fit=fit
 return ride
}
function tendril(parent,j,chain){
 const s=j%2?1:-1,root=g(parent),N=chain?22:11,bones=[]
 let prev=root
 for(let i=0;i<N;i++){
 const u=g(prev,0,i?(chain?.093:.134):0,0)
 if(chain){
 const o=ellipse(u,i%3?silver:bronze,0,.046,0,.045,.067,0,metal,.014)
 o.rotation.y=i%2?1.13:0
 }else{
 let r=.067*(1-i/N)+.007
 sculpt(u,ink,[[0,r,r],[.115,r*.84,r*.84],[.149,r*.81,r*.81]],wet,8)
 oval(u,ink,0,0,0,r,r,r,wet)
 lock(u,0x516782,[[.52*r,0,.85*r],[.32*r,.064,.88*r],[.21*r,.13,.81*r]],.006,wet)
 }
 prev=u;bones.push(u)
 }
 if(!chain)root.position.set(.31*s,.42-(j>>1)*.24,-.169)
 return (t,e,q,ult)=>{
 root.rotation.set(chain?-.14+.68*q:-.29+1.26*ult+.42*q,0,chain?2.99-1.84*q-.35*ult-.16*e:-s*(.69+(j>>1)*.92+.29*sin(t*2+j)+.46*e))
 for(let [i,b] of bones.entries()){
 const wave=sin(i*.39-t*(chain?5:4)+j)
 b.rotation.z=chain?-.191+.065*wave+.152*q:s*(.253*wave+.081-.14*q)
 b.rotation.x=chain?.066*cos(i*.3+t*5):.18*cos(i*.47-t*3+j)+.112*ult
 }
 }
}
export function midnightRig(parent,k,wristPose){
 const gr=k===11,mk=k===12,kn=k===13,ven=k===14,sp=k===15
 const root=g(parent,0,0,0,'night-'+k),torso=g(root),head=g(torso,0,ven?.91:.986,ven?.131:.039),suit=g(torso)
 const c=[0x151320,0xc6d5e7,0x161422,ink,red][k-11],m=gr||sp?leather:ven?wet:fabric
 const size=[1.04,.975,1.125,1.449,.927][k-11]
 suit.scale.set(size,1,ven?1.25:1)
 head.scale.setScalar(ven?1.24:kn?1.034:gr?1.017:1)
 torsoMesh(suit,k,c,m)
 const face=gr?skull(head):mk?hood(head):sp?spiderFace(head):maw(head,ven)
 const arms=sides.map(s=>limb(root,torso,s,k,c,m,size))
 const cape=mk?mantle(torso,12,0xe8f0fe):null
 const wing=kn?wings(torso):[],blade=kn?sword(arms[0].hand):null
 const extras=ven?Array.from({length:6},(_,i)=>tendril(torso,i,false)):sp?[0,1,2,3].map(i=>mech(torso,i)):[]
 const hook=gr?g(arms[0].center):null,chain=gr?tendril(hook,0,true):null,bike=gr?cycle(root,arms):null
 const darts=mk?arms.map(({hand,s})=>crescent(hand,0,-.18,.09,.164)):null
 forge(k,suit,head,arms)
 bake(root)
 function motion(t,cycle,lean,fly,j,f,run,phase,e,portrait,dash=0){
 const b=sin(2.65*t+k),q=j===0?f:0,guard=j===1?f:0,u=j===3?f:0,move=j===2?f:0
 const ride=gr?run?clamp(min(dash,1.8-dash)*10):move:0,air=ven&&run&&dash?sin(pi*dash/1.4):fly
 const pace=run*(1-air)*(1-ride),w=sin(cycle)*pace
 const idle=(1-run)*(1-portrait),pose=e*(1-portrait),hunch=ven?.26:sp?.131:.03
 torso.position.y=.019*b+.028*cos(2*cycle)*pace-.126*ride-.11*guard-.07*pose
 torso.rotation.set((hunch+.139*pace+.25*ride+.18*q+(ven?.32*u:.086*u)+.12*pose)*(1-portrait),.18*w+.076*b*idle+(.31*pose-.32*q+.28*u)*(kn?-1:1),-.18*lean+(sp?.18*air:0))
 head.rotation.set(.039-.84*torso.rotation.x+.087*u,-.66*torso.rotation.y+.12*lean,.036*b)
 for(const L of arms){
 const {a,el,s,leg,knee,foot,hand}=L,left=s>0
 const step=w*s,drop=max(0,-s*cos(cycle))*pace
 let legX=-.103-step*.79-.26*drop+idle*s*(sp?.78:.16),bend=.212+1.18*drop+idle*(ven||sp?.59:.06)
 if(sp&&idle){legX-=.35*pose;bend+=.25*pose}
 legX=mix(legX,sp?(left?-.99:.27):mk?-.29+s*.41:ven?-.89+s*.54:-.32+s*.21,air)
 bend=mix(bend,sp?(left?1.47:.55):mk?.87+s*.37:.72,air)
 leg.rotation.set(mix(legX,-1.13,ride),0,s*(.151+(ven?.106:0)+idle*(sp?.212:.061)+pose*.13+.16*ride))
 knee.rotation.x=mix(bend,1.27,ride)
 foot.rotation.x=-.07+.18*drop+.33*air
 let ax=.15+.81*step,az=.23+.023*b,ex=-.48-.57*pace
 if(idle){
 const base=gr?(left?[-.99,.48,-.91]:[-.21,.66,-.42]):mk?(left?[.23,.75,-.63]:[-.69,.47,-1.13]):kn?(left?[-.34,.56,-.28]:[-.94,.46,-.61]):ven?[left?.11:-.49,.76,-.77]:left?[-1.33,.27,-.32]:[.12,1.16,-.31]
 ax=mix(ax,base[0]-(sp?.055:.37)*pose,idle);az=mix(az,base[1]+(sp?.05:.32)*pose,idle);ex=mix(ex,base[2],idle)
 }
 if(air){
 ax=mix(ax,sp?(left?-2.68:-.06):ven?-1.65:-.37,air);az=mix(az,mk?1.32:sp?(left?.42:1.07):.73,air);ex=mix(ex,-.21,air)
 }
 if(q){
 ax=mix(ax,kn&&!left?-2.02+1.04*q:left||ven||mk?-1.327:-.78,q)
 ex=mix(ex,-.147,q);az=mix(az,gr&&!left?1.18:kn?.75:.36,q)
 }
 if(guard){
 const block=gr?[-.41,.95,-1.27]:ven?[-.22,.46,-.64]:kn?[-.91,.376,-1.05]:sp?[-.57,1.21,-.63]:[-.64,.076,-1.83]
 ax=mix(ax,block[0],guard);az=mix(az,block[1],guard);ex=mix(ex,block[2],guard)
 if(sp){leg.rotation.x-=.54*guard;knee.rotation.x+=.87*guard}
 }
 if(u){
 ax=mix(ax,kn&&!left?-2.36:mk?-2.26:ven?-1.28:sp?-.55:-.76,u)
 ex=mix(ex,mk?-.32:-.59,u);az=mix(az,sp?1.27:gr?.96:ven?.57:.72,u)
 }
 a.rotation.set(mix(ax,-.62,ride),0,s*mix(az,.145,ride))
 el.rotation.set(mix(ex,-.88,ride),0,0)
 const web=sp&&left?max(idle,q,air):0
 wristPose(L,k,web)
 L.flex(t,f,ven?.92:sp?.93:kn&&left?.7:0)
 if(ven||sp||kn&&left)for(let [ii,bone] of L.fingers.entries()){
 const bend=ven?.49+.37*u+.16*sin(t*4+ii):sp?.14+.82*web*(ii===1||ii===2?1:0):.42
 bone.finger.rotation.x=-bend*1.2;bone.mid.rotation.x=-bend*1.47;bone.tip.rotation.x=-bend*.89;bone.finger.rotation.z=s*(1.5-ii)*.16
 }
 if(sp){L.thumb.rotation.z=s*.96;L.thumb.rotation.x=-.33}
 }
 if(blade)blade.rotation.z=-pi/2+.13+1.14*q+2.17*u+.26*q*sin(phase*pi*2)
 if(darts)for(const [i,d] of darts.entries()){d.rotation.set(0,1.45*(i?1:-1),t*.65);d.visible=q<.3}
 if(cape)cape(t,run,fly,lean,pose+u)
 wing.forEach((o,n)=>{
  const s=n?1:-1,beat=t*7
  const down=sin(beat)+.17*sin(2*beat)
  o.rotation.y=s*(.78+.153*b-.56*pose-.46*u+air*(.47*down-.51))
  o.rotation.z=s*(.083*b+.19*u+.091*pose+air*.24*cos(beat-.36))
  o.rotation.x=air*.16*sin(beat-.68)
  o.scale.x=1-.36*run+air*(.29-.075*down)
 })
 face?.(t,max(pose,q,u),run,j,phase)
 for(let fn of extras)fn(t,pose,sp?u:q,sp?q:u)
 if(gr){
  // The first link inherits every pose adjustment from the gripping hand.
  hook.scale.setScalar((1-.86*ride)*(1-.35*run))
  chain(t,pose,q,u);bike(t,ride,run);fitChain()
 }
 }
 function fitChain(){
  hook.quaternion.identity()
  for(let bone=hook.parent;bone!==root;bone=bone.parent)hook.quaternion.premultiply(bone.quaternion)
  hook.quaternion.invert()
 }
 return {root,head,torso,arms,bike,wings:wing,blade,hand:arms[1].center,hook,fitChain:gr?fitChain:null,
 reveal(t,f,e,p){motion(t,0,0,0,-1,0,0,0,e,p)},
 run(t,z,l,a,j,f,stone,phase,dash){motion(t,z,l,a,j,f,1,phase,0,0,dash)},
 demo(t,j,f,a,phase){motion(t,0,0,a,j,f,0,phase,0,0)},
 pose(t,f){motion(t,0,0,0,0,f,0,0,.34,0)},
 tuck(h){for(let {s,leg,knee,a} of arms){leg.rotation.x=mix(leg.rotation.x,s<0?-1.25:.01,h);knee.rotation.x=mix(knee.rotation.x,1.24,h);a.rotation.z+=s*.47*h}torso.rotation.x+=.134*h}
 }
}
