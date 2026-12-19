import * as T from 'three'
import {shape,cord,band,sculpt,disk,ring,fabric,metal,gold,silver,steel} from '../tailor.js'

// A ruled fabric surface with the selvedge sampled from the same curve.
function cloth(parent,side,tint,point,trim){
 const cols=20,rows=10,positions=[],indices=[],colors=[]
 const dye=new T.Color(tint)
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,[x,y,z,shade]=point(u,v)
  positions.push(x*side,y,z)
  colors.push(dye.r*shade,dye.g*shade,dye.b*shade)
  const n=j*(cols+1)+i
  if(i&&j)indices.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 shape(parent,geo,tint,0,0,0,1,1,1,fabric)
 function stitch(sample,color,radius,material){
  const path=Array.from({length:15},(_,j)=>{
   const [x,y,z]=point(...sample(j/14))
   return [side*x,y,z]
  })
  cord(parent,color,path,radius,material)
 }
 if(trim)trim(stitch)
}

export function floatingCollar(p,s){
 // The high point is behind the temple, with a turn-back in front of the ear.
 const top=new T.CatmullRomCurve3([
  [0,1.017,-.257],[.205,1.07,-.224],[.403,1.274,-.132],
  [.348,1.098,-.032],[.389,.952,.026],[.261,.88,.095],[.207,.582,.294]
 ].map(v=>new T.Vector3(...v)),false,'catmullrom',.18)
 cloth(p,s,0xb61129,(u,v)=>{
  const edge=top.getPoint(u),a=u*2.58
  const pinch=Math.sin(v*Math.PI)*Math.sin(u*Math.PI)
  const fold=Math.sin(17*u+v)*.012*pinch
  return [
   .206*Math.sin(a)*(1-v)+edge.x*v-.034*pinch,
   (.695-.111*u)*(1-v)+edge.y*v,
   (-.215*Math.cos(a)-.014)*(1-v)+v*edge.z+fold-.065*pinch,
   .44+.58*v+.15*Math.sin(11*u+v)
  ]
 },stitch=>{
  stitch(u=>[u,1],0x4c0515,.01,fabric)
  stitch(u=>[u,.973],gold,.005,metal)
  stitch(u=>[u,.938],0xe7302b,.007,fabric)
 })
}

// A single gathered yoke folds over the shoulder and runs into the back panel.
export function yoke(p,s,doctor){
 const red=doctor?0xb41028:0x951425
 cloth(p,s,red,(u,v)=>{
  const a=u*Math.PI,b=Math.sin(a),f=Math.cos(a)
  const pleat=Math.sin(24*v+1.5*u)*(.012+.009*b)
  const seam=doctor?.165:.27
  const outer=doctor?.55:.47
  const x=(seam+.081*v)*(1-u)+u*(.092+.342*v)+b*(.089+v*(outer-.39))
  const y=.69+.154*b-.158*v-.035*v*b+.132*v*Math.max(0,-f)-.044*f+.018*Math.cos(16*v+u)
  const z=(doctor?.322:.266)*f+pleat*f-.012-.028*v*b
  return [x,y,z,.82+pleat*14-.19*v+.09*Math.cos(a)]
 },stitch=>{
  stitch(u=>[u,1],doctor?0x5d0615:0x5a101c,.014,fabric)
  stitch(u=>[u,.943],doctor?0xe35131:0xbf2733,.006,fabric)
 })
 if(doctor){
  const x=.207*s
  disk(p,0x562314,x,.589,.325,.058,.022)
  ring(p,gold,x,.589,.346,.052,.009)
  disk(p,gold,x,.589,.345,.037,.018)
  for(let j=0;j<5;j++){
   const a=2*Math.PI*j/5
   disk(p,0x783713,x+.03*Math.sin(a),.589+.03*Math.cos(a),.357,.008,.008)
  }
 }
}

export function thunderArmor(upper,lower,s){
 // Nested cups share the upper-arm pivot. The rims stay attached during swings.
 const iron=0x253647,blue=0x48647b
 for(let i=2;i>=0;i--){
  const y=-.054-i*.061,r=.212-i*.013,x=s*(.019-i*.004)
  const layer=[[y-.018,r*.95,r*.96,x],[y,r,r,x],[y+.052,r*.993,r*.99,x]]
  if(!i)layer.push([.071,.202,.201,.013*s],[.127,.169,.175],[.166,.123,.126,-.016*s],[.189,.064,.072,-.018*s],[.194,.012,.012])
  else layer.push([y+.098,r*.9,r*.90,x])
  sculpt(upper,i===0?blue:iron,layer,metal,32,.92)
  band(upper,i===1?steel:silver,y+.005,r+.004,.019,r+.004).position.x=x
  band(upper,0x142333,y+.027,r+.002,.01,r+.003).position.x=x
 }
 for(const z of [-1,1]){
  cord(upper,silver,[[.231*s,-.012,0],[.205*s,.068,.071*z],[.121*s,.129,.134*z],[.013*s,.143,.162*z],[-.095*s,.097,.16*z]],.009)
  for(let i=0;i<3;i++){
   const x=(.142-.01*i)*s
   disk(upper,0xd6b074,x,-.013-.06*i,(.18-i*.012)*z,.013,.021)
  }
 }
 sculpt(lower,iron,[[-.405,.091,.09],[-.345,.105,.104],[-.205,.136,.143],[-.122,.154,.155],[-.061,.147,.147]],metal,24,.82)
 for(const [y,w] of [[-.394,.095],[-.353,.107],[-.138,.155],[-.076,.153]])band(lower,silver,y,w,.022,w+.004)
 for(const sign of [-1,1])cord(lower,steel,[[.097*sign,-.094,.129],[.071*sign,-.191,.138],[.047*sign,-.301,.112],[0,-.353,.11]],.009)
}
