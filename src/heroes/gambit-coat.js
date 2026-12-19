import * as T from 'three'
import {shape,leather,cord} from '../tailor.js'

// The two panels have separate linings, folded edges and split hems.
// Sample the same displacement for every vertex on a seam.
export function cutPanel(parent,side){
 const columns=12,rows=16
 function point(u,v,layer){
  const x=side*(-.204+u*.43+v*(.054+u*.29))
  const y=.092-v*(1.06+.089*Math.sin(u*3.2)-.163*u**4)
  const z=.12*u*u-.04-.11*v+(.01+.017*v)*Math.sin(11*u+.8*v)+layer
  return [x,y,z]
 }
 for(const inside of [false,true]){
  const geometry=new T.BufferGeometry(),vertices=[],indices=[]
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
   vertices.push(...point(col/columns,row/rows,inside?.012:0))
   if(!row||!col)continue
   const k=row*(columns+1)+col
   indices.push(k,k-1,k-columns-1,k-1,k-columns-2,k-columns-1)
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  shape(parent,geometry,inside?0x39132b:0x743d25,0,0,0,1,1,1,leather)
 }
 for(const u of [.02,.95,1]){
  cord(parent,u===.95?0xd58a52:0x361921,Array.from({length:13},(_,j)=>point(u,j/12,-.005)),u===.95?.004:.009,leather)
 }
 // A double chevron follows the fold on each side of the split.
 for(const v of [.86,.89])cord(parent,v===.86?0x42222a:0xc08256,
  Array.from({length:17},(_,j)=>point(j/16,v+.058*Math.sin(j/16*Math.PI),-.009)),.006,leather)
 cord(parent,0x391929,Array.from({length:17},(_,j)=>point(j/16,.984,-.004)),.011,leather)
}

export function panelMotion(panel,side){
 const mesh=panel.children.find(child=>child.isMesh)
 const geometry=mesh.geometry,position=geometry.attributes.position
 position.setUsage(T.DynamicDrawUsage)
 const rest=position.array.slice()
 return (time,run,lean,turn,calm,wake=0)=>{
  const flutter=calm?.1:1
  for(let j=0;j<position.count;j++){
   const x=rest[j*3],y=rest[j*3+1],z=rest[j*3+2]
   const v=Math.max(0,-y),weight=v*v*flutter
   const wave=Math.sin(time*(4+run*6)-v*4.2+side*.92+x*3)
   const billow=(.039+run*.064)*wave+.074*turn*side-.072*wake
   position.setXYZ(j,x+weight*(.045*wave+.12*lean),y+.04*weight*wave,z+weight*billow)
  }
  position.needsUpdate=true
  geometry.computeVertexNormals()
 }
}
