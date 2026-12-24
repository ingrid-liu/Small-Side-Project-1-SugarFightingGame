const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('map blocks locked stops and leads to a pre-battle story',async()=>{
 const p=page()
 await p.click('#map')
 await p.keyboard.press('ArrowRight')
 assert.deepEqual(await p.evaluate(()=>[state,stop]),['map',1])
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[state,stage,s.t]),['intro',1,0])
 await p.click('#start')
 await p.waitForFunction(()=>state==='play')
})

test('ten stage progression, story frames, boss gates and credits persist',async()=>{
 const p=page()
 const journey=await p.evaluate(()=>{
  const result=[]
  for(let n=1;n<=10;n++){
   if(n===1)toggle(1)
   else {
    toggle()
    if(state!=='map'||stop!==n)throw new Error('Map '+n)
    Route.skip(route)
    draw()
    toggle()
    if(state!=='intro'||stage!==n)throw new Error('Intro '+n)
    draw()
    toggle()
    if(state==='enter')toggle()
   }
   s.t=41
   advance(1/120)
   draw()
   if(s.boss){
    s.t=59.999
    advance(1/120)
    if(state!=='lost'||highest!==n)throw new Error('Timeout '+n)
    toggle()
    s.t=41
    advance(1/120)
    s.boss.hp=0
   }else s.t=59.999
   advance(1/120)
   draw()
   result.push([stage,state,highest])
  }
  return result
 })
 assert.deepEqual(journey,Array.from({length:10},(_,i)=>[i+1,'won',Math.min(10,i+2)]))
 await p.reload()
 await p.waitForSelector('#room:enabled')
 assert.deepEqual(await p.evaluate(()=>[highest,completed]),[10,true])
 await p.click('#map')
 await p.keyboard.press('ArrowLeft')
 await p.click('#start')
 assert.deepEqual(await p.evaluate(()=>[stop,route.d===route.goal]),[9,true])
})
