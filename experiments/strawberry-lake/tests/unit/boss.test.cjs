const test=require('node:test')
const assert=require('node:assert/strict')
const boss=require('../../boss.js')

test('volley holds its warning positions while the cake moves',()=>{
 const b=boss.create(), drops=[]
 const tick=dt=>boss.step(b,dt,x=>drops.push(x))
 tick(1.25)
 const targets=b.lanes.slice()
 assert.equal(targets.length,3)
 assert.deepEqual(drops,[])
 tick(.75)
 assert.deepEqual(drops,targets)
 assert.deepEqual(b.lanes,[])
})

test('misses, regular and charged hits, defeat and new run',()=>{
 const b=boss.create()
 assert.equal(boss.hit(b,{x:0,y:b.y}),false)
 assert.equal(boss.hit(b,{...b,y:300}),false)
 assert.ok(boss.hit(b,b))
 assert.equal(b.hp,17)
 for(const hp of [14,11,8,5,2,0]){
  assert.ok(boss.hit(b,{...b,chain:true}))
  assert.equal(b.hp,hp)
 }
 assert.equal(boss.hit(b,b),false)
 boss.step(b,3,()=>assert.fail('dead boss attacked'))
 assert.equal(boss.create().hp,18)
})

test('a fan can land two hits per volley without blocking other attacks',()=>{
 const b=boss.create(),volley={hits:0}
 for(let i=0;i<5;i++)assert.equal(boss.hit(b,{x:b.x,y:b.y,volley}),i<2)
 assert.equal(b.hp,16)
 assert.ok(boss.hit(b,{x:b.x,y:b.y,volley:{hits:0}}))
 assert.ok(boss.hit(b,{x:b.x,y:b.y,chain:true}))
 assert.equal(b.hp,12)
})
