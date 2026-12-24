const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a last-frame chain scores each locked target before saving the clear',async()=>{
 const p=page()
 const result=await p.evaluate(()=>{
  toggle(1)
  status('won')
  toggle(2)
  s.sweets=[]
  s.picked=true
  s.t=59.999
  s.next=s.rain=100
  for(let i=0;i<3;i++)spawn(s.x+i*65,235,1)
  s.power=100
  special()
  advance(1/120)
  return [state,s.score,s.best,mastery[1],s.newStars]
 })
 assert.deepEqual(result,['won',600,3,{chain:3,clean:true},3])
})

test('healing cannot hide damage; shield and retries preserve stars across reloads',async()=>{
 const p=page()
 const history=await p.evaluate(()=>{
  toggle(1)
  status('won')
  toggle(2)
  status('won')
  toggle(3)
  status('won')
  toggle(4)
  takeHit()
  s.ids=['heart']
  refreshKit()
  s.best=4
  status('won')
  const first=[s.life,s.newStars,mastery[3]]
  toggle(4)
  s.ids=['shield']
  takeHit()
  status('won')
  const second=[s.damage,s.newStars,mastery[3]]
  toggle(4)
  s.best=5
  status('lost')
  toggle()
  const retry=[s.damage,s.best]
  status('won')
  return [first,second,retry,s.newStars]
 })
 assert.deepEqual(history,[[3,2,{chain:4,clean:false}],[0,1,{chain:4,clean:true}],[0,0],0])
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.deepEqual(await p.evaluate(()=>mastery[3]),{chain:4,clean:true})
})
