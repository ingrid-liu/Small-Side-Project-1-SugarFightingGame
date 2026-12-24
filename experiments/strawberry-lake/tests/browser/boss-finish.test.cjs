const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('each campaign boss breaks apart at its last position without changing the settled result',async()=>{
 const samples=await page().evaluate(()=>{
  away=true
  return [1,3,5,7,10].map(n=>{
   toggle(n)
   s.t=bossArrival[n]
   advance(0)
   s.boss.hp=1
   s.sweets=[]
   s.shots.push({x:s.boss.x,y:s.boss.y,v:0})
   advance(.001)
   const saved=localStorage.getItem('taro.journey')
   const area=ctx=>ctx.getImageData(s.boss.x-75,s.boss.y-50,150,100).data.join()
   const sample=t=>{sceneTime=t;draw();return area(g)}
   const initial=sample(0),middle=sample(.24),gone=sample(.54)
   const base=area(s.lastFrame.getContext('2d'))
   const held=sample(1.2)===base&&get('celebrate').open
   get('clearContinue').click()
   const end=sample(1.2)
   const win=state
   toggle()
   return [win,initial!==middle,middle!==base,gone===base,held&&end!==base,
    saved===localStorage.getItem('taro.journey'),state!=='won']
  })
 })
 for(const row of samples)assert.deepEqual(row,['won',true,true,true,true,true,true])
})

test('comfort modes skip fragments, with no shards for survival or practice',async()=>{
 const result=await page().evaluate(()=>{
  away=true
  const defeat=()=>{
   toggle(3)
   s.t=30
   advance(0)
   s.boss.hp=0
   advance(.01)
  }
  quiet.checked=true
  defeat()
  const center=t=>{sceneTime=t;draw();return g.getImageData(330,100,140,80).data.join()}
  const staticBoss=center(0)===center(.24)
  quiet.checked=false
  reduceMotion.click()
  const immediate=center(.2)===center(2)
  defeat()
  const staticBackdrop=!s.shards&&!!s.lastFrame&&get('celebrate').open
  reduceMotion.click()
  toggle(2)
  status('won')
  const survival=!s.shards
  toggle(3)
  s.t=60
  advance(.01)
  Rehearsal.start()
  s.boss.hp=0
  advance(.01)
  return [staticBoss,immediate,staticBackdrop,survival,state,s.rehearsal,!s.shards]
 })
 assert.deepEqual(result,[true,true,true,true,'won',true,true])
})
