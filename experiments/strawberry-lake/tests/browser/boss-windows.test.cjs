const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('all five practice fights use campaign time windows without granting victories',async()=>{
 const scenarios=await page().evaluate(()=>{
  return [1,3,5,7,10].map(n=>{
   visit(n)
   toggle(n)
   highest=n
   s.t=60
   advance(.001)
   const before=JSON.stringify(snapshot())
   get('rehearse').click()
   const remaining=60-s.t
   s.boss.hp=1
   s.shots.push({x:s.boss.x,y:s.boss.y,v:0})
   advance(.001)
   draw()
   const win=[state,get('start').textContent,get('albumButton').hidden,get('back').hidden]
   get('start').click()
   s.t=60
   advance(.001)
   const timeout=[state,s.boss.hp===s.boss.maxHp]
   get('endRehearsal').click()
   return [remaining,win,timeout,state,JSON.stringify(snapshot())===before]
  })
 })
 assert.deepEqual(scenarios,[20,30,30,39,30].map(seconds=>
  [seconds,['won','Practice again',true,true],['lost',true],'lost',true]))
})

test('drills replenish gear without changing the original loss or stage entry',async()=>{
 const p=page()
 const before=await p.evaluate(()=>{
  highest=7
  unlocked=true
  entries[7]=['shield']
  toggle(7)
  s.ids.push('heart')
  refreshKit()
  takeHit()
  s.life=1
  s.score=500
  s.t=60
  advance(.001)
  return localStorage.getItem('taro.journey')
 })
 await p.click('#rehearse')
 assert.deepEqual(await p.evaluate(()=>[s.ids,s.used,s.life,s.picked]),[['shield','heart'],[],4,true])
 await p.evaluate(()=>{takeHit();s.score=5000;status('won')})
 await p.click('#start')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>state),'pause')
 await p.click('#endRehearsal')
 assert.deepEqual(await p.evaluate(()=>[state,s.score,s.life,s.used]),['lost',500,1,['shield']])
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[state,s.ids,s.life,s.picked]),['play',['shield'],3,false])
 assert.equal(await p.evaluate(()=>localStorage.getItem('taro.journey')),before)
})

test('a loss before boss arrival never offers the drill',async()=>{
 const p=page()
 await p.evaluate(()=>{toggle(7);s.life=0;advance(.001)})
 assert.equal(await p.isVisible('#rehearse'),false)
})
