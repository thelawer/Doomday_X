import {Quaternion,Vector3} from 'three'
import {g,sides,sculpt,patch,lock,cord,oval,cube,disk,ring,band,bake,metal,light,hair,fabric,leather} from '../tailor.js'
import {anatomy} from '../anatomy.js'
const {sin,cos,PI}=Math
const ink=0x080f20,red=0xc50e2a,blue=0x064784,yellow=0xf6ad22,navy=0x112555
const mix=(a,b,u)=>a+(b-a)*u
// Lay the threads on the same elliptical sections that define the suit.
function meshWeb(p,rows,n){
 const point=([y,w,d,z=0],a)=>[(w+.002)*sin(a),y,z+(d+.002)*cos(a)]
 for(let j=0;j<n;j++){
  const a=2*PI*j/n
  cord(p,ink,rows.map(r=>point(r,a)),.0033,fabric)
 }
 for(const row of rows.slice(1,-1)){
  const points=Array.from({length:n*3+1},(_,j)=>{
   const v=point(row,2*PI*j/(3*n))
   if(j%3)v[1]-=.009
   return v
  })
  cord(p,ink,points,.0031,fabric)
 }
}
function mask(head){
 const rows=[[-.206,.063,.11],[-.154,.117,.147],[-.087,.152,.17],[-.017,.17,.184],[.055,.176,.19],[.129,.167,.181],[.19,.13,.147],[.235,.071,.093],[.247,.01,.014]]
 sculpt(head,red,rows,fabric,40)
 meshWeb(head,rows,14)
 for(const s of sides){
  const lens=g(head,s*.078,.005,.167)
  lens.rotation.y=s*.54
  for(const [size,c,z] of [[1,ink,0],[.77,0xf2fcff,.009]]){
   const pts=[[-.072,.018],[-.019,.042],[.049,.091],[.086,.135],[.092,.069],[.085,.009],[.063,-.046],[.024,-.076],[-.017,-.071],[-.052,-.039]]
   patch(lens,c,pts.map(([x,y])=>[x*s*size,y*size]),z,.013,c===ink?leather:light,.002,2.1)
  }
 }
}
function visor(head){
 anatomy(head,23,[-.212,.056,.12,.146,.144,.135,.88],0xe3a076,0x311819,0x311717)
 oval(head,0x321816,0,.161,-.03,.178,.116,.195,hair)
 for(let j=-6;j<=6;j++){
  const x=j*.023,y=.28-.075*(j/6)**2
  lock(head,j%3?0x452019:0x713320,[[x,.094,.129],[x-.026,y,.144],[x+.048,y+.039,.028],[x+.065,y-.01,-.123],[x,.085,-.193]],.038,hair)
 }
 for(const s of sides){
  cube(head,yellow,s*.157,.037,.028,.036,.069,.248,metal)
  const ear=g(head,s*.173,.032,.014)
  ear.rotation.y=s*PI/2
  disk(ear,ink,0,0,0,.071,.028,metal)
  ring(ear,yellow,0,0,.018,.054,.012,metal)
  disk(ear,red,0,0,.019,.027,.012,light)
 }
 for(const [c,y,z,h] of [[yellow,.035,.199,.107],[ink,.035,.211,.069],[0xf70929,.035,.217,.043],[0xffbc93,.037,.222,.011]]){
  patch(head,c,[[-.17,y+h*.39],[0,y+h*.54],[.17,y+h*.39],[.154,y-h*.58],[.038,y-h*.58],[0,y-h*.31],[-.038,y-h*.58],[-.154,y-h*.58]],z,.014,c===yellow?metal:light,.002,1.85)
 }
}
function emblem(parent,side){
 const back=side<0,c=back?0xed1735:ink
 const badge=g(parent,0,.473,side*(back?.241:.281))
 if(back)badge.rotation.y=PI
 badge.scale.setScalar(back?1.24:1.05)
 oval(badge,c,0,-.03,0,back?.084:.039,.086,.021,leather)
 oval(badge,c,0,.057,0,.032,.031,.016,leather)
 for(const s of sides)for(const j of [-2,-1,1,2]){
  const y=Math.sign(j),x=Math.abs(j)===2?.086:.146
  const legs=[[0,.025],[s*x,.047*y],[s*(x+.014),.104*y],[s*(x-.018),y*(.226-x*.58)]]
  cord(badge,c,legs.map(([u,v])=>[u,v,-1.12*u*u-(back?.74:1.18)*v*v+.095*v]),back?.015:.012,leather)
 }
}
function harness(p){
 for(const z of sides){
  for(const s of sides){
   cord(p,yellow,[[s*.273,.694,z*.081],[s*.273,.585,z*.179],[s*.206,.395,z*.206],[s*.178,.112,z*.142],[s*.184,-.104,z*.158]],.041,leather)
   cube(p,0xffce59,s*.268,.588,z*.187,.107,.053,.044,metal,-s*.26)
  }
  cord(p,yellow,[[-.245,.437,z*.183],[0,.378,z*.241],[.245,.437,z*.183]],.036,leather)
  const badge=g(p,0,.397,z*(z>0?.303:.26))
  badge.rotation.y=z<0?PI:0
  disk(badge,red,0,0,0,.092,.018,metal)
  ring(badge,yellow,0,0,.012,.091,.01,metal)
  for(const s of sides)cube(badge,ink,0,0,.018,.028,.152,.014,metal,s*.785)
 }
 band(p,yellow,-.053,.303,.108,.232,leather)
 const buckle=g(p,0,-.053,.247)
 disk(buckle,ink,0,0,0,.07,.021,metal)
 ring(buckle,yellow,0,0,.014,.07,.009,metal)
 for(const s of sides)cube(buckle,red,0,0,.019,.02,.117,.012,metal,s*.785)
 for(let j=0;j<10;j++){
  const a=j*PI/5
  if(j)cube(p,0xd57b1a,.298*sin(a),-.053,.224*cos(a),.11,.092,.042,metal).rotation.y=a
 }
}
// Aim the index pad at the visor switch after the shoulders and neck have
// settled. Solve in each joint's parent frame to keep bone lengths intact.
function visorContact(head,arm){
 const {a,el,wrist,fingers,s}=arm
 const pad=fingers[0].tip,chain=[wrist,el,a]
 const target=new Vector3(),from=new Vector3(),to=new Vector3(),delta=new Quaternion()
 const base=chain.map(()=>new Quaternion())
 return weight=>{
  if(weight<.001)return
  head.localToWorld(target.set(.194*s,.036,.064))
  for(let j=0;j<3;j++)base[j].copy(chain[j].quaternion)
  for(let n=0;n<7;n++)for(const joint of chain){
   pad.localToWorld(from.set(0,-.025,.009))
   if(from.distanceToSquared(target)<.000025)break
   joint.parent.worldToLocal(from).sub(joint.position).normalize()
   joint.parent.worldToLocal(to.copy(target)).sub(joint.position).normalize()
   delta.setFromUnitVectors(from,to)
   joint.quaternion.premultiply(delta)
   const rest=base[chain.indexOf(joint)]
   const maxAngle=joint===wrist?.84:1.19
   const angle=joint.quaternion.angleTo(rest)
   if(angle>maxAngle)joint.quaternion.slerp(rest,1-maxAngle/angle)
  }
  chain.forEach((joint,j)=>joint.quaternion.slerp(base[j],1-weight))
 }
}
export function classicRig(parent,id,limb){
 const spider=id===22,c=spider?blue:navy,trim=spider?red:yellow
 const root=g(parent),torso=g(root),head=g(torso,0,.982,0,'head')
 if(spider)mask(head)
 else visor(head)
 const rows=[[-.13,.27,.188],[-.044,.246,.172],[.048,.241,.17],[.14,.263,.182],[.225,.29,.194],[.315,.326,.208],[.408,.369,.224],[.5,.403,.232],[.592,.415,.217],[.684,.313,.169],[.759,.133,.122],[.839,.114,.112]]
 sculpt(torso,spider?red:navy,[[-.33,.155,.115],[-.244,.286,.195],[-.114,.272,.184]],fabric,32)
 sculpt(torso,spider?red:navy,[[.666,.216,.151],[.74,.14,.13],[.824,.124,.123],[.882,.132,.135]],fabric,32)
 sculpt(torso,spider?red:c,rows,fabric,36)
 if(spider){
  meshWeb(torso,rows,16)
  for(const s of sides){
   // Wrap the blue flank from the belt into the underarm.
   sculpt(torso,c,[[-.09,.04,.094,.21*s],[.05,.069,.153,.198*s],
    [.19,.087,.172,.207*s],[.3,.095,.185,.229*s],[.43,.089,.165,.282*s],
    [.552,.063,.124,.334*s],[.61,.043,.085,.338*s]],fabric,24)
   cord(torso,ink,[[.16*s,-.07,.13],[.145*s,.18,.154],[.19*s,.31,.181],[.27*s,.44,.165],[.326*s,.564,.115]],.005,fabric)
   emblem(torso,s)
  }
  band(torso,red,-.054,.286,.094,.211,fabric)
  meshWeb(torso,[[-.1,.278,.205],[-.054,.287,.213],[-.008,.278,.205]],16)
 }else harness(torso)
 const arms=sides.map(s=>limb(root,torso,s,id,c,0xdb9673,trim,leather,spider?.91:1))
 for(const {s,a,el,knee,leg} of arms){
  if(spider){
   sculpt(a,red,[[-.103,.146,.15],[-.06,.17,.173],[.009,.173,.178],[.073,.163,.162,-s*.024],[.121,.133,.118,-s*.047],[.153,.079,.078,-s*.085]],fabric,32)
   meshWeb(el,[[-.416,.079,.078],[-.34,.089,.094],[-.27,.103,.108],[-.2,.121,.126],[-.13,.135,.134],[-.067,.132,.126],[0,.102,.104]],9)
   meshWeb(knee,[[-.595,.088,.095],[-.49,.099,.112,-.005],[-.41,.104,.125,-.012],[-.31,.117,.146,-.02],[-.231,.131,.163,-.027],[-.137,.139,.156,-.024],[-.06,.118,.125]],10)
   cord(a,red,[[0,.09,.112],[s*.09,-.045,.124],[s*.108,-.181,.094],[s*.111,-.26,.083],[s*.081,-.37,.065],[s*.048,-.428,.056]],.034,fabric)
   band(el,red,-.057,.133,.049,.126,fabric)
   band(el,ink,-.39,.087,.024,.086,leather)
   cube(el,0xc8dded,0,-.394,.089,.048,.032,.019,metal)
  }else{
   // Recess the cuff inside the boot and taper a raised outer seam.
   sculpt(knee,yellow,[[-.187,.14,.164,0,-.018],[-.107,.145,.159,0,-.018],
    [-.018,.132,.141],[.056,.105,.113],[.083,.088,.097]],leather,28)
   cord(knee,0xc07913,[[s*.119,-.106,.062],[s*.115,-.228,.048],[s*.097,-.403,.026],[s*.077,-.56,.03]],.009,leather)
   band(leg,yellow,-.294,.167,.057,.177,leather)
   cube(leg,0xae6415,s*.164,-.294,0,.032,.084,.119,leather)
   cube(leg,yellow,s*.18,-.29,0,.014,.055,.085,metal)
   band(el,0xffd24d,-.107,.144,.073,.143,metal)
   band(knee,yellow,-.143,.145,.055,.174,metal)
   const x=g(a,s*.161,.01,0)
   x.rotation.y=s*PI/2
   disk(x,yellow,0,0,0,.091,.016,metal)
   for(const d of sides)cube(x,ink,0,0,.014,.026,.15,.013,metal,d*.785)
  }
 }
 bake(root)
 const contacts=spider?null:arms.map(l=>visorContact(head,l))
 function pose(t,cycle,run,lean,i=-1,u=0,f=0,calm=false,swing=null){
  const wave=sin(t*2.66)*(calm?.2:1),stride=run*(1-u*.68),beat=sin(cycle)*stride
  const load=u*Math.exp(-(((f-.16)/.12)**2)),hit=u*Math.exp(-(((f-.39)/.12)**2))
  // A second cast can use the free hand without cancelling the pending kick.
  const arcTime=swing??f
  const arc=swing!==null?Math.min(1,arcTime*6,(1-arcTime)*3.4):spider&&i===2?u:0
  const kick=arc*Math.exp(-(((arcTime-.39)/.12)**2))
  const wide=i===3?u:0
  const pull=arc*sin(PI*Math.min(1,arcTime/.37)),release=arc*Math.min(1,Math.max(0,(arcTime-.42)*4))
  const shock=spider||calm||f<=.36?0:u*sin((f-.36)*34)*Math.exp(-14*(f-.36))
  const recoil=spider?0:hit*(i===3?.9:.54)+shock*(i===3?.68:.39)
  const brace=spider?0:wide*(1-run*.64)
  const dip=(spider?.68:.14)+.46*load+.28*wide
  torso.rotation.set((spider?.18:.02)+.15*run+.04*wave+.29*load-(spider?.17:.13)*hit-.56*arc+.42*pull-.14*recoil,
   .18*beat+(spider?.23:-.13)*(1-u)+(spider?hit*.42-load*.66:i===1?.48*sin(f*8)*u:0),-.2*lean-.17*arc+.39*pull-.27*release)
  head.rotation.set(-torso.rotation.x*.83+(!spider&&i===2?.63*u:0),-torso.rotation.y*.76,.07*wave)
  head.rotation.x-=.096*shock
  if(!spider&&!run&&i>=0)head.rotation.y+=.27*u
  torso.position.y=.009*wave-.044*load-.056*brace
  torso.position.z=-.079*recoil
  if(spider){
   root.position.y-=.16*(1-run)*(1-u)
   if(!calm&&arc){
    root.rotation.y+=.47*pull-.35*release
    root.position.x+=(1-run)*arc*(f-.35)*1.14
   }
  }
  for(const [j,l] of arms.entries()){
   const {s,a,el,wrist,hand,leg,knee,foot}=l
   const phase=cycle+j*PI,step=sin(phase),fold=.5-.5*cos(phase)
   let pitch=-.14+.85*s*beat,spread=.19+.055*wave,bend=-.45-.77*stride,open=spider?.43:.08
   if(spider){
    // Get the leading wrist overhead before the strand tightens. The kick
    // still uses the later contact clock, independent of this anticipation.
    const rise=i===2?Math.min(1,u*(j?2.65:3.45)):u
    const grip=i===2&&f<.2?rise*rise*(3-2*rise):u
    const shoot=i===0||i===1||i===3
    pitch=mix(pitch,i===2?-2.76+.43*pull+.86*release:i===3?-.58-.98*hit:-1.45+(j?-.2:.21),grip)
    spread=mix(spread,i===1?.77:i===3?1.19-.56*hit:i===2?.06+.71*release:.23,grip)
    bend=mix(bend,i===2?-.32-.68*pull:-.12-.92*load,grip)
    open=mix(open,shoot?1:.14,grip)
   }else{
    const touch=!!j||i===1
    pitch=mix(pitch,touch?-1.54+.08*recoil:i===3?.46+.16*recoil:-.22-.42*load,u)
    spread=mix(spread,touch?.96:i===3?1.18:.41,u)
    bend=mix(bend,touch?-2.23:-.44,u)
    open=touch?.69*u:.04
   }
   a.rotation.set(pitch,0,s*spread)
   el.rotation.set(bend,0,-s*(spider?.07:.15+.39*u))
   wrist.rotation.set(spider?.53*u:-.22*u,0,0)
   hand.rotation.y=-s*(1.32-(spider?1.28:.31)*u)
   l.flex(t,u,open)
   if(!spider&&(j||i===1)&&u>0){
    const press=Math.min(1,u*1.22)
    for(const [n,{finger,mid,tip}] of l.fingers.entries()){
     const bend=n===0?.04:n===1?.23:.95
     finger.rotation.x=mix(finger.rotation.x,-bend,press)
     mid.rotation.x=mix(mid.rotation.x,-bend*1.24,press)
     tip.rotation.x=mix(tip.rotation.x,-bend*.54,press)
    }
    contacts[j](press*press*(3-2*press))
   }
   if(spider&&i!==2)for(const n of [1,2]){
    const {finger,mid,tip}=l.fingers[n]
    finger.rotation.x=mix(finger.rotation.x,-1.38,u)
    mid.rotation.x=mix(mid.rotation.x,-1.59,u)
    tip.rotation.x=mix(tip.rotation.x,-.99,u)
   }
   // Delay one wrist on the way up, then close both palms around the line.
   if(swing!==null&&!j){
    const grip=Math.min(1,arc*3.45)
    a.rotation.x=mix(a.rotation.x,-2.76+.43*pull+.86*release,grip)
    a.rotation.z=mix(a.rotation.z,s*(.06+.71*release),grip)
    el.rotation.x=mix(el.rotation.x,-.32-.68*pull,grip)
    wrist.rotation.x=mix(wrist.rotation.x,.53,grip)
    l.flex(t,grip,mix(open,.14,grip))
   }
   if(arc&&(swing===null||!j)){
    a.rotation.z-=s*arc*(.36-.19*release)
    wrist.rotation.x-=.73*arc
    wrist.rotation.z+=s*(.34*arc+.19*kick-.13*release)
    el.rotation.x-=j?.31*pull:.16*release
   }
   const extension=spider?kick*(j?.26:-.19):shock*(j?.11:.04)
   const hip=mix(-dip*.5+s*(spider?.13:.13+.29*u),.63*step-.28*cos(phase)-.64*fold,stride)
   leg.rotation.set(mix(hip,j?-1.69-.49*pull:-1.21+.63*pull,arc),s*.14,s*(.17+.13*dip+.15*brace+.27*arc+(spider?.19:0)*(1-run)*(1-u)))
   knee.rotation.x=mix(mix(dip,.24+1.37*fold+.22*step,stride),(j?1.47:1.91)*(1-kick),arc)
   foot.rotation.x=extension+mix(-dip*.39,.87*fold+.42*step-.045-hip-knee.rotation.x,stride)-.33*arc+.27*kick*arc
  }
 }
 return {root,torso,head,arms,hand:arms[1].center,wings:[],
  pose(t){pose(t,0,0,0)},reveal(t){pose(t,0,0,0)},
  run(t,cycle,lean,calm){pose(t,cycle,1,lean,-1,0,0,calm)},
  combat(t,cycle,lean,i,u,f,held,calm,swing=null,run=1){pose(t,cycle,run,lean,i,u,f,calm,swing)},
  demo(t,i,u,lift,f,held,calm){pose(t,0,0,0,i,u,f,calm)},
  tuck(u){for(const l of arms){l.leg.rotation.x-=u*.85;l.knee.rotation.x+=u*1.37}}}
}