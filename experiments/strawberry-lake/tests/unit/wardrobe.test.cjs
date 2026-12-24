const test=require('node:test')
const assert=require('node:assert/strict')
const Wardrobe=require('../../wardrobe.js')

test('slots validate separately and never accept future or cross-slot gifts',()=>{
 const empty={boots:0,clip:0}
 for(const raw of ['null','{','[9]','{"boots":5,"clip":4}','{"boots":"4"}']){
  assert.deepEqual(Wardrobe.restore(raw,10),empty)
 }
 assert.deepEqual(Wardrobe.restore('{"boots":10,"clip":7}',9),{boots:0,clip:7})
 assert.deepEqual(Wardrobe.items.map(i=>i.stage),[4,5,6,7,8,9,10])
 for(const {stage,slot} of Wardrobe.items){
  assert.equal(Wardrobe.toggle(empty,stage,stage-1),empty)
  const chosen=Wardrobe.toggle(empty,stage,stage)
  assert.equal(Wardrobe.outfit(chosen)[slot].stage,stage)
  assert.deepEqual(Wardrobe.toggle(chosen,stage,stage),empty)
 }
})

test('changing boots preserves the clip and does not mutate the previous outfit',()=>{
 const original={boots:4,clip:5}
 const changed=Wardrobe.toggle(original,8,9)
 assert.deepEqual(original,{boots:4,clip:5})
 assert.deepEqual(Wardrobe.restore(JSON.stringify(changed),9),{boots:8,clip:5})
})
