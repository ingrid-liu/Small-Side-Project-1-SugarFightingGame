const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('continue and backpack restore the story but not prematurely unlocked gear',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>{
  localStorage.setItem('taro.stage2','yes')
  localStorage.setItem('taro.entry.2','["storm"]')
 })
 for(const button of ['#start','#go']){
  await p.reload()
  await p.waitForSelector('#room:enabled')
  if(button==='#go')await p.click('#room')
  await p.click(button)
  assert.deepEqual(await p.evaluate(()=>[state,stage,s.ids]),['intro',2,[]])
  await p.keyboard.press('Enter')
  assert.equal(await p.evaluate(()=>state),'play')
 }
 await p.reload()
 await p.waitForSelector('#room:enabled')
 await p.focus('#other')
 await p.selectOption('#other','1')
 await p.keyboard.press('Enter')
 await p.keyboard.press('Space')
 assert.deepEqual(await p.evaluate(()=>[state,stage,s.shots.length]),['play',1,1])
})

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

test('the last shot cannot restart the finale, even after pausing or tapping fire again',async()=>{
 const p=page()
 for(const motion of ['reduce','no-preference']){
  await p.emulateMedia({reducedMotion:motion})
  await p.evaluate(()=>{
   status('ready')
   highest=10
   unlocked=true
   toggle(10)
   s.t=31
   s.sweets=[]
   advance(.001)
   s.boss.hp=1
   s.ids=['freeze']
   s.ice=10
   s.x=s.boss.x
   s.picked=true
  })
  await p.click('#start')
  await p.click('#start')
  await p.keyboard.down('Space')
  await p.waitForFunction(()=>state==='won',null,{timeout:3000})
  await p.keyboard.down('Space')
  await p.keyboard.up('Space')
  const score=await p.evaluate(()=>s.score)
  await p.click('#clearContinue')
  for(const key of ['Space','ArrowRight','x','Space','Enter'])await p.keyboard.press(key)
  await p.locator('main canvas').click()
  await p.focus('#start')
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>sceneTime>1.3)
  assert.deepEqual(await p.evaluate(()=>[state,stage,s.score,completed,JSON.parse(localStorage.getItem('taro.journey')).completed]),
   ['won',10,score,true,true])
  assert.equal(await p.textContent('#start'),'Replay')
  if(motion==='reduce')await p.keyboard.press('Enter')
  else await p.click('#start')
  assert.deepEqual(await p.evaluate(()=>[state,stage,s.score]),['play',10,0])
 }
})

test('homecoming dissolves from the last battle, freezes results and allows a rematch',async()=>{
 const p=page()
 for(const mode of ['no-preference','reduce']){
  await p.emulateMedia({reducedMotion:mode})
  const result=await p.evaluate(()=>{
   status('ready')
   toggle(10)
   draw()
   const sample=()=>Array.from(g.getImageData(50,50,5,5).data).join()
   const before=sample()
   s.score=4567
   s.best=4
   status('won')
   draw()
   const initial=sample()
   sceneTime=2
   draw()
   const final=sample()
   const result=[initial===before,final!==before,s.score,s.best,records[10]]
   toggle()
   return [...result,state,stage,s.t,s.score]
  })
  assert.deepEqual(result,[mode==='no-preference',true,4567,4,4567,'play',10,0,0])
 }
})

test('ten stage progression, story frames, boss gates and completion persist',async()=>{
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
