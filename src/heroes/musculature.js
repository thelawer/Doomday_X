import * as T from 'three'
import {shape,skin,fabric} from '../tailor.js'
const {sin,cos,abs,exp,max,pow,PI}=Math
const bell=x=>exp(-x*x)
const mound=(x,y)=>bell(x)*bell(y)
const lerp=(a,b,t)=>a+(b-a)*t

// One continuous surface from the waistband to the neck. The relief changes
// both normals and volume, without layering separate floating muscle meshes.
export function musculature(parent,color){
 const positions=[],colors=[],indices=[],base=new T.Color(color)
 const width=52,height=40
 for(let j=0;j<=height;j++){
  const y=-.15+.98*j/height
  // Keep a broad bull-neck and towering traps instead of a thin collar taper.
  const trapBlend=pow(max(0,(y-.56)/.27),1.15)
  const taper=1-.48*trapBlend
  const w=(.275+.042*bell((y+.12)/.14)+.201*bell((y-.51)/.29))*taper
  const d=(.175+.092*bell((y-.50)/.25))*(.74+.26*taper)
  for(let i=0;i<width;i++){
   const a=i*PI*2/width,x=w*sin(a),u=abs(x),front=cos(a)>0,sa=sin(a),ca=cos(a)
   const pec=mound((u-.19)/.19,(y-.49-.26*u)/.118)
   const sternum=mound(x/.019,(y-.5)/.175)
   const lower=mound((u-.175)/.20,(y-.36-.62*(u-.11)**2)/.025)
   const clavicle=mound((u-.20)/.19,(y-.625-.12*u)/.034)
   const trap=mound((u-.135)/.115,(y-.675+.16*u)/.095)
   const lats=mound((u-.31)/.11,(y-.42-.14*u)/.16)
   let absRelief=0,ribs=0
   for(let l=0;l<4;l++){
    absRelief+=mound((u-.086)/.072,(y-.29+.088*l+.06*u)/.046)
    ribs+=mound((u-.25)/.082,(y-.32+.074*l-.78*(u-.25))/.034)
   }
   const flank=mound((u-.21)/.08,(y-.08)/.18)
   const spine=mound(x/.036,(y-.39)/.38)
   const blades=mound((u-.205)/.165,(y-.49-.25*u)/.175)
   const erector=mound((u-.068)/.044,(y-.21)/.28)
   const neckChord=mound((u-.055)/.042,(y-.73)/.10)
   const vein=front?bell((u-.25-.02*sin(y*28))/.008)*bell((y-.48)/.14)+.6*bell((u-.12-.018*cos(y*32))/.007)*bell((y-.18)/.16):0
   const lift=(front?.09*pec-.028*sternum-.026*lower+.024*clavicle+.043*absRelief+.022*ribs+.032*flank+.025*neckChord+.008*vein
                    :.088*blades+.042*erector-.046*spine)
             +.085*trap+.068*lats*abs(sa)
   const shade=front?1-.39*sternum-.46*lower+.05*absRelief+.06*pec-.22*ribs-.21*vein-.23*bell((y-.334)/.061)
                    :.98-.42*spine+.12*blades+.11*erector-.08*ca
   positions.push(x,y,(d+lift)*ca)
   colors.push(base.r*shade,base.g*shade,base.b*shade)
   if(j){
    const left=(j-1)*width+i,right=(j-1)*width+(i+1)%width
    indices.push(left,right,left+width,right,right+width,left+width)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 shape(parent,geo,color,0,0,0,1,1,1,skin)
}

// Radius, depth, lateral shift and forward offset along the bone.
// Smooth the longitudinal profile before sculpting the muscle separations.
const profiles={
 upper:[[-.493,.022,.024],[-.457,.076,.079],[-.413,.102,.106],[-.355,.11,.119],[-.257,.141,.153],[-.198,.14,.149],[-.149,.146,.14,.009],[-.064,.169,.166,.014],[.022,.17,.17],[.099,.148,.14,-.031],[.149,.104,.091,-.066],[.176,.047,.039,-.087],[.181,.006,.005,-.094]],
 lower:[[-.451,.063,.062],[-.392,.076,.071],[-.313,.086,.078],[-.214,.114,.1],[-.131,.134,.118,.006],[-.07,.122,.114],[.003,.106,.102],[.051,.057,.055],[.068,.006,.006]],
 thigh:[[-.672,.052,.06],[-.625,.096,.111],[-.581,.109,.119],[-.492,.116,.128],[-.365,.161,.169],[-.23,.171,.174],[-.097,.168,.177],[.038,.142,.149],[.111,.094,.101]],
 calf:[[-.657,.067,.078],[-.57,.091,.103],[-.49,.087,.103,0,-.009],[-.391,.101,.119,0,-.016],[-.268,.131,.145,0,-.028],[-.187,.139,.151,0,-.019],[-.122,.117,.13],[-.045,.101,.105],[.044,.082,.096]]
}
function section(rows,y){
 let j=0
 while(j<rows.length-2&&rows[j+1][0]<y)j++
 const a=rows[j],b=rows[j+1],l=rows[j-1]||a,r=rows[j+2]||b
 const width=b[0]-a[0],t=(y-a[0])/width
 return [1,2,3,4].map(i=>{
  const x=a[i]||0,z=b[i]||0
  const m=(z-(l[i]||0))*width/(b[0]-l[0]),n=((r[i]||0)-x)*width/(r[0]-a[0])
  return lerp(x,z,t*t*(3-2*t))+t*(1-t)*((1-t)*m-t*n)
 })
}
export function muscleLimb(parent,color,part,side){
 const n=28,rows=22,pos=[],cols=[],idx=[],profile=profiles[part]
 const base=new T.Color(color),dark=new T.Color(0x132c22)
 for(let j=0;j<=rows;j++){
  const y=lerp(profile[0][0],profile.at(-1)[0],j/rows)
  const [rx,rz,dx,dz]=section(profile,y)
  const covered=part==='thigh'&&y>-.25?1-.42*Math.min(1,(y+.25)/.16):1
  for(let i=0;i<n;i++){
   const a=i*PI*2/n,sa=sin(a),ca=cos(a),lat=sa*side
   let relief=0,crevice=0
   if(part==='upper'){
    const cap=mound((y+.019)/.112,(lat-.74)/.66)
    const gap=bell((y+.118+.069*lat)/.023)*max(0,.54+.46*lat)
    const peak=mound((y+.255)/.095,(lat+.23)/.62)*max(0,ca)
    const rear=mound((y+.242)/.127,(ca+.78)/.51)
    const seam=mound((ca-.32-.3*(y+.2))/.14,(y+.255)/.095)*max(0,lat)
    relief=.023*cap+.039*peak+.027*rear-.005*gap-.009*seam
    crevice=.29*gap+.34*seam+.28*bell((y+.393)/.044)*max(0,ca)
   }else if(part==='lower'){
    const ridge=mound((y+.137)/.13,(lat-.41-1.3*(y+.15))/.36)*max(0,ca)
    const flex=mound((y+.155)/.132,(lat+.51)/.46)*max(0,ca)
    const line=mound((lat+.07-1.6*(y+.19))/.14,(y+.202)/.141)*max(0,ca)
    relief=.023*ridge+.019*flex-.009*line+.011*max(0,-ca)*bell((y+.14)/.16)
    crevice=.41*line+.17*bell((y+.39)/.05)
   }else if(part==='thigh'){
    const quad=mound((y+.32)/.184,(lat-.05)/.53)*max(0,ca)
    const tear=mound((y+.484)/.082,(lat+.54)/.31)*max(0,ca)
    const split=mound((y+.418)/.123,(lat+.29)/.156)*max(0,ca)
    relief=.024*quad+.027*tear-.01*split+.017*bell((y+.33)/.158)*max(0,lat)
    crevice=.38*split+.26*bell((y+.55)/.049)
   }else{
    const twin=mound((y+.215+.035*lat)/.115,(abs(lat)-.47)/.35)*max(0,-ca)
    const shin=mound((y+.305)/.22,(lat-.17)/.21)*max(0,ca)
    relief=.029*twin+.012*shin
    crevice=.21*twin+.23*bell((y+.07)/.055)+.14*bell((lat+.21)/.17)
   }
   const vein=bell((lat-.44+.096*sin(y*23))/.044)*bell((y+.23)/.101)*max(0,ca)
   relief+=.0038*vein
   pos.push(dx*side+covered*(rx+relief)*sa,y,dz+covered*(rz+relief)*ca)
   const tint=base.clone().lerp(dark,Math.min(.7,crevice+.18*vein+.15*max(0,-lat)))
   cols.push(tint.r,tint.g,tint.b)
   if(j){
    const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n
    idx.push(k,l,k+n,k+n,l,l+n)
   }
  }
 }
 const h=(rows)*n
 for(let k=1;k<n-1;k++)idx.push(0,k+1,k,h,h+k,h+k+1)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 shape(parent,geo,color,0,0,0,1,1,1,skin)
}

// The ragged hem follows the thigh, including its forward quadriceps.
export function tornShorts(parent,color,waist=false){
 const n=34,rows=10,pos=[],cols=[],idx=[]
 const cloth=new T.Color(color),thread=new T.Color(0x714875)
 for(let j=0;j<=rows;j++){
  const v=j/rows
  for(let i=0;i<n;i++){
   const a=i*PI*2/n,sa=sin(a),ca=cos(a)
   const jag=.054*sin(5*a+.9)+.024*cos(8*a-.4)+.014*sin(15*a)
   const y=waist?lerp(.033,-.29+.045*abs(sa),v):lerp(.067,-.34+jag,v)
   const fold=.007*cos(9*a+1.3*v)+.004*sin(v*17+3*a)
   const [w,d]=waist?[.307+.05*sin(v*2.1),.219+.043*sin(v*2.1)]:section(profiles.thigh,y)
   const extra=waist?0:.031+.011*v*v
   pos.push((w+extra+fold)*sa,y,(d+extra+fold+.011*max(0,ca))*ca)
   const tint=cloth.clone().lerp(thread,j===rows?.46:.06*max(0,sin(a*7+v)))
   const shade=.78+fold*24-.15*v+.42*bell((v-.11)/.04)
   cols.push(tint.r*shade,tint.g*shade,tint.b*shade)
   if(j){
    const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n
    idx.push(k,k+n,l,k+n,l+n,l)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 shape(parent,geo,color,0,0,0,1,1,1,fabric)
}
