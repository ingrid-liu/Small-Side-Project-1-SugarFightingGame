const {test}=require('node:test')
const assert=require('node:assert/strict')
const page=require('./game-fixture.cjs').useGame()

test('Mochi joins the first victory walk, without borrowing the combat pet',async()=>{
 const result=await page().evaluate(()=>{
  const original=Mochi.draw
  const frames=[]
  Mochi.draw=(ctx,p,y,scale)=>{
   frames.push([p.running,p.x,y,scale])
   original(ctx,p,y,scale)
  }
  try{
   travel(1,1)
   draw()
   const before=frames.length
   visit(1)
   toggle(1)
   status('won')
   toggle()
   Route.step(route,.45)
   draw()
   Route.skip(route)
   draw()
   return [before,frames,!!s.pet]
  }finally{Mochi.draw=original}
 })
 const [before,frames,pet]=result
 assert.equal(before,0)
 assert.deepEqual(frames.map(([running,,,scale])=>[running,scale]),[[true,1],[false,1]])
 assert.equal(pet,false)
})

test('skip and reduced motion keep both sprites still at the destination',async()=>{
 const p=page()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>{
  unlocked=true
  highest=10
  visit(10)
  travel(10,4)
  draw()
  window.mapFrame=canvas.toDataURL()
  window.petBefore=JSON.stringify(s.pet)
 })
 await p.waitForFunction(()=>sceneTime>.15)
 assert.deepEqual(await p.evaluate(()=>[route.d===route.goal,canvas.toDataURL()===mapFrame,
  JSON.stringify(s.pet)===petBefore,Route.pick(706,322,10)]),[true,true,true,4])
})
