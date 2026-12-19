import {trickster} from './coiffure.js'
// The two costumes share a skeleton convention with the earlier cast, but no body meshes.
import * as T from 'three'
import {g,v,shape,pi,sides,sculpt,patch,lock,cord,oval,cube,jewel,ring,disk,band,bake,mantle,metal,light,fabric,leather,hair,skin} from './tailor.js'
import {hands} from './relics.js'
import {portrait} from './portraits.js'
const {sin,cos,min,max,abs}=Math,cl=x=>min(1,max(0,x)),lerp=(a,b,h)=>a+(b-a)*h
const ink=0x070b11,jet=0x121820,coal=0x202d38,chrome=0x96a5b7,tin=0x506173,platinum=0xcdd5df
const red=0xff1431,core=0xff725d,ember=0x850622,steel=8,silk=9
const deep=0x07322a,jade=0x0e6645,fern=0x359258,brass=0xbc8937,gilt=0xf8d87e,lime=0xaaff82,face=0xe1b999
// Draw the raised centre and folded shoulders of a plate along a spline of sections.
// Rows are centre X, height, depth, half width, edge recess and sweep.
function tooling(p,s){
 const path=a=>a.map(([x,...rest])=>[s*x,...rest])
 const rib=(c,a,r=.007,m=steel)=>cord(p,c,path(a),r,m)
 const sweep=(c,a,r,m=steel,f=.72)=>lock(p,c,path(a),r,m,f)
 const plate=(c,a,z,d=.008,m=steel,curve=0)=>patch(p,c,path(a),z,d,m,.002,curve)
 function fold(c,rows,m=steel){
  const pos=[],idx=[]
  rows.forEach(([x,y,z,w,d,dy=0],j)=>{
   for(let i=0;i<=8;i++){
    const u=i*.25-1,k=abs(u),h=j*9+i
    pos.push(s*(x+w*u),y+dy*k,z-d*(.4*k+.6*k*k))
    if(i&&j)idx.push(h-10,h-9,h,h-10,h,h-1)
   }
  })
  const b=new T.BufferGeometry()
  b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setIndex(idx);b.computeVertexNormals()
  shape(p,b,c,0,0,0,1,1,1,m)
 }
 return {rib,sweep,plate,fold}
}
// Variable-radius, forward-curving antlers with an inlaid gold edge.
function crown(p,s){
 const curve=new T.CatmullRomCurve3([[.118,.096,.106],[.186,.161,.154],[.227,.32,.187],[.216,.496,.192],[.181,.612,.209],[.138,.658,.243],[.111,.626,.312]].map(([x,y,z])=>v(x*s,y,z)))
 const b=new T.TubeGeometry(curve,38,.058,10,false),pos=b.attributes.position,edge=[]
 for(let j=0;j<=38;j++){
  const u=j/38,o=curve.getPointAt(u),r=(1-u)**.75*(1.13+.14*sin(u*pi))
  for(let a=0;a<=10;a++){
   const i=j*11+a
   pos.setXYZ(i,o.x+(pos.getX(i)-o.x)*r,o.y+(pos.getY(i)-o.y)*r,o.z+(pos.getZ(i)-o.z)*r*.82)
  }
  if(j%2===0)edge.push([o.x-.028*s*r,o.y+.009*r,o.z+.04*r])
 }
 b.computeVertexNormals()
 shape(p,b,0xc39c42,0,0,0,1,1,1,metal)
 lock(p,gilt,edge,.007,metal)
}
function visage(h,loki){
 if(loki){
  portrait(h,18,ink,face);trickster(h)
  sculpt(h,0x101c1c,[[.046,.147,.155],[.083,.167,.184],[.156,.152,.176],[.204,.121,.145],[.242,.073,.1],[.254,.027,.048]],steel,28)
  jewel(h,brass,0,.081,.184,.041,.072,.018,metal)
  jewel(h,jet,0,.085,.198,.029,.054,.011,steel)
 }else{
  sculpt(h,jet,[[-.209,.061,.059,0,.056],[-.161,.107,.103,0,.041],[-.044,.146,.147,0,.004],[.056,.164,.16],[.145,.144,.156],[.207,.092,.112],[.225,.021,.045]],steel,24,.78)
  sculpt(h,ink,[[-.164,.049,.044,0,.122],[-.082,.069,.037,0,.145],[.021,.033,.029,0,.154],[.085,.048,.02,0,.137]],steel,12,.69)
  for(let n=0;n<4;n++)cord(h,n===1?ember:coal,[[-.039,-.084-.017*n,.173],[0,-.101-.017*n,.185],[.039,-.084-.017*n,.173]],.005,steel)
 }
 for(const s of sides){
  const {plate,rib,sweep,fold}=tooling(h,s)
  if(loki){
   crown(h,s)
   plate(ink,[[.001,.026],[.041,.141],[.126,.194],[.147,.079],[.131,.04],[.123,-.078],[.086,-.139],[.111,.056]],.159,.014,steel,1.45)
   plate(brass,[[0,.028],[.051,.088],[.149,.145],[.095,.083],[.028,.045]],.186,.009,metal,1.45)
   plate(gilt,[[.027,.065],[.049,.133],[.093,.162],[.067,.097]],.192,.007,metal,1.45)
   rib(0xffe494,[[.009,.032,.196],[.083,.061,.176],[.152,.088,.11],[.143,-.016,.09],[.093,-.135,.115]],.0045,metal)
  }else{
   for(let j=0;j<3;j++){
    const y=.1+j*.027
    rib(j===1?ember:chrome,[[.05,y,.176-j*.009],[.074,y+.006,.171-j*.012],[.098,y+.019,.149-j*.013]],.003,j===1?light:steel)
   }
   rib(chrome,[[.022,-.057,.19],[.052,-.086,.179],[.054,-.135,.171],[.034,-.158,.156]],.006)
   fold(tin,[[.062,.048,.168,.021,.003],[.077,.102,.175,.064,.036],[.067,.164,.15,.065,.048],[.042,.214,.098,.041,.037],[.031,.226,.011,.028,.01]])
   rib(chrome,[[.023,.077,.172],[.019,.136,.171],[.014,.213,.094],[.019,.216,-.033],[.04,.154,-.123]],.008)
   sweep(chrome,[[.022,.017,.177],[.096,.062,.154],[.142,.086,.093],[.129,.139,-.099]],.02)
   plate(0x090b12,[[.009,.008],[.115,.064],[.124,.006],[.046,-.041]],.163,.007,steel,1.5)
   plate(0xff1026,[[.017,.004],[.111,.044],[.095,-.009],[.044,-.027]],.176,.006,light,1.5)
   plate(0xffb48f,[[.024,.003],[.096,.028],[.076,-.004],[.046,-.014]],.185,.004,light,1.5)
   jewel(h,core,s*.064,.005,.193,.018,.013,.005,light)
   sweep(tin,[[.046,-.045,.167],[.109,-.029,.159],[.161,.02,.086],[.177,.035,-.022],[.169,-.097,-.087]],.034)
   sweep(chrome,[[.061,-.153,.131],[.106,-.098,.128],[.103,-.054,.154],[.139,-.02,.13]],.017)
   rib(0xff2c45,[[.035,-.17,.155],[.073,-.143,.143],[.092,-.094,.146],[.082,-.062,.159]],.006,light)
   rib(coal,[[.009,-.208,.108],[.075,-.181,.113],[.127,-.096,.082],[.134,.019,-.072]],.018)
   for(let i=0;i<3;i++)rib(i===1?red:tin,[[.061,-.06+i*.028,-.147],[.122,-.033+i*.028,-.102],[.15,.004+i*.028,-.038]],.005,i===1?light:steel)
  }
 }
}
function shell(p,loki){
 const style=loki?leather:steel
 sculpt(p,jet,[[-.368,.132,.104],[-.289,.265,.172],[-.163,.294,.19],[-.046,.236,.164],[.117,.229,.151],[.301,.3,.185],[.45,.386,.214],[.564,.415,.222],[.637,.382,.193],[.722,.195,.141],[.777,.117,.113]],style,24,.83)
 sculpt(p,ink,[[.591,.257,.137],[.734,.126,.12],[.866,.119,.112],[.94,.111,.096]],style)
 for(let j=0;j<5;j++)band(p,loki?deep:coal,.737+j*.025,.13-j*.003,.014,.124-j*.003,style)
 if(!loki){
  for(let z of [-1,1]){
   for(let i=0;i<8;i++)jewel(p,i===3?red:tin,0,.661-i*.081,z*(.242-.008*i),.04,.067,.04,i===3?light:steel)
  }
 }else{
  band(p,ink,-.046,.287,.112,.203,leather)
  jewel(p,brass,0,-.042,.207,.103,.073,.017,metal)
  jewel(p,deep,0,-.042,.226,.068,.041,.011,metal)
 }
 for(let s of sides){
  const {fold,rib,plate,sweep}=tooling(p,s)
  if(loki){
   // Tall embroidered lapels and overlapping black lamellae.
   for(let j=0;j<6;j++){
    let y=.58-j*.093,z=.249-j*.01,x=.175-j*.008
    plate(j%2?0x101d1d:0x192523,[[.002,y-.09],[x,y+.014],[x-.015,y-.103],[.002,y-.185]],z,.013,leather,1.1)
    rib(j===0?gilt:0x546151,[[.002,y-.09,z+.019],[x*.57,y-.033,z+.019-1.1*(x*.57)**2],[x,y+.014,z+.017-1.1*x*x]],j===0?.013:.005,metal)
   }
   fold(jade,[[.23,-.66,.16,.066,.077,.035],[.202,-.31,.215,.097,.053],[.169,.016,.223,.058,.049],[.19,.372,.266,.069,.041],[.232,.573,.277,.105,.054],[.174,.725,.19,.066,.029],[.148,.803,.099,.055,.042]],silk)
   rib(gilt,[[.132,.774,.16],[.132,.565,.25],[.121,.269,.246],[.115,.026,.216],[.112,-.327,.213],[.162,-.648,.149]],.006,metal)
   rib(brass,[[.198,.789,.114],[.34,.608,.216],[.265,.336,.214],[.225,.028,.178],[.311,-.489,.102]],.01,metal)
   for(let j=0;j<3;j++)sweep(0x264035,[[.298,.438-j*.103,.063],[.304-j*.027,.349-j*.105,.131],[.209,.235-j*.087,.163]],.038,leather)
   plate(deep,[[.211,.69],[.29,.578],[.406,.548],[.485,.637],[.272,.756]],.185,.022,silk,.75)
   rib(brass,[[.184,.702,.188],[.331,.574,.227],[.468,.648,.172]],.011,metal)
   rib(deep,[[0,.75,-.12],[.19,.74,-.07],[.34,.67,.06]],.042,silk)
  }else{
   // Separated rib plates expose the hot actuators through the vents.
   for(let z of sides){
    oval(p,0x580917,.29*s,.465,.082*z,.138,.186,.109,steel,-s*.23)
    for(let i=0;i<5;i++){
     const x=.239+.029*i
     rib(i===2?red:ember,[[x,.567,z*.178],[x+.026,.473,z*.18],[x-.036,.331,z*.157]],.009,light)
    }
    for(let j=0;j<4;j++){
     const x=.048+.049*j
     sweep(j===0?chrome:j===1?tin:coal,[[x,.651,.162*z],[x+.096,.564,.236*z],[x+.135,.422,.224*z],[x+.116,.319,.184*z],[x+.035,.205,.151*z]],.038,steel)
    }
    for(let i=0;i<3;i++)sweep(i===1?tin:coal,[[.112+.064*i,.364,.18*z],[.097+.058*i,.169,.186*z],[.12+.042*i,-.116,.165*z]],.039)
    rib(ember,[[.264,.254,z*.15],[.223,.176,z*.158],[.199,.009,z*.159]],.008,light)
   }
   fold(tin,[[.063,.316,.237,.008,.003],[.099,.478,.282,.073,.038],[.111,.594,.284,.094,.051],[.138,.677,.203,.108,.061],[.109,.722,.15,.051,.025]])
   rib(platinum,[[.056,.364,.25],[.045,.588,.255],[.144,.694,.205],[.29,.659,.163],[.392,.594,.102]],.009)
   rib(ink,[[.163,.409,.245],[.194,.551,.253],[.268,.626,.193],[.375,.618,.13]],.016)
   for(let j=0;j<4;j++)rib(j===1?chrome:coal,[[.012,.538+j*.028,.264],[.047,.536+j*.028,.267]],.008)
   fold(coal,[[.068,-.289,.164,.023,.012],[.112,-.131,.189,.087,.035],[.118,.063,.188,.068,.04],[.135,.187,.186,.047,.02]])
  }
 }
}
function limb(root,torso,s,loki){
 const a=g(torso,s*(loki?.392:.418),.573,0),el=g(a,0,-.451,.006),wrist=g(el,0,-.404,0)
 const leg=g(root,s*.152,-.213),knee=g(leg,0,-.607,0),foot=g(knee,0,-.573,.023)
 const A=tooling(a,s),B=tooling(el,s),L=tooling(leg,s),K=tooling(knee,s)
 const style=loki?leather:steel,edge=loki?brass:chrome
 if(s<0)sculpt(root,ink,[[-.35,.152,.118],[-.26,.225,.168],[-.14,.255,.18],[-.04,.24,.168]],style,20,.86)
 oval(a,loki?jet:tin,-.032*s,.01,0,.128,.128,.135,style)
 oval(leg,ink,-.025*s,.01,0,.136,.138,.148,style)
 oval(foot,jet,0,.01,0,.086,.092,.095,style)
 for(const [bone,len,width] of [[a,.45,loki?.126:.141],[el,.41,.118],[leg,.61,.156],[knee,.585,.131]]){
  sculpt(bone,ink,[[-len-.035,width*.62,width*.64],[-len*.83,width*.69,width*.74],[-len*.47,width*.91,width*1.1],[-len*.28,width,width*1.108],[-len*.1,width*.85,width*.98],[.085,width*.72,width*.76]],style,18,.84)
  if(!loki){
   const part=tooling(bone,s)
   for(let d of sides){
    part.sweep(tin,[[0,-.023,width*.67*d],[.03,-len*.28,width*.935*d],[.013,-len*.55,width*.908*d],[.01,-len*.94,width*.62*d]],width*.51,steel)
    part.rib(ink,[[.099,-.101,.095*d],[.087,-len*.53,width*.86*d],[.05,-len*.86,width*.71*d]],.011)
   }
   part.rib(ember,[[width*.91,-len*.28,.051],[width*.91,-len*.396,.044],[width*.69,-len*.61,.033]],.006,light)
  }
 }
 sculpt(foot,jet,[[-.151,.108,.199,0,.075],[-.111,.115,.218,0,.083],[-.064,.108,.205,0,.077],[.018,.085,.119],[.056,.077,.089]],style,16,.79)
 oval(knee,loki?deep:tin,0,0,0,.114,.122,.118,style)
 oval(el,loki?jet:coal,0,0,0,.104,.114,.106,style)
 if(loki){
  sculpt(a,jet,[[-.136,.151,.163],[-.046,.18,.184],[.064,.201,.185],[.102,.179,.153],[.139,.04,.113]],steel,12,.65)
  A.plate(ink,[[-.184,.041],[-.123,.133],[.225,.094],[.176,-.114],[.117,-.03],[.053,-.084]],.165,.021,steel,1.75)
  A.plate(0x385043,[[-.174,.042],[-.113,.129],[.186,.091],[.061,.003]],.189,.009,steel,1.75)
  A.rib(gilt,[[-.169,.053,.189-1.75*.169**2],[.047,-.034,.196],[.218,.089,.178-1.75*.218**2],[.194,.077,-.075]],.007,metal)
  // Overlap the sleeve plates on a continuous backing at every elbow angle.
  sculpt(a,deep,[[-.413,.102,.105],[-.33,.121,.132],[-.21,.143,.161],[-.081,.154,.168]],silk,24)
  for(let n=0;n<4;n++){
   const width=.155-.011*n
   const y=-.122-.069*n
   const cuff=band(a,n%2?0x1a5039:0x246249,y-.046,width,.082,width+.017,silk)
   cuff.rotation.z=s*.14
   A.fold(n%2?0x215639:0x38744b,[[0,y-.098,width+.018,.004,0],[0,y-.056,width+.033,width*.82,.049,.046],[0,y+.008,width+.028,width*.83,.051,.039]],silk)
   A.rib(n===0?brass:ink,[[-width*.81,y-.008,width-.019],[0,y-.091,width+.026],[width*.81,y-.008,width-.019]],.006,metal)
   B.rib(n===3?brass:0x4c5e4e,[[-.087,y,.094],[0,y+.022,.133],[.099,y+.062,.077]],.007)
  }
  B.fold(deep,[[0,-.387,.094,.048,.022],[.01,-.232,.148,.096,.044],[.018,-.081,.146,.104,.076],[.025,.013,.101,.028,.03]],silk)
  B.rib(brass,[[.025,.017,.111],[.074,-.136,.131],[.047,-.317,.125],[0,-.388,.111]],.007,metal)
  L.rib(jade,[[.103,-.088,.121],[.116,-.253,.115],[.097,-.472,.095]],.019,leather)
  for(let i=0;i<3;i++)band(knee,i===1?brass:deep,-.124-.032*i,.138,.02,.154,i===1?metal:leather)
 }else{
  sculpt(a,tin,[[-.158,.113,.139],[-.089,.184,.177],[.006,.205,.204],[.09,.183,.183],[.16,.133,.133],[.195,.045,.073]],steel,22)
  for(let i=0;i<4;i++){
   let x=.11-i*.047
   A.rib(i===1?chrome:coal,[[x,-.092,.157],[x,.043,.19],[x,.175,.063],[x,.169,-.075],[x,-.073,-.189]],.012)
  }
  const socket=g(a,s*.135,-.258,.007);socket.rotation.y=s*1.57
  disk(socket,ink,0,0,0,.094,.046);ring(socket,tin,0,0,.026,.079,.011)
  disk(socket,red,0,0,.028,.052,.013,light);disk(socket,core,0,0,.04,.026,.004,light)
  A.sweep(chrome,[[.045,-.106,.147],[.081,-.231,.135],[.063,-.364,.119],[.029,-.407,.068]],.04)
  B.fold(tin,[[.024,-.405,.072,.032,.017],[.037,-.294,.122,.061,.041],[.029,-.134,.156,.106,.056],[.049,-.056,.127,.082,.045],[.059,.016,.084,.023,.028]])
  B.rib(red,[[.09,-.077,.121],[.107,-.144,.141],[.072,-.285,.117]],.006,light)
  L.fold(chrome,[[.018,-.481,.132,.013,.023],[.055,-.311,.17,.083,.047],[.055,-.169,.174,.119,.083],[.067,-.032,.143,.044,.039]])
  L.rib(ink,[[.044,-.491,.136],[.021,-.355,.182],[.012,-.242,.174]],.022)
  L.rib(red,[[.029,-.451,.157],[.021,-.376,.199]],.005,light)
  for(let sign of sides)K.sweep(tin,[[.064,-.054,.095*sign],[.096,-.173,.107*sign],[.071,-.314,.108*sign],[.051,-.5,.081*sign]],.049)
  disk(foot,red,0,-.145,.05,.061,.013,light).rotation.x=0
 }
 K.fold(loki?jet:coal,[[.003,-.47,.12,.027,.015],[0,-.231,.169,.091,.04],[0,-.044,.163,.099,.068],[0,.089,.13,.036,.03]],style)
 K.rib(edge,[[.006,.081,.136],[.088,-.036,.125],[.062,-.241,.148],[.022,-.454,.117]],.006,metal)
 const palm=hands(wrist,s,loki?18:19,face,coal)
 if(!loki){
  disk(palm.hand,ink,0,-.076,.055,.044,.012)
  disk(palm.hand,red,0,-.076,.063,.032,.013,light)
  ring(palm.hand,chrome,0,-.076,.071,.037,.004)
 }
 return {a,el,wrist,s,leg,knee,foot,...palm}
}
function drone(root){
 const d=g(root)
 sculpt(d,jet,[[-.134,.025,.057],[-.041,.111,.105],[.063,.146,.119],[.125,.065,.045]],steel,12,.66)
 for(const s of sides){
  const q=tooling(d,s)
  q.plate(tin,[[.012,.047],[.137,.094],[.265,.16],[.183,-.039],[.104,-.084],[.012,-.023]],.055,.032)
  q.rib(red,[[.003,-.022,.122],[.087,.009,.126],[.145,.031,.1]],.009,light)
  q.sweep(chrome,[[.127,.051,.071],[.194,.052,.019],[.22,.105,-.226]],.033)
  jewel(d,red,s*.124,.02,-.107,.017,.029,.096,light)
 }
 return d
}
// Copy joint transforms into spectral meshes; no extra construction during a cast.
function double(root,s){
 const twin=g(root),pairs=[]
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{time:{value:0},amount:{value:0}},
 vertexShader:`varying vec3 localPos;varying float rim;void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);rim=1.-abs(dot(normalize(-p.xyz),normalize(normalMatrix*normal)));
 localPos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float time,amount;varying vec3 localPos;varying float rim;void main(){
 float band=sin(localPos.y*102.-time*11.);
 float fade=.4+.6*smoothstep(-.5,.75,sin(localPos.y*6.+time*2.+localPos.x));
 gl_FragColor=vec4(vec3(.25,1.,.56)+vec3(.45,.14,.0)*rim,amount*(.112+.43*rim*rim+.048*band)*fade);}`})
 function copy(from,to){
  for(const obj of from.children){
   if(obj.userData.echo||obj.name==='eyelids'||obj.name==='middle'||obj.name==='tip')continue
   const target=obj.isMesh?new T.Mesh(obj.geometry,mat):new T.Group()
   target.frustumCulled=false;to.add(target);pairs.push([obj,target]);copy(obj,target)
  }
 }
 twin.userData.echo=true;copy(root,twin)
 return (t,o,run,lane)=>{
  twin.visible=o>.012
  if(!twin.visible)return
  mat.uniforms.time.value=t+s;mat.uniforms.amount.value=o
  twin.position.set(s*(run?1.65:1.08)*(.52+.48*o),-.081,.24*(run?1:-1))
  if(run&&lane!==undefined){
   // The parent faces -Z. Convert a fixed world lane into local coordinates.
   const dx=lane*2-root.position.x
   twin.position.set(dx*cos(root.rotation.y),-.081,dx*sin(root.rotation.y)-.23)
  }
  twin.rotation.y=s*.28;twin.scale.setScalar(.9)
  for(let [a,b] of pairs){b.position.copy(a.position);b.quaternion.copy(a.quaternion);b.scale.copy(a.scale);b.visible=a.visible}
 }
}
export function nexusRig(parent,k,wristPose){
 const loki=k===18,root=g(parent,0,0,0,'nexus-'+k),torso=g(root),head=g(torso,0,.988,.03)
 shell(torso,loki);visage(head,loki)
 const arms=sides.map(s=>limb(root,torso,s,loki)),cape=loki?mantle(torso,k,0x07613f):null
 const drones=loki?[]:Array.from({length:3},()=>drone(root))
 bake(root)
 const echoes=loki?sides.map(s=>double(root,s)):[]
 const rig={root,torso,head,arms,drones,hand:arms[1].center,wings:[],charges:0,spent:0}
 function pose(t,z,l,f,k,p,run,phase,e,zoom,n){
  const idle=(1-run)*(1-zoom),breath=sin(t*2.4),w=sin(z)*run*(1-f)
  const q=k===0?p:0,block=k===1?p:0,mob=k===2?max(p,f):f*(1-p),u=k===3?p:0
  const sweep=sin(phase*pi*2)*p
  torso.position.y=.017*breath+.032*run*cos(z*2)*(1-f)-.068*block
  torso.rotation.set(.081*run+.019*breath+(loki?.27*mob:.72*f)-.113*u,.19*w+(loki?.19:-.11)*idle-.42*q+.31*sweep+.24*e,-.19*l)
  head.rotation.set(.052-.79*torso.rotation.x-.17*u,-.76*torso.rotation.y+.21*l,-.12*l+.056*breath*idle)
  if(loki){
   for(const slot of head.userData.eyes)slot.scale.y=1-.96*max(0,1-abs((t%4.32)-.22)*14)
   cape(t,run,mob,l,u+.4*e)
  }
  for(const L of arms){
   const {s,a,el,leg,knee,foot}=L,right=s>0,drop=max(0,-s*cos(z))*run*(1-f)
   leg.rotation.set(-.117-.83*s*w-.29*drop+idle*(right?-.26:.17)-.35*block,0,s*(.14+idle*.081+.12*block))
   knee.rotation.set(.244+1.15*drop+.61*block,0,0);foot.rotation.set(-.12+.34*drop,0,0)
   if(f){leg.rotation.x=lerp(leg.rotation.x,.68+s*.19,f);knee.rotation.x=lerp(knee.rotation.x,.29,f);foot.rotation.x+=.5*f}
   let lift=loki?(right?-.47:-.14):right?-.83:.19
   let spread=loki?.63:.32,bend=loki?-1.33:right?-.67:-.32
   lift=lerp(lift,.26+.85*s*w,run);spread=lerp(spread,.23,run);bend=lerp(bend,-1.05,run)
   lift=lerp(lift,-1.42+.38*s*sweep,q);spread=lerp(spread,.37,q);bend=lerp(bend,-.17,q)
   lift=lerp(lift,-.67,block);spread=lerp(spread,loki?1.23:.56,block);bend=lerp(bend,-1.45,block)
   lift=lerp(lift,loki?s*.72:.41,mob);spread=lerp(spread,.42,mob);bend=lerp(bend,-.29,mob)
   lift=lerp(lift,loki?-1.36:-.86,u);spread=lerp(spread,loki?1.08:1.37,u);bend=lerp(bend,loki?-1.1:-.24,u)
   a.rotation.set(lift+.045*breath-.22*e,.14*s*sweep,s*(spread+.28*e+.045*breath*idle))
   el.rotation.set(bend+.061*breath,0,0)
   wristPose(L,18,(loki?.28*idle+.47*u:.92*q+.56*u)*(1-zoom))
   L.flex(t,p,cl((loki?.78:right?.4:.11)*idle+.85*p))
  }
  for(let j=0;j<3&&!loki;j++){
   const o=drones[j],angle=t*.9+j*pi*2/3
   o.visible=j<n
   const start=run?1.12:.883
   o.position.set(start*cos(angle)*(1+.44*u),.42+.59*sin(angle)+.47*u,-.4+.18*cos(angle+.44))
   o.scale.setScalar((run?.88:.81)*(1+.19*u));o.rotation.set(-.13,.27*cos(angle),-.28*sin(angle))
  }
  for(const [j,update] of echoes.entries())update(t,j<n?(run?.81:Math.max(e*.46,block,mob,u,q*.64)):0,run,rig.imageLanes?.[j])
 }
 return Object.assign(rig,{
  reveal(t,a,e,h){pose(t,0,0,0,-1,0,0,0,e,h,loki?2:h>.65?0:3)},
  demo(t,i,p,f,phase){pose(t,0,0,f,i,p,0,phase,0,0,loki?2:3)},
  run(t,z,l,f,i,p,n,phase){pose(t,z,l,f,i,p,1,phase,0,0,Math.max(rig.charges,rig.spent))},
  pose(t,p){pose(t,0,0,0,0,p,0,0,p,0,loki?2:3)},
  tuck(h){for(let {leg,knee,foot,s} of arms){leg.rotation.x-=h*(.72+s*.39);knee.rotation.x+=1.09*h;foot.rotation.x+=.32*h}}
 })
}
