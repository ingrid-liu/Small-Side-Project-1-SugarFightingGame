const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Mint Patch heals once after a real chain, preserving damage history and resetting on retry',async()=>{
 const result=await page().evaluate(()=>{
  entries[10]=['mint','heart']
  toggle(10)
  s.picked=true
  s.sweets=[]
  s.next=s.rain=Infinity
  hit({x:455,y:180},3)
  const full=[s.life,s.used.length]
  takeHit()
  s.power=100
  for(let i=0;i<3;i++)spawn(s.x+75*i,224,0)
  special()
  for(let i=0;i<16;i++)advance(1/120)
  const two=[s.best,s.life]
  for(let i=0;i<12;i++)advance(1/120)
  const healed=[s.life,s.damage,...s.used]
  takeHit()
  hit({x:450,y:170},4)
  const spent=s.life
  status('lost')
  toggle()
  return [full,two,healed,spent,s.life,s.used]
 })
 assert.deepEqual(result,[[4,0],[3,3],[4,1,'mint'],3,4,[]])
})

test('Mint Patch cannot revive a defeated player during settlement',async()=>{
 const result=await page().evaluate(()=>{
  toggle(9)
  s.ids=['mint']
  s.life=1
  s.sweets=[]
  for(let i=0;i<3;i++)spawn(s.x+i*65,253,0)
  spawn(s.x,341,0)
  s.power=100
  special()
  advance(1/120)
  return [state,s.best,s.life,s.used]
 })
 assert.deepEqual(result,['lost',3,0,[]])
})

test('Star Stitch adds two boss damage at launch, without multiplying score',async()=>{
 const result=await page().evaluate(()=>{
  toggle(10)
  s.t=30
  s.sweets=[]
  s.x=400
  s.ids=['stitch','parry']
  const samples=[]
  for(const parry of [false,true]){
   s.power=100
   s.parry=parry
   special()
   for(let i=0;i<22;i++)advance(1/120)
   samples.push([s.boss.hp,s.score])
   s.x=s.boss.x
  }
  return samples
 })
 assert.deepEqual(result,[[71,300],[63,900]])
})
