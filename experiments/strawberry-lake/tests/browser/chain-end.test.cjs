const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('defeat credits pending chain hits without drawing their targets',async()=>{
 const result=await page().evaluate(()=>{
  toggle(1)
  s.life=1
  s.sweets=[]
  spawn(s.x,255,0)
  spawn(s.x+70,255,0)
  spawn(s.x+140,255,0)
  spawn(s.x,350,0)
  s.power=100
  special()
  advance(1/120)
  const original=sweet
  const visible=[]
  sweet=m=>visible.push(m.x)
  try{draw()}finally{sweet=original}
  return [state,s.score,s.best,visible]
 })
 assert.deepEqual(result,['lost',600,3,[]])
})
