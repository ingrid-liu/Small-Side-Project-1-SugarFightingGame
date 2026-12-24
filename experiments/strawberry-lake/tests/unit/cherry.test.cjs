const test=require('node:test')
const assert=require('node:assert/strict')
const Waves=require('../../waves.js')

test('cherry cannons enter at the factory and leave time before the king',()=>{
 for(let n=1;n<=10;n++){
  const role=t=>Waves.formation(n,0,t,()=>.5).group.find(m=>m.role)?.role
  assert.equal(role(2)==='cannon',n>=9)
  assert.notEqual(role(55),'cannon')
  if(n===10)assert.notEqual(role(24),'cannon')
 }
})

for(const [start,target] of [[60,738],[735,62],[400,400]]){
 test('lock stays at '+target+' from '+start+' and fires exactly once',()=>{
  const cannon={...Waves.candy(start,99,1,9,0,0,false),role:'cannon'}
  const field=[cannon]
  assert.ok(Waves.tick(field,9,1,.01,target))
  assert.equal(cannon.targetX,target)
  assert.equal(cannon.cast,2)
  assert.equal(Waves.tick(field,9,1.99,.01,300),false)
  assert.equal(field.length,1)
  Waves.tick(field,9,2,.01,300)
  const bolt=field[1]
  assert.equal(bolt.role,'bolt')
  assert.equal(bolt.targetX,target)
  for(let i=1;i<=230;i++){
   Waves.tick(field,9,2+i/120,1/120,300)
   assert.equal(bolt.x,Waves.boltX(start,target,bolt.y))
   if(bolt.y>=269)assert.equal(bolt.x,target)
  }
  assert.ok(bolt.y>331)
  assert.equal(field.length,2)
 })
}
test('destroying the cannon during lock cancels its shot',()=>{
 const field=[{role:'cannon',x:456,y:100}]
 Waves.tick(field,9,1,.01,70)
 field[0].dead=true
 Waves.tick(field,9,3,.01,70)
 assert.equal(field.length,1)
})
