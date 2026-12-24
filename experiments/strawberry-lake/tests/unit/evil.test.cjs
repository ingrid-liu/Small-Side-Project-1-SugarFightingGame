const test=require('node:test')
const assert=require('node:assert/strict')
const Cell=require('../../evil.js')

test('broods grow from two to eight, fan out and never exceed the cap',()=>{
 const b=Cell.create(),sizes=[]
 for(let i=0;i<3600;i++){
  const brood=[]
  Cell.step(b,1/120,(x,y,k,p)=>brood.push(p.vx),400)
  if(brood.length){
   sizes.push(brood.length)
   assert.equal(brood[0],-brood.at(-1))
  }
 }
 assert.deepEqual(sizes.slice(0,9),[2,3,4,5,6,7,8,8,8])
})
test('fire locks once, then splits inward at half health and caps volley hits',()=>{
 const b=Cell.create(),shot={x:b.x,y:b.y,volley:{hits:0}}
 assert.ok(Cell.hit(b,shot)&&Cell.hit(b,shot)&&!Cell.hit(b,shot))
 Cell.step(b,1,()=>{},80)
 assert.deepEqual(Cell.step(b,1.2,()=>{},720),[80])
 b.hp=b.maxHp/2+1
 Cell.hit(b,{x:b.x,y:b.y})
 Cell.step(b,2.1,()=>{},720)
 assert.deepEqual(Cell.step(b,1.2,()=>{},100),[720,540])
})
