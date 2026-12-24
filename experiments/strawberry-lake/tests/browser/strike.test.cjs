const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('freeze holds the meter; shield blocks once; a fatal press explains the retry',async()=>{
 const result=await page().evaluate(()=>{
  toggle(9)
  s.ids=['freeze','shield']
  s.sweets=[]
  s.next=s.rain=100
  s.t=s.ice=s.world=9
  advance(.01)
  draw()
  const warning=get('encounter').textContent
  const meter=s.hazard.time
  s.ice=10
  advance(1.5)
  const frozen=s.hazard.time===meter
  s.ice=12
  advance(1.41)
  draw()
  const blocked=[s.life,s.damage,s.used.includes('shield')]
  s.life=1
  s.world=s.nextStrike
  advance(.01)
  advance(1.41)
  const loss=[state,s.tip]
  toggle()
  return [warning,frozen,blocked,loss,!!s.hazard||!!s.impact]
 })
 assert.match(result[0],/Twin presses/)
 assert.deepEqual(result.slice(1),[true,[3,0,true],['lost','strike'],false])
})

test('a frozen crown follows enemy time and clears before the royal volley',async()=>{
 const result=await page().evaluate(()=>{
  toggle(10)
  s.ids=['freeze']
  s.picked=true
  s.sweets=[]
  s.next=s.rain=100
  s.t=s.ice=s.world=9
  advance(.01)
  draw()
  const warning=get('encounter').textContent
  const lock=s.hazard.centers[0]
  s.x-=70
  for(let i=0;i<300;i++)advance(1/120)
  const frozen=s.hazard.centers[0]===lock&&s.power===0
  for(let i=0;i<200;i++)advance(1/120)
  const escaped=s.life===3&&s.power===50
  s.safe=30
  for(let i=0;i<2050&&state==='play';i++)advance(1/120)
  return [warning,frozen,escaped,!!s.boss,!s.hazard&&!s.impact]
 })
 assert.match(result[0],/Falling crown/)
 assert.deepEqual(result.slice(1),[true,true,true,true])
})

test('a close dodge between both presses primes just one counter',async()=>{
 const result=await page().evaluate(()=>{
  toggle(9)
  s.ids=['parry']
  s.sweets=[]
  s.next=s.rain=100
  s.world=9
  advance(.001)
  s.x-=82
  advance(1.41)
  advance(.01)
  return [s.life,s.xp,s.power,s.parry]
 })
 assert.deepEqual(result,[3,1,50,true])
})
