import * as T from 'three'
import {shape,sculpt,metal,leather,band,light,cord,disk,ring,jewel,sides} from '../tailor.js'

const slate=0x192735,blue=0x263f55,gold=0xeeba66,bronze=0x98552b,coal=0x121727
const {sin,cos,PI}=Math

// Y, lateral radius, depth, drop at the sternum, centre offset.
// The gilded seams and the shell share one elliptical surface.
function shell(parent,color,rows,edges=[],offset=0){
 const n=24,vertices=[],indices=[]
 function sample([y,w,d,drop=0,z=0],i){
  const a=2*PI*i/n,x=sin(a),front=Math.max(0,cos(a))
  return [w*x,y-drop*front**4,z+offset+d*cos(a)]
 }
 rows.forEach((row,j)=>{
  const seam=[]
  for(let i=0;i<n;i++){
   const p=sample(row,i)
   vertices.push(...p)
   seam.push(p)
   if(j){
    const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
    indices.push(a,b,a+n,b,b+n,a+n)
   }
  }
  if(edges.includes(j))cord(parent,gold,[...seam,seam[0]],.006)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 shape(parent,geo,color,0,0,0,1,1,1,metal)
}

export function cuirass(p){
 sculpt(p,coal,[[-.277,.18,.137],[-.17,.291,.187],[.08,.268,.174],[.37,.347,.206],[.53,.401,.218],[.65,.35,.174],[.748,.134,.114],[.89,.113,.109]],leather,32)
 for(let j=0;j<4;j++){
  const y=.071+j*.088,w=.282+j*.019,d=.195+j*.011
  shell(p,j%2?slate:blue,[[y-.023,w-.022,d-.027,.052],[y,w,d,.058],[y+.019,w+.007,d+.007,.057],[y+.116,w+.019,d+.01,.063]],[1])
 }
 shell(p,blue,[[.406,.334,.22,.094],[.424,.378,.251,.093],[.482,.41,.275,.074],[.561,.426,.269,.033],[.641,.392,.228,.037],[.705,.296,.193,.042],[.749,.143,.138,.033]],[1,4,5])
 shell(p,slate,[[.709,.19,.158,.032],[.738,.178,.151,.03],[.794,.152,.137,.015],[.81,.13,.119,.012]],[2])
 for(const s of sides){
  for(let j=0;j<3;j++){
   const y=.458+j*.041
   cord(p,j===1?bronze:gold,[[.081*s,y,.267],[.185*s,y+.04,.247],[.291*s,y+.078,.19],[.38*s,y+.102,.092]],.009)
  }
 }
 disk(p,bronze,0,.475,.263,.132,.056)
 disk(p,coal,0,.475,.293,.116)
 ring(p,gold,0,.475,.307,.112,.009)
 ring(p,gold,0,.475,.308,.067,.006)
 disk(p,0xffba53,0,.475,.31,.053,.013,light)
 for(let j=0;j<16;j++){
  const a=j*PI/8
  jewel(p,gold,.089*sin(a),.475+.089*cos(a),.309,.008,j%2?.012:.023,.007,metal,-a)
 }
 band(p,0x461e20,-.055,.31,.145,.214,leather)
 for(const y of [-.118,.007])band(p,bronze,y,.316,.017,.22)
 disk(p,slate,0,-.055,.214,.087)
 ring(p,gold,0,-.055,.23,.084,.008)
 jewel(p,0xffb733,0,-.055,.239,.027,.058,.012,light)
}

export function guards({leg,knee,el}){
 shell(leg,blue,[[-.498,.121,.129,.032],[-.457,.148,.16,.052],[-.337,.167,.182,.051],[-.196,.175,.198,.042],[-.107,.163,.192,.02],[-.081,.148,.165]],[1,4])
 for(let j=0;j<2;j++){
  const y=-.349+.11*j,w=.17+j*.007,d=.19+j*.009
  shell(leg,slate,[[y-.027,w-.015,d-.013,.044],[y,w,d,.052],[y+.043,w+.002,d+.003,.054],[y+.06,w-.012,d-.014,.054]],[1])
 }
 shell(el,blue,[[-.397,.078,.079],[-.357,.101,.106,.014],[-.228,.127,.135,.039],[-.125,.147,.151,.05],[-.062,.147,.141,.04],[-.041,.115,.109,.03]],[1,3,4])
 shell(knee,blue,[[-.556,.087,.102],[-.489,.107,.124],[-.235,.146,.172,.018],[-.127,.151,.172,.047],[-.037,.119,.138,.025]],[1,3],-.014)
 shell(knee,slate,[[-.104,.108,.139,.051],[-.043,.139,.165,.052],[.037,.136,.158,.015],[.083,.105,.113]],[1,2])
 jewel(knee,gold,0,-.048,.165,.029,.052,.022,metal)
}
