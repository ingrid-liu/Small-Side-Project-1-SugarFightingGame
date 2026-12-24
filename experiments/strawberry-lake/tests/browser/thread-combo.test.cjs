const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('graze timing is captured on launch and never changes points or mastery',async()=>{
 const results=await page().evaluate(()=>{
  toggle(1)
  function play(delay,count,parry=false){
   reset(parry?['parry']:[])
   s.picked=true
   s.sweets=[]
   s.next=s.rain=Infinity
   s.power=100
   spawn(s.x+65,331,0)
   advance(.01)
   s.sweets=[]
   for(let i=0;i<count;i++)spawn(s.x,190-50*i,0)
   toggle()
   sceneTime+=10
   toggle()
   s.t+=delay
   special()
   const armed=Chain.threaded(s)
   for(let i=0;i<80;i++)advance(1/120)
   draw()
   return [s.chainToast.thread,s.chainToast.points,s.score,s.best,armed]
  }
  return [play(2,4),play(2.001,4),play(.1,2),play(1,3,true)]
 })
 assert.deepEqual(results,[
  [true,1000,1000,4,false],[false,1000,1000,4,false],
  [false,300,300,2,false],[true,1200,1200,3,false]
 ])
})

test('a later graze cannot change a shot in flight or arm a practice run',async()=>{
 const results=await page().evaluate(()=>{
  toggle(1)
  s.sweets=[]
  s.power=100
  special()
  graze(s.x)
  const before=[s.shots[0].thread,Chain.threaded(s)]
  s.t=1.5
  graze(s.x)
  s.t=3
  const extended=Chain.threaded(s)
  reset()
  const clean=Chain.threaded(s)
  s.rehearsal=true
  graze(s.x)
  const drill=Chain.threaded(s)
  Practice.start()
  graze(s.x)
  return [...before,extended,clean,drill,Chain.threaded(s)]
 })
 assert.deepEqual(results,[false,true,true,false,false,false])
})
