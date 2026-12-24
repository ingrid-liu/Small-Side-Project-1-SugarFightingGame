const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

for(const limit of [12,16])test('a '+limit+' target chain settles before drafting and survives reload',async()=>{
 const p=page()
 const result=await p.evaluate(limit=>{
  toggle(6)
  highest=6
  s.ids=limit===16?['pulse']:[]
  s.x=300
  s.sweets=[]
  s.next=s.rain=Infinity
  s.power=100
  for(let i=0;i<16;i++){
   const x=300+(i%4)*66
   const m=Waves.candy(x,231-Math.floor(i/4)*57,0,6,0,0,false)
   s.sweets.push({...m,volley:true,v:0})
  }
  special()
  for(let i=0;i<200&&state==='play';i++)advance(1/120)
  const result=[s.best,s.power,s.score,state,s.links.every(l=>l.done)]
  get('choices').firstElementChild.click()
  status('won')
  return result
 },limit)
 assert.deepEqual(result,[limit,8,limit*(limit+1)*50,'draft',true])
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.equal(await p.evaluate(()=>mastery[5].chain),limit)
})

test('the factory hit stops a single step, then restores held movement',async()=>{
 const result=await page().evaluate(()=>{
  toggle(9)
  s.sweets=[]
  held.add('right')
  strikeResult('miss')
  const x=s.x
  advance(1/120)
  const heldStill=s.x===x
  advance(1/60)
  return [heldStill,s.x>x,s.life]
 })
 assert.deepEqual(result,[true,true,3])
})
