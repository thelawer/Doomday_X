const assert=require('node:assert/strict')
const {impactArt}=require('../../src/effects/impact.js')
let count=0
const lines=[]
const draw=impactArt((...args)=>lines.push(args))
for(let hero=0;hero<24;hero++){
 for(const alt of [false,true]){
  if(alt&&![5,20,21].includes(hero))continue
  for(let slot=0;slot<4;slot++){
   for(const u of [0,.09,.21,.48,.76,.99]){
    lines.length=0
    const s={hero,slot,x:-2,y:1.2,c:0x822aff,accent:0xffdeb5,
     turn:hero*.71+slot*1.37,dark:hero===5&&alt,abyss:hero===20&&alt}
    draw(s,-14,u,1)
    assert.ok(lines.length>0&&lines.length<=24,'contact budget '+hero)
    for(const line of lines){
     assert.ok(line.every(Number.isFinite)&&line[6]>0&&line[8]>=0)
     for(let j=0;j<=3;j+=3){
      const d=Math.hypot(line[j]-s.x,line[j+1]-s.y,line[j+2]+14)
      assert.ok(d<2.2,'escaped contact '+hero)
     }
    }
    count++
   }
  }
 }
}
assert.equal(count,108*6)
console.log('PASS: bounded contact silhouettes',count)
