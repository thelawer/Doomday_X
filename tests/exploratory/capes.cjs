const T=require('three'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{contents:`
 export {buildHero} from './cast.js'
 export {fitCape} from './tailor.js'
 export {perform} from './motion.js'
`,resolveDir:process.cwd()+'/src'},bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
const {buildHero,fitCape,perform}=mod.exports
const point=new T.Vector3(),nearest=new T.Vector3(),inverse=new T.Matrix4()
for(const id of [4,5,7,8,10,12,16,18,20,21]){
 const k=Math.min(20,id),rig=buildHero(new T.Group(),k)
 rig.setForm?.(id===21)
 let closest=Infinity,minY=Infinity,maxY=-Infinity,anchor
 for(let i=0;i<120;i++){
  const t=i/60,lean=Math.sin(t*5),jump=i>=60&&i<100?Math.sin((i-60)*Math.PI/40):0
  rig.run(t,t*12,lean,0,-1,0,0,1,0,0,0,0,0,1)
  if(jump)rig.tuck(jump)
  const land=i<100?0:Math.max(0,1-(i-100)/18)
  perform(rig,k,t,t*12,lean,0,0,jump,land,-1,1,false)
  fitCape(rig,jump,land)
  const mesh=rig.torso.children.find(o=>o.visible&&o.geometry?.type==='PlaneGeometry'&&o.geometry.parameters.widthSegments>=24)
  const pos=mesh.geometry.attributes.position
  if(!anchor)anchor=new T.Vector3().fromBufferAttribute(pos,0)
  assert.ok(anchor.equals(point.fromBufferAttribute(pos,0)),'shoulder drift '+id)
  if(i<60){
   const hem=pos.getY(pos.count-1)
   minY=Math.min(minY,hem);maxY=Math.max(maxY,hem)
  }
  rig.torso.updateWorldMatrix(true,false)
  inverse.copy(rig.torso.matrixWorld).invert()
  for(const {a,el,wrist,hand} of rig.arms){
   const joints=[a,el,wrist,hand].map(o=>o.localToWorld(new T.Vector3(0,o===hand?-.21:0,0)).applyMatrix4(inverse))
   for(let j=1;j<4;j++){
    const segment=new T.Line3(joints[j-1],joints[j])
    for(let n=0;n<pos.count;n++){
     point.fromBufferAttribute(pos,n)
     segment.closestPointToPoint(point,true,nearest)
     closest=Math.min(closest,point.distanceTo(nearest))
    }
   }
  }
 }
 console.log(id,'arm clearance',closest.toFixed(3),'hem range',(maxY-minY).toFixed(3))
 assert.ok(closest>.14&&maxY-minY>.16,'cape motion '+id)
}
