const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('all five volley markers remain visible with practice and chain overlays',async()=>{
 const dots=await page().evaluate(()=>{
  toggle(5)
  s.t=60
  advance(.001)
  Rehearsal.start()
  advance(1.3)
  s.chainToast={n:3,points:600,thread:true,until:60}
  draw()
  return s.boss.lanes.map(({x})=>Array.from(g.getImageData(x,x<205||x>595?138:81,1,1).data))
 })
 assert.deepEqual(dots,Array(5).fill([255,231,119,255]))
})

test('escort tracks Truffle once per alternate warning, pauses and then expires',async()=>{
 const frames=await page().evaluate(()=>{
  toggle(5)
  s.t=30
  s.sweets=[]
  s.picked=true
  const log=[]
  function step(dt){
   advance(dt)
   log.push(s.sweets.filter(m=>m.role==='guard').map(m=>m.x-s.boss.x))
  }
  step(1.1)
  s.sweets[1].dead=true
  step(.2)
  s.ids=['freeze']
  s.ice=10
  step(1.8)
  s.ids=[]
  step(.8)
  step(.46)
  step(.8)
  step(1)
  step(1.3)
  return log
 })
 const all=[-52,0,52],pair=[-52,52]
 assert.deepEqual(frames,[all,pair,pair,pair,[],[],[],all])
})

test('forecast matches charged interception; piercing opens a lane without double boss credit',async()=>{
 const result=await page().evaluate(()=>{
  const start=()=>{
   toggle(5)
   s.t=30
   s.sweets=[]
   s.picked=true
   advance(1.3)
   s.x=s.boss.x
   s.power=100
  }
  start()
  const before=JSON.stringify(s)
  const hint=Chain.aim(s,5)
  const unchanged=JSON.stringify(s)===before
  special()
  for(let i=0;i<40;i++)advance(1/120)
  const chain=[s.best,s.boss.hp,s.sweets.length]
  start()
  s.shots.push({x:s.x,y:252,v:460,pierce:true,volley:{hits:0}})
  for(let i=0;i<24;i++)advance(1/120)
  return [unchanged,hint.damage,hint.route.length,chain,s.boss.hp,s.sweets.length]
 })
 assert.deepEqual(result,[true,0,3,[3,32,0],31,2])
})
