const T=require('three'),assert=require('node:assert/strict')
const code=require('esbuild').buildSync({stdin:{contents:"export {nova} from './nova.js'",resolveDir:process.cwd()+'/src'},bundle:true,write:false,external:['three'],platform:'node'}).outputFiles[0].text
const mod={exports:{}}
new Function('require','module','exports',code)(require,mod,mod.exports)
let checks=0
for(const studio of [false,true])for(const reduced of [false,true])for(const small of [false,true])for(const lane of [-1,0,1])for(const phase of [.14,.4,.78]){
 const scene=new T.Scene(),fx=mod.exports.nova(scene,studio,[],[],[])
 fx.begin(phase,reduced,small)
 fx.skill({id:10,i:3,c:0x00c33e,key:'bots',life:1,age:phase,target:new T.Vector3(0,1,-15)},lane*2,studio?-1.15:0,1)
 fx.finish()
 const stats=fx.stats(),mesh=scene.children.find(o=>o.geometry?.getAttribute('crossUV'))
 const position=mesh.geometry.getAttribute('position'),uv=mesh.geometry.getAttribute('crossUV'),ink=mesh.geometry.getAttribute('ink')
 const lanes=studio?[-1,1]:[-1,0,1].filter(v=>v!==lane)
 for(const [j,free] of lanes.entries()){
  const cx=studio?(j?1:-1)*1.34:free*2,cy=studio?-1.37:.08,cz=studio?-.52:-.85
  let runes=0
  for(let n=0;n<stats.vertices;n++){
   const radius=Math.hypot(position.getX(n)-cx,position.getZ(n)-cz)
   if(Math.abs(position.getY(n)-cy)<.055&&radius>.7&&radius<1.05&&uv.getY(n)>=20&&uv.getY(n)<22&&ink.getW(n)>.01)runes++
   if(uv.getY(n)>=20&&uv.getY(n)<24){
    assert.equal(ink.getX(n),0,'Summoning runes must not contain white or yellow highlights')
    assert.ok(ink.getZ(n)<.09&&ink.getY(n)<.43,'Summoning palette must remain dark emerald')
   }
  }
  assert.ok(runes>40,JSON.stringify({message:'Missing Doombot summoning ring',studio,reduced,small,lane,phase,free,runes}))
 }
 assert.ok(stats.finite&&!stats.overflow)
 checks++
 mesh.geometry.dispose();mesh.material.dispose()
}
console.log({summonChecks:checks})
