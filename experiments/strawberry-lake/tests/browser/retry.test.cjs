const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('one loss hint survives a practice detour but not retry or pause',async()=>{
 const rows=await page().evaluate(()=>{
  toggle(7)
  s.sweets=[]
  s.t=59.9
  advance(.001)
  s.boss.hp=3
  s.power=100
  advance(.1)
  const log=[]
  const drawText=g.fillText
  g.fillText=function(str,...args){
   if(Object.values(English.retryTips).includes(str))log.push(str)
   drawText.call(this,str,...args)
  }
  function frame(){
   log.length=0
   draw()
   return [state,...log,get('encounter').textContent]
  }
  try{
   const loss=frame()
   Rehearsal.start()
   const practice=frame()
   Rehearsal.exit()
   const restored=frame()
   toggle()
   const retry=frame()
   toggle()
   return [loss,practice,restored,retry,frame()]
  }finally{g.fillText=drawText}
 })
 const [loss,practice,restored,retry,pause]=rows
 assert.equal(loss.length,4)
 assert.match(loss[2],/direct X/)
 assert.ok(loss[3].includes(loss[2]))
 assert.equal(practice.length,2)
 assert.deepEqual(restored,loss)
 assert.deepEqual(retry,['play',''])
 assert.deepEqual(pause,['pause',''])
})

test('a shielded collision cannot replace the final damage cause',async()=>{
 const result=await page().evaluate(()=>{
  toggle(3)
  s.sweets=[]
  s.life=1
  s.ids=['shield']
  spawn(s.x,290,0)
  advance(.001)
  const protectedHit=s.fatal
  s.safe=0
  spawn(s.x,290,0)
  Object.assign(s.sweets.at(-1),{type:'double',hp:2})
  advance(.001)
  return [!!protectedHit,state,s.tip,get('encounter').textContent]
 })
 assert.deepEqual(result.slice(0,3),[false,'lost','shell'])
 assert.match(result[3],/twice/)
})
