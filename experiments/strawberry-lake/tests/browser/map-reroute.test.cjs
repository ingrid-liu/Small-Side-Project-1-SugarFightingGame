const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('returning to the map and using arrows after mute keep Enter on the destination',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>{highest=3;visit(1)})
 await p.click('#back')
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>state),'intro')
 await p.click('#back')
 await p.click('#sound')
 await p.keyboard.press('ArrowRight')
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,stage,muted]),['intro',2,true])
})

test('double-clicking standing Taro on a scaled map opens only the story',async()=>{
 const p=page()
 await p.setViewportSize({width:650,height:500})
 await p.click('#map')
 const rect=await p.locator('canvas').first().boundingBox()
 await p.mouse.dblclick(rect.x+84*rect.width/800,rect.y+318*rect.height/450)
 assert.deepEqual(await p.evaluate(()=>[state,stage]),['intro',1])
})

test('map accepts arrow taps and pointer turns in flight without jumping, unlocking or entering',async()=>{
 const p=page()
 const before=await p.evaluate(()=>{
  unlocked=true
  highest=9
  travel(1,9)
  Route.step(route,2)
  away=true
  draw()
  return [route.d,route.time,route.walked,Route.trail(route),snapshot()]
 })
 const click=async(x,y)=>{
  const rect=await p.locator('canvas').first().boundingBox()
  await p.mouse.click(rect.x+x*rect.width/800,rect.y+y*rect.height/450)
 }
 await p.keyboard.press('ArrowLeft')
 await p.keyboard.press('ArrowLeft')
 assert.equal(await p.evaluate(()=>stop),7)
 await click(622,106)
 assert.equal(await p.evaluate(()=>stop),7)
 await click(84,362)
 await click(84,362)
 assert.deepEqual(await p.evaluate(()=>[stop,state,route.direction]),[1,'map',-1])
 assert.deepEqual(await p.evaluate(()=>[route.d,route.time,route.walked,Route.trail(route),snapshot()]),before)
 assert.match(await p.textContent('#encounter'),/Strawberry Lake/)
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,route.d===route.goal]),['map',true])
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>[state,stage]),['intro',1])
})

test('reduced motion redirects both travelers immediately and respects the last unlocked stop',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>{highest=4;travel(1,4)})
 for(const key of ['ArrowRight','ArrowLeft','ArrowLeft'])await p.keyboard.press(key)
 assert.deepEqual(await p.evaluate(()=>[stop,route.d===route.goal,Route.trail(route)]),
  [2,true,await p.evaluate(()=>Route.trail(Route.create(2,1)))])
})
