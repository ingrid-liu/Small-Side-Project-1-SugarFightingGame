const test=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('only unspent piercing shots render as carrots, even in a ten-shot fan',async()=>{
 const result=await page().evaluate(()=>{
  toggle(8)
  reset(['double','storm','pierce'])
  s.sweets=[]
  spawn(s.x-34,200,0)
  shoot()
  s.power=100
  special()
  const paint=g.drawImage
  let count=0
  g.drawImage=function(image,...args){
   if(image===carrot)count++
   return paint.call(this,image,...args)
  }
  try{
   draw()
   const volley=[count,s.shots.some(b=>b.pet),s.shots.some(b=>b.chain)]
   count=0
   s.shots=[s.shots.find(b=>b.pierce)]
   const shot=s.shots[0]
   s.sweets[0].y=shot.y-5
   s.sweets[0].born=s.world
   advance(1/120)
   draw()
   return [volley,count,shot.pierce,s.shots.length]
  }finally{g.drawImage=paint}
 })
 assert.deepEqual(result,[[10,true,true],0,false,1])
})
