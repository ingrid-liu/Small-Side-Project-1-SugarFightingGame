const {test}=require('node:test')
const assert=require('node:assert/strict')
const {pose}=require('../../opening.js')

test('Taro wakes, reaches, then finishes stitching the title',()=>{
 assert.deepEqual(pose(0,false),{eyes:0,reach:0,thread:0})
 assert.equal(pose(.55,false).eyes,1)
 assert.equal(pose(.55,false).reach,0)
 assert.equal(pose(1.42,false).reach,1)
 assert.equal(pose(3,false).thread,1)
 for(let t=0;t<30;t+=.03){
  assert.deepEqual(pose(t,true),{eyes:1,reach:1,thread:1})
  for(const v of Object.values(pose(t,false)))assert.ok(v>=0&&v<=1)
 }
})
