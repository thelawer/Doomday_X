import * as T from 'three'
import {g,shape,skin,light,hair,oval,lock,white,leather} from './tailor.js'

const {sin,cos,PI,exp,abs,sqrt,max,min}=Math
const bell=x=>exp(-x*x)
const clamp=x=>min(1,max(0,x))
const blend=(a,b,u)=>a+(b-a)*u

// Continuous relief across both cheeks. Each column has the same vertex count,
// so wrinkles, nose and eyelids can be shaded without individual solid pieces.
function grid(parent,columns,rows,sample,material){
 const vertices=[],indices=[],colors=[]
 const color=new T.Color()
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
  const [x,y,z,tint,value=1]=sample(i/columns,j/rows)
  vertices.push(x,y,z)
  color.set(tint)
  colors.push(color.r*value,color.g*value,color.b*value)
  if(i&&j){
   const a=j*(columns+1)+i
   indices.push(a-columns-2,a-columns-1,a,a-columns-2,a,a-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 shape(parent,geo,white,0,0,0,1,1,1,material)
}

// Tessellate across the temples so the mask wraps close to the eye sockets.
export function visorPanel(h,side,color){
 grid(h,20,8,(u,v)=>{
  const x=.154*u
  const lower=-.035-.019*bell(x/.018)-.006*bell((x-.112)/.023)+.036*u**9
  const y=blend(lower,.11-.052*u**3,v)
  const z=.172-.005*u-.098*u**5+.008*bell(x/.022)-.021*v**4
  return [x*side,y,z,color,.85+.15*v]
 },leather)
}
export function anatomy(h,id,profile,base,ink,roots){
 const regent=id===7
 const cap=id===0,hulk=id===3,doc=id===5,titan=id===6,loki=id===18,sun=id===20
 const [chin,tip,jaw,bone,temple,fore]=profile
 const eyeX=hulk?.071:titan?.073:cap?.064:loki?.058:.061
 const eyeY=hulk?.002:titan?.006:doc?.012:.01
 const span=hulk?.033:titan?.035:cap?.033:.031
 const wide=hulk||titan
 const mouthY=hulk?-.112:titan?-.104:doc?-.101:-.102
 const mouthW=regent?.052:wide?.081:loki?.055:.058
 const noseW=regent?.025:hulk?.034:titan?.031:doc?.022:.022
 const mouth=(x,s)=>mouthY-(regent?.003:titan?.008:doc?.005:id===21?-.004:.01)*x*x+(id===21?.011*s:loki?.009*s:0)*x*x+.0016*bell((x-.25)/.19)
 const jawline=[[chin,tip,.143],[chin+.011,tip+.018,.155],[chin+.036,(tip+jaw)*.56,.162],
  [chin+.061,jaw*.96,.16],[-.106,jaw,.16],[-.062,blend(jaw,bone,.65),.161],
  [-.022,bone,.163],[.024,temple,.16],[.088,temple,.162],[.136,fore,.149],
  [.18,.114,.128],[.207,.073,.089],[.221,.018,.038]]
 function contour(y){
  let i=1
  while(i<jawline.length-1&&y>jawline[i][0])i++
  const a=jawline[i-1],b=jawline[i],t=clamp((y-a[0])/(b[0]-a[0]))
  return [blend(a[1],b[1],t),blend(a[2],b[2],t)]
 }
 function surface(x,y,w,d){
  const u=abs(x),nx=u/noseW,lip=u/mouthW,dy=y-mouth(lip,Math.sign(x))
  const cheek=bell((u-.089)/.041)*bell((y+.029)/.031)
  const socket=bell((u-eyeX)/.045)*bell((y-eyeY)/.024)
  const brow=bell((u-.061)/.063)*bell((y-.034-.22*u)/.018)
  const hollow=bell((u-.108)/.034)*bell((y+.086)/.044)
  const ridge=bell(nx*1.22)*bell((y+.012)/.063)
  const tip=bell(nx*.93)*bell((y+.045)/.02)
  const wing=bell((nx-1)/.49)*bell((y+.053)/.011)
  const chinMass=bell(u/(wide?.082:.056))*bell((y-chin-.038)/.031)
  const lipMass=bell(lip*1.09)*(bell((dy+.009)/.007)+.82*bell((dy-.006)/.006))
  const plane=sqrt(max(0,1-(min(1,u/w))**(wide?2.9:2.47)))
  const fold=bell((u-.044+(.062+y)*.71)/.007)*bell((y+.084)/.028)
  const groove=titan?bell((y+.19)/.053)*bell(u/.116)*(.5+.5*cos(u*292))**2:0
  const relief=-.009*groove+(doc?.022:.016)*cheek-(hulk?.016:.01)*socket+(wide?hulk?.031:.022:doc?.016:.014)*brow-(hulk?.014:.009)*hollow+
    (doc?.035:hulk?.036:.031)*ridge+(hulk?.038:.032)*tip+.016*wing+(hulk?.018:.009)*chinMass+.006*lipMass-
    (regent?.001:.003)*fold+.006*bell(u/.064)*bell((y+.094)/.027)
  const shade=1-.48*groove-(hulk?.48:doc?.41:.4)*socket-(hulk?.27:doc?.32:.19)*hollow-(regent?.04:.12)*fold-.35*bell((y+.063)/.006)*bell(nx*.67)
    -.24*bell((dy+.021)/.008)*bell(lip*1.44)-.18*bell(dy/.01)*bell(lip)+.09*cheek
  return [d*plane+relief*plane,shade]
 }
 const depth=(x,y)=>surface(x,y,...contour(y))[0]
 // Concentrate samples around the eyes, nose and mouth, away from the hair.
 const flesh=new T.Color(base),lipTint=new T.Color(titan?0x602a61:hulk?0x354922:0x9a483e)
 const shadow=new T.Color(titan?0x56225d:hulk?0x374721:0x853c32)
 const beardTint=new T.Color(0x15121a)
 const stubble=new T.Color(doc?0x301d25:id===4?0x422116:0x573834)
 grid(h,regent||id===4||doc?48:38,regent||id===4||doc?52:40,(u,v)=>{
  const y=v<.18?blend(chin,-.136,v/.18):v<.84?blend(-.136,.076,(v-.18)/.66):blend(.076,.221,(v-.84)/.16)
  const [w,d]=contour(y),theta=(u-.5)*PI
  const x=w*(theta*.52+sin(theta)*.48)/(.52*PI*.5+.48)
  const [z,shade]=surface(x,y,w,d)
  if(regent){
   const lip=Math.abs(x)/mouthW,dy=y-mouth(lip,Math.sign(x))
   const lips=bell(dy/.011)*bell(lip**2)
   const chin=clamp((-y-.134+Math.abs(x)*.26)/.049)
   const sideburn=clamp((Math.abs(x)+.62*(-y)-.134)/.038)*clamp((-y+.04)/.08)
   const beard=max(chin,sideburn)*(.76+.036*sin(x*1209+y*796)*cos(x*386-y*511))
   const tint=new T.Color(base).lerp(new T.Color(0x883732),lips*.82).lerp(new T.Color(0x231a21),beard)
   return [x,y,z+.0005*lips,tint,shade]
  }
  const a=abs(x),lip=a/mouthW,dy=y-mouth(lip,Math.sign(x))
  const arch=bell((a-eyeX)/.047)*bell((y-eyeY+.013)/.022)
  const cheek=bell((a-.093)/.045)*bell((y+.048)/.029)
  const tint=flesh.clone().lerp(shadow,.37*arch+.15*cheek)
  const lips=bell(dy/.012)*bell(lip**2)
  if(!hulk)tint.lerp(lipTint,.72*lips)
  if(cap||doc||id===4||id===21){
   const beard=clamp((-y-.118+a*.24)/.071)*clamp((z-.034)/.074)
   const whiskers=cos(547*x+115*y+1.24*sin(138*x-37*y))
   const length=id===4?clamp((-y-.124+a*.43+.004*whiskers)/.026):beard
   tint.lerp(stubble,length*(cap?.29:doc?.42:id===21?.38:.99)*(.944+.055*whiskers))
   if(doc){
    const strand=.00062*whiskers
    const chinWidth=.047-.29*abs(y+.164)+strand
    const goatee=clamp((-y-.144+.024*bell(a/.017)+strand)/.016)*clamp((chinWidth-a)/.011)
    const corner=clamp(1.5-abs(a-.061-.59*(y+.112)+strand)/.0095)*clamp((-y-.093)/.019)
    const moustache=clamp((.071-a)/.013)*clamp((a+.003)/.009)*clamp(1.5-abs(y+.08+.019*(a/.061)**2+strand)/.009)
    const dark=max(goatee,corner,moustache)*(.986+.013*whiskers)
    tint.lerp(beardTint,dark)
    if(dark>0)return [x,y,z+dark*(.003+.00017*whiskers),tint,shade*(.96+.04*whiskers)]
   }
   if(id===4&&length>0)return [x,y,z+length*(.006+.00083*whiskers),tint,shade*(.94+.053*whiskers)]
  }
  const crease=wide||doc?bell((y-.091+.011*cos(x*31))/.003)*bell(a/.097):0
  return [x,y,z-.0014*crease,tint,shade*(1-.22*crease)]
 },skin)
 grid(h,14,12,(u,v)=>{
  const y=blend(chin,.221,v),[w,d]=contour(y)
  return [w*cos(PI*u),y,-d*sin(PI*u),base,.86]
 },skin)
 const slots=h.userData.eyes=[]
 const iris=regent?0xe69532:loki?0x46ab80:doc?0x477282:hulk?0xbacb43:titan?0x65b4ec:0x41789f
 for(const side of [-1,1]){
  const x=side*eyeX
  const pivot=g(h,x,eyeY,0,'eyelids')
  slots.push(pivot)
  const slope=regent?.003:hulk?.011:titan?.009:loki?.005:sun?.007:doc?.0036:.006
  const aperture=regent?.009:wide?.0084:doc?.0086:cap?.009:.0096
  // Clip the iris to the upper lid. Its centre sits under the brow at rest.
  grid(pivot,20,10,(u,v)=>{
   const r=2*u-1,lens=(max(0,1-r*r))**.74
   const X=r*span,Y=r*side*slope+(v*2-1)*aperture*lens
   const radius=Math.hypot(X+.002*side,Y-.002)
   const rim=v>.86||v<.066||abs(r)>.94
   const lidShadow=.88+.12*(1-bell((v-.82)/.09))
   const tone=id===21?(radius<.011?0xff1739:0x080413):rim?ink:sun?radius<.0075?0xfffbc2:0xffb72b:
    radius<.0064?0x060a14:radius<.0114?iris:radius<.0136?0x111a26:wide?0xe7d8ae:0xf4e8dc
   if(regent){
    const eyeTone=rim?ink:radius<.005?0x140b10:radius<.0098?iris:radius<.0122?0x2e1512:0xeee1ca
    return [X,Y,.154+.01*lens-.006*r*side,eyeTone,(.54+.40*(1-v))*lidShadow]
   }
   const rays=radius<.0114&&radius>.0064?.21*cos(21*Math.atan2(Y-.002,X+.002*side)):0
   const z=cap?.174+.006*lens-.004*r*side:depth(x+X,eyeY+Y)+.0025+.011*lens
   const glint=Math.hypot(X+.0032,Y-.0034)<.0021
   return [X,Y,z,glint?white:tone,glint?2.3:(.44+.52*(1-v)+rays)*lidShadow]
  },sun?light:skin)
  if(regent)oval(pivot,white,-.004,.004,.165,.0026,.0024,.001,light)
  const trace=(tint,points,size,kind=skin)=>lock(h,tint,points.map(([u,y,z])=>[side*u,y,z??depth(u,y)+.002]),size,kind)
  if(!cap){
   const lift=id===21&&side>0?.008:loki&&side>0?.016:doc&&side<0?.004:0
   trace(titan?0x51264c:roots,[[.015,eyeY+.012],[.042,eyeY+.018+lift*.44],[eyeX+.025,eyeY+.033+lift],[eyeX+.058,eyeY+.024+lift]],wide?.011:doc?.0072:.007,hair)
   if(!regent){
    for(const sign of [-1,1]){
     const lid=Array.from({length:13},(_,j)=>{
      const r=j/6-1,u=eyeX+r*span,lens=(max(0,1-r*r))**.74
      const y=eyeY+r*slope+sign*aperture*lens
      return [side*u,y,depth(u,y)+.0025+.011*lens]
     })
     lock(h,sign>0?roots:ink,lid,sign>0?.0025:.00125,hair)
    }
   }else trace(ink,[[eyeX-span,eyeY-slope,.165],[eyeX-.007,eyeY+aperture,.169],[eyeX+.014,eyeY+aperture+.004,.165],[eyeX+span+.006,eyeY+slope+.001,.152]],.0027)
   trace(wide?ink:roots,[[eyeX-.022,eyeY-.016],[eyeX+.012,eyeY-.018],[eyeX+.04,eyeY-.009]],wide?.0021:.0011)
  }
  if(cap||hulk||doc||regent)oval(h,base,temple*side,-.019,-.014,.022,.046,.026,skin)
  trace(ink,[[noseW*.41,-.06],[noseW*.76,-.057],[noseW*1.02,-.058]],.003)
  if(hulk){
   trace(0x21330f,[[.044,-.059],[.068,-.085],[.091,-.127]],.0034)
   trace(0x203519,[[.004,.031],[.018,.061],[.015,.081]],.003)
  }
  if(!hulk){
   const points=[0,.19,.52,.83,1].map(q=>[q*mouthW,mouth(q,side)])
   if(regent)trace(0x54221f,points.map(([x,y])=>[x,y,depth(x,y)+.0016]),.002,hair)
   else trace(ink,points,titan?.004:.0026)
   if(doc){
    trace(0x915e50,[[.044,-.064],[.063,-.082],[.073,-.109]],.00072)
    for(let j=0;j<5;j++){
     const d=j*.0021
     const hairline=[[.003,-.077-d],[.022,-.077-d],[.044,-.085-d],[.06,-.095-d],[.066,-.111-d]]
     trace(j%2?0x211923:0x120f15,hairline.map(([x,y])=>[x,y,depth(x,y)+.0036]),.00165,hair)
    }
   }
  }
 }
 if(hulk){
  // A tense snarl. The lips occlude the outer teeth instead of a flat grin.
  grid(h,20,8,(u,v)=>{
   const q=2*u-1,X=q*.083,Y=-.116-.007*q*q+(.029-.013*q*q)*(2*v-1)
   const seam=abs(q*5.5-Math.round(q*5.5))
   const dark=v<.12||v>.86||abs(q)>.93||abs(v-.41)<.074
   return [X,Y,depth(X,Y)+.009,dark?0x240e16:v>.45?0xf1e3bf:0xc5ab88,seam<.12?.46:1]
  },skin)
 }
}
