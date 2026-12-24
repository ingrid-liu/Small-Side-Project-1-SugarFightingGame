const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('a clean Sugar King win with zero chain shows two consecutive stars',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 const result=await p.evaluate(()=>{
  for(let n=1;n<=10;n++){
   toggle(n)
   s.best=n<=5?3:0
   s.score=n===10?13700:100
   status('won')
  }
  draw()
  const colors=[505,530,555].map(x=>Array.from(g.getImageData(x,35,1,1).data.slice(0,3)))
  return [s.newStars,Mastery.total(10,mastery),Mastery.marks(true,mastery[9]),colors]
 })
 assert.deepEqual(result,[2,25,[true,false,true],[[255,234,101],[255,234,101],[82,48,74]]])
})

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
 assert.match(await p.textContent('#clearScore'),/600/)
 assert.equal(await p.locator('#clearGoals .earned').count(),3)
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
