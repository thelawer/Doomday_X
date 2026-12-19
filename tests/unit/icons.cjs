const assert=require('node:assert/strict')
const {kits,icon,profileIndex}=require('../../src/arsenal.js')

const indexes=new Set()
let count=0

for(let id=0;id<kits.length;id++){
 for(const alternate of [false,true]){
  const skills=alternate?(kits[id].heldSkills||kits[id].darkSkills||kits[id].voidSkills):null
  if(alternate&&!skills)continue
  for(let slot=0;slot<4;slot++){
   const skill=(skills||kits[id].skills)[slot]
   const markup=icon(skill.fx,id,slot,alternate)
   const index=4*profileIndex(id,alternate)+slot
   assert.match(markup,new RegExp('data-icon="'+index+'"'))
   assert.match(markup,/viewBox="0 0 48 48"/)
   assert.match(markup,/<path[^>]+d="[^"]+"/)
   assert.doesNotMatch(markup,/<image|data:image|undefined/)
   indexes.add(index)
   count++
  }
 }
}

assert.equal(count,108)
assert.equal(indexes.size,108)
assert.match(icon('star'),/<svg class="sigil"/)
console.log('PASS: all 108 hero skill icons render as authored SVG glyphs')
