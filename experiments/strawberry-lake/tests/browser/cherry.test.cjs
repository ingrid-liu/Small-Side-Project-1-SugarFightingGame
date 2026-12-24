const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a frozen cherry lock waits, then allows a sidestep, a hit or a shield block',async()=>{
 const rows=await page().evaluate(()=>['dodge','hit','shield'].map(mode=>{
  visit(9)
  toggle(9)
  s.sweets=[]
  s.next=s.rain=Infinity
  s.ids=mode==='shield'?['freeze','shield']:['freeze']
  spawn(220,100,1,{role:'cannon'})
  advance(1/120)
  draw()
  const m=s.sweets[0]
  const aim=m.targetX
  const announcement=get('encounter').textContent
  s.ice=10
  for(let i=0;i<144;i++)advance(1/120)
  const held=m.y===100&&!m.fired&&m.targetX===aim
  if(mode==='dodge')s.x+=65
  s.ice=13
  for(let i=0;i<252;i++)advance(1/120)
  return [held,announcement,m.fired,s.life,s.power,s.used]
 }))
 for(const [held,announcement,fired] of rows){
  assert.ok(held&&fired)
  assert.match(announcement,/Cherry cannon/)
 }
 assert.deepEqual(rows.map(row=>row.slice(3)),[[3,35,[]],[2,0,[]],[3,0,['shield']]])
})

test('press and cannon announcements survive either lock order and expire independently',async()=>{
 for(const first of ['press','cannon']){
  const notices=await page().evaluate(first=>{
   visit(9)
   toggle(9)
   s.sweets=[]
   s.next=s.rain=Infinity
   s.safe=10
   s.nextStrike=first==='press'?0:.25
   const read=()=>get('encounter').textContent
   if(first==='cannon')spawn(200,100,1,{role:'cannon'})
   advance(.01)
   const solo=read()
   if(first==='press')spawn(200,100,1,{role:'cannon'})
   advance(first==='press'?.6:.26)
   const both=read()
   if(first==='cannon')s.sweets[0].dead=true
   advance(first==='press'?.85:.01)
   const remaining=read()
   advance(1.5)
   return [solo,both,remaining,read()]
  },first)
  const [solo,both,remaining,end]=notices
  assert.match(solo,first==='press'?/Twin presses/:/Cherry cannon/)
  assert.match(both,/Twin presses.*Cherry cannon/)
  assert.match(remaining,first==='press'?/Cherry cannon/:/Twin presses/)
  assert.equal(remaining.includes(solo),false)
  assert.equal(end,'')
 }
})

test('an aimed projectile can be the first link and preview does not spend it',async()=>{
 const result=await page().evaluate(()=>{
  toggle(9)
  s.sweets=[]
  s.next=s.rain=Infinity
  s.x=420
  spawn(220,100,1,{role:'cannon'})
  for(let i=0;i<158;i++)advance(1/120)
  const bolt=s.sweets.find(m=>m.role==='bolt')
  s.sweets.push({...Waves.candy(515,175,2,9,0,s.world,true),v:0})
  s.power=100
  const predicted=Chain.preview(s,stage)
  const safe=predicted[0]===bolt&&!bolt.dead
  special()
  for(let i=0;i<60;i++)advance(1/120)
  return [safe,predicted.length,s.best,s.life]
 })
 assert.deepEqual(result,[true,2,2,3])
})
