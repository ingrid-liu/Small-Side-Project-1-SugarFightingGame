const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Molten Pudding gives solo shots 39 seconds without changing the stage limit',async()=>{
 const result=await page().evaluate(()=>{
  toggle(7)
  s.t=20.99
  advance(.005)
  const early=!!s.boss
  advance(.008)
  const hp=s.boss.hp
  s.t=59.999
  advance(.005)
  return [early,hp,state]
 })
 assert.deepEqual(result,[false,54,'lost'])
})

test('ice crystals appear on every candy type only during its own stop',async()=>{
 const counts=await page().evaluate(()=>{
  toggle(6)
  const original=Waves.crystal
  let n=0
  Waves.crystal=(...args)=>{n++;original(...args)}
  const counts=[]
  for(const t of [.5,.75,1.1]){
   n=0
   for(const m of s.sweets)Waves.move(m,6,t,0)
   draw()
   counts.push(n)
  }
  Waves.crystal=original
  return counts
 })
 assert.deepEqual(counts,[0,5,0])
})
