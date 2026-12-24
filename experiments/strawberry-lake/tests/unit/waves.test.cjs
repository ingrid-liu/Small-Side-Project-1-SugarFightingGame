const test=require('node:test')
const assert=require('node:assert/strict')
const {move}=require('../../waves.js')

test('all stages respect final lanes and boss warnings',()=>{
 for(let n=1;n<=10;n++){
  const m={x:170,origin:170,y:269,born:0,v:100}
  move(m,n,1.3,.01)
  assert.equal(m.x,170)
  m.y=130
  m.volley=true
  move(m,n,.75,.01)
  assert.deepEqual([m.x,m.y],[170,131])
 }
})
test('ice stops then releases and factory candies change lanes',()=>{
 const m={x:200,origin:200,y:0,born:0,v:100}
 move(m,6,.7,.01)
 assert.equal(m.iced,true)
 assert.equal(m.y,0)
 move(m,6,1.1,.01)
 assert.equal(m.iced,false)
 assert.ok(m.y>1)
 move(m,9,.9,.01)
 assert.equal(m.x,271)
})
