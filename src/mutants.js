import {forge} from './forge.js'
// Articulated mutant roster. All shells and cloth panels are generated locally.
import * as T from 'three'
import {g,v,pi,tau,sides,shape,sculpt,patch,lock,cord,oval,cube,jewel,disk,ring,band,bake,mantle,black,onyx,gold,bronze,silver,steel,white,crimson,sky,metal,skin,light,hair,fabric,leather} from './tailor.js'
import {hands} from './relics.js'
const {sin,cos,max,min,abs}=Math,clamp=x=>max(0,min(1,x)),lerp=(a,b,k)=>a+(b-a)*k
const navy=0x0d1626,denim=0x243950,coal=0x080b17,amber=0xf5b721,sun=0xffda52,ochre=0x9d5116
const red=0xda173a,russet=0x7b122f,purple=0x391769,iris=0x9363cd,lilac=0xb89bd6,plum=0x241330,rose=0xf36f91
const tan=0xd28459,skinEdge=0x844633,whisker=0x56342c,pale=0xe5ad91
const side=(s,pts)=>pts.map(([x,...a])=>[s*x,...a])
const cut=(p,c,pts,z,m=fabric,curve=0,d=.008,b=.001)=>{
 const o=patch(p,c,pts,z,d,m,b),geo=o.userData.geo,P=geo.attributes.position
 if(curve){for(let i=0;i<P.count;i++)P.setZ(i,P.getZ(i)-curve*P.getX(i)**2);geo.computeVertexNormals()}
 return o
}
function visage(h,mag){
 const flesh=mag?pale:tan
 sculpt(h,flesh,[[-.221,.058,.078,0,.079],[-.204,.095,.093,0,.074],[-.156,.127,.108,0,.055],[-.069,.141,.127,0,.035],[.012,.145,.135,0,.025],[.134,.12,.134],[.2,.077,.086]],skin,22,.71)
 sculpt(h,mag?red:amber,[[-.093,.148,.127,0,-.037],[.013,.161,.169,0,.007],[.092,.159,.169],[.145,.143,.152],[.208,.094,.101],[.228,.052,.071],[.236,.012,.021]],mag?metal:fabric,28,.83)
 const plate=(c,pts,z,m=fabric,d=.008)=>cut(h,c,pts,z,m,1.95,d)
 if(!mag){
 plate(skinEdge,[[-.076,-.112],[-.048,-.094],[.048,-.094],[.076,-.112],[.048,-.136],[0,-.146],[-.048,-.136]],.18,skin)
 plate(0x281016,[[-.068,-.12],[0,-.102],[.068,-.12],[.054,-.132],[0,-.139],[-.05,-.132]],.19,skin)
 plate(0xede1d9,[[-.056,-.121],[-.028,-.112],[0,-.11],[.028,-.112],[.056,-.121],[.04,-.126],[0,-.122],[-.04,-.126]],.198,skin)
 }else{
 cord(h,skinEdge,[[-.056,-.112,.186],[0,-.108,.196],[.056,-.112,.186]],.006,skin)
 cord(h,flesh,[[-.044,-.126,.186],[0,-.129,.193],[.044,-.126,.186]],.007,skin)
 }
 plate(flesh,[[-.06,-.161],[0,-.154],[.06,-.161],[.07,-.198],[0,-.214],[-.074,-.192]],.175,skin)
 sculpt(h,mag?flesh:amber,[[-.095,.008,.009,0,.198],[-.078,.026,.022,0,.202],[-.04,.023,.027,0,.192],[.012,.015,.018,0,.173]],mag?skin:fabric,8)
 for(let s of sides){
 const tile=(c,pts,z,m=fabric,d)=>plate(c,side(s,pts),z,m,d)
 const line=(c,pts,r,m=leather)=>cord(h,c,side(s,pts),r,m)
 if(!mag){
 tile(tan,[[.035,-.078],[.064,-.074],[.092,-.064],[.068,-.088],[.049,-.093]],.182,skin)
 }
 line(skinEdge,[[.036,-.081,.196],[.064,-.097,.182]],mag?.001:.0012,skin)
 if(mag){
 line(0xf3bec4,[[.012,.134,.192],[.062,.166,.178],[.121,.14,.151]],.003,metal)
 tile(russet,[[.004,.014],[.009,.182],[.116,.164],[.182,.085],[.184,-.168],[.066,-.253],[.055,-.051],[.12,-.035],[.098,.052]],.187,metal,.014)
 tile(0x68132e,[[.116,.119],[.162,.062],[.181,-.158],[.077,-.224],[.102,-.099],[.153,-.05]],.206,leather)
 tile(purple,[[.069,-.045],[.15,-.022],[.097,-.072],[.077,-.22],[.181,-.158],[.067,-.248],[.052,-.063]],.215,metal)
 tile(0x070812,[[.012,.019],[.128,.105],[.143,.021],[.114,-.041],[.065,-.049],[.02,-.023]],.206)
 tile(iris,[[0,.015],[.128,.122],[.173,.114],[.142,.091],[.168,.053],[.128,.075],[.04,.007],[0,-.012]],.224,metal)
 line(lilac,[[0,.016,.238],[.051,.053,.227],[.127,.122,.199],[.171,.116,.165]],.004,metal)
 line(iris,[[.148,.08,.184],[.151,.005,.179],[.125,-.042,.196],[.069,-.051,.218],[.069,-.231,.211]],.012,metal)
 tile(red,[[.004,.063],[.043,.12],[.112,.158],[.17,.283],[.165,.17],[.116,.096],[.054,.066],[.015,.027]],.231,metal,.014)
 line(rose,[[.013,.055,.242],[.061,.091,.229],[.115,.119,.206],[.168,.269,.173]],.005,metal)
 tile(0xb077ff,[[.03,-.011],[.116,.018],[.093,-.012],[.052,-.022]],.221,light)
 tile(0xf8eaff,[[.047,-.009],[.104,.009],[.077,-.011]],.232,light)
 line(russet,[[.003,.206,.108],[.067,.186,.134],[.109,.139,.132]],.004,leather)
 }else{
 const fins=[[.006,-.01],[.087,.069],[.196,.213],[.301,.413],[.283,.224],[.246,.119],[.164,.014],[.129,-.083],[.037,-.044]]
 tile(navy,fins,.192,leather,.024)
 line(navy,[[.147,.068,.108],[.171,.018,.028],[.16,-.019,-.083],[.09,-.042,-.166],[0,-.055,-.176]],.019,leather)
 line(ochre,[[.052,.211,-.06],[.089,.156,-.119],[.074,.066,-.159],[.058,-.045,-.176]],.004,fabric)
 tile(denim,[[.097,.054],[.204,.208],[.3,.413],[.248,.216],[.161,.096],[.116,.038]],.22,fabric)
 tile(0x05070e,[[.018,-.008],[.118,.048],[.247,.203],[.168,.027],[.129,-.056],[.071,-.044]],.218)
 tile(0xfff6cf,[[.029,-.015],[.119,.009],[.079,-.027],[.051,-.03]],.228,light)
 tile(ochre,[[.009,.007],[.067,.116],[.03,.078],[.012,.039]],.182)
 line(0xd89316,[[.027,.183,.113],[.025,.124,.167],[.034,.079,.181],[.006,.011,.197]],.003,fabric)
 tile(whisker,[[.105,-.07],[.135,-.063],[.12,-.161],[.089,-.193],[.089,-.167]],.186,hair)
 for(let j=0;j<14;j++){
 let x=.014+.007*j,y=-.2+.038*(x/.11)**3,z=.189-2*x*x
 line(whisker,[[x,y+.009,z],[x+.002,y,z+.001],[x+.001,y-.006,z]],.0017,hair)
 }
 }
 }
 if(mag){
 const o=ring(h,red,0,.132,.171,.051,.009,metal);o.scale.y=1.12
 disk(h,0x360c23,0,.132,.17,.049,.006,leather)
 cut(h,rose,[[-.054,.146],[-.021,.111],[0,.117],[.025,.112],[.055,.146],[.033,.09],[.01,.08],[0,.051],[-.014,.083],[-.037,.095]],.181,metal,1.1)
 }else cut(h,amber,[[-.022,-.008],[0,-.023],[.022,-.008],[.017,-.06],[0,-.088],[-.016,-.057]],.212,fabric,0,.009)
}
function outfit(p,mag){
 const c=mag?red:amber,shade=mag?russet:ochre
 sculpt(p,c,[[-.34,.218,.144],[-.18,.302,.2],[-.036,.263,.171],[.156,.278,.174],[.36,.363,.23],[.497,.427,.248],[.611,.405,.225],[.702,.287,.169],[.751,.143,.132]],fabric,26,.86)
 band(p,mag?red:navy,.738,.146,.216,.131,fabric)
 for(let s of sides){
 const panel=(colour,points,z,m=fabric,cv=.92)=>cut(p,colour,side(s,points),z,m,cv)
 oval(p,c,.188*s,.495,.124,.186,.12,.042,fabric,.115*s)
 lock(p,shade,side(s,[[.015,.409,.228],[.13,.375,.206],[.266,.379,.172],[.396,.45,.084]]),.013,fabric)
 for(let j=0;j<3;j++){
 const y=.303-.1*j
 oval(p,c,s*.092,y,.146,.088,.062,.019,fabric,-.105*s)
 lock(p,shade,side(s,[[.272,y+.056,.106],[.21,y-.021,.138],[.152,y-.104,.14]]),.011,fabric)
 }
 for(let j=0;j<7;j++)cord(p,shade,side(s,[[.254+j*.013,.414+j*.006,.254-j*.01],[.271+j*.013,.429+j*.006,.246-j*.01],[.287+j*.013,.462+j*.006,.24-j*.01]]),.0019,fabric)
 if(mag){
 for(let j=0;j<5;j++){
 const u=j/4
 lock(p,j%2?purple:0x624183,side(s,[[.117,.722,.025],[.356,.777-u*.039,-.06],[.596,.85-u*.157,-.171],[.78,.812-u*.269,-.317]]),.094,fabric)
 }
 cord(p,purple,[[0,.75,-.12],[s*.18,.745,-.09],[s*.35,.67,.03],[s*.28,.64,.20]],.04,leather)
 panel(purple,[[0,.483],[.192,.507],[.378,.58],[.445,.734],[.286,.761],[.161,.648],[0,.612]],.311,leather)
 cord(p,iris,side(s,[[0,.491,.332],[.214,.532,.298],[.368,.607,.238],[.436,.724,.195]]),.014,metal)
 for(let j=1;j<=3;j++){let x=.116*j;oval(p,silver,s*x,.553+x*x,.337-.63*x*x,.023,.026,.019,metal)}
 panel(iris,[[0,-.017],[.28,.003],[.286,-.092],[0,-.126]],.219,metal)
 }else{
 for(let j=0;j<3;j++){
 const y=.45-j*.143
 panel(navy,[[.424-.044*j,y+.097],[.312-.031*j,y+.041],[.118,y-.118],[.289-.017*j,y-.053],[.395-.043*j,y-.031]],.276-.017*j)
 }
 panel(navy,[[.114,.699],[.321,.688],[.254,.604],[.177,.473],[.202,.61]],.286)
 // Wrap the back stripes over the same cross sections as the suit.
 const sections=[[-.036,.263,.171],[.156,.278,.174],[.36,.363,.23],[.497,.427,.248],[.611,.405,.225],[.702,.287,.169],[.751,.143,.132]]
 const back=(y,a)=>{
 const i=sections.findIndex(row=>row[0]>=y),[l,w,h]=sections[i-1],[r,W,H]=sections[i],f=(y-l)/(r-l)
 return [s*(lerp(w,W,f)+.006)*sin(a)**.86,y,-(lerp(h,H,f)+.007)*cos(a)**.86]
 }
 for(let j=0;j<3;j++){
 const pos=[],idx=[],seam=[]
 for(let n=0;n<=14;n++){
 const u=n/14,a=.123+1.421*u,y=.435-j*.156+.16*u+.037*sin(pi*u)
 pos.push(...back(y+.063*u,a),...back(y-.068*u,a))
 seam.push(back(y+.063*u,a))
 const i=n*2
 if(i)idx.push(i-2,i-1,i,i,i-1,i+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
 shape(p,geo,navy,0,0,0);cord(p,denim,seam,.004,fabric)
 }
 cord(p,ochre,[back(.675,.68),back(.51,.21),back(.255,.08),back(.01,.034)],.004,fabric)
 }
 }
 const belt=mag?purple:navy
 sculpt(p,belt,[[-.372,.108,.12],[-.299,.184,.179],[-.155,.315,.217],[-.069,.304,.202]],leather)
 band(p,belt,-.048,.315,.139,.219,leather)
 if(mag){
 cube(p,purple,0,.449,.304,.142,.119,.046,leather)
 disk(p,silver,0,.545,.352,.038,.023)
 cube(p,plum,0,.45,.333,.08,.069,.015,metal)
 band(p,iris,-.053,.315,.076,.23,metal)
 }else{
 for(let j=-3;j<=3;j++)cube(p,denim,j*.09,-.055,.223-(.09*j)**2,.077,.117,.027,leather,0,0,j*.22)
 cube(p,gold,0,-.055,.246,.21,.13,.04,metal);cube(p,coal,0,-.055,.269,.181,.092,.017,leather)
 cube(p,bronze,-.047,-.052,.284,.094,.014,.011,metal)
 }
}
function armature(root,torso,s,mag){
 const a=g(torso,s*(mag?.414:.422),.565,0),el=g(a,0,-.451,0),wrist=g(el,0,-.416,0)
 const leg=g(root,.156*s,-.223,0),knee=g(leg,0,-.605,0),foot=g(knee,0,-.543,0)
 const c=mag?red:amber,trim=mag?purple:navy,upper=mag?red:tan,m=mag?fabric:skin
 const girth=mag?1:1.12
 if(s<0)sculpt(root,trim,[[-.35,.155,.118],[-.26,.23,.168],[-.14,.26,.18],[-.04,.245,.168]],fabric,20,.86)
 const upperArm=g(a);upperArm.scale.x=upperArm.scale.z=girth
 sculpt(upperArm,upper,[[-.486,.092,.106],[-.374,.115,.116],[-.258,.136,.138],[-.124,.133,.146],[-.034,.146,.14],[.062,.118,.098,-.03*s],[.105,.095,.085,-.06*s]],m,18)
 oval(upperArm,upper,s*.009,-.238,.066,.115,.179,.103,m,-s*.097)
 oval(upperArm,upper,s*.023,-.21,-.079,.122,.195,.094,m)
 oval(upperArm,mag?red:navy,-s*.032,-.005,0,.165,.165,.175,mag?fabric:leather)
 if(!mag){
 sculpt(upperArm,navy,[[-.153,.204,.218,s*.022],[-.076,.198,.203,s*.021],[.056,.182,.177],[.148,.12,.113],[.17,.042,.044]],leather,22)
 band(upperArm,denim,-.143,.219,.017,.228,leather)
 for(let j=0;j<18;j++){
 let y=-.213-.013*j,x=s*(.016+.052*sin(2.4*j)),z=.151-.051*abs(j-5)/13
 lock(upperArm,whisker,[[x,y,z],[x+s*.033,y+.009,z+.009],[x+s*.056,y+.033,z-.003]],.0036,hair)
 }
 }
 oval(el,mag?trim:upper,0,0,0,.098,.108,.102,m)
 sculpt(el,upper,[[-.435,.072,.076],[-.403,.076,.081],[-.234,.116,.117],[-.145,.134,.142],[-.035,.117,.122],[.072,.098,.098]],m,16)
 sculpt(el,trim,[[-.442,.075,.074],[-.424,.078,.077],[-.323,.089,.092],[-.219,.128,.131],[-.119,.139,.145]],leather,20)
 for(let j=0;j<4;j++){
 const r=.091+j*.016
 band(el,mag?iris:denim,-.364+.071*j,r+.006,mag?.049:.015,r+.009,mag?metal:leather)
 }
 if(mag)for(let j=0;j<7;j++){
 let a=j*tau/7
 cube(el,purple,.123*sin(a),-.197,.123*cos(a),.033,.178,.017,metal,0,0,a)
 }
 oval(leg,c,-s*.025,.01,0,.142,.142,.148,fabric)
 sculpt(leg,c,[[-.643,.098,.115],[-.514,.141,.153],[-.293,.186,.188],[-.192,.178,.183],[-.024,.156,.148],[.095,.122,.128,-.02*s]],fabric,21)
 oval(leg,c,s*.044,-.29,.044,.144,.246,.151,fabric,.098*s)
 oval(knee,trim,0,0,0,.116,.126,.122,leather)
 sculpt(knee,c,[[-.572,.083,.084],[-.53,.085,.085],[-.29,.119,.127],[-.165,.144,.154],[-.019,.129,.139],[.085,.116,.118]],fabric)
 sculpt(knee,trim,[[-.572,.088,.104],[-.393,.107,.111],[-.182,.149,.169,0,-.012],[-.088,.147,.158]],leather,20)
 cut(knee,mag?purple:navy,[[-.13,-.131],[-.12,.004],[0,.144],[.12,.004],[.13,-.131],[0,-.266]],.176,leather,3.7)
 for(let j=0;j<3;j++)band(knee,mag?iris:denim,-.434+.062*j,.115+.009*j,.019,.118+j*.011,mag?metal:leather)
 oval(foot,trim,0,.01,0,.09,.094,.096,leather)
 sculpt(foot,trim,[[-.155,.122,.239,0,.093],[-.096,.128,.224,0,.092],[-.035,.115,.191,0,.085],[.033,.095,.115],[.079,.092,.093]],leather,18,.75)
 sculpt(foot,coal,[[-.159,.12,.237,0,.093],[-.127,.126,.241,0,.093]],leather,18,.75)
 const palm=hands(wrist,s,mag?16:17,tan,trim)
 palm.hand.scale.setScalar(mag?1.08:1.23)
 const claws=[]
 if(!mag){
 for(let n=-1;n<=1;n++){
 const socket=g(palm.hand,n*.051,-.116,-.048)
 oval(socket,steel,0,0,0,.024,.022,.017,metal)
 const spline=g(socket)
 spline.rotation.z=n*.102
 const end=g(spline,0,-.543,.007)
 claws.push({spline,end})
 sculpt(spline,silver,[[-.543,.001,.001,0,.007],[-.476,.006,.013,0,-.008],[-.308,.008,.022,0,-.019],[-.12,.009,.024,0,-.015],[.011,.01,.017]],metal,6,.71)
 cord(spline,0xceecff,[[0,-.01,-.019],[0,-.22,-.042],[0,-.417,-.029],[0,-.539,.005]],.003,light)
 }
 }
 return {s,a,el,wrist,leg,knee,foot,claws,...palm}
}
function fragments(root){
 return Array.from({length:12},(_,i)=>{
 const f=g(root)
 if(i%3===0){
 const r=ring(f,steel,0,0,0,.071,.017,metal,10)
 for(let n=0;n<7;n++)cube(f,silver,.077*sin(tau*n/7),.077*cos(tau*n/7),0,.029,.047,.02,metal,-tau*n/7)
 }else{
 const h=.107+.029*sin(i*4)
 cut(f,steel,[[-.04,-h],[.051,-h*.49],[.032,h],[-.046,h*.45]],-.024,metal,0,.047)
 cube(f,silver,-.033,0,.022,.012,h*1.31,.019,metal)
 oval(f,iris,.016,-.038,.034,.012,.012,.008,light)
 }
 return f
 })
}
export function mutantRig(parent,k,wristPose){
 const mag=k===16,root=g(parent,0,0,0,'mutant-'+k),torso=g(root),head=g(torso,0,mag?.994:.933,.035)
 const suit=g(torso);suit.scale.x=mag?1.085:1.101
 head.scale.setScalar(mag?1.092:1.101)
 outfit(suit,mag);visage(head,mag)
 const cape=mag?mantle(torso,16,0x411472):null
 const arms=sides.map(s=>armature(root,torso,s,mag)),bits=mag?fragments(root):[]
 forge(k,suit,head,arms)
 bake(root)
 function pose(t,cycle,lean,fly,j,f,run,phase,entry,close,dash=0,guard=0,charge=0,rage=0,regen=0,elapsed=phase){
 const idle=(1-run)*(1-close),e=entry*(1-close),a=sin(t*2.8),attack=j===0?f:0,defend=j===1?f:0,ult=j===3?f:0
 if(!mag&&run&&dash)phase=clamp(1-dash/1.3)
 const leap=mag?fly:run?sin(pi*clamp(dash/1.3)):fly
 const stride=run*(1-leap),w=sin(cycle)*stride*(mag?.25:1)
 const fury=mag?0:max(ult,clamp(rage*3)),sweep=sin(tau*elapsed)*attack
 const lunge=mag?0:.44*leap+.22*fury+.19*attack
 const hunch=mag?.015:.13+.181*run+.165*e+lunge
 torso.rotation.set((hunch+.066*defend+.12*fly)*(1-close),(.136*w+.15*idle+.22*e+.47*sweep+.25*ult*sin(elapsed*tau*2))*(1-close),-.16*lean+(mag?.03*a:.088*sweep))
 torso.position.y=.016*a+.027*stride*cos(cycle*2)-(mag?0:.107*idle+.133*defend+.1*e+.065*fury)
 head.rotation.set(.058-torso.rotation.x*.82-.102*ult,-.79*torso.rotation.y,.036*a+.086*lean)
 for(const L of arms){
 const {a:upper,el,hand,s,leg,knee,foot}=L,left=s>0
 const step=w*s,drop=mag?0:max(0,-s*cos(cycle))*stride
 let thigh=-.106-.81*step-.25*drop+idle*(mag?.156*s:.287*s-.32)
 let bend=.214+drop*1.19+(mag?.15*idle:.64*idle+.21*defend+.16*fury)
 thigh=lerp(thigh,mag?-.17+.26*s:left?-1.11:.52,leap)
 bend=lerp(bend,mag?.39+s*.16:left?1.35:.69,leap)
 leg.rotation.set(thigh,0,s*(.14+(mag?.039:.233)*idle+.17*e+.092*fury))
 knee.rotation.x=bend;foot.rotation.x=-.07+.25*leap+.26*drop
 let ax=.13+.83*step,az=.303+.023*a,ex=-.45-.59*stride
 if(mag){
 ax=lerp(ax,left?-.54:-1.12,idle);az=lerp(az,left?1.05:.78,idle);ex=lerp(ex,left?-.62:-.93,idle)
 ax-=.34*e;az+=.39*e
 ax=lerp(ax,.03,fly);az=lerp(az,1.11,fly);ex=lerp(ex,-.38,fly)
 ax=lerp(ax,left?-.58:-1.37,attack);az=lerp(az,left?1.14:.19,attack);ex=lerp(ex,left?-.68:-.24,attack)
 ax=lerp(ax,-1.17,defend);az=lerp(az,.96-.74*elapsed,defend);ex=lerp(ex,-.83,defend)
 const crush=sin(pi*clamp((elapsed-.16)/.38))+sin(pi*clamp((elapsed-.5)/.4))
 ax=lerp(ax,-2.66+1.36*crush,ult);az=lerp(az,1.11-.88*crush,ult);ex=lerp(ex,-.29-.47*crush,ult)
 }else{
 ax=lerp(ax,left?-1.04:.089,idle);az=lerp(az,left?.37:1.03,idle);ex=lerp(ex,left?-.48:-.32,idle)
 ax+=e*(left?.53:-.69);az+=e*(left?.47:.24)
 ax=lerp(ax,-1.31+s*.21,leap);az=lerp(az,.65-.41*phase,leap);ex=lerp(ex,-.16,leap)
 ax=lerp(ax,-.38,defend);az=lerp(az,.53,defend);ex=lerp(ex,-1.97,defend)
 const slash=max(attack,ult)
 const arc=sin(elapsed*pi*(ult?5:2)+s*1.36)
 ax=lerp(ax,-1.13+.53*arc,slash);az=lerp(az,.31+.96*arc,slash);ex=lerp(ex,-.58+.29*arc,slash)
 }
 upper.rotation.set(ax,0,s*az)
 el.rotation.set(ex,0,0)
 if(mag){
 const open=clamp(.39+.41*idle+.21*e+.27*fly+.39*f)
 wristPose(L,k,(1-close)*max(idle*(left?.21:.81),attack*(left?.28:1),defend,.46*ult))
 L.flex(t,f,open)
 }else{
 hand.rotation.set(-.13*idle-.15*leap,-s*(1.33-.42*attack-.47*fury),s*.08)
 L.flex(t,f,0)
 const length=clamp(max(attack,ult,.51+.49*clamp((entry-.17)*3),run*.88)-.49*defend)
 for(const blade of L.claws)blade.spline.scale.y=length
 }
 }
 if(cape)cape(t,run,fly,lean,attack+.73*e+.91*ult)
 for(const [n,o] of bits.entries()){
 const theta=t*(.82+.059*n)+n*2.4+3*ult*elapsed
 const d=1.17+.09*sin(t+n)+.37*ult-.32*attack
 const Y=.096+sin(theta*1.3+n)*1.13
 const launch=attack*clamp(elapsed*2)
 o.position.set(cos(theta)*d+.18*launch,Y+.32*e, sin(theta)*.65-.27+launch*(run?5:.97))
 o.rotation.set(theta,theta*.82,n+t*2.3)
 o.visible=(run?n<charge*2+2||max(guard,fly,f)>.01:true)&&close<.85
 o.scale.setScalar((.56+.39*e+.48*ult+.18*attack)*(1-close)*(run?.72:1))
 }
 }
 return {root,head,torso,arms,bits,hand:arms[0].center,
 reveal(t,f,e,c){pose(t,0,0,0,-1,0,0,0,e,c)},
 demo(t,j,f,a,p){pose(t,0,0,a,j,f,0,p,0,0)},
 run(t,z,l,a,j,f,stone,phase,dash,guard,charge,rage,regen,elapsed){pose(t,z,l,a,j,f,1,phase,0,0,dash,guard,charge,rage,regen,elapsed)},
 pose(t,f){pose(t,0,0,0,0,f,0,.5+.46*sin(t*5),.28,0)},
 tuck(h){for(const {leg,knee,s,a} of arms){leg.rotation.x=lerp(leg.rotation.x,s>0?-1.06:.12,h);knee.rotation.x=lerp(knee.rotation.x,1.33,h);a.rotation.z+=s*.29*h}torso.rotation.x+=.118*h}
 }
}
