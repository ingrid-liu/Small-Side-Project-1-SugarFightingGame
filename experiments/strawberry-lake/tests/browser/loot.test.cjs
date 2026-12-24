const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('hearts and charge apply once per stage even when refreshing a costume',async()=>{
 const p=page()
 assert.deepEqual(await p.evaluate(()=>{
  toggle(1)
  s.ids=['heart','battery']
  refreshKit()
  const initial=[s.life,s.power]
  special()
  takeHit()
  refreshKit()
  const after=[s.life,s.power]
  checkpoint=s.ids.slice()
  reset()
  return [initial,after,[s.life,s.power]]
 }),[[4,100],[3,0],[4,100]])
})

test('magnet widens grazes and pulse chains to a fifth target',async()=>{
 assert.deepEqual(await page().evaluate(()=>{
  toggle(1)
  s.sweets=[]
  s.picked=true
  s.ids=['magnet','pulse']
  for(const x of [s.x-105,s.x+105,s.x-94])spawn(x,331,0)
  advance(.005)
  const power=s.power
  for(let i=0;i<5;i++)spawn(s.x-i*70,230,1)
  special()
  for(let i=0;i<60;i++)advance(1/120)
  return [power,s.best,s.score]
 }),[100,5,1500])
})
