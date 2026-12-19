const T=require('three'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{contents:"export {perform,channelWind,chargePose,transferWeight} from './motion.js';export {strokeHistory} from './effects/release.js';export {nova} from './nova.js';export {kits} from './arsenal.js';export {buildHero} from './cast.js'",resolveDir:process.cwd()+'/src'},bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
const {strokeHistory,nova,kits,buildHero,perform,channelWind,chargePose,transferWeight}=mod.exports
const colors=kits.map(()=>0x7648ba),accents=kits.map(()=>0x58cdef),stones=[0xff3434,0x66ff99,0xffccaa,0x77ffff,0xffac00]
const contacts=Array.from({length:8},(_,j)=>({x:(j%2?1:-1)*2,z:-10-11*(j>>1),row:j>>1}))
let count=0,peak=0,hostile=0
for(const [id,kit] of kits.entries()){
 const model=buildHero(new T.Group(),id)
 if(id>=12&&id<=14){
  const elbow=model.arms.find(arm=>arm.s===(id===13?-1:1)).el
  for(let slot=0;slot<4;slot++){
   const strike=id===14&&slot===3?.415:.37
   const bend=(phase,calm=false)=>{
    model.demo(1,slot,1,0,phase)
    const rest=elbow.rotation.x
    transferWeight(model,id,slot,phase,false,calm)
    return elbow.rotation.x-rest
   }
   const contact=bend(strike)
   const label='lead elbow '+id+'/'+slot
   assert.ok(bend(.2)>.12&&contact<-.1&&bend(strike+.17)>0,label)
   assert.ok(Math.abs(bend(strike,true))<Math.abs(contact)*.3,'reduced motion '+label)
   assert.equal(bend(1),0,'recovery '+label)
  }
 }
 if(id===2){
  for(let j=1;j<60;j++){
   const phase=j/60
   model.demo(phase,3,1,0,phase)
   perform(model,id,phase,0,0,0,phase,0,0,3,phase,false,true)
   transferWeight(model,id,3,phase,false,false)
   model.root.updateMatrixWorld(true)
   const helmet=model.head.getWorldPosition(new T.Vector3())
   const reactor=new T.Vector3(0,.474,.343).applyMatrix4(model.torso.matrixWorld)
   assert.ok(helmet.y>reactor.y+.13,'helmet obscured by reactor at '+phase)
  }
 }
 if(id===5){
  const pitch=(time,calm=false)=>{
   model.demo(1,3,1,0,.5)
   const base=model.torso.rotation.x
   channelWind(model,time,calm)
   return model.torso.rotation.x-base
  }
  for(const t of [.35,.75,1.15,1.55])assert.ok(pitch(t)>.08)
  assert.ok(pitch(1.86)<0&&pitch(2)>.15&&pitch(2.1)<0)
  assert.ok(pitch(2,true)<pitch(2)*.4)
  assert.equal(pitch(2.24),0)
  const hold=progress=>{
   model.demo(1,0,1,0,.2)
   chargePose(model,5,0,progress,false)
   return model.arms[1].el.rotation.x
  }
  assert.ok(hold(1)<hold(.5)-.2)
 }
 if(id===3){
  for(const phase of [.17,.36,.55]){
   model.demo(1,0,1,0,phase)
   perform(model,id,1,0,0,0,phase,0,0,0,phase,false,true)
   const [left,right]=model.arms.map(a=>a.center.getWorldPosition(new T.Vector3()))
   const distance=left.distanceTo(right)
   assert.ok(phase===.36?distance<.06&&left.x<right.x:distance>1.5,'clap spacing '+phase)
  }
 }
 if([1,3,4,9].includes(id)){
  const slot=id===1?2:3,lift=id===1?.9:0
  model.demo(1,slot,1,lift,.36)
  perform(model,id,1,0,0,lift,.36,0,0,slot,.36,false,true)
  const palms=model.arms.map(l=>l.center.getWorldPosition(new T.Vector3()))
  if(id===1)assert.ok(palms.every(v=>v.z>1))
  else if(id===4)assert.ok(palms[0].y>1.2)
  else assert.ok(palms.every(v=>v.y< -1.05)&&Math.abs(palms[0].y-palms[1].y)<.04)
 }
 const cloth=[]
 model.root.traverse(o=>{
  const a=o.geometry?.attributes
  if(a?.surface&&a.uv&&a.surface.getW(0)>=6&&a.surface.getW(0)<6.5)cloth.push(o)
 })
 if(id===10){
  const glyph=model.arms[1].glyph
  model.reveal(.42,.08,.6,0)
  assert.equal(glyph.visible,false,'idle palm seal')
  for(let i=0;i<4;i++){
   model.demo(.42,i,.8,0,.36)
   assert.equal(glyph.visible,true,'missing cast seal '+i)
  }
  model.run(.52,.3,0,0,-1,0)
  assert.equal(glyph.visible,false,'lingering cast seal')
 }
 if([4,5,10].includes(id))assert.equal(cloth.length,1)
 for(const mesh of cloth){
  if(id===20)model.setForm(!mesh.visible)
  assert.ok(mesh.visible)
  const geo=mesh.geometry
  model.demo(1,3,.5,0,.14)
  const {position,normal}=geo.attributes,start=position.array.slice()
  model.demo(1.4,3,1,0,.47)
  const end=position.array,top=3*(geo.parameters.widthSegments+1)
  assert.deepEqual(start.slice(0,top),end.slice(0,top),'shoulder seam '+id)
  assert.ok(end.every(Number.isFinite)&&normal.array.every(Number.isFinite))
  assert.ok(end.some((n,j)=>j>top&&Math.abs(n-start[j])>.03),'cloth motion '+id)
 }
 for(const list of [kit.skills,kit.voidSkills,kit.darkSkills,kit.heldSkills].filter(Boolean)){
  model.setForm?.(list!==kit.skills)
  for(const studio of [false,true]){
   const scene=new T.Scene(),fx=nova(scene,studio,colors,accents,stones)
   if(!studio){
    for(const [slot,spell] of kit.skills.entries()){
     const origin={key:spell.fx}
     for(const phase of [.14,.36,.6,.98]){
      fx.begin(phase,false,false)
      fx.hostile(id,slot,model,0,phase,colors[id],phase,true,origin)
      fx.hostile(id,slot,model,2,phase,colors[id],phase,false,{key:spell.fx})
      const stats=fx.stats()
      assert.ok(stats.finite&&!stats.overflow&&stats.vertices>0,'invalid boss attack '+id+' '+slot)
      if(phase>.32)assert.ok(origin.point.every(Number.isFinite))
      hostile++
      fx.finish()
     }
    }
   }
   for(const small of [false,true])for(const phase of [.13,.29,.4,.57,.78,.93]){
    fx.begin(phase,false,small)
    for(const [i,s] of list.entries()){
     model.demo(phase,i,Math.sin(phase*Math.PI),s.fly?.9:0,phase,list===kit.heldSkills)
     perform(model,id,phase,0,0,s.fly?.9:0,phase,0,0,i,phase,false,studio)
     transferWeight(model,id,i,phase,list!==kit.skills,false)
     model.root.updateMatrixWorld(true)
     model.root.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite),node.name))
     fx.bind(model,1/60)
     const before=fx.stats().vertices
     fx.skill({id,i,dark:list===kit.darkSkills,charged:true,c:colors[id],key:s.fx,life:1,age:phase,clock:phase,target:new T.Vector3(2,1.2,-18),x:0,y:1,road:20,contacts:s.power?contacts:[]},0,studio?-1.15:0,.5,20+phase*12)
     const {emitter}=model.castLight
     assert.ok(emitter.toArray().every(Number.isFinite))
     if(phase===.4)assert.ok(emitter.w>0,'missing contact light '+id)
     if(id===10&&phase===.4){
      const {secondPalm,radiance}=model.castLight
      const right=model.arms[1].center.getWorldPosition(new T.Vector3())
      assert.ok(secondPalm.distanceTo(right)<1e-5,'detached second palm light')
      assert.ok(radiance.g>radiance.r&&radiance.g>radiance.b,'emerald reflection')
      assert.ok(emitter.w>.78&&emitter.w<1,'emerald impact intensity outside the tuned range')
     }
     const stats=fx.stats()
     if(id===4&&phase===.4){
      const {crossUV,ink}=scene.children.find(o=>o.geometry?.attributes.crossUV).geometry.attributes
      let runeVertices=0,bolts=0
      for(let v=before;v<stats.vertices;v++){
       const band=crossUV.getY(v)
       if(band<16||band>17)continue
       assert.ok(ink.getX(v)>ink.getZ(v)&&ink.getY(v)>ink.getZ(v),'cold lightning tint')
       if(Math.round(ink.getY(v)*255)===189&&Math.round(ink.getZ(v)*255)===10)runeVertices++
       else if(band>16&&band<17)bolts++
      }
      // Every glyph contains at least two four-vertex strokes.
      const inner=[8,12,12,16][i],outer=i===3?(small?16:24):(small?10:16)
      assert.ok(runeVertices>=8*(inner+outer)&&bolts>0,'missing gold rune strokes or lightning for slot '+i)
     }
     assert.ok(stats.finite&&!stats.overflow&&stats.vertices>before,JSON.stringify({id,i,phase,studio,stats}))
     count++;peak=Math.max(peak,stats.vertices)
    }
    fx.finish()
    fx.reset()
    assert.equal(model.castLight.emitter.w,0)
   }
  }
 }
}
console.log({count,peak,hostile})

// Trails must follow actual movement, discard teleports and isolate casts.
for(const rate of [30,60,120]){
 let strokes=0,x=0
 const trace=strokeHistory({
  mid:(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t),
  path:(steps,curve)=>{
   strokes++
   for(let j=0;j<=steps;j++)assert.ok(curve(j/steps).every(Number.isFinite))
  }
 })
 const cast={id:17,i:0,c:0xffaa44}
 const sample=(phase,skill=cast)=>trace(skill,phase,1/rate,()=>[x,0,0],null,true,false)
 sample(.1);sample(.12)
 assert.equal(strokes,0)
 x=6/rate
 sample(.15)
 assert.ok(strokes>0)
 strokes=0
 x+=2;sample(.18)
 x+=.2;sample(.2,{...cast})
 assert.equal(strokes,0)
}
